"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, API_BASE } from "@/lib/api";
import { User } from "@/lib/types";
import Navbar from "@/components/common/Navbar";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import Link from "next/link";

function UsersPageContent() {
  const { user: currentUser, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const rawSearchTerm = searchParams.get("search")?.trim() || "";
  const searchTerm = rawSearchTerm.toLowerCase();

  const filteredUsers = users.filter((u) => {
    if (!searchTerm) return true;
    const haystack = [
      u.display_name,
      u.email,
      u.headline,
      u.location,
      u.skills,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(searchTerm);
  });

  useEffect(() => {
    if (!authLoading && !currentUser) {
      router.push("/login");
      return;
    }
    if (currentUser) {
      api.get<User[]>("/users/")
        .then(setUsers)
        .catch(() => console.warn("Failed to load users"))
        .finally(() => setLoading(false));
    }
  }, [currentUser, authLoading, router]);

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
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          {searchTerm ? `Search results for "${rawSearchTerm}"` : "Users"}
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          {searchTerm
            ? `${filteredUsers.length} match${filteredUsers.length !== 1 ? "es" : ""} found`
            : `${users.length} registered user${users.length !== 1 ? "s" : ""}`}
        </p>

        {filteredUsers.length === 0 ? (
          <p className="text-gray-400 text-center py-8">
            {searchTerm ? "No matching users found" : "No users found"}
          </p>
        ) : (
          <div className="space-y-3">
            {filteredUsers.map((u) => {
              const apiBase = API_BASE;
              const avatarSrc = u.avatar_url ? `${apiBase}${u.avatar_url}` : null;
              const displayName = u.display_name || "User";
              return (
                <div key={u.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex items-center gap-4">
                  <Link href={`/profile/${u.id}`} className="flex-shrink-0">
                    <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-semibold overflow-hidden">
                      {avatarSrc ? (
                        <img src={avatarSrc} alt="Profile" className="h-full w-full object-contain" />
                      ) : (
                        displayName[0].toUpperCase()
                      )}
                    </div>
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link href={`/profile/${u.id}`} className="font-medium text-gray-900 hover:text-indigo-600 transition">
                      {displayName}
                    </Link>
                    <p className="text-sm text-gray-500 truncate">{u.email}</p>
                    {u.headline && <p className="text-xs text-gray-400 truncate mt-0.5">{u.headline}</p>}
                  </div>
                  <div className="text-xs text-gray-400 flex-shrink-0">
                    Joined {new Date(u.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default function UsersPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <LoadingSpinner />
        </div>
      }
    >
      <UsersPageContent />
    </Suspense>
  );
}
