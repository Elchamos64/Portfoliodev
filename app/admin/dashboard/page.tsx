'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { sileo } from 'sileo';
import { FiArrowDown, FiArrowUp } from 'react-icons/fi';
import TechIcons from '@/components/TechIcons';
import { AdminHeader, Switch, primaryButton, secondaryButton } from '@/components/admin/ui';
import type { Contact, Project } from '@/types';

type Tab = 'projects' | 'messages';

function formatDate(value: string | Date) {
  return new Date(value).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function Stat({ label, value, onClick }: { label: string; value: number; onClick?: () => void }) {
  const body = (
    <>
      <span className="text-xs font-medium uppercase tracking-wider text-muted">{label}</span>
      <span className="mt-2 block text-2xl font-semibold tabular-nums text-foreground">{value}</span>
    </>
  );
  const className = 'rounded-2xl border border-border bg-surface p-4 text-left sm:p-5';
  return onClick ? (
    <button type="button" onClick={onClick} className={`${className} hover:border-foreground`}>
      {body}
    </button>
  ) : (
    <div className={className}>{body}</div>
  );
}

export default function AdminDashboard() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [messages, setMessages] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('projects');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);

  // A 401 means the session expired — send the admin back to sign in.
  const checkAuth = useCallback(
    (res: Response) => {
      if (res.status === 401) {
        router.replace('/admin/login?next=/admin/dashboard');
        throw new Error('Session expired');
      }
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      return res;
    },
    [router]
  );

  useEffect(() => {
    Promise.all([fetch('/api/projects'), fetch('/api/contact')])
      .then(async ([projectsRes, messagesRes]) => {
        setProjects(await checkAuth(projectsRes).json());
        setMessages(await checkAuth(messagesRes).json());
      })
      .catch((error) => {
        console.error('Error loading dashboard:', error);
        sileo.error({ title: "Couldn't load dashboard" });
      })
      .finally(() => setLoading(false));
  }, [checkAuth]);

  const updateProject = (id: string, changes: Partial<Project>) =>
    fetch(`/api/projects/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(changes),
    }).then(checkAuth);

  const toggleFeatured = async (project: Project) => {
    const featured = !project.featured;
    const apply = (value: boolean) =>
      setProjects((ps) => ps.map((p) => (p._id === project._id ? { ...p, featured: value } : p)));
    apply(featured);
    try {
      await updateProject(project._id, { featured });
      router.refresh(); // drop prefetched copies of the public pages
      sileo.success({
        title: featured ? 'Added to home page' : 'Removed from home page',
        description: project.title,
      });
    } catch {
      apply(!featured);
      sileo.error({ title: "Couldn't update project" });
    }
  };

  // Swap with a neighbour, then renumber everything 0..n so orders are unique.
  const move = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= projects.length) return;
    const previous = projects;
    const next = [...projects];
    [next[index], next[target]] = [next[target], next[index]];
    const renumbered = next.map((p, i) => ({ ...p, order: i }));
    const changed = renumbered.filter((p) => previous.find((q) => q._id === p._id)?.order !== p.order);

    setProjects(renumbered);
    setReordering(true);
    try {
      await Promise.all(changed.map((p) => updateProject(p._id, { order: p.order })));
      router.refresh();
    } catch {
      setProjects(previous);
      sileo.error({ title: "Couldn't save the new order" });
    } finally {
      setReordering(false);
    }
  };

  const deleteProject = async (project: Project) => {
    if (!confirm(`Delete "${project.title}"? This can't be undone.`)) return;
    try {
      await fetch(`/api/projects/${project._id}`, { method: 'DELETE' }).then(checkAuth);
      setProjects((ps) => ps.filter((p) => p._id !== project._id));
      router.refresh();
      sileo.success({ title: 'Project deleted', description: project.title });
    } catch {
      sileo.error({ title: "Couldn't delete project" });
    }
  };

  const setRead = async (message: Contact, read: boolean) => {
    const apply = (value: boolean) =>
      setMessages((ms) => ms.map((m) => (m._id === message._id ? { ...m, read: value } : m)));
    apply(read);
    try {
      await fetch(`/api/contact/${message._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ read }),
      }).then(checkAuth);
    } catch {
      apply(!read);
      sileo.error({ title: "Couldn't update message" });
    }
  };

  const deleteMessage = async (message: Contact) => {
    if (!confirm(`Delete the message from ${message.name}? This can't be undone.`)) return;
    try {
      await fetch(`/api/contact/${message._id}`, { method: 'DELETE' }).then(checkAuth);
      setMessages((ms) => ms.filter((m) => m._id !== message._id));
      sileo.success({ title: 'Message deleted' });
    } catch {
      sileo.error({ title: "Couldn't delete message" });
    }
  };

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    router.replace('/admin/login');
    router.refresh();
  };

  const featuredCount = projects.filter((p) => p.featured).length;
  const unreadCount = messages.filter((m) => !m.read).length;
  const visibleMessages = unreadOnly ? messages.filter((m) => !m.read) : messages;

  const tabClass = (t: Tab) =>
    `-mb-px flex items-center gap-2 border-b pb-3 ${
      tab === t ? 'border-foreground text-foreground' : 'border-transparent text-muted hover:text-foreground'
    }`;
  const chipClass = (active: boolean) =>
    `rounded-full border px-3 py-1 text-sm ${
      active
        ? 'border-foreground bg-foreground text-background'
        : 'border-border text-muted hover:border-foreground hover:text-foreground'
    }`;

  return (
    <div className="mx-auto max-w-3xl px-5 sm:px-6">
      <AdminHeader
        title="Dashboard"
        actions={
          <>
            <Link href="/" className={secondaryButton}>
              View site
            </Link>
            <button type="button" onClick={logout} className={secondaryButton}>
              Log out
            </button>
          </>
        }
      />

      <div className="grid grid-cols-3 gap-3">
        <Stat label="Projects" value={projects.length} />
        <Stat label="On home page" value={featuredCount} />
        <Stat
          label="Unread"
          value={unreadCount}
          onClick={() => {
            setTab('messages');
            setUnreadOnly(true);
          }}
        />
      </div>

      <div role="tablist" className="mt-10 flex gap-6 border-b border-border text-sm">
        <button role="tab" aria-selected={tab === 'projects'} onClick={() => setTab('projects')} className={tabClass('projects')}>
          Projects <span className="text-muted">{projects.length}</span>
        </button>
        <button role="tab" aria-selected={tab === 'messages'} onClick={() => setTab('messages')} className={tabClass('messages')}>
          Messages
          {unreadCount > 0 && (
            <span className="rounded-full bg-foreground px-1.5 text-[11px] font-medium leading-4 text-background">
              {unreadCount} new
            </span>
          )}
        </button>
      </div>

      {loading ? (
        <p className="py-8 text-sm text-muted">Loading…</p>
      ) : tab === 'projects' ? (
        <section className="pt-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">
              Use the arrows to set the order. Projects switched to “home page” appear there in this
              order.
            </p>
            <Link href="/admin/dashboard/projects/new" className={primaryButton}>
              New project
            </Link>
          </div>

          {projects.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted">
              No projects yet — create your first one.
            </p>
          ) : (
            <ul className="divide-y divide-border rounded-2xl border border-border">
              {projects.map((project, i) => (
                <li key={project._id} className="flex gap-3 p-4 sm:gap-4 sm:p-5">
                  <div className="flex flex-col text-muted">
                    <button
                      type="button"
                      aria-label={`Move ${project.title} up`}
                      disabled={i === 0 || reordering}
                      onClick={() => move(i, -1)}
                      className="rounded p-1 hover:text-foreground disabled:opacity-30"
                    >
                      <FiArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Move ${project.title} down`}
                      disabled={i === projects.length - 1 || reordering}
                      onClick={() => move(i, 1)}
                      className="rounded p-1 hover:text-foreground disabled:opacity-30"
                    >
                      <FiArrowDown className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-medium text-foreground">{project.title}</h3>
                    <p className="mt-0.5 line-clamp-2 text-sm text-muted">{project.description}</p>
                    <TechIcons names={project.technologies} className="mt-3" />

                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                      <span className="flex items-center gap-2 text-muted">
                        <Switch
                          checked={project.featured}
                          onChange={() => toggleFeatured(project)}
                          label={`Show ${project.title} on the home page`}
                        />
                        Home page
                      </span>
                      <Link href={`/admin/dashboard/projects/${project._id}`} className="text-foreground hover:underline">
                        Edit
                      </Link>
                      <Link href={`/projects/${project._id}`} className="text-muted hover:text-foreground">
                        View ↗
                      </Link>
                      <button
                        type="button"
                        onClick={() => deleteProject(project)}
                        className="ml-auto text-muted hover:text-red-600 dark:hover:text-red-400"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        <section className="pt-6">
          <div className="mb-4 flex gap-2">
            <button type="button" onClick={() => setUnreadOnly(false)} className={chipClass(!unreadOnly)}>
              All {messages.length}
            </button>
            <button type="button" onClick={() => setUnreadOnly(true)} className={chipClass(unreadOnly)}>
              Unread {unreadCount}
            </button>
          </div>

          {visibleMessages.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted">
              {unreadOnly ? 'All caught up — no unread messages.' : 'No messages yet.'}
            </p>
          ) : (
            <ul className="divide-y divide-border rounded-2xl border border-border">
              {visibleMessages.map((message) => {
                const isExpanded = expanded === message._id;
                return (
                  <li key={message._id} className="p-4 sm:p-5">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="flex items-center gap-2 font-medium text-foreground">
                        {!message.read && (
                          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" aria-label="Unread" />
                        )}
                        {message.name}
                      </p>
                      <time className="shrink-0 text-xs text-muted">{formatDate(message.createdAt)}</time>
                    </div>
                    <a href={`mailto:${message.email}`} className="text-sm text-muted hover:text-foreground">
                      {message.email}
                    </a>
                    <p
                      className={`mt-3 whitespace-pre-wrap text-sm leading-relaxed text-foreground ${
                        isExpanded ? '' : 'line-clamp-3'
                      }`}
                    >
                      {message.message}
                    </p>
                    {message.message.length > 220 && (
                      <button
                        type="button"
                        onClick={() => setExpanded(isExpanded ? null : message._id)}
                        className="mt-1 text-xs text-muted hover:text-foreground"
                      >
                        {isExpanded ? 'Show less' : 'Show more'}
                      </button>
                    )}
                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                      <a
                        href={`mailto:${message.email}?subject=${encodeURIComponent('Re: your message')}`}
                        onClick={() => !message.read && setRead(message, true)}
                        className="text-foreground hover:underline"
                      >
                        Reply
                      </a>
                      <button
                        type="button"
                        onClick={() => setRead(message, !message.read)}
                        className="text-muted hover:text-foreground"
                      >
                        {message.read ? 'Mark unread' : 'Mark read'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteMessage(message)}
                        className="ml-auto text-muted hover:text-red-600 dark:hover:text-red-400"
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
