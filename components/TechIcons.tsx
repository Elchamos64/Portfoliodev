import Tooltip from '@/components/Tooltip';
import { getTech } from '@/lib/tech';

/**
 * A technology's icon with a hover tooltip naming it.
 * Names without a known icon fall back to a small text label.
 */
export function TechIcon({ name, className = 'h-4 w-4' }: { name: string; className?: string }) {
  const tech = getTech(name);

  if (!tech) {
    return (
      <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted">{name}</span>
    );
  }

  const Icon = tech.icon;
  return (
    <Tooltip label={tech.label}>
      <Icon role="img" aria-label={tech.label} className={className} />
    </Tooltip>
  );
}

/** A row of technology icons, e.g. for a project's stack. */
export default function TechIcons({ names, className }: { names: string[]; className?: string }) {
  if (names.length === 0) return null;

  return (
    <ul className={`flex flex-wrap items-center gap-3 ${className ?? ''}`}>
      {names.map((name) => (
        <li key={name} className="flex text-muted hover:text-foreground">
          <TechIcon name={name} />
        </li>
      ))}
    </ul>
  );
}
