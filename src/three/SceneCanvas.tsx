import { Component, Suspense, useEffect, useState, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import type { StudioConfig } from '../state/studioStore';
import { CameraRig } from './CameraRig';
import { FormaSculpture } from './FormaSculpture';
import { StudioLighting } from './StudioLighting';

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

interface SceneCanvasProps {
  config: StudioConfig;
}

export function SceneCanvas({ config }: SceneCanvasProps) {
  const [webglReady, setWebglReady] = useState(true);
  const [dpr, setDpr] = useState<[number, number]>([1, 1.85]);

  useEffect(() => {
    setWebglReady(detectWebGLSupport());
  }, []);

  const fallbackUI = (
    <div className="webgl-fallback" aria-hidden="true">
      <div className="webgl-fallback__ring">
        <span className="mono-label">FORMA / STATIC MONOLITH FALLBACK</span>
      </div>
    </div>
  );

  if (!webglReady) {
    return <div className="scene-canvas-layer">{fallbackUI}</div>;
  }

  return (
    <div className="scene-canvas-layer" aria-hidden="true">
      <WebGLErrorBoundary fallback={fallbackUI}>
        <Canvas
          shadows
          dpr={dpr}
          camera={{ position: [0, 0.15, 6.2], fov: 34, near: 0.1, far: 60 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: config.surface === 'obsidian' ? 1.12 : 1.04,
          }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              setWebglReady(false);
            });
          }}
        >
          <PerformanceMonitor
            onDecline={() => setDpr([1, 1.25])}
            onIncline={() => setDpr([1, Math.min(2, window.devicePixelRatio || 1.75)])}
          />
          <Suspense fallback={null}>
            <StudioLighting
              lighting={config.lighting}
              surface={config.surface}
              reducedMotion={config.reducedMotion}
            />
            <FormaSculpture config={config} />
            <CameraRig config={config} />
          </Suspense>
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
