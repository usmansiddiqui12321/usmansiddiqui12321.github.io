import { useState } from 'react';
import { Check, Copy, Download, ExternalLink, Mail, Phone, X } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { EDUCATION, EXPERIENCE, PROFILE, PROJECTS, SKILLS } from '../data/portfolio';

interface QuickCvModalProps {
  open: boolean;
  onClose: () => void;
}

export function QuickCvModal({ open, onClose }: QuickCvModalProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <div className="modal-backdrop" data-lenis-prevent onClick={onClose} role="dialog" aria-modal="true">
      <div className="cv-panel" data-lenis-prevent onClick={(e) => e.stopPropagation()}>
        <div className="cv-header">
          <div>
            <span className="modal-eyebrow">Quick 2D / Recruiter View</span>
            <h2 className="cv-name">{PROFILE.name}</h2>
            <p className="cv-role">{PROFILE.role}</p>
          </div>
          <a
            href={PROFILE.cvPdf}
            download={PROFILE.cvFileName}
            className="btn-accent-primary cv-download-btn"
            onClick={() => soundEngine.playSuccess()}
          >
            <Download size={15} />
            <span>Download CV (PDF)</span>
          </a>
          <button className="modal-close" onClick={onClose} aria-label="Close CV view">
            <X size={18} />
          </button>
        </div>

        <div className="cv-contact-bar">
          <a href={`mailto:${PROFILE.email}`} className="cv-chip">
            <Mail size={14} />
            <span>{PROFILE.email}</span>
          </a>
          <button type="button" onClick={copyEmail} className="cv-chip cv-chip-btn">
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? 'Copied' : 'Copy Email'}</span>
          </button>
          <a href="tel:+923040052404" className="cv-chip">
            <Phone size={14} />
            <span>{PROFILE.phone}</span>
          </a>
          <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" className="cv-chip">
            <span>LinkedIn</span>
            <ExternalLink size={13} />
          </a>
          <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" className="cv-chip">
            <span>GitHub</span>
            <ExternalLink size={13} />
          </a>
        </div>

        <p className="cv-summary">{PROFILE.summary}</p>

        <div className="cv-section">
          <h3>Shipped Production Apps ({PROJECTS.length})</h3>
          <div className="cv-projects-grid">
            {PROJECTS.map((project) => (
              <div key={project.id} className="cv-card">
                <div className="cv-card-top">
                  <strong>{project.title}</strong>
                  <div className="cv-card-links">
                    {project.links.map((link) => (
                      <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
                        {link.label} ↗
                      </a>
                    ))}
                  </div>
                </div>
                <p>{project.summary}</p>
                <div className="tag-row">
                  {project.stack.map((tech) => (
                    <span key={tech} className="tag-pill">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="cv-section">
          <h3>Experience</h3>
          <div className="cv-exp-list">
            {EXPERIENCE.map((exp) => (
              <div key={exp.role + exp.period} className="cv-card">
                <div className="cv-card-top">
                  <div>
                    <strong>{exp.role}</strong> &middot; <span className="muted">{exp.company}</span>
                  </div>
                  <span className="mono-date">{exp.period}</span>
                </div>
                <ul className="modal-list">
                  {exp.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="cv-section">
          <h3>Technical Skills &amp; Education</h3>
          <div className="cv-skills-grid">
            {SKILLS.map((group) => (
              <div key={group.category} className="cv-card">
                <strong className="skill-heading">{group.category}</strong>
                <div className="tag-row">
                  {group.items.map((item) => (
                    <span key={item} className="tag-pill">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
            <div className="cv-card">
              <strong className="skill-heading">Education</strong>
              <p style={{ marginTop: 6 }}>
                <strong>{EDUCATION.degree}</strong>
                <br />
                <span className="muted">
                  {EDUCATION.school} &middot; GPA: {EDUCATION.gpa}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
