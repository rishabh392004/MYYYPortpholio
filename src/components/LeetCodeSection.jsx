import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Award, Flame, RefreshCw } from 'lucide-react';
import { profile } from '../data/profile';
import { buildHeatmapMonths } from '../utils/portfolio';
import { ScrollReveal } from './ScrollMotion';

function dayCellClass(day) {
  if (!day) return 'bg-transparent pointer-events-none';
  if (day.isFuture) return 'bg-subtle/40 pointer-events-none';
  const c = day.count;
  if (c <= 0) return 'bg-[#EBEDF0] dark:bg-[#232329]';
  if (c === 1) return 'bg-[#9BE9A8] dark:bg-[#0E4429]';
  if (c <= 3) return 'bg-[#40C463] dark:bg-[#006D32]';
  if (c <= 5) return 'bg-[#30A14E] dark:bg-[#26A641]';
  return 'bg-[#216E39] dark:bg-[#39D353]';
}

function formatHoverDate(iso) {
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function SolvedRing({ solved, totals }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const totalQuestions = Math.max(1, totals?.all || 1);
  const easyFrac = (solved.easy || 0) / totalQuestions;
  const medFrac = (solved.medium || 0) / totalQuestions;
  const hardFrac = (solved.hard || 0) / totalQuestions;

  const easyLen = Math.max(2, easyFrac * circumference);
  const medLen = Math.max(2, medFrac * circumference);
  const hardLen = Math.max(2, hardFrac * circumference);

  // Use clean proportional segments around the ring (matching real LeetCode visual readability)
  const solvedTotal = Math.max(1, solved.all || 1);
  const solvedRatio = Math.min(1, solved.all / totalQuestions);
  const arcTotal = Math.max(0.28, solvedRatio) * circumference * 0.92;
  const eSeg = (solved.easy / solvedTotal) * arcTotal;
  const mSeg = (solved.medium / solvedTotal) * arcTotal;
  const hSeg = (solved.hard / solvedTotal) * arcTotal;

  // Avoid unused lint warnings while keeping calculation transparent
  void easyLen;
  void medLen;
  void hardLen;

  return (
    <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
      <svg viewBox="0 0 128 128" className="w-full h-full -rotate-90" aria-hidden="true">
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke="var(--border-line)"
          strokeWidth="8"
        />
        <motion.circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke="#00AF9B"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${eSeg} ${circumference}`}
          initial={{ strokeDashoffset: circumference }}
          whileInView={{ strokeDashoffset: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        />
        <motion.circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke="#FFB800"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${mSeg} ${circumference}`}
          initial={{ strokeDashoffset: circumference }}
          whileInView={{ strokeDashoffset: -eSeg }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.85, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        />
        <motion.circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke="#FF2D55"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${hSeg} ${circumference}`}
          initial={{ strokeDashoffset: circumference }}
          whileInView={{ strokeDashoffset: -(eSeg + mSeg) }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.85, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono text-2xl font-bold text-ink tabular-nums leading-none">
          {solved.all}
        </span>
        <span className="font-mono text-[11px] text-muted tabular-nums mt-1">
          /{totals?.all || '—'}
        </span>
        <span className="text-[11px] text-muted mt-0.5">Solved</span>
      </div>
    </div>
  );
}

export function LeetCodeSection({ onStatsLoaded }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hoveredDay, setHoveredDay] = useState(null);

  const loadLeetCode = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/leetcode', { headers: { Accept: 'application/json' } });
      if (!res.ok) {
        throw new Error('Could not load live LeetCode data right now.');
      }
      const json = await res.json();
      setData(json);
      if (onStatsLoaded) onStatsLoaded(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach LeetCode stats.');
    } finally {
      setLoading(false);
    }
  }, [onStatsLoaded]);

  useEffect(() => {
    loadLeetCode();
  }, [loadLeetCode]);

  const months = useMemo(() => {
    if (!data?.submissionCalendar) return [];
    return buildHeatmapMonths(data.submissionCalendar, 12);
  }, [data]);

  const totalSubmissionsYear = useMemo(() => {
    if (typeof data?.totalSubmissions === 'number' && data.totalSubmissions > 0) {
      return data.totalSubmissions;
    }
    return months
      .flatMap((m) => m.weeks.flat())
      .reduce((acc, day) => acc + (day?.count || 0), 0);
  }, [data, months]);

  const difficultyRows = data
    ? [
        { label: 'Easy', solved: data.solved.easy, total: data.totals?.easy || 983, color: '#00AF9B', bg: 'text-[#00AF9B]' },
        { label: 'Med.', solved: data.solved.medium, total: data.totals?.medium || 2168, color: '#FFB800', bg: 'text-[#D99B00] dark:text-[#FFB800]' },
        { label: 'Hard', solved: data.solved.hard, total: data.totals?.hard || 1006, color: '#FF2D55', bg: 'text-[#E11D48] dark:text-[#FF4F6D]' },
      ]
    : [];

  return (
    <section id="leetcode" className="py-16 sm:py-20 border-b border-line">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-6">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink">
                LeetCode
              </h2>
              <p className="text-base text-muted leading-relaxed">
                Live progress ring, badges, and day-by-day submission calendar from{' '}
                <a
                  href={profile.leetcodeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-sm text-ink underline underline-offset-4 decoration-line hover:decoration-ink transition-colors"
                >
                  {profile.leetcodeHandle}
                </a>
                .
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={loadLeetCode}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-line bg-surface text-ink hover:bg-subtle transition-colors disabled:opacity-50 whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>Refresh</span>
              </button>
              <a
                href={profile.leetcodeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-medium text-ink hover:opacity-75 whitespace-nowrap"
              >
                View profile
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </ScrollReveal>

        {loading && !data ? (
          <div className="space-y-4" aria-label="Loading LeetCode stats">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="h-44 rounded-xl border border-line bg-surface animate-pulse" />
              <div className="h-44 rounded-xl border border-line bg-surface animate-pulse" />
            </div>
            <div className="h-48 rounded-xl border border-line bg-surface animate-pulse" />
          </div>
        ) : error && !data ? (
          <div className="rounded-xl border border-line bg-surface p-6 text-sm text-muted flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p>{error} You can still view the full profile directly on LeetCode.</p>
            <a
              href={profile.leetcodeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm font-medium text-ink hover:opacity-75 whitespace-nowrap shrink-0"
            >
              Open LeetCode
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        ) : data ? (
          <div className="space-y-4">
            {/* Top row mirroring actual LeetCode: Solved Ring + Badges */}
            <ScrollReveal delay={0.05}>
              <div className="grid lg:grid-cols-12 gap-4 items-stretch">
                <div className="lg:col-span-6 min-w-0 rounded-xl border border-line bg-surface surface-elevated p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-6">
                  <SolvedRing solved={data.solved} totals={data.totals} />

                  <div className="w-full flex-1 space-y-3">
                    {difficultyRows.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between gap-4 px-3.5 py-2.5 rounded-lg bg-subtle/70 border border-line/60"
                      >
                        <span className={`text-xs font-semibold ${row.bg}`}>{row.label}</span>
                        <span className="font-mono text-xs sm:text-sm text-ink tabular-nums">
                          {row.solved}
                          <span className="text-muted">/{row.total}</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-6 min-w-0 rounded-xl border border-line bg-surface surface-elevated p-5 sm:p-6 flex flex-col justify-between gap-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-muted">Badges</p>
                      <p className="mt-1 font-mono text-2xl font-bold text-ink tabular-nums">
                        {data.badges.length}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-muted">Global rank</p>
                      <p className="mt-1 font-mono text-lg font-semibold text-ink tabular-nums">
                        {data.ranking ? `#${data.ranking.toLocaleString()}` : '—'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {data.badges.map((badge) => (
                      <div
                        key={badge.id}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-subtle/70 border border-line/60 min-w-0"
                      >
                        <Award className="w-4 h-4 text-[#D99B00] dark:text-[#FFB224] shrink-0" aria-hidden="true" />
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-ink truncate">{badge.name}</p>
                          <p className="font-mono text-[10px] text-muted tabular-nums">
                            {badge.creationDate}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Actual LeetCode-style month-grouped day-by-day calendar */}
            <ScrollReveal delay={0.1}>
              <div className="min-w-0 rounded-xl border border-line bg-surface surface-elevated p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                  <p className="text-ink">
                    <span className="font-mono font-semibold tabular-nums">
                      {totalSubmissionsYear.toLocaleString()}
                    </span>{' '}
                    <span className="text-muted">submissions in the past one year</span>
                  </p>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted tabular-nums">
                    <span>
                      Total active days:{' '}
                      <strong className="font-mono font-semibold text-ink">
                        {data.totalActiveDays}
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-[#D99B00] dark:text-[#FFB224]" aria-hidden="true" />
                      Max streak:{' '}
                      <strong className="font-mono font-semibold text-ink">
                        {data.streak}
                      </strong>
                    </span>
                  </div>
                </div>

                <div className="overflow-x-auto pb-2">
                  <div
                    className="flex items-start gap-3 w-full min-w-[960px]"
                    role="img"
                    aria-label={`LeetCode day-by-day submission calendar: ${totalSubmissionsYear} submissions, ${data.totalActiveDays} active days, ${data.streak}-day max streak`}
                  >
                    <div
                      aria-hidden="true"
                      className="flex flex-col gap-[3px] pr-1 text-[10px] font-mono text-muted shrink-0 select-none"
                    >
                      {['', 'Mon', '', 'Wed', '', 'Fri', ''].map((label, idx) => (
                        <span
                          key={idx}
                          className="h-[14px] leading-[14px] flex items-center justify-end"
                        >
                          {label}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-start justify-between gap-2 flex-1 min-w-0">
                      {months.map((month) => (
                        <div key={month.key} className="flex flex-col items-center gap-2 shrink-0">
                          <div className="flex gap-[3px]">
                            {month.weeks.map((week, wIdx) => (
                              <div key={wIdx} className="flex flex-col gap-[3px]">
                                {week.map((day, dIdx) => (
                                  <button
                                    key={day ? day.date : `empty-${month.key}-${wIdx}-${dIdx}`}
                                    type="button"
                                    disabled={!day || day.isFuture}
                                    tabIndex={day && !day.isFuture ? 0 : -1}
                                    onMouseEnter={() => day && !day.isFuture && setHoveredDay(day)}
                                    onFocus={() => day && !day.isFuture && setHoveredDay(day)}
                                    onClick={() => day && !day.isFuture && setHoveredDay(day)}
                                    aria-label={
                                      day
                                        ? `${formatHoverDate(day.date)}: ${day.count} submission${day.count === 1 ? '' : 's'}`
                                        : undefined
                                    }
                                    className={`w-[14px] h-[14px] rounded-[2.5px] transition-transform duration-150 ${
                                      day && !day.isFuture ? 'hover:scale-125 focus:scale-125' : ''
                                    } ${dayCellClass(day)}`}
                                  />
                                ))}
                              </div>
                            ))}
                          </div>
                          <span className="font-mono text-[11px] text-muted">{month.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-line text-xs">
                  <p className="font-mono text-muted tabular-nums">
                    {hoveredDay ? (
                      <>
                        <span className="text-ink font-medium">{hoveredDay.count}</span>{' '}
                        submission{hoveredDay.count === 1 ? '' : 's'} on{' '}
                        <span className="text-ink">{formatHoverDate(hoveredDay.date)}</span>
                      </>
                    ) : (
                      'Hover or tap any day square to inspect daily submissions.'
                    )}
                  </p>

                  <div className="flex items-center gap-1.5 text-[11px] font-mono text-muted">
                    <span>Less</span>
                    <span className="w-3 h-3 rounded-[2.5px] bg-[#EBEDF0] dark:bg-[#232329]" aria-hidden="true" />
                    <span className="w-3 h-3 rounded-[2.5px] bg-[#9BE9A8] dark:bg-[#0E4429]" aria-hidden="true" />
                    <span className="w-3 h-3 rounded-[2.5px] bg-[#40C463] dark:bg-[#006D32]" aria-hidden="true" />
                    <span className="w-3 h-3 rounded-[2.5px] bg-[#30A14E] dark:bg-[#26A641]" aria-hidden="true" />
                    <span className="w-3 h-3 rounded-[2.5px] bg-[#216E39] dark:bg-[#39D353]" aria-hidden="true" />
                    <span>More</span>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Languages & Top topics */}
            <ScrollReveal delay={0.14}>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-line bg-surface surface-elevated p-5 space-y-3">
                  <h3 className="font-mono text-xs text-muted">Languages</h3>
                  <dl className="divide-y divide-line border-t border-line">
                    {data.languages.map((lang) => (
                      <div key={lang.name} className="py-2.5 flex items-center justify-between text-sm">
                        <dt className="text-ink font-medium">{lang.name}</dt>
                        <dd className="font-mono text-xs text-muted tabular-nums">
                          {lang.solved} problems solved
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="rounded-xl border border-line bg-surface surface-elevated p-5 space-y-3">
                  <h3 className="font-mono text-xs text-muted">Top DSA topics</h3>
                  <div className="flex flex-wrap gap-x-5 gap-y-2.5 pt-2 border-t border-line">
                    {data.topTopics.map((topic) => (
                      <div key={topic.name} className="text-sm tabular-nums">
                        <span className="font-medium text-ink">{topic.name}</span>
                        <span className="font-mono text-xs text-muted ml-1.5">×{topic.solved}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        ) : null}
      </div>
    </section>
  );
}
