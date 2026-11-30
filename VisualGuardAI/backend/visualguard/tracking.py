"""Lightweight box tracking. No face recognition or additional trained model.

Optical flow moves boxes. One-to-one matching attaches new detections to old IDs.
A short motion fallback bridges weak optical flow; stale tracks expire.
"""
from dataclasses import dataclass, field
import cv2
import numpy as np
from scipy.optimize import linear_sum_assignment


@dataclass
class Track:
    tracking_id: str
    entity_type: str
    box: np.ndarray
    confidence: float
    last_detection_frame: int
    velocity: np.ndarray = field(default_factory=lambda: np.zeros(2))
    source: str = "detector"
    tracking_method: str = "detection"


def overlap(a, b):
    intersection = np.maximum(0, np.minimum(a[2:], b[2:]) - np.maximum(a[:2], b[:2])).prod()
    union = np.maximum(0, a[2:] - a[:2]).prod() + np.maximum(0, b[2:] - b[:2]).prod() - intersection
    return float(intersection / union) if union > 0 else 0.0


class Tracker:
    def __init__(self, settings, prefix):
        self.settings = settings
        self.prefix = prefix
        self.tracks = []
        self.counter = 0
        self.previous = None
        self.scale = np.ones(2)

    def predict(self, frame, frame_number):
        """Advance existing tracks to this frame. Return True on a suspected cut."""
        height, width = frame.shape[:2]
        flow_width = min(width, self.settings.flow_width)
        flow_height = max(1, round(height * flow_width / width))
        gray = cv2.cvtColor(cv2.resize(frame, (flow_width, flow_height)), cv2.COLOR_BGR2GRAY)
        self.scale = np.array([flow_width / width, flow_height / height])
        cut = self.previous is not None and (
            self.previous.shape != gray.shape or
            float(cv2.absdiff(self.previous, gray).mean()) > self.settings.scene_cut_threshold)
        if cut:
            self.tracks.clear()  # keep the counter: never reuse IDs after a cut
        for track in self.tracks:
            shift = self._flow(track.box, gray) if self.previous is not None else None
            track.tracking_method = "optical_flow" if shift is not None else "motion_prediction"
            if shift is None:
                shift = track.velocity
            track.box = track.box + np.tile(shift, 2)
            track.box[[0, 2]] = np.clip(track.box[[0, 2]], 0, width)
            track.box[[1, 3]] = np.clip(track.box[[1, 3]], 0, height)
            track.velocity = shift
            track.source = "tracker"
        self.tracks = [t for t in self.tracks
                       if frame_number - t.last_detection_frame <= self.settings.max_gap_frames
                       and np.all(t.box[2:] > t.box[:2])]
        self.previous = gray
        return cut

    def _flow(self, box, gray):
        """Track corners inside the previous box, reject inconsistent motions."""
        scaled = box * np.tile(self.scale, 2)
        x1, y1 = np.maximum(0, np.floor(scaled[:2])).astype(int)
        x2, y2 = np.minimum([gray.shape[1], gray.shape[0]], np.ceil(scaled[2:])).astype(int)
        if x2 - x1 < 4 or y2 - y1 < 4:
            return None
        crop = self.previous[y1:y2, x1:x2]
        points = cv2.goodFeaturesToTrack(crop, maxCorners=24, qualityLevel=0.01, minDistance=2)
        if points is None or len(points) < 3:
            return None
        points += np.array([x1, y1], dtype=np.float32)
        moved, status, _ = cv2.calcOpticalFlowPyrLK(self.previous, gray, points, None,
                                                  winSize=(21, 21), maxLevel=3)
        if moved is None:
            return None
        back, back_status, _ = cv2.calcOpticalFlowPyrLK(gray, self.previous, moved, None,
                                                       winSize=(21, 21), maxLevel=3)
        if back is None:
            return None
        good = (status.ravel() == 1) & (back_status.ravel() == 1)
        good &= np.linalg.norm((back - points).reshape(-1, 2), axis=1) < 1.5
        shifts = (moved - points).reshape(-1, 2)[good]
        if len(shifts) < 3 or not np.isfinite(shifts).all():
            return None
        median = np.median(shifts, axis=0)
        consistent = np.linalg.norm(shifts - median, axis=1) < 3
        if consistent.sum() < 3:
            return None
        return np.median(shifts[consistent], axis=0) / self.scale

    def correct(self, detections, frame_number):
        """Match only the same entity type; keep EVERY fresh detection for blurring."""
        costs = np.full((len(self.tracks), len(detections)), 1000.0)
        for i, track in enumerate(self.tracks):
            for j, detection in enumerate(detections):
                if track.entity_type != detection["entity_type"]:
                    continue
                box = np.asarray(detection["box"], dtype=float)
                iou = overlap(track.box, box)
                size = np.maximum(1, track.box[2:] - track.box[:2])
                distance = np.linalg.norm(((box[:2] + box[2:]) - (track.box[:2] + track.box[2:])) / (2 * size))
                area_ratio = np.prod(box[2:] - box[:2]) / np.prod(size)
                if iou >= 0.15 or (distance < 0.6 and 0.4 < area_ratio < 2.5):
                    costs[i, j] = 1 - iou + 0.1 * distance
        used = set()
        if costs.size:
            rows, columns = linear_sum_assignment(costs)
            for i, j in zip(rows, columns):
                if costs[i, j] >= 1000:
                    continue
                detection = detections[j]
                track = self.tracks[i]
                track.box = np.asarray(detection["box"], dtype=float)
                track.confidence = float(detection["confidence"])
                track.last_detection_frame = frame_number
                track.source = "detector"
                track.tracking_method = "detection"
                used.add(j)
        for j, detection in enumerate(detections):
            if j not in used:
                self.counter += 1
                self.tracks.append(Track(
                    f"{self.prefix}:{detection['entity_type']}:{self.counter}",
                    detection["entity_type"], np.asarray(detection["box"], dtype=float),
                    float(detection["confidence"]), frame_number))
        return self.tracks
