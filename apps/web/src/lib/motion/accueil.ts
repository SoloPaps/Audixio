/**
 * Animations de l’accueil (maquette v4). Une fonction par section, chacune rend son nettoyage.
 * Aucun texte ici : tout est dans le HTML, traduit par i18n/live. Le script montre, cache et place.
 * Mouvement réduit : pas d’intro ni de cycle, chaque section se pose sur son état final.
 */

import {
  boxIn,
  calloutAt,
  hitIndex,
  inkCount,
  lensCenter,
  lensRadius,
  nextIndex,
  nudge,
} from './accueil-math.js';

type Off = () => void;

const calm = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function all<T extends Element = HTMLElement>(
  sel: string,
  root: ParentNode,
): T[] {
  return [...root.querySelectorAll<T>(sel)];
}

function one<T extends Element = HTMLElement>(
  sel: string,
  root: ParentNode,
): T {
  const found = root.querySelector<T>(sel);
  if (!found) throw new Error(`accueil : ${sel} absent`);
  return found;
}

function on<K extends keyof HTMLElementEventMap>(
  el: HTMLElement | Document | Window,
  type: K,
  fn: (event: HTMLElementEventMap[K]) => void,
  opts?: AddEventListenerOptions,
): Off {
  el.addEventListener(type, fn as EventListener, opts);
  return () => el.removeEventListener(type, fn as EventListener, opts);
}

/** Rappel quand i18n/live change la langue (attribut lang de <html>). */
function onLang(fn: () => void): Off {
  const mo = new MutationObserver(fn);
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['lang'],
  });
  return () => mo.disconnect();
}

/* ---------------- instrument ---------------- */

