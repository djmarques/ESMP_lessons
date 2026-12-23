/* ==========================================================================
   conceitos.js — the definition above an animated scene, tied to the picture.

   In the 2D animated scenes (.slide.cena) every concept is a strip written under
   the picture in index.html (.ddef, .ficha, .mini-cards, .ask). Students watch
   the picture, not what is under it. So this file moves the strips, without
   changing the slide:
     - the strip of the latest click goes ABOVE the picture, in large type
       (class «agora»), and stays there until the next one arrives;
     - the earlier ones wait under the picture, in small type, as a reminder;
     - at the click in which a definition appears, a line is drawn from it (or
       from each of its parts) down to the thing in the picture that it talks
       about, and that thing is outlined for a moment.

   What each definition points at: by default, whatever the picture reveals at
   the same click (the elements with the same data-step), unless that is most of
   the picture. ALVO overrides it, per slide and per click:
     { termo: target }            one line, from the name of the concept (null = no line)
     { partes: [target, …] }      one line per part of the definition (null = none); each
                                  line, its part and its target share a colour
     semLinha: true               outlines only, in the colours of the parts
     frente: true                 the lines pass in front of the picture (they pass behind it, so
                                  that they never cross a word)
     lado: 'esquerda'             the lines arrive at the left of their targets (for
                                  targets stacked one above the other)
   A target is a click number (the elements revealed at that click), a CSS
   selector inside the slide, or a point [x, y, half-width, half-height] in the picture's own
   units (the drawing is 1000 wide and 300 high).
   Code comments in English; this file shows no text of its own.
   ========================================================================== */
