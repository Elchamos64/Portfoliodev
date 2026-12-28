import Image from 'next/image';
import { bentoGrid, tile, tileLabel } from '@/lib/bento';
import { RESUME_URL } from '@/lib/site';
import beach from '@/public/images/hobbies/beach.jpeg';
import family from '@/public/images/hobbies/family.jpeg';
import soccer from '@/public/images/hobbies/soccer.jpeg';
import travel from '@/public/images/hobbies/travel.jpeg';

const EXPERIENCE = [
  {
    role: 'Full-Stack Web Developer',
    company: 'DataThink',
    period: 'Sep 2025 — Present',
    current: true,
    points: [
      'Built and maintain a full-stack order management platform using React, Python (FastAPI), and PostgreSQL',
      'Monitor and maintain production systems, rapidly deploying fixes and updates to improve performance',
      'Streamline ordering and patient management workflows',
      'Practice Agile development through bi-weekly sprint planning, weekly stand-ups, and regular code reviews',
    ],
  },
  {
    role: 'Frontend Web Developer',
    company: 'Vorp Energy',
    period: 'May 2025 — Sep 2025',
    points: [
      'Maintain and update WordPress website content, including WooCommerce product pages',
      'Build and style new pages using WordPress and Visual Composer based on Canva design mockups',
      'Ensure all site updates are responsive and visually aligned with brand guidelines',
      'Collaborate with the Marketing Manager to prioritize and execute web content updates',
    ],
  },
];

const SKILLS = [
  {
    group: 'Frontend',
    items: ['React & Next.js', 'TypeScript', 'Tailwind CSS', 'Responsive design'],
  },
  { group: 'Backend', items: ['Node.js', 'MongoDB', 'REST APIs', 'Database design'] },
];

const HOBBIES = [
  { src: family, alt: 'Time with family' },
  { src: soccer, alt: 'Playing soccer' },
  { src: beach, alt: 'A day at the beach' },
  { src: travel, alt: 'Traveling' },
];

export default function About() {
  return (
    <div className="mx-auto max-w-3xl px-5 pt-12 sm:px-6 sm:pt-16">
      <div className={`${bentoGrid} scroll-reveal`}>
        {/* Intro */}
        <section className={`${tile} sm:col-span-3`}>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            About
          </h1>
          <p className="mt-3 max-w-lg leading-relaxed text-muted">
            I&apos;m a software engineer who enjoys building full-stack web applications. I&apos;m
            currently a software engineer at{' '}
            <a
              href="https://datathink.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
            >
              DataThink
            </a>
            .
          </p>
        </section>

        {/* Resume */}
        <a
          href={RESUME_URL}
          download="Oscar_Ramos_Resume.pdf"
          className={`${tile} group flex items-center justify-between gap-3 hover:border-foreground sm:flex-col sm:items-start`}
        >
          <span className={tileLabel}>Resume</span>
          <span className="text-sm text-foreground">
            Download PDF{' '}
            <span className="nudge-down text-muted group-hover:text-foreground">↓</span>
          </span>
        </a>

        {/* Experience */}
        <section className={`${tile} sm:col-span-4`}>
          <p className={tileLabel}>Experience</p>
          <ol className="mt-5 divide-y divide-border">
            {EXPERIENCE.map((job) => (
              <li key={job.company} className="py-6 first:pt-0 last:pb-0">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                  <h2 className="font-medium text-foreground">
                    {job.role} <span className="text-muted">· {job.company}</span>
                  </h2>
                  <p className="flex shrink-0 items-center gap-2 text-sm text-muted">
                    {job.current && (
                      <span
                        className="pulse-dot h-2 w-2 rounded-full bg-emerald-500"
                        aria-hidden="true"
                      />
                    )}
                    {job.period}
                  </p>
                </div>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted marker:text-border">
                  {job.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>

        {/* Education */}
        <section className={`${tile} sm:col-span-2`}>
          <p className={tileLabel}>Education</p>
          <h2 className="mt-4 font-medium text-foreground">Brigham Young University–Idaho</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            B.S. in Software Engineering
            <br />
            Minor in Web Development
          </p>
        </section>

        {/* Skills */}
        <section className={`${tile} sm:col-span-2`}>
          <p className={tileLabel}>Skills</p>
          <div className="mt-4 grid grid-cols-2 gap-4">
            {SKILLS.map(({ group, items }) => (
              <div key={group}>
                <h2 className="text-sm font-medium text-foreground">{group}</h2>
                <ul className="mt-2 space-y-1 text-sm text-muted">
                  {items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Outside of work */}
        <section className={`${tile} sm:col-span-4`}>
          <p className={tileLabel}>Outside of work</p>
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {HOBBIES.map(({ src, alt }) => (
              <li
                key={alt}
                className="relative aspect-square overflow-hidden rounded-xl bg-surface-2"
              >
                <Image
                  src={src}
                  alt={alt}
                  fill
                  placeholder="blur"
                  sizes="(max-width: 640px) 45vw, 160px"
                  className="object-cover"
                />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
