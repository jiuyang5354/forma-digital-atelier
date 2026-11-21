import * as THREE from 'three';
import type {
  AccentPresetId,
  SculptureMaterialId,
  SurfaceMode,
} from '../state/studioStore';

export interface SculptureShaderUniforms {
  uTime: { value: number };
  uMorph: { value: number };
  uTwist: { value: number };
  uExplode: { value: number };
  uContour: { value: number };
  uBrushStrength: { value: number };
  uAccentColor: { value: THREE.Color };
  uFresnelColor: { value: THREE.Color };
  uFresnelIntensity: { value: number };
}

export interface MaterialVisualProfile {
  color: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  transmission: number;
  ior: number;
  thickness: number;
  sheen: number;
  sheenRoughness: number;
  sheenColor: string;
  envMapIntensity: number;
  brushStrength: number;
  fresnelColor: string;
  fresnelIntensity: number;
}

export function getAccentHex(accent: AccentPresetId, surface: SurfaceMode): string {
  if (accent === 'slate') return surface === 'obsidian' ? '#6c96b4' : '#31536b';
  if (accent === 'ochre') return surface === 'obsidian' ? '#caa057' : '#9d6f2a';
  if (accent === 'monochrome') return surface === 'obsidian' ? '#f1eee7' : '#141413';
  return surface === 'obsidian' ? '#d46346' : '#b84a2e';
}

export function getMaterialProfile(
  id: SculptureMaterialId,
  surface: SurfaceMode,
): MaterialVisualProfile {
  const dark = surface === 'obsidian';

  switch (id) {
    case 'ceramic':
      return {
        color: dark ? '#d7d1c6' : '#dcd5c9',
        metalness: 0.04,
        roughness: 0.62,
        clearcoat: 0.14,
        clearcoatRoughness: 0.45,
        transmission: 0.0,
        ior: 1.48,
        thickness: 0.0,
        sheen: 0.42,
        sheenRoughness: 0.68,
        sheenColor: '#f6f2eb',
        envMapIntensity: dark ? 1.05 : 0.92,
        brushStrength: 0.08,
        fresnelColor: dark ? '#f3efe6' : '#8a7f71',
        fresnelIntensity: dark ? 0.22 : 0.14,
      };
    case 'quartz':
      return {
        color: dark ? '#dfe4e8' : '#e6e4de',
        metalness: 0.02,
        roughness: 0.16,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
        transmission: 0.86,
        ior: 1.52,
        thickness: 1.35,
        sheen: 0.18,
        sheenRoughness: 0.3,
        sheenColor: '#ffffff',
        envMapIntensity: dark ? 1.55 : 1.35,
        brushStrength: 0.05,
        fresnelColor: '#ffffff',
        fresnelIntensity: 0.34,
      };
    case 'bronze':
      return {
        color: dark ? '#5a4c42' : '#65564a',
        metalness: 0.84,
        roughness: 0.32,
        clearcoat: 0.22,
        clearcoatRoughness: 0.32,
        transmission: 0.0,
        ior: 1.5,
        thickness: 0.0,
        sheen: 0.18,
        sheenRoughness: 0.4,
        sheenColor: '#d98a68',
        envMapIntensity: dark ? 1.55 : 1.48,
        brushStrength: 0.22,
        fresnelColor: '#d46346',
        fresnelIntensity: 0.34,
      };
    case 'titanium':
    default:
      return {
        color: dark ? '#d2cec6' : '#a6a197',
        metalness: dark ? 0.92 : 0.88,
        roughness: dark ? 0.22 : 0.24,
        clearcoat: 0.38,
        clearcoatRoughness: 0.16,
        transmission: 0.0,
        ior: 1.5,
        thickness: 0.0,
        sheen: 0.12,
        sheenRoughness: 0.32,
        sheenColor: '#f7f4ee',
        envMapIntensity: dark ? 1.55 : 1.38,
        brushStrength: 0.28,
        fresnelColor: dark ? '#f5f1e8' : '#ede8de',
        fresnelIntensity: dark ? 0.3 : 0.24,
      };
  }
}

export function createSculptureUniforms(): SculptureShaderUniforms {
  return {
    uTime: { value: 0 },
    uMorph: { value: 0.42 },
    uTwist: { value: 0.0 },
    uExplode: { value: 0.0 },
    uContour: { value: 0.0 },
    uBrushStrength: { value: 0.28 },
    uAccentColor: { value: new THREE.Color('#b84a2e') },
    uFresnelColor: { value: new THREE.Color('#d7d2c8') },
    uFresnelIntensity: { value: 0.22 },
  };
}

const VERTEX_NOISE_GLSL = /* glsl */ `
attribute vec2 aPhase;
attribute float aEdgeMask;

uniform float uTime;
uniform float uMorph;
uniform float uTwist;
uniform float uExplode;

varying vec2 vPhase;
varying float vEdgeMask;
varying vec3 vWorldPosCustom;
varying float vMorphField;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod289(i);
  vec4 p = permute(permute(permute(
             i.z + vec4(0.0, i1.z, i2.z, 1.0))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0));

  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}

float evalSculptureField(vec3 p, float t) {
  float wave = sin(p.x * 2.1 + t * 0.55) * cos(p.y * 2.4 - t * 0.42) * 0.5;
  float n = snoise(p * 1.15 + vec3(0.0, t * 0.16, t * 0.11));
  return (wave * 0.45 + n * 0.55);
}
`;

