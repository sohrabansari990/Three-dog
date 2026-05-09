import React, { useState, Suspense, useRef, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import Hero, { scrollState } from './components/Hero';
import Loader from './components/Loader';
import { SectionHero, SectionProjects, SectionCrafting, SiteFooter } from './components/Sections';
import { PROJECTS } from './data/projects';

const App = () => {
  const [activeProject, setActiveProject] = useState(null);
  const [canProjectHover, setCanProjectHover] = useState(false);
  const [menuPhase, setMenuPhase] = useState('closed');
  const [isFooterShadowActive, setIsFooterShadowActive] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const scrollRef = useRef(0);
  const scrollContainerRef = useRef(null);
  const menuTimerRef = useRef(null);
  const audioRef = useRef(null);

  const isMenuVisible = menuPhase !== 'closed';
  const isMenuSceneVisible = menuPhase === 'open' || menuPhase === 'closing';
  const isMenuDogVisible = menuPhase === 'open' || menuPhase === 'closing';

  const openMenu = () => {
    if (menuPhase !== 'closed') return;
    if (menuTimerRef.current) window.clearTimeout(menuTimerRef.current);
    setMenuPhase('opening');
    menuTimerRef.current = window.setTimeout(() => setMenuPhase('open'), 1000);
  };

  const closeMenu = () => {
    if (menuPhase !== 'open') return;
    if (menuTimerRef.current) window.clearTimeout(menuTimerRef.current);
    setMenuPhase('closing');
    menuTimerRef.current = window.setTimeout(() => setMenuPhase('closed'), 1000);
  };

  // Sync scroll position to the global state read by useFrame
  useEffect(() => {
    const handleScroll = () => {
      if (!scrollContainerRef.current) return;
      const el = scrollContainerRef.current;
      const progress = el.scrollTop / (el.scrollHeight - el.clientHeight);
      scrollRef.current = progress;
      scrollState.progress = progress; // Update shared state for Hero
      setIsFooterShadowActive((wasActive) => {
        const isActive = progress > 0.68;
        return wasActive === isActive ? wasActive : isActive;
      });
    };

    const updateScrollbarWidth = () => {
      if (!scrollContainerRef.current) return;
      const el = scrollContainerRef.current;
      const scrollbarWidth = Math.max(0, el.offsetWidth - el.clientWidth);
      document.documentElement.style.setProperty('--page-scrollbar-width', `${scrollbarWidth}px`);
    };

    const el = scrollContainerRef.current;
    if (el) {
      el.addEventListener('scroll', handleScroll, { passive: true });
      window.addEventListener('resize', updateScrollbarWidth);
      updateScrollbarWidth();
      handleScroll(); // Init
    }
    return () => {
      if (el) el.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', updateScrollbarWidth);
    };
  }, []);

  useEffect(() => () => {
    if (menuTimerRef.current) window.clearTimeout(menuTimerRef.current);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeMenu();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuPhase]);

  useEffect(() => {
    const hoverQuery = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 769px)');
    const syncHoverMode = () => {
      setCanProjectHover(hoverQuery.matches);
      if (!hoverQuery.matches) setActiveProject(null);
    };

    syncHoverMode();
    hoverQuery.addEventListener('change', syncHoverMode);
    return () => hoverQuery.removeEventListener('change', syncHoverMode);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;

    audio.volume = 0.42;
    const syncAudioState = () => setIsAudioPlaying(!audio.paused && !audio.muted);

    const playAudio = async () => {
      try {
        await audio.play();
        setIsAudioPlaying(true);
      } catch {
        setIsAudioPlaying(false);
      }
    };

    audio.addEventListener('play', syncAudioState);
    audio.addEventListener('pause', syncAudioState);
    audio.addEventListener('volumechange', syncAudioState);
    playAudio();

    return () => {
      audio.removeEventListener('play', syncAudioState);
      audio.removeEventListener('pause', syncAudioState);
      audio.removeEventListener('volumechange', syncAudioState);
    };
  }, []);

  const toggleAudio = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused || audio.muted) {
      audio.muted = false;
      try {
        await audio.play();
        setIsAudioPlaying(true);
      } catch {
        setIsAudioPlaying(false);
      }
      return;
    }

    audio.pause();
    setIsAudioPlaying(false);
  };

  const handleProjectHover = (project) => {
    if (!canProjectHover) {
      setActiveProject(null);
      return;
    }
    setActiveProject(project);
  };

  // Determine matcap index and UI tint based on hovered project
  const matcapIndex = activeProject?.matcap || 1; // Default to 1
  const bgTintClass = activeProject?.tint ? ` ${activeProject.tint}` : '';

  return (
    <>
      {/* ── Background Aurora ── */}
      <div 
        className={`bg-aurora${bgTintClass}`} 
        style={{ 
          backgroundColor: activeProject?.bgColor || '',
          transition: 'background-color 1.2s ease'
        }} 
      />

      {/* ── Project Background Images ── */}
      <div className="project-bg-container">
        {PROJECTS.map((p) => (
          <div 
            key={p.id}
            className={`project-bg-image${activeProject?.id === p.id ? ' visible' : ''}`}
            style={{ backgroundImage: `url(${p.bgImage})` }}
          />
        ))}
      </div>

      {/* ── Fixed 3D Canvas ── */}
      <div className={`canvas-root${isMenuDogVisible ? ' menu-canvas-open' : ''}`}>
        <Canvas
          camera={{ position: [0, 0, 0.65], fov: 55, near: 0.01, far: 100 }}
          gl={{
            antialias: true,
            alpha: true, // Need true so aurora bg shows through
            toneMapping: THREE.ReinhardToneMapping,
            preserveDrawingBuffer: false,
          }}
          dpr={[1, 2]}
        >
          <Suspense fallback={null}>
            <Hero
              matcapIndex={matcapIndex}
              isHovered={!!activeProject}
              isMenuOpen={isMenuDogVisible}
              scrollRef={scrollRef}
            />
          </Suspense>
        </Canvas>
      </div>

      <div className={`footer-shadow-layer${isFooterShadowActive ? ' active' : ''}`} />

      <audio
        ref={audioRef}
        src="/Dogstudio. Multidisciplinary Creative Studio..mp3"
        loop
        preload="auto"
      />

      {/* ── Loading Overlay ── */}
      <Loader />

      {/* ── Scrollable HTML Content ── */}
      <div 
        ref={scrollContainerRef}
        className={`page${isMenuVisible ? ' menu-active' : ''}`}
        style={{ height: '100vh', overflowY: 'auto', overflowX: 'hidden' }}
      >
        <nav className="nav">
          <div className="nav-brand">DOGSTUDIO<span>/ DEPT.</span></div>
          <button
            className="nav-menu-btn"
            aria-label="Open menu"
            aria-expanded={isMenuVisible}
            onClick={openMenu}
          >
            <span />
            <span style={{ width: '14px' }} />
            <span />
          </button>
        </nav>

        <SectionHero />
        <SectionProjects 
          activeProject={activeProject} 
          onHover={handleProjectHover} 
        />
        <SectionCrafting />
        <SiteFooter />
      </div>

      <aside
        className={`menu-overlay${menuPhase === 'opening' ? ' open' : ''}${menuPhase === 'closing' ? ' closing' : ''}`}
        aria-hidden={!isMenuVisible}
      />

      <div
        className={`menu-backdrop${isMenuSceneVisible ? ' open' : ''}`}
        aria-hidden={!isMenuVisible}
      />

      <div
        className={`menu-panel${isMenuSceneVisible ? ' open' : ''}`}
        aria-hidden={!isMenuVisible}
      >
        <div className="menu-topbar">
          <div className="nav-brand">DOGSTUDIO<span>/ DEPT.</span></div>
          <button
            className="menu-close-btn"
            aria-label="Close menu"
            onClick={closeMenu}
          >
            <span />
            <span />
          </button>
        </div>

        <div className="menu-content">
          <div className="menu-left">
            <nav className="menu-primary" aria-label="Primary menu">
              {['Studio', 'Our Cases', 'Careers', 'Our Values', 'Contact'].map((item) => (
                <a key={item} href="#" onClick={closeMenu}>
                  {item}
                </a>
              ))}
            </nav>
            <a className="menu-showreel" href="#" onClick={closeMenu}>
              Watch our showreel
            </a>
          </div>

          <div className="menu-right">
            <p className="menu-tagline">
              We make<br />good shapes
            </p>
            <div className="menu-social" aria-label="Social links">
              {['Facebook', 'Instagram', 'Dribbble', 'Twitter', 'Newsletter'].map((item) => (
                <a key={item} href="#">
                  {item}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Active Project Description Overlay ── */}
      <div className="project-desc-container">
        {PROJECTS.map((p) => (
          <div 
            key={p.id}
            className={`project-desc${activeProject?.id === p.id ? ' visible' : ''}`}
          >
            <p className="project-desc-category">{p.category}</p>
            <p className="project-desc-text">{p.description}</p>
          </div>
        ))}
      </div>

      {/* ── Audio Toggle ── */}
      <button
        className={`scroll-dot audio-toggle${isAudioPlaying ? ' playing' : ''}`}
        type="button"
        aria-label={isAudioPlaying ? 'Pause audio' : 'Play audio'}
        aria-pressed={isAudioPlaying}
        onClick={toggleAudio}
      />
    </>
  );
};

export default App;
