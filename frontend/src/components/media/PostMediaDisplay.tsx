"use client";

import { useState, useCallback, useRef } from "react";
import { FileText, Download, Pencil, Trash2, Trash, Undo2, Play, Pause, Eye, X } from "lucide-react";
import MediaToolbar from "./MediaToolbar";
import type { Post } from "@/lib/types";

interface UnifiedMediaItem {
  key: string;
  mediaType: "image" | "video" | "document";
  isLegacy: boolean;
  fullUrl: string;
  rawUrl: string;
  mediaId?: number;
  legacyField?: "image_url" | "video_url" | "document_url";
  name?: string;
}

interface PostMediaDisplayProps {
  post: Post;
  isOwner: boolean;
  apiBase: string;
  onDeleteLegacyMedia: (postId: number, field: "image_url" | "video_url" | "document_url") => void;
  onDeleteMediaItem: (postId: number, mediaId: number, mediaType: string) => void;
  onUnifiedReorder: (postId: number, orderedKeys: string[]) => void;
  onLightbox: (src: string) => void;
  onAddMedia?: (postId: number) => void;
  deletingMedia: string | null;
  renamingDocPostId: number | null;
  renameDocValue: string;
  onRenameStart: (postId: number, currentName: string) => void;
  onRenameChange: (value: string) => void;
  onRenameSubmit: (postId: number) => void;
  onRenameCancel: () => void;
}

