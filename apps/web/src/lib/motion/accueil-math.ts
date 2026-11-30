/**
 * Calculs purs de l’accueil : loupe, bulle, cycle, manifeste, dessins isométriques.
 * Aucun accès au DOM ici, pour les tests et le rendu côté serveur.
 */

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Size {
  w: number;
  h: number;
}

/** Le strict nécessaire d’un HTMLElement pour suivre la chaîne offsetParent. */
export interface OffsetNode {
  offsetLeft: number;
  offsetTop: number;
  offsetWidth: number;
  offsetHeight: number;
  offsetParent: unknown;
}

const clamp = (v: number, lo: number, hi: number): number =>
  Math.min(hi, Math.max(lo, v));

/**
 * Boîte de `el` dans `root`, par les décalages de mise en page :
 * juste même pendant l’inclinaison 3D de l’instrument (getBoundingClientRect ne l’est pas).
 */
export function boxIn(el: OffsetNode, root: unknown): Box {
  let x = 0;
  let y = 0;
  let n: OffsetNode | null = el;
  while (n && n !== root) {
    x += n.offsetLeft;
    y += n.offsetTop;
    n = n.offsetParent as OffsetNode | null;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

/** Rayon qui entoure la cible avec une marge, borné entre 44 px et 30 % de l’aperçu. */
export function lensRadius(w: number, h: number, stageW: number): number {
  return Math.max(44, Math.min(Math.max(w, h) / 2 + 18, stageW * 0.3));
}

export interface Aim {
  x: number;
  y: number;
  r: number;
  full?: boolean;
}

/** Position de la bulle : en bas à droite de la loupe, sinon à côté, toujours dans l’aperçu. */
export function calloutAt(
  p: Aim,
  size: Size,
  stage: Size,
): { x: number; y: number } {
  let x: number;
  let y: number;
  if (p.full) {
    x = (stage.w - size.w) / 2;
    y = stage.h - size.h - 18;
  } else {
    const d = p.r * 0.72;
    x = p.x + d + 10;
    y = p.y + d - 6;
    if (x + size.w > stage.w - 10) x = p.x - d - size.w - 10;
    if (x < 10) x = p.x - size.w / 2;
    if (y + size.h > stage.h - 10) y = p.y - p.r - size.h - 8;
    if (y < 10) y = p.y + p.r + 8;
  }
  return {
    x: Math.max(8, Math.min(x, stage.w - size.w - 8)),
    y: Math.max(8, Math.min(y, stage.h - size.h - 8)),
  };
}

/** Point suivant parmi les visibles ; reboucle ; -1 s’il n’y en a aucun. */
export function nextIndex(visible: readonly number[], cur: number): number {
  if (visible.length === 0) return -1;
  const k = visible.indexOf(cur);
  return visible[(k + 1) % visible.length] ?? -1;
}

/** Cible sous le point, avec une tolérance pour le doigt. Une boîte nulle = tout le site. */
export function hitIndex(
  p: { x: number; y: number },
  boxes: readonly (Box | null)[],
  tol = 24,
): number {
  return boxes.findIndex(
    (b) =>
      b !== null &&
      p.x >= b.x - tol &&
      p.x <= b.x + b.w + tol &&
      p.y >= b.y - tol &&
      p.y <= b.y + b.h + tol,
  );
}

const STEP: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** Déplacement de la loupe au clavier ; null pour une autre touche. */
export function nudge(
  p: { x: number; y: number },
  key: string,
  stage: Size,
  step = 24,
): { x: number; y: number } | null {
  const d = STEP[key];
  if (!d) return null;
  return {
    x: clamp(p.x + d[0] * step, 0, stage.w),
    y: clamp(p.y + d[1] * step, 0, stage.h),
  };
}

/** Nombre de mots encrés selon la position du manifeste dans la fenêtre. */
export function inkCount(
  top: number,
  height: number,
  viewport: number,
  words: number,
): number {
  const p = clamp((viewport * 0.82 - top) / (height + viewport * 0.32), 0, 1);
  return Math.round(p * words);
}

/* ---------- dessins isométriques (rendus côté serveur) ---------- */

type Pt = [number, number];
type P3 = [number, number, number];

const COS = Math.cos(Math.PI / 6);

function figure(): {
  P: (x: number, y: number, z: number) => Pt;
  out: (body: string) => { viewBox: string; body: string };
} {
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  const P = (x: number, y: number, z: number): Pt => {
    const p: Pt = [(x - y) * COS, (x + y) * 0.5 - z];
    minX = Math.min(minX, p[0]);
    maxX = Math.max(maxX, p[0]);
    minY = Math.min(minY, p[1]);
    maxY = Math.max(maxY, p[1]);
    return p;
  };
  const out = (body: string) => {
    const m = 6;
    const f = (v: number) => v.toFixed(1);
    return {
      viewBox: `${f(minX - m)} ${f(minY - m)} ${f(maxX - minX + m * 2)} ${f(maxY - minY + m * 2)}`,
      body,
    };
  };
  return { P, out };
}

const pts = (a: Pt[]): string =>
  a.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L');

/** Dessin n° 1 (adresse), 2 (examen), 3 (plan d’action). Couleurs par classes CSS. */
export function isoFigure(n: 1 | 2 | 3): { viewBox: string; body: string } {
  const { P, out } = figure();
  const plate = (
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    h: number,
    hi = false,
  ): string => {
    const A = P(x, y, z + h);
    const B = P(x + w, y, z + h);
    const C = P(x + w, y + d, z + h);
    const D = P(x, y + d, z + h);
    const B0 = P(x + w, y, z);
    const C0 = P(x + w, y + d, z);
    const D0 = P(x, y + d, z);
    const k = hi ? ' hi' : '';
    return (
      `<path class="fill s${k}" d="M${pts([B, C, C0, B0])}Z"/>` +
      `<path class="fill s${k}" d="M${pts([D, C, C0, D0])}Z"/>` +
      `<path class="fill t${k}" d="M${pts([A, B, C, D])}Z"/>` +
      `<path${hi ? ' class="hi"' : ''} d="M${pts([A, B, C, D])}Z M${pts([B, B0, C0, D0, D])} M${pts([C, C0])}" pathLength="1"/>`
    );
  };
  const line = (a: P3, b: P3, hi = false, dash = false): string =>
    `<path${hi ? ' class="hi"' : ''} d="M${pts([P(...a), P(...b)])}"${dash ? ' stroke-dasharray=".04 .03"' : ''} pathLength="1"/>`;
  const ellipse = (cx: number, cy: number, z: number, r: number): string => {
    const s: Pt[] = [];
    for (let k = 0; k <= 48; k++) {
      const a = (k / 48) * Math.PI * 2;
      s.push(P(cx + r * Math.cos(a), cy + r * Math.sin(a), z));
    }
    return `<path class="hi ring" d="M${pts(s)}" pathLength="1"/>`;
  };
  if (n === 1) {
    return out(
      plate(0, 0, 0, 130, 96, 6) +
        plate(14, 12, 6, 102, 16, 3, true) +
        line([16, 40, 6], [110, 40, 6]) +
        line([16, 52, 6], [96, 52, 6]) +
        line([16, 64, 6], [104, 64, 6]) +
        line([16, 76, 6], [70, 76, 6]),
    );
  }
  if (n === 2) {
    let s = '';
    [0, 26, 52, 78].forEach((z, k) => {
      s += plate(0, 0, z, 120, 90, 4, k === 1);
    });
    return out(
      s +
        line([60, 45, 30], [60, 45, 118], true, true) +
        ellipse(60, 45, 118, 30),
    );
  }
  return out(
    plate(22, -26, 0, 104, 78, 4) +
      plate(0, 0, 10, 118, 90, 5) +
      [22, 40, 58]
        .map((y, k) => plate(14, y, 15, k ? 74 : 90, 10, 2, k === 0))
        .join('') +
      plate(96, 22, 15, 10, 10, 2, true),
  );
}
