import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import type { LightingPresetId, SurfaceMode } from '../state/studioStore';

interface StudioLightingProps {
  lighting: LightingPresetId;
  surface: SurfaceMode;
  reducedMotion: boolean;
}

export function StudioLighting({
  lighting,
  surface,
  reducedMotion,
}: StudioLightingProps) {
  const isObsidian = surface === 'obsidian';

  const rig = {
    daylight: {
      ambient: isObsidian ? 0.26 : 0.68,
      keyColor: '#fffcf7',
      keyIntensity: isObsidian ? 2.45 : 2.35,
      keyPos: [4.5, 6.2, 4.8] as [number, number, number],
      rimColor: '#e4ecf5',
      rimIntensity: isObsidian ? 1.85 : 1.55,
      rimPos: [-5.2, 2.5, -4.4] as [number, number, number],
      fillColor: '#f8f4ec',
      fillIntensity: isObsidian ? 0.55 : 1.35,
      topStrip: '#ffffff',
      sideWarm: '#faf0e3',
      sideCool: '#e6edf4',
      shadowOpacity: isObsidian ? 0.5 : 0.2,
    },
    chiaroscuro: {
      ambient: isObsidian ? 0.1 : 0.22,
      keyColor: '#fff5e6',
      keyIntensity: 3.4,
      keyPos: [6.0, 4.8, 2.2] as [number, number, number],
      rimColor: '#e8c4b0',
      rimIntensity: 2.35,
      rimPos: [-5.5, 3.8, -3.5] as [number, number, number],
      fillColor: '#9ca8b8',
      fillIntensity: 0.22,
      topStrip: '#f2f0eb',
      sideWarm: '#ffe4cf',
      sideCool: '#9db4cc',
      shadowOpacity: isObsidian ? 0.65 : 0.36,
    },
    warm: {
      ambient: isObsidian ? 0.22 : 0.42,
      keyColor: '#ffe3c2',
      keyIntensity: 2.6,
      keyPos: [5.0, 5.2, 4.2] as [number, number, number],
      rimColor: '#e28f6c',
      rimIntensity: 1.9,
      rimPos: [-4.8, 2.2, -4.0] as [number, number, number],
      fillColor: '#f3dfd0',
      fillIntensity: isObsidian ? 0.48 : 0.85,
      topStrip: '#fff1df',
      sideWarm: '#f0b892',
      sideCool: '#ead8c5',
      shadowOpacity: isObsidian ? 0.56 : 0.3,
    },
  }[lighting];

  return (
    <>
      <ambientLight intensity={rig.ambient} color={rig.fillColor} />

      <directionalLight
        position={rig.keyPos}
        intensity={rig.keyIntensity}
        color={rig.keyColor}
        castShadow={!reducedMotion}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
      />

      <directionalLight
        position={rig.rimPos}
        intensity={rig.rimIntensity}
        color={rig.rimColor}
      />

      <pointLight
        position={[-2.6, -2.8, 3.2]}
        intensity={rig.fillIntensity}
        color={rig.fillColor}
        distance={12}
      />

      {/* Deterministic Procedural Museum Softbox HDRI (zero external network fetches) */}
      <Environment resolution={256} frames={1}>
        <group rotation={[0, 0, 0]}>
          {/* Overhead architectural museum skylight strip */}
          <Lightformer
            form="rect"
            intensity={lighting === 'chiaroscuro' ? 3.2 : 2.4}
            color={rig.topStrip}
            scale={[10, 2.2, 1]}
            position={[0, 5.2, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          />
          {/* Right warm sculptural key softbox */}
          <Lightformer
            form="rect"
            intensity={lighting === 'chiaroscuro' ? 4.4 : 2.6}
            color={rig.sideWarm}
            scale={[4.5, 8, 1]}
            position={[6.2, 1.4, 3.2]}
            target={[0, 0, 0]}
          />
          {/* Left cool architectural bounce reflector */}
          <Lightformer
            form="rect"
            intensity={lighting === 'chiaroscuro' ? 1.1 : 1.9}
            color={rig.sideCool}
            scale={[5.5, 7, 1]}
            position={[-6.4, 0.8, 1.5]}
            target={[0, 0, 0]}
          />
          {/* Back grazing rim light ring */}
          <Lightformer
            form="ring"
            intensity={lighting === 'chiaroscuro' ? 3.2 : 1.7}
            color={rig.rimColor}
            scale={5.2}
            position={[0, 1.2, -6.5]}
            target={[0, 0, 0]}
          />
          {/* Limestone gallery floor bounce */}
          <Lightformer
            form="rect"
            intensity={isObsidian ? 0.35 : 1.75}
            color={isObsidian ? '#262522' : '#f7f4ed'}
            scale={[16, 16, 1]}
            position={[0, -5.0, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          />
          {/* Front soft fill bounce so metallic ribbons never drop to muddy black */}
          <Lightformer
            form="rect"
            intensity={isObsidian ? 0.45 : 1.5}
            color={isObsidian ? '#3b3935' : '#f5f1e8'}
            scale={[10, 6, 1]}
            position={[0, 0.4, 7.0]}
            target={[0, 0, 0]}
          />
        </group>
      </Environment>

      {/* Subtle grounded gallery contact shadow beneath floating sculpture */}
      <ContactShadows
        position={[0, -2.08, 0]}
        opacity={rig.shadowOpacity}
        scale={9}
        blur={2.6}
        far={4.4}
        resolution={256}
        frames={reducedMotion ? 1 : Infinity}
        color={isObsidian ? '#000000' : '#26231e'}
      />
    </>
  );
}
