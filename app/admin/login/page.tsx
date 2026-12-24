'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { inputClass, labelClass, primaryButton } from '@/components/admin/ui';
import { errorMessage, request } from '@/lib/request';

export default function AdminLogin() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await request('/api/auth/login', 'POST', { password });
      // Return to where the admin was headed — but only within /admin (no open redirects).
      const next = new URLSearchParams(window.location.search).get('next');
      router.replace(next?.startsWith('/admin/') ? next : '/admin/dashboard');
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-sm px-5 pt-20 pb-8 sm:pt-28">
      <p className="text-xs font-medium uppercase tracking-wider text-muted">Admin</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">Sign in</h1>
      <p className="mt-2 text-sm text-muted">Manage projects and read messages.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <div>
          <label htmlFor="password" className={labelClass}>
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            autoFocus
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <button type="submit" disabled={loading} className={`${primaryButton} w-full`}>
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}
