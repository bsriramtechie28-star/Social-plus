#!/usr/bin/env python3
"""
Clean cloud-computing-nobg.png:
  1. Crop the top white header (CLOUD COMPUTING title) + bottom VectorStock watermark.
  2. Remove paragraph text using morphological erosion/dilation:
       - Thin characters (paragraph) don't survive erosion → erased.
       - Thick/bold heading letters survive erosion → kept.
  3. Remove thin red decorative separator lines.
  4. Recolour all surviving text pixels to pure black.
  5. Regenerate 10 perspective frames.
Run inside the API container from the project root.
"""

import os
import math
import numpy as np
from PIL import Image
from skimage import measure
from skimage.morphology import binary_erosion, binary_dilation, disk

NOBG_PNG   = "frontend/public/generated/cloud-computing-nobg.png"
CLEAN_PNG  = "frontend/public/generated/cloud-computing-clean.png"
OUTPUT_DIR = "frontend/public/generated/cloud-computing-boomerang-seq"


def perspective_frame(img_np: np.ndarray, theta: float,
                      focal_factor: float = 2.2) -> np.ndarray:
    H, W, C = img_np.shape
    f       = W * focal_factor
    cos_t, sin_t = math.cos(theta), math.sin(theta)
    xo = np.arange(W, dtype=np.float64) - W / 2.0
    yo = np.arange(H, dtype=np.float64) - H / 2.0
    denom     = cos_t * f - xo * sin_t
    valid_col = np.abs(denom) > 1e-8
    xi        = np.where(valid_col, xo * f / denom, -W)
    y_scl     = (f + xi * sin_t) / f
    XI = xi[np.newaxis, :] + W / 2.0
    YI = yo[:, np.newaxis] * y_scl[np.newaxis, :] + H / 2.0
    valid = (valid_col[np.newaxis, :] &
             (XI >= 0) & (XI < W - 1) & (YI >= 0) & (YI < H - 1))
    X0 = np.clip(np.floor(XI).astype(np.int32), 0, W - 2)
    Y0 = np.clip(np.floor(YI).astype(np.int32), 0, H - 2)
    Xf = (XI - X0)[..., np.newaxis].astype(np.float64)
    Yf = (YI - Y0)[..., np.newaxis].astype(np.float64)
    X0 = np.broadcast_to(X0, (H, W))
    c00 = img_np[Y0, X0].astype(np.float64)
    c10 = img_np[Y0, X0 + 1].astype(np.float64)
    c01 = img_np[Y0 + 1, X0].astype(np.float64)
    c11 = img_np[Y0 + 1, X0 + 1].astype(np.float64)
    out = (c00*(1-Xf)*(1-Yf) + c10*Xf*(1-Yf) +
           c01*(1-Xf)*Yf     + c11*Xf*Yf)
    return np.where(valid[..., np.newaxis], out, 0).clip(0, 255).astype(np.uint8)


def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    print(f"Loading {NOBG_PNG} ...")
    img  = Image.open(NOBG_PNG).convert("RGBA")
    W, H = img.size
    data = np.array(img, dtype=np.uint8)
    print(f"  Original size: {W}x{H}")

    # ── 1. Crop header + watermark ────────────────────────────────────────────
    # Top header (white section with CLOUD COMPUTING title): ~14 % of height
    # Bottom watermark (VectorStock bar): ~10 % of height
    top_cut = int(H * 0.14)   # ~151 px of 1080
    bot_cut = int(H * 0.10)   # ~108 px of 1080
    data = data[top_cut : H - bot_cut, :, :]
    H2 = data.shape[0]
    print(f"  Cropped: top {top_cut}px + bottom {bot_cut}px → new height {H2}px")

    # ── 2. Remove paragraph text via morphological erosion/dilation ───────────
    alpha2   = data[:, :, 3]
    bright2  = np.mean(data[:, :, :3].astype(np.float32), axis=2)

    # Mask of ALL dark visible pixels (both headings and paragraph text)
    text_mask = (alpha2 > 20) & (bright2 < 140)

    # Erode with radius 5 → thin paragraph letters (~10-14 px tall) disappear,
    # thick bold heading letters (~22-28 px tall) shrink but survive.
    eroded       = binary_erosion(text_mask, disk(5))
    # Dilate surviving seeds back to recover the full heading extent.
    heading_mask = binary_dilation(eroded, disk(9))

    # paragraph = dark pixels that were NOT part of a heading
    paragraph_mask = text_mask & ~heading_mask
    data[paragraph_mask, 3] = 0
    removed_para = int(paragraph_mask.sum())
    print(f"  Removed {removed_para:,} paragraph-text pixels")

    # ── 3. Remove thin red separator lines ───────────────────────────────────
    r_ch = data[:, :, 0].astype(np.int32)
    g_ch = data[:, :, 1].astype(np.int32)
    b_ch = data[:, :, 2].astype(np.int32)
    red_mask = (
        (r_ch - g_ch > 85) & (r_ch - b_ch > 85) &
        (r_ch > 155) & (data[:, :, 3] > 20)
    )
    red_labeled = measure.label(red_mask)
    red_props   = measure.regionprops(red_labeled)
    red_removed = 0
    for p in red_props:
        bh = p.bbox[2] - p.bbox[0]
        bw = p.bbox[3] - p.bbox[1]
        if bh < 14 or (bw > bh * 6 and bh < 22):
            data[red_labeled == p.label, 3] = 0
            red_removed += 1
    print(f"  Removed {red_removed} thin red-line clusters")

    # ── 4. Recolour all surviving dark text to pure black ─────────────────────
    alpha3  = data[:, :, 3]
    bright3 = np.mean(data[:, :, :3].astype(np.float32), axis=2)
    text_remaining = (alpha3 > 20) & (bright3 < 140)
    data[text_remaining, 0] = 0
    data[text_remaining, 1] = 0
    data[text_remaining, 2] = 0
    print(f"  Recoloured {int(text_remaining.sum()):,} heading pixels to pure black")

    # ── 5. Save cleaned image ─────────────────────────────────────────────────
    clean_img = Image.fromarray(data, "RGBA")
    clean_img.save(CLEAN_PNG, "PNG")
    print(f"  Saved → {CLEAN_PNG}")

    # ── 6. Regenerate 10 perspective frames ───────────────────────────────────
    img_np   = np.array(clean_img, dtype=np.float64)
    n_frames = 10
    max_deg  = 22.0
    for i in range(n_frames):
        t         = i / (n_frames - 1)
        angle_deg = t * max_deg
        print(f"  Frame {i+1:02d}/{n_frames}  {angle_deg:.1f}°")
        frame = Image.fromarray(perspective_frame(img_np, math.radians(angle_deg)), "RGBA")
        frame.save(os.path.join(OUTPUT_DIR, f"frame-{i+1:02d}.png"), "PNG")

    print(f"\nDone — {n_frames} frames in {OUTPUT_DIR}/")


if __name__ == "__main__":
    main()
