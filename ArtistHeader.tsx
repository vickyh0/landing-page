/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { ArtistProfile } from "../types";
import { Edit3, Instagram, Globe, Check, X, FileText } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ArtistHeaderProps {
  profile: ArtistProfile;
  onUpdateProfile: (updated: ArtistProfile) => void;
  stats: {
    totalArtworks: number;
    totalCollections: number;
    totalFavorites: number;
    totalTags: number;
  };
}

export default function ArtistHeader({ profile, onUpdateProfile, stats }: ArtistHeaderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [edited, setEdited] = useState<ArtistProfile>({ ...profile });
  const [avatarError, setAvatarError] = useState(false);

  // Synced local state updates when editing starts
  const startEditing = () => {
    setEdited({ ...profile });
    setAvatarError(false);
    setIsEditing(true);
  };

  const handleSave = () => {
    onUpdateProfile(edited);
    setIsEditing(false);
  };

  // Safe checks for socials
  const cleanInstagramUrl = (handle: string) => {
    const clean = handle.replace(/@/g, "").trim();
    return `https://instagram.com/${clean}`;
  };

  const cleanWebsiteUrl = (url: string) => {
    if (url.startsWith("http://") || url.startsWith("https://")) {
      return url;
    }
    return `https://${url}`;
  };

  return (
    <header id="artist-header-section" className="relative border-b border-black/5 bg-[#FAF9F6] py-10 md:py-14 select-none">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          
          {/* Left section: Artist profile Info */}
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <div className="relative group mx-auto sm:mx-0">
              <div className="h-24 w-24 overflow-hidden rounded-none border border-black/10 bg-white shadow-2xs sm:h-28 sm:w-28">
                <img
                  id="artist-avatar-image"
                  src={avatarError || !profile.avatarUrl ? "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=80" : profile.avatarUrl}
                  alt={profile.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={() => setAvatarError(true)}
                />
              </div>
              <button
                id="edit-profile-trigger"
                onClick={startEditing}
                className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-none bg-black text-white shadow-2xs transition-all hover:bg-neutral-800 active:scale-95 cursor-pointer"
                title="Edit Artist Identity"
              >
                <Edit3 className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="text-center sm:text-left flex-1">
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-4 justify-center sm:justify-start">
                <h1 id="artist-name-title" className="text-4xl font-semibold tracking-tight text-neutral-900 font-serif italic">
                  {profile.name}
                </h1>
                <span className="hidden sm:inline text-black/10 font-light text-sm">/</span>
                <span id="artist-role" className="mt-1 text-[10px] font-bold tracking-[0.25em] text-[#1A1A1A]/40 uppercase sm:mt-0 font-sans">
                  {profile.title}
                </span>
              </div>
              <p id="artist-bio-text" className="mt-3.5 max-w-xl text-black/70 text-[13px] leading-relaxed font-sans">
                {profile.bio}
              </p>

              {/* Social links */}
              <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-4">
                {profile.instagram && (
                  <a
                    id="artist-instagram-link"
                    href={cleanInstagramUrl(profile.instagram)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-[10px] text-black/50 transition-colors hover:text-black uppercase tracking-widest font-bold"
                  >
                    <Instagram className="h-3 w-3 text-black/30" />
                    <span>@{profile.instagram}</span>
                  </a>
                )}
                {profile.website && (
                  <a
                    id="artist-website-link"
                    href={cleanWebsiteUrl(profile.website)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-[10px] text-black/50 transition-colors hover:text-black uppercase tracking-widest font-bold"
                  >
                    <Globe className="h-3 w-3 text-black/30" />
                    <span>{profile.website}</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Center/Right section: Statement & Stats container */}
          <div className="flex flex-col gap-6 lg:max-w-xl lg:flex-1">
            {profile.statement && (
              <div id="artist-statement-card" className="relative rounded-none border border-black/15 bg-white p-5 shadow-none">
                <div className="absolute top-4 left-4 text-black/10 pointer-events-none">
                  <FileText className="h-6 w-6 stroke-[1]" />
                </div>
                <h3 className="text-[9px] font-bold uppercase tracking-[0.25em] text-black/30 mb-2 font-sans flex items-center gap-1">
                  <span>Artist Manifesto</span>
                </h3>
                <p className="italic text-[#1A1A1A]/90 text-xs sm:text-sm leading-relaxed font-serif relative z-10 pl-1">
                  "{profile.statement}"
                </p>
              </div>
            )}

            {/* Micro Stats Row */}
            <div id="artist-stats-grid" className="grid grid-cols-4 gap-1.5 bg-black/5 p-1 rounded-none border border-black/10">
              <div className="text-center bg-white py-2 px-1 rounded-none border border-black/5">
                <div className="text-xl font-bold text-black font-serif italic leading-none">{stats.totalArtworks}</div>
                <div className="text-[8px] uppercase tracking-widest font-bold text-black/40 mt-1">Works</div>
              </div>
              <div className="text-center bg-white py-2 px-1 rounded-none border border-black/5">
                <div className="text-xl font-bold text-black font-serif italic leading-none">{stats.totalCollections}</div>
                <div className="text-[8px] uppercase tracking-widest font-bold text-black/40 mt-1">Folders</div>
              </div>
              <div className="text-center bg-white py-2 px-1 rounded-none border border-black/5">
                <div className="text-xl font-bold text-black font-serif italic leading-none">{stats.totalFavorites}</div>
                <div className="text-[8px] uppercase tracking-widest font-bold text-black/40 mt-1">Starred</div>
              </div>
              <div className="text-center bg-white py-2 px-1 rounded-none border border-black/5">
                <div className="text-xl font-bold text-black font-serif italic leading-none">{stats.totalTags}</div>
                <div className="text-[8px] uppercase tracking-widest font-bold text-black/40 mt-1">Tags</div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Slide-over configuration drawer */}
      <AnimatePresence>
        {isEditing && (
          <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditing(false)}
              className="absolute inset-0 bg-neutral-900 transition-opacity"
            />

            <div className="absolute inset-y-0 right-0 pl-10 max-w-full flex">
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 220 }}
                className="w-screen max-w-md bg-white shadow-2xl flex flex-col h-full border-l border-neutral-200"
              >
                {/* Drawer Header */}
                <div className="px-6 py-5 bg-neutral-50 border-b border-neutral-150 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-neutral-900">Identity settings</h2>
                    <p className="text-xs text-neutral-500">Edit your public catalog profile</p>
                  </div>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="p-1 px-2 text-neutral-500 hover:text-neutral-800 rounded-md hover:bg-neutral-100"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Form fields body */}
                <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-neutral-700 uppercase tracking-wider font-mono">Creative Name</label>
                    <input
                      id="edit-profile-name"
                      type="text"
                      className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-900 shadow-2xs placeholder:text-neutral-400 focus:border-amber-600 focus:outline-hidden focus:ring-1 focus:ring-amber-600"
                      value={edited.name}
                      onChange={(e) => setEdited({ ...edited, name: e.target.value })}
                      placeholder="e.g. Victoria Vy"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-neutral-700 uppercase tracking-wider font-mono">Specialization</label>
                    <input
                      id="edit-profile-title"
                      type="text"
                      className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-900 shadow-2xs placeholder:text-neutral-400 focus:border-amber-600 focus:outline-hidden focus:ring-1 focus:ring-amber-600"
                      value={edited.title}
                      onChange={(e) => setEdited({ ...edited, title: e.target.value })}
                      placeholder="e.g. Digital Painter / Clay Sculptor"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-neutral-700 uppercase tracking-wider font-mono">Avatar URL</label>
                    <input
                      id="edit-profile-avatar"
                      type="url"
                      className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-900 shadow-2xs placeholder:text-neutral-400 focus:border-amber-600 focus:outline-hidden focus:ring-1 focus:ring-amber-600"
                      value={edited.avatarUrl}
                      onChange={(e) => setEdited({ ...edited, avatarUrl: e.target.value })}
                      placeholder="https://images.unsplash.com/your-avatar-url"
                    />
                    <p className="text-[11px] text-neutral-400">Provide an Unsplash or personal web address image.</p>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-neutral-700 uppercase tracking-wider font-mono">Biographical Note</label>
                    <textarea
                      id="edit-profile-bio"
                      rows={3}
                      className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-900 shadow-2xs placeholder:text-neutral-400 focus:border-amber-600 focus:outline-hidden focus:ring-1 focus:ring-amber-600 resize-none"
                      value={edited.bio}
                      onChange={(e) => setEdited({ ...edited, bio: e.target.value })}
                      placeholder="Brief overview of yourself, medium preferences..."
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-neutral-700 uppercase tracking-wider font-mono">Artist Statement</label>
                    <textarea
                      id="edit-profile-statement"
                      rows={4}
                      className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-900 shadow-2xs placeholder:text-neutral-400 focus:border-amber-600 focus:outline-hidden focus:ring-1 focus:ring-amber-600 resize-none font-sans"
                      value={edited.statement}
                      onChange={(e) => setEdited({ ...edited, statement: e.target.value })}
                      placeholder="What is your philosophy, intent, methodology..."
                    />
                  </div>

                  <div className="border-t border-neutral-100 pt-4 grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-neutral-700 uppercase tracking-wider font-mono">Instagram</label>
                      <input
                        id="edit-profile-instagram"
                        type="text"
                        className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs text-neutral-905 placeholder:text-neutral-400 focus:border-amber-600 focus:outline-hidden"
                        value={edited.instagram}
                        onChange={(e) => setEdited({ ...edited, instagram: e.target.value })}
                        placeholder="my_art_handle"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-neutral-700 uppercase tracking-wider font-mono">Website URL</label>
                      <input
                        id="edit-profile-website"
                        type="text"
                        className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs text-neutral-905 placeholder:text-neutral-400 focus:border-amber-600 focus:outline-hidden"
                        value={edited.website}
                        onChange={(e) => setEdited({ ...edited, website: e.target.value })}
                        placeholder="www.myportfolio.com"
                      />
                    </div>
                  </div>
                </div>

                {/* Drawer Footer Actions */}
                <div className="px-6 py-4 border-t border-neutral-200 bg-neutral-50 flex items-center justify-end gap-3.5">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="flex items-center gap-1 rounded-lg border border-neutral-300 bg-white px-4 py-2 text-xs font-medium text-neutral-700 shadow-2xs hover:bg-neutral-50 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Cancel</span>
                  </button>
                  <button
                    id="save-artist-profile"
                    onClick={handleSave}
                    className="flex items-center gap-1 rounded-lg bg-neutral-900 border border-neutral-900 px-4 py-2 text-xs font-medium text-white shadow-xs hover:bg-neutral-800 transition-colors cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Apply Changes</span>
                  </button>
                </div>

              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
