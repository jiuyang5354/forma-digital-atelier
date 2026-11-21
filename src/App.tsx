import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArchitecturalNav } from './components/ArchitecturalNav';
import { BottomUtilityBar } from './components/BottomUtilityBar';
import { ContactSection } from './components/ContactSection';
import { CustomCursor } from './components/CustomCursor';
import { DigitalSculptureSection } from './components/DigitalSculptureSection';
import { HeroSection } from './components/HeroSection';
import { ManifestoSection } from './components/ManifestoSection';
import { Preloader } from './components/Preloader';
import { ProcessSection } from './components/ProcessSection';
import { SelectedWorksSection } from './components/SelectedWorksSection';
import { TweaksPanel } from './components/TweaksPanel';
import { WorkDossierModal } from './components/WorkDossierModal';
import type { WorkItem } from './data/studioData';
import {
  DEFAULT_STUDIO_CONFIG,
  studioRuntime,
  type StudioConfig,
} from './state/studioStore';
import { SceneCanvas } from './three/SceneCanvas';

gsap.registerPlugin(ScrollTrigger);

function getInitialReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function App() {
  const [config, setConfig] = useState<StudioConfig>(() => ({
    ...DEFAULT_STUDIO_CONFIG,
    reducedMotion: getInitialReducedMotion(),
  }));
  const [preloaderDone, setPreloaderDone] = useState(() => getInitialReducedMotion());
  const [activeChapter, setActiveChapter] = useState(1);
  const [selectedWork, setSelectedWork] = useState<WorkItem | null>(null);
  const [tweaksOpen, setTweaksOpen] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);
  const heroBgWordmarkRef = useRef<HTMLDivElement>(null);

  const updateConfig = useCallback((patch: Partial<StudioConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  // Apply declared design tokens on root HTML element
  useEffect(() => {
    document.documentElement.dataset.surface = config.surface;
    document.documentElement.dataset.accent = config.accent;
  }, [config.surface, config.accent]);

  // Keyboard shortcut [T] toggles hidden Tweaks panel outside text inputs
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key.toLowerCase() === 't' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        setTweaksOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Synchronize Lenis smooth scroll + GSAP ScrollTrigger + 3D runtime progress
  useEffect(() => {
    const syncNativeProgress = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      studioRuntime.scrollProgress = progress;
      ScrollTrigger.update();
    };

    if (config.reducedMotion) {
      window.addEventListener('scroll', syncNativeProgress, { passive: true });
      syncNativeProgress();
      return () => {
        window.removeEventListener('scroll', syncNativeProgress);
      };
    }

    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', (e: { progress: number; velocity: number }) => {
      studioRuntime.scrollProgress = Number.isFinite(e.progress) ? e.progress : 0;
      studioRuntime.scrollVelocity = e.velocity;
      ScrollTrigger.update();
    });

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    // Refresh ScrollTrigger once web fonts settle
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        ScrollTrigger.refresh();
      });
    }

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [config.reducedMotion]);

  // Pause Lenis scroll when exhibition dossier drawer is open
  useEffect(() => {
    if (!lenisRef.current) return;
    if (selectedWork) {
      lenisRef.current.stop();
    } else {
      lenisRef.current.start();
    }
  }, [selectedWork]);

  // Sync active chapter index into UI chrome only when chapter integer changes
  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveChapter((prev) =>
        prev === studioRuntime.activeChapter ? prev : studioRuntime.activeChapter,
      );
    }, 150);
    return () => window.clearInterval(id);
  }, []);

  // Programmatic smooth scroll without ever calling scrollIntoView
  const navigateToSection = useCallback(
    (targetSelector: string) => {
      const targetEl = document.querySelector<HTMLElement>(targetSelector);
      if (!targetEl) return;
      const topY = Math.max(
        0,
        targetEl.getBoundingClientRect().top + window.scrollY - 24,
      );

      if (lenisRef.current && !config.reducedMotion) {
        lenisRef.current.scrollTo(topY, { duration: 1.35 });
      } else {
        window.scrollTo({ top: topY, behavior: 'auto' });
      }
    },
    [config.reducedMotion],
  );

  const handleScrollTop = useCallback(() => {
    if (lenisRef.current && !config.reducedMotion) {
      lenisRef.current.scrollTo(0, { duration: 1.4 });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [config.reducedMotion]);

  return (
    <>
      <div className="grain-veil" aria-hidden="true" />

      {config.showGrid ? (
        <div className="swiss-grid-overlay" aria-hidden="true">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="swiss-grid-overlay__col" />
          ))}
        </div>
      ) : null}

      {/* Root Layer z-1: Solid Monumental Wordmark sits genuinely BEHIND the 3D Canvas */}
      <div
        ref={heroBgWordmarkRef}
        className="hero-bg-wordmark-layer"
        aria-hidden="true"
      >
        <span className="hero-wordmark-text">FORMA</span>
      </div>

      {/* Fixed Real-Time Three.js Procedural 3D Sculpture Engine (z-index: 2) */}
      <SceneCanvas config={config} />

      {/* Opening Architectural Plane-Wipe Preloader */}
      <Preloader
        reducedMotion={config.reducedMotion}
        onComplete={() => setPreloaderDone(true)}
      />

      {/* SANTAL-Faithful Hairline Architectural Navigation */}
      <ArchitecturalNav
        activeChapter={activeChapter}
        onNavigate={navigateToSection}
      />

      {/* Editorial Narrative Layers Interlocking with 3D Canvas */}
      <main className="main-narrative">
        <HeroSection
          ready={preloaderDone}
          reducedMotion={config.reducedMotion}
          onNavigate={navigateToSection}
          bgWordmarkRef={heroBgWordmarkRef}
        />

        <ManifestoSection reducedMotion={config.reducedMotion} />

        <SelectedWorksSection
          reducedMotion={config.reducedMotion}
          onSelectWork={setSelectedWork}
        />

        <DigitalSculptureSection
          config={config}
          onUpdateConfig={updateConfig}
        />

        <ProcessSection reducedMotion={config.reducedMotion} />

        <ContactSection
          reducedMotion={config.reducedMotion}
          onScrollTop={handleScrollTop}
        />
      </main>

      {/* Bottom Gallery Utility Bar (Invert color + Tweaks trigger + Chapter readout) */}
      <BottomUtilityBar
        surface={config.surface}
        activeChapter={activeChapter}
        tweaksOpen={tweaksOpen}
        onToggleSurface={() =>
          updateConfig({
            surface: config.surface === 'ivory' ? 'obsidian' : 'ivory',
          })
        }
        onToggleTweaks={() => setTweaksOpen((prev) => !prev)}
      />

      {/* Hidden-by-Default Floating Live Tweaks Console */}
      <TweaksPanel
        visible={tweaksOpen}
        config={config}
        onUpdate={updateConfig}
        onClose={() => setTweaksOpen(false)}
      />

      {/* Exhibition Case Study Dossier Drawer */}
      <WorkDossierModal
        work={selectedWork}
        onClose={() => setSelectedWork(null)}
        onSelectWork={setSelectedWork}
      />

      {/* Restrained Architectural Crosshair Cursor (Desktop Fine Pointer Only) */}
      <CustomCursor reducedMotion={config.reducedMotion} />
    </>
  );
}

export default App;
