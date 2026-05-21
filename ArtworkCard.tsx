/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Artwork } from "../types";
import { Heart, Maximize2, Tag as TagIcon } from "lucide-react";
import { motion } from "motion/react";

interface ArtworkCardProps {
  key?: string | number;
  artwork: Artwork;
  onClick: () => void;
  onToggleFavorite: (id: string, e: React.MouseEvent) => void;
}

export default function ArtworkCard({ artwork, onClick, onToggleFavorite }: ArtworkCardProps) {
  return (
    <motion.div
      id={`artwork-card-${artwork.id}`}
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 260, damping: 25 }}
      whileHover={{ y: -2 }}
      className="group relative flex flex-col overflow-hidden rounded-none bg-white border border-black/10 transition-all duration-300 hover:border-black/30 hover:shadow-2xs cursor-pointer select-none"
      onClick={onClick}
    >
      
      {/* Visual Canvas Container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FAF9F6] border-b border-black/5">
        
        {/* Hover Matte Dark Overlay */}
        <div className="absolute inset-0 bg-neutral-950/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-10">
          <div className="rounded-none bg-white/90 border border-black/10 p-2.5 shadow-2xs transform scale-95 group-hover:scale-100 transition-all duration-300">
            <Maximize2 className="h-4 w-4 text-[#1A1A1A]" />
          </div>
        </div>

        <img
          src={artwork.imageUrl}
          alt={artwork.title}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-102"
          loading="lazy"
        />

        {/* Floating Quick Badges */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 z-20">
          <span className="rounded-none bg-black text-white px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest leading-none shadow-2xs">
            {artwork.medium}
          </span>
        </div>

        <button
          onClick={(e) => onToggleFavorite(artwork.id, e)}
          className={`absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-none transition-all cursor-pointer z-20 hover:scale-105 active:scale-95 border ${
            artwork.isFavorite
              ? "bg-black text-white border-black"
              : "bg-white/95 text-black/50 border-black/10 hover:border-black hover:text-black"
          }`}
          title={artwork.isFavorite ? "De-star piece" : "Star piece"}
        >
          <Heart className={`h-3.5 w-3.5 ${artwork.isFavorite ? "fill-current text-white" : "text-current"}`} />
        </button>
      </div>

      {/* Narrative & Tag details footer */}
      <div className="p-5 flex flex-col justify-between flex-1 gap-2.5 bg-white">
        <div>
          <h4 className="text-xl font-serif italic text-[#1A1A1A] group-hover:text-black transition-colors leading-snug truncate">
            {artwork.title}
          </h4>
          <p className="mt-1.5 text-xs text-black/60 line-clamp-2 md:h-8 leading-relaxed font-sans italic">
            {artwork.description || "Unnarrated creative piece."}
          </p>
        </div>

        {/* Card Chips list */}
        <div className="flex flex-wrap items-center gap-1 mt-1 border-t border-black/5 pt-3.5 h-6 overflow-hidden">
          {artwork.tags.length > 0 ? (
            artwork.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-none bg-[#FAF9F6] px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-black/50 border border-black/10"
              >
                <TagIcon className="h-1.5 w-1.5 stroke-[2] text-black/30" />
                <span>{tag}</span>
              </span>
            ))
          ) : (
            <span className="text-[9px] italic text-black/35 font-serif uppercase tracking-widest">No tags...</span>
          )}
          {artwork.tags.length > 3 && (
            <span className="text-[8px] text-black/40 font-bold pl-1 uppercase tracking-wider">
              +{artwork.tags.length - 3}
            </span>
          )}
        </div>
      </div>

    </motion.div>
  );
}