export default function PostMediaDisplay({
  post,
  isOwner,
  apiBase,
  onDeleteLegacyMedia,
  onDeleteMediaItem,
  onUnifiedReorder,
  onLightbox,
  onAddMedia,
  deletingMedia,
  renamingDocPostId,
  renameDocValue,
  onRenameStart,
  onRenameChange,
  onRenameSubmit,
  onRenameCancel,
}: PostMediaDisplayProps) {
  // Drag state
  const [dragKey, setDragKey] = useState<string | null>(null);
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);

  // Split-to-confirm delete state
  const [splitMediaKey, setSplitMediaKey] = useState<string | null>(null);
  const [splitAnimating, setSplitAnimating] = useState(false);

  // Video play state
  const videoRefs = useRef<Map<string, HTMLVideoElement>>(new Map());
  const [playingVideos, setPlayingVideos] = useState<Set<string>>(new Set());

  // Document preview state
  const [previewDoc, setPreviewDoc] = useState<{ url: string; name: string } | null>(null);

  const handleSplitOpen = useCallback((key: string) => {
    setSplitMediaKey(key);
    requestAnimationFrame(() => setSplitAnimating(true));
  }, []);

  const handleSplitClose = useCallback(() => {
    setSplitAnimating(false);
    setTimeout(() => setSplitMediaKey(null), 400);
  }, []);

  const handleSplitConfirmRemove = useCallback((removeFn: () => void) => {
    removeFn();
    setSplitMediaKey(null);
    setSplitAnimating(false);
  }, []);

  const toggleVideoPlay = useCallback((key: string) => {
    const video = videoRefs.current.get(key);
    if (!video) return;
    if (video.paused) {
      video.play();
      setPlayingVideos((prev) => new Set(prev).add(key));
    } else {
      video.pause();
      setPlayingVideos((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }
  }, []);

  // Detect legacy video stored in image_url field
  const legacyVideoUrl = !post.video_url && post.image_url && /\.(mp4|webm|mov|avi)$/i.test(post.image_url) ? post.image_url : null;
  const imageMediaUrl = legacyVideoUrl ? null : post.image_url;
  const videoMediaUrl = post.video_url || legacyVideoUrl;
  const vidField = legacyVideoUrl ? ("image_url" as const) : ("video_url" as const);

  const allMedia = post.media || [];
  const extraImages = allMedia.filter((m) => m.media_type === "image");
  const extraVideos = allMedia.filter((m) => m.media_type === "video");
  const extraDocs = allMedia.filter((m) => m.media_type === "document");

  // === Build unified items list ===
  const unifiedItems: UnifiedMediaItem[] = [];

  if (imageMediaUrl) {
    unifiedItems.push({
      key: "legacy-image_url", mediaType: "image", isLegacy: true,
      fullUrl: `${apiBase}${imageMediaUrl}`, rawUrl: imageMediaUrl, legacyField: "image_url",
    });
  }
  for (const m of extraImages) {
    unifiedItems.push({
      key: `media-${m.id}`, mediaType: "image", isLegacy: false,
      fullUrl: `${apiBase}${m.url}`, rawUrl: m.url, mediaId: m.id,
    });
  }

  if (videoMediaUrl) {
    unifiedItems.push({
      key: `legacy-${vidField}`, mediaType: "video", isLegacy: true,
      fullUrl: `${apiBase}${videoMediaUrl}`, rawUrl: videoMediaUrl, legacyField: vidField,
    });
  }
  for (const m of extraVideos) {
    unifiedItems.push({
      key: `media-${m.id}`, mediaType: "video", isLegacy: false,
      fullUrl: `${apiBase}${m.url}`, rawUrl: m.url, mediaId: m.id,
    });
  }

  if (post.document_url) {
    unifiedItems.push({
      key: "legacy-document_url", mediaType: "document", isLegacy: true,
      fullUrl: `${apiBase}${post.document_url}`, rawUrl: post.document_url, legacyField: "document_url",
      name: post.document_name || post.document_url.split("/").pop(),
    });
  }
  for (const m of extraDocs) {
    unifiedItems.push({
      key: `media-${m.id}`, mediaType: "document", isLegacy: false,
      fullUrl: `${apiBase}${m.url}`, rawUrl: m.url, mediaId: m.id,
      name: m.name || m.url.split("/").pop(),
    });
  }

  // Split into visual (image/video) and documents
  const visualItems = unifiedItems.filter((i) => i.mediaType !== "document");
  const documentItems = unifiedItems.filter((i) => i.mediaType === "document");

  const totalItems = unifiedItems.length;
  const canDrag = isOwner && totalItems > 1;

  // === Drag handlers ===
  const handleDragStart = (key: string, e: React.DragEvent) => {
    setDragKey(key);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", key);
  };

  const handleDragOver = (key: string, e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.types.includes("Files")) return;
    if (dragKey && dragKey !== key) {
      e.dataTransfer.dropEffect = "move";
      setDragOverKey(key);
    }
  };

  const handleDrop = (dropKey: string, e: React.DragEvent) => {
    e.preventDefault();
    setDragOverKey(null);
    if (!dragKey || dragKey === dropKey) {
      setDragKey(null);
      return;
    }
    const keys = unifiedItems.map((i) => i.key);
    const fromIdx = keys.indexOf(dragKey);
    const toIdx = keys.indexOf(dropKey);
    if (fromIdx === -1 || toIdx === -1) {
      setDragKey(null);
      return;
    }
    const newKeys = [...keys];
    const [moved] = newKeys.splice(fromIdx, 1);
    newKeys.splice(toIdx, 0, moved);
    onUnifiedReorder(post.id, newKeys);
    setDragKey(null);
  };

  const handleDragEnd = () => {
    setDragKey(null);
    setDragOverKey(null);
  };

  if (totalItems === 0 && !isOwner) return null;

  // === Helpers ===
  const getRemoveFn = (item: UnifiedMediaItem) => {
    if (item.isLegacy) return () => onDeleteLegacyMedia(post.id, item.legacyField!);
    return () => onDeleteMediaItem(post.id, item.mediaId!, item.mediaType);
  };

  const dragClasses = (key: string) =>
    `${canDrag ? "cursor-grab active:cursor-grabbing" : ""} ${
      dragOverKey === key ? "ring-2 ring-blue-500/50 scale-[0.98]" : ""
    } ${dragKey === key ? "opacity-50 scale-95" : ""}`;

  const dragProps = (key: string) =>
    canDrag
      ? {
          draggable: true,
          onDragStart: (e: React.DragEvent) => handleDragStart(key, e),
          onDragOver: (e: React.DragEvent) => handleDragOver(key, e),
          onDrop: (e: React.DragEvent) => handleDrop(key, e),
          onDragEnd: handleDragEnd,
        }
      : { draggable: false };

  // Split-confirm overlay for images (with split animation)
  const renderImageSplitOverlay = (key: string, imgSrc: string, removeFn: () => void) => {
    if (splitMediaKey !== key) return null;
    return (
      <div className="absolute inset-0 z-30 flex items-center justify-center">
        <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />
        <div
          className="absolute inset-0 transition-transform duration-400 ease-out"
          style={{ clipPath: "inset(0 50% 0 0)", transform: splitAnimating ? "translateX(-40px)" : "translateX(0)" }}
        >
          <img crossOrigin="anonymous" src={imgSrc} alt="" className="w-full h-full object-cover" />
        </div>
        <div
          className="absolute inset-0 transition-transform duration-400 ease-out"
          style={{ clipPath: "inset(0 0 0 50%)", transform: splitAnimating ? "translateX(40px)" : "translateX(0)" }}
        >
          <img crossOrigin="anonymous" src={imgSrc} alt="" className="w-full h-full object-cover" />
        </div>
        <div className={`relative z-10 flex flex-col gap-2 transition-opacity duration-300 ${splitAnimating ? "opacity-100" : "opacity-0"}`}>
          <button
            onClick={() => handleSplitConfirmRemove(removeFn)}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/90 hover:bg-red-500 text-white text-sm font-medium transition-all shadow-lg"
          >
            <Trash size={14} /> Remove
          </button>
          <button
            onClick={handleSplitClose}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 hover:bg-white/30 text-white text-sm font-medium transition-all shadow-lg backdrop-blur-sm"
          >
            <Undo2 size={14} /> Keep
          </button>
        </div>
      </div>
    );
  };

  // Confirm overlay for videos/documents
  const renderConfirmOverlay = (key: string, removeFn: () => void, label: string) => {
    if (splitMediaKey !== key) return null;
    return (
      <div className="absolute inset-0 z-30 flex items-center justify-center">
        <div className="absolute inset-0 bg-black/70 backdrop-blur-[2px]" />
        <div className={`relative z-10 flex items-center gap-3 transition-opacity duration-300 ${splitAnimating ? "opacity-100" : "opacity-0"}`}>
          <span className="text-white text-sm font-medium">Remove this {label}?</span>
          <button
            onClick={handleSplitClose}
            className="px-4 py-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white text-sm font-medium transition-all shadow-lg backdrop-blur-sm"
          >
            Cancel
          </button>
          <button
            onClick={() => handleSplitConfirmRemove(removeFn)}
            className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-500/90 hover:bg-red-500 text-white text-sm font-medium transition-all shadow-lg"
          >
            <Trash size={14} /> Remove
          </button>
        </div>
      </div>
    );
  };

  // === Render items ===
  const renderImage = (item: UnifiedMediaItem, inGrid: boolean) => {
    const removeFn = getRemoveFn(item);
    return (
      <div
        key={item.key}
        {...dragProps(item.key)}
        className={`relative group rounded-xl overflow-hidden border border-white/[0.06] transition-all select-none ${dragClasses(item.key)}`}
      >
        {isOwner && <MediaToolbar onRemove={() => handleSplitOpen(item.key)} />}
        {renderImageSplitOverlay(item.key, item.fullUrl, removeFn)}
        <img
          crossOrigin="anonymous"
          src={item.fullUrl}
          alt=""
          draggable={false}
          onDragStart={(e) => e.preventDefault()}
          style={{ WebkitUserDrag: "none" } as React.CSSProperties}
          className={`w-full object-cover pointer-events-none select-none hover:scale-[1.01] transition-transform duration-500 ${
            inGrid ? "h-48 sm:h-56" : "h-auto max-h-[480px] object-contain"
          }`}
          loading="lazy"
        />
        <div className="absolute inset-0 z-0 cursor-pointer" onClick={() => onLightbox(item.fullUrl)} />
      </div>
    );
  };

  const renderVideo = (item: UnifiedMediaItem, inGrid: boolean) => {
    const removeFn = getRemoveFn(item);
    const isPlaying = playingVideos.has(item.key);
    return (
      <div
        key={item.key}
        onDragOver={canDrag ? (e: React.DragEvent) => handleDragOver(item.key, e) : undefined}
        onDrop={canDrag ? (e: React.DragEvent) => handleDrop(item.key, e) : undefined}
        className={`relative group rounded-xl overflow-hidden border border-white/[0.06] bg-black transition-all select-none ${dragClasses(item.key)}`}
      >
        {isOwner && <MediaToolbar onRemove={() => handleSplitOpen(item.key)} />}
        {renderConfirmOverlay(item.key, removeFn, "video")}
        <video
          ref={(el) => {
            if (el) videoRefs.current.set(item.key, el);
            else videoRefs.current.delete(item.key);
          }}
          crossOrigin="anonymous"
          src={item.fullUrl}
          className={`w-full object-contain bg-black pointer-events-none select-none ${
            inGrid ? "h-48 sm:h-56 object-cover" : "max-h-[480px]"
          }`}
          preload="metadata"
          onEnded={() =>
            setPlayingVideos((prev) => {
              const next = new Set(prev);
              next.delete(item.key);
              return next;
            })
          }
        />
        {/* Overlay: acts as BOTH drag source and play/pause click target */}
        <div
          className={`absolute inset-0 z-10 flex items-center justify-center ${canDrag ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"}`}
          draggable={canDrag}
          onDragStart={canDrag ? (e: React.DragEvent) => handleDragStart(item.key, e) : undefined}
          onDragEnd={canDrag ? handleDragEnd : undefined}
          onClick={() => toggleVideoPlay(item.key)}
        >
          {!isPlaying && (
            <div className="w-12 h-12 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center transition-transform hover:scale-110">
              <Play size={20} className="text-white ml-1" fill="white" />
            </div>
          )}
          {isPlaying && (
            <div className="w-12 h-12 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Pause size={20} className="text-white" fill="white" />
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderDocument = (item: UnifiedMediaItem) => {
    const removeFn = getRemoveFn(item);
    const isLegacyDoc = item.isLegacy;
    const downloadUrl = `${apiBase}/uploads/download/${item.rawUrl.split("/").pop()}?name=${encodeURIComponent(item.name || item.rawUrl.split("/").pop() || "document")}`;

    return (
      <div
        key={item.key}
        {...dragProps(item.key)}
        className={`relative group rounded-xl border border-white/[0.06] bg-white/[0.03] overflow-hidden transition-all ${dragClasses(item.key)}`}
      >
        {renderConfirmOverlay(item.key, removeFn, "document")}
        <div className="px-4 py-3 flex items-center">
          {isLegacyDoc && renamingDocPostId === post.id ? (
            <form className="flex items-center gap-2 flex-1" onSubmit={(e) => { e.preventDefault(); onRenameSubmit(post.id); }}>
              <FileText size={16} className="text-blue-400 flex-shrink-0" />
              <input
                autoFocus
                value={renameDocValue}
                onChange={(e) => onRenameChange(e.target.value)}
                onBlur={() => onRenameSubmit(post.id)}
                onKeyDown={(e) => { if (e.key === "Escape") onRenameCancel(); }}
                className="flex-1 bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-sm text-white outline-none focus:border-purple-500/50"
              />
            </form>
          ) : (
            <>
              <span className="flex items-center gap-2 min-w-0 flex-1">
                <FileText size={16} className="text-blue-400 flex-shrink-0" />
                <span className="truncate text-sm text-gray-200">{item.name || item.rawUrl.split("/").pop()}</span>
              </span>
              <button
                onClick={() => setPreviewDoc({ url: item.fullUrl, name: item.name || item.rawUrl.split("/").pop() || "Document" })}
                className="inline-flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 px-2 py-1 rounded-lg hover:bg-blue-500/10 transition-all flex-shrink-0"
              >
                <Eye size={13} /> Preview
              </button>
              <a
                href={downloadUrl}
                download
                className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-white px-2 py-1 rounded-lg hover:bg-white/5 transition-all flex-shrink-0"
              >
                <Download size={13} /> Download
              </a>
              {isOwner && isLegacyDoc && (
                <button
                  onClick={() => onRenameStart(post.id, post.document_name || post.document_url!.split("/").pop() || "")}
                  className="ml-2 w-6 h-6 rounded-full hover:bg-white/10 flex items-center justify-center transition-all flex-shrink-0"
                  title="Rename"
                >
                  <Pencil size={12} className="text-gray-400" />
                </button>
              )}
              {isOwner && (
                <button
                  onClick={() => handleSplitOpen(item.key)}
                  className="ml-1 w-6 h-6 rounded-full hover:bg-red-500/15 flex items-center justify-center transition-all flex-shrink-0"
                  title="Remove"
                >
                  <Trash2 size={12} className="text-gray-400 hover:text-red-400" />
                </button>
              )}
            </>
          )}
        </div>
      </div>
    );
  };

  const inGrid = visualItems.length >= 2;

  return (
    <div className="mx-4 mt-3 space-y-2">
      {visualItems.length > 0 && (
        <div className={inGrid ? "grid grid-cols-2 gap-2" : ""}>
          {visualItems.map((item) =>
            item.mediaType === "image"
              ? renderImage(item, inGrid)
              : renderVideo(item, inGrid)
          )}
        </div>
      )}
      {documentItems.map((item) => renderDocument(item))}

      {/* Document Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" onClick={() => setPreviewDoc(null)}>
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
          <div className="relative w-full max-w-4xl h-[85vh] rounded-2xl bg-[#141418] border border-white/[0.08] shadow-2xl overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06] flex-shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <FileText size={16} className="text-blue-400 flex-shrink-0" />
                <span className="text-sm font-medium text-white truncate">{previewDoc.name}</span>
              </div>
              <button onClick={() => setPreviewDoc(null)} className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-all">
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 bg-white">
              {/\.(pdf)$/i.test(previewDoc.name) ? (
                <iframe src={previewDoc.url} className="w-full h-full border-0" title="Document Preview" />
              ) : /\.(jpe?g|png|gif|webp|svg|bmp)$/i.test(previewDoc.name) ? (
                <div className="w-full h-full flex items-center justify-center bg-[#0a0a14] p-4">
                  <img src={previewDoc.url} alt={previewDoc.name} className="max-w-full max-h-full object-contain" />
                </div>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-[#0a0a14] gap-4 p-8">
                  <FileText size={48} className="text-gray-500" />
                  <p className="text-gray-400 text-sm text-center">Preview not available for this file type.</p>
                  <a
                    href={previewDoc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm rounded-lg transition-all"
                  >
                    Open in New Tab
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
