import { apiClient } from '@/lib/api-client';
import type {
  AdminReview,
  ModerateReviewPayload,
  PaginatedAdminReviewsResponse,
  ReviewsQueryParams,
} from './types';

export const reviewsApi = {
  listAdmin: (params: ReviewsQueryParams) => {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== '') clean[k] = v;
    }
    return apiClient.get<PaginatedAdminReviewsResponse>('/reviews/admin', {
      params: clean,
    });
  },
  moderate: (id: string, payload: ModerateReviewPayload) =>
    apiClient.patch<AdminReview, ModerateReviewPayload>(
      `/reviews/${id}/moderate`,
      payload,
    ),
  remove: (id: string) =>
    apiClient.delete<{ deleted: true; id: string }>(`/reviews/${id}`),
};
