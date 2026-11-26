import { useState } from 'react';
import { Map, Plus, Truck } from 'lucide-react';
import { ConfirmDialog, EmptyState, PageHeader } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SenegalLocationsTab } from '../components/SenegalLocationsTab';
import { ShippingQuoteSimulatorCard } from '../components/ShippingQuoteSimulatorCard';
import { ShippingZoneFormDialog } from '../components/ShippingZoneFormDialog';
import { ShippingZonesTable } from '../components/ShippingZonesTable';
import {
  useDeleteShippingZone,
  useShippingZonesAdminQuery,
} from '../hooks';
import type { ShippingZone } from '../types';

export function ShippingPage() {
  const { data: zones = [], isLoading } = useShippingZonesAdminQuery();
  const deleteMut = useDeleteShippingZone();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ShippingZone | null>(null);
  const [deleting, setDeleting] = useState<ShippingZone | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Logistique Sénégal & Diaspora"
        title="Livraison & Zones tarifaires"
        description="Fixez vos tarifs dynamiques par zones (Dakar, régions du Sénégal, diaspora) et pilotez le référentiel administratif."
        actions={
          <Button
            className="rounded-full"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="size-4" /> Nouvelle zone
          </Button>
        }
      />

      <Tabs defaultValue="zones" className="space-y-5">
        <TabsList>
          <TabsTrigger value="zones" className="gap-1.5">
            <Truck className="size-3.5" /> Zones & Tarifs ({zones.length})
          </TabsTrigger>
          <TabsTrigger value="locations" className="gap-1.5">
            <Map className="size-3.5" /> Référentiel Sénégal
          </TabsTrigger>
        </TabsList>

        <TabsContent value="zones" className="space-y-6">
          <ShippingQuoteSimulatorCard />

          {isLoading ? (
            <Skeleton className="h-64 w-full rounded-2xl" />
          ) : zones.length === 0 ? (
            <EmptyState
              icon={Truck}
              title="Aucune zone de livraison"
              description="Créez votre première zone ou synchronisez le référentiel Sénégal."
              action={
                <Button
                  onClick={() => {
                    setEditing(null);
                    setFormOpen(true);
                  }}
                >
                  <Plus className="size-4" /> Ajouter une zone
                </Button>
              }
            />
          ) : (
            <ShippingZonesTable
              zones={zones}
              onEdit={(z) => {
                setEditing(z);
                setFormOpen(true);
              }}
              onDelete={setDeleting}
            />
          )}
        </TabsContent>

        <TabsContent value="locations">
          <SenegalLocationsTab />
        </TabsContent>
      </Tabs>

      <ShippingZoneFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        zone={editing}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Supprimer cette zone de livraison ?"
        description={`La zone « ${deleting?.name ?? ''} » sera supprimée. Les commandes déjà enregistrées conservent leur tarif historique.`}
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
