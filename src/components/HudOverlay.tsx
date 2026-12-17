import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Mail,
  Menu,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  ABOUT_METRICS,
  EDUCATION,
  EXPERIENCE,
  EXPERTISE_CLUSTERS,
  ExperienceItem,
  PROFILE,
  PROJECTS,
  ProjectItem,
} from '../data/portfolio';

interface HudOverlayProps {
  scrollProgress: number;
  isMobile: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onJumpToZone: (progress: number) => void;
  onOpenCv: () => void;
  onSelectProject: (project: ProjectItem) => void;
  onSelectExperience: (exp: ExperienceItem) => void;
}

const ZONES = [
  { label: '01 HOME', hall: 'Plaza', progress: 0, range: [0, 0.14] },
  { label: '02 ABOUT', hall: 'Entrance hall', progress: 0.24, range: [0.14, 0.31] },
  { label: '03 EXPERTISE', hall: 'Skills hall', progress: 0.38, range: [0.31, 0.48] },
  { label: '04 EXPERIENCE', hall: 'Career corridor', progress: 0.54, range: [0.48, 0.66] },
  { label: '05 SELECTED WORK', hall: 'Gallery', progress: 0.67, range: [0.66, 0.925] },
  { label: '06 CONTACT', hall: 'Terrace', progress: 1.0, range: [0.925, 1.01] },
];

