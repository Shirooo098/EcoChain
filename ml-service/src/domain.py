from dataclasses import dataclass
from typing import Any, Dict, List

RECYCLABLE_CLASSES: List[str] = [
    "aluminum_can_bad",
    "aluminum_can_good",
    "hdpe_bad",
    "hdpe_good",
    "paper_cup_bad",
    "paper_cup_good",
    "pet_bottle_bad",
    "pet_bottle_good",
    "plastic_cup_bad",
    "plastic_cup_good",
    "tin_can_bad",
    "tin_can_good",
]


@dataclass(frozen=True)
class LetterboxTransform:
    """Encapsulates spatial scaling and padding parameters for letterboxing."""
    scale: float
    new_w: int
    new_h: int
    pad_x: float
    pad_y: float

    @classmethod
    def compute(cls, orig_w: int, orig_h: int, target_size: int = 640) -> "LetterboxTransform":
        """Calculate letterbox padding and dimension scaling geometry."""
        scale = min(target_size / orig_w, target_size / orig_h)
        new_w = round(orig_w * scale)
        new_h = round(orig_h * scale)
        pad_x = (target_size - new_w) / 2.0
        pad_y = (target_size - new_h) / 2.0
        return cls(scale=scale, new_w=new_w, new_h=new_h, pad_x=pad_x, pad_y=pad_y)


@dataclass(frozen=True)
class BoundingBox:
    """Represents bounding box coordinates in pixel space."""
    x1: int
    y1: int
    x2: int
    y2: int

    def to_dict(self) -> Dict[str, int]:
        """Convert bounding box coordinates to JSON-serializable dictionary."""
        return {"x1": self.x1, "y1": self.y1, "x2": self.x2, "y2": self.y2}


@dataclass(frozen=True)
class DetectionResult:
    """Represents a single object detection result."""
    class_name: str
    confidence: float
    bounding_box: BoundingBox

    def to_dict(self) -> Dict[str, Any]:
        """Convert detection result to JSON-serializable dictionary."""
        return {
            "class_name": self.class_name,
            "confidence": self.confidence,
            "bounding_box": self.bounding_box.to_dict(),
        }
