import { forwardRef, useEffect, useId, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, ChevronDown, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export interface SelectOption { value: string; label: string }

interface Props {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  options: SelectOption[];
  /** Shown when nothing is chosen. With `allowClear`, also offered as the first row to clear the choice. */
  placeholder?: string;
  allowClear?: boolean;
  invalid?: boolean;
  describedBy?: string;
  /** Lists longer than this get a search box. */
  searchFrom?: number;
}

/**
 * Dropdown with a styled list instead of the browser's native menu. Follows the ARIA
 * select-only combobox pattern: arrow keys, Home/End, Enter, Escape and type-ahead all work.
 */
export const Select = forwardRef<HTMLButtonElement, Props>(function Select(
  { id, value, onChange, onBlur, options, placeholder, allowClear = false, invalid, describedBy, searchFrom = 10 },
  ref,
) {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const typeahead = useRef({ text: '', at: 0 });
  useImperativeHandle(ref, () => buttonRef.current!);

  const [open, setOpen] = useState(false);
  const [upward, setUpward] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const searchable = options.length > searchFrom;
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = q ? options.filter((o) => o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q)) : options;
    return allowClear && !q && placeholder ? [{ value: '', label: placeholder }, ...matches] : matches;
  }, [options, query, allowClear, placeholder]);
  const selected = options.find((o) => o.value === value);

  const show = () => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (rect) {
      const below = window.innerHeight - rect.bottom;
      setUpward(below < 300 && rect.top > below);
    }
    setQuery('');
    setOpen(true);
  };
  const close = (focusButton = true) => {
    setOpen(false);
    if (focusButton) buttonRef.current?.focus();
  };
  const choose = (v: string) => {
    onChange(v);
    close();
  };

  // On open: highlight the current choice and move focus into the panel.
  useEffect(() => {
    if (!open) return;
    const index = rows.findIndex((r) => r.value === value);
    setActive(index >= 0 ? index : 0);
    requestAnimationFrame(() => (searchable ? searchRef.current : listRef.current)?.focus({ preventScroll: true }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => { if (query) setActive(0); }, [query]);

  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) { close(false); onBlur?.(); }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const onButtonKey = (e: React.KeyboardEvent) => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
      e.preventDefault();
      show();
    }
  };

  const onPanelKey = (e: React.KeyboardEvent) => {
    const last = rows.length - 1;
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); setActive((i) => Math.min(last, i + 1)); return;
      case 'ArrowUp': e.preventDefault(); setActive((i) => Math.max(0, i - 1)); return;
      case 'Home': e.preventDefault(); setActive(0); return;
      case 'End': e.preventDefault(); setActive(last); return;
      case 'Enter': e.preventDefault(); if (rows[active]) choose(rows[active].value); return;
      case 'Escape': e.preventDefault(); close(); return;
      case 'Tab': close(false); onBlur?.(); return;
      default:
        // Type-ahead when there is no search box: jump to the first option starting with the typed text.
        if (!searchable && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const now = Date.now();
          const ta = typeahead.current;
          ta.text = now - ta.at > 700 ? e.key.toLowerCase() : ta.text + e.key.toLowerCase();
          ta.at = now;
          const hit = rows.findIndex((r) => r.value !== '' && r.label.toLowerCase().startsWith(ta.text));
          if (hit >= 0) setActive(hit);
        }
    }
  };

  const optionId = (i: number) => `${listId}-opt-${i}`;
  const activeDescendant = open && rows[active] ? optionId(active) : undefined;

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef} id={id} type="button"
        role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? listId : undefined}
        aria-invalid={invalid || undefined} aria-describedby={describedBy}
        onClick={() => (open ? close() : show())} onKeyDown={onButtonKey} onBlur={() => { if (!open) onBlur?.(); }}
        className={`input flex items-center justify-between gap-2 text-left transition-shadow ${open ? 'border-wine ring-2 ring-wine/15' : 'hover:border-wine/40'} ${invalid ? 'border-wine' : ''}`}
      >
        <span className={`truncate ${selected ? 'text-ink' : 'text-muted/70'}`}>{selected?.label ?? placeholder ?? t('editor.select')}</span>
        <ChevronDown size={16} aria-hidden="true" className={`shrink-0 text-muted transition-transform duration-200 ${open ? 'rotate-180 text-wine' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: upward ? 6 : -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, y: upward ? 6 : -6, scale: 0.98 }}
            transition={{ duration: 0.14, ease: 'easeOut' }}
            style={{ transformOrigin: upward ? 'bottom' : 'top' }}
            className={`absolute inset-x-0 z-30 min-w-[12rem] overflow-hidden rounded-2xl border border-gold/30 bg-white shadow-soft ${upward ? 'bottom-full mb-2' : 'top-full mt-2'}`}
            onKeyDown={onPanelKey}
          >
            {searchable && (
              <div className="flex items-center gap-2 border-b border-gold/20 px-3">
                <Search size={15} className="shrink-0 text-muted" aria-hidden="true" />
                <input
                  ref={searchRef} type="text" value={query} onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('editor.search')} aria-label={t('editor.search')}
                  role="combobox" aria-expanded="true" aria-controls={listId} aria-activedescendant={activeDescendant} aria-autocomplete="list"
                  className="w-full bg-transparent py-2.5 text-sm outline-none placeholder:text-muted/70"
                />
              </div>
            )}
            <ul
              ref={listRef} id={listId} role="listbox" tabIndex={-1} aria-activedescendant={searchable ? undefined : activeDescendant}
              className="max-h-64 overflow-y-auto overscroll-contain p-1.5 outline-none"
            >
              {rows.length === 0 && <li className="px-3 py-2.5 text-sm text-muted">{t('editor.noResults')}</li>}
              {rows.map((o, i) => {
                const isSelected = o.value === value && (o.value !== '' || !selected);
                const isClear = allowClear && o.value === '';
                return (
                  <li
                    key={o.value || '__clear'} id={optionId(i)} data-index={i} role="option" aria-selected={isSelected}
                    onMouseMove={() => setActive(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => choose(o.value)}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${i === active ? 'bg-wine-soft' : ''} ${isSelected ? 'font-semibold text-wine' : isClear ? 'text-muted' : 'text-ink'}`}
                  >
                    <span className="truncate">{o.label}</span>
                    {isSelected && !isClear && <Check size={15} className="shrink-0" aria-hidden="true" />}
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});
