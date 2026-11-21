import type { SculptureMaterialId } from '../state/studioStore';

export interface WorkItem {
  id: string;
  index: string;
  title: string;
  client: string;
  discipline: string;
  year: string;
  location: string;
  image: string;
  aspectClass: 'wide' | 'editorial' | 'monolith' | 'panoramic';
  sculptureMood: {
    material: SculptureMaterialId;
    yawBias: number;
    pitchBias: number;
  };
  summary: string;
  challenge: string;
  spatialApproach: string;
  deliverables: string[];
  metrics: { label: string; value: string }[];
}

export interface ProcessPhase {
  index: string;
  code: string;
  title: string;
  subtitle: string;
  duration: string;
  description: string;
  outputs: string[];
  sculptureState: {
    explode: number;
    contour: number;
    twist: number;
  };
}

export interface NavItem {
  id: string;
  index: string;
  label: string;
  target: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'manifesto', index: '02', label: 'Manifesto', target: '#manifesto' },
  { id: 'works', index: '03', label: 'Selected Works', target: '#works' },
  { id: 'sculpture', index: '04', label: 'Digital Sculpture', target: '#sculpture' },
  { id: 'process', index: '05', label: 'Process', target: '#process' },
  { id: 'contact', index: '06', label: 'Contact', target: '#contact' },
];

export const CHAPTER_NAMES = [
  'OPENING MONOLITH',
  'MANIFESTO',
  'SELECTED WORKS',
  'SCULPTURE LAB',
  'DECONSTRUCTED PROCESS',
  'COMMISSION & DIALOGUE',
];

export const MANIFESTO_PILLARS = [
  {
    index: 'A.01',
    title: 'Architecture over Ornament',
    body: 'Every surface, interval, and hairline rule carries structural weight. We subtract decorative noise until proportion, typography, and light hold the room on their own.',
  },
  {
    index: 'A.02',
    title: 'Real-Time Materiality',
    body: 'We sculpt directly in mathematics and GLSL rather than faking depth with pre-rendered video. Geometry responds physically to light, velocity, and human touch.',
  },
  {
    index: 'A.03',
    title: 'Choreographed Restraint',
    body: 'Motion is treated as spatial camera direction. Foreground typography, mid-plane sculpture, and horizon planes move at calibrated mass so attention never fractures.',
  },
];

const assetUrl = (relativePath: string) =>
  `${import.meta.env.BASE_URL}${relativePath.replace(/^\/+/, '')}`;

