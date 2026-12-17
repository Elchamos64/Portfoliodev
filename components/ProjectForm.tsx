'use client';

import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { sileo } from 'sileo';
import TechIcons from '@/components/TechIcons';
import { getTech } from '@/lib/tech';
import { Switch, inputClass, labelClass, primaryButton, secondaryButton } from '@/components/admin/ui';

interface ProjectInput {
  _id?: string;
  title: string;
  description: string;
  longDescription?: string;
  technologies: string[];
  githubUrl?: string;
  liveUrl?: string;
  imageUrl?: string;
  featured: boolean;
  order: number;
}

interface ProjectFormProps {
  project?: ProjectInput;
  isEditing?: boolean;
}

const hintClass = 'mt-1.5 text-xs text-muted';

export default function ProjectForm({ project, isEditing = false }: ProjectFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    title: project?.title || '',
    description: project?.description || '',
    longDescription: project?.longDescription || '',
    technologies: project?.technologies?.join(', ') || '',
    githubUrl: project?.githubUrl || '',
    liveUrl: project?.liveUrl || '',
    imageUrl: project?.imageUrl || '',
    featured: project?.featured || false,
    order: project?.order || 0,
  });

  const technologies = formData.technologies
    .split(',')
    .map((tech) => tech.trim())
    .filter((tech) => tech.length > 0);
  const unknownTech = technologies.filter((tech) => !getTech(tech));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(isEditing ? `/api/projects/${project?._id}` : '/api/projects', {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, technologies, order: Number(formData.order) }),
      });

      if (response.status === 401) {
        setError('Your session expired. Sign in again in another tab, then save.');
      } else if (response.ok) {
        sileo.success({ title: isEditing ? 'Project saved' : 'Project created', description: formData.title });
        router.push('/admin/dashboard');
        router.refresh();
        return;
      } else {
        const data = await response.json().catch(() => ({}));
        setError(data.error || 'Failed to save project.');
      }
    } catch (err) {
      console.error('Error saving project:', err);
      setError('Something went wrong. Please try again.');
    }
    setLoading(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="title" className={labelClass}>
          Title
        </label>
        <input id="title" name="title" required value={formData.title} onChange={handleChange} className={inputClass} />
      </div>

      <div>
        <label htmlFor="description" className={labelClass}>
          Short description
        </label>
        <textarea
          id="description"
          name="description"
          required
          rows={2}
          value={formData.description}
          onChange={handleChange}
          className={inputClass}
        />
        <p className={hintClass}>Shown on cards and at the top of the project page.</p>
      </div>

      <div>
        <label htmlFor="longDescription" className={labelClass}>
          Overview <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea
          id="longDescription"
          name="longDescription"
          rows={6}
          value={formData.longDescription}
          onChange={handleChange}
          className={`${inputClass} resize-y`}
        />
        <p className={hintClass}>Longer write-up on the project page. Line breaks are kept.</p>
      </div>

      <div>
        <label htmlFor="technologies" className={labelClass}>
          Technologies
        </label>
        <input
          id="technologies"
          name="technologies"
          required
          placeholder="Next.js, TypeScript, MongoDB"
          value={formData.technologies}
          onChange={handleChange}
          className={inputClass}
        />
        {technologies.length > 0 ? (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span className="text-xs text-muted">Preview</span>
            <TechIcons names={technologies} />
          </div>
        ) : (
          <p className={hintClass}>Separate with commas.</p>
        )}
        {unknownTech.length > 0 && (
          <p className={hintClass}>
            No icon for {unknownTech.join(', ')} — {unknownTech.length === 1 ? 'it shows' : 'they show'} as
            text. Check the spelling, or it may just not be in the icon list.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="githubUrl" className={labelClass}>
            GitHub URL
          </label>
          <input
            type="url"
            id="githubUrl"
            name="githubUrl"
            placeholder="https://github.com/…"
            value={formData.githubUrl}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="liveUrl" className={labelClass}>
            Live URL
          </label>
          <input
            type="url"
            id="liveUrl"
            name="liveUrl"
            placeholder="https://…"
            value={formData.liveUrl}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="imageUrl" className={labelClass}>
          Image <span className="font-normal text-muted">(optional)</span>
        </label>
        <input
          id="imageUrl"
          name="imageUrl"
          placeholder="/images/my-project.png"
          value={formData.imageUrl}
          onChange={handleChange}
          className={inputClass}
        />
        <p className={hintClass}>A path in /public (e.g. /images/my-project.png).</p>
        {formData.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- quick preview of an arbitrary URL
          <img
            src={formData.imageUrl}
            alt=""
            className="mt-3 aspect-[16/10] w-full max-w-xs rounded-md border border-border bg-surface-2 object-cover"
          />
        )}
      </div>

      <div className="flex items-center justify-between gap-4 rounded-2xl border border-border p-4">
        <div>
          <p className="text-sm font-medium text-foreground">Show on home page</p>
          <p className="text-xs text-muted">Featured projects appear as tiles on the home page.</p>
        </div>
        <Switch
          checked={formData.featured}
          onChange={(featured) => setFormData({ ...formData, featured })}
          label="Show on home page"
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3 border-t border-border pt-6">
        <Link href="/admin/dashboard" className={secondaryButton}>
          Cancel
        </Link>
        <button type="submit" disabled={loading} className={primaryButton}>
          {loading ? 'Saving…' : isEditing ? 'Save changes' : 'Create project'}
        </button>
      </div>
    </form>
  );
}
