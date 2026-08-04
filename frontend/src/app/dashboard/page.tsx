"use client";

import { Suspense, type FormEvent, useEffect, useState, useRef, useCallback, useMemo } from "react";
import { api, ApiError, API_BASE } from "@/lib/api";
import { PostOut, PostMediaItem } from "@/lib/types";
import {
  BookOpen,
  MessageSquare,
  Share2,
  Send,
  Image as ImageIcon,
  Video,
  Link2,
  Loader2,
  LogOut,
  Trash2,
  X,
  Camera,
  MoreHorizontal,
  Bell,
  User as UserIcon,
  ChevronDown,
  Pencil,
  FileText,
  Check,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  RotateCcw,
  Plus,
  List,
  Globe,
  Search,
  ShoppingBag,
  ShoppingCart,
  Square,
  Pause,
  Play,
  Upload,
  ArrowLeft,
  MapPin,
  Rocket,
  Box,
} from "lucide-react";
import CommentSection from "@/components/comments/CommentSection";
import PostMediaDisplay from "@/components/media/PostMediaDisplay";
import CollageModal from "@/components/media/CollageModal";
import { useAuth } from "@/context/AuthContext";
import { getDeliveryDestination, loadDeliveryProfile, type DeliveryProfile } from "@/lib/delivery-profile";
import { useRouter, useSearchParams } from "next/navigation";
import SocialPlusGlobe from "@/components/common/SocialPlusGlobe";
import NebulaBackground from "@/components/backgrounds/NebulaBackground";
import AntigravitySearchField from "@/components/search/AntigravitySearchField";
import Link from "next/link";

