import * as React from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Adapted from 21st.dev: Photo Cutout Text Reveal (id: 44010 · kedhareswer)
 * Restyled faithfully for FORMA — Digital Atelier's warm limestone gallery &
 * Swiss hairline aesthetic (0px architectural corners, Cormorant Garamond,
 * oxidized terracotta hover registration, zero external network dependencies).
 */

export type Region = [number, number, number, number];
export type Rect = { x: number; y: number; w: number; h: number };

export interface CutoutPiece {
  id: string;
  word: string;
  region: Region;
  aspect?: number;
}

type Token =
  | { kind: 'word'; text: string; w: number }
  | { kind: 'piece'; id: string; index: number; at: number };

const clamp01 = (v: number): number => (v > 0 ? (v < 1 ? v : 1) : 0);
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const ramp = (p: number, a: number, b: number): number =>
  b <= a ? (p >= b ? 1 : 0) : clamp01((p - a) / (b - a));
const easeInOutCubic = (x: number): number => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
const easeOutCubic = (x: number): number => 1 - Math.pow(1 - clamp01(x), 3);
const easeOutBack = (x: number, s = 2.0): number => {
  const t = clamp01(x) - 1;
  return 1 + (s + 1) * t * t * t + s * t * t;
};
const lerpRect = (a: Rect, b: Rect, t: number): Rect => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  w: lerp(a.w, b.w, t),
  h: lerp(a.h, b.h, t),
});

function parseSentence(sentence: string, ids: string[]) {
  const known = new Set(ids);
  const groups: Token[][] = [];
  const order: string[] = [];
  let words = 0;
  let glue = false;
  const parts = sentence.split(/\{([^{}\s]+)\}/);

  parts.forEach((part, i) => {
    if (i % 2 === 1) {
      if (!known.has(part) || order.includes(part)) return;
      const tok: Token = { kind: 'piece', id: part, index: order.length, at: words };
      order.push(part);
      const prev = parts[i - 1];
      const touches =
        groups.length > 0 && (prev.length > 0 ? !/\s$/.test(prev) : glue);
      if (touches) groups[groups.length - 1].push(tok);
      else groups.push([tok]);
      glue = true;
      return;
    }

    const lead = part.length > 0 && /^\s/.test(part);
    part
      .split(/\s+/)
      .filter(Boolean)
      .forEach((text, k) => {
        const tok: Token = { kind: 'word', text, w: words++ };
        if (k === 0 && glue && !lead && groups.length) {
          groups[groups.length - 1].push(tok);
        } else {
          groups.push([tok]);
        }
      });
    if (part.length) glue = false;
  });

  return { groups, order, words };
}

function placeImage(
  aspect: number,
  box: Rect,
  bb: Region,
  margin: number,
  fit: boolean,
  anchor: 'top' | 'bottom' = 'top',
): Rect {
  let w = Math.max(box.w, box.h * aspect);
  if (fit) {
    const needW = (box.w - 2 * margin) / Math.max(bb[2], 1e-6);
    const needH = ((box.h - 2 * margin) / Math.max(bb[3], 1e-6)) * aspect;
    w = Math.max(1, Math.min(w, needW, needH));
  }
  const h = w / aspect;
  let x = box.x + box.w / 2 - (bb[0] + bb[2] / 2) * w;
  let y = box.y + box.h / 2 - (bb[1] + bb[3] / 2) * h;
  x =
    w >= box.w
      ? Math.min(box.x, Math.max(box.x + box.w - w, x))
      : box.x + (box.w - w) / 2;
  y =
    h >= box.h
      ? Math.min(box.y, Math.max(box.y + box.h - h, y))
      : anchor === 'top'
        ? box.y
        : box.y + box.h - h;
  return { x, y, w, h };
}

const intersect = (a: Rect, b: Rect): Rect => {
  const x = Math.max(a.x, b.x);
  const y = Math.max(a.y, b.y);
  return {
    x,
    y,
    w: Math.max(0, Math.min(a.x + a.w, b.x + b.w) - x),
    h: Math.max(0, Math.min(a.y + a.h, b.y + b.h) - y),
  };
};

