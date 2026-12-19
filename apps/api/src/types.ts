// Shapes shared across services and routes.

export interface User {
  id: number;
  username: string;
}

export interface CafeRef {
  id: number;
  name: string;
}

export interface Cafe {
  id: number;
  name: string;
  address: string;
  mapsUrl: string | null;
  lat: number | null;
  lng: number | null;
  createdAt: string;
  createdByName: string;
  reviewCount: number;
  avgRating: number | null;
}

export interface Review {
  id: number;
  cafeId: number;
  cafeName: string;
  title: string;
  body: string;
  rating: number;
  version: number;
  createdAt: string;
  updatedAt: string;
  ownerId: number;
  ownerName: string;
  updatedByName: string;
  collaborators: User[];
}

/** A review as one particular user sees it. */
export interface ReviewForViewer extends Review {
  isOwner: boolean;
  canEdit: boolean;
}
