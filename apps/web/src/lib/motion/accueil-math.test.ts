import { describe, expect, it } from 'vitest';
import {
  boxIn,
  calloutAt,
  hitIndex,
  inkCount,
  isoFigure,
  lensCenter,
  lensRadius,
  nextIndex,
  nudge,
  type OffsetNode,
} from './accueil-math.js';

function node(
  left: number,
  top: number,
  parent: OffsetNode | null,
  w = 0,
  h = 0,
): OffsetNode {
  return {
    offsetLeft: left,
    offsetTop: top,
    offsetWidth: w,
    offsetHeight: h,
    offsetParent: parent,
  };
}

describe('loupe : position par la chaîne offsetLeft', () => {
  it('additionne les décalages jusqu’à la racine, sans elle', () => {
    const root = node(500, 900, null);
    const card = node(20, 40, root);
    const spot = node(6, 8, card, 120, 30);
    expect(boxIn(spot, root)).toEqual({ x: 26, y: 48, w: 120, h: 30 });
  });

  it('s’arrête si la racine n’est pas dans la chaîne', () => {
    const other = node(10, 10, null);
    const spot = node(4, 5, other, 10, 10);
    expect(boxIn(spot, node(0, 0, null))).toEqual({
      x: 14,
      y: 15,
      w: 10,
      h: 10,
    });
  });
});

describe('loupe : rayon', () => {
  it('entoure la cible avec une marge, au moins 44 px', () => {
    expect(lensRadius(20, 10, 600)).toBe(44);
    expect(lensRadius(100, 30, 600)).toBe(68);
  });
  it('ne dépasse pas 30 % de la largeur de l’aperçu', () => {
    expect(lensRadius(500, 40, 400)).toBe(120);
  });
});

describe('loupe : disque dans l’aperçu', () => {
  const stage = { w: 568, h: 564 };
  it('ramène le disque coupé au bord droit, anneau compris', () => {
    const c = lensCenter({ x: 420, y: 240, w: 100, h: 40 }, 100, stage);
    expect(c).toEqual({ x: 568 - 100 - 7, y: 260 });
  });
  it('en haut, ne descend pas au point de perdre la cible', () => {
    const b = { x: 10, y: 8, w: 210, h: 28 };
    const c = lensCenter(b, 123, stage);
    expect(c.x).toBe(130);
    expect(Math.hypot(b.w / 2 + 15, c.y - b.y)).toBeLessThanOrEqual(123.001);
    expect(c.y).toBeGreaterThan(22);
  });
  it('centre un disque plus large que l’aperçu', () => {
    expect(lensCenter({ x: 0, y: 0, w: 20, h: 20 }, 400, stage).x).toBe(284);
  });
});

describe('loupe : bulle', () => {
  const stage = { w: 600, h: 400 };
  const size = { w: 200, h: 60 };
  it('se pose en bas à droite de la loupe quand la place le permet', () => {
    const p = calloutAt({ x: 100, y: 100, r: 50 }, size, stage);
    expect(p).toEqual({ x: 146, y: 130 });
  });
  it('passe à gauche près du bord droit', () => {
    const p = calloutAt({ x: 500, y: 100, r: 50 }, size, stage);
    expect(p.x).toBe(500 - 36 - 200 - 10);
  });
  it('passe au-dessus près du bas', () => {
    const p = calloutAt({ x: 100, y: 360, r: 40 }, size, stage);
    expect(p.y).toBe(360 - 40 - 60 - 8);
  });
  it('ne masque pas le titre, pour les positions mesurées à 1440 px', () => {
    const screen = { w: 568, h: 564 };
    const title = { x: 22, y: 151, w: 302, h: 69 };
    const bubble = { w: 236, h: 52 };
    for (const aim of [
      { x: 497, y: 97, r: 63 },
      { x: 130, y: 70, r: 123 },
      { x: 432, y: 60, r: 128 },
    ]) {
      const p = calloutAt(aim, bubble, screen, title);
      const hit =
        p.x < title.x + title.w &&
        p.x + bubble.w > title.x &&
        p.y < title.y + title.h &&
        p.y + bubble.h > title.y;
      expect(hit).toBe(false);
    }
  });
  it('reste dans l’aperçu, même sur un très petit écran', () => {
    const p = calloutAt(
      { x: 150, y: 80, r: 60 },
      { w: 236, h: 90 },
      { w: 300, h: 200 },
    );
    expect(p.x).toBeGreaterThanOrEqual(8);
    expect(p.x + 236).toBeLessThanOrEqual(292);
    expect(p.y).toBeGreaterThanOrEqual(8);
    expect(p.y + 90).toBeLessThanOrEqual(192);
  });
  it('se centre en bas quand le point concerne tout le site', () => {
    expect(calloutAt({ x: 0, y: 0, r: 0, full: true }, size, stage)).toEqual({
      x: 200,
      y: 322,
    });
  });
});

