"""Public API: process_video(). No FastAPI or database dependency here."""
from dataclasses import asdict
from pathlib import Path
import json
import math
import time
import uuid
import cv2
import numpy as np
from .config import Settings
from .tracking import Tracker
from .video import VideoWriter


class ProcessingCancelled(Exception):
    pass


def conceal(frame, tracks, margin, intensity):
    """Blur the current frame, never copy image pixels from an earlier frame."""
    height, width = frame.shape[:2]
    output = frame.copy()
    regions = []
    for track in tracks:
        x1, y1, x2, y2 = track.box
        px, py = (x2 - x1) * margin, (y2 - y1) * margin
        left, top = max(0, math.floor(x1 - px)), max(0, math.floor(y1 - py))
        right, bottom = min(width, math.ceil(x2 + px)), min(height, math.ceil(y2 + py))
        regions.append({"x": left, "y": top, "width": right - left, "height": bottom - top})
        if right <= left or bottom <= top:
            continue
        region = output[top:bottom, left:right]
        # Higher intensity means a coarser mosaic, followed by smoothing.
        # 25 is close to your original 16x16 resize + Gaussian blur.
        cells = max(1, round(21 - intensity / 5))
        small = cv2.resize(region, (min(cells, right-left), min(cells, bottom-top)),
                           interpolation=cv2.INTER_AREA)
        small = cv2.GaussianBlur(small, (9, 9), 4)
        output[top:bottom, left:right] = cv2.resize(small, (right-left, bottom-top))
    return output, regions


