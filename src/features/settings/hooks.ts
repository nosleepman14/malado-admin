import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { extractApiError } from '@/lib/format';
import { queryKeys } from '@/lib/query-keys';
import { settingsApi } from './api';
import type { UpdateSettingsPayload } from './types';

export function useSettingsQuery() {
  return useQuery({
    queryKey: queryKeys.settings.admin,
    queryFn: () => settingsApi.getAdmin(),
  });
}

export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateSettingsPayload) => settingsApi.update(payload),
    onSuccess: (updated) => {
      qc.setQueryData(queryKeys.settings.admin, updated);
      qc.invalidateQueries({ queryKey: queryKeys.auditLogs.all });
      toast.success('Paramètres de la Maison enregistrés');
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}
