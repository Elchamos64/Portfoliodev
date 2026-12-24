import { ApiError } from '@/lib/api';

type Body = Record<string, unknown>;

function text(value: unknown, label: string, { required = false, max = Infinity } = {}): string {
  if (value != null && typeof value !== 'string') throw new ApiError(400, `${label} must be text.`);
  const trimmed = (value ?? '').trim();
  if (required && !trimmed) throw new ApiError(400, `${label} is required.`);
  if (trimmed.length > max) {
    throw new ApiError(400, `${label} is too long (the limit is ${max.toLocaleString('en-US')} characters).`);
  }
  return trimmed;
}

function link(value: unknown, label: string): string {
  const url = text(value, label);
  if (url && !(/^https?:\/\//i.test(url) && URL.canParse(url))) {
    throw new ApiError(400, `${label} must be a full link starting with https://`);
  }
  return url;
}

function image(value: unknown): string {
  const src = text(value, 'Image');
  const isPath = /^\/(?!\/)/.test(src);
  if (src && !isPath && !(/^https?:\/\//i.test(src) && URL.canParse(src))) {
    throw new ApiError(400, 'Image must be a path like /images/my-project.png or a full https:// link.');
  }
  return src;
}

export function parseContact(body: Body) {
  const email = text(body.email, 'Email', { required: true, max: 254 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, "That email address doesn't look right.");
  }
  return {
    name: text(body.name, 'Name', { required: true, max: 100 }),
    email,
    message: text(body.message, 'Message', { required: true, max: 5000 }),
  };
}

const PROJECT_FIELDS: Record<string, (value: unknown) => unknown> = {
  title: (v) => text(v, 'Title', { required: true }),
  description: (v) => text(v, 'Short description', { required: true }),
  longDescription: (v) => text(v, 'Overview'),
  technologies: (v) => {
    if (!Array.isArray(v) || v.some((t) => typeof t !== 'string')) {
      throw new ApiError(400, 'Technologies must be a list of names.');
    }
    return v.map((t) => t.trim()).filter(Boolean);
  },
  githubUrl: (v) => link(v, 'GitHub URL'),
  liveUrl: (v) => link(v, 'Live URL'),
  imageUrl: image,
  featured: (v) => {
    if (typeof v !== 'boolean') throw new ApiError(400, 'Home page must be on or off.');
    return v;
  },
  order: (v) => {
    if (typeof v !== 'number' || !Number.isFinite(v)) throw new ApiError(400, 'Order must be a number.');
    return v;
  },
};

/** Checks the fields that were sent and ignores any others. `create` also insists on the required ones. */
export function parseProject(body: Body, { create = false } = {}) {
  const sent = create ? { title: undefined, description: undefined, ...body } : body;
  return Object.fromEntries(
    Object.entries(PROJECT_FIELDS)
      .filter(([field]) => field in sent)
      .map(([field, parse]) => [field, parse((sent as Body)[field])]),
  );
}
