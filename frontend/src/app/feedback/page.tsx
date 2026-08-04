"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, API_BASE } from "@/lib/api";
import { Feedback } from "@/lib/types";
import Navbar from "@/components/common/Navbar";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { Send, Star, Loader2 } from "lucide-react";

export default function FeedbackPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [feedbackList, setFeedbackList] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [rating, setRating] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }
    if (user) fetchFeedback();
  }, [user, authLoading, router]);

  const fetchFeedback = async () => {
    try {
      const data = await api.get<Feedback[]>("/feedback/");
      setFeedbackList(data);
    } catch {
      console.warn("Failed to load feedback");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitting(true);
    try {
      await api.post("/feedback/", {
        message: message.trim(),
        rating: rating > 0 ? rating : null,
      });
      setMessage("");
      setRating(0);
      fetchFeedback();
    } catch {
      console.error("Failed to submit feedback");
    } finally {
      setSubmitting(false);
    }
  };

  const timeAgo = (dateStr: string) => {
    const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
    if (seconds < 60) return "just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Feedback</h1>

        {/* Submit feedback form */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Share your feedback</h2>
          <form onSubmit={handleSubmit}>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us what you think — suggestions, bugs, or anything..."
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none"
            />
            <div className="flex items-center justify-between mt-3">
              <div className="flex items-center gap-1">
                <span className="text-sm text-gray-500 mr-2">Rating:</span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(rating === star ? 0 : star)}
                    className="focus:outline-none"
                  >
                    <Star
                      size={20}
                      className={star <= rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}
                    />
                  </button>
                ))}
              </div>
              <button
                type="submit"
                disabled={submitting || !message.trim()}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition text-sm font-medium disabled:opacity-50 flex items-center gap-2"
              >
                {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                Submit
              </button>
            </div>
          </form>
        </div>

        {/* Feedback list */}
        {feedbackList.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No feedback yet. Be the first!</p>
        ) : (
          <div className="space-y-4">
            {feedbackList.map((fb) => {
              const apiBase = API_BASE;
              const avatarSrc = fb.user.avatar_url ? `${apiBase}${fb.user.avatar_url}` : null;
              const displayName = fb.user.display_name || "User";
              return (
                <div key={fb.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-9 h-9 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-semibold text-sm overflow-hidden">
                      {avatarSrc ? (
                        <img src={avatarSrc} alt="Profile" className="h-full w-full object-contain" />
                      ) : (
                        displayName[0].toUpperCase()
                      )}
                    </div>
                    <div className="flex-1">
                      <span className="font-medium text-gray-900 text-sm">{displayName}</span>
                      <span className="text-xs text-gray-400 ml-2">{timeAgo(fb.created_at)}</span>
                    </div>
                    {fb.rating && (
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={14}
                            className={star <= fb.rating! ? "text-yellow-400 fill-yellow-400" : "text-gray-200"}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                  <p className="text-gray-600 text-sm">{fb.message}</p>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
