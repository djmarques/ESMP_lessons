/* ==========================================================================
   mundo3d.js — Aula 5 · «Do bairro ao mundo»: eleven small 3D scenes, one per
   slide of the lesson (slides with the class .m3-slide).
   Needs, before it: assets/vendor/three.min.js (three.js release 160),
   modelos3d.js, modelos-tema.js (the pieces of CLC 6) and estudio3d.js (light
   and materials).

   HOW IT WORKS
   There is ONE renderer. When an .m3-slide is shown, the canvas and its labels
   move into that slide's .m3-palco, and the scene named in data-cena is built
   (the first time) and shown.
   The SENTENCES are not here: they are in index.html, in the .m3-msg of the
   slide, one per build. The place of the message is chosen slide by slide with
   data-lugar="lado" (beside the picture) or "topo" (above it).
   A scene is a table, not a recording:
     S.p(name, piece, kind, script)   a piece that moves; the script is a list of
                  [first build, { x, y, z, s, rz, c, h }]; a piece keeps each value
                  until a later entry changes it. s is size (0 = not there yet),
                  c the colour, h the colour of a pawn's head.
     S.fixo       pieces that never move
     S.cam        where the camera is and what it looks at, one per build.
     S.nome       a short label over a piece, with the builds in which it shows.
     S.ciclo      optional: movement that repeats inside one build (cars that
                  come and go every day).
   Every frame, pieces move towards the place the current build gives them, so
   going back a build just works.
   The build of a slide is read from its classes ge1…geN (app.js sets them).

   THE RULE: each model is a word of the sentence beside it. The pieces stand on
   the page itself, without a board; navy is only for small details.
   Without WebGL, <html> lacks .m3-ok and each slide shows its .m3-fallback
   (the original 2D slide).
   Code comments in English; every text students read in European Portuguese.
   ========================================================================== */
