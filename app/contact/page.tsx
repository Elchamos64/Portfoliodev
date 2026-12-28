import type { IconType } from 'react-icons';
import { FiFileText, FiGithub, FiLinkedin } from 'react-icons/fi';
import ContactForm from '@/components/ContactForm';
import CopyEmail from '@/components/CopyEmail';
import LocalTime from '@/components/LocalTime';
import RevealWords from '@/components/motion/RevealWords';
import { bentoGrid, tile, tileLabel } from '@/lib/bento';
import { EMAIL, GITHUB_URL, LINKEDIN_URL, LOCATION, RESUME_URL } from '@/lib/site';

const LINKS: { label: string; href: string; icon: IconType }[] = [
  { label: 'GitHub', href: GITHUB_URL, icon: FiGithub },
  { label: 'LinkedIn', href: LINKEDIN_URL, icon: FiLinkedin },
  { label: 'Resume', href: RESUME_URL, icon: FiFileText },
];

export default function Contact() {
  return (
    <div className="mx-auto max-w-3xl px-5 pt-12 sm:px-6 sm:pt-16">
      <div className={bentoGrid}>
        {/* Intro */}
        <section className={`${tile} sm:col-span-3`}>
          <p className={tileLabel}>Contact</p>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            <RevealWords text="Let's talk" />
          </h1>
          <p className="mt-2 max-w-md leading-relaxed text-muted">
            <RevealWords
              start={2}
              text="Have a question or want to work together? Send me a message and I'll get back to you."
            />
          </p>
        </section>

        {/* My time, so people know whether I'm likely awake */}
        <section className={`${tile} flex flex-col justify-between gap-4`}>
          <p className={tileLabel}>My time</p>
          <LocalTime timeZone={LOCATION.timeZone} />
          <p className="text-sm text-foreground">{LOCATION.city}</p>
        </section>

        {/* Form */}
        <section className={`${tile} sm:col-span-3`}>
          <h2 className={`${tileLabel} mb-5`}>Send a message</h2>
          <ContactForm />
        </section>

        {/* Elsewhere: a row on phones, stacked next to the form on wider screens */}
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-1">
          {LINKS.map(({ label, href, icon: Icon }) => (
            <li key={label} className="grid">
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={`${tile} group flex flex-col justify-between gap-6 px-3 hover:border-foreground sm:px-6`}
              >
                <span className="flex items-start justify-between">
                  <Icon className="h-5 w-5 text-foreground" aria-hidden="true" />
                  <span
                    className="nudge-up-right text-muted group-hover:text-foreground"
                    aria-hidden="true"
                  >
                    ↗
                  </span>
                </span>
                <span className="text-sm font-medium text-foreground">{label}</span>
              </a>
            </li>
          ))}
        </ul>

        {/* Email */}
        <section className="flex flex-col gap-6 rounded-2xl bg-foreground p-5 text-background sm:col-span-4 sm:flex-row sm:items-end sm:justify-between sm:p-6">
          <div className="min-w-0">
            <h2 className="text-xs font-medium uppercase tracking-wider opacity-60">
              Prefer email?
            </h2>
            <a
              href={`mailto:${EMAIL}`}
              className="mt-3 inline-block text-base font-medium min-[380px]:text-lg underline-offset-4 hover:underline sm:text-xl"
            >
              {EMAIL}
            </a>
          </div>
          <CopyEmail />
        </section>
      </div>
    </div>
  );
}
