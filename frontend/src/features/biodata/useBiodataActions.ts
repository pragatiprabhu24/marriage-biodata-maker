import { useMutation, useQueryClient } from '@tanstack/react-query';
import { biodataKeys, biodataService } from '@/services/biodataService';

/** Duplicate / delete with cache refresh for every list, stats card and detail view. */
export function useBiodataActions() {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: biodataKeys.all });
  return {
    duplicate: useMutation({ mutationFn: biodataService.duplicate, onSuccess: refresh }),
    remove: useMutation({ mutationFn: biodataService.remove, onSuccess: refresh }),
  };
}
