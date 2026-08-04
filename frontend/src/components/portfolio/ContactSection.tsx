"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, Mail, MapPin, Pencil, Phone, X, type LucideIcon } from "lucide-react";
import SectionReveal from "./SectionReveal";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { gmailCompose } from "@/lib/contact";
import { CONTACT_DEFAULTS, OWNER_USER_ID, PROFILE } from "@/lib/portfolio-data";

type FieldKey = "phone" | "email" | "location";

type ContactValues = Record<FieldKey, string>;

/** Shape of the fields we read off GET /users/{id} */
interface OwnerProfile {
  email?: string | null;
  contact_email?: string | null;
  phone_number?: string | null;
  location?: string | null;
}

interface FieldConfig {
  key: FieldKey;
  Icon: LucideIcon;
  /** Column name on the user record that PUT /users/me expects */
  apiKey: "phone_number" | "contact_email" | "location";
  inputType: string;
  emptyLabel: string;
  ariaLabel: string;
}

const FIELDS: FieldConfig[] = [
  {
    key: "phone",
    Icon: Phone,
    apiKey: "phone_number",
    inputType: "tel",
    emptyLabel: "Add mobile number",
    ariaLabel: "mobile number",
  },
  {
    key: "email",
    Icon: Mail,
    apiKey: "contact_email",
    inputType: "email",
    emptyLabel: "Add email",
    ariaLabel: "email",
  },
  {
    key: "location",
    Icon: MapPin,
    apiKey: "location",
    inputType: "text",
    emptyLabel: "Add location",
    ariaLabel: "location",
  },
];

/** Location is plain text — there is nothing useful to link it to. */
function hrefFor(key: FieldKey, value: string): string | null {
  if (!value.trim()) return null;
  if (key === "phone") return `tel:${value.replace(/[^\d+]/g, "")}`;
  if (key === "email") return gmailCompose(value);
  return null;
}

