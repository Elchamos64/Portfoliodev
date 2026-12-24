import type { IconType } from 'react-icons';
import { FaAws } from 'react-icons/fa';
import { RiOpenaiFill } from 'react-icons/ri';
import {
  SiAngular,
  SiCss,
  SiDjango,
  SiDocker,
  SiExpress,
  SiFastapi,
  SiFigma,
  SiFirebase,
  SiFlask,
  SiGit,
  SiGithub,
  SiGooglecloud,
  SiGooglegemini,
  SiGraphql,
  SiHtml5,
  SiJavascript,
  SiMongodb,
  SiMongoose,
  SiMysql,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiPrisma,
  SiPython,
  SiReact,
  SiRedis,
  SiRedux,
  SiSass,
  SiStripe,
  SiSupabase,
  SiSvelte,
  SiTailwindcss,
  SiTypescript,
  SiVercel,
  SiVite,
  SiVuedotjs,
  SiWoocommerce,
  SiWordpress,
} from 'react-icons/si';

export interface Tech {
  label: string;
  icon: IconType;
}

// Each entry lists the spellings it should match once normalized
// (lowercase, letters/digits only), so "Next JS", "next.js" and "NextJS" all hit.
const TECHS: (Tech & { aliases: string[] })[] = [
  { label: 'Next.js', icon: SiNextdotjs, aliases: ['next', 'nextjs'] },
  { label: 'React', icon: SiReact, aliases: ['react', 'reactjs'] },
  { label: 'TypeScript', icon: SiTypescript, aliases: ['typescript', 'ts'] },
  { label: 'JavaScript', icon: SiJavascript, aliases: ['javascript', 'js'] },
  { label: 'Tailwind CSS', icon: SiTailwindcss, aliases: ['tailwind', 'tailwindcss'] },
  { label: 'HTML', icon: SiHtml5, aliases: ['html', 'html5'] },
  { label: 'CSS', icon: SiCss, aliases: ['css', 'css3'] },
  { label: 'Sass', icon: SiSass, aliases: ['sass', 'scss'] },
  { label: 'Vue', icon: SiVuedotjs, aliases: ['vue', 'vuejs'] },
  { label: 'Angular', icon: SiAngular, aliases: ['angular', 'angularjs'] },
  { label: 'Svelte', icon: SiSvelte, aliases: ['svelte', 'sveltekit'] },
  { label: 'Redux', icon: SiRedux, aliases: ['redux'] },
  { label: 'Vite', icon: SiVite, aliases: ['vite'] },
  { label: 'Node.js', icon: SiNodedotjs, aliases: ['node', 'nodejs'] },
  { label: 'Express', icon: SiExpress, aliases: ['express', 'expressjs'] },
  { label: 'Python', icon: SiPython, aliases: ['python'] },
  { label: 'FastAPI', icon: SiFastapi, aliases: ['fastapi'] },
  { label: 'Django', icon: SiDjango, aliases: ['django'] },
  { label: 'Flask', icon: SiFlask, aliases: ['flask'] },
  { label: 'GraphQL', icon: SiGraphql, aliases: ['graphql'] },
  { label: 'MongoDB', icon: SiMongodb, aliases: ['mongo', 'mongodb'] },
  { label: 'Mongoose', icon: SiMongoose, aliases: ['mongoose'] },
  { label: 'PostgreSQL', icon: SiPostgresql, aliases: ['postgres', 'postgresql', 'psql'] },
  { label: 'MySQL', icon: SiMysql, aliases: ['mysql'] },
  { label: 'Redis', icon: SiRedis, aliases: ['redis'] },
  { label: 'Prisma', icon: SiPrisma, aliases: ['prisma'] },
  { label: 'Supabase', icon: SiSupabase, aliases: ['supabase'] },
  { label: 'Firebase', icon: SiFirebase, aliases: ['firebase'] },
  { label: 'Google Cloud', icon: SiGooglecloud, aliases: ['googlecloud', 'gcp', 'googlecloudplatform'] },
  { label: 'AWS', icon: FaAws, aliases: ['aws', 'amazonwebservices'] },
  { label: 'Vercel', icon: SiVercel, aliases: ['vercel'] },
  { label: 'Docker', icon: SiDocker, aliases: ['docker'] },
  { label: 'Git', icon: SiGit, aliases: ['git'] },
  { label: 'GitHub', icon: SiGithub, aliases: ['github'] },
  { label: 'Gemini AI', icon: SiGooglegemini, aliases: ['gemini', 'geminiai', 'googlegemini'] },
  { label: 'OpenAI', icon: RiOpenaiFill, aliases: ['openai', 'chatgpt'] },
  { label: 'Stripe', icon: SiStripe, aliases: ['stripe'] },
  { label: 'WordPress', icon: SiWordpress, aliases: ['wordpress'] },
  { label: 'WooCommerce', icon: SiWoocommerce, aliases: ['woocommerce'] },
  { label: 'Figma', icon: SiFigma, aliases: ['figma'] },
];

const LOOKUP = new Map<string, Tech>(
  TECHS.flatMap(({ aliases, ...tech }) => aliases.map((alias) => [alias, tech] as const))
);

/** Resolve a free-form technology name (as stored on a project) to its icon + display label. */
export function getTech(name: string): Tech | undefined {
  return LOOKUP.get(name.toLowerCase().replace(/[^a-z0-9]/g, ''));
}
