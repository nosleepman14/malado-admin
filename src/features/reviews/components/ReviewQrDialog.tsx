import { useRef, useState } from 'react';
import QRCode from 'react-qr-code';
import { Download, Printer, QrCode } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { env } from '@/lib/env';

interface ReviewQrDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function resolveDefaultReviewUrl(): string {
  if (env.VITE_SITE_URL) {
    return `${env.VITE_SITE_URL.replace(/\/+$/, '')}/avis`;
  }
  if (
    typeof window !== 'undefined' &&
    window.location.hostname.endsWith('ambo-tech.com')
  ) {
    return 'https://malado.ambo-tech.com/avis';
  }
  return 'https://malado.fr/avis';
}

export function ReviewQrDialog({ open, onOpenChange }: ReviewQrDialogProps) {
  const [storefrontUrl, setStorefrontUrl] = useState(resolveDefaultReviewUrl);
  const qrContainerRef = useRef<HTMLDivElement>(null);

  function handleDownloadSvg() {
    const svg = qrContainerRef.current?.querySelector('svg');
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'malado-qr-avis-boutique.svg';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5 text-gold" />
            QR Code Avis Boutique
          </DialogTitle>
          <DialogDescription>
            Affichez ce QR code en boutique ou sur vos packagings pour permettre
            aux clients de laisser un avis directement.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="qr-avis-url">URL du formulaire d’avis</Label>
            <Input
              id="qr-avis-url"
              value={storefrontUrl}
              onChange={(e) => setStorefrontUrl(e.target.value)}
            />
          </div>

          <div
            ref={qrContainerRef}
            className="flex flex-col items-center justify-center rounded-2xl bg-white p-6 border"
          >
            <QRCode
              value={storefrontUrl.trim() || 'https://malado.fr/avis'}
              size={200}
              level="M"
            />
            <span className="mt-3 text-xs font-medium text-neutral-700 tracking-wide">
              Scannez pour noter votre expérience MALADO
            </span>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => window.print()}
            >
              <Printer className="h-4 w-4 mr-2" />
              Imprimer
            </Button>
            <Button type="button" onClick={handleDownloadSvg}>
              <Download className="h-4 w-4 mr-2" />
              Télécharger SVG
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
