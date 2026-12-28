'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { FiMenu, FiMoon, FiSun, FiX } from 'react-icons/fi';
import { useIsAdmin } from '@/components/admin/useIsAdmin';
import { setTheme } from '@/lib/theme';

const NAV_LINKS = [
  { href: '/about', label: 'About' },
  { href: '/projects', label: 'Projects' },
  { href: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const pathname = usePathname();
  const isAdmin = useIsAdmin();
  const links = isAdmin ? [...NAV_LINKS, { href: '/admin/dashboard', label: 'Admin' }] : NAV_LINKS;
  const [darkMode, setDarkMode] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // The pre-paint script in the layout already set the class; sync state and
  // track changes from anywhere (e.g. the command palette's theme toggle).
  useEffect(() => {
    const sync = () =>
      setDarkMode(document.documentElement.classList.contains('dark'));
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  // Close the mobile menu on navigation.
  useEffect(() => setMobileOpen(false), [pathname]);

  // The observer above updates the icon once the theme has switched.
  const toggleDarkMode = (e: MouseEvent<HTMLButtonElement>) =>
    setTheme(!document.documentElement.classList.contains('dark'), e.currentTarget);

  // Put the selector behind the current page's link. Runs again when the links change size
  // (font loaded, Admin link appeared, window widened).
  const linksRef = useRef<HTMLDivElement>(null);
  const selectorRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const list = linksRef.current;
    const selector = selectorRef.current;
    if (!list || !selector) return;
    const place = () => {
      const current = list.querySelector<HTMLElement>('[aria-current="page"]');
      if (!current?.offsetWidth) {
        selector.style.opacity = '0';
        return;
      }
      // Only slide from another link; coming from a page without one, just fade in.
      selector.style.transition = selector.style.opacity === '1' ? '' : 'opacity 0.2s';
      selector.style.opacity = '1';
      selector.style.width = `${current.offsetWidth}px`;
      selector.style.transform = `translateX(${current.offsetLeft}px)`;
    };
    const observer = new ResizeObserver(place);
    observer.observe(list);
    return () => observer.disconnect();
  }, [pathname]);

  const isActive = (href: string) => pathname?.startsWith(href);

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-5 sm:px-6">
        <Link href="/" className="font-medium text-foreground">
          Oscar Ramos
        </Link>

        <div className="flex items-center gap-3">
          <div ref={linksRef} className="relative hidden items-center gap-1 text-sm sm:flex">
            <span
              ref={selectorRef}
              aria-hidden="true"
              className="nav-selector absolute inset-y-0 left-0 rounded-full bg-surface-2 opacity-0 dark:bg-border"
            />
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? 'page' : undefined}
                className={`relative rounded-full px-3 py-1.5 ${
                  isActive(link.href)
                    ? 'text-foreground'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={toggleDarkMode}
              className="-mr-1 p-1.5 text-muted hover:text-foreground"
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? <FiSun className="h-4 w-4" /> : <FiMoon className="h-4 w-4" />}
            </button>
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="p-1.5 text-muted hover:text-foreground sm:hidden"
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border sm:hidden">
          <div className="pop-in mx-auto flex max-w-3xl flex-col gap-1 px-2 py-2 text-sm">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? 'page' : undefined}
                className={`rounded-lg px-3 py-2.5 ${
                  isActive(link.href)
                    ? 'bg-surface-2 text-foreground dark:bg-border'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
