import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CHAPTER_NAMES } from '../data/studioData';
import { studioRuntime, type StudioConfig } from '../state/studioStore';

interface CameraKeyframe {
  stop: number;
  camPos: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
}

const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  // 01 / HERO: wide gallery composition, sculpture poised gracefully across wordmark
  {
    stop: 0.0,
    camPos: [0.0, 0.12, 6.75],
    lookAt: [0.0, 0.0, 0.0],
    fov: 33,
  },
  // 02 / MANIFESTO: architectural macro angle with generous right sculptural bay
  {
    stop: 0.2,
    camPos: [-0.95, 0.34, 5.85],
    lookAt: [0.22, 0.02, 0.0],
    fov: 30,
  },
  // 03 / SELECTED WORKS: serene recessed elevation so editorial plates stay crystal clear
  {
    stop: 0.44,
    camPos: [0.55, -0.25, 9.2],
    lookAt: [0.0, 0.0, 0.0],
    fov: 36,
  },
  // 04 / DIGITAL SCULPTURE: dead-center interactive exhibition plinth (fits strictly inside frame)
  {
    stop: 0.66,
    camPos: [0.0, 0.02, 7.15],
    lookAt: [0.0, 0.0, 0.0],
    fov: 32,
  },
  // 05 / PROCESS: elevated three-quarter axonometric inspection of exploded axes
  {
    stop: 0.84,
    camPos: [1.85, 1.15, 7.25],
    lookAt: [-0.35, 0.02, 0.0],
    fov: 34,
  },
  // 06 / CONTACT: poised right-bay monolith framing closing invitation cleanly
  {
    stop: 1.0,
    camPos: [-0.45, -0.55, 6.95],
    lookAt: [0.15, 0.12, 0.0],
    fov: 32,
  },
];

function lerpKeyframes(progress: number, outPos: THREE.Vector3, outLook: THREE.Vector3): number {
  const clamped = Math.max(0, Math.min(1, progress));
  let idx = 0;
  while (
    idx < CAMERA_KEYFRAMES.length - 2 &&
    clamped > CAMERA_KEYFRAMES[idx + 1].stop
  ) {
    idx++;
  }

  const a = CAMERA_KEYFRAMES[idx];
  const b = CAMERA_KEYFRAMES[idx + 1];
  const span = Math.max(0.0001, b.stop - a.stop);
  const rawT = Math.max(0, Math.min(1, (clamped - a.stop) / span));
  // Smooth cubic Hermite ease for cinematic weight
  const t = rawT * rawT * (3 - 2 * rawT);

  outPos.set(
    THREE.MathUtils.lerp(a.camPos[0], b.camPos[0], t),
    THREE.MathUtils.lerp(a.camPos[1], b.camPos[1], t),
    THREE.MathUtils.lerp(a.camPos[2], b.camPos[2], t),
  );

  outLook.set(
    THREE.MathUtils.lerp(a.lookAt[0], b.lookAt[0], t),
    THREE.MathUtils.lerp(a.lookAt[1], b.lookAt[1], t),
    THREE.MathUtils.lerp(a.lookAt[2], b.lookAt[2], t),
  );

  return THREE.MathUtils.lerp(a.fov, b.fov, t);
}

interface CameraRigProps {
  config: StudioConfig;
}

export function CameraRig({ config }: CameraRigProps) {
  const { camera, size } = useThree();
  const targetPos = useRef(new THREE.Vector3(0, 0.15, 6.2));
  const targetLook = useRef(new THREE.Vector3(0, 0, 0));
  const currentLook = useRef(new THREE.Vector3(0, 0, 0));

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const damp = config.reducedMotion ? 1 : 1 - Math.exp(-4.2 * dt);

    // Smooth pointer coordinates for subtle studio parallax
    studioRuntime.pointerSmoothedX = THREE.MathUtils.lerp(
      studioRuntime.pointerSmoothedX,
      studioRuntime.pointerX,
      1 - Math.exp(-5.0 * dt),
    );
    studioRuntime.pointerSmoothedY = THREE.MathUtils.lerp(
      studioRuntime.pointerSmoothedY,
      studioRuntime.pointerY,
      1 - Math.exp(-5.0 * dt),
    );

    const p = studioRuntime.scrollProgress;
    const baseFov = lerpKeyframes(p, targetPos.current, targetLook.current);

    // Responsive distance compensation on portrait/narrow screens so sculpture + rings never clip
    const aspect = size.width / Math.max(1, size.height);
    const mobilePullback = aspect < 0.85 ? (0.85 - aspect) * 6.2 : 0;
    const parallaxScale = config.reducedMotion ? 0 : 0.34;

    const desiredX = targetPos.current.x + studioRuntime.pointerSmoothedX * parallaxScale;
    const desiredY = targetPos.current.y - studioRuntime.pointerSmoothedY * parallaxScale * 0.65;
    const desiredZ = targetPos.current.z + mobilePullback;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, desiredX, damp);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, desiredY, damp);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, desiredZ, damp);

    currentLook.current.lerp(targetLook.current, damp);
    camera.lookAt(currentLook.current);

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = baseFov + (aspect < 0.85 ? 5 : 0);
      if (Math.abs(camera.fov - targetFov) > 0.02) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, damp);
        camera.updateProjectionMatrix();
      }
      studioRuntime.telemetry.fov = camera.fov;
    }

    // Determine active chapter index 1..6 for telemetry & UI synchronization
    let chap = 1;
    if (p >= 0.89) chap = 6;
    else if (p >= 0.74) chap = 5;
    else if (p >= 0.55) chap = 4;
    else if (p >= 0.32) chap = 3;
    else if (p >= 0.12) chap = 2;

    studioRuntime.activeChapter = chap;
    studioRuntime.telemetry.chapterIndex = chap;
    studioRuntime.telemetry.chapterName = CHAPTER_NAMES[chap - 1];
    studioRuntime.telemetry.fps = dt > 0 ? Math.round(1 / dt) : 60;
  });

  return null;
}