export const SELECTED_WORKS: WorkItem[] = [
  {
    id: 'kineta-pavilion',
    index: '01',
    title: 'Kineta Pavilion',
    client: 'Herzog Architectural Foundation',
    discipline: 'Spatial WebGL & Digital Monograph',
    year: '2026',
    location: 'Zurich',
    image: assetUrl('works/forma_work_01_kineta_pavilion.jpg'),
    aspectClass: 'wide',
    sculptureMood: {
      material: 'ceramic',
      yawBias: -0.45,
      pitchBias: 0.12,
    },
    summary:
      'An interactive architectural monograph translating raw travertine geometry and diurnal light trajectories into a real-time browser exhibition.',
    challenge:
      'Convey the quiet acoustic mass and shifting solar shafts of a physical alpine pavilion without reducing architecture to a flat photo gallery.',
    spatialApproach:
      'We built a parametric daylight rig paired with Swiss datum typography, allowing visitors to scrub solar altitude from 06:00 to 20:00 while reading elevation essays.',
    deliverables: [
      'Art Direction & Editorial Grid System',
      'Procedural Travertine & Daylight Shader Pipeline',
      'Scroll-Synchronized Spatial Camera Narrative',
      'Bilingual Curatorial Archive',
    ],
    metrics: [
      { label: 'Frame Budget', value: '60 FPS / 4K' },
      { label: 'Avg. Session', value: '04m 38s' },
      { label: 'Recognition', value: 'FWA & SOTD' },
    ],
  },
  {
    id: 'atelier-verite',
    index: '02',
    title: 'Atelier Verite',
    client: 'Maison Verite Paris',
    discipline: 'Haute Couture Digital Flagship',
    year: '2026',
    location: 'Paris',
    image: assetUrl('works/forma_work_02_atelier_verite.jpg'),
    aspectClass: 'editorial',
    sculptureMood: {
      material: 'quartz',
      yawBias: 0.52,
      pitchBias: -0.1,
    },
    summary:
      'A serene editorial flagship staging sculptural silk and structured wool silhouettes as museum-grade objects suspended in calibrated negative space.',
    challenge:
      'Elevate e-commerce beyond transactional grids into a slow, tactile atelier visit worthy of hand-tailored Paris couture.',
    spatialApproach:
      'Asymmetric editorial lookbooks intersect with translucent fabric-tension WebGL studies, balancing high-contrast serif titles against hairline specification ledgers.',
    deliverables: [
      'Brand Digital Language & Type Scale',
      'Interactive Lookbook Choreography',
      'Real-Time Weave & Sheen Material Viewer',
      'Private Salon Appointment Flow',
    ],
    metrics: [
      { label: 'Salon Requests', value: '+148%' },
      { label: 'LCP Speed', value: '0.92 sec' },
      { label: 'Collections', value: 'AW26 / SS27' },
    ],
  },
  {
    id: 'monolith-audio',
    index: '03',
    title: 'Monolith Audio 01',
    client: 'Klangwerk Industrial',
    discipline: 'Industrial Form & Real-Time Configurator',
    year: '2025',
    location: 'Stockholm',
    image: assetUrl('works/forma_work_03_monolith_audio.jpg'),
    aspectClass: 'monolith',
    sculptureMood: {
      material: 'bronze',
      yawBias: -0.32,
      pitchBias: -0.18,
    },
    summary:
      'A tactile real-time product installation for a CNC-milled anodized aluminum and honed limestone acoustic monolith.',
    challenge:
      'Communicate micron-level industrial machining tolerances and acoustic chamber engineering through direct browser interaction.',
    spatialApproach:
      'Exploded-axis WebGL inspection reveals internal acoustic waveguides and brushed metal anisotropy with zero pre-baked render frames.',
    deliverables: [
      'Procedural PBR Metal & Stone Shader Library',
      'Exploded Mechanical Assembly Narrative',
      'Interactive Finish & Room Lighting Lab',
      'Design Engineering Handover System',
    ],
    metrics: [
      { label: 'Pre-Order Sellout', value: '72 Hours' },
      { label: 'Bundle Footprint', value: '184 KB gz' },
      { label: 'Materials', value: '4 Physical PBR' },
    ],
  },
  {
    id: 'kunsthalle-void',
    index: '04',
    title: 'Void & Volume',
    client: 'Kunsthalle Basel',
    discipline: 'Interactive Exhibition Identity',
    year: '2025',
    location: 'Basel',
    image: assetUrl('works/forma_work_04_kunsthalle_void.jpg'),
    aspectClass: 'panoramic',
    sculptureMood: {
      material: 'titanium',
      yawBias: 0.4,
      pitchBias: 0.16,
    },
    summary:
      'A kinetic identity and online spatial companion for a contemporary sculpture retrospective examining minimal surfaces and architectural tension.',
    challenge:
      'Bridge physical gallery architecture with a living digital sculpture that visitors can examine from anywhere prior to exhibition opening.',
    spatialApproach:
      'A shared parametric manifold generates both large-format exhibition typography posters and the interactive browser centerpiece.',
    deliverables: [
      'Generative Exhibition Identity Engine',
      'Interactive Curatorial Floorplan & 3D Works',
      'Custom Variable Motion Typography Rules',
      'Accessible Audio-Described Spatial Tour',
    ],
    metrics: [
      { label: 'Global Visitors', value: '310,000+' },
      { label: 'Accessibility', value: 'WCAG AA' },
      { label: 'Print + Web', value: 'Unified System' },
    ],
  },
];

