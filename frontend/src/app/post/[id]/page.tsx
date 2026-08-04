import PostDetail from "./PostDetail";
import Link from "next/link";

const SERVER_API = process.env.SERVER_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let postOut = null;
  try {
    const res = await fetch(`${SERVER_API}/posts/${id}/public`, {
      cache: "no-store",
    });
    if (res.ok) {
      postOut = await res.json();
    }
  } catch {
    // API unreachable
  }

  if (!postOut) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 text-lg mb-4">This post doesn&apos;t exist or is not public.</p>
          <Link href="/login" className="text-purple-400 hover:text-purple-300 text-sm">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return <PostDetail postOut={postOut} />;
}
