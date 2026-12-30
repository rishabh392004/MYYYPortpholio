import { useCallback, useEffect, useState } from 'react';
import { ArrowUpRight, RefreshCw } from 'lucide-react';
import { profile } from '../data/profile';
import { ScrollReveal } from './ScrollMotion';

function formatShortDate(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function GitHubActivitySection() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadActivity = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/github', { headers: { Accept: 'application/json' } });
      if (!res.ok) {
        throw new Error('Could not load recent GitHub activity.');
      }
      setData(await res.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach GitHub API.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadActivity();
  }, [loadActivity]);

  // A failed third-party call should not leave an error box on a portfolio.
  if (error && !data) return null;

  return (
    <section id="github" className="py-16 sm:py-20 border-b border-line">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-8">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink">
                GitHub activity
              </h2>
              <p className="text-base text-muted leading-relaxed">
                Recent commits and repositories from{' '}
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-sm text-ink underline underline-offset-4 decoration-line hover:decoration-ink"
                >
                  @{profile.githubHandle}
                </a>
                .
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={loadActivity}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-line bg-surface text-ink hover:bg-subtle transition-colors disabled:opacity-50 whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>Refresh</span>
              </button>
              {data && (
                <span className="font-mono text-xs text-muted whitespace-nowrap">
                  {data.cached ? 'Cached' : 'Live'}
                </span>
              )}
            </div>
          </div>
        </ScrollReveal>

        {loading && !data ? (
          <div className="grid md:grid-cols-2 gap-8" aria-label="Loading GitHub activity">
            <div className="h-52 rounded-xl border border-line bg-surface animate-pulse" />
            <div className="h-52 rounded-xl border border-line bg-surface animate-pulse" />
          </div>
        ) : error && !data ? (
          <div className="rounded-xl border border-line bg-surface p-6 text-sm text-muted flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p>{error}</p>
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:text-accent-hover whitespace-nowrap shrink-0"
            >
              Open GitHub
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        ) : data ? (
          <ScrollReveal delay={0.06}>
            <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
            <div className="space-y-3">
              <h3 className="font-mono text-xs text-muted">Recent public events</h3>
              {data.events.length === 0 ? (
                <p className="text-sm text-muted py-4 border-t border-b border-line">
                  No recent public events returned by GitHub.
                </p>
              ) : (
                <ul className="divide-y divide-line border-t border-b border-line">
                  {data.events.map((ev) => (
                    <li key={ev.id} className="py-3.5 flex items-baseline justify-between gap-4">
                      <div className="min-w-0">
                        <a
                          href={ev.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-xs sm:text-sm font-medium text-ink hover:text-accent transition-colors break-all"
                        >
                          {ev.repo}
                        </a>
                        <p className="text-xs text-muted mt-0.5">{ev.summary}</p>
                      </div>
                      <span className="font-mono text-xs text-muted tabular-nums whitespace-nowrap shrink-0">
                        {formatShortDate(ev.createdAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="space-y-3">
              <h3 className="font-mono text-xs text-muted">Recently pushed repositories</h3>
              {data.recentRepos.length === 0 ? (
                <p className="text-sm text-muted py-4 border-t border-b border-line">
                  No repositories returned.
                </p>
              ) : (
                <ul className="divide-y divide-line border-t border-b border-line">
                  {data.recentRepos.map((repo) => (
                    <li key={repo.name} className="py-3.5 flex items-baseline justify-between gap-4">
                      <div className="min-w-0">
                        <a
                          href={repo.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-xs sm:text-sm font-medium text-ink hover:text-accent transition-colors"
                        >
                          {repo.name}
                        </a>
                        <p className="text-xs text-muted mt-0.5 tabular-nums">
                          {repo.language || 'Documentation'}
                          {repo.stars > 0 && ` · ${repo.stars} star${repo.stars === 1 ? '' : 's'}`}
                        </p>
                      </div>
                      <span className="font-mono text-xs text-muted tabular-nums whitespace-nowrap shrink-0">
                        {formatShortDate(repo.pushedAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            </div>
          </ScrollReveal>
        ) : null}
      </div>
    </section>
  );
}
