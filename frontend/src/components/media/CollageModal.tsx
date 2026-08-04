"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { X, Layers, Download, RotateCcw } from "lucide-react";

interface CollageModalProps {
  imageUrls: string[];
  onClose: () => void;
  onSave: (blob: Blob) => void;
}

const BLEND_MODES: { label: string; value: GlobalCompositeOperation }[] = [
  { label: "Normal", value: "source-over" },
  { label: "Overlay", value: "overlay" },
  { label: "Multiply", value: "multiply" },
  { label: "Screen", value: "screen" },
  { label: "Soft Light", value: "soft-light" },
  { label: "Difference", value: "difference" },
];

export default function CollageModal({ imageUrls, onClose, onSave }: CollageModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [images, setImages] = useState<HTMLImageElement[]>([]);
  const [selected, setSelected] = useState<boolean[]>([]);
  const [blendMode, setBlendMode] = useState<GlobalCompositeOperation>("source-over");
  const [opacity, setOpacity] = useState(0.5);
  const [saving, setSaving] = useState(false);

  // Load all images
  useEffect(() => {
    let cancelled = false;
    const promises = imageUrls.map(
      (url) =>
        new Promise<HTMLImageElement>((resolve, reject) => {
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = url;
        })
    );
    Promise.all(promises).then((imgs) => {
      if (cancelled) return;
      setImages(imgs);
      // Select first two by default
      setSelected(imgs.map((_, i) => i < 2));
    });
    return () => { cancelled = true; };
  }, [imageUrls]);

  // Draw collage on canvas
  const drawCollage = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || images.length === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const selectedImages = images.filter((_, i) => selected[i]);
    if (selectedImages.length === 0) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    // Use the first selected image's dimensions
    const base = selectedImages[0];
    canvas.width = base.naturalWidth;
    canvas.height = base.naturalHeight;

    // Draw base image
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.drawImage(base, 0, 0, canvas.width, canvas.height);

    // Overlay subsequent selected images
    for (let i = 1; i < selectedImages.length; i++) {
      ctx.globalCompositeOperation = blendMode;
      ctx.globalAlpha = opacity;
      ctx.drawImage(selectedImages[i], 0, 0, canvas.width, canvas.height);
    }

    // Reset
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }, [images, selected, blendMode, opacity]);

  useEffect(() => {
    drawCollage();
  }, [drawCollage]);

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setSaving(true);
    canvas.toBlob(
      (blob) => {
        if (blob) onSave(blob);
        setSaving(false);
      },
      "image/png",
      1
    );
  };

  const handleReset = () => {
    setBlendMode("source-over");
    setOpacity(0.5);
    setSelected(images.map((_, i) => i < 2));
  };

  const toggleImage = (index: number) => {
    setSelected((prev) => {
      const next = [...prev];
      next[index] = !next[index];
      return next;
    });
  };

  const selectedCount = selected.filter(Boolean).length;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-[#111] border border-white/10 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-white/[0.06]">
          <div className="flex items-center gap-2 text-white">
            <Layers size={18} className="text-purple-400" />
            <span className="font-medium">Image Collage</span>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center transition-all">
            <X size={16} className="text-gray-400" />
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* Left: Image selector */}
          <div className="w-48 border-r border-white/[0.06] p-3 overflow-y-auto space-y-2 flex-shrink-0">
            <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Select images</p>
            {imageUrls.map((url, i) => (
              <button
                key={i}
                onClick={() => toggleImage(i)}
                className={`w-full rounded-lg overflow-hidden border-2 transition-all ${
                  selected[i] ? "border-purple-500 ring-1 ring-purple-500/30" : "border-white/10 opacity-50 hover:opacity-75"
                }`}
              >
                <img src={url} alt="" className="w-full h-20 object-cover" />
              </button>
            ))}
          </div>

          {/* Right: Canvas + controls */}
          <div className="flex-1 flex flex-col min-w-0 p-4">
            {/* Canvas preview */}
            <div className="flex-1 flex items-center justify-center min-h-0 mb-4 bg-black/30 rounded-xl overflow-hidden">
              {selectedCount < 2 ? (
                <p className="text-gray-500 text-sm">Select at least 2 images to create a collage</p>
              ) : (
                <canvas
                  ref={canvasRef}
                  className="max-w-full max-h-full object-contain"
                  style={{ imageRendering: "auto" }}
                />
              )}
            </div>

            {/* Controls */}
            <div className="space-y-3">
              {/* Blend mode */}
              <div className="flex items-center gap-3">
                <label className="text-xs text-gray-400 w-20 flex-shrink-0">Blend</label>
                <div className="flex flex-wrap gap-1.5">
                  {BLEND_MODES.map((mode) => (
                    <button
                      key={mode.value}
                      onClick={() => setBlendMode(mode.value)}
                      className={`px-2.5 py-1 rounded-lg text-xs transition-all ${
                        blendMode === mode.value
                          ? "bg-purple-600 text-white"
                          : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Opacity slider */}
              <div className="flex items-center gap-3">
                <label className="text-xs text-gray-400 w-20 flex-shrink-0">Opacity</label>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={opacity}
                  onChange={(e) => setOpacity(parseFloat(e.target.value))}
                  className="flex-1 accent-purple-500"
                />
                <span className="text-xs text-gray-500 w-10 text-right">{Math.round(opacity * 100)}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-white/[0.06]">
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-gray-400 hover:text-white rounded-lg hover:bg-white/10 transition-all"
          >
            <RotateCcw size={12} />
            Reset
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-1.5 text-sm text-gray-400 hover:text-white rounded-lg hover:bg-white/10 transition-all border border-white/[0.06]"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={selectedCount < 2 || saving}
              className="flex items-center gap-1.5 px-4 py-1.5 text-sm bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-all disabled:opacity-40"
            >
              <Download size={14} />
              {saving ? "Saving..." : "Save Collage"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
