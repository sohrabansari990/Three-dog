import React, { useEffect, useState } from 'react';
import { useProgress } from '@react-three/drei';

const RING_CYCLE_MS = 1300;
const FADE_DELAY_MS = 160;
const MAX_LOADER_MS = 6500;

const Loader = () => {
  const { progress, active } = useProgress();
  const [hidden, setHidden] = useState(false);
  const [cycleComplete, setCycleComplete] = useState(false);
  const safeProgress = Math.min(100, Math.max(0, progress));
  const ringRadius = 38;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringArc = ringCircumference * 0.28;

  useEffect(() => {
    const cycleTimer = window.setTimeout(() => setCycleComplete(true), RING_CYCLE_MS);
    return () => window.clearTimeout(cycleTimer);
  }, []);

  useEffect(() => {
    const fallbackTimer = window.setTimeout(() => setHidden(true), MAX_LOADER_MS);
    return () => window.clearTimeout(fallbackTimer);
  }, []);

  useEffect(() => {
    if (active || progress < 100 || !cycleComplete) return undefined;

    const hideTimer = window.setTimeout(() => setHidden(true), FADE_DELAY_MS);
    return () => window.clearTimeout(hideTimer);
  }, [active, cycleComplete, progress]);

  return (
    <div className={`loader-overlay${hidden ? ' hidden' : ''}`}>
      <div className="loader-orbit" aria-label={`Loading ${Math.round(safeProgress)} percent`}>
        <svg className="loader-ring" viewBox="0 0 100 100" aria-hidden="true">
          <circle className="loader-ring-track" cx="50" cy="50" r={ringRadius} />
          <circle
            className="loader-ring-progress"
            cx="50"
            cy="50"
            r={ringRadius}
            strokeDasharray={`${ringArc} ${ringCircumference}`}
          />
        </svg>

        <div className="loader-dog-sprite" aria-hidden="true" />
      </div>
    </div>
  );
};

export default Loader;