(function mundo3d() {
  'use strict';
  const T = window.THREE;
  const slideEls = Array.from(document.querySelectorAll('.m3-slide'));
  if (!T || !window.ESTUDIO3D || !slideEls.length) return;
  let renderer;
  try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return; }
  document.documentElement.classList.add('m3-ok');

  const canvas = renderer.domElement;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, 0.1, 200);
  scene.add(new T.HemisphereLight(0xffffff, 0xd8cdbb, 0.4));
  const sun = new T.DirectionalLight(0xfff3e0, 2.3);
  sun.position.set(-8, 16, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 11, bottom: -11, near: 1, far: 50 });
  sun.shadow.bias = -0.0005;
  sun.shadow.radius = 5;
  scene.add(sun);
  // the studio: soft light, materials, and the ground, which is the page itself and only receives shadows
  const E = window.ESTUDIO3D(T, renderer, scene), M = E.props, H = E.H, MAT = E.MAT;
  scene.environment = E.luz();
  E.chao.visible = true;
  const { laca, fosco, mesh, rbox, cyl, ball, terra, chapa, pagina, mala } = H;
  const layer = document.createElement('div');
  layer.className = 'm3-camada';

  /* ---------- Colours: pastels; navy only for details ---------- */
  const C = {
    navy: 0x22384c, foco: 0xf0b489, azul: 0x86aed0, ceu: 0x9fcbe0, verde: 0x97bf92, ouro: 0xebcb7c, roxo: 0xb39fd2, vermelho: 0xdc9189,
    creme: 0xf7f1e4, cinza: 0xc6cbce, laranja: 0xe9a67f, branco: 0xffffff,
  };

  /* ---------- Small helpers ---------- */
  const grupo = (...kids) => { const g = new T.Group(); kids.forEach(k => g.add(k)); return g; };
  const em = (obj, x, z, y = 0, ry) => { obj.position.set(x, y, z); if (ry != null) obj.rotation.y = ry; return obj; };
  const k = (obj, s) => { obj.scale.setScalar(s); return obj; };
  const casa = (w, h, d, extra) => M.moradia(Object.assign({ w, h, d }, extra));
  const predio = (w, h, cor, extra) => M.predio(Object.assign({ w, h, cor }, extra));
  const arvore = M.arvore, peao = M.peao;
  /** A speech balloon with words, turned to the camera. */
  const balao = (texto, cor, fase) => { const b = M.balao({ texto, cor, fase }); b.children[0].rotation.x = -0.15; return b; };
  /** A person who moves house: a pawn with a suitcase. */
  function viajante(c, h) { const p = peao(c, h), m = mala('laranja'); m.scale.setScalar(1.5); m.position.set(0.58, 0, 0.12); p.add(m); return p; }
  /** The canopy of a green cross, a loaf of bread…: a small sign on a post that says what the building is. */
  function simbolo(nome) {
    const V = laca(0x6fa77a), g = grupo();
    if (nome === 'cruz') g.add(rbox(0.42, 0.14, 0.09, V, 0, 0.14, 0, 0.02), rbox(0.14, 0.42, 0.09, V, 0, 0, 0, 0.02));
    if (nome === 'pao') { const p = ball(0.2, laca(0xd9a066), 0, 0.18, 0, 20); p.scale.set(1.5, 0.8, 0.8); g.add(p); for (const x of [-0.13, 0, 0.13]) { const c = rbox(0.03, 0.02, 0.2, MAT.cal, x, 0.32, 0, 0.005); c.rotation.y = 0.5; g.add(c); } }
    if (nome === 'livros') ['azul', 'ouro', 'vermelho'].forEach((c, i) => g.add(rbox(0.46 - i * 0.05, 0.11, 0.3, laca(c), 0, i * 0.115, 0, 0.015)));
    if (nome === 'abc') g.add(rbox(0.66, 0.42, 0.05, MAT.nogueira, 0, 0, 0, 0.02), em(chapa('A B C', 0.58, 0.34, '#cfe0cf'), 0, 0.027, 0.21));
    if (nome === 'peso') { const b = cyl(0.03, 0.6, MAT.prata, 0, 0, 0, 10); b.position.y = 0.16; b.rotation.z = Math.PI / 2; g.add(b); for (const x of [-0.24, 0.24]) { const r = cyl(0.16, 0.08, MAT.ferro, 0, 0, 0, 20); r.position.set(x, 0.16, 0); r.rotation.z = Math.PI / 2; g.add(r); } }
    if (nome === 'filme') { g.add(rbox(0.56, 0.32, 0.05, MAT.ferro, 0, 0, 0, 0.01)); for (let i = 0; i < 4; i++) { const s = rbox(0.09, 0.08, 0.055, i % 2 ? MAT.ferro : MAT.cal, -0.21 + i * 0.14, 0.33, 0, 0.004); g.add(s); } }
    if (nome === 'comboio') g.add(k(M.autocarro(), 0.42));
    if (nome === 'mala') g.add(k(mala('laranja'), 1.5));
    if (nome === 'fruta') g.add(rbox(0.5, 0.16, 0.3, MAT.carvalho, 0, 0, 0, 0.02), ball(0.1, laca('vermelho'), -0.14, 0.2, 0, 14), ball(0.1, laca('ouro'), 0.02, 0.22, 0.03, 14), ball(0.1, laca('verde'), 0.16, 0.2, -0.02, 14));
    if (nome === 'chapeu') g.add(rbox(0.52, 0.04, 0.52, MAT.base, 0, 0.18, 0, 0.01), cyl(0.15, 0.16, MAT.base, 0, 0.03, 0, 18), rbox(0.02, 0.2, 0.02, laca('ouro'), 0.24, 0.0, 0.24, 0.004));
    return g;
  }

  /* ---------- A scene and its helpers ---------- */
  function nova(passos) {
    const g = new T.Group();
    g.visible = false;
    scene.add(g);
    const S = { g, P: {}, R: {}, E: [], cam: [], fala: [], vivos: [], passos, ciclo: null, goals: [] };
    /** Pieces that move by themselves (a flag, smoke): any object inside o with userData.vive. */
    const vivos = o => o.traverse(x => { if (x.userData.vive) S.vivos.push(x); });
    S.fixo = (...o) => { o.forEach(x => { g.add(x); vivos(x); }); };
    /** A piece that moves. tipo: 'anda' (walks and hops), 'roda' (drives), 'voa' (flies in an arc) or '' (glides). */
    S.p = (name, obj, tipo, script, vel) => {
      if (obj.isMesh) { const w = grupo(obj); w.userData.tinta = obj.userData.tinta; obj = w; }   // a bare box keeps standing on its base
      obj.userData.tipo = tipo || '';
      if (vel) obj.userData.vel = vel;
      vivos(obj);
      g.add(obj); S.P[name] = obj; S.R[name] = script;
      return obj;
    };
    /** A label over a piece (its name) or over a fixed point [x, y, z]. anc: where the label sits from that
        point: 'c' above it, 'e' to its right, 'o' to its left, 'b' below it. */
    S.et = (html, cls, alvo, y, de, ate, anc) => S.E.push({ html, cls, alvo, y: y || 0, de: de || 0, ate: ate == null ? 99 : ate, anc: anc || 'c' });
    S.nome = (t, alvo, y, de, ate, cls, anc) => S.et(t, 'm3-nome ' + (cls || ''), alvo, y, de, ate, anc);
    return S;
  }
  const at = (x, z, s = 1, y = 0) => ({ x, y, z, s });
  const CENAS = {};

  /* ======================================================================
     1 · A CASA
     ====================================================================== */

  /* Quatro materiais, quatro regiões: mainland Portugal, with one traditional house per region, made of its material. */
  CENAS.materiais = function () {
    const S = nova(6);
    // mainland Portugal, very simplified (longitude, latitude)
    const PT = [[-8.87, 41.87], [-8.2, 42.14], [-8.08, 41.82], [-7.2, 41.88], [-6.6, 41.94], [-6.19, 41.57], [-6.93, 41.02], [-6.8, 40.35], [-7.01, 39.67],
      [-7.53, 39.66], [-7.3, 39.4], [-6.95, 39.02], [-7.1, 38.4], [-6.93, 38.2], [-7.5, 37.55], [-7.4, 37.18], [-7.9, 36.97], [-8.6, 37.1], [-8.95, 37.0],
      [-8.8, 37.9], [-8.78, 38.4], [-9.2, 38.42], [-9.48, 38.78], [-9.35, 39.35], [-8.9, 40.15], [-8.65, 40.65], [-8.65, 41.15]];
    const px = lon => (lon + 8.0) * 1.7, pz = lat => (39.55 - lat) * 2.0;
    const shape = new T.Shape(PT.map(([lon, lat]) => new T.Vector2(px(lon), -pz(lat))));
    const land = new T.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.05, bevelSegments: 2 });
    land.rotateX(-Math.PI / 2);
    S.fixo(mesh(land, MAT.relva, 0, 0.04, 0));
    const Y = 0.24;                                             // the top of the land
    // granite: two floors; the animals live below, the family above, with a stair outside
    const granito = () => {
      const h = casa(1.15, 1.05, 0.9, { parede: 'granito', portaX: -0.3, lisa: true }), g = grupo(h, rbox(0.4, 0.4, 0.04, MAT.porta, 0.1, 0, 0.45, 0.01), rbox(0.22, 0.42, 0.04, MAT.porta, -0.34, 0.52, 0.45, 0.01), rbox(0.2, 0.22, 0.04, MAT.vidro, 0.3, 0.66, 0.45, 0.01), rbox(0.42, 0.06, 0.34, MAT.pedra, -0.38, 0.46, 0.62, 0.01));
      for (let i = 0; i < 5; i++) g.add(rbox(0.13, 0.09 * (i + 1), 0.32, MAT.pedra, -1.18 + i * 0.13, 0, 0.62, 0.01));
      const sheep = grupo(Object.assign(ball(0.15, fosco(0xfbf6ec), 0, 0.2, 0, 14)), ball(0.075, fosco(0x5d554d), 0.17, 0.25, 0, 10)); for (const [x, z] of [[-0.08, -0.06], [0.08, -0.06], [-0.08, 0.06], [0.08, 0.06]]) sheep.add(cyl(0.018, 0.12, fosco(0x5d554d), x, 0, z, 6));
      g.add(em(sheep, 0.35, 0.78, 0, -0.5)); return g;
    };
    const xisto = () => { const g = grupo(casa(1.15, 0.7, 0.85, { parede: 'xisto', telhado: 'ardosia', alto: 0.34 })); for (let i = 0; i < 6; i++) { const l = rbox(0.42 - (i % 3) * 0.05, 0.035, 0.28, fosco(i % 2 ? 0x6d6259 : 0x7d7066), 0.86, i * 0.037, 0.35, 0.006); l.rotation.y = i * 0.5; g.add(l); } return g; };
    const terraH = () => {
      const g = grupo(casa(1.45, 0.62, 0.85, { alto: 0.32, chamine: false }), rbox(1.47, 0.12, 0.87, laca('azul'), 0, 0, 0, 0.01), rbox(0.26, 0.62, 0.2, MAT.cal, 0.42, 0.7, 0, 0.02), rbox(0.3, 0.06, 0.24, laca('azul'), 0.42, 1.32, 0, 0.01));
      const barro = fosco(0xc79a6b);                            // «taipa»: earth pressed between boards; «adobe»: bricks drying in the sun
      g.add(rbox(0.7, 0.34, 0.16, barro, 1.35, 0, 0.1, 0.01)); for (const z of [-0.0, 0.2]) g.add(rbox(0.78, 0.4, 0.03, MAT.carvalho, 1.35, 0, z, 0.006)); for (const x of [1.08, 1.62]) g.add(rbox(0.05, 0.5, 0.28, MAT.nogueira, x, 0, 0.1, 0.008));
      for (let i = 0; i < 9; i++) g.add(rbox(0.19, 0.09, 0.11, barro, 1.08 + (i % 3) * 0.25, 0, 0.55 + Math.floor(i / 3) * 0.17, 0.012)); return g;
    };
    const madeira = () => {
      const riscas = (g, w, h, d, c) => { const n = 9; for (let i = 0; i < n; i++) g.add(rbox(w / n, h, d, laca(i % 2 ? 0xffffff : c, { clearcoat: 0.2 }), (i + 0.5 - n / 2) * w / n, 0, 0, 0.006)); };
      const a = grupo(), r = casa(0.98, 0.9, 0.78, { alto: 0.5, chamine: false, lisa: true, parede: 0xc4695c }); r.children.forEach((m, i) => { if (i === 0) m.visible = false; }); riscas(a, 1, 0.9, 0.8, 0xc4695c); a.add(r, rbox(0.22, 0.48, 0.03, MAT.cal, -0.2, 0, 0.41, 0.006), rbox(0.22, 0.22, 0.03, MAT.vidro, 0.22, 0.4, 0.41, 0.006));
      const b = grupo(), rb = casa(0.8, 0.5, 0.62, { alto: 0.32, chamine: false, lisa: true, parede: 0x86aed0 }); rb.children[0].visible = false; riscas(b, 0.82, 0.5, 0.64, 0x86aed0); b.add(rb, rbox(0.18, 0.36, 0.03, MAT.cal, 0, 0, 0.33, 0.006), rbox(1.0, 0.04, 0.86, MAT.carvalho, 0, -0.05, 0.05, 0.01)); b.position.set(-1.05, 0.5, 0.2);
      const s = grupo(); for (const x of [-1.45, -0.65]) for (const z of [-0.05, 0.5]) s.add(cyl(0.035, 0.48, MAT.poste, x, 0, z, 8));
      return grupo(a, b, s);
    };
    const SITIOS = [{ n: 'granito', lon: -7.3, lat: 41.3, make: granito, t: 'Granito' }, { n: 'xisto', lon: -7.75, lat: 40.0, make: xisto, t: 'Xisto' },
      { n: 'terra', lon: -7.95, lat: 38.1, make: terraH, t: 'Terra' }, { n: 'madeira', lon: -8.7, lat: 40.75, make: madeira, t: 'Madeira' }];
    const longe = { from: [1.9, 11.6, 10.8], at: [0.1, 0.2, 0.1] };
    S.cam[0] = longe;
    SITIOS.forEach((s, i) => {
      const x = px(s.lon), z = pz(s.lat), n = i + 1;
      S.p(s.n, k(s.make(), 1), '', [[0, at(x, z, 0, Y)], [n, at(x, z, 1, Y)]]);
      S.nome(s.t, s.n, [1.75, 1.35, 1.6, 1.7][i], n, n, 'grande'); S.nome(s.t, s.n, [1.75, 1.35, 1.6, 1.7][i], 5);
      const dx = [-0.2, 0.2, 0.4, -0.4][i];
      S.cam[n] = { from: [x + dx + 1.0, 3.9, z + 6.4], at: [x + dx, 0.85, z] };
    });
    S.cam[5] = S.cam[6] = longe;
    return S;
  };

  /* Reclamação ou requerimento: Ana's house drips after the building work, so she complains to the company;
     then she needs a scaffold in the street, so she asks the town hall. At the end the two letters can be read. */
  CENAS.reclamar = function () {
    const S = nova(3);
    S.fixo(em(casa(1.9, 1.25, 1.5, { portaX: -0.55 }), -5.4, -0.6), em(arvore(1.05), -7.2, -0.9), em(arvore(0.9), 2.6, -2.4), em(arvore(1), 7.2, -1.6), em(M.rua(15.5, 1.1), 0, 2.0));
    S.fixo(em(M.loja({ texto: 'OBRAS & FILHOS', cor: 'laranja', w: 2.5 }), 5.0, -0.7), em(k(M.publico({ texto: 'CÂMARA MUNICIPAL' }), 0.95), 0, -2.3));
    S.p('ana', peao(C.foco, C.creme), 'anda', [[0, at(-3.5, 1.1, 0.85)]]);
    S.p('fuga', k(M.infiltracao(), 1.15), '', [[0, at(-4.95, 0.18, 0, 1.0)], [1, at(-4.95, 0.18, 1.15, 1.0)], [3, at(-4.95, 0.18, 0, 1.0)]]);
    S.p('andaime', M.andaime(), '', [[0, at(-5.4, 0.35, 0)], [2, at(-5.4, 0.35, 0.95)], [3, at(-5.4, 0.35, 0.95)]]);
    S.p('carta1', M.envelope(C.laranja), 'voa', [[0, at(-3.8, 0.9, 0, 1.2)], [1, at(5.0, 0.7, 1.2, 0.05)], [3, at(5.0, 0.7, 0, 0.05)]]);
    S.p('carta2', M.envelope(C.azul), 'voa', [[0, at(-3.8, 0.9, 0, 1.2)], [2, at(0, -0.6, 1.2, 0.05)], [3, at(0, -0.6, 0, 0.05)]]);
    const linhas = ['linguagem formal', 'factos concretos', 'um pedido claro', 'data e assinatura'];
    S.p('ler1', M.papel({ titulo: 'RECLAMAÇÃO', linhas, w: 2.5, h: 2.5, cor: 'laranja', t: 84, letra: 66, bolas: true }), '', [[0, at(2.2, 3.2, 0)], [3, at(1.75, 3.2, 1)]]);
    S.p('ler2', M.papel({ titulo: 'REQUERIMENTO', linhas, w: 2.5, h: 2.5, cor: 'azul', t: 84, letra: 66, bolas: true }), '', [[0, at(-2.2, 3.2, 0)], [3, at(-1.75, 3.2, 1)]]);
    S.fala = [[], ['ana'], ['ana'], []];
    S.nome('Ana', 'ana', 1.75, 0, 2);
    S.nome('infiltração', [-5.5, 1.1, 0.2], 0, 1, 1, 'sim', 'o');
    S.nome('reclamação', 'carta1', -0.1, 1, 2, 'forte', 'b');
    S.nome('andaime na rua', [-5.4, 2.1, 0.6], 0, 2, 2, 'sim');
    S.nome('requerimento', 'carta2', -0.1, 2, 2, 'forte', 'b');
    const larga = { from: [0, 5.6, 13], at: [0, 0.95, -0.2] };
    S.cam = [larga, larga, larga, { from: [0, 3.2, 10.6], at: [0, 1.15, 2.4] }];
    return S;
  };

  /* ======================================================================
     2 · O BAIRRO E O TRABALHO
     ====================================================================== */

  /* A cidade dos 15 minutos: a circle grows from Ana's house; what it reaches takes colour. Each place shows what it is. */
  CENAS.quinze = function () {
    const S = nova(4);
    const RA = 2.1, RB = 6.3;                                  // 1,25 km on foot and 3,75 km by bicycle, at 1 unit = 0,6 km
    const via = fosco(0xd3d0ca), rua = (w, d, x, z) => { const r = rbox(w, 0.015, d, via, x, 0, z, 0.006, 0.1); r.castShadow = false; return r; };
    for (const x of [-5.4, -2.7, 0.75, 3.0, 5.0]) S.fixo(rua(0.26, 9.6, x, 0));
    for (const z of [-3.6, -1.5, 0.75, 3.1]) S.fixo(rua(16.4, 0.26, 0, z));
    S.fixo(k(casa(1, 0.66, 0.85), 0.95));
    const LUGARES = [                                          // name, symbol, x, z, the build in which the circle reaches it (9 = never)
      ['padaria', 'pao', 1.45, 0.1, 1], ['farmácia', 'cruz', -1.5, 0.05, 1], ['escola básica', 'abc', 1.4, -1.0, 1], ['jardim', '', -1.45, 1.25, 1], ['centro de saúde', 'cruz', -0.6, -1.75, 1], ['mercado', 'fruta', 0.2, 1.85, 1],
      ['biblioteca', 'livros', 3.9, 1.8, 2], ['escola secundária', 'abc', -4.1, 2.3, 2], ['ginásio', 'peso', 2.0, -4.3, 2], ['cinema', 'filme', 5.7, -0.4, 2], ['estação', 'comboio', -3.9, -2.4, 2], ['centro de emprego', 'mala', 4.0, -2.6, 2],
      ['hospital', 'cruz', -7.4, -3.4, 9], ['universidade', 'chapeu', 7.3, 3.7, 9],
    ];
    LUGARES.forEach(([nome, simb, x, z, n], i) => {
      let b;
      if (!simb) { b = grupo(M.chao(1.3, 1.0, MAT.relva, 3), em(arvore(0.55), -0.25, -0.1), em(arvore(0.42), 0.3, 0.1)); }
      else {
        const m = fosco(C.cinza), h = 0.5 + (i % 3) * 0.08;
        b = grupo(rbox(0.85, h, 0.62, m, 0, 0, 0, 0.02), rbox(0.92, 0.06, 0.7, MAT.cal, 0, h, 0, 0.01), rbox(0.18, 0.3, 0.02, MAT.porta, -0.2, 0, 0.31, 0.004), rbox(0.3, 0.2, 0.02, MAT.vidro, 0.17, 0.14, 0.31, 0.004), em(k(simbolo(simb), 1.05), 0, 0.12, h + 0.06));
        b.userData.tinta = m;
      }
      S.p('l' + i, b, '', [[0, Object.assign({ x, y: 0, z, s: n > 1 ? 1.1 : 0.85 }, simb ? { c: C.cinza } : {})]].concat(n < 9 && simb ? [[n, { c: [C.foco, C.ouro, C.azul][i % 3] }]] : []));
      const alto = simb ? 1.35 : 1.0;
      if (n === 1) S.nome(nome, 'l' + i, alto, 1, 1); else if (n === 2) S.nome(nome, 'l' + i, alto, 2); else S.nome(nome, 'l' + i, alto, 2, 99, 'fora');
    });
    const disc = mesh(new T.CylinderGeometry(1, 1, 0.012, 72), new T.MeshStandardMaterial({ color: C.foco, transparent: true, opacity: 0.28, depthWrite: false }), 0, 0.03, 0);
    disc.castShadow = disc.receiveShadow = false;
    const ring = mesh(new T.TorusGeometry(1, 0.014, 8, 110), laca(C.laranja)); ring.rotation.x = Math.PI / 2; ring.position.y = 0.035; ring.castShadow = false;
    S.p('circulo', grupo(disc, ring), '', [[0, at(0, 0, 0)], [1, at(0, 0, RA)], [2, at(0, 0, RB)]]);
    const bici = M.bicicleta();
    S.p('ana', peao(C.foco, C.creme), 'anda', [[0, at(0.45, 0.75, 0.5)], [1, at(1.35, 0.78, 0.5)], [2, at(2.35, 2.75, 0.62, 0.22)], [4, at(0.6, 0.78, 0.55, 0.22)]]);
    S.p('bici', bici, '', [[0, at(0.6, 0.78, 0)], [2, at(2.35, 2.78, 1.15)], [4, at(0.6, 0.8, 1.05)]]);
    S.nome('a casa da Ana', [0, 1.2, 0], 0, 0, 0);
    const perto = { from: [0.3, 7.2, 7.4], at: [0.1, 0.15, 0.05] }, longe = { from: [0, 16.5, 14.5], at: [0, 0, 0.1] };
    S.cam = [{ from: [0, 5.6, 7], at: [0, 0.3, 0.1] }, perto, longe, longe, longe];
    return S;
  };

  /* Urbano ou rural: a village on the left, a city on the right, four criteria, and what lies in between. */
  CENAS.urbano = function () {
    const S = nova(6);
    S.fixo(em(M.chao(6.4, 5.6, MAT.relva, 2), -5.6, -0.3), em(M.chao(6.4, 5.6, MAT.pedra, 5), 5.6, -0.3));
    // the village
    [[-7.2, -1.9], [-5.3, -2.0], [-7.4, -0.2], [-4.0, -1.5]].forEach(([x, z], i) => S.fixo(em(casa(0.95, 0.6, 0.78, i === 2 ? { parede: 'granito' } : {}), x, z, 0.07, (i - 1.5) * 0.12)));
    S.fixo(em(M.campo(2.4, 1.5), -6.6, 1.4, 0.05), em(M.campo(1.5, 1.4), -3.9, 1.0, 0.05));
    [[-8.1, -1.2], [-6.2, -2.4], [-3.2, -0.3], [-8.2, 0.8], [-4.7, -2.4]].forEach(([x, z], i) => S.fixo(em(arvore(0.75 + (i % 3) * 0.12), x, z, 0.05)));
    // the city
    const ALT = [2.3, 3.1, 1.9, 2.7, 1.6, 2.3, 1.5, 2.0], CORES = ['creme', 'ceu', 'foco', 'creme', 'azul', 'creme', 'ouro', 'ceu'];
    for (let i = 0; i < 8; i++) { const r = Math.floor(i / 4), c = i % 4; S.fixo(em(predio(1.08, ALT[i], CORES[i]), 3.35 + c * 1.5, -2.2 + r * 1.55, 0.06)); }
    const toldos = grupo(); [0, 1, 2, 3].forEach(c => toldos.add(em(M.toldo(1.02, ['vermelho', 'verde', 'laranja', 'azul'][c]), 3.35 + c * 1.5, -0.11, 0.5), em(chapa(['BANCO', 'CAFÉ', 'LOJA', 'SEGUROS'][c], 0.98, 0.17, '#22384c', '#f6f3ec'), 3.35 + c * 1.5, -0.09, 0.66)));
    S.p('lojas', toldos, '', [[0, at(0, 0, 0)], [2, at(0, 0, 1)]]);
    S.p('trator', M.trator(), 'roda', [[0, at(-7.4, 1.4, 0, 0.12)], [2, at(-7.4, 1.4, 0.95, 0.12)]], 0.9);
    // people: few in the village, many in the city
    const VILA = [[-6.2, 0.1], [-4.7, -0.7], [-5.6, 0.5]], RODA = [[-5.9, 0.0], [-5.0, 0.0], [-5.45, 0.62]];
    VILA.forEach(([x, z], i) => S.p('v' + i, peao([C.verde, C.foco, C.ouro][i]), 'anda', [[0, at(x, z, 0, 0.06)], [1, at(x, z, 0.62, 0.06)], [4, at(RODA[i][0], RODA[i][1], 0.62, 0.06)]]));
    const cid = [];
    for (let i = 0; i < 16; i++) {
      const x = 2.95 + (i % 8) * 0.72, z = 0.85 + Math.floor(i / 8) * 0.75 + (i % 2) * 0.2;
      cid.push([x, z]);
      S.p('c' + i, peao([C.azul, C.roxo, C.ceu, C.vermelho, C.foco][i % 5]), 'anda', [[0, at(x, z, 0, 0.06)], [1, at(x, z, 0.5, 0.06)]]);
    }
    // what lies in between: the suburb
    const meio = grupo();
    [[-1.6, -1.9], [-0.3, -2.1], [1.1, -1.8], [-1.0, -0.5], [0.6, -0.4], [-0.3, 0.9]].forEach(([x, z], i) => meio.add(em(i % 3 === 2 ? predio(0.95, 1.25, 'foco') : casa(0.85, 0.55, 0.7), x, z)));
    meio.add(em(arvore(0.7), 1.2, 0.9), em(arvore(0.65), -1.6, 0.7));
    S.p('meio', meio, '', [[0, at(0, 0, 0)], [5, at(0, 0, 1)]]);
    // build 2: the tractor works the field; build 4: the city hurries, the village talks
    const ida = {}, volta = {};
    cid.forEach(([x], i) => { ida['c' + i] = { x: x + (i % 2 ? 0.9 : -0.9) }; volta['c' + i] = { x: x + (i % 2 ? -0.5 : 0.5) }; });
    S.ciclo = (t, step) => {
      const o = {};
      if (step >= 2) o.trator = { x: (t % 9000) < 4500 ? -5.8 : -7.4 };
      if (step === 4) Object.assign(o, (t % 3200) < 1600 ? ida : volta);
      return o;
    };
    S.fala = [[], [], [], [], ['v0', 'v1', 'v2'], [], []];
    S.nome('aldeia', [-5.6, 0, 2.7], 0, 0, 0, 'forte', 'b'); S.nome('cidade', [5.6, 0, 2.7], 0, 0, 0, 'forte', 'b');
    [['poucas pessoas', 'muitas pessoas'], ['agricultura', 'serviços e comércio'], ['campos, árvores, casas soltas', 'prédios, ruas, asfalto'], ['todos se conhecem', 'anonimato e pressa']].forEach(([a, b], i) => {
      S.nome(a, [-5.6, 0, 2.7], 0, i + 1, i + 1, 'sim', 'b'); S.nome(b, [5.6, 0, 2.7], 0, i + 1, i + 1, 'sim', 'b');
    });
    ['predominantemente rural', 'mediamente urbana', 'predominantemente urbana'].forEach((t, i) => S.nome(t, [(i - 1) * 5.6, 0, 2.7], 0, 5, 99, 'forte larga', 'b'));
    const larga = { from: [0, 6.9, 14.8], at: [0, 0.55, 0] };
    S.cam = [larga, larga, larga, { from: [0, 3.9, 15.4], at: [0, 0.9, 0] }, larga, larga, larga];
    return S;
  };

  /* Movimentos pendulares: every day, cars and a bus go into the centre and come back. */
  CENAS.pendular = function () {
    const S = nova(5);
    S.fixo(em(M.chao(7.4, 6.6, MAT.relva, 2), -5.6, 0.2), em(M.chao(6.2, 6.6, MAT.pedra, 5), 5.6, 0.2), em(M.rua(17.6, 1.3), 0, 1.35, 0.055), em(M.rua(17.6, 0.8), 0, 2.75, 0.055));
    const ALT = [2.5, 3.2, 2.1, 2.8, 1.9, 2.4, 1.6, 2.1];
    for (let i = 0; i < 8; i++) S.fixo(em(predio(1.05, ALT[i], ['creme', 'ceu', 'foco', 'azul', 'creme', 'ouro', 'ceu', 'creme'][i]), 3.4 + (i % 4) * 1.4, -2.2 + Math.floor(i / 4) * 1.5, 0.06));
    [[-8.2, -1.9], [-6.6, -2.2], [-5.0, -1.9], [-3.4, -2.2], [-7.6, -0.3], [-5.8, -0.4], [-4.1, -0.3]].forEach(([x, z], i) => S.fixo(em(casa(0.95, 0.6, 0.78, { porta: ['azul', 'verde', 'vermelho'][i % 3] }), x, z, 0.06)));
    S.fixo(em(arvore(0.8), -8.7, -0.7, 0.05), em(arvore(0.7), -5.0, -1.0, 0.05), em(arvore(0.75), -2.7, -0.9, 0.05));
    // each vehicle: home (in front of the houses) and work (parked in front of the centre)
    const casaDe = {}, trabalho = {};
    const add = (name, obj, home, work, vel, s = 1) => { casaDe[name] = { x: home[0], z: home[1] }; trabalho[name] = { x: work[0], z: work[1] }; S.p(name, obj, 'roda', [[0, at(home[0], home[1], s, 0.08)], [1, at(work[0], work[1], s, 0.08)], [2, at(home[0], home[1], s, 0.08)]], vel); };
    const CORES = ['vermelho', 'azul', 'ouro', 'verde', 'creme', 'roxo', 'laranja'];
    [[-8.3, 1.08, 2.9], [-7.1, 1.08, 4.1], [-5.9, 1.08, 5.3], [-4.7, 1.08, 6.5], [-7.7, 1.62, 3.5], [-6.5, 1.62, 4.7], [-5.3, 1.62, 5.9]].forEach(([x, z, w], i) => add('a' + i, M.carro(CORES[i]), [x, z], [w, z], 4.4, 1.05));
    add('bus', M.autocarro(), [-7.0, 2.75], [4.6, 2.75], 4.4 * 18.8 / 43.5, 1.1);         // the bus takes 43,5 / 18,8 times as long as a car
    S.p('ape', peao(C.verde), 'anda', [[0, at(7.9, 0.5, 0.6, 0.06)], [1, at(4.2, 0.5, 0.6, 0.06)], [2, at(7.9, 0.5, 0.6, 0.06)]]);
    casaDe.ape = { x: 7.9, z: 0.5 }; trabalho.ape = { x: 4.2, z: 0.5 };
    S.ciclo = (t, step) => step >= 3 ? ((t % 13000) < 6500 ? trabalho : casaDe) : null;
    S.nome('onde moro', [-5.6, 0, 3.6], 0, 0, 3, 'forte', 'b');
    S.nome('onde trabalho', [5.6, 0, 3.6], 0, 0, 3, 'forte', 'b');
    S.nome('72,6% de automóvel', 'a3', 0.75, 4, 4, 'sim');
    S.nome('12,7% a pé', 'ape', 1.7, 4, 4, 'forte');
    S.nome('18,8 minutos', 'a3', 1.35, 5, 5, 'forte');
    S.nome('43,5 minutos', 'bus', 0.95, 5, 5, 'sim');
    const larga = { from: [0, 7.6, 17], at: [0, 0.7, 0.2] };
    S.cam = [larga, larga, larga, larga, larga, { from: [0, 6.4, 15.5], at: [0, 0.7, 0.6] }];
    return S;
  };

  /* ======================================================================
     3 · AS INSTITUIÇÕES
     ====================================================================== */

  /* O Plano Diretor Municipal: the land of a concelho, which gets a use for each zone, then restrictions, then a text. */
  CENAS.pdm = function () {
    const S = nova(4);
    const USO = { h: [0xf3cfae, 'habitação'], i: [0xc3c9ce, 'indústria'], v: [0xa9cba0, 'espaços verdes'], a: [0xecdc9a, 'agrícola'], e: [0xa9cfe2, 'equipamentos'] };
    const MAPA = ['aavhii', 'ahhhei', 'aahheh', 'vvvvvv'];              // back row first
    const tx = c => (c - 2.5) * 2, tz = r => (r - 1.5) * 2 - 1.2;
    const props = { h: grupo(), i: grupo(), v: grupo(), a: grupo(), e: grupo() }, first = {};
    MAPA.forEach((row, r) => row.split('').forEach((u, c) => {
      const m = fosco(0xe0dbd1), x = tx(c), z = tz(r), tile = rbox(1.96, 0.07, 1.96, m, 0, 0, 0, 0.02, 0.12); tile.userData.tinta = m;
      S.p('t' + r + c, tile, '', [[0, { x, y: 0, z, s: 1, c: 0xe0dbd1 }], [1, { c: USO[u][0] }]]);
      if (!first[u] || (u === 'h' && r === 1 && c === 2)) first[u] = [x, z];
      const g = props[u], y = 0.07;
      if (u === 'h') g.add(em(casa(0.72, 0.46, 0.6), x - 0.42, z - 0.35, y), em(casa(0.72, 0.46, 0.6, { porta: 'azul' }), x + 0.42, z + 0.4, y));
      if (u === 'i') g.add(em(k(M.fabrica(), 0.85), x, z, y));
      if (u === 'v') g.add(em(arvore(0.75), x - 0.5, z - 0.2, y), em(arvore(0.9), x + 0.35, z + 0.25, y));
      if (u === 'a') g.add(em(M.campo(1.7, 1.5), x, z, y));
      if (u === 'e') g.add(em(k(M.loja({ texto: r === 1 ? 'ESCOLA' : 'SAÚDE', toldo: false, w: 1.9 }), 0.72), x, z, y));
    }));
    const rio = rbox(12.4, 0.05, 0.8, H.agua, 0, 0, 0, 0.02, 0.3); rio.castShadow = false; S.p('rio', rio, '', [[0, at(0, 3.35)]]);
    for (const u in props) S.p('p' + u, props[u], '', [[0, at(0, 0, 0)], [1, at(0, 0, 1)]]);
    for (const u in USO) S.nome(USO[u][1], [first[u][0], 1.35, first[u][1]], 0, 1, 1);
    // the restrictions: red plates over what cannot be built on, a church, a power line
    const placa = (w, d) => { const m = rbox(w, 0.04, d, new T.MeshStandardMaterial({ color: 0xd9665a, transparent: true, opacity: 0.45, depthWrite: false }), 0, 0, 0, 0.01, 0.12); m.castShadow = false; return m; };
    const cond = grupo(em(placa(11.94, 1.94), 0, tz(3), 0.2), em(placa(3.94, 1.94), tx(0.5), tz(0), 0.22), em(placa(1.94, 3.94), tx(0), tz(1.5), 0.22));
    const ring = mesh(new T.TorusGeometry(0.95, 0.05, 8, 48), laca('vermelho')); ring.rotation.x = Math.PI / 2; ring.position.set(tx(3), 0.2, tz(1));
    const igreja = grupo(casa(0.62, 0.62, 0.95, { chamine: false, lisa: true }), rbox(0.36, 1.15, 0.36, MAT.cal, 0, 0, 0.6, 0.015), mesh(new T.ConeGeometry(0.3, 0.42, 4).rotateY(Math.PI / 4), MAT.telhado, 0, 1.36, 0.6), rbox(0.16, 0.3, 0.02, MAT.porta, 0, 0, 0.785, 0.004), cyl(0.05, 0.02, MAT.latao, 0, 0.85, 0.785, 12));
    cond.add(ring, em(k(igreja, 1.15), tx(3), tz(1) - 0.2, 0.07));
    for (const x of [-5.4, -1.8, 1.8, 5.4]) { const t = grupo(); for (const s of [-1, 1]) { const p = cyl(0.03, 1.75, MAT.ferro, 0, 0, 0, 8), h = grupo(p); h.position.x = s * 0.22; h.rotation.z = s * 0.12; t.add(h); } t.add(rbox(0.9, 0.04, 0.04, MAT.ferro, 0, 1.5, 0, 0.005), rbox(0.6, 0.04, 0.04, MAT.ferro, 0, 1.2, 0, 0.005)); t.rotation.y = Math.PI / 2; cond.add(em(t, x, tz(0) - 1.45)); }
    for (const z of [-0.4, 0.4]) cond.add(rbox(10.8, 0.016, 0.016, MAT.ferro, 0, 1.52, tz(0) - 1.45 + z, 0.003));
    S.p('cond', cond, '', [[0, at(0, 0, 0)], [2, at(0, 0, 1)], [3, at(0, 0, 0)]]);
    S.nome('Reserva Ecológica: leitos de cheia', [0, 0.3, tz(3) + 1], 0, 2, 2, 'sim', 'b');
    S.nome('Reserva Agrícola: os melhores solos', [-3.4, 2.0, tz(0) - 1.45], 0, 2, 2, 'sim');
    S.nome('património', [tx(3), 1.95, tz(1)], 0, 2, 2, 'sim');
    S.nome('linha elétrica', [4.4, 2.0, tz(0) - 1.45], 0, 2, 2, 'sim');
    // the text: a book, and a factory that is not allowed to land among the houses
    S.p('livro', M.livro({ texto: ['REGULA-', 'MENTO'], w: 1.7, h: 2.3 }), '', [[0, at(-7.6, 0.2, 0)], [3, at(-7.4, 0.6, 1.15)], [4, at(-7.4, 0.6, 0)]]);
    S.p('intrusa', M.fabrica(), '', [[0, { x: tx(2), y: 5, z: tz(1), s: 0, rz: 0 }], [3, { y: 1.2, s: 1, rz: 0.16 }], [4, { y: 5, s: 0 }]]);
    S.nome('✘ aqui não: é zona de habitação', 'intrusa', 2.4, 3, 3, 'sim');
    // how it is made: four stations, and the plan travelling from one to the next
    const X4 = [-2.7, 2.7, -2.7, 2.7], Z4 = [3.4, 3.4, 9.0, 9.0];
    const povo = grupo(); [[-0.8, 0.1], [-0.25, -0.35], [0.4, 0.0], [-0.3, 0.45], [0.8, 0.5]].forEach(([x, z], i) => { povo.add(em(k(peao([C.verde, C.foco, C.azul, C.ouro, C.roxo][i]), 0.62), x, z)); });
    povo.add(em(balao('e a escola?', 'navy'), 0.2, -0.5, 1.15));
    const assembleia = grupo(rbox(0.8, 0.5, 0.3, MAT.nogueira, 0, 0, -0.75, 0.02), em(k(peao(C.azul), 0.55), 0, -1.05));
    for (let i = 0; i < 7; i++) { const a = Math.PI * (0.08 + 0.14 * i); assembleia.add(em(k(peao([C.foco, C.ouro, C.verde][i % 3]), 0.5), Math.cos(a) * 1.15, Math.sin(a) * 0.95 - 0.35)); }
    const diario = M.papel({ titulo: ['Diário da', 'República'], linhas: ['Plano Diretor', 'Municipal'], w: 1.45, h: 1.8, cor: 'verde' });
    S.p('etapas', grupo(em(k(M.publico({ texto: 'CÂMARA' }), 0.78), X4[0], Z4[0] - 0.7), em(povo, X4[1], Z4[1]), em(assembleia, X4[2], Z4[2]), em(diario, X4[3], Z4[3] - 0.2)), '', [[0, at(0, 0, 0)], [4, at(0, 0, 1)]]);
    const mini = grupo(rbox(0.9, 0.04, 0.7, MAT.papel, 0, 0, 0, 0.01));
    [0xf3cfae, 0xa9cba0, 0xecdc9a, 0xa9cfe2].forEach((c, i) => mini.add(rbox(0.38, 0.03, 0.28, fosco(c), -0.21 + (i % 2) * 0.42, 0.03, -0.155 + Math.floor(i / 2) * 0.31, 0.005)));
    const plano = grupo(mini); mini.rotation.x = 0.5;
    S.p('plano', plano, 'voa', [[0, at(X4[0], Z4[0] + 1.0, 0, 0.5)], [4, at(X4[0], Z4[0] + 1.0, 1.15, 0.5)]]);
    const paragem = X4.map((x, i) => ({ x, z: Z4[i] + 1.0 }));
    S.ciclo = (t, step) => step >= 4 ? { plano: paragem[Math.floor((t % 10000) / 2500)] } : null;
    ['1 · a câmara elabora', '2 · todos podem opinar', '3 · a assembleia aprova', '4 · o Diário publica'].forEach((t, i) => S.nome(t, [X4[i], 0, Z4[i] + 1.4], 0, 4, 4, i === 1 ? 'sim' : 'forte', 'b'));
    const cima = { from: [0, 12.5, 14.2], at: [0, 0.2, -0.7] };
    S.cam = [cima, cima, cima, { from: [-1.2, 13.4, 16.6], at: [-1.2, 0.4, -0.7] }, { from: [0, 9.6, 18.5], at: [0, 0.6, 5.7] }];
    // in the last build only the four stages stay on stage
    for (const n in S.R) if (/^(t\d\d|p[hivae]|rio)$/.test(n)) S.R[n].push([4, { s: 0 }]);
    return S;
  };

  /* A pirâmide das normas: each new layer comes in underneath and lifts the ones above. The names are cut in the stone. */
  CENAS.piramide = function () {
    const S = nova(7);
    const N = [['Constituição', C.navy], ['Lei · Decreto-Lei', C.foco], ['Decreto regulamentar', C.ouro], ['Portaria', C.ceu], ['Despacho', C.creme]];
    const HL = 0.95, W = i => 2.7 + i * 1.35, D = i => W(i) * 0.55;
    N.forEach(([nome, cor], i) => {
      const script = [[0, at(0, 0, 0)]];
      for (let s = i + 1; s <= 5; s++) script.push([s, at(0, 0, 1, (s - 1 - i) * HL)]);
      const alto = 0.52, larg = Math.min(W(i) * 0.94, nome.length * 0.27);
      S.p('n' + i, grupo(rbox(W(i), HL - 0.02, D(i), laca(cor, { clearcoat: 0.4 }), 0, 0, 0, 0.05), em(chapa(nome, larg, alto, null, i ? '#22384c' : '#f6f3ec'), 0, D(i) / 2 + 0.006, HL / 2)), '', script);
    });
    // a rule from below that contradicts one above falls off
    S.p('rebelde', M.papel({ titulo: 'DESPACHO', linhas: ['contra', 'a lei'], w: 1.15, h: 1.35, cor: 'vermelho', t: 110, letra: 110, incl: -0.08 }), '', [[0, { x: -3.35, y: HL, z: 1.6, s: 0, rz: 0 }], [6, { s: 1 }], [7, { s: 0 }]]);
    const cai = { x: -5.2, y: 0.1, rz: 1.3 }, sobe = { x: -3.35, y: HL, rz: 0 };
    S.ciclo = (t, step) => step === 6 ? { rebelde: (t % 6000) < 3200 ? sobe : cai } : null;
    S.nome('✘ ilegal', 'rebelde', 1.75, 6, 6, 'sim');
    S.p('camara', k(M.publico(), 1), '', [[0, at(-6.6, 0.4, 0)], [7, at(-5.6, 1.4, 0.95)]]);
    S.p('regmun', M.livro({ texto: ['REGULAMENTO', 'MUNICIPAL'], cor: 'azul', tinta: '#22384c', w: 1.6, h: 1.5 }), '', [[0, at(-3.6, 3.4, 0)], [7, at(-3.3, 3.3, 1)]]);
    for (let s = 0; s <= 7; s++) { const n = Math.max(1, Math.min(s, 5)); S.cam[s] = s < 6 ? { from: [2.0, 2.0 + n * 0.6, 7.6 + n * 1.75], at: [0, n * HL * 0.5, 0] } : { from: [0.6, 6, 20.5], at: [s === 6 ? -1.0 : -1.5, 2.1, 0] }; }
    return S;
  };

  /* Como fala o Estado connosco: to everyone (three ways), then with you (three ways). */
  CENAS.estado = function () {
    const S = nova(7);
    S.fixo(em(M.rua(17, 1.1), 0, 1.2), em(k(M.publico({ texto: 'O ESTADO' }), 1.2), 0, -3.0), em(casa(1.5, 0.95, 1.2, { portaX: -0.4 }), -6.4, 2.9), em(arvore(1), -7.9, -2.2), em(arvore(0.95), -3.0, -3.4), em(arvore(0.9), 8.0, 3.6));
    const pop = (name, obj, x, z, n, s = 1) => S.p(name, obj, '', [[0, at(x, z, 0)], [n, at(x, z, s)]]);
    pop('diario', M.papel({ titulo: ['Diário da', 'República'], linhas: ['Lei n.º', 'Decreto-Lei n.º', 'Portaria n.º'], w: 1.6, h: 2.1, cor: 'verde' }), 3.3, -1.2, 1);
    const edital = grupo(rbox(0.09, 1.75, 0.09, MAT.nogueira, -1.05, 0, 0, 0.01), rbox(0.09, 1.75, 0.09, MAT.nogueira, 1.05, 0, 0, 0.01), rbox(2.2, 1.2, 0.08, MAT.carvalho, 0, 0.5, 0, 0.02), rbox(2.36, 0.07, 0.3, MAT.telhado, 0, 1.75, 0.04, 0.01), em(pagina('EDITAL', ['corte de rua', 'sábado'], 0.9, 1.0, { titulo: 120, letra: 96 }), -0.52, 0.05, 1.1), em(pagina('AVISO', ['concurso', 'consulta'], 0.9, 1.0, { titulo: 120, letra: 96 }), 0.52, 0.05, 1.1));
    pop('edital', edital, -3.5, -1.0, 2);
    // the place itself speaks: a road sign, and the board of a building site with its licence number
    const stop = mesh(new T.CylinderGeometry(0.42, 0.42, 0.05, 40).rotateX(Math.PI / 2), laca('vermelho'), 0, 1.75, 0), sinal = grupo(cyl(0.035, 1.75, MAT.prata, 0, 0, -0.03, 10), stop, mesh(new T.CylinderGeometry(0.31, 0.31, 0.05, 40).rotateX(Math.PI / 2), MAT.cal, 0, 1.75, 0.01), em(chapa('30', 0.42, 0.34, null), 0, 0.045, 1.75));
    const obra = grupo(rbox(0.08, 1.4, 0.08, MAT.nogueira, -0.7, 0, 0, 0.01), rbox(0.08, 1.4, 0.08, MAT.nogueira, 0.7, 0, 0, 0.01), rbox(1.75, 1.0, 0.06, MAT.papel, 0, 0.5, 0.03, 0.01), em(pagina('OBRA', ['alvará n.º 27', 'prazo: 12 meses'], 1.66, 0.92, { titulo: 110, letra: 84 }), 0, 0.065, 1.0));
    pop('sinais', grupo(em(sinal, -1.5, 0.4), em(obra, 0.1, 0.5), em(k(M.andaime(), 0.9), 0.3, -0.9), rbox(1.9, 1.1, 0.9, H.tijolo, 0.3, 0, -1.5, 0.01)), 5.0, 3.2, 3);
    S.p('notif', M.papel({ titulo: 'NOTIFICAÇÃO', linhas: ['Ana', 'prazo: 10 dias'], w: 1.35, h: 1.5, cor: 'laranja', t: 90, letra: 88 }), 'voa', [[0, at(0, -1.6, 0, 1.2)], [4, at(-4.3, 3.3, 1)]]);
    S.p('ana', peao(C.foco, C.creme), 'anda', [[0, at(-5.35, 3.7, 0.8)], [5, at(-0.7, 0.2, 0.8)], [6, at(5.6, 0.2, 0.8)], [7, at(-5.35, 3.7, 0.8)]]);
    [[0.6, 0.1, C.azul], [1.7, -0.2, C.verde], [-1.9, 0.0, C.ouro]].forEach(([x, z, c], i) => S.p('v' + i, peao(c), 'anda', [[0, at(8.4 - i, 5.2, 0)], [5, at(x, z, 0.72)], [6, at(8.4 - i, 5.2, 0)]]));
    [['não concordo', -1.75, 'creme'], ['e os jovens?', 0.0, 'ouro'], ['boa ideia', 1.75, 'verde']].forEach(([t, x, c], i) => pop('b' + i, balao(t, 'navy', i), x, 0.1, 5, 0));
    ['b0', 'b1', 'b2'].forEach((n, i) => { S.R[n] = [[0, at([-1.75, 0.0, 1.85][i], 0, 0, 1.25)], [5, at([-1.75, 0.0, 1.85][i], 0, 0.95, 1.25)], [6, at(0, 0, 0, 1.25)]]; });
    pop('balcao', M.loja({ texto: 'LOJA DE CIDADÃO', cor: 'azul', w: 2.8 }), 6.3, -1.5, 6);
    S.R.sinais.push([6, { s: 0 }], [7, { s: 1 }]);                 // out of the way of the counter
    S.fala = [[], [], [], [], ['ana'], ['ana', 'v0', 'v1', 'v2'], ['ana'], []];
    S.nome('Ana', 'ana', 1.75, 0, 4);
    const larga = { from: [0, 6.4, 15.5], at: [0, 1.0, 0.2] };
    S.cam = [larga, { from: [3.0, 3.6, 7.6], at: [2.7, 1.2, -1.4] }, { from: [-3.0, 3.4, 7.4], at: [-3.2, 1.0, -1.0] }, { from: [4.4, 4.0, 12.4], at: [4.6, 1.0, 2.9] },
      { from: [-4.4, 3.8, 11.2], at: [-5.0, 0.9, 3.1] }, { from: [0, 4.2, 10.2], at: [0, 1.4, -0.4] }, { from: [5.9, 3.6, 8.2], at: [6.1, 0.9, -1.0] }, larga];
    return S;
  };

  /* ======================================================================
     4 · O MUNDO
     ====================================================================== */

  /* Migrar, emigrar, imigrar: two countries and a border; people who move, leave, arrive, flee. */
  CENAS.migrar = function () {
    const S = nova(5), Y = 0.07;
    S.fixo(em(M.chao(10.4, 6.6, MAT.relva, 2), -4.2, 0), em(M.chao(5.4, 5.0, fosco(0xd5e3ea), 4), 6.0, 0.8));
    // the border: a barrier with a guard's hut
    S.fixo(em(M.cancela({ comp: 2.6 }), 1.95, 1.6, 0), em(k(peao(C.navy), 0.6), 2.5, 0.0, 0));
    // Portugal: a village on the left, a city on the right
    [[-8.3, -1.8], [-7.0, -2.3], [-7.6, -0.5], [-5.9, -1.4]].forEach(([x, z], i) => S.fixo(em(casa(0.95, 0.6, 0.78, i === 2 ? { parede: 'granito' } : {}), x, z, Y)));
    S.fixo(em(M.campo(1.9, 1.0), -5.0, -2.5, Y), em(arvore(0.8), -8.8, -0.7, Y), em(arvore(0.7), -6.4, -0.5, Y), em(arvore(0.75), -3.8, -1.6, Y));
    [[-2.4, -1.9, 1.7], [-1.0, -2.0, 2.3], [0.3, -1.8, 1.8], [-1.7, -0.6, 1.3], [-0.4, -0.5, 1.5]].forEach(([x, z, h], i) => S.fixo(em(predio(1.0, h, ['foco', 'creme', 'ceu', 'ouro', 'creme'][i]), x, z, Y)));
    // the other country, and a place at war
    [[4.8, -0.4, 2.2], [6.2, -0.6, 2.8], [7.5, -0.2, 2.0]].forEach(([x, z, h], i) => S.fixo(em(predio(1.0, h, ['azul', 'creme', 'ceu'][i]), x, z, Y)));
    S.p('guerra', grupo(M.chao(3.4, 3.6, fosco(0xd9d2c6), 6), em(k(M.ruinas({ n: 2 }), 0.95), 0.1, -0.5, Y)), '', [[0, at(10.6, 0.2, 0)], [5, at(10.6, 0.2, 1)]]);
    const W = (x, z, s = 0.75) => at(x, z, s, Y);
    S.p('ana', viajante(C.foco, C.creme), 'anda', [[0, W(-7.6, 1.2)], [1, W(-3.2, 1.5)]]);
    S.p('rui', viajante(C.azul), 'anda', [[0, W(-0.6, 1.6)], [2, W(4.4, 1.9)]]);
    S.p('amina', viajante(C.verde), 'anda', [[0, W(7.4, 1.9)], [3, W(0.4, 2.2)]]);
    [[-7.8, 0.4, -3.4, 0.5], [-7.0, 0.6, -2.9, 2.4], [-6.2, 0.4, -1.4, 0.9], [-5.6, 0.2, -2.2, 1.0], [-6.6, 1.1, -0.2, 1.1], [-5.0, 0.8, -1.7, 2.3]].forEach(([x0, z0, x1, z1], i) =>
      S.p('e' + i, viajante([C.ouro, C.roxo, C.laranja, C.ceu, C.vermelho, C.creme][i]), 'anda', [[0, W(x0, z0, 0)], [4, W(x1, z1, 0.55)]]));
    S.p('ref', viajante(C.roxo), 'anda', [[0, W(9.8, 2.5, 0)], [5, W(0.9, 2.5, 0.75)]]);
    S.fala = [[], ['ana'], ['rui'], ['amina', 'rui'], [], ['ref']];
    S.nome('Portugal', [-4.2, 0, 3.4], 0, 0, 99, 'forte', 'b');
    S.nome('outro país', [6.0, 0, 3.4], 0, 0, 99, 'forte', 'b');
    S.nome('Ana', 'ana', 1.75, 0, 1);
    S.nome('Rui: emigrante', 'rui', 1.75, 2, 2, 'sim');
    S.nome('Rui: imigrante aqui', 'rui', 1.75, 3, 3);
    S.nome('Amina: imigrante', 'amina', 1.75, 3, 3, 'sim');
    S.nome('país em guerra', [10.6, 0, 2.4], 0, 5, 5, 'forte', 'b');
    S.nome('refugiado', 'ref', 1.75, 5, 5, 'sim');
    const larga = { from: [0, 7.4, 15.4], at: [0, 0.6, 0.1] };
    S.cam = [larga, { from: [-1.0, 7.0, 14.6], at: [-1.3, 0.7, 0.1] }, larga, larga, { from: [-1.4, 6.8, 14], at: [-2.0, 0.6, 0] }, { from: [1.5, 8.2, 17.4], at: [1.5, 0.6, 0.1] }];
    return S;
  };

  /* Porque se parte: what pushes out of one place, what pulls to another, and what stands in between. */
  CENAS.partir = function () {
    const S = nova(4), Y = 0.07;
    S.fixo(em(M.chao(6.4, 6.0, MAT.relva, 2), -5.6, 0), em(M.chao(6.4, 6.0, MAT.relva, 5), 5.6, 0));
    const mar = rbox(4.3, 0.03, 6.4, H.agua, 0, 0, 0, 0.012, 0.5); mar.castShadow = false; S.fixo(mar);
    S.fixo(em(casa(1, 0.62, 0.8), -7.9, 1.8, Y), em(arvore(0.8), -3.4, -2.2, Y), em(predio(1.0, 1.5, 'creme'), 7.9, 1.4, Y), em(arvore(0.8), 3.4, -2.2, Y));
    const ergue = (name, obj, x, z, n, s = 1) => S.p(name, obj, '', [[0, at(x, z, 0, Y)], [n, at(x, z, s, Y)]]);
    // repulsion, at the origin: a factory that closed, a street in ruins, a school with no pupils
    ergue('r0', grupo(k(M.fabrica(), 1), em(chapa('FECHADA', 1.2, 0.3, '#a2502e', '#ffffff'), -0.1, 0.5, 0.42)), -7.5, -1.6, 1);
    ergue('r1', k(M.ruinas({ n: 1 }), 0.95), -5.6, -1.8, 1);
    ergue('r2', grupo(casa(1.2, 0.75, 0.85, { chamine: false }), em(chapa('ESCOLA FECHADA', 1.15, 0.17, '#22384c', '#f6f3ec'), 0, 0.45, 0.64)), -4.1, -1.4, 1);
    // attraction, at the destination: work, freedom, the family that already lives there
    ergue('a0', grupo(k(M.fabrica(), 1), em(chapa('HÁ EMPREGO', 1.3, 0.3, '#6fa77a', '#ffffff'), -0.1, 0.5, 0.42)), 7.4, -1.6, 2);
    ergue('a1', M.pomba ? k(M.pomba({}), 0.85) : ball(0.4, MAT.cal, 0, 0.4, 0), 5.6, -1.7, 2);
    const fam = grupo(casa(1.1, 0.7, 0.85, { porta: 'verde' })); [[-0.5, 0.75, C.verde, 0.5], [0.05, 0.85, C.ouro, 0.5], [0.5, 0.75, C.azul, 0.36]].forEach(([x, z, c, s]) => fam.add(em(k(peao(c), s), x, z)));
    ergue('a2', fam, 4.1, -1.2, 2);
    // obstacles, in the water: distance, the price of the trip, papers, the language
    const marcos = grupo(); for (let i = 0; i < 4; i++) marcos.add(rbox(0.34, 0.34, 0.34, laca(i % 2 ? 'branco' : 'vermelho'), 0, i * 0.35, 0, 0.02)); marcos.add(em(chapa(['2 000', 'km'], 0.95, 0.5, '#fffdf6'), 0, 0.2, 1.2));
    const custo = grupo(em(H.pilha(9, 0.3), -0.36, 0), em(H.pilha(14, 0.3), 0.3, -0.1), em(H.pilha(5, 0.3), 0.05, 0.42));
    const papeis = M.papel({ titulo: 'VISTO', linhas: ['em espera'], w: 1.1, h: 1.35, cor: 'vermelho', t: 150, letra: 110 });
    const lingua = balao('???', 'navy');
    [['o0', marcos, -2.5, 'distância'], ['o1', custo, -1.2, 'custo da viagem'], ['o2', papeis, 1.2, 'papéis'], ['o3', lingua, 2.5, 'língua']].forEach(([n, o, z, t], i) => {
      const x = [-1.5, 1.1, -0.7, 1.2][i];
      S.p(n, o, '', [[0, at(x, z, 0, 0.03)], [3, at(x, z, 1, 0.03)]].concat(n === 'o2' ? [[4, at(x, z, 0, 0.03)]] : []));
      S.nome(t, n, [1.9, 1.35, 1.6, 1.35][i], 3, n === 'o2' ? 3 : 99);
    });
    S.p('ponte', grupo(rbox(5.0, 0.1, 0.9, MAT.carvalho, 0, 0.12, 0, 0.02), rbox(5.0, 0.05, 0.05, MAT.nogueira, 0, 0.55, -0.45, 0.01), ...[-2.3, -1.15, 0, 1.15, 2.3].map(x => rbox(0.05, 0.45, 0.05, MAT.nogueira, x, 0.15, -0.45, 0.008))), '', [[0, at(0, 1.0, 0)], [4, at(0, 1.0, 1)]]);
    S.p('rui', viajante(C.azul, C.creme), 'anda', [[0, at(-5.6, 1.1, 0.85, Y)], [1, at(-4.2, 1.1, 0.85, Y)], [2, at(-3.0, 1.1, 0.85, Y)], [4, at(4.6, 1.1, 0.85, 0.2)]]);
    S.fala = [[], ['rui'], ['rui'], ['rui'], []];
    S.nome('Rui', 'rui', 1.75, 0, 0);
    S.nome('lugar de origem', [-5.6, 0, 3.1], 0, 0, 99, 'forte', 'b');
    S.nome('lugar de destino', [5.6, 0, 3.1], 0, 0, 99, 'forte', 'b');
    [['r0', 'sem emprego', 1.85, 1], ['r1', 'guerra', 2.15, 1], ['r2', 'não poder estudar', 1.4, 1], ['a0', 'emprego', 1.85, 2], ['a1', 'liberdade', 2.0, 2], ['a2', 'família', 1.35, 2]].forEach(([n, t, y, de]) => S.nome(t, n, y, de, de));
    const larga = { from: [0, 6.6, 14.8], at: [0, 0.7, 0.1] };
    S.cam = [larga, { from: [-3.4, 5.4, 12], at: [-4.6, 0.8, 0] }, { from: [3.4, 5.4, 12], at: [4.6, 0.8, 0] }, { from: [0, 5.8, 12.5], at: [0, 0.8, 0.2] }, larga];
    return S;
  };

  /* O que é integrar: three ways of living together. The colour of the body is where a person comes from; the hat is the culture. */
  CENAS.integrar = function () {
    const S = nova(5);
    const X = [-5.8, 0, 5.8], Z = -0.4, AQUI = C.azul, CHEGA = C.foco;
    X.forEach((x, i) => { const p = mesh(new T.CylinderGeometry(2.35, 2.35, 0.03, 72), fosco([0xd3e0e8, 0xe3dacb, 0xd6e2d0][i]), x, 0.015, Z); p.castShadow = false; S.fixo(p); });
    const W = (x, z, extra) => Object.assign({ x, y: 0.03, z, s: 0.74 }, extra);
    const fora = (x, n) => ({ x: x - 0.5 + n, y: 0, z: 2.9, s: 0.74 });
    // 1 · assimilação: who arrives takes the colour of who was there
    [[-1.1, -0.9], [0.2, -1.3], [1.2, -0.6], [-0.3, 0.1]].forEach(([dx, dz], i) => S.p('a' + i, peao(AQUI), 'anda', [[0, W(X[0] + dx, Z + dz)]]));
    [[-1.2, 0.8], [0.9, 0.7]].forEach(([dx, dz], n) => S.p('an' + n, peao(CHEGA), 'anda', [[0, Object.assign(fora(X[0], n), { c: CHEGA, h: CHEGA })], [1, W(X[0] + dx, Z + dz, { c: AQUI, h: AQUI })]]));
    // 2 · multiculturalismo: side by side, with a hedge between them
    [[-1.3, -0.8], [-0.5, -1.3], [0.6, -1.0], [-0.2, 0.3]].forEach(([dx, dz], i) => S.p('b' + i, peao(AQUI), 'anda', [[0, W(X[1] + dx, Z + dz)], [2, W(X[1] - 1.5 + (i % 2) * 0.8, Z - 0.7 + Math.floor(i / 2) * 1.2)]]));
    [[1.0, -0.5], [1.4, 0.7]].forEach(([dx, dz], n) => S.p('bn' + n, peao(CHEGA), 'anda', [[0, fora(X[1], n)], [2, W(X[1] + dx, Z + dz)]]));
    const sebe = grupo(); for (let i = 0; i < 9; i++) sebe.add(ball(0.24, i % 2 ? MAT.copa : MAT.copa2, 0, 0.18, -1.85 + i * 0.46, 12));
    S.p('linha', sebe, '', [[0, at(X[1] + 0.15, Z, 0, 0.03)], [2, at(X[1] + 0.15, Z, 1, 0.03)]]);
    // 3 · interculturalidade: one table with dishes of both; each one takes something from the other (the head changes colour)
    const mesa = grupo(cyl(0.72, 0.07, MAT.carvalho, 0, 0.42, 0, 40), cyl(0.1, 0.42, MAT.nogueira, 0, 0, 0, 16)); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.5; mesa.add(cyl(0.15, 0.025, MAT.louca, Math.cos(a) * 0.47, 0.49, Math.sin(a) * 0.47, 20), ball(0.075, laca(i % 2 ? 'azul' : 'foco'), Math.cos(a) * 0.47, 0.54, Math.sin(a) * 0.47, 12)); }
    S.p('mesa', mesa, '', [[0, at(X[2], Z, 0, 0.03)], [3, at(X[2], Z, 1, 0.03)]]);
    const roda = n => [X[2] + Math.cos(n * Math.PI / 3 + 0.5) * 1.45, Z + Math.sin(n * Math.PI / 3 + 0.5) * 1.3];
    [[-1.2, -0.9], [0.1, -1.3], [1.2, -0.7], [-0.3, 0.3]].forEach(([dx, dz], i) => { const r = roda([0, 2, 3, 5][i]); S.p('c' + i, peao(AQUI), 'anda', [[0, W(X[2] + dx, Z + dz, { h: AQUI })], [3, W(r[0], r[1], { h: CHEGA })]]); });
    [1, 4].forEach((n, i) => { const r = roda(n); S.p('cn' + i, peao(CHEGA), 'anda', [[0, Object.assign(fora(X[2], i), { h: CHEGA })], [3, W(r[0], r[1], { h: AQUI })]]); });
    S.fala = [[], [], [], ['c0', 'c1', 'c2', 'c3', 'cn0', 'cn1'], [], []];
    S.nome('quem já cá estava', [X[1], 1.3, Z - 1.3], 0, 0, 0, 'forte');
    S.nome('quem chega', [X[1], 1.25, 2.9], 0, 0, 0, 'sim', 'e');
    ['Assimilação', 'Multiculturalismo', 'Interculturalidade'].forEach((t, i) => S.nome(t, [X[i], 0, Z + 2.5], 0, i + 1, 99, 'forte', 'b'));
    const larga = { from: [0, 6.0, 14.6], at: [0, 0.6, 0.5] }, perto = x => ({ from: [x * 0.96, 4.8, 9.5], at: [x, 0.7, 0.2] });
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
    const alto = s => { const e = el.querySelector(s); return e ? e.offsetHeight + 8 : 0; };   // what comes under the picture
    const corpo = el.querySelector('.m3-corpo'), msg = el.querySelector('.m3-msg');
    if (el.dataset.lugar === 'topo') {                          // the message keeps the height of its longest sentence, so the picture never jumps
      msg.style.minHeight = '';
      msg.style.minHeight = Math.max(...Array.from(msg.children, m => { m.style.display = 'block'; const h = m.offsetHeight; m.style.display = ''; return h; })) + 8 + 'px';
    }
    const free = window.innerHeight - corpo.getBoundingClientRect().top - alto('.m3-fonte') - alto('.m3-trilho') - 78;
    palco.style.height = Math.max(300, Math.round(free - (el.dataset.lugar === 'topo' ? alto('.m3-msg') : 0))) + 'px';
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
    for (const o of S.vivos) o.userData.vive(time / 1000, {}, dt);     // flags, smoke, drops of water

    const shot = S.cam[Math.min(step, S.cam.length - 1)];
    const back = Math.max(1, (cur.el.dataset.lugar === 'topo' ? 1.9 : 1.4) / camera.aspect);   // step back on tall, narrow screens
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
      const piece = typeof e.alvo === 'string' ? S.P[e.alvo] : null;
      if (piece) {
        point.copy(piece.position);
        point.y += e.y * piece.scale.x;
        if (piece.scale.x < 0.3) shown = false;
      } else point.set(...e.alvo);
      point.project(camera);
      if (point.z >= 1 || Math.abs(point.x) > 1 || Math.abs(point.y) > 1.15) shown = false;   // its point left the picture
      px = ((point.x + 1) / 2) * width; py = ((1 - point.y) / 2) * height;
      if (e.anc === 'e') { tx = 0; ty = -50; } else if (e.anc === 'o') { tx = -100; ty = -50; } else if (e.anc === 'b') { ty = 0; }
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