export function HudOverlay({
  scrollProgress,
  isMobile,
  soundEnabled,
  onToggleSound,
  onJumpToZone,
  onOpenCv,
  onSelectProject,
  onSelectExperience,
}: HudOverlayProps) {
  const [activeClusterId, setActiveClusterId] = useState(EXPERTISE_CLUSTERS[0].id);
  const [showAllExperience, setShowAllExperience] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeZone =
    ZONES.find((z) => scrollProgress >= z.range[0] && scrollProgress < z.range[1]) ?? ZONES[0];

  const meters = String(Math.round(scrollProgress * 200)).padStart(3, '0');
  const activeCluster =
    EXPERTISE_CLUSTERS.find((c) => c.id === activeClusterId) ?? EXPERTISE_CLUSTERS[0];

  const visibleExperience = showAllExperience ? EXPERIENCE : EXPERIENCE.slice(0, 2);

  let activeProject: ProjectItem | null = null;
  let activeProjectIndex = 0;
  if (scrollProgress >= 0.66 && scrollProgress < 0.925) {
    const t = (scrollProgress - 0.66) / (0.925 - 0.66);
    activeProjectIndex = Math.min(PROJECTS.length - 1, Math.max(0, Math.floor(t * PROJECTS.length)));
    activeProject = PROJECTS[activeProjectIndex];
  }

  const handleScrollablePanelWheel = (e: React.WheelEvent<HTMLElement>) => {
    const el = e.currentTarget;
    if (el.scrollHeight <= el.clientHeight + 2) return;
    const atTop = el.scrollTop <= 0 && e.deltaY < 0;
    const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 2 && e.deltaY > 0;
    if (!atTop && !atBottom) {
      e.stopPropagation();
    }
  };

  const handleScrollablePanelTouch = (e: React.TouchEvent<HTMLElement>) => {
    const el = e.currentTarget;
    if (el.scrollHeight > el.clientHeight + 2) {
      e.stopPropagation();
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      soundEngine.playSuccess();
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <div className="hud-layer">
      {/* Unified Frosted Dark Glass Top Bar across ALL scenes */}
      <header className="hud-top">
        <button type="button" className="hud-brand" onClick={() => onJumpToZone(0)}>
          <span className="hud-monogram">[M]</span>
          <span className="hud-name">{PROFILE.shortName}</span>
        </button>

        <nav className="hud-nav" aria-label="Section navigation">
          {ZONES.map((zone) => {
            const isActive = activeZone.label === zone.label;
            return (
              <button
                key={zone.label}
                type="button"
                className={`hud-nav-btn ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onJumpToZone(zone.progress)}
              >
                {zone.label}
              </button>
            );
          })}
        </nav>

        <div className="hud-actions">
          <button
            type="button"
            className={`hud-btn sound-toggle ${soundEnabled ? 'sound-active' : ''}`}
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            <span className="sound-label">{soundEnabled ? 'Sound on' : 'Sound off'}</span>
          </button>
          <button type="button" className="hud-btn quick-cv-btn" onClick={onOpenCv}>
            <FileText size={15} />
            <span>Quick CV</span>
          </button>
          <button type="button" className="hud-status-pill" onClick={() => onJumpToZone(1)}>
            <span className="status-accent-dot" />
            <span>Open to new projects</span>
          </button>
          <button
            type="button"
            className="hud-btn mobile-menu-toggle"
            onClick={() => {
              soundEngine.playClick();
              setMobileMenuOpen((v) => !v);
            }}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? <X size={17} /> : <Menu size={17} />}
            <span>{mobileMenuOpen ? 'Close' : 'Menu'}</span>
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer (matching krupowies.com <= 1020px) */}
      {mobileMenuOpen && (
        <nav className="mobile-nav-drawer" data-lenis-prevent aria-label="Mobile section navigation">
          <div className="mobile-nav-list">
            {ZONES.map((zone) => {
              const isActive = activeZone.label === zone.label;
              return (
                <button
                  key={zone.label}
                  type="button"
                  className={`mobile-nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onJumpToZone(zone.progress);
                  }}
                >
                  <span>{zone.label}</span>
                  <small>{zone.hall}</small>
                </button>
              );
            })}
          </div>
          <div className="mobile-nav-footer">
            <button
              type="button"
              className="btn-accent-primary"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenCv();
              }}
            >
              <FileText size={15} />
              <span>Open Full 2D CV</span>
            </button>
            <a
              href={PROFILE.cvPdf}
              download={PROFILE.cvFileName}
              className="btn-glass-secondary"
              onClick={() => {
                soundEngine.playSuccess();
                setMobileMenuOpen(false);
              }}
            >
              <Download size={15} />
              <span>Download CV (PDF)</span>
            </a>
            <button
              type="button"
              className="btn-glass-secondary"
              onClick={() => {
                setMobileMenuOpen(false);
                onJumpToZone(1);
              }}
            >
              <span className="status-accent-dot" />
              <span>Open to new projects</span>
            </button>
          </div>
        </nav>
      )}

      {/* Right-Edge Vertical Minimap */}
      <aside className="elevation-rail" aria-hidden="true">
        <div className="rail-line">
          <div className="rail-dot" style={{ top: `${scrollProgress * 100}%` }} />
        </div>
        <div className="rail-tag" style={{ top: `${Math.min(86, Math.max(8, scrollProgress * 100))}%` }}>
          {activeZone.hall} &nbsp;{meters} / 200 m
        </div>
      </aside>

      {/* ZONE 01: HOME — Dusk scrim + action-focused headline + CTAs + proof points */}
      {scrollProgress < 0.12 && (
        <>
          <div
            className="hero-scrim"
            aria-hidden="true"
            style={{ opacity: Math.max(0, 1 - scrollProgress / 0.1) }}
          />
          <section
            className="open-hero"
            style={{ opacity: Math.max(0, 1 - scrollProgress / 0.1) }}
          >
            <span className="hero-proof-eyebrow">
              SOFTWARE ENGINEER LEVEL 2 &middot; 3+ YEARS &middot; 10+ LIVE APPS
            </span>
            <h1 className="open-hero-title">{PROFILE.heroHeadline}</h1>
            <p className="open-hero-sub">{PROFILE.heroSubheadline}</p>

            <div className="hero-cta-group">
              <button
                type="button"
                className="btn-accent-primary"
                onClick={() => onJumpToZone(0.67)}
              >
                <span>View selected work</span>
              </button>
              <button
                type="button"
                className="btn-glass-secondary"
                onClick={() => onJumpToZone(1.0)}
              >
                <span>Get in touch</span>
              </button>
              {isMobile && (
                <button type="button" className="btn-glass-secondary" onClick={onOpenCv}>
                  <span>Lightweight 2D CV</span>
                </button>
              )}
            </div>
          </section>

          <footer
            className="open-hero-footer"
            style={{ opacity: Math.max(0, 1 - scrollProgress / 0.1) }}
          >
            <ul className="hero-pillars">
              <li>Generative AI &amp; RAG</li>
              <li>Flutter &amp; SwiftUI</li>
              <li>Realtime &amp; Socket.IO</li>
              <li>Agentic Workflows</li>
            </ul>

            <div className="hero-meta-cols">
              <div>
                <span className="meta-k">Experience</span>
                <span className="meta-v">3+ Years Production</span>
              </div>
              <div>
                <span className="meta-k">Shipped</span>
                <span className="meta-v">10+ Live Store Apps</span>
              </div>
              <div>
                <span className="meta-k">Current Role</span>
                <span className="meta-v">Level 2 @ Jumppace</span>
              </div>
              <div>
                <span className="meta-k">Based in</span>
                <span className="meta-v">{PROFILE.location}</span>
              </div>
            </div>

            <button
              type="button"
              className="hero-scroll-cta"
              onClick={() => onJumpToZone(0.24)}
            >
              <span>SCROLL</span>
              <ArrowDown size={15} />
            </button>
          </footer>
        </>
      )}

      {/* ZONE 02: ABOUT — Unified dark glass card + high-contrast accent emphasis */}
      {scrollProgress >= 0.14 && scrollProgress < 0.31 && (
        <section
          className="hall-right-panel glass-card"
          data-lenis-prevent={isMobile || undefined}
          onWheel={handleScrollablePanelWheel}
          onTouchMove={handleScrollablePanelTouch}
        >
          <h2 className="hall-headline">
            I&rsquo;m not just a mobile dev &mdash;{' '}
            <span className="emphasis-accent">I engineer end-to-end systems.</span>
          </h2>
          <p className="hall-body">{PROFILE.summary}</p>

          <div className="about-metrics-row">
            {ABOUT_METRICS.map((m) => (
              <div key={m.label}>
                <strong className="metric-big">{m.value}</strong>
                <span className="metric-sub">{m.label}</span>
              </div>
            ))}
          </div>

          <div className="about-worked-with">
            <span className="tiny-label">Production Releases</span>
            <p>Highland Care, ResQ, Caribo Bahamas, Active SOS, ONQ Hospitality, Pley, Grid Iron Stats</p>
          </div>
        </section>
      )}

      {/* ZONE 03: EXPERTISE — Unified dark glass cards + mobile-safe wrapper */}
      {scrollProgress >= 0.31 && scrollProgress < 0.48 && (
        <div
          className="expertise-stage"
          data-lenis-prevent={isMobile || undefined}
          onWheel={handleScrollablePanelWheel}
          onTouchMove={handleScrollablePanelTouch}
        >
          <section className="hall-left-panel glass-card">
            <h2 className="skills-headline">
              How I deliver{' '}
              <span className="emphasis-accent">results.</span>
            </h2>
            <div className="cluster-buttons">
              {EXPERTISE_CLUSTERS.map((cluster) => (
                <button
                  key={cluster.id}
                  type="button"
                  className={`cluster-btn ${cluster.id === activeCluster.id ? 'active' : ''}`}
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveClusterId(cluster.id);
                  }}
                >
                  {cluster.label}
                </button>
              ))}
            </div>
          </section>

          <section
            className="hall-right-panel glass-card"
            data-lenis-prevent={isMobile || undefined}
            onWheel={handleScrollablePanelWheel}
            onTouchMove={handleScrollablePanelTouch}
          >
            <span className="mono-count">{activeCluster.technologies.length} technologies</span>
            <h2 className="cluster-title">{activeCluster.title}</h2>
            <p className="hall-body">{activeCluster.description}</p>
            <div className="cluster-tech-pills">
              {activeCluster.technologies.map((tech) => (
                <span key={tech} className="cluster-tech-pill">
                  {tech}
                </span>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ZONE 04: EXPERIENCE — Unified dark glass card + generous padding + Show All toggle */}
      {scrollProgress >= 0.48 && scrollProgress < 0.66 && (
        <section
          className="hall-right-panel glass-card"
          data-lenis-prevent
          onWheel={handleScrollablePanelWheel}
          onTouchMove={handleScrollablePanelTouch}
        >
          <div className="panel-head-row">
            <h2 className="cluster-title" style={{ margin: 0 }}>
              Experience
            </h2>
            <button
              type="button"
              className="expand-roles-btn"
              onClick={() => {
                soundEngine.playClick();
                setShowAllExperience((v) => !v);
              }}
            >
              <span>{showAllExperience ? 'Show latest 2' : `Show all ${EXPERIENCE.length} roles`}</span>
              {showAllExperience ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>
          </div>

          <div className="career-list">
            {visibleExperience.map((exp) => (
              <button
                key={exp.role + exp.period}
                type="button"
                className="career-entry"
                onClick={() => onSelectExperience(exp)}
              >
                <div className="career-entry-head">
                  <span className="career-period">{exp.period}</span>
                  <span className="career-company">{exp.company}</span>
                </div>
                <strong className="career-role">{exp.role}</strong>
                <p className="career-summary">{exp.bullets[0]}</p>
              </button>
            ))}
          </div>

          <div className="career-edu-foot">
            <span className="tiny-label">Education</span>
            <div className="edu-line">
              <strong>{EDUCATION.degree}</strong> &middot; {EDUCATION.school} (GPA: {EDUCATION.gpa})
            </div>
          </div>
        </section>
      )}

      {/* ZONE 05: SELECTED WORK — Larger dark glass card opposite active iPhone 18 Pro Max */}
      {activeProject && (
        <section
          className={`${
            activeProjectIndex % 2 === 0 ? 'hall-right-panel' : 'hall-left-spotlight'
          } glass-card work-card`}
          data-lenis-prevent={isMobile || undefined}
          onWheel={handleScrollablePanelWheel}
          onTouchMove={handleScrollablePanelTouch}
        >
          <span className="gallery-eyebrow">
            0{activeProjectIndex + 1} / 0{PROJECTS.length} &middot; {activeProject.category}
          </span>
          <h2 className="gallery-title">{activeProject.title}</h2>
          <p className="gallery-role">{activeProject.role}</p>
          <p className="gallery-summary">{activeProject.summary}</p>
          <p className="gallery-stack">{activeProject.stack.join(' · ')}</p>

          <div className="gallery-actions">
            <button
              type="button"
              className="btn-accent-primary"
              onClick={() => onSelectProject(activeProject!)}
            >
              <span>Inspect details</span>
              <ExternalLink size={15} />
            </button>
            {activeProject.links.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-glass-secondary"
              >
                <span>{link.label}</span>
                <ExternalLink size={14} />
              </a>
            ))}
          </div>
        </section>
      )}

      {/* ZONE 06: CONTACT — Centered safely inside widened [  ] monument with 44px+ touch targets */}
      {scrollProgress >= 0.925 && (
        <>
          <section
            className="contact-terrace-overlay"
            data-lenis-prevent={isMobile || undefined}
            onWheel={handleScrollablePanelWheel}
            onTouchMove={handleScrollablePanelTouch}
          >
            <h2 className="contact-headline">
              Ready to build{' '}
              <span className="emphasis-accent">something great?</span>
            </h2>
            <p className="contact-sub">
              Whether it&rsquo;s a cross-platform mobile app, a RAG &amp; Agentic AI workflow, or an
              end-to-end product build &mdash; let&rsquo;s talk about making it happen.
            </p>

            <div className="contact-primary-actions">
              <a href={`mailto:${PROFILE.email}`} className="btn-accent-primary btn-lg">
                <Mail size={17} />
                <span>Email me</span>
              </a>
              <button type="button" className="btn-glass-secondary btn-lg" onClick={copyEmail}>
                {copiedEmail ? <Check size={17} /> : <Copy size={17} />}
                <span>{copiedEmail ? 'Email copied' : `Copy ${PROFILE.email}`}</span>
              </button>
            </div>

            <div className="contact-pills-row">
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-glass-secondary"
              >
                LinkedIn ↗
              </a>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-glass-secondary"
              >
                GitHub ↗
              </a>
              <a href="tel:+923040052404" className="btn-glass-secondary">
                {PROFILE.phone}
              </a>
              <button type="button" className="btn-glass-secondary" onClick={onOpenCv}>
                Quick CV ↗
              </button>
              <a
                href={PROFILE.cvPdf}
                download={PROFILE.cvFileName}
                className="btn-glass-secondary"
                onClick={() => soundEngine.playSuccess()}
              >
                <Download size={15} />
                <span>Download CV</span>
              </a>
            </div>
          </section>

          <footer className="terrace-footer">
            <span>&copy; 2026 {PROFILE.name}</span>
            <span>{PROFILE.role} &middot; {PROFILE.location}</span>
            <button type="button" className="back-to-top-btn" onClick={() => onJumpToZone(0)}>
              <span>BACK TO TOP</span>
              <ArrowUp size={14} />
            </button>
          </footer>
        </>
      )}
    </div>
  );
}
