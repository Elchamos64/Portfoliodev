'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import ProjectForm from '@/components/ProjectForm';
import { AdminHeader, LoadError, secondaryButton } from '@/components/admin/ui';
import { errorMessage, request } from '@/lib/request';
import type { Project } from '@/types';

export default function EditProject() {
  const id = useParams<{ id: string }>()?.id;
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    request<Project>(`/api/projects/${id}`)
      .then(setProject)
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(load, [load]);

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
        <LoadError message={error || 'Project not found.'} onRetry={load} />
      ) : (
        <ProjectForm project={project} isEditing />
      )}
    </div>
  );
}