export default function ContactSection() {
  const { user } = useAuth();
  const isOwner = user?.id === OWNER_USER_ID;

  const [contact, setContact] = useState<ContactValues>(CONTACT_DEFAULTS);
  const [editingField, setEditingField] = useState<FieldKey | null>(null);
  const [draftValue, setDraftValue] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load the saved values from the owner's account. Falls back to the
  // defaults in portfolio-data.ts if the request fails.
  useEffect(() => {
    let cancelled = false;

    api
      .get<OwnerProfile>(`/users/${OWNER_USER_ID}`)
      .then((owner) => {
        if (cancelled) return;
        setContact({
          email: owner.contact_email || owner.email || CONTACT_DEFAULTS.email,
          phone: owner.phone_number || CONTACT_DEFAULTS.phone,
          location: owner.location || CONTACT_DEFAULTS.location,
        });
      })
      .catch(() => {
        /* keep the defaults */
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const startEditing = (field: FieldConfig) => {
    setDraftValue(contact[field.key]);
    setEditingField(field.key);
    setError(null);
  };

  const cancelEditing = () => {
    setEditingField(null);
    setError(null);
  };

  const saveField = async (field: FieldConfig) => {
    const value = draftValue.trim();
    setSaving(true);
    setError(null);
    try {
      await api.put("/users/me", { [field.apiKey]: value || null });
      setContact((prev) => ({ ...prev, [field.key]: value }));
      setEditingField(null);
    } catch {
      setError(`Could not save ${field.ariaLabel}. Check the value and try again.`);
    } finally {
      setSaving(false);
    }
  };

  // Visitors only see filled-in lines. The owner sees every line so that an
  // empty one can still be clicked and filled in.
  const rows = FIELDS.filter((field) => isOwner || contact[field.key].trim().length > 0);

  return (
    <SectionReveal id="contact" className="section-darkest text-center">
      <div className="max-w-3xl mx-auto">
        <div className="section-kicker">Connect</div>
        <h2 className="section-title mt-4">
          Let&apos;s Build <span className="gradient-text">Something Together</span>
        </h2>
        <p className="section-subtitle mt-4 mx-auto">
          Open to collaborations, product partnerships, and impact-driven ML work.
        </p>

        {rows.length > 0 && (
          <div className="mt-10 flex flex-col items-center gap-4">
            {rows.map((field) => {
              const { key, Icon } = field;
              const value = contact[key];
              const href = hrefFor(key, value);
              const icon = <Icon className="w-5 h-5 shrink-0 text-[rgba(99,230,255,0.8)]" aria-hidden />;

              if (editingField === key) {
                return (
                  <div key={key} className="flex items-center gap-2">
                    {icon}
                    <input
                      autoFocus
                      type={field.inputType}
                      value={draftValue}
                      aria-label={field.ariaLabel}
                      disabled={saving}
                      onChange={(e) => setDraftValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveField(field);
                        if (e.key === "Escape") cancelEditing();
                      }}
                      className="w-56 sm:w-72 rounded-lg bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.15)] px-3 py-1.5 text-center text-[rgba(245,246,248,0.9)] outline-none focus:border-[rgba(99,230,255,0.6)] transition-colors disabled:opacity-50"
                    />
                    <button
                      type="button"
                      onClick={() => saveField(field)}
                      disabled={saving}
                      aria-label={`Save ${field.ariaLabel}`}
                      className="p-1.5 rounded-md text-[rgba(99,230,255,0.9)] hover:bg-[rgba(99,230,255,0.15)] transition-colors disabled:opacity-50"
                      data-cursor-hover
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={cancelEditing}
                      disabled={saving}
                      aria-label={`Cancel editing ${field.ariaLabel}`}
                      className="p-1.5 rounded-md text-[rgba(245,246,248,0.5)] hover:bg-[rgba(255,255,255,0.08)] transition-colors disabled:opacity-50"
                      data-cursor-hover
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                );
              }

              const text = value.trim() ? (
                <span className="text-[rgba(245,246,248,0.85)] text-base sm:text-lg break-all">{value}</span>
              ) : (
                <span className="text-[rgba(245,246,248,0.35)] text-base sm:text-lg italic">
                  {field.emptyLabel}
                </span>
              );

              return (
                <div key={key} className="flex items-center gap-3">
                  {href ? (
                    <motion.a
                      href={href}
                      target={key === "email" ? "_blank" : undefined}
                      rel={key === "email" ? "noreferrer" : undefined}
                      className="flex items-center gap-3 transition-colors hover:text-[rgba(99,230,255,0.9)]"
                      whileHover={{ scale: 1.03 }}
                      data-cursor-hover
                    >
                      {icon}
                      {text}
                    </motion.a>
                  ) : (
                    <div className="flex items-center gap-3">
                      {icon}
                      {text}
                    </div>
                  )}

                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => startEditing(field)}
                      aria-label={`Edit ${field.ariaLabel}`}
                      className="p-1 rounded-md text-[rgba(245,246,248,0.35)] hover:text-[rgba(99,230,255,0.9)] hover:bg-[rgba(255,255,255,0.06)] transition-colors"
                      data-cursor-hover
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}

            {error && <p className="text-red-400 text-sm">{error}</p>}
          </div>
        )}

        <div className="flex justify-center gap-6 mt-12">
          <motion.a
            href={PROFILE.socialLinks.github}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className="text-[rgba(245,246,248,0.5)] hover:text-[rgba(99,230,255,0.9)] transition-colors"
            whileHover={{ scale: 1.2 }}
            data-cursor-hover
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
            </svg>
          </motion.a>

          <motion.a
            href={PROFILE.socialLinks.linkedin}
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn"
            className="text-[rgba(245,246,248,0.5)] hover:text-[rgba(99,230,255,0.9)] transition-colors"
            whileHover={{ scale: 1.2 }}
            data-cursor-hover
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
            </svg>
          </motion.a>

          <motion.a
            href={gmailCompose(contact.email)}
            target="_blank"
            rel="noreferrer"
            aria-label="Email"
            className="text-[rgba(245,246,248,0.5)] hover:text-[rgba(99,230,255,0.9)] transition-colors"
            whileHover={{ scale: 1.2 }}
            data-cursor-hover
          >
            <Mail className="w-6 h-6" />
          </motion.a>
        </div>

        <p className="text-[rgba(245,246,248,0.35)] text-xs mt-16">
          Designed &amp; built by {PROFILE.name} with Next.js &amp; Framer Motion
        </p>
      </div>
    </SectionReveal>
  );
}
