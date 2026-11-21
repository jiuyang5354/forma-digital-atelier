import { useEffect } from 'react';
import { SELECTED_WORKS, type WorkItem } from '../data/studioData';

interface WorkDossierModalProps {
  work: WorkItem | null;
  onClose: () => void;
  onSelectWork: (work: WorkItem) => void;
}

export function WorkDossierModal({
  work,
  onClose,
  onSelectWork,
}: WorkDossierModalProps) {
  useEffect(() => {
    if (!work) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [work, onClose]);

  if (!work) return null;

  const currentIdx = SELECTED_WORKS.findIndex((item) => item.id === work.id);
  const prevWork =
    SELECTED_WORKS[(currentIdx - 1 + SELECTED_WORKS.length) % SELECTED_WORKS.length];
  const nextWork = SELECTED_WORKS[(currentIdx + 1) % SELECTED_WORKS.length];

  return (
    <div
      className="dossier-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-title"
      onClick={onClose}
    >
      <div
        className="dossier-drawer"
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent
      >
        <div className="dossier-drawer__topbar">
          <span className="mono-label">
            EXHIBITION DOSSIER / PLATE {work.index} · {work.year}
          </span>
          <button
            type="button"
            className="dossier-drawer__close"
            onClick={onClose}
            data-cursor="CLOSE"
          >
            Close [ESC]
          </button>
        </div>

        <div>
          <span className="mono-label">
            {work.client} — {work.location}
          </span>
          <h3 id="dossier-title" className="dossier-drawer__title" style={{ marginTop: '8px' }}>
            {work.title}
          </h3>
          <p className="work-plate__discipline" style={{ marginTop: '6px' }}>
            {work.discipline}
          </p>
        </div>

        <img
          src={work.image}
          alt={work.title}
          className="dossier-drawer__hero-img"
        />

        <p style={{ fontSize: '16px', lineHeight: 1.7, color: 'var(--ink)' }}>
          {work.summary}
        </p>

        <div className="dossier-drawer__metrics">
          {work.metrics.map((metric) => (
            <div key={metric.label} className="dossier-drawer__metric">
              <span className="mono-label">{metric.label}</span>
              <span className="dossier-drawer__metric-val">{metric.value}</span>
            </div>
          ))}
        </div>

        <div className="dossier-drawer__columns">
          <div>
            <span className="mono-label">ARCHITECTURAL BRIEF</span>
            <p
              style={{
                marginTop: '10px',
                fontSize: '14px',
                color: 'var(--ink-secondary)',
              }}
            >
              {work.challenge}
            </p>
          </div>
          <div>
            <span className="mono-label">SPATIAL EXECUTION</span>
            <p
              style={{
                marginTop: '10px',
                fontSize: '14px',
                color: 'var(--ink-secondary)',
              }}
            >
              {work.spatialApproach}
            </p>
          </div>
        </div>

        <div>
          <span className="mono-label">DELIVERABLES &amp; SYSTEM ARCHITECTURE</span>
          <ul className="dossier-drawer__deliverables" style={{ marginTop: '12px' }}>
            {work.deliverables.map((item, idx) => (
              <li key={item}>
                <span>{item}</span>
                <span className="mono-label">0{idx + 1}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="dossier-drawer__nav">
          <button
            type="button"
            className="utility-chip"
            onClick={() => onSelectWork(prevWork)}
            data-cursor="PREV"
          >
            ← {prevWork.index} {prevWork.title}
          </button>
          <button
            type="button"
            className="utility-chip"
            onClick={() => onSelectWork(nextWork)}
            data-cursor="NEXT"
          >
            {nextWork.index} {nextWork.title} →
          </button>
        </div>
      </div>
    </div>
  );
}
