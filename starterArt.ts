/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Artwork, Collection, ArtistProfile } from "../types";

export const INITIAL_ARTIST: ArtistProfile = {
  name: "Victoria Vy",
  title: "Visual Artist & Sculptor",
  bio: "Exploring the boundary between organic geometry and transient light. Works with traditional oil, watercolor, modern digital render pipelines, and clay sculpting.",
  statement: "My work investigates the rhythm of natural systems and structural form. By layering textures, light, and geometry, I aim to freeze transient emotional landscapes into permanent physical artifacts. Each piece is a conversation between structural constraint and absolute freedom.",
  avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80",
  instagram: "victoria_vy_art",
  website: "www.victoriavy.art"
};

export const INITIAL_COLLECTIONS: Collection[] = [
  {
    id: "col-ethereal",
    name: "Ethereal Landscapes",
    description: "A continuous series reflecting on natural contours, fluid pigments, and serene floral/botanical elements.",
    coverImageUrl: "https://images.unsplash.com/photo-1579783928621-7a13d66a6211?w=800&auto=format&fit=crop&q=80",
    dateCreated: "2026-02-15"
  },
  {
    id: "col-urban",
    name: "Metropolitan Shadows",
    description: "Studies on structural geometry, high contrast light intersections, and structural isolation in modern architecture.",
    coverImageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&auto=format&fit=crop&q=80",
    dateCreated: "2026-03-10"
  },
  {
    id: "col-abstract",
    name: "Abstract Expressions",
    description: "An open collection of non-representational textures, modern digital shapes, and three-dimensional sculpture shadows.",
    coverImageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
    dateCreated: "2026-04-01"
  }
];

export const INITIAL_ARTWORKS: Artwork[] = [
  {
    id: "art-1",
    title: "Whispering Meadows",
    description: "A subtle botanical and floral abstraction in delicate watercolors. Painted during late spring to study atmospheric humidity.",
    imageUrl: "https://images.unsplash.com/photo-1579783928621-7a13d66a6211?w=1200&auto=format&fit=crop&q=80",
    medium: "Watercolor",
    dateCreated: "2026-02-28",
    dimensions: "12\" x 16\"",
    tags: ["Botanical", "Fluidity", "Spring", "Pastel"],
    collectionId: "col-ethereal",
    isFavorite: true
  },
  {
    id: "art-2",
    title: "Petals in the Void",
    description: "An expressive piece focusing on high-contrast floral layout and textured background overlays.",
    imageUrl: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1200&auto=format&fit=crop&q=80",
    medium: "Oil Painting",
    dateCreated: "2026-03-05",
    dimensions: "18\" x 24\"",
    tags: ["Floral", "Texture", "Expressive", "Contrast"],
    collectionId: "col-ethereal",
    isFavorite: false
  },
  {
    id: "art-3",
    title: "Concrete Symphony",
    description: "High-contrast architectural photograph capturing mathematical grid-lines of glass, shadow, and structural concrete panels.",
    imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&auto=format&fit=crop&q=80",
    medium: "Photography",
    dateCreated: "2026-03-22",
    dimensions: "16\" x 20\"",
    tags: ["Minimalist", "Architecture", "Monochrome", "Lines"],
    collectionId: "col-urban",
    isFavorite: true
  },
  {
    id: "art-4",
    title: "Neon Reverie",
    description: "Generative digital ribbon study mapping warm iridescent waves on an organic, glossy backdrop using physical light simulation algorithms.",
    imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80",
    medium: "Digital Art",
    dateCreated: "2026-04-12",
    dimensions: "3840 x 2160 px",
    tags: ["Generative", "Abstract", "Iridescent", "Waves"],
    collectionId: "col-abstract",
    isFavorite: true
  },
  {
    id: "art-5",
    title: "Silent Sentinel",
    description: "Clay model study capturing heavy emotional weight, textured carvings, and high contrast cast shadows under a spotlight.",
    imageUrl: "https://images.unsplash.com/photo-1605721911519-3dfeb3be25e7?w=1200&auto=format&fit=crop&q=80",
    medium: "Sculpture",
    dateCreated: "2026-04-20",
    dimensions: "14\" x 14\" x 22\"",
    tags: ["Texture", "Form", "Shadow", "Anatomy"],
    collectionId: "col-abstract",
    isFavorite: false
  },
  {
    id: "art-6",
    title: "The Creative Impulse",
    description: "Active sketch focusing on physical charcoal hand motions and abstract dynamic figure outlines.",
    imageUrl: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=1200&auto=format&fit=crop&q=80",
    medium: "Sketch",
    dateCreated: "2026-05-02",
    dimensions: "9\" x 12\"",
    tags: ["Charcoal", "Gesture", "Movement", "Expressive"],
    collectionId: "col-urban",
    isFavorite: false
  }
];
