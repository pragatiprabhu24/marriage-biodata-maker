import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { SessionUser } from '@vivahcraft/shared';
import { authService } from '@/services/authService';
import { useLanguageStore } from '@/stores/languageStore';

export const SESSION_KEY = ['session'] as const;

/**
 * The single source of auth state: the server session behind the HTTP-only cookie.
 * Nothing about the session is stored in localStorage.
 */
export function useSession() {
  const query = useQuery({ queryKey: SESSION_KEY, queryFn: authService.me, staleTime: 5 * 60_000, retry: false });
  const user = query.data ?? null;
  let status: 'loading' | 'authenticated' | 'unauthenticated' | 'error' = 'unauthenticated';
  if (query.isPending) status = 'loading';
  else if (user) status = 'authenticated';
  else if (query.isError) status = 'error';
  return { user, status, error: query.error, refetch: query.refetch };
}

/** Update the cached session after login, logout or a profile change, so every screen re-renders at once. */
export function useSessionActions() {
  const queryClient = useQueryClient();
  const setLanguage = useLanguageStore((s) => s.setLanguage);

  const signedIn = useCallback(
    (user: SessionUser) => {
      queryClient.setQueryData(SESSION_KEY, user);
      if (user.preferredUiLanguage) setLanguage(user.preferredUiLanguage);
    },
    [queryClient, setLanguage],
  );

  const updated = useCallback((user: SessionUser) => queryClient.setQueryData(SESSION_KEY, user), [queryClient]);

  const signedOut = useCallback(() => {
    // Drop every cached private query (biodata, billing…) before marking the session empty.
    queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== SESSION_KEY[0] });
    queryClient.setQueryData(SESSION_KEY, null);
  }, [queryClient]);

  return { signedIn, updated, signedOut };
}