export const PROCESS_PHASES: ProcessPhase[] = [
  {
    index: '01',
    code: 'PHA—01 / TOPOLOGY',
    title: 'Research & Spatial Thesis',
    subtitle: 'Architectural positioning before a single pixel moves.',
    duration: 'Weeks 01 — 02',
    description:
      'We audit cultural references, material history, and editorial hierarchy to define one unmistakable spatial concept—establishing the Swiss grid, negative-space ratios, and typographic tension.',
    outputs: ['Art Direction Monograph', 'Grid & Scale Specification', 'Narrative Storyboard'],
    sculptureState: {
      explode: 0.25,
      contour: 0.85,
      twist: 0.2,
    },
  },
  {
    index: '02',
    code: 'PHA—02 / FORM & LIGHT',
    title: 'Parametric Form & Material Studies',
    subtitle: 'Sculpting directly in math, normals, and studio optics.',
    duration: 'Weeks 03 — 05',
    description:
      'We author procedural BufferGeometry surfaces, custom GLSL micro-grain shaders, and studio Lightformer rigs. Every material—titanium, travertine ceramic, quartz, bronze—is calibrated under physical reflection.',
    outputs: ['Parametric 3D Prototypes', 'Custom GLSL Shader Suite', 'Studio Lighting Calibration'],
    sculptureState: {
      explode: 0.65,
      contour: 0.35,
      twist: 0.55,
    },
  },
  {
    index: '03',
    code: 'PHA—03 / CHOREOGRAPHY',
    title: 'Motion Direction & Real-Time Engineering',
    subtitle: 'Unifying camera paths, typography reveals, and 60fps discipline.',
    duration: 'Weeks 06 — 08',
    description:
      'ScrollTrigger timelines, Lenis inertia, and R3F camera keyframes are composed on a single musical tempo. We enforce strict DPR scaling, GPU memory hygiene, and reduced-motion fallbacks.',
    outputs: ['Unified Motion Curves', 'Responsive Desktop & Mobile Choreography', 'GPU Budget Audit'],
    sculptureState: {
      explode: 0.92,
      contour: 0.6,
      twist: 0.85,
    },
  },
  {
    index: '04',
    code: 'PHA—04 / EXHIBITION',
    title: 'Curation, Polish & Launch',
    subtitle: 'Fine-tuning every hover state until the site feels carved in stone.',
    duration: 'Weeks 09 — 10',
    description:
      'We test across viewports, calibrate contrast ratios and keyboard navigation, eliminate layout shifts, and deliver a modular production codebase ready for archival longevity.',
    outputs: ['Zero-Warning Production Build', 'Design Token Architecture', 'Living Documentation'],
    sculptureState: {
      explode: 0.08,
      contour: 0.15,
      twist: 0.3,
    },
  },
];

export const MATERIAL_OPTIONS: {
  id: SculptureMaterialId;
  code: string;
  label: string;
  spec: string;
}[] = [
  { id: 'titanium', code: 'M—01', label: 'Brushed Titanium', spec: 'Anisotropic Metal / R 0.22' },
  { id: 'ceramic', code: 'M—02', label: 'Travertine Ceramic', spec: 'Matte Mineral / R 0.64' },
  { id: 'quartz', code: 'M—03', label: 'Frosted Quartz', spec: 'Transmission 0.86 / IOR 1.52' },
  { id: 'bronze', code: 'M—04', label: 'Oxidized Bronze', spec: 'Patina Alloy / Terracotta Rim' },
];

export const LIGHTING_OPTIONS: {
  id: 'daylight' | 'chiaroscuro' | 'warm';
  code: string;
  label: string;
  kelvin: string;
}[] = [
  { id: 'daylight', code: 'L—01', label: 'Gallery Daylight', kelvin: '5600K' },
  { id: 'chiaroscuro', code: 'L—02', label: 'Chiaroscuro', kelvin: '4800K' },
  { id: 'warm', code: 'L—03', label: 'Warm Monolith', kelvin: '3200K' },
];

export const TOPOLOGY_OPTIONS: {
  id: 'ribbon' | 'manifold' | 'deconstructed';
  code: string;
  label: string;
  formula: string;
}[] = [
  { id: 'ribbon', code: 'T—01', label: 'Minimal Ribbon', formula: 'κ = 0 · 2π Mobius' },
  { id: 'manifold', code: 'T—02', label: 'Harmonic Manifold', formula: 'r(u,v) + 0.18 sin(3u)' },
  { id: 'deconstructed', code: 'T—03', label: 'Exploded Assembly', formula: 'Δaxis = 0.88 m' },
];
