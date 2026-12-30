import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Download, Mail, X } from 'lucide-react';
import { profile } from '../data/profile';

const PROOF_POINTS = [
  {
    title: 'Multi-tenant backend systems',
    detail: 'Organization-scoped PostgreSQL/Prisma APIs, SHA-256 credentials with timingSafeEqual, and Redis SET NX locks.',
  },
  {
    title: 'End-to-end delivery',
    detail: 'Express 5, FastAPI, PyTorch/RAG pipelines, Docker Compose, and live deployed apps.',
  },
  {
    title: 'Consistency & leadership',
    detail: 'TnP Coordinator at AKGEC, SIH internal round (250 teams), and sustained daily DSA practice.',
  },
];

export function RecruiterViewModal({ open, onClose, leetcodeStats, onOpenResume, onJumpToContact }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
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

  const handleMessageClick = () => {
    onClose();
    if (onJumpToContact) {
      onJumpToContact();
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
        className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-xl border border-line bg-surface p-5 sm:p-7 shadow-xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-2 font-mono text-xs text-muted">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Recruiter summary · {profile.status}</span>
            </p>
            <h2 id="recruiter-view-title" className="text-2xl font-bold tracking-tight text-ink">
              {profile.name}
            </h2>
            <p className="text-sm text-muted">
              {profile.role} · Seeking Backend Software Engineering Internship
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close recruiter view"
            className="p-2 rounded-lg border border-line text-muted hover:text-ink hover:bg-subtle transition-colors shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <dl className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-line text-sm">
          <div>
            <dt className="text-xs text-muted">Education</dt>
            <dd className="mt-0.5 text-xs font-medium text-ink">B.Tech IT, AKGEC · 8.1 CGPA</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Leadership & Hackathon</dt>
            <dd className="mt-0.5 text-xs font-medium text-ink">TnP Coordinator · SIH (250 teams)</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">LeetCode ({profile.leetcodeHandle})</dt>
            <dd className="mt-0.5 font-mono text-xs text-ink tabular-nums">
              {leetcodeStats
                ? `${leetcodeStats.solved.all} solved · ${leetcodeStats.streak}d max streak`
                : '330+ solved (resume)'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Direct contact</dt>
            <dd className="mt-0.5 font-mono text-xs text-ink tabular-nums">
              <a href={profile.phoneHref} className="hover:underline underline-offset-4">
                {profile.phone}
              </a>
            </dd>
          </div>
        </dl>

        <div className="space-y-2 pt-3 border-t border-line">
          <h3 className="font-mono text-xs text-muted">Key strengths</h3>
          <ul className="grid sm:grid-cols-3 gap-3.5">
            {PROOF_POINTS.map((point) => (
              <li key={point.title} className="space-y-0.5">
                <p className="text-xs font-semibold text-ink">{point.title}</p>
                <p className="text-xs text-muted leading-relaxed">{point.detail}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-1.5 pt-3 border-t border-line">
          <h3 className="font-mono text-xs text-muted">Core stack</h3>
          <p className="font-mono text-xs text-ink leading-relaxed">
            {profile.coreStack.join(' · ')}
          </p>
        </div>

        <div className="space-y-2 pt-3 border-t border-line">
          <h3 className="font-mono text-xs text-muted">Selected projects</h3>
          <div className="divide-y divide-line border-t border-b border-line">
            <div className="py-2.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <div className="space-y-0.5 min-w-0">
                <p className="text-sm font-semibold text-ink">BillForge</p>
                <p className="text-xs text-muted leading-relaxed">
                  Multi-tenant billing APIs, SHA-256 credentials, Redis distributed lock, snapshotted pricing.
                </p>
              </div>
              <a
                href="https://github.com/rishabh392004/BillForge"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-ink hover:opacity-70 shrink-0"
              >
                GitHub
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
            <div className="py-2.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <div className="space-y-0.5 min-w-0">
                <p className="text-sm font-semibold text-ink">Krishi Darpan (AgriBharat)</p>
                <p className="text-xs text-muted leading-relaxed">
                  SIH crop diagnostics: Express + JWT/RBAC, FastAPI PyTorch ResNet-34, Twilio WhatsApp, RAG.
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <a
                  href="https://agri-bharat-pgpc.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-ink hover:opacity-70"
                >
                  Live
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <a
                  href="https://github.com/rishabh392004/Krishi-Darpan"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-ink"
                >
                  GitHub
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-line">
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
            onClick={handleMessageClick}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-ink bg-canvas border border-line hover:bg-subtle rounded-lg transition-colors"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            <span>Message me</span>
          </button>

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
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-mono text-muted hover:text-ink transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>{copied ? 'Email copied' : profile.email}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

