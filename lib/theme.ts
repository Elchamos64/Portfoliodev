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

/** Switches the theme now and remembers it, if the browser allows storage. */
export function setTheme(dark: boolean) {
  document.documentElement.classList.toggle('dark', dark);
  try {
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  } catch {
    // Storage is blocked (e.g. some private windows): the theme still applies to this page.
  }
}
