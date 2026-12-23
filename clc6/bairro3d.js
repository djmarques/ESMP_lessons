/* ==========================================================================
   bairro3d.js — Aula 3 · «O bairro da D. Rosa»: one 3D neighbourhood that runs
   through the whole lesson. Light look since 22 December 2026.
   Needs, loaded before it: assets/vendor/three.min.js, modelos3d.js,
   modelos-tema.js and estudio3d.js (light, materials, pieces).

   The same neighbourhood appears on five slides (see SLIDES below):
     a3-escalas    the house, the block of flats, the street, the neighbourhood
     a3-numeros    what a home costs, next to a minimum wage (bar charts)
     a3-preco      what sets the price: the house, the place, the market
     a3-oferta     supply and demand with houses and buyers
     a3-contagio   one dear sale, a metro station, a supermarket, a viaduct
   and a3-frio cuts D. Rosa's house open, in winter and in summer.
   There is ONE renderer: when one of these slides is shown, the canvas and
   its labels move into that slide's .b3d-palco. Each slide has a `layout`
   function that says, for the current build and the buttons pressed, where
   every piece stands, where the camera is and which price "shocks" apply.
   The sentence of each build, the charts, the sliders and the buttons are the
   column beside the picture (.b3d-col in index.html, claro.css section 4).

   Prices: 32 houses with the same prices as the 2D widget «contagio» in
   widgets.js, written in front of each house in thousands of euros. The walls
   go from cream to orange as the price rises, and to blue as it falls. A shock
   (a dear sale, a metro station, a change in demand or supply) changes a
   house's price by a percentage that fades with distance; the change travels
   outwards as a wave, so the class sees it spread from house to house. Going
   back a build removes the shock and the wave runs back.

   If WebGL is not available, the slides keep their original 2D drawing
   (the .b3d-fallback block), which is what shows by default.
   Code comments in English; every text students read in European Portuguese.
   ========================================================================== */
