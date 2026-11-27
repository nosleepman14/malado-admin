import { useMemo, useState } from 'react';
import { QrCode, Star } from 'lucide-react';
import {
  ConfirmDialog,
  EmptyState,
  PageHeader,
  PaginationBar,
} from '@/components/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ModerateReviewDialog } from '../components/ModerateReviewDialog';
import { ReviewQrDialog } from '../components/ReviewQrDialog';
import { ReviewsFiltersBar } from '../components/ReviewsFiltersBar';
import { ReviewsTable } from '../components/ReviewsTable';
import { useDeleteReview, useReviewsAdminQuery } from '../hooks';
import type { AdminReview, ReviewsQueryParams } from '../types';

const INITIAL_FILTERS: ReviewsQueryParams = {
  page: 1,
  limit: 20,
  status: '',
  rating: '',
  isFeatured: undefined,
  search: '',
};

export function ReviewsPage() {
  const [filters, setFilters] = useState<ReviewsQueryParams>(INITIAL_FILTERS);
  const [moderating, setModerating] = useState<AdminReview | null>(null);
  const [deleting, setDeleting] = useState<AdminReview | null>(null);
  const [qrOpen, setQrOpen] = useState(false);

  const { data, isLoading } = useReviewsAdminQuery(filters);
  const deleteMut = useDeleteReview();

  const items = useMemo(() => data?.items ?? [], [data]);
  const pendingCount = data?.pendingCount ?? 0;
  const meta = data?.meta ?? { page: 1, limit: 20, total: 0, totalPages: 1 };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Confiance & Vitrine"
        title="Modération des avis clients"
        description="Validez les avis avant publication, mettez en avant les plus beaux retours et répondez au nom de la Maison."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {pendingCount > 0 && (
              <Badge className="bg-or/20 text-gold border-or/40 px-3 py-1 text-xs">
                {pendingCount} avis en attente de modération
              </Badge>
            )}
            <Button variant="outline" size="sm" onClick={() => setQrOpen(true)}>
              <QrCode className="h-4 w-4 mr-2" />
              QR Code Boutique
            </Button>
          </div>
        }
      />

      <ReviewsFiltersBar
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(INITIAL_FILTERS)}
      />

      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-2xl" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Star}
          title="Aucun avis trouvé"
          description="Les nouveaux avis soumis par vos clients apparaîtront ici."
        />
      ) : (
        <>
          <ReviewsTable
            reviews={items}
            onModerate={setModerating}
            onDelete={setDeleting}
          />
          <PaginationBar
            page={meta.page}
            totalPages={meta.totalPages}
            total={meta.total}
            onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
          />
        </>
      )}

      <ReviewQrDialog open={qrOpen} onOpenChange={setQrOpen} />

      <ModerateReviewDialog
        review={moderating}
        onClose={() => setModerating(null)}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Supprimer définitivement cet avis ?"
        description={`L’avis de « ${deleting?.authorName ?? ''} » sera supprimé de la base (action réservée ADMIN).`}
        loading={deleteMut.isPending}
        onConfirm={async () => {
          if (!deleting) return;
          await deleteMut.mutateAsync(deleting.id);
          setDeleting(null);
        }}
      />
    </div>
  );
}
