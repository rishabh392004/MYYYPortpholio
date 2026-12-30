import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Briefcase,
  Check,
  Copy,
  FileText,
  Moon,
  RefreshCw,
  Search,
  Sun,
  Terminal,
} from 'lucide-react';
import { profile } from '../data/profile';
import { projectCategories } from '../data/projects';
import { buildCurlCommand, buildProjectsQueryPath } from '../utils/portfolio';

const ENDPOINTS = [
  { id: 'about', method: 'GET', path: '/api/about', label: 'GET /about' },
  { id: 'projects', method: 'GET', path: '/api/projects', label: 'GET /projects' },
  { id: 'leetcode', method: 'GET', path: '/api/leetcode', label: 'GET /leetcode' },
  { id: 'achievements', method: 'GET', path: '/api/achievements', label: 'GET /achievements' },
  { id: 'health', method: 'GET', path: '/api/health', label: 'GET /health' },
];

const FALLBACK_ABOUT = {
  name: profile.name,
  role: profile.role,
  studies: 'B.Tech IT, AKGEC',
  batch: '2024–2028',
  cgpa: '8.1 / 10',
  stack: profile.coreStack.slice(0, 6),
  open_to: 'Backend engineering internships',
};

function renderHighlightedLine(line) {
  // Match key-value pair:  "key": value
  const kvMatch = line.match(/^(\s*)("(?:[^"\\]|\\.)*")(\s*:\s*)(.*)$/);
  if (kvMatch) {
    const [, indent, key, colon, rest] = kvMatch;
    return (
      <>
        {indent}
        <span className="text-[#E4E4E7] font-medium">{key}</span>
        <span className="text-console-muted">{colon}</span>
        {renderHighlightedValue(rest)}
      </>
    );
  }
  const indentMatch = line.match(/^(\s*)(.*)$/);
  if (indentMatch) {
    return (
      <>
        {indentMatch[1]}
        {renderHighlightedValue(indentMatch[2])}
      </>
    );
  }
  return line;
}

function renderHighlightedValue(raw) {
  const comma = raw.endsWith(',') ? ',' : '';
  const value = comma ? raw.slice(0, -1) : raw;

  if (value.startsWith('"') && value.endsWith('"')) {
    return (
      <>
        <span className="text-[#86EFAC]">{value}</span>
        <span className="text-console-muted">{comma}</span>
      </>
    );
  }
  if (/^-?\d+(\.\d+)?$/.test(value)) {
    return (
      <>
        <span className="text-amber">{value}</span>
        <span className="text-console-muted">{comma}</span>
      </>
    );
  }
  if (value === 'true' || value === 'false' || value === 'null') {
    return (
      <>
        <span className="text-[#FCA5A5]">{value}</span>
        <span className="text-console-muted">{comma}</span>
      </>
    );
  }
  return <span className="text-console-muted">{raw}</span>;
}

