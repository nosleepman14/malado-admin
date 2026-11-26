export interface Collection {
  id: string;
  nom: string;
  slug: string;
  description: string | null;
  accentColor: string | null;
  imageUrl: string | null;
  position: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CollectionPayload {
  nom: string;
  slug?: string;
  description?: string;
  accentColor?: string;
  imageUrl?: string;
  position?: number;
  isActive?: boolean;
}
