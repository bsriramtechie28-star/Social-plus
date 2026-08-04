"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Post } from "@/lib/types";

interface PostFormProps {
  onPostCreated: () => void;
}

export default function PostForm({ onPostCreated }: PostFormProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [techStack, setTechStack] = useState("");
  const [status, setStatus] = useState("in-progress");
  const [impact, setImpact] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [featured, setFeatured] = useState(false);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const hasImage = !!imageFile;
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();
    if (!trimmedTitle && !trimmedContent && !hasImage) {
      setError("Add a title, text, or an image to post.");
      return;
    }

    setLoading(true);
    try {
      let imageUrl: string | undefined;
      const finalTitle = trimmedTitle || (hasImage ? "Image post" : "Untitled");
      const finalContent = trimmedContent || "";

      if (imageFile) {
        const formData = new FormData();
        formData.append("file", imageFile);
        const upload = await api.post<{ url: string }>("/uploads/", formData);
        imageUrl = upload.url;
      }

      await api.post<Post>("/posts/", {
        title: finalTitle,
        content: finalContent,
        image_url: imageUrl,
        tech_stack: techStack.trim() || null,
        status: status || null,
        impact: impact.trim() || null,
        repo_url: repoUrl.trim() || null,
        demo_url: demoUrl.trim() || null,
        featured,
      });
      setTitle("");
      setContent("");
      setImageFile(null);
      setImagePreview(null);
      setTechStack("");
      setStatus("in-progress");
      setImpact("");
      setRepoUrl("");
      setDemoUrl("");
      setFeatured(false);
      setExpanded(false);
      onPostCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create post.");
    } finally {
      setLoading(false);
    }
  };

  if (!expanded) {
    return (
      <button
        onClick={() => setExpanded(true)}
        className="w-full bg-white rounded-xl shadow-sm border border-gray-200 p-4 text-left text-gray-400 hover:border-indigo-300 transition"
      >
        What&apos;s on your mind?
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      {error && (
        <div className="mb-3 rounded-lg bg-red-50 text-red-600 px-3 py-2 text-sm">
          {error}
        </div>
      )}
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Post title"
        className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
      />
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Share your thoughts..."
        rows={4}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none"
      />
      <div className="grid gap-3 md:grid-cols-2 mb-3">
        <input
          type="text"
          value={techStack}
          onChange={(e) => setTechStack(e.target.value)}
          placeholder="Tech stack (e.g., FastAPI, Postgres, Next.js)"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
        >
          <option value="in-progress">In progress</option>
          <option value="shipped">Shipped</option>
          <option value="experimental">Experimental</option>
          <option value="maintenance">Maintenance</option>
        </select>
        <input
          type="text"
          value={repoUrl}
          onChange={(e) => setRepoUrl(e.target.value)}
          placeholder="Repo URL (optional)"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
        />
        <input
          type="text"
          value={demoUrl}
          onChange={(e) => setDemoUrl(e.target.value)}
          placeholder="Demo URL (optional)"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
        />
      </div>
      <input
        type="text"
        value={impact}
        onChange={(e) => setImpact(e.target.value)}
        placeholder="Impact (e.g., Reduced latency 42%)"
        className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
      />
      <div className="mb-3 flex items-center justify-between">
        <label className="text-sm text-gray-600 cursor-pointer">
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0] || null;
              if (!file) return;
              if (file.size > 5 * 1024 * 1024) {
                setError("Image too large. Max size is 5MB.");
                return;
              }
              setError("");
              setImageFile(file);
              setImagePreview(URL.createObjectURL(file));
            }}
          />
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:border-indigo-300 transition">
            Add image
          </span>
        </label>
        <label className="flex items-center gap-2 text-sm text-gray-600">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
          />
          Featured
        </label>
        {imageFile && (
          <button
            type="button"
            onClick={() => {
              setImageFile(null);
              setImagePreview(null);
            }}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            Remove
          </button>
        )}
      </div>
      {imagePreview && (
        <img
          src={imagePreview}
          alt="Preview"
          className="rounded-lg mb-3 max-h-64 w-full object-cover"
        />
      )}
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={() => {
            setExpanded(false);
            setTitle("");
            setContent("");
            setImageFile(null);
            setImagePreview(null);
            setTechStack("");
            setStatus("in-progress");
            setImpact("");
            setRepoUrl("");
            setDemoUrl("");
            setFeatured(false);
            setError("");
          }}
          className="px-4 py-2 text-gray-500 hover:text-gray-700 transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition font-medium disabled:opacity-50"
        >
          {loading ? "Posting..." : "Post"}
        </button>
      </div>
    </form>
  );
}
