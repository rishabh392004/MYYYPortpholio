import { ArrowUpRight } from 'lucide-react';
import { achievements, education, responsibilities } from '../data/experience';
import { skillGroups } from '../data/skills';
import { ScrollReveal } from './ScrollMotion';

export function AchievementsSection() {
  return (
    <section id="achievements" className="py-16 sm:py-20 border-b border-line">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-12">
        <ScrollReveal>
          <div className="space-y-2 max-w-xl">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink">
              Beyond the code
            </h2>
            <p className="text-base text-muted leading-relaxed">
              Hackathon milestones, campus leadership, education, and core technical stack.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid md:grid-cols-3 gap-8 lg:gap-10">
          <div className="space-y-4">
            <h3 className="font-mono text-xs text-muted">Achievements</h3>
            <div className="divide-y divide-line border-t border-b border-line">
              {achievements.map((item) => (
                <div key={item.title} className="py-4 space-y-1.5">
                  <h4 className="text-sm font-semibold text-ink">{item.title}</h4>
                  <p className="text-sm text-muted leading-relaxed">{item.detail}</p>
                  {item.link && (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-hover pt-0.5"
                    >
                      {item.linkLabel}
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-mono text-xs text-muted">Position of responsibility</h3>
            <div className="divide-y divide-line border-t border-b border-line">
              {responsibilities.map((item) => (
                <div key={item.role} className="py-4 space-y-1">
                  <p className="font-mono text-xs text-muted">{item.location}</p>
                  <h4 className="text-sm font-semibold text-ink">{item.role}</h4>
                  <p className="text-xs text-muted">{item.organization}</p>
                  <p className="text-sm text-muted leading-relaxed pt-1">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-mono text-xs text-muted">Education</h3>
            <div className="divide-y divide-line border-t border-b border-line">
              {education.map((edu) => (
                <div key={edu.institution} className="py-4 space-y-1">
                  <p className="font-mono text-xs text-muted tabular-nums">
                    {edu.period}
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    {edu.location}
                  </p>
                  <h4 className="text-sm font-semibold text-ink">{edu.institution}</h4>
                  <p className="text-sm text-muted">{edu.degree}</p>
                  <p className="font-mono text-xs text-ink tabular-nums pt-0.5">{edu.score}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-line">
          <h3 className="font-mono text-xs text-muted mb-5">Technical stack</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {skillGroups.map((group) => (
              <div key={group.category} className="space-y-2.5">
                <h4 className="text-sm font-semibold text-ink">{group.category}</h4>
                <ul className="space-y-1.5 text-sm text-muted">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
