"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { api, API_BASE } from "@/lib/api";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const apiBase = API_BASE;
  const displayName = user?.display_name || "User";
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const avatarSrc = user?.avatar_url ? `${apiBase}${user.avatar_url}` : null;

  useEffect(() => {
    if (user) {
      api
        .get<{ unread_count: number }>("/notifications/unread-count")
        .then((data) => setUnreadCount(data.unread_count))
        .catch(() => {});

      const interval = setInterval(() => {
        api
          .get<{ unread_count: number }>("/notifications/unread-count")
          .then((data) => setUnreadCount(data.unread_count))
          .catch(() => {});
      }, 30000);

      return () => clearInterval(interval);
    }
  }, [user]);

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-16">
          <Link href="/dashboard" className="text-xl font-bold text-indigo-600">
            Ram&apos;s Profile
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link href="/dashboard" className="text-gray-600 hover:text-indigo-600 transition">
              Feed
            </Link>
            <Link href="/notifications" className="relative text-gray-600 hover:text-indigo-600 transition">
              Notifications
              {unreadCount > 0 && (
                <span className="absolute -top-2 -right-4 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Link>
            <Link href="/profile/edit" className="text-gray-600 hover:text-indigo-600 transition">
              Profile
            </Link>
            <Link href="/feedback" className="text-gray-600 hover:text-indigo-600 transition">
              Feedback
            </Link>
            <Link href="/users" className="text-gray-600 hover:text-indigo-600 transition">
              Users
            </Link>
            {user && (
              <Link href="/profile/edit" className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-semibold overflow-hidden">
                  {avatarSrc ? (
                    <img src={avatarSrc} alt="Profile" className="h-full w-full object-contain" />
                  ) : (
                    initials
                  )}
                </div>
              </Link>
            )}
            <button
              onClick={logout}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition text-sm"
            >
              Logout
            </button>
          </div>

          <button
            className="md:hidden p-2"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden pb-4 space-y-2">
            {user && (
              <div className="flex items-center gap-3 px-3 py-2">
                <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-semibold overflow-hidden">
                  {avatarSrc ? (
                    <img src={avatarSrc} alt="Profile" className="h-full w-full object-contain" />
                  ) : (
                    initials
                  )}
                </div>
                <div className="text-sm text-gray-700">{displayName}</div>
              </div>
            )}
            <Link href="/dashboard" className="block px-3 py-2 rounded hover:bg-gray-100" onClick={() => setMenuOpen(false)}>Feed</Link>
            <Link href="/notifications" className="block px-3 py-2 rounded hover:bg-gray-100" onClick={() => setMenuOpen(false)}>
              Notifications {unreadCount > 0 && `(${unreadCount})`}
            </Link>
            <Link href="/profile/edit" className="block px-3 py-2 rounded hover:bg-gray-100" onClick={() => setMenuOpen(false)}>Profile</Link>
            <Link href="/feedback" className="block px-3 py-2 rounded hover:bg-gray-100" onClick={() => setMenuOpen(false)}>Feedback</Link>
            <Link href="/users" className="block px-3 py-2 rounded hover:bg-gray-100" onClick={() => setMenuOpen(false)}>Users</Link>
            <button onClick={logout} className="block w-full text-left px-3 py-2 rounded text-red-600 hover:bg-red-50">Logout</button>
          </div>
        )}
      </div>
    </nav>
  );
}
