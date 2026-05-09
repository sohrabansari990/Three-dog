import React, { useState, useCallback } from 'react';

// 20 matcap slots (mat-20 is tiny/blank so we skip it)
const MATCAP_INDICES = Array.from({ length: 19 }, (_, i) => i + 1);

const UIOverlay = ({ matcapIndex, onMatcapChange }) => {
  const [swatchsLoaded, setSwatchLoaded] = useState({});

  const handleSwatchLoad = useCallback((idx) => {
    setSwatchLoaded(prev => ({ ...prev, [idx]: true }));
  }, []);

  return (
    <>
      {/* Vignette */}
      <div className="vignette" />

      {/* Film grain */}
      <div className="noise-overlay" />

      {/* ── Navigation ── */}
      <nav className="nav">
        <div className="nav-brand">Three Dog</div>
        <ul className="nav-links">
          <li><a href="#">Studio</a></li>
          <li><a href="#">Materials</a></li>
          <li><a href="#">Contact</a></li>
        </ul>
      </nav>

      {/* ── Hero text ── */}
      <div className="hero-overlay">
        <div className="hero-text-block">
          <p className="hero-eyebrow">Interactive 3D · DogStudio</p>
          <h1 className="hero-title">
            Meet <span>Three</span>Dog.
          </h1>
          <p className="hero-desc">
            A real-time 3D sculpture rendered with matcap shading and normal maps.
            Drag to orbit, or move your cursor to shift the perspective.
          </p>
        </div>
      </div>

      {/* ── Stats sidebar ── */}
      <div className="stats-row">
        <div className="stat-item">
          <span className="stat-value">860K</span>
          <span className="stat-key">Polygons</span>
        </div>
        <div className="stat-divider" />
        <div className="stat-item">
          <span className="stat-value">4K</span>
          <span className="stat-key">Normals</span>
        </div>
        <div className="stat-divider" />
        <div className="stat-item">
          <span className="stat-value">19</span>
          <span className="stat-key">Matcaps</span>
        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div className="bottom-bar">
        {/* Left: drag hint */}
        <div className="drag-hint">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          Drag to orbit
        </div>

        {/* Right: matcap switcher */}
        <div className="matcap-panel">
          <span className="matcap-label">Skin material</span>
          <div className="matcap-grid">
            {MATCAP_INDICES.map(idx => (
              <button
                key={idx}
                className={`matcap-swatch${matcapIndex === idx ? ' active' : ''}`}
                onClick={() => onMatcapChange(idx)}
                title={`Matcap ${idx}`}
                aria-label={`Apply matcap ${idx}`}
              >
                <img
                  src={`/matcap/mat-${idx}.png`}
                  alt={`matcap ${idx}`}
                  onLoad={() => handleSwatchLoad(idx)}
                  style={{ opacity: swatchsLoaded[idx] ? 1 : 0, transition: 'opacity 0.3s' }}
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Scroll indicator ── */}
      <div className="scroll-indicator">
        <div className="scroll-mouse">
          <div className="scroll-wheel" />
        </div>
      </div>
    </>
  );
};

export default UIOverlay;
