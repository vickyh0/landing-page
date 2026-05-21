/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from "react";
import { Artwork, ArtworkMedium, Collection } from "../types";
import { compressImage } from "../utils/imageCompressor";
import { X, Upload, Check, Link, Plus, Sparkles, Tag as TagIcon } from "lucide-react";
import { motion } from "motion/react";

interface AddArtworkModalProps {
  onClose: () => void;
  onAddArtwork: (artwork: Omit<Artwork, "id" | "isFavorite">) => void;
  collections: Collection[];
  onAddCollectionOnTheFly: (name: string, description: string) => string; // returns newly created collecton ID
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

export default function AddArtworkModal({
  onClose,
  onAddArtwork,
  collections,
  onAddCollectionOnTheFly,
}: AddArtworkModalProps) {
  // Input fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [medium, setMedium] = useState<ArtworkMedium>("Oil Painting");
  const [dimensions, setDimensions] = useState("");
  const [dateCreated, setDateCreated] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });
  const [collectionId, setCollectionId] = useState("");

  // Tag creation fields
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);

  // Image source modes & data
  const [imageSourceMode, setImageSourceMode] = useState<"upload" | "url">("upload");
  const [imageUrl, setImageUrl] = useState("");
  const [uploadedBase64, setUploadedBase64] = useState("");
  const [isCompressorLoading, setIsCompressorLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [errorText, setErrorText] = useState("");

  // On the fly collection fields inside the modal
  const [showNewCollectionForm, setShowNewCollectionForm] = useState(false);
  const [newColName, setNewColName] = useState("");
  const [newColDesc, setNewColDesc] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-fill mock tags suggestion based on Medium
  const handleAutoSuggestTags = () => {
    let suggested: string[] = [];
    switch (medium) {
      case "Oil Painting":
        suggested = ["Texture", "Classic", "Expressionism", "Impressionist", "Canvas"];
        break;
      case "Watercolor":
        suggested = ["Fluidity", "Minimalist", "Aqueous", "Soft", "Pastel"];
        break;
      case "Digital Art":
        suggested = ["Render", "Futuristic", "Graphic", "CGI", "Modern"];
        break;
      case "Photography":
        suggested = ["Monochrome", "Symmetry", "Lighting", "Contrast", "Exposition"];
        break;
      case "Sculpture":
        suggested = ["3D", "Clay", "Bronze", "Form", "Spatial"];
        break;
      case "Sketch":
        suggested = ["Charcoal", "Ink", "Gesture", "Anatomy", "Graphite"];
        break;
      default:
        suggested = ["Artwork", "Abstract", "Contemporary"];
        break;
    }
    // Merge without duplicates
    const merged = Array.from(new Set([...tags, ...suggested]));
    setTags(merged);
  };

  // Add customized tags
  const handleAddTag = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanTag = tagInput.trim().replace(/#/g, "");
    if (!cleanTag) return;
    if (!tags.includes(cleanTag)) {
      setTags([...tags, cleanTag]);
    }
    setTagInput("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddTag();
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  // Handle Drag events
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleFileDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      await processSelectedFile(files[0]);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      await processSelectedFile(files[0]);
    }
  };

  const processSelectedFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setErrorText("Only image files are supported.");
      return;
    }
    setIsCompressorLoading(true);
    setErrorText("");
    try {
      const compressed = await compressImage(file, 1200);
      setUploadedBase64(compressed);
    } catch (err: any) {
      setErrorText("Could not scale file: " + (err.message || String(err)));
    } finally {
      setIsCompressorLoading(false);
    }
  };

  // Create Collection on-the-fly and bind it
  const handleCreateCollectionOnTheFly = () => {
    if (!newColName.trim()) return;
    const newId = onAddCollectionOnTheFly(newColName.trim(), newColDesc.trim());
    setCollectionId(newId);
    setShowNewCollectionForm(false);
    setNewColName("");
    setNewColDesc("");
  };

  // Form Submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const imgUrl = imageSourceMode === "upload" ? uploadedBase64 : imageUrl;

    if (!title.trim()) {
      setErrorText("Artwork Title is required.");
      return;
    }

    if (!imgUrl) {
      setErrorText("Please upload an image or provide a web URL.");
      return;
    }

    onAddArtwork({
      title: title.trim(),
      description: description.trim(),
      imageUrl: imgUrl,
      medium,
      dimensions: dimensions.trim() || "Unspecified dimensions",
      dateCreated: dateCreated || new Date().toISOString().split("T")[0],
      tags,
      collectionId: collectionId || "all", // if unorganized, set default "all"
    });
  };

  return (
    <div id="add-artwork-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      {/* Overlay Backdrop */}
      <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-xs" onClick={onClose} />

      {/* Modal Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, y: 15 }}
        className="relative w-full max-w-4xl rounded-2xl bg-white shadow-2xl border border-neutral-200 overflow-hidden z-10 flex flex-col max-h-[92vh]"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-neutral-100 bg-neutral-50/50 px-6 py-4">
          <div>
            <h3 className="text-lg font-semibold text-neutral-900 font-sans">Curate new artwork</h3>
            <p className="text-xs text-neutral-500">Exhibit a custom creative creation to your collection grid</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Content - Scrollable Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {errorText && (
            <div id="error-banner" className="rounded-lg bg-red-50 p-3 text-xs text-red-700 font-medium border border-red-200">
              {errorText}
            </div>
          )}

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            
            {/* Left Column: Image Area */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-neutral-700 uppercase tracking-wider font-mono">Image Source</label>
                <div className="ml-auto inline-flex rounded-lg bg-neutral-100 p-1">
                  <button
                    type="button"
                    onClick={() => setImageSourceMode("upload")}
                    className={`flex items-center gap-1 rounded-md px-3 py-1 text-xs font-medium cursor-pointer transition-all ${
                      imageSourceMode === "upload" ? "bg-white text-neutral-900 shadow-xs" : "text-neutral-500 hover:text-neutral-800"
                    }`}
                  >
                    <Upload className="h-3 w-3" />
                    <span>Upload File</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageSourceMode("url")}
                    className={`flex items-center gap-1 rounded-md px-3 py-1 text-xs font-medium cursor-pointer transition-all ${
                      imageSourceMode === "url" ? "bg-white text-neutral-900 shadow-xs" : "text-neutral-500 hover:text-neutral-800"
                    }`}
                  >
                    <Link className="h-3 w-3" />
                    <span>Paste Link</span>
                  </button>
                </div>
              </div>

              {/* Source Mode 1: Drag and Drop Upload */}
              {imageSourceMode === "upload" ? (
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleFileDrop}
                  className={`relative flex min-h-[280px] flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-all ${
                    dragOver
                      ? "border-amber-600 bg-amber-50/20"
                      : uploadedBase64
                      ? "border-neutral-300 bg-neutral-50/50"
                      : "border-neutral-200 hover:border-neutral-300 bg-neutral-50/20"
                  }`}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    accept="image/*"
                    className="hidden"
                  />

                  {uploadedBase64 ? (
                    <div className="relative group max-w-full">
                      <img
                        src={uploadedBase64}
                        alt="Upload Preview"
                        className="max-h-[300px] w-auto rounded-lg object-contain shadow-sm border border-neutral-100"
                      />
                      <button
                        type="button"
                        onClick={() => setUploadedBase64("")}
                        className="absolute top-2 right-2 rounded-full bg-neutral-900/80 p-1.5 text-white hover:bg-neutral-900 shadow-md transition"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : isCompressorLoading ? (
                    <div className="flex flex-col items-center gap-2">
                      <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-800" />
                      <p className="text-xs text-neutral-500">Scaling and optimizing canvas data...</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                      <div className="h-12 w-12 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-500 mb-2.5 shadow-2xs">
                        <Upload className="h-6 w-6 stroke-[1.5]" />
                      </div>
                      <p className="text-sm font-medium text-neutral-850">Drag & drop your artwork files</p>
                      <p className="text-xs text-neutral-400 mt-1">PNG, JPG, or WEBP (optimized auto-scale down)</p>
                      <button
                        type="button"
                        className="mt-4 rounded-lg border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-2xs hover:bg-neutral-50"
                      >
                        Choose local file
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* Source Mode 2: Paste remote URL */
                <div className="space-y-3.5 rounded-xl border border-neutral-200 p-5 bg-neutral-50/30">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-neutral-600">Secure Direct Link URL</label>
                    <input
                      id="artwork-paste-url"
                      type="url"
                      className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-amber-600 focus:outline-hidden"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/photo-..."
                    />
                  </div>

                  {imageUrl ? (
                    <div className="flex justify-center rounded-lg border border-neutral-250/60 bg-white p-2">
                      <img
                        src={imageUrl}
                        alt="Remote URL Preview"
                        className="max-h-[220px] w-auto rounded-md object-contain shadow-2xs"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = "none";
                        }}
                      />
                    </div>
                  ) : (
                    <div className="rounded-lg border border-dashed border-neutral-200 p-6 text-center text-xs text-neutral-400 bg-white">
                      Enter a valid image link URL above to render a real-time artwork preview. Learn to copy direct link format.
                    </div>
                  )}
                </div>
              )}

              {/* Artwork Medium */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-700 uppercase tracking-wider font-mono">Medium / Style Category</label>
                <select
                  id="artwork-medium-select"
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 shadow-2xs focus:border-amber-600 focus:outline-hidden"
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
            </div>

            {/* Right Column: Metadata Details */}
            <div className="space-y-4">
              {/* Title */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-700 uppercase tracking-wider font-mono">Artwork Title *</label>
                <input
                  id="artwork-title-input"
                  type="text"
                  required
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-900 shadow-2xs placeholder:text-neutral-455 focus:border-amber-600 focus:outline-hidden"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Whispers of the Cosmos"
                />
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-700 uppercase tracking-wider font-mono">Exhibition Catalog description</label>
                <textarea
                  id="artwork-description-input"
                  rows={2}
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-900 shadow-2xs placeholder:text-neutral-400 focus:border-amber-600 focus:outline-hidden resize-none"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tell the story of how you created this piece, the techniques, context, or inner state of mind..."
                />
              </div>

              {/* Dimensions and Creation Date (Side by side) */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-neutral-700 uppercase tracking-wider font-mono">Physical Size</label>
                  <input
                    id="artwork-dimensions-input"
                    type="text"
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-900 shadow-2xs placeholder:text-neutral-400 focus:border-amber-600 focus:outline-hidden"
                    value={dimensions}
                    onChange={(e) => setDimensions(e.target.value)}
                    placeholder="e.g. 24&quot; x 36&quot; or 3000px"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-neutral-700 uppercase tracking-wider font-mono">Date Finished</label>
                  <input
                    id="artwork-date-input"
                    type="date"
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-900 shadow-2xs focus:border-amber-600 focus:outline-hidden"
                    value={dateCreated}
                    onChange={(e) => setDateCreated(e.target.value)}
                  />
                </div>
              </div>

              {/* Dynamic Tagging Input with Auto Suggestion */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-neutral-700 uppercase tracking-wider font-mono flex items-center gap-1.5">
                    <TagIcon className="h-3 w-3" />
                    <span>Searchable Tags</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleAutoSuggestTags}
                    className="flex items-center gap-1 text-[11px] font-mono text-amber-800 font-semibold hover:text-amber-950 bg-amber-50 px-2 py-0.5 rounded border border-amber-200/50 cursor-pointer"
                  >
                    <Sparkles className="h-2.5 w-2.5" />
                    <span>Auto-Suggest</span>
                  </button>
                </div>

                <div className="flex gap-2">
                  <input
                    id="artwork-tag-input"
                    type="text"
                    onKeyDown={handleKeyPress}
                    className="flex-1 rounded-lg border border-neutral-300 bg-white px-3.5 py-1.5 text-xs text-neutral-900 shadow-2xs placeholder:text-neutral-400 focus:border-amber-600 focus:outline-hidden"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    placeholder="Type tag name and click '+' or hit Enter..."
                  />
                  <button
                    type="button"
                    onClick={() => handleAddTag()}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-950 text-white hover:bg-neutral-800 cursor-pointer"
                  >
                    <Plus className="h-4.5 w-4.5" />
                  </button>
                </div>

                {/* Display tag chips */}
                <div className="flex flex-wrap gap-1.5 max-h-[80px] overflow-y-auto p-1 bg-neutral-50/50 rounded-lg min-h-[36px]">
                  {tags.length > 0 ? (
                    tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-xs font-medium text-neutral-750 shadow-3xs border border-neutral-200"
                      >
                        <span>#{tag}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(tag)}
                          className="text-neutral-400 hover:text-neutral-700 font-bold ml-0.5"
                        >
                          &times;
                        </button>
                      </span>
                    ))
                  ) : (
                    <span className="text-[11px] text-neutral-400 italic p-1">No tags attached to this exhibit yet.</span>
                  )}
                </div>
              </div>

              {/* Collections Segment and On-the-fly creation */}
              <div className="space-y-2 border-t border-neutral-100 pt-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-neutral-700 uppercase tracking-wider font-mono">Assign Collection Folder</label>
                  <button
                    type="button"
                    onClick={() => setShowNewCollectionForm(!showNewCollectionForm)}
                    className="flex items-center gap-1 text-[11px] text-neutral-600 font-medium hover:text-neutral-900 cursor-pointer"
                  >
                    {showNewCollectionForm ? "Select existing Folder" : "+ Create new Folder"}
                  </button>
                </div>

                {showNewCollectionForm ? (
                  /* Create new collection on-the-fly inside add artwork form */
                  <div className="space-y-2 rounded-lg bg-neutral-50 p-3 border border-neutral-200">
                    <p className="text-[11px] font-semibold uppercase text-neutral-500 font-mono">New collection profile</p>
                    <input
                      id="new-onthefly-col-name"
                      type="text"
                      className="w-full rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs text-neutral-900 focus:outline-hidden"
                      value={newColName}
                      onChange={(e) => setNewColName(e.target.value)}
                      placeholder="Folder Name (e.g. Nocturnal Sketching)"
                    />
                    <input
                      id="new-onthefly-col-desc"
                      type="text"
                      className="w-full rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs text-neutral-900 focus:outline-hidden"
                      value={newColDesc}
                      onChange={(e) => setNewColDesc(e.target.value)}
                      placeholder="Brief overview summary details..."
                    />
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setShowNewCollectionForm(false)}
                        className="rounded-md px-2.5 py-1 text-[10px] font-medium text-neutral-600 bg-transparent hover:bg-neutral-150 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleCreateCollectionOnTheFly}
                        disabled={!newColName.trim()}
                        className="rounded-md bg-neutral-900 text-white px-2.5 py-1 text-[10px] font-medium hover:bg-neutral-800 disabled:opacity-40 cursor-pointer"
                      >
                        Add Folder & Bind
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Standard select dropdown */
                  <select
                    id="artwork-collection-select"
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 shadow-2xs focus:border-amber-600 focus:outline-hidden"
                    value={collectionId}
                    onChange={(e) => setCollectionId(e.target.value)}
                  >
                    <option value="">Unorganized / Loose Sheets</option>
                    {collections.map((col) => (
                      <option key={col.id} value={col.id}>
                        {col.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

            </div>
          </div>
        </form>

        {/* Modal Footer Actions */}
        <div className="flex items-center justify-end gap-3 border-t border-neutral-150 bg-neutral-50/60 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1 rounded-lg border border-neutral-300 bg-white px-4 py-2 text-xs font-medium text-neutral-700 shadow-2xs hover:bg-neutral-50 cursor-pointer"
          >
            <span>Cancel</span>
          </button>
          <button
            id="add-artwork-submit"
            type="submit"
            onClick={handleSubmit}
            className="flex items-center gap-1.5 rounded-lg bg-neutral-950 border border-neutral-950 text-white px-5 py-2 text-xs font-medium hover:bg-neutral-850 shadow-md hover:shadow-lg transition cursor-pointer"
          >
            <Check className="h-4 w-4" />
            <span>Publish Gallery Piece</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
