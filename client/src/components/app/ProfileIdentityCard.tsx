"use client";

import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { Camera, Check, Globe, Loader2, Pencil, Trash2, X } from "lucide-react";
import api from "@/lib/api";
import { useAuth, type SocialLinks, type User } from "@/lib/auth-context";
import ProfileAvatar from "./ProfileAvatar";
import { IconFacebook, IconInstagram, IconLinkedin, IconX } from "./SocialIcons";

// Mirrors the limits in server/src/validation/users.ts
const MAX_BIO = 300;
const MAX_INTERESTS = 10;
const MAX_INTEREST_LENGTH = 30;

// Mirrors server/src/middleware/upload.ts, so bad picks are caught before
// they cost the user an upload round-trip.
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

// Single source of truth for both the edit inputs and the view-mode icon row,
// so the two can't drift apart.
const SOCIAL_FIELDS: {
  key: keyof SocialLinks;
  label: string;
  placeholder: string;
  Icon: ComponentType<{ size?: number }>;
}[] = [
  { key: "website", label: "Website", placeholder: "https://yoursite.com", Icon: Globe },
  { key: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/in/you", Icon: IconLinkedin },
  { key: "twitter", label: "X (Twitter)", placeholder: "https://x.com/you", Icon: IconX },
  { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/you", Icon: IconInstagram },
  { key: "facebook", label: "Facebook", placeholder: "https://facebook.com/you", Icon: IconFacebook },
];

// The server requires a full URL. People habitually type "instagram.com/me",
// so add the scheme for them rather than bouncing a 400 back.
function normalizeUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export default function ProfileIdentityCard({
  user,
  eyebrow,
  badge,
}: {
  user: User;
  eyebrow: string;
  badge?: ReactNode;
}) {
  const { refreshUser } = useAuth();
  const [editing, setEditing] = useState(false);

  const [bio, setBio] = useState(user.bio ?? "");
  const [interests, setInterests] = useState<string[]>(user.interests ?? []);
  const [interestDraft, setInterestDraft] = useState("");
  const [socialLinks, setSocialLinks] = useState<SocialLinks>(user.socialLinks ?? {});

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [fileError, setFileError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cleanup only — revokes the previous object URL when it's replaced, and the
  // current one on unmount. No setState here, so no cascading renders.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function clearStagedAvatar() {
    setAvatarFile(null);
    setPreviewUrl("");
    setFileError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setFileError("Only JPG, PNG, and WebP images are allowed");
      clearStagedAvatar();
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setFileError("Image must be 5MB or smaller");
      clearStagedAvatar();
      return;
    }

    setFileError("");
    setRemoveAvatar(false);
    setAvatarFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  const save = useMutation({
    mutationFn: async () => {
      // Avatar goes up first so the PUT below never races it. avatarUrl is
      // owned by the upload endpoint now, so it's only sent when clearing.
      if (avatarFile) {
        const formData = new FormData();
        formData.append("avatar", avatarFile);
        await api.post("/users/me/avatar", formData);
      }

      const normalizedSocials: SocialLinks = {};
      for (const { key } of SOCIAL_FIELDS) {
        normalizedSocials[key] = normalizeUrl(socialLinks[key] ?? "");
      }

      await api.put("/users/me", {
        bio,
        interests,
        socialLinks: normalizedSocials,
        ...(removeAvatar && !avatarFile ? { avatarUrl: "" } : {}),
      });
    },
    onSuccess: async () => {
      await refreshUser();
      clearStagedAvatar();
      setRemoveAvatar(false);
      setEditing(false);
    },
  });

  function startEditing() {
    // Re-seed from the live user so a previous cancel doesn't leave stale text.
    setBio(user.bio ?? "");
    setInterests(user.interests ?? []);
    setInterestDraft("");
    setSocialLinks(user.socialLinks ?? {});
    clearStagedAvatar();
    setRemoveAvatar(false);
    save.reset();
    setEditing(true);
  }

  function cancelEditing() {
    clearStagedAvatar();
    setRemoveAvatar(false);
    save.reset();
    setEditing(false);
  }

  function addInterest() {
    const tag = interestDraft.trim().slice(0, MAX_INTEREST_LENGTH);
    if (!tag) return;
    const isDuplicate = interests.some((i) => i.toLowerCase() === tag.toLowerCase());
    if (isDuplicate || interests.length >= MAX_INTERESTS) {
      setInterestDraft("");
      return;
    }
    setInterests((prev) => [...prev, tag]);
    setInterestDraft("");
  }

  function handleInterestKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addInterest();
    } else if (e.key === "Backspace" && !interestDraft && interests.length > 0) {
      setInterests((prev) => prev.slice(0, -1));
    }
  }

  const errorMessage = axios.isAxiosError(save.error)
    ? save.error.response?.data?.error || save.error.response?.data?.message || "Couldn't save your profile."
    : save.error
      ? "Couldn't save your profile."
      : "";

  const savedInterests = user.interests ?? [];
  // Only links the user actually filled in get rendered — no empty placeholders.
  const activeSocials = SOCIAL_FIELDS.map((field) => ({
    ...field,
    url: (user.socialLinks?.[field.key] ?? "").trim(),
  })).filter((field) => field.url.length > 0);

  // While editing: staged preview wins, then a pending removal, then what's saved.
  const displayedAvatar = editing
    ? previewUrl || (removeAvatar ? undefined : user.avatarUrl)
    : user.avatarUrl;

  return (
    <section className="relative overflow-hidden rounded-3xl border border-border bg-surface/70 p-6 md:p-7 mb-6">
      <div className="absolute -right-10 -top-12 h-48 w-48 rounded-full bg-primary/10 blur-3xl pointer-events-none" />

      <div className="relative flex flex-wrap items-start justify-between gap-5">
        <div className="flex items-center gap-4">
          {editing ? (
            <div className="relative h-20 w-20 shrink-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={save.isPending}
                aria-label="Change profile photo"
                className="group relative block h-20 w-20 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed"
              >
                <ProfileAvatar src={displayedAvatar} username={user.username} size="lg" />
                <span className="absolute inset-0 grid place-items-center rounded-2xl bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
                  <Camera size={18} className="text-white" />
                </span>
                {save.isPending && avatarFile && (
                  <span className="absolute inset-0 grid place-items-center rounded-2xl bg-black/70">
                    <Loader2 size={20} className="animate-spin text-white" />
                  </span>
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          ) : (
            <ProfileAvatar src={displayedAvatar} username={user.username} size="lg" />
          )}

          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>
            <h1 className="mt-1.5 text-2xl md:text-3xl font-bold tracking-tight text-white">{user.username}</h1>
            <p className="mt-1 text-sm text-text-muted">{user.email}</p>
            {badge && <div className="mt-2.5">{badge}</div>}
            {!editing && activeSocials.length > 0 && (
              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                {activeSocials.map(({ key, label, url, Icon }) => (
                  <a
                    key={key}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={label}
                    aria-label={label}
                    className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-background/40 text-text-muted transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary"
                  >
                    <Icon size={16} />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {!editing && (
          <button
            onClick={startEditing}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-background/40 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:border-primary/40"
          >
            <Pencil size={15} /> Edit profile
          </button>
        )}
      </div>

      {editing ? (
        <div className="relative mt-7 space-y-5 border-t border-border pt-6">
          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">Profile photo</label>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={save.isPending}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-background text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:border-primary/40 disabled:opacity-50"
              >
                <Camera size={15} /> {avatarFile ? "Choose a different photo" : "Upload a photo"}
              </button>
              {avatarFile && (
                <button
                  type="button"
                  onClick={clearStagedAvatar}
                  disabled={save.isPending}
                  className="text-sm font-medium text-text-muted transition-colors hover:text-white disabled:opacity-50"
                >
                  Discard
                </button>
              )}
              {!avatarFile && user.avatarUrl && !removeAvatar && (
                <button
                  type="button"
                  onClick={() => setRemoveAvatar(true)}
                  disabled={save.isPending}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-text-muted transition-colors hover:text-red-400 disabled:opacity-50"
                >
                  <Trash2 size={14} /> Remove
                </button>
              )}
              {removeAvatar && (
                <button
                  type="button"
                  onClick={() => setRemoveAvatar(false)}
                  disabled={save.isPending}
                  className="text-sm font-medium text-text-muted transition-colors hover:text-white disabled:opacity-50"
                >
                  Undo remove
                </button>
              )}
            </div>
            <p className="mt-2 text-xs text-text-muted">
              {avatarFile
                ? `${avatarFile.name} — uploads when you save.`
                : removeAvatar
                  ? "Your photo will be removed when you save, falling back to your initials."
                  : "JPG, PNG, or WebP. Up to 5MB."}
            </p>
            {fileError && (
              <p className="mt-2 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{fileError}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-text-muted">Bio</label>
              <span className={`text-xs ${bio.length > MAX_BIO ? "text-red-400" : "text-text-muted"}`}>
                {bio.length}/{MAX_BIO}
              </span>
            </div>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              placeholder="Tell people a little about yourself."
              className="w-full px-4 py-3 rounded-xl bg-background border border-border text-white text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-shadow resize-y"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-text-muted">Interests</label>
              <span className="text-xs text-text-muted">{interests.length}/{MAX_INTERESTS}</span>
            </div>
            {interests.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2.5">
                {interests.map((interest) => (
                  <span key={interest} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium">
                    {interest}
                    <button
                      type="button"
                      onClick={() => setInterests((prev) => prev.filter((i) => i !== interest))}
                      aria-label={`Remove ${interest}`}
                      className="transition-opacity hover:opacity-70"
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <input
              type="text"
              value={interestDraft}
              onChange={(e) => setInterestDraft(e.target.value)}
              onKeyDown={handleInterestKeyDown}
              onBlur={addInterest}
              disabled={interests.length >= MAX_INTERESTS}
              placeholder={interests.length >= MAX_INTERESTS ? "Interest limit reached" : "Type an interest, then press Enter"}
              className="w-full px-4 py-3 rounded-xl bg-background border border-border text-white text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-shadow disabled:opacity-50"
            />
          </div>

          <div className="border-t border-border pt-5">
            <p className="text-sm font-medium text-text-muted mb-1">Social links</p>
            <p className="text-xs text-text-muted mb-3">All optional — anything you leave empty stays hidden on your profile.</p>
            <div className="grid sm:grid-cols-2 gap-4">
              {SOCIAL_FIELDS.map(({ key, label, placeholder, Icon }) => (
                <div key={key}>
                  <label className="flex items-center gap-2 text-sm font-medium text-text-muted mb-2">
                    <Icon size={15} /> {label}
                  </label>
                  <input
                    type="text"
                    value={socialLinks[key] ?? ""}
                    onChange={(e) => setSocialLinks((prev) => ({ ...prev, [key]: e.target.value }))}
                    placeholder={placeholder}
                    className="w-full px-4 py-3 rounded-xl bg-background border border-border text-white text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-shadow"
                  />
                </div>
              ))}
            </div>
          </div>

          {errorMessage && (
            <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{errorMessage}</p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => save.mutate()}
              disabled={save.isPending || bio.length > MAX_BIO}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-white text-sm transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0"
              style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))" }}
            >
              {save.isPending ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
              {save.isPending ? (avatarFile ? "Uploading..." : "Saving...") : "Save changes"}
            </button>
            <button
              onClick={cancelEditing}
              disabled={save.isPending}
              className="px-5 py-3 rounded-xl border border-border text-sm font-semibold text-text-muted transition-colors hover:text-white hover:border-primary/40 disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="relative mt-7 grid gap-6 border-t border-border pt-6 sm:grid-cols-2">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] font-semibold text-text-muted mb-2">About</p>
            {user.bio ? (
              <p className="text-sm leading-relaxed text-white whitespace-pre-wrap">{user.bio}</p>
            ) : (
              <p className="text-sm text-text-muted italic">No bio yet.</p>
            )}
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.16em] font-semibold text-text-muted mb-2">Interests</p>
            {savedInterests.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {savedInterests.map((interest) => (
                  <span key={interest} className="px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium">
                    {interest}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-text-muted italic">No interests added yet.</p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
