#!/usr/bin/env python3
"""
Remove background from cybersecurity.png using rembg (U²-Net AI).
Saves cybersecurity-nobg.png with a fully transparent background.
Run from project root inside the API container.
"""

import io
import os
from PIL import Image
from rembg import remove

INPUT  = "frontend/public/generated/cybersecurity.png"
OUTPUT = "frontend/public/generated/cybersecurity-nobg.png"

print(f"Loading {INPUT} ...")
with open(INPUT, "rb") as f:
    raw = f.read()

print("Removing background (U²-Net) — downloading model on first run ...")
result_bytes = remove(raw)

img = Image.open(io.BytesIO(result_bytes)).convert("RGBA")
print(f"  Result size: {img.size[0]}x{img.size[1]}")

img.save(OUTPUT, "PNG")
print(f"Saved → {OUTPUT}")
