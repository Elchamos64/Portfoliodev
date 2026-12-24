'use client';

import { useState } from 'react';
import { RequestError, errorMessage, request } from '@/lib/request';
import { EMAIL } from '@/lib/site';

const labelClass = 'block text-sm font-medium text-foreground mb-1.5';
const inputClass =
  'w-full rounded-md border border-border bg-transparent px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-foreground focus:outline-none';

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [offerEmail, setOfferEmail] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSent(false);
    setSending(true);

    const submit = request('/api/contact', 'POST', formData);
    // The toast is a bonus. If its code can't load, the form still says what happened below.
    const toast = import('sileo')
      .then(({ sileo }) => {
        sileo
          .promise(submit, {
            loading: { title: 'Sending…' },
            success: { title: 'Message sent', description: "Thanks — I'll get back to you soon." },
            error: { title: "Couldn't send message", description: 'Your message is still in the form.' },
          })
          .catch(() => {}); // handled below
        return true;
      })
      .catch(() => false);

    try {
      await submit;
      setFormData({ name: '', email: '', message: '' });
      if (!(await toast)) setSent(true);
    } catch (err) {
      setError(errorMessage(err));
      // A 400 is something to fix in the form; for anything else, offer another way to reach me.
      setOfferEmail(!(err instanceof RequestError && err.status === 400));
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={labelClass}>
            Name
          </label>
          <input
            type="text"
            id="name"
            maxLength={100}
            autoComplete="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>
            Email
          </label>
          <input
            type="email"
            id="email"
            maxLength={254}
            autoComplete="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
            className={inputClass}
          />
        </div>
      </div>
      <div>
        <label htmlFor="message" className={labelClass}>
          Message
        </label>
        <textarea
          id="message"
          maxLength={5000}
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          required
          rows={6}
          className={`${inputClass} resize-y`}
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
          {offerEmail && (
            <>
              {' '}
              If it keeps happening, email me at{' '}
              <a href={`mailto:${EMAIL}`} className="underline underline-offset-4">
                {EMAIL}
              </a>
              .
            </>
          )}
        </p>
      )}
      {sent && (
        <p role="status" className="text-sm text-foreground">
          Message sent. Thanks — I&apos;ll get back to you soon.
        </p>
      )}

      <button
        type="submit"
        disabled={sending}
        className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {sending ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}
