'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import ProjectForm from '@/components/ProjectForm';
import { AdminHeader, secondaryButton } from '@/components/admin/ui';
import type { Project } from '@/types';

export default function EditProject() {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    fetch(`/api/projects/${id}`)
      .then(async (response) => {
        if (response.ok) setProject(await response.json());
        else setError(response.status === 404 ? 'Project not found.' : 'Failed to load project.');
      })
      .catch((err) => {
        console.error('Error fetching project:', err);
        setError('Failed to load project.');
      })
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div className="mx-auto max-w-3xl px-5 sm:px-6">
      <AdminHeader
        title={project ? `Edit ${project.title}` : 'Edit project'}
        back={{ href: '/admin/dashboard', label: 'Dashboard' }}
        actions={
          project && (
            <Link href={`/projects/${project._id}`} className={secondaryButton}>
              View on site ↗
            </Link>
          )
        }
      />

      {loading ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : error || !project ? (
        <p className="text-sm text-red-600 dark:text-red-400">{error || 'Project not found.'}</p>
      ) : (
        <ProjectForm project={project} isEditing />
      )}
    </div>
  );
}
