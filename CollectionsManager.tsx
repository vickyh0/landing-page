/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Collection, Artwork } from "../types";
import { Folder, Plus, X, FolderOpen, Image as ImageIcon, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface CollectionsManagerProps {
  collections: Collection[];
  artworks: Artwork[];
  selectedCollectionId: string | null;
  onSelectCollection: (id: string | null) => void;
  onAddCollection: (name: string, description: string, coverImageUrl?: string) => void;
  onDeleteCollection: (id: string) => void;
}

export default function CollectionsManager({
  collections,
  artworks,
  selectedCollectionId,
  onSelectCollection,
  onAddCollection,
  onDeleteCollection,
}: CollectionsManagerProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const countArtworksInCollection = (colId: string | null) => {
    if (colId === null) {
      return artworks.length;
    }
    return artworks.filter((art) => art.collectionId === colId).length;
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg("Folder name is required.");
      return;
    }
    // Pick first artwork matching the new collection as default or use a placeholder
    const finalCover = coverImageUrl.trim() || "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&auto=format&fit=crop&q=80";
    onAddCollection(name.trim(), description.trim(), finalCover);
    
    // Reset
    setName("");
    setDescription("");
    setCoverImageUrl("");
    setErrorMsg("");
    setIsCreating(false);
  };

  // Suggest a nice stock cover URL based on the theme name to make it look professional
  const handleAutoRecommendCover = () => {
    const text = name.toLowerCase();
    let url = "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=600&auto=format&fit=crop&q=80"; // Abstract blue
    if (text.includes("sketch") || text.includes("draw")) {
      url = "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&auto=format&fit=crop&q=80";
    } else if (text.includes("paint") || text.includes("oil") || text.includes("water")) {
      url = "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=600&auto=format&fit=crop&q=80";
    } else if (text.includes("photo") || text.includes("camera") || text.includes("urban")) {
      url = "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&auto=format&fit=crop&q=80";
    } else if (text.includes("sculpt") || text.includes("clay") || text.includes("ceramic")) {
      url = "https://images.unsplash.com/photo-1605721911519-3dfeb3be25e7?w=600&auto=format&fit=crop&q=80";
    } else if (text.includes("digital") || text.includes("cyber") || text.includes("render")) {
      url = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80";
    }
    setCoverImageUrl(url);
  };

  return (
    <div id="collections-manager-section" className="bg-white rounded-none border border-black/10 p-5 shadow-none select-none">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.25em] text-[#1A1A1A] font-sans">Curated Collections</h3>
          <p className="text-[11px] text-[#1A1A1A]/40 font-medium font-sans mt-0.5">Filter the exhibition by structural folder</p>
        </div>
        <button
          onClick={() => setIsCreating(!isCreating)}
          className={`flex h-7.5 w-7.5 items-center justify-center rounded-none border transition-all cursor-pointer bg-white text-[#1A1A1A] ${
            isCreating ? "border-black bg-black text-white" : "border-black/10 hover:border-black"
          }`}
          title="Create New Folder"
        >
          {isCreating ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Creation form dropdown */}
      <AnimatePresence>
        {isCreating && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden mb-4 border-b border-black/10 pb-4 space-y-3"
          >
            <div className="bg-[#FAF9F6] rounded-none p-3.5 border border-black/10 text-xs space-y-2.5">
              <span className="font-mono text-[9px] font-bold text-black/50 uppercase tracking-[0.2em] block">New Folder Profile</span>
              {errorMsg && <p className="text-[10px] text-red-650 font-bold">{errorMsg}</p>}
              
              <div className="space-y-1">
                <input
                  id="new-collection-name"
                  type="text"
                  className="w-full rounded-none bg-white border border-black/10 px-2.5 py-1.5 text-xs text-neutral-900 focus:border-black focus:outline-none"
                  placeholder="Collection Name (e.g. Sculptural Studies)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <input
                  id="new-collection-description"
                  type="text"
                  className="w-full rounded-none bg-white border border-black/10 px-2.5 py-1.5 text-xs text-neutral-900 focus:border-black focus:outline-none"
                  placeholder="Description summary..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <div className="flex gap-1">
                  <input
                    id="new-collection-cover"
                    type="url"
                    className="flex-1 rounded-none bg-white border border-black/10 px-2.5 py-1.5 text-[11px] text-neutral-900 focus:border-black focus:outline-none"
                    placeholder="Cover URL (Optional)"
                    value={coverImageUrl}
                    onChange={(e) => setCoverImageUrl(e.target.value)}
                  />
                  {name.trim() && (
                    <button
                      type="button"
                      onClick={handleAutoRecommendCover}
                      className="rounded-none border border-black bg-white px-2.5 text-[10px] hover:bg-neutral-100 text-black font-bold uppercase tracking-widest flex items-center gap-0.5 whitespace-nowrap"
                      title="Recommend a matching cover URL"
                    >
                      <Sparkles className="h-2.5 w-2.5" />
                      <span>Suggest</span>
                    </button>
                  )}
                </div>
              </div>

              <button
                id="create-collection-btn"
                type="button"
                onClick={handleCreate}
                disabled={!name.trim()}
                className="w-full rounded-none bg-black text-white font-bold py-2 text-[10px] uppercase tracking-widest hover:bg-[#222222] disabled:opacity-40 select-none cursor-pointer"
              >
                Assemble Collection
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Folders List */}
      <div id="collections-folders-grid" className="space-y-1.5">
        
        {/* All artworks pseudo collection */}
        <button
          onClick={() => onSelectCollection(null)}
          className={`w-full flex items-center text-left py-2.5 px-3 rounded-none border transition-all text-sm gap-2.5 cursor-pointer ${
            selectedCollectionId === null
              ? "bg-black border-black text-white shadow-none"
              : "bg-transparent border-transparent text-[#1A1A1A] hover:bg-[#FAF9F6]"
          }`}
        >
          <div className={`flex h-7.5 w-7.5 items-center justify-center rounded-none shrink-0 border ${
            selectedCollectionId === null ? "bg-white/10 border-white/20 text-white" : "bg-[#FAF9F6] border-black/5 text-black/50"
          }`}>
            <FolderOpen className="h-3.5 w-3.5" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-serif italic truncate text-sm font-semibold">All Exhibition Pieces</h4>
            <p className={`text-[9px] uppercase tracking-wider truncate font-medium ${selectedCollectionId === null ? "text-white/60" : "text-black/40"}`}>
              Full curated inventory
            </p>
          </div>
          <span className={`font-mono text-xs ${selectedCollectionId === null ? "text-white" : "text-black/40"}`}>
            {countArtworksInCollection(null)}
          </span>
        </button>

        {/* Real collections */}
        {collections.map((col) => {
          const isSelected = selectedCollectionId === col.id;
          const count = countArtworksInCollection(col.id);

          return (
            <div key={col.id} className="group relative flex items-center">
              <button
                onClick={() => onSelectCollection(col.id)}
                className={`w-full flex items-center text-left py-2.5 px-3 rounded-none border transition-all text-sm gap-2.5 cursor-pointer ${
                  isSelected
                    ? "bg-black border-black text-white shadow-none"
                    : "bg-transparent border-transparent text-[#1A1A1A] hover:bg-[#FAF9F6]"
                }`}
              >
                {col.coverImageUrl ? (
                  <div className="h-7.5 w-7.5 rounded-none overflow-hidden shrink-0 border border-black/10">
                    <img
                      src={col.coverImageUrl}
                      alt={col.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                    />
                  </div>
                ) : (
                  <div className={`flex h-7.5 w-7.5 items-center justify-center rounded-none shrink-0 border ${
                    isSelected ? "bg-white/10 border-white/20 text-white" : "bg-[#FAF9F6] border-black/5 text-black/50"
                  }`}>
                    <Folder className="h-3.5 w-3.5" />
                  </div>
                )}
                
                <div className="flex-1 min-w-0">
                  <h4 className="font-serif italic truncate text-sm font-semibold">{col.name}</h4>
                  <p className={`text-[9px] uppercase tracking-wider truncate font-medium ${isSelected ? "text-white/60" : "text-black/45"}`} title={col.description}>
                    {col.description || "No description catalog label"}
                  </p>
                </div>
                
                <span className={`font-mono text-xs ${isSelected ? "text-white" : "text-black/40"}`}>
                  {count}
                </span>
              </button>

              {/* Delete secondary collection button (Only displays when collection has no artworks to prevent orphaned item states) */}
              {count === 0 && (
                <button
                  onClick={() => onDeleteCollection(col.id)}
                  className={`absolute right-12 opacity-0 group-hover:opacity-100 p-1 rounded-none transition border border-black/10 cursor-pointer ${
                    isSelected ? "bg-white text-black hover:bg-neutral-100" : "bg-white text-black/60 hover:bg-neutral-50 hover:text-red-700"
                  }`}
                  title="Remove empty collection"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
