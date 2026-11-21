import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PROCESS_PHASES, SELECTED_WORKS } from '../data/studioData';
import { studioRuntime, type StudioConfig } from '../state/studioStore';
import {
  createDatumRingGeometry,
  createFlutedMonolithCoreGeometry,
  createManifoldRibbonGeometry,
} from './sculptureGeometry';
import {
  createFormaPhysicalMaterial,
  createSculptureUniforms,
  getAccentHex,
  getMaterialProfile,
} from './sculptureMaterials';

interface FormaSculptureProps {
  config: StudioConfig;
}

export function FormaSculpture({ config }: FormaSculptureProps) {
  const rootRef = useRef<THREE.Group>(null);
  const ribbonRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const { size } = useThree();

  // Build all 3 parametric BufferGeometries once and dispose cleanly on unmount
  const geometries = useMemo(() => {
    const isCompactViewport = typeof window !== 'undefined' && window.innerWidth < 768;
    const ribbon = createManifoldRibbonGeometry(
      isCompactViewport ? 148 : 216,
      isCompactViewport ? 32 : 44,
    );
    const core = createFlutedMonolithCoreGeometry(
      isCompactViewport ? 84 : 128,
      isCompactViewport ? 44 : 64,
    );
    const ringA = createDatumRingGeometry(1.72, 0.02, 0.01, 144);
    const ringB = createDatumRingGeometry(1.88, 0.015, 0.008, 144);

    const totalVertices =
      ribbon.attributes.position.count +
      core.attributes.position.count +
      ringA.attributes.position.count +
      ringB.attributes.position.count;

    const totalTriangles =
      ((ribbon.index?.count ?? 0) +
        (core.index?.count ?? 0) +
        (ringA.index?.count ?? 0) +
        (ringB.index?.count ?? 0)) /
      3;

    studioRuntime.telemetry.vertexCount = totalVertices;
    studioRuntime.telemetry.triangleCount = Math.round(totalTriangles);

    return { ribbon, core, ringA, ringB };
  }, []);

  const ribbonUniforms = useMemo(() => createSculptureUniforms(), []);
  const coreUniforms = useMemo(() => createSculptureUniforms(), []);
  const ringUniforms = useMemo(() => createSculptureUniforms(), []);

  const materials = useMemo(() => {
    const ribbonMat = createFormaPhysicalMaterial(ribbonUniforms, 'ribbon', true);
    const coreMat = createFormaPhysicalMaterial(coreUniforms, 'core', true);
    const ringMat = createFormaPhysicalMaterial(ringUniforms, 'ring', false);
    return { ribbonMat, coreMat, ringMat };
  }, [ribbonUniforms, coreUniforms, ringUniforms]);

  useEffect(() => {
    return () => {
      geometries.ribbon.dispose();
      geometries.core.dispose();
      geometries.ringA.dispose();
      geometries.ringB.dispose();
      materials.ribbonMat.dispose();
      materials.coreMat.dispose();
      materials.ringMat.dispose();
    };
  }, [geometries, materials]);

  // Smooth target material colors & parameters
  const targetColor = useRef(new THREE.Color('#8b8780'));
  const targetAccent = useRef(new THREE.Color('#b84a2e'));
  const targetFresnel = useRef(new THREE.Color('#d7d2c8'));
  const clockAccum = useRef(0);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const damp = config.reducedMotion ? 0.35 : 1 - Math.exp(-4.5 * dt);

    if (!config.reducedMotion) {
      clockAccum.current += dt;
    }

    const t = clockAccum.current;
    const p = studioRuntime.scrollProgress;

    // 1. Determine active material (hovering a Selected Work subtly previews its mood)
    const hoveredWork =
      studioRuntime.hoveredWorkIndex >= 0
        ? SELECTED_WORKS[studioRuntime.hoveredWorkIndex]
        : null;
    const activeMatId = hoveredWork ? hoveredWork.sculptureMood.material : config.material;
    const profile = getMaterialProfile(activeMatId, config.surface);
    const accentHex = getAccentHex(config.accent, config.surface);

    targetColor.current.set(profile.color);
    targetAccent.current.set(accentHex);
    targetFresnel.current.set(profile.fresnelColor);

    // Smoothly transition physical PBR properties across materials & light/dark polarity
    const applyPbr = (mat: THREE.MeshPhysicalMaterial, u: typeof ribbonUniforms, isCore = false) => {
      mat.color.lerp(targetColor.current, damp * 1.15);
      mat.metalness = THREE.MathUtils.lerp(
        mat.metalness,
        isCore && activeMatId === 'titanium' ? 0.42 : profile.metalness,
        damp,
      );
      mat.roughness = THREE.MathUtils.lerp(
        mat.roughness,
        isCore && activeMatId === 'titanium' ? 0.56 : profile.roughness,
        damp,
      );
      mat.clearcoat = THREE.MathUtils.lerp(mat.clearcoat, profile.clearcoat, damp);
      mat.clearcoatRoughness = THREE.MathUtils.lerp(
        mat.clearcoatRoughness,
        profile.clearcoatRoughness,
        damp,
      );
      mat.transmission = THREE.MathUtils.lerp(mat.transmission, profile.transmission, damp);
      mat.ior = THREE.MathUtils.lerp(mat.ior, profile.ior, damp);
      mat.thickness = THREE.MathUtils.lerp(mat.thickness, profile.thickness, damp);
      mat.sheen = THREE.MathUtils.lerp(mat.sheen, profile.sheen, damp);
      mat.envMapIntensity = THREE.MathUtils.lerp(
        mat.envMapIntensity,
        profile.envMapIntensity,
        damp,
      );

      u.uBrushStrength.value = THREE.MathUtils.lerp(
        u.uBrushStrength.value,
        profile.brushStrength,
        damp,
      );
      u.uAccentColor.value.lerp(targetAccent.current, damp);
      u.uFresnelColor.value.lerp(targetFresnel.current, damp);
      u.uFresnelIntensity.value = THREE.MathUtils.lerp(
        u.uFresnelIntensity.value,
        profile.fresnelIntensity,
        damp,
      );
    };

    applyPbr(materials.ribbonMat, ribbonUniforms, false);
    applyPbr(materials.coreMat, coreUniforms, true);

    // Datum rings remain crisp precision metallic graphite / satin silver
    const ringHex = config.surface === 'obsidian' ? '#9e998f' : '#3a3834';
    materials.ringMat.color.lerp(new THREE.Color(ringHex), damp);
    materials.ringMat.metalness = 0.92;
    materials.ringMat.roughness = 0.24;
    ringUniforms.uAccentColor.value.lerp(targetAccent.current, damp);
    ringUniforms.uFresnelColor.value.lerp(targetAccent.current, damp);
    ringUniforms.uFresnelIntensity.value = 0.25;

    // 2. Compute chapter-choreographed sculpture position, scale, morph, explode & contour
    const isMobile = size.width < 820;
    let posX = 0.0;
    let posY = 0.0;
    let scale = isMobile ? 0.56 : 0.84;
    let targetExplode = config.explodeManual;
    let targetMorph = config.morphIntensity;
    let targetTwist = 0.0;
    let targetContour = config.showContours ? 0.9 : 0.0;

    if (p < 0.18) {
      // Hero: centered monumental silhouette floating cleanly across FORMA wordmark
      const k = p / 0.18;
      posX = THREE.MathUtils.lerp(0.0, isMobile ? 0.0 : 1.45, k);
      posY = THREE.MathUtils.lerp(isMobile ? 0.28 : -0.02, 0.04, k);
      scale = THREE.MathUtils.lerp(isMobile ? 0.56 : 0.78, isMobile ? 0.52 : 0.76, k);
      targetMorph = config.morphIntensity * (0.75 + 0.35 * k);
    } else if (p < 0.38) {
      // Manifesto: poised strictly inside the open right architectural gallery bay
      const k = (p - 0.18) / 0.2;
      posX = isMobile ? 0.0 : THREE.MathUtils.lerp(1.45, 1.55, k);
      posY = THREE.MathUtils.lerp(0.04, 0.08, k);
      scale = isMobile ? 0.48 : 0.78;
      targetMorph = Math.max(config.morphIntensity, 0.56);
      targetContour = Math.max(targetContour, 0.42 * Math.sin(k * Math.PI));
    } else if (p < 0.56) {
      // Selected Works: recedes cleanly to subtle peripheral scale behind opaque editorial plates
      const k = (p - 0.38) / 0.18;
      posX = isMobile ? 0.0 : THREE.MathUtils.lerp(1.55, 0.0, k);
      posY = THREE.MathUtils.lerp(0.08, 0.06, k);
      scale = isMobile ? 0.42 : 0.58;
      targetMorph = config.morphIntensity * 0.6;
    } else if (p < 0.75) {
      // Digital Sculpture Lab: dead-center interactive plinth — sized strictly inside crosshair box
      posX = 0.0;
      posY = isMobile ? 0.42 : 0.02;
      scale = isMobile ? 0.48 : 0.66;
      if (config.topology === 'manifold') {
        targetMorph = Math.max(config.morphIntensity, 0.92);
        targetTwist = 1.05;
      } else if (config.topology === 'deconstructed') {
        targetExplode = Math.max(config.explodeManual, 0.78);
        targetContour = Math.max(targetContour, 0.52);
      }
    } else if (p < 0.91) {
      // Process: exploded architectural assembly diagram poised cleanly on left plane
      const phase = PROCESS_PHASES[studioRuntime.activeProcessPhase] ?? PROCESS_PHASES[0];
      posX = isMobile ? 0.0 : -1.18;
      posY = isMobile ? 0.2 : -0.35;
      scale = isMobile ? 0.44 : 0.62;
      targetExplode = Math.max(config.explodeManual, phase.sculptureState.explode);
      targetContour = Math.max(targetContour, phase.sculptureState.contour);
      targetTwist = phase.sculptureState.twist;
    } else {
      // Contact: serene reassembled monolith equilibrium resting in right breathing space
      const k = Math.min(1, (p - 0.91) / 0.09);
      posX = isMobile ? 0.0 : THREE.MathUtils.lerp(-1.18, 1.48, k);
      posY = THREE.MathUtils.lerp(-0.35, 0.38, k);
      scale = isMobile ? 0.44 : 0.66;
      targetExplode = THREE.MathUtils.lerp(0.32, 0.0, k);
      targetTwist = 0.0;
    }

    // 3. Smooth damped drag inertia
    studioRuntime.dragYaw = THREE.MathUtils.lerp(
      studioRuntime.dragYaw,
      studioRuntime.dragYawTarget,
      1 - Math.exp(-7.5 * dt),
    );
    studioRuntime.dragPitch = THREE.MathUtils.lerp(
      studioRuntime.dragPitch,
      studioRuntime.dragPitchTarget,
      1 - Math.exp(-7.5 * dt),
    );

    // Gentle spring return when not dragging outside Digital Sculpture Lab
    if (!studioRuntime.isDragging && studioRuntime.activeChapter !== 4) {
      studioRuntime.dragYawTarget = THREE.MathUtils.lerp(
        studioRuntime.dragYawTarget,
        0,
        1 - Math.exp(-1.1 * dt),
      );
      studioRuntime.dragPitchTarget = THREE.MathUtils.lerp(
        studioRuntime.dragPitchTarget,
        0,
        1 - Math.exp(-1.1 * dt),
      );
    }

    // 4. Update GLSL shader uniforms smoothly
    ribbonUniforms.uTime.value = t;
    coreUniforms.uTime.value = t * 0.8;

    ribbonUniforms.uMorph.value = THREE.MathUtils.lerp(
      ribbonUniforms.uMorph.value,
      targetMorph,
      damp,
    );
    coreUniforms.uMorph.value = ribbonUniforms.uMorph.value * 0.32;

    ribbonUniforms.uExplode.value = THREE.MathUtils.lerp(
      ribbonUniforms.uExplode.value,
      targetExplode,
      damp,
    );
    coreUniforms.uExplode.value = ribbonUniforms.uExplode.value * 0.18;

    ribbonUniforms.uTwist.value = THREE.MathUtils.lerp(
      ribbonUniforms.uTwist.value,
      targetTwist,
      damp,
    );
    coreUniforms.uTwist.value = -ribbonUniforms.uTwist.value * 0.6;

    ribbonUniforms.uContour.value = THREE.MathUtils.lerp(
      ribbonUniforms.uContour.value,
      targetContour,
      damp,
    );
    coreUniforms.uContour.value = ribbonUniforms.uContour.value;
    ringUniforms.uContour.value = ribbonUniforms.uContour.value;

    // 5. Transform sculpture root & sub-assemblies (exploded axonometric separation)
    if (rootRef.current) {
      const workYaw = hoveredWork ? hoveredWork.sculptureMood.yawBias : 0;
      const workPitch = hoveredWork ? hoveredWork.sculptureMood.pitchBias : 0;

      const baseYaw = t * 0.16 + p * Math.PI * 2.4 + studioRuntime.dragYaw + workYaw;
      const basePitch =
        Math.sin(t * 0.28) * 0.1 +
        studioRuntime.dragPitch +
        studioRuntime.pointerSmoothedY * 0.14 +
        workPitch;

      rootRef.current.position.x = THREE.MathUtils.lerp(rootRef.current.position.x, posX, damp);
      rootRef.current.position.y = THREE.MathUtils.lerp(
        rootRef.current.position.y,
        posY + (config.reducedMotion ? 0 : Math.sin(t * 0.7) * 0.06),
        damp,
      );

      const s = THREE.MathUtils.lerp(rootRef.current.scale.x, scale, damp);
      rootRef.current.scale.setScalar(s);

      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        baseYaw,
        damp * 1.4,
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        basePitch,
        damp * 1.4,
      );

      studioRuntime.telemetry.rotX = rootRef.current.rotation.x;
      studioRuntime.telemetry.rotY = rootRef.current.rotation.y;
    }

    const expVal = ribbonUniforms.uExplode.value;
    studioRuntime.telemetry.explode = expVal;
    studioRuntime.telemetry.morph = ribbonUniforms.uMorph.value;

    if (coreRef.current) {
      coreRef.current.position.y = THREE.MathUtils.lerp(
        coreRef.current.position.y,
        expVal * 0.72,
        damp,
      );
      coreRef.current.rotation.y = -t * 0.24 - p * Math.PI * 1.6;
    }

    if (ringARef.current) {
      const rScaleA = 1 + expVal * 0.26;
      ringARef.current.scale.setScalar(rScaleA);
      ringARef.current.position.y = -expVal * 0.28;
      ringARef.current.rotation.x = 0.58 + expVal * 0.45 + Math.sin(t * 0.2) * 0.06;
      ringARef.current.rotation.z = 0.34 + t * 0.08 + p * 1.4;
    }

    if (ringBRef.current) {
      const rScaleB = 1 + expVal * 0.36;
      ringBRef.current.scale.setScalar(rScaleB);
      ringBRef.current.position.y = expVal * 0.22;
      ringBRef.current.rotation.x = -0.82 - expVal * 0.32;
      ringBRef.current.rotation.y = 0.42 - t * 0.06 - p * 1.8;
    }
  });

  return (
    <group ref={rootRef}>
      <mesh
        ref={ribbonRef}
        geometry={geometries.ribbon}
        material={materials.ribbonMat}
        castShadow
        receiveShadow
      />
      <mesh
        ref={coreRef}
        geometry={geometries.core}
        material={materials.coreMat}
        castShadow
        receiveShadow
      />
      <mesh
        ref={ringARef}
        geometry={geometries.ringA}
        material={materials.ringMat}
      />
      <mesh
        ref={ringBRef}
        geometry={geometries.ringB}
        material={materials.ringMat}
      />
    </group>
  );
}