(function bairro3d() {
  'use strict';
  const T = window.THREE;
  if (!T || !window.ESTUDIO3D) return;

  /* ---------- Grid of the neighbourhood (scene units) ---------- */
  const COLS = 8, ROWS = 4, N = COLS * ROWS;
  const DX = 1.75, DZ = 2.3;                            // distance between houses
  const HX = c => (c - 3.5) * DX, HZ = r => (r - 1.5) * DZ;
  const BASE = Array.from({ length: N }, (_, i) => 180 + ((i * 37) % 41));   // same prices as the 2D widget, mil €
  const BASE_MEAN = BASE.reduce((a, b) => a + b, 0) / N;
  const ROSA = 10;                                      // D. Rosa's house: row 1, column 2
  const at = i => ({ c: i % COLS, r: Math.floor(i / COLS), x: HX(i % COLS), z: HZ(Math.floor(i / COLS)) });
  const FRONT = 5.45, BACK = -5.3;                     // the strips in front of and behind the houses
  const PLACES = {                                      // where the amenities stand (x, z)
    jardim: [-6.1, FRONT], paragem: [-3.4, FRONT], escola: [-0.4, FRONT], super: [3.0, FRONT], saude: [6.0, FRONT],
    predio: [-5.6, BACK], metro: [0, HZ(2.5)], viaduto: [0, BACK],
  };
  const gridOf = ([x, z]) => ({ c: x / DX + 3.5, r: z / DZ + 1.5 });

  /* ---------- Colours: pastels; navy only for small details ---------- */
  const C = {
    navy: 0x22384c, orange: 0xe08f63, apricot: 0xf0b489, peach: 0xf3d2b8, ol: 0xfbe3d2, cream: 0xfbf6ec,
    blue: 0x86aed0, bl: 0xcfe1ec, green: 0x97bf92, white: 0xffffff, gray: 0xc6cbce,
    trunk: 0xa98b69, roof: 0xd59273,
    buyer: [0x9fcbe0, 0xebcb7c, 0xb39fd2],
  };
  const hex = n => '#' + n.toString(16).padStart(6, '0');
  function mixHex(a, b, t) {                            // same colour formula as widgets.js
    t = Math.max(0, Math.min(1, t));
    const r = Math.round(((a >> 16) & 255) * (1 - t) + ((b >> 16) & 255) * t);
    const g = Math.round(((a >> 8) & 255) * (1 - t) + ((b >> 8) & 255) * t);
    const bl = Math.round((a & 255) * (1 - t) + (b & 255) * t);
    return (r << 16) | (g << 8) | bl;
  }
  const nf = (v, d) => Number(v).toLocaleString('pt-PT', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });

  /* ======================================================================
     THE STORY: one layout function per slide.
     layout(step, user) returns:
       cam      { from: [x, y, z], at: [x, y, z] }
       pieces   { name: { x, y, z, s } }   pieces not listed are put away (s = 0)
       shocks   [{ id, kind, E, ... }]     price changes in force (see priceGoal)
       prices   true to show the price of every house
       ring     true to mark D. Rosa's house
       speak    names of pawns that bounce gently ("speaking")
       forSale  house numbers with a «à venda» tag
     ====================================================================== */
  const WIDE = { from: [0, 16.8, 10.2], at: [0, 0, 0.3], fit: true };   // high enough to read the price in front of each house
  const rosaHouse = at(ROSA);
  const CLOSE_ROSA = { from: [rosaHouse.x - 2.6, 7.4, rosaHouse.z + 9.6], at: [rosaHouse.x, 0.4, rosaHouse.z + 0.4], box: [rosaHouse.x - 1.9, 0, rosaHouse.z - 0.5, rosaHouse.x + 1.9, 1.9, rosaHouse.z + 1.5] };
  const rosaSpot = { x: rosaHouse.x + 0.95, y: 0, z: rosaHouse.z + 0.95, s: 1 };
  const tiagoSpot = { x: rosaHouse.x - DX - 0.2, y: 0, z: rosaHouse.z + 1.0, s: 1 };
  const AMENITIES = ['jardim', 'paragem', 'escola', 'saude'];
  const placeOf = name => ({ x: PLACES[name][0], y: 0, z: PLACES[name][1], s: 1 });

  /** Supply and demand in the neighbourhood. Same straight lines as the graph on the
      slide «a3-curvas»: demand Qd = B − (P − 200)/12,5 and supply
      Qs = S + (P − 200)/12,5, so the price where they meet is
      P = 200 + 6,25 × (B − S) mil € (B buyers, S houses for sale). */
  const marketPrice = (B, S) => 200 + 6.25 * (B - S);
  const SALE_HOUSES = [9, 13, 18, 22];                  // the four houses for sale at the start

  /** Interest rates: each point above 3% makes about 4/3 of a buyer give up
      (credit gets dear); each point below brings buyers in. */
  const lostToRates = j => Math.round((j - 3) * 4 / 3);
  /** What each build of slide a3-oferta shows; the sliders start from it. */
  const ofertaSeed = step => ({ B: step >= 1 ? 12 : 4, S: step >= 2 ? 12 : 4, j: step >= 3 ? 6 : 3 });

  function oferta(step, user) {
    const st = user.state || ofertaSeed(step);
    const S = st.S;
    const B = Math.max(1, Math.min(20, st.B - lostToRates(st.j)));   // buyers who can still pay
    const P = marketPrice(B, S);
    const pieces = { tiago: null };
    const newFlats = S - 4;
    if (newFlats > 0) pieces.predio = placeOf('predio');
    // Buyers stand in front of the houses for sale; when there are more
    // buyers than houses they crowd round the same doors.
    const slots = SALE_HOUSES.map(i => ({ x: at(i).x, z: at(i).z + 0.95 }));
    for (let k = 0; k < newFlats; k++) slots.push({ x: PLACES.predio[0] + 1.3 + (k % 8) * 0.58, z: BACK + 0.1 + Math.floor(k / 8) * 0.55 });
    for (let k = 0; k < 20; k++) {
      const name = 'c' + k;
      if (k < B) {
        const slot = slots[k % slots.length], layer = Math.floor(k / slots.length);
        const angle = layer * 2.2, rad = layer ? 0.55 : 0;
        pieces[name] = { x: slot.x + Math.sin(angle) * rad, y: 0, z: slot.z + Math.cos(angle) * rad * 0.6, s: 1 };
      } else if (k < st.B) {
        pieces[name] = { x: (k % 2 ? 1 : -1) * 9.5, y: 0, z: HZ(3.5), s: 0 };      // gave up: credit got dear
      } else {
        pieces[name] = { x: -3 + (k % 6), y: 0, z: 8, s: 0 };               // not here yet
      }
    }
    pieces.tiago = { ...pieces.c0 };                    // Tiago is the first buyer
    pieces.c0 = { ...pieces.c0, s: 0 };
    return {
      cam: WIDE,
      pieces, prices: true, forSale: SALE_HOUSES, market: { B, S, P, j: st.j },
      texts: { predio: 'Prédio novo: ' + newFlats + (newFlats === 1 ? ' casa' : ' casas') + ' à venda' },
      shocks: [{ id: 'mercado', kind: 'market', E: P / 200 - 1, src: SALE_HOUSES }],
      speak: [],
    };
  }

  /* The housing numbers (slide a3-numeros), as bar charts beside the picture.
     INE: prices of homes actually sold (2nd quarter of 2026) and rents of
     new contracts (2nd quarter of 2026). idealista: prices asked in the
     adverts (Portugal, October 2026; Lisbon, September 2026). Net minimum
     wage: 920 € minus 11% social security = 818,80 €. */
  const NUM = {
    m2: { titulo: 'Preço por m² (euros)', max: 6600, linhas: [
      { rotulo: 'Portugal · casas vendidas', valor: 2445, cor: '#E5A27D', nota: '+18,4% num ano' },
      { rotulo: 'Lisboa · casas vendidas', valor: 5299, cor: '#E5A27D' } ] },
    m2b: { titulo: 'Preço por m² (euros)', max: 6600, linhas: [
      { rotulo: 'Portugal · casas vendidas', valor: 2445, cor: '#E5A27D', nota: '+18,4% num ano' },
      { rotulo: 'Portugal · preço pedido nos anúncios', valor: 3249, cor: '#F6D6BF' },
      { rotulo: 'Lisboa · casas vendidas', valor: 5299, cor: '#E5A27D' },
      { rotulo: 'Lisboa · preço pedido nos anúncios', valor: 6256, cor: '#F6D6BF' } ] },
    t2: { titulo: 'Comprar o T2 da D. Rosa (80 m²)', max: 200000, linhas: [
      { rotulo: 'Preço: 80 m² × 2 445 €', valor: 195600, cor: '#E5A27D' },
      { rotulo: 'Um ano de salário mínimo, líquido', valor: 11463, cor: '#A9CBA0', nota: '14 × 818,80 €' } ] },
    renda: { titulo: 'Por mês (euros)', max: 1400, linhas: [
      { rotulo: 'Salário mínimo, líquido', valor: 819, cor: '#A9CBA0' },
      { rotulo: 'Renda de um T2 de 80 m² · Portugal', valor: 814, cor: '#E5A27D', nota: '80 × 10,17 €' },
      { rotulo: 'Renda de um T2 de 80 m² · Lisboa', valor: 1375, cor: '#E5A27D', nota: '80 × 17,19 €' } ] },
  };

  /* ======================================================================
     Slide a3-frio: D. Rosa's house cut open, in winter and in summer.
     A deliberately simple heat balance (steady state, one room), only to
     show the direction and the rough size of each effect:
       heat that leaves or enters per degree of difference (UA), shared
       by the roof (30%, ADENE), the walls, the windows and the gaps;
       gains from people, appliances and the sun;
       indoor temperature = outdoor + gains ÷ UA (winter), and in summer
       also the cool night air when the windows open at night.
     The percentages are for the lesson, not for a real project.
     ====================================================================== */
  const CX = 60;                                         // the cut-open house stands away from the neighbourhood
  function thermal(season, m) {
    const UA = {
      telhado: 30 * (m.telhado ? 0.25 : 1), paredes: 30 * (m.paredes ? 0.35 : 1),
      janelas: 20 * (m.janelas ? 0.5 : 1), frinchas: 20 * (m.frinchas ? 0.4 : 1),
    };
    const UAt = UA.telhado + UA.paredes + UA.janelas + UA.frinchas;
    const share = {};
    if (season === 'inverno') {
      const Tout = 8, sunWin = 80 * (m.sombra ? 0.25 : 1), G = 220 + sunWin - (m.claro ? 10 : 0);
      const Tin = Tout + G / UAt;
      const need = Math.max(0, UAt * (18 - Tout) - G) / (100 * 10 - 300);
      for (const c in UA) share[c] = UA[c] / UAt;
      return { Tout, Tin, need, share, UA, sunWin, sunRoof: 0 };
    }
    const Tout = 29, Tday = 36, Tnight = 21, sunWin = 90 * (m.sombra ? 0.25 : 1), sunRoof = 120 * (m.claro ? 0.4 : 1) * (m.telhado ? 0.3 : 1);
    const G = 30 + sunWin + sunRoof, UAv = m.ventilacao ? 40 : 0;
    const Tin = (UAt * Tout + UAv * Tnight + G) / (UAt + UAv);
    const need = Math.max(0, UAt * (Tout - 25) + UAv * (Tnight - 25) + G) / (100 * 4 + 240);
    // heat that comes in during the afternoon (36 °C outside): what the balls and the percentages show
    const flow = { telhado: UA.telhado * Math.max(0, Tday - Tin) + sunRoof, paredes: UA.paredes * Math.max(0, Tday - Tin), janelas: UA.janelas * Math.max(0, Tday - Tin) + sunWin, frinchas: UA.frinchas * Math.max(0, Tday - Tin) };
    const tot = Object.values(flow).reduce((a, b) => a + b, 0) || 1;
    for (const c in flow) share[c] = flow[c] / tot;
    return { Tout, Tday, Tnight, Tin, need, share, UA, sunWin, sunRoof, vent: UAv > 0 };
  }
  const tog = (u, k) => { u.m = u.m || {}; u.m[k] = !u.m[k]; };
  /** Energy poverty, as a bar chart in the column beside the picture (INE 2025; Eurostat 2024 for the EU). */
  const POBREZA = { titulo: 'Em Portugal, não conseguem… (%)', max: 32, linhas: [
    { rotulo: 'manter a casa quente no inverno', valor: 15.6, cor: '#9DBFD3', nota: 'Portugal, 2025' },
    { rotulo: 'ter a casa fresca no verão', valor: 28.2, cor: '#E5A27D', nota: 'Portugal, 2025' },
    { rotulo: 'manter a casa quente · média da UE', valor: 9.2, cor: '#C6CBCE', nota: 'UE, 2024' } ] };

  const SLIDES = {
    'a3-escalas': {
      layout(step) {
        const p = { rosa: rosaSpot };
        let cam = WIDE;
        if (step === 1) cam = CLOSE_ROSA;
        if (step === 2) { cam = { from: [1.6, 4.4, FRONT + 9], at: [0, 1.25, FRONT], box: [-2.5, -0.3, FRONT - 0.6, 2.5, 3.1, FRONT + 0.8] }; p.vizinhos = { x: 0, y: 0, z: FRONT, s: 1 }; delete p.rosa; }
        if (step === 3) cam = { from: [rosaHouse.x - 4.6, 3.3, 0.5], at: [rosaHouse.x + 1.6, 0.35, 0] };   // along the street
        if (step >= 3) { p.carro1 = { x: 0, y: 0, z: 0, s: 1 }; p.carro2 = { x: 0, y: 0, z: 0, s: 1 }; p.candeeiros = { x: 0, y: 0, z: 0, s: 1 }; }
        if (step >= 4) AMENITIES.forEach(n => { p[n] = placeOf(n); });
        return { cam, pieces: p, ring: step === 1, prices: false, speak: step === 0 ? ['rosa'] : [] };
      },
    },

    'a3-numeros': {
      layout(step) {
        const p = { rosa: rosaSpot };
        const cam = step >= 3 ? CLOSE_ROSA : WIDE;
        const chart = step >= 4 ? NUM.renda : step === 3 ? NUM.t2 : step === 2 ? NUM.m2b : step === 1 ? NUM.m2 : null;
        return { cam, pieces: p, ring: step >= 3, prices: true, chart, speak: step === 0 ? ['rosa'] : [], tag: step >= 3 ? 'T2 · 80 m²' : null };
      },
    },

    'a3-preco': {
      layout(step) {
        const p = { rosa: rosaSpot };
        let cam = WIDE;
        if (step === 1) cam = CLOSE_ROSA;
        if (step >= 2) AMENITIES.forEach(n => { p[n] = placeOf(n); });
        if (step >= 3) for (let k = 0; k < 6; k++) p['c' + k] = { x: -4.4 + k * 1.75, y: 0, z: HZ(3.5) - 0.05, s: 1 };
        else for (let k = 0; k < 6; k++) p['c' + k] = { x: -4.4 + k * 1.75, y: 0, z: 8.5, s: 0 };
        return { cam, pieces: p, ring: step === 1, prices: true, speak: step === 0 ? ['rosa'] : [] };
      },
    },

    'a3-oferta': {
      layout: oferta,
      /** Sliders: they start from what the current build shows; moving one changes the scene. */
      sliders: [
        { key: 'B', label: 'Procura', min: 1, max: 20, fmt: v => v + ' pessoas' },
        { key: 'S', label: 'Oferta', min: 4, max: 20, fmt: v => v + ' casas' },
        { key: 'j', label: 'Juros', min: 1, max: 7, fmt: v => v + '%' },
      ],
      seed: ofertaSeed,
    },

    'a3-frio': {
      layout(step, user) {
        const season = user.season || (step >= 4 ? 'verao' : 'inverno');
        const m = user.m || {};
        const th = thermal(season, m);
        const p = { rosaCasa: { ...CASA.rosa, s: 1 } };
        if (m.telhado) p.isoTelhado = { ...CASA.base.isoTelhado, s: 1 };
        if (m.paredes) p.isoParedes = { ...CASA.base.isoParedes, s: 1 };
        p[m.janelas ? 'janela2' : 'janela1'] = { ...CASA.base.janela1, s: 1 };
        if (m.frinchas) p.vedantes = { ...CASA.base.vedantes, s: 1 };
        if (m.sombra) p.sombras = { ...CASA.base.sombras, s: 1 };
        if (m.ventilacao && season === 'verao') p.ventilacao = { ...CASA.base.ventilacao, s: 1 };
        p[season === 'verao' ? 'sol' : 'nuvens'] = { ...CASA.base[season === 'verao' ? 'sol' : 'nuvens'], s: 1 };
        const T = Math.round(th.Tin);
        const t1 = th.Tin, fala = t1 < 15 ? 'Que frio!' : t1 < 18 ? 'Ainda está fresco…' : t1 <= 25.5 ? 'Estou bem' : t1 <= 27 ? 'Está abafado…' : 'Que calor!';
        const pct = c => Math.round(th.share[c] * 100) + '%';
        return {
          cam: { from: [CX + 5.5, 6.2, 14.5], at: [CX, 1.7, 0], box: CASA.box }, lightAt: [CX, 0, 0],
          pieces: p, prices: false, house: true, season, m, th,
          chart: step === 2 ? POBREZA : null,
          texts: { fala, lTelhado: 'Telhado ' + pct('telhado'), lParedes: 'Paredes ' + pct('paredes'), lJanelas: 'Janelas ' + pct('janelas'), lFrinchas: 'Frinchas ' + pct('frinchas') },
          speak: ['rosaCasa'], shiver: th.Tin < 16, sweat: th.Tin > 27,
        };
      },
      /** A new build goes back to its own season (the measures stay). */
      onStep(u) { delete u.season; },
      buttons: [
        { t: '❄ Inverno', f: u => { u.season = 'inverno'; }, sel: (u, L) => L.season === 'inverno', grupo: 'estacao' },
        { t: '☀ Verão', f: u => { u.season = 'verao'; }, sel: (u, L) => L.season === 'verao', grupo: 'estacao' },
        { t: 'Isolar o telhado', f: u => tog(u, 'telhado'), sel: (u, L) => !!L.m.telhado },
        { t: 'Isolar as paredes', f: u => tog(u, 'paredes'), sel: (u, L) => !!L.m.paredes },
        { t: 'Janelas eficientes', f: u => tog(u, 'janelas'), sel: (u, L) => !!L.m.janelas },
        { t: 'Vedar frinchas', f: u => tog(u, 'frinchas'), sel: (u, L) => !!L.m.frinchas },
        { t: 'Sombreamento exterior', f: u => tog(u, 'sombra'), sel: (u, L) => !!L.m.sombra },
        { t: 'Ventilar à noite', f: u => tog(u, 'ventilacao'), sel: (u, L) => !!L.m.ventilacao },
        { t: 'Telhado claro', f: u => tog(u, 'claro'), sel: (u, L) => !!L.m.claro },
        { t: 'Repor', reset: true },
      ],
      readout(L) {
        const th = L.th, t = th.Tin, inv = L.season === 'inverno';
        const cls = t < 18 ? 'frio' : t > 25 ? 'quente' : 'bem';
        return '<span>Lá fora: <b>' + (inv ? nf(th.Tout) + ' °C' : th.Tday + ' °C à tarde, ' + th.Tnight + ' °C à noite') + '</b>' + (inv ? '' : ' (onda de calor)') + '</span>' +
          '<span>Dentro, sem ' + (inv ? 'aquecimento' : 'ar condicionado') + ': <b class="t-' + cls + '">' + nf(t, 1) + ' °C</b></span>' +
          '<span>Conforto: <b>18 a 25 °C</b></span>' +
          '<span>Energia para ' + (inv ? 'aquecer até 18 °C' : 'arrefecer até 25 °C') + ': <b>' + Math.round(th.need * 100) + '%</b> <span class="b3d-energia"><i style="width:' + Math.min(100, th.need * 100) + '%"></i></span></span>';
      },
      frame: casaFrame,
    },

    'a3-contagio': {
      layout(step, user) {
        const p = { rosa: rosaSpot, tiago: tiagoSpot };
        const shocks = [];
        (user.sales || []).forEach((i, n) => shocks.push({ id: 'venda' + n, kind: 'sale', house: i, E: 0.4 }));
        if (user.metro) { p.metro = placeOf('metro'); shocks.push({ id: 'metro', kind: 'point', at: gridOf(PLACES.metro), E: 0.22, lam: 2, delay: 2200 }); }
        if (user.super) { p.super = placeOf('super'); shocks.push({ id: 'super', kind: 'point', at: gridOf(PLACES.super), E: 0.08, lam: 1.6, delay: 2200 }); }
        if (user.viaduto) { p.viaduto = placeOf('viaduto'); shocks.push({ id: 'viaduto', kind: 'rows', table: [-0.15, -0.06, -0.02, 0], E: 1, delay: 2200 }); }
        const cam = step >= 3 ? { from: [rosaHouse.x + 1, 6.5, rosaHouse.z + 9.5], at: [rosaHouse.x + 1, 0.8, rosaHouse.z + 0.3], box: [rosaHouse.x - 2.9, 0, rosaHouse.z - 0.6, rosaHouse.x + 2.1, 1.9, rosaHouse.z + 1.5] } : WIDE;
        return { cam, pieces: p, shocks, prices: true, ring: step >= 3, speak: step >= 3 ? ['rosa', 'tiago'] : [] };
      },
      click(i, user) { (user.sales = user.sales || []).push(i); },
      hint: 'Clica numa casa: vende-se por mais 40% do que valia.',
      buttons: [
        { t: 'Abre uma estação de metro', f: u => { u.metro = true; }, sel: u => u.metro },
        { t: 'Abre um supermercado', f: u => { u.super = true; }, sel: u => u.super },
        { t: 'Constrói-se um viaduto', f: u => { u.viaduto = true; }, sel: u => u.viaduto },
        { t: 'Repor o bairro', reset: true },
      ],
    },
  };

  const slideEls = Object.keys(SLIDES).map(id => document.getElementById(id)).filter(Boolean);
  if (!slideEls.length) return;

  /* ---------- Renderer (one for the whole lesson) ---------- */
  let renderer;
  try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); }
  catch (error) { return; }                            // the 2D fallback stays visible
  document.documentElement.classList.add('b3d-ok');
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  const layer = document.createElement('div');          // HTML labels over the picture
  layer.className = 'b3d-camada';
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(24, 1.6, 0.1, 200);   // a long lens: less distortion, the board reads like a plan
  scene.add(new T.HemisphereLight(0xffffff, 0xd8cdbb, 0.4));
  const sun = new T.DirectionalLight(0xfff0dc, 2.3);    // warm key light from the front left
  sun.position.set(-8, 16, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 12, bottom: -12, near: 1, far: 45 });
  sun.shadow.bias = -0.0005;
  sun.shadow.radius = 5;
  scene.add(sun, sun.target);
  // the studio: soft light, materials, and the ground, which is the page itself and only receives shadows
  const E = window.ESTUDIO3D(T, renderer, scene), M = E.props, K = E.H, MAT = E.MAT;
  scene.environment = E.luz();
  E.chao.visible = true; E.chao.position.y = -0.075;

  /* ---------- Building blocks ---------- */
  const clay = (color, extra) => K.fosco(color, extra);
  function mesh(geometry, material, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geometry, material);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    return m;
  }
  /** A box with slightly rounded edges, centred on (x, y, z). color: a number or a material. */
  const box = (w, h, d, color, x, y, z) => K.rbox(w, h, d, color.isMaterial ? color : clay(color), x, y - h / 2, z, Math.min(0.02, w / 5, h / 5, d / 5));
  const em = (obj, x, z, y = 0, ry = 0) => { obj.position.set(x, y, z); obj.rotation.y = ry; return obj; };
  const size = (obj, s) => { obj.scale.setScalar(s); return obj; };
  const group = (...kids) => { const g = new T.Group(); kids.forEach(k => g.add(k)); return g; };
  /** A person, about 0.8 units tall. */
  const pawn = color => group(size(M.peao(color), 0.55));
  const HOUSE = { w: 1.3, h: 0.8, d: 0.95 };
  /** A tiny label texture (for the metro sign and the shop sign). */
  function textTexture(text, bg, fg, w = 128, h = 128, font = 'bold 92px Calibri, Carlito, sans-serif') {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + 4);
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }

  /* ---------- The ground: grass with a soft edge, and the streets ---------- */
  const relva = M.chao(17.6, 15.0, MAT.relva, 3); relva.position.set(0, -0.075, 0.1); scene.add(relva);
  for (let r = 0; r <= ROWS; r++) {                     // streets between the rows of houses, with a pavement on each side
    const z = HZ(r - 0.5), st = M.rua(15.4, 0.8); st.position.set(0, 0, z); scene.add(st);
    for (const s of [-1, 1]) { const p = box(15.2, 0.05, 0.2, MAT.cal, 0, 0.025, z + s * 0.52); p.castShadow = false; scene.add(p); }
  }

  /* ---------- The 32 houses (fixed; only the colour of the walls and the price change) ----------
     One model; the walls are separate, because each house has its own colour, and the
     rest (roof, door, windows, chimney) is drawn 32 times at once (InstancedMesh). */
  const houses = [], instanced = [];
  {
    const modelo = M.moradia({ w: HOUSE.w, h: HOUSE.h, d: HOUSE.d, alto: 0.5 }), paredes = [];
    modelo.updateMatrixWorld(true);
    const place = new T.Matrix4(), m4 = new T.Matrix4();
    modelo.traverse(o => {
      if (!o.isMesh) return;
      if (o.material === modelo.userData.tinta) { paredes.push(o); return; }
      const im = new T.InstancedMesh(o.geometry, o.material, N);
      for (let i = 0; i < N; i++) im.setMatrixAt(i, m4.multiplyMatrices(place.makeTranslation(at(i).x, 0, at(i).z), o.matrixWorld));
      im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.computeBoundingSphere(); scene.add(im); instanced.push(im);
    });
    for (let i = 0; i < N; i++) {
      const { x, z } = at(i), mat = clay(C.cream);
      const meshes = paredes.map(o => { const w = new T.Mesh(o.geometry, mat); w.applyMatrix4(m4.multiplyMatrices(place.makeTranslation(x, 0, z), o.matrixWorld)); w.castShadow = w.receiveShadow = true; w.userData.house = i; scene.add(w); return w; });
      houses.push({ mat, meshes, shown: C.cream });
    }
  }

  /* ---------- Pieces that move or appear ---------- */
  const pieces = {};
  const vivos = [];                                     // things that move by themselves: a flag, a lift
  const add = (name, object, opts = {}) => { object.traverse(o => { if (o.userData.vive) vivos.push(o); }); Object.assign(object.userData, opts); object.scale.setScalar(0.001); object.visible = false; scene.add(object); pieces[name] = object; return object; };
  add('rosa', pawn(C.apricot), { walks: true });
  add('tiago', pawn(C.blue), { walks: true });
  for (let k = 0; k < 20; k++) add('c' + k, pawn(C.buyer[k % 3]), { walks: true });

  // A ring that marks D. Rosa's house.
  const ring = mesh(new T.TorusGeometry(1.0, 0.06, 10, 48), clay(C.apricot, { emissive: C.apricot, emissiveIntensity: 0.6 }), rosaHouse.x, 0.05, rosaHouse.z);
  ring.rotation.x = Math.PI / 2; ring.scale.set(1, 0.8, 1); ring.visible = false; scene.add(ring);

  // Amenities. Buildings that appear during the story are "built" (they grow from the ground with a crane beside them).
  const tree = (x, z, s = 1) => em(M.arvore(0.95 * s), x, z);
  add('jardim', group(em(M.chao(2.5, 2.1, clay(0xb9d3a6), 2), 0, 0, -0.03), tree(-0.7, -0.4), tree(0.6, -0.5, 1.15), tree(0.15, 0.6, 0.85), box(0.7, 0.05, 0.22, MAT.carvalho, -0.6, 0.27, 0.62), box(0.7, 0.24, 0.04, MAT.carvalho, -0.6, 0.42, 0.52), box(0.05, 0.25, 0.2, MAT.ferro, -0.85, 0.125, 0.62), box(0.05, 0.25, 0.2, MAT.ferro, -0.35, 0.125, 0.62)), { build: false });
  const bandeiras = K.bandeira('verde', 1.2, 0.8);
  add('escola', group(M.loja({ texto: 'ESCOLA', toldo: false, w: 2.2, h: 1.0, d: 1.2 }), em(bandeiras, 1.35, 0.5), em(size(M.peao(C.buyer[1]), 0.34), -0.4, 0.95), em(size(M.peao(C.blue), 0.34), 0.05, 1.05), em(size(M.peao(C.green), 0.34), 0.45, 0.9)));
  const cruz = c => group(box(0.42, 0.14, 0.08, c, 0, 0.21, 0), box(0.14, 0.42, 0.08, c, 0, 0.21, 0));
  add('saude', group(M.loja({ texto: 'CENTRO DE SAÚDE', toldo: false, w: 2.0, h: 1.0, d: 1.2 }), em(cruz(K.laca(0x6fa77a)), 0, -0.1, 1.5)));
  add('paragem', group(box(1.2, 0.05, 0.5, MAT.prata, 0, 0.85, -0.2), box(0.05, 0.85, 0.05, MAT.prata, -0.55, 0.425, -0.4), box(0.05, 0.85, 0.05, MAT.prata, 0.55, 0.425, -0.4), box(1.05, 0.5, 0.03, MAT.vidro, 0, 0.5, -0.42), box(0.9, 0.06, 0.2, MAT.carvalho, 0, 0.27, -0.25), em(size(M.autocarro(), 1.05), 0.1, 0.5)));
  // Metro station: a stair entrance in the street and a sign with an M.
  const mSign = new T.Mesh(new T.CircleGeometry(0.26, 32), new T.MeshBasicMaterial({ map: textTexture('M', '#A2502E', '#FFFFFF') }));
  mSign.position.set(0.75, 1.3, 0.03);
  add('metro', group(box(1.3, 0.1, 0.8, C.navy, 0, 0.05, 0), box(1.0, 0.3, 0.05, C.gray, 0, 0.2, -0.38), box(0.05, 0.3, 0.75, C.gray, -0.5, 0.2, 0), box(0.05, 0.3, 0.75, C.gray, 0.5, 0.2, 0),
    box(0.06, 1.1, 0.06, C.navy, 0.75, 0.55, 0), mSign), { build: true });
  add('super', M.loja({ texto: 'SUPERMERCADO', cor: 'azul', w: 2.6, h: 1.05, d: 1.4 }), { build: true });
  // New block of flats: homes for sale.
  add('predio', M.predio({ w: 1.6, h: 2.6, d: 1.2, cor: 'foco' }), { build: true });
  // D. Rosa's neighbours: a block of flats cut open, to see the lift, the stairs and who lives there.
  {
    const g = group(), W = 4.2, D = 1.1, A = 0.86, P = 3, parede = clay(0xf3dcc8), dentro = clay(0xfbf3e6), corte = clay(0xc98a6c);
    g.add(box(W, A * P, 0.08, dentro, 0, A * P / 2, -D / 2));
    for (const s of [-1, 1]) g.add(box(0.1, A * P, D, parede, s * W / 2, A * P / 2, 0), box(0.12, A * P, 0.03, corte, s * W / 2, A * P / 2, D / 2), box(0.06, A * P, D, parede, s * 0.78, A * P / 2, 0));
    for (let n = 0; n <= P; n++) g.add(box(W + 0.1, 0.07, D + 0.04, n === P ? MAT.telhado : MAT.cal, 0, n * A, 0));
    for (let n = 0; n < P - 1; n++) for (let s = 0; s < 7; s++) g.add(box(0.105, 0.05, 0.42, MAT.carvalho, 0.08 + s * 0.1, n * A + 0.07 + (s + 0.6) * (A / 7), -0.28));   // stairs
    for (const x of [-0.7, -0.14]) g.add(box(0.03, A * P, 0.03, MAT.prata, x, A * P / 2, 0.1));                       // the lift shaft
    const cabina = group(box(0.48, 0.62, 0.4, MAT.vidro, 0, 0.35, 0), box(0.52, 0.04, 0.44, MAT.prata, 0, 0.04, 0), box(0.52, 0.04, 0.44, MAT.prata, 0, 0.67, 0), em(size(M.peao(C.blue), 0.34), 0, 0, 0.06));
    cabina.position.set(-0.42, 0, 0.1);
    cabina.userData.vive = t => { const u = (t % 9) / 9 * 2, k = u < 1 ? u : 2 - u, e = Math.max(0, Math.min(1, (k - 0.15) / 0.7)); cabina.position.y = 0.035 + e * e * (3 - 2 * e) * (P - 1) * A; };
    g.add(cabina);
    for (let n = 0; n < P; n++) for (const s of [-1, 1]) {                                                          // six homes, each with somebody in it
      const y = n * A + 0.035, c = [C.green, C.buyer[1], C.buyer[2], C.apricot, C.buyer[0], 0xdc9189][n * 2 + (s + 1) / 2];
      g.add(em(size(M.peao(c), 0.38), s * 1.2, 0.15, y), box(0.6, 0.16, 0.3, K.laca(n % 2 ? 0x9fc4c9 : 0xd9b7a0), s * 1.65, y + 0.12, -0.3), box(0.6, 0.18, 0.08, K.laca(n % 2 ? 0x9fc4c9 : 0xd9b7a0), s * 1.65, y + 0.26, -0.42));
    }
    add('vizinhos', g);
  }
  // Viaduct (the access road to a new bridge) along the back.
  const viaduto = group(box(16, 0.22, 1.2, 0xd9d8d4, 0, 1.55, 0), box(16, 0.14, 0.06, MAT.prata, 0, 1.73, 0.56), box(16, 0.14, 0.06, MAT.prata, 0, 1.73, -0.56));
  for (let k = -2; k <= 2; k++) viaduto.add(box(0.35, 1.45, 0.6, 0xc9c4b8, k * 3.2, 0.72, 0));
  const vCars = [em(M.carro('laranja'), -6, 0.27, 1.66), em(M.carro('azul'), 3, -0.27, 1.66, Math.PI), em(M.carro('ouro'), 8, 0.27, 1.66)];
  vCars.forEach(c => viaduto.add(c));
  add('viaduto', viaduto, { build: true });
  // Street details for «a rua»: two cars driving, street lamps, parked cars.
  add('carro1', size(M.carro('laranja'), 0.85)); add('carro2', size(M.carro('azul'), 0.85));
  const lamps = new T.Group();
  for (let k = 0; k < 5; k++) lamps.add(box(0.05, 1.25, 0.05, MAT.ferro, -6.1 + k * 3.5, 0.62, 0.52), box(0.05, 0.04, 0.34, MAT.ferro, -6.1 + k * 3.5, 1.24, 0.38), mesh(new T.SphereGeometry(0.09, 16, 10), clay(0xfff1c9, { emissive: 0xffe7a8, emissiveIntensity: 0.8 }), -6.1 + k * 3.5, 1.18, 0.24));
  const placaP = new T.Mesh(new T.PlaneGeometry(0.42, 0.42), new T.MeshBasicMaterial({ map: textTexture('P', '#5F95B8', '#FFFFFF') }));
  lamps.add(em(size(M.carro('verde'), 0.85), 1.75, 1.15, 0, Math.PI / 2), em(size(M.carro('ouro'), 0.85), 0, 1.15, 0, Math.PI / 2), box(0.04, 0.95, 0.04, MAT.ferro, 0.0, 0.47, 0.58), em(placaP, 0, 0.62, 1.12));
  add('candeeiros', lamps);
  // The crane that builds the metro, the shop, the flats and the viaduct.
  const grua = group(box(0.14, 3.2, 0.14, 0xebcb7c, 0, 1.6, 0), box(2.6, 0.12, 0.12, 0xebcb7c, 0.7, 3.2, 0), box(0.5, 0.25, 0.25, C.navy, -0.45, 3.0, 0), box(0.02, 1.0, 0.02, C.navy, 1.6, 2.7, 0));
  grua.visible = false; scene.add(grua);

  /* ---------- The cut-open house (slide a3-frio) ---------- */
  const CASA = { base: {} };
  {
    const W = 6, D = 4.4, H = 2.8, t = 0.22;
    const wallMat = clay(0xf1e9dc), cutMat = clay(0xc98a6c), floorMat = MAT.carvalho;
    const add0 = o => { scene.add(o); return o; };
    add0(em(M.chao(12.4, 8.6, MAT.relva, 4), CX, 0.2, -0.075));                  // garden
    add0(box(W + 0.4, 0.2, D + 0.4, MAT.pedra, CX, 0.1, 0));                     // floor slab
    add0(mesh(new T.BoxGeometry(W - 0.2, 0.02, D - 0.2), floorMat, CX, 0.21, 0));
    /** A wall along x (back) or z (sides) with one opening (window or door). */
    function wall(axis, len, hgt, thick, cx, cz, hole, mat) {
      const g = new T.Group();
      const part = (a0, a1, y0, y1) => {
        if (a1 - a0 < 0.01 || y1 - y0 < 0.01) return;
        const a = (a0 + a1) / 2, l = a1 - a0, h = y1 - y0;
        const m = axis === 'x' ? mesh(new T.BoxGeometry(l, h, thick), mat, cx + a, 0.2 + (y0 + y1) / 2, cz) : mesh(new T.BoxGeometry(thick, h, l), mat, cx, 0.2 + (y0 + y1) / 2, cz + a);
        g.add(m);
      };
      const L0 = -len / 2, L1 = len / 2;
      if (!hole) part(L0, L1, 0, hgt);
      else { part(L0, hole.a0, 0, hgt); part(hole.a1, L1, 0, hgt); part(hole.a0, hole.a1, 0, hole.y0); part(hole.a0, hole.a1, hole.y1, hgt); }
      return g;
    }
    const winBack = { a0: -1.5, a1: 0.1, y0: 0.9, y1: 2.1 }, winSide = { a0: -0.9, a1: 0.7, y0: 0.9, y1: 2.1 }, door = { a0: 0.3, a1: 1.3, y0: 0, y1: 2.1 };
    add0(wall('x', W, H, t, CX, -D / 2 + t / 2, winBack, wallMat));               // back wall, with a window
    add0(wall('z', D, H, t, CX + W / 2 - t / 2, 0, winSide, wallMat));            // right wall, with a window
    add0(wall('z', D, H, t, CX - W / 2 + t / 2, 0, door, wallMat));               // left wall, with the door
    // the cut: brick-coloured edges where the front wall was taken away
    for (const x of [-W / 2 + t / 2, W / 2 - t / 2]) add0(mesh(new T.BoxGeometry(t + 0.02, H, 0.04), cutMat, CX + x, 0.2 + H / 2, D / 2));
    add0(mesh(new T.BoxGeometry(W, 0.14, D), clay(0xece4d6), CX, 0.2 + H + 0.07, 0));   // ceiling
    // gable roof, ridge along x, so the cut shows the attic triangle
    const rise = 1.5, half = D / 2 + 0.3, slope = Math.atan2(rise, half), len = Math.hypot(rise, half);
    CASA.roofMat = clay(C.roof);
    for (const s of [-1, 1]) {
      const r = mesh(new T.BoxGeometry(W + 0.6, 0.16, len), CASA.roofMat, CX, 0.2 + H + 0.14 + rise / 2, s * half / 2);
      r.rotation.x = s * slope; add0(r);
    }
    for (const s of [-1, 1]) {                                                   // the two gable triangles
      const sh = new T.Shape(); sh.moveTo(-D / 2, 0); sh.lineTo(D / 2, 0); sh.lineTo(0, rise); sh.lineTo(-D / 2, 0);
      const g = mesh(new T.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false }), wallMat, CX + s * (W / 2 - t / 2) - t / 2, 0.2 + H + 0.14, 0);
      g.rotation.y = Math.PI / 2; add0(g);
    }
    // inside: sofa, rug, lamp, table
    add0(box(1.8, 0.42, 0.75, 0x9fc4c9, CX - 0.6, 0.42, -1.45)); add0(box(1.8, 0.55, 0.18, 0x9fc4c9, CX - 0.6, 0.75, -1.75));
    add0(box(2.4, 0.02, 1.6, C.peach, CX - 0.4, 0.23, -0.3)); add0(box(0.7, 0.4, 0.5, 0xa98b69, CX + 1.6, 0.42, -1.4));
    add0(mesh(new T.CylinderGeometry(0.03, 0.03, 1.5, 8), clay(C.navy), CX + 2.3, 0.95, -1.6)); add0(mesh(new T.SphereGeometry(0.18, 16, 12), clay(0xfff1c9, { emissive: 0xffe7a8, emissiveIntensity: 0.6 }), CX + 2.3, 1.75, -1.6));
    add0(tree(CX - 5.2, -2.6, 1.6)); add0(tree(CX + 5.4, -3.0, 1.3));
    CASA.box = [CX - 4.6, -0.3, -3.2, CX + 4.6, 5.7, 3.0];
    CASA.rosa = { x: CX + 0.6, y: 0.22, z: -0.3 };

    /* Measures and weather: pieces that appear (grow) when switched on. */
    const piece = (name, obj, pos) => { add(name, obj); obj.position.set(...pos); CASA.base[name] = { x: pos[0], y: pos[1], z: pos[2] }; return obj; };
    const yellow = 0xf2cf6b;
    piece('isoTelhado', box(W - 0.1, 0.24, D - 0.1, yellow, 0, 0.12, 0), [CX, 0.2 + H + 0.14, 0]);
    const iso = new T.Group(), isoMat = clay(0xe8edf2);
    iso.add(wall('x', W + 0.36, H, 0.16, 0, -D / 2 - 0.08, winBack, isoMat), wall('z', D, H, 0.16, W / 2 + 0.08, 0, winSide, isoMat), wall('z', D, H, 0.16, -W / 2 - 0.08, 0, door, isoMat));
    iso.children.forEach(g => g.children.forEach(m => { m.position.y -= 0.2; }));
    piece('isoParedes', iso, [CX, 0.2, 0]);
    function janela(dbl) {
      const g = new T.Group(), fr = clay(dbl ? C.navy : 0xc9c1b4), glass = new T.MeshStandardMaterial({ color: 0xbfe0f2, transparent: true, opacity: 0.45, roughness: 0.1 });
      const f = (w, h, d, x, y, z) => g.add(mesh(new T.BoxGeometry(w, h, d), fr, x, y, z));
      // back window (in x), side window (in z)
      const bw = winBack.a1 - winBack.a0, bx = (winBack.a0 + winBack.a1) / 2, by = (winBack.y0 + winBack.y1) / 2, fz = -D / 2 + t / 2;
      const th = dbl ? 0.08 : 0.05;
      f(bw, th, 0.1, bx, winBack.y0, fz); f(bw, th, 0.1, bx, winBack.y1, fz); f(th, winBack.y1 - winBack.y0, 0.1, winBack.a0, by, fz); f(th, winBack.y1 - winBack.y0, 0.1, winBack.a1, by, fz); f(th, winBack.y1 - winBack.y0, 0.1, bx, by, fz);
      const sw = winSide.a1 - winSide.a0, sz = (winSide.a0 + winSide.a1) / 2, sy = (winSide.y0 + winSide.y1) / 2, fx = W / 2 - t / 2;
      f(0.1, th, sw, fx, winSide.y0, sz); f(0.1, th, sw, fx, winSide.y1, sz); f(0.1, winSide.y1 - winSide.y0, th, fx, sy, winSide.a0); f(0.1, winSide.y1 - winSide.y0, th, fx, sy, winSide.a1);
      for (const k of dbl ? [-0.03, 0.03] : [0]) {
        g.add(new T.Mesh(new T.BoxGeometry(bw, winBack.y1 - winBack.y0, 0.01), glass).translateX(bx).translateY(by).translateZ(fz + k));
        g.add(new T.Mesh(new T.BoxGeometry(0.01, winSide.y1 - winSide.y0, sw), glass).translateX(fx + k).translateY(sy).translateZ(sz));
      }
      return g;
    }
    piece('janela1', janela(false), [CX, 0.2, 0]);
    piece('janela2', janela(true), [CX, 0.2, 0]);
    CASA.base.janela2 = CASA.base.janela1;
    const ved = new T.Group(), sealMat = clay(0x2b2b2b);
    ved.add(mesh(new T.BoxGeometry(0.26, 0.06, door.a1 - door.a0), sealMat, -W / 2 + t / 2, 2.1, (door.a0 + door.a1) / 2));
    ved.add(mesh(new T.BoxGeometry(0.26, 0.04, door.a1 - door.a0), sealMat, -W / 2 + t / 2, 0.02, (door.a0 + door.a1) / 2));
    piece('vedantes', ved, [CX, 0.2, 0]);
    const sh = new T.Group(), slat = clay(0xe9e1d2);
    for (let k = 0; k < 6; k++) sh.add(mesh(new T.BoxGeometry(1.8, 0.05, 0.16), slat, (winBack.a0 + winBack.a1) / 2, 0.95 + k * 0.2, -D / 2 - 0.3));
    for (let k = 0; k < 6; k++) sh.add(mesh(new T.BoxGeometry(0.16, 0.05, 1.8), slat, W / 2 + 0.32, 0.95 + k * 0.2, (winSide.a0 + winSide.a1) / 2));
    piece('sombras', sh, [CX, 0.2, 0]);
    const vent = new T.Group(), ventMat = clay(0x8ec1e6, { emissive: 0x8ec1e6, emissiveIntensity: 0.5 });
    for (let k = 0; k < 4; k++) { const c = mesh(new T.ConeGeometry(0.16, 0.4, 12), ventMat, 2.6 - k * 1.5, 1.4, 0.0); c.rotation.z = Math.PI / 2; vent.add(c); }
    piece('ventilacao', vent, [CX, 0.2, 0]);
    piece('sol', mesh(new T.SphereGeometry(0.7, 24, 16), new T.MeshBasicMaterial({ color: 0xffd36b })), [CX + 4.1, 5.9, -4.5]);
    const cl = new T.Group(), cm = clay(0xdfe5ea, { roughness: 1 });
    for (const [x, y, r] of [[0, 0, 0.8], [0.9, 0.1, 0.65], [-0.9, -0.05, 0.6], [0.3, 0.45, 0.6]]) cl.add(mesh(new T.SphereGeometry(r, 18, 12), cm, x, y, 0));
    piece('nuvens', cl, [CX - 4.0, 5.6, -4.4]);
    add('rosaCasa', group(size(M.peao(C.apricot), 1.2)), { walks: true });

    /* Heat flow: small glowing balls along paths through each part of the house. */
    const P = (x, y, z) => new T.Vector3(CX + x, 0.2 + y, z);
    CASA.paths = {
      telhado: [[P(-1.5, 2.2, -0.5), P(-1.5, 4.6, -0.5)], [P(0.8, 2.2, 0.3), P(0.8, 4.6, 0.3)], [P(2, 2.2, -1), P(2, 4.4, -1)]],
      paredes: [[P(-2, 1.2, -1.6), P(-2, 1.2, -3.2)], [P(1.4, 0.6, -1.6), P(1.4, 0.6, -3.2)], [P(2.4, 1.4, 1.4), P(4.1, 1.4, 1.4)], [P(-2.4, 2.4, -1.2), P(-4.1, 2.4, -1.2)]],
      janelas: [[P(-0.7, 1.5, -1.5), P(-0.7, 1.5, -3.3)], [P(2.3, 1.5, -0.1), P(4.2, 1.5, -0.1)]],
      frinchas: [[P(-2.3, 1.9, 0.8), P(-4.1, 1.9, 0.8)], [P(-2.3, 0.15, 0.8), P(-4.1, 0.15, 0.8)], [P(0.15, 2.05, -1.6), P(0.15, 2.05, -3.2)]],
      solJanela: [[P(3.9, 5.5, -4.4), P(-0.7, 0.3, -0.6)]], solTelhado: [[P(3.9, 5.7, -4.4), P(0.5, 3.2, -0.8)]],
      vento: [[P(4.2, 1.4, -0.1), P(-4.2, 1.4, 0.8)]],
    };
    const ballGeo = new T.SphereGeometry(0.075, 10, 8);
    const mats = { quente: new T.MeshBasicMaterial({ color: 0xe8743b }), sol: new T.MeshBasicMaterial({ color: 0xffc94d }), frio: new T.MeshBasicMaterial({ color: 0x8ec1e6 }) };
    CASA.balls = [];
    for (let k = 0; k < 140; k++) { const b = new T.Mesh(ballGeo, mats.quente); b.visible = false; scene.add(b); CASA.balls.push({ b, t: Math.random(), path: null, off: new T.Vector3(), on: false }); }
    CASA.mats = mats;
  }

  /** Per frame on slide a3-frio: move the heat balls, tint the roof, shiver or sweat. */
  function casaFrame(dt, time, L) {
    const th = L.th, inv = L.season === 'inverno';
    // how many balls per stream: proportional to the heat that flows there (max 14 per path)
    const streams = [];
    const amount = c => inv ? th.UA[c] * Math.max(0, th.Tin - th.Tout) : th.UA[c] * Math.max(0, th.Tday - th.Tin);
    const scale = inv ? 0.11 : 0.09;
    for (const c of ['telhado', 'paredes', 'janelas', 'frinchas']) {
      const n = Math.round(amount(c) * scale);
      CASA.paths[c].forEach(pth => streams.push({ pth, n: Math.min(14, Math.round(n / CASA.paths[c].length)), mat: 'quente', rev: !inv }));
    }
    if (!inv) {
      streams.push({ pth: CASA.paths.solJanela[0], n: Math.round(th.sunWin / 7), mat: 'sol' });
      streams.push({ pth: CASA.paths.solTelhado[0], n: Math.round(th.sunRoof / 9), mat: 'sol' });
      if (th.vent) streams.push({ pth: CASA.paths.vento[0], n: 12, mat: 'frio' });
    } else streams.push({ pth: CASA.paths.solJanela[0], n: Math.round(th.sunWin / 9), mat: 'sol' });
    let k = 0;
    for (const st of streams) for (let j = 0; j < st.n && k < CASA.balls.length; j++, k++) {
      const ball = CASA.balls[k];
      if (ball.path !== st.pth) { ball.path = st.pth; ball.t = j / Math.max(1, st.n); ball.off.set((Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.5); }
      ball.t = (ball.t + dt * 0.35) % 1;
      const [a, b] = st.pth, u = st.rev ? 1 - ball.t : ball.t;
      ball.b.position.lerpVectors(a, b, u).add(ball.off);
      ball.b.material = CASA.mats[st.mat];
      ball.b.visible = true;
    }
    for (; k < CASA.balls.length; k++) { CASA.balls[k].b.visible = false; CASA.balls[k].path = null; }
    // a light roof reflects the sun
    CASA.roofMat.color.lerp(new T.Color(L.m.claro ? 0xf6f0e4 : C.roof), Math.min(1, dt * 4));
    // D. Rosa shivers in the cold and droops in the heat
    const r = pieces.rosaCasa;
    if (L.shiver) r.position.x += Math.sin(time / 28) * 0.02;
    r.rotation.z = L.sweat ? Math.sin(time / 500) * 0.12 : 0;
  }
  /** Sun and sky: the board's light, or winter / summer light over the cut-open house. */
  function lightFor(L) {
    const key = L.lightAt ? L.season : 'board';
    if (lightFor.key === key) return;
    lightFor.key = key;
    if (!L.lightAt) { sun.position.set(-8, 16, 9); sun.target.position.set(0, 0, 0); sun.intensity = 2.3; sun.color.setHex(0xfff3e0); }
    else if (L.season === 'verao') { sun.position.set(L.lightAt[0] + 4, 18, -6); sun.target.position.set(...L.lightAt); sun.intensity = 2.7; sun.color.setHex(0xffe6bd); }
    else { sun.position.set(L.lightAt[0] - 7, 9, 9); sun.target.position.set(...L.lightAt); sun.intensity = 1.5; sun.color.setHex(0xe8eef4); }
    sun.target.updateMatrixWorld();
  }
  function hideCasaBalls() { for (const b of CASA.balls) { b.b.visible = false; b.path = null; } }

  /* ---------- Labels (HTML over the picture) ---------- */
  const labels = [];
  function label(html, cls, target, height) {
    const el = document.createElement('div');
    el.className = 'b3d-et ' + cls;
    el.innerHTML = html;
    layer.append(el);
    const item = { el, target, height, shown: false };
    labels.push(item);
    return item;
  }
  const priceLabels = [], tagLabels = [];
  for (let i = 0; i < N; i++) {
    const h = at(i);
    priceLabels.push(label('', 'b3d-preco', [h.x, 0.02, h.z + HOUSE.d / 2 + 0.34], 0));
    priceLabels[i].center = true;
    tagLabels.push(label('', 'b3d-tag', [h.x, HOUSE.h + 0.3, h.z + 0.4], 0));
    tagLabels[i].center = true;
  }
  const person = (name, color) => `<b><i style="background:${hex(color)}"></i>${name}</b>`;
  label(person('D. Rosa', C.apricot), 'b3d-pessoa', pieces.rosa, 0.9);
  label(person('Tiago', C.blue), 'b3d-pessoa', pieces.tiago, 0.9);
  for (const [t, x, y, z] of [['elevador', -0.75, 2.9, FRONT], ['escadas', 0.55, 2.9, FRONT], ['vizinhos', 1.75, 2.9, FRONT], ['condomínio: o que é de todos', 0, -0.35, FRONT + 0.9]]) label(t, 'b3d-nota', [x, y, z], 0).piece = pieces.vizinhos;
  label('Jardim', 'b3d-nota', pieces.jardim, 1.6);
  label('Escola', 'b3d-nota', pieces.escola, 1.95);
  label('Centro de saúde', 'b3d-nota', pieces.saude, 1.2);
  label('Autocarro', 'b3d-nota', pieces.paragem, 1.2);
  label('Estação de metro', 'b3d-nota b3d-forte', pieces.metro, 1.65);
  label('Supermercado', 'b3d-nota b3d-forte', pieces.super, 1.25);
  label('Prédio novo', 'b3d-nota b3d-forte', pieces.predio, 3.05).key = 'predio';
  const tagRosa = label('', 'b3d-nota b3d-forte', [rosaHouse.x, HOUSE.h + 1.0, rosaHouse.z], 0);
  label('Viaduto: acesso a uma ponte nova', 'b3d-nota b3d-forte', [3.5, 2.3, BACK], 0).piece = pieces.viaduto;
  label('ruído', 'b3d-nota', pieces.carro1, 0.9);


  /* ---------- Sounds (synthesised with the Web Audio API; no files) ----------
     Share the on/off choice with the lesson's games (localStorage «jogo-som»). */
  const SOM = (() => {
    let ctx = null, muted = false;
    try { muted = localStorage.getItem('jogo-som') === 'off'; } catch (e) { /* storage unavailable */ }
    const last = {};
    function ac() { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; }
    function tone(f, start, dur, type = 'sine', vol = 0.12, f2) {
      const a = ac(), t = a.currentTime + start, o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
    }
    function noise(start, dur, freq = 800, vol = 0.15, q = 1) {
      const a = ac(), t = a.currentTime + start, len = Math.ceil(a.sampleRate * dur);
      const buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      src.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.02, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f).connect(g).connect(a.destination); src.start(t); src.stop(t + dur + 0.02);
    }
    const SOUNDS = {
      pop: () => { tone(520, 0, 0.12, 'sine', 0.1, 900); },
      passos: () => { for (let k = 0; k < 5; k++) noise(k * 0.13, 0.05, 1600, 0.06, 2); },
      obras: () => { for (let k = 0; k < 3; k++) { noise(0.15 + k * 0.32, 0.07, 2400, 0.16, 3); tone(110, 0.15 + k * 0.32, 0.1, 'triangle', 0.12); } tone(1046, 1.3, 0.5, 'sine', 0.07); },
      venda: () => { noise(0, 0.05, 3000, 0.1, 2); tone(1318, 0.05, 0.6, 'sine', 0.1); tone(1760, 0.14, 0.8, 'sine', 0.09); },
      sobe: () => { [523, 659, 784, 1046].forEach((f, k) => tone(f, k * 0.11, 0.22, 'triangle', 0.07)); },
      desce: () => { [784, 659, 523, 392].forEach((f, k) => tone(f, k * 0.12, 0.24, 'triangle', 0.07)); },
      transito: () => { noise(0, 1.8, 220, 0.12, 0.7); noise(0.3, 1.2, 500, 0.05, 1); },
    };
    return {
      play(name, delay = 0) {
        if (muted || !SOUNDS[name]) return;
        const now = performance.now();
        if (last[name] && now - last[name] < 250 && !delay) return;   // no pile-ups
        last[name] = now;
        const go = () => { try { SOUNDS[name](); } catch (e) { /* no audio: the board still works */ } };
        delay ? setTimeout(go, delay) : go();
      },
      get muted() { return muted; },
      toggle() { muted = !muted; try { localStorage.setItem('jogo-som', muted ? 'off' : 'on'); } catch (e) { /* ignore */ } return muted; },
    };
  })();

  // the cut-open house: what D. Rosa says, and how much heat goes through each part
  label('', 'b3d-fala', pieces.rosaCasa, 1.95).key = 'fala';
  for (const [k, pos] of [['lTelhado', [CX - 2.2, 4.75, 0.6]], ['lParedes', [CX - 3.6, 1.1, -2.2]], ['lJanelas', [CX + 3.7, 2.55, -0.1]], ['lFrinchas', [CX - 3.9, 2.6, 1.6]]]) {
    const it = label('', 'b3d-nota b3d-fluxo', pos, 0); it.key = k; it.onlyHouse = true;
  }

  /* ======================================================================
     Engine
     ====================================================================== */
  let current = null;            // { el, cfg, user, step, L }
  const shockState = new Map();  // id -> { s (latest shock), Eprev, t0 }
  const shown = new Float64Array(N).fill(1);   // price ratio on screen, per house
  const look = new T.Vector3(), eye = new T.Vector3(), point = new T.Vector3();
  let width = 1, height = 1, running = false, lastTime = 0, lastRead = 0;
  const state = new Map();       // per slide: its user state (kept while the lesson is open)

  function stepOf(el) { let k = 0; while (el.classList.contains('ge' + (k + 1))) k++; return k; }

  /** Distance (in houses) from house i to where a shock starts. */
  function distance(s, i) {
    const h = at(i);
    if (s.kind === 'sale') { const o = at(s.house); return Math.hypot(h.c - o.c, h.r - o.r); }
    if (s.kind === 'point') return Math.hypot(h.c - s.at.c, h.r - s.at.r);
    if (s.kind === 'rows') return h.r + 0.5;
    if (s.kind === 'market') return Math.min(...s.src.map(j => { const o = at(j); return Math.hypot(h.c - o.c, h.r - o.r); }));
    return 0;
  }
  /** How strongly a shock reaches house i (1 where it starts). */
  function reach(s, i) {
    const d = distance(s, i);
    if (s.kind === 'sale') return d < 0.01 ? 1 : Math.exp(-d / 1.2);
    if (s.kind === 'point') return Math.exp(-d / s.lam);
    if (s.kind === 'rows') return s.table[at(i).r];
    return 1;                                            // market: the whole neighbourhood
  }

  /** Recompute the layout after a new build, a button or a click. */
  function refresh(snap) {
    if (!current) return;
    const { cfg, user } = current;
    const L = cfg.layout(current.step, user);
    current.L = L;
    current.shot = solveShot(L.cam);
    const now = performance.now();
    const seen = new Set();
    for (const s of L.shocks || []) {
      seen.add(s.id);
      const old = shockState.get(s.id);
      if (!old) {
        shockState.set(s.id, { s, Eprev: snap ? s.E : 0, t0: snap ? -1e9 : now });
        if (!snap && s.E) {
          if (s.kind === 'sale') SOM.play('venda');
          if (s.kind === 'rows') SOM.play('transito', 1500);
          SOM.play(s.E > 0 ? 'sobe' : 'desce', (s.delay || 0) + (s.kind === 'sale' ? 500 : 300));
        }
      } else if (old.s.E !== s.E || snap) {
        if (!snap) SOM.play(s.E > old.s.E ? 'sobe' : 'desce', 400);
        const p = snap ? 1 : progressMax(old, now);
        shockState.set(s.id, { s, Eprev: snap ? s.E : old.Eprev + (old.s.E - old.Eprev) * p, t0: snap ? -1e9 : now });
      } else old.s = s;
    }
    for (const [id, old] of shockState) {               // shocks that ended run back to zero
      if (seen.has(id)) continue;
      if (snap || old.s.E === 0) { if (snap || progressMax(old, now) >= 1) shockState.delete(id); continue; }
      const p = progressMax(old, now);
      shockState.set(id, { s: { ...old.s, E: 0, delay: 0 }, Eprev: old.Eprev + (old.s.E - old.Eprev) * p, t0: now });
    }
    // Buttons that stay pressed.
    current.el.querySelectorAll('.b3d-btns button').forEach((b, k) => {
      const def = (cfg.buttons || [])[k];
      b.classList.toggle('sel', !!(def && def.sel && def.sel(user, L)));
    });
    // Sliders show the state in force (the build's, or what was moved).
    if (cfg.sliders) {
      const st = user.state || cfg.seed(current.step);
      current.el.querySelectorAll('.b3d-rng').forEach((row, k) => {
        const def = cfg.sliders[k], v = st[def.key], inp = row.querySelector('input');
        if (Number(inp.value) !== v) inp.value = v;
        row.querySelector('output').textContent = def.fmt ? def.fmt(v) : v;
      });
    }
    if (snap) snapPieces(L);
  }
  const ease3 = t => t * t * (3 - 2 * t);
  function progress(rec, i, now) {
    const s = rec.s;
    const delay = (s.delay || 0) + distance(s, i) * 340;   // the wave: farther houses change later
    return ease3(Math.max(0, Math.min(1, (now - rec.t0 - delay) / 650)));
  }
  function progressMax(rec, now) {                       // has the wave finished everywhere?
    let p = 1;
    for (let i = 0; i < N; i++) p = Math.min(p, progress(rec, i, now));
    return p;
  }
  /** Price ratio each house is heading for (1 = unchanged). */
  function goalRatio(i, now) {
    let r = 1;
    for (const rec of shockState.values()) {
      const E = rec.Eprev + (rec.s.E - rec.Eprev) * progress(rec, i, now);
      r *= 1 + E * reach(rec.s, i);
    }
    return r;
  }
  const soldHouses = now => {
    const set = new Set();
    for (const rec of shockState.values()) if (rec.s.kind === 'sale' && rec.s.E > 0 && progress(rec, rec.s.house, now) > 0) set.add(rec.s.house);
    return set;
  };

  function targetOf(name, L) { return (L.pieces && L.pieces[name]) || null; }
  function snapPieces(L) {
    for (const name in pieces) {
      const p = pieces[name], g = targetOf(name, L);
      if (g) { p.position.set(g.x, g.y, g.z); p.scale.setScalar(Math.max(g.s, 0.001)); p.userData.builtAt = -1e9; }
      else p.scale.setScalar(0.001);
      p.userData.ground = g ? g.y : 0;
      p.visible = p.scale.x > 0.02;
      p.userData.wasOn = !!(g && g.s > 0.5);
    }
    look.set(...current.shot.at);
    eye.set(...current.shot.from);
    for (let i = 0; i < N; i++) shown[i] = goalRatio(i, performance.now());
  }

  /** Make the picture as tall as the window allows, leaving room for the source and the navigation pill. */
  function fitHeight(el) {
    const palco = el.querySelector('.b3d-palco');
    if (!palco || matchMedia('(max-width: 900px)').matches) { if (palco) palco.style.height = ''; return; }
    const foot = el.querySelector('.b3d-fonte');
    palco.style.height = Math.max(320, Math.min(820, window.innerHeight - palco.getBoundingClientRect().top - (foot ? foot.offsetHeight + 6 : 0) - 78)) + 'px';
  }
  window.addEventListener('resize', () => { if (current) fitHeight(current.el); });

  function resize() {
    if (!canvas.parentElement) return;
    width = canvas.clientWidth || 1;                     // the picture's own size (on phones the cards sit under it)
    height = canvas.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (current && current.L) current.shot = solveShot(current.L.cam);
  }

  /* ---------- Framing ----------
     A shot with `fit` (or with a `box`) is moved closer or farther until the whole
     neighbourhood (or the box) fills the picture; every shot is then slid so that
     what it looks at sits in the middle. */
  const CORNERS = [];
  for (const x of [-8, 8]) for (const z of [-6.6, 6.8]) for (const y of [0, 1.4]) CORNERS.push(new T.Vector3(x, z < 0 && y ? 2.4 : y, z));   // back corners higher: the viaduct and the new flats
  function freeArea() {
    if (!current) return { x0: -1, x1: 1, y0: -1, y1: 1 };
    return { x0: -0.95, x1: 0.95, y0: -0.93, y1: 0.93 };   // the texts are beside the picture, never over it
  }
  const probe = new T.PerspectiveCamera();
  function bounds(points, from, at) {
    probe.copy(camera); probe.position.copy(from); probe.lookAt(at); probe.updateMatrixWorld(); probe.updateProjectionMatrix();
    const b = { x0: 9, x1: -9, y0: 9, y1: -9 };
    for (const p of points) { point.copy(p).project(probe); b.x0 = Math.min(b.x0, point.x); b.x1 = Math.max(b.x1, point.x); b.y0 = Math.min(b.y0, point.y); b.y1 = Math.max(b.y1, point.y); }
    return b;
  }
  const boxCorners = b => { const out = []; for (const x of [b[0], b[3]]) for (const y of [b[1], b[4]]) for (const z of [b[2], b[5]]) out.push(new T.Vector3(x, y, z)); return out; };
  function solveShot(shot) {
    if (shot.box) shot = { ...shot, fit: true };
    if (!shot.fit && width / height <= 0.9) shot = { ...shot, fit: true };   // narrow screens: always show the whole board
    const A = freeArea();
    const at = new T.Vector3(...shot.at), from = new T.Vector3(...shot.from);
    const dir = from.clone().sub(at).normalize();
    let dist = from.distanceTo(at) * (shot.fit ? 1 : 1.26);   // 1.26: the close shots were set for a 30° lens
    const pts = shot.box ? boxCorners(shot.box) : shot.fit ? CORNERS : [at.clone()];   // a copy: `at` itself moves below
    for (let pass = 0; pass < 3; pass++) {
      if (shot.fit) {                                    // closest distance at which the board fits the area
        let lo = 4, hi = 90;
        for (let k = 0; k < 26; k++) {
          const mid = (lo + hi) / 2, b = bounds(pts, at.clone().addScaledVector(dir, mid), at);
          if (b.x1 - b.x0 <= A.x1 - A.x0 && b.y1 - b.y0 <= A.y1 - A.y0) hi = mid; else lo = mid;
        }
        dist = hi;
      }
      const eyeAt = at.clone().addScaledVector(dir, dist);
      const b = bounds(pts, eyeAt, at);
      const bx = (b.x0 + b.x1) / 2, by = (b.y0 + b.y1) / 2, cx = (A.x0 + A.x1) / 2, cy = (A.y0 + A.y1) / 2;
      const h = dist * Math.tan(T.MathUtils.degToRad(camera.fov / 2)), w = h * camera.aspect;
      const right = new T.Vector3().setFromMatrixColumn(probe.matrixWorld, 0), up = new T.Vector3().setFromMatrixColumn(probe.matrixWorld, 1);
      at.addScaledVector(right, (bx - cx) * w).addScaledVector(up, (by - cy) * h);
    }
    return { at: [at.x, at.y, at.z], from: [at.x + dir.x * dist, at.y + dir.y * dist, at.z + dir.z * dist] };
  }
  const ro = new ResizeObserver(resize);

  function frame(time) {
    if (!current || !current.el.classList.contains('current')) { running = false; return; }
    requestAnimationFrame(frame);
    const dt = Math.min((time - lastTime) / 1000 || 0.016, 0.05);
    lastTime = time;
    const step = stepOf(current.el);
    if (step !== current.step) {                         // a new build: start from what the build shows
      current.step = step;
      if (current.cfg.seed) current.user.state = null;
      if (current.cfg.onStep) current.cfg.onStep(current.user);
      refresh(false);
    }
    const L = current.L, now = performance.now();
    const ease = 1 - Math.exp(-dt * 3.2);

    /* Pieces: pawns walk and hop; props glide; new buildings grow with the crane. */
    let building = null;
    for (const name in pieces) {
      const piece = pieces[name], goal = targetOf(name, L), pos = piece.position, u = piece.userData;
      const g = goal || { x: pos.x, y: pos.y, z: pos.z, s: 0 };
      const on = g.s > 0.5;
      if (on && !u.wasOn) {
        u.builtAt = now;
        SOM.play(u.walks ? 'passos' : u.build ? 'obras' : 'pop');
      }
      u.wasOn = on;
      const dx = g.x - pos.x, dz = g.z - pos.z, dist = Math.hypot(dx, dz);
      let lift = 0;
      if (u.walks) {
        const stride = Math.min(dist, 3.6 * dt);
        if (dist > 0.001) { pos.x += (dx / dist) * stride; pos.z += (dz / dist) * stride; }
        if (dist > 0.05) lift = Math.abs(Math.sin(time / 120)) * 0.25;
        else if ((L.speak || []).includes(name)) lift = Math.abs(Math.sin(time / 260)) * 0.1;
      } else { pos.x += dx * ease; pos.z += dz * ease; }
      u.ground = (u.ground ?? g.y) + (g.y - (u.ground ?? g.y)) * ease;
      pos.y = u.ground + lift;
      if (u.build && on && now - u.builtAt < 2400) {     // grows from the ground, crane beside it
        const t = Math.max(0, Math.min(1, (now - u.builtAt - 500) / 1500));
        piece.scale.set(1, Math.max(0.001, ease3(t)), 1);
        building = piece;
      } else {
        const size = piece.scale.x + (Math.max(g.s, 0.001) - piece.scale.x) * Math.min(ease * 2.2, 1);
        piece.scale.setScalar(size);
      }
      piece.visible = piece.scale.x > 0.02 && piece.scale.y > 0.002;
    }
    if (building) { grua.visible = true; grua.position.set(building.position.x - 1.6, 0, building.position.z - 0.4); }
    else grua.visible = false;
    // Cars drive along the street; on the viaduct too.
    const tt = time / 1000;
    pieces.carro1.position.set(-7.5 + ((tt * 2.2) % 15), 0.02, HZ(1.5) - 0.3);
    pieces.carro2.position.set(7.5 - ((tt * 1.7 + 6) % 15), 0.02, HZ(1.5) + 0.3);
    pieces.carro2.rotation.y = Math.PI;
    vCars.forEach((c, k) => { c.position.x = (((tt * (2.4 + k * 0.4) + k * 5) % 15.6) - 7.8) * (k === 1 ? -1 : 1); });
    for (const o of vivos) o.userData.vive(tt, {}, dt);
    ring.visible = !!L.ring;
    ring.scale.setScalar(1 + Math.sin(time / 300) * 0.04); ring.scale.y = 0.8;

    /* Slide-specific animation (the cut-open house) and the light for it. */
    if (current.cfg.frame) current.cfg.frame(dt, time, L);
    else if (CASA.balls[0].b.visible || CASA.balls[1].b.visible) hideCasaBalls();
    lightFor(L);

    /* Prices and colours. */
    for (let i = 0; i < N; i++) {
      const goal = goalRatio(i, now);
      shown[i] += (goal - shown[i]) * Math.min(1, dt * 7);
      const r = shown[i];
      const col = r < 1.005 ? (r > 0.995 ? C.cream : mixHex(C.cream, C.blue, (1 - r) / 0.25)) : mixHex(C.ol, C.orange, (r - 1) / 0.45);
      if (col !== houses[i].shown) { houses[i].mat.color.setHex(col); houses[i].shown = col; }
    }

    /* Camera: glide to the build's shot; step back on tall screens; drift a little, always. */
    const shot = current.shot;
    point.set(...shot.at);
    look.lerp(point, ease * 0.75);
    point.set(shot.from[0] + Math.sin(time / 4200) * 0.25, shot.from[1], shot.from[2] + Math.cos(time / 5200) * 0.15);
    eye.lerp(point, ease * 0.75);
    camera.position.copy(eye);
    camera.lookAt(look);
    renderer.render(scene, camera);

    /* Labels. */
    const sold = soldHouses(now), forSale = new Set(L.forSale || []);
    for (let i = 0; i < N; i++) {
      const r = shown[i], pct = Math.round((r - 1) * 100);
      const p = priceLabels[i], tg = tagLabels[i];
      const txt = String(Math.round(BASE[i] * r));
      if (p.el.textContent !== txt) p.el.textContent = txt;
      let tag = sold.has(i) ? 'VENDIDA' : pct >= 1 ? '+' + pct + '%' : pct <= -1 ? '−' + Math.abs(pct) + '%' : forSale.has(i) ? 'À VENDA' : '';
      tag = tag.trim();
      if (tg.el.textContent !== tag) tg.el.textContent = tag;
      tg.el.classList.toggle('desce', pct <= -1 && !sold.has(i));
      tg.el.classList.toggle('venda', forSale.has(i) && !sold.has(i));
      tg.el.classList.toggle('so-venda', tag === 'À VENDA');
      p.on = !!L.prices; tg.on = !!L.prices && tag !== '';
    }
    for (const item of labels) if (item.key && L.texts && L.texts[item.key] && item.el.textContent !== L.texts[item.key]) item.el.textContent = L.texts[item.key];
    if (tagRosa.el.textContent !== (L.tag || '')) tagRosa.el.textContent = L.tag || '';
    tagRosa.on = !!L.tag;
    for (const item of labels) {
      const isPiece = item.target && !Array.isArray(item.target);
      if (isPiece) point.copy(item.target.position).setY(item.target.position.y + item.height * item.target.scale.y);
      else point.set(...item.target);
      point.project(camera);
      let on;
      if (item.onlyHouse) on = !!L.house;
      else if ('on' in item) on = item.on;
      else if (item.piece) on = item.piece.scale.x > 0.5 && item.piece.scale.y > 0.9;
      else on = isPiece && item.target.scale.x > 0.5 && item.target.scale.y > 0.9;
      on = on && point.z < 1 && point.x > -1.1 && point.x < 1.1 && point.y > -1.1 && point.y < 1.1;
      if (on !== item.shown) { item.el.classList.toggle('visivel', on); item.shown = on; }
      item.el.style.transform = `translate(-50%, ${item.center ? -50 : -100}%) translate(${((point.x + 1) / 2 * width).toFixed(1)}px, ${((1 - point.y) / 2 * height).toFixed(1)}px)`;
    }

    if (time - lastRead > 120) { lastRead = time; readout(sold); }
  }

  /** The readout under the sentence: the same sentences as the 2D widget. */
  function readout(sold) {
    const box = current.el.querySelector('.b3d-read');
    if (!box) { drawChart(current.el, current.L.chart); return; }
    if (current.cfg.readout) {
      const html = current.cfg.readout(current.L);
      if (box.innerHTML !== html) box.innerHTML = html;
      drawChart(current.el, current.L.chart);
      return;
    }
    const L = current.L;
    if (!L.prices) { box.innerHTML = ''; return; }
    let sum = 0, up = 0, down = 0;
    for (let i = 0; i < N; i++) {
      sum += BASE[i] * shown[i];
      if (sold.has(i)) continue;
      if (shown[i] > 1.01) up++; else if (shown[i] < 0.99) down++;
    }
    const mean = sum / N, ch = (mean / BASE_MEAN - 1) * 100;
    let html = '<span class="b3d-legenda">Preço de cada casa: milhares de euros.</span><span>Preço médio do bairro: <b>' + nf(mean) + ' mil €</b> (' + (ch > 0.05 ? '+' : '') + nf(ch, 1) + '%)</span>' +
      (L.shocks && !L.market ? '<span>Casas que subiram <b>sem obras nenhumas</b>: <b>' + up + '</b></span>' : '');
    if (down && !L.market) html += '<span class="desce">Casas que desceram: <b>' + down + '</b></span>';
    if (L.market) html += '<span>Conseguem comprar: <b>' + L.market.B + '</b> · Casas à venda: <b>' + L.market.S + '</b></span>';
    if (box.innerHTML !== html) box.innerHTML = html;
    if (L.market) drawMini(current.el.querySelector('.b3d-mini'), L.market);
    drawChart(current.el, L.chart);
  }

  /** Bar chart in the column beside the picture (slide a3-numeros). Redrawn when the chart changes; the bars grow from zero. */
  function drawChart(el, chart) {
    const svg = el.querySelector('.b3d-grafico');
    if (!svg) return;
    const key = chart ? chart.titulo + chart.linhas.length : '';
    if (svg.dataset.key === key) return;
    svg.dataset.key = key;
    svg.classList.toggle('vazio', !chart);
    if (!chart) { svg.innerHTML = ''; return; }
    const W = 400, rowH = 74, H = 48 + chart.linhas.length * rowH, num = v => v % 1 ? nf(v, 1) : String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    let out = `<text x="0" y="24" class="gr-tit">${chart.titulo}</text>`;
    chart.linhas.forEach((r, k) => {
      const y = 48 + k * rowH, w = Math.max(4, (W - 150) * r.valor / chart.max);
      out += `<text x="0" y="${y + 18}" class="gr-rot">${r.rotulo}</text>` +
        `<rect class="gr-barra" x="0" y="${y + 27}" width="${w}" height="28" rx="5" fill="${r.cor}" style="animation-delay:${k * 0.25}s"/>` +
        `<text x="${w + 8}" y="${y + 49}" class="gr-val" style="animation-delay:${k * 0.25 + 0.5}s">${num(r.valor)}${r.nota ? ' <tspan class="gr-nota">' + r.nota + '</tspan>' : ''}</text>`;
    });
    svg.innerHTML = out;
  }

  /** A small supply-and-demand graph beside the picture (same lines as slide a3-curvas). */
  function drawMini(svg, m) {
    if (!svg) return;
    const X = q => 30 + q * 9.5, Y = p => 120 - (p - 100) * 0.5;   // q 0–20 houses, p 100–300 mil €
    const line = (q1, p1, q2, p2) => `x1="${X(q1)}" y1="${Y(p1)}" x2="${X(q2)}" y2="${Y(p2)}"`;
    const clipD = (B) => { const q1 = Math.max(0, B - 8), q2 = Math.min(20, B + 8); return [q1, 200 + 12.5 * (B - q1), q2, 200 + 12.5 * (B - q2)]; };
    const clipS = (S) => { const q1 = Math.max(0, S - 8), q2 = Math.min(20, S + 8); return [q1, 200 + 12.5 * (q1 - S), q2, 200 + 12.5 * (q2 - S)]; };
    const Q = (m.B + m.S) / 2;
    const key = m.B + '-' + m.S;
    if (svg.dataset.key === key) return;
    svg.dataset.key = key;
    svg.innerHTML =
      `<line x1="30" y1="120" x2="225" y2="120" stroke="#22384C" stroke-width="1.5"/><line x1="30" y1="120" x2="30" y2="14" stroke="#22384C" stroke-width="1.5"/>` +
      `<text x="34" y="12" class="mini-t">preço</text><text x="225" y="136" text-anchor="end" class="mini-t">casas</text>` +
      `<line ${line(...clipD(4))} stroke="#D07F55" stroke-width="2" stroke-dasharray="4 4" opacity=".35"/><line ${line(...clipS(4))} stroke="#5F95B8" stroke-width="2" stroke-dasharray="4 4" opacity=".35"/>` +
      `<line ${line(...clipD(m.B))} stroke="#D07F55" stroke-width="3" stroke-linecap="round"/><line ${line(...clipS(m.S))} stroke="#5F95B8" stroke-width="3" stroke-linecap="round"/>` +
      `<line x1="30" y1="${Y(m.P)}" x2="${X(Q)}" y2="${Y(m.P)}" stroke="#6F7880" stroke-dasharray="3 3"/>` +
      `<circle cx="${X(Q)}" cy="${Y(m.P)}" r="6" fill="#22384C" stroke="#fff" stroke-width="2"/>` +
      `<text x="${X(Q) + 9}" y="${Y(m.P) - 6}" class="mini-t" font-weight="700">${nf(m.P)} mil €</text>`;
  }

  window.__b3d = { get current() { return current; }, solveShot, freeArea, camera, get size() { return [width, height]; } };   // for debugging in the console

  /* ---------- Slides: entering, buttons, clicks ---------- */
  function enter(el) {
    const cfg = SLIDES[el.id];
    const palco = el.querySelector('.b3d-palco');
    if (!palco) return;
    if (!state.has(el.id)) state.set(el.id, {});
    current = { el, cfg, user: state.get(el.id), step: stepOf(el), L: null };
    if (cfg.seed) current.user.state = null;
    palco.append(canvas, layer);
    fitHeight(el);
    ro.disconnect(); ro.observe(palco);
    resize();
    shockState.clear();
    refresh(true);
    if (!running) { running = true; lastTime = performance.now(); requestAnimationFrame(frame); }
  }

  slideEls.forEach(el => {
    const cfg = SLIDES[el.id];
    // Sliders and buttons, in the column beside the picture.
    const btns = el.querySelector('.b3d-btns');
    const palcoEl = el.querySelector('.b3d-palco');
    if (palcoEl) {
      const sb = document.createElement('button');
      sb.type = 'button'; sb.className = 'b3d-som';
      const paint = () => { sb.textContent = SOM.muted ? '🔇' : '🔊'; sb.setAttribute('aria-label', SOM.muted ? 'Ligar o som' : 'Desligar o som'); sb.title = sb.getAttribute('aria-label'); };
      sb.addEventListener('click', e => { e.stopPropagation(); SOM.toggle(); document.querySelectorAll('.b3d-som').forEach(x => x.dispatchEvent(new Event('pintar'))); });
      sb.addEventListener('pintar', paint);
      paint(); palcoEl.append(sb);
    }
    if (cfg.hint && btns) { const h = document.createElement('p'); h.className = 'b3d-dica'; h.textContent = cfg.hint; btns.before(h); }
    if (btns && cfg.sliders) cfg.sliders.forEach(def => {
      const row = document.createElement('label');
      row.className = 'b3d-rng';
      row.innerHTML = '<span></span><input type="range"><output></output>';
      row.firstChild.textContent = def.label;
      const inp = row.querySelector('input');
      inp.min = def.min; inp.max = def.max; inp.step = def.step || 1;
      inp.dataset.key = def.key;
      inp.addEventListener('input', e => {
        e.stopPropagation();
        if (!current || current.el !== el) return;
        const u = current.user;
        if (!u.state) u.state = cfg.seed(current.step);
        u.state[def.key] = Number(inp.value);
        refresh(false);
      });
      inp.addEventListener('keydown', e => e.stopPropagation());          // arrow keys move the slider, not the slide
      inp.addEventListener('change', () => inp.blur());                    // …until it is let go
      inp.addEventListener('click', e => e.stopPropagation());
      btns.append(row);
    });
    if (btns && cfg.buttons) cfg.buttons.forEach(def => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn ghost'; b.textContent = def.t;
      b.addEventListener('click', e => {
        e.stopPropagation();
        if (!current || current.el !== el) return;
        const u = current.user;
        if (def.reset) { for (const k in u) delete u[k]; }
        else {
          if (cfg.seed && !u.state) u.state = cfg.seed(current.step);
          def.f(u);
        }
        refresh(false);
      });
      btns.append(b);
    });
    new MutationObserver(() => {
      if (el.classList.contains('current') && (!current || current.el !== el || !running)) enter(el);
    }).observe(el, { attributes: true, attributeFilter: ['class'] });
    if (el.classList.contains('current')) enter(el);
  });

  // Clicking a house (slides with a `click` rule): pick the house under the pointer.
  const ray = new T.Raycaster(), mouse = new T.Vector2(), ground = new T.Plane(new T.Vector3(0, 1, 0), -0.3), spot = new T.Vector3();
  const clickable = houses.flatMap(h => h.meshes).concat(instanced);
  function houseAt(e) {
    const r = canvas.getBoundingClientRect();
    mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mouse, camera);
    const hit = ray.intersectObjects(clickable, false)[0];
    if (hit) return hit.instanceId ?? hit.object.userData.house;
    // Between two houses (on a price, say): the nearest one, so that a click does not get lost.
    if (!ray.ray.intersectPlane(ground, spot)) return null;
    const c = Math.round(spot.x / DX + 3.5), row = Math.round(spot.z / DZ + 1.5);
    return c >= 0 && c < COLS && row >= 0 && row < ROWS ? row * COLS + c : null;
  }
  canvas.addEventListener('click', e => {
    if (!current || !current.cfg.click) return;
    const i = houseAt(e);
    if (i == null) return;
    e.stopPropagation();
    current.cfg.click(i, current.user);
    refresh(false);
  });
  canvas.addEventListener('pointermove', e => {
    canvas.style.cursor = current && current.cfg.click && houseAt(e) != null ? 'pointer' : '';
  });
})();
