from pathlib import Path
from typing import Optional

class ImageLoader:
    """This class is responsible for loading the images from memory."""

    def __init__(self, image_dir: Path):
        self.image_dir = image_dir
        self.images : Optional[list[Path]] = None

    def load_images(self) -> list[Path]:
        """Retrieve all images from the directory set in the Config.
        Throws an error if no suitable images were found."""
        if self.images is not None:
            return self.images

        extensions = {"*.JPG", "*.jpg", "*.JPEG", "*.jpeg", "*.PNG", "*.png"}
        imgs : list[Path] = []

        for file_type in extensions:
            imgs.extend(self.image_dir.glob(file_type))

        if not imgs:
            raise RuntimeError(f"No images were found in the directory: {self.image_dir}")

        self.images = sorted(imgs)
        return self.images
