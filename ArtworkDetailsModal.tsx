/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Artwork, ArtworkMedium, Collection } from "../types";
import { X, Heart, Calendar, Ruler, Palette, Folder, Edit3, Trash2, Check, Tag as TagIcon, ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ArtworkDetailsModalProps {
  artwork: Artwork;
  onClose: () => void;
  onUpdateArtwork: (updated: Artwork) => void;
  onDeleteArtwork: (id: string) => void;
  collections: Collection[];
  onTagClick: (tag: string) => void; // allow clicking tag chips inside details to filter gallery instantly!
}

const MEDIUMS: ArtworkMedium[] = [
  "Oil Painting",
  "Watercolor",
  "Acrylic",
  "Digital Art",
  "Sculpture",
  "Photography",
  "Sketch",
  "Mixed Media",
];

export default function ArtworkDetailsModal({
  artwork,
  onClose,
  onUpdateArtwork,
  onDeleteArtwork,
  collections,
  onTagClick,
}: ArtworkDetailsModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Edit states synced with artwork values
  const [title, setTitle] = useState(artwork.title);
  const [description, setDescription] = useState(artwork.description);
  const [medium, setMedium] = useState<ArtworkMedium>(artwork.medium);
  const [dimensions, setDimensions] = useState(artwork.dimensions);
  const [dateCreated, setDateCreated] = useState(artwork.dateCreated);
  const [collectionId, setCollectionId] = useState(artwork.collectionId);
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>(artwork.tags);

  const activeCollectionName = collections.find((c) => c.id === artwork.collectionId)?.name || "Loose Sheets";

  // Handles favorite status
  const handleToggleFavorite = () => {
    onUpdateArtwork({
      ...artwork,
      isFavorite: !artwork.isFavorite,
    });
  };

  // Tag editor
  const handleAddTag = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = tagInput.trim().replace(/#/g, "");
    if (clean && !tags.includes(clean)) {
      setTags([...tags, clean]);
    }
    setTagInput("");
  };

  const handleRemoveTag = (t: string) => {
    setTags(tags.filter((tag) => tag !== t));
  };

  // Submit edits
  const handleSaveChanges = () => {
    onUpdateArtwork({
      ...artwork,
      title: title.trim() || artwork.title,
      description: description.trim(),
      medium,
      dimensions: dimensions.trim() || artwork.dimensions,
      dateCreated: dateCreated || artwork.dateCreated,
      collectionId,
      tags,
    });
    setIsEditing(false);
  };

  // Cancel edits
  const handleCancelChanges = () => {
    setTitle(artwork.title);
    setDescription(artwork.description);
    setMedium(artwork.medium);
    setDimensions(artwork.dimensions);
    setDateCreated(artwork.dateCreated);
    setCollectionId(artwork.collectionId);
    setTags(artwork.tags);
    setIsEditing(false);
  };

  return (
    <div id="artwork-lightbox" className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-neutral-950/70 backdrop-blur-md">
      {/* Click outside backdrop to close */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Lightbox body */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 0 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 1, y: 80 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-6xl rounded-2xl bg-[#111110] border border-neutral-800 text-neutral-200 overflow-hidden z-10 grid grid-cols-1 md:grid-cols-12 max-h-[92vh] shadow-2xl"
      >
        {/* Left Column: Huge high-resolution Image Viewport (occupies 7 of 12 columns) */}
        <div className="relative md:col-span-7 bg-[#0b0b0a] flex items-center justify-center min-h-[320px] md:min-h-[500px] max-h-[50vh] md:max-h-[92vh] overflow-hidden p-6 select-none group border-b md:border-b-0 md:border-r border-neutral-850">
          
          {/* Back light glow to make art pop */}
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/80 to-transparent pointer-events-none z-1" />

          <img
            id="lightbox-art-image"
            src={artwork.imageUrl}
            alt={artwork.title}
            referrerPolicy="no-referrer"
            className="max-h-full max-w-full object-contain shadow-2xl transition-transform duration-700 ease-out"
          />

          {/* Quick float status info */}
          <div className="absolute top-4 left-4 flex gap-2 z-10">
            <span className="rounded-full bg-neutral-900/85 px-3 py-1 text-[11px] font-mono font-medium tracking-wide border border-neutral-800 uppercase backdrop-blur-xs">
              {artwork.medium}
            </span>
          </div>

          <button
            onClick={handleToggleFavorite}
            className={`absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full transition-all backdrop-blur-xs shadow-md border hover:scale-105 active:scale-95 cursor-pointer z-10 ${
              artwork.isFavorite
                ? "bg-red-950/80 text-red-400 border-red-800/40"
                : "bg-neutral-900/80 text-neutral-400 border-neutral-800"
            }`}
          >
            <Heart className={`h-5 w-5 ${artwork.isFavorite ? "fill-red-400" : ""}`} />
          </button>
        </div>

        {/* Right Column: Metadata details, statistics and controls (occupies 5 of 12 columns) */}
        <div className="md:col-span-12 lg:col-span-5 md:col-span-5 p-6 md:p-8 flex flex-col justify-between h-full max-h-[42vh] md:max-h-[92vh] overflow-y-auto bg-neutral-900">
          
          <div>
            {/* Header toolbar */}
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4 mb-5">
              <span className="text-xs uppercase font-semibold text-neutral-500 tracking-widest font-mono">
                {isEditing ? "Modify Canvas Profile" : "Catalog Details"}
              </span>
              <div className="flex items-center gap-3">
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-1.5 rounded-lg bg-neutral-800 px-3 py-1.5 text-xs font-semibold text-neutral-300 hover:bg-neutral-750 border border-neutral-700 transition"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="rounded-lg p-1 text-neutral-400 hover:bg-neutral-800 hover:text-white transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Editing State vs Standard Detail View */}
            <AnimatePresence mode="wait">
              {isEditing ? (
                <motion.div
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-4"
                >
                  {/* Title editor */}
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-semibold text-neutral-400 font-mono">Title</label>
                    <input
                      id="edit-art-title"
                      type="text"
                      className="w-full rounded-lg bg-neutral-950 border border-neutral-700 px-3 py-2 text-sm text-white focus:outline-hidden"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                    />
                  </div>

                  {/* Description editor */}
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-wider font-semibold text-neutral-400 font-mono">Exhibition Description</label>
                    <textarea
                      id="edit-art-desc"
                      rows={3}
                      className="w-full rounded-lg bg-neutral-950 border border-neutral-700 px-3 py-2 text-sm text-white focus:outline-hidden resize-none"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>

                  {/* Medium & Dimensions side-by-side */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-wider font-semibold text-neutral-400 font-mono">Medium</label>
                      <select
                        id="edit-art-medium"
                        className="w-full rounded-lg bg-neutral-950 border border-neutral-700 px-2 py-2 text-sm text-white focus:outline-hidden"
                        value={medium}
                        onChange={(e) => setMedium(e.target.value as ArtworkMedium)}
                      >
                        {MEDIUMS.map((med) => (
                          <option key={med} value={med}>
                            {med}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-wider font-semibold text-neutral-400 font-mono">Dimensions</label>
                      <input
                        id="edit-art-dimensions"
                        type="text"
                        className="w-full rounded-lg bg-neutral-950 border border-neutral-700 px-3 py-2 text-sm text-white focus:outline-hidden"
                        value={dimensions}
                        onChange={(e) => setDimensions(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Date finished & Collection folder selector */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-wider font-semibold text-neutral-400 font-mono">Finished Date</label>
                      <input
                        id="edit-art-date"
                        type="date"
                        className="w-full rounded-lg bg-neutral-950 border border-neutral-700 px-3 py-2 text-sm text-white focus:outline-hidden"
                        value={dateCreated}
                        onChange={(e) => setDateCreated(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase tracking-wider font-semibold text-neutral-400 font-mono">Collection Folder</label>
                      <select
                        id="edit-art-collection"
                        className="w-full rounded-lg bg-neutral-950 border border-neutral-700 px-2 py-2 text-sm text-white focus:outline-hidden"
                        value={collectionId}
                        onChange={(e) => setCollectionId(e.target.value)}
                      >
                        <option value="all">Unorganized / Loose Sheets</option>
                        {collections.map((col) => (
                          <option key={col.id} value={col.id}>
                            {col.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Editable Tags list */}
                  <div className="space-y-2 border-t border-neutral-800 pt-3">
                    <label className="text-[10px] uppercase tracking-wider font-semibold text-neutral-400 font-mono">Manage Tags</label>
                    <div className="flex gap-2">
                      <input
                        id="edit-art-tags"
                        type="text"
                        className="flex-1 rounded-lg bg-neutral-950 border border-neutral-700 px-3 py-1.5 text-xs text-white focus:outline-hidden"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        placeholder="Tag name"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddTag();
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => handleAddTag()}
                        className="rounded-lg bg-neutral-850 border border-neutral-700 px-3 py-1 text-xs font-semibold text-neutral-300 hover:bg-neutral-800"
                      >
                        Add
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5 p-1 bg-neutral-950 rounded-lg min-h-[30px]">
                      {tags.map((t) => (
                        <span
                          key={t}
                          className="inline-flex items-center gap-1 rounded bg-neutral-850 border border-neutral-800 px-2 py-0.5 text-xs text-neutral-300"
                        >
                          <span>#{t}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(t)}
                            className="text-neutral-500 hover:text-white"
                          >
                            &times;
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ) : (
                /* Standard Display State */
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-5"
                >
                  {/* Title & Collection Name */}
                  <div>
                    <h2 id="lightbox-art-title" className="text-2xl font-semibold tracking-tight text-white mb-1.5 font-sans">
                      {artwork.title}
                    </h2>
                    <div className="flex items-center gap-1.5 text-xs text-amber-500/90 font-mono font-medium">
                      <Folder className="h-3.5 w-3.5" />
                      <span>{activeCollectionName}</span>
                    </div>
                  </div>

                  {/* Catalog Description */}
                  {artwork.description ? (
                    <p id="lightbox-art-desc" className="text-sm text-neutral-400 font-sans leading-relaxed whitespace-pre-line border-l border-neutral-800 pl-4 py-1">
                      {artwork.description}
                    </p>
                  ) : (
                    <p className="text-xs italic text-neutral-500 py-1 pl-4 border-l border-neutral-800/50">
                      No exhibition notes or description has been written for this piece.
                    </p>
                  )}

                  {/* Curated Specs Icons */}
                  <div id="artwork-specs-block" className="grid grid-cols-3 gap-3 border-y border-neutral-850 py-4">
                    <div className="flex flex-col gap-1">
                      <span className="flex items-center gap-1.5 text-[10px] uppercase font-semibold text-neutral-500 font-mono">
                        <Palette className="h-3.5 w-3.5 stroke-[1.5]" />
                        <span>Style</span>
                      </span>
                      <span className="text-xs font-semibold text-neutral-250 font-mono">{artwork.medium}</span>
                    </div>

                    <div className="flex flex-col gap-1">
                      <span className="flex items-center gap-1.5 text-[10px] uppercase font-semibold text-neutral-500 font-mono">
                        <Ruler className="h-3.5 w-3.5 stroke-[1.5]" />
                        <span>Sizing</span>
                      </span>
                      <span className="text-xs font-semibold text-neutral-250 font-mono">{artwork.dimensions}</span>
                    </div>

                    <div className="flex flex-col gap-1">
                      <span className="flex items-center gap-1.5 text-[10px] uppercase font-semibold text-neutral-500 font-mono">
                        <Calendar className="h-3.5 w-3.5 stroke-[1.5]" />
                        <span>Finished</span>
                      </span>
                      <span className="text-xs font-semibold text-neutral-250 font-mono">{artwork.dateCreated}</span>
                    </div>
                  </div>

                  {/* Actionable Tags space */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase font-semibold text-neutral-500 font-mono block">Categorization Tags</span>
                    <div className="flex flex-wrap gap-1.5">
                      {artwork.tags.length > 0 ? (
                        artwork.tags.map((tag) => (
                          <button
                            key={tag}
                            onClick={() => {
                              onTagClick(tag);
                              onClose();
                            }}
                            className="inline-flex items-center gap-1 rounded-md bg-neutral-800 hover:bg-amber-950/40 hover:text-amber-400 border border-neutral-700/60 px-2.5 py-1 text-xs text-neutral-300 transition-colors font-sans cursor-pointer group"
                            title={`Filter entire gallery by #${tag}`}
                          >
                            <TagIcon className="h-2.5 w-2.5 text-neutral-500 group-hover:text-amber-400" />
                            <span>#{tag}</span>
                          </button>
                        ))
                      ) : (
                        <span className="text-xs italic text-neutral-500">No tags.</span>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom Actions Row (Save/Cancel/Delete) */}
          <div className="border-t border-neutral-850 pt-5 mt-6 flex flex-col gap-3">
            {isEditing ? (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleCancelChanges}
                  className="rounded-lg border border-neutral-700 bg-transparent px-4 py-2 text-xs font-medium text-neutral-300 hover:bg-neutral-850"
                >
                  Cancel
                </button>
                <button
                  id="save-art-changes"
                  type="button"
                  onClick={handleSaveChanges}
                  className="rounded-lg bg-amber-600 border border-amber-600 text-white px-4 py-2 text-xs font-medium hover:bg-amber-700"
                >
                  Apply Edits
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                {confirmDelete ? (
                  <div className="w-full rounded-lg bg-red-950/25 border border-red-800/40 p-2 text-center flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                    <span className="text-[11px] font-medium text-red-300">Irreversible! Confirm delete?</span>
                    <div className="flex gap-1.5 justify-center">
                      <button
                        onClick={() => setConfirmDelete(false)}
                        className="rounded-md bg-neutral-800 px-3 py-1 text-[11px] font-semibold hover:bg-neutral-750 transition"
                      >
                        Keep Art
                      </button>
                      <button
                        id="confirm-delete-action"
                        onClick={() => {
                          onDeleteArtwork(artwork.id);
                          onClose();
                        }}
                        className="rounded-md bg-red-600 text-white px-3 py-1 text-[11px] font-semibold hover:bg-red-700 transition"
                      >
                        Delete File
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmDelete(true)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-red-900/30 bg-red-950/20 text-red-400 hover:bg-red-950/40 px-4 py-2 text-xs font-semibold tracking-wide transition uppercase font-mono cursor-pointer"
                  >
                    <Trash2 className="h-4.5 w-4.5" />
                    <span>De-publish from exhibition</span>
                  </button>
                )}
              </div>
            )}
          </div>

        </div>
      </motion.div>
    </div>
  );
}
