from pathlib import Path
from typing import List

class ImageLoader:

    def __init__(self, image_dir: Path):
        self.image_dir = image_dir
        self.images = None

    def load_images(self) -> List[Path]:
        if self.images is not None:
            return self.images

        extensions = {"*.JPG", "*.jpg", "*.JPEG", "*.jpeg", "*.PNG", "*.png"}
        imgs = []

        for file_type in extensions:
            imgs.extend(self.image_dir.glob(file_type))

        if not imgs:
            raise RuntimeError(f"No images were found in the directory: {self.image_dir}")

        self.images = sorted(imgs)
        return self.images