const FRAGMENT_HEADER_GLSL = /* glsl */ `
uniform float uContour;
uniform float uBrushStrength;
uniform vec3 uAccentColor;
uniform vec3 uFresnelColor;
uniform float uFresnelIntensity;

varying vec2 vPhase;
varying float vEdgeMask;
varying vec3 vWorldPosCustom;
varying float vMorphField;
`;

/**
 * Enhances a Three.js MeshPhysicalMaterial with continuous GLSL vertex morphing,
 * finite-difference normal recomputation, anisotropic brushed roughness modulation,
 * controlled Fresnel rim separation, and anti-aliased architectural elevation contours.
 */
export function createFormaPhysicalMaterial(
  uniforms: SculptureShaderUniforms,
  cacheTag: string,
  enableVertexMorph = true,
): THREE.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#8b8780'),
    metalness: 0.93,
    roughness: 0.23,
    clearcoat: 0.34,
    clearcoatRoughness: 0.18,
    envMapIntensity: 1.32,
  });

  material.customProgramCacheKey = () => `forma-sculpt-pbr-${cacheTag}`;

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uMorph = uniforms.uMorph;
    shader.uniforms.uTwist = uniforms.uTwist;
    shader.uniforms.uExplode = uniforms.uExplode;
    shader.uniforms.uContour = uniforms.uContour;
    shader.uniforms.uBrushStrength = uniforms.uBrushStrength;
    shader.uniforms.uAccentColor = uniforms.uAccentColor;
    shader.uniforms.uFresnelColor = uniforms.uFresnelColor;
    shader.uniforms.uFresnelIntensity = uniforms.uFresnelIntensity;

    shader.vertexShader = shader.vertexShader.replace(
      '#include <common>',
      `#include <common>\n${VERTEX_NOISE_GLSL}`,
    );

    if (enableVertexMorph) {
      shader.vertexShader = shader.vertexShader.replace(
        '#include <beginnormal_vertex>',
        `
        #include <beginnormal_vertex>
        vPhase = aPhase;
        vEdgeMask = aEdgeMask;

        float formaAmp = 0.085 * uMorph;
        float epsN = 0.04;
        float f0 = evalSculptureField(position, uTime);
        float fx = evalSculptureField(position + vec3(epsN, 0.0, 0.0), uTime);
        float fy = evalSculptureField(position + vec3(0.0, epsN, 0.0), uTime);
        float fz = evalSculptureField(position + vec3(0.0, 0.0, epsN), uTime);
        vec3 gradF = vec3(fx - f0, fy - f0, fz - f0) / epsN;
        objectNormal = normalize(objectNormal - gradF * formaAmp * 0.72);
        vMorphField = f0;
        `,
      );

      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        // Continuous harmonic sculptural displacement along local normal
        transformed += normal * (vMorphField * 0.085 * uMorph);

        // Subtle architectural torsional twist around Y axis
        float twistAngle = transformed.y * uTwist * 0.42;
        float ct = cos(twistAngle);
        float st = sin(twistAngle);
        transformed.xz = mat2(ct, -st, st, ct) * transformed.xz;

        // Radial exploded expansion when deconstructing assembly
        vec3 radialDir = normalize(transformed + vec3(0.0001));
        transformed += radialDir * (uExplode * 0.34);

        vec4 customWorld = modelMatrix * vec4(transformed, 1.0);
        vWorldPosCustom = customWorld.xyz;
        `,
      );
    } else {
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        vPhase = aPhase;
        vEdgeMask = aEdgeMask;
        vMorphField = 0.0;
        vec4 customWorld = modelMatrix * vec4(transformed, 1.0);
        vWorldPosCustom = customWorld.xyz;
        `,
      );
    }

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <common>',
      `#include <common>\n${FRAGMENT_HEADER_GLSL}`,
    );

    // Anisotropic directional brushed micro-roughness along sculpture manifold
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>',
      `
      #include <roughnessmap_fragment>
      float brushGrain = sin(vPhase.y * 420.0 + sin(vPhase.x * 18.0) * 6.0) * 0.5 + 0.5;
      float fineGrain = sin(vPhase.x * 680.0) * 0.5 + 0.5;
      roughnessFactor = clamp(
        roughnessFactor + (brushGrain * 0.14 + fineGrain * 0.05 - 0.09) * uBrushStrength,
        0.06,
        0.95
      );
      `,
    );

    // Controlled architectural Fresnel edge glow + anti-aliased topographic iso-lines
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `
      vec3 viewDirW = normalize(vViewPosition);
      float ndotv = clamp(abs(dot(normalize(normal), viewDirW)), 0.0, 1.0);
      float fresnel = pow(1.0 - ndotv, 3.2);
      gl_FragColor.rgb += uFresnelColor * fresnel * uFresnelIntensity * (0.6 + 0.5 * vEdgeMask);

      if (uContour > 0.01) {
        float topoCoord = vWorldPosCustom.y * 16.0 + length(vWorldPosCustom.xz) * 6.0;
        float fracCoord = abs(fract(topoCoord - 0.5) - 0.5);
        float fw = max(fwidth(topoCoord), 0.001);
        float lineAlpha = 1.0 - smoothstep(0.0, fw * 1.35, fracCoord);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uAccentColor, lineAlpha * uContour * 0.68);
      }

      #include <dithering_fragment>
      `,
    );
  };

  return material;
}
