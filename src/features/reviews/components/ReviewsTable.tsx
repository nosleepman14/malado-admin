import {
  BadgeCheck,
  Check,
  MessageSquareText,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { ReviewStatusBadge, RoleGate } from '@/components/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDate } from '@/lib/format';
import { useModerateReview } from '../hooks';
import type { AdminReview } from '../types';

interface ReviewsTableProps {
  reviews: AdminReview[];
  onModerate: (review: AdminReview) => void;
  onDelete: (review: AdminReview) => void;
}

export function ReviewsTable({
  reviews,
  onModerate,
  onDelete,
}: ReviewsTableProps) {
  const modMut = useModerateReview();

  return (
    <div className="luxe-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Auteur</TableHead>
            <TableHead>Pièce</TableHead>
            <TableHead>Note & Avis</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {reviews.map((review) => (
            <TableRow key={review.id}>
              <TableCell>
                <div className="space-y-1">
                  <p className="font-medium">{review.authorName}</p>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                    {review.authorCity && <span>{review.authorCity} ·</span>}
                    <span>{formatDate(review.createdAt)}</span>
                  </div>
                  {review.isVerifiedPurchase && (
                    <Badge className="bg-emeraude/20 text-success border-emeraude/40 text-[0.65rem]">
                      <BadgeCheck className="size-3" /> Achat vérifié
                    </Badge>
                  )}
                </div>
              </TableCell>

              <TableCell className="text-sm font-medium">
                {review.produit?.nom ?? review.produitId}
              </TableCell>

              <TableCell className="max-w-md">
                <div className="space-y-1">
                  <div className="flex items-center gap-0.5 text-gold">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`size-3.5 ${
                          i < review.rating ? 'fill-current' : 'opacity-25'
                        }`}
                      />
                    ))}
                  </div>
                  {review.title && (
                    <p className="text-sm font-semibold">{review.title}</p>
                  )}
                  <p className="line-clamp-2 text-xs text-muted-foreground">
                    {review.comment}
                  </p>
                  {review.reply && (
                    <p className="rounded border-l-2 border-gold bg-surface-2/50 px-2 py-1 text-xs">
                      <span className="font-medium text-gold">Maison : </span>
                      {review.reply}
                    </p>
                  )}
                </div>
              </TableCell>

              <TableCell>
                <div className="flex flex-col items-start gap-1">
                  <ReviewStatusBadge status={review.status} />
                  {review.isFeatured && (
                    <Badge className="bg-or/20 text-gold border-or/40 text-[0.65rem]">
                      <Sparkles className="size-3" /> Mis en avant
                    </Badge>
                  )}
                </div>
              </TableCell>

              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  {review.status !== 'APPROVED' && (
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="text-success hover:text-success"
                      disabled={modMut.isPending}
                      onClick={() =>
                        modMut.mutate({
                          id: review.id,
                          payload: { status: 'APPROVED' },
                        })
                      }
                      aria-label="Approuver"
                    >
                      <Check className="size-4" />
                    </Button>
                  )}
                  {review.status !== 'REJECTED' && (
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="text-danger hover:text-danger"
                      disabled={modMut.isPending}
                      onClick={() =>
                        modMut.mutate({
                          id: review.id,
                          payload: { status: 'REJECTED' },
                        })
                      }
                      aria-label="Rejeter"
                    >
                      <X className="size-4" />
                    </Button>
                  )}
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() => onModerate(review)}
                    aria-label="Modérer et répondre"
                  >
                    <MessageSquareText className="size-4" />
                  </Button>
                  <RoleGate allow={['ADMIN']}>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="text-danger hover:text-danger"
                      onClick={() => onDelete(review)}
                      aria-label="Supprimer l’avis"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </RoleGate>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
