import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthProvider } from "@/context/AuthContext";
import AppHistoryTracker from "@/components/common/AppHistoryTracker";
import GlobalHoverTooltip from "@/components/common/GlobalHoverTooltip";
import SocialPlusHomeBadge from "@/components/common/SocialPlusHomeBadge";
import "./globals.css";

export const metadata: Metadata = {
  title: "Social Plus",
  description: "Social Plus social media and learning platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#0a0a0a] text-gray-100 min-h-screen" suppressHydrationWarning>
        <AuthProvider>
          <Suspense fallback={null}>
            <AppHistoryTracker />
          </Suspense>
          <GlobalHoverTooltip />
          <SocialPlusHomeBadge />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
