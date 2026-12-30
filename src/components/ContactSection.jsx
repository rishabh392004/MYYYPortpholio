import { useState } from 'react';
import { Check, Copy, Mail, Send } from 'lucide-react';
import { profile } from '../data/profile';
import { buildMailtoHref, validateContactForm } from '../utils/portfolio';
import { ScrollReveal } from './ScrollMotion';

export function ContactSection() {
  const [form, setForm] = useState({ name: '', email: '', message: '', website: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiResult, setApiResult] = useState(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setApiResult(null);

    const validation = validateContactForm(form);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    const started = performance.now();

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(form),
      });
      const elapsed = Math.max(1, Math.round(performance.now() - started));
      const payload = await res.json();

      if (res.status === 400 && payload.fields) {
        setFieldErrors(payload.fields);
      }

      setApiResult({
        status: res.status,
        statusText: res.statusText || (res.ok ? 'OK' : 'Error'),
        durationMs: elapsed,
        ok: res.ok,
        body: payload,
      });

      if (res.ok && payload.delivery === 'email_sent') {
        setForm({ name: '', email: '', message: '', website: '' });
      }
    } catch {
      const elapsed = Math.max(1, Math.round(performance.now() - started));
      setApiResult({
        status: 503,
        statusText: 'Offline',
        durationMs: elapsed,
        ok: false,
        body: { error: 'Network error reaching POST /api/contact. Use the email draft link below.' },
      });
    } finally {
      setSubmitting(false);
    }
  };

  const mailtoDraft = buildMailtoHref(profile.email, {
    name: form.name.trim() || 'Visitor',
    email: form.email.trim() || 'your@email.com',
    message: form.message.trim() || 'Hi Rishabh, I came across your portfolio API.',
  });

  return (
    <section id="contact" className="py-16 sm:py-20">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 grid lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        <ScrollReveal className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink">
              Hiring a backend intern?
            </h2>
            <p className="text-base text-muted leading-relaxed">
              Send a <span className="font-mono text-sm text-ink">POST /api/contact</span> request using the form. It validates with Zod on the server, applies IP rate limiting, and includes honeypot spam protection.
            </p>
          </div>

          <dl className="divide-y divide-line border-t border-b border-line text-sm">
            <div className="py-3.5 flex items-center justify-between gap-3">
              <div>
                <dt className="text-xs text-muted">Email</dt>
                <dd className="mt-0.5">
                  <a
                    href={`mailto:${profile.email}`}
                    className="font-mono text-xs sm:text-sm text-ink hover:text-accent transition-colors"
                  >
                    {profile.email}
                  </a>
                </dd>
              </div>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-line bg-surface text-ink hover:bg-subtle transition-colors shrink-0"
              >
                {copiedEmail ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <div className="py-3.5">
              <dt className="text-xs text-muted">Phone</dt>
              <dd className="mt-0.5">
                <a
                  href={profile.phoneHref}
                  className="font-mono text-xs sm:text-sm text-ink hover:text-accent transition-colors tabular-nums"
                >
                  {profile.phone}
                </a>
              </dd>
            </div>

            <div className="py-3.5">
              <dt className="text-xs text-muted">Links</dt>
              <dd className="mt-1 flex flex-wrap gap-x-5 gap-y-1">
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink hover:text-accent underline underline-offset-4 decoration-line hover:decoration-accent transition-colors"
                >
                  GitHub
                </a>
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink hover:text-accent underline underline-offset-4 decoration-line hover:decoration-accent transition-colors"
                >
                  LinkedIn
                </a>
                <a
                  href={profile.leetcodeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink hover:text-accent underline underline-offset-4 decoration-line hover:decoration-accent transition-colors"
                >
                  LeetCode
                </a>
              </dd>
            </div>
          </dl>
        </ScrollReveal>

        <ScrollReveal delay={0.08} className="lg:col-span-7 space-y-4">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-xl border border-line bg-surface p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-line">
              <span className="font-mono text-xs font-medium text-ink">
                <span className="text-accent mr-2">POST</span>
                /api/contact
              </span>
              <span className="font-mono text-[11px] text-muted">Rate limit: 5 / 10m</span>
            </div>

            {/* Honeypot spam protection field — hidden from humans & screen readers */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input
                id="contact-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(e) => setForm((prev) => ({ ...prev, website: e.target.value }))}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-medium text-ink mb-1.5">
                  Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Your name"
                  aria-invalid={Boolean(fieldErrors.name)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-line bg-canvas text-ink placeholder:text-muted/70"
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">{fieldErrors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-xs font-medium text-ink mb-1.5">
                  Email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                  placeholder="you@company.com"
                  aria-invalid={Boolean(fieldErrors.email)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-line bg-canvas text-ink placeholder:text-muted/70"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">{fieldErrors.email}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs font-medium text-ink mb-1.5">
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={4}
                value={form.message}
                onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
                placeholder="Tell me about the internship, role, or project."
                aria-invalid={Boolean(fieldErrors.message)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-line bg-canvas text-ink placeholder:text-muted/70 resize-y"
              />
              {fieldErrors.message && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{fieldErrors.message}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-accent-fg bg-accent hover:bg-accent-hover rounded-lg transition-colors disabled:opacity-60"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{submitting ? 'Sending...' : 'Send request'}</span>
              </button>

              <a
                href={mailtoDraft}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink transition-colors"
              >
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Open email draft directly</span>
              </a>
            </div>
          </form>

          {apiResult && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl bg-console-bg border border-console-line overflow-hidden"
            >
              <div className="px-4 py-2.5 bg-console-bar border-b border-console-line flex items-center justify-between gap-3 font-mono text-xs tabular-nums">
                <span className={apiResult.ok ? 'text-amber font-medium' : 'text-red-300 font-medium'}>
                  HTTP {apiResult.status} {apiResult.statusText}
                </span>
                <span className="text-console-muted">{apiResult.durationMs} ms</span>
              </div>
              <pre className="p-4 font-mono text-xs leading-relaxed text-console-ink overflow-x-auto">
                {JSON.stringify(apiResult.body, null, 2)}
              </pre>
              {apiResult.body?.delivery === 'draft_ready' && (
                <div className="px-4 pb-4">
                  <a
                    href={mailtoDraft}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-navy bg-amber hover:opacity-90 rounded-lg transition-opacity"
                  >
                    <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Open pre-filled email draft</span>
                  </a>
                </div>
              )}
            </div>
          )}
        </ScrollReveal>
      </div>
    </section>
  );
}