function initInstrument(demo: HTMLElement): Off {
  const app = one('[data-app]', demo);
  const scr = one('.screen', app);
  const xr = one('.xray', scr);
  const title = scr.querySelector<HTMLElement>('.fs-h');
  const rowsEl = one('.rows', app);
  const rows = all<HTMLLIElement>('li', rowsEl);
  const btns = all<HTMLButtonElement>('.row', rowsEl);
  const panels = all('.insp-p', app);
  const calls = all('.call', scr);
  const bar = one('.bar i', app);
  const run = one('[data-st="run"]', app);
  const done = one('[data-st="done"]', app);
  const segs = all<HTMLButtonElement>('.seg button', app);
  const spots = rows.map((r) =>
    r.dataset.spot
      ? xr.querySelector<HTMLElement>(`[data-spot="${r.dataset.spot}"]`)
      : null,
  );
  const offs: Off[] = [];
  const W = (): number => scr.clientWidth;
  const H = (): number => scr.clientHeight;

  let cur = 0;
  let token = 0;
  let cycle = 0;
  let touched = false;
  let visible = false;
  let started = false;
  let lens = { x: 0, y: 0 };
  const timers: number[] = [];
  const wait = (ms: number): Promise<void> =>
    new Promise((r) => {
      timers.push(window.setTimeout(r, ms));
    });

  function setLens(x: number, y: number, r: number): void {
    lens = { x, y };
    scr.style.setProperty('--lx', `${x}px`);
    scr.style.setProperty('--ly', `${y}px`);
    scr.style.setProperty('--lr', `${r}px`);
  }

  const box = (i: number) => {
    const el = spots[i];
    return el ? boxIn(el, scr) : null;
  };

  function aim(i: number): { x: number; y: number; r: number; full?: boolean } {
    const b = box(i);
    if (!b) {
      setLens(W() / 2, H() / 2, Math.hypot(W(), H()));
      return { x: W() / 2, y: H() - 70, r: 0, full: true };
    }
    const r = lensRadius(b.w, b.h, W());
    const c = lensCenter(b, r, { w: W(), h: H() });
    setLens(c.x, c.y, r);
    return { ...c, r };
  }

  function hideCalls(): void {
    for (const c of calls) c.classList.remove('on');
  }

  function callout(i: number, p: ReturnType<typeof aim>): void {
    hideCalls();
    const call = calls[i];
    if (!call) return;
    requestAnimationFrame(() => {
      const at = calloutAt(
        p,
        { w: call.offsetWidth, h: call.offsetHeight },
        { w: W(), h: H() },
        title && boxIn(title, scr),
      );
      call.style.left = `${at.x}px`;
      call.style.top = `${at.y}px`;
      timers.push(
        window.setTimeout(() => call.classList.add('on'), calm() ? 0 : 520),
      );
    });
  }

  function select(i: number): void {
    cur = i;
    btns.forEach((b, j) => {
      b.setAttribute('aria-current', String(i === j));
    });
    panels.forEach((p, j) => {
      p.hidden = i !== j;
    });
    one('.insp', app).classList.remove('off');
    callout(i, aim(i));
  }

  function showAll(): void {
    for (const r of rows) r.classList.add('in');
    bar.style.transform = 'scaleX(1)';
    run.hidden = true;
    done.hidden = false;
  }

  function stop(): void {
    token++;
    for (const id of timers) clearTimeout(id);
    timers.length = 0;
    for (const a of bar.getAnimations()) a.cancel();
  }

  function stopCycle(): void {
    clearInterval(cycle);
    cycle = 0;
  }

  function startCycle(): void {
    if (calm() || touched || cycle || !visible || document.hidden) return;
    cycle = window.setInterval(() => {
      const shown = rows.flatMap((r, k) => (r.hidden ? [] : [k]));
      const next = nextIndex(shown, cur);
      if (next >= 0) select(next);
    }, 6000);
  }

  // Annoncé seulement après une action : le défilement automatique reste muet.
  const announce = (live: boolean): void => {
    one('.insp', app).setAttribute('aria-live', live ? 'polite' : 'off');
  };

  function freeze(): void {
    touched = true;
    announce(true);
    stop();
    stopCycle();
    showAll();
  }

  async function intro(): Promise<void> {
    stop();
    stopCycle();
    const id = token;
    hideCalls();
    if (calm()) {
      showAll();
      select(cur);
      return;
    }
    one('.insp', app).classList.add('off');
    for (const b of btns) b.setAttribute('aria-current', 'false');
    for (const r of rows) r.classList.remove('in');
    run.hidden = false;
    done.hidden = true;
    bar.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], {
      duration: 4300,
      easing: 'cubic-bezier(.4,0,.2,1)',
      fill: 'forwards',
    });
    scr.classList.add('drag');
    setLens(W() * 0.18, H() * 0.12, 0);
    void scr.offsetWidth;
    scr.classList.remove('drag');
    await wait(250);
    for (const i of [1, 2, 0, 3]) {
      if (id !== token) return;
      const b = box(i);
      if (b) {
        const c = lensCenter(b, 52, { w: W(), h: H() });
        setLens(c.x, c.y, 52);
      }
      await wait(820);
      if (id !== token) return;
      rows[i]?.classList.add('in');
    }
    setLens(W() / 2, H() / 2, Math.hypot(W(), H()));
    await wait(700);
    if (id !== token) return;
    rows[4]?.classList.add('in');
    await wait(450);
    if (id !== token) return;
    showAll();
    select(0);
    startCycle();
  }

  btns.forEach((b, i) => {
    offs.push(
      on(b, 'click', () => {
        freeze();
        select(i);
      }),
    );
  });

  for (const b of segs) {
    offs.push(
      on(b, 'click', () => {
        freeze();
        for (const x of segs) x.setAttribute('aria-pressed', String(x === b));
        const only = b.dataset.f === 'urgent';
        for (const r of rows) r.hidden = only && r.dataset.sev !== 'urgent';
        if (rows[cur]?.hidden) select(0);
      }),
    );
  }

  const replay = demo.querySelector<HTMLElement>('[data-replay]');
  if (replay) {
    offs.push(
      on(replay, 'click', () => {
        touched = false;
        announce(false);
        for (const r of rows) r.hidden = false;
        segs.forEach((x, k) => {
          x.setAttribute('aria-pressed', String(k === 0));
        });
        cur = 0;
        void intro();
      }),
    );
  }

  /* copie pour le développeur : texte lu dans la langue affichée */
  const copy = one<HTMLButtonElement>('.copy', app);
  const label = (state: 'idle' | 'ok' | 'ko'): void => {
    for (const s of all('[data-c]', copy)) s.hidden = s.dataset.c !== state;
  };
  offs.push(
    on(copy, 'click', async () => {
      const panel = panels[cur];
      if (!panel) return;
      const text = [
        panel.querySelector('.insp-t')?.textContent,
        btns[cur]?.querySelector('small')?.textContent,
        panel.querySelector('.d-dev')?.textContent,
      ]
        .map((s) => (s ?? '').trim())
        .join('\n');
      try {
        await navigator.clipboard.writeText(text);
        label('ok');
      } catch {
        label('ko');
      }
      window.setTimeout(() => label('idle'), 1800);
    }),
  );

  /* loupe au doigt, à la souris et au clavier */
  let dragging = false;
  const local = (e: PointerEvent) => {
    const s = scr.getBoundingClientRect();
    return {
      x: ((e.clientX - s.left) * W()) / s.width,
      y: ((e.clientY - s.top) * H()) / s.height,
    };
  };
  const boxes = () => rows.map((_, i) => box(i));
  const pick = (p: { x: number; y: number }): void => {
    const hit = hitIndex(p, boxes());
    if (hit >= 0 && !rows[hit]?.hidden) select(hit);
  };
  offs.push(
    on(scr, 'pointerdown', (e) => {
      freeze();
      dragging = true;
      scr.setPointerCapture(e.pointerId);
      scr.classList.add('drag');
      hideCalls();
      const p = local(e);
      setLens(p.x, p.y, 64);
    }),
    on(scr, 'pointermove', (e) => {
      if (!dragging) return;
      const p = local(e);
      setLens(p.x, p.y, 64);
    }),
  );
  const drop = (e: PointerEvent): void => {
    if (!dragging) return;
    dragging = false;
    scr.classList.remove('drag');
    pick(local(e));
  };
  offs.push(on(scr, 'pointerup', drop), on(scr, 'pointercancel', drop));
  offs.push(
    on(scr, 'keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        freeze();
        pick(lens);
        return;
      }
      const next = nudge(lens, e.key, { w: W(), h: H() });
      if (!next) return;
      e.preventDefault();
      freeze();
      hideCalls();
      setLens(next.x, next.y, 64);
    }),
  );

  offs.push(
    on(app, 'mouseenter', stopCycle),
    on(app, 'mouseleave', startCycle),
    on(app, 'focusin', () => {
      touched = true;
      stopCycle();
    }),
  );

  /* pause hors écran et onglet caché */
  const io = new IntersectionObserver(
    ([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (!visible) {
        stopCycle();
        return;
      }
      if (!started) {
        started = true;
        // Déjà manipulé (clic, clavier) : on ne rejoue pas l’intro par-dessus.
        void document.fonts.ready.then(() => {
          if (!touched) void intro();
        });
      } else startCycle();
    },
    { threshold: 0.35 },
  );
  io.observe(app);
  offs.push(() => io.disconnect());
  const onVisibility = (): void => {
    if (document.hidden) stopCycle();
    else startCycle();
  };
  document.addEventListener('visibilitychange', onVisibility);
  offs.push(() =>
    document.removeEventListener('visibilitychange', onVisibility),
  );

  /* nouvelle mise en page (largeur, langue) : la loupe et la bulle suivent */
  const reflow = (): void => {
    if (!dragging && !one('.insp', app).classList.contains('off')) select(cur);
  };
  let rq = 0;
  const ro = new ResizeObserver(() => {
    cancelAnimationFrame(rq);
    rq = requestAnimationFrame(reflow);
  });
  ro.observe(scr);
  offs.push(() => ro.disconnect(), onLang(reflow));

  // État de départ posé tout de suite : la loupe vise le premier point avant l’intro.
  select(0);

  return () => {
    stop();
    stopCycle();
    for (const off of offs) off();
  };
}

