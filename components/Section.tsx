interface SectionProps {
  title: string;
  children: React.ReactNode;
  /** Optional right-aligned element next to the title, e.g. a "View all" link. */
  action?: React.ReactNode;
  className?: string;
}

export default function Section({ title, children, action, className }: SectionProps) {
  return (
    <section className={className}>
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h2 className="text-sm font-medium text-muted">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
