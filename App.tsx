/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Artwork, Collection, ArtistProfile, ArtworkMedium } from "./types";
import { INITIAL_ARTIST, INITIAL_COLLECTIONS, INITIAL_ARTWORKS } from "./data/starterArt";

// Import components
import ArtistHeader from "./components/ArtistHeader";
import CollectionsManager from "./components/CollectionsManager";
import ArtworkCard from "./components/ArtworkCard";
import AddArtworkModal from "./components/AddArtworkModal";
import ArtworkDetailsModal from "./components/ArtworkDetailsModal";

// Import Icons
import {
  Search,
  Filter,
  Plus,
  SlidersHorizontal,
  FolderLock,
  RotateCcw,
  Sparkles,
  Grid,
  Heart,
  Tag as TagIcon,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // --- Persistent Storage State Initializers ---
  const [profile, setProfile] = useState<ArtistProfile>(() => {
    try {
      const saved = localStorage.getItem("art_profile_data");
      return saved ? JSON.parse(saved) : INITIAL_ARTIST;
    } catch {
      return INITIAL_ARTIST;
    }
  });

  const [collections, setCollections] = useState<Collection[]>(() => {
    try {
      const saved = localStorage.getItem("art_collections_data");
      return saved ? JSON.parse(saved) : INITIAL_COLLECTIONS;
    } catch {
      return INITIAL_COLLECTIONS;
    }
  });

  const [artworks, setArtworks] = useState<Artwork[]>(() => {
    try {
      const saved = localStorage.getItem("art_portfolio_pieces");
      return saved ? JSON.parse(saved) : INITIAL_ARTWORKS;
    } catch {
      return INITIAL_ARTWORKS;
    }
  });

  // --- Search, Filtering, and Sorting State ---
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>(null);
  const [selectedMedium, setSelectedMedium] = useState<ArtworkMedium | "All">("All");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [starredOnly, setStarredOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "title" | "starred_first">("newest");

  // --- Modal Visibility States ---
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [activeLightboxArtwork, setActiveLightboxArtwork] = useState<Artwork | null>(null);

  // --- Write updates to LocalStorage ---
  useEffect(() => {
    localStorage.setItem("art_profile_data", JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem("art_collections_data", JSON.stringify(collections));
  }, [collections]);

  useEffect(() => {
    localStorage.setItem("art_portfolio_pieces", JSON.stringify(artworks));
  }, [artworks]);

  // --- Profile Identity Update Action ---
  const handleUpdateProfile = (updated: ArtistProfile) => {
    setProfile(updated);
  };

  // --- Core Artwork Action Handlers ---
  const handleAddArtwork = (newArt: Omit<Artwork, "id" | "isFavorite">) => {
    const freshArtwork: Artwork = {
      ...newArt,
      id: `art-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      isFavorite: false,
    };
    setArtworks([freshArtwork, ...artworks]);
    setIsAddModalOpen(false);
  };

  const handleUpdateArtwork = (updatedDetail: Artwork) => {
    setArtworks(artworks.map((art) => (art.id === updatedDetail.id ? updatedDetail : art)));
    // If the currently inspected artwork was updated, refresh the active lightbox instance
    if (activeLightboxArtwork && activeLightboxArtwork.id === updatedDetail.id) {
      setActiveLightboxArtwork(updatedDetail);
    }
  };

  const handleDeleteArtwork = (idToPurge: string) => {
    setArtworks(artworks.filter((art) => art.id !== idToPurge));
    if (activeLightboxArtwork?.id === idToPurge) {
      setActiveLightboxArtwork(null);
    }
  };

  const handleToggleFavorite = (artId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid opening the lightbox
    setArtworks(
      artworks.map((art) =>
        art.id === artId ? { ...art, isFavorite: !art.isFavorite } : art
      )
    );
  };

  // --- Core Collections Action Handlers ---
  const handleAddCollection = (name: string, description: string, coverImageUrl?: string) => {
    const newCol: Collection = {
      id: `col-${Date.now()}`,
      name,
      description,
      coverImageUrl,
      dateCreated: new Date().toISOString().split("T")[0],
    };
    setCollections([newCol, ...collections]);
  };

  // Allows creating an empty collection descriptor on the fly while filling the Add Artwork form
  const handleAddCollectionOnTheFly = (name: string, description: string): string => {
    const id = `col-${Date.now()}`;
    const newCol: Collection = {
      id,
      name,
      description,
      coverImageUrl: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=600",
      dateCreated: new Date().toISOString().split("T")[0],
    };
    setCollections((prev) => [newCol, ...prev]);
    return id;
  };

  const handleDeleteCollection = (colId: string) => {
    // Remove collection container
    setCollections(collections.filter((col) => col.id !== colId));
    // Orphaned artworks are moved to unassociated collection ("all" or empty)
    setArtworks(
      artworks.map((art) =>
        art.collectionId === colId ? { ...art, collectionId: "all" } : art
      )
    );
    if (selectedCollectionId === colId) {
      setSelectedCollectionId(null);
    }
  };

  // --- Reset Entire Workspace to Curated Factory Defaults ---
  const handleReinitializeCatalog = () => {
    if (window.confirm("Restore custom artworks/profile back to original museum exhibits? Your additions will be cleared.")) {
      setProfile(INITIAL_ARTIST);
      setCollections(INITIAL_COLLECTIONS);
      setArtworks(INITIAL_ARTWORKS);
      setSearchQuery("");
      setSelectedCollectionId(null);
      setSelectedMedium("All");
      setSelectedTag(null);
      setStarredOnly(false);
      setSortBy("newest");
    }
  };

  // --- Dynamic Filtering Algorithm ---
  const filteredArtworks = artworks
    .filter((art) => {
      // 1. Search Query filter (matches title, description, or individual tags)
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        art.title.toLowerCase().includes(query) ||
        art.description.toLowerCase().includes(query) ||
        art.tags.some((t) => t.toLowerCase().includes(query));

      // 2. Collection filter
      const matchesCollection =
        selectedCollectionId === null || art.collectionId === selectedCollectionId;

      // 3. Medium filter
      const matchesMedium = selectedMedium === "All" || art.medium === selectedMedium;

      // 4. Tag selection filter (clicking tags in detail modals)
      const matchesTag = selectedTag === null || art.tags.includes(selectedTag);

      // 5. Starred/Favorite filter
      const matchesStarred = !starredOnly || art.isFavorite;

      return matchesSearch && matchesCollection && matchesMedium && matchesTag && matchesStarred;
    })
    .sort((a, b) => {
      // --- Sorting logic ---
      if (sortBy === "newest") {
        return new Date(b.dateCreated).getTime() - new Date(a.dateCreated).getTime();
      }
      if (sortBy === "oldest") {
        return new Date(a.dateCreated).getTime() - new Date(b.dateCreated).getTime();
      }
      if (sortBy === "title") {
        return a.title.localeCompare(b.title);
      }
      if (sortBy === "starred_first") {
        if (a.isFavorite && !b.isFavorite) return -1;
        if (!a.isFavorite && b.isFavorite) return 1;
        return new Date(b.dateCreated).getTime() - new Date(a.dateCreated).getTime();
      }
      return 0;
    });

  // Calculate stats for header counters
  const uniqueTagsList = Array.from(new Set(artworks.flatMap((art) => art.tags)));
  const totalStats = {
    totalArtworks: artworks.length,
    totalCollections: collections.length,
    totalFavorites: artworks.filter((art) => art.isFavorite).length,
    totalTags: uniqueTagsList.length,
  };

  const activeCollectionName = selectedCollectionId
    ? collections.find((c) => c.id === selectedCollectionId)?.name
    : null;

  return (
    <div id="artlet-applet-root" className="min-h-screen bg-[#FDFCFB] text-[#1A1A1A] flex flex-col font-sans select-none antialiased">
      
      {/* Brand Header */}
      <nav id="top-branding-bar" className="border-b border-black/5 bg-[#FDFCFB]/90 backdrop-blur-md py-4.5 relative z-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-10">
            <span className="font-serif text-3xl tracking-tighter font-bold uppercase text-neutral-900">
              ATELIER.
            </span>
            <span className="hidden md:inline h-4 w-px bg-black/10"></span>
            <p className="hidden md:block text-[9px] text-[#1A1A1A]/40 font-bold uppercase tracking-[0.2em]">
              Personal Art Collection Curation Studio
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-2 rounded-none bg-black border border-black px-4.5 py-2 text-[10px] font-bold uppercase tracking-widest text-white shadow-xs hover:bg-[#222222] transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Catalog Artwork</span>
            </button>
            <button
              onClick={handleReinitializeCatalog}
              className="flex h-8.5 w-8.5 items-center justify-center rounded-none border border-black/10 bg-white text-neutral-500 hover:text-black hover:bg-neutral-100 transition-colors"
              title="Reset workspace gallery back to initial starter artists and works"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </nav>

      {/* Artist Profile Statement Banner */}
      <ArtistHeader
        profile={profile}
        onUpdateProfile={handleUpdateProfile}
        stats={totalStats}
      />

      {/* Main Workspace Frame */}
      <main id="curation-workspace" className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          
          {/* Left Column: Curation Sidebar Controllers (3 of 12 columns) */}
          <div className="md:col-span-4 lg:col-span-3 flex flex-col gap-6">
            
            {/* Folder Collection Filter list */}
            <CollectionsManager
              collections={collections}
              artworks={artworks}
              selectedCollectionId={selectedCollectionId}
              onSelectCollection={setSelectedCollectionId}
              onAddCollection={handleAddCollection}
              onDeleteCollection={handleDeleteCollection}
            />

            {/* Quick tips label widget */}
            <div className="hidden md:block rounded-xl border border-neutral-200/50 bg-[#FCFCF9]/60 p-4 font-sans">
              <h4 className="text-[10px] uppercase tracking-wider font-semibold text-neutral-400 font-mono mb-1.5 flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-amber-600/90" />
                <span>Curation Tips</span>
              </h4>
              <p className="text-[11px] text-neutral-500 leading-relaxed">
                Organize works in themed folders. Clicking tag chips on lightboxes instantly isolates common mediums and colors! Try picking "Watercolor" or search custom keywords.
              </p>
            </div>
          </div>

          {/* Right Column: Collection Catalog Showcase (9 of 12 columns) */}
          <div id="gallery-exhibition-deck" className="md:col-span-8 lg:col-span-9 space-y-6">
            
            {/* Workspace Filters Navigation Console */}
            <div id="filter-control-deck" className="bg-white rounded-xl border border-neutral-200/80 p-4.5 shadow-3xs space-y-4">
              
              <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
                
                {/* Search text box widget */}
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-neutral-400">
                    <Search className="h-4 w-4" />
                  </div>
                  <input
                    id="global-search-input"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-lg border border-neutral-300 bg-white py-2 pl-9.5 pr-4 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 focus:outline-hidden"
                    placeholder="Search by creative titles, descriptive logs or tagged styles..."
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute inset-y-0 right-3 flex items-center text-neutral-400 hover:text-neutral-700"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Starred only filter checkbox state */}
                <button
                  onClick={() => setStarredOnly(!starredOnly)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold cursor-pointer transition-all ${
                    starredOnly
                      ? "border-red-200 bg-red-50 text-red-650"
                      : "border-neutral-250 hover:bg-neutral-50 text-neutral-700 bg-white"
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${starredOnly ? "fill-red-600 text-red-600" : ""}`} />
                  <span>Starred Only</span>
                </button>
              </div>

              {/* Advanced sorting, styling, tags filters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-1 border-t border-neutral-100 pt-3.5">
                
                {/* Sort dropdown field */}
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase font-bold text-neutral-400 font-mono tracking-wider">Curation Order</span>
                  <select
                    id="catalog-sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="flex-1 rounded-lg border border-neutral-250 bg-white px-2.5 py-1.5 text-xs font-sans text-neutral-800 focus:outline-hidden cursor-pointer"
                  >
                    <option value="newest">Freshly Added First</option>
                    <option value="oldest">Chronological (Oldest First)</option>
                    <option value="title">Alphabetical (A - Z)</option>
                    <option value="starred_first">Starred Pieces First</option>
                  </select>
                </div>

                {/* Medium Selection dropdown field */}
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase font-bold text-neutral-400 font-mono tracking-wider">Medium Filter</span>
                  <select
                    id="catalog-medium-select"
                    value={selectedMedium}
                    onChange={(e) => {
                      setSelectedMedium(e.target.value as any);
                    }}
                    className="flex-1 rounded-lg border border-neutral-255 bg-white px-2.5 py-1.5 text-xs font-sans text-neutral-800 focus:outline-hidden cursor-pointer"
                  >
                    <option value="All">All Mediums & Methods</option>
                    <option value="Oil Painting">Oil Painting</option>
                    <option value="Watercolor">Watercolor</option>
                    <option value="Acrylic">Acrylic</option>
                    <option value="Digital Art">Digital Art</option>
                    <option value="Sculpture">Sculpture</option>
                    <option value="Photography">Photography</option>
                    <option value="Sketch">Sketch</option>
                    <option value="Mixed Media">Mixed Media</option>
                  </select>
                </div>

              </div>

              {/* Dynamic tag chip filters / collection filters feedback */}
              {(selectedCollectionId || selectedTag || selectedMedium !== "All" || starredOnly || searchQuery) && (
                <div className="flex flex-wrap items-center gap-2 bg-[#FCFCF9] border border-neutral-200/50 p-2 rounded-lg text-xs">
                  <span className="text-[10px] uppercase font-semibold text-neutral-400 font-mono px-1">Active filter:</span>
                  
                  {activeCollectionName && (
                    <span className="inline-flex items-center gap-1 rounded bg-[#EAE9E2] border border-neutral-250 px-2 py-0.5 text-xs font-medium text-neutral-800">
                      <span>Folder: {activeCollectionName}</span>
                      <button onClick={() => setSelectedCollectionId(null)} className="text-neutral-500 hover:text-black font-bold">&times;</button>
                    </span>
                  )}

                  {selectedMedium !== "All" && (
                    <span className="inline-flex items-center gap-1 rounded bg-[#EAE9E2] border border-neutral-250 px-2 py-0.5 text-xs font-medium text-neutral-800">
                      <span>Medium: {selectedMedium}</span>
                      <button onClick={() => setSelectedMedium("All")} className="text-neutral-500 hover:text-black font-bold">&times;</button>
                    </span>
                  )}

                  {selectedTag && (
                    <span className="inline-flex items-center gap-1 rounded bg-amber-50 border border-amber-200 px-2 py-0.5 text-xs font-medium text-amber-800">
                      <span>#{selectedTag}</span>
                      <button onClick={() => setSelectedTag(null)} className="text-amber-500 hover:text-amber-950 font-bold">&times;</button>
                    </span>
                  )}

                  {starredOnly && (
                    <span className="inline-flex items-center gap-1 rounded bg-red-50 border border-red-200 px-2 py-0.5 text-xs font-medium text-red-800">
                      <span>Favorites Only</span>
                      <button onClick={() => setStarredOnly(false)} className="text-red-500 hover:text-red-950 font-bold">&times;</button>
                    </span>
                  )}

                  {searchQuery && (
                    <span className="inline-flex items-center gap-1 rounded bg-[#EAE9E2] border border-neutral-250 px-2 py-0.5 text-xs font-medium text-neutral-800">
                      <span>Query: "{searchQuery}"</span>
                      <button onClick={() => setSearchQuery("")} className="text-neutral-500 hover:text-black font-bold">&times;</button>
                    </span>
                  )}

                  <button
                    onClick={() => {
                      setSelectedCollectionId(null);
                      setSelectedMedium("All");
                      setSelectedTag(null);
                      setStarredOnly(false);
                      setSearchQuery("");
                    }}
                    className="ml-auto inline-flex items-center gap-0.5 text-xs font-semibold text-neutral-500 hover:text-black underline cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>
              )}

            </div>

            {/* Dynamic Results Count banner */}
            <div className="flex items-center justify-between text-xs px-1">
              <span className="text-neutral-500 font-sans">
                Showing <strong className="font-semibold text-neutral-900">{filteredArtworks.length}</strong> of {artworks.length} total creative entries
              </span>
              {selectedCollectionId && (
                <span className="text-neutral-450 italic font-mono text-[11px]">
                  Curated inside '{activeCollectionName}'
                </span>
              )}
            </div>

            {/* Gallery Canvas Display Grid */}
            <AnimatePresence mode="popLayout">
              {filteredArtworks.length > 0 ? (
                <motion.div
                  id="artworks-showcase-grid"
                  layout
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                  {filteredArtworks.map((art) => (
                    <ArtworkCard
                      key={art.id}
                      artwork={art}
                      onClick={() => setActiveLightboxArtwork(art)}
                      onToggleFavorite={(id, e) => handleToggleFavorite(id, e)}
                    />
                  ))}
                </motion.div>
              ) : (
                /* Beautiful Empty State Cues */
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="rounded-xl border border-dashed border-neutral-200 bg-white p-12 text-center shadow-3xs max-w-lg mx-auto"
                >
                  <div className="h-12 w-12 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-400 mx-auto mb-4 border border-neutral-150-dashed">
                    <Grid className="h-5 w-5 stroke-[1.5]" />
                  </div>
                  <h3 className="text-sm font-semibold text-neutral-900 uppercase tracking-wide font-mono">No Creative Exhibits Found</h3>
                  <p className="mt-1.5 text-xs text-neutral-500 leading-relaxed max-w-sm mx-auto">
                    No artworks can be found matching the current filtration query. Try broadening your keywords, resetting the folder filter or write a new entry.
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <button
                      onClick={() => {
                        setSelectedCollectionId(null);
                        setSelectedMedium("All");
                        setSelectedTag(null);
                        setStarredOnly(false);
                        setSearchQuery("");
                      }}
                      className="rounded-lg border border-neutral-350 bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-700 shadow-3xs hover:bg-neutral-50 cursor-pointer"
                    >
                      Clear Filters
                    </button>
                    <button
                      onClick={() => setIsAddModalOpen(true)}
                      className="rounded-lg bg-neutral-900 text-white px-3.5 py-1.5 text-xs font-semibold shadow-2xs hover:bg-neutral-800 cursor-pointer"
                    >
                      Add Custom Exhibit
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </div>

        </div>
      </main>

      {/* Modern Centered Footer */}
      <footer id="portfolio-app-footer" className="bg-[#FAF9F5] border-t border-neutral-200/80 py-8 text-center text-xs text-neutral-450 mt-14 font-sans select-none">
        <div className="mx-auto max-w-3xl px-4 space-y-2">
          <p className="font-semibold text-neutral-700 font-mono tracking-widest text-[10px]">
            ATELIER • PRIVATE WORKSPACE
          </p>
          <p className="max-w-md mx-auto text-[11px] leading-relaxed text-neutral-500">
            A premium visual catalog crafted for designers, painters, sculptors, and digital renderers in the Antigravity sandbox. Built with local data engines.
          </p>
          <p className="pt-2 text-[10px] text-neutral-400">
            Powered by React, Tailwind CSS @v4 and Antigravity.
          </p>
        </div>
      </footer>

      {/* --- ADD ARTWORK FULL SCREEN MODAL DIALOG --- */}
      <AnimatePresence>
        {isAddModalOpen && (
          <AddArtworkModal
            onClose={() => setIsAddModalOpen(false)}
            onAddArtwork={handleAddArtwork}
            collections={collections}
            onAddCollectionOnTheFly={handleAddCollectionOnTheFly}
          />
        )}
      </AnimatePresence>

      {/* --- IMMERSIVE LIGHTBOX DETAILS VIEW MODAL --- */}
      <AnimatePresence>
        {activeLightboxArtwork && (
          <ArtworkDetailsModal
            artwork={activeLightboxArtwork}
            onClose={() => setActiveLightboxArtwork(null)}
            onUpdateArtwork={handleUpdateArtwork}
            onDeleteArtwork={handleDeleteArtwork}
            collections={collections}
            onTagClick={(tag) => {
              setSelectedTag(tag);
              setSearchQuery(""); // Clear standard search to focus on tagged click
            }}
          />
        )}
      </AnimatePresence>

    </div>
  );
}