(function conceitos() {
  'use strict';
  const ALVO = {
    's-h-sedentario':   { 3: { termo: [523, 105, 125, 16] } },               // the label «excedente: sobra comida»
    's-h-triangular':   { 3: { termo: 3, frente: true } },                   // the sea fills the picture: the line must pass over it
    's-h-capitalismo':  { 3: { termo: [878, 49, 105, 16] } },                // the label «o Estado não intervém»
    's-o-toyota':       { 1: { termo: 'ellipse' } },                         // the team's table
    's-o-teletrabalho': { 1: { termo: [188, 222, 46] }, 3: { termo: null } }, // the worker at the laptop, at home
    's-o-automacao':    { 2: { termo: [534, 59, 134, 16] } },                // the label «a máquina controla-se a si própria»
    's-e-telematica':   { 3: { termo: [824, 39, 68, 16] } },                 // the label «telemedicina»
    's-e-precario':     { 2: { termo: 2, semLinha: true } },                 // these three pictures have something in the way of the line
    's-e-longa':        { 4: { termo: 4, semLinha: true } },
    's-j-formacao':     { 3: { termo: 3, semLinha: true } },
    's-e-desempregado': { 5: { partes: [2, 3, 4], lado: 'esquerda' } },      // the three conditions, one line each
    's-e-taxa-cena':    { 4: { partes: [3, 2, null], semLinha: true } },     // the unemployed; the active population (the sum is in the way of the lines)
  };
  const NS = 'http://www.w3.org/2000/svg';
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stepOf = el => { let k = 0; while (el.classList.contains('ge' + (k + 1))) k++; return k; };
  const make = (name, attrs) => { const n = document.createElementNS(NS, name); for (const a in attrs) n.setAttribute(a, attrs[a]); return n; };

  document.querySelectorAll('.slide.cena').forEach(slide => {
    const picture = slide.querySelector('.cena-svg'), palco = slide.querySelector('.palco');
    if (!picture) return;
    const overlay = make('svg', { class: 'cx-ligacoes', 'aria-hidden': 'true' });
    // the slide becomes a column whose rows keep their order, so that one row can go above the picture
    const rows = Array.from(slide.children);
    rows.forEach((row, i) => { row.style.order = i * 10; });
    const abovePicture = rows.indexOf(palco) * 10 - 5;
    // the strips, each with the click in which it first shows something (cards appear one by one inside theirs)
    const strips = rows.slice(rows.indexOf(palco) + 1).map(row => {
      const inner = Array.from(row.querySelectorAll('[data-step]')).map(n => Number(n.dataset.step));
      return { row, from: Number(row.dataset.step) || (inner.length ? Math.min(...inner) : 0) };
    }).filter(s => s.from > 0);
    strips.forEach(s => s.row.classList.add('cx-faixa'));
    slide.classList.add('cx');
    slide.append(overlay);
    let timers = [], shown = -1;

    /** The box, on the screen, of what a target designates (or null). */
    function boxOf(target) {
      if (target === null || target === undefined) return null;
      if (Array.isArray(target)) {
        const r = picture.getBoundingClientRect(), vb = picture.viewBox.baseVal;
        const x = r.left + (target[0] - vb.x) / vb.width * r.width, y = r.top + (target[1] - vb.y) / vb.height * r.height;
        const k = r.width / vb.width, w = (target[2] || 16) * k, h = (target[3] || target[2] || 16) * k;
        return { left: x - w, right: x + w, top: y - h, bottom: y + h };
      }
      const found = typeof target === 'number' ? picture.querySelectorAll('[data-step="' + target + '"]') : slide.querySelectorAll(target);
      let box = null;
      found.forEach(el => {
        const r = el.getBoundingClientRect();
        if (!r.width && !r.height) return;
        box = box ? { left: Math.min(box.left, r.left), right: Math.max(box.right, r.right), top: Math.min(box.top, r.top), bottom: Math.max(box.bottom, r.bottom) }
                  : { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
      });
      return box;
    }

    /** Puts the strip of the latest click above the picture and the earlier ones below it. */
    function place(step) {
      const latest = Math.max(0, ...strips.filter(s => s.from <= step).map(s => s.from));
      strips.forEach(({ row, from }) => {
        const now = from === latest && latest > 0;
        row.classList.toggle('agora', now);
        row.classList.toggle('por-vir', from > step);
        row.style.order = now ? abovePicture : rows.indexOf(row) * 10;
      });
    }

    function draw(animated) {
      overlay.replaceChildren();
      const step = stepOf(slide), live = slide.classList.contains('current');
      slide.querySelectorAll('.ddef .part').forEach(part => part.classList.remove('cx-c0', 'cx-c1', 'cx-c2'));
      const defs = live ? Array.from(slide.querySelectorAll('.ddef[data-step="' + step + '"]')) : [];
      if (defs.length !== 1) return;
      const def = defs[0], own = (ALVO[slide.id] || {})[step], rule = own || { termo: step };
      const pairs = rule.partes
        ? Array.from(def.querySelectorAll('.part')).map((part, i) => [part, rule.partes[i]])
        : [[def.querySelector('.term'), rule.termo]];
      overlay.classList.toggle('frente', !!rule.frente);
      const origin = slide.getBoundingClientRect(), whole = picture.getBoundingClientRect();
      const seen = [];
      pairs.forEach(([from, target], n) => {
        const box = from && boxOf(target);
        if (!box || (!own && box.right - box.left > whole.width * 0.6)) return;
        const f = from.getBoundingClientRect();
        const left = rule.lado === 'esquerda';
        const x1 = (f.left + f.right) / 2 - origin.left, y1 = f.bottom - origin.top + 2;
        const x2 = left ? box.left - origin.left - 9 : (box.left + box.right) / 2 - origin.left;
        const y2 = left ? (box.top + box.bottom) / 2 - origin.top : box.top - origin.top - 8;
        const bend = Math.max(18, (y2 - y1) * 0.45);
        const colour = rule.partes ? 'cx-c' + (n % 3) : 'cx-c0';
        if (rule.partes) from.classList.add(colour);
        const cls = colour + (animated ? ' cx-nova' : '');
        const key = [Math.round(box.left), Math.round(box.top)].join();
        if (!seen.includes(key)) {
          seen.push(key);
          overlay.append(make('rect', { class: 'cx-alvo ' + cls, x: box.left - origin.left - 7, y: box.top - origin.top - 7, width: box.right - box.left + 14, height: box.bottom - box.top + 14, rx: 10, style: '--n:' + n }));
        }
        if (rule.semLinha) return;
        overlay.append(make('path', { class: cls, pathLength: 1, style: '--n:' + n, d: `M${x1.toFixed(1)},${y1.toFixed(1)} C${x1.toFixed(1)},${(y1 + bend).toFixed(1)} ${(left ? x2 - Math.max(30, Math.abs(x2 - x1) * 0.5) : x2).toFixed(1)},${(left ? y2 : y2 - bend).toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}` }));
        overlay.append(make('circle', { class: cls, cx: x2.toFixed(1), cy: y2.toFixed(1), r: 5.5, style: '--n:' + n }));
      });
    }

    function refresh() {
      const step = slide.classList.contains('current') ? stepOf(slide) : -1;
      if (step === shown) return;
      const before = shown >= 0 && step >= 0 ? palco.getBoundingClientRect().top : null;
      timers.forEach(clearTimeout); timers = [];
      shown = step;
      overlay.replaceChildren();
      place(Math.max(step, 0));
      if (step < 0) return;
      // when a strip takes its place the picture glides down instead of jumping
      const moved = before === null ? 0 : before - palco.getBoundingClientRect().top;
      if (Math.abs(moved) > 2 && !calm && palco.animate) palco.animate([{ transform: `translateY(${moved}px)` }, { transform: 'none' }], { duration: 550, easing: 'cubic-bezier(.3,.7,.3,1)' });
      timers.push(setTimeout(() => draw(true), 900));         // after the new elements have faded in
      timers.push(setTimeout(() => draw(false), 2300));       // again after the slow moves (1.5 s), without replaying the drawing
    }
    new MutationObserver(refresh).observe(slide, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', () => { if (slide.classList.contains('current')) draw(false); });
    place(0); refresh();
  });
})();
