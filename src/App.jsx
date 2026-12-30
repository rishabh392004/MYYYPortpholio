import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { profile } from './data/profile';
import { getNextTheme, resolveInitialTheme } from './utils/portfolio';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProjectsSection } from './components/ProjectsSection';
import { LeetCodeSection } from './components/LeetCodeSection';
import { GitHubActivitySection } from './components/GitHubActivitySection';
import { AchievementsSection } from './components/AchievementsSection';
import { ContactSection } from './components/ContactSection';
import { ResumeModal } from './components/ResumeModal';
import { RecruiterViewModal } from './components/RecruiterViewModal';
import { CommandPalette } from './components/CommandPalette';
import { Footer } from './components/Footer';
import { ScrollProgressBar } from './components/ScrollMotion';
import { AmbientBackground } from './components/AmbientBackground';

function getStoredTheme() {
  try {
    return window.localStorage.getItem('portfolio-theme');
  } catch {
    return null;
  }
}

export default function App() {
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'light';
    return resolveInitialTheme(
      getStoredTheme(),
      window.matchMedia('(prefers-color-scheme: dark)').matches,
    );
  });
  const [activeSection, setActiveSection] = useState('');
  const [resumeOpen, setResumeOpen] = useState(false);
  const [recruiterOpen, setRecruiterOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [leetcodeStats, setLeetcodeStats] = useState(null);
  const [consoleTarget, setConsoleTarget] = useState(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem('portfolio-theme', theme);
    } catch {
      // Ignore storage errors in restricted contexts.
    }
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -65% 0px', threshold: 0 },
    );

    profile.navItems.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((current) => getNextTheme(current));
  }, []);

  const handleJumpToSection = useCallback((sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleRunEndpoint = useCallback((path) => {
    setConsoleTarget({ path, nonce: Date.now() });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="relative min-h-screen flex flex-col bg-canvas text-ink">
        <AmbientBackground />

        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-accent focus:text-accent-fg focus:text-sm focus:font-medium"
        >
          Skip to main content
        </a>

        <Header activeSection={activeSection} />
        <ScrollProgressBar />

        <main id="main-content" className="relative z-10 flex-1">
          <Hero
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onOpenResume={() => setResumeOpen(true)}
            onOpenCommandPalette={() => setPaletteOpen(true)}
            onToggleRecruiterView={() => setRecruiterOpen((prev) => !prev)}
            recruiterView={recruiterOpen}
            consoleTarget={consoleTarget}
          />
          <ProjectsSection onRunEndpoint={handleRunEndpoint} />
          <AchievementsSection />
          <LeetCodeSection onStatsLoaded={setLeetcodeStats} />
          <GitHubActivitySection />
          <ContactSection />
        </main>

        <Footer theme={theme} onToggleTheme={handleToggleTheme} />

        <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
        <RecruiterViewModal
          open={recruiterOpen}
          onClose={() => setRecruiterOpen(false)}
          leetcodeStats={leetcodeStats}
          onOpenResume={() => setResumeOpen(true)}
          onJumpToContact={() => handleJumpToSection('contact')}
        />
        <CommandPalette
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
          onJumpToSection={handleJumpToSection}
          onRunEndpoint={handleRunEndpoint}
          onToggleRecruiterView={() => setRecruiterOpen((prev) => !prev)}
          onToggleTheme={handleToggleTheme}
          onOpenResume={() => setResumeOpen(true)}
          theme={theme}
        />
      </div>
    </MotionConfig>
  );
}
