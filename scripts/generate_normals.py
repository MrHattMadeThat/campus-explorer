"""Generate seamless tangent-space normal maps from diffuse textures in public/textures/."""
import os
import numpy as np
from PIL import Image, ImageFilter

TEX_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "public", "textures"))

TARGETS = [
    ("brick.jpg", "brick-normal.jpg", 3.2, 0.8),
    ("path.jpg", "path-normal.jpg", 2.6, 1.0),
    ("grass.jpg", "grass-normal.jpg", 1.8, 1.2),
    ("cc-wall.jpg", "cc-wall-normal.jpg", 1.6, 1.0),
    ("wood-floor.jpg", "wood-floor-normal.jpg", 2.0, 0.6),
]

for src_name, dst_name, strength, blur_r in TARGETS:
    src_path = os.path.join(TEX_DIR, src_name)
    dst_path = os.path.join(TEX_DIR, dst_name)
    if not os.path.exists(src_path):
        continue
    img = Image.open(src_path).convert("L")
    if blur_r > 0:
        img = img.filter(ImageFilter.GaussianBlur(radius=blur_r))
    h = np.asarray(img, dtype=np.float32) / 255.0

    # Wrap-around Sobel derivatives so normal maps tile seamlessly
    h_l = np.roll(h, 1, axis=1)
    h_r = np.roll(h, -1, axis=1)
    h_u = np.roll(h, 1, axis=0)
    h_d = np.roll(h, -1, axis=0)

    dx = (h_r - h_l) * strength
    dy = (h_d - h_u) * strength
    dz = np.ones_like(h)

    inv_len = 1.0 / np.sqrt(dx * dx + dy * dy + dz * dz)
    nx = (-dx * inv_len) * 0.5 + 0.5
    ny = (-dy * inv_len) * 0.5 + 0.5
    nz = (dz * inv_len) * 0.5 + 0.5

    rgb = np.stack([nx, ny, nz], axis=-1)
    out = Image.fromarray(np.clip(rgb * 255.0, 0, 255).astype(np.uint8), mode="RGB")
    out.save(dst_path, quality=88, optimize=True)
    print(f"[OK] {dst_name} ({os.path.getsize(dst_path) / 1024:.1f} KB)")
