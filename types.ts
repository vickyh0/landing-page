/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ArtworkMedium =
  | "Oil Painting"
  | "Watercolor"
  | "Acrylic"
  | "Digital Art"
  | "Sculpture"
  | "Photography"
  | "Sketch"
  | "Mixed Media";

export interface Artwork {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  medium: ArtworkMedium;
  dateCreated: string; // ISO String or YYYY-MM-DD
  dimensions: string; // e.g., "24\" x 36\""
  tags: string[];
  collectionId: string; // "all" or specific collection ID
  isFavorite: boolean;
}

export interface Collection {
  id: string;
  name: string;
  description: string;
  coverImageUrl?: string;
  dateCreated: string;
}

export interface ArtistProfile {
  name: string;
  title: string;
  bio: string;
  statement: string;
  avatarUrl: string;
  instagram?: string;
  website?: string;
}
