import { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { SELECTED_WORKS, type WorkItem } from '../data/studioData';
import { studioRuntime } from '../state/studioStore';
import { HoverImageList } from './twentyfirst/HoverImageList';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface SelectedWorksSectionProps {
  reducedMotion: boolean;
  onSelectWork: (work: WorkItem) => void;
}

export function SelectedWorksSection({
  reducedMotion,
  onSelectWork,
}: SelectedWorksSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [viewMode, setViewMode] = useState<'plates' | 'index'>('plates');

  useGSAP(
    () => {
      if (reducedMotion || !sectionRef.current || viewMode !== 'plates') return;

      const plates = gsap.utils.toArray<HTMLElement>('.work-plate', sectionRef.current);
      plates.forEach((plate) => {
        const img = plate.querySelector<HTMLElement>('.work-plate__img');
        gsap.from(plate, {
          y: 44,
          opacity: 0,
          duration: 0.9,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: plate,
            start: 'top 88%',
            once: true,
          },
        });

        if (img) {
          gsap.fromTo(
            img,
            { yPercent: -8 },
            {
              yPercent: 8,
              ease: 'none',
              scrollTrigger: {
                trigger: plate,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.6,
              },
            },
          );
        }
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion, viewMode], revertOnUpdate: true },
  );

  const indexItems = SELECTED_WORKS.map((work) => ({
    id: work.id,
    index: work.index,
    title: work.title,
    discipline: work.discipline,
    client: work.client,
    location: work.location,
    year: work.year,
    image: work.image,
    alt: `${work.title} — ${work.discipline}`,
  }));

  return (
    <section
      id="works"
      ref={sectionRef}
      className="works-section"
      aria-labelledby="works-heading"
    >
      <div className="container">
        <div className="section-header-bar">
          <div className="section-header-bar__index">
            <span className="section-header-bar__dot" aria-hidden="true" />
            <span className="mono-label">03 / 06</span>
          </div>
          <div className="section-header-bar__title">
            <span className="mono-label">SELECTED EXHIBITIONS &amp; COMMISSIONS</span>
          </div>
          <div className="section-header-bar__meta">
            <span className="mono-label">ARCHIVE 2025 — 2026</span>
          </div>
        </div>

        <div className="works-intro">
          <div className="works-intro__left">
            <h2 id="works-heading" className="works-intro__title">
              Selected <span>Works</span>
            </h2>
            <div
              className="works-view-switch"
              role="tablist"
              aria-label="Selected Works View Mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'plates'}
                className={`works-view-switch__btn${viewMode === 'plates' ? ' is-active' : ''}`}
                onClick={() => setViewMode('plates')}
                data-cursor="PLATES"
              >
                01 / Curated Plates
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'index'}
                className={`works-view-switch__btn${viewMode === 'index' ? ' is-active' : ''}`}
                onClick={() => setViewMode('index')}
                data-cursor="INDEX"
              >
                02 / Swiss Index
              </button>
            </div>
          </div>

          <p className="works-intro__note">
            Four commissions spanning architecture, couture, acoustic hardware,
            and contemporary museum curation. Switch between asymmetric gallery
            plates and the interactive Swiss hover ledger—both shift the live 3D
            sculpture&apos;s physical material in real time.
          </p>
        </div>

        {viewMode === 'plates' ? (
          <div className="works-editorial-flow">
            {SELECTED_WORKS.map((work, idx) => (
              <article
                key={work.id}
                className={`work-plate work-plate--${work.aspectClass}`}
                role="button"
                tabIndex={0}
                aria-label={`Open exhibition dossier for ${work.title}`}
                data-cursor="INSPECT"
                onMouseEnter={() => {
                  studioRuntime.hoveredWorkIndex = idx;
                }}
                onMouseLeave={() => {
                  studioRuntime.hoveredWorkIndex = -1;
                }}
                onFocus={() => {
                  studioRuntime.hoveredWorkIndex = idx;
                }}
                onBlur={() => {
                  studioRuntime.hoveredWorkIndex = -1;
                }}
                onClick={() => onSelectWork(work)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectWork(work);
                  }
                }}
              >
                <div className="work-plate__frame">
                  <img
                    src={work.image}
                    alt={`${work.title} — ${work.discipline}`}
                    className="work-plate__img"
                    loading="lazy"
                  />
                  <span className="work-plate__frame-index">
                    PLATE {work.index} · {work.location.toUpperCase()}
                  </span>
                </div>

                <div className="work-plate__meta">
                  <div className="work-plate__title-group">
                    <h3 className="work-plate__title">
                      <span>{work.title}</span>
                    </h3>
                    <span className="work-plate__discipline">{work.discipline}</span>
                  </div>

                  <div className="work-plate__right">
                    <span className="mono-label">
                      {work.client} / {work.year}
                    </span>
                    <span className="work-plate__inspect">Open Dossier ↗</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <HoverImageList
            items={indexItems}
            reducedMotion={reducedMotion}
            onHoverIndexChange={(idx) => {
              studioRuntime.hoveredWorkIndex = idx;
            }}
            onSelectItem={(idx) => {
              const target = SELECTED_WORKS[idx];
              if (target) onSelectWork(target);
            }}
          />
        )}
      </div>
    </section>
  );
}
