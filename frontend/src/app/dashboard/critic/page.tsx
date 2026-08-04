"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Star, Send, Loader2, MessageSquare, ThumbsUp, Lightbulb, Wrench,
  ChevronDown, Package,
} from "lucide-react";
import { api } from "@/lib/api";
import { AppBackButton } from "@/components/common/AppHistoryButtons";
import type { Book, BookReview, BookStats, Order } from "@/lib/types";

interface PlatformSuggestion {
  id: number;
  user_id: number;
  category: string;
  message: string;
  created_at: string;
  username: string;
}

export default function CriticPage() {
  const [tab, setTab] = useState<"products" | "platform">("products");
  const [purchasedBooks, setPurchasedBooks] = useState<Book[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [myReviews, setMyReviews] = useState<BookReview[]>([]);
  const [suggestions, setSuggestions] = useState<PlatformSuggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedBookId, setExpandedBookId] = useState<number | null>(null);
  const [bookStats, setBookStats] = useState<Record<number, BookStats>>({});

  // Review form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  // Platform suggestion form state
  const [suggestionCategory, setSuggestionCategory] = useState<"liked" | "needed" | "improve">("liked");
  const [suggestionText, setSuggestionText] = useState("");
  const [submittingSuggestion, setSubmittingSuggestion] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get<Book[]>("/books/my-purchases").catch(() => []),
      api.get<Order[]>("/orders/").catch(() => []),
      api.get<BookReview[]>("/books/my-reviews").catch(() => []),
      api.get<PlatformSuggestion[]>("/platform-suggestions/").catch(() => []),
    ]).then(([books, ords, reviews, suggs]) => {
      setPurchasedBooks(books);
      setOrders(ords.filter((o) => o.status === "paid"));
      setMyReviews(reviews);
      setSuggestions(suggs);
      // Auto-fetch stats for all purchased books
      for (const book of books) {
        api.get<BookStats>(`/books/${book.id}/stats`)
          .then((stats) => setBookStats((prev) => ({ ...prev, [book.id]: stats })))
          .catch(() => {});
      }
    }).finally(() => setLoading(false));
  }, []);

  const fetchBookStats = async (bookId: number) => {
    if (bookStats[bookId]) return;
    try {
      const stats = await api.get<BookStats>(`/books/${bookId}/stats`);
      setBookStats((prev) => ({ ...prev, [bookId]: stats }));
    } catch { /* ignore */ }
  };

  const toggleBook = (bookId: number) => {
    if (expandedBookId === bookId) {
      setExpandedBookId(null);
    } else {
      setExpandedBookId(bookId);
      fetchBookStats(bookId);
      setReviewRating(5);
      setReviewText("");
    }
  };

  const handleSubmitReview = async (bookId: number) => {
    if (!reviewText.trim()) return;
    setSubmittingReview(true);
    try {
      await api.post(`/books/${bookId}/reviews`, { rating: reviewRating, comment: reviewText });
      setReviewText("");
      setReviewRating(5);
      // Refresh
      const [stats, reviews] = await Promise.all([
        api.get<BookStats>(`/books/${bookId}/stats`),
        api.get<BookReview[]>("/books/my-reviews"),
      ]);
      setBookStats((prev) => ({ ...prev, [bookId]: stats }));
      setMyReviews(reviews);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleSubmitSuggestion = async () => {
    if (!suggestionText.trim()) return;
    setSubmittingSuggestion(true);
    try {
      await api.post("/platform-suggestions/", { category: suggestionCategory, message: suggestionText });
      setSuggestionText("");
      const suggs = await api.get<PlatformSuggestion[]>("/platform-suggestions/");
      setSuggestions(suggs);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to submit");
    } finally {
      setSubmittingSuggestion(false);
    }
  };

  const renderStars = (rating: number, interactive = false, onChange?: (r: number) => void) => (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={interactive ? 20 : 14}
          className={`${i <= rating ? "text-yellow-400 fill-yellow-400" : "text-gray-600"} ${interactive ? "cursor-pointer hover:scale-110 transition-transform" : ""}`}
          onClick={interactive && onChange ? () => onChange(i) : undefined}
        />
      ))}
    </span>
  );

  const reviewedBookIds = new Set(myReviews.map((r) => r.book_id));

  const categoryConfig = {
    liked: { icon: ThumbsUp, label: "What I Liked", color: "text-green-400", bg: "bg-green-500/10 border-green-500/20" },
    needed: { icon: Lightbulb, label: "What I Need", color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20" },
    improve: { icon: Wrench, label: "What to Improve", color: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/20" },
  };

  return (
    <div className="min-h-screen bg-[#0a0a12] text-white">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-[#0a0a12]/80 backdrop-blur-xl border-b border-white/[0.06]">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-4">
          <AppBackButton
            fallbackHref="/dashboard/orders"
            className="rounded-lg p-2 transition-colors hover:bg-white/[0.06]"
            iconClassName="text-gray-400"
          />
          <div className="flex items-center gap-3">
            <MessageSquare size={20} className="text-yellow-400" />
            <h1 className="text-xl font-bold">Be a Critic</h1>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8 animate-ios-fade-in">
        {/* Tab switcher */}
        <div className="flex gap-2 mb-8">
          <button
            onClick={() => setTab("products")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
              tab === "products"
                ? "bg-yellow-500/20 border border-yellow-500/30 text-yellow-300"
                : "border border-white/[0.06] text-gray-400 hover:text-gray-200 hover:bg-white/[0.04]"
            }`}
          >
            <Package size={15} />
            Review Purchases
          </button>
          <button
            onClick={() => setTab("platform")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
              tab === "platform"
                ? "bg-yellow-500/20 border border-yellow-500/30 text-yellow-300"
                : "border border-white/[0.06] text-gray-400 hover:text-gray-200 hover:bg-white/[0.04]"
            }`}
          >
            <Lightbulb size={15} />
            Platform Feedback
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 size={32} className="animate-spin text-yellow-500" />
          </div>
        ) : tab === "products" ? (
          /* ── PRODUCT REVIEWS TAB ── */
          <div className="space-y-6">
            <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4">
              <p className="text-sm text-yellow-300/80">
                Review the books and products you have purchased. Your reviews help other buyers make better decisions and are shown on the checkout page.
              </p>
            </div>

            {purchasedBooks.length === 0 ? (
              <div className="text-center py-16">
                <Package size={48} className="text-gray-700 mx-auto mb-4" />
                <h2 className="text-lg font-bold text-gray-400 mb-2">No purchases yet</h2>
                <p className="text-sm text-gray-600 mb-6">Buy something first, then come back to share your thoughts!</p>
                <Link
                  href="/dashboard/books"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl font-semibold text-white text-sm"
                >
                  Browse Books
                </Link>
              </div>
            ) : (
              <div className="space-y-5 stagger-children">
                {purchasedBooks.map((book, _bookIdx) => {
                  const isExpanded = expandedBookId === book.id;
                  const hasReview = reviewedBookIds.has(book.id);
                  const stats = bookStats[book.id];
                  const coverUrl = book.cover_url || `https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg`;
                  // Find purchase info from orders
                  const purchaseOrder = orders.find((o) =>
                    o.items.some((item) => item.book_id === book.id)
                  );
                  const purchaseItem = purchaseOrder?.items.find((item) => item.book_id === book.id);
                  const purchaseDate = purchaseOrder
                    ? new Date(purchaseOrder.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
                    : null;
                  const pricePaid = purchaseItem ? (purchaseItem.price_cents / 100).toFixed(2) : (book.price_cents / 100).toFixed(2);
                  const deliveryLabel = book.delivery_type === "both" ? "Digital + Physical" : book.delivery_type === "physical" ? "Physical" : "Digital";

                  return (
                    <div key={book.id} className="ios-card rounded-2xl border border-white/[0.06] bg-white/[0.02] overflow-hidden" style={{ "--i": _bookIdx } as React.CSSProperties}>
                      {/* Main card — always visible */}
                      <div className="p-5">
                        <div className="flex gap-5">
                          {/* Cover */}
                          <div className="w-20 h-28 rounded-xl overflow-hidden bg-[#1a1a28] flex-shrink-0">
                            <img
                              src={coverUrl}
                              alt={book.title}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                const t = e.target as HTMLImageElement;
                                t.style.display = "none";
                                t.parentElement!.classList.add("flex", "items-center", "justify-center", "p-2", "bg-gradient-to-br", "from-purple-900/40", "to-blue-900/40");
                                const s = document.createElement("span");
                                s.className = "text-center text-[8px] text-gray-300 font-semibold leading-tight";
                                s.textContent = book.title;
                                t.parentElement!.appendChild(s);
                              }}
                            />
                          </div>

                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <h3 className="text-base font-semibold text-white truncate">{book.title}</h3>
                                <p className="text-sm text-gray-500 mt-0.5">{book.author}</p>
                              </div>
                              <div className="text-right flex-shrink-0">
                                <p className="text-lg font-bold text-white">${pricePaid}</p>
                                {hasReview ? (
                                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-500/10 border border-green-500/20 text-green-400">
                                    Reviewed
                                  </span>
                                ) : (
                                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-400">
                                    Awaiting review
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Purchase meta */}
                            <div className="flex flex-wrap items-center gap-2 mt-2">
                              {purchaseDate && (
                                <span className="text-[11px] text-gray-500 px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.06]">
                                  Purchased {purchaseDate}
                                </span>
                              )}
                              {purchaseOrder && (
                                <span className="text-[11px] text-gray-500 px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.06]">
                                  Order #{purchaseOrder.id}
                                </span>
                              )}
                              <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${
                                book.delivery_type === "digital" ? "text-cyan-400 bg-cyan-500/10 border-cyan-500/20"
                                  : book.delivery_type === "physical" ? "text-orange-400 bg-orange-500/10 border-orange-500/20"
                                  : "text-purple-400 bg-purple-500/10 border-purple-500/20"
                              }`}>
                                {deliveryLabel}
                              </span>
                            </div>

                            {/* Description */}
                            {book.description && (
                              <p className="text-xs text-gray-500 mt-2 line-clamp-2 leading-5">{book.description}</p>
                            )}

                            {/* Stats badges */}
                            {stats && (
                              <div className="flex flex-wrap gap-2 mt-3">
                                <span className="inline-flex items-center gap-1 rounded-full border border-purple-500/20 bg-purple-500/10 px-2.5 py-1 text-[11px] text-purple-300">
                                  {stats.purchase_count} bought
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full border border-yellow-500/20 bg-yellow-500/10 px-2.5 py-1 text-[11px] text-yellow-300">
                                  {renderStars(Math.round(stats.avg_rating || 0))}
                                  <span className="ml-0.5">{stats.avg_rating ?? "N/A"}</span>
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full border border-blue-500/20 bg-blue-500/10 px-2.5 py-1 text-[11px] text-blue-300">
                                  {stats.review_count} review{stats.review_count !== 1 ? "s" : ""}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Write / expand review button */}
                        <button
                          onClick={() => toggleBook(book.id)}
                          className={`mt-4 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-medium transition-all ${
                            hasReview
                              ? "border border-white/[0.06] text-gray-400 hover:bg-white/[0.04]"
                              : "border border-yellow-500/20 bg-yellow-500/10 text-yellow-300 hover:bg-yellow-500/20"
                          }`}
                        >
                          {hasReview ? (
                            <>View Reviews <ChevronDown size={12} className={`transition-transform ${isExpanded ? "rotate-180" : ""}`} /></>
                          ) : (
                            <>Write a Review &mdash; Why did you buy this? <ChevronDown size={12} className={`transition-transform ${isExpanded ? "rotate-180" : ""}`} /></>
                          )}
                        </button>
                      </div>

                      {/* Expanded: reviews + form */}
                      {isExpanded && (
                        <div className="px-5 pb-5 space-y-4 border-t border-white/[0.04] pt-4">
                          {/* Existing reviews */}
                          {stats && stats.reviews.length > 0 && (
                            <div>
                              <p className="text-xs font-medium text-gray-400 mb-2">What buyers are saying</p>
                              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                                {stats.reviews.map((review) => (
                                  <div key={review.id} className="rounded-lg bg-white/[0.03] border border-white/[0.04] p-3">
                                    <div className="flex items-center justify-between mb-1">
                                      <div className="flex items-center gap-2">
                                        <span className="text-xs font-medium text-gray-300">{review.username}</span>
                                        {renderStars(review.rating)}
                                      </div>
                                      <span className="text-[10px] text-gray-600">
                                        {new Date(review.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                                      </span>
                                    </div>
                                    {review.comment && <p className="text-xs text-gray-500 leading-4">{review.comment}</p>}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {stats && stats.reviews.length === 0 && (
                            <p className="text-xs text-gray-600 italic">No reviews yet. Be the first to share your thoughts!</p>
                          )}

                          {/* Write review form */}
                          {!hasReview ? (
                            <div className="rounded-xl border border-yellow-500/15 bg-yellow-500/5 p-4 space-y-3">
                              <p className="text-xs font-semibold text-yellow-300">Your Review</p>
                              <p className="text-[11px] text-gray-500">What made you buy this? How did it help you? Would you recommend it to others?</p>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-gray-500">Rating:</span>
                                {renderStars(reviewRating, true, setReviewRating)}
                              </div>
                              <textarea
                                value={reviewText}
                                onChange={(e) => setReviewText(e.target.value)}
                                placeholder="Share your experience..."
                                rows={3}
                                className="w-full rounded-lg bg-white/[0.04] border border-white/[0.08] px-3 py-2 text-xs text-gray-300 placeholder-gray-600 focus:outline-none focus:border-yellow-500/30 resize-none"
                              />
                              <button
                                onClick={() => handleSubmitReview(book.id)}
                                disabled={submittingReview || !reviewText.trim()}
                                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-yellow-500/20 border border-yellow-500/30 text-yellow-300 text-xs font-medium hover:bg-yellow-500/30 transition-colors disabled:opacity-50"
                              >
                                {submittingReview ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                                Submit Review
                              </button>
                            </div>
                          ) : (
                            <div className="rounded-xl border border-green-500/15 bg-green-500/5 p-3">
                              <p className="text-xs text-green-400/80">You have already reviewed this. Thank you for helping others!</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          /* ── PLATFORM FEEDBACK TAB ── */
          <div className="space-y-6">
            <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4">
              <p className="text-sm text-yellow-300/80">
                Help us build a better Social Plus! Tell us what you liked, what features you need, and what we should improve.
              </p>
            </div>

            {/* Suggestion form */}
            <div className="ios-card rounded-xl border border-white/[0.08] bg-white/[0.03] p-5 space-y-4">
              <h3 className="text-sm font-semibold text-white">Share Your Feedback</h3>

              {/* Category picker */}
              <div className="flex flex-wrap gap-2">
                {(Object.entries(categoryConfig) as [keyof typeof categoryConfig, typeof categoryConfig.liked][]).map(([key, cfg]) => {
                  const Icon = cfg.icon;
                  return (
                    <button
                      key={key}
                      onClick={() => setSuggestionCategory(key)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-all ${
                        suggestionCategory === key
                          ? `${cfg.bg} ${cfg.color}`
                          : "border-white/[0.06] text-gray-500 hover:text-gray-300 hover:bg-white/[0.04]"
                      }`}
                    >
                      <Icon size={13} />
                      {cfg.label}
                    </button>
                  );
                })}
              </div>

              <textarea
                value={suggestionText}
                onChange={(e) => setSuggestionText(e.target.value)}
                placeholder={
                  suggestionCategory === "liked"
                    ? "What features or aspects of Social Plus do you love the most?"
                    : suggestionCategory === "needed"
                    ? "What feature or tool would make your experience better?"
                    : "What frustrates you or could work better?"
                }
                rows={4}
                className="w-full rounded-lg bg-white/[0.04] border border-white/[0.08] px-4 py-3 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-yellow-500/30 resize-none"
              />

              <button
                onClick={handleSubmitSuggestion}
                disabled={submittingSuggestion || !suggestionText.trim()}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-yellow-500/20 border border-yellow-500/30 text-yellow-300 text-sm font-medium hover:bg-yellow-500/30 transition-colors disabled:opacity-50"
              >
                {submittingSuggestion ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                Submit Feedback
              </button>
            </div>

            {/* Community suggestions feed */}
            {suggestions.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-400 mb-3">Community Feedback</h3>
                <div className="space-y-2 stagger-children">
                  {suggestions.map((s, _sIdx) => {
                    const cfg = categoryConfig[s.category as keyof typeof categoryConfig] || categoryConfig.liked;
                    const Icon = cfg.icon;
                    return (
                      <div key={s.id} className="ios-card rounded-xl border border-white/[0.06] bg-white/[0.02] p-4" style={{ "--i": _sIdx } as React.CSSProperties}>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-gray-300">{s.username}</span>
                            <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${cfg.bg} ${cfg.color}`}>
                              <Icon size={10} />
                              {cfg.label}
                            </span>
                          </div>
                          <span className="text-[10px] text-gray-600">
                            {new Date(s.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                          </span>
                        </div>
                        <p className="text-xs leading-5 text-gray-400">{s.message}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
