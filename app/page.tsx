import Image from 'next/image';
import Link from 'next/link';
import GitHubContributionGraph from '@/components/GitHubContributionGraph';
import LocationTile from '@/components/LocationTile';
import ProjectLink from '@/components/motion/ProjectLink';
import TechIcons, { TechIcon } from '@/components/TechIcons';
import { bentoGrid, tile, tileLabel as label } from '@/lib/bento';
import { getContributionCalendar } from '@/lib/github';
import { getProjects } from '@/lib/projects';
import { EMAIL, RESUME_URL, SOCIAL_LINKS } from '@/lib/site';
import profile from '@/public/profile.jpeg';

// Pre-built and refreshed in the background, so visitors never wait on the database, GitHub or
// the weather API. Admin edits rebuild it right away (see lib/projects.ts).
export const revalidate = 600;

const STACK = [
  'Next.js',
  'React',
  'TypeScript',
  'Tailwind CSS',
  'MongoDB',
  'PostgreSQL',
  'Google Cloud',
  'Git',
];

export default async function Home() {
  const [projects, calendar] = await Promise.all([
    getProjects({ featured: true }),
    getContributionCalendar(),
  ]);

  return (
    <div className="mx-auto max-w-3xl px-5 pt-12 sm:px-6 sm:pt-16">
      <div className={`${bentoGrid} cascade`}>
        {/* Intro */}
        <section className={`${tile} sm:col-span-3`}>
          <Image
            src={profile}
            alt="Oscar Ramos"
            width={56}
            height={56}
            priority
            className="h-14 w-14 rounded-full object-cover object-[center_20%]"
          />
          <h1 className="mt-5 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Hi, I&apos;m Oscar
          </h1>
          <p className="mt-2 max-w-md leading-relaxed text-muted">
            Software engineer building full-stack web applications with React, Next.js, FastAPI and
            PostgreSQL.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-sm">
            {SOCIAL_LINKS.map(({ href, label: name, external }) => (
              <a
                key={name}
                href={href}
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="rounded-full border border-border bg-background px-3 py-1 text-foreground hover:border-foreground"
              >
                {name}
              </a>
            ))}
          </div>
        </section>

        {/* Where I am + resume share the top-right column */}
        <div className="flex flex-col gap-3">
          <LocationTile className={`${tile} flex-1`} />
          <a
            href={RESUME_URL}
            download="Oscar_Ramos_Resume.pdf"
            className={`${tile} group flex items-center justify-between gap-3 hover:border-foreground`}
          >
            <span className={label}>Resume</span>
            <span className="text-sm text-foreground">
              PDF{' '}
              <span className="nudge-down text-muted group-hover:text-foreground">↓</span>
            </span>
          </a>
        </div>

        {/* Currently */}
        <section className={`${tile} sm:col-span-2`}>
          <p className={`${label} flex items-center gap-2`}>
            <span className="pulse-dot h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
            Currently
          </p>
          <p className="mt-4 font-medium text-foreground">Full-Stack Web Developer</p>
          <p className="text-sm text-muted">DataThink · since Sep 2025</p>
          <Link href="/about" className="group mt-4 inline-block text-sm text-muted hover:text-foreground">
            More about me <span className="nudge-right">→</span>
          </Link>
        </section>

        {/* Stack */}
        <section className={`${tile} sm:col-span-2`}>
          <p className={label}>Stack</p>
          <ul className="mt-5 grid grid-cols-4 gap-4">
            {STACK.map((name) => (
              <li key={name} className="hop flex justify-center text-foreground">
                <TechIcon name={name} className="h-6 w-6" />
              </li>
            ))}
          </ul>
        </section>

        {/* GitHub */}
        {calendar && (
          <section className={`${tile} overflow-x-auto sm:col-span-4`}>
            <div className="min-w-[560px] sm:min-w-0">
              <GitHubContributionGraph calendar={calendar} />
            </div>
          </section>
        )}

        {/* Featured projects — an odd one out spans the full row */}
        {projects.map((p, i) => (
          <ProjectLink
            key={p._id}
            projectId={p._id}
            href={`/projects/${p._id}`}
            data-project={p._id}
            data-morph="tile"
            className={`${tile} group flex flex-col hover:border-foreground ${
              projects.length % 2 === 1 && i === projects.length - 1
                ? 'sm:col-span-4'
                : 'sm:col-span-2'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <span className={label}>Project</span>
              <span className="nudge-up-right text-muted group-hover:text-foreground">↗</span>
            </div>
            <h2 data-morph="title" className="mt-6 text-lg font-medium text-foreground">
              {p.title}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">{p.description}</p>
            <TechIcons names={p.technologies} className="mt-auto pt-5" />
          </ProjectLink>
        ))}

        {/* Contact */}
        <Link
          href="/contact"
          className="group flex flex-col gap-6 rounded-2xl bg-foreground p-5 text-background sm:col-span-4 sm:flex-row sm:items-end sm:justify-between sm:p-6"
        >
          <div>
            <span className="text-xs font-medium uppercase tracking-wider opacity-60">Contact</span>
            <p className="mt-3 text-xl font-medium">Want to work together?</p>
          </div>
          <p className="text-sm opacity-70 group-hover:opacity-100">
            Say hi <span className="nudge-right">→</span>{' '}
            <span className="underline underline-offset-4">{EMAIL}</span>
          </p>
        </Link>
      </div>

      {/* Open-Meteo's data license (CC BY 4.0) asks for credit. */}
      <p className="mt-3 text-right text-xs text-muted">
        Weather data by{' '}
        <a
          href="https://open-meteo.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-border underline-offset-2 hover:text-foreground"
        >
          Open-Meteo
        </a>
      </p>
    </div>
  );
}
