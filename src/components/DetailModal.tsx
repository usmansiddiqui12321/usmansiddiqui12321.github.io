import { ExternalLink, X } from 'lucide-react';
import { ExperienceItem, ProjectItem } from '../data/portfolio';

interface DetailModalProps {
  project: ProjectItem | null;
  experience: ExperienceItem | null;
  onClose: () => void;
}

export function DetailModal({ project, experience, onClose }: DetailModalProps) {
  if (!project && !experience) return null;

  return (
    <div className="modal-backdrop" data-lenis-prevent onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-panel" data-lenis-prevent onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close panel">
          <X size={18} />
        </button>

        {project && (
          <>
            <span className="modal-eyebrow">{project.category}</span>
            <h2 className="modal-title">{project.title}</h2>
            <p className="modal-summary">{project.summary}</p>

            <div className="modal-section">
              <h3>Engineering Highlights</h3>
              <ul className="modal-list">
                {project.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="modal-section">
              <h3>Stack</h3>
              <div className="tag-row">
                {project.stack.map((tech) => (
                  <span key={tech} className="tag-pill">
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="modal-actions">
              {project.links.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  <span>Open on {link.label}</span>
                  <ExternalLink size={15} />
                </a>
              ))}
            </div>
          </>
        )}

        {experience && (
          <>
            <span className="modal-eyebrow">{experience.period}</span>
            <h2 className="modal-title">{experience.role}</h2>
            <p className="modal-subtitle">
              {experience.company} &middot; {experience.location}
            </p>

            <div className="modal-section">
              <h3>Key Contributions</h3>
              <ul className="modal-list">
                {experience.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
