"use client";

import { PostOut } from "@/lib/types";
import Link from "next/link";
import {
  Heart,
  ArrowLeft,
  FileText,
  Download,
  ExternalLink,
} from "lucide-react";

const VIDEO_EXTS = [".mp4", ".webm", ".mov", ".avi"];

// Proxy media through Next.js server so external visitors can load images/videos/docs
function mediaUrl(path: string | null): string | null {
  if (!path) return null;
  return `/api/media?path=${encodeURIComponent(path)}`;
}

export default function PostDetail({ postOut }: { postOut: PostOut }) {
  const post = postOut.Post;
  const ownerName = post.owner.display_name || "User";
  const initials = ownerName
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const avatarSrc = mediaUrl(post.owner.avatar_url);

  const legacyVideoUrl =
    post.image_url && VIDEO_EXTS.some((ext) => post.image_url!.toLowerCase().endsWith(ext))
      ? post.image_url
      : null;
  const imageMediaUrl = legacyVideoUrl ? null : post.image_url;
  const videoMediaUrl = legacyVideoUrl || post.video_url;

  const mediaCount = [imageMediaUrl, videoMediaUrl, post.document_url].filter(Boolean).length;
  const hasMultiple = mediaCount >= 2;

  const stack = post.tech_stack
    ? post.tech_stack.split(",").map((t) => t.trim()).filter(Boolean)
    : [];

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <nav className="sticky top-0 z-50 bg-[#0a0a0a]/80 backdrop-blur-xl border-b border-white/[0.06]">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm"
          >
            <ArrowLeft size={16} />
            Back to Feed
          </Link>
          <span className="text-white font-semibold text-sm tracking-wide">
            Social Plus
          </span>
        </div>
      </nav>

      <main className="max-w-2xl mx-auto px-4 py-6">
        <article className="rounded-2xl bg-[#111] border border-white/[0.06] overflow-hidden">
          {/* Author header */}
          <div className="flex items-center gap-3 px-5 pt-5 pb-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white font-semibold text-sm overflow-hidden flex-shrink-0">
              {avatarSrc ? (
                <img src={avatarSrc} alt="" className="h-full w-full object-contain" />
              ) : (
                initials
              )}
            </div>
            <div className="min-w-0">
              <p className="text-white font-medium text-sm truncate">{ownerName}</p>
              <p className="text-gray-500 text-xs">
                {new Date(post.created_at).toLocaleDateString("en-US", {
                  year: "numeric", month: "long", day: "numeric",
                })}
              </p>
            </div>
          </div>

          {post.title && (
            <h1 className="px-5 text-xl font-bold text-white mb-2">{post.title}</h1>
          )}

          <div className="px-5 pb-3">
            <p className="text-[15px] text-gray-200 leading-relaxed whitespace-pre-wrap break-words">
              {post.content}
            </p>
          </div>

          {/* Media */}
          {(imageMediaUrl || videoMediaUrl || post.document_url) && (
            <div className={`mx-4 mb-4 ${hasMultiple ? "grid grid-cols-1 sm:grid-cols-2 gap-3" : ""}`}>
              {imageMediaUrl && (
                <div className="rounded-xl overflow-hidden border border-white/[0.06]">
                  <img src={mediaUrl(imageMediaUrl)!} alt="" className="w-full max-h-[480px] object-cover" loading="lazy" />
                </div>
              )}
              {videoMediaUrl && (
                <div className="rounded-xl overflow-hidden border border-white/[0.06]">
                  <video src={mediaUrl(videoMediaUrl)!} className="w-full max-h-[480px] object-contain bg-black" controls preload="metadata" />
                </div>
              )}
              {post.document_url && (
                <a
                  href={mediaUrl(post.document_url)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-3 flex items-center justify-between gap-3 text-sm text-gray-200 hover:text-white transition-colors"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <FileText size={16} className="text-blue-400 flex-shrink-0" />
                    <span className="truncate">{post.document_name || post.document_url.split("/").pop()}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-gray-400 hover:text-white flex-shrink-0">
                    <Download size={14} />
                    Open
                  </span>
                </a>
              )}
            </div>
          )}

          {/* Tech stack / status / impact */}
          {(stack.length > 0 || post.status || post.impact) && (
            <div className="px-5 pb-3 space-y-2">
              {post.status && (
                <p className="text-xs text-gray-500">Status: <span className="text-gray-300 font-medium">{post.status}</span></p>
              )}
              {post.impact && (
                <p className="text-xs text-gray-500">Impact: <span className="text-gray-300 font-medium">{post.impact}</span></p>
              )}
              {stack.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {stack.map((tag) => (
                    <span key={tag} className="px-2.5 py-1 bg-purple-500/10 text-purple-300 rounded-full text-xs">{tag}</span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Links */}
          {(post.demo_url || post.repo_url) && (
            <div className="px-5 pb-3 flex flex-wrap gap-3 text-sm">
              {post.demo_url && (
                <a href={post.demo_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-purple-400 hover:text-purple-300 transition-colors">
                  <ExternalLink size={14} /> Live Demo
                </a>
              )}
              {post.repo_url && (
                <a href={post.repo_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-gray-400 hover:text-gray-300 transition-colors">
                  <ExternalLink size={14} /> Source Code
                </a>
              )}
            </div>
          )}

          {/* Footer: votes */}
          <div className="px-5 py-3 border-t border-white/[0.06] flex items-center gap-2 text-gray-500">
            <Heart size={16} />
            <span className="text-sm">{postOut.votes} {postOut.votes === 1 ? "like" : "likes"}</span>
          </div>
        </article>

        <div className="mt-6 text-center">
          <p className="text-gray-500 text-sm mb-3">Want to like, comment, or share?</p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white text-sm font-medium rounded-xl transition-all"
          >
            Join Social Plus
          </Link>
        </div>
      </main>
    </div>
  );
}
