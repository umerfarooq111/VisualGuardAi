"""Only this file depends on PyTorch and Ultralytics."""
from pathlib import Path
import math
from .config import find_model


class YoloDetector:
    def __init__(self, settings, protection_type):
        import torch
        from ultralytics import YOLO

        device = str(settings.device)
        if device != "cpu":
            if not device.isdigit() or int(device) >= torch.cuda.device_count():
                raise ValueError("CUDA device unavailable. Use device='cpu', or '0' for your first NVIDIA GPU.")
        self.settings = settings
        self.models = {}
        self.info = {}
        folders = {"face": "face", "license_plate": "number_plate"}
        wanted = {"faces": ["face"], "number_plates": ["license_plate"],
                  "both": ["face", "license_plate"]}[protection_type]
        for kind in wanted:
            path = find_model(Path(settings.models_dir) / folders[kind])
            model = YOLO(str(path))
            if model.task not in ("detect", "pose"):
                raise ValueError(f"{path.name}: expected a detect or pose model, got {model.task}.")
            names = model.names
            items = names.items() if isinstance(names, dict) else enumerate(names)
            aliases = ({"face", "faces"} if kind == "face" else
                       {"plate", "plates", "licenseplate", "licenceplate", "numberplate", "licenseplates", "numberplates"})
            class_ids = [int(i) for i, name in items
                         if "".join(c for c in str(name).lower() if c.isalnum()) in aliases]
            if not class_ids:
                raise ValueError(f"{path.name}: no {kind} class in {names}. Check the model; do not rename unrelated classes.")
            self.models[kind] = (model, class_ids)
            self.info[kind] = {"filename": path.name, "task": model.task,
                               "classes": names, "selected_class_ids": class_ids}

    def detect(self, frame):
        detections = []
        height, width = frame.shape[:2]
        for kind, (model, class_ids) in self.models.items():
            result = model.predict(frame, imgsz=self.settings.image_size,
                                   conf=self.settings.confidence, device=self.settings.device,
                                   classes=class_ids, verbose=False)[0]
            if result.boxes is None:
                continue
            for row in result.boxes.data.cpu().tolist():
                # predict(), not track(): x1, y1, x2, y2, confidence, class.
                x1, y1, x2, y2, score = map(float, row[:5])
                if not all(math.isfinite(v) for v in (x1, y1, x2, y2, score)):
                    continue
                box = [max(0, min(width, x1)), max(0, min(height, y1)),
                       max(0, min(width, x2)), max(0, min(height, y2))]
                if box[2] > box[0] and box[3] > box[1]:
                    detections.append({"entity_type": kind, "box": box, "confidence": score})
        return detections
