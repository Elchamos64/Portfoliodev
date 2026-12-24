import Image from 'next/image';
import PageHeader from '@/components/PageHeader';
import Section from '@/components/Section';
import { RESUME_URL } from '@/lib/site';

const EXPERIENCE = [
  {
    role: 'Full-Stack Web Developer',
    company: 'DataThink.io',
    period: 'Sep 2025 — Present',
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
  { src: '/images/hobbies/family.jpeg', alt: 'Time with family' },
  { src: '/images/hobbies/soccer.jpeg', alt: 'Playing soccer' },
  { src: '/images/hobbies/beach.jpeg', alt: 'A day at the beach' },
  { src: '/images/hobbies/travel.jpeg', alt: 'Traveling' },
];

export default function About() {
  return (
    <div className="mx-auto max-w-3xl px-5 sm:px-6">
      <PageHeader title="About">
        <p>
          I&apos;m a software engineer who enjoys building full-stack web applications. I&apos;m
          currently a software engineer at{' '}
          <a
            href="https://datathink.io"
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
          >
            DataThink.io
          </a>
          .
        </p>
        <a
          href={RESUME_URL}
          download="Oscar_Ramos_Resume.pdf"
          className="mt-6 inline-block rounded-md border border-border px-4 py-2 text-sm text-foreground hover:border-foreground"
        >
          Download resume (PDF)
        </a>
      </PageHeader>

      <div className="space-y-16">
        <Section title="Experience">
          <ol className="space-y-10">
            {EXPERIENCE.map((job) => (
              <li key={job.company}>
                <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                  <h3 className="font-medium text-foreground">
                    {job.role} <span className="text-muted">· {job.company}</span>
                  </h3>
                  <p className="shrink-0 text-sm text-muted">{job.period}</p>
                </div>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted marker:text-border">
                  {job.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </Section>

        <Section title="Education">
          <h3 className="font-medium text-foreground">Brigham Young University–Idaho</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            B.S. in Software Engineering, minor in Web Development
          </p>
        </Section>

        <Section title="Skills">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
            {SKILLS.map(({ group, items }) => (
              <div key={group}>
                <h3 className="text-sm font-medium text-foreground">{group}</h3>
                <ul className="mt-2 space-y-1 text-sm text-muted">
                  {items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Outside of work">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {HOBBIES.map(({ src, alt }) => (
              <li
                key={src}
                className="relative aspect-square overflow-hidden rounded-md border border-border bg-surface-2"
              >
                <Image
                  src={src}
                  alt={alt}
                  fill
                  sizes="(max-width: 640px) 50vw, 180px"
                  className="object-cover"
                />
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </div>
  );
}
