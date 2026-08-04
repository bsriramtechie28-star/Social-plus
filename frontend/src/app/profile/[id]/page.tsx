"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, API_BASE } from "@/lib/api";
import { User, PostOut } from "@/lib/types";
import Navbar from "@/components/common/Navbar";
import PostCard from "@/components/posts/PostCard";
import LoadingSpinner from "@/components/common/LoadingSpinner";

export default function ProfilePage() {
  const { id } = useParams();
  const { user: currentUser, loading: authLoading } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<User | null>(null);
  const [posts, setPosts] = useState<PostOut[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !currentUser) {
      router.push("/login");
      return;
    }
    if (currentUser && id) {
      Promise.all([
        api.get<User>(`/users/${id}`),
        api.get<PostOut[]>(`/posts/?author_id=${id}&limit=50`),
      ])
        .then(([userData, postsData]) => {
          setProfile(userData);
          setPosts(postsData);
        })
        .catch(() => router.push("/dashboard"))
        .finally(() => setLoading(false));
    }
  }, [currentUser, authLoading, id, router]);

  if (authLoading || loading || !profile) return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <LoadingSpinner />
    </div>
  );

  const profileName = profile.display_name || "User";
  const profileInitial = profileName[0].toUpperCase();
  const apiBase = API_BASE;
  const avatarSrc = profile.avatar_url ? `${apiBase}${profile.avatar_url}` : null;
  const skills = profile.skills
    ? profile.skills.split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-6">
        {/* Profile header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 text-2xl font-bold">
              {avatarSrc ? (
                <img src={avatarSrc} alt="Profile" className="h-full w-full object-contain rounded-full" />
              ) : (
                profileInitial
              )}
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                {profileName}
              </h1>
              {profile.headline && <p className="text-gray-600 mt-1">{profile.headline}</p>}
              <div className="text-xs text-gray-400 mt-1 space-x-2">
                {profile.location && <span>{profile.location}</span>}
                {profile.timezone && <span>• {profile.timezone}</span>}
                {profile.availability && <span>• {profile.availability}</span>}
              </div>
              {profile.bio && <p className="text-gray-500 mt-1">{profile.bio}</p>}
              <p className="text-xs text-gray-400 mt-1">
                Joined {new Date(profile.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long" })}
              </p>
            </div>
          </div>
          {skills.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {skills.map((skill) => (
                <span key={skill} className="px-2 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs">
                  {skill}
                </span>
              ))}
            </div>
          )}
          {(profile.website_url || profile.github_url || profile.linkedin_url || profile.contact_email || profile.resume_url) && (
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              {profile.website_url && (
                <a href={profile.website_url} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">
                  Website
                </a>
              )}
              {profile.github_url && (
                <a href={profile.github_url} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">
                  GitHub
                </a>
              )}
              {profile.linkedin_url && (
                <a href={profile.linkedin_url} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">
                  LinkedIn
                </a>
              )}
              {profile.resume_url && (
                <a href={profile.resume_url} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">
                  Resume
                </a>
              )}
              {profile.contact_email && (
                <a href={`mailto:${profile.contact_email}`} className="text-gray-600 hover:underline">
                  Contact
                </a>
              )}
            </div>
          )}
        </div>

        {/* User's posts */}
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Posts ({posts.length})</h2>
        {posts.length === 0 ? (
          <p className="text-gray-400">No posts yet</p>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard key={post.Post.id} post={post} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
