import { themeScript } from '@/lib/theme';

// Matches the site's card style, but carries its own CSS (colors copied from globals.css) because
// it's shown when the normal page, and possibly its styles and scripts, couldn't load.
const css = `
.crash{--bg:#fff;--card:#fafafa;--text:#18181b;--muted:#6b6b76;--line:#e6e6ea;box-sizing:border-box;min-height:100vh;padding:64px 20px;background:var(--bg);color:var(--text);font:16px/1.6 ui-sans-serif,system-ui,sans-serif}
.dark .crash{--bg:#222733;--card:#272d3a;--text:#e8e8ec;--muted:#9aa0b3;--line:#353c4c}
.crash section{max-width:672px;margin:0 auto;padding:24px;border:1px solid var(--line);border-radius:16px;background:var(--card)}
.crash h1{margin:16px 0 8px;font-size:28px;font-weight:600;letter-spacing:-.02em;line-height:1.2}
.crash p{margin:0;color:var(--muted)}
.crash .label{font-size:12px;font-weight:500;letter-spacing:.05em;text-transform:uppercase}
.crash nav{display:flex;gap:12px;margin-top:24px;font-size:14px}
.crash a{padding:7px 16px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--text);text-decoration:none}
.crash a.primary{border-color:var(--text);background:var(--text);color:var(--bg);font-weight:500}
body{margin:0}
`;

/** Plain links on purpose, so both buttons work even if no JavaScript loaded. */
export default function CrashPage() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <main className="crash">
        <section>
          <p className="label">Error</p>
          <h1>This page didn&apos;t load</h1>
          <p>Something went wrong on our side. It&apos;s usually temporary, so please try again in a minute.</p>
          <nav>
            {/* An empty href reloads the current address. */}
            <a href="" className="primary">
              Try again
            </a>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/">Back home</a>
          </nav>
        </section>
      </main>
    </>
  );
}
