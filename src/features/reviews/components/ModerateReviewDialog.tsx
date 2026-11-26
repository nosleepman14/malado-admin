import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useModerateReview } from '../hooks';
import type { AdminReview, ReviewStatus } from '../types';

interface ModerateReviewDialogProps {
  review: AdminReview | null;
  onClose: () => void;
}

function ModerateForm({
  review,
  onClose,
}: {
  review: AdminReview;
  onClose: () => void;
}) {
  const modMut = useModerateReview();
  const [status, setStatus] = useState<ReviewStatus>(review.status);
  const [isFeatured, setIsFeatured] = useState(review.isFeatured);
  const [reply, setReply] = useState(review.reply ?? '');

  const handleStatusChange = (next: ReviewStatus) => {
    setStatus(next);
    if (next !== 'APPROVED') {
      setIsFeatured(false);
    }
  };

  const handleSave = async () => {
    await modMut.mutateAsync({
      id: review.id,
      payload: {
        status,
        isFeatured: status === 'APPROVED' ? isFeatured : false,
        reply: reply.trim(),
      },
    });
    onClose();
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-line bg-surface-2/40 p-3.5 text-sm space-y-1">
        <p className="font-medium">
          {review.authorName} · {review.rating}/5 étoiles
        </p>
        {review.title && <p className="font-semibold">{review.title}</p>}
        <p className="text-muted-foreground">{review.comment}</p>
      </div>

      <div className="space-y-1.5">
        <Label>Statut de publication</Label>
        <Select
          value={status}
          onValueChange={(v) => handleStatusChange(v as ReviewStatus)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="PENDING">En attente</SelectItem>
            <SelectItem value="APPROVED">Approuvé (public)</SelectItem>
            <SelectItem value="REJECTED">Rejeté (masqué)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-line px-3.5 py-2.5">
        <div>
          <Label htmlFor="rev-featured">Mettre en avant sur la vitrine</Label>
          <p className="text-xs text-muted-foreground">
            Uniquement possible pour un avis approuvé
          </p>
        </div>
        <Switch
          id="rev-featured"
          disabled={status !== 'APPROVED'}
          checked={status === 'APPROVED' && isFeatured}
          onCheckedChange={setIsFeatured}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="rev-reply">Réponse officielle Maison MALADO</Label>
        <Textarea
          id="rev-reply"
          rows={3}
          placeholder="Merci pour votre fidélité et ce précieux retour…"
          value={reply}
          onChange={(e) => setReply(e.target.value)}
        />
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Annuler
        </Button>
        <Button type="button" disabled={modMut.isPending} onClick={handleSave}>
          {modMut.isPending ? 'Enregistrement…' : 'Enregistrer'}
        </Button>
      </DialogFooter>
    </div>
  );
}

export function ModerateReviewDialog({
  review,
  onClose,
}: ModerateReviewDialogProps) {
  return (
    <Dialog open={Boolean(review)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="display text-2xl">Modérer l’avis</DialogTitle>
          <DialogDescription>
            {review?.produit?.nom ?? 'Pièce catalogue'}
          </DialogDescription>
        </DialogHeader>

        {review && (
          <ModerateForm key={review.id} review={review} onClose={onClose} />
        )}
      </DialogContent>
    </Dialog>
  );
}
