export type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface AdminReview {
  id: string;
  produitId: string;
  userId: string | null;
  commandeId: string | null;
  authorName: string;
  authorCity: string | null;
  rating: number;
  title: string | null;
  comment: string;
  status: ReviewStatus;
  isVerifiedPurchase: boolean;
  isFeatured: boolean;
  reply: string | null;
  repliedAt: string | null;
  moderatedById: string | null;
  moderatedAt: string | null;
  createdAt: string;
  updatedAt: string;
  produit?: {
    id: string;
    nom: string;
    slug: string;
  };
  user?: {
    id: string;
    email: string | null;
    phone: string | null;
  } | null;
}

export interface ReviewsQueryParams {
  page?: number;
  limit?: number;
  status?: ReviewStatus | '';
  rating?: number | '';
  isFeatured?: boolean;
  search?: string;
}

export interface PaginatedAdminReviewsResponse {
  items: AdminReview[];
  pendingCount: number;
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ModerateReviewPayload {
  status?: ReviewStatus;
  isFeatured?: boolean;
  reply?: string;
}
