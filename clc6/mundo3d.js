/* ==========================================================================
   mundo3d.js — Aula 5 · «Do bairro ao mundo»: eleven small 3D scenes, one per
   slide of the single lesson (slides with the class .m3-slide).
   Needs assets/vendor/three.min.js (three.js release 160).

   HOW IT WORKS
   There is ONE renderer. When an .m3-slide is shown, the canvas and its labels
   move into that slide's .m3-palco, and the scene named in data-cena is built
   (the first time) and shown.
   A scene is a table, not a recording:
     R (roteiro)  per piece, [first build, { x, y, z, s, ry, rz, c, h }]; a piece
                  keeps each value until a later entry changes it. s is size
                  (0 = not there yet), c the colour, h the colour of a pawn's head.
     cam          where the camera is and what it looks at, one per build.
     E            the labels (HTML over the picture): a name, a definition card
                  next to the thing it defines, or a banner; each with the builds
                  in which it shows.
     ciclo        optional: movement that repeats inside one build (cars that
                  come and go every day).
   Every frame, pieces move towards the place the current build gives them, so
   going back a build just works.
   The build of a slide is read from its classes ge1…geN (app.js sets them);
   the builds are counted from the <i class="m3-marca" data-step="n"> in the slide.

   TO CHANGE A TEXT: look for it in the scene (S.nome, S.def, S.faixa).
   Without WebGL, <html> lacks .m3-ok and each slide shows its .m3-fallback
   (the original 2D slide).
   Code comments in English; every text students read in European Portuguese.
   ========================================================================== */