describe('cycle des points', () => {
  it('passe au point visible suivant et reboucle', () => {
    expect(nextIndex([0, 1, 2, 3, 4], 1)).toBe(2);
    expect(nextIndex([0, 1, 2, 3, 4], 4)).toBe(0);
  });
  it('saute les points filtrés', () => {
    expect(nextIndex([0, 1], 1)).toBe(0);
    expect(nextIndex([0, 1], 3)).toBe(0);
  });
  it('rend -1 sans point visible', () => {
    expect(nextIndex([], 0)).toBe(-1);
  });
});

describe('loupe au doigt et au clavier', () => {
  const boxes = [
    { x: 10, y: 10, w: 40, h: 20 },
    null,
    { x: 200, y: 100, w: 60, h: 30 },
  ];
  it('trouve la cible sous le doigt, avec 24 px de tolérance', () => {
    expect(hitIndex({ x: 30, y: 20 }, boxes)).toBe(0);
    expect(hitIndex({ x: 280, y: 140 }, boxes)).toBe(2);
    expect(hitIndex({ x: 400, y: 300 }, boxes)).toBe(-1);
  });
  it('déplace la loupe aux flèches sans sortir de l’aperçu', () => {
    expect(nudge({ x: 100, y: 100 }, 'ArrowRight', { w: 300, h: 200 })).toEqual(
      {
        x: 124,
        y: 100,
      },
    );
    expect(nudge({ x: 5, y: 100 }, 'ArrowLeft', { w: 300, h: 200 })).toEqual({
      x: 0,
      y: 100,
    });
    expect(nudge({ x: 10, y: 195 }, 'ArrowDown', { w: 300, h: 200 })).toEqual({
      x: 10,
      y: 200,
    });
    expect(nudge({ x: 10, y: 10 }, 'a', { w: 300, h: 200 })).toBeNull();
  });
});

describe('manifeste : mots encrés au défilement', () => {
  it('aucun mot avant l’entrée, tous en fin de course', () => {
    expect(inkCount(1000, 200, 800, 20)).toBe(0);
    expect(inkCount(-600, 200, 800, 20)).toBe(20);
  });
  it('progresse avec le défilement', () => {
    const mid = inkCount(300, 200, 800, 20);
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(20);
  });
});

describe('dessins isométriques', () => {
  it('produit un SVG cadré sur son contenu, sans couleur en dur', () => {
    for (const n of [1, 2, 3] as const) {
      const fig = isoFigure(n);
      expect(fig.viewBox).toMatch(/^-?[\d.]+ -?[\d.]+ [\d.]+ [\d.]+$/);
      expect(fig.body).toContain('pathLength="1"');
      expect(fig.body).not.toMatch(/#[0-9a-f]{3,6}\b/i);
    }
  });
  it('met en avant une plaque par dessin', () => {
    expect(isoFigure(1).body).toContain('class="hi"');
    expect(isoFigure(2).body).toContain('class="hi"');
  });
});
