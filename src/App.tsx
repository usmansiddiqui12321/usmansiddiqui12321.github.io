import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { ExperienceItem, ProjectItem } from './data/portfolio';
import { WalkthroughScene } from './three/WalkthroughScene';
import { HudOverlay } from './components/HudOverlay';
import { DetailModal } from './components/DetailModal';
import { QuickCvModal } from './components/QuickCvModal';
import { Preloader } from './components/Preloader';
import { soundEngine } from './audio/soundEngine';

const ZONE_RANGES = [
  [0, 0.14],
  [0.14, 0.31],
  [0.31, 0.48],
  [0.48, 0.66],
  [0.66, 0.925],
  [0.925, 1.01],
];

export function App() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [selectedExperience, setSelectedExperience] = useState<ExperienceItem | null>(null);
  const [cvOpen, setCvOpen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const lastZoneIndexRef = useRef(0);
  const scrollProgressRef = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);

  const modalOpen = Boolean(selectedProject || selectedExperience || cvOpen);

  useEffect(() => {
    const timer = setTimeout(() => setSceneReady(true), 3500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileQuery = window.matchMedia('(max-width: 768px)');

    const syncMedia = () => {
      setReducedMotion(motionQuery.matches);
      setIsMobile(mobileQuery.matches);
    };
    syncMedia();

    motionQuery.addEventListener('change', syncMedia);
    mobileQuery.addEventListener('change', syncMedia);
    return () => {
      motionQuery.removeEventListener('change', syncMedia);
      mobileQuery.removeEventListener('change', syncMedia);
      soundEngine.dispose();
    };
  }, []);

  useEffect(() => {
    let rafId = 0;

    if (!reducedMotion) {
      const lenis = new Lenis({
        duration: 1.15,
        smoothWheel: true,
      });
      lenisRef.current = lenis;

      const raf = (time: number) => {
        lenis.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    }

    const onScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) return;
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      scrollProgressRef.current = progress;
      setScrollProgress(progress);
      soundEngine.updateScroll(progress);

      const zoneIdx = ZONE_RANGES.findIndex(([a, b]) => progress >= a && progress < b);
      if (zoneIdx !== -1 && zoneIdx !== lastZoneIndexRef.current) {
        lastZoneIndexRef.current = zoneIdx;
        soundEngine.playZoneShift(zoneIdx);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      lenisRef.current?.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  // Freeze background 3D scroll & Lenis while any modal is open; support Escape key to close
  useEffect(() => {
    if (modalOpen) {
      lenisRef.current?.stop();
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      lenisRef.current?.start();
    }

    if (!modalOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        soundEngine.playClose();
        setSelectedProject(null);
        setSelectedExperience(null);
        setCvOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [modalOpen]);

  const handleJumpToZone = (progress: number) => {
    soundEngine.playClick();
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({
      top: maxScroll * progress,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  const handleToggleSound = async () => {
    const next = await soundEngine.toggle();
    setSoundEnabled(next);
  };

  const handleSceneReady = useCallback(() => setSceneReady(true), []);

  const handleSelectProject = useCallback((project: ProjectItem) => {
    soundEngine.playOpen();
    setSelectedProject(project);
  }, []);

  const handleSelectExperience = useCallback((exp: ExperienceItem) => {
    soundEngine.playOpen();
    setSelectedExperience(exp);
  }, []);

  const handleOpenContact = useCallback(() => {
    soundEngine.playOpen();
    setCvOpen(true);
  }, []);

  return (
    <div className="app-shell">
      <Preloader ready={sceneReady} />
      <div className="canvas-stage">
        <WalkthroughScene
          scrollProgressRef={scrollProgressRef}
          reducedMotion={reducedMotion}
          isMobile={isMobile}
          onSceneReady={handleSceneReady}
          onSelectProject={handleSelectProject}
          onSelectExperience={handleSelectExperience}
          onOpenContact={handleOpenContact}
        />
      </div>

      <HudOverlay
        scrollProgress={scrollProgress}
        isMobile={isMobile}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onJumpToZone={handleJumpToZone}
        onOpenCv={() => {
          soundEngine.playOpen();
          setCvOpen(true);
        }}
        onSelectProject={(project) => {
          soundEngine.playOpen();
          setSelectedProject(project);
        }}
        onSelectExperience={(exp) => {
          soundEngine.playOpen();
          setSelectedExperience(exp);
        }}
      />

      <div className="scroll-track" aria-hidden="true" />

      <DetailModal
        project={selectedProject}
        experience={selectedExperience}
        onClose={() => {
          soundEngine.playClose();
          setSelectedProject(null);
          setSelectedExperience(null);
        }}
      />
      <QuickCvModal
        open={cvOpen}
        onClose={() => {
          soundEngine.playClose();
          setCvOpen(false);
        }}
      />
    </div>
  );
}

export default App;
