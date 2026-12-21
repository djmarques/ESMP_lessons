/* ==========================================================================
   «O tabuleiro do mundo»: one 3D board for every animated chapter of this theme.
   Needs assets/vendor/three.min.js (three.js, 3D drawing) and mundo-mapa.js (the
   outlines of the countries). Loaded after app.js and filme.js.

   Every slide with the class "m3d" is one chapter. There is ONE renderer: on each
   chapter the canvas moves into that slide's .palco and the camera glides from
   where it was, so going from one chapter to the next is a camera move, not a cut.

   The board has two places:
     · the MAP: every country of the world raised from its real outline (Equal Earth
       projection, which keeps areas honest). Routes, ships, factories and people
       stand on it, at real longitudes and latitudes.
     · the TABLE («mesa»): a platform south of the map for the mechanisms that have
       no geography (the seesaw of the classes, the steam engine, the price chart).

   HOW A CHAPTER IS WRITTEN
   1. The words are in index.html, inside the slide: one <div class="cena"> per build.
        <p class="fala">     the sentence of that moment (large, at the bottom)
        <p class="nota" data-em="lisboa" data-t="2">   a note INSIDE the picture: it
            appears 2 seconds after the build and points at a place (see LUGARES), a
            piece of the chapter (its name in `pecas`), a country (PT, CN…), a point of the
            map ("70,-6" = longitude, latitude; "~70,-6" = the same without the line) or a free
            corner (@dir, @esq, @centro). class="nota conceito" is a definition card.
            data-lado = cima | baixo | esq | dir (where the note sits), data-ate = last
            build in which it stays on screen.
   2. What moves is in CAPITULOS (below): one entry per build, listing only what
      changes: `paises` (colours), `rotas` (lines with ships, planes, money…), `pecas`
      (factories, people…), `cam` (the camera shot). The state of a build is everything
      that changed up to it, so going back a build just works.

   Text is HTML (so it stays sharp and editable); code comments are in English and
   everything students read is in European Portuguese.
   ========================================================================== */
