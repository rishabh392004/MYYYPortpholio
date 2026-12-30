import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown, Layers, Maximize2, Terminal, X } from 'lucide-react';
import { billforge } from '../data/billforge';
import {
  additionalProjects,
  featuredProjects,
  projectCategories,
} from '../data/projects';
import {
  buildProjectsQueryPath,
  countProjectsByCategory,
  filterProjects,
} from '../utils/portfolio';
import { BillForgeFlow } from './BillForgeFlow';
import { ScrollReveal } from './ScrollMotion';

const BILLFORGE_PROJECT = {
  id: 'billforge',
  title: 'BillForge',
  year: '2026',
  category: 'Backend',
  badge: 'Public repo · Active development',
  description:
    'Multi-tenant SaaS subscription and usage billing platform. Implements organization-scoped REST APIs, SHA-256 client-credentials auth compared with crypto.timingSafeEqual, Redis token caching with SET NX EX 20 distributed locks and Lua atomic unlock, Zod validation, and a Next.js 16 dashboard.',
  stack: ['TypeScript', 'Express 5', 'PostgreSQL', 'Prisma 8', 'Redis 6', 'Zod 4', 'Next.js 16'],
  repoUrl: 'https://github.com/rishabh392004/BillForge',
};

function ProjectVisual({ src, alt, title }) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-subtle text-muted p-6 text-center gap-2">
        <Layers className="w-6 h-6 text-accent" aria-hidden="true" />
        <span className="text-sm font-medium text-ink">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      width="1280"
      height="960"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
    />
  );
}

function LightboxModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} screenshot preview`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/85 p-4 sm:p-8 flex items-center justify-center"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-6xl rounded-xl border border-console-line bg-console-bg overflow-hidden shadow-2xl"
          >
            <div className="px-5 py-3.5 border-b border-console-line flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-console-ink truncate">
                  {project.title}
                </p>
                <p className="font-mono text-xs text-console-muted truncate">
                  {project.liveUrl || project.repoUrl}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-amber text-[#111114] hover:opacity-90 transition-opacity"
                  >
                    Open live app
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close preview"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-console-line text-console-muted hover:text-console-ink hover:bg-console-bar transition-colors"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="max-h-[78vh] overflow-auto bg-[#0D0D10]">
              <img
                src={project.image}
                alt={project.imageAlt}
                referrerPolicy="no-referrer"
                className="w-full h-auto block"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ProjectsSection({ onRunEndpoint }) {
  const [category, setCategory] = useState('All');
  const [lightboxProject, setLightboxProject] = useState(null);
  const [billforgeDetailsOpen, setBillforgeDetailsOpen] = useState(false);

  const categoryCounts = useMemo(
    () =>
      countProjectsByCategory(
        [BILLFORGE_PROJECT, ...featuredProjects, ...additionalProjects],
        projectCategories,
      ),
    [],
  );

  const showBillForge =
    category === 'All' || category.toLowerCase() === BILLFORGE_PROJECT.category.toLowerCase();
  const visibleFeatured = filterProjects(featuredProjects, category);
  const visibleAdditional = filterProjects(additionalProjects, category);
  const totalVisible = (showBillForge ? 1 : 0) + visibleFeatured.length + visibleAdditional.length;
  const activeQueryPath = buildProjectsQueryPath(category);

  const handleCategoryClick = (nextCategory) => {
    setCategory(nextCategory);
  };

  return (
    <section id="projects" className="py-16 sm:py-24 border-b border-line">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 lg:pb-12">
            <div className="space-y-3 max-w-2xl">
              <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-ink">
                Selected work
              </h2>
              <p className="text-base sm:text-lg text-muted leading-relaxed">
                Billing APIs, AI crop diagnostics, forecast blending and full-stack web apps.
              </p>
            </div>

            <div className="flex flex-col sm:items-end gap-2 self-start md:self-auto">
              <div
                role="group"
                aria-label="Filter projects by category"
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-subtle border border-line"
              >
                {projectCategories.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleCategoryClick(cat)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-surface text-ink border border-line'
                          : 'text-muted border border-transparent hover:text-ink'
                      }`}
                    >
                      <span>{cat}</span>
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          active ? 'text-muted' : 'text-muted/65'
                        }`}
                      >
                        {categoryCounts[cat] ?? 0}
                      </span>
                    </button>
                  );
                })}
              </div>

              {onRunEndpoint && (
                <button
                  type="button"
                  onClick={() => onRunEndpoint(activeQueryPath)}
                  className="inline-flex items-center gap-1.5 font-mono text-xs text-muted hover:text-ink transition-colors self-start sm:self-end"
                >
                  <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Query GET {activeQueryPath}</span>
                </button>
              )}
            </div>
          </div>
        </ScrollReveal>

        {totalVisible === 0 ? (
          <div className="py-14 border-t border-b border-line text-center text-sm text-muted">
            No projects match the selected category.
          </div>
        ) : (
          <div>
            {/* 01: BillForge — open unboxed editorial split + interactive architecture frame */}
            {showBillForge && (
              <ScrollReveal>
                <article className="border-t border-line py-12 lg:py-16 space-y-8">
                  <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                    <div className="lg:col-span-5 space-y-6">
                      <div className="space-y-3.5">
                        <p className="font-mono text-xs text-muted tabular-nums">
                          01 /{' '}
                          <button
                            type="button"
                            onClick={() => handleCategoryClick(BILLFORGE_PROJECT.category)}
                            className="underline underline-offset-4 decoration-line hover:text-ink hover:decoration-ink transition-colors"
                          >
                            {BILLFORGE_PROJECT.category}
                          </button>{' '}
                          · {BILLFORGE_PROJECT.year} · {BILLFORGE_PROJECT.badge}
                        </p>
                        <h3 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-ink">
                          {BILLFORGE_PROJECT.title}
                        </h3>
                        <p className="text-sm sm:text-base text-muted leading-relaxed max-w-[56ch]">
                          {BILLFORGE_PROJECT.description}
                        </p>
                      </div>

                      <p className="font-mono text-xs text-muted leading-relaxed pt-4 border-t border-line/80">
                        {BILLFORGE_PROJECT.stack.join(' · ')}
                      </p>

                      <div className="flex flex-wrap items-center gap-4 pt-1">
                        <a
                          href={BILLFORGE_PROJECT.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-medium text-accent-fg bg-accent hover:bg-accent-hover rounded-lg transition-colors whitespace-nowrap shrink-0"
                        >
                          Read code on GitHub
                          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                        </a>

                        <button
                          type="button"
                          onClick={() => setBillforgeDetailsOpen((prev) => !prev)}
                          aria-expanded={billforgeDetailsOpen}
                          aria-controls="billforge-engineering-notes"
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:opacity-75 transition-opacity whitespace-nowrap shrink-0"
                        >
                          <span>{billforgeDetailsOpen ? 'Hide decisions' : 'Decisions & trade-offs'}</span>
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-200 ${
                              billforgeDetailsOpen ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </div>

                    <div className="lg:col-span-7 min-w-0 rounded-xl border border-line bg-surface p-5 sm:p-6">
                      <BillForgeFlow />
                    </div>
                  </div>

                  <AnimatePresence initial={false}>
                    {billforgeDetailsOpen && (
                      <motion.div
                        id="billforge-engineering-notes"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="pt-8 border-t border-line grid lg:grid-cols-12 gap-8 lg:gap-12">
                          <div className="lg:col-span-6 space-y-4">
                            <h4 className="font-mono text-xs text-muted">
                              Key engineering decisions ({billforge.decisions.length})
                            </h4>
                            <ul className="divide-y divide-line border-t border-b border-line">
                              {billforge.decisions.map((item) => (
                                <li key={item.title} className="py-3.5 space-y-1">
                                  <p className="text-sm font-semibold text-ink">{item.title}</p>
                                  <p className="text-sm text-muted leading-relaxed">{item.detail}</p>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="lg:col-span-6 space-y-6">
                            <div className="space-y-4">
                              <h4 className="font-mono text-xs text-muted">
                                Known trade-offs ({billforge.tradeoffs.length})
                              </h4>
                              <ul className="divide-y divide-line border-t border-b border-line">
                                {billforge.tradeoffs.map((item) => (
                                  <li key={item.area} className="py-3.5 space-y-1">
                                    <p className="text-sm font-semibold text-ink">{item.area}</p>
                                    <p className="text-sm text-muted leading-relaxed">{item.detail}</p>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="space-y-2.5 pt-1">
                              <p className="font-mono text-xs text-muted">
                                Status · {billforge.currentStatus.phase}
                              </p>
                              <div className="grid sm:grid-cols-2 gap-4 text-xs leading-relaxed">
                                <div className="space-y-1.5">
                                  <p className="font-medium text-ink">Shipped</p>
                                  <ul className="space-y-1 text-muted list-disc pl-4">
                                    {billforge.currentStatus.done.map((item) => (
                                      <li key={item}>{item}</li>
                                    ))}
                                  </ul>
                                </div>
                                <div className="space-y-1.5">
                                  <p className="font-medium text-ink">Next milestone</p>
                                  <ul className="space-y-1 text-muted list-disc pl-4">
                                    {billforge.currentStatus.next.map((item) => (
                                      <li key={item}>{item}</li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </article>
              </ScrollReveal>
            )}

            {/* 02 & 03: Krishi Darpan & HybridLLM — alternating unboxed editorial showcase bands */}
            {visibleFeatured.map((project, index) => {
              const reversed = index % 2 === 1;
              const numLabel = String((showBillForge ? 2 : 1) + index).padStart(2, '0');
              return (
                <ScrollReveal key={project.id}>
                  <article className="group border-t border-line py-12 lg:py-16 grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                    <div
                      className={`lg:col-span-7 min-w-0 ${reversed ? 'lg:order-2' : ''}`}
                    >
                      <button
                        type="button"
                        onClick={() => setLightboxProject(project)}
                        aria-label={`Inspect full screenshot of ${project.title}`}
                        className="relative block w-full aspect-[16/10] rounded-xl border border-line bg-subtle overflow-hidden text-left shadow-[0_20px_50px_-28px_rgba(0,0,0,0.45)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        <ProjectVisual
                          src={project.image}
                          alt={project.imageAlt}
                          title={project.title}
                        />
                        <span
                          aria-hidden="true"
                          className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111114]/85 text-[#F4F4F5] text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 border border-white/10"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                          Expand
                        </span>
                      </button>
                    </div>

                    <div
                      className={`lg:col-span-5 space-y-6 ${reversed ? 'lg:order-1' : ''}`}
                    >
                      <div className="space-y-3.5">
                        <p className="font-mono text-xs text-muted tabular-nums">
                          {numLabel} /{' '}
                          <button
                            type="button"
                            onClick={() => handleCategoryClick(project.category)}
                            className="underline underline-offset-4 decoration-line hover:text-ink hover:decoration-ink transition-colors"
                          >
                            {project.category}
                          </button>{' '}
                          · {project.year} · {project.badge}
                        </p>
                        <h3 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-ink">
                          {project.title}
                        </h3>
                        <p className="text-sm sm:text-base text-muted leading-relaxed max-w-[56ch]">
                          {project.description}
                        </p>
                      </div>

                      <p className="font-mono text-xs text-muted leading-relaxed pt-4 border-t border-line/80">
                        {project.stack.join(' · ')}
                      </p>

                      <div className="flex flex-wrap items-center gap-5 pt-1">
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-medium text-accent-fg bg-accent hover:bg-accent-hover rounded-lg transition-colors whitespace-nowrap shrink-0"
                          >
                            Live demo
                            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                          </a>
                        )}
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-sm font-medium text-ink hover:opacity-70 transition-opacity whitespace-nowrap shrink-0"
                        >
                          Source code
                          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}

            {/* Clean Architectural Repository Index */}
            {visibleAdditional.length > 0 && (
              <ScrollReveal>
                <div className="border-t border-line pt-12 lg:pt-14">
                  <div className="flex items-baseline justify-between gap-4 mb-6">
                    <h3 className="text-lg font-semibold tracking-tight text-ink">
                      More repositories
                    </h3>
                    <span className="font-mono text-xs text-muted tabular-nums">
                      {visibleAdditional.length} entries
                    </span>
                  </div>

                  <div className="divide-y divide-line border-t border-b border-line">
                    {visibleAdditional.map((project, index) => (
                      <article
                        key={project.id}
                        className="group py-6 px-3 -mx-3 rounded-lg hover:bg-subtle/50 transition-colors grid lg:grid-cols-12 gap-3 lg:gap-8 items-baseline"
                      >
                        <div className="lg:col-span-4 flex items-baseline gap-4 min-w-0">
                          <span className="font-mono text-xs text-muted/70 tabular-nums shrink-0">
                            {String((showBillForge ? 2 : 1) + visibleFeatured.length + index).padStart(2, '0')}
                          </span>
                          <div className="min-w-0">
                            <h4 className="text-base sm:text-lg font-semibold text-ink tracking-tight">
                              {project.title}
                            </h4>
                            <p className="font-mono text-xs text-muted mt-0.5 tabular-nums">
                              <button
                                type="button"
                                onClick={() => handleCategoryClick(project.category)}
                                className="underline underline-offset-4 decoration-line hover:text-ink hover:decoration-ink transition-colors"
                              >
                                {project.category}
                              </button>{' '}
                              · {project.year}
                            </p>
                          </div>
                        </div>

                        <div className="lg:col-span-6 space-y-1.5 min-w-0">
                          <p className="text-sm text-muted leading-relaxed">
                            {project.description}
                          </p>
                          <p className="font-mono text-xs text-muted/85">
                            {project.stack.join(' · ')}
                          </p>
                        </div>

                        <div className="lg:col-span-2 lg:text-right shrink-0">
                          {project.repoUrl ? (
                            <a
                              href={project.repoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-sm font-medium text-ink hover:opacity-70 transition-opacity whitespace-nowrap"
                            >
                              View source
                              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </a>
                          ) : (
                            <span className="font-mono text-xs text-muted whitespace-nowrap">
                              On résumé
                            </span>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              </ScrollReveal>
            )}
          </div>
        )}
      </div>

      <LightboxModal
        project={lightboxProject}
        onClose={() => setLightboxProject(null)}
      />
    </section>
  );
}
