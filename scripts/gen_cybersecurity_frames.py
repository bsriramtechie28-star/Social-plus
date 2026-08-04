#!/usr/bin/env python3
"""
Generate 10 anti-clockwise 3D perspective-rotation frames for the cybersecurity image.
Frames are saved to frontend/public/generated/cybersecurity-boomerang-seq/
Run from the project root inside the API container.
"""

import os
import math
import numpy as np
from PIL import Image


def perspective_frame(img_np: np.ndarray, theta: float, focal_factor: float = 2.2) -> np.ndarray:
    """
    Inverse-map a Y-axis rotation of `theta` radians (positive = anti-clockwise:
    left side comes toward viewer) onto the image using bilinear interpolation.
    """
    H, W, C = img_np.shape
    f = W * focal_factor
    cos_t = math.cos(theta)
    sin_t = math.sin(theta)

    # Output coordinate grids centred at origin
    xo = np.arange(W, dtype=np.float64) - W / 2.0   # (W,)
    yo = np.arange(H, dtype=np.float64) - H / 2.0   # (H,)

    # Inverse perspective: output_x  →  input_x
    # xi = xo * f / (cos_t * f  -  xo * sin_t)
    denom = cos_t * f - xo * sin_t                    # (W,)
    valid_col = np.abs(denom) > 1e-8
    xi = np.where(valid_col, xo * f / denom, -W)      # (W,)  (off-image when invalid)

    # Y scale from depth of the input point
    zi     = xi * sin_t                                # (W,)
    y_scl  = (f + zi) / f                              # (W,)  input_y = output_y * y_scl

    # Broadcast to full 2-D grids
    XI = xi[np.newaxis, :] + W / 2.0                  # (1, W)
    YI = yo[:, np.newaxis] * y_scl[np.newaxis, :] + H / 2.0  # (H, W)

    # Validity mask
    valid = (
        valid_col[np.newaxis, :] &
        (XI >= 0) & (XI < W - 1) &
        (YI >= 0) & (YI < H - 1)
    )

    # Bilinear interpolation
    X0  = np.clip(np.floor(XI).astype(np.int32), 0, W - 2)
    Y0  = np.clip(np.floor(YI).astype(np.int32), 0, H - 2)
    X1  = X0 + 1
    Y1  = Y0 + 1
    Xf  = (XI - X0)[..., np.newaxis].astype(np.float64)   # (H, W, 1)
    Yf  = (YI - Y0)[..., np.newaxis].astype(np.float64)   # (H, W, 1)

    X0 = np.broadcast_to(X0, (H, W))
    X1 = np.broadcast_to(X1, (H, W))

    c00 = img_np[Y0, X0].astype(np.float64)
    c10 = img_np[Y0, X1].astype(np.float64)
    c01 = img_np[Y1, X0].astype(np.float64)
    c11 = img_np[Y1, X1].astype(np.float64)

    out = (
        c00 * (1 - Xf) * (1 - Yf) +
        c10 *      Xf  * (1 - Yf) +
        c01 * (1 - Xf) *      Yf  +
        c11 *      Xf  *      Yf
    )
    out = np.where(valid[..., np.newaxis], out, 0).clip(0, 255).astype(np.uint8)
    return out


def main():
    # Paths (relative to project root /app inside container)
    input_path = "frontend/public/generated/cybersecurity-nobg.png"
    output_dir = "frontend/public/generated/cybersecurity-boomerang-seq"
    os.makedirs(output_dir, exist_ok=True)

    print(f"Loading {input_path} ...")
    img = Image.open(input_path).convert("RGBA")
    img_np = np.array(img, dtype=np.float64)
    print(f"  Size: {img.size[0]}x{img.size[1]}")

    n_frames   = 10
    max_deg    = 22.0   # positive = anti-clockwise (left side forward)

    for i in range(n_frames):
        t         = i / (n_frames - 1) if n_frames > 1 else 0.0
        angle_deg = t * max_deg
        theta     = math.radians(angle_deg)

        print(f"  Frame {i+1:02d}/{n_frames}  angle={angle_deg:5.1f}°")
        frame_np  = perspective_frame(img_np, theta)
        frame_img = Image.fromarray(frame_np, "RGBA")

        out_path  = os.path.join(output_dir, f"frame-{i+1:02d}.png")
        frame_img.save(out_path, "PNG")

    print(f"\nDone — {n_frames} frames saved to {output_dir}/")


if __name__ == "__main__":
    main()