const regionsBox = (regions: Region[]): Region => {
  if (!regions.length) return [0, 0, 1, 1];
  let x0 = 1;
  let y0 = 1;
  let x1 = 0;
  let y1 = 0;
  for (const [x, y, w, h] of regions) {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x + w);
    y1 = Math.max(y1, y + h);
  }
  return [x0, y0, x1 - x0, y1 - y0];
};

const LOWER: [number, number] = [0.04, 0.26];
const TYPE: [number, number] = [0.18, 0.4];
const SCORE: [number, number] = [0.28, 0.4];
const FLY: [number, number] = [0.38, 0.94];
const FLY_LEN = 0.24;
const SETTLED = 0.985;

const flightWindow = (i: number, n: number): [number, number] => {
  const len = Math.min(FLY_LEN, FLY[1] - FLY[0]);
  const stagger = n > 1 ? (FLY[1] - FLY[0] - len) / (n - 1) : 0;
  const a = FLY[0] + i * stagger;
  return [a, a + len];
};

const scoreWindow = (i: number, n: number): [number, number] => {
  const step = n > 1 ? (SCORE[1] - SCORE[0]) / n : 0;
  const a = SCORE[0] + i * step;
  return [a, a + 0.06];
};

const wordWindow = (w: number, total: number): [number, number] => {
  const len = 0.07;
  const s =
    TYPE[0] +
    (total > 1 ? clamp01(w / (total - 1)) : 0) * (TYPE[1] - TYPE[0] - len);
  return [s, s + len];
};

function flight(u: number, a: Rect, b: Rect, side: number) {
  const lift = easeOutCubic(ramp(u, 0, 0.18));
  const t = easeInOutCubic(ramp(u, 0.1, 0.88));
  const settle = ramp(u, 0.82, 1);
  const ax = a.x + a.w / 2;
  const ay = a.y + a.h / 2;
  const bx = b.x + b.w / 2;
  const by = b.y + b.h / 2;
  const dist = Math.hypot(bx - ax, by - ay);
  const cx = (ax + bx) / 2 + side * dist * 0.14;
  const cy = (ay + by) / 2;
  const k = 1 - t;
  const x = k * k * ax + 2 * k * t * cx + t * t * bx;
  const y = k * k * ay + 2 * k * t * cy + t * t * by - lift * k * 14;
  const breathe = Math.sin(Math.PI * t);
  const w = lerp(a.w, b.w, t) * (1 + breathe * 0.12);
  const h = lerp(a.h, b.h, t) * (1 + breathe * 0.08);
  return {
    x: x - w / 2,
    y: y - h / 2,
    w,
    h,
    rot: side * (5 * breathe - 2 * lift * k),
    scale: 1 + 0.06 * lift - 0.06 * easeOutBack(settle),
    zoom: 1 - 0.22 * breathe,
    shadow: lift * (1 - settle),
    edge: lift * (1 - t),
  };
}

function cropFor(
  region: Region,
  aspect: number,
  w: number,
  h: number,
  zoom = 1,
) {
  const [rx, ry, rw, rh] = region;
  let D =
    Math.max(w / Math.max(rw, 1e-6), (h * aspect) / Math.max(rh, 1e-6)) * zoom;
  D = Math.max(D, w, h * aspect);
  const Dh = D / aspect;
  let ix = w / 2 - (rx + rw / 2) * D;
  let iy = h / 2 - (ry + rh / 2) * Dh;
  ix = Math.min(0, Math.max(w - D, ix));
  iy = Math.min(0, Math.max(h - Dh, iy));
  return { D, Dh, ix, iy };
}

type Geo = {
  frame0: Rect;
  frame1: Rect;
  img0: Rect;
  img1: Rect;
  holes: Rect[];
  slots: Rect[];
  sides: number[];
};

export interface CutoutSentenceProps {
  src: string;
  alt: string;
  imageAspect?: number;
  sentence: string;
  pieces: CutoutPiece[];
  height?: string;
  split?: number;
  pieceHeight?: number;
  fontScale?: number;
  eyebrow?: string;
  reducedMotion?: boolean;
  className?: string;
}

const useIsoLayoutEffect =
  typeof window !== 'undefined' ? React.useLayoutEffect : React.useEffect;

