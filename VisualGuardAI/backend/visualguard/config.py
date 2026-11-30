"""Settings shared by the command line and the backend."""
from dataclasses import dataclass
from pathlib import Path
import math


@dataclass
class Settings:
    models_dir: str = "models"
    device: str = "0"                 # CUDA index, NOT Windows Task Manager index
    image_size: int = 640
    confidence: float = 0.25
    detect_every: int = 2              # run detector on alternate frames
    max_gap_frames: int = 4            # expire after this many frames without detection
    margin: float = 0.15               # 15% safety margin padding around bounding boxes
    save_preview: bool = True
    preserve_audio: bool = True
    flow_width: int = 960              # cap tracking image width to reduce CPU work
    scene_cut_threshold: float = 60.0  # heuristic mean pixel difference (0..255)

    def validate(self):
        if self.image_size < 32 or self.image_size % 32:
            raise ValueError("image_size must be a positive multiple of 32.")
        if not 0 < self.confidence <= 1:
            raise ValueError("confidence must be between 0 and 1.")
        if self.detect_every not in (1, 2):
            raise ValueError("detect_every must be 1 (every frame) or 2 (alternate frames).")
        if not self.detect_every <= self.max_gap_frames <= 30:
            raise ValueError("max_gap_frames must be between detect_every and 30.")
        if not math.isfinite(self.margin) or not 0 <= self.margin <= 1:
            raise ValueError("margin must be between 0 and 1.")
        if self.flow_width < 64 or not 0 < self.scene_cut_threshold <= 255:
            raise ValueError("Invalid optical flow or scene cut settings.")


def find_model(folder):
    target_folder = Path(folder)
    candidates = [target_folder]
    subname = target_folder.name

    try:
        from app.config import BASE_DIR
        candidates.extend([
            BASE_DIR / "ai_models" / subname,
            BASE_DIR / "models" / subname,
            BASE_DIR.parent / "ai_models" / subname,
            BASE_DIR.parent / "models" / subname,
            BASE_DIR.parent / "backend" / "ai_models" / subname,
            BASE_DIR.parent / "backend" / "models" / subname,
        ])
    except Exception:
        pass

    candidates.extend([
        Path.cwd() / "ai_models" / subname,
        Path.cwd() / "models" / subname,
        Path.cwd() / subname,
    ])

    for cand in candidates:
        if cand.is_dir():
            files = sorted(cand.glob("*.pt"))
            if files:
                return files[0]

    # Fallback: look for filename matching kind
    for cand in candidates:
        parent_dir = cand.parent if cand.name == subname else cand
        if parent_dir.is_dir():
            files = sorted(parent_dir.glob(f"*{subname}*.pt"))
            if files:
                return files[0]

    files = sorted(target_folder.glob("*.pt")) if target_folder.is_dir() else []
    if len(files) == 1:
        return files[0]

    raise ValueError(f"Put exactly ONE .pt model in {target_folder.resolve()} (found {len(files)}).")
