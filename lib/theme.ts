import { animateChange } from '@/lib/motion';

// Apply the saved/preferred theme before first paint to avoid a flash.
// An optional ?theme=dark|light query param wins (and is persisted).
export const themeScript = `
(function () {
  try {
    var q = new URLSearchParams(window.location.search).get('theme');
    if (q === 'dark' || q === 'light') {
      localStorage.setItem('theme', q);
    }
    var t = localStorage.getItem('theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (t === 'dark' || (!t && prefersDark)) {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`;

/**
 * Switches the theme and remembers it, if the browser allows storage. The new theme spreads out in
 * a circle from `from` (the button that was clicked), or from the middle of the screen.
 */
export function setTheme(dark: boolean, from?: Element) {
  const root = document.documentElement;
  const transition = animateChange('theme', () => {
    root.classList.toggle('dark', dark);
  });

  transition?.ready.then(
    () => {
      const box = from?.getBoundingClientRect();
      const x = box ? box.left + box.width / 2 : window.innerWidth / 2;
      const y = box ? box.top + box.height / 2 : window.innerHeight / 2;
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );
      root.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        {
          duration: 500,
          easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
          pseudoElement: '::view-transition-new(root)',
        }
      );
    },
    () => {} // skipped: the theme has still switched
  );

  try {
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  } catch {
    // Storage is blocked (e.g. some private windows): the theme still applies to this page.
  }
}
