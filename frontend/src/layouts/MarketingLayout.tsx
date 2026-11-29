import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Logo } from '@/components/Logo';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';

const NAV = [
  { to: '/templates', key: 'templates' },
  { to: '/languages', key: 'languages' },
  { to: '/pricing', key: 'pricing' },
  { to: '/faq', key: 'faq' },
] as const;

function Header() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors hover:text-wine ${isActive ? 'text-wine' : 'text-ink/80'}`;

  return (
    <header className="sticky top-0 z-40 border-b border-gold/20 bg-ivory/85 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          {NAV.map((n) => <NavLink key={n.to} to={n.to} className={linkClass}>{t(`nav.${n.key}`)}</NavLink>)}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <LanguageSwitcher />
          <Link to="/login" className="text-sm font-medium text-ink/80 hover:text-wine">{t('nav.login')}</Link>
          <Link to="/register" className="btn-primary !px-5 !py-2.5">{t('nav.register')}</Link>
        </div>
        <button
          type="button" className="rounded-full p-2 md:hidden" onClick={() => setOpen((o) => !o)}
          aria-expanded={open} aria-label={open ? t('nav.close') : t('nav.menu')}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-gold/20 md:hidden"
          >
            <div className="container-page flex flex-col gap-4 py-5">
              {NAV.map((n) => <NavLink key={n.to} to={n.to} className={linkClass}>{t(`nav.${n.key}`)}</NavLink>)}
              <LanguageSwitcher />
              <div className="flex gap-3">
                <Link to="/login" className="btn-secondary flex-1">{t('nav.login')}</Link>
                <Link to="/register" className="btn-primary flex-1">{t('nav.register')}</Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="mt-24 border-t border-gold/25 bg-cream">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-muted">{t('footer.about')}</p>
        </div>
        <nav aria-label={t('footer.product')}>
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-gold">{t('footer.product')}</p>
          <ul className="space-y-2 text-sm">
            {NAV.map((n) => <li key={n.to}><Link className="hover:text-wine" to={n.to}>{t(`nav.${n.key}`)}</Link></li>)}
          </ul>
        </nav>
        <nav aria-label={t('footer.company')}>
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-gold">{t('footer.company')}</p>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-wine" to="/privacy">{t('footer.privacy')}</Link></li>
            <li><Link className="hover:text-wine" to="/terms">{t('footer.terms')}</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-gold/20 py-5 text-center text-xs text-muted">
        {t('footer.rights', { year: new Date().getFullYear() })}
      </div>
    </footer>
  );
}

export function MarketingLayout() {
  const { pathname } = useLocation();
  const reduce = useReducedMotion();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <AnimatePresence mode="wait">
        <motion.main
          key={pathname}
          className="flex-1"
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <Outlet />
        </motion.main>
      </AnimatePresence>
      <Footer />
    </div>
  );
}