def process_video(input_path, output_dir, *, media_id=None, task_id=None,
                  protection_type="both", blur_intensity=25, settings=None,
                  on_progress=None, on_frame=None, should_cancel=None, detector=None):
    """Run synchronously in a backend worker, not inside an async request handler.

    on_progress(percent): float 0..100, success is 100 only after encoding finishes.
    on_frame(record): one JSON-compatible dict for EVERY frame, including empty ones.
    should_cancel(): optional callable returning True to stop.
    detector: optional test double with detect(frame) and info; normally omitted.
    Returns a manifest dict with paths. Errors propagate to the backend.
    """
    settings = settings or Settings()
    settings.validate()
    if protection_type not in ("faces", "number_plates", "both"):
        raise ValueError("protection_type must be faces, number_plates or both.")
    if blur_intensity is None:
        blur_intensity = 25
    if not math.isfinite(blur_intensity) or not 0 <= blur_intensity <= 100:
        raise ValueError("blur_intensity must be between 0 and 100.")
    for name, value in (("media_id", media_id), ("task_id", task_id)):
        if value is not None and (type(value) is not int or value < 1):
            raise ValueError(f"{name} must be a positive integer or None.")
    input_path = Path(input_path).resolve()
    if not input_path.is_file():
        raise FileNotFoundError(input_path)
    run_id = uuid.uuid4().hex
    folder = Path(output_dir).resolve() / f"run_{run_id}"
    folder.mkdir(parents=True, exist_ok=False)
    manifest = {"schema_version": "1.0", "run_id": run_id, "media_id": media_id,
                "task_id": task_id, "status": "processing", "input_path": str(input_path),
                "protection_type": protection_type, "blur_intensity": blur_intensity,
                "settings": asdict(settings), "output_dir": str(folder),
                "manifest_path": str(folder / "manifest.json")}
    is_image = input_path.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}
    capture = cv2.VideoCapture(str(input_path)) if not is_image else None
    writers = []
    records_file = None
    count = 0
    started = time.perf_counter()
    try:
        if on_progress:
            on_progress(0.0)
        if is_image:
            frame = None
            # Tier 1: OpenCV primary read
            try:
                data = np.fromfile(str(input_path), dtype=np.uint8)
                if data.size > 0:
                    frame = cv2.imdecode(data, cv2.IMREAD_COLOR)
            except Exception:
                pass
            if frame is None:
                try:
                    with open(input_path, "rb") as f:
                        data = np.frombuffer(f.read(), dtype=np.uint8)
                        if data.size > 0:
                            frame = cv2.imdecode(data, cv2.IMREAD_COLOR)
                except Exception:
                    pass
            if frame is None:
                frame = cv2.imread(str(input_path))

            # Tier 2: Pillow fallback for non-standard image formats
            if frame is None:
                try:
                    from PIL import Image, ImageOps
                    with Image.open(input_path) as pil_img:
                        try:
                            pil_img = ImageOps.exif_transpose(pil_img)
                        except Exception:
                            pass
                        rgb_img = pil_img.convert("RGB")
                        frame = cv2.cvtColor(np.array(rgb_img), cv2.COLOR_RGB2BGR)
                except Exception:
                    pass
            if frame is None:
                raise RuntimeError(f"Cannot read image file: {input_path.name}")
            height, width = frame.shape[:2]
            manifest.update({"fps": 1.0, "width": width, "height": height,
                             "encoded_width": width, "encoded_height": height,
                             "timestamp_basis": "single_image", "audio_policy": "none"})
            if detector is None:
                from .detector import YoloDetector
                detector = YoloDetector(settings, protection_type)
            manifest["models"] = getattr(detector, "info", {})
            tracker = Tracker(settings, f"{task_id or 'local'}:{run_id[:12]}")
            json_path = folder / "detections.jsonl"
            records_file = json_path.open("w", encoding="utf-8")
            manifest["detections_path"] = str(json_path)

            raw_detections = detector.detect(frame)
            tracker.correct(raw_detections, 0)
            tracks = tracker.tracks
            blurred, regions = conceal(frame, tracks, settings.margin, blur_intensity)

            ext = input_path.suffix.lower() or ".png"
            blurred_path = folder / f"blurred{ext}"
            cv2.imwrite(str(blurred_path), blurred)
            manifest["blurred_video_path"] = str(blurred_path)
            manifest["blurred_image_path"] = str(blurred_path)

            record = {"schema_version": "1.0", "run_id": run_id, "media_id": media_id,
                      "task_id": task_id, "frame_number": 0, "timestamp": 0.0,
                      "frame_width": width, "frame_height": height,
                      "detection_performed": True, "scene_cut": False, "detections": []}
            unique_ids = set()
            for track, region in zip(tracks, regions):
                x1, y1, x2, y2 = map(float, track.box)
                record["detections"].append({
                    "tracking_id": track.tracking_id, "entity_type": track.entity_type,
                    "confidence": track.confidence, "source": track.source,
                    "tracking_method": track.tracking_method,
                    "last_detection_frame": 0,
                    "bbox_x": x1, "bbox_y": y1, "bbox_width": x2-x1, "bbox_height": y2-y1,
                    "redaction_bbox": region})
                unique_ids.add(track.tracking_id)
            records_file.write(json.dumps(record, allow_nan=False) + "\n")
            records_file.close()
            records_file = None

            if settings.save_preview:
                preview = blurred.copy()
                for item in record["detections"]:
                    r = item["redaction_bbox"]
                    color = (0, 200, 0) if item["source"] == "detector" else (0, 180, 255)
                    cv2.rectangle(preview, (r["x"], r["y"]), (r["x"]+r["width"], r["y"]+r["height"]), color, 2)
                preview_path = folder / f"tracking_preview{ext}"
                cv2.imwrite(str(preview_path), preview)
                manifest["preview_video_path"] = str(preview_path)

            manifest.update({"status": "completed", "frame_count": 1, "detection_frames": 1,
                             "track_count": len(unique_ids), "duration_seconds": 0.0,
                             "elapsed_seconds": time.perf_counter()-started})
            if on_progress:
                on_progress(100.0)
            return manifest

        if not capture.isOpened():
            raise RuntimeError(f"Cannot open video: {input_path.name}")
        fps = capture.get(cv2.CAP_PROP_FPS)
        total = capture.get(cv2.CAP_PROP_FRAME_COUNT)
        total = int(total) if math.isfinite(total) and total > 0 else 0
        if not math.isfinite(fps) or fps <= 0:
            raise RuntimeError("Video has no usable frame rate.")
        if detector is None:
            from .detector import YoloDetector
            detector = YoloDetector(settings, protection_type)
        manifest["models"] = getattr(detector, "info", {})
        tracker = Tracker(settings, f"{task_id or 'local'}:{run_id[:12]}")
        json_path = folder / "detections.jsonl"
        records_file = json_path.open("w", encoding="utf-8")
        manifest["detections_path"] = str(json_path)
        calls = 0
        unique_ids = set()
        while True:
            if should_cancel and should_cancel():
                raise ProcessingCancelled("Processing was cancelled.")
            ok, frame = capture.read()
            if not ok:
                break
            height, width = frame.shape[:2]
            if count == 0:
                manifest.update({"fps": fps, "width": width, "height": height,
                                 "encoded_width": width + width % 2,
                                 "encoded_height": height + height % 2,
                                 "timestamp_basis": "zero_based_frame_number / nominal_fps",
                                 "audio_policy": "copy first audio track as AAC if present" if settings.preserve_audio else "none"})
                blurred_path = folder / "blurred.mp4"
                writers.append(VideoWriter(blurred_path, width, height, fps,
                                           input_path if settings.preserve_audio else None))
                manifest["blurred_video_path"] = str(blurred_path)
                if settings.save_preview:
                    preview_path = folder / "tracking_preview.mp4"
                    writers.append(VideoWriter(preview_path, width, height, fps))
                    manifest["preview_video_path"] = str(preview_path)
            elif (width, height) != (manifest["width"], manifest["height"]):
                raise RuntimeError("Frame dimensions changed inside this video. Normalize the video first.")
            scene_cut = tracker.predict(frame, count)
            detected = count % settings.detect_every == 0 or scene_cut
            if detected:
                tracker.correct(detector.detect(frame), count)
                calls += 1
            tracks = tracker.tracks
            blurred, regions = conceal(frame, tracks, settings.margin, blur_intensity)
            writers[0].write(blurred)
            record = {"schema_version": "1.0", "run_id": run_id, "media_id": media_id,
                      "task_id": task_id, "frame_number": count, "timestamp": count / fps,
                      "frame_width": width, "frame_height": height,
                      "detection_performed": detected, "scene_cut": scene_cut, "detections": []}
            for track, region in zip(tracks, regions):
                x1, y1, x2, y2 = map(float, track.box)
                record["detections"].append({
                    "tracking_id": track.tracking_id, "entity_type": track.entity_type,
                    "confidence": track.confidence, "source": track.source,
                    "tracking_method": track.tracking_method,
                    "last_detection_frame": track.last_detection_frame,
                    "bbox_x": x1, "bbox_y": y1, "bbox_width": x2-x1, "bbox_height": y2-y1,
                    "redaction_bbox": region})
                unique_ids.add(track.tracking_id)
            records_file.write(json.dumps(record, allow_nan=False) + "\n")
            if len(writers) == 2:
                preview = blurred.copy()  # debug preview is ALSO blurred
                for item in record["detections"]:
                    r = item["redaction_bbox"]
                    color = (0, 200, 0) if item["source"] == "detector" else (0, 180, 255)
                    cv2.rectangle(preview, (r["x"], r["y"]),
                                  (r["x"]+r["width"], r["y"]+r["height"]), color, 2)
                    label = f"{item['entity_type']} #{item['tracking_id'].split(':')[-1]} {item['source']}"
                    cv2.putText(preview, label, (r["x"], max(15, r["y"]-5)),
                                cv2.FONT_HERSHEY_SIMPLEX, 0.45, color, 1)
                writers[1].write(preview)
            if on_frame:
                on_frame(record)
            count += 1
            if on_progress and (count == 1 or count % 30 == 0):
                on_progress(min(95.0, 95.0 * count / total) if total else 0.0)
        if count == 0:
            raise RuntimeError("No frames could be decoded.")
        if total and count < total - 2:
            raise RuntimeError(f"Decoded only {count} of {total} reported frames. Check for corrupt input.")
        while writers:
            writer = writers.pop(0)
            writer.close()
        records_file.close()
        records_file = None
        manifest.update({"status": "completed", "frame_count": count, "detection_frames": calls,
                         "track_count": len(unique_ids), "duration_seconds": count / fps,
                         "elapsed_seconds": time.perf_counter()-started})
        if on_progress:
            on_progress(100.0)
        return manifest
    except Exception as error:
        manifest.update({"status": "cancelled" if isinstance(error, ProcessingCancelled) else "failed",
                         "error": str(error), "frame_count": count})
        # Never expose a partial video as a finished result.
        for writer in writers:
            try:
                writer.close(abort=True)
            except Exception:
                pass
        writers.clear()
        for path in folder.glob("*.mp4"):
            path.unlink(missing_ok=True)
        raise
    finally:
        if capture is not None:
            capture.release()
        if records_file:
            records_file.close()
        Path(manifest["manifest_path"]).write_text(json.dumps(manifest, indent=2, allow_nan=False), encoding="utf-8")
