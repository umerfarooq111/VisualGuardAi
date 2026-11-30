"""Copy to backend/app/services/ai_worker.py. See BACKEND_INTEGRATION.md.

Designed for the supplied backend models. One process, one AI job at a time.
No request-scoped DB session is passed into the background worker.
"""
import json
import logging
import os
from pathlib import Path
from threading import Lock
from sqlalchemy import insert, update
from app.config import BASE_DIR, settings as backend_settings
from app.database import SessionLocal
from app.models.media import Media
from app.models.processing_task import ProcessingTask
from app.models.detected_entity import DetectedEntity
from app.models.detection import Detection
from app.models.processed_media import ProcessedMedia
from visualguard import Settings, process_video

AI_LOCK = Lock()  # prevents concurrent models exhausting a laptop GPU in ONE process
logger = logging.getLogger(__name__)


def import_results(db, result):
    """One transaction: entities, detections and outputs appear together at commit."""
    # Clean up prior detected entities and detections for this media so re-runs never duplicate
    existing_entities = db.query(DetectedEntity).filter(DetectedEntity.media_id == result["media_id"]).all()
    for ent in existing_entities:
        db.delete(ent)
    db.flush()

    entities = {}
    rows = []
    with open(result["detections_path"], encoding="utf-8") as source:
        for line in source:
            frame = json.loads(line)
            for detection in frame["detections"]:
                key = detection["tracking_id"]
                if key not in entities:
                    entity = DetectedEntity(media_id=result["media_id"], tracking_id=key,
                                            entity_type=detection["entity_type"])
                    db.add(entity)
                    db.flush()
                    entities[key] = entity.entity_id
                rows.append({"entity_id": entities[key], "frame_number": frame["frame_number"],
                             "timestamp": frame["timestamp"], "confidence": detection["confidence"],
                             **{name: detection[name] for name in
                                ("bbox_x", "bbox_y", "bbox_width", "bbox_height")}})
                if len(rows) >= 1000:
                    db.execute(insert(Detection), rows)
                    rows.clear()
    if rows:
        db.execute(insert(Detection), rows)
    for key, output_type in (("blurred_video_path", "blurred_video"),
                             ("blurred_image_path", "blurred_image"),
                             ("preview_video_path", "tracking_preview"),
                             ("detections_path", "detections_jsonl"),
                             ("manifest_path", "ai_manifest")):
        if key not in result:
            continue
        path = Path(result[key]).resolve()
        try:
            stored = str(path.relative_to(BASE_DIR.resolve()))
        except ValueError:
            stored = str(path)
        if len(stored) > 255:
            raise ValueError("Output path exceeds backend String(255); shorten OUTPUT_DIR.")
        db.add(ProcessedMedia(task_id=result["task_id"], media_id=result["media_id"], output_path=stored, output_type=output_type))


def run_ai_task(task_id):
    with AI_LOCK:
        with SessionLocal() as db:
            # Atomic claim prevents accidentally importing the same completed task twice.
            claimed = db.execute(update(ProcessingTask).where(
                ProcessingTask.task_id == task_id, ProcessingTask.status == "pending"
            ).values(status="processing", progress=0, error_message=None))
            db.commit()
            if claimed.rowcount != 1:
                return
            task = db.get(ProcessingTask, task_id)
            image_size = task.image_size
            media = db.get(Media, task.media_id)
            media_id, protection_type, intensity = task.media_id, task.protection_type, task.blur_intensity
            file_path = media.file_path if media else None

        def progress(percent):
            with SessionLocal() as progress_db:
                # Pipeline success is followed by DB import; only final commit sets 100.
                progress_db.execute(update(ProcessingTask).where(
                    ProcessingTask.task_id == task_id).values(progress=min(98, percent * 0.98)))
                progress_db.commit()

        try:
            if not file_path:
                raise ValueError("Task has no media file.")
            input_path = Path(file_path)
            if not input_path.is_absolute():
                input_path = BASE_DIR / input_path
            import torch
            chosen_device = os.getenv("VISUALGUARD_DEVICE")
            if not chosen_device:
                chosen_device = "0" if torch.cuda.is_available() else "cpu"

            result = process_video(
                input_path, backend_settings.OUTPUT_DIR,
                media_id=media_id, task_id=task_id, protection_type=protection_type,
                blur_intensity=intensity, on_progress=progress,
                settings=Settings(models_dir=str(BASE_DIR / "ai_models"),
                                  device=chosen_device,
                                  image_size=image_size))
            with SessionLocal() as db:
                import_results(db, result)
                db.execute(update(ProcessingTask).where(ProcessingTask.task_id == task_id).values(
                    status="completed", progress=100, error_message=None))
                db.commit()
        except Exception as error:
            logger.exception("AI task %s failed", task_id)
            with SessionLocal() as db:
                db.execute(update(ProcessingTask).where(ProcessingTask.task_id == task_id).values(
                    status="failed", error_message=str(error)))
                db.commit()
