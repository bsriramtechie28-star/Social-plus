#!/usr/bin/env python3
"""
Process cloud computing.avif for hover animation:
  1. Crop the white CLOUD COMPUTING header and VectorStock watermark border.
  2. Remove only the small paragraph text under each heading using morphological ops.
  3. Recolour all remaining text to pure black (bold look).
  4. Remove the background (direct colour-distance key on the cyan) → transparent.
  5. Generate 10 perspective frames.
Run from project root inside the API container.
"""

import os, math
import numpy as np
from PIL import Image
from skimage import measure
from skimage.morphology import erosion, dilation, disk

INPUT_AVIF = "frontend/public/generated/cloud computing.avif"
CLEAN_PNG  = "frontend/public/generated/cloud-computing-clean.png"
OUTPUT_DIR = "frontend/public/generated/cloud-computing-boomerang-seq"


def perspective_frame(img_np: np.ndarray, theta: float, focal: float = 2.2) -> np.ndarray:
    H, W, _ = img_np.shape
    f = W * focal
    cos_t, sin_t = math.cos(theta), math.sin(theta)
    xo = np.arange(W, dtype=np.float64) - W / 2.0
    yo = np.arange(H, dtype=np.float64) - H / 2.0
    denom = cos_t * f - xo * sin_t
    valid = np.abs(denom) > 1e-8
    xi = np.where(valid, xo * f / denom, -W)
    y_scl = (f + xi * sin_t) / f
    XI = xi[np.newaxis, :] + W / 2.0
    YI = yo[:, np.newaxis] * y_scl[np.newaxis, :] + H / 2.0
    ok = valid[np.newaxis, :] & (XI >= 0) & (XI < W-1) & (YI >= 0) & (YI < H-1)
    X0 = np.clip(np.floor(XI).astype(np.int32), 0, W-2)
    Y0 = np.clip(np.floor(YI).astype(np.int32), 0, H-2)
    Xf = (XI - X0)[..., np.newaxis].astype(np.float64)
    Yf = (YI - Y0)[..., np.newaxis].astype(np.float64)
    X0b = np.broadcast_to(X0, (H, W))
    c00 = img_np[Y0, X0b].astype(np.float64)
    c10 = img_np[Y0, X0b+1].astype(np.float64)
    c01 = img_np[Y0+1, X0b].astype(np.float64)
    c11 = img_np[Y0+1, X0b+1].astype(np.float64)
    out = c00*(1-Xf)*(1-Yf) + c10*Xf*(1-Yf) + c01*(1-Xf)*Yf + c11*Xf*Yf
    return np.where(ok[..., np.newaxis], out, 0).clip(0, 255).astype(np.uint8)


def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    print(f"Loading {INPUT_AVIF} ...")
    img  = Image.open(INPUT_AVIF).convert("RGBA")
    W, H = img.size
    data = np.array(img, dtype=np.uint8)
    print(f"  Size: {W}x{H}")

    # ── 1. Crop white header + watermark border ───────────────────────────────
    top_cut = int(H * 0.135)   # ~146 px  — removes CLOUD COMPUTING title
    bot_cut = int(H * 0.095)   # ~103 px  — removes VectorStock bar
    data = data[top_cut : H - bot_cut, :, :]
    H2 = data.shape[0]
    print(f"  Cropped top {top_cut}px + bottom {bot_cut}px → {W}x{H2}")

    # ── 2. Remove paragraph text (keep bold headings) ─────────────────────────
    alpha2  = data[:, :, 3]
    bright2 = np.mean(data[:, :, :3].astype(np.float32), axis=2)
    G_ch    = data[:, :, 1].astype(np.float32)
    B_ch    = data[:, :, 2].astype(np.float32)

    # Exclude cyan background pixels (G≈195, B≈212 even with AVIF noise G stays>140)
    # Raise brightness threshold to 155 to catch AVIF-compressed dark text
    not_cyan  = ~((G_ch > 140) & (B_ch > 150))
    text_mask = (alpha2 > 10) & (bright2 < 155) & not_cyan

    # disk(3) erosion: kills thin paragraph chars (~8-10 px stroke), but bold
    # heading strokes (~5-8 px wide) still leave a surviving centre strip.
    # disk(7) dilation recovers full heading extent.
    eroded       = erosion(text_mask, disk(3))
    heading_mask = dilation(eroded, disk(7))

    # Erase only the paragraph pixels; keep original colors on everything else
    para_mask = text_mask & ~heading_mask
    data[para_mask, 3] = 0
    data[para_mask, :3] = 0
    print(f"  Erased {int(para_mask.sum()):,} paragraph pixels")

    # ── 4. Remove cyan background → transparent ───────────────────────────────
    # Sample 8 anchor points to identify the background cyan colour
    px = data.astype(np.int32)
    anchors = [
        (0, 0), (W-1, 0), (0, H2-1), (W-1, H2-1),
        (W//2, 0), (W//2, H2-1), (0, H2//2), (W-1, H2//2),
    ]
    bgR = bgG = bgB = 0.0
    for ax, ay in anchors:
        bgR += px[ay, ax, 0]; bgG += px[ay, ax, 1]; bgB += px[ay, ax, 2]
    n = len(anchors)
    bgR /= n; bgG /= n; bgB /= n
    print(f"  Background colour sampled: R={bgR:.0f} G={bgG:.0f} B={bgB:.0f}")

    dr = px[:, :, 0] - bgR
    dg = px[:, :, 1] - bgG
    db = px[:, :, 2] - bgB
    dist = np.sqrt(dr*dr + dg*dg + db*db)

    # Keep only pixels that are clearly NOT the background colour
    FULL_CUT = 82   # AVIF compression adds ~30-50 units of noise; needs wider cut
    FEATHER  = 145  # feather edge for smooth anti-alias transition
    old_alpha = data[:, :, 3].astype(np.float32)
    new_alpha = np.where(
        dist < FULL_CUT, 0.0,
        np.where(dist < FEATHER,
                 old_alpha * (dist - FULL_CUT) / (FEATHER - FULL_CUT),
                 old_alpha)
    )
    data[:, :, 3] = np.clip(new_alpha, 0, 255).astype(np.uint8)
    removed_bg = int((data[:, :, 3] == 0).sum() - (old_alpha == 0).sum())
    print(f"  Removed ~{removed_bg:,} background pixels")

    # ── 5. Save clean PNG ─────────────────────────────────────────────────────
    clean = Image.fromarray(data, "RGBA")
    clean.save(CLEAN_PNG, "PNG")
    print(f"  Saved → {CLEAN_PNG}")

    # ── 6. Generate 10 perspective frames ─────────────────────────────────────
    img_np = np.array(clean, dtype=np.float64)
    for i in range(10):
        t     = i / 9
        deg   = t * 22.0
        theta = math.radians(deg)
        print(f"  Frame {i+1:02d}/10  {deg:.1f}°")
        frame = Image.fromarray(perspective_frame(img_np, theta), "RGBA")
        frame.save(os.path.join(OUTPUT_DIR, f"frame-{i+1:02d}.png"), "PNG")

    print(f"\nDone — 10 frames saved to {OUTPUT_DIR}/")


if __name__ == "__main__":
    main()