(function mundo3d() {
  "use strict";
  const slideEls = [...document.querySelectorAll(".slide.m3d")];
  if (!slideEls.length) return;
  const T = window.THREE, MAPA = window.MUNDO_MAPA;
  let renderer;
  try {
    if (!T || !MAPA) throw new Error("three.js or the map is missing");
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  } catch (error) {
    slideEls.forEach((s) => s.querySelector(".palco").classList.add("sem-3d"));   // the words still tell the story
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  const layer = document.createElement("div");                 // labels and notes over the picture
  layer.className = "m-camada";
  const SVG = "http://www.w3.org/2000/svg";
  const wires = document.createElementNS(SVG, "svg");          // the lines from each note to what it points at
  wires.setAttribute("class", "m-fios");
  layer.append(wires);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(28, 1.6, 0.1, 400);
  scene.add(new T.HemisphereLight(0xffffff, 0x27323b, 1.8));
  const sun = new T.DirectionalLight(0xfff0dc, 2.5);
  sun.position.set(-12, 26, 16);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 90 });
  sun.shadow.bias = -0.0005;
  sun.shadow.radius = 4;
  scene.add(sun);

  /* ---------- Colours: the site's palette ---------- */
  const C = {
    mar: 0x1f3443, borda: 0x1a232b, terra: 0x626e79, fronteira: 0x141c23, mesa: 0x2a3640, tampo: 0xd8d1c2,
    creme: 0xf6f3ec, foco: 0xf0a673, laranja: 0xa44a16, azul: 0x2f6e9e, ceu: 0x7fb0d0, verde: 0x5e7a3a, ouro: 0xd9b24c,
    roxo: 0xb07ab0, vermelho: 0xb5432f, escuro: 0x2e353c, cinza: 0x6b7680, navy: 0x1e2a33, madeira: 0x8a6a46, carvao: 0x22262b,
  };
  const cor = (c, fallback = C.foco) => (typeof c === "number" ? c : C[c] !== undefined ? C[c] : fallback);
  // what travels on a route: its colour, how long one trip takes (seconds) and whether it sails or flies
  const TIPOS = {
    nau: { cor: C.creme, dur: 11, mar: true }, vapor: { cor: C.creme, dur: 8, mar: true }, cargueiro: { cor: C.foco, dur: 10, mar: true },
    aviao: { cor: C.creme, dur: 4.5 }, mercadorias: { cor: C.foco, dur: 4, pontos: true }, dinheiro: { cor: C.ouro, dur: 3, pontos: true },
    cultura: { cor: C.roxo, dur: 3.6, pontos: true }, dados: { cor: C.ceu, dur: 1.6, pontos: true }, gente: { cor: C.creme, dur: 7 },
    fio: { cor: C.ceu, dur: 1.2, pontos: true, mar: true }, carta: { cor: C.creme, dur: 9, mar: true },
    petroleiro: { cor: C.ouro, dur: 10, mar: true }, oleoduto: { cor: C.navy, dur: 2.4, pontos: true },
  };

  /* ---------- Building blocks ---------- */
  const clay = (color, extra) => new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.8, metalness: 0 }, extra));
  function mesh(geometry, material, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geometry, material);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    return m;
  }
  const mat = (c) => (typeof c === "number" ? clay(c) : c);
  const box = (w, h, d, c, x, y, z) => mesh(new T.BoxGeometry(w, h, d), mat(c), x, y, z);
  const cyl = (r, h, c, x, y, z, seg = 24, r2) => mesh(new T.CylinderGeometry(r2 === undefined ? r : r2, r, h, seg), mat(c), x, y, z);
  const ball = (r, c, x, y, z) => mesh(new T.SphereGeometry(r, 16, 12), mat(c), x, y, z);
  const group = (...kids) => { const g = new T.Group(); kids.forEach((k) => g.add(k)); return g; };
  const PAWN = [[0, 0], [0.44, 0], [0.46, 0.09], [0.31, 0.18], [0.2, 0.52], [0.16, 0.8], [0.28, 0.86], [0.28, 0.93], [0.14, 0.97]];
  const pawnGeo = new T.LatheGeometry(PAWN.map(([x, y]) => new T.Vector2(x, y)), 20);
  const headGeo = new T.SphereGeometry(0.27, 16, 12);
  function pawn(material, size = 0.5) {
    const g = group(mesh(pawnGeo, material), mesh(headGeo, material, 0, 1.16, 0));
    g.scale.setScalar(size);
    return g;
  }
  const glow = (c, k = 0.9) => clay(c, { emissive: c, emissiveIntensity: k });
  const ease = (v, goal, dt, k = 3) => v + (goal - v) * (1 - Math.exp(-dt * k));
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const anchor = (parent, x, y, z) => { const o = new T.Object3D(); o.position.set(x, y, z); parent.add(o); return o; };

  /* ======================================================================
     The map. Board coordinates: x to the east, z to the south. The Equator is z = 0.
     ====================================================================== */
  const S = MAPA.scale, A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M = Math.sqrt(3) / 2;
  /** Longitude and latitude (degrees) → [x, z] on the board (the same formula as tools/build_mundo.js). */
  function geo(lon, lat) {
    const l = lon * Math.PI / 180, p = lat * Math.PI / 180;
    const t = Math.asin(M * Math.sin(p)), t2 = t * t, t6 = t2 * t2 * t2;
    return [S * l * Math.cos(t) / (M * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2))), -S * t * (A1 + A2 * t2 + t6 * (A3 + A4 * t2))];
  }
  // the countries the story names: code used in CAPITULOS → [ISO numeric code in the map file, name on the board]
  const PAISES = {
    PT: ["620", "Portugal"], ES: ["724", "Espanha"], FR: ["250", "França"], GB: ["826", "Reino Unido"], DE: ["276", "Alemanha"], IT: ["380", "Itália"],
    NL: ["528", "Países Baixos"], PL: ["616", "Polónia"], UA: ["804", "Ucrânia"], RU: ["643", "Rússia"], TR: ["792", "Turquia"], SY: ["760", "Síria"],
    EG: ["818", "Egito"], SA: ["682", "Arábia Saudita"], AE: ["784", "Emirados Árabes Unidos"], IN: ["356", "Índia"], BD: ["050", "Bangladesh"],
    CN: ["156", "China"], TW: ["158", "Taiwan"], KR: ["410", "Coreia do Sul"], JP: ["392", "Japão"], VN: ["704", "Vietname"], ID: ["360", "Indonésia"],
    AU: ["036", "Austrália"], CD: ["180", "República Democrática do Congo"], AO: ["024", "Angola"], GH: ["288", "Gana"], NG: ["566", "Nigéria"],
    ZA: ["710", "África do Sul"], ET: ["231", "Etiópia"], MA: ["504", "Marrocos"], US: ["840", "Estados Unidos"], CA: ["124", "Canadá"], MX: ["484", "México"],
    BR: ["076", "Brasil"], AR: ["032", "Argentina"], PE: ["604", "Peru"], BO: ["068", "Bolívia"], CU: ["192", "Cuba"], HT: ["332", "Haiti"], VE: ["862", "Venezuela"],
    CO: ["170", "Colômbia"], CH: ["756", "Suíça"], IR: ["364", "Irão"], PK: ["586", "Paquistão"],
    IQ: ["368", "Iraque"], KW: ["414", "Kuwait"], QA: ["634", "Catar"], OM: ["512", "Omã"],
    SE: ["752", "Suécia"], NO: ["578", "Noruega"], FI: ["246", "Finlândia"], DK: ["208", "Dinamarca"], IE: ["372", "Irlanda"], BE: ["056", "Bélgica"],
    AT: ["040", "Áustria"], GR: ["300", "Grécia"], CZ: ["203", "Chéquia"], HU: ["348", "Hungria"], RO: ["642", "Roménia"], CL: ["152", "Chile"],
    NZ: ["554", "Nova Zelândia"], PH: ["608", "Filipinas"], TH: ["764", "Tailândia"], MY: ["458", "Malásia"],
  };
  // places: name → [longitude, latitude]
  const LUGARES = {
    lisboa: [-9.14, 38.72], sines: [-8.87, 37.95], porto: [-8.6, 41.15], sevilha: [-6.0, 37.2], londres: [-0.1, 51.5], manchester: [-2.4, 53.5], liverpool: [-3.0, 53.4],
    paris: [2.35, 48.86], frankfurt: [8.68, 50.11], berlim: [13.4, 52.5], roterdao: [4.3, 52.0], veneza: [12.4, 45.4], moscovo: [37.6, 55.75], varsovia: [21, 52.2], kiev: [30.5, 50.45],
    alexandria: [29.9, 31.2], suez: [32.55, 30.2], damasco: [36.3, 33.5], istambul: [29, 41], dubai: [55.3, 25.2], adem: [45, 12.6],
    calecute: [75.8, 11.3], goa: [73.9, 15.4], mumbai: [72.9, 19.1], deli: [77.2, 28.6], daca: [90.4, 23.8], malaca: [102.2, 2.2], singapura: [103.8, 1.3],
    macau: [113.5, 22.2], shenzhen: [114.1, 22.6], xangai: [121.5, 31.2], pequim: [116.4, 39.9], taiwan: [121, 23.8], seul: [127, 37.5], toquio: [139.7, 35.7], sydney: [151.2, -33.9],
    kolwezi: [25.5, -10.7], daressalam: [39.3, -6.8], mina: [-1.35, 5.1], luanda: [13.2, -8.8], lagos: [3.4, 6.5], cabo: [18.5, -34.4], adisabeba: [38.7, 9],
    california: [-121.9, 37.3], hollywood: [-118.3, 34.1], novaiorque: [-74, 40.7], filadelfia: [-75.2, 39.95], novaorleaes: [-90.1, 29.95], detroit: [-83, 42.3],
    mexico: [-99.1, 19.4], caraibas: [-70.5, 18.6], baia: [-38.5, -13], rio: [-43.2, -22.9], saopaulo: [-46.6, -23.5], potosi: [-65.8, -19.6], lima: [-77, -12],
    ormuz: [56.45, 26.5], rastanura: [50.1, 26.6], ghawar: [49.2, 24.9], basra: [47.6, 30.6], abudhabi: [54.2, 24.0], khuzestan: [49.6, 31.6], yanbu: [38.1, 24.1], fujairah: [56.4, 25.2],
    jamnagar: [70, 22.4], ningbo: [121.8, 29.9], panama: [-79.7, 9.1],
    atlantico: [-35, 30], atlsul: [-15, -15], indico: [70, -12], pacifico: [-150, 10],
  };
  const SEA = { x0: -19.7, x1: 19.7, z0: -9.9, z1: 8.0 };
  scene.add(box(SEA.x1 - SEA.x0, 0.5, SEA.z1 - SEA.z0, C.mar, 0, -0.25, (SEA.z0 + SEA.z1) / 2), box(SEA.x1 - SEA.x0 + 0.5, 0.3, SEA.z1 - SEA.z0 + 0.5, C.borda, 0, -0.52, (SEA.z0 + SEA.z1) / 2));

  /** Polygons [[outline, holes…], …] in map units → one extruded geometry, lying on y = 0. */
  function slab(polys, depth) {
    const shapes = polys.map(([outer, ...holes]) => {
      const sh = new T.Shape(outer.map(([x, y]) => new T.Vector2(x, y)));
      holes.forEach((h) => sh.holes.push(new T.Path(h.map(([x, y]) => new T.Vector2(x, y)))));
      return sh;
    });
    const g = new T.ExtrudeGeometry(shapes, { depth, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);                                   // shape y (north) → board −z; extrusion → up
    return g;
  }
  const lineMat = new T.LineBasicMaterial({ color: C.fronteira, transparent: true, opacity: 0.7 });
  function outline(polys, y) {
    const pts = [];
    for (const poly of polys) for (const ring of poly) for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length];
      pts.push(a[0], y, -a[1], b[0], y, -b[1]);
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
    return new T.LineSegments(g, lineMat);
  }
  const tiles = {};                                            // ISO numeric code → the country's slab
  for (const id in MAPA.countries) {
    const polys = MAPA.countries[id];
    const material = clay(C.terra, { roughness: 0.75 });
    const land = mesh(slab(polys, 0.3), material); land.castShadow = false;   // flat land only receives shadows: lighter for the classroom computer
    const m = group(land, outline(polys, 0.302));
    m.position.y = -0.14;
    scene.add(m);
    const big = polys.map((p) => p[0]).sort((a, b) => b.length - a.length)[0];   // the label stands in the middle of the largest piece
    let x0 = 99, x1 = -99, y0 = 99, y1 = -99;
    for (const [x, y] of big) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    tiles[id] = { m, mat: material, x: (x0 + x1) / 2, z: -(y0 + y1) / 2, y: -0.14, color: new T.Color(C.terra) };
  }
  // where a few large countries should carry their name and their notes (the middle of the outline is not always a good spot)
  const CENTROS = { US: [-98, 39], CA: [-105, 57], RU: [60, 60], CN: [104, 35], IN: [79, 22], BR: [-52, -10], FR: [2.5, 46.8], GB: [-1.5, 52.8], ID: [114, -1], JP: [138.5, 36.5], PT: [-8, 39.6],
    SA: [44.5, 23.5], IR: [54, 32.5], IQ: [43.5, 33], OM: [57.2, 21.5], AE: [54.3, 23.3], QA: [51.2, 25.3], KW: [47.6, 29.3] };
  for (const code in CENTROS) { const t = tiles[PAISES[code][0]]; if (t) [t.x, t.z] = geo(...CENTROS[code]); }

  // the Equator: a thin line across the map
  const equator = box(SEA.x1 - SEA.x0 - 0.6, 0.03, 0.05, glow(C.foco, 0.6), 0, 0.36, 0); equator.castShadow = false; equator.visible = false; scene.add(equator);

  // the table: a platform south of the map
  const MESA = { x: 0, z: SEA.z1 + 8, w: 15.6, d: 7.6 };
  const mesa = group(box(MESA.w, 0.5, MESA.d, C.mesa, 0, -0.25, 0), box(MESA.w + 0.5, 0.3, MESA.d + 0.5, C.borda, 0, -0.52, 0), box(MESA.w - 1, 0.06, MESA.d - 1, C.tampo, 0, 0.03, 0));
  mesa.position.set(MESA.x, -4, MESA.z); mesa.visible = false; scene.add(mesa);

  // city lights: [longitude, latitude] of large cities, most populated regions first (used for people, phones, the internet)
  const CIDADES = [[139.7, 35.7], [77.2, 28.6], [121.5, 31.2], [90.4, 23.8], [-46.6, -23.5], [-99.1, 19.4], [31.2, 30], [116.4, 39.9], [72.9, 19.1], [135.5, 34.7],
    [-74, 40.7], [67, 24.9], [106.8, -6.2], [3.4, 6.5], [29, 41], [88.4, 22.6], [121, 14.6], [113.3, 23.1], [-43.2, -22.9], [114.1, 22.6], [74.3, 31.5], [77.6, 13],
    [-118.2, 34.1], [37.6, 55.75], [80.3, 13.1], [-58.4, -34.6], [15.3, -4.3], [2.35, 48.86], [-0.1, 51.5], [100.5, 13.75], [127, 37.5], [78.5, 17.4], [106.6, 10.8],
    [-77, -12], [-74.1, 4.7], [51.4, 35.7], [104.1, 30.7], [13.2, -8.8], [32.6, 15.6], [39.3, -6.8], [44.4, 33.3], [-87.6, 41.9], [28, -26.2], [36.8, -1.3], [103.8, 1.3],
    [-3.7, 40.4], [13.4, 52.5], [12.5, 41.9], [-9.14, 38.72], [151.2, -33.9], [-79.4, 43.7], [-95.4, 29.8], [38.7, 9], [-4, 5.3], [46.7, 24.7], [69.2, 41.3], [108.9, 34.3],
    [126.6, 45.8], [85.3, 27.7], [96.2, 16.8], [-70.7, -33.4], [-66.9, 10.5], [7.5, 9.1], [30.5, 50.45], [21, 52.2], [-122.4, 37.8], [-80.2, 25.8], [55.3, 25.2], [144.9, -37.8],
    [18.4, -33.9], [-17.4, 14.7], [174.8, -36.8], [-157.8, 21.3], [10.2, 36.8], [3.1, 36.7], [-7.6, 33.6], [91.8, 26.1], [123.4, 41.8], [112.5, 37.9], [79.9, 6.9]];
  const lights = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1 }), CIDADES.length);
  lights.instanceMatrix.setUsage(T.DynamicDrawUsage); lights.frustumCulled = false; lights.castShadow = false; lights.visible = false; scene.add(lights);
  const cityAt = CIDADES.map(([lon, lat]) => geo(lon, lat)), cityOn = CIDADES.map(() => 0), dummy = new T.Object3D();

  // waves: rings that spread from a place (a crisis, a piece of news)
  const waves = [0, 1, 2].map(() => { const r = mesh(new T.RingGeometry(0.94, 1, 64), new T.MeshBasicMaterial({ color: C.foco, transparent: true, side: T.DoubleSide, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.castShadow = r.receiveShadow = false; r.visible = false; scene.add(r); return r; });

  /* ======================================================================
     Props. Each builder returns a group standing on y = 0; userData.h is its height
     (where a note points), userData.anda = it walks (hops), userData.vive(t, p, dt) =
     how it moves by itself, userData.ancoras = named points for notes.
     ====================================================================== */
  const PROPS = {
    peao(p) { const m = clay(cor(p.cor), { roughness: 0.55 }); const g = group(pawn(m, 0.62)); g.userData = { h: 0.95, anda: true, mat: m }; return g; },
    pessoas(p) {                                               // a small crowd
      const m = clay(cor(p.cor, C.creme), { roughness: 0.55 }), g = group(), n = p.n || 5, cols = Math.ceil(Math.sqrt(n));
      for (let i = 0; i < n; i++) { const q = pawn(m, 0.4); q.position.set((i % cols - (cols - 1) / 2) * 0.42 + (Math.floor(i / cols) % 2) * 0.12, 0, (Math.floor(i / cols) - (Math.ceil(n / cols) - 1) / 2) * 0.42); g.add(q); }
      g.userData = { h: 0.75, anda: true, mat: m }; return g;
    },
    sede(p) {                                                  // headquarters: a tall office block
      const m = clay(cor(p.cor, C.creme)), g = group(box(0.8, 1.7, 0.8, m, 0, 0.85, 0), box(0.86, 0.08, 0.86, C.navy, 0, 1.74, 0));
      for (let f = 0; f < 4; f++) g.add(box(0.82, 0.1, 0.82, 0x9fb9cc, 0, 0.35 + f * 0.36, 0));
      g.userData = { h: 1.9, mat: m }; return g;
    },
    fabrica(p) {
      const m = clay(cor(p.cor, C.laranja)), smoke = [0, 1, 2].map((i) => ball(0.13, clay(0xcfd6dc, { transparent: true, opacity: 0.8 }), 0.32, 1.5 + i * 0.25, -0.1));
      const g = group(box(1.1, 0.55, 0.8, m, 0, 0.275, 0), box(0.55, 0.12, 0.8, C.navy, -0.275, 0.63, 0), box(0.55, 0.12, 0.8, C.navy, 0.275, 0.6, 0), cyl(0.11, 0.9, C.creme, 0.32, 0.9, -0.1, 12), ...smoke);
      smoke.forEach((s) => { s.castShadow = false; });
      g.userData = { h: 1.5, mat: m, base: cor(p.cor, C.laranja), vive(t, q) { smoke.forEach((s, i) => { const u = (t * 0.5 + i / 3) % 1; s.position.y = 1.4 + u * 0.9; s.scale.setScalar(q.parada ? 0.001 : 0.6 + u); s.material.opacity = 0.8 * (1 - u); }); } };
      return g;
    },
    loja(p) {                                                  // a shop with an awning
      const m = clay(cor(p.cor, C.foco)), g = group(box(0.7, 0.5, 0.6, C.creme, 0, 0.25, 0), box(0.8, 0.12, 0.72, m, 0, 0.56, 0), box(0.2, 0.3, 0.04, C.navy, 0, 0.15, 0.31));
      g.userData = { h: 0.8, mat: m, base: cor(p.cor, C.foco) }; return g;
    },
    mina() {                                                   // a pit with ore
      const g = group(cyl(0.6, 0.12, C.escuro, 0, 0.06, 0, 20));
      [[-0.2, 0.1], [0.15, -0.1], [0.05, 0.22], [-0.05, -0.25]].forEach(([x, z], i) => g.add(mesh(new T.IcosahedronGeometry(0.2 - i * 0.02, 0), clay(i % 2 ? 0x4b6f9c : 0x39536f, { flatShading: true, metalness: 0.4, roughness: 0.5 }), x, 0.26, z)));
      g.userData = { h: 0.65 }; return g;
    },
    templo(p) {                                                // a bank or a stock exchange
      const c = cor(p.cor, C.creme), g = group(box(1.3, 0.14, 0.9, c, 0, 0.07, 0), box(1.3, 0.14, 0.9, c, 0, 0.95, 0));
      for (let i = 0; i < 4; i++) g.add(cyl(0.07, 0.75, c, -0.48 + i * 0.32, 0.52, 0.3, 10));
      g.add(box(1.0, 0.7, 0.5, 0xcfc6b4, 0, 0.5, -0.12), box(1.1, 0.16, 0.7, C.ouro, 0, 1.1, 0));
      g.userData = { h: 1.35 }; return g;
    },
    forte(p) {                                                 // a trading post: a small fort with a flag
      const c = cor(p.cor, C.creme), g = group(box(0.6, 0.4, 0.6, c, 0, 0.2, 0), cyl(0.2, 0.7, c, 0, 0.35, 0, 12), cyl(0.02, 0.6, C.navy, 0, 1.0, 0, 6), box(0.26, 0.16, 0.02, cor(p.bandeira, C.laranja), 0.14, 1.2, 0));
      g.userData = { h: 1.35 }; return g;
    },
    telemovel() {
      const g = group(box(0.5, 0.95, 0.07, C.navy, 0, 0.62, 0), box(0.42, 0.8, 0.02, glow(C.ceu, 0.7), 0, 0.64, 0.04), cyl(0.3, 0.1, C.borda, 0, 0.05, 0, 20));
      g.rotation.x = -0.25; g.userData = { h: 1.25, vive(t) { g.rotation.y = Math.sin(t * 0.9) * 0.5; } }; return g;
    },
    caixas(p) {                                                // goods: a small pile of crates
      const c = cor(p.cor, C.foco), g = group(box(0.34, 0.3, 0.34, c, -0.18, 0.15, 0), box(0.34, 0.3, 0.34, c, 0.2, 0.15, 0.05), box(0.34, 0.3, 0.34, c, 0, 0.45, 0));
      g.userData = { h: 0.75 }; return g;
    },
    moedas() {
      const m = clay(C.ouro, { metalness: 0.6, roughness: 0.35 }), g = group();
      [[0, 0, 5], [0.32, 0.1, 3], [-0.28, 0.14, 2]].forEach(([x, z, n]) => { for (let i = 0; i < n; i++) g.add(cyl(0.16, 0.06, m, x + (i % 2) * 0.02, 0.03 + i * 0.065, z, 18)); });
      g.userData = { h: 0.5 }; return g;
    },
    papeis() {                                                 // credit papers: a stack of sheets with a seal
      const g = group(); for (let i = 0; i < 5; i++) { const s = box(0.5, 0.03, 0.66, C.creme, (i % 2) * 0.04, 0.02 + i * 0.035, 0); s.rotation.y = (i - 2) * 0.09; g.add(s); }
      g.add(cyl(0.09, 0.03, C.vermelho, 0.12, 0.2, 0.2, 14)); g.userData = { h: 0.4 }; return g;
    },
    terra() {                                                  // land: a field with a small castle
      const g = group(box(1.8, 0.16, 1.4, C.verde, 0, 0.08, 0), box(0.5, 0.5, 0.5, 0xb9b2a3, -0.45, 0.41, -0.2), cyl(0.16, 0.8, 0xb9b2a3, -0.2, 0.56, -0.45, 10), cyl(0.16, 0.8, 0xb9b2a3, -0.7, 0.56, -0.45, 10));
      for (let i = 0; i < 4; i++) g.add(box(0.9, 0.03, 0.06, 0x7d9a52, 0.35, 0.175, -0.4 + i * 0.28));
      g.userData = { h: 1.05 }; return g;
    },
    antena(p) {                                                // a broadcasting mast
      const tip = ball(0.1, glow(cor(p.cor, C.ceu), 1.2), 0, 1.5, 0), g = group(cyl(0.12, 1.4, C.creme, 0, 0.7, 0, 8, 0.02), cyl(0.3, 0.08, C.navy, 0, 0.04, 0, 16), tip);
      g.userData = { h: 1.7, vive(t) { tip.scale.setScalar(1 + 0.5 * Math.abs(Math.sin(t * 4))); } }; return g;
    },
    cartaz(p) {                                                // an advertising billboard
      const g = group(cyl(0.05, 1.0, C.navy, -0.5, 0.5, 0, 8), cyl(0.05, 1.0, C.navy, 0.5, 0.5, 0, 8), box(1.6, 0.8, 0.08, glow(cor(p.cor, C.foco), 0.5), 0, 1.3, 0));
      g.userData = { h: 1.8 }; return g;
    },
    carvao() { const g = group(); [[0, 0], [0.25, 0.1], [-0.2, 0.15], [0.05, -0.2], [0.1, 0.05]].forEach(([x, z], i) => g.add(mesh(new T.IcosahedronGeometry(0.2, 0), clay(C.carvao, { flatShading: true }), x, i === 4 ? 0.42 : 0.17, z))); g.userData = { h: 0.7 }; return g; },
    fardo(p) { const g = group(box(0.5, 0.36, 0.36, cor(p.cor, C.creme), 0, 0.18, 0), box(0.06, 0.38, 0.38, C.madeira, -0.12, 0.18, 0), box(0.06, 0.38, 0.38, C.madeira, 0.12, 0.18, 0)); g.userData = { h: 0.5 }; return g; },
    torre() {                                                  // an oil well: a derrick and a nodding pump
      const legs = mesh(new T.ConeGeometry(0.34, 1.2, 4, 1, true), clay(C.navy, { wireframe: true }), 0, 0.6, 0), arm = box(0.7, 0.07, 0.07, C.laranja, 0.45, 0.42, 0);
      const g = group(cyl(0.42, 0.06, C.escuro, 0, 0.03, 0, 18), legs, cyl(0.03, 1.2, C.navy, 0, 0.6, 0, 6), box(0.1, 0.4, 0.1, C.navy, 0.45, 0.2, 0), arm, ball(0.09, glow(C.ouro, 0.8), 0, 1.25, 0));
      g.userData = { h: 1.4, vive(t) { arm.rotation.z = Math.sin(t * 2.2) * 0.35; } }; return g;
    },
    refinaria() {                                              // a refinery: storage tanks, distillation towers and a flare
      const flame = ball(0.09, glow(0xff7a2a, 1.6), 0.55, 1.45, -0.2);
      const g = group(box(1.5, 0.08, 1.0, C.escuro, 0, 0.04, 0), cyl(0.26, 0.42, C.creme, -0.45, 0.29, 0.2, 18), cyl(0.26, 0.42, C.creme, 0.1, 0.29, 0.25, 18), cyl(0.2, 0.34, 0xcfc6b4, -0.2, 0.25, -0.25, 16),
        cyl(0.09, 1.0, 0x9fb9cc, 0.35, 0.58, -0.2, 10), cyl(0.07, 0.8, 0x9fb9cc, 0.15, 0.48, -0.3, 10), cyl(0.03, 1.3, C.navy, 0.55, 0.73, -0.2, 6), flame);
      g.userData = { h: 1.6, vive(t, q) { flame.scale.setScalar(q.parada ? 0.001 : 1 + 0.35 * Math.sin(t * 9)); } }; return g;
    },
    posto(p) {                                                 // a filling station: a canopy and two pumps
      const m = clay(cor(p.cor, C.laranja)), g = group(box(1.0, 0.07, 0.7, m, 0, 0.72, 0), cyl(0.04, 0.7, C.creme, -0.4, 0.35, 0, 8), cyl(0.04, 0.7, C.creme, 0.4, 0.35, 0, 8), box(0.14, 0.3, 0.1, C.creme, -0.15, 0.15, 0), box(0.14, 0.3, 0.1, C.creme, 0.15, 0.15, 0), box(1.0, 0.03, 0.7, C.escuro, 0, 0.015, 0));
      g.userData = { h: 0.95, mat: m }; return g;
    },
    petroleiro: () => vessel("petroleiro"),
    nau: () => vessel("nau"), vapor: () => vessel("vapor"), cargueiro: () => vessel("cargueiro"), aviao: () => vessel("aviao"),
    /* ----- mechanisms on the table ----- */
    balanca(p) {                                               // a seesaw: land and the noble on the left, papers, coins and the merchant on the right
      const plank = group(box(7, 0.14, 1.6, C.madeira, 0, 0, 0));
      const left = group(PROPS.terra({})), right = group(PROPS.papeis({}), PROPS.moedas({}), PROPS.nau({}));
      left.children[0].position.set(0, 0.07, 0); const noble = pawn(clay(C.azul, { roughness: 0.55 }), 0.62); noble.position.set(0.55, 0.23, 0.3); left.add(noble);
      right.children[0].position.set(-0.5, 0.07, 0.3); right.children[1].position.set(0.2, 0.07, 0.45); right.children[2].position.set(0.3, 0.07, -0.35); right.children[2].scale.setScalar(0.9);
      const merchant = pawn(clay(C.laranja, { roughness: 0.55 }), 0.62); merchant.position.set(-0.3, 0.07, -0.25); right.add(merchant);
      left.position.x = -2.4; right.position.x = 2.4; plank.add(left, right); plank.position.y = 1.0;
      const g = group(mesh(new T.ConeGeometry(0.7, 1.0, 4), clay(C.navy), 0, 0.5, 0), plank);
      const aL = anchor(left, 0, 1.3, 0), aR = anchor(right, 0, 1.2, 0);
      let tilt = 0, sl = 0, sr = 0;
      g.userData = { h: 2.4, ancoras: { esq: aL, dir: aR }, vive(t, q, dt) {
        tilt = ease(tilt, q.inclina || 0, dt, 1.6); plank.rotation.z = -tilt * 0.2;
        sl = ease(sl, q.esq === 0 ? 0 : 1, dt, 4); sr = ease(sr, q.dir ? 1 : 0, dt, 4);
        left.scale.setScalar(Math.max(0.001, sl)); right.scale.setScalar(Math.max(0.001, sr)); left.visible = sl > 0.02; right.visible = sr > 0.02;
      } };
      return g;
    },
    maquina(p) {                                               // the steam engine, from coal to loom
      const fire = box(0.5, 0.4, 0.06, glow(0xff7a2a, 1.4), -3.4, 0.45, 0.62), puffs = [0, 1, 2, 3].map(() => ball(0.2, clay(0xe8edf1, { transparent: true, opacity: 0.85 }), -1.2, 2.4, 0));
      puffs.forEach((s) => { s.castShadow = false; });
      const coal = PROPS.carvao({}); coal.position.set(-5.2, 0, 0.2); coal.scale.setScalar(1.5);
      const furnace = group(box(1.3, 1.1, 1.2, 0x7a3b22, -3.4, 0.55, 0), fire);
      const boiler = group(mesh(new T.CylinderGeometry(0.75, 0.75, 2.6, 28), clay(C.azul, { metalness: 0.3, roughness: 0.5 }), -1.2, 1.25, 0), cyl(0.16, 0.9, C.navy, -1.2, 2.3, 0, 12), box(0.2, 0.9, 0.2, C.navy, -2.1, 0.45, 0), box(0.2, 0.9, 0.2, C.navy, -0.3, 0.45, 0), ...puffs);
      boiler.children[0].rotation.z = Math.PI / 2;
      const rod = box(1.5, 0.1, 0.1, 0xcfd6dc, 2.0, 1.25, 0.5), piston = box(0.16, 0.5, 0.5, C.creme, 1.3, 1.25, 0.5);
      const cylinder = group(mesh(new T.CylinderGeometry(0.4, 0.4, 1.3, 24, 1, true), clay(C.cinza, { side: T.DoubleSide, transparent: true, opacity: 0.55 }), 1.0, 1.25, 0.5), box(0.5, 0.2, 0.2, C.azul, 0.2, 1.25, 0.25), piston, rod, box(0.3, 1.0, 0.8, C.navy, 1.0, 0.5, 0.5));
      cylinder.children[0].rotation.z = Math.PI / 2;
      const spokes = group(); for (let i = 0; i < 4; i++) { const s = box(1.9, 0.08, 0.08, C.creme, 0, 0, 0); s.rotation.z = i * Math.PI / 4; spokes.add(s); }
      const pin = cyl(0.08, 0.3, C.ouro, 0.6, 0, 0.15, 10); pin.rotation.x = Math.PI / 2;
      const wheel = group(mesh(new T.TorusGeometry(1.0, 0.1, 10, 40), clay(C.laranja)), spokes, pin); wheel.position.set(4.0, 1.25, 0.2);
      const wheelBox = group(wheel, box(0.3, 1.25, 0.3, C.navy, 4.0, 0.6, -0.1));
      const shuttle = box(0.3, 0.12, 0.2, C.laranja, 6.3, 1.12, 0);
      const loom = group(box(1.7, 0.1, 1.2, C.madeira, 6.3, 1.0, 0), box(0.1, 1.0, 0.1, C.madeira, 5.5, 0.5, -0.55), box(0.1, 1.0, 0.1, C.madeira, 7.1, 0.5, -0.55), box(0.1, 1.0, 0.1, C.madeira, 5.5, 0.5, 0.55), box(0.1, 1.0, 0.1, C.madeira, 7.1, 0.5, 0.55), box(1.5, 0.03, 0.9, C.creme, 6.3, 1.07, 0), shuttle, box(1.6, 0.05, 0.05, C.navy, 5.0, 1.25, 0.2));
      const parts = [group(coal, furnace), boiler, group(cylinder, wheelBox), loom], sc = [0, 0, 0, 0];
      const g = group(...parts);
      g.userData = { h: 2.6, ancoras: { carvao: anchor(g, -4.4, 1.5, 0), caldeira: anchor(g, -1.2, 2.9, 0), pistao: anchor(g, 1.2, 2.0, 0.5), roda: anchor(g, 4.0, 2.5, 0.2), tear: anchor(g, 6.3, 1.5, 0) },
        vive(t, q, dt) {
          const f = q.fase || 0;
          parts.forEach((part, i) => { sc[i] = ease(sc[i], f >= i ? 1 : 0, dt, 4); part.scale.setScalar(Math.max(0.001, sc[i])); part.visible = sc[i] > 0.02; });
          fire.material.emissiveIntensity = 1 + 0.5 * Math.sin(t * 9);
          puffs.forEach((s, i) => { const u = (t * 0.45 + i / 4) % 1; s.position.set(-1.2 + Math.sin(u * 5 + i) * 0.15, 2.8 + u * 1.5, 0); s.scale.setScalar(f >= 1 ? 0.5 + u : 0.001); s.material.opacity = 0.85 * (1 - u); });
          const a = f >= 2 ? t * 3 : 0;
          wheel.rotation.z = -a; const px = Math.cos(a) * 0.6; piston.position.x = 1.0 + px * 0.5; rod.position.x = 1.75 + px * 0.5; rod.scale.x = 1;
          shuttle.position.z = f >= 3 ? Math.sin(t * 6) * 0.4 : 0;
        } };
      return g;
    },
    grafico(p) {                                               // the price of a share over time: one bar per day
      const H = [2.0, 2.3, 1.9, 1.4, 1.7, 2.2, 2.8, 3.3, 3.9, 3.6, 3.8, 4.2, 4.5, 4.7, 3.1, 1.9, 1.1, 0.6];
      const g = group(box(H.length * 0.62 + 0.6, 0.12, 1.4, C.navy, 0, 0.06, 0));
      const bars = H.map((h, i) => { const m = clay(C.ceu), b = box(0.44, 1, 0.8, m, (i - (H.length - 1) / 2) * 0.62, 0.12, 0); b.scale.y = 0.001; g.add(b); return { b, m, h, s: 0 }; });
      const who = pawn(clay(C.foco, { roughness: 0.55 }), 0.55); who.visible = false; g.add(who);
      const X = (i) => (i - (H.length - 1) / 2) * 0.62;
      const aBuy = anchor(g, X(3), H[3] + 0.5, 0), aSell = anchor(g, X(8), H[8] + 0.5, 0), aTop = anchor(g, X(13), H[13] + 0.5, 0), aEnd = anchor(g, X(17), H[17] + 1.2, 0);
      g.userData = { h: 5, ancoras: { compra: aBuy, venda: aSell, topo: aTop, fim: aEnd }, vive(t, q, dt) {
        const n = q.ate || 0;
        bars.forEach((o, i) => {
          o.s = ease(o.s, i < n ? o.h : 0.001, dt, 5 - Math.min(3, i * 0.15)); o.b.scale.y = Math.max(0.001, o.s); o.b.position.y = 0.12 + o.s / 2; o.b.visible = o.s > 0.02;
          o.m.color.setHex(q.compra && i === 3 ? C.verde : q.venda && i === 8 ? C.ouro : i > 13 ? C.vermelho : C.ceu);
        });
        const at = q.venda ? 8 : q.compra ? 3 : -1; who.visible = at >= 0;
        if (at >= 0) who.position.set(ease(who.position.x, X(at), dt, 2.5), ease(who.position.y, H[at] + 0.12, dt, 2.5) + Math.abs(Math.sin(t * 5)) * 0.08, 0);
      } };
      return g;
    },
  };
  /** Ships and planes; the bow points to +z. */
  function vessel(kind) {
    let g;
    if (kind === "nau") g = group(box(0.3, 0.16, 0.85, C.madeira, 0, 0.1, 0), box(0.22, 0.12, 0.2, C.madeira, 0, 0.22, -0.32), cyl(0.02, 0.75, C.navy, 0, 0.5, 0.12, 6), cyl(0.02, 0.6, C.navy, 0, 0.45, -0.2, 6), box(0.44, 0.34, 0.03, C.creme, 0, 0.6, 0.15), box(0.34, 0.26, 0.03, C.creme, 0, 0.52, -0.17), box(0.1, 0.1, 0.01, C.vermelho, 0, 0.62, 0.17));
    else if (kind === "vapor") g = group(box(0.3, 0.18, 1.0, C.navy, 0, 0.1, 0), box(0.24, 0.14, 0.5, C.creme, 0, 0.26, -0.05), cyl(0.07, 0.34, C.laranja, 0, 0.48, 0.02, 10), cyl(0.07, 0.34, C.laranja, 0, 0.48, -0.2, 10), ball(0.1, clay(0xcfd6dc, { transparent: true, opacity: 0.7 }), 0, 0.78, -0.12));
    else if (kind === "petroleiro") { g = group(box(0.36, 0.16, 1.45, C.navy, 0, 0.09, 0), box(0.32, 0.03, 1.1, 0x8a3b22, 0, 0.185, 0.12), box(0.05, 0.05, 1.0, C.creme, 0, 0.22, 0.12), box(0.3, 0.3, 0.16, C.creme, 0, 0.32, -0.58), cyl(0.05, 0.16, C.laranja, 0, 0.52, -0.6, 8)); }
    else if (kind === "cargueiro") { g = group(box(0.34, 0.16, 1.3, C.navy, 0, 0.09, 0), box(0.3, 0.3, 0.16, C.creme, 0, 0.32, -0.5)); [C.laranja, C.azul, C.foco, C.verde, C.creme, C.laranja].forEach((c, i) => g.add(box(0.28, 0.14 + (i % 2) * 0.12, 0.16, c, 0, 0.24 + (i % 2) * 0.06, -0.3 + i * 0.16))); }
    else { g = group(box(0.14, 0.14, 0.9, C.creme, 0, 0, 0), box(1.0, 0.04, 0.24, C.creme, 0, 0, 0.05), box(0.36, 0.04, 0.14, C.creme, 0, 0.02, -0.4), box(0.04, 0.2, 0.16, C.foco, 0, 0.1, -0.4)); }
    g.userData = { h: 0.9 };
    return g;
  }
  /** A small crowd that walks along a route (migration). */
  function walkers() { const m = clay(C.creme, { roughness: 0.55 }), g = group(pawn(m, 0.36)); const b = pawn(m, 0.3); b.position.set(0.22, 0, -0.12); g.add(b); g.userData = { h: 0.6 }; return g; }
  function letter() { const g = group(box(0.4, 0.04, 0.28, C.creme, 0, 0.3, 0), cyl(0.05, 0.03, C.vermelho, 0, 0.33, 0, 10)); g.userData = { h: 0.5 }; return g; }

  /* ======================================================================
     CAPITULOS: one entry per chapter (the slide's id), one line per build.
       cam     camera shot: a name in VISTAS, or [west, south, east, north] in degrees
       paises  { PT: "foco" }: colour and name a country (null takes it away)
               RULE: nothing is on the map for decoration. A colour, a piece or a line stays only if a note or the
               sentence of that build says what it is; a line needs both of its ends named.
       rotas   { name: { de, para, via: [[lon, lat]…], tipo, n, uma, t } } (null takes it away)
               tipo: nau, vapor, cargueiro, aviao, gente, carta (they sail or fly) · mercadorias, dinheiro, cultura, dados, fio (sparks)
               uma: true = one trip only · parado: true = stopped · t = seconds to wait after the build
       pecas   { name: { tipo, em: place | [lon, lat], m: [x, z] on the table, s: size (0 hides), cor, t, … } }
       onda    { em, cor }: rings spreading from a place (this build only)
       luzes   number of city lights that are on (0 to 80), or { n, de: place } to light them from a place outwards
       mesa    true: the table is on stage · equador: true · limpa: true empties the board · semnomes: true hides the names of the countries
       k       size of the pieces on the map, for very close shots (0 = chosen by the camera's distance)
     ====================================================================== */
  const VISTAS = {
    mundo: [-128, -38, 152, 64], atlantico: [-100, -36, 30, 58], europa: [-14, 33, 34, 60], indico: [-28, -40, 98, 52], eurasia: [-16, -12, 136, 56],
    asia: [62, -8, 146, 46], suez: [8, 8, 62, 46], triangulo: [-96, -30, 22, 56], atlnorte: [-96, 12, 18, 58], americas: [-128, -36, -30, 56], rota: [-48, -30, 2, 44],
  };
  // sea lanes used by several chapters: lists of [longitude, latitude]
  const VIA = {
    cabo: [[-17, 24], [-24, 6], [-26, -8], [-8, -30], [18, -37], [36, -24], [43, -5], [58, 7]],                       // Lisbon to India around Africa
    levante: [[60, 12], [46, 11.6], [40, 18], [34.5, 27], [32.6, 31.4], [26, 33.5], [19, 37.5], [14.2, 43.8]],          // India to Venice by the Red Sea
    suezEuropa: [[113, 12], [104.5, 1], [96, 6], [80, 5], [60, 12], [45, 12], [41, 17], [34.5, 27], [32.5, 31.5], [20, 34.5], [10, 37.6], [-5.6, 36], [-10.2, 36.5]],
    oeste: [[-17, 28], [-45, 22]], brasil: [[-18, 26], [-27, 6], [-33, -6]],
  };
  const NAVIOS_PARADOS = (list, parada) => Object.fromEntries(list.map(([lon, lat, r], i) => ["fila" + i, { tipo: "cargueiro", em: [lon, lat], r, s: 0.8, t: 0.4 + i * 0.25 }]));
  // countries whose economy shrank in 2009 (IMF, World Economic Outlook database): painted in the chapter `contagio`
  const REC09 = ["US", "CA", "MX", "AR", "GB", "IE", "PT", "ES", "FR", "IT", "DE", "NL", "BE", "AT", "DK", "SE", "FI", "GR", "CZ", "HU", "RO", "UA", "RU", "TR", "JP", "ZA"];
  const CAPITULOS = {
    /* ---------- Aula 1 ---------- */
    viagem: [
      { cam: "mundo", pecas: { tu: { tipo: "peao", em: "lisboa", cor: "foco" }, tele: { tipo: "telemovel", em: "lisboa", dx: 0.9, s: 1.1 } }, paises: { PT: "foco" } },
      { cam: [-135, 8, 10, 60], paises: { US: "azul" }, pecas: { sede: { tipo: "sede", em: "california" } }, rotas: { ideia: { de: "california", para: "lisboa", tipo: "dados", n: 5, linha: 0.4 } } },
      { cam: [-30, -30, 60, 48], paises: { CD: "verde" }, pecas: { mina: { tipo: "mina", em: "kolwezi" } }, rotas: { ideia: null } },
      { cam: "asia", paises: { TW: "ouro", KR: "ceu" }, pecas: { chip: { tipo: "fabrica", em: "taiwan", cor: "ouro", s: 0.8 }, ecra: { tipo: "fabrica", em: "seul", cor: "ceu", s: 0.8 } } },
      { cam: [-125, -25, 150, 58], paises: { CN: "laranja" }, pecas: { monta: { tipo: "fabrica", em: "shenzhen", s: 1.15 } },
        rotas: { r1: { de: "daressalam", para: "shenzhen", via: [[60, -6], [82, 2], [97, 5], [104.5, 1], [113, 12]], tipo: "cargueiro", uma: true }, r2: { de: "taiwan", para: "shenzhen", tipo: "mercadorias", n: 3, alt: 0.6 },
          r3: { de: "seul", para: "shenzhen", tipo: "mercadorias", n: 4, alt: 1 }, r4: { de: "california", para: "shenzhen", tipo: "dados", n: 6, alt: 3 } } },
      { cam: "eurasia", rotas: { r1: null, r2: null, r3: null, r4: null, mar: { de: "shenzhen", para: "sines", via: VIA.suezEuropa, tipo: "cargueiro", n: 3 } } },
      { cam: "mundo", rotas: { r2: { de: "taiwan", para: "shenzhen", tipo: "mercadorias", n: 3, alt: 0.6 }, r3: { de: "seul", para: "shenzhen", tipo: "mercadorias", n: 4, alt: 1 }, r4: { de: "california", para: "shenzhen", tipo: "dados", n: 6, alt: 3 },
        r1: { de: "daressalam", para: "shenzhen", via: [[60, -6], [82, 2], [97, 5], [104.5, 1], [113, 12]], tipo: "cargueiro" } } },
      { cam: "mundo" },
    ],
    elo: [
      { cam: "eurasia", paises: { CN: "laranja", EG: "ouro" }, pecas: { monta: { tipo: "fabrica", em: "shenzhen" } }, rotas: { mar: { de: "shenzhen", para: "roterdao", via: VIA.suezEuropa.concat([[-11, 44], [-4, 49.5], [2, 51.3]]), tipo: "cargueiro", n: 4 } } },
      { cam: "suez", rotas: { mar: { parado: true } }, pecas: { ever: { tipo: "cargueiro", em: "suez", r: 1.2, s: 1.5 } } },
      { cam: "suez", pecas: NAVIOS_PARADOS([[34.5, 27, 2.6], [36.5, 24, 2.6], [38.5, 21, 2.6], [40, 18.4, 2.7], [42, 15.6, 2.7], [31.5, 32.4, 1], [28.5, 33.2, 1.2], [25, 33.8, 1.3], [21.5, 34.6, 1.3], [18, 35.4, 1.3]]) },
      { cam: [-14, 8, 62, 60], semnomes: true, paises: { DE: "escuro", FR: "escuro", NL: "escuro", GB: "escuro", ES: "escuro", PT: "escuro", IT: "escuro" },
        pecas: { f1: { tipo: "fabrica", em: "frankfurt", parada: true, cor: "cinza" }, f2: { tipo: "loja", em: "paris", cor: "cinza" }, f3: { tipo: "loja", em: "lisboa", cor: "cinza" }, f4: { tipo: "fabrica", em: "manchester", parada: true, cor: "cinza", s: 0.9 } } },
      { cam: "eurasia", limpa: true, semnomes: false, paises: { CN: "laranja", EG: "ouro" }, pecas: { monta: { tipo: "fabrica", em: "shenzhen" } }, rotas: { mar: { de: "shenzhen", para: "roterdao", via: VIA.suezEuropa.concat([[-11, 44], [-4, 49.5], [2, 51.3]]), tipo: "cargueiro", n: 4 } } },
    ],
    /* ---------- Aula 2 ---------- */
    ormuz: [
      { cam: [40, 15, 66, 36], k: 0.5, paises: { SA: "ouro", IQ: "ouro", KW: "ouro", AE: "ouro", QA: "ouro", IR: "ceu" },
        pecas: { t1: { tipo: "torre", em: "ghawar", t: 0.4 }, t2: { tipo: "torre", em: "basra", t: 0.8 }, t3: { tipo: "torre", em: "abudhabi", t: 1.2 }, t4: { tipo: "torre", em: "khuzestan", t: 1.6 }, t5: { tipo: "torre", em: [45.5, 27.5], t: 2.0 } } },
      { cam: [44, 19, 64, 33], k: 0.26, paises: { OM: "verde" }, rotas: { sai: { de: "rastanura", para: [63, 21], via: [[51.6, 27.3], [53.4, 26.3], [55.1, 26.05], [56.4, 26.6], [57.0, 25.9], [58.6, 24.7], [61, 23]], tipo: "petroleiro", n: 4, dur: 12 } } },
      { cam: [-14, -8, 142, 56], k: 0, paises: { CN: "laranja", IN: "laranja", JP: "laranja", KR: "laranja" }, rotas: { sai: null,
          india: { de: "rastanura", para: "jamnagar", via: [[51.6, 27.3], [53.4, 26.3], [55.1, 26.05], [56.4, 26.6], [57.0, 25.9], [58.6, 24.7], [61, 23]].concat([[66, 21.5]]), tipo: "petroleiro", n: 2 },
          china: { de: "rastanura", para: "ningbo", via: [[51.6, 27.3], [53.4, 26.3], [55.1, 26.05], [56.4, 26.6], [57.0, 25.9], [58.6, 24.7], [61, 23]].concat([[66, 15], [78, 5], [95, 5.5], [104.5, 1], [112, 12], [121, 24]]), tipo: "petroleiro", n: 5, dur: 14 },
          japao: { de: "rastanura", para: "toquio", via: [[51.6, 27.3], [53.4, 26.3], [55.1, 26.05], [56.4, 26.6], [57.0, 25.9], [58.6, 24.7], [61, 23]].concat([[68, 12], [80, 3.5], [96, 4.5], [105.5, 0.5], [116, 14], [128, 27], [139, 33.5]]), tipo: "petroleiro", n: 4, dur: 16 },
          europa: { de: "rastanura", para: "roterdao", via: [[51.6, 27.3], [53.4, 26.3], [55.1, 26.05], [56.4, 26.6], [57.0, 25.9], [58.6, 24.7], [61, 23]].concat([[58, 17], [47, 12], [42.5, 14.5], [36, 25], [32.5, 31.5], [20, 34.5], [10, 37.6], [-5.6, 36], [-10.4, 39], [-10, 45], [-4, 49.5], [2, 51.3]]), tipo: "petroleiro", n: 3, dur: 16 } } },
      { cam: [96, 12, 136, 42], k: 0.5, pecas: { ref: { tipo: "refinaria", em: "ningbo", dx: -0.5 }, pst: { tipo: "posto", em: [117.5, 31.5], t: 2.2 }, fab: { tipo: "fabrica", em: "shenzhen", t: 3.4 } },
        rotas: { camiao: { de: [121, 30], para: [117.5, 31.5], tipo: "oleoduto", n: 3, t: 2, alt: 0 }, camiao2: { de: [121, 29.5], para: "shenzhen", via: [[118, 26]], tipo: "oleoduto", n: 4, t: 3, alt: 0 } } },
      { cam: [44, 19, 64, 33], k: 0.26, semnomes: true, paises: { CN: null, IN: null, JP: null, KR: null }, pecas: { ref: null, pst: null, fab: null, t1: { s: 0 }, t2: { s: 0 }, t3: { s: 0 }, t4: { s: 0 }, t5: { s: 0 },
          b1: { tipo: "petroleiro", em: [52.0, 26.9], r: 1.9, t: 0.5 }, b2: { tipo: "petroleiro", em: [53.3, 26.4], r: 1.9, t: 0.8 }, b3: { tipo: "petroleiro", em: [54.4, 26.0], r: 1.7, t: 1.1 }, b4: { tipo: "petroleiro", em: [55.3, 26.1], r: 1.4, t: 1.4 },
          b5: { tipo: "petroleiro", em: [51.0, 27.7], r: 2.2, t: 1.7 }, b6: { tipo: "petroleiro", em: [52.6, 25.6], r: 1.6, t: 2.0 }, b7: { tipo: "petroleiro", em: [58.4, 24.7], r: 5.2, t: 2.3 }, b8: { tipo: "petroleiro", em: [59.8, 23.7], r: 5.2, t: 2.6 } },
        rotas: { india: null, china: null, japao: null, europa: null, camiao: null, camiao2: null }, onda: { em: "ormuz", cor: "vermelho", raio: 1.6 } },
      { cam: [-14, -8, 142, 56], k: 0, semnomes: false, paises: { CN: "escuro", IN: "escuro", JP: "escuro", KR: "escuro" }, onda: { em: "ormuz", cor: "vermelho", raio: 22 },
        pecas: { r1: { tipo: "refinaria", em: "ningbo", parada: true }, r2: { tipo: "refinaria", em: "jamnagar", parada: true }, r3: { tipo: "refinaria", em: "roterdao", parada: true }, r4: { tipo: "posto", em: "lisboa", cor: "cinza" }, r5: { tipo: "refinaria", em: "toquio", parada: true } } },
      { cam: [26, 10, 66, 38], k: 0.36, onda: null, paises: { CN: null, IN: null, JP: null, KR: null }, pecas: { r1: null, r2: null, r3: null, r4: null, r5: null },
        rotas: { saudita: { de: "ghawar", para: "yanbu", via: [[45, 24.6], [41, 24.3]], tipo: "oleoduto", n: 9, alt: 0 }, emirados: { de: "abudhabi", para: "fujairah", via: [[55.4, 24.6]], tipo: "oleoduto", n: 3, alt: 0 },
          mar1: { de: "yanbu", para: [32.5, 31.4], via: [[36.5, 25.5], [34.2, 27.6], [32.6, 29.9]], tipo: "petroleiro", n: 2, t: 2.5 }, mar2: { de: "fujairah", para: [66, 18], via: [[58.5, 24], [62, 21]], tipo: "petroleiro", n: 2, t: 3 } } },
      { cam: "mundo", k: 0, limpa: true, semnomes: true, paises: { IR: "ceu", OM: "verde", EG: "ouro" }, pecas: { c1: { tipo: "petroleiro", em: "ormuz", s: 0.9 }, c2: { tipo: "cargueiro", em: "suez", s: 0.9 }, c3: { tipo: "cargueiro", em: "malaca", s: 0.9 }, c4: { tipo: "cargueiro", em: "panama", s: 0.9 } } },
    ],
    dimensoes: [
      { cam: "mundo" },
      { cam: "mundo", rotas: { m1: { de: "shenzhen", para: "sines", via: VIA.suezEuropa, tipo: "cargueiro", n: 3 }, m2: { de: "saopaulo", para: "roterdao", via: [[-30, -5], [-20, 30], [-8, 47]], tipo: "cargueiro", n: 2 }, m3: { de: "novaiorque", para: "liverpool", via: [[-50, 44], [-20, 51]], tipo: "cargueiro", n: 2 },
        m4: { de: "mumbai", para: "dubai", tipo: "mercadorias", n: 3 } } },
      { cam: "mundo", rotas: { m1: null, m2: null, m3: null, m4: null, d1: { de: "novaiorque", para: "londres", tipo: "dinheiro", n: 7 }, d2: { de: "londres", para: "toquio", tipo: "dinheiro", n: 8, alt: 4 }, d3: { de: "frankfurt", para: "xangai", tipo: "dinheiro", n: 7, alt: 3 },
        d4: { de: "novaiorque", para: "saopaulo", tipo: "dinheiro", n: 5 }, d5: { de: "londres", para: "dubai", tipo: "dinheiro", n: 4 }, d6: { de: "toquio", para: "sydney", tipo: "dinheiro", n: 4 } },
        pecas: { b1: { tipo: "templo", em: "novaiorque", s: 0.7 }, b2: { tipo: "templo", em: "londres", s: 0.6, dz: -0.4 }, b3: { tipo: "templo", em: "toquio", s: 0.7 }, b4: { tipo: "templo", em: "xangai", s: 0.6 }, b5: { tipo: "templo", em: "frankfurt", s: 0.55, dx: 1.0, dz: 0.5 } } },
      { cam: "mundo", rotas: { d1: null, d2: null, d3: null, d4: null, d5: null, d6: null, c1: { de: "hollywood", para: "lisboa", tipo: "cultura", n: 6, alt: 3.5 }, c2: { de: "seul", para: "saopaulo", tipo: "cultura", n: 8, alt: 5 }, c3: { de: "mumbai", para: "londres", tipo: "cultura", n: 5 },
        c4: { de: "lagos", para: "novaiorque", tipo: "cultura", n: 5 }, c5: { de: "toquio", para: "paris", tipo: "cultura", n: 7, alt: 4 }, c6: { de: "lisboa", para: "toquio", tipo: "cultura", n: 7, alt: 4.6 }, c7: { de: "hollywood", para: "toquio", tipo: "cultura", n: 6, alt: 3 } },
        pecas: { b1: null, b2: null, b3: null, b4: null, b5: null } },
      { cam: "mundo", rotas: { m1: { de: "shenzhen", para: "sines", via: VIA.suezEuropa, tipo: "cargueiro", n: 3 }, d1: { de: "novaiorque", para: "londres", tipo: "dinheiro", n: 7 }, d2: { de: "londres", para: "toquio", tipo: "dinheiro", n: 8, alt: 4 }, c3: null, c4: null, c5: null } },
    ],
    multinacionais: [
      { cam: "mundo", paises: { US: "azul" }, pecas: { sede: { tipo: "sede", em: "detroit", s: 1.2 } } },
      { cam: "mundo", pecas: Object.fromEntries(["mexico", "saopaulo", "lisboa", "londres", "berlim", "lagos", "cabo", "dubai", "mumbai", "xangai", "toquio", "sydney", "moscovo", "singapura"].map((em, i) => ["f" + i, { tipo: i % 3 ? "loja" : "fabrica", em, s: 0.85, t: 0.3 + i * 0.22 }])),
        rotas: Object.fromEntries(["mexico", "saopaulo", "lisboa", "lagos", "mumbai", "xangai", "sydney"].map((em, i) => ["o" + i, { de: "detroit", para: em, tipo: "dados", n: 3, t: 0.3 + i * 0.3, linha: 0.35 }])) },
      { cam: "mundo", rotas: Object.assign(Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((i) => ["o" + i, null])), Object.fromEntries(["mexico", "saopaulo", "lisboa", "londres", "lagos", "dubai", "mumbai", "xangai", "toquio", "sydney"].map((em, i) => ["l" + i, { de: em, para: "detroit", tipo: "dinheiro", n: 4, t: i * 0.15 }]))),
        pecas: { cofre: { tipo: "moedas", em: "detroit", dx: 1.0, s: 1.4, t: 2.5 } } },
      { cam: "mundo" },
    ],
    /* ---------- Aula 3 ---------- */
    especiarias: [
      { cam: [-14, 2, 84, 50], paises: { IN: "verde", IT: "ouro" }, pecas: { pim: { tipo: "caixas", em: "calecute", cor: "vermelho" }, ven: { tipo: "forte", em: "veneza", bandeira: "ouro", s: 0.9 }, alx: { tipo: "forte", em: "alexandria", bandeira: "verde", s: 0.8 } },
        rotas: { levante: { de: "calecute", para: "veneza", via: VIA.levante, tipo: "nau", n: 3 } } },
      { cam: "indico", paises: { PT: "foco" }, rotas: { cabo: { de: "lisboa", para: "calecute", via: VIA.cabo, tipo: "nau", n: 2, uma: false, t: 0.5 } } },
      { cam: [-100, -40, 98, 52], paises: { ES: "laranja" }, rotas: { oeste: { de: "sevilha", para: "caraibas", via: VIA.oeste, tipo: "nau", n: 2, t: 0.5 } } },
      { cam: "mundo", rotas: { levante: null, brasil: { de: "lisboa", para: "baia", via: VIA.brasil, tipo: "nau", n: 2 }, oriente: { de: "calecute", para: "macau", via: [[78, 6], [95, 6], [103, 1.5], [110, 12]], tipo: "nau", n: 2 } },
        pecas: { ven: null, alx: null, e1: { tipo: "forte", em: "mina", t: 0.3 }, e2: { tipo: "forte", em: "goa", t: 0.6, dx: -0.3 }, e3: { tipo: "forte", em: "malaca", t: 0.9 }, e4: { tipo: "forte", em: "macau", t: 1.2 }, e5: { tipo: "forte", em: "baia", t: 1.5 },
          e6: { tipo: "forte", em: "mexico", bandeira: "ouro", t: 1.8 }, e7: { tipo: "forte", em: "lima", bandeira: "ouro", t: 2.1 }, e8: { tipo: "forte", em: "luanda", t: 2.4 }, pim: { dx: 0.5 } } },
      { cam: "mundo", pecas: { p1: { tipo: "caixas", em: "baia", dx: 0.7, cor: "creme", t: 0.3 }, p2: { tipo: "caixas", em: "macau", dx: 0.7, cor: "verde", t: 0.8 }, p3: { tipo: "caixas", em: "adisabeba", cor: "madeira", t: 1.3 }, p4: { tipo: "caixas", em: "caraibas", dx: 0.6, cor: "ouro", t: 1.8 }, p5: { tipo: "caixas", em: "mexico", dx: 0.7, cor: "madeira", t: 2.3 }, p6: { tipo: "fardo", em: "mumbai", dx: 0.3, t: 2.8 } } },
    ],
    triangulo: [
      { cam: "triangulo", paises: { PT: "foco", GB: "foco", FR: "foco", ES: "foco", NL: "foco" }, rotas: { a: { de: "lisboa", para: "mina", via: [[-18, 24], [-18, 9], [-8, 3]], tipo: "nau", n: 2 }, a2: { de: "liverpool", para: "luanda", via: [[-12, 46], [-20, 24], [-18, 6], [2, -2]], tipo: "nau", n: 2 } },
        pecas: { g1: { tipo: "caixas", em: "lisboa", dx: -0.9, cor: "azul" } } },
      { cam: "triangulo", paises: { GH: "laranja", AO: "laranja", NG: "laranja" }, rotas: { b: { de: "mina", para: "caraibas", via: [[-25, 6], [-50, 13]], tipo: "nau", n: 3 }, b2: { de: "luanda", para: "baia", via: [[-10, -11]], tipo: "nau", n: 3 } },
        pecas: { g1: null, p1: { tipo: "pessoas", em: "mina", n: 6, cor: "creme", dz: -0.7 }, p2: { tipo: "pessoas", em: "luanda", n: 6, cor: "creme", dx: 0.9 } } },
      { cam: "triangulo", paises: { BR: "verde", CU: "verde", HT: "verde", US: "verde" }, rotas: { c: { de: "caraibas", para: "liverpool", via: [[-62, 30], [-35, 45], [-10, 50]], tipo: "nau", n: 2 }, c2: { de: "baia", para: "lisboa", via: [[-30, 0], [-22, 25]], tipo: "nau", n: 2 } },
        pecas: { s1: { tipo: "caixas", em: "caraibas", dx: 0.2, dz: -0.7, cor: "creme" }, s2: { tipo: "caixas", em: "baia", dx: -0.9, cor: "creme" }, s3: { tipo: "fardo", em: "novaorleaes" } } },
      { cam: [-110, -40, 30, 58], paises: { BO: "ouro", MX: "ouro", PE: "ouro" }, pecas: { m1: { tipo: "mina", em: "potosi" }, m2: { tipo: "mina", em: "mexico", dx: -0.4 }, s3: null },
        rotas: { prata: { de: "lima", para: "sevilha", via: [[-82, -2], [-80, 8.5], [-79, 12], [-75, 18], [-60, 30], [-25, 36]], tipo: "nau", n: 2 } } },
    ],
    burguesia: [
      { cam: "mesa", mesa: true, pecas: { bal: { tipo: "balanca", m: [0, 0.9], s: 1.55, inclina: -1, dir: 0 } } },
      { cam: "mesa", pecas: { bal: { dir: 1, inclina: -0.25 } } },
      { cam: "mesa", pecas: { bal: { inclina: 1 } } },
      { cam: "mesa" },
    ],
    /* ---------- Aula 4 ---------- */
    revolucoes: [
      { cam: "atlnorte", paises: { US: "azul" }, pecas: { r1: { tipo: "pessoas", em: "filadelfia", n: 7, cor: "azul" } } },
      { cam: "atlnorte", paises: { FR: "azul" }, pecas: { r2: { tipo: "pessoas", em: "paris", n: 7, cor: "azul" } }, onda: { em: "paris", cor: "ceu", raio: 5 } },
      { cam: "atlnorte", rotas: { t1: { de: "filadelfia", para: "liverpool", via: [[-55, 44], [-20, 51]], tipo: "nau", n: 2 }, t2: { de: "paris", para: "lisboa", tipo: "mercadorias", n: 3 }, t3: { de: "londres", para: "berlim", tipo: "mercadorias", n: 3 } },
        pecas: { l1: { tipo: "loja", em: "londres", s: 0.8 }, l2: { tipo: "loja", em: "berlim", s: 0.8 }, l3: { tipo: "loja", em: "lisboa", s: 0.8 } } },
    ],
    vapor: [
      { cam: "mesa", mesa: true, pecas: { maq: { tipo: "maquina", m: [-0.9, 0], fase: 0 } } },
      { cam: "mesa", pecas: { maq: { fase: 1 } } },
      { cam: "mesa", pecas: { maq: { fase: 2 } } },
      { cam: "mesa", pecas: { maq: { fase: 3 }, op: { tipo: "pessoas", m: [5.4, 2.5], n: 8, cor: "foco", de: [9.5, 3.0] } } },
      { cam: "mesa", pecas: { op: { m: [2.2, 2.6] }, dono: { tipo: "peao", m: [-4.6, 2.6], cor: "azul" } } },
    ],
    mercados: [
      { cam: [-100, -40, 98, 60], paises: { GB: "laranja" }, pecas: { fab: { tipo: "fabrica", em: "manchester", s: 1.2 } } },
      { cam: [-100, -40, 98, 60], paises: { IN: "verde", US: "verde" }, pecas: { a1: { tipo: "fardo", em: "mumbai" }, a2: { tipo: "fardo", em: "novaorleaes" } },
        rotas: { i: { de: "mumbai", para: "liverpool", via: [[60, 5], [42, -18], [18, -37], [-8, -28], [-22, 5], [-17, 28], [-11, 46]], tipo: "vapor", n: 3 }, u: { de: "novaorleaes", para: "liverpool", via: [[-84, 24.5], [-72, 32], [-40, 45], [-12, 51]], tipo: "vapor", n: 2 } } },
      { cam: "mundo", rotas: { i: null, u: null, v1: { de: "liverpool", para: "mumbai", via: [[-11, 46], [-17, 28], [-22, 5], [-8, -28], [18, -37], [42, -18], [60, 5]], tipo: "vapor", n: 3 }, v2: { de: "liverpool", para: "rio", via: [[-14, 44], [-25, 10], [-34, -10]], tipo: "vapor", n: 2 },
        v3: { de: "liverpool", para: "lagos", via: [[-12, 44], [-19, 20], [-12, 3]], tipo: "vapor", n: 2 }, v4: { de: "manchester", para: "moscovo", tipo: "mercadorias", n: 4 } },
        pecas: { t1: { tipo: "caixas", em: "mumbai", dx: 0.7, cor: "laranja", t: 3 }, t2: { tipo: "caixas", em: "rio", dx: 0.7, cor: "laranja", t: 3 }, t3: { tipo: "caixas", em: "lagos", dx: 0.7, cor: "laranja", t: 3 }, t4: { tipo: "caixas", em: "moscovo", cor: "laranja", t: 3 } } },
    ],
    oligopolio: [
      { cam: "mesa", mesa: true, pecas: Object.assign(Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map((i) => ["f" + i, { tipo: "fabrica", m: [-5.25 + (i % 4) * 3.5, -2.0 + Math.floor(i / 4) * 2.2], s: 0.9, cor: ["laranja", "azul", "verde", "ouro", "roxo", "ceu", "vermelho", "cinza"][i] }])),
        { cli: { tipo: "pessoas", m: [0, 2.8], n: 9, cor: "creme" } }) },
      { cam: "mesa", pecas: { f1: { s: 0 }, f3: { s: 0 }, f4: { s: 0 }, f6: { s: 0 }, f7: { s: 0 }, f0: { s: 1.5, m: [-4.5, -0.6] }, f2: { s: 1.5, m: [0, -0.6] }, f5: { s: 1.5, m: [4.5, -0.6] } } },
      { cam: "mesa", pecas: { f2: { s: 0 }, f5: { s: 0 }, f0: { s: 2.4, m: [0, -0.8] } } },
      { cam: "mesa" },
    ],
    /* ---------- Aula 5 ---------- */
    bolsa: [
      { cam: "mesa", mesa: true, pecas: { emp: { tipo: "fabrica", m: [-6.6, -1.6], s: 1.3 }, bol: { tipo: "templo", m: [6.6, -1.6], s: 1.5 }, ac: { tipo: "papeis", m: [-4.6, -1.2], de: [-6.6, -1.2], t: 1.2 } } },
      { cam: "mesa", pecas: { ac: { m: [4.4, -1.2] }, din: { tipo: "moedas", m: [-4.8, -1.4], de: [5.0, -1.4], t: 1.6 }, inv: { tipo: "pessoas", m: [4.6, 0.6], n: 5, cor: "foco" } } },
      { cam: "mesa", pecas: { gr: { tipo: "grafico", m: [0, 1.6], ate: 9 }, inv: { s: 0 } } },
      { cam: "mesa", pecas: { gr: { compra: true } } },
      { cam: "mesa", pecas: { gr: { venda: true } } },
      { cam: "mesa", pecas: { gr: { ate: 14, compra: false, venda: false } } },
    ],
    crash: [
      { cam: "atlnorte", mesa: false, paises: { US: "ouro" }, pecas: { ny: { tipo: "templo", em: "novaiorque", s: 1.2 } } },
      { cam: "atlnorte", paises: { US: "vermelho" }, onda: { em: "novaiorque", cor: "vermelho", raio: 9 } },
      { cam: "mundo", semnomes: true, paises: { GB: "vermelho", DE: "vermelho", FR: "vermelho", BR: "vermelho", AR: "vermelho", JP: "vermelho", AU: "vermelho", CA: "vermelho" }, onda: { em: "novaiorque", cor: "vermelho", raio: 26 },
        pecas: { d1: { tipo: "fabrica", em: "detroit", parada: true, cor: "cinza", dx: -0.6 }, d2: { tipo: "fabrica", em: "berlim", parada: true, cor: "cinza" }, d3: { tipo: "fabrica", em: "manchester", parada: true, cor: "cinza", s: 0.9 }, d4: { tipo: "pessoas", em: "novaiorque", n: 8, cor: "cinza", dz: 1.1 }, d5: { tipo: "pessoas", em: "berlim", n: 6, cor: "cinza", dz: 1.0 } } },
      { cam: "mundo", limpa: true, semnomes: false, pecas: { b1: { tipo: "templo", em: "novaiorque", s: 0.7 }, b2: { tipo: "templo", em: "londres", s: 0.6, dz: -0.4 }, b3: { tipo: "templo", em: "toquio", s: 0.7 }, b4: { tipo: "templo", em: "xangai", s: 0.6 }, b5: { tipo: "templo", em: "frankfurt", s: 0.55, dx: 1.0, dz: 0.5 }, b6: { tipo: "templo", em: "saopaulo", s: 0.6 } },
        rotas: { d1: { de: "novaiorque", para: "londres", tipo: "fio", n: 8 }, d2: { de: "londres", para: "toquio", tipo: "fio", n: 9, alt: 4 }, d3: { de: "frankfurt", para: "xangai", tipo: "fio", n: 8, alt: 3 }, d4: { de: "novaiorque", para: "saopaulo", tipo: "fio", n: 6 }, d5: { de: "toquio", para: "novaiorque", tipo: "fio", n: 9, alt: 3 } } },
    ],
    deslocalizar: [
      { cam: "eurasia", paises: { DE: "azul" }, pecas: { fab: { tipo: "fabrica", em: "frankfurt", s: 1.2 }, trab: { tipo: "pessoas", em: "frankfurt", n: 8, cor: "foco", dz: 1.0 }, sede: { tipo: "sede", em: "frankfurt", dx: -1.1, s: 0.9 } } },
      { cam: "eurasia", paises: { VN: "laranja" }, rotas: { net: { de: "frankfurt", para: [106, 16], tipo: "dados", n: 8, alt: 3 } } },
      { cam: "eurasia", pecas: { fab: { em: [106, 16], s: 1.2 }, trab: { cor: "cinza" }, novos: { tipo: "pessoas", em: [106, 16], n: 8, cor: "foco", dz: 1.0, t: 2.5 } } },
      { cam: "eurasia", rotas: { volta: { de: [106.7, 10.8], para: "roterdao", via: [[110, 6], [104.5, 1], [96, 6], [80, 5], [60, 12], [45, 12], [41, 17], [34.5, 27], [32.5, 31.5], [20, 34.5], [10, 37.6], [-5.6, 36], [-10.2, 38], [-11, 44], [-4, 49.5], [2, 51.3]], tipo: "cargueiro", n: 3 } } },
    ],
    /* ---------- Aula 5C · the 2008 crisis: how it left the United States ---------- */
    // Three ways out: finance (banks everywhere had bought the mortgage packages), trade (fewer orders for the factories that
    // export) and confidence (the world recession of 2009). Then the public debts in Europe, and Portugal from 2011 to 2014.
    contagio: [
      { cam: "atlnorte", paises: { US: "vermelho" }, pecas: { leh: { tipo: "templo", em: "novaiorque", s: 1.1 } }, onda: { em: "novaiorque", cor: "vermelho", raio: 9 } },
      { cam: "mundo", pecas: { b1: { tipo: "templo", em: "londres", s: 0.7, dz: -0.5, t: 1.2 }, b2: { tipo: "templo", em: "frankfurt", s: 0.7, dx: 1.0, dz: 0.6, t: 2 }, b3: { tipo: "templo", em: "toquio", s: 0.8, t: 2.8 } },
        rotas: { c1: { de: "novaiorque", para: "londres", tipo: "dinheiro", n: 6, t: 0.8 }, c2: { de: "novaiorque", para: "frankfurt", tipo: "dinheiro", n: 6, t: 1.6, alt: 3 }, c3: { de: "novaiorque", para: "toquio", tipo: "dinheiro", n: 9, t: 2.4, alt: 5 } }, onda: { em: "novaiorque", cor: "vermelho", raio: 26 } },
      { cam: "mundo", rotas: { c1: null, c2: null, c3: null } },
      { cam: [-125, -25, 150, 58], paises: { US: null, CN: "laranja" }, pecas: { leh: null, b1: null, b2: null, b3: null, fab: { tipo: "fabrica", em: "shenzhen", s: 1.15, parada: true, cor: "cinza" }, trab: { tipo: "pessoas", em: "shenzhen", n: 7, cor: "cinza", dz: 1.0, t: 1.2 } },
        rotas: { mar: { de: "shenzhen", para: "roterdao", via: VIA.suezEuropa.concat([[-11, 44], [-4, 49.5], [2, 51.3]]), tipo: "cargueiro", n: 3, parado: true } } },
      { cam: "mundo", semnomes: true, pecas: { fab: null, trab: null }, rotas: { mar: null }, paises: Object.assign(Object.fromEntries(REC09.map((c) => [c, "vermelho"])), { CN: "ouro", IN: "ouro" }), onda: { em: "novaiorque", cor: "vermelho", raio: 30 } },
      { cam: "europa", semnomes: false, paises: Object.assign(Object.fromEntries(REC09.map((c) => [c, null])), { CN: null, IN: null, GR: "foco", IE: "foco", PT: "foco" }) },
      { cam: [-22, 30, 24, 56], paises: { GR: null, IE: null }, pecas: { des: { tipo: "pessoas", em: "lisboa", n: 8, cor: "cinza" } }, rotas: { emi: { de: "lisboa", para: "paris", tipo: "gente", n: 2, t: 2.4 } } },
      { cam: "mundo", limpa: true, paises: { US: "vermelho", CN: "laranja", PT: "foco" } },
    ],
    /* ---------- Aula 6 ---------- */
    corrida: [
      { cam: "rota", paises: { PT: "foco", BR: "verde" }, rotas: { r1500: { de: "lisboa", para: "rio", via: [[-18, 26], [-27, 6], [-36, -12]], tipo: "nau", uma: true, dur: 26, t: 1 } } },
      { cam: "rota", rotas: { r1900: { de: "lisboa", para: "rio", via: [[-17, 26], [-26, 6], [-35, -12]], tipo: "vapor", uma: true, dur: 9, t: 1 } } },
      { cam: "rota", rotas: { hoje: { de: "lisboa", para: "rio", tipo: "aviao", uma: true, dur: 2.2, t: 1, alt: 2 } } },
      { cam: "mundo", rotas: { r1500: null, r1900: null, hoje: null, cha: { de: "xangai", para: "londres", via: [[118, 22], [110, 6], [104.5, 1], [96, 6], [80, 5], [60, 12], [45, 12], [41, 17], [34.5, 27], [32.5, 31.5], [20, 34.5], [10, 37.6], [-5.6, 36], [-11, 40], [-9, 47]], tipo: "vapor", n: 3 },
        cafe: { de: "rio", para: "lisboa", via: [[-34, -10], [-26, 8], [-17, 28]], tipo: "vapor", n: 2 }, la: { de: "sydney", para: "londres", via: [[140, -42], [110, -36], [60, -20], [45, -30], [18, -37], [-8, -28], [-22, 5], [-17, 28], [-11, 46]], tipo: "vapor", n: 3 }, vinho: { de: "porto", para: "novaiorque", via: [[-30, 43], [-55, 42]], tipo: "vapor", n: 2 } },
        pecas: { c1: { tipo: "caixas", em: "xangai", cor: "verde", dx: 0.6 }, c2: { tipo: "caixas", em: "rio", cor: "madeira", dx: 0.6 }, c3: { tipo: "fardo", em: "sydney", dx: -0.6 }, c4: { tipo: "caixas", em: "porto", cor: "vermelho", dx: 0.5 } } },
    ],
    noticia: [
      { cam: "rota", paises: { PT: "foco", BR: "verde" }, rotas: { carta: { de: "baia", para: "lisboa", via: [[-30, -2], [-34, 22], [-25, 36]], tipo: "carta", uma: true, dur: 16, t: 1 } } },
      { cam: "atlnorte", paises: { BR: null, PT: null }, rotas: { carta: null, cabo: { de: [-53.2, 47.6], para: [-10.3, 51.9], via: [[-40, 50], [-25, 51.5]], tipo: "fio", n: 10 } } },
      { cam: "mundo", pecas: Object.fromEntries(["londres", "novaiorque", "moscovo", "toquio", "saopaulo", "lagos", "deli", "sydney"].map((em, i) => ["a" + i, { tipo: "antena", em, t: 0.3 + i * 0.25 }])), luzes: 30 },
      { cam: "mundo", luzes: 80, rotas: Object.assign({ cabo: null }, Object.fromEntries([["lisboa", "novaiorque"], ["lisboa", "saopaulo"], ["londres", "mumbai"], ["mumbai", "singapura"], ["singapura", "toquio"], ["lagos", "lisboa"], ["singapura", "sydney"], ["novaiorque", "california"], ["cabo", "lagos"], ["cabo", "mumbai"]].map(([a, b], i) => ["n" + i, { de: a, para: b, tipo: "fio", n: 6, alt: 2 }]))) },
    ],
    aldeia: [
      { cam: "mesa", mesa: true, pecas: { v1: { tipo: "loja", m: [-4.6, -1.6], cor: "laranja", s: 2 }, v2: { tipo: "loja", m: [0, -2.4], cor: "azul", s: 2 }, v3: { tipo: "loja", m: [4.6, -1.6], cor: "verde", s: 2 }, v4: { tipo: "loja", m: [-3.2, 1.8], cor: "ouro", s: 2 }, v5: { tipo: "loja", m: [3.2, 1.8], cor: "roxo", s: 2 },
        g1: { tipo: "pessoas", m: [0, 0.2], n: 3, cor: "foco", s: 1.8 }, g2: { tipo: "pessoas", m: [-5.6, 0.6], n: 2, cor: "creme", s: 1.8, de: [0, 0.2], t: 2 }, g3: { tipo: "pessoas", m: [5.6, 0.6], n: 2, cor: "creme", s: 1.8, de: [0, 0.2], t: 3 }, g4: { tipo: "pessoas", m: [0.2, 2.7], n: 3, cor: "creme", s: 1.8, de: [0, 0.2], t: 4 } } },
      { cam: "mundo", mesa: false, limpa: true, luzes: { n: 80, de: "seul" }, onda: { em: "seul", cor: "foco", raio: 30 }, pecas: { ev: { tipo: "antena", em: "seul", cor: "foco", s: 1.2 } } },
      { cam: "mundo", luzes: 80, pecas: { ev: { tipo: "antena", em: "seul", cor: "foco", s: 1.2 } } },
      // asymmetry: culture leaves one centre and nothing comes back
      { cam: "mundo", luzes: 0, paises: { US: "roxo" }, pecas: { ev: null }, rotas: { c1: { de: "hollywood", para: "lisboa", tipo: "cultura", n: 7, alt: 3.5 }, c3: { de: "novaiorque", para: "lagos", tipo: "cultura", n: 6 }, c5: { de: "novaiorque", para: "mumbai", tipo: "cultura", n: 8, alt: 5 } } },
      // the answer: exchanges in both directions
      { cam: "mundo", luzes: 0, paises: { US: null }, rotas: { c1: null, c3: null, c5: null, i1: { de: "cabo", para: "mumbai", tipo: "cultura", n: 6 }, i2: { de: "mumbai", para: "cabo", tipo: "cultura", n: 6, alt: 3.4 }, i3: { de: "saopaulo", para: "lagos", tipo: "cultura", n: 5 }, i4: { de: "lagos", para: "saopaulo", tipo: "cultura", n: 5, alt: 3 } } },
    ],
    /* ---------- Aula 7 ---------- */
    populacao: [
      { cam: "mundo", luzes: 62 },
      { cam: "mundo", luzes: 80 },
      { cam: "mundo", luzes: 80, equador: true },
      { cam: "mundo", luzes: 80, equador: false, semnomes: true, paises: { CN: "foco", IN: "foco", BD: "foco", JP: "foco", NG: "foco", ID: "foco" } },
    ],
    migrar: [
      { cam: [-22, 30, 24, 56], paises: { PT: "foco", FR: "azul" }, pecas: { in1: { tipo: "pessoas", em: [-7.8, 41.3], n: 4, cor: "creme" } }, rotas: { interna: { de: [-7.8, 41.3], para: "lisboa", tipo: "gente", n: 2, alt: 0 }, externa: { de: "lisboa", para: "paris", tipo: "gente", n: 2, alt: 0, via: [[-4, 43]] } } },
      { cam: "mundo", limpa: true, paises: { SY: "vermelho", UA: "vermelho", VE: "vermelho", BD: "vermelho", ET: "vermelho" }, pecas: { o1: { tipo: "pessoas", em: "damasco", n: 5 }, o2: { tipo: "pessoas", em: "kiev", n: 5 }, o3: { tipo: "pessoas", em: [-66, 8], n: 5 }, o4: { tipo: "pessoas", em: "daca", n: 5 }, o5: { tipo: "pessoas", em: "adisabeba", n: 5 } } },
      { cam: "mundo", paises: { DE: "azul", TR: "azul", PL: "azul", CO: "azul", SA: "azul", US: "azul" }, pecas: { o1: { s: 0 }, o2: { s: 0 }, o3: { s: 0 }, o4: { s: 0 }, o5: { s: 0 } },
        rotas: { g1: { de: "damasco", para: [35, 39], tipo: "gente", n: 2, alt: 0 }, g1b: { de: "damasco", para: "berlim", tipo: "gente", n: 3, alt: 0, via: [[30, 40], [22, 44]] }, g2: { de: "kiev", para: "varsovia", tipo: "gente", n: 2, alt: 0 }, g3: { de: [-66, 8], para: [-74, 4.7], tipo: "gente", n: 2, alt: 0 },
          g4: { de: "daca", para: [46.7, 24.7], tipo: "gente", n: 3, alt: 0, via: [[78, 24], [62, 27]] }, g5: { de: "mexico", para: [-98, 34], tipo: "gente", n: 3, alt: 0 }, g6: { de: "adisabeba", para: [46.7, 24.7], tipo: "gente", n: 2, alt: 0, via: [[43, 13]] } } },
      { cam: "mundo" },
      { cam: "europa", limpa: true, paises: { PT: "foco" }, pecas: { loc: { tipo: "pessoas", em: "lisboa", n: 6, cor: "foco" }, cheg: { tipo: "pessoas", em: "lisboa", n: 5, cor: "verde", dx: 1.1, de: [-22, 30], t: 1 }, l1: { tipo: "loja", em: "lisboa", dz: -1.0, cor: "verde", t: 4 } } },
    ],
    /* ---------- Aula 8 ---------- */
    america: [
      { cam: "americas", paises: { US: "azul" }, pecas: { r0: { tipo: "loja", em: "california", cor: "ouro", s: 1.3 }, cons: { tipo: "pessoas", em: [-95, 38], n: 7, cor: "foco" } } },
      { cam: "mundo", semnomes: true, pecas: { cons: null, r0: null }, paises: { CA: "azul", JP: "azul", NL: "azul", DE: "azul", AU: "azul", FR: "azul", GB: "azul", BR: "azul", RU: "vermelho" } },
      { cam: "mundo", paises: { RU: "azul", CN: "azul", PT: "azul" }, pecas: { msk: { tipo: "loja", em: "moscovo", cor: "ouro", s: 1.2 } } },
      // today: the countries of the engine's list where the chain has restaurants (it left Russia in 2022)
      { cam: "mundo", pecas: { msk: null }, paises: Object.assign({ RU: null }, Object.fromEntries("US CA MX BR AR PE CO VE CL PT ES FR GB DE IT NL PL UA TR CH SE NO FI DK IE BE AT GR CZ HU RO EG SA AE KW QA OM MA ZA IN PK CN TW KR JP VN ID PH TH MY AU NZ".split(" ").map((c) => [c, "azul"]))) },
      { cam: "mundo", paises: { IN: "verde", PT: "verde" } },
    ],
    consumo: [
      { cam: "mundo", pecas: Object.fromEntries([["cabo", "foco"], ["lagos", "verde"], ["mumbai", "ouro"], ["toquio", "vermelho"], ["saopaulo", "ceu"], ["novaiorque", "azul"], ["dubai", "roxo"], ["sydney", "creme"]].map(([em, c], i) => ["p" + i, { tipo: "pessoas", em, n: 5, cor: c }])) },
      { cam: "mundo", pecas: Object.fromEntries(["cabo", "lagos", "mumbai", "toquio", "saopaulo", "novaiorque", "dubai", "sydney"].map((em, i) => ["l" + i, { tipo: "loja", em, dz: -0.9, s: 0.9, t: 0.2 + i * 0.2 }])) },
      { cam: "mundo", pecas: Object.assign({ pub: { tipo: "cartaz", em: [-108, -6], s: 1.5 } }, Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map((i) => ["p" + i, { cor: "laranja", t: 2 + i * 0.3 }]))),
        rotas: Object.fromEntries(["cabo", "lagos", "mumbai", "toquio", "saopaulo", "novaiorque", "dubai", "sydney"].map((em, i) => ["a" + i, { de: [-108, -6], para: em, tipo: "dados", n: 5, t: 0.4 + i * 0.2, alt: 3.4 }])) },
      { cam: "mundo", rotas: Object.assign(Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map((i) => ["a" + i, null])), { lixo1: { de: "kolwezi", para: "roterdao", via: [[12, -7], [-12, 3], [-19, 22], [-11, 44], [-4, 49.5]], tipo: "cargueiro", n: 2 }, lixo2: { de: "shenzhen", para: "sydney", tipo: "mercadorias", n: 6 }, lixo3: { de: "saopaulo", para: "xangai", via: [[-20, -32], [18, -37], [60, -20], [100, -8], [118, 15]], tipo: "cargueiro", n: 3 } }),
        pecas: { pub: null, m1: { tipo: "mina", em: "kolwezi" }, m2: { tipo: "mina", em: [-60, -8] }, m3: { tipo: "mina", em: [120, -25] } } },
    ],
    hibrido: [
      { cam: "mundo", paises: { US: "azul" }, pecas: { a1: { tipo: "pessoas", em: "mumbai", n: 5, cor: "ouro" }, a2: { tipo: "pessoas", em: "saopaulo", n: 5, cor: "verde" }, a3: { tipo: "pessoas", em: "toquio", n: 5, cor: "vermelho" } } },
      { cam: "mundo", semnomes: true, pecas: { a1: { cor: "azul" }, a2: { cor: "azul" }, a3: { cor: "azul" } }, paises: { IN: "azul", BR: "azul", JP: "azul" } },
      { cam: "asia", semnomes: false, paises: { IN: "verde", BR: null, JP: null }, pecas: { a1: { cor: "verde" }, bw: { tipo: "antena", em: "mumbai", cor: "verde", dx: 0.9, s: 1.2 } } },
      { cam: "mundo", paises: { IN: null, JP: "vermelho", PT: "foco", US: null }, pecas: { a1: null, bw: null, a2: null, pt: { tipo: "pessoas", em: "lisboa", n: 5, cor: "foco" }, a3: { cor: "vermelho" } },
        rotas: { s1: { de: "toquio", para: "paris", tipo: "cultura", n: 7, alt: 4 }, f1: { de: "lisboa", para: "novaiorque", tipo: "cultura", n: 6 } } },
      { cam: "mundo", semnomes: true, paises: { JP: null, PT: null }, pecas: { pt: null, a3: null, x1: { tipo: "pessoas", em: "lisboa", n: 5, cor: "foco" }, x4: { tipo: "pessoas", em: "saopaulo", n: 5, cor: "ceu" } },
        rotas: { s1: null, f1: null, i1: { de: "lisboa", para: "saopaulo", tipo: "cultura", n: 6 }, i2: { de: "saopaulo", para: "lisboa", tipo: "cultura", n: 6, alt: 3.6 } } },
    ],
  };

  /** The state of the board at build `step` of chapter `id`: every change up to it. */
  function stateAt(id, step) {
    const builds = CAPITULOS[id] || [{}];
    const st = { cam: "mundo", paises: {}, rotas: {}, pecas: {}, mesa: false, equador: false, luzes: 0, onda: null, k: 0 };
    for (let k = 0; k <= Math.min(step, builds.length - 1); k++) {
      const b = builds[k];
      if (b.limpa) { st.paises = {}; st.rotas = {}; st.pecas = {}; }
      for (const key of ["cam", "mesa", "equador", "luzes", "semnomes", "k"]) if (key in b) st[key] = b[key];
      for (const kind of ["paises", "rotas", "pecas"]) for (const name in b[kind] || {}) {
        const v = b[kind][name];
        if (v === null) delete st[kind][name];
        else if (kind === "paises") st.paises[name] = v;
        else {                                                   // a delay (t) belongs to the build that wrote it: `passo` remembers which
          const merged = Object.assign({}, st[kind][name], v, { passo: k });
          if (!("t" in v)) delete merged.t;
          st[kind][name] = merged;
        }
      }
      st.onda = k === Math.min(step, builds.length - 1) ? b.onda || null : null;
    }
    st.passo = Math.min(step, builds.length - 1);
    return st;
  }

  /* ======================================================================
     Pieces and routes: made the first time their chapter is shown.
     ====================================================================== */
  const pieces = {}, routes = {};                              // "chapter:name" → runtime object
  const place = (em) => (Array.isArray(em) ? geo(em[0], em[1]) : LUGARES[em] ? geo(...LUGARES[em]) : PAISES[em] ? [tiles[PAISES[em][0]].x, tiles[PAISES[em][0]].z] : [0, 0]);
  function goalOf(spec, out) {
    if (spec.m) return out.set(MESA.x + spec.m[0], spec.y || 0.06, MESA.z + spec.m[1]);
    const [x, z] = place(spec.em);
    return out.set(x + (spec.dx || 0), 0.17 + (spec.y || 0), z + (spec.dz || 0));
  }
  function makePiece(key, spec) {
    const obj = (PROPS[spec.tipo] || PROPS.caixas)(spec);
    obj.scale.setScalar(0.001); obj.visible = false; scene.add(obj);
    const p = { obj, s: 0, born: false, mesa: !!spec.m };
    pieces[key] = p;
    return p;
  }
  function makeRoute(key, spec) {
    const kind = TIPOS[spec.tipo] || TIPOS.mercadorias;
    const a = place(spec.de), b = place(spec.para), mid = (spec.via || []).map(([lon, lat]) => geo(lon, lat));
    const flat = [a, ...mid, b], pts = [];
    if (kind.mar || spec.alt === 0) flat.forEach(([x, z]) => pts.push(new T.Vector3(x, kind.mar ? 0.06 : 0.34, z)));
    else {                                                     // an arc in the air, through the points
      let total = 0; const acc = [0];
      for (let i = 1; i < flat.length; i++) { total += Math.hypot(flat[i][0] - flat[i - 1][0], flat[i][1] - flat[i - 1][1]); acc.push(total); }
      const top = spec.alt || clamp(total * 0.2, 0.8, 4.2), N = 20;
      for (let i = 0; i <= N; i++) {
        const d = (i / N) * total; let k = 1; while (k < flat.length - 1 && acc[k] < d) k++;
        const u = (d - acc[k - 1]) / Math.max(1e-6, acc[k] - acc[k - 1]);
        pts.push(new T.Vector3(flat[k - 1][0] + (flat[k][0] - flat[k - 1][0]) * u, 0.3 + Math.sin(Math.PI * i / N) * top, flat[k - 1][1] + (flat[k][1] - flat[k - 1][1]) * u));
      }
    }
    const curve = new T.CatmullRomCurve3(pts, false, "catmullrom", 0.35);
    const SEG = 120, lineMaterial = new T.MeshBasicMaterial({ color: kind.cor, transparent: true, opacity: spec.linha === undefined ? 0.75 : spec.linha });
    const line = new T.Mesh(new T.TubeGeometry(curve, SEG, kind.pontos ? 0.025 : 0.035, 5, false), lineMaterial);
    line.visible = false; line.position.y = 0.02; scene.add(line);
    const n = spec.n || 1, movers = [];
    let swarm = null;
    if (kind.pontos) {
      swarm = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshStandardMaterial({ color: kind.cor, emissive: kind.cor, emissiveIntensity: 0.9 }), n);
      swarm.instanceMatrix.setUsage(T.DynamicDrawUsage); swarm.frustumCulled = false; swarm.castShadow = false; swarm.visible = false; scene.add(swarm);
    } else for (let i = 0; i < n; i++) {
      const m = spec.tipo === "gente" ? walkers() : spec.tipo === "carta" ? group(vessel("nau"), letter()) : vessel(spec.tipo);
      if (spec.tipo === "carta") m.children[1].position.y = 0.75;
      m.visible = false; scene.add(m); movers.push(m);
    }
    const r = { curve, line, SEG, movers, swarm, n, kind, u: 0, drawn: 0, on: false, start: 0, hold: 0 };
    routes[key] = r;
    return r;
  }

  /* ======================================================================
     Labels and notes (HTML over the picture)
     ====================================================================== */
  const countryLabels = {};
  for (const code in PAISES) {
    const el = document.createElement("div"); el.className = "etiqueta pais-et"; el.textContent = PAISES[code][1]; layer.append(el);
    countryLabels[code] = el;
  }
  const equatorLabel = document.createElement("div"); equatorLabel.className = "etiqueta nota-et"; equatorLabel.textContent = "Equador"; layer.append(equatorLabel);
  // the notes written in index.html: <p class="nota" data-em="…" data-t="…">
  const notes = [];
  for (const slide of slideEls) {
    slide.querySelectorAll(".cena").forEach((cena) => {
      const step = Number(cena.dataset.step || 0);
      cena.querySelectorAll(".nota").forEach((el, i) => {
        const wire = document.createElementNS(SVG, "path"), dot = document.createElementNS(SVG, "circle");
        dot.setAttribute("r", 4); wires.append(wire, dot);
        notes.push({ el, cena, slide: slide.id, step, until: Number(el.dataset.ate || step), t: Number(el.dataset.t || 0.4 + i * 1.4), em: el.dataset.em || "@dir", side: el.dataset.lado || "cima", wire, dot, shown: false });
      });
    });
  }
  let wide = null;
  /** On a wide screen the notes live inside the picture; on a phone they stay under the sentence, as a list. */
  function setMode() {
    const now = window.innerWidth > 820;
    if (now === wide) return;
    wide = now;
    for (const n of notes) { if (wide) layer.append(n.el); else n.cena.append(n.el); n.el.style.transform = ""; }
    wires.style.display = wide ? "" : "none";
  }

  /* ---------- Sounds (synthesised; shares the on/off choice of the games, «jogo-som») ---------- */
  const SOM = (() => {
    let ctx = null, muted = false;
    try { muted = localStorage.getItem("jogo-som") === "off"; } catch (e) { /* storage unavailable */ }
    function ac() { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); return ctx; }
    function tone(f, start, dur, type = "sine", vol = 0.08, f2) {
      const a = ac(), t = a.currentTime + start, o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
    }
    const SOUNDS = {
      nota: () => tone(880, 0, 0.12, "triangle", 0.05, 1320),
      conceito: () => [523, 659, 784].forEach((f, k) => tone(f, k * 0.09, 0.3, "triangle", 0.07)),
      passo: () => tone(220, 0, 0.35, "sine", 0.05, 330),
    };
    return {
      play(name) { if (muted || !SOUNDS[name]) return; try { SOUNDS[name](); } catch (e) { /* no audio */ } },
      get muted() { return muted; },
      toggle() { muted = !muted; try { localStorage.setItem("jogo-som", muted ? "off" : "on"); } catch (e) { /* ignore */ } return muted; },
    };
  })();

  /* ======================================================================
     Engine
     ====================================================================== */
  let current = null;                 // { el, id, st, step, t0 }
  let width = 1, height = 1, running = false, lastTime = 0, shot = null, K = 1, firstEnter = true;
  const look = new T.Vector3(0, 0, 0), eye = new T.Vector3(0, 40, 30), tmp = new T.Vector3(), tmp2 = new T.Vector3(), colorGoal = new T.Color();
  const probe = new T.PerspectiveCamera();
  const stepOf = (el) => Number(el.dataset.at || 0);

  /** The part of the picture not hidden by the title (top) and the sentence (bottom). */
  function freeArea() {
    const el = current.el, r = canvas.getBoundingClientRect();
    let y0 = -0.92, y1 = 0.9;
    const head = el.querySelector(".cine-corpo > div:not(.palco):not(.falas)"), cap = el.querySelector(".falas");
    if (head) { const b = head.getBoundingClientRect(); y1 = Math.min(y1, 1 - 2 * (b.top + b.height * 0.45 - r.top) / r.height); }   // the board may pass a little under the title: the notes never do
    if (cap) { const b = cap.getBoundingClientRect(); if (b.height) y0 = Math.max(y0, 1 - 2 * (b.top - r.top - 10) / r.height); }
    if (y1 - y0 < 0.6) { y0 = -0.92; y1 = 0.9; }
    return { x0: -0.95, x1: 0.95, y0, y1 };
  }
  /** A camera shot → the box of the board it must show. */
  function shotBox(cam) {
    if (cam === "mesa") return [MESA.x - MESA.w / 2 - 0.3, 0, MESA.z - MESA.d / 2 - 0.3, MESA.x + MESA.w / 2 + 0.3, 3.2, MESA.z + MESA.d / 2 + 0.3];
    const [w, s, e, n] = Array.isArray(cam) ? cam : VISTAS[cam] || VISTAS.mundo;
    let x0 = 99, x1 = -99, z0 = 99, z1 = -99;
    for (const lon of [w, (w + e) / 2, e]) for (const lat of [s, (s + n) / 2, n]) { const [x, z] = geo(lon, lat); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    return [x0, 0, z0, x1, 1.5, z1];
  }
  function fitBox(b, dir) {
    const A = freeArea();
    const corners = [];
    for (const x of [b[0], b[3]]) for (const y of [b[1], b[4]]) for (const z of [b[2], b[5]]) corners.push(new T.Vector3(x, y, z));
    const at = new T.Vector3((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2);
    const d = new T.Vector3(...dir).normalize();
    const bounds = (from, target) => {
      probe.copy(camera); probe.position.copy(from); probe.lookAt(target); probe.updateMatrixWorld(); probe.updateProjectionMatrix();
      const r = { x0: 9, x1: -9, y0: 9, y1: -9 };
      for (const p of corners) { tmp.copy(p).project(probe); r.x0 = Math.min(r.x0, tmp.x); r.x1 = Math.max(r.x1, tmp.x); r.y0 = Math.min(r.y0, tmp.y); r.y1 = Math.max(r.y1, tmp.y); }
      return r;
    };
    let dist = 30;
    for (let pass = 0; pass < 3; pass++) {
      let lo = 2, hi = 500;
      for (let k = 0; k < 28; k++) { const mid = (lo + hi) / 2, r = bounds(at.clone().addScaledVector(d, mid), at); if (r.x1 - r.x0 <= A.x1 - A.x0 && r.y1 - r.y0 <= A.y1 - A.y0) hi = mid; else lo = mid; }
      dist = hi;
      const r = bounds(at.clone().addScaledVector(d, dist), at);
      const h = dist * Math.tan(T.MathUtils.degToRad(camera.fov / 2)), w = h * camera.aspect;
      const right = new T.Vector3().setFromMatrixColumn(probe.matrixWorld, 0), up = new T.Vector3().setFromMatrixColumn(probe.matrixWorld, 1);
      at.addScaledVector(right, ((r.x0 + r.x1) / 2 - (A.x0 + A.x1) / 2) * w).addScaledVector(up, ((r.y0 + r.y1) / 2 - (A.y0 + A.y1) / 2) * h);
    }
    return { at, from: at.clone().addScaledVector(d, dist), dist };
  }
  const aim = (st) => fitBox(shotBox(st.cam), st.cam === "mesa" ? [0, 0.95, 1] : [0, 1.55, 1]);
  function resize() {
    if (!canvas.parentElement) return;
    width = canvas.clientWidth || 1; height = canvas.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height; camera.updateProjectionMatrix();
    setMode();
    if (current && current.st) shot = aim(current.st);
  }
  const ro = new ResizeObserver(() => resize());

  function setState(newSt, fresh) {
    current.st = newSt;
    current.t0 = performance.now() / 1000 - (fresh && newSt.passo > 0 ? 99 : 0);   // arriving on a build that is already shown: nothing waits
    shot = aim(newSt);
    for (const name in newSt.pecas) if (!pieces[current.id + ":" + name]) makePiece(current.id + ":" + name, newSt.pecas[name]);
    for (const name in newSt.rotas) if (!routes[current.id + ":" + name]) makeRoute(current.id + ":" + name, newSt.rotas[name]);
    for (const n of notes) n.shown = false;
    if (!fresh) SOM.play("passo");
  }

  /** Where a note points: a 3D point (out) or null for a note that sits in a free corner. */
  function anchorOf(note, st, out) {
    const em = note.em;
    if (em[0] === "@") return null;
    const [name, sub] = em.split(".");
    const piece = pieces[current.id + ":" + name];
    if (piece) {
      const ud = piece.obj.userData;
      if (sub && ud.ancoras && ud.ancoras[sub]) return ud.ancoras[sub].getWorldPosition(out);
      return out.copy(piece.obj.position).setY(piece.obj.position.y + (ud.h || 1) * piece.obj.scale.x);
    }
    if (em.includes(",")) { const [lon, lat] = em.replace("~", "").split(",").map(Number); const [x, z] = geo(lon, lat); return out.set(x, 0.3, z); }
    const [x, z] = place(em);
    return out.set(x, PAISES[em] ? 0.25 : 0.35, z);
  }
  const overlap = (a, b) => !(a.x1 <= b.x0 || a.x0 >= b.x1 || a.y1 <= b.y0 || a.y0 >= b.y1);

  function frame(time) {
    if (!current || !current.el.classList.contains("current")) { running = false; return; }
    requestAnimationFrame(frame);
    const dt = clamp((time - lastTime) / 1000 || 0.016, 0, 0.1);   // capped, so a pause (another tab) does not make pieces jump; never negative (two frames may come out of order when a slide opens)
    lastTime = time;
    const t = time / 1000;
    const step = stepOf(current.el);
    if (step !== current.step) { current.step = step; setState(stateAt(current.id, step)); }
    const st = current.st, since = t - current.t0;
    const prefix = current.id + ":";

    // countries: colour and height
    const wanted = {};
    for (const code in st.paises) if (PAISES[code]) wanted[PAISES[code][0]] = cor(st.paises[code]);
    for (const id in tiles) {
      const tl = tiles[id], w = wanted[id];
      tl.y = ease(tl.y, w !== undefined ? 0.02 : -0.14, dt, 3);
      tl.color.lerp(colorGoal.setHex(w !== undefined ? w : C.terra), 1 - Math.exp(-dt * 3));
      tl.mat.color.copy(tl.color); tl.m.position.y = tl.y;
    }
    equator.visible = !!st.equador;
    mesa.position.y = ease(mesa.position.y, st.mesa ? 0 : -4, dt, 3); mesa.visible = mesa.position.y > -3.9;

    // pieces: grow, shrink, glide or walk to where this build puts them
    for (const key in pieces) {
      const p = pieces[key], mine = key.startsWith(prefix), spec = mine ? st.pecas[key.slice(prefix.length)] : null;
      const waiting = spec && spec.t && spec.passo === st.passo && since < spec.t;
      const size = spec && !waiting ? (spec.s === undefined ? 1 : spec.s) : 0, obj = p.obj, ud = obj.userData;
      if (spec && size > 0) {
        goalOf(spec, tmp);
        if (!p.born || p.s < 0.02) { p.born = true; if (spec.de) { const [x, z] = spec.m ? [MESA.x + spec.de[0], MESA.z + spec.de[1]] : geo(...spec.de); obj.position.set(x, tmp.y, z); } else obj.position.copy(tmp); p.base = tmp.y; }
        const dx = tmp.x - obj.position.x, dz = tmp.z - obj.position.z, far = Math.hypot(dx, dz);
        let lift = 0;
        if (ud.anda) { const stride = Math.min(far, 3.2 * dt * (p.mesa ? 1 : 2.2)); if (far > 0.001) { obj.position.x += dx / far * stride; obj.position.z += dz / far * stride; } if (far > 0.05) lift = Math.abs(Math.sin(t * 8)) * 0.22; }
        else { obj.position.x = ease(obj.position.x, tmp.x, dt, 2.2); obj.position.z = ease(obj.position.z, tmp.z, dt, 2.2); }
        p.base = ease(p.base === undefined ? tmp.y : p.base, tmp.y, dt, 3); obj.position.y = p.base + lift;
        if (spec.r !== undefined) obj.rotation.y = spec.r;
        if (ud.mat && spec.cor !== undefined) ud.mat.color.lerp(colorGoal.setHex(cor(spec.cor)), 1 - Math.exp(-dt * 2.5));
      }
      p.s = ease(p.s, size, dt, 5);
      const scale = Math.max(0.001, p.s * (p.mesa ? 1 : K));
      obj.scale.setScalar(scale); obj.visible = p.s > 0.02 && (!p.mesa || mesa.position.y > -2);
      if (obj.visible && ud.vive) ud.vive(t, spec || {}, dt);
    }

    // routes: the line draws itself, then ships, planes or sparks travel along it
    for (const key in routes) {
      const r = routes[key], mine = key.startsWith(prefix), spec = mine ? st.rotas[key.slice(prefix.length)] : null;
      const on = !!spec && !(spec.t && spec.passo === st.passo && since < spec.t);
      if (on && !r.on) { r.start = t; r.drawn = spec.passo === st.passo && since < 90 ? 0 : 1; r.u = 0; r.hold = spec.passo === st.passo && since < 90 ? 0 : 1; }
      r.on = on;
      r.line.visible = on;
      if (r.swarm) r.swarm.visible = on;
      if (!on) { r.movers.forEach((m) => { m.visible = false; }); continue; }
      const dur = spec.dur || r.kind.dur, once = !!spec.uma;
      r.drawn = Math.min(1, r.drawn + dt / (once ? dur : 1.3));
      r.line.geometry.setDrawRange(0, Math.floor(r.drawn * r.SEG) * 30);
      if (!spec.parado) r.u += dt / dur;
      const lead = once ? Math.max(r.hold, Math.min(1, (t - r.start) / dur)) : 0;
      if (!(r.u >= 0)) r.u = 0;                              // a position along a line is never negative
      if (r.swarm) {
        for (let i = 0; i < r.n; i++) {
          const u = (r.u + i / r.n) % 1;
          if (u > r.drawn) { dummy.position.set(0, -99, 0); dummy.scale.setScalar(0.0001); }
          else { r.curve.getPointAt(u, dummy.position); dummy.scale.setScalar(0.09 * K * (0.7 + 0.5 * Math.sin(u * Math.PI))); }
          dummy.updateMatrix(); r.swarm.setMatrixAt(i, dummy.matrix);
        }
        r.swarm.instanceMatrix.needsUpdate = true;
      } else r.movers.forEach((m, i) => {
        const u = once ? lead : (r.u + i / r.n) % 1;
        m.visible = once || u <= r.drawn;
        r.curve.getPointAt(clamp(u, 0, 0.9999), m.position);
        r.curve.getPointAt(clamp(u + 0.012, 0.0001, 1), tmp);
        if (r.kind.mar || spec.tipo === "gente") tmp.y = m.position.y;
        m.lookAt(tmp);
        const fade = once ? 1 : clamp(Math.min(u, 1 - u) * 12);            // ships of a loop grow out of the port and shrink into the next
        m.scale.setScalar(Math.max(0.001, K * 0.95 * fade));
        if (spec.tipo === "gente") m.position.y += Math.abs(Math.sin(t * 8 + i)) * 0.12;
        else if (r.kind.mar) m.position.y += Math.sin(t * 2 + i) * 0.015;
      });
    }

    // city lights
    const L = typeof st.luzes === "object" ? st.luzes : { n: st.luzes || 0 };
    let anyLight = false;
    const from = L.de ? place(L.de) : null;
    for (let i = 0; i < CIDADES.length; i++) {
      let on = i < L.n;
      if (on && from) on = since > Math.hypot(cityAt[i][0] - from[0], cityAt[i][1] - from[1]) / 7;      // the news reaches the nearest cities first
      cityOn[i] = ease(cityOn[i], on ? 1 : 0, dt, 5);
      if (cityOn[i] > 0.02) anyLight = true;
      dummy.position.set(cityAt[i][0], 0.34, cityAt[i][1]); dummy.scale.setScalar(Math.max(0.0001, cityOn[i] * 0.13 * K * (1 + 0.25 * Math.sin(t * 3 + i)))); dummy.updateMatrix(); lights.setMatrixAt(i, dummy.matrix);
    }
    lights.visible = anyLight; lights.instanceMatrix.needsUpdate = true;
    // waves
    waves.forEach((w, i) => {
      if (!st.onda) { w.visible = false; return; }
      const [x, z] = place(st.onda.em), R = st.onda.raio || 20, u = (since * 0.22 + i / 3) % 1;
      w.visible = since < 60; w.position.set(x, 0.4, z); w.scale.setScalar(0.3 + u * R); w.material.opacity = 0.85 * (1 - u); w.material.color.setHex(cor(st.onda.cor));
    });

    // camera: glide to this build's shot (never a cut), then stand still; pieces on the map grow a little in wide shots
    const k = 1 - Math.exp(-dt * 1.9);
    look.lerp(shot.at, k);
    tmp.copy(shot.from);
    eye.lerp(tmp, k);
    camera.position.copy(eye); camera.lookAt(look);
    K = ease(K, st.k || clamp(eye.distanceTo(look) / 34, 0.8, 2.2), dt, 3);   // st.k: a chapter filmed from very close sets the size itself
    renderer.render(scene, camera);

    // country names
    const r = canvas.getBoundingClientRect();
    const project = (v) => { v.project(camera); return v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1 ? [(v.x + 1) / 2 * width, (1 - v.y) / 2 * height] : null; };
    const placed = [];
    for (const sel of [".cine-corpo > div:not(.palco):not(.falas)", ".falas", ".capitulos"]) {
      const e = current.el.querySelector(sel); if (!e) continue;
      const b = e.getBoundingClientRect(); if (b.width && b.height) placed.push({ x0: b.left - r.left - 6, x1: b.right - r.left + 6, y0: b.top - r.top - 6, y1: b.bottom - r.top + 6 });
    }
    for (const e of document.querySelectorAll(".esmp-doca, .menu-btn, #controls .pill")) {
      const b = e.getBoundingClientRect(); if (b.width && b.height) placed.push({ x0: b.left - r.left - 6, x1: b.right - r.left + 6, y0: b.top - r.top - 6, y1: b.bottom - r.top + 6 });
    }
    const fixed = placed.length;
    for (const code in countryLabels) {
      const el = countryLabels[code], tl = tiles[PAISES[code][0]];
      const p = st.paises[code] && tl && !st.mesa && !st.semnomes ? project(tmp.set(tl.x, 0.35, tl.z)) : null;
      el.classList.toggle("visivel", !!p);
      if (p) {                                                 // a name that would sit on another one moves down or up a line
        const w = el.offsetWidth, h = el.offsetHeight;
        let b = null;
        for (const dy of [0, h + 2, -h - 2, 2 * h + 4, -2 * h - 4]) { b = { x0: p[0] - w / 2, x1: p[0] + w / 2, y0: p[1] - h / 2 + dy, y1: p[1] + h / 2 + dy }; if (placed.slice(fixed).every((o) => !overlap(b, o))) break; }
        el.style.transform = `translate(${b.x0.toFixed(1)}px, ${b.y0.toFixed(1)}px)`;
        b.soft = true; placed.push(b);
      }
    }
    const pe = st.equador ? project(tmp.set(-16.5, 0.4, 0)) : null;
    equatorLabel.classList.toggle("visivel", !!pe);
    if (pe) equatorLabel.style.transform = `translate(${pe[0].toFixed(1)}px, ${(pe[1] - 26).toFixed(1)}px)`;

    // notes: each appears at its moment, sits beside what it points at, and never covers another note
    const A = freeArea(), top = (1 - A.y1) / 2 * height, bottom = (1 - A.y0) / 2 * height;
    for (const n of notes) {
      const show = n.slide === current.id && st.passo >= n.step && st.passo <= n.until && (st.passo > n.step || since >= n.t);
      if (show && !n.shown && since < 90) SOM.play(n.el.classList.contains("conceito") ? "conceito" : "nota");
      n.shown = show;
      n.el.classList.toggle("visivel", show);
      if (!wide || !show) { n.wire.style.display = n.dot.style.display = "none"; continue; }
      const w = n.el.offsetWidth, h = n.el.offsetHeight, gap = 34;
      const a = anchorOf(n, st, tmp2), p = a ? project(a) : null;
      let best = null;
      let strict = true;
      const fits = (b) => b.x0 >= 4 && b.x1 <= width - 4 && b.y0 >= top - 4 && b.y1 <= bottom + 4 && placed.every((o) => (o.soft && !strict) || !overlap(b, o));
      for (const pass of [true, false]) {                    // second pass: a note may cover a country's name, never another note
        strict = pass;
        if (best) break;
        if (p) {
          const order = [n.side, "cima", "dir", "esq", "baixo"].filter((s, i, arr) => arr.indexOf(s) === i);
          search: for (const far of [gap, gap + 44, gap + 96, gap + 160]) for (const side of order) for (const slide of [0, -0.3, 0.3, -0.48, 0.48]) {
            const cx = side === "dir" ? p[0] + far + w / 2 : side === "esq" ? p[0] - far - w / 2 : p[0] + slide * w;
            const cy = side === "cima" ? p[1] - far - h / 2 : side === "baixo" ? p[1] + far + h / 2 : p[1] + slide * h;
            const b = { x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2 };
            if (fits(b)) { best = b; break search; }
          }
        } else {                                               // a free corner: stack from the top
          const x = n.em === "@esq" ? 16 : n.em === "@centro" ? (width - w) / 2 : width - w - 16;
          for (let y = top + 6; y < bottom - h; y += 8) { const b = { x0: x, x1: x + w, y0: y, y1: y + h }; if (fits(b)) { best = b; break; } }
        }
      }
      if (!best) { const cx = clamp(p ? p[0] : width / 2, w / 2 + 6, width - w / 2 - 6), cy = clamp(p ? p[1] - gap - h / 2 : top + h, top + h / 2, bottom - h / 2); best = { x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2 }; }
      // glide to the place instead of jumping, so a note does not flicker when the camera drifts
      n.x = n.x === undefined || !n.wasShown ? best.x0 : ease(n.x, best.x0, dt, 9); n.y = n.y === undefined || !n.wasShown ? best.y0 : ease(n.y, best.y0, dt, 9);
      n.el.style.transform = `translate(${n.x.toFixed(1)}px, ${n.y.toFixed(1)}px)`;
      placed.push({ x0: best.x0 - 5, x1: best.x1 + 5, y0: best.y0 - 5, y1: best.y1 + 5 });
      if (p) {                                               // the line from the note to what it points at
        const ex = clamp(p[0], n.x + 8, n.x + w - 8), ey = clamp(p[1], n.y, n.y + h);
        const inside = n.em[0] === "~" || (p[0] > n.x && p[0] < n.x + w && p[1] > n.y && p[1] < n.y + h);
        n.wire.style.display = n.dot.style.display = inside ? "none" : "";
        n.wire.setAttribute("d", `M${p[0].toFixed(1)},${p[1].toFixed(1)} L${ex.toFixed(1)},${ey.toFixed(1)}`);
        n.dot.setAttribute("cx", p[0].toFixed(1)); n.dot.setAttribute("cy", p[1].toFixed(1));
      } else n.wire.style.display = n.dot.style.display = "none";
    }
    for (const n of notes) n.wasShown = n.shown;
  }

  function enter(el) {
    const palco = el.querySelector(".palco");
    current = { el, id: el.id, step: stepOf(el), st: null, t0: 0 };
    palco.append(canvas, layer);
    el.classList.add("m3d-vivo");
    ro.disconnect(); ro.observe(palco);
    width = canvas.clientWidth || 1; height = canvas.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height; camera.updateProjectionMatrix();
    setMode();
    setState(stateAt(el.id, current.step), true);
    if (firstEnter) { look.copy(shot.at); eye.copy(shot.from); firstEnter = false; mesa.position.y = current.st.mesa ? 0 : -4; }
    if (!running) { running = true; lastTime = performance.now(); requestAnimationFrame(frame); }
  }

  slideEls.forEach((el) => {
    const palco = el.querySelector(".palco");
    const sb = document.createElement("button");
    sb.type = "button"; sb.className = "eu-som";
    const paint = () => { sb.textContent = SOM.muted ? "🔇" : "🔊"; sb.setAttribute("aria-label", SOM.muted ? "Ligar o som" : "Desligar o som"); sb.title = sb.getAttribute("aria-label"); };
    sb.addEventListener("click", (e) => { e.stopPropagation(); SOM.toggle(); document.querySelectorAll(".eu-som").forEach((x) => x.dispatchEvent(new Event("pintar"))); });
    sb.addEventListener("pintar", paint);
    paint();
    const bar = el.querySelector(".capitulos");                // the chapter bar made by filme.js
    if (bar) bar.insertBefore(sb, bar.querySelector(".tocar")); else palco.append(sb);
    new MutationObserver(() => { if (el.classList.contains("current") && (!current || current.el !== el || !running)) enter(el); })
      .observe(el, { attributes: true, attributeFilter: ["class"] });
    if (el.classList.contains("current")) enter(el);
  });
  window.addEventListener("resize", () => resize());
})();
