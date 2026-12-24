import ContactForm from '@/components/ContactForm';
import PageHeader from '@/components/PageHeader';
import Section from '@/components/Section';
import { EMAIL, GITHUB_URL, GITHUB_USER, LINKEDIN_URL } from '@/lib/site';

const CHANNELS = [
  { label: 'Email', value: EMAIL, href: `mailto:${EMAIL}`, external: false },
  { label: 'GitHub', value: GITHUB_USER, href: GITHUB_URL, external: true },
  { label: 'LinkedIn', value: 'Oscar Ramos', href: LINKEDIN_URL, external: true },
];

export default function Contact() {
  return (
    <div className="mx-auto max-w-3xl px-5 sm:px-6">
      <PageHeader title="Contact">
        Have a question or want to work together? Send me a message and I&apos;ll get back to
        you.
      </PageHeader>

      <ContactForm />

      <Section title="Elsewhere" className="mt-16">
        <dl className="divide-y divide-border border-y border-border text-sm">
          {CHANNELS.map(({ label, value, href, external }) => (
            <div key={label} className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-muted">{label}</dt>
              <dd className="min-w-0 truncate">
                <a
                  href={href}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
                >
                  {value}
                </a>
              </dd>
            </div>
          ))}
        </dl>
      </Section>
    </div>
  );
}
