interface PageHeaderProps {
  title: string;
  children?: React.ReactNode;
}

export default function PageHeader({ title, children }: PageHeaderProps) {
  return (
    <header className="pt-16 pb-12 sm:pt-20">
      <h1 className="text-3xl font-semibold tracking-tight text-foreground">{title}</h1>
      {children && <div className="mt-3 max-w-xl leading-relaxed text-muted">{children}</div>}
    </header>
  );
}
