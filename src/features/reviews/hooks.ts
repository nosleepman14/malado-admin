import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { extractApiError } from '@/lib/format';
import { queryKeys } from '@/lib/query-keys';
import { reviewsApi } from './api';
import type { ModerateReviewPayload, ReviewsQueryParams } from './types';

export function useReviewsAdminQuery(params: ReviewsQueryParams) {
  return useQuery({
    queryKey: queryKeys.reviews.adminList(params as Record<string, unknown>),
    queryFn: () => reviewsApi.listAdmin(params),
  });
}

export function useModerateReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ModerateReviewPayload;
    }) => reviewsApi.moderate(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.reviews.all });
      qc.invalidateQueries({ queryKey: queryKeys.auditLogs.all });
      toast.success('Avis mis à jour');
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useDeleteReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reviewsApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.reviews.all });
      qc.invalidateQueries({ queryKey: queryKeys.auditLogs.all });
      toast.success('Avis supprimé');
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}