/* ---------------- rapport : qui lit ---------------- */

function initReport(el: HTMLElement): Off {
  const sw = one('[data-switch]', el);
  const btns = all<HTMLButtonElement>('button', sw);
  const sheet = one('[data-sheet]', el);
  const offs = btns.map((b) =>
    on(b, 'click', () => {
      const dev = b.dataset.aud === 'dev';
      if (sw.classList.contains('dev') === dev) return;
      sw.classList.toggle('dev', dev);
      for (const x of btns) x.setAttribute('aria-pressed', String(x === b));
      const swap = (): void => {
        for (const p of all('.fx-plain', sheet)) p.hidden = dev;
        for (const p of all('.fx-dev', sheet)) p.hidden = !dev;
        sheet.classList.remove('swap');
      };
      if (calm()) swap();
      else {
        sheet.classList.add('swap');
        window.setTimeout(swap, 240);
      }
    }),
  );
  return () => {
    for (const off of offs) off();
  };
}

/* ---------------- manifeste : les mots s’encrent au défilement ---------------- */

function initManifesto(el: HTMLElement): Off {
  const p = one('[data-ink]', el);
  const src = one('.ink-src', p);
  const words = document.createElement('span');
  words.className = 'ink-w';
  words.setAttribute('aria-hidden', 'true');
  words.dataset.i18nSkip = '';
  p.append(words);
  p.classList.add('inked');
  let spans: HTMLElement[] = [];
  const build = (): void => {
    words.replaceChildren();
    spans = (src.textContent ?? '')
      .trim()
      .split(/\s+/)
      .map((w) => {
        const s = document.createElement('span');
        s.textContent = w;
        return s;
      });
    spans.forEach((s, i) => {
      if (i) words.append(' ');
      words.append(s);
    });
    paint();
  };
  const paint = (): void => {
    if (calm()) {
      for (const s of spans) s.classList.add('on');
      return;
    }
    const r = p.getBoundingClientRect();
    const n = inkCount(r.top, r.height, window.innerHeight, spans.length);
    spans.forEach((s, i) => {
      s.classList.toggle('on', i < n);
    });
  };
  let queued = false;
  const offScroll = on(
    window,
    'scroll',
    () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        paint();
      });
    },
    { passive: true },
  );
  // i18n/live remplace le texte source : on refait les mots.
  const mo = new MutationObserver(build);
  mo.observe(src, { characterData: true, childList: true, subtree: true });
  build();
  return () => {
    offScroll();
    mo.disconnect();
  };
}

