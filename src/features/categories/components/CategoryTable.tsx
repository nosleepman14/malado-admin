import { Pencil, Trash2 } from 'lucide-react';
import { RoleGate } from '@/components/shared';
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
import type { Category } from '../types';

interface CategoryTableProps {
  categories: Category[];
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
}

export function CategoryTable({
  categories,
  onEdit,
  onDelete,
}: CategoryTableProps) {
  return (
    <div className="luxe-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Catégorie</TableHead>
            <TableHead>Slug</TableHead>
            <TableHead>Ordre</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {categories.map((cat) => (
            <TableRow key={cat.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  {cat.imageUrl ? (
                    <img
                      src={cat.imageUrl}
                      alt={cat.nom}
                      className="size-10 rounded-lg object-cover bg-surface-2"
                    />
                  ) : (
                    <span className="grid size-10 place-items-center rounded-lg bg-surface-2 text-xs font-medium text-gold">
                      {cat.nom.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                  <div>
                    <p className="font-medium">{cat.nom}</p>
                    {cat.description && (
                      <p className="line-clamp-1 max-w-xs text-xs text-muted-foreground">
                        {cat.description}
                      </p>
                    )}
                  </div>
                </div>
              </TableCell>
              <TableCell className="font-mono text-xs text-muted-foreground">
                {cat.slug}
              </TableCell>
              <TableCell>{cat.position}</TableCell>
              <TableCell>
                {cat.isActive ? (
                  <Badge className="bg-emeraude/20 text-success border-emeraude/40">
                    Active
                  </Badge>
                ) : (
                  <Badge variant="outline">Inactive</Badge>
                )}
              </TableCell>
              <TableCell className="text-right">
                <div className="inline-flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onEdit(cat)}
                    aria-label={`Modifier ${cat.nom}`}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <RoleGate allow={['ADMIN']}>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onDelete(cat)}
                      aria-label={`Supprimer ${cat.nom}`}
                    >
                      <Trash2 className="size-4 text-danger" />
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