// ── Constants ──
const URL_REGEX = /https?:\/\/[^\s<>"{}|\\^`[\]]+/g;
const DOCUMENT_MIME_TYPES = new Set([
  "application/pdf", "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/csv",
]);
const DOCUMENT_NAME_REGEX = /\.(pdf|doc|docx|xls|xlsx|csv)$/i;

// ── Book Sectors ──
const BOOK_SECTORS = [
  { name: "Technology", slug: "technology", desc: "Software, hardware & innovation", image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=100&h=100&fit=crop" },
  { name: "AI & ML", slug: "ai-ml", desc: "Machine learning & neural networks", image: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=100&h=100&fit=crop" },
  { name: "Data Science", slug: "data-science", desc: "Analytics, statistics & visualization", image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=100&h=100&fit=crop" },
  { name: "Web Dev", slug: "web-development", desc: "Frontend, backend & full-stack", image: "https://images.unsplash.com/photo-1547658719-da2b51169166?w=100&h=100&fit=crop" },
  { name: "Mobile Dev", slug: "mobile-development", desc: "iOS, Android & cross-platform", image: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=100&h=100&fit=crop" },
  { name: "Cloud", slug: "cloud-computing", desc: "AWS, Azure & infrastructure", image: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=100&h=100&fit=crop" },
  { name: "Cybersecurity", slug: "cybersecurity", desc: "Security, hacking & defense", image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=100&h=100&fit=crop" },
  { name: "Blockchain", slug: "blockchain", desc: "Crypto, DeFi & smart contracts", image: "https://images.unsplash.com/photo-1639762681057-408e52192e55?w=100&h=100&fit=crop" },
  { name: "Game Dev", slug: "game-development", desc: "Unity, Unreal & game design", image: "https://images.unsplash.com/photo-1556438064-2d7646166914?w=100&h=100&fit=crop" },
  { name: "Business", slug: "business-finance", desc: "Startups, investing & strategy", image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=100&h=100&fit=crop" },
  { name: "Marketing", slug: "marketing", desc: "Growth, branding & persuasion", image: "https://images.unsplash.com/photo-1533750349088-cd871a92f312?w=100&h=100&fit=crop" },
  { name: "Design & UX", slug: "design-ux", desc: "UI/UX, typography & visual design", image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=100&h=100&fit=crop" },
  { name: "Psychology", slug: "psychology", desc: "Behavior, cognition & mindset", image: "https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=100&h=100&fit=crop" },
  { name: "Health", slug: "health-medicine", desc: "Medicine, wellness & nutrition", image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=100&h=100&fit=crop" },
  { name: "Science", slug: "science", desc: "Physics, biology & chemistry", image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=100&h=100&fit=crop" },
  { name: "Mathematics", slug: "mathematics", desc: "Algebra, calculus & logic", image: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=100&h=100&fit=crop" },
  { name: "Engineering", slug: "engineering", desc: "Mechanical, civil & electrical", image: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=100&h=100&fit=crop" },
  { name: "Law & Policy", slug: "law-policy", desc: "Legal systems & governance", image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=100&h=100&fit=crop" },
  { name: "Education", slug: "education", desc: "Teaching, learning & pedagogy", image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=100&h=100&fit=crop" },
  { name: "Literature", slug: "literature", desc: "Writing, fiction & storytelling", image: "https://images.unsplash.com/photo-1474932430478-367dbb6832c1?w=100&h=100&fit=crop" },
  { name: "Environment", slug: "environment", desc: "Climate, ecology & sustainability", image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=100&h=100&fit=crop" },
  { name: "Space", slug: "space-astronomy", desc: "Astronomy, rockets & cosmos", image: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=100&h=100&fit=crop" },
  { name: "Real Estate", slug: "real-estate", desc: "Property, investing & housing", image: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=100&h=100&fit=crop" },
  { name: "Food", slug: "food-nutrition", desc: "Cooking, diet & food science", image: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=100&h=100&fit=crop" },
  { name: "Fitness", slug: "fitness-sports", desc: "Training, sports & performance", image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=100&h=100&fit=crop" },
  { name: "Music", slug: "music-audio", desc: "Theory, production & history", image: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=100&h=100&fit=crop" },
  { name: "Photography", slug: "photography", desc: "Composition, lighting & editing", image: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=100&h=100&fit=crop" },
  { name: "Travel", slug: "travel-culture", desc: "Exploration, cultures & adventure", image: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=100&h=100&fit=crop" },
  { name: "Self-Help", slug: "self-help", desc: "Habits, mindfulness & growth", image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=100&h=100&fit=crop" },
  { name: "Product Mgmt", slug: "product-management", desc: "Strategy, roadmaps & delivery", image: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=100&h=100&fit=crop" },
];

// ── Orbit helpers ──
function getOrbitRing(post: PostOut, userId: number, closeConnectionOwnerIds: Set<number>): 1 | 2 | 3 {
  if (post.Post.owner_id === userId) return 1;
  if (closeConnectionOwnerIds.has(post.Post.owner_id)) return 2;
  return 3;
}

function seededUnit(seed: number): number {
  const n = Math.sin(seed * 127.1) * 43758.5453;
  return n - Math.floor(n);
}

function getEdgeFlyInOffset(postId: number, index: number, size: { w: number; h: number }) {
  const side = Math.floor(seededUnit(postId * 19 + index * 7) * 4);
  const padX = size.w * 0.6 + 120;
  const padY = size.h * 0.6 + 120;
  const xNoise = (seededUnit(postId * 23 + 3) - 0.5) * size.w * 0.4;
  const yNoise = (seededUnit(postId * 29 + 11) - 0.5) * size.h * 0.4;

  if (side === 0) return { x: -padX, y: yNoise };
  if (side === 1) return { x: padX, y: yNoise };
  if (side === 2) return { x: xNoise, y: -padY };
  return { x: xNoise, y: padY };
}

function getNodeColor(ring: 1 | 2 | 3): string {
  switch (ring) {
    case 1: return "rgba(139, 92, 246, 0.4)"; // purple
    case 2: return "rgba(59, 130, 246, 0.4)"; // blue
    case 3: return "rgba(236, 72, 153, 0.3)"; // pink
  }
}

function getNodeBorder(ring: 1 | 2 | 3): string {
  switch (ring) {
    case 1: return "border-purple-500/40";
    case 2: return "border-blue-500/30";
    case 3: return "border-pink-500/20";
  }
}

function getNodeSize(post: PostOut): number {
  const v = post.votes || 0;
  const hasMedia = (post.Post.media?.length > 0) || !!post.Post.image_url;
  if (v >= 10 || post.Post.featured) return 160;
  if (v >= 5 || hasMedia) return 130;
  if (v >= 2) return 110;
  return 95;
}

// ── Shared components ──
function LinkPreview({ url }: { url: string }) {
  const domain = (() => { try { return new URL(url).hostname.replace("www.", ""); } catch { return url; } })();
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="mt-3 flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all group">
      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center flex-shrink-0"><Link2 size={18} className="text-blue-400" /></div>
      <div className="flex-1 min-w-0"><p className="text-sm text-blue-400 group-hover:text-blue-300 truncate transition-colors">{url}</p><p className="text-xs text-gray-500">{domain}</p></div>
    </a>
  );
}

function Avatar({ src, name, size = 40, className = "" }: { src?: string | null; name: string; size?: number; className?: string }) {
  const [imgOk, setImgOk] = useState(true);
  const initials = name.split(/[\s._-]+/).map((w) => w[0]?.toUpperCase()).join("").slice(0, 2) || "?";
  const fontSize = size < 32 ? "text-[10px]" : size < 50 ? "text-sm" : "text-xl";
  return (
    <div className={`relative flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
      <div className={`absolute inset-0 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center ${fontSize} font-bold text-white`}>{initials}</div>
      {/* object-contain keeps the whole picture inside the circle; the solid fill
          covers the initials underneath so they don't show through the gaps. */}
      {src && imgOk && <img src={src} alt={name} className="absolute inset-0 w-full h-full rounded-full object-contain bg-[#12121a]" onError={() => setImgOk(false)} />}
    </div>
  );
}

function TimeAgo({ date }: { date: string }) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return <span>just now</span>;
  if (seconds < 3600) return <span>{Math.floor(seconds / 60)}m</span>;
  if (seconds < 86400) return <span>{Math.floor(seconds / 3600)}h</span>;
  if (seconds < 604800) return <span>{Math.floor(seconds / 86400)}d</span>;
  return <span>{new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>;
}

// ── Generate starfield ──
function Starfield() {
  const stars = useMemo(() => {
    const colors = ["white", "white", "white", "rgba(139,92,246,0.8)", "rgba(59,130,246,0.7)", "rgba(236,72,153,0.6)"];
    return Array.from({ length: 100 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      size: i < 10 ? 2 + Math.random() * 2 : 1 + Math.random() * 1.5,
      dur: 2 + Math.random() * 5,
      delay: Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));
  }, []);
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {stars.map((s) => (
        <div key={s.id} className="star" style={{
          left: `${s.left}%`, top: `${s.top}%`,
          width: `${s.size}px`, height: `${s.size}px`,
          background: s.color,
          "--twinkle-dur": `${s.dur}s`, "--twinkle-delay": `${s.delay}s`,
        } as React.CSSProperties} />
      ))}
    </div>
  );
}

function DashboardContent() {
  const { user, loading: authLoading, logout, refreshUser } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  // ── Core state ──
  const [posts, setPosts] = useState<PostOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibleComments, setVisibleComments] = useState<Set<number>>(new Set());
  const [newPostContent, setNewPostContent] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [likedPosts, setLikedPosts] = useState<Set<number>>(new Set());
  const [likingPosts, setLikingPosts] = useState<Set<number>>(new Set());
  const [pageTurnPosts, setPageTurnPosts] = useState<Set<number>>(new Set());
  const [deletingPosts, setDeletingPosts] = useState<Set<number>>(new Set());
  const [binPosts, setBinPosts] = useState<Set<number>>(new Set());
  const [restoringPosts, setRestoringPosts] = useState<Set<number>>(new Set());
  const [composeMedia, setComposeMedia] = useState<{ id: string; type: "image" | "video" | "document"; file: File; preview: string }[]>([]);
  const [collageModal, setCollageModal] = useState<{ postId: number; imageUrls: string[] } | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [openPostMenu, setOpenPostMenu] = useState<number | null>(null);
  const [editingPost, setEditingPost] = useState<number | null>(null);
  const [editContent, setEditContent] = useState("");
  const [editPostImage, setEditPostImage] = useState<File | null>(null);
  const [editPostImagePreview, setEditPostImagePreview] = useState<string | null>(null);
  const [editPostVideo, setEditPostVideo] = useState<File | null>(null);
  const [editPostVideoPreview, setEditPostVideoPreview] = useState<string | null>(null);
  const [editPostDocument, setEditPostDocument] = useState<File | null>(null);
  const [editExistingImageUrl, setEditExistingImageUrl] = useState<string | null>(null);
  const [editExistingVideoUrl, setEditExistingVideoUrl] = useState<string | null>(null);
  const [editExistingDocumentUrl, setEditExistingDocumentUrl] = useState<string | null>(null);
  const [deletingMedia, setDeletingMedia] = useState<string | null>(null);
  const [copiedPostId, setCopiedPostId] = useState<number | null>(null);
  const [addingMediaToPost, setAddingMediaToPost] = useState<string | null>(null);
  const [renamingDocPostId, setRenamingDocPostId] = useState<number | null>(null);
  const [renameDocValue, setRenameDocValue] = useState("");
  const [shareModalPost, setShareModalPost] = useState<PostOut | null>(null);
  const [sharePassword, setSharePassword] = useState("");
  const [shareError, setShareError] = useState("");
  const [shareVerifying, setShareVerifying] = useState(false);
  const [showSharePassword, setShowSharePassword] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ display_name: "", headline: "", bio: "" });
  const [savingProfile, setSavingProfile] = useState(false);
  const [splitConfirm, setSplitConfirm] = useState<{ key: string; label: string; onConfirm: () => void } | null>(null);
  const [rejoiningKey, setRejoiningKey] = useState<string | null>(null);
  const [linkModal, setLinkModal] = useState<{ mode: "compose" | "edit" | "post"; postId?: number } | null>(null);
  const [linkInputValue, setLinkInputValue] = useState("");

  // ── Orbit-specific state ──
  const [showCompose, setShowCompose] = useState(false);
  const [focusedPost, setFocusedPost] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<"orbit" | "list">("orbit");
  const [showProfilePill, setShowProfilePill] = useState(false);
  const [showRadialMenu, setShowRadialMenu] = useState(false);
  const [showShopSectors, setShowShopSectors] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [headerSearch, setHeaderSearch] = useState("");
  const [headerHeight, setHeaderHeight] = useState(72);
  const [deliveryProfile, setDeliveryProfile] = useState<DeliveryProfile | null>(null);
  const shopBooksRef = useRef<HTMLDivElement>(null);
  const [universeSize, setUniverseSize] = useState({ w: 1200, h: 800 });
  const universeRef = useRef<HTMLDivElement>(null);

  // ── Refs ──
  const linkInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const documentInputRef = useRef<HTMLInputElement>(null);
  const editImageInputRef = useRef<HTMLInputElement>(null);
  const editVideoInputRef = useRef<HTMLInputElement>(null);
  const editDocumentInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const addMediaInputRef = useRef<HTMLInputElement>(null);
  const addMediaPostIdRef = useRef<number | null>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const profilePillRef = useRef<HTMLDivElement>(null);
  const radialMenuRef = useRef<HTMLDivElement>(null);
  const [selectedSwapId, setSelectedSwapId] = useState<string | null>(null);
  const dragRef = useRef<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [dragActiveId, setDragActiveId] = useState<string | null>(null);
  const handledSearchPostRef = useRef<number | null>(null);
  const pendingSearchScrollRef = useRef<number | null>(null);
  const [highlightedPostId, setHighlightedPostId] = useState<number | null>(null);

  // ── Measure universe ──
  useEffect(() => {
    const measure = () => {
      if (universeRef.current) {
        setUniverseSize({ w: universeRef.current.clientWidth, h: universeRef.current.clientHeight });
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // ── Fetch posts ──
  const fetchPosts = useCallback(async () => {
    try { const data = await api.get<PostOut[]>("/posts?limit=50"); setPosts(data); }
    catch (err) { console.error("Failed to fetch posts:", err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push("/login"); return; }
    fetchPosts();
  }, [user, authLoading, router, fetchPosts]);

  useEffect(() => {
    if (!user) {
      setCartCount(0);
      return;
    }

    const syncHeaderStats = () => {
      api.get<{ count: number }>("/cart/count").then((r) => setCartCount(r.count)).catch(() => {});
    };

    syncHeaderStats();
    const interval = setInterval(syncHeaderStats, 30000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    const updateHeaderHeight = () => {
      if (headerRef.current) {
        setHeaderHeight(headerRef.current.offsetHeight);
      }
    };

    updateHeaderHeight();
    window.addEventListener("resize", updateHeaderHeight);
    return () => window.removeEventListener("resize", updateHeaderHeight);
  }, []);

  useEffect(() => {
    const syncDeliveryProfile = () => {
      setDeliveryProfile(loadDeliveryProfile());
    };

    syncDeliveryProfile();
    window.addEventListener("focus", syncDeliveryProfile);
    window.addEventListener("storage", syncDeliveryProfile);
    return () => {
      window.removeEventListener("focus", syncDeliveryProfile);
      window.removeEventListener("storage", syncDeliveryProfile);
    };
  }, []);

  const requestedPostId = (() => {
    const rawPostId = searchParams.get("post");
    if (!rawPostId) return null;
    const parsed = Number.parseInt(rawPostId, 10);
    return Number.isNaN(parsed) ? null : parsed;
  })();

  useEffect(() => {
    if (requestedPostId === null) {
      handledSearchPostRef.current = null;
      return;
    }

    if (handledSearchPostRef.current === requestedPostId) return;

    const clearSearchPostParam = () => {
      const nextParams = new URLSearchParams(searchParams.toString());
      nextParams.delete("post");
      const nextQuery = nextParams.toString();
      router.replace(nextQuery ? `/dashboard?${nextQuery}` : "/dashboard", { scroll: false });
    };

    const openSearchPost = () => {
      handledSearchPostRef.current = requestedPostId;
      pendingSearchScrollRef.current = requestedPostId;
      setShowShopSectors(false);
      setFocusedPost(null);
      setViewMode("list");
      clearSearchPostParam();
    };

    if (posts.some((postOut) => postOut.Post.id === requestedPostId)) {
      openSearchPost();
      return;
    }

    if (loading) return;

    let cancelled = false;

    api
      .get<PostOut>(`/posts/${requestedPostId}/public`)
      .then((postOut) => {
        if (cancelled) return;

        setPosts((currentPosts) => (
          currentPosts.some((item) => item.Post.id === requestedPostId)
            ? currentPosts
            : [postOut, ...currentPosts]
        ));

        openSearchPost();
      })
      .catch(() => {
        if (cancelled) return;
        handledSearchPostRef.current = requestedPostId;
        clearSearchPostParam();
      });

    return () => {
      cancelled = true;
    };
  }, [loading, posts, requestedPostId, router, searchParams]);

  useEffect(() => {
    const postId = pendingSearchScrollRef.current;
    if (viewMode !== "list" || postId === null) return;
    if (!posts.some((postOut) => postOut.Post.id === postId)) return;

    const timeoutId = window.setTimeout(() => {
      const element = document.getElementById(`post-card-${postId}`);
      if (!element) return;

      element.scrollIntoView({ behavior: "smooth", block: "start" });
      setHighlightedPostId(postId);
      pendingSearchScrollRef.current = null;

      window.setTimeout(() => {
        setHighlightedPostId((current) => (current === postId ? null : current));
      }, 2200);
    }, 120);

    return () => window.clearTimeout(timeoutId);
  }, [posts, viewMode]);

  // ── Close menus on outside click ──
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) setShowUserMenu(false);
      if (profilePillRef.current && !profilePillRef.current.contains(e.target as Node)) setShowProfilePill(false);
      if (radialMenuRef.current && !radialMenuRef.current.contains(e.target as Node)) setShowRadialMenu(false);
      if (shopBooksRef.current && !shopBooksRef.current.contains(e.target as Node) && !(e.target as HTMLElement).closest("[data-shop-sector]")) setShowShopSectors(false);
      if (openPostMenu !== null) { const target = e.target as HTMLElement; if (!target.closest("[data-post-menu]")) setOpenPostMenu(null); }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [openPostMenu]);

  // ── Textarea ──
  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setNewPostContent(e.target.value);
    if (textareaRef.current) { textareaRef.current.style.height = "auto"; textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`; }
  };

  // ── Media compose helpers ──
  let composeIdCounter = useRef(0);
  const nextComposeId = () => `cm-${++composeIdCounter.current}-${Date.now()}`;

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;
    setComposeMedia((prev) => [...prev, ...files.map((f) => ({ id: nextComposeId(), type: "image" as const, file: f, preview: URL.createObjectURL(f) }))]);
    if (imageInputRef.current) imageInputRef.current.value = "";
  };
  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).filter((f) => f.type.startsWith("video/"));
    if (!files.length) return;
    setComposeMedia((prev) => [...prev, ...files.map((f) => ({ id: nextComposeId(), type: "video" as const, file: f, preview: URL.createObjectURL(f) }))]);
    if (videoInputRef.current) videoInputRef.current.value = "";
  };
  const isDocumentFile = (file: File): boolean => DOCUMENT_MIME_TYPES.has(file.type) || DOCUMENT_NAME_REGEX.test(file.name);
  const handleDocumentSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).filter(isDocumentFile);
    if (!files.length) return;
    setComposeMedia((prev) => [...prev, ...files.map((f) => ({ id: nextComposeId(), type: "document" as const, file: f, preview: "" }))]);
    if (documentInputRef.current) documentInputRef.current.value = "";
  };
  const removeComposeMedia = (id: string) => { setComposeMedia((prev) => { const item = prev.find((m) => m.id === id); if (item?.preview) URL.revokeObjectURL(item.preview); return prev.filter((m) => m.id !== id); }); };

  // ── Camera Capture (photo via webcam) ──
  const [showCameraCapture, setShowCameraCapture] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const cameraCaptureRef = useRef<HTMLVideoElement>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);

  const openCameraForPhoto = async () => {
    setMediaError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setMediaError("Camera not supported in this browser.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
      cameraStreamRef.current = stream;
      setShowCameraCapture(true);
      setTimeout(() => {
        if (cameraCaptureRef.current) { cameraCaptureRef.current.srcObject = stream; cameraCaptureRef.current.play(); }
      }, 100);
    } catch (err) {
      const name = (err as DOMException)?.name;
      if (name === "NotAllowedError") {
        setMediaError("Camera permission denied. Please allow camera access in your browser settings (click the lock/camera icon in the address bar).");
      } else {
        setMediaError("Could not access camera. Make sure no other app is using it.");
      }
    }
  };

  const takePhoto = () => {
    const video = cameraCaptureRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], `photo-${Date.now()}.jpg`, { type: "image/jpeg" });
      setComposeMedia((prev) => [...prev, { id: nextComposeId(), type: "image", file, preview: URL.createObjectURL(blob) }]);
      closeCameraCapture();
    }, "image/jpeg", 0.92);
  };

  const closeCameraCapture = () => {
    if (cameraStreamRef.current) { cameraStreamRef.current.getTracks().forEach((t) => t.stop()); cameraStreamRef.current = null; }
    setShowCameraCapture(false);
    setExpandedTool(null);
  };

  // ── Video Recording with Pause/Resume ──
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingStream, setRecordingStream] = useState<MediaStream | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const videoPreviewRef = useRef<HTMLVideoElement>(null);

  const startVideoRecording = async () => {
    setMediaError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setMediaError("Camera/microphone not supported in this browser.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setRecordingStream(stream);
      setIsRecording(true);
      setIsPaused(false);
      setRecordingTime(0);
      recordedChunksRef.current = [];
      setTimeout(() => {
        if (videoPreviewRef.current) { videoPreviewRef.current.srcObject = stream; videoPreviewRef.current.play(); }
      }, 100);
      const mediaRecorder = new MediaRecorder(stream, { mimeType: MediaRecorder.isTypeSupported("video/webm;codecs=vp9") ? "video/webm;codecs=vp9" : "video/webm" });
      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) recordedChunksRef.current.push(e.data); };
      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: "video/webm" });
        const file = new File([blob], `recording-${Date.now()}.webm`, { type: "video/webm" });
        const preview = URL.createObjectURL(blob);
        setComposeMedia((prev) => [...prev, { id: nextComposeId(), type: "video", file, preview }]);
      };
      mediaRecorder.start(1000);
      recordingTimerRef.current = setInterval(() => setRecordingTime((t) => t + 1), 1000);
    } catch (err) {
      const name = (err as DOMException)?.name;
      if (name === "NotAllowedError") {
        setMediaError("Camera/mic permission denied. Allow access in your browser (click the lock icon in address bar).");
      } else {
        setMediaError("Could not access camera/microphone. Make sure no other app is using them.");
      }
    }
  };

  const pauseVideoRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.pause();
      if (recordingTimerRef.current) { clearInterval(recordingTimerRef.current); recordingTimerRef.current = null; }
      setIsPaused(true);
    }
  };

  const resumeVideoRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "paused") {
      mediaRecorderRef.current.resume();
      recordingTimerRef.current = setInterval(() => setRecordingTime((t) => t + 1), 1000);
      setIsPaused(false);
    }
  };

  const stopVideoRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") mediaRecorderRef.current.stop();
    if (recordingStream) { recordingStream.getTracks().forEach((t) => t.stop()); setRecordingStream(null); }
    if (recordingTimerRef.current) { clearInterval(recordingTimerRef.current); recordingTimerRef.current = null; }
    setIsRecording(false);
    setIsPaused(false);
    setRecordingTime(0);
    setExpandedTool(null);
  };

  const formatRecordTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;

  // ── Toolbar sub-menu state ──
  const [expandedTool, setExpandedTool] = useState<"image" | "video" | null>(null);

  const handleMediaTapToSwap = (id: string) => {
    if (composeMedia.length < 2) return;
    if (!selectedSwapId) setSelectedSwapId(id);
    else if (selectedSwapId === id) setSelectedSwapId(null);
    else { setComposeMedia((prev) => { const a = prev.findIndex((m) => m.id === selectedSwapId); const b = prev.findIndex((m) => m.id === id); if (a === -1 || b === -1) return prev; const arr = [...prev]; const [moved] = arr.splice(a, 1); arr.splice(b, 0, moved); return arr; }); setSelectedSwapId(null); }
  };

  const handleComposeDragStart = (id: string, e: React.DragEvent) => { dragRef.current = id; setDragActiveId(id); setSelectedSwapId(null); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", id); };
  const handleComposeDragOver = (id: string, e: React.DragEvent) => { e.preventDefault(); e.dataTransfer.dropEffect = "move"; if (dragRef.current && dragRef.current !== id) setDragOverId(id); };
  const handleComposeDragLeave = () => setDragOverId(null);
  const handleComposeDrop = (dropId: string, e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); setDragOverId(null); const fromId = dragRef.current; if (!fromId || fromId === dropId) { dragRef.current = null; setDragActiveId(null); return; } setComposeMedia((prev) => { const a = prev.findIndex((m) => m.id === fromId); const b = prev.findIndex((m) => m.id === dropId); if (a === -1 || b === -1) return prev; const arr = [...prev]; const [moved] = arr.splice(a, 1); arr.splice(b, 0, moved); return arr; }); dragRef.current = null; setDragActiveId(null); };
  const handleComposeDragEnd = () => { dragRef.current = null; setDragActiveId(null); setDragOverId(null); };

  const clearAllPostMedia = () => { composeMedia.forEach((m) => { if (m.preview) URL.revokeObjectURL(m.preview); }); setComposeMedia([]); if (imageInputRef.current) imageInputRef.current.value = ""; if (videoInputRef.current) videoInputRef.current.value = ""; if (documentInputRef.current) documentInputRef.current.value = ""; };

  // ── Avatar upload ──
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file || !file.type.startsWith("image/")) return;
    setUploadingAvatar(true);
    try { const fd = new FormData(); fd.append("file", file); const r = await api.post<{ url: string }>("/uploads/", fd); await api.put("/users/me", { avatar_url: r.url }); await refreshUser(); }
    catch (err) { console.error("Failed to upload avatar:", err); }
    finally { setUploadingAvatar(false); }
  };

  // ── Profile editing ──
  const startEditingProfile = () => { setProfileForm({ display_name: user?.display_name || "", headline: user?.headline || "", bio: user?.bio || "" }); setEditingProfile(true); setShowProfilePill(true); };
  const handleSaveProfile = async () => { setSavingProfile(true); try { await api.put("/users/me", profileForm); await refreshUser(); setEditingProfile(false); } catch (err) { console.error(err); } finally { setSavingProfile(false); } };

  // ── Edit media helpers ──
  const handleEditImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; if (!f?.type.startsWith("image/")) return; setEditPostImage(f); if (editPostImagePreview) URL.revokeObjectURL(editPostImagePreview); setEditPostImagePreview(URL.createObjectURL(f)); };
  const handleEditVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; if (!f?.type.startsWith("video/")) return; setEditPostVideo(f); if (editPostVideoPreview) URL.revokeObjectURL(editPostVideoPreview); setEditPostVideoPreview(URL.createObjectURL(f)); };
  const handleEditDocumentSelect = (e: React.ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; if (!f || !isDocumentFile(f)) return; setEditPostDocument(f); };

  const clearEditPostImage = (removeExisting = false) => { setEditPostImage(null); if (editPostImagePreview) URL.revokeObjectURL(editPostImagePreview); setEditPostImagePreview(null); if (editImageInputRef.current) editImageInputRef.current.value = ""; if (removeExisting) setEditExistingImageUrl(null); };
  const clearEditPostVideo = (removeExisting = false) => { setEditPostVideo(null); if (editPostVideoPreview) URL.revokeObjectURL(editPostVideoPreview); setEditPostVideoPreview(null); if (editVideoInputRef.current) editVideoInputRef.current.value = ""; if (removeExisting) setEditExistingVideoUrl(null); };
  const clearEditPostDocument = (removeExisting = false) => { setEditPostDocument(null); if (editDocumentInputRef.current) editDocumentInputRef.current.value = ""; if (removeExisting) setEditExistingDocumentUrl(null); };
  const resetEditMediaState = () => { clearEditPostImage(); clearEditPostVideo(); clearEditPostDocument(); setEditExistingImageUrl(null); setEditExistingVideoUrl(null); setEditExistingDocumentUrl(null); };

  // ── Create post ──
  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault(); if (!newPostContent.trim() && !composeMedia.length) return;
    setIsPosting(true);
    try {
      let imageUrl: string | null = null, videoUrl: string | null = null, documentUrl: string | null = null, documentName: string | null = null;
      const legacyUsed = new Set<string>();
      const firstImage = composeMedia.find((m) => m.type === "image"), firstVideo = composeMedia.find((m) => m.type === "video"), firstDoc = composeMedia.find((m) => m.type === "document");
      if (firstImage) { const fd = new FormData(); fd.append("file", firstImage.file); const r = await api.post<{ url: string }>("/uploads/", fd); imageUrl = r.url; legacyUsed.add(firstImage.id); }
      if (firstVideo) { const fd = new FormData(); fd.append("file", firstVideo.file); const r = await api.post<{ url: string }>("/uploads/", fd); videoUrl = r.url; legacyUsed.add(firstVideo.id); }
      if (firstDoc) { const fd = new FormData(); fd.append("file", firstDoc.file); const r = await api.post<{ url: string; original_name: string }>("/uploads/", fd); documentUrl = r.url; documentName = r.original_name || firstDoc.file.name; legacyUsed.add(firstDoc.id); }
      const newPost = await api.post<{ id: number }>("/posts", { title: newPostContent.substring(0, 80) || "Post", content: newPostContent, published: true, image_url: imageUrl, video_url: videoUrl, document_url: documentUrl, document_name: documentName });
      for (const item of composeMedia.filter((m) => !legacyUsed.has(m.id))) {
        const fd = new FormData(); fd.append("file", item.file); const res = await api.post<{ url: string; original_name: string }>("/uploads/", fd);
        if (item.type === "document") await api.post(`/posts/${newPost.id}/media?media_type=document&url=${encodeURIComponent(res.url)}&name=${encodeURIComponent(res.original_name || item.file.name)}`);
        else await api.post(`/posts/${newPost.id}/media?media_type=${item.type}&url=${encodeURIComponent(res.url)}`);
      }
      setNewPostContent(""); clearAllPostMedia(); if (textareaRef.current) textareaRef.current.style.height = "auto"; setShowCompose(false); fetchPosts();
    } catch (err) { console.error("Failed to create post:", err); }
    finally { setIsPosting(false); }
  };

  // ── Like ──
  const handleLike = async (post: PostOut) => {
    const postId = post.Post.id; if (likingPosts.has(postId)) return;
    setLikingPosts((prev) => new Set(prev).add(postId));
    const isLiked = likedPosts.has(postId);
    if (isLiked) { setLikedPosts((p) => { const s = new Set(p); s.delete(postId); return s; }); setPosts((p) => p.map((x) => x.Post.id === postId ? { ...x, votes: x.votes - 1 } : x)); }
    else { setLikedPosts((p) => new Set(p).add(postId)); setPosts((p) => p.map((x) => x.Post.id === postId ? { ...x, votes: x.votes + 1 } : x)); setPageTurnPosts((p) => new Set(p).add(postId)); setTimeout(() => setPageTurnPosts((p) => { const s = new Set(p); s.delete(postId); return s; }), 1700); }
    try { await api.post("/vote", { post_id: postId, dir: isLiked ? 0 : 1 }); }
    catch (error: unknown) {
      if (isLiked) { setLikedPosts((p) => new Set(p).add(postId)); setPosts((p) => p.map((x) => x.Post.id === postId ? { ...x, votes: x.votes + 1 } : x)); }
      else { setLikedPosts((p) => { const s = new Set(p); s.delete(postId); return s; }); setPosts((p) => p.map((x) => x.Post.id === postId ? { ...x, votes: x.votes - 1 } : x)); }
      if (error instanceof ApiError && error.status === 409) { try { await api.post("/vote", { post_id: postId, dir: 0 }); setLikedPosts((p) => { const s = new Set(p); s.delete(postId); return s; }); setPosts((p) => p.map((x) => x.Post.id === postId ? { ...x, votes: x.votes - 1 } : x)); } catch {} }
    } finally { setLikingPosts((p) => { const s = new Set(p); s.delete(postId); return s; }); }
  };

  // ── Delete (particles) ──
  const spawnParticles = (postId: number) => {
    const el = document.getElementById(`post-card-${postId}`); if (!el) return;
    const rect = el.getBoundingClientRect(); const container = el.parentElement; if (!container) return;
    const binX = rect.width / 2, binY = rect.height + 30;
    const shapes = ["polygon(0% 0%, 100% 30%, 50% 100%)", "polygon(0% 0%, 100% 0%, 80% 100%, 10% 80%)", "polygon(20% 0%, 100% 0%, 100% 100%, 0% 70%)", "polygon(50% 0%, 100% 100%, 0% 100%)"];
    const colors = ["#2a2a2e", "#3a3a40", "#4a4a52", "#8b5cf6", "#7c3aed"];
    container.style.position = "relative";
    for (let i = 0; i < 30; i++) {
      const p = document.createElement("div"); p.className = "shatter-particle";
      const w = 8 + Math.random() * 18, h = 6 + Math.random() * 14;
      Object.assign(p.style, { width: `${w}px`, height: `${h}px`, clipPath: shapes[Math.floor(Math.random() * shapes.length)], left: `${Math.random() * rect.width}px`, top: `${Math.random() * rect.height}px`, backgroundColor: colors[Math.floor(Math.random() * colors.length)] });
      const sx = (Math.random() - 0.5) * 160, sy = (Math.random() - 0.5) * 120 - 20;
      p.style.setProperty("--scatter-x", `${sx}px`); p.style.setProperty("--scatter-y", `${sy}px`);
      p.style.setProperty("--scatter-rot", `${(Math.random() - 0.5) * 360}deg`);
      p.style.setProperty("--bin-x", `${binX - parseFloat(p.style.left) + (Math.random() - 0.5) * 20}px`);
      p.style.setProperty("--bin-y", `${binY - parseFloat(p.style.top)}px`);
      p.style.setProperty("--end-rot", `${(Math.random() - 0.5) * 720}deg`);
      p.style.setProperty("--delay", `${Math.random() * 0.15}s`);
      p.style.setProperty("--duration", `${0.8 + Math.random() * 0.4}s`);
      container.appendChild(p); setTimeout(() => p.remove(), 1500);
    }
  };

  const handleDelete = (postId: number) => { setDeletingPosts((p) => new Set(p).add(postId)); spawnParticles(postId); setTimeout(() => { setDeletingPosts((p) => { const s = new Set(p); s.delete(postId); return s; }); setBinPosts((p) => new Set(p).add(postId)); }, 1200); };
  const handlePermanentDelete = async (postId: number) => { try { await api.delete(`/posts/${postId}`); setPosts((p) => p.filter((x) => x.Post.id !== postId)); } catch (err) { console.error(err); } setBinPosts((p) => { const s = new Set(p); s.delete(postId); return s; }); if (focusedPost === postId) setFocusedPost(null); };
  const handleUndoDelete = (postId: number) => { setBinPosts((p) => { const s = new Set(p); s.delete(postId); return s; }); setRestoringPosts((p) => new Set(p).add(postId)); setTimeout(() => setRestoringPosts((p) => { const s = new Set(p); s.delete(postId); return s; }), 950); };

  // ── Media operations (all preserved) ──
  const executeDeleteMedia = async (postId: number, mf: "image_url" | "video_url" | "document_url") => { setDeletingMedia(`${postId}-${mf}`); try { await api.patch(`/posts/${postId}/media`, { media_field: mf }); setPosts((p) => p.map((x) => x.Post.id === postId ? { ...x, Post: { ...x.Post, [mf]: null } } : x)); } catch (err) { console.error(err); } finally { setDeletingMedia(null); } };
  const handleDeleteMedia = (postId: number, mf: "image_url" | "video_url" | "document_url") => executeDeleteMedia(postId, mf);
  const executeDeleteMediaItem = async (postId: number, mediaId: number) => { setDeletingMedia(`media-${mediaId}`); try { await api.delete(`/posts/${postId}/media/${mediaId}`); setPosts((p) => p.map((x) => x.Post.id === postId ? { ...x, Post: { ...x.Post, media: x.Post.media.filter((m) => m.id !== mediaId) } } : x)); } catch (err) { console.error(err); } finally { setDeletingMedia(null); } };
  const handleDeleteMediaItem = (postId: number, mediaId: number, _mt: string) => executeDeleteMediaItem(postId, mediaId);
  const executeRemoveLink = async (postId: number, url: string) => { const pd = posts.find((p) => p.Post.id === postId)?.Post; if (!pd) return; const nc = pd.content.replace(url, "").replace(/  +/g, " ").trim(); try { await api.put(`/posts/${postId}`, { title: pd.title, content: nc, published: pd.published, image_url: pd.image_url, video_url: pd.video_url, document_url: pd.document_url }); setPosts((p) => p.map((x) => x.Post.id === postId ? { ...x, Post: { ...x.Post, content: nc } } : x)); } catch (err) { console.error(err); } };
  const handleRemoveLink = (postId: number, url: string) => { setSplitConfirm({ key: `link-${postId}-${url}`, label: "link", onConfirm: () => { setSplitConfirm(null); executeRemoveLink(postId, url); } }); };
  const handleSplitCancel = () => { if (!splitConfirm) return; setSplitConfirm(null); setRejoiningKey(splitConfirm.key); setTimeout(() => setRejoiningKey(null), 350); };
  const handleReorderMedia = async (postId: number, ids: number[]) => { setPosts((p) => p.map((x) => { if (x.Post.id !== postId) return x; const reordered = ids.map((id, i) => { const item = x.Post.media.find((m) => m.id === id); return item ? { ...item, position: i } : null; }).filter(Boolean) as typeof x.Post.media; return { ...x, Post: { ...x.Post, media: reordered } }; })); try { await api.put(`/posts/${postId}/media/reorder`, { media_ids: ids }); } catch { fetchPosts(); } };
  const handleUnifiedReorder = async (postId: number, keys: string[]) => { const pd = posts.find((p) => p.Post.id === postId)?.Post; if (!pd) return; if (!keys.some((k) => k.startsWith("legacy-"))) { handleReorderMedia(postId, keys.map((k) => parseInt(k.replace("media-", "")))); return; } try { const realIds: number[] = []; for (const key of keys) { if (key.startsWith("media-")) { realIds.push(parseInt(key.replace("media-", ""))); } else if (key.startsWith("legacy-")) { const field = key.replace("legacy-", "") as "image_url" | "video_url" | "document_url"; const url = pd[field]; if (!url) continue; let mt: string, nm: string | undefined; if (field === "image_url") mt = /\.(mp4|webm|mov|avi)$/i.test(url) ? "video" : "image"; else if (field === "video_url") mt = "video"; else { mt = "document"; nm = pd.document_name || undefined; } const params = new URLSearchParams({ media_type: mt, url }); if (nm) params.append("name", nm); const newM = await api.post<PostMediaItem>(`/posts/${postId}/media?${params}`); realIds.push(newM.id); await api.patch(`/posts/${postId}/media`, { media_field: field }); } } if (realIds.length > 1) await api.put(`/posts/${postId}/media/reorder`, { media_ids: realIds }); fetchPosts(); } catch { fetchPosts(); } };
  const handleDesktopDropOnPost = async (postId: number, files: FileList) => { for (const file of Array.from(files)) { let mt: string; if (file.type.startsWith("image/")) mt = "image"; else if (file.type.startsWith("video/")) mt = "video"; else if (DOCUMENT_MIME_TYPES.has(file.type) || DOCUMENT_NAME_REGEX.test(file.name)) mt = "document"; else continue; try { const fd = new FormData(); fd.append("file", file); const r = await api.post<{ url: string; original_name: string }>("/uploads/", fd); const np = mt === "document" ? `&name=${encodeURIComponent(r.original_name || file.name)}` : ""; await api.post(`/posts/${postId}/media?media_type=${mt}&url=${encodeURIComponent(r.url)}${np}`); } catch (err) { console.error(err); } } fetchPosts(); };
  const handleOpenAddMediaPicker = (postId: number) => { addMediaPostIdRef.current = postId; addMediaInputRef.current?.click(); };
  const handleAddMediaFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => { const files = e.target.files; const pid = addMediaPostIdRef.current; if (!files || !pid) return; handleDesktopDropOnPost(pid, files); if (addMediaInputRef.current) addMediaInputRef.current.value = ""; addMediaPostIdRef.current = null; };
  const handleCollageSave = async (blob: Blob) => { if (!collageModal) return; try { const fd = new FormData(); fd.append("file", blob, "collage.png"); const r = await api.post<{ url: string }>("/uploads/", fd); await api.post(`/posts/${collageModal.postId}/media?media_type=image&url=${encodeURIComponent(r.url)}`); fetchPosts(); } catch (err) { console.error(err); } setCollageModal(null); };

  const toggleComments = (postId: number) => { setVisibleComments((p) => { const s = new Set(p); if (s.has(postId)) s.delete(postId); else s.add(postId); return s; }); };
  const startEditingPost = (post: PostOut["Post"]) => { setEditingPost(post.id); setEditContent(post.content); resetEditMediaState(); setEditExistingImageUrl(post.image_url); setEditExistingVideoUrl(post.video_url); setEditExistingDocumentUrl(post.document_url); setFocusedPost(post.id); };
  const cancelEditingPost = (post: PostOut["Post"]) => { const ch = editContent !== post.content || !!editPostImage || !!editPostVideo || !!editPostDocument || editExistingImageUrl !== post.image_url || editExistingVideoUrl !== post.video_url || editExistingDocumentUrl !== post.document_url; if (ch && !window.confirm("Discard your post edit changes?")) return; setEditingPost(null); setEditContent(""); resetEditMediaState(); };
  const handleEditPost = async (postId: number) => { try { const po = posts.find((p) => p.Post.id === postId); if (!po) return; const post = po.Post; let iu = editExistingImageUrl; if (editPostImage) { const fd = new FormData(); fd.append("file", editPostImage); iu = (await api.post<{ url: string }>("/uploads/", fd)).url; } let vu = editExistingVideoUrl; if (editPostVideo) { const fd = new FormData(); fd.append("file", editPostVideo); vu = (await api.post<{ url: string }>("/uploads/", fd)).url; } let du = editExistingDocumentUrl, dn = post.document_name; if (editPostDocument) { const fd = new FormData(); fd.append("file", editPostDocument); const r = await api.post<{ url: string; original_name: string }>("/uploads/", fd); du = r.url; dn = r.original_name || editPostDocument.name; } const nt = editContent.trim() ? editContent.substring(0, 80) : post.title; await api.put(`/posts/${postId}`, { title: nt, content: editContent, published: true, image_url: iu, video_url: vu, document_url: du, document_name: dn }); setPosts((p) => p.map((x) => x.Post.id === postId ? { ...x, Post: { ...x.Post, content: editContent, title: nt, image_url: iu, video_url: vu, document_url: du, document_name: dn } } : x)); setEditingPost(null); setEditContent(""); resetEditMediaState(); } catch (err) { console.error(err); } };
  const handleAddMediaToPost = async (postId: number, file: File, mf: "image_url" | "video_url" | "document_url") => { const mtMap: Record<string, string> = { image_url: "image", video_url: "video", document_url: "document" }; setAddingMediaToPost(`${postId}-${mf}`); try { const fd = new FormData(); fd.append("file", file); const r = await api.post<{ url: string; original_name: string }>("/uploads/", fd); const nm = mtMap[mf] === "document" ? `&name=${encodeURIComponent(r.original_name || file.name)}` : ""; const newM = await api.post<PostMediaItem>(`/posts/${postId}/media?media_type=${mtMap[mf]}&url=${encodeURIComponent(r.url)}${nm}`); setPosts((p) => p.map((x) => x.Post.id === postId ? { ...x, Post: { ...x.Post, media: [...(x.Post.media || []), newM] } } : x)); } catch (err) { console.error(err); } finally { setAddingMediaToPost(null); } };
  const handlePostMediaFileSelect = (postId: number, mf: "image_url" | "video_url" | "document_url", e: React.ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; if (f) handleAddMediaToPost(postId, f, mf); e.target.value = ""; };
  const handleRenameDocument = async (postId: number) => { const t = renameDocValue.trim(); if (!t) return; try { const po = posts.find((p) => p.Post.id === postId); if (!po) return; const p = po.Post; await api.put(`/posts/${postId}`, { title: p.title, content: p.content, published: p.published, image_url: p.image_url, video_url: p.video_url, document_url: p.document_url, document_name: t }); setPosts((pp) => pp.map((x) => x.Post.id === postId ? { ...x, Post: { ...x.Post, document_name: t } } : x)); } catch (err) { console.error(err); } finally { setRenamingDocPostId(null); setRenameDocValue(""); } };

  // ── Share ──
  const handleShare = (po: PostOut) => { const p = po.Post; if (p.document_url || p.image_url || p.video_url) { setShareModalPost(po); setSharePassword(""); setShareError(""); } else doShare(po); };
  const doShare = async (po: PostOut) => { const p = po.Post; const url = `${process.env.NEXT_PUBLIC_SHARE_URL || window.location.origin}/post/${p.id}`; if (navigator.share) { try { await navigator.share({ title: p.title || "Check out this post", text: p.content?.substring(0, 200) || "Shared from Social Plus", url }); } catch {} } else { try { await navigator.clipboard.writeText(url); setCopiedPostId(p.id); setTimeout(() => setCopiedPostId(null), 2000); } catch {} } };
  const handleSharePasswordSubmit = async () => { if (!shareModalPost || !sharePassword.trim()) return; setShareVerifying(true); setShareError(""); try { await api.post("/verify-password", { password: sharePassword }); const p = shareModalPost; setShareModalPost(null); setSharePassword(""); setShowSharePassword(false); doShare(p); } catch { setShareError("Incorrect credentials."); } finally { setShareVerifying(false); } };

  // ── Loading ──
  if (authLoading || !user) return (<div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center"><div className="flex flex-col items-center gap-4"><Loader2 size={36} className="text-purple-500 animate-spin" /><p className="text-gray-500 text-sm">Loading...</p></div></div>);

  const userPostCount = posts.filter((p) => p.Post.owner.id === user.id).length;
  const displayName = user.display_name || user.email.split("@")[0] || "User";
  const firstName = displayName.split(" ")[0] || "User";
  const destination = getDeliveryDestination(deliveryProfile);
  const userAvatarSrc = user.avatar_url ? `${API_BASE}${user.avatar_url}` : null;
  const extractUrls = (text: string): string[] => { const m = text.match(URL_REGEX); return m ? [...new Set(m)] : []; };
  const renderContentWithLinks = (text: string) => { const matches = [...text.matchAll(URL_REGEX)]; if (!matches.length) return text; const nodes: React.ReactNode[] = []; let last = 0; matches.forEach((m, i) => { const url = m[0], s = m.index ?? 0; if (s > last) nodes.push(text.slice(last, s)); nodes.push(<a key={`${url}-${s}-${i}`} href={url} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 underline underline-offset-2 break-all" onClick={(e) => e.stopPropagation()}>{url}</a>); last = s + url.length; }); if (last < text.length) nodes.push(text.slice(last)); return nodes; };


  const handleHeaderSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = headerSearch.trim();
    if (!trimmed) return;
    router.push(`/dashboard/search?q=${encodeURIComponent(trimmed)}`);
  };

  // ── Orbit positions ──
  const radialMenuItems = [
    {
      key: "compose",
      label: "Create",
      icon: Plus,
      onClick: () => setShowCompose(true),
    },
    {
      key: "mode",
      label: viewMode === "orbit" ? "Feed" : "Orbit",
      icon: viewMode === "orbit" ? List : Globe,
      onClick: () => {
        if (viewMode === "orbit") {
          setViewMode("list");
          setFocusedPost(null);
        } else {
          setViewMode("orbit");
        }
      },
    },
    {
      key: "notifications",
      label: "Alerts",
      icon: Bell,
      onClick: () => router.push("/notifications"),
    },
    {
      key: "profile",
      label: "Profile",
      icon: UserIcon,
      onClick: () => router.push(`/profile/${user.id}`),
    },
    {
      key: "logout",
      label: "Logout",
      icon: LogOut,
      onClick: () => logout(),
    },
  ] as const;

  const cx = universeSize.w / 2;
  const cy = universeSize.h / 2;
  const ringRadii = {
    1: Math.min(universeSize.w, universeSize.h) * 0.2,
    2: Math.min(universeSize.w, universeSize.h) * 0.33,
    3: Math.min(universeSize.w, universeSize.h) * 0.46,
  };
  const shopSectorRadius = Math.min(185, Math.max(145, universeSize.h * 0.18));
  const shopAllSectorsOffset = Math.min(shopSectorRadius + 54, 222);
  const shopAvatarBottomOffset = Math.max(52, Math.min(88, universeSize.h * 0.11));

  const closeConnectionOwnerIds = (() => {
    const ownerScores = new Map<number, number>();

    posts.forEach((postOut) => {
      const post = postOut.Post;
      const ownerId = post.owner_id;
      if (ownerId === user.id) return;
      if (post.featured || postOut.votes >= 12) return;

      const mediaBoost = (post.media?.length || post.image_url || post.video_url || post.document_url) ? 1 : 0;
      const score = 1 + Math.min(postOut.votes, 4) + mediaBoost;
      ownerScores.set(ownerId, (ownerScores.get(ownerId) ?? 0) + score);
    });

    const rankedOwners = [...ownerScores.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([ownerId]) => ownerId);

    if (rankedOwners.length > 0) return new Set(rankedOwners);

    const fallback = new Set<number>();
    posts.forEach((postOut) => {
      if (fallback.size >= 4) return;
      if (postOut.Post.owner_id !== user.id) fallback.add(postOut.Post.owner_id);
    });
    return fallback;
  })();

  const orbitPositions = (() => {
    const grouped: Record<1 | 2 | 3, PostOut[]> = { 1: [], 2: [], 3: [] };
    posts.forEach((p) => { if (!binPosts.has(p.Post.id)) grouped[getOrbitRing(p, user.id, closeConnectionOwnerIds)].push(p); });
    const positions: Record<number, { x: number; y: number; ring: 1 | 2 | 3 }> = {};
    ([1, 2, 3] as const).forEach((ring) => {
      const items = grouped[ring];
      const radius = ringRadii[ring];
      items.forEach((p, i) => {
        const angle = (i / Math.max(items.length, 1)) * Math.PI * 2 - Math.PI / 2;
        positions[p.Post.id] = { x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius, ring };
      });
    });
    return positions;
  })();

  // ── Render a full post card (used in expanded view & list mode) ──
  const renderPostCard = (postOut: PostOut, compact = false) => {
    const post = postOut.Post;
    const isOwner = user.id === post.owner_id;
    const isLiked = likedPosts.has(post.id);
    const isDeleting = deletingPosts.has(post.id);
    const ownerName = post.owner.display_name || post.owner.email.split("@")[0];
    const ownerAvatarSrc = post.owner.avatar_url ? `${API_BASE}${post.owner.avatar_url}` : null;
    const urls = extractUrls(post.content);
    const isRestoring = restoringPosts.has(post.id);

    return (
      <div
        id={`post-card-${post.id}`}
        className={`ios-card rounded-2xl bg-gradient-to-b from-white/[0.07] to-white/[0.02] border border-white/[0.08] hover:border-white/[0.12] transition-all duration-300 ${highlightedPostId === post.id ? "ring-2 ring-purple-400/60 shadow-[0_0_40px_rgba(139,92,246,0.22)]" : ""} ${isDeleting ? "animate-shatter-fade" : ""} ${isRestoring ? "animate-reassemble" : ""}`}
        style={{ scrollMarginTop: `${headerHeight + 24}px` }}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-4 pb-0">
          <Link href={`/profile/${post.owner_id}`} className="flex items-center gap-3 group" onClick={(e) => e.stopPropagation()}>
            <Avatar src={ownerAvatarSrc} name={ownerName} size={36} className="ring-1 ring-white/10 group-hover:ring-purple-500/30 transition-all" />
            <div>
              <h4 className="font-semibold text-sm text-white group-hover:text-purple-300 transition-colors">{ownerName}</h4>
              <p className="text-[11px] text-gray-500"><TimeAgo date={post.created_at} />{post.owner.headline && <span> · {post.owner.headline}</span>}</p>
            </div>
          </Link>
          {isOwner && (
            <div className="relative" data-post-menu onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setOpenPostMenu(openPostMenu === post.id ? null : post.id)} className="p-1.5 text-gray-600 hover:text-gray-300 hover:bg-white/5 rounded-lg transition-all"><MoreHorizontal size={18} /></button>
              {openPostMenu === post.id && (
                <div className="absolute right-0 mt-1 w-44 rounded-xl bg-[#1a1a1a] border border-white/10 shadow-2xl py-1 z-20">
                  <button onClick={() => { startEditingPost(post); setOpenPostMenu(null); }} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-300 hover:bg-white/5 w-full"><Pencil size={14} /> Edit Post</button>
                  <button onClick={() => { handleDelete(post.id); setOpenPostMenu(null); }} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 w-full"><Trash2 size={14} /> Delete Post</button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="px-4 pt-3 pb-1" onClick={(e) => editingPost === post.id && e.stopPropagation()}>
          {editingPost === post.id ? (
            <div className="space-y-3">
              <textarea value={editContent} onChange={(e) => setEditContent(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-[14px] text-gray-200 resize-none outline-none focus:border-purple-500/50 min-h-[80px]" autoFocus />
              {editPostImagePreview && <div className="relative rounded-xl overflow-hidden border border-white/10"><img src={editPostImagePreview} alt="" className="max-h-48 w-full object-cover" /><button onClick={() => clearEditPostImage()} className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 flex items-center justify-center"><X size={14} className="text-white" /></button></div>}
              {!editPostImagePreview && editExistingImageUrl && <div className="relative rounded-xl overflow-hidden border border-white/10"><img src={`${API_BASE}${editExistingImageUrl}`} alt="" className="max-h-48 w-full object-cover" /><button onClick={() => clearEditPostImage(true)} className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 flex items-center justify-center"><X size={14} className="text-white" /></button></div>}
              {editPostVideoPreview && <div className="relative rounded-xl overflow-hidden border border-white/10"><video src={editPostVideoPreview} className="max-h-48 w-full" controls /><button onClick={() => clearEditPostVideo()} className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 flex items-center justify-center"><X size={14} className="text-white" /></button></div>}
              {!editPostVideoPreview && editExistingVideoUrl && <div className="relative rounded-xl overflow-hidden border border-white/10"><video src={`${API_BASE}${editExistingVideoUrl}`} className="max-h-48 w-full" controls /><button onClick={() => clearEditPostVideo(true)} className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 flex items-center justify-center"><X size={14} className="text-white" /></button></div>}
              {(editPostDocument || editExistingDocumentUrl) && <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2"><div className="flex items-center gap-2 text-sm text-gray-200 min-w-0"><FileText size={16} className="text-blue-400 flex-shrink-0" /><span className="truncate">{editPostDocument ? editPostDocument.name : editExistingDocumentUrl?.split("/").pop()}</span></div><button onClick={() => editPostDocument ? clearEditPostDocument() : clearEditPostDocument(true)} className="w-7 h-7 rounded-full bg-black/60 flex items-center justify-center"><X size={14} className="text-white" /></button></div>}
              <div className="flex justify-between items-center">
                <div className="flex gap-0.5">
                  <input ref={editImageInputRef} type="file" accept="image/*" onChange={handleEditImageSelect} className="hidden" />
                  <input ref={editVideoInputRef} type="file" accept="video/*" onChange={handleEditVideoSelect} className="hidden" />
                  <input ref={editDocumentInputRef} type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.csv" onChange={handleEditDocumentSelect} className="hidden" />
                  <button onClick={() => editImageInputRef.current?.click()} className="p-1.5 text-gray-500 hover:text-purple-400 rounded-lg transition-all"><ImageIcon size={14} /></button>
                  <button onClick={() => editVideoInputRef.current?.click()} className="p-1.5 text-gray-500 hover:text-blue-400 rounded-lg transition-all"><Video size={14} /></button>
                  <button onClick={() => editDocumentInputRef.current?.click()} className="p-1.5 text-gray-500 hover:text-cyan-400 rounded-lg transition-all"><FileText size={14} /></button>
                  <button onClick={() => { setLinkModal({ mode: "edit" }); setLinkInputValue(""); }} className="p-1.5 text-gray-500 hover:text-green-400 rounded-lg transition-all"><Link2 size={14} /></button>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => cancelEditingPost(post)} className="px-3 py-1 text-xs text-gray-400 hover:text-white rounded-lg hover:bg-white/5">Cancel</button>
                  <button onClick={() => handleEditPost(post.id)} className="px-3 py-1 text-xs bg-purple-600 hover:bg-purple-500 text-white rounded-lg disabled:opacity-40">Save</button>
                </div>
              </div>
            </div>
          ) : (
            <>
              <p className={`text-[14px] text-gray-200 leading-relaxed whitespace-pre-wrap break-words ${compact ? "line-clamp-3" : ""}`}>{renderContentWithLinks(post.content)}</p>
              {!compact && urls.length > 0 && urls.slice(0, 2).map((url) => {
                const lk = `link-${post.id}-${url}`, isSplitting = splitConfirm?.key === lk, isRejoining = rejoiningKey === lk;
                return (<div key={url} className="relative rounded-xl overflow-hidden border border-white/10 mt-2" onClick={(e) => e.stopPropagation()}>
                  {isSplitting ? <div className="relative bg-[#0d0d0d]" style={{ minHeight: 48 }}><div className="p-3 bg-white/5 split-left"><p className="text-sm text-blue-400 truncate">{url}</p></div><div className="absolute inset-0 p-3 bg-white/5 split-right"><p className="text-sm text-blue-400 truncate">{url}</p></div><div className="absolute inset-0 flex items-center justify-center z-10"><div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-black/90 border border-white/10"><span className="text-sm text-gray-300">Remove?</span><button onClick={handleSplitCancel} className="px-3 py-1.5 text-xs text-gray-400 rounded-lg hover:bg-white/10 border border-white/[0.06]">Cancel</button><button onClick={splitConfirm!.onConfirm} className="px-3 py-1.5 text-xs bg-red-500 text-white rounded-lg flex items-center gap-1.5"><Trash2 size={12} />Remove</button></div></div></div>
                  : isRejoining ? <div className="relative bg-[#0d0d0d]" style={{ minHeight: 48 }}><div className="p-3 bg-white/5 rejoin-left"><p className="text-sm text-blue-400 truncate">{url}</p></div><div className="absolute inset-0 p-3 bg-white/5 rejoin-right"><p className="text-sm text-blue-400 truncate">{url}</p></div></div>
                  : <div data-post-link className="relative group/link"><LinkPreview url={url} />{isOwner && <button onClick={(e) => { e.stopPropagation(); handleRemoveLink(post.id, url); }} className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/70 hover:bg-red-600/90 flex items-center justify-center opacity-0 group-hover/link:opacity-100 z-10"><X size={12} className="text-white" /></button>}</div>}
                </div>);
              })}
            </>
          )}
        </div>

        {/* Media */}
        {!compact && <div onClick={(e) => e.stopPropagation()}>
          <PostMediaDisplay post={post} isOwner={isOwner} apiBase={API_BASE} onDeleteLegacyMedia={handleDeleteMedia} onDeleteMediaItem={handleDeleteMediaItem} onUnifiedReorder={handleUnifiedReorder} onLightbox={(src) => setLightboxSrc(src)} onAddMedia={handleOpenAddMediaPicker} deletingMedia={deletingMedia} renamingDocPostId={renamingDocPostId} renameDocValue={renameDocValue} onRenameStart={(pid, n) => { setRenamingDocPostId(pid); setRenameDocValue(n); }} onRenameChange={(v) => setRenameDocValue(v)} onRenameSubmit={handleRenameDocument} onRenameCancel={() => { setRenamingDocPostId(null); setRenameDocValue(""); }} />
        </div>}

        {/* Actions */}
        <div className="flex items-center gap-1 mx-4 mt-3 mb-3 pt-3 border-t border-white/[0.04]" onClick={(e) => e.stopPropagation()}>
          <button onClick={() => handleLike(postOut)} disabled={likingPosts.has(post.id)} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs transition-all ${isLiked ? "text-amber-400 bg-amber-500/10" : "text-gray-500 hover:text-amber-400 hover:bg-amber-500/10"}`}>
            <span className="relative inline-flex" style={{ width: 15, height: 15 }}><BookOpen size={15} className={isLiked ? "fill-amber-400/30 scale-110" : ""} />{pageTurnPosts.has(post.id) && <span className="absolute inset-0 animate-page-turn"><BookOpen size={15} className="fill-amber-400/30 text-amber-400" /></span>}</span>
            <span className="font-medium">{postOut.votes}</span>
          </button>
          <button onClick={() => toggleComments(post.id)} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs transition-all ${visibleComments.has(post.id) ? "text-blue-400 bg-blue-500/10" : "text-gray-500 hover:text-blue-400 hover:bg-blue-500/10"}`}><MessageSquare size={15} /></button>
          {isOwner && <div className="flex gap-0.5 ml-auto mr-1">
            <input type="file" accept="image/*" id={`add-image-${post.id}`} className="hidden" onChange={(e) => handlePostMediaFileSelect(post.id, "image_url", e)} />
            <input type="file" accept="video/*" id={`add-video-${post.id}`} className="hidden" onChange={(e) => handlePostMediaFileSelect(post.id, "video_url", e)} />
            <input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.csv" id={`add-doc-${post.id}`} className="hidden" onChange={(e) => handlePostMediaFileSelect(post.id, "document_url", e)} />
            <button onClick={() => document.getElementById(`add-image-${post.id}`)?.click()} className="p-1 text-gray-600 hover:text-purple-400 rounded"><ImageIcon size={13} /></button>
            <button onClick={() => document.getElementById(`add-video-${post.id}`)?.click()} className="p-1 text-gray-600 hover:text-blue-400 rounded"><Video size={13} /></button>
            <button onClick={() => document.getElementById(`add-doc-${post.id}`)?.click()} className="p-1 text-gray-600 hover:text-cyan-400 rounded"><FileText size={13} /></button>
            <button onClick={() => { setLinkModal({ mode: "post", postId: post.id }); setLinkInputValue(""); }} className="p-1 text-gray-600 hover:text-green-400 rounded"><Link2 size={13} /></button>
          </div>}
          <button onClick={() => handleShare(postOut)} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs transition-all ${!isOwner ? "ml-auto" : ""} ${copiedPostId === post.id ? "text-green-400 bg-green-500/10" : "text-gray-500 hover:text-green-400 hover:bg-green-500/10"}`}>{copiedPostId === post.id ? <Check size={15} /> : <Share2 size={15} />}</button>
        </div>
        {visibleComments.has(post.id) && <div className="px-4 pb-4" onClick={(e) => e.stopPropagation()}><CommentSection postId={post.id} /></div>}
      </div>
    );
  };

  // ═══════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════
  return (
    <div className="min-h-screen bg-[#060610] text-gray-100 font-sans selection:bg-purple-500/30">
      {/* ── Top Bar ── */}
      <nav ref={headerRef} className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#060610]/92 backdrop-blur-2xl shadow-[0_18px_48px_rgba(0,0,0,0.34)]">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3">
          <div className="flex flex-wrap items-center gap-3">
            <SocialPlusGlobe disableMenu />

            <Link href="/dashboard/delivery" className="hidden lg:flex min-w-0 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-left transition hover:bg-white/[0.08]">
              <Rocket size={17} className="shrink-0 text-purple-300" />
              <div className="min-w-0">
                <p className="text-[11px] leading-none text-slate-300">Landing Zone</p>
                <p className="truncate text-sm font-semibold text-white">{destination.primary}</p>
                <p className="truncate text-[11px] text-slate-400">{destination.secondary}</p>
              </div>
            </Link>


            <AntigravitySearchField
              value={headerSearch}
              onChange={setHeaderSearch}
              onSubmit={handleHeaderSearch}
            />

            <div ref={shopBooksRef} className="relative">
              <button onClick={() => setShowShopSectors(!showShopSectors)} className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition-all ${showShopSectors ? "border-amber-400/40 bg-amber-500/10 text-white" : "border-white/10 bg-white/[0.04] text-gray-300 hover:bg-white/[0.08] hover:text-white"}`}>
                <ShoppingBag size={16} />
                <span>Shop Books</span>
              </button>
            </div>

            <Link href="/dashboard/cart" className="relative flex items-end gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 transition hover:bg-white/[0.08]">
              <ShoppingCart size={21} className="mb-0.5 text-white" />
              <div className="hidden sm:block text-left">
                <p className="text-[11px] leading-none text-slate-300">Your</p>
                <p className="text-sm font-semibold text-white">Cart</p>
              </div>
              {cartCount > 0 && (
                <span className="absolute left-5 top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-purple-600 px-1 text-[10px] font-bold text-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            <div className="ml-auto flex items-center gap-2">
              <div ref={profilePillRef} className="relative">
                <button onClick={() => setShowProfilePill(!showProfilePill)} className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] p-1.5 pr-3 transition-all hover:bg-white/[0.08]">
                  <Avatar src={userAvatarSrc} name={displayName} size={28} className="ring-1 ring-white/10" />
                  <div className="hidden sm:block text-left">
                    <p className="text-[11px] leading-none text-slate-300">Hello, {firstName}</p>
                    <p className="max-w-[120px] truncate text-sm font-semibold text-white">{displayName}</p>
                  </div>
                  <ChevronDown size={14} className={`text-gray-400 transition-transform ${showProfilePill ? "rotate-180" : ""}`} />
                </button>
                {showProfilePill && (
                  <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-[#141418]/95 backdrop-blur-xl border border-white/[0.08] shadow-2xl profile-pill-dropdown overflow-hidden">
                    <div className="p-4 border-b border-white/[0.06]">
                      <div className="flex items-center gap-3">
                        <div className="relative group">
                          <Avatar src={userAvatarSrc} name={displayName} size={52} className="ring-2 ring-purple-500/20" />
                          <button onClick={() => avatarInputRef.current?.click()} className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">{uploadingAvatar ? <Loader2 size={16} className="text-white animate-spin" /> : <Camera size={16} className="text-white" />}</button>
                          <input ref={avatarInputRef} type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                        </div>
                        <div className="flex-1 min-w-0">
                          {editingProfile ? (
                            <div className="space-y-1.5">
                              <input value={profileForm.display_name} onChange={(e) => setProfileForm((f) => ({ ...f, display_name: e.target.value }))} placeholder="Name" className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-sm text-white outline-none" />
                              <input value={profileForm.headline} onChange={(e) => setProfileForm((f) => ({ ...f, headline: e.target.value }))} placeholder="Headline" className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-xs text-gray-300 outline-none" />
                              <div className="flex gap-1.5 pt-1"><button onClick={() => setEditingProfile(false)} className="flex-1 px-2 py-1 text-xs text-gray-400 rounded-lg hover:bg-white/5">Cancel</button><button onClick={handleSaveProfile} disabled={savingProfile} className="flex-1 px-2 py-1 text-xs bg-purple-600 text-white rounded-lg disabled:opacity-50">{savingProfile && <Loader2 size={10} className="animate-spin inline mr-1" />}Save</button></div>
                            </div>
                          ) : (<><div className="flex items-center gap-1.5"><h3 className="font-bold text-white text-sm truncate">{displayName}</h3><button onClick={startEditingProfile} className="p-0.5 text-gray-500 hover:text-purple-400 rounded"><Pencil size={10} /></button></div>{user.headline && <p className="text-xs text-gray-400 truncate">{user.headline}</p>}</>)}
                        </div>
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-1 text-center">
                        {[["Posts", userPostCount], ["Followers", 0], ["Following", 0]].map(([l, v]) => (<div key={l as string} className="py-1.5 rounded-lg bg-white/[0.03]"><div className="text-sm font-bold text-white">{v as number}</div><div className="text-[9px] text-gray-500 uppercase tracking-wider">{l as string}</div></div>))}
                      </div>
                    </div>
                    <div className="p-2">
                      <Link href={`/profile/${user.id}`} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-300 hover:bg-white/5" onClick={() => setShowProfilePill(false)}><UserIcon size={16} /> View Profile</Link>
                      <Link href="/profile/edit" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-300 hover:bg-white/5" onClick={() => setShowProfilePill(false)}><Camera size={16} /> Edit Profile</Link>
                      <Link href="/portfolio" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-300 hover:bg-white/5" onClick={() => setShowProfilePill(false)}><Globe size={16} /> Portfolio</Link>
                      <div className="border-t border-white/[0.06] mt-1 pt-1"><button onClick={logout} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-400 hover:bg-red-500/10 w-full"><LogOut size={16} /> Log Out</button></div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* ── Main Content ── */}
      {loading ? (
        <div className="flex flex-col items-center gap-3 py-32"><Loader2 size={36} className="text-purple-500 animate-spin" /><p className="text-gray-500 text-sm">Mapping your orbit...</p></div>
      ) : viewMode === "orbit" ? (
        /* ═══ ORBIT VIEW ═══ */
        <div ref={universeRef} className="orbit-universe" style={{ height: `calc(100vh - ${headerHeight}px)` }}>
          <div className="orbit-bg-layer" aria-hidden="true">
            <NebulaBackground className="orbit-bg-nebula" />
            <div className="orbit-bg-overlay" />
            <div className="orbit-bg-glow orbit-bg-glow-1" />
            <div className="orbit-bg-glow orbit-bg-glow-2" />
            <div className="orbit-bg-sweep" />
            <div className="orbit-bg-grain" />
            <div className="orbit-bg-vignette" />
          </div>
          <Starfield />

          {/* Orbit rings — hidden when shop sectors are open */}
          {!showShopSectors && (
            <>
              <div className="orbit-ring orbit-ring-1" style={{ "--ring1-size": `${ringRadii[1] * 2}px` } as React.CSSProperties} />
              <div className="orbit-ring orbit-ring-2" style={{ "--ring2-size": `${ringRadii[2] * 2}px` } as React.CSSProperties} />
              <div className="orbit-ring orbit-ring-3" style={{ "--ring3-size": `${ringRadii[3] * 2}px` } as React.CSSProperties} />

              {/* Ring labels */}
              <div className="ring-label" style={{ top: cy - ringRadii[1] - 14, left: "50%" }}>My Posts</div>
              <div className="ring-label" style={{ top: cy - ringRadii[2] - 14, left: "50%" }}>Close Connections</div>
              <div className="ring-label" style={{ top: cy - ringRadii[3] - 14, left: "50%" }}>Trending + Discover</div>
            </>
          )}

          {/* Left Sidebar Menu */}
          <div className="absolute left-4 top-4 z-30 flex flex-col gap-2">
            {[
              { label: "Create Post", icon: Plus, color: "from-purple-500 to-violet-600", onClick: () => setShowCompose(true) },
              { label: "Feed", icon: List, color: "from-blue-500 to-cyan-500", onClick: () => { setViewMode("list"); setFocusedPost(null); } },
              { label: "Settings", icon: UserIcon, color: "from-emerald-500 to-green-500", onClick: () => router.push("/settings") },
              { label: "3D View", icon: Box, color: "from-pink-500 to-rose-500", onClick: () => router.push("/3d-view") },
              { label: "Resume", icon: FileText, color: "from-amber-500 to-orange-500", onClick: () => router.push("/portfolio") },
              { label: "Social", icon: Globe, color: "from-cyan-500 to-blue-500", onClick: () => router.push(`/profile/${user.id}`) },
              { label: "Score", icon: Eye, color: "from-red-500 to-pink-500", onClick: () => router.push("/portfolio") },
              { label: "Be a Critic", icon: MessageSquare, color: "from-yellow-500 to-amber-500", onClick: () => router.push("/dashboard/critic") },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  className="orbit-menu-item flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/[0.06] transition-all group"
                  style={{ "--menu-delay": `${i * 80}ms` } as React.CSSProperties}
                  onClick={item.onClick}
                >
                  <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${item.color} p-[1.5px] shadow-lg`}>
                    <div className="w-full h-full rounded-full bg-[#0a0a1a]/90 flex items-center justify-center">
                      <Icon size={16} className="text-white" />
                    </div>
                  </div>
                  <span className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold group-hover:text-white transition-colors">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Central Sun — Shop Books glowing hub (animates in when shop is open) */}
          <div
            className="shop-book-sun"
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              zIndex: 30,
              opacity: showShopSectors ? 1 : 0,
              transform: `translate(-50%, -50%) scale(${showShopSectors ? 1 : 0.3})`,
              transition: "opacity 0.8s cubic-bezier(0.16,1,0.3,1), transform 0.8s cubic-bezier(0.16,1,0.3,1)",
              pointerEvents: showShopSectors ? "auto" : "none",
            }}
          >
            <div className="relative flex items-center justify-center">
              {/* Glow rays */}
              <div className="absolute w-32 h-32 rounded-full animate-pulse" style={{ background: "radial-gradient(circle, rgba(251,191,36,0.4) 0%, rgba(251,146,60,0.15) 40%, transparent 70%)" }} />
              <div className="absolute w-48 h-48 rounded-full" style={{ background: "radial-gradient(circle, rgba(251,191,36,0.12) 0%, rgba(251,146,60,0.05) 40%, transparent 65%)", animation: "shop-sun-glow 3s ease-in-out infinite" }} />
              <div className="absolute w-64 h-64 rounded-full" style={{ background: "radial-gradient(circle, rgba(251,191,36,0.05) 0%, transparent 60%)", animation: "shop-sun-glow 4s ease-in-out infinite reverse" }} />
              {/* Book icon */}
              <div className="relative w-20 h-20 rounded-full flex items-center justify-center" style={{ background: "radial-gradient(circle at 40% 35%, #fcd34d, #f59e0b, #d97706)", boxShadow: "0 0 30px 10px rgba(251,191,36,0.4), 0 0 60px 20px rgba(251,146,60,0.2), 0 0 100px 40px rgba(251,146,60,0.1)" }}>
                <BookOpen size={32} className="text-white drop-shadow-lg" />
              </div>
              <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] font-bold text-amber-200 tracking-wide">
                Shop Books
              </div>
            </div>
          </div>

          {/* Profile avatar — smoothly transitions between center and bottom-right */}
          <div
            className="absolute"
            onClick={() => { if (!showShopSectors) setFocusedPost(null); }}
            style={{
              zIndex: showShopSectors ? 25 : 20,
              left: showShopSectors ? "auto" : "50%",
              top: showShopSectors ? "auto" : "50%",
              right: showShopSectors ? "24px" : "auto",
              bottom: showShopSectors ? `${shopAvatarBottomOffset}px` : "auto",
              transform: showShopSectors ? "none" : "translate(-50%, -50%)",
              transition: "all 1s cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          >
            <div className={`relative flex items-center gap-2 ${showShopSectors ? "flex-col-reverse" : "flex-col"}`}>
              <div
                className="rounded-full bg-gradient-to-br from-purple-500 via-blue-500 to-pink-500 shadow-2xl shadow-purple-500/30"
                style={{
                  width: showShopSectors ? "60px" : "96px",
                  height: showShopSectors ? "60px" : "96px",
                  padding: showShopSectors ? "2px" : "3px",
                  transition: "all 1s cubic-bezier(0.16, 1, 0.3, 1)",
                }}
              >
                <div className="w-full h-full rounded-full overflow-hidden bg-[#060610] ring-2 ring-purple-500/20">
                  <Avatar src={userAvatarSrc} name={displayName} size={showShopSectors ? 56 : 90} />
                </div>
              </div>
              <div
                className="whitespace-nowrap font-bold text-white bg-[#0e0e1a]/95 backdrop-blur-md px-4 py-1.5 rounded-full border border-purple-500/20 shadow-lg shadow-purple-500/10 tracking-wide"
                style={{
                  fontSize: showShopSectors ? "9px" : "11px",
                  transition: "font-size 1s cubic-bezier(0.16, 1, 0.3, 1)",
                }}
              >
                {displayName}
              </div>
            </div>
          </div>

          {/* Post nodes — hidden when shop sectors are open */}
          {!showShopSectors && posts.map((postOut, index) => {
            const post = postOut.Post;
            const pos = orbitPositions[post.id];
            if (!pos || binPosts.has(post.id)) return null;
            const ring = pos.ring;
            const nodeSize = getNodeSize(postOut);
            const isFocused = focusedPost === post.id;
            const isDimmed = focusedPost !== null && !isFocused;
            const ownerName = post.owner.display_name || post.owner.email.split("@")[0];
            const ownerAvatarSrc = post.owner.avatar_url ? `${API_BASE}${post.owner.avatar_url}` : null;
            const hasMedia = !!post.image_url || (post.media?.length > 0);
            const nodeColor = getNodeColor(ring);
            const flyInOffset = getEdgeFlyInOffset(post.id, index, universeSize);
            const driftX = ((pos.x - cx) / Math.max(ringRadii[3], 1)) * 96;
            const driftY = ((pos.y - cy) / Math.max(ringRadii[3], 1)) * 96;

            return (
              <div
                key={post.id}
                className={`orbit-node orbit-node-glow ${isDimmed ? "orbit-dimmed orbit-drifted" : ""}`}
                style={{
                  left: pos.x - nodeSize / 2,
                  top: pos.y - nodeSize / 2,
                  width: nodeSize,
                  height: nodeSize,
                  zIndex: isFocused ? 40 : 10 - ring,
                  "--orbit-delay": `${index * 80}ms`,
                  "--fly-from-x": `${flyInOffset.x}px`,
                  "--fly-from-y": `${flyInOffset.y}px`,
                  "--node-color": nodeColor,
                  "--glow-delay": `${index * 300}ms`,
                  "--drift-x": `${driftX}px`,
                  "--drift-y": `${driftY}px`,
                } as React.CSSProperties}
                onClick={() => setFocusedPost(isFocused ? null : post.id)}
              >
                <div className={`w-full h-full rounded-2xl ${getNodeBorder(ring)} border bg-[#0c0c18]/90 backdrop-blur-md p-3 flex flex-col overflow-hidden transition-all duration-300 hover:bg-[#10102a]/95 ${isFocused ? "ring-2 ring-purple-500/60 shadow-lg shadow-purple-500/20" : ""}`}>
                  {/* Node header */}
                  <div className="flex items-center gap-2 mb-1.5 flex-shrink-0">
                    <div className="ring-1 ring-white/10 rounded-full"><Avatar src={ownerAvatarSrc} name={ownerName} size={22} /></div>
                    <span className="text-[10px] text-gray-400 truncate font-medium">{ownerName}</span>
                    {postOut.votes > 0 && <span className="ml-auto text-[10px] text-amber-400 font-bold flex items-center gap-0.5 bg-amber-500/10 px-1.5 py-0.5 rounded-full"><BookOpen size={9} />{postOut.votes}</span>}
                  </div>
                  {/* Content preview */}
                  <p className="text-[11px] text-gray-300/90 leading-snug line-clamp-3 flex-1">{post.content}</p>
                  {/* Media indicator */}
                  {hasMedia && <div className="mt-1.5 flex-shrink-0"><div className="w-full h-1 rounded-full bg-gradient-to-r from-purple-500/40 via-blue-500/30 to-pink-500/20" /></div>}
                </div>
              </div>
            );
          })}

          {/* Binned posts floating notices */}
          {Array.from(binPosts).map((postId) => {
            const postOut = posts.find((p) => p.Post.id === postId);
            if (!postOut) return null;
            return (
              <div key={`bin-${postId}`} className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 rounded-2xl border border-white/[0.06] bg-[#141418]/95 backdrop-blur-xl px-4 py-3 flex items-center gap-4 shadow-2xl">
                <div className="flex items-center gap-2 text-sm text-gray-400"><Trash2 size={14} /><span>Post moved to bin</span></div>
                <button onClick={() => handleUndoDelete(postId)} className="px-3 py-1.5 rounded-lg text-xs font-medium text-green-400 bg-green-500/10 hover:bg-green-500/20"><RotateCcw size={12} className="inline mr-1" />Undo</button>
                <button onClick={() => handlePermanentDelete(postId)} className="px-3 py-1.5 rounded-lg text-xs font-medium text-red-400 bg-red-500/10 hover:bg-red-500/20"><Trash2 size={12} className="inline mr-1" />Delete</button>
              </div>
            );
          })}

          {/* Focused post expanded overlay */}
          {focusedPost !== null && (() => {
            const postOut = posts.find((p) => p.Post.id === focusedPost);
            if (!postOut) return null;
            return (
              <div
                className="fixed inset-x-0 bottom-0 z-[45] px-4 pb-4 sm:px-6"
                style={{ top: headerHeight + 12 }}
                onClick={() => setFocusedPost(null)}
              >
                <div className="absolute inset-0 bg-black/35 backdrop-blur-sm" />
                <div className="orbit-expanded relative mx-auto h-full w-full max-w-3xl overflow-y-auto orbit-scroll pr-1" onClick={(e) => e.stopPropagation()}>
                  <button onClick={() => setFocusedPost(null)} className="sticky top-3 z-10 ml-auto mr-3 flex p-1.5 bg-black/60 rounded-full text-gray-300 hover:text-white">
                    <X size={18} />
                  </button>
                  {renderPostCard(postOut)}
                </div>
              </div>
            );
          })()}

          {/* Empty state removed */}

          {/* ── Shop Books Sector Revolving Orbital (inside orbit-universe for centering) ── */}
          {showShopSectors && (
            <div data-shop-sector style={{ position: "absolute", left: "50%", top: "50%", zIndex: 48, pointerEvents: "none", width: 0, height: 0 }}>
              <div className="sector-revolve-ring" style={{ position: "relative", width: 0, height: 0 }}>
                {BOOK_SECTORS.slice(0, 10).map((sector, i) => {
                  const angleDeg = i * 36;
                  const angleRad = (angleDeg * Math.PI) / 180;
                  const radius = shopSectorRadius;
                  const x = Math.cos(angleRad) * radius;
                  const y = Math.sin(angleRad) * radius;
                  return (
                    <a
                      key={sector.slug}
                      href={`/dashboard/books/${sector.slug}`}
                      className="sector-counter-rotate flex flex-col items-center group no-underline sector-orbit-item absolute"
                      style={{
                        left: x,
                        top: y,
                        pointerEvents: "auto",
                        animationDelay: `${i * 100}ms`,
                      }}
                    >
                        {/* Round planet */}
                        <div className="relative">
                          <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-white/[0.15] group-hover:border-amber-400/70 group-hover:scale-125 transition-all duration-300 shadow-lg group-hover:shadow-amber-500/40">
                            <img src={sector.image} alt={sector.name} className="w-full h-full object-cover" draggable={false} />
                          </div>
                          {/* Hover tooltip with description */}
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none scale-90 group-hover:scale-100">
                            <div className="bg-[#1a1a28]/95 backdrop-blur-md border border-amber-500/20 rounded-xl px-3 py-2 shadow-xl min-w-[140px] text-center">
                              <p className="text-[11px] font-bold text-amber-200">{sector.name}</p>
                              <p className="text-[10px] text-gray-400 mt-0.5">{sector.desc}</p>
                            </div>
                            <div className="w-2 h-2 bg-[#1a1a28]/95 border-r border-b border-amber-500/20 rotate-45 mx-auto -mt-1" />
                          </div>
                        </div>
                        <span className="text-[10px] font-medium text-gray-500 group-hover:text-amber-200 transition-colors max-w-[70px] text-center leading-tight mt-1">{sector.name}</span>
                    </a>
                  );
                })}
              </div>
              {/* All 30 Sectors link */}
              <a
                href="/dashboard/books"
                className="absolute flex items-center gap-2 group no-underline sector-orbit-item"
                style={{
                  top: `${shopAllSectorsOffset}px`,
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  pointerEvents: "auto",
                  animationDelay: "1.1s",
                }}
              >
                <div className="px-5 py-2 rounded-full bg-gradient-to-r from-amber-600/20 to-orange-600/20 border border-amber-500/30 text-sm text-amber-300 group-hover:from-amber-600/30 group-hover:to-orange-600/30 group-hover:text-white transition-all flex items-center gap-2">
                  <Plus size={14} /> All 30 Sectors
                </div>
              </a>
            </div>
          )}

        </div>
      ) : (
        /* ═══ LIST/FEED VIEW ═══ */
        <div className="orbit-list-mode pb-8">
          <div className="max-w-2xl mx-auto px-4 pt-4 mb-3">
            <button onClick={() => setViewMode("orbit")} className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-400 hover:text-white hover:bg-white/[0.06] rounded-lg transition-all">
              <ArrowLeft size={16} />
              <span>Back to Orbit</span>
            </button>
          </div>
          {posts.length === 0 ? (
            <div className="text-center py-24">
              <Send size={32} className="text-purple-400 mx-auto mb-4" />
              <p className="text-gray-300 font-medium">No posts yet</p>
              <button onClick={() => setShowCompose(true)} className="mt-4 px-6 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-medium text-sm">Create Post</button>
            </div>
          ) : (
            <div className="space-y-4 stagger-children">
              {posts.map((postOut, _feedIdx) => {
                const isBinned = binPosts.has(postOut.Post.id);
                if (isBinned) return (
                  <div key={postOut.Post.id} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-gray-500"><Trash2 size={14} /><span>Post moved to bin</span></div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleUndoDelete(postOut.Post.id)} className="px-3 py-1.5 rounded-lg text-xs font-medium text-green-400 bg-green-500/10 hover:bg-green-500/20"><RotateCcw size={12} className="inline mr-1" />Undo</button>
                      <button onClick={() => handlePermanentDelete(postOut.Post.id)} className="px-3 py-1.5 rounded-lg text-xs font-medium text-red-400 bg-red-500/10 hover:bg-red-500/20"><Trash2 size={12} className="inline mr-1" />Delete</button>
                    </div>
                  </div>
                );
                return <div key={postOut.Post.id} style={{ "--i": _feedIdx } as React.CSSProperties}>{renderPostCard(postOut)}</div>;
              })}
            </div>
          )}
        </div>
      )}

      {/* Pie menu removed — replaced by orbital menu around avatar */}

      {/* Shop Books sectors now rendered inside orbit-universe for perfect centering */}

      {/* ── Compose Overlay ── */}
      {showCompose && (
        <div className="fixed inset-0 z-[55] flex items-end sm:items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowCompose(false)} />
          <div className="compose-overlay relative w-full max-w-xl rounded-2xl bg-[#141418] border border-white/[0.08] shadow-2xl overflow-hidden animate-ios-slide-up">
            <div className="flex items-center justify-between p-4 border-b border-white/[0.06]">
              <h3 className="text-white font-semibold">Create Post</h3>
              <button onClick={() => setShowCompose(false)} className="p-1 text-gray-500 hover:text-white rounded-lg hover:bg-white/5"><X size={18} /></button>
            </div>
            <form onSubmit={handleCreatePost} className="p-4">
              <div className="flex gap-3">
                <Avatar src={userAvatarSrc} name={displayName} size={40} className="ring-1 ring-white/10" />
                <div className="flex-1 min-w-0">
                  <textarea ref={textareaRef} value={newPostContent} onChange={handleTextareaChange} placeholder="What's on your mind?" className="w-full bg-transparent text-[15px] placeholder-gray-600 text-white resize-none outline-none min-h-[80px]" style={{ height: "80px" }} autoFocus />
                  {composeMedia.length > 0 && (
                    <div className={`mt-3 ${composeMedia.length > 1 ? "grid grid-cols-2 gap-2" : ""}`}>
                      {composeMedia.map((item, idx) => (
                        <div key={item.id} draggable={composeMedia.length > 1} onDragStart={(e) => handleComposeDragStart(item.id, e)} onDragOver={(e) => handleComposeDragOver(item.id, e)} onDragLeave={handleComposeDragLeave} onDrop={(e) => handleComposeDrop(item.id, e)} onDragEnd={handleComposeDragEnd} onClick={() => handleMediaTapToSwap(item.id)}
                          className={`relative rounded-xl overflow-hidden border-2 group select-none ${selectedSwapId === item.id ? "border-purple-500 ring-2 ring-purple-500/40" : dragOverId === item.id ? "border-blue-500 scale-[1.02]" : "border-white/10"} ${dragActiveId === item.id ? "opacity-40 scale-95" : ""}`}>
                          {item.type === "image" && <img src={item.preview} alt="" className={`w-full object-cover pointer-events-none ${composeMedia.length > 1 ? "h-48" : "max-h-64"}`} draggable={false} />}
                          {item.type === "video" && <video src={item.preview} className={`w-full object-cover bg-black pointer-events-none ${composeMedia.length > 1 ? "h-48" : "max-h-64"}`} draggable={false} />}
                          {item.type === "document" && <div className="flex items-center gap-2 text-sm text-gray-200 px-3 py-4 bg-white/5 pointer-events-none"><FileText size={16} className="text-blue-400" /><span className="truncate">{item.file.name}</span></div>}
                          {composeMedia.length > 1 && <div className="absolute top-2 left-2 min-w-[24px] h-6 rounded-full bg-black/70 flex items-center justify-center text-[11px] font-bold text-white px-1.5">{idx + 1}</div>}
                          <button type="button" onClick={(e) => { e.stopPropagation(); removeComposeMedia(item.id); }} className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/70 hover:bg-red-500/80 flex items-center justify-center z-10"><X size={16} className="text-white" /></button>
                        </div>
                      ))}
                    </div>
                  )}
                  {newPostContent && extractUrls(newPostContent).length > 0 && <div className="mt-2 space-y-2">{extractUrls(newPostContent).slice(0, 2).map((url) => <div key={url} className="relative group/link"><LinkPreview url={url} /><button type="button" onClick={() => setNewPostContent((p) => p.replace(url, "").trim())} className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/70 hover:bg-red-500/80 flex items-center justify-center opacity-0 group-hover/link:opacity-100"><X size={12} className="text-white" /></button></div>)}</div>}
                  {/* Media error message */}
                  {mediaError && (
                    <div className="mt-3 flex items-start gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                      <AlertCircle size={16} className="text-red-400 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-xs text-red-300">{mediaError}</p>
                      </div>
                      <button type="button" onClick={() => setMediaError(null)} className="text-red-400 hover:text-white"><X size={14} /></button>
                    </div>
                  )}
                  {/* Camera capture preview */}
                  {showCameraCapture && (
                    <div className="mt-3 relative rounded-xl overflow-hidden border border-purple-500/30">
                      <video ref={cameraCaptureRef} muted className="w-full max-h-52 object-cover bg-black" style={{ transform: "scaleX(-1)" }} />
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-3">
                        <button type="button" onClick={closeCameraCapture} className="px-3 py-1.5 bg-black/70 hover:bg-black/90 text-white text-xs rounded-full">Cancel</button>
                        <button type="button" onClick={takePhoto} className="w-12 h-12 rounded-full bg-white hover:bg-gray-200 border-4 border-white/50 shadow-lg transition-transform hover:scale-105" />
                        <div className="w-[52px]" />
                      </div>
                    </div>
                  )}
                  {/* Video recording preview */}
                  {isRecording && (
                    <div className="mt-3 relative rounded-xl overflow-hidden border border-red-500/30">
                      <video ref={videoPreviewRef} muted className="w-full max-h-52 object-cover bg-black" style={{ transform: "scaleX(-1)" }} />
                      <div className="absolute top-2 left-2 flex items-center gap-1.5 px-2 py-1 bg-red-600/90 rounded-full">
                        <div className={`w-2 h-2 rounded-full bg-white ${isPaused ? "" : "animate-pulse"}`} />
                        <span className="text-[10px] font-mono font-bold text-white">{isPaused ? "PAUSED" : formatRecordTime(recordingTime)}</span>
                      </div>
                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-3">
                        {isPaused ? (
                          <button type="button" onClick={resumeVideoRecording} className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600/90 hover:bg-green-500 text-white text-xs rounded-full"><Play size={12} /> Resume</button>
                        ) : (
                          <button type="button" onClick={pauseVideoRecording} className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-600/90 hover:bg-yellow-500 text-white text-xs rounded-full"><Pause size={12} /> Pause</button>
                        )}
                        <button type="button" onClick={stopVideoRecording} className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600/90 hover:bg-red-500 text-white text-xs rounded-full"><Square size={12} className="fill-current" /> Stop</button>
                      </div>
                    </div>
                  )}
                  <div className="flex justify-between items-center mt-3 pt-3 border-t border-white/[0.04]">
                    <div className="flex gap-0.5 items-center">
                      <input ref={imageInputRef} type="file" accept="image/*" multiple onChange={handleImageSelect} className="hidden" />
                      <input ref={videoInputRef} type="file" accept="video/*" multiple onChange={handleVideoSelect} className="hidden" />
                      <input ref={documentInputRef} type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.csv" multiple onChange={handleDocumentSelect} className="hidden" />
                      {/* Image: click to expand sub-options */}
                      <div className="relative">
                        <button type="button" onClick={() => setExpandedTool(expandedTool === "image" ? null : "image")} title="Image" className={`p-2 rounded-lg transition-all ${expandedTool === "image" ? "text-purple-400 bg-purple-500/15" : "text-gray-500 hover:text-purple-400 hover:bg-purple-500/10"}`}><ImageIcon size={18} /></button>
                        {expandedTool === "image" && (
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 flex gap-1 bg-[#1a1a24] border border-white/10 rounded-xl p-1.5 shadow-xl z-10">
                            <button type="button" onClick={() => { imageInputRef.current?.click(); setExpandedTool(null); }} className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] text-gray-300 hover:text-white hover:bg-white/10 rounded-lg whitespace-nowrap"><Upload size={13} /> Upload</button>
                            <button type="button" onClick={() => { openCameraForPhoto(); setExpandedTool(null); }} className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] text-gray-300 hover:text-white hover:bg-white/10 rounded-lg whitespace-nowrap"><Camera size={13} /> Capture</button>
                          </div>
                        )}
                      </div>
                      {/* Video: click to expand sub-options */}
                      <div className="relative">
                        <button type="button" onClick={() => setExpandedTool(expandedTool === "video" ? null : "video")} title="Video" className={`p-2 rounded-lg transition-all ${expandedTool === "video" ? "text-blue-400 bg-blue-500/15" : "text-gray-500 hover:text-blue-400 hover:bg-blue-500/10"}`}><Video size={18} /></button>
                        {expandedTool === "video" && (
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 flex gap-1 bg-[#1a1a24] border border-white/10 rounded-xl p-1.5 shadow-xl z-10">
                            <button type="button" onClick={() => { videoInputRef.current?.click(); setExpandedTool(null); }} className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] text-gray-300 hover:text-white hover:bg-white/10 rounded-lg whitespace-nowrap"><Upload size={13} /> Upload</button>
                            <button type="button" onClick={() => { startVideoRecording(); setExpandedTool(null); }} className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] text-gray-300 hover:text-white hover:bg-white/10 rounded-lg whitespace-nowrap"><Video size={13} /> Record</button>
                          </div>
                        )}
                      </div>
                      <button type="button" onClick={() => { setExpandedTool(null); documentInputRef.current?.click(); }} title="Document" className="p-2 text-gray-500 hover:text-cyan-400 hover:bg-cyan-500/10 rounded-lg"><FileText size={18} /></button>
                      <button type="button" onClick={() => { setExpandedTool(null); setLinkModal({ mode: "compose" }); setLinkInputValue(""); }} title="Link" className="p-2 text-gray-500 hover:text-green-400 hover:bg-green-500/10 rounded-lg"><Link2 size={18} /></button>
                    </div>
                    <button type="submit" disabled={isPosting || (!newPostContent.trim() && !composeMedia.length)} className="px-5 py-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white rounded-xl font-medium text-sm disabled:opacity-40 flex items-center gap-2 shadow-lg shadow-purple-500/20">
                      {isPosting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} Post
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Share Modal ── */}
      {shareModalPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => { setShareModalPost(null); setSharePassword(""); setShareError(""); setShowSharePassword(false); }} />
          <div className="relative w-full max-w-sm rounded-2xl bg-[#1a1a1a] border border-white/[0.08] shadow-2xl p-6">
            <button onClick={() => { setShareModalPost(null); setSharePassword(""); setShareError(""); setShowSharePassword(false); }} className="absolute top-4 right-4 text-gray-500 hover:text-white"><X size={18} /></button>
            <div className="flex flex-col items-center mb-5"><div className="w-12 h-12 rounded-full bg-purple-600/20 flex items-center justify-center mb-3"><Lock size={22} className="text-purple-400" /></div><h3 className="text-white font-semibold text-lg">Verify to Share</h3><p className="text-gray-500 text-xs mt-1 text-center">Enter your password to share securely.</p></div>
            <form onSubmit={(e) => { e.preventDefault(); handleSharePasswordSubmit(); }}>
              <div className="relative"><input autoFocus type={showSharePassword ? "text" : "password"} value={sharePassword} onChange={(e) => { setSharePassword(e.target.value); setShareError(""); }} placeholder="Enter your password" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 pr-10 text-sm text-white outline-none focus:border-purple-500/50 placeholder-gray-600" /><button type="button" onClick={() => setShowSharePassword(!showSharePassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">{showSharePassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
              {shareError && <div className="flex items-center gap-2 mt-3 text-red-400 text-xs"><AlertCircle size={14} /><span>{shareError}</span></div>}
              <div className="flex gap-3 mt-5">
                <button type="button" onClick={() => { setShareModalPost(null); setSharePassword(""); setShareError(""); setShowSharePassword(false); }} className="flex-1 px-4 py-2.5 text-sm text-gray-400 rounded-xl hover:bg-white/5 border border-white/[0.06]">Cancel</button>
                <button type="submit" disabled={shareVerifying || !sharePassword.trim()} className="flex-1 px-4 py-2.5 text-sm bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-medium disabled:opacity-40 flex items-center justify-center gap-2">{shareVerifying ? <Loader2 size={14} className="animate-spin" /> : <Share2 size={14} />}{shareVerifying ? "Verifying..." : "Share"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Link Modal ── */}
      {linkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setLinkModal(null)} />
          <div className="relative w-full max-w-md rounded-2xl bg-[#1a1a1a] border border-white/10 shadow-2xl p-6">
            <div className="flex items-center gap-3 mb-5"><div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center"><Link2 size={20} className="text-green-400" /></div><div><h3 className="text-white font-semibold text-sm">Add Link</h3><p className="text-gray-500 text-xs">Paste a URL</p></div></div>
            <form onSubmit={(e) => { e.preventDefault(); const url = linkInputValue.trim(); if (!url) return; if (linkModal.mode === "compose") setNewPostContent((p) => p + (p ? " " : "") + url); else if (linkModal.mode === "edit") setEditContent((p) => p + (p ? " " : "") + url); else if (linkModal.mode === "post" && linkModal.postId) { const pd = posts.find((p) => p.Post.id === linkModal.postId)?.Post; if (pd) { const nc = pd.content + (pd.content ? " " : "") + url; api.put(`/posts/${linkModal.postId}`, { title: pd.title, content: nc, published: pd.published, image_url: pd.image_url, video_url: pd.video_url, document_url: pd.document_url }).then(() => setPosts((p) => p.map((x) => x.Post.id === linkModal.postId ? { ...x, Post: { ...x.Post, content: nc } } : x))).catch(console.error); } } setLinkModal(null); setLinkInputValue(""); }}>
              <input ref={linkInputRef} autoFocus type="url" value={linkInputValue} onChange={(e) => setLinkInputValue(e.target.value)} placeholder="https://example.com" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-green-500/50 placeholder-gray-600" />
              <div className="flex gap-3 mt-4">
                <button type="button" onClick={() => { setLinkModal(null); setLinkInputValue(""); }} className="flex-1 px-4 py-2.5 text-sm text-gray-400 rounded-xl hover:bg-white/5 border border-white/[0.06]">Cancel</button>
                <button type="submit" disabled={!linkInputValue.trim()} className="flex-1 px-4 py-2.5 text-sm bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-medium disabled:opacity-40 flex items-center justify-center gap-2"><Link2 size={14} />Add Link</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Lightbox & Collage ── */}
      {collageModal && <CollageModal imageUrls={collageModal.imageUrls} onClose={() => setCollageModal(null)} onSave={handleCollageSave} />}
      {lightboxSrc && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" onClick={() => setLightboxSrc(null)}>
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
          <div className="relative max-w-[90vw] max-h-[90vh]"><button onClick={() => setLightboxSrc(null)} className="absolute -top-10 right-0 text-white/70 hover:text-white"><X size={24} /></button><img src={lightboxSrc} alt="" className="max-w-full max-h-[85vh] object-contain rounded-lg" onClick={(e) => e.stopPropagation()} /></div>
        </div>
      )}
      <input ref={addMediaInputRef} type="file" accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.csv" multiple onChange={handleAddMediaFileSelect} className="hidden" />
    </div>
  );
}

export default function Dashboard() {
  return (
    <Suspense fallback={null}>
      <DashboardContent />
    </Suspense>
  );
}
