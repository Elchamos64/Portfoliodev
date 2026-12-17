'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FiSearch } from 'react-icons/fi';
import { EMAIL, GITHUB_URL, LINKEDIN_URL, RESUME_URL } from '@/lib/site';

interface Command {
  id: string;
  label: string;
  hint: string; // short description, right-aligned
  keywords: string; // extra match terms
  run: () => void;
}

function isEditable(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  return (
    el.tagName === 'INPUT' ||
    el.tagName === 'TEXTAREA' ||
    el.tagName === 'SELECT' ||
    el.isContentEditable
  );
}

export default function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const commands = useMemo<Command[]>(
    () => [
      { id: 'home', label: 'Home', hint: 'Go to', keywords: 'home main start', run: () => router.push('/') },
      { id: 'about', label: 'About', hint: 'Go to', keywords: 'about bio', run: () => router.push('/about') },
      { id: 'projects', label: 'Projects', hint: 'Go to', keywords: 'projects work portfolio', run: () => router.push('/projects') },
      { id: 'activity', label: 'Activity', hint: 'Go to', keywords: 'activity github commits graph', run: () => router.push('/activity') },
      { id: 'contact', label: 'Contact', hint: 'Go to', keywords: 'contact message form', run: () => router.push('/contact') },
      {
        id: 'theme',
        label: 'Toggle theme',
        hint: 'Light / dark',
        keywords: 'theme dark light mode toggle',
        run: () => {
          const next = !document.documentElement.classList.contains('dark');
          document.documentElement.classList.toggle('dark', next);
          localStorage.setItem('theme', next ? 'dark' : 'light');
        },
      },
      {
        id: 'resume',
        label: 'Resume',
        hint: 'PDF',
        keywords: 'resume cv pdf download',
        run: () => window.open(RESUME_URL, '_blank'),
      },
      {
        id: 'github',
        label: 'GitHub',
        hint: 'Open',
        keywords: 'github code repos',
        run: () => window.open(GITHUB_URL, '_blank'),
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        hint: 'Open',
        keywords: 'linkedin social',
        run: () => window.open(LINKEDIN_URL, '_blank'),
      },
      {
        id: 'admin',
        label: 'Admin',
        hint: 'Dashboard',
        keywords: 'admin dashboard login sign in manage edit messages',
        run: () => router.push('/admin'),
      },
      {
        id: 'email',
        label: 'Email',
        hint: 'Send',
        keywords: 'email mail contact',
        run: () => {
          window.location.href = `mailto:${EMAIL}`;
        },
      },
    ],
    [router]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) => c.label.toLowerCase().includes(q) || c.keywords.includes(q) || c.hint.toLowerCase().includes(q)
    );
  }, [commands, query]);

  // Global shortcuts: ⌘K / Ctrl+K toggles; "/" opens (outside inputs); Esc closes.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === '/' && !open && !isEditable(e.target)) {
        e.preventDefault();
        setOpen(true);
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    const onOpenEvent = () => setOpen(true);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('open-cmdk', onOpenEvent);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('open-cmdk', onOpenEvent);
    };
  }, [open]);

  // Reset + focus + scroll-lock on open.
  useEffect(() => {
    if (open) {
      setQuery('');
      setSelected(0);
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      // focus after paint
      requestAnimationFrame(() => inputRef.current?.focus());
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [open]);

  useEffect(() => setSelected(0), [query]);

  // Keep the selected row in view.
  useEffect(() => {
    listRef.current
      ?.querySelector('[data-selected="true"]')
      ?.scrollIntoView({ block: 'nearest' });
  }, [selected]);

  const runCommand = (cmd: Command) => {
    setOpen(false);
    cmd.run();
  };

  const onInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelected((s) => Math.min(s + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelected((s) => Math.max(s - 1, 0));
    } else if (e.key === 'Enter' && filtered[selected]) {
      e.preventDefault();
      runCommand(filtered[selected]);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center bg-black/40 px-4 pt-[15vh]"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-lg border border-border bg-background shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <FiSearch className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKeyDown}
            placeholder="Search or jump to…"
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted focus:outline-none"
            aria-label="Command input"
          />
        </div>

        <ul ref={listRef} className="max-h-72 overflow-y-auto p-1.5 text-sm" role="listbox">
          {filtered.length === 0 && (
            <li className="px-3 py-2.5 text-muted">No results for &ldquo;{query}&rdquo;</li>
          )}
          {filtered.map((cmd, i) => (
            <li key={cmd.id} role="option" aria-selected={i === selected}>
              <button
                type="button"
                data-selected={i === selected}
                onClick={() => runCommand(cmd)}
                onMouseEnter={() => setSelected(i)}
                className={`flex w-full items-baseline justify-between gap-4 rounded-md px-3 py-2 text-left ${
                  i === selected ? 'bg-surface-2 text-foreground' : 'text-foreground'
                }`}
              >
                <span className="truncate">{cmd.label}</span>
                <span className="shrink-0 text-xs text-muted">{cmd.hint}</span>
              </button>
            </li>
          ))}
        </ul>

        <div className="border-t border-border px-4 py-2 text-xs text-muted">
          ↑↓ navigate · ↵ select · esc close
        </div>
      </div>
    </div>
  );
}