/* ---------------- apparitions (dessins, blocs) ---------------- */

function initReveal(root: HTMLElement): Off {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    },
    { threshold: 0.3 },
  );
  for (const el of all('.draw, .rv', root)) io.observe(el);
  return () => io.disconnect();
}

/* ---------------- FAQ : Échap referme et rend le focus ---------------- */

function initFaq(el: HTMLElement): Off {
  const items = all<HTMLDetailsElement>('details', el);
  return on(el, 'keydown', (event) => {
    if (event.key !== 'Escape') return;
    const open = items.find(
      (item) => item.open && item.contains(document.activeElement),
    );
    if (!open) return;
    open.open = false;
    open.querySelector<HTMLElement>('summary')?.focus();
  });
}

const SECTIONS: Record<string, (el: HTMLElement) => Off> = {
  demo: initInstrument,
  rapport: initReport,
  faq: initFaq,
};

/** Lance chaque section dans sa propre tâche : aucune tâche longue au chargement. */
export function bootAccueil(root: HTMLElement): Off {
  const offs: Off[] = [];
  const jobs: (() => void)[] = [() => offs.push(initReveal(root))];
  const manif = root.querySelector<HTMLElement>('.manif');
  if (manif) jobs.push(() => offs.push(initManifesto(manif)));
  for (const [id, init] of Object.entries(SECTIONS)) {
    const el = root.querySelector<HTMLElement>(`#${id}`);
    if (!el) continue;
    jobs.push(() => {
      try {
        offs.push(init(el));
      } catch {
        // Une section qui échoue reste dans son état statique, lisible.
        el.classList.add('static');
      }
    });
  }
  let stopped = false;
  const next = (): void => {
    const job = jobs.shift();
    if (!job || stopped) return;
    job();
    window.setTimeout(next, 0);
  };
  requestAnimationFrame(next);
  return () => {
    stopped = true;
    for (const off of offs) off();
  };
}