(function mundo3d() {
  'use strict';
  const T = window.THREE;
  const slideEls = Array.from(document.querySelectorAll('.m3-slide'));
  if (!T || !slideEls.length) return;
  let renderer;
  try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return; }
  document.documentElement.classList.add('m3-ok');

  const canvas = renderer.domElement;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, 0.1, 200);
  scene.add(new T.HemisphereLight(0xffffff, 0xb5ad9e, 1.5));
  const sun = new T.DirectionalLight(0xfff1dc, 2.2);
  sun.position.set(-8, 16, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 13, bottom: -13, near: 1, far: 50 });
  sun.shadow.bias = -0.0005;
  sun.shadow.radius = 5;
  scene.add(sun);
  const layer = document.createElement('div');
  layer.className = 'm3-camada';

  /* ---------- Colours: the deck's palette, plus a few muted ones ---------- */
  const C = {
    navy: 0x1e2a33, orange: 0xa44a16, apricot: 0xf0a673, peach: 0xf1cdb0, cream: 0xf6f3ec, white: 0xffffff,
    blue: 0x2f6e9e, sky: 0x9fc3df, bl: 0xdce8f2, green: 0x556b3c, leaf: 0x7d9660, sage: 0xdce3d0, grass: 0xc4d4ae,
    gray: 0xb9c1c8, dark: 0x6f7a84, stone: 0x9aa1a8, schist: 0x5d554d, slate: 0x3d434a, terra: 0xc0683a,
    field: 0xe3d98f, fieldD: 0xc4b866, water: 0xa9cbe0, red: 0xc8553d, street: 0xf3efe6, trunk: 0x8a6a4a, bare: 0xefeadd,
  };

  /* ---------- Building blocks ---------- */
  const shared = new Map();
  /** A matte material; the same colour shares one material. */
  function clay(color) {
    if (!shared.has(color)) shared.set(color, new T.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0 }));
    return shared.get(color);
  }
  /** A material of its own, for pieces whose colour changes. */
  const own = (color, extra) => new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.85, metalness: 0 }, extra));
  function mesh(geometry, material, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geometry, material);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    return m;
  }
  const UNIT = new T.BoxGeometry(1, 1, 1);
  /** A box standing on height y0, centred on (x, z). `color` may be a material. */
  function bloco(w, h, d, color, x = 0, z = 0, y0 = 0) {
    const m = mesh(UNIT, typeof color === 'number' ? clay(color) : color, x, y0 + h / 2, z);
    m.scale.set(w, h, d);
    return m;
  }
  const grupo = (...kids) => { const g = new T.Group(); kids.forEach(k => g.add(k)); return g; };
  const em = (obj, x, z, y = 0) => { obj.position.set(x, y, z); return obj; };
  function cilindro(r, h, color, x = 0, z = 0, y0 = 0, seg = 32) {
    return mesh(new T.CylinderGeometry(r, r, h, seg), typeof color === 'number' ? clay(color) : color, x, y0 + h / 2, z);
  }
  /** A gable roof: a triangle w wide and h high, d deep, standing on y = 0. */
  function telhado(w, h, d, color) {
    const s = new T.Shape();
    s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
    g.translate(0, 0, -d / 2);
    return mesh(g, clay(color));
  }
  /** A small house. `wall` may be a material (so its colour can change). */
  function casa(w, h, d, wall, roof, pitch = 0.45) {
    const r = telhado(w * 1.14, w * pitch, d * 1.1, roof);
    r.position.y = h;
    const g = grupo(bloco(w, h, d, wall), r, bloco(w * 0.2, h * 0.55, 0.04, C.navy, 0, d / 2 + 0.01));
    return g;
  }
  /** A block of flats or offices: a box with floor lines and a flat roof. */
  function predio(w, h, d, color) {
    const g = grupo(bloco(w, h, d, color), bloco(w * 1.06, 0.08, d * 1.06, C.dark, 0, 0, h));
    for (let y = 0.55; y < h - 0.2; y += 0.55) g.add(bloco(w * 1.02, 0.07, d * 1.02, C.navy, 0, 0, y));
    return g;
  }
  function arvore(s = 1) {
    const crown = mesh(new T.IcosahedronGeometry(0.42, 0), new T.MeshStandardMaterial({ color: C.leaf, roughness: 0.9, flatShading: true }), 0, 0.82, 0);
    const g = grupo(cilindro(0.07, 0.5, C.trunk, 0, 0, 0, 8), crown);
    g.scale.setScalar(s);
    return g;
  }
  const PAWN_BODY = new T.LatheGeometry([[0, 0], [0.44, 0], [0.46, 0.09], [0.31, 0.18], [0.2, 0.52], [0.16, 0.8], [0.28, 0.86], [0.28, 0.93], [0.14, 0.97]].map(([x, y]) => new T.Vector2(x, y)), 32);
  const PAWN_HEAD = new T.SphereGeometry(0.27, 24, 18);
  /** A game pawn, 1.4 tall. Its body and head colours can change (c and h in the script). */
  function peao(color, head) {
    const mb = own(color, { roughness: 0.55 }), mh = own(head == null ? color : head, { roughness: 0.55 });
    const g = grupo(mesh(PAWN_BODY, mb), mesh(PAWN_HEAD, mh, 0, 1.16, 0));
    g.userData.tinta = mb; g.userData.tintaH = mh;
    return g;
  }
  function carro(color) {
    return grupo(bloco(0.74, 0.2, 0.38, color, 0, 0, 0.08), bloco(0.38, 0.17, 0.33, C.bl, -0.03, 0, 0.28),
      cilindro(0.09, 0.4, C.navy, 0.22, 0, -0.11, 12).rotateX(Math.PI / 2), cilindro(0.09, 0.4, C.navy, -0.22, 0, -0.11, 12).rotateX(Math.PI / 2));
  }
  function autocarro() {
    return grupo(bloco(1.3, 0.46, 0.44, C.blue, 0, 0, 0.1), bloco(1.2, 0.14, 0.46, C.bl, 0, 0, 0.36), bloco(1.32, 0.05, 0.46, C.white, 0, 0, 0.56));
  }
  function envelope(color) {
    return grupo(bloco(0.72, 0.07, 0.46, C.white), bloco(0.74, 0.075, 0.12, color, 0, 0.1), bloco(0.14, 0.08, 0.1, color, 0.22, -0.13));
  }
  /** A public building: steps, columns, a pediment and a flag. About 2.6 wide and 2.4 tall. */
  function edificioPublico() {
    const g = grupo(bloco(2.9, 0.16, 2.0, C.gray), bloco(2.7, 0.14, 1.85, C.cream, 0, 0, 0.16), bloco(2.3, 1.25, 1.35, C.cream, 0, -0.12, 0.3));
    for (const x of [-0.95, -0.32, 0.32, 0.95]) g.add(cilindro(0.11, 1.25, C.white, x, 0.68, 0.3, 16));
    g.add(bloco(2.5, 0.14, 1.75, C.white, 0, 0, 1.55));
    const p = telhado(2.5, 0.55, 1.75, C.peach); p.position.y = 1.69; g.add(p);
    g.add(cilindro(0.025, 0.9, C.navy, 0, 0, 2.2, 8), bloco(0.42, 0.26, 0.03, C.orange, 0.22, 0, 2.8));
    return g;
  }
  /** A paper: an upright sheet with a heading band and lines of "text". */
  function folha(w, h, band) {
    const g = grupo(bloco(w, h, 0.07, C.white), bloco(w * 0.86, h * 0.14, 0.08, band, 0, 0, h * 0.78));
    for (let k = 0; k < 4; k++) g.add(bloco(w * 0.78, h * 0.035, 0.08, C.gray, 0, 0, h * (0.6 - k * 0.14)));
    return g;
  }
  function campo(w, d) {
    const g = grupo(bloco(w, 0.05, d, C.field));
    for (let x = -w / 2 + 0.18; x < w / 2; x += 0.36) g.add(bloco(0.12, 0.09, d * 0.92, C.fieldD, x, 0));
    return g;
  }
  function fabrica() {
    return grupo(bloco(1.3, 0.6, 0.9, C.dark), bloco(1.34, 0.08, 0.94, C.navy, 0, 0, 0.6), cilindro(0.11, 0.75, C.stone, -0.35, -0.15, 0.6, 12), cilindro(0.11, 0.55, C.stone, 0.05, -0.15, 0.6, 12));
  }
  /** The ground of a scene: a slab with its top at y = 0. */
  const chao = (w, d, color = C.sage) => grupo(bloco(w, 0.4, d, color, 0, 0, -0.4), bloco(w + 0.5, 0.25, d + 0.5, 0xb8c1ac, 0, 0, -0.62));

  /* ---------- A scene and its helpers ---------- */
  function nova(passos) {
    const g = new T.Group();
    g.visible = false;
    scene.add(g);
    const S = { g, P: {}, R: {}, E: [], cam: [], fala: [], passos, ciclo: null, goals: [] };
    S.fixo = (...o) => { o.forEach(x => g.add(x)); };
    /** A piece that moves. tipo: 'anda' (walks and hops), 'roda' (drives), 'voa' (flies in an arc) or '' (glides). */
    S.p = (name, obj, tipo, script, vel) => {
      if (obj.isMesh) { const w = grupo(obj); w.userData.tinta = obj.userData.tinta; obj = w; }   // a bare box keeps standing on its base
      obj.userData.tipo = tipo || '';
      if (vel) obj.userData.vel = vel;
      g.add(obj); S.P[name] = obj; S.R[name] = script;
      return obj;
    };
    /** A label over a piece (its name) or over a fixed point [x, y, z]. anc: where the label sits from that
        point: 'c' above it, 'e' to its right, 'o' to its left, 'b' below it. */
    S.et = (html, cls, alvo, y, de, ate, anc) => S.E.push({ html, cls, alvo, y: y || 0, de: de || 0, ate: ate == null ? 99 : ate, anc: anc || 'c' });
    S.nome = (t, alvo, y, de, ate, cls) => S.et(t, 'm3-nome ' + (cls || ''), alvo, y, de, ate);
    S.def = (termo, sub, txt, alvo, y, de, ate, anc) => S.et('<b>' + termo + '</b>' + (sub ? '<i>' + sub + '</i>' : '') + txt, 'm3-def', alvo, y, de, ate, anc);
    /** A banner fixed on the picture (top, or bottom when fy > 0.5). It shows in one build unless `ate` is given. */
    S.faixa = (html, de, ate, cls, fy) => S.E.push({ html, cls: 'm3-faixa ' + (cls || ''), fx: [0.5, fy || 0], de, ate: ate == null ? de : ate });
    S.pergunta = (t, de) => S.faixa(t, de, de, 'pergunta');
    return S;
  }
  const at = (x, z, s = 1, y = 0) => ({ x, y, z, s });
  const CENAS = {};

  /* ======================================================================
     1 · A CASA
     ====================================================================== */

  /* Quatro materiais, quatro regiões: a schematic map of mainland Portugal with one traditional house per region. */
  CENAS.materiais = function () {
    const S = nova(6);
    // mainland Portugal, very simplified (longitude, latitude)
    const PT = [[-8.87, 41.87], [-8.2, 42.14], [-8.08, 41.82], [-7.2, 41.88], [-6.6, 41.94], [-6.19, 41.57], [-6.93, 41.02], [-6.8, 40.35], [-7.01, 39.67],
      [-7.53, 39.66], [-7.3, 39.4], [-6.95, 39.02], [-7.1, 38.4], [-6.93, 38.2], [-7.5, 37.55], [-7.4, 37.18], [-7.9, 36.97], [-8.6, 37.1], [-8.95, 37.0],
      [-8.8, 37.9], [-8.78, 38.4], [-9.2, 38.42], [-9.48, 38.78], [-9.35, 39.35], [-8.9, 40.15], [-8.65, 40.65], [-8.65, 41.15]];
    const px = lon => (lon + 8.0) * 1.54 - 0.25, pz = lat => (39.55 - lat) * 2.0;
    const shape = new T.Shape();
    PT.forEach(([lon, lat], i) => { if (i) shape.lineTo(px(lon), -pz(lat)); else shape.moveTo(px(lon), -pz(lat)); });
    const land = new T.ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: false });
    land.rotateX(-Math.PI / 2);
    S.fixo(chao(24, 16, 0xcfe0ea), mesh(land, clay(C.sage)));
    const Y = 0.3;                                              // the top of the land
    const stoneHouse = () => {                                  // granite: two floors, the «loja» below
      const g = grupo(bloco(1.0, 0.5, 0.8, 0x868d95), bloco(1.0, 0.5, 0.8, 0xa9afb5, 0, 0, 0.5), bloco(0.3, 0.36, 0.04, C.navy, -0.2, 0.41));
      const r = telhado(1.14, 0.42, 0.9, C.terra); r.position.y = 1.0; g.add(r);
      for (let k = 0; k < 3; k++) g.add(bloco(0.2, 0.16 * (k + 1), 0.3, 0x868d95, 0.62 + k * 0.0, 0.25 - k * 0.2));
      return g;
    };
    const schistHouse = () => { const g = casa(1.0, 0.62, 0.8, C.schist, C.slate, 0.3); for (let y = 0.14; y < 0.6; y += 0.15) g.add(bloco(1.02, 0.02, 0.82, 0x473f38, 0, 0, y)); return g; };
    const earthHouse = () => { const g = casa(1.35, 0.5, 0.8, C.white, C.terra, 0.26); g.add(bloco(1.37, 0.12, 0.82, C.blue), bloco(0.2, 0.9, 0.2, C.white, 0.45, -0.1)); return g; };
    const woodHouse = () => {
      const g = grupo();
      for (let k = 0; k < 7; k++) g.add(bloco(0.13, 0.9, 0.8, k % 2 ? C.white : C.red, -0.39 + k * 0.13, 0));
      const r = telhado(1.02, 0.5, 0.88, 0x8d3b2a); r.position.y = 0.9; g.add(r);
      return g;
    };
    const SITIOS = [
      { k: 'granito', lon: -7.45, lat: 41.25, patch: 0xb9bec4, make: stoneHouse, t: 'Granito', sub: 'Norte e Beiras interiores', txt: 'Pedra dura e cinzenta; paredes grossas. Em baixo, a «loja» para os animais e as alfaias; em cima, a habitação.' },
      { k: 'xisto', lon: -7.8, lat: 40.0, patch: 0x8a7f74, make: schistHouse, t: 'Xisto', sub: 'Serras do Centro (Lousã, Açor)', txt: 'Pedra escura que se parte em lâminas; também no telhado (lousa). Aldeias como o Piódão.' },
      { k: 'terra', lon: -7.95, lat: 38.15, patch: 0xead9ad, make: earthHouse, t: 'Terra: taipa e adobe', sub: 'Alentejo, Algarve, Ribatejo, região de Aveiro', txt: 'Taipa: terra apertada em cofragens de madeira. Adobe: tijolos de barro secos ao sol. Paredes caiadas de branco.' },
      { k: 'madeira', lon: -8.75, lat: 40.75, patch: 0xdcb88e, make: woodHouse, t: 'Madeira', sub: 'Litoral: palheiros da Costa Nova e de Mira; casas avieiras do Tejo', txt: 'Casas leves, de tábuas pintadas às riscas, ou sobre estacas por causa das cheias.' },
    ];
    S.cam[0] = { from: [4.4, 13, 13], at: [1.7, 0, -1.6] };
    SITIOS.forEach((s, i) => {
      const x = px(s.lon), z = pz(s.lat), n = i + 1;
      const house = s.make(); house.scale.setScalar(1.2);
      S.p(s.k, grupo(cilindro(1.05, 0.03, s.patch, 0, 0, 0, 40), house), '', [[0, at(x, z, 0, Y)], [n, at(x, z, 1, Y)]]);
      const lado = s.k === 'madeira' ? -1 : 1;                   // the wooden house is on the coast: its card goes on the sea side
      S.def(s.t, s.sub, s.txt, [x + 1.15 * lado, Y + 0.7, z], 0, n, n, lado > 0 ? 'e' : 'o');
      S.nome(s.t.split(':')[0], s.k, 1.95, n + 1);
      S.cam[n] = { from: [x + 3.4 * lado, 5.6, z + 8.2], at: [x + 1.5 * lado, 0.75, z] };
    });
    S.cam[5] = S.cam[6] = S.cam[0];
    S.faixa('<b>Arquitetura tradicional</b> = a forma de construir de uma região, passada de geração em geração, com os materiais que havia perto e adaptada ao clima e ao modo de vida.', 5);
    S.pergunta('A casa dos teus avós é de qual destas quatro? Ou de nenhuma?', 6);
    return S;
  };

  /* Reclamação ou requerimento: two letters leave Ana's house, one to the company, one to the town hall. */
  CENAS.reclamar = function () {
    const S = nova(3);
    S.fixo(chao(16, 10.5), bloco(16, 0.03, 1.5, C.street, 0, 0.2));
    S.fixo(em(casa(1.7, 1.0, 1.4, C.cream, C.orange), -5.0, 2.6), em(arvore(1.2), -6.6, 3.6), em(arvore(1), -3.4, -3.4), em(arvore(1.1), 6.9, -2.6));
    const loja = grupo(bloco(2.3, 1.2, 1.6, C.sky), bloco(2.4, 0.1, 1.7, C.dark, 0, 0, 1.2), bloco(2.3, 0.08, 0.5, C.orange, 0, 1.0, 0.82), bloco(0.5, 0.75, 0.04, C.navy, -0.5, 0.81), bloco(0.8, 0.45, 0.04, C.bl, 0.45, 0.81, 0.25));
    S.fixo(em(loja, 5.0, 2.0), em(edificioPublico(), 0, -3.0));
    S.p('ana', peao(C.apricot, C.white), 'anda', [[0, at(-3.4, 3.5, 0.8)]]);
    const fuga = grupo(mesh(new T.SphereGeometry(0.16, 16, 12), clay(C.blue), 0, 0, 0), mesh(new T.SphereGeometry(0.12, 16, 12), clay(C.blue), 0.25, -0.3, 0.1), mesh(new T.SphereGeometry(0.1, 16, 12), clay(C.blue), -0.2, -0.45, 0.05));
    S.p('fuga', fuga, '', [[0, at(-5.0, 3.35, 0, 1.0)], [1, at(-5.0, 3.35, 1, 1.0)]]);
    const andaime = grupo();
    for (const x of [-1.0, 0, 1.0]) andaime.add(bloco(0.06, 1.7, 0.06, C.dark, x, 0), bloco(0.06, 1.7, 0.06, C.dark, x, 0.45));
    for (const y of [0.55, 1.1, 1.65]) andaime.add(bloco(2.1, 0.05, 0.5, C.trunk, 0, 0.22, y));
    S.p('andaime', andaime, '', [[0, at(-5.0, 3.75, 0)], [2, at(-5.0, 3.75, 1)]]);
    S.p('carta1', envelope(C.orange), 'voa', [[0, at(-4.4, 3.0, 0, 1.3)], [1, at(5.0, 2.6, 1.25, 1.75)]]);
    S.p('carta2', envelope(C.blue), 'voa', [[0, at(-4.4, 3.0, 0, 1.3)], [2, at(0, -1.7, 1.25, 2.55)]]);
    S.fala = [[], ['ana'], ['ana'], []];
    S.nome('a casa da Ana', [-5.0, 0.05, 4.3], 0, 0);
    S.nome('a empresa da obra', [5.0, 0.05, 3.7], 0, 0);
    S.nome('a câmara municipal', [0, 0.05, -1.3], 0, 0);
    S.nome('infiltração', 'fuga', 0.35, 1, 1, 'sim');
    S.nome('um andaime na rua?', 'andaime', 1.95, 2, 2, 'sim');
    S.nome('reclamação', 'carta1', 0.35, 1, 99, 'forte');
    S.nome('requerimento', 'carta2', 0.35, 2, 99, 'forte');
    S.def('Reclamação', 'algo correu mal e queixo-me', 'Exponho o problema e peço uma solução. Onde: Livro de Reclamações (em papel ou eletrónico), email, carta registada.', [0.6, 0.1, 5.0], 0, 1, 1);
    S.def('Requerimento', 'peço algo a que posso ter direito', 'A uma entidade, quase sempre pública: uma licença, uma vistoria. Fecha com a fórmula «Pede deferimento».', [2.2, 1.9, -3.0], 0, 2, 2, 'e');
    S.faixa('Nos dois casos: <b>linguagem formal</b> · <b>factos concretos</b> (o quê, quando, onde) · <b>um pedido claro</b> · <b>data e assinatura</b>', 3);
    S.E.slice(0, 3).forEach(e => { e.anc = 'b'; });
    S.cam = [{ from: [0, 11, 16], at: [0, 0.7, 0.2] }, { from: [0.8, 9.5, 15], at: [0.4, 0.9, 0.6] }, { from: [-0.8, 9.5, 15], at: [-0.2, 1.1, 0] }, { from: [0, 11, 16], at: [0, 0.9, 0.2] }];
    return S;
  };

  /* ======================================================================
     2 · O BAIRRO E O TRABALHO
     ====================================================================== */

  /* A cidade dos 15 minutos: a circle grows from Ana's house; what it reaches lights up. */
  CENAS.quinze = function () {
    const S = nova(4);
    S.fixo(chao(20, 13.2, 0xe4e8d9));
    for (let x = -9; x <= 9; x += 2) S.fixo(bloco(0.22, 0.02, 13.2, C.street, x, 0));
    for (let z = -6; z <= 6; z += 2) S.fixo(bloco(20, 0.02, 0.22, C.street, 0, z));
    S.fixo(casa(0.95, 0.6, 0.8, C.cream, C.orange));
    const RA = 2.1, RB = 6.3;                                  // 1,25 km on foot and 3,75 km by bicycle, at 1 unit = 0,6 km
    const LUGARES = [                                          // name, x, z, the build in which the circle reaches it (9 = never)
      ['padaria', 1.3, 0.7, 1], ['farmácia', -1.5, 1.0, 1], ['escola básica', 1.75, -0.95, 1], ['jardim', -1.8, -0.6, 1], ['centro de saúde', -0.5, -2.0, 1], ['mercado', 0.3, 1.9, 1],
      ['biblioteca', 3.9, 1.9, 2], ['escola secundária', -4.2, 2.6, 2], ['ginásio', 2.3, -4.0, 2], ['cinema', 5.6, 0.2, 2], ['estação', -3.6, -3.2, 2], ['centro de emprego', 5.3, -3.1, 2],
      ['hospital', -7.6, -3.4, 9], ['universidade', 7.8, 3.9, 9],
    ];
    LUGARES.forEach(([nome, x, z, n], i) => {
      const wall = own(C.gray);
      const b = nome === 'jardim' ? grupo(cilindro(0.45, 0.04, wall, 0, 0, 0, 24), arvore(0.7), em(arvore(0.55), 0.3, 0.2)) : casa(0.62, 0.42 + (i % 3) * 0.12, 0.55, wall, C.dark, 0.36);
      b.userData.tinta = wall;
      S.p('l' + i, b, '', [[0, { x, y: 0, z, s: 1, c: C.gray }]].concat(n < 9 ? [[n, { c: C.apricot }]] : []));
      if (n < 9) S.nome(nome, [x, 0.95, z], 0, n); else S.nome(nome + ': fora do alcance', [x, 0.95, z], 0, 2, 99, 'fora');
    });
    const disc = mesh(new T.CylinderGeometry(1, 1, 0.02, 64), own(C.orange, { transparent: true, opacity: 0.16, depthWrite: false }), 0, 0.04, 0);
    disc.castShadow = disc.receiveShadow = false;
    const ring = mesh(new T.TorusGeometry(1, 0.022, 8, 96), clay(C.orange)); ring.rotation.x = Math.PI / 2; ring.position.y = 0.06; ring.castShadow = false;
    S.p('circulo', grupo(disc, ring), '', [[0, at(0, 0, 0)], [1, at(0, 0, RA)], [2, at(0, 0, RB)]]);
    S.p('ana', peao(C.apricot, C.white), 'anda', [[0, at(0.5, 0.75, 0.55)], [1, at(1.3, 1.25, 0.55)], [2, at(3.9, 2.5, 0.55)]]);
    S.nome('a casa da Ana', [0, 1.25, 0], 0, 0, 0);
    S.nome('a pé (5 km/h): 15 minutos são 1,25 km · 6 de 14 ao alcance', [0, 0.1, RA + 0.25], 0, 1, 1, 'sim');
    S.nome('de bicicleta (15 km/h): 3,75 km · 12 de 14 ao alcance', [0, 0.1, RB - 0.7], 0, 2, 99, 'sim');
    S.faixa('<b>Cidade dos 15 minutos</b> = trabalho, compras, saúde, escola e lazer a 15 minutos a pé ou de bicicleta. Ideia do urbanista Carlos Moreno (2016), adotada em Paris a partir de 2020.', 3);
    S.pergunta('O teu bairro passa no teste dos 15 minutos? O que teria de mudar?', 4);
    S.E.slice(-4, -2).forEach(e => { e.anc = 'b'; });
    const longe = { from: [0, 17.5, 17.5], at: [0, 0, -1.3] };
    S.cam = [{ from: [0, 8, 10.5], at: [0, 0.2, 0.2] }, { from: [0, 8.6, 10.5], at: [0, 0.2, 0.5] }, longe, longe, longe];
    return S;
  };

  /* Urbano ou rural: a village on the left, a city on the right, four criteria, and what lies in between. */
  CENAS.urbano = function () {
    const S = nova(6);
    S.fixo(chao(18, 10));
    S.fixo(bloco(6.2, 0.03, 9.4, C.grass, -5.6, 0), bloco(6.2, 0.03, 9.4, C.street, 5.6, 0));
    // the village
    [[-7.0, -2.6], [-5.2, -1.2], [-7.4, 0.4], [-4.0, -3.2]].forEach(([x, z], i) => S.fixo(em(casa(0.85, 0.55, 0.7, i % 2 ? C.cream : C.white, C.terra), x, z)));
    S.fixo(em(campo(2.8, 2.2), -6.6, 3.2), em(campo(1.6, 1.8), -3.7, 2.6));
    [[-8.2, -3.8], [-5.9, -3.6], [-3.2, -0.6], [-8.1, 1.7], [-4.6, 0.4], [-3.0, -4.0]].forEach(([x, z], i) => S.fixo(em(arvore(0.9 + (i % 3) * 0.15), x, z)));
    // the city
    const H = [2.2, 3.1, 1.8, 2.7, 3.5, 2.3, 1.7, 2.9, 2.1];
    for (let i = 0; i < 9; i++) S.fixo(em(predio(1.25, H[i], 1.25, i % 3 === 1 ? C.sky : (i % 3 ? C.cream : C.peach)), 3.7 + (i % 3) * 1.8, -3.6 + Math.floor(i / 3) * 1.75));
    S.p('lojas', grupo(bloco(1.35, 0.08, 0.4, C.orange, 3.7, 0.72, 0.62), bloco(1.35, 0.08, 0.4, C.blue, 5.5, 0.72, 0.62), bloco(1.35, 0.08, 0.4, C.orange, 7.3, 0.72, 0.62)), '', [[0, at(0, 0, 0)], [2, at(0, 0, 1)]]);
    S.p('trator', grupo(bloco(0.6, 0.3, 0.36, C.red, 0, 0, 0.1), bloco(0.26, 0.26, 0.3, C.navy, -0.14, 0, 0.4)), 'roda', [[0, at(-7.7, 3.2, 0)], [2, at(-7.7, 3.2, 1)]], 1.1);
    // people: few in the village, many in the city
    const VILA = [[-6.2, -1.4], [-4.6, -2.2], [-6.6, 1.0]], RODA = [[-5.9, 0.6], [-5.0, 0.6], [-5.45, 1.35]];
    VILA.forEach(([x, z], i) => S.p('v' + i, peao(C.green), 'anda', [[0, at(x, z, 0)], [1, at(x, z, 0.62)], [4, at(RODA[i][0], RODA[i][1], 0.62)]]));
    const cid = [];
    for (let i = 0; i < 14; i++) {
      const x = 3.2 + (i % 7) * 0.75, z = 2.5 + Math.floor(i / 7) * 1.0 + (i % 2) * 0.25;
      cid.push([x, z]);
      S.p('c' + i, peao(i % 3 ? C.navy : C.blue), 'anda', [[0, at(x, z, 0)], [1, at(x, z, 0.5)]]);
    }
    // what lies in between: the suburb
    const meio = grupo();
    [[-1.7, -2.4], [-0.3, -3.0], [1.2, -2.2], [-1.2, -0.4], [0.5, -0.8], [1.6, 0.6], [-0.4, 1.4]].forEach(([x, z], i) => meio.add(em(i % 3 === 2 ? predio(0.9, 1.3, 0.9, C.peach) : casa(0.8, 0.5, 0.65, C.cream, C.terra), x, z)));
    meio.add(em(arvore(0.9), 0.9, 2.6), em(arvore(0.8), -1.8, 2.2));
    S.p('meio', meio, '', [[0, at(0, 0, 0)], [5, at(0, 0, 1)]]);
    // build 2: the tractor works the field; build 4: the city hurries, the village talks
    const ida = {}, volta = {};
    cid.forEach(([x, z], i) => { ida['c' + i] = { x: x + (i % 2 ? 1.1 : -1.1) }; volta['c' + i] = { x: x + (i % 2 ? -0.6 : 0.6) }; });
    S.ciclo = (t, step) => {
      const o = {};
      if (step >= 2) o.trator = { x: (t % 9000) < 4500 ? -5.5 : -7.7 };
      if (step >= 4) Object.assign(o, (t % 3200) < 1600 ? ida : volta);
      return o;
    };
    S.fala = [[], [], [], [], ['v0', 'v1', 'v2'], [], []];
    S.nome('aldeia', [-5.6, 0.1, 4.9], 0, 0, 4, 'forte');
    S.nome('cidade', [5.6, 0.1, 4.9], 0, 0, 4, 'forte');
    const PAR = [['Densidade', 'quantas pessoas por quilómetro quadrado', 'poucas pessoas', 'muitas pessoas'], ['Atividades', 'em que se trabalha', 'agricultura', 'serviços e comércio'],
      ['Paisagem', 'o que se vê', 'campos, árvores, casas soltas', 'prédios, ruas, asfalto'], ['Modo de vida', 'como se vive', 'todos se conhecem', 'anonimato e pressa']];
    PAR.forEach(([t, sub, a, b], i) => {
      S.faixa('<b>' + (i + 1) + ' · ' + t + '</b> ' + sub, i + 1);
      S.nome(a, [-5.6, 2.3, -1.0], 0, i + 1, i + 1, 'sim');
      S.nome(b, [5.6, 4.3, -1.0], 0, i + 1, i + 1, 'sim');
    });
    S.faixa('O Instituto Nacional de Estatística classifica as freguesias em <b>predominantemente urbanas</b>, <b>mediamente urbanas</b> e <b>predominantemente rurais</b>. A fronteira não é uma linha: é uma gradação.', 5);
    S.nome('predominantemente rural', [-5.6, 0.1, 4.9], 0, 5, 99, 'forte');
    S.nome('mediamente urbana', [0, 0.1, 4.9], 0, 5, 99, 'forte');
    S.nome('predominantemente urbana', [5.6, 0.1, 4.9], 0, 5, 99, 'forte');
    S.pergunta('A tua terra é urbana, rural ou fica no meio? Porquê?', 6);
    const larga = { from: [0, 11.5, 19], at: [0, 0.9, 0.3] };
    S.cam = [larga, larga, larga, { from: [0, 6.5, 20], at: [0, 1.5, 0] }, larga, larga, larga];
    return S;
  };

  /* Movimentos pendulares: every day, cars and a bus go into the centre and come back. */
  CENAS.pendular = function () {
    const S = nova(5);
    S.fixo(chao(19, 11.5));
    S.fixo(bloco(7.6, 0.05, 10.9, C.bl, 5.4, 0), bloco(10.6, 0.05, 5.3, 0xe9ecd9, -4.0, -2.8), bloco(10.6, 0.05, 5.3, 0xdfe6cf, -4.0, 2.8));
    const H = [2.6, 3.4, 2.1, 3.0, 2.4, 3.6, 1.9, 2.8];
    for (let i = 0; i < 8; i++) S.fixo(em(predio(1.2, H[i], 1.2, i % 3 === 1 ? C.sky : (i % 3 ? C.cream : C.peach)), 3.9 + (i % 4) * 1.5, -3.0 + Math.floor(i / 4) * 1.8));
    const BAIRROS = { a: [[-7.4, -4.0], [-6.0, -3.2], [-7.2, -2.2], [-5.4, -4.4]], b: [[-7.0, 2.4], [-5.6, 3.6], [-7.4, 4.2], [-5.2, 2.0]], c: [[-1.6, 3.2], [-0.4, 4.2], [-2.6, 4.4]] };
    for (const k in BAIRROS) BAIRROS[k].forEach(([x, z], i) => S.fixo(em(casa(0.8, 0.5, 0.65, i % 2 ? C.cream : C.white, C.terra), x, z)));
    S.fixo(em(arvore(1), -3.6, -1.0), em(arvore(1.1), -8.4, 0.2), em(arvore(0.9), -2.4, 1.2), em(arvore(1), 0.2, -4.2));
    // each vehicle: home (next to a house) and work (parked in front of the centre)
    const casaDe = {}, trabalho = {};
    const add = (name, obj, home, work, vel) => { casaDe[name] = { x: home[0], z: home[1] }; trabalho[name] = { x: work[0], z: work[1] }; S.p(name, obj, 'roda', [[0, at(home[0], home[1])], [1, at(work[0], work[1])], [2, at(home[0], home[1])]], vel); };
    const CORES = [C.orange, C.apricot, C.navy, C.red, C.cream, C.blue, C.orange, C.navy];
    [['a0', [-6.6, -3.9], [3.4, 1.1]], ['a1', [-5.2, -2.6], [4.5, 1.1]], ['a2', [-6.4, -1.6], [5.6, 1.1]], ['b0', [-6.2, 2.9], [3.4, 2.0]], ['b1', [-4.8, 4.1], [4.5, 2.0]],
      ['c0', [-0.8, 2.6], [5.6, 2.0]], ['c1', [0.4, 3.6], [6.7, 2.0]]].forEach(([n, h, w], i) => add(n, carro(CORES[i]), h, w, 4.4));
    add('bus', autocarro(), [-6.4, 1.2], [6.8, 3.2], 1.9);         // the bus takes 43,5 / 18,8 times as long as a car
    S.p('ape', peao(C.green), 'anda', [[0, at(7.6, 4.4, 0.55)], [1, at(4.2, 4.4, 0.55)], [2, at(7.6, 4.4, 0.55)]]);
    casaDe.ape = { x: 7.6, z: 4.4 }; trabalho.ape = { x: 4.2, z: 4.4 };
    S.ciclo = (t, step) => step >= 3 ? ((t % 12000) < 6000 ? trabalho : casaDe) : null;
    S.faixa('<b>Movimentos pendulares</b> = deslocações diárias: casa → trabalho ou escola → e regresso', 0, 2);
    S.nome('manhã: para dentro', [5.0, 1.2, 1.5], 0, 1, 1, 'sim');
    S.nome('fim do dia: para fora', [-4.0, 1.6, 0], 0, 2, 2, 'sim');
    S.nome('concelho onde moro', [-4.0, 0.1, 5.2], 0, 3, 3, 'forte');
    S.nome('concelho onde trabalho', [5.4, 0.1, 5.2], 0, 3, 3, 'forte');
    S.et('<b>34,1%</b>trabalhava num concelho diferente daquele onde morava', 'm3-num', [1.5, 2.6, -0.6], 0, 3, 3);
    S.et('<b>72,6%</b>ia trabalhar de automóvel', 'm3-num', [-2.0, 2.4, -0.6], 0, 4, 4);
    S.et('<b>12,7%</b>ia a pé', 'm3-num', 'ape', 1.6, 4, 4);
    S.nome('de carro: 18,8 minutos', 'a1', 0.75, 5, 5, 'forte');
    S.nome('de transporte coletivo: 43,5 minutos', 'bus', 0.95, 5, 5, 'sim');
    S.faixa('Tempo médio da viagem de casa ao trabalho (Censos 2021)', 5);
    const larga = { from: [0, 13, 16.5], at: [0, 0.4, 0.5] };
    S.cam = [larga, larga, larga, larga, larga, { from: [0, 10.5, 15.5], at: [0, 0.6, 1.0] }];
    return S;
  };

  /* ======================================================================
     3 · AS INSTITUIÇÕES
     ====================================================================== */

  /* O Plano Diretor Municipal: the concelho as a board whose tiles get a use, then restrictions, then a text. */
  CENAS.pdm = function () {
    const S = nova(4);
    S.fixo(chao(18, 13.4), bloco(12.2, 0.06, 0.9, C.water, 0, 3.3));
    const USO = { h: [0xf3c9a5, 'habitação'], i: [0xb9c1c8, 'indústria'], v: [0xa9c79a, 'espaços verdes'], a: [0xe3d98f, 'agrícola'], e: [0x9fc3df, 'equipamentos'] };
    const MAPA = ['aavhii', 'ahhhei', 'aahheh', 'vvvvvv'];              // back row first
    const tx = c => (c - 2.5) * 2, tz = r => (r - 1.5) * 2 - 1.2;
    const props = { h: grupo(), i: grupo(), v: grupo(), a: grupo(), e: grupo() }, first = {};
    MAPA.forEach((row, r) => row.split('').forEach((u, c) => {
      const m = own(C.bare), x = tx(c), z = tz(r);
      const tile = bloco(1.94, 0.12, 1.94, m); tile.userData.tinta = m;
      S.p('t' + r + c, tile, '', [[0, { x, y: 0, z, s: 1, c: C.bare }], [1, { c: USO[u][0] }]]);
      if (!first[u] || (u === 'h' && r === 1 && c === 2)) first[u] = [x, z];
      const g = props[u];
      if (u === 'h') g.add(em(casa(0.6, 0.4, 0.5, C.cream, C.terra), x - 0.4, z - 0.3, 0.12), em(casa(0.6, 0.4, 0.5, C.white, C.terra), x + 0.4, z + 0.4, 0.12));
      if (u === 'i') g.add(em(fabrica(), x, z, 0.12));
      if (u === 'v') g.add(em(arvore(0.8), x - 0.5, z - 0.2, 0.12), em(arvore(0.95), x + 0.35, z + 0.3, 0.12));
      if (u === 'a') g.add(em(campo(1.6, 1.6), x, z, 0.12));
      if (u === 'e') g.add(em(grupo(bloco(1.2, 0.5, 0.8, C.white), bloco(1.26, 0.07, 0.86, C.blue, 0, 0, 0.5), cilindro(0.02, 0.5, C.navy, 0.45, 0, 0.5, 6), bloco(0.24, 0.15, 0.02, C.orange, 0.57, 0, 0.85)), x, z, 0.12));
    }));
    for (const u in props) S.p('p' + u, props[u], '', [[0, at(0, 0, 0)], [1, at(0, 0, 1)]]);
    for (const u in USO) S.nome(USO[u][1], [first[u][0], 1.25, first[u][1]], 0, 1, 1);
    // the restrictions: red plates over what cannot be built on, a church, a power line
    const proib = () => own(C.red, { transparent: true, opacity: 0.5, depthWrite: false });
    const placa = (w, d) => { const m = bloco(w, 0.05, d, proib()); m.castShadow = false; return m; };
    const cond = grupo(em(placa(11.94, 1.94), 0, tz(3), 0.3), em(placa(3.94, 1.94), tx(0.5), tz(0), 0.3), em(placa(1.94, 3.94), tx(0), tz(1.5), 0.3));
    const ring = mesh(new T.TorusGeometry(0.85, 0.05, 8, 48), clay(C.red)); ring.rotation.x = Math.PI / 2; ring.position.set(tx(3), 0.3, tz(1));
    cond.add(ring, em(grupo(bloco(0.5, 0.5, 0.75, C.white), bloco(0.3, 0.95, 0.3, C.white, 0, 0.42), mesh(new T.ConeGeometry(0.24, 0.35, 4), clay(C.terra), 0, 1.12, 0.42)), tx(3), tz(1), 0.12));
    for (const x of [-5.4, -1.8, 1.8, 5.4]) cond.add(cilindro(0.04, 1.5, C.navy, x, tz(0) - 1.35, 0.12, 8), bloco(0.6, 0.04, 0.04, C.navy, x, tz(0) - 1.35, 1.5));
    cond.add(bloco(10.8, 0.02, 0.02, C.navy, 0, tz(0) - 1.35, 1.6), em(placa(11.94, 0.3), 0, tz(0) - 1.35, 0.16));
    S.p('cond', cond, '', [[0, at(0, 0, 0)], [2, at(0, 0, 1)]]);
    S.nome('Reserva Ecológica: leitos de cheia', [0, 0.5, tz(3)], 0, 2, 2, 'sim');
    S.nome('Reserva Agrícola: os melhores solos', [tx(0.5), 0.9, tz(0.6)], 0, 2, 2, 'sim');
    S.nome('património', [tx(3), 1.75, tz(1)], 0, 2, 2, 'sim');
    S.nome('linha elétrica', [3.6, 2.0, tz(0) - 1.35], 0, 2, 2, 'sim');
    // the text: a book, and a factory that is not allowed to land among the houses
    S.p('livro', grupo(bloco(1.0, 0.06, 1.3, C.navy), bloco(0.92, 0.26, 1.22, C.white, 0.05, 0, 0.06), bloco(1.0, 0.06, 1.3, C.navy, 0, 0, 0.32), bloco(0.1, 0.34, 1.3, C.navy, -0.45, 0, 0.03), bloco(0.14, 0.02, 0.5, C.orange, 0.2, 0.5, 0.38)), '', [[0, at(-7.6, -0.6, 0, 4)], [3, at(-7.6, -0.6, 1.5, 0)], [4, at(-7.6, -0.6, 0, 0)]]);
    S.p('intrusa', fabrica(), '', [[0, { x: tx(2), y: 5, z: tz(1), s: 0, rz: 0 }], [3, { y: 1.5, s: 1, rz: 0.18 }], [4, { y: 5, s: 0 }]]);
    S.nome('✘ aqui não: é zona de habitação', 'intrusa', 1.5, 3, 3, 'sim');
    S.nome('o regulamento', 'livro', 0.7, 3, 3, 'forte');
    S.faixa('Como se faz o plano, com as suas três peças: quatro etapas', 4, 4, 'titulo');
    // how it is made: four stations at the front, and the plan travelling along them
    const X4 = [-5.7, -1.9, 1.9, 5.7], Z4 = 5.4;
    const camaraM = edificioPublico(); camaraM.scale.setScalar(0.62);
    const povo = grupo(); [[-0.5, 0.2], [0, -0.3], [0.5, 0.2], [-0.25, 0.7], [0.3, 0.75]].forEach(([x, z], i) => { const p = peao(i % 2 ? C.navy : C.green); p.scale.setScalar(0.5); povo.add(em(p, x, z)); });
    const assembleia = grupo(bloco(0.5, 0.5, 0.3, C.navy, 0, -0.5));
    for (let k = 0; k < 5; k++) { const a = Math.PI * (0.15 + 0.175 * k); assembleia.add(bloco(0.3, 0.3, 0.3, C.apricot, Math.cos(a) * 0.95, Math.sin(a) * 0.95 - 0.3)); }
    const diario = folha(0.95, 1.3, C.navy); diario.rotation.x = -0.25;
    S.p('etapas', grupo(em(camaraM, X4[0], Z4 - 0.3), em(povo, X4[1], Z4 - 0.4), em(assembleia, X4[2], Z4), em(diario, X4[3], Z4 - 0.3)), '', [[0, at(0, 0, 0)], [4, at(0, 0, 1)]]);
    const mini = grupo(bloco(0.8, 0.06, 0.6, C.white));
    [0xf3c9a5, 0xa9c79a, 0xe3d98f, 0x9fc3df].forEach((c, k) => mini.add(bloco(0.34, 0.07, 0.24, c, -0.19 + (k % 2) * 0.38, -0.13 + Math.floor(k / 2) * 0.27)));
    S.p('plano', mini, 'voa', [[0, at(X4[0], Z4 + 0.9, 0, 0.9)], [4, at(X4[0], Z4 + 0.9, 1.1, 0.9)]]);
    const paragem = X4.map(x => ({ x }));
    S.ciclo = (t, step) => step >= 4 ? { plano: paragem[Math.floor((t % 10000) / 2500)] } : null;
    ['1 · a câmara<br>elabora', '2 · discussão pública:<br>todos podem opinar', '3 · a assembleia<br>municipal aprova', '4 · o Diário da<br>República publica'].forEach((t, k) => S.nome(t, [X4[k], 1.95, Z4], 0, 4, 4, k === 1 ? 'sim' : 'forte'));
    S.faixa('<b>Plano Diretor Municipal</b> = a estratégia de desenvolvimento do concelho e as regras de uso de todo o seu território. Tem <b>três peças</b>: duas plantas e um regulamento.', 0);
    S.faixa('Peça 1 de 3 · <b>Planta de ordenamento</b> · o mapa dos usos: habitação, indústria, espaços verdes, agrícola, equipamentos', 1);
    S.faixa('Peça 2 de 3 · <b>Planta de condicionantes</b> · o mapa das proibições: reservas agrícola e ecológica, património, linhas elétricas, estradas', 2);
    S.faixa('Peça 3 de 3 · <b>Regulamento</b> · o texto: artigos com o que se pode e não pode fazer em cada zona', 3);
    const cima = { from: [0, 14.5, 12.6], at: [0, 0, -2.7] };
    S.cam = [cima, cima, { from: [0, 13, 13.6], at: [0, 0.3, -2.6] }, { from: [-1.6, 12, 14.2], at: [-1.2, 0.6, -2.0] }, { from: [0, 8.5, 20], at: [0, 1.0, 3.0] }];
    return S;
  };

  /* A pirâmide das normas: each new layer comes in underneath and lifts the ones above. */
  CENAS.piramide = function () {
    const S = nova(7);
    S.fixo(chao(19, 9));
    const N = [['Constituição', 'a lei fundamental · Assembleia da República', C.orange], ['Lei · Decreto-Lei', 'Assembleia da República · Governo', C.apricot],
      ['Decreto regulamentar', 'Governo · pormenoriza leis e decretos-leis', C.peach], ['Portaria', 'um ou mais ministros, em nome do Governo', C.sky],
      ['Despacho', 'um membro do Governo ou um dirigente · decisões concretas', C.cream]];
    const HL = 0.95, W = i => 2.4 + i * 1.5, D = i => W(i) * 0.6;
    N.forEach(([nome, quem, cor], i) => {
      const script = [[0, at(0, 0, 0)]];
      for (let s = i + 1; s <= 5; s++) script.push([s, at(0, 0, 1, (s - 1 - i) * HL)]);
      S.p('n' + i, bloco(W(i), HL, D(i), cor), '', script);
      S.E.push({ html: nome, cls: 'm3-nome ' + (i ? '' : 'forte') + ' grande', alvo: 'n' + i, y: 0, de: i + 1, ate: 99, anc: 'c', o: [0, -0.12, D(i) / 2 + 0.05] });
      S.E.push({ html: quem, cls: 'm3-quem', alvo: 'n' + i, y: 0, de: i + 1, ate: 5, anc: 'e', o: [W(i) / 2 + 0.25, 0.1, D(i) / 2] });
    });
    // a rule from below that contradicts one above falls off
    S.p('rebelde', bloco(0.7, 0.7, 0.7, C.red), '', [[0, { x: -3.85, y: HL, z: 0.9, s: 0, rz: 0 }], [6, { s: 1 }], [7, { s: 0 }]]);
    S.pergunta('Quem manda mais: um despacho, uma lei ou a Constituição?', 0);
    const cai = { x: -6.3, y: 0, rz: 1.25 }, sobe = { x: -3.85, y: HL, rz: 0 };
    S.ciclo = (t, step) => step === 6 ? { rebelde: (t % 6000) < 3200 ? sobe : cai } : null;
    S.nome('✘ contraria uma norma de cima: é ilegal', 'rebelde', 1.2, 6, 6, 'sim');
    S.faixa('Uma norma de baixo <b>não pode contrariar</b> uma norma de cima. Se contrariar, é ilegal (ou inconstitucional).', 6);
    const cm = edificioPublico(); cm.scale.setScalar(0.8);
    S.p('camara', cm, '', [[0, at(-7.6, 1.8, 0)], [7, at(-7.6, 1.8, 1)]]);
    S.p('regmun', bloco(0.7, 0.5, 0.7, C.blue), '', [[0, at(-5.9, 2.6, 0)], [7, at(-5.9, 2.6, 1)]]);
    S.nome('a câmara municipal', 'camara', 2.75, 7, 7);
    S.nome('regulamento municipal', 'regmun', 0.75, 7, 7, 'forte');
    S.faixa('As câmaras municipais também fazem <b>regulamentos municipais</b> (por exemplo, sobre o alojamento local), que têm de respeitar as leis.', 7);
    for (let s = 0; s <= 7; s++) { const k = Math.min(s, 5); S.cam[s] = { from: [1.2 + (s > 5 ? -1.6 : 0), 4.6 + k * 0.55, 12.5 + k * 1.25], at: [1.5 + (s > 5 ? -1.9 : 0), 0.5 + k * 0.42, 0] }; }
    return S;
  };

  /* Como fala o Estado connosco: to everyone (three ways), then with you (three ways). */
  CENAS.estado = function () {
    const S = nova(7);
    S.fixo(chao(18, 11.5), bloco(18, 0.03, 1.4, C.street, 0, 1.0));
    const ed = edificioPublico(); ed.scale.setScalar(1.3);
    S.fixo(em(ed, 0, -3.3), em(casa(1.5, 0.9, 1.2, C.cream, C.orange), -6.2, 3.2), em(arvore(1.1), -7.8, -2.6), em(arvore(1), 7.6, -3.8), em(arvore(1.2), -4.4, -3.6), em(arvore(0.9), 7.9, 4.4));
    S.nome('o Estado', [0, 0.3, -1.75], 0, 0, 99, 'forte grande');
    S.E[S.E.length - 1].anc = 'b';
    S.nome('a casa da Ana', [-6.2, 1.9, 3.2], 0, 0, 0);
    const pop = (name, obj, x, z, n) => S.p(name, obj, '', [[0, at(x, z, 0)], [n, at(x, z, 1)]]);
    const diario = folha(1.2, 1.6, C.navy); diario.rotation.x = -0.2;
    pop('diario', grupo(diario, bloco(1.3, 0.1, 0.5, C.dark, 0, 0.1)), 3.6, -1.9, 1);
    pop('edital', grupo(bloco(0.08, 1.2, 0.08, C.trunk, -0.55, 0), bloco(0.08, 1.2, 0.08, C.trunk, 0.55, 0), bloco(1.3, 0.85, 0.07, C.navy, 0, 0, 0.5), bloco(0.42, 0.56, 0.08, C.white, -0.3, 0.02, 0.64), bloco(0.42, 0.56, 0.08, C.white, 0.3, 0.02, 0.64)), -3.3, -1.2, 2);
    const sinal = grupo(cilindro(0.035, 1.3, C.dark, 0, 0, 0, 8), mesh(new T.CylinderGeometry(0.32, 0.32, 0.05, 32), clay(C.red), 0, 1.35, 0).rotateX(Math.PI / 2), mesh(new T.CylinderGeometry(0.22, 0.22, 0.06, 32), clay(C.white), 0, 1.35, 0).rotateX(Math.PI / 2));
    const obra = grupo(bloco(0.06, 1.0, 0.06, C.trunk, -0.4, 0), bloco(0.06, 1.0, 0.06, C.trunk, 0.4, 0), bloco(1.0, 0.65, 0.06, C.white, 0, 0, 0.5), bloco(1.0, 0.14, 0.07, C.orange, 0, 0, 1.01), bloco(0.7, 0.05, 0.07, C.gray, 0, 0, 0.82), bloco(0.7, 0.05, 0.07, C.gray, 0, 0, 0.66));
    pop('sinais', grupo(em(sinal, -0.9, 0), em(obra, 0.7, 0.9), bloco(1.6, 0.5, 1.1, C.peach, 1.2, -0.6), bloco(1.66, 0.06, 1.16, C.dark, 1.2, -0.6, 0.5)), 5.4, 2.6, 3);
    S.p('notif', envelope(C.navy), 'voa', [[0, at(0, -2.2, 0, 2.0)], [4, at(-6.2, 3.9, 1.3, 1.5)]]);
    S.p('ana', peao(C.apricot, C.white), 'anda', [[0, at(-4.8, 3.9, 0.8)], [5, at(-0.9, -0.5, 0.8)], [6, at(4.6, -0.2, 0.8)], [7, at(-4.8, 3.9, 0.8)]]);
    [[0.3, -0.2, C.navy], [1.3, -0.6, C.green], [-2.0, -0.2, C.blue]].forEach(([x, z, c], i) => S.p('v' + i, peao(c), 'anda', [[0, at(8.4 - i, 5.2, 0)], [5, at(x, z, 0.7)], [6, at(8.4 - i, 5.2, 0)]]));
    const loja = grupo(bloco(1.9, 1.0, 1.3, C.sky), bloco(2.0, 0.08, 1.4, C.dark, 0, 0, 1.0), bloco(1.9, 0.22, 0.06, C.navy, 0, 0.68, 0.72), bloco(0.45, 0.7, 0.04, C.navy, -0.45, 0.66), bloco(0.7, 0.4, 0.04, C.bl, 0.4, 0.66, 0.25));
    pop('balcao', loja, 5.2, -1.6, 6);
    S.fala = [[], [], [], [], ['ana'], ['ana', 'v0', 'v1', 'v2'], ['ana'], []];
    S.faixa('O Estado <b>fala a todos</b>', 1, 3, 'titulo');
    S.faixa('O Estado <b>fala contigo, e ouve-te</b>', 4, 6, 'titulo');
    S.def('Diário da República', '', 'Onde as leis são publicadas. Só valem depois de lá estarem. Gratuito, na Internet.', [4.6, 1.4, -1.9], 0, 1, 1, 'e');
    S.def('Edital e aviso', 'aviso oficial, tornado público para que todos possam saber', 'Afixados na câmara e na junta, e nos seus sítios na Internet. Obras, cortes de rua, concursos, consultas.', [-4.3, 1.2, -1.2], 0, 2, 2, 'o');
    S.def('Sinais e placas no local', '', 'O sinal de trânsito, a placa da obra com o número do alvará.', [3.9, 1.6, 2.6], 0, 3, 3, 'o');
    S.def('Notificação', '', 'Carta ou mensagem com o teu nome e um prazo para responder. Não é para guardar na gaveta.', [-5.0, 2.0, 3.2], 0, 4, 4, 'e');
    S.def('Consulta pública', 'o Estado pergunta antes de decidir', 'Há portais próprios: ConsultaLEX (leis do Governo), Participa.pt (ambiente).', [2.5, 1.8, -0.6], 0, 5, 5, 'e');
    S.def('Portal gov.pt e balcões', '', 'Pedir, pagar, marcar, reclamar. Loja de Cidadão, Espaço Cidadão, junta de freguesia.', [6.5, 1.3, -1.6], 0, 6, 6, 'e');
    ['Diário da República', 'edital', 'sinal e placa da obra', 'notificação', 'consulta pública', 'balcão'].forEach((t, k) => {
      const alvo = ['diario', 'edital', 'sinais', 'notif', [0.2, 0.1, 0.7], 'balcao'][k], y = [1.95, 1.5, 1.85, 0.4, 0, 1.3][k];
      S.nome(t, alvo, y, 7, 7, k < 3 ? '' : 'sim');
    });
    S.pergunta('Qual foi a última vez que o Estado falou contigo? Por que meio? Percebeste à primeira?', 7);
    const larga = { from: [0, 11.5, 16.5], at: [0, 1.0, 0.2] };
    S.cam = [larga, { from: [3.2, 7.5, 12.5], at: [4.0, 1.3, -1.6] }, { from: [-3.0, 7.5, 12.5], at: [-4.2, 1.2, -1.0] }, { from: [3.6, 7.5, 13.5], at: [3.2, 1.0, 1.8] },
      { from: [-3.2, 9, 14.5], at: [-3.0, 1.0, 0.6] }, { from: [1.2, 7.5, 12.5], at: [1.6, 1.3, -1.2] }, { from: [6.4, 7.5, 12.5], at: [6.0, 1.1, -1.0] }, larga];
    return S;
  };

  /* ======================================================================
     4 · O MUNDO
     ====================================================================== */

  /* Migrar, emigrar, imigrar: two countries and a border; people who move, leave, arrive, flee. */
  CENAS.migrar = function () {
    const S = nova(5);
    S.fixo(chao(19.4, 11.6, C.water));
    S.fixo(bloco(10.6, 0.14, 10.6, 0xe6e9d6, -3.9, 0), bloco(6.6, 0.14, 7.4, C.bl, 5.9, 1.6), bloco(4.2, 0.14, 2.2, 0xd9c2bb, 7.1, -4.2));
    const Y = 0.14;
    for (let k = 0; k < 8; k++) S.fixo(bloco(0.14, 0.6, 0.14, k % 2 ? C.white : C.orange, 2.0, -1.6 + k * 0.95, Y));
    S.fixo(bloco(0.06, 0.06, 6.9, C.navy, 2.0, 1.7, Y + 0.45));
    // Portugal: a village at the back, a city at the front, two houses
    [[-7.6, -3.8], [-6.2, -4.3], [-7.0, -2.6], [-5.4, -3.0]].forEach(([x, z], i) => S.fixo(em(casa(0.8, 0.5, 0.65, i % 2 ? C.cream : C.white, C.terra), x, z, Y)));
    S.fixo(em(campo(2.2, 1.6), -3.4, -3.8, Y), em(arvore(1), -8.4, -1.6, Y), em(arvore(0.9), -4.6, -1.8, Y), em(arvore(1.1), -2.0, -2.4, Y));
    [[-2.6, 0.6, 1.5], [-1.2, 0.0, 2.0], [0.2, 0.8, 1.7], [-1.8, 2.0, 1.2], [-0.3, 2.3, 1.5]].forEach(([x, z, h], i) => S.fixo(em(predio(1.05, h, 1.05, i % 2 ? C.cream : C.peach), x, z, Y)));
    S.fixo(em(casa(0.9, 0.55, 0.7, C.cream, C.orange), -7.6, 2.4, Y), em(casa(0.9, 0.55, 0.7, C.white, C.orange), -4.6, 3.6, Y));
    // the other country, and a place at war
    [[5.0, 0.2, 2.4], [6.6, -0.6, 3.0], [7.6, 1.2, 2.0], [5.6, 2.2, 1.7]].forEach(([x, z, h], i) => S.fixo(em(predio(1.05, h, 1.05, i % 2 ? C.sky : C.white), x, z, Y)));
    S.fixo(em(casa(0.8, 0.5, 0.65, C.dark, C.slate), 7.9, -4.5, Y), em(casa(0.7, 0.35, 0.6, C.dark, C.slate), 6.3, -4.6, Y));
    const W = (x, z, s = 0.75) => at(x, z, s, Y);
    S.p('ana', peao(C.apricot, C.white), 'anda', [[0, W(-6.9, 3.2)], [1, W(-3.9, 4.3)]]);
    S.p('rui', peao(C.blue), 'anda', [[0, W(0.4, 4.0)], [2, W(4.4, 3.6)]]);
    S.p('amina', peao(C.green), 'anda', [[0, W(6.6, 4.4)], [3, W(-0.8, 4.6)]]);
    [[-6.8, -3.4, -3.3, 1.4], [-7.4, -1.9, -2.6, 2.9], [-6.0, -2.2, -1.2, 3.5], [-5.0, -3.9, -0.9, 1.3], [-4.4, -2.6, 0.9, 3.2], [-6.4, -1.4, -3.7, 0.4]].forEach(([x0, z0, x1, z1], i) =>
      S.p('e' + i, peao(i % 2 ? C.navy : 0x7a5c3c), 'anda', [[0, W(x0, z0, 0.5)], [4, W(x1, z1, 0.5)]]));
    S.p('ref', peao(C.cream, C.navy), 'anda', [[0, W(7.0, -3.7)], [5, W(0.4, 4.3)]]);
    S.fala = [[], ['ana'], ['rui'], ['amina', 'rui'], [], ['ref']];
    S.nome('Portugal', [-3.9, 0.2, 5.5], 0, 0, 99, 'forte');
    S.nome('outro país', [5.9, 0.2, 5.5], 0, 0, 99, 'forte');
    S.nome('aldeia', [-6.6, 1.4, -3.4], 0, 0);
    S.nome('cidade', [-1.2, 2.5, 0.2], 0, 0);
    S.nome('Ana', 'ana', 1.5, 1, 1);
    S.nome('Rui: emigrante', 'rui', 1.5, 2, 2, 'sim');
    S.nome('Rui: emigrante para Portugal, imigrante no outro país', 'rui', 1.5, 3, 3);
    S.nome('Amina: imigrante', 'amina', 1.5, 3, 3, 'sim');
    S.nome('guerra, perseguição', [7.1, 1.2, -4.4], 0, 5, 5, 'sim');
    S.nome('refugiado', 'ref', 1.5, 5, 5, 'sim');
    S.def('Migração', '', '= mudar de residência, de forma duradoura', [-6.6, 0.2, 0.9], 0, 1, 1);
    S.def('Emigração', '', '= sair do próprio país', [2.0, 1.4, -2.9], 0, 2, 2);
    S.def('Imigração', '', '= entrar noutro país, para lá viver', [2.0, 1.4, -2.9], 0, 3, 3);
    S.def('Êxodo rural', '', '= saída em massa do campo para a cidade', [-6.4, 0.2, 1.2], 0, 4, 4);
    S.def('Refugiado', '', 'Quem foge do seu país por perseguição, guerra ou violência e tem direito a proteção internacional (Convenção de Genebra, 1951).', [5.9, 0.2, 4.6], 0, 5, 5);
    S.faixa('Quatro palavras para quem muda de lugar', 0, 0, 'titulo');
    const larga = { from: [0, 12.5, 16.5], at: [0, 0.5, 0.3] };
    const mais = (x, z) => ({ from: [x * 0.8, 11.5, 15.2 + z], at: [x, 0.7, z] });
    S.cam = [larga, mais(-2.6, 1.0), mais(1.4, 0.8), mais(1.4, 0.8), mais(-2.4, 0.2), mais(1.8, -0.4)];
    return S;
  };

  /* Porque se parte: what pushes out of one place, what pulls to another, and what stands in between. */
  CENAS.partir = function () {
    const S = nova(4);
    S.fixo(bloco(20, 0.3, 12, C.water, 0, 0, -0.9), bloco(6.4, 0.9, 7, C.sage, -5.6, 0, -0.9), bloco(6.4, 0.9, 7, 0xd9e6c9, 5.6, 0, -0.9));
    S.fixo(em(casa(0.9, 0.55, 0.7, C.cream, C.terra), -7.6, 2.2), em(arvore(1), -3.6, -2.8), em(predio(1.1, 1.5, 1.1, C.cream), 7.7, 2.2), em(arvore(1), 3.6, -2.8));
    const CAUSA = { eco: C.orange, pol: C.navy, cul: C.blue };
    // repulsion: blocks that rise behind the person
    [['eco', 'sem emprego', -7.6, -1.9, 2.3], ['pol', 'guerra, perseguição', -6.3, -1.9, 1.6], ['cul', 'não poder estudar', -5.0, -1.9, 0.9]].forEach(([c, t, x, z, h], i) => {
      S.p('r' + i, bloco(0.95, h, 0.95, CAUSA[c]), '', [[0, at(x, z, 1, -h - 0.2)], [1, at(x, z, 1, 0)]]);
      S.nome(t, 'r' + i, h + 0.3, 1, 99);
    });
    // attraction: beacons at the destination
    [['eco', 'emprego e salários', 7.6, -1.9, 2.4], ['pol', 'liberdade', 6.3, -1.9, 1.7], ['cul', 'família, língua comum', 5.0, -1.9, 1.0]].forEach(([c, t, x, z, h], i) => {
      const b = grupo(cilindro(0.09, h, CAUSA[c], 0, 0, 0, 12), mesh(new T.SphereGeometry(0.32, 20, 14), clay(CAUSA[c]), 0, h + 0.2, 0));
      S.p('a' + i, b, '', [[0, at(x, z, 0)], [2, at(x, z, 1)]]);
      S.nome(t, 'a' + i, h + 0.75, 2, 99);
    });
    // obstacles: a wall in the water; in the last build one piece gives way and a plank crosses
    ['distância', 'custo da viagem', 'papéis', 'língua'].forEach((t, i) => {
      const z = -2.55 + i * 1.7;
      S.p('o' + i, bloco(0.7, 2.2, 1.6, C.dark), '', [[0, at(0, z, 1, -3.4)], [3, at(0, z, 1, -0.9)]].concat(i === 2 ? [[4, at(0, z, 1, -3.0)]] : []));
      S.nome(t, 'o' + i, 2.45, 3, i === 2 ? 3 : 99);
    });
    S.p('ponte', bloco(5.0, 0.12, 0.9, C.trunk), '', [[0, at(0, 0.85, 0, -0.1)], [4, at(0, 0.85, 1, -0.1)]]);
    S.p('rui', peao(C.apricot, C.white), 'anda', [[0, at(-5.4, 0.85, 0.85)], [1, at(-4.2, 0.85, 0.85)], [2, at(-3.0, 0.85, 0.85)], [4, at(4.0, 0.85, 0.85)]]);
    S.fala = [[], ['rui'], ['rui'], ['rui'], []];
    S.nome('lugar de origem', [-5.6, 0.1, 3.8], 0, 0, 99, 'forte');
    S.nome('lugar de destino', [5.6, 0.1, 3.8], 0, 0, 99, 'forte');
    S.def('Repulsão', '', 'o que empurra para fora do lugar de origem', [-6.3, 3.4, -1.9], 0, 1, 1);
    S.def('Atração', '', 'o que puxa para o lugar de destino', [6.3, 3.5, -1.9], 0, 2, 2);
    S.def('Obstáculos', '', 'o que fica no caminho', [0, 3.2, -2.4], 0, 3, 3);
    S.et('<i class="eco"></i>causas económicas <i class="pol"></i>causas políticas <i class="cul"></i>causas culturais e familiares', 'm3-faixa legenda', null, 0, 1, 3);
    S.E[S.E.length - 1].fx = [0.5, 0.97];
    S.faixa('Parte quem tem <b>razões mais fortes do que os obstáculos</b>. Modelo do demógrafo Everett Lee (1966): repulsão, atração e obstáculos intermédios.', 4);
    const larga = { from: [0, 10.5, 17], at: [0, 0.9, 0.2] };
    S.cam = [larga, { from: [-1.2, 10, 16.5], at: [-1.4, 1.2, 0] }, { from: [1.2, 10, 16.5], at: [1.4, 1.2, 0] }, { from: [0, 9.5, 16], at: [0, 1.1, 0] }, larga];
    return S;
  };

  /* O que é integrar: three ways of living together, on three platforms. */
  CENAS.integrar = function () {
    const S = nova(5);
    S.fixo(chao(19, 9.5));
    const X = [-5.8, 0, 5.8], Z = -0.6;
    X.forEach(x => S.fixo(cilindro(2.35, 0.2, C.cream, x, Z, 0, 64)));
    const Y = 0.2, W = (x, z, extra) => Object.assign({ x, y: Y, z, s: 0.72 }, extra);
    const fora = (x, k) => ({ x: x - 0.5 + k, y: 0, z: 3.4, s: 0.72 });
    // 1 · assimilação: who arrives becomes the same colour as who was there
    [[-1.1, -0.9], [0.2, -1.4], [1.2, -0.6], [-0.4, 0.2]].forEach(([dx, dz], i) => S.p('a' + i, peao(C.navy), 'anda', [[0, W(X[0] + dx, Z + dz)]]));
    [[-1.2, 0.7], [0.9, 0.8]].forEach(([dx, dz], k) => S.p('an' + k, peao(C.apricot), 'anda', [[0, Object.assign(fora(X[0], k), { c: C.apricot, h: C.apricot })], [1, W(X[0] + dx, Z + dz, { c: C.navy, h: C.navy })]]));
    // 2 · multiculturalismo: side by side, each keeps its own
    [[-1.3, -0.8], [-0.5, -1.4], [0.6, -1.0], [-0.2, 0.3]].forEach(([dx, dz], i) => S.p('b' + i, peao(C.navy), 'anda', [[0, W(X[1] + dx, Z + dz)], [2, W(X[1] - 1.5 + (i % 2) * 0.8, Z - 0.9 + Math.floor(i / 2) * 1.2)]]));
    [[0.9, -0.5], [1.4, 0.6]].forEach(([dx, dz], k) => S.p('bn' + k, peao(C.apricot), 'anda', [[0, fora(X[1], k)], [2, W(X[1] + dx, Z + dz)]]));
    S.p('linha', bloco(0.08, 0.3, 4.0, C.dark), '', [[0, at(X[1] + 0.25, Z, 0, Y)], [2, at(X[1] + 0.25, Z, 1, Y)]]);
    // 3 · interculturalidade: mixed, and each takes something from the other (the head changes colour)
    const roda = k => [X[2] + Math.cos(k * Math.PI / 3) * 1.35, Z + Math.sin(k * Math.PI / 3) * 1.35];
    [[-1.2, -0.9], [0.1, -1.4], [1.2, -0.7], [-0.3, 0.3]].forEach(([dx, dz], i) => { const r = roda([0, 2, 3, 5][i]); S.p('c' + i, peao(C.navy), 'anda', [[0, W(X[2] + dx, Z + dz, { h: C.navy })], [3, W(r[0], r[1], { h: C.apricot })]]); });
    [1, 4].forEach((k, n) => { const r = roda(k); S.p('cn' + n, peao(C.apricot), 'anda', [[0, Object.assign(fora(X[2], n), { h: C.apricot })], [3, W(r[0], r[1], { h: C.navy })]]); });
    S.fala = [[], [], [], ['c0', 'c1', 'c2', 'c3', 'cn0', 'cn1'], [], []];
    S.nome('quem já cá estava', [X[0], 2.0, Z - 0.9], 0, 0, 0, 'forte');
    S.nome('quem chega', [X[0], 1.4, 3.4], 0, 0, 0, 'sim');
    const M = [['Assimilação', 'quem chega abandona a sua cultura e adota a do país'], ['Multiculturalismo', 'cada comunidade mantém a sua cultura, lado a lado'], ['Interculturalidade', 'as culturas convivem, trocam e mudam-se umas às outras']];
    M.forEach(([t, txt], i) => {
      S.def(t, '', txt, [X[i], 2.7, Z - 1.2], 0, i + 1, i + 1);
      S.nome(t, [X[i], 0.1, Z + 2.9], 0, 4, 99, 'forte');
    });
    S.faixa('<b>Integração</b> = processo de duas vias: quem chega adapta-se, e a sociedade de acolhimento também', 4);
    S.pergunta('O que deve mudar quem chega? E o que deve mudar quem já cá estava?', 5);
    const larga = { from: [0, 9.5, 17], at: [0, 1.0, 0.6] };
    const perto = x => ({ from: [x * 0.92, 6.8, 11.5], at: [x * 0.92, 1.5, 0] });
    S.cam = [larga, perto(X[0]), perto(X[1]), perto(X[2]), larga, larga];
    return S;
  };

  /* ======================================================================
     ENGINE (no need to change below this line)
     ====================================================================== */
  const built = {};
  let cur = null, running = false, lastTime = 0, width = 1, height = 1;
  const eye = new T.Vector3(0, 12, 16), look = new T.Vector3(), point = new T.Vector3(), tmpColor = new T.Color();

  function stepOf(el) { let k = 0; while (el.classList.contains('ge' + (k + 1))) k++; return k; }

  /** Where every piece of a scene stands at a build (worked out once per build). */
  function goalsAt(S, step) {
    if (!S.goals[step]) {
      const all = {};
      for (const name in S.R) {
        const place = { x: 0, y: 0, z: 0, s: 1 };
        for (const [from, values] of S.R[name]) if (from <= step) Object.assign(place, values);
        all[name] = place;
      }
      S.goals[step] = all;
    }
    return S.goals[step];
  }

  function build(name) {
    if (built[name]) return built[name];
    const S = CENAS[name]();
    for (const e of S.E) {
      const el = document.createElement('div');
      el.className = 'm3-et ' + e.cls;
      el.innerHTML = e.html;
      el.hidden = true;
      layer.append(el);
      e.el = el; e.w = 0;
    }
    built[name] = S;
    return S;
  }

  /** Put every piece where the build says, at once (used when a slide is entered). */
  function snap(S, step) {
    const goals = goalsAt(S, step);
    for (const name in S.R) {
      const p = S.P[name], g = goals[name];
      p.position.set(g.x, g.y, g.z);
      p.userData.ground = g.y;
      p.scale.setScalar(Math.max(g.s, 0.001));
      p.visible = g.s > 0.02;
      if (g.ry != null) p.rotation.y = g.ry;
      if (g.rz != null) p.rotation.z = g.rz;
      if (g.c != null && p.userData.tinta) p.userData.tinta.color.setHex(g.c);
      if (g.h != null && p.userData.tintaH) p.userData.tintaH.color.setHex(g.h);
    }
  }

  function fit(el) {
    const palco = el.querySelector('.m3-palco');
    if (window.innerWidth <= 900) { palco.style.height = ''; return; }
    const fonte = el.querySelector('.source');
    const free = window.innerHeight - palco.getBoundingClientRect().top - (fonte ? fonte.offsetHeight + 10 : 0) - 86;
    palco.style.height = Math.max(320, Math.round(free)) + 'px';
  }
  function resize() {
    if (!cur) return;
    const palco = cur.el.querySelector('.m3-palco');
    width = palco.clientWidth || 1; height = palco.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    for (const e of cur.S.E) e.w = 0;                           // measure the labels again
  }
  const ro = new ResizeObserver(resize);

  function enter(el) {
    const palco = el.querySelector('.m3-palco');
    if (!palco || !CENAS[palco.dataset.cena]) return;
    for (const k in built) { built[k].g.visible = false; for (const e of built[k].E) e.el.hidden = true; }
    const S = build(palco.dataset.cena);
    S.g.visible = true;
    for (const e of S.E) e.el.hidden = false;
    cur = { el, S };
    palco.append(canvas, layer);
    fit(el);
    ro.disconnect(); ro.observe(palco);
    resize();
    const step = Math.min(stepOf(el), S.passos);
    snap(S, step);
    const shot = S.cam[Math.min(step, S.cam.length - 1)];
    look.set(...shot.at);
    eye.set(shot.at[0] + (shot.from[0] - shot.at[0]) * 1.25 - 3, shot.at[1] + (shot.from[1] - shot.at[1]) * 1.25, shot.at[2] + (shot.from[2] - shot.at[2]) * 1.25);   // start a little further away and glide in
    if (!running) { running = true; lastTime = performance.now(); requestAnimationFrame(frame); }
  }

  function frame(time) {
    if (!cur || !cur.el.classList.contains('current')) { running = false; return; }
    requestAnimationFrame(frame);
    const dt = Math.min((time - lastTime) / 1000 || 0.016, 0.05);
    lastTime = time;
    const S = cur.S, step = Math.min(stepOf(cur.el), S.passos);
    const ease = 1 - Math.exp(-dt * 3.4);
    const goals = goalsAt(S, step), over = S.ciclo ? S.ciclo(time, step) : null, speaking = S.fala[step] || [];

    for (const name in S.R) {
      const piece = S.P[name], base = goals[name], o = over && over[name], pos = piece.position, u = piece.userData;
      const gx = o && o.x != null ? o.x : base.x, gy = o && o.y != null ? o.y : base.y, gz = o && o.z != null ? o.z : base.z;
      const dx = gx - pos.x, dz = gz - pos.z, distance = Math.hypot(dx, dz);
      let lift = 0;
      if (u.tipo === 'anda' || u.tipo === 'roda') {
        const stride = Math.min(distance, (u.vel || 3.6) * dt);
        if (distance > 0.001) { pos.x += (dx / distance) * stride; pos.z += (dz / distance) * stride; }
        if (u.tipo === 'roda') { if (distance > 0.05) piece.rotation.y = Math.atan2(-dz, dx); }
        else if (distance > 0.05) lift = Math.abs(Math.sin(time / 130)) * 0.3 * piece.scale.x;
        else if (speaking.includes(name)) lift = Math.abs(Math.sin(time / 260)) * 0.14;
      } else {
        pos.x += dx * ease; pos.z += dz * ease;
        if (u.tipo === 'voa') lift = Math.min(distance, 3) * 0.5;
      }
      u.ground += (gy - u.ground) * ease;
      pos.y = u.ground + lift;
      const size = piece.scale.x + (Math.max(base.s, 0.001) - piece.scale.x) * Math.min(ease * 2, 1);
      piece.scale.setScalar(size);
      piece.visible = size > 0.02;
      const rz = o && o.rz != null ? o.rz : base.rz;
      if (rz != null) piece.rotation.z += (rz - piece.rotation.z) * ease;
      if (base.c != null && u.tinta) u.tinta.color.lerp(tmpColor.setHex(base.c), ease);
      if (base.h != null && u.tintaH) u.tintaH.color.lerp(tmpColor.setHex(base.h), ease);
    }

    const shot = S.cam[Math.min(step, S.cam.length - 1)];
    const back = Math.max(1, 1.5 / camera.aspect);              // step back on tall, narrow screens
    point.set(...shot.at);
    look.lerp(point, ease * 0.7);
    point.set(shot.at[0] + (shot.from[0] - shot.at[0]) * back + Math.sin(time / 4200) * 0.45,
      shot.at[1] + (shot.from[1] - shot.at[1]) * back,
      shot.at[2] + (shot.from[2] - shot.at[2]) * back + Math.cos(time / 5200) * 0.3);            // a slow drift, always
    eye.lerp(point, ease * 0.7);
    camera.position.copy(eye);
    camera.lookAt(look);
    renderer.render(scene, camera);

    for (const e of S.E) {
      let shown = step >= e.de && step <= e.ate, px, py, tx = -50, ty = -100;
      if (e.fx) {
        px = e.fx[0] * width;
        if (e.fx[1] > 0.5) py = e.fx[1] * height; else { py = 12; ty = 0; }
      } else {
        const piece = typeof e.alvo === 'string' ? S.P[e.alvo] : null;
        if (piece) {
          point.copy(piece.position);
          if (e.o) { point.x += e.o[0]; point.y += e.o[1] + 0.475; point.z += e.o[2]; }
          else point.y += e.y * piece.scale.x;
          if (piece.scale.x < 0.5) shown = false;
        } else point.set(...e.alvo);
        point.project(camera);
        if (point.z >= 1) shown = false;
        px = ((point.x + 1) / 2) * width; py = ((1 - point.y) / 2) * height;
        if (e.anc === 'e') { tx = 0; ty = -50; } else if (e.anc === 'o') { tx = -100; ty = -50; } else if (e.anc === 'b') { ty = 0; }
      }
      e.el.classList.toggle('visivel', shown);
      if (!shown) continue;
      if (!e.w) { e.w = e.el.offsetWidth; e.hh = e.el.offsetHeight; }
      // keep the label inside the picture
      let left = px + (tx / 100) * e.w, top = py + (ty / 100) * e.hh;
      left = Math.max(6, Math.min(width - e.w - 6, left));
      top = Math.max(6, Math.min(height - e.hh - 6, top));
      e.el.style.transform = 'translate(' + left.toFixed(1) + 'px,' + top.toFixed(1) + 'px)';
    }
  }

  slideEls.forEach(el => {
    new MutationObserver(() => {
      if (el.classList.contains('current') && (!cur || cur.el !== el || !running)) enter(el);
    }).observe(el, { attributes: true, attributeFilter: ['class'] });
    if (el.classList.contains('current')) enter(el);
  });
  window.addEventListener('resize', () => { if (cur) { fit(cur.el); resize(); } });
  window.__m3 = { get cur() { return cur; }, CENAS, built };   // for debugging in the console
})();
