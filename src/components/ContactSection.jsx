import { useState } from 'react';
import { Check, Copy, Mail, Send, Terminal } from 'lucide-react';
import { profile } from '../data/profile';
import {
  buildContactCurlCommand,
  buildMailtoHref,
  validateContactForm,
} from '../utils/portfolio';
import { ScrollReveal } from './ScrollMotion';

const MESSAGE_MAX_LENGTH = 2000;

const QUICK_FILL_TEMPLATES = [
  {
    id: 'internship',
    label: 'Internship role',
    message:
      "Hi Rishabh, I came across your portfolio and BillForge repo. We're hiring for a backend engineering intern and would love to chat about your availability.",
  },
  {
    id: 'project',
    label: 'Backend project',
    message:
      "Hi Rishabh, I'd like to discuss a backend/API project collaboration. Let me know a good time to connect this week.",
  },
  {
    id: 'intro',
    label: 'Quick intro',
    message:
      "Hi Rishabh, I enjoyed exploring your running API portfolio. I'd love to connect and keep you in mind for upcoming backend roles.",
  },
];

export function ContactSection() {
  const [form, setForm] = useState({ name: '', email: '', message: '', website: '' });
  const [activeTemplateId, setActiveTemplateId] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiResult, setApiResult] = useState(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleCopyCurl = async () => {
    try {
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const cmd = buildContactCurlCommand(origin, form);
      await navigator.clipboard.writeText(cmd);
      setCopiedCurl(true);
      setTimeout(() => setCopiedCurl(false), 1800);
    } catch {
      setCopiedCurl(false);
    }
  };

  const handleApplyTemplate = (template) => {
    setActiveTemplateId(template.id);
    setForm((prev) => ({ ...prev, message: template.message }));
    setFieldErrors((prev) => {
      if (!prev.message) return prev;
      const next = { ...prev };
      delete next.message;
      return next;
    });
  };

  const updateField = (field, value) => {
    if (field === 'message') {
      setActiveTemplateId('');
    }
    setForm((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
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
        setActiveTemplateId('');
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
              Tell me about the internship, role or project. You can also email or call me directly.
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
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
              <span className="font-mono text-xs font-medium text-ink">
                <span className="text-accent mr-2">POST</span>
                /api/contact
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopyCurl}
                  aria-label="Copy POST contact request as cURL command"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-line bg-canvas text-xs font-mono text-muted hover:text-ink hover:bg-subtle transition-colors whitespace-nowrap"
                >
                  {copiedCurl ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                      <span className="text-ink">cURL copied</span>
                    </>
                  ) : (
                    <>
                      <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy cURL</span>
                    </>
                  )}
                </button>
                <span className="hidden sm:inline font-mono text-xs text-muted">5 / 10m</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted mr-0.5">Quick fill:</span>
              {QUICK_FILL_TEMPLATES.map((template) => {
                const active = activeTemplateId === template.id;
                return (
                  <button
                    key={template.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleApplyTemplate(template)}
                    className={`px-2.5 py-1 text-xs rounded-md border transition-colors whitespace-nowrap ${
                      active
                        ? 'border-accent bg-accent text-accent-fg font-medium'
                        : 'border-line bg-canvas text-muted hover:text-ink hover:bg-subtle'
                    }`}
                  >
                    {template.label}
                  </button>
                );
              })}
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
                  onChange={(e) => updateField('name', e.target.value)}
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
                  onChange={(e) => updateField('email', e.target.value)}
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
              <div className="flex items-baseline justify-between gap-2 mb-1.5">
                <label htmlFor="contact-message" className="block text-xs font-medium text-ink">
                  Message
                </label>
                <span className="font-mono text-xs text-muted tabular-nums">
                  {form.message.length}/{MESSAGE_MAX_LENGTH}
                </span>
              </div>
              <textarea
                id="contact-message"
                name="message"
                rows={4}
                maxLength={MESSAGE_MAX_LENGTH}
                value={form.message}
                onChange={(e) => updateField('message', e.target.value)}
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
