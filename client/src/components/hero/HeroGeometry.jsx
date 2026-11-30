import { Component, Suspense, lazy, useEffect, useState } from 'react';
import { useMotionPreference } from '@/hooks/useMotionPreference';

const HeroThreeScene = lazy(() => import('./HeroThreeScene'));

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function StaticArchitecturalArtwork() {
  return (
    <svg
      viewBox="0 0 360 360"
      aria-hidden="true"
      className="h-full w-full max-h-[340px]"
    >
      <g stroke="#242933" strokeWidth="1" fill="none">
        <rect x="30" y="30" width="300" height="300" />
        <line x1="30" y1="180" x2="330" y2="180" />
        <line x1="180" y1="30" x2="180" y2="330" />
        <circle cx="180" cy="180" r="110" />
      </g>
      <polygon
        points="180,55 290,120 290,240 180,305 70,240 70,120"
        fill="none"
        stroke="#707784"
        strokeWidth="1.2"
      />
      <polygon
        points="180,105 245,180 180,255 115,180"
        fill="none"
        stroke="#C8FF29"
        strokeWidth="1.4"
      />
      <circle cx="180" cy="105" r="3" fill="#C8FF29" />
      <circle cx="245" cy="180" r="3" fill="#C8FF29" />
      <circle cx="180" cy="255" r="3" fill="#C8FF29" />
      <circle cx="115" cy="180" r="3" fill="#C8FF29" />
    </svg>
  );
}

function detectWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export function HeroGeometry() {
  const { reducedMotion } = useMotionPreference();
  const [canRender3D, setCanRender3D] = useState(false);

  useEffect(() => {
    const enabledByEnv = import.meta.env.VITE_ENABLE_3D_HERO !== 'false';
    if (!reducedMotion && enabledByEnv && detectWebGL()) {
      setCanRender3D(true);
    } else {
      setCanRender3D(false);
    }
  }, [reducedMotion]);

  return (
    <div
      className="relative flex h-[300px] w-full items-center justify-center border-b border-charcoal-700 bg-charcoal-950/70 sm:h-[360px]"
      aria-label="Interactive geometric engineering motif"
    >
      <div className="pointer-events-none absolute left-3 top-3 font-mono text-[10px] uppercase tracking-widest text-bone-500">
        SYS // FULLSTACK.ARCH
      </div>
      <div className="pointer-events-none absolute bottom-3 right-3 font-mono text-[10px] uppercase tracking-widest text-lime-accent">
        MERN · MEAN · REST
      </div>

      {canRender3D ? (
        <WebGLErrorBoundary fallback={<StaticArchitecturalArtwork />}>
          <Suspense fallback={<StaticArchitecturalArtwork />}>
            <HeroThreeScene />
          </Suspense>
        </WebGLErrorBoundary>
      ) : (
        <StaticArchitecturalArtwork />
      )}
    </div>
  );
}

