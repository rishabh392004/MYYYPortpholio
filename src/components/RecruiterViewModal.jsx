import { useEffect } from 'react';
import { ArrowUpRight, Check, Copy, Download, X } from 'lucide-react';
import { useState } from 'react';
import { profile } from '../data/profile';

export function RecruiterViewModal({ open, onClose, leetcodeStats, onOpenResume }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="recruiter-view-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-line bg-surface p-6 sm:p-8 shadow-xl space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="font-mono text-xs text-accent">Recruiter summary</p>
            <h2 id="recruiter-view-title" className="text-2xl font-bold tracking-tight text-ink">
              {profile.name}
            </h2>
            <p className="text-sm text-muted">
              {profile.role} · {profile.availability}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close recruiter view"
            className="p-2 rounded-lg border border-line text-muted hover:text-ink hover:bg-subtle transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <dl className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-line text-sm">
          <div>
            <dt className="text-xs text-muted">Education</dt>
            <dd className="mt-1 font-medium text-ink">B.Tech IT, AKGEC (2024–2028) · 8.1 CGPA</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Leadership & Hackathon</dt>
            <dd className="mt-1 font-medium text-ink">TnP Coordinator · SIH internal round (250 teams)</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Location</dt>
            <dd className="mt-1 font-medium text-ink">{profile.location}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">LeetCode ({profile.leetcodeHandle})</dt>
            <dd className="mt-1 font-mono text-xs text-ink tabular-nums">
              {leetcodeStats
                ? `${leetcodeStats.solved.all} solved · ${leetcodeStats.streak}-day streak`
                : '330+ DSA problems solved (resume)'}
            </dd>
          </div>
        </dl>

        <div className="space-y-2 pt-4 border-t border-line">
          <h3 className="font-mono text-xs text-muted">Core stack</h3>
          <p className="font-mono text-xs sm:text-sm text-ink leading-relaxed">
            {profile.coreStack.join(' · ')}
          </p>
        </div>

        <div className="space-y-2 pt-4 border-t border-line">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-mono text-xs text-muted">Flagship project — BillForge</h3>
            <a
              href="https://github.com/rishabh392004/BillForge"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-hover"
            >
              GitHub
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
          <p className="text-sm text-muted leading-relaxed">
            Multi-tenant SaaS subscription & usage billing platform built with TypeScript, Express 5, PostgreSQL, Prisma 8, Redis 6, Zod 4, and Next.js 16. Features organization-scoped APIs, SHA-256 hashed secrets with timing-safe verification, distributed Redis locking with Lua atomic unlock, and snapshotted subscription pricing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-line">
          <a
            href={profile.resumePdfUrl}
            download="Rishabh_Kumar_Gupta_Resume.pdf"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-accent-fg bg-accent hover:bg-accent-hover rounded-lg transition-colors"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download résumé</span>
          </a>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenResume();
            }}
            className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium text-ink bg-canvas border border-line hover:bg-subtle rounded-lg transition-colors"
          >
            Preview PDF
          </button>

          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-ink bg-canvas border border-line hover:bg-subtle rounded-lg transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-accent" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
            <span>{copied ? 'Email copied' : profile.email}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
