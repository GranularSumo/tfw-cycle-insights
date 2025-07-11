from pathlib import Path
import random, time, requests, sys

IMG_DIR = Path(__file__).parent.parent / "images"
URL = "http://localhost:8000/detect"
SITE_ID = 1
SOURCE_TYPE = "camera"
# CAMERA_ID = 1
MIN_INTERVAL = 0.5
MAX_INTERVAL = 2

def load_images():

    cwd = Path().resolve()
    print(f"[DEBUG] cwd = {cwd}", file=sys.stderr)
    print(f"[DEBUG] IMG_DIR resolves to {IMG_DIR.resolve()}", file=sys.stderr)

    imgs = []
    for ext in ("*.JPG", "*.JPEG", "*.PNG"):
        imgs.extend(IMG_DIR.glob(ext))

    if not imgs:
        raise RuntimeError(f"No images found in {IMG_DIR}")

    return imgs

def main():
    imgs = load_images()
    print(f"[+] Loaded {len(imgs)} images from {IMG_DIR}")

    while True:
        img = random.choice(imgs)
        with img.open("rb") as f:
            files = {"image": (img.name, f, "application/octet-stream")}
            data  = {"siteId": SITE_ID, "sourceType": SOURCE_TYPE}

            try:
                resp = requests.post(URL, files=files, data=data, timeout=10)
                resp.raise_for_status()
                result = resp.json()
                print(f"→ {img.name}: count={result['count']} @ {result['timestamp']}")
            except Exception as e:
                print(f"!!! error sending {img.name}: {e}")

        delay = random.uniform(MIN_INTERVAL, MAX_INTERVAL)
        time.sleep(delay)

if __name__ == "__main__":
    main()