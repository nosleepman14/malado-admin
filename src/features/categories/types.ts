export interface Category {
  id: string;
  nom: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  position: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryPayload {
  nom: string;
  slug?: string;
  description?: string;
  imageUrl?: string;
  position?: number;
  isActive?: boolean;
}
