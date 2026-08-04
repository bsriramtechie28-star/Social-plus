"use client";

import { useCallback, useEffect, useState } from "react";
import { api, API_BASE } from "@/lib/api";
import { OWNER_USER_ID, PROFILE } from "@/lib/portfolio-data";

// The portfolio deliberately reads portfolio_avatar_url rather than avatar_url:
// avatar_url belongs to the social platform, and the two must not track each other.
interface OwnerImages {
  portfolio_avatar_url: string | null;
  about_photo_url: string | null;
}

// Uploaded files come back as API-relative paths (e.g. "/uploads/x.jpg") and
// must be resolved against the backend origin, unlike the static fallback
// images in portfolio-data.ts which are served from Next.js's own public/ dir.
function resolveUploadedUrl(url: string) {
  return `${API_BASE}${url}`;
}

export function usePortfolioOwnerImages() {
  const [images, setImages] = useState({
    avatarUrl: PROFILE.avatarUrl ?? "",
    aboutPhotoUrl: PROFILE.aboutPhotoUrl,
  });

  const refresh = useCallback(async () => {
    try {
      const user = await api.get<OwnerImages>(`/users/${OWNER_USER_ID}`);
      setImages({
        avatarUrl: user.portfolio_avatar_url
          ? resolveUploadedUrl(user.portfolio_avatar_url)
          : PROFILE.avatarUrl ?? "",
        aboutPhotoUrl: user.about_photo_url
          ? resolveUploadedUrl(user.about_photo_url)
          : PROFILE.aboutPhotoUrl,
      });
    } catch {
      // Keep the static fallback values from portfolio-data.ts on failure.
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { ...images, refresh };
}
