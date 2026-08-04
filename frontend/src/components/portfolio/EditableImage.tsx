"use client";

import { useRef, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { OWNER_USER_ID } from "@/lib/portfolio-data";

interface EditableImageProps {
  src: string;
  alt: string;
  className?: string;
  field: "portfolio_avatar_url" | "about_photo_url";
  onUploaded: (url: string) => void;
}

export default function EditableImage({ src, alt, className, field, onUploaded }: EditableImageProps) {
  const { user } = useAuth();
  const isOwner = user?.id === OWNER_USER_ID;
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const upload = await api.post<{ url: string }>("/uploads/", formData);
      await api.put("/users/me", { [field]: upload.url });
      onUploaded(upload.url);
    } catch {
      // Silently ignore — the image just stays as it was.
    } finally {
      setUploading(false);
    }
  };

  if (!isOwner) {
    return <img src={src} alt={alt} className={className} />;
  }

  return (
    <div className="editable-image">
      <img src={src} alt={alt} className={className} />
      <button
        type="button"
        className="editable-image-overlay"
        onClick={() => inputRef.current?.click()}
        aria-label={`Change ${alt} photo`}
      >
        {uploading ? (
          <span className="editable-image-spinner" />
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.174C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.174 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
          </svg>
        )}
        <span>Change photo</span>
      </button>
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
    </div>
  );
}
