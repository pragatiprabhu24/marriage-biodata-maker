import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import { ChevronDown, CreditCard, FileText, LayoutDashboard, LifeBuoy, LogOut, Settings, type LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { SessionUser } from '@vivahcraft/shared';
import { UserAvatar } from '@/components/UserAvatar';
import { authService } from '@/services/authService';
import { useSessionActions } from '@/features/auth/useSession';
import { BILLING_ENABLED } from '@/config/features';

interface Item { key: string; to?: string; Icon: LucideIcon; match?: (path: string) => boolean }

const ITEMS: Item[] = [
  { key: 'dashboard', to: '/dashboard', Icon: LayoutDashboard },
  { key: 'biodata', to: '/biodata', Icon: FileText, match: (p) => p.startsWith('/biodata') },
  { key: 'settings', to: '/account/settings', Icon: Settings },
  ...(BILLING_ENABLED ? [{ key: 'billing', to: '/account/billing', Icon: CreditCard }] : []),
  { key: 'help', to: '/faq', Icon: LifeBuoy },
  { key: 'logout', Icon: LogOut },
];

/** Avatar button + account menu (WAI-ARIA menu button pattern). */
export function ProfileMenu({ user }: { user: SessionUser }) {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { signedOut } = useSessionActions();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const menuId = useId();

  const logout = useMutation({
    mutationFn: authService.logout,
    onSettled: () => {
      signedOut();
      navigate('/');
    },
  });

  const close = (returnFocus = true) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    itemRefs.current[0]?.focus();
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
    };
  }, [open]);

  useEffect(() => setOpen(false), [pathname]);

  const onMenuKeyDown = (e: KeyboardEvent) => {
    const items = itemRefs.current.filter((el): el is HTMLButtonElement => Boolean(el));
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    const focusAt = (i: number) => items[(i + items.length) % items.length]?.focus();
    if (e.key === 'ArrowDown') { e.preventDefault(); focusAt(index + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); focusAt(index - 1); }
    else if (e.key === 'Home') { e.preventDefault(); focusAt(0); }
    else if (e.key === 'End') { e.preventDefault(); focusAt(items.length - 1); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'Tab') close(false);
  };

  const select = (item: Item) => {
    if (item.to) {
      setOpen(false);
      navigate(item.to);
    } else {
      logout.mutate();
    }
  };

  return (
    <div className="relative" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); setOpen(true); } }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={t('menu.open', { name: user.name })}
        className="flex items-center gap-1.5 rounded-full p-0.5 pr-1.5 transition-colors hover:bg-wine-soft"
      >
        <UserAvatar user={user} />
        <ChevronDown size={14} aria-hidden="true" className={`text-wine transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={menuId}
            role="menu"
            aria-label={t('menu.label')}
            onKeyDown={onMenuKeyDown}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: -6 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            style={{ transformOrigin: 'top right' }}
            className="absolute right-0 z-50 mt-2 w-[min(19rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-gold/30 bg-ivory shadow-soft"
          >
            <div className="flex items-center gap-3 border-b border-gold/20 bg-cream/70 p-4">
              <UserAvatar user={user} size="md" />
              <div className="min-w-0">
                <p className="truncate font-semibold">{user.name}</p>
                <p className="truncate text-xs text-muted">{user.email}</p>
                <span className="mt-1 inline-block rounded-full bg-gold-soft px-2 py-0.5 text-[11px] font-semibold text-ink">
                  {t('menu.plan', { plan: t(`price.${user.plan}.name`) })}
                </span>
              </div>
            </div>
            <div className="p-1.5">
              {ITEMS.map((item, i) => {
                const active = item.to ? (item.match ? item.match(pathname) : pathname === item.to) : false;
                const isLogout = !item.to;
                return (
                  <div key={item.key}>
                    {isLogout && <div className="my-1 h-px bg-gold/20" role="separator" />}
                    <button
                      ref={(el) => { itemRefs.current[i] = el; }}
                      type="button"
                      role="menuitem"
                      tabIndex={-1}
                      aria-current={active ? 'page' : undefined}
                      disabled={isLogout && logout.isPending}
                      onClick={() => select(item)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm outline-none transition-colors focus-visible:bg-wine-soft hover:bg-wine-soft ${
                        active ? 'bg-wine-soft font-semibold text-wine' : isLogout ? 'text-wine' : 'text-ink'
                      }`}
                    >
                      <item.Icon size={17} aria-hidden="true" className={active || isLogout ? 'text-wine' : 'text-gold'} />
                      {isLogout && logout.isPending ? t('menu.loggingOut') : t(`menu.${item.key}`)}
                    </button>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
