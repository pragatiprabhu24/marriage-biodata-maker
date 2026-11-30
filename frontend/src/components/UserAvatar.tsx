import { useState } from 'react';
import type { SessionUser } from '@vivahcraft/shared';
import { userService } from '@/services/userService';

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? [parts[0]![0], parts[parts.length - 1]![0]] : [parts[0]?.[0]];
  return letters.join('').toUpperCase() || '?';
}

const SIZES = { sm: 'h-9 w-9 text-sm', md: 'h-12 w-12 text-base', lg: 'h-24 w-24 text-3xl' } as const;

/** Profile photo when the user has one, otherwise their initials. Decorative: callers provide the accessible name. */
export function UserAvatar({ user, size = 'sm' }: { user: Pick<SessionUser, 'name' | 'avatarVersion'>; size?: keyof typeof SIZES }) {
  const url = userService.avatarUrl(user);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showPhoto = url && failedUrl !== url;
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded-full border-2 border-gold/60 bg-wine font-display font-semibold text-gold-soft ${SIZES[size]}`} aria-hidden="true">
      {showPhoto ? <img src={url} alt="" className="h-full w-full object-cover" onError={() => setFailedUrl(url)} /> : initials(user.name)}
    </span>
  );
}