export function CutoutSentence({
  src,
  alt,
  imageAspect = 4 / 3,
  sentence,
  pieces,
  height = 'clamp(480px, 68vh, 660px)',
  split = 0.42,
  pieceHeight = 2.05,
  fontScale = 1.08,
  eyebrow = 'CURATORIAL DECONSTRUCTION · PLATE 01',
  reducedMotion = false,
  className = '',
}: CutoutSentenceProps) {
  const [aspect, setAspect] = React.useState(imageAspect);
  const [loaded, setLoaded] = React.useState(false);

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const frameRef = React.useRef<HTMLDivElement | null>(null);
  const imgBoxRef = React.useRef<HTMLDivElement | null>(null);
  const sentRef = React.useRef<HTMLParagraphElement | null>(null);
  const eyebrowRef = React.useRef<HTMLSpanElement | null>(null);
  const pieceEls = React.useRef<(HTMLDivElement | null)[]>([]);
  const cardImgs = React.useRef<(HTMLImageElement | null)[]>([]);
  const holeEls = React.useRef<(HTMLDivElement | null)[]>([]);
  const scoreEls = React.useRef<(SVGSVGElement | null)[]>([]);
  const slotEls = React.useRef<(HTMLSpanElement | null)[]>([]);
  const braceEls = React.useRef<(HTMLSpanElement | null)[]>([]);
  const wordEls = React.useRef<(HTMLSpanElement | null)[]>([]);
  const geo = React.useRef<Geo | null>(null);
  const prog = React.useRef(0);
  const last = React.useRef<Map<Element, string>>(new Map());
  const player = React.useRef<gsap.core.Animation | null>(null);
  const photo = React.useRef<HTMLImageElement | null>(null);

  React.useEffect(() => {
    const im = photo.current;
    setLoaded(Boolean(im && im.complete && im.naturalWidth));
  }, [src]);

  const model = React.useMemo(() => {
    const byId = new Map(pieces.map((p) => [p.id, p]));
    const parsed = parseSentence(
      sentence,
      pieces.map((p) => p.id),
    );
    const list = parsed.order.map((id) => byId.get(id) as CutoutPiece);
    const at = parsed.groups
      .flat()
      .flatMap((t) => (t.kind === 'piece' ? [t.at] : []));
    return { ...parsed, list, at };
  }, [sentence, pieces]);

  const n = model.list.length;
  const bbox = React.useMemo(
    () => regionsBox(model.list.map((p) => p.region)),
    [model],
  );

  const write = (
    el: Element | null | undefined,
    key: string,
    apply: (s: CSSStyleDeclaration) => void,
  ) => {
    if (!el) return;
    const m = last.current;
    if (m.get(el) === key) return;
    m.set(el, key);
    apply((el as HTMLElement).style);
  };

  const render = React.useCallback(
    (p: number) => {
      const g = geo.current;
      if (!g) return;
      const lo = easeInOutCubic(ramp(p, LOWER[0], LOWER[1]));
      const fr = lerpRect(g.frame0, g.frame1, lo);
      const im = lerpRect(g.img0, g.img1, lo);

      const frame = frameRef.current;
      if (frame) {
        frame.style.transform = `translate3d(${fr.x}px,${fr.y}px,0)`;
        frame.style.width = `${fr.w}px`;
        frame.style.height = `${fr.h}px`;
      }
      const box = imgBoxRef.current;
      if (box) {
        box.style.transform = `translate3d(${im.x - fr.x}px,${im.y - fr.y}px,0)`;
        box.style.width = `${im.w}px`;
        box.style.height = `${im.h}px`;
      }

      for (let i = 0; i < n; i++) {
        const [a, b] = flightWindow(i, n);
        const u = ramp(p, a, b);
        const [sa, sb] = scoreWindow(i, n);
        const draw = easeOutCubic(ramp(p, sa, sb));
        const scoreO = u > 0 ? 0 : draw;

        const score = scoreEls.current[i];
        write(score, `s${scoreO.toFixed(3)}${draw.toFixed(3)}`, (s) => {
          s.opacity = String(scoreO);
          const r = score?.firstElementChild as SVGRectElement | null;
          if (r) r.style.strokeDashoffset = String(1 - draw);
        });

        write(holeEls.current[i], u > 0 ? 'h1' : 'h0', (s) => {
          s.opacity = u > 0 ? '1' : '0';
        });

        const el = pieceEls.current[i];
        const img = cardImgs.current[i];
        if (el && img) {
          if (u <= 0) {
            write(el, 'off', (s) => {
              s.visibility = 'hidden';
            });
          } else {
            const f = flight(u, g.holes[i], g.slots[i], g.sides[i]);
            const c = cropFor(model.list[i].region, aspect, f.w, f.h, f.zoom);
            last.current.delete(el);
            el.style.visibility = 'visible';
            el.style.width = `${f.w}px`;
            el.style.height = `${f.h}px`;
            el.style.transform = `translate3d(${f.x}px,${f.y}px,0) rotate(${f.rot}deg) scale(${f.scale})`;
            el.style.zIndex = u < 1 ? String(10 + Math.round(f.shadow * 10)) : '2';
            img.style.width = `${c.D}px`;
            img.style.height = `${c.Dh}px`;
            img.style.transform = `translate3d(${c.ix}px,${c.iy}px,0)`;
            const card = img.parentElement;
            if (card) {
              card.style.boxShadow =
                f.shadow > 0.01 || f.edge > 0.01
                  ? `0 ${4 + f.shadow * 18}px ${8 + f.shadow * 28}px -6px rgba(0,0,0,${(0.32 * f.shadow).toFixed(3)}), inset 0 0 0 1px rgba(243,240,234,${(0.9 * f.edge).toFixed(3)})`
                  : '';
            }
          }
        }

        const [ws, we] = wordWindow(model.at[i] - 0.5, model.words);
        const o = easeOutCubic(ramp(p, ws, we));
        const clampAmt = Math.sin(Math.PI * ramp(p, b - 0.035, b + 0.025));
        const L = braceEls.current[i * 2];
        const R = braceEls.current[i * 2 + 1];
        const key = `b${o.toFixed(3)}${clampAmt.toFixed(3)}`;
        write(L, key, (s) => {
          s.opacity = String(o);
          s.transform = `translate(${clampAmt * 0.08}em,${(1 - o) * 0.35}em)`;
        });
        write(R, key, (s) => {
          s.opacity = String(o);
          s.transform = `translate(${-clampAmt * 0.08}em,${(1 - o) * 0.35}em)`;
        });
      }

      for (let w = 0; w < model.words; w++) {
        const [s0, s1] = wordWindow(w, model.words);
        const r = easeOutCubic(ramp(p, s0, s1));
        write(wordEls.current[w], `w${r.toFixed(3)}`, (s) => {
          s.opacity = String(r);
          s.transform = r >= 1 ? '' : `translateY(${(1 - r) * 0.35}em)`;
          s.filter = r >= 1 ? '' : `blur(${(1 - r) * 5}px)`;
        });
      }

      const eb = easeOutCubic(ramp(p, TYPE[0] - 0.04, TYPE[0] + 0.04));
      write(eyebrowRef.current, `e${eb.toFixed(3)}`, (s) => {
        s.opacity = String(eb);
        s.transform = `translateY(${(1 - eb) * 0.5}em)`;
      });

      const root = rootRef.current;
      if (root) {
        const settled = p >= SETTLED;
        if (settled !== root.hasAttribute('data-settled')) {
          root.toggleAttribute('data-settled', settled);
        }
      }
    },
    [aspect, model, n],
  );

  const measure = React.useCallback(() => {
    const stage = stageRef.current;
    const sent = sentRef.current;
    if (!stage || !sent) return;
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    if (!W || !H) return;

    const fs = Math.max(19, Math.min(36, W * 0.025 + 6)) * fontScale;
    const gutter = W < 640 ? 18 : Math.max(28, W * 0.05);
    const sw = Math.min(W - gutter * 2, fs * 28);

    sent.style.fontSize = `${fs}px`;
    sent.style.width = `${sw}px`;
    sent.style.left = `${(W - sw) / 2}px`;

    const sh = sent.offsetHeight;
    const pad = Math.max(22, H * 0.06);
    const picH = Math.max(H * 0.34, Math.min(H * (1 - split), H - sh - pad * 2));
    const avail: Rect = { x: 0, y: 0, w: W, h: picH };
    const img1 = placeImage(aspect, avail, bbox, Math.max(10, W * 0.015), true, 'top');
    const frame1 = intersect(avail, img1);
    const below = frame1.y + frame1.h;
    const sentTop = below + Math.max(pad * 0.55, (H - below - sh) / 2);
    sent.style.top = `${sentTop}px`;

    const frame0: Rect = { x: 0, y: 0, w: W, h: H };
    const img0 = placeImage(aspect, frame0, bbox, 0, false);

    const holes = model.list.map(({ region: [x, y, w, h] }) => ({
      x: img1.x + x * img1.w,
      y: img1.y + y * img1.h,
      w: w * img1.w,
      h: h * img1.h,
    }));

    const sl = sent.offsetLeft;
    const st = sent.offsetTop;
    const slots = model.list.map((_, i) => {
      const el = slotEls.current[i];
      return el
        ? {
            x: sl + el.offsetLeft,
            y: st + el.offsetTop,
            w: el.offsetWidth,
            h: el.offsetHeight,
          }
        : holes[i];
    });

    const sides = holes.map((h, i) => {
      const d = slots[i].x + slots[i].w / 2 - (h.x + h.w / 2);
      return Math.abs(d) < 8 ? (i % 2 ? 1 : -1) : Math.sign(d);
    });

    geo.current = { frame0, frame1, img0, img1, holes, slots, sides };
    last.current.clear();
    render(prog.current);
  }, [aspect, bbox, fontScale, model, render, split]);

  useIsoLayoutEffect(() => {
    measure();
    const stage = stageRef.current;
    if (!stage || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(stage);
    document.fonts?.ready.then(() => measure());
    return () => ro.disconnect();
  }, [measure]);

  React.useEffect(() => {
    if (loaded) measure();
  }, [loaded, measure]);

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (reducedMotion) {
      prog.current = 1;
      render(1);
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const state = { p: prog.current };
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root,
        start: 'top 72%',
        once: true,
        onEnter: () => {
          player.current = gsap.to(state, {
            p: 1,
            duration: 4.8,
            ease: 'power1.inOut',
            delay: 0.25,
            onUpdate: () => {
              prog.current = state.p;
              render(state.p);
            },
          });
        },
      });
    }, root);

    return () => {
      ctx.revert();
      player.current?.kill();
    };
  }, [reducedMotion, render]);

  const replay = () => {
    const state = { p: prog.current };
    const step = () => {
      prog.current = state.p;
      render(state.p);
    };
    player.current?.kill();
    player.current = gsap
      .timeline()
      .to(state, { p: 0.22, duration: 1.15, ease: 'power2.inOut', onUpdate: step })
      .to(state, { p: 1, duration: 4.2, ease: 'power1.inOut', delay: 0.15, onUpdate: step });
  };

  const hot = (i: number, on: boolean) => {
    pieceEls.current[i]?.classList.toggle('is-hot', on);
    holeEls.current[i]?.classList.toggle('is-hot', on);
  };

  const regionAspect = (p: CutoutPiece) =>
    (p.region[2] * aspect) / Math.max(p.region[3], 1e-6);
  let braceIndex = 0;

  return (
    <div
      ref={rootRef}
      data-cutout=""
      aria-label={sentence.replace(/\{[^{}]*\}/g, '').replace(/\s+/g, ' ').trim()}
      className={`forma-cutout ${className}`.trim()}
      style={{ height }}
    >
      <div ref={stageRef} className="forma-cutout__stage">
        <div ref={frameRef} className="forma-cutout__frame">
          <div ref={imgBoxRef} style={{ position: 'absolute', left: 0, top: 0 }}>
            <img
              ref={photo}
              className="forma-cutout__img"
              src={src}
              alt={alt}
              draggable={false}
              onLoad={(e) => {
                const im = e.currentTarget;
                if (im.naturalWidth && im.naturalHeight) {
                  setAspect(im.naturalWidth / im.naturalHeight);
                }
                setLoaded(true);
              }}
              style={{
                width: '100%',
                height: '100%',
                maxWidth: 'none',
                opacity: loaded ? 1 : 0,
              }}
            />

            {model.list.map((pc, i) => (
              <div
                key={pc.id}
                ref={(el) => {
                  holeEls.current[i] = el;
                }}
                className="forma-cutout__cut forma-cutout__hole"
                onPointerEnter={() => hot(i, true)}
                onPointerLeave={() => hot(i, false)}
                style={{
                  left: `${pc.region[0] * 100}%`,
                  top: `${pc.region[1] * 100}%`,
                  width: `${pc.region[2] * 100}%`,
                  height: `${pc.region[3] * 100}%`,
                  opacity: 0,
                }}
              >
                <span className="forma-cutout__tag">{pc.word}</span>
              </div>
            ))}

            {model.list.map((pc, i) => (
              <div
                key={`${pc.id}-s`}
                className="forma-cutout__cut"
                aria-hidden="true"
                style={{
                  left: `${pc.region[0] * 100}%`,
                  top: `${pc.region[1] * 100}%`,
                  width: `${pc.region[2] * 100}%`,
                  height: `${pc.region[3] * 100}%`,
                  pointerEvents: 'none',
                }}
              >
                <svg
                  ref={(el) => {
                    scoreEls.current[i] = el;
                  }}
                  className="forma-cutout__score"
                  style={{ opacity: 0 }}
                >
                  <rect
                    x="1"
                    y="1"
                    width="calc(100% - 2px)"
                    height="calc(100% - 2px)"
                    pathLength={1}
                    strokeDasharray="1"
                    strokeDashoffset="1"
                  />
                </svg>
              </div>
            ))}
          </div>
        </div>

        <p ref={sentRef} className="forma-cutout__sentence">
          {eyebrow ? (
            <span
              ref={eyebrowRef}
              className="forma-cutout__eyebrow mono-label"
              aria-hidden="true"
            >
              {eyebrow}
            </span>
          ) : null}

          {model.groups.map((grp, gi) => (
            <React.Fragment key={gi}>
              {gi > 0 ? ' ' : null}
              <span className="forma-cutout__group">
                {grp.map((t, ti) => {
                  const tight = ti > 0 ? '0.24em' : undefined;
                  if (t.kind === 'word') {
                    return (
                      <span
                        key={ti}
                        ref={(el) => {
                          wordEls.current[t.w] = el;
                        }}
                        className="forma-cutout__word"
                        style={{ opacity: 0, marginLeft: tight }}
                      >
                        {t.text}
                      </span>
                    );
                  }
                  const pc = model.list[t.index];
                  const ar = pc.aspect ?? regionAspect(pc);
                  const w = Math.max(0.95, Math.min(4.2, pieceHeight * ar));
                  const bl = braceIndex++;
                  const br = braceIndex++;
                  return (
                    <span
                      key={ti}
                      aria-hidden="true"
                      style={{ marginLeft: tight }}
                    >
                      <span
                        ref={(el) => {
                          braceEls.current[bl] = el;
                        }}
                        className="forma-cutout__brace"
                        style={{ opacity: 0 }}
                      >
                        {'{'}
                      </span>
                      <span
                        ref={(el) => {
                          slotEls.current[t.index] = el;
                        }}
                        className="forma-cutout__slot"
                        style={{ width: `${w}em`, height: `${pieceHeight}em` }}
                      />
                      <span
                        ref={(el) => {
                          braceEls.current[br] = el;
                        }}
                        className="forma-cutout__brace"
                        style={{ opacity: 0 }}
                      >
                        {'}'}
                      </span>
                    </span>
                  );
                })}
              </span>
            </React.Fragment>
          ))}
        </p>

        <div className="forma-cutout__layer" aria-hidden="true">
          {model.list.map((pc, i) => (
            <div
              key={pc.id}
              ref={(el) => {
                pieceEls.current[i] = el;
              }}
              className="forma-cutout__piece"
              onPointerEnter={() => hot(i, true)}
              onPointerLeave={() => hot(i, false)}
            >
              <div className="forma-cutout__card">
                <img
                  ref={(el) => {
                    cardImgs.current[i] = el;
                  }}
                  src={src}
                  alt=""
                  draggable={false}
                  style={{ maxWidth: 'none' }}
                />
              </div>
            </div>
          ))}
        </div>

        {!reducedMotion ? (
          <button
            type="button"
            className="forma-cutout__replay"
            onClick={replay}
            data-cursor="REPLAY"
          >
            Replay Study ↺
          </button>
        ) : null}
      </div>
    </div>
  );
}

export default CutoutSentence;
