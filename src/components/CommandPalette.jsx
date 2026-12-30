import { useEffect, useMemo, useRef, useState } from 'react';
import { CornerDownLeft, Search, X } from 'lucide-react';
import { profile } from '../data/profile';

export function CommandPalette({
  open,
  onClose,
  onJumpToSection,
  onRunEndpoint,
  onToggleRecruiterView,
  onToggleTheme,
  onOpenResume,
  theme,
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  const actions = useMemo(
    () => [
      { id: 'nav-projects', group: 'Navigate', label: 'Jump to Projects', hint: '#projects', run: () => onJumpToSection('projects') },
      { id: 'nav-leetcode', group: 'Navigate', label: 'Jump to LeetCode streak & stats', hint: '#leetcode', run: () => onJumpToSection('leetcode') },
      { id: 'nav-github', group: 'Navigate', label: 'Jump to GitHub activity', hint: '#github', run: () => onJumpToSection('github') },
      { id: 'nav-achievements', group: 'Navigate', label: 'Jump to Beyond the code', hint: '#achievements', run: () => onJumpToSection('achievements') },
      { id: 'nav-contact', group: 'Navigate', label: 'Jump to Contact (POST /contact)', hint: '#contact', run: () => onJumpToSection('contact') },
      { id: 'api-about', group: 'API Console', label: 'Send GET /api/about', hint: '200 OK', run: () => onRunEndpoint('/api/about') },
      { id: 'api-projects', group: 'API Console', label: 'Send GET /api/projects', hint: '200 OK', run: () => onRunEndpoint('/api/projects') },
      { id: 'api-projects-backend', group: 'API Console', label: 'Send GET /api/projects?category=Backend', hint: 'filter', run: () => onRunEndpoint('/api/projects?category=Backend') },
      { id: 'api-leetcode', group: 'API Console', label: 'Send GET /api/leetcode', hint: 'live', run: () => onRunEndpoint('/api/leetcode') },
      { id: 'api-achievements', group: 'API Console', label: 'Send GET /api/achievements', hint: '200 OK', run: () => onRunEndpoint('/api/achievements') },
      { id: 'api-health', group: 'API Console', label: 'Send GET /api/health', hint: '200 OK', run: () => onRunEndpoint('/api/health') },
      { id: 'act-recruiter', group: 'Actions', label: 'Toggle Recruiter view', hint: 'summary', run: onToggleRecruiterView },
      { id: 'act-resume', group: 'Actions', label: 'Preview or download résumé PDF', hint: 'PDF', run: onOpenResume },
      {
        id: 'act-theme',
        group: 'Actions',
        label: theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode',
        hint: 'theme',
        run: onToggleTheme,
      },
      {
        id: 'act-copy-email',
        group: 'Actions',
        label: `Copy email (${profile.email})`,
        hint: 'copy',
        run: () => navigator.clipboard?.writeText(profile.email),
      },
    ],
    [onJumpToSection, onOpenResume, onRunEndpoint, onToggleRecruiterView, onToggleTheme, theme],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q) ||
        a.hint.toLowerCase().includes(q),
    );
  }, [actions, query]);

  useEffect(() => {
    if (!open) return undefined;
    setQuery('');
    setActiveIndex(0);
    const id = setTimeout(() => inputRef.current?.focus(), 20);
    return () => clearTimeout(id);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveIndex((prev) => (filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0));
      } else if (event.key === 'Enter' && filtered[activeIndex]) {
        event.preventDefault();
        filtered[activeIndex].run();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, filtered, onClose, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-navy/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-line bg-surface shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-line">
          <Search className="w-4 h-4 text-muted shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump to a section, run an endpoint, or download résumé..."
            className="flex-1 bg-transparent text-sm text-ink placeholder:text-muted/80 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="p-1 rounded text-muted hover:text-ink"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <ul className="max-h-80 overflow-y-auto py-2" role="listbox" aria-label="Commands">
          {filtered.length === 0 ? (
            <li className="px-4 py-6 text-center text-sm text-muted">
              No matching commands.
            </li>
          ) : (
            filtered.map((item, index) => {
              const active = index === activeIndex;
              return (
                <li key={item.id} role="option" aria-selected={active}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => {
                      item.run();
                      onClose();
                    }}
                    className={`w-full px-4 py-2.5 flex items-center justify-between gap-4 text-left text-sm transition-colors ${
                      active ? 'bg-accent-soft text-ink' : 'text-ink hover:bg-subtle'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="font-medium block truncate">{item.label}</span>
                      <span className="text-xs text-muted">{item.group}</span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted shrink-0">
                      <span>{item.hint}</span>
                      {active && <CornerDownLeft className="w-3 h-3 text-accent" aria-hidden="true" />}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}
