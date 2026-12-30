import { useEffect, useRef } from 'react';
import { Download, ExternalLink, Printer, X } from 'lucide-react';
import { profile } from '../data/profile';
import { achievements, education, responsibilities } from '../data/experience';
import { billforge } from '../data/billforge';
import { featuredProjects } from '../data/projects';
import { skillGroups } from '../data/skills';

export function ResumeModal({ open, onClose }) {
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    closeBtnRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="print-resume-overlay fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-ink/50 backdrop-blur-sm no-print"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="resume-modal-title"
        className="print-resume-sheet relative z-10 w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-xl border border-line bg-surface p-6 sm:p-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-line">
          <div>
            <h2 id="resume-modal-title" className="font-display text-2xl font-semibold text-ink">
              {profile.name}
            </h2>
            <p className="text-xs sm:text-sm text-muted mt-1 leading-relaxed">
              {profile.role}
              <span aria-hidden="true" className="mx-2">·</span>
              {profile.status}
              <br />
              {profile.email}
              <span aria-hidden="true" className="mx-2">·</span>
              {profile.phone}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
            <a
              href={profile.resumePdfUrl}
              download="Rishabh_Kumar_Gupta_Resume.pdf"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-accent text-accent-fg hover:bg-accent-hover transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Download PDF
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-line bg-canvas text-ink hover:bg-subtle transition-colors whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              Print résumé
            </button>
            <a
              href={profile.resumePdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open original PDF resume in a new tab"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-line bg-canvas text-ink hover:bg-subtle transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              View PDF
            </a>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close resume summary"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-line text-ink hover:bg-subtle transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="py-6 space-y-6 text-sm">
          <div>
            <h3 className="font-mono text-xs text-accent mb-2">Summary</h3>
            <p className="text-ink leading-relaxed">
              {profile.summary} {profile.availability}
            </p>
          </div>

          <div>
            <h3 className="font-mono text-xs text-accent mb-3">Education</h3>
            <div className="space-y-2.5">
              {education.map((edu) => (
                <div key={edu.institution} className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                  <div>
                    <p className="font-semibold text-ink">{edu.institution}, {edu.location}</p>
                    <p className="text-muted">{edu.degree} · {edu.score}</p>
                  </div>
                  <span className="font-mono text-xs text-muted tabular-nums">{edu.period}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-mono text-xs text-accent mb-3">Selected Projects</h3>
            <div className="space-y-3.5">
              <div>
                <p className="font-semibold text-ink">
                  {billforge.title} — {billforge.subtitle}
                </p>
                <p className="text-muted mt-0.5 leading-relaxed">
                  TypeScript, Node.js, Express.js, PostgreSQL, Prisma ORM, Redis. Multi-tenant REST APIs, SHA-256 credentials auth with timing-safe verification, distributed token locking, and Zod validation.
                </p>
              </div>
              {featuredProjects.slice(0, 2).map((project) => (
                <div key={project.id}>
                  <p className="font-semibold text-ink">{project.title}</p>
                  <p className="text-muted mt-0.5 leading-relaxed">{project.description}</p>
                </div>
              ))}
              <div>
                <p className="font-semibold text-ink">Meeting Assistant Application</p>
                <p className="text-muted mt-0.5 leading-relaxed">
                  Next.js, Node.js, JavaScript, PostgreSQL. Full-stack meeting scheduling, agenda tracking, and follow-up management with persistent REST APIs.
                </p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-mono text-xs text-accent mb-3">Skills</h3>
            <dl className="grid sm:grid-cols-2 gap-3">
              {skillGroups.map((group) => (
                <div key={group.category}>
                  <dt className="font-medium text-ink">{group.category}</dt>
                  <dd className="text-muted mt-0.5">{group.items.join(', ')}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="grid sm:grid-cols-2 gap-6 pt-4 border-t border-line">
            <div>
              <h3 className="font-mono text-xs text-accent mb-2">Position of Responsibility</h3>
              {responsibilities.map((item) => (
                <p key={item.role} className="text-ink">
                  <span className="font-medium">{item.role}</span>
                  <span className="block text-muted text-xs mt-0.5">{item.organization}, {item.location}</span>
                </p>
              ))}
            </div>
            <div>
              <h3 className="font-mono text-xs text-accent mb-2">Achievements</h3>
              <ul className="space-y-1.5 text-muted text-xs leading-relaxed list-disc pl-4">
                {achievements.map((item) => (
                  <li key={item.title}>{item.detail}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
