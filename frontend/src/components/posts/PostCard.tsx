"use client";

import Link from "next/link";
import { PostOut } from "@/lib/types";
import { api, API_BASE } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useState } from "react";

interface PostCardProps {
  post: PostOut;
  onDelete?: () => void;
  onVoteChange?: () => void;
}

export default function PostCard({ post, onDelete, onVoteChange }: PostCardProps) {
  const { user } = useAuth();
  const { Post: p, votes } = post;
  const [voteCount, setVoteCount] = useState(votes);
  const [voting, setVoting] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const apiBase = API_BASE;
  const avatarSrc = p.owner.avatar_url ? `${apiBase}${p.owner.avatar_url}` : null;

  const isOwner = user?.id === p.owner_id;

  const handleVote = async () => {
    if (voting) return;
    setVoting(true);
    try {
      await api.post("/vote/", { post_id: p.id, dir: 1 });
      setVoteCount((v) => v + 1);
      onVoteChange?.();
    } catch {
      // Already voted — try to remove
      try {
        await api.post("/vote/", { post_id: p.id, dir: 0 });
        setVoteCount((v) => v - 1);
        onVoteChange?.();
      } catch { /* ignore */ }
    } finally {
      setVoting(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this post?")) return;
    try {
      await api.delete(`/posts/${p.id}`);
      onDelete?.();
    } catch { /* ignore */ }
  };

  const timeAgo = (dateStr: string) => {
    const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
    if (seconds < 60) return "just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  const stack = p.tech_stack
    ? p.tech_stack.split(",").map((t) => t.trim()).filter(Boolean)
    : [];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-semibold overflow-hidden">
          {avatarSrc ? (
            <img src={avatarSrc} alt="Profile" className="h-full w-full object-contain" />
          ) : (
            (p.owner.display_name || "U")[0].toUpperCase()
          )}
        </div>
        <div>
          <Link href={`/profile/${p.owner_id}`} className="font-medium text-gray-900 hover:text-indigo-600">
            {p.owner.display_name || "User"}
          </Link>
          <p className="text-xs text-gray-400">{timeAgo(p.created_at)}</p>
        </div>
      </div>

      <Link href={`/post/${p.id}`}>
        <h2 className="text-lg font-semibold text-gray-900 mb-2 hover:text-indigo-600 transition">
          {p.title}
        </h2>
      </Link>

      <p className="text-gray-600 mb-4 line-clamp-3">{p.content}</p>

      {(p.status || p.impact || stack.length > 0) && (
        <div className="mb-4 space-y-2 text-sm text-gray-500">
          {p.status && <div>Status: <span className="font-medium text-gray-700">{p.status}</span></div>}
          {p.impact && <div>Impact: <span className="font-medium text-gray-700">{p.impact}</span></div>}
          {stack.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {stack.map((tag) => (
                <span key={tag} className="px-2 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {p.image_url && (
        <img
          src={`${apiBase}${p.image_url}`}
          alt={p.title}
          className="rounded-lg mb-4 max-h-80 w-full object-cover cursor-pointer hover:opacity-90 transition"
          onClick={() => setLightboxSrc(`${apiBase}${p.image_url}`)}
        />
      )}

      {(p.demo_url || p.repo_url) && (
        <div className="flex flex-wrap gap-3 mb-4 text-sm">
          {p.demo_url && (
            <a href={p.demo_url} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">
              Live demo
            </a>
          )}
          {p.repo_url && (
            <a href={p.repo_url} target="_blank" rel="noreferrer" className="text-gray-600 hover:underline">
              Source code
            </a>
          )}
        </div>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <div className="flex items-center gap-4">
          <button
            onClick={handleVote}
            disabled={voting}
            className="flex items-center gap-1 text-gray-500 hover:text-indigo-600 transition"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            <span className="text-sm">{voteCount}</span>
          </button>

          <Link href={`/post/${p.id}`} className="flex items-center gap-1 text-gray-500 hover:text-indigo-600 transition">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <span className="text-sm">Comments</span>
          </Link>
        </div>

        {isOwner && (
          <button
            onClick={handleDelete}
            className="text-gray-400 hover:text-red-500 transition text-sm"
          >
            Delete
          </button>
        )}
      </div>

      {/* Image lightbox */}
      {lightboxSrc && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" onClick={() => setLightboxSrc(null)}>
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
          <div className="relative max-w-[90vw] max-h-[90vh]">
            <button
              onClick={() => setLightboxSrc(null)}
              className="absolute -top-10 right-0 text-white/70 hover:text-white transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <img
              src={lightboxSrc}
              alt="Expanded view"
              className="max-w-full max-h-[85vh] object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  );
}
