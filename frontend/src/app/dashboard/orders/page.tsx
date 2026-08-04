"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Package, CheckCircle, Clock, XCircle, Loader2, Download, Truck, MapPin, History, Menu, X, BookOpen, AlertTriangle, CreditCard, ChevronDown, RotateCcw, ShoppingBag, UtensilsCrossed, Star, MessageSquare, Users, Send } from "lucide-react";
import { api } from "@/lib/api";
import { AppBackButton, AppForwardButton } from "@/components/common/AppHistoryButtons";
import type { Order, BookStats, BookReview } from "@/lib/types";

const STATUS_CONFIG: Record<string, { icon: typeof CheckCircle; color: string; bg: string; label: string }> = {
  paid: { icon: CheckCircle, color: "text-green-400", bg: "bg-green-500/10 border-green-500/20", label: "Paid" },
  pending: { icon: Clock, color: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/20", label: "Pending" },
  failed: { icon: XCircle, color: "text-red-400", bg: "bg-red-500/10 border-red-500/20", label: "Failed" },
};

const SHIPPING_CONFIG: Record<string, { color: string; bg: string; label: string }> = {
  processing: { color: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/20", label: "Processing" },
  shipped: { color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20", label: "Shipped" },
  delivered: { color: "text-green-400", bg: "bg-green-500/10 border-green-500/20", label: "Delivered" },
};

const DELIVERY_BADGE: Record<string, { label: string; color: string }> = {
  digital: { label: "Digital", color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20" },
  physical: { label: "Physical", color: "text-orange-400 bg-orange-500/10 border-orange-500/20" },
  both: { label: "Digital + Physical", color: "text-purple-400 bg-purple-500/10 border-purple-500/20" },
};

const ORDERS_BACK_KEY = "socialplus.ordersReturnTo";

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successOrderId, setSuccessOrderId] = useState<number | null>(null);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(["current"]));
  const [expandedReturnSub, setExpandedReturnSub] = useState<string | null>(null);
  const [preferredBackHref, setPreferredBackHref] = useState<string | null>(null);
  const [bookStats, setBookStats] = useState<Record<number, BookStats>>({});
  const [expandedBookId, setExpandedBookId] = useState<number | null>(null);
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const isSuccess = params.get("success") === "1" || params.get("redirect_status") === "succeeded";
    const confirmOrderIdParam = params.get("order");
    const confirmOrderId = confirmOrderIdParam ? Number(confirmOrderIdParam) : null;
    const hasValidConfirmOrderId = confirmOrderId !== null && Number.isFinite(confirmOrderId);

    if (isSuccess) {
      setShowSuccess(true);
      const storedBackHref = window.sessionStorage.getItem(ORDERS_BACK_KEY);
      if (storedBackHref) {
        setPreferredBackHref(storedBackHref);
        window.sessionStorage.removeItem(ORDERS_BACK_KEY);
      }
      if (hasValidConfirmOrderId) {
        setSuccessOrderId(confirmOrderId);
      }
      // Confirm payment status with Stripe directly (fallback for webhooks)
      if (hasValidConfirmOrderId) {
        api.post<Order>(`/orders/${confirmOrderId}/confirm`).catch(() => {});
      }
      window.history.replaceState(window.history.state, "", "/dashboard/orders");
    }

    // Small delay after success redirect to let confirm complete
    const delay = isSuccess ? 1000 : 0;
    const timeout = window.setTimeout(() => {
      api.get<Order[]>("/orders/")
        .then((data) => {
          const sortedData = [...data].sort(
            (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
          setOrders(sortedData);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }, delay);

    return () => window.clearTimeout(timeout);
  }, []);

  // Auto-fetch stats for spotlight book
  useEffect(() => {
    if (orders.length === 0) return;
    const paid = orders.filter((o) => o.status === "paid");
    const first = paid[0] || orders[0];
    if (first?.items[0]) {
      const bookId = first.items[0].book_id;
      if (!bookStats[bookId]) {
        api.get<BookStats>(`/books/${bookId}/stats`)
          .then((stats) => setBookStats((prev) => ({ ...prev, [bookId]: stats })))
          .catch(() => {});
      }
    }
  }, [orders]); // eslint-disable-line react-hooks/exhaustive-deps

  const paidOrders = orders.filter((o) => o.status === "paid");
  const pendingOrders = orders.filter((o) => o.status === "pending");
  const successOrder = successOrderId ? orders.find((o) => o.id === successOrderId) || null : null;
  const currentOrder = successOrder || paidOrders[0] || orders[0] || null;
  const historyOrders = paidOrders.filter((o) => o.id !== currentOrder?.id);
  const successOrderTotal = successOrder
    ? ((successOrder.total_cents + (successOrder.shipping_fee_cents || 0)) / 100).toFixed(2)
    : null;
  const successPreviewItem = successOrder?.items[0] || null;
  const successPreviewCover = successPreviewItem
    ? successPreviewItem.book.cover_url || `https://covers.openlibrary.org/b/isbn/${successPreviewItem.book.isbn}-L.jpg`
    : "";
  const extraSuccessItems = successOrder ? Math.max(0, successOrder.items.length - 1) : 0;
  const spotlightOrder = !showSuccess ? currentOrder : null;
  const spotlightStatus = spotlightOrder
    ? STATUS_CONFIG[spotlightOrder.status] || STATUS_CONFIG.pending
    : null;
  const SpotlightStatusIcon = spotlightStatus?.icon;
  const spotlightPreviewItem = spotlightOrder?.items[0] || null;
  const spotlightPreviewCover = spotlightPreviewItem
    ? spotlightPreviewItem.book.cover_url || `https://covers.openlibrary.org/b/isbn/${spotlightPreviewItem.book.isbn}-L.jpg`
    : "";
  const spotlightOrderTotal = spotlightOrder
    ? ((spotlightOrder.total_cents + (spotlightOrder.shipping_fee_cents || 0)) / 100).toFixed(2)
    : null;
  const extraSpotlightItems = spotlightOrder ? Math.max(0, spotlightOrder.items.length - 1) : 0;
  const spotlightItemCount = spotlightOrder
    ? spotlightOrder.items.reduce((count, item) => count + item.quantity, 0)
    : 0;
  const spotlightDate = spotlightOrder
    ? new Date(spotlightOrder.created_at).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : null;

  const handleDownload = async (orderId: number, bookId: number, bookTitle: string) => {
    const key = `${orderId}-${bookId}`;
    setDownloading(key);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/orders/${orderId}/download/${bookId}`,
        { headers: { Authorization: `Bearer ${localStorage.getItem("access_token")}` } }
      );
      if (!response.ok) {
        const err = await response.json().catch(() => ({ detail: "Download failed" }));
        throw new Error(err.detail || "Download failed");
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${bookTitle}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Download failed");
    } finally {
      setDownloading(null);
    }
  };

  const fetchBookStats = async (bookId: number) => {
    if (bookStats[bookId]) return;
    try {
      const stats = await api.get<BookStats>(`/books/${bookId}/stats`);
      setBookStats((prev) => ({ ...prev, [bookId]: stats }));
    } catch {
      // silently fail
    }
  };

  const toggleBookDetails = (bookId: number) => {
    if (expandedBookId === bookId) {
      setExpandedBookId(null);
    } else {
      setExpandedBookId(bookId);
      fetchBookStats(bookId);
    }
  };

  const handleSubmitReview = async (bookId: number) => {
    if (!reviewText.trim() && reviewRating < 1) return;
    setSubmittingReview(true);
    try {
      await api.post(`/books/${bookId}/reviews`, { rating: reviewRating, comment: reviewText || null });
      setReviewText("");
      setReviewRating(5);
      // Refresh stats
      const stats = await api.get<BookStats>(`/books/${bookId}/stats`);
      setBookStats((prev) => ({ ...prev, [bookId]: stats }));
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  const renderStars = (rating: number, interactive = false, onChange?: (r: number) => void) => (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={interactive ? 18 : 12}
          className={`${i <= rating ? "text-yellow-400 fill-yellow-400" : "text-gray-600"} ${interactive ? "cursor-pointer hover:scale-110 transition-transform" : ""}`}
          onClick={interactive && onChange ? () => onChange(i) : undefined}
        />
      ))}
    </span>
  );

  const renderBookDetails = (bookId: number, book: { title: string; author: string; description: string | null }) => {
    if (expandedBookId !== bookId) return null;
    const stats = bookStats[bookId];
    return (
      <div className="mt-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 space-y-4 animate-in slide-in-from-top-2">
        {/* Description */}
        {book.description && (
          <div>
            <p className="text-xs font-medium text-gray-400 mb-1">About this book</p>
            <p className="text-xs leading-5 text-gray-500">{book.description}</p>
          </div>
        )}

        {/* Stats row */}
        {stats ? (
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-500/10 border border-purple-500/20">
              <Users size={12} className="text-purple-400" />
              <span className="text-xs text-purple-300 font-medium">{stats.purchase_count} purchased</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
              {renderStars(Math.round(stats.avg_rating || 0))}
              <span className="text-xs text-yellow-300 font-medium">{stats.avg_rating ?? "N/A"}</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <MessageSquare size={12} className="text-blue-400" />
              <span className="text-xs text-blue-300 font-medium">{stats.review_count} review{stats.review_count !== 1 ? "s" : ""}</span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 py-2">
            <Loader2 size={14} className="animate-spin text-gray-500" />
            <span className="text-xs text-gray-500">Loading stats...</span>
          </div>
        )}

        {/* Reviews */}
        {stats && stats.reviews.length > 0 && (
          <div>
            <p className="text-xs font-medium text-gray-400 mb-2">Reviews</p>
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

        {/* Write a review */}
        {stats && (
          <div className="border-t border-white/[0.04] pt-3">
            <p className="text-xs font-medium text-gray-400 mb-2">Write a Review</p>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs text-gray-500">Your rating:</span>
              {renderStars(reviewRating, true, setReviewRating)}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share your thoughts..."
                className="flex-1 rounded-lg bg-white/[0.04] border border-white/[0.08] px-3 py-2 text-xs text-gray-300 placeholder-gray-600 focus:outline-none focus:border-purple-500/30"
                onKeyDown={(e) => e.key === "Enter" && handleSubmitReview(bookId)}
              />
              <button
                onClick={() => handleSubmitReview(bookId)}
                disabled={submittingReview}
                className="px-3 py-2 rounded-lg bg-purple-600/20 border border-purple-500/30 text-purple-400 hover:bg-purple-600/30 transition-colors disabled:opacity-50"
              >
                {submittingReview ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderOrder = (order: Order) => {
    const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
    const StatusIcon = cfg.icon;
    const date = new Date(order.created_at).toLocaleDateString("en-US", {
      year: "numeric", month: "short", day: "numeric",
    });
    const grandTotal = order.total_cents + (order.shipping_fee_cents || 0);
    const shipCfg = order.shipping_status ? SHIPPING_CONFIG[order.shipping_status] : null;

    return (
      <div key={order.id} className="rounded-xl bg-white/[0.03] border border-white/[0.06] overflow-hidden">
        {/* Order Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.04]">
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">Order #{order.id}</span>
            <span className="text-sm text-gray-600">{date}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold text-white">${(grandTotal / 100).toFixed(2)}</span>
            <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${cfg.bg} ${cfg.color}`}>
              <StatusIcon size={12} />
              {cfg.label}
            </span>
          </div>
        </div>

        {/* Shipping Status Bar */}
        {shipCfg && (
          <div className="px-5 py-3 border-b border-white/[0.04] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Truck size={14} className={shipCfg.color} />
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${shipCfg.bg} ${shipCfg.color}`}>
                {shipCfg.label}
              </span>
              {order.tracking_number && (
                <span className="text-xs text-gray-500">
                  {order.shipping_carrier && `${order.shipping_carrier}: `}
                  <span className="text-gray-400 font-mono">{order.tracking_number}</span>
                </span>
              )}
            </div>
            {order.shipping_fee_cents > 0 && (
              <span className="text-xs text-gray-500">Shipping: ${(order.shipping_fee_cents / 100).toFixed(2)}</span>
            )}
          </div>
        )}

        {/* Shipping Address */}
        {order.shipping_address && (
          <div className="px-5 py-2.5 border-b border-white/[0.04] flex items-start gap-2">
            <MapPin size={12} className="text-gray-600 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-gray-500">
              {order.shipping_address.full_name}, {order.shipping_address.line1}
              {order.shipping_address.line2 && `, ${order.shipping_address.line2}`}
              , {order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.postal_code}, {order.shipping_address.country}
            </p>
          </div>
        )}

        {/* Order Items */}
        <div className="px-5 py-3 space-y-2">
          {order.items.map((item) => {
            const deliveryInfo = DELIVERY_BADGE[item.book.delivery_type] || DELIVERY_BADGE.digital;
            const canDownload =
              order.status === "paid" &&
              (item.book.delivery_type === "digital" || item.book.delivery_type === "both") &&
              item.book.file_url;
            const dlKey = `${order.id}-${item.book_id}`;
            const isExpanded = expandedBookId === item.book_id;

            return (
              <div key={item.id}>
                <div className="flex items-center justify-between py-1.5">
                  <button
                    onClick={() => toggleBookDetails(item.book_id)}
                    className="flex items-center gap-3 min-w-0 text-left group"
                  >
                    <div className="w-8 h-10 rounded bg-[#1a1a28] overflow-hidden flex-shrink-0">
                      <img
                        src={item.book.cover_url || `https://covers.openlibrary.org/b/isbn/${item.book.isbn}-L.jpg`}
                        alt={item.book.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const t = e.target as HTMLImageElement;
                          t.style.display = "none";
                          t.parentElement!.classList.add("flex", "items-center", "justify-center", "p-0.5", "bg-gradient-to-br", "from-purple-900/40", "to-blue-900/40");
                          const s = document.createElement("span");
                          s.className = "text-center text-[6px] text-gray-300 font-semibold leading-tight";
                          s.textContent = item.book.title;
                          t.parentElement!.appendChild(s);
                        }}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm text-gray-300 truncate group-hover:text-purple-300 transition-colors">{item.book.title}</p>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full border font-medium flex-shrink-0 ${deliveryInfo.color}`}>
                          {deliveryInfo.label}
                        </span>
                        <ChevronDown size={12} className={`text-gray-600 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                      </div>
                      <p className="text-xs text-gray-600">{item.book.author}</p>
                    </div>
                  </button>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-xs text-gray-500">x{item.quantity}</span>
                    <span className="text-sm text-gray-300">${(item.price_cents / 100).toFixed(2)}</span>
                    {canDownload && (
                      <button
                        onClick={() => handleDownload(order.id, item.book_id, item.book.title)}
                        disabled={downloading === dlKey}
                        className="p-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/20 transition-all disabled:opacity-50"
                        title="Download PDF"
                      >
                        {downloading === dlKey ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Download size={14} />
                        )}
                      </button>
                    )}
                  </div>
                </div>
                {renderBookDetails(item.book_id, item.book)}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#0a0a12] text-white">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-[#0a0a12]/80 backdrop-blur-xl border-b border-white/[0.06]">
        <div className="w-full max-w-5xl mr-auto px-6 py-4 lg:px-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDrawerOpen(true)}
              className="p-2 hover:bg-white/[0.06] rounded-lg transition-colors"
            >
              <Menu size={20} className="text-gray-400" />
            </button>
            <AppBackButton
              fallbackHref="/dashboard"
              preferredHref={preferredBackHref}
              className="rounded-lg p-2 transition-colors hover:bg-white/[0.06]"
            />
            <AppForwardButton
              className="rounded-lg p-2 transition-colors hover:bg-white/[0.06]"
            />
            <div className="flex items-center gap-3">
              <Package size={20} className="text-purple-400" />
              <h1 className="text-xl font-bold">Your Orders</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full max-w-5xl mr-auto px-6 py-8 lg:px-10 animate-ios-fade-in">
        {/* Success Banner */}
        {showSuccess && (
          <div className="mb-6 rounded-2xl bg-green-500/10 border border-green-500/20 p-5 animate-ios-slide-up">
            <div className="flex items-center gap-3">
              <CheckCircle size={20} className="text-green-400 flex-shrink-0" />
              <div>
                <p className="font-medium text-green-400">Payment successful!</p>
                <p className="text-sm text-green-400/70">
                  {successOrder
                    ? `Order #${successOrder.id} is now confirmed and has been added to your current orders.`
                    : "Your order has been placed. Thank you for your purchase!"}
                </p>
              </div>
            </div>
            {successOrder && (
              <div className="mt-4 space-y-4">
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center rounded-full border border-green-500/20 bg-green-500/10 px-3 py-1 text-xs font-medium text-green-300">
                    Payment confirmed
                  </span>
                  <span className="inline-flex items-center rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-xs text-gray-300">
                    Order #{successOrder.id}
                  </span>
                  <span className="inline-flex items-center rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-xs text-gray-300">
                    Total ${successOrderTotal}
                  </span>
                </div>
                {successPreviewItem && (
                  <div className="flex items-center gap-4 rounded-2xl border border-white/[0.08] bg-black/20 p-4">
                    <div className="h-20 w-16 overflow-hidden rounded-xl bg-[#1a1a28] flex-shrink-0">
                      <img
                        src={successPreviewCover}
                        alt={successPreviewItem.book.title}
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          const t = e.target as HTMLImageElement;
                          t.style.display = "none";
                          t.parentElement!.classList.add("flex", "items-center", "justify-center", "p-2", "bg-gradient-to-br", "from-purple-900/40", "to-blue-900/40");
                          const s = document.createElement("span");
                          s.className = "text-center text-[10px] text-gray-200 font-semibold leading-tight";
                          s.textContent = successPreviewItem.book.title;
                          t.parentElement!.appendChild(s);
                        }}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs uppercase tracking-[0.24em] text-green-300/70">Purchased Book</p>
                      <p className="mt-1 truncate text-lg font-semibold text-white">{successPreviewItem.book.title}</p>
                      <p className="text-sm text-green-100/70">{successPreviewItem.book.author}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-green-100/70">
                        <span className={`rounded-full border px-2.5 py-1 ${DELIVERY_BADGE[successPreviewItem.book.delivery_type]?.color || DELIVERY_BADGE.digital.color}`}>
                          {DELIVERY_BADGE[successPreviewItem.book.delivery_type]?.label || DELIVERY_BADGE.digital.label}
                        </span>
                        <span>Qty {successPreviewItem.quantity}</span>
                        {extraSuccessItems > 0 && <span>+{extraSuccessItems} more item{extraSuccessItems !== 1 ? "s" : ""}</span>}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-green-100/60">Paid</p>
                      <p className="text-lg font-bold text-white">${(successPreviewItem.price_cents / 100).toFixed(2)}</p>
                    </div>
                  </div>
                )}

                {/* Become a Critic CTA */}
                <Link
                  href="/dashboard/critic"
                  className="flex items-center justify-between rounded-xl border border-yellow-500/20 bg-gradient-to-r from-yellow-500/10 to-amber-500/10 p-4 hover:from-yellow-500/15 hover:to-amber-500/15 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center">
                      <MessageSquare size={18} className="text-yellow-400" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-yellow-300">Become a Critic</p>
                      <p className="text-xs text-yellow-300/60">Share why you bought this &mdash; help others decide!</p>
                    </div>
                  </div>
                  <span className="text-yellow-400 text-lg group-hover:translate-x-1 transition-transform">&rarr;</span>
                </Link>
              </div>
            )}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 size={32} className="animate-spin text-purple-500" />
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20">
            <Package size={48} className="text-gray-700 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-400 mb-2">No orders yet</h2>
            <p className="text-gray-600 mb-6">Your purchased books will appear here.</p>
            <Link
              href="/dashboard/books"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl font-semibold text-white hover:from-purple-500 hover:to-blue-500 transition-all"
            >
              Browse Books
            </Link>
          </div>
        ) : (
          <>
          {spotlightOrder && spotlightStatus && SpotlightStatusIcon && (
            <div className="ios-card mb-6 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Package size={18} className="text-purple-400" />
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-400">
                      Latest Order
                    </p>
                  </div>
                  <p className="mt-2 text-2xl font-bold text-white">
                    {spotlightPreviewItem ? spotlightPreviewItem.book.title : "Latest order ready"}
                  </p>
                  <p className="mt-1 text-sm text-gray-400">
                    {spotlightPreviewItem
                      ? spotlightPreviewItem.book.author
                      : `${spotlightItemCount} item${spotlightItemCount !== 1 ? "s" : ""} in your most recent order`}
                  </p>
                  {spotlightPreviewItem?.book.description ? (
                    <p className="mt-2 text-xs leading-5 text-gray-500 max-w-lg line-clamp-2">
                      {spotlightPreviewItem.book.description}
                    </p>
                  ) : (
                    <p className="mt-2 text-xs leading-5 text-gray-500 max-w-lg">
                      Open the orders menu for the full order details, purchase history, and pending orders.
                    </p>
                  )}
                  {/* Inline stats for spotlight — with hover popovers */}
                  {spotlightPreviewItem && (() => {
                    const s = bookStats[spotlightPreviewItem.book_id];
                    if (!s) return null;
                    return (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {/* Bought badge with hover popover */}
                        <div className="relative group/bought">
                          <span className="inline-flex items-center gap-1 rounded-full border border-purple-500/20 bg-purple-500/10 px-2.5 py-1 text-[11px] text-purple-300 cursor-default">
                            <Users size={11} /> {s.purchase_count} bought
                          </span>
                          {s.reviews.length > 0 && (
                            <div className="absolute left-0 top-full mt-2 z-50 w-72 rounded-xl border border-white/[0.08] bg-[#12121e] shadow-2xl p-3 space-y-2 opacity-0 invisible group-hover/bought:opacity-100 group-hover/bought:visible transition-all duration-200">
                              <p className="text-[11px] font-medium text-gray-400 mb-1">Reviews from buyers</p>
                              <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                                {s.reviews.map((review) => (
                                  <div key={review.id} className="rounded-lg bg-white/[0.03] border border-white/[0.04] p-2.5">
                                    <div className="flex items-center justify-between mb-1">
                                      <div className="flex items-center gap-1.5">
                                        <span className="text-[11px] font-medium text-gray-300">{review.username}</span>
                                        {renderStars(review.rating)}
                                      </div>
                                      <span className="text-[9px] text-gray-600">
                                        {new Date(review.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                                      </span>
                                    </div>
                                    {review.comment && <p className="text-[11px] text-gray-500 leading-4">{review.comment}</p>}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                        {/* Rating badge with hover popover */}
                        <div className="relative group/rating">
                          <span className="inline-flex items-center gap-1 rounded-full border border-yellow-500/20 bg-yellow-500/10 px-2.5 py-1 text-[11px] text-yellow-300 cursor-default">
                            {renderStars(Math.round(s.avg_rating || 0))}
                            <span className="ml-0.5">{s.avg_rating ?? "N/A"}</span>
                          </span>
                          {s.reviews.length > 0 && (
                            <div className="absolute left-0 top-full mt-2 z-50 w-72 rounded-xl border border-white/[0.08] bg-[#12121e] shadow-2xl p-3 space-y-2 opacity-0 invisible group-hover/rating:opacity-100 group-hover/rating:visible transition-all duration-200">
                              <p className="text-[11px] font-medium text-gray-400 mb-1">Rating breakdown</p>
                              <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                                {s.reviews.map((review) => (
                                  <div key={review.id} className="rounded-lg bg-white/[0.03] border border-white/[0.04] p-2.5">
                                    <div className="flex items-center justify-between mb-1">
                                      <div className="flex items-center gap-1.5">
                                        <span className="text-[11px] font-medium text-gray-300">{review.username}</span>
                                        {renderStars(review.rating)}
                                      </div>
                                      <span className="text-[9px] text-gray-600">
                                        {new Date(review.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                                      </span>
                                    </div>
                                    {review.comment && <p className="text-[11px] text-gray-500 leading-4">{review.comment}</p>}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                        {/* Reviews count badge with hover popover */}
                        <div className="relative group/reviews">
                          <span className="inline-flex items-center gap-1 rounded-full border border-blue-500/20 bg-blue-500/10 px-2.5 py-1 text-[11px] text-blue-300 cursor-default">
                            <MessageSquare size={11} /> {s.review_count} review{s.review_count !== 1 ? "s" : ""}
                          </span>
                          {s.reviews.length > 0 && (
                            <div className="absolute right-0 top-full mt-2 z-50 w-72 rounded-xl border border-white/[0.08] bg-[#12121e] shadow-2xl p-3 space-y-2 opacity-0 invisible group-hover/reviews:opacity-100 group-hover/reviews:visible transition-all duration-200">
                              <p className="text-[11px] font-medium text-gray-400 mb-1">All reviews</p>
                              <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                                {s.reviews.map((review) => (
                                  <div key={review.id} className="rounded-lg bg-white/[0.03] border border-white/[0.04] p-2.5">
                                    <div className="flex items-center justify-between mb-1">
                                      <div className="flex items-center gap-1.5">
                                        <span className="text-[11px] font-medium text-gray-300">{review.username}</span>
                                        {renderStars(review.rating)}
                                      </div>
                                      <span className="text-[9px] text-gray-600">
                                        {new Date(review.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                                      </span>
                                    </div>
                                    {review.comment && <p className="text-[11px] text-gray-500 leading-4">{review.comment}</p>}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-xs text-gray-300">
                    Order #{spotlightOrder.id}
                  </span>
                  {spotlightDate && (
                    <span className="inline-flex items-center rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-xs text-gray-300">
                      {spotlightDate}
                    </span>
                  )}
                  <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium ${spotlightStatus.bg} ${spotlightStatus.color}`}>
                    <SpotlightStatusIcon size={12} />
                    {spotlightStatus.label}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-4 rounded-2xl border border-white/[0.08] bg-black/20 p-4">
                {spotlightPreviewItem ? (
                  <div className="h-20 w-16 overflow-hidden rounded-xl bg-[#1a1a28] flex-shrink-0">
                    <img
                      src={spotlightPreviewCover}
                      alt={spotlightPreviewItem.book.title}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        const t = e.target as HTMLImageElement;
                        t.style.display = "none";
                        t.parentElement!.classList.add("flex", "items-center", "justify-center", "p-2", "bg-gradient-to-br", "from-purple-900/40", "to-blue-900/40");
                        const s = document.createElement("span");
                        s.className = "text-center text-[10px] text-gray-200 font-semibold leading-tight";
                        s.textContent = spotlightPreviewItem.book.title;
                        t.parentElement!.appendChild(s);
                      }}
                    />
                  </div>
                ) : (
                  <div className="flex h-20 w-16 flex-shrink-0 items-center justify-center rounded-xl border border-purple-500/20 bg-gradient-to-br from-purple-600/20 to-blue-600/20">
                    <ShoppingBag size={28} className="text-purple-300" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs uppercase tracking-[0.24em] text-purple-300/70">Purchased Book</p>
                  <p className="mt-1 truncate text-lg font-semibold text-white">
                    {spotlightPreviewItem ? spotlightPreviewItem.book.title : "Order summary ready"}
                  </p>
                  <p className="text-sm text-gray-400">
                    {spotlightPreviewItem
                      ? spotlightPreviewItem.book.author
                      : `${spotlightItemCount} purchased item${spotlightItemCount !== 1 ? "s" : ""}`}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-400">
                    {spotlightPreviewItem ? (
                      <>
                        <span className={`rounded-full border px-2.5 py-1 ${DELIVERY_BADGE[spotlightPreviewItem.book.delivery_type]?.color || DELIVERY_BADGE.digital.color}`}>
                          {DELIVERY_BADGE[spotlightPreviewItem.book.delivery_type]?.label || DELIVERY_BADGE.digital.label}
                        </span>
                        <span>Qty {spotlightPreviewItem.quantity}</span>
                      </>
                    ) : (
                      <span className="rounded-full border border-white/[0.08] px-2.5 py-1">
                        Details available in the orders menu
                      </span>
                    )}
                    {spotlightPreviewItem && extraSpotlightItems > 0 && (
                      <span>+{extraSpotlightItems} more item{extraSpotlightItems !== 1 ? "s" : ""}</span>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">Total</p>
                  <p className="text-lg font-bold text-white">${spotlightOrderTotal}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(true);
                      setExpandedSections((prev) => new Set([...prev, "current"]));
                    }}
                    className="mt-3 rounded-lg border border-purple-500/20 bg-purple-500/10 px-3 py-1.5 text-xs font-medium text-purple-300 transition hover:bg-purple-500/20"
                  >
                    Open full order
                  </button>
                </div>
              </div>

              {/* Become a Critic CTA in spotlight */}
              <Link
                href="/dashboard/critic"
                className="mt-4 flex items-center justify-between rounded-xl border border-yellow-500/20 bg-gradient-to-r from-yellow-500/10 to-amber-500/10 p-4 hover:from-yellow-500/15 hover:to-amber-500/15 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center">
                    <MessageSquare size={18} className="text-yellow-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-yellow-300">Become a Critic</p>
                    <p className="text-xs text-yellow-300/60">Share why you bought this &mdash; help others decide!</p>
                  </div>
                </div>
                <span className="text-yellow-400 text-lg group-hover:translate-x-1 transition-transform">&rarr;</span>
              </Link>
            </div>
          )}
          <div className="hidden">
            {/* Current Order — most recent paid */}
            {currentOrder && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Package size={16} className="text-purple-400" />
                  <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Current Order</h2>
                </div>
                {renderOrder(currentOrder)}
              </div>
            )}
          </div>
          </>
        )}
      </div>

      {/* Slide-out Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-start">
          <div className="absolute inset-0 bg-black/60" onClick={() => setDrawerOpen(false)} />
          <div className="relative h-full w-full max-w-sm overflow-y-auto border-r border-white/[0.08] bg-[#0f0f1a]">
            {/* Drawer Header */}
            <div className="sticky top-0 z-10 bg-[#0f0f1a]/95 backdrop-blur-xl border-b border-white/[0.06]">
              <div className="flex items-center justify-between px-5 py-4">
                <h2 className="text-lg font-bold">Orders Menu</h2>
                <button onClick={() => setDrawerOpen(false)} className="p-2 hover:bg-white/[0.06] rounded-lg transition-colors">
                  <X size={18} className="text-gray-400" />
                </button>
              </div>
            </div>

            <div className="px-5 py-4 space-y-2">
              {/* Accordion: Current Order */}
              {(() => {
                const isOpen = expandedSections.has("current");
                return (
                  <div className="ios-card rounded-xl border border-white/[0.06] overflow-hidden">
                    <button
                      onClick={() => setExpandedSections((prev) => {
                        const next = new Set(prev);
                        next.has("current") ? next.delete("current") : next.add("current");
                        return next;
                      })}
                      className={`flex w-full items-center justify-between px-4 py-3 text-sm font-medium transition-all ${
                        isOpen ? "bg-purple-600/20 text-purple-300" : "text-gray-400 hover:text-gray-200 hover:bg-white/[0.04]"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Package size={15} />
                        Current Order
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="rounded-full bg-white/[0.05] px-2 py-0.5 text-[11px] text-gray-400">
                          {currentOrder ? 1 : 0}
                        </span>
                        <ChevronDown size={14} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-4 py-4 border-t border-white/[0.04] space-y-4">
                        {!currentOrder ? (
                          <div className="text-center py-6">
                            <Package size={32} className="text-gray-700 mx-auto mb-3" />
                            <p className="text-sm text-gray-500">No current order yet</p>
                          </div>
                        ) : (
                          <>
                            {showSuccess && successOrder && (
                              <div className="rounded-xl border border-green-500/20 bg-green-500/10 p-4">
                                <div className="flex items-center gap-2">
                                  <CheckCircle size={15} className="text-green-400" />
                                  <p className="text-sm font-medium text-green-300">Payment confirmed</p>
                                </div>
                                <p className="mt-2 text-xs leading-5 text-green-200/80">
                                  Order #{successOrder.id} has been successfully paid and added to your current orders.
                                </p>
                              </div>
                            )}
                            {renderOrder(currentOrder)}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Accordion: Purchase History */}
              {(() => {
                const isOpen = expandedSections.has("history");
                return (
                  <div className="ios-card rounded-xl border border-white/[0.06] overflow-hidden">
                    <button
                      onClick={() => setExpandedSections((prev) => {
                        const next = new Set(prev);
                        next.has("history") ? next.delete("history") : next.add("history");
                        return next;
                      })}
                      className={`flex w-full items-center justify-between px-4 py-3 text-sm font-medium transition-all ${
                        isOpen ? "bg-purple-600/20 text-purple-300" : "text-gray-400 hover:text-gray-200 hover:bg-white/[0.04]"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <History size={15} />
                        Purchase History
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="rounded-full bg-white/[0.05] px-2 py-0.5 text-[11px] text-gray-400">
                          {historyOrders.length}
                        </span>
                        <ChevronDown size={14} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-4 py-4 border-t border-white/[0.04] space-y-4">
                        {historyOrders.length === 0 ? (
                          <div className="text-center py-6">
                            <Package size={32} className="text-gray-700 mx-auto mb-3" />
                            <p className="text-sm text-gray-500">No purchase history yet</p>
                          </div>
                        ) : (
                          historyOrders.map((order) => {
                            const date = new Date(order.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
                            const grandTotal = order.total_cents + (order.shipping_fee_cents || 0);
                            return (
                              <div key={order.id} className="ios-card rounded-xl bg-white/[0.03] border border-white/[0.06] p-4 space-y-3">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <span className="text-sm font-medium text-gray-300">Order #{order.id}</span>
                                    <span className="text-xs text-gray-600 ml-2">{date}</span>
                                  </div>
                                  <span className="text-sm font-bold text-green-400">${(grandTotal / 100).toFixed(2)}</span>
                                </div>
                                <div className="space-y-1.5">
                                  {order.items.map((item) => (
                                    <div key={item.id} className="flex items-center justify-between text-xs">
                                      <span className="text-gray-400 truncate">{item.book.title}</span>
                                      <span className="text-gray-500 ml-2 flex-shrink-0">x{item.quantity}</span>
                                    </div>
                                  ))}
                                </div>
                                <div className="border-t border-white/[0.04] pt-2 space-y-1.5">
                                  {order.shipping_address && (
                                    <div className="flex items-start gap-2">
                                      <MapPin size={11} className="text-gray-600 mt-0.5 flex-shrink-0" />
                                      <p className="text-[11px] text-gray-500">
                                        {order.shipping_address.full_name}, {order.shipping_address.line1}, {order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.postal_code}
                                      </p>
                                    </div>
                                  )}
                                  <div className="flex items-center gap-2">
                                    <CreditCard size={11} className="text-gray-600 flex-shrink-0" />
                                    <span className="text-[11px] text-gray-500">Paid via Stripe</span>
                                  </div>
                                  {order.shipping_status && (
                                    <div className="flex items-center gap-2">
                                      <Truck size={11} className="text-gray-600 flex-shrink-0" />
                                      <span className={`text-[11px] capitalize ${
                                        order.shipping_status === "delivered" ? "text-green-400" :
                                        order.shipping_status === "shipped" ? "text-blue-400" : "text-yellow-400"
                                      }`}>
                                        {order.shipping_status}
                                        {order.shipping_carrier && ` via ${order.shipping_carrier}`}
                                      </span>
                                      {order.tracking_number && (
                                        <span className="text-[11px] text-gray-600 font-mono">{order.tracking_number}</span>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Accordion: Pending Orders */}
              {(() => {
                const isOpen = expandedSections.has("pending");
                return (
                  <div className="ios-card rounded-xl border border-white/[0.06] overflow-hidden">
                    <button
                      onClick={() => setExpandedSections((prev) => {
                        const next = new Set(prev);
                        next.has("pending") ? next.delete("pending") : next.add("pending");
                        return next;
                      })}
                      className={`flex w-full items-center justify-between px-4 py-3 text-sm font-medium transition-all ${
                        isOpen ? "bg-purple-600/20 text-purple-300" : "text-gray-400 hover:text-gray-200 hover:bg-white/[0.04]"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Clock size={15} />
                        Pending Orders
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="rounded-full bg-white/[0.05] px-2 py-0.5 text-[11px] text-gray-400">
                          {pendingOrders.length}
                        </span>
                        <ChevronDown size={14} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-4 py-4 border-t border-white/[0.04] space-y-4">
                        {pendingOrders.length === 0 ? (
                          <div className="text-center py-6">
                            <Clock size={32} className="text-gray-700 mx-auto mb-3" />
                            <p className="text-sm text-gray-500">No pending orders</p>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-start gap-2 p-3 rounded-lg bg-yellow-500/5 border border-yellow-500/10">
                              <AlertTriangle size={14} className="text-yellow-500 mt-0.5 flex-shrink-0" />
                              <p className="text-xs text-yellow-400/80">Pending orders are held for <strong>7 days</strong>. After that, they expire automatically.</p>
                            </div>
                            {pendingOrders.map((order) => {
                              const created = new Date(order.created_at);
                              const expiresAt = new Date(created.getTime() + 7 * 24 * 60 * 60 * 1000);
                              const daysLeft = Math.max(0, Math.ceil((expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
                              const grandTotal = order.total_cents + (order.shipping_fee_cents || 0);
                              return (
                                <div key={order.id} className="ios-card rounded-xl bg-white/[0.03] border border-white/[0.06] p-4 space-y-3">
                                  <div className="flex items-center justify-between">
                                    <div>
                                      <span className="text-sm font-medium text-gray-300">Order #{order.id}</span>
                                      <span className={`ml-2 text-xs px-2 py-0.5 rounded-full border ${
                                        daysLeft <= 2 ? "text-red-400 bg-red-500/10 border-red-500/20" : "text-yellow-400 bg-yellow-500/10 border-yellow-500/20"
                                      }`}>
                                        {daysLeft > 0 ? `${daysLeft} day${daysLeft !== 1 ? "s" : ""} left` : "Expiring today"}
                                      </span>
                                    </div>
                                    <span className="text-sm font-bold text-white">${(grandTotal / 100).toFixed(2)}</span>
                                  </div>
                                  {order.items.map((item) => (
                                    <div key={item.id} className="flex items-center gap-3 py-1">
                                      <div className="w-8 h-10 rounded bg-[#1a1a28] overflow-hidden flex-shrink-0">
                                        <img src={item.book.cover_url || ""} alt={item.book.title} className="w-full h-full object-cover" />
                                      </div>
                                      <div className="min-w-0 flex-1">
                                        <p className="text-xs text-gray-300 truncate">{item.book.title}</p>
                                        <p className="text-[10px] text-gray-600">{item.book.author}</p>
                                      </div>
                                    </div>
                                  ))}
                                  <div className="border-t border-white/[0.04] pt-2">
                                    <div className="flex items-start gap-2">
                                      <BookOpen size={12} className="text-purple-400 mt-0.5 flex-shrink-0" />
                                      <div>
                                        <p className="text-[11px] font-medium text-gray-400 mb-0.5">Why retain this order?</p>
                                        <p className="text-[11px] text-gray-500">
                                          {order.items.length === 1
                                            ? `"${order.items[0].book.title}" is a highly rated book in ${order.items[0].book.sector.replace(/-/g, " ")}. Completing this purchase supports your learning goals.`
                                            : `This order has ${order.items.length} books covering key topics. Completing the purchase gives you a well-rounded collection.`
                                          }
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                  <Link
                                    href="/dashboard/cart"
                                    onClick={() => setDrawerOpen(false)}
                                    className="block w-full py-2 text-center text-xs font-medium rounded-lg bg-purple-600/20 text-purple-400 border border-purple-500/30 hover:bg-purple-600/30 transition-colors"
                                  >
                                    Complete Purchase
                                  </Link>
                                </div>
                              );
                            })}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Accordion: Return Policy */}
              {(() => {
                const isOpen = expandedSections.has("return");
                const returnCategories = [
                  {
                    key: "books",
                    icon: BookOpen,
                    label: "Books Return Policy",
                    description: "Digital books are non-refundable once downloaded. Physical books may be returned within 30 days of delivery if they are in original condition, unopened, and undamaged. To initiate a return, go to your order and select the item you wish to return.",
                  },
                  {
                    key: "product",
                    icon: ShoppingBag,
                    label: "Product Return Policy",
                    description: "Physical products can be returned within 30 days of receipt. Items must be unused, in their original packaging, and in resalable condition. Refunds are processed within 5-10 business days after we receive the returned item.",
                  },
                  {
                    key: "pantry",
                    icon: UtensilsCrossed,
                    label: "Pantry, Food & Meal Return Policy",
                    description: "Due to the perishable nature of food and meal items, returns are only accepted if the item arrived damaged, spoiled, or incorrect. Please contact support within 48 hours of delivery with photos of the issue for a full refund or replacement.",
                  },
                ];
                return (
                  <div className="ios-card rounded-xl border border-white/[0.06] overflow-hidden">
                    <button
                      onClick={() => setExpandedSections((prev) => {
                        const next = new Set(prev);
                        next.has("return") ? next.delete("return") : next.add("return");
                        return next;
                      })}
                      className={`flex w-full items-center justify-between px-4 py-3 text-sm font-medium transition-all ${
                        isOpen ? "bg-purple-600/20 text-purple-300" : "text-gray-400 hover:text-gray-200 hover:bg-white/[0.04]"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <RotateCcw size={15} />
                        Return
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="rounded-full bg-white/[0.05] px-2 py-0.5 text-[11px] text-gray-400">
                          3
                        </span>
                        <ChevronDown size={14} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-4 py-4 border-t border-white/[0.04] space-y-2">
                        {returnCategories.map((cat) => {
                          const CatIcon = cat.icon;
                          const isSubOpen = expandedReturnSub === cat.key;
                          return (
                            <div key={cat.key} className="rounded-lg border border-white/[0.06] overflow-hidden">
                              <button
                                onClick={() => setExpandedReturnSub(isSubOpen ? null : cat.key)}
                                className={`flex w-full items-center justify-between px-3 py-2.5 text-xs font-medium transition-all ${
                                  isSubOpen ? "bg-white/[0.06] text-gray-200" : "text-gray-400 hover:text-gray-200 hover:bg-white/[0.03]"
                                }`}
                              >
                                <span className="flex items-center gap-2">
                                  <CatIcon size={13} />
                                  {cat.label}
                                </span>
                                <ChevronDown size={12} className={`transition-transform ${isSubOpen ? "rotate-180" : ""}`} />
                              </button>
                              {isSubOpen && (
                                <div className="px-3 py-3 border-t border-white/[0.04] bg-white/[0.02]">
                                  <p className="text-xs leading-5 text-gray-400">{cat.description}</p>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