export function Hero({
  theme,
  onToggleTheme,
  onOpenResume,
  onOpenCommandPalette,
  onToggleRecruiterView,
  recruiterView,
  consoleTarget,
}) {
  const sectionRef = useRef(null);
  const spotlightRef = useRef(null);
  const [selectedEndpoint, setSelectedEndpoint] = useState(ENDPOINTS[0].path);
  const [activeTab, setActiveTab] = useState('body');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [projectCategoryFilter, setProjectCategoryFilter] = useState('All');
  const [responseState, setResponseState] = useState({
    status: 200,
    statusText: 'OK',
    durationMs: null,
    body: FALLBACK_ABOUT,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'x-portfolio-api': 'rishabh-v1',
    },
    error: false,
    isFallback: true,
  });

  const executeRequest = useCallback(async (endpointPath) => {
    setSelectedEndpoint(endpointPath);
    setLoading(true);
    const started = performance.now();
    try {
      const res = await fetch(endpointPath, {
        headers: { Accept: 'application/json' },
      });
      const elapsed = Math.max(1, Math.round(performance.now() - started));
      const data = await res.json();
      const collectedHeaders = {};
      res.headers.forEach((value, key) => {
        if (
          ['content-type', 'cache-control', 'x-cache', 'x-portfolio-api', 'x-content-type-options'].includes(
            key.toLowerCase(),
          )
        ) {
          collectedHeaders[key] = value;
        }
      });
      setResponseState({
        status: res.status,
        statusText: res.statusText || (res.ok ? 'OK' : 'Error'),
        durationMs: elapsed,
        body: data,
        headers: collectedHeaders,
        error: !res.ok,
        isFallback: false,
      });
    } catch {
      const elapsed = Math.max(1, Math.round(performance.now() - started));
      setResponseState({
        status: 503,
        statusText: 'Offline',
        durationMs: elapsed,
        body:
          endpointPath === '/api/about'
            ? FALLBACK_ABOUT
            : { error: 'Could not reach the portfolio API right now. Scroll below to read all content.' },
        headers: { 'content-type': 'application/json; charset=utf-8' },
        error: true,
        isFallback: true,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    executeRequest('/api/about');
  }, [executeRequest]);

  useEffect(() => {
    if (consoleTarget && consoleTarget.path) {
      if (consoleTarget.path.startsWith('/api/projects')) {
        const queryIdx = consoleTarget.path.indexOf('?');
        const nextCat =
          queryIdx >= 0
            ? new URLSearchParams(consoleTarget.path.slice(queryIdx + 1)).get('category') || 'All'
            : 'All';
        setProjectCategoryFilter(nextCat);
      }
      executeRequest(consoleTarget.path);
    }
  }, [consoleTarget, executeRequest]);

  const handlePointerMove = (event) => {
    if (!sectionRef.current || !spotlightRef.current || event.pointerType !== 'mouse') return;
    const rect = sectionRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    spotlightRef.current.style.opacity = '1';
    spotlightRef.current.style.background = `radial-gradient(560px circle at ${x}px ${y}px, var(--spotlight), transparent 70%)`;
  };

  const handlePointerLeave = () => {
    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = '0';
    }
  };

  const handleCopyJson = async () => {
    try {
      const content =
        activeTab === 'body'
          ? JSON.stringify(responseState.body, null, 2)
          : JSON.stringify(responseState.headers, null, 2);
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleCopyCurl = async () => {
    try {
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const cmd = buildCurlCommand(origin, selectedEndpoint, 'GET');
      await navigator.clipboard.writeText(cmd);
      setCopiedCurl(true);
      setTimeout(() => setCopiedCurl(false), 1800);
    } catch {
      setCopiedCurl(false);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSelectEndpoint = (basePath) => {
    if (basePath === '/api/projects') {
      const targetPath = buildProjectsQueryPath(projectCategoryFilter);
      executeRequest(targetPath);
      return;
    }
    executeRequest(basePath);
  };

  const handleSelectProjectCategory = (cat) => {
    setProjectCategoryFilter(cat);
    executeRequest(buildProjectsQueryPath(cat));
  };

  const isProjectsEndpoint = selectedEndpoint.startsWith('/api/projects');
  const displayPayload = activeTab === 'body' ? responseState.body : responseState.headers;
  const jsonLines = JSON.stringify(displayPayload, null, 2).split('\n');

  return (
    <section
      id="top"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative py-10 sm:py-14 lg:py-20 border-b border-line overflow-hidden"
    >
      {/* Zero-rerender interactive mouse spotlight */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 hidden md:block"
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8 lg:mb-10">
          <p className="inline-flex items-center gap-2 text-xs sm:text-sm text-muted truncate">
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"
            />
            <span className="truncate">
              {profile.status}
              <span aria-hidden="true" className="mx-2">/</span>
              {profile.location}
            </span>
          </p>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleRecruiterView}
              aria-pressed={recruiterView}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                recruiterView
                  ? 'border-accent bg-accent text-accent-fg'
                  : 'border-line bg-surface text-ink hover:bg-subtle'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Recruiter view</span>
            </button>

            <button
              type="button"
              onClick={onOpenCommandPalette}
              aria-label="Open command palette"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-line bg-surface text-muted hover:text-ink hover:bg-subtle transition-colors whitespace-nowrap shrink-0"
            >
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="font-mono text-xs">Ctrl K</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-line bg-surface text-ink hover:bg-subtle transition-colors whitespace-nowrap shrink-0"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 xl:gap-16 items-start">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 min-w-0 space-y-6 lg:pt-2"
          >
            <div className="space-y-4">
              <h1 className="text-[2.35rem] sm:text-5xl xl:text-[4rem] font-bold tracking-[-0.035em] leading-[1.03] text-ink">
                {profile.headline}
              </h1>
              <p className="text-base sm:text-lg text-muted leading-relaxed max-w-[52ch]">
                {profile.tagline}
              </p>
              <p className="text-sm text-muted leading-relaxed max-w-[52ch]">
                {profile.summary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#projects"
                className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-accent-fg bg-accent hover:bg-accent-hover rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-sm"
              >
                Explore projects
              </a>
              <button
                type="button"
                onClick={onOpenResume}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-ink bg-surface border border-line hover:bg-subtle rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-sm"
              >
                <FileText className="w-4 h-4 text-muted" aria-hidden="true" />
                <span>Download résumé</span>
              </button>
            </div>

            <div className="pt-4 border-t border-line flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-ink underline underline-offset-4 decoration-line hover:decoration-ink transition-colors"
              >
                GitHub
              </a>
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-ink underline underline-offset-4 decoration-line hover:decoration-ink transition-colors"
              >
                LinkedIn
              </a>
              <a
                href={profile.leetcodeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-ink underline underline-offset-4 decoration-line hover:decoration-ink transition-colors"
              >
                LeetCode ({profile.leetcodeHandle})
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 hover:text-ink transition-colors cursor-pointer"
              >
                {copiedEmail ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                    <span className="text-ink font-medium">Email copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy email</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 min-w-0"
          >
            <div className="w-full max-w-full rounded-xl bg-console-bg border border-console-line overflow-hidden shadow-[0_18px_45px_-22px_rgba(0,0,0,0.55)]">
              <div className="px-4 py-3 bg-console-bar border-b border-console-line flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono text-xs font-semibold text-amber shrink-0">
                    GET
                  </span>
                  <span className="font-mono text-xs sm:text-sm text-console-ink truncate">
                    {selectedEndpoint}
                  </span>
                </div>

                <div className="flex items-center gap-3 font-mono text-xs tabular-nums shrink-0">
                  <span
                    className={
                      responseState.error ? 'text-red-300 font-medium' : 'text-amber font-medium'
                    }
                  >
                    {responseState.status} {responseState.statusText}
                  </span>
                  {responseState.durationMs !== null && (
                    <span className="text-console-muted">{responseState.durationMs} ms</span>
                  )}
                  <button
                    type="button"
                    onClick={() => executeRequest(selectedEndpoint)}
                    disabled={loading}
                    aria-label="Replay current API request"
                    className="p-1 rounded text-console-muted hover:text-console-ink transition-colors disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>

              <div
                role="group"
                aria-label="Send API request"
                className="px-3 py-2 bg-console-bg border-b border-console-line flex items-center gap-1.5 overflow-x-auto"
              >
                {ENDPOINTS.map((ep) => {
                  const active =
                    ep.path === '/api/projects'
                      ? isProjectsEndpoint
                      : selectedEndpoint === ep.path;
                  return (
                    <button
                      key={ep.id}
                      type="button"
                      onClick={() => handleSelectEndpoint(ep.path)}
                      aria-pressed={active}
                      className={`px-2.5 py-1.5 rounded-md font-mono text-xs whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'bg-amber text-[#111114] font-semibold'
                          : 'text-console-muted hover:text-console-ink hover:bg-console-bar'
                      }`}
                    >
                      {ep.label}
                    </button>
                  );
                })}
              </div>

              {isProjectsEndpoint && (
                <div
                  role="group"
                  aria-label="Filter /api/projects by category query parameter"
                  className="px-3.5 py-2 bg-console-bar/60 border-b border-console-line flex items-center gap-2 overflow-x-auto"
                >
                  <span className="font-mono text-xs text-console-muted whitespace-nowrap shrink-0">
                    ?category=
                  </span>
                  {projectCategories.map((cat) => {
                    const active = projectCategoryFilter.toLowerCase() === cat.toLowerCase();
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => handleSelectProjectCategory(cat)}
                        aria-pressed={active}
                        className={`px-2 py-0.5 rounded font-mono text-xs whitespace-nowrap shrink-0 border transition-colors ${
                          active
                            ? 'border-amber/70 bg-amber/15 text-amber'
                            : 'border-console-line text-console-muted hover:text-console-ink hover:border-console-muted/50'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="px-4 py-2 border-b border-console-line flex items-center justify-between gap-2">
                <div className="flex items-center gap-1" role="tablist" aria-label="Response view">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'body'}
                    onClick={() => setActiveTab('body')}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      activeTab === 'body'
                        ? 'bg-console-bar text-console-ink'
                        : 'text-console-muted hover:text-console-ink'
                    }`}
                  >
                    Body
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'headers'}
                    onClick={() => setActiveTab('headers')}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      activeTab === 'headers'
                        ? 'bg-console-bar text-console-ink'
                        : 'text-console-muted hover:text-console-ink'
                    }`}
                  >
                    Headers
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handleCopyCurl}
                    aria-label="Copy request as cURL command"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono text-console-muted hover:text-console-ink rounded-md hover:bg-console-bar transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedCurl ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-amber" aria-hidden="true" />
                        <span>cURL copied</span>
                      </>
                    ) : (
                      <>
                        <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>cURL</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyJson}
                    aria-label="Copy response JSON"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono text-console-muted hover:text-console-ink rounded-md hover:bg-console-bar transition-colors whitespace-nowrap shrink-0"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-amber" aria-hidden="true" />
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
              </div>

              <div className="p-4 max-h-[420px] overflow-auto">
                {loading ? (
                  <p className="font-mono text-xs text-console-muted">
                    Sending request to {selectedEndpoint}...
                  </p>
                ) : (
                  <pre className="font-mono text-xs sm:text-[13px] leading-relaxed text-console-ink tabular-nums">
                    <code>
                      {jsonLines.map((line, index) => (
                        <div key={index} className="flex gap-3">
                          <span
                            aria-hidden="true"
                            className="select-none w-5 text-right text-console-muted/45 shrink-0"
                          >
                            {index + 1}
                          </span>
                          <span className="whitespace-pre-wrap break-words min-w-0 flex-1">
                            {renderHighlightedLine(line)}
                          </span>
                        </div>
                      ))}
                    </code>
                  </pre>
                )}
              </div>
            </div>
            <p className="mt-2.5 text-xs text-muted">
              Every button calls a live Express endpoint on this server and measures real round-trip latency.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
