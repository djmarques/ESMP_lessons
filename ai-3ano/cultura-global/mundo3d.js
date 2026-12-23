/* ==========================================================================
   «O tabuleiro do mundo», for the theme «Cultura global ou globalização das culturas?».
   The engine is the same as in ai-2ano/organizacoes-internacionais/mundo3d.js; the
   chapters, the sea lanes and some camera shots are this theme's.
   Needs assets/vendor/three.min.js (three.js, 3D drawing) and mundo-mapa.js (the
   outlines of the countries). Loaded after app.js and filme.js.

   Every slide with the class "m3d" is one chapter. There is ONE renderer: on each
   chapter the canvas moves into that slide's .palco and the camera glides from
   where it was, so going from one chapter to the next is a camera move, not a cut.

   The board has two places:
     · the MAP: every country of the world raised from its real outline (Equal Earth
       projection, which keeps areas honest). Routes, buildings and people stand on
       it, at real longitudes and latitudes.
     · the TABLE («mesa»): a platform south of the map for the mechanisms that have
       no geography (the seesaw of the classes, the steam engine, the price chart).

   HOW A CHAPTER IS WRITTEN
   1. The words are in index.html, inside the slide: one <div class="cena"> per build.
        <p class="fala">     the sentence of that moment (large, beside the picture or above it)
        <p class="nota" data-em="lisboa" data-t="2">   a note INSIDE the picture: it
            appears 2 seconds after the build and points at a place (see LUGARES), a
            piece of the chapter (its name in `pecas`, or name.part for a part of a
            mechanism, such as int.muro), a country (PT, CN…), a point of the map
            ("70,-6" = longitude, latitude; "~70,-6" = the same without the line) or a
            free corner (@dir, @esq, @centro). class="nota conceito" is a definition card.
            data-lado = cima | baixo | esq | dir (where the note sits), data-ate = last
            build in which it stays on screen.
   2. What moves is in CAPITULOS (below): one entry per build, listing only what
      changes: `paises` (colours), `rotas` (lines with ships, planes, money…), `pecas`
      (buildings, people…), `cam` (the camera shot). The state of a build is everything
      that changed up to it, so going back a build just works.
   After changing either side, run  node tools/check_capitulos.js .  in this folder.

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
  const hemi = new T.HemisphereLight(0xffffff, 0x27323b, 1.8);
  scene.add(hemi);
  const sun = new T.DirectionalLight(0xfff0dc, 2.5);
  sun.position.set(-12, 26, 16);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 90 });
  sun.shadow.bias = -0.0005;
  sun.shadow.radius = 4;
  scene.add(sun, sun.target);
  // the light, more realistic look (estudio3d.js), for the slides with the class "claro"
  const E = window.ESTUDIO3D ? window.ESTUDIO3D(T, renderer, scene) : null;

  /* ---------- Colours: the site's palette ---------- */
  const C = {
    mar: 0x1f3443, borda: 0x1a232b, terra: 0x626e79, fronteira: 0x141c23, mesa: 0x2a3640, tampo: 0xd8d1c2,
    creme: 0xf6f3ec, foco: 0xf0a673, laranja: 0xa44a16, azul: 0x2f6e9e, ceu: 0x7fb0d0, verde: 0x5e7a3a, ouro: 0xd9b24c,
    roxo: 0xb07ab0, vermelho: 0xb5432f, escuro: 0x2e353c, cinza: 0x6b7680, navy: 0x1e2a33, madeira: 0x8a6a46, carvao: 0x22262b,
  };
  const C_ESCURO = Object.assign({}, C);                       // setLook() switches C between the dark palette and the clear one
  const cor = (c, fallback = C.foco) => (typeof c === "number" ? c : C[c] !== undefined ? C[c] : fallback);
  // what travels on a route: its colour, how long one trip takes (seconds) and whether it sails or flies
  const TIPOS = {
    nau: { cor: C.creme, dur: 11, mar: true }, vapor: { cor: C.creme, dur: 8, mar: true }, cargueiro: { cor: C.foco, dur: 10, mar: true },
    aviao: { cor: C.creme, dur: 4.5 }, mercadorias: { cor: C.foco, dur: 4, pontos: true }, dinheiro: { cor: C.ouro, dur: 3, pontos: true },
    cultura: { cor: C.roxo, dur: 3.6, pontos: true }, dados: { cor: C.ceu, dur: 1.6, pontos: true }, gente: { cor: C.creme, dur: 7 },
    petroleiro: { cor: C.ouro, dur: 10, mar: true }, oleoduto: { cor: C.navy, dur: 2.4, pontos: true },
    fio: { cor: C.ceu, dur: 1.2, pontos: true, mar: true }, carta: { cor: C.creme, dur: 9, mar: true },
    ajuda: { cor: C.ceu, dur: 6 }, camiao: { cor: C.creme, dur: 9 }, caixas: { cor: C.vermelho, dur: 5 },
    agua: { cor: C.ceu, dur: 7, pontos: true }, sujo: { cor: 0x9a5a2c, dur: 7, pontos: true },   // a river (use with alt: 0), clean or dirty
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
  // every country the map draws: ISO code used in CAPITULOS → [ISO numeric code in the map file, name on the board]
  const PAISES = {
    AE: ["784", "Emirados Árabes Unidos"], AF: ["004", "Afeganistão"], AL: ["008", "Albânia"], AM: ["051", "Arménia"], AO: ["024", "Angola"], AR: ["032", "Argentina"],
    AT: ["040", "Áustria"], AU: ["036", "Austrália"], AZ: ["031", "Azerbaijão"], BA: ["070", "Bósnia e Herzegovina"], BD: ["050", "Bangladesh"], BE: ["056", "Bélgica"],
    BF: ["854", "Burkina Faso"], BG: ["100", "Bulgária"], BI: ["108", "Burundi"], BJ: ["204", "Benin"], BN: ["096", "Brunei"], BO: ["068", "Bolívia"],
    BR: ["076", "Brasil"], BS: ["044", "Bahamas"], BT: ["064", "Butão"], BW: ["072", "Botsuana"], BY: ["112", "Bielorrússia"], BZ: ["084", "Belize"],
    CA: ["124", "Canadá"], CD: ["180", "República Democrática do Congo"], CF: ["140", "República Centro-Africana"], CG: ["178", "Congo"], CH: ["756", "Suíça"],
    CI: ["384", "Costa do Marfim"], CL: ["152", "Chile"], CM: ["120", "Camarões"], CN: ["156", "China"], CO: ["170", "Colômbia"], CR: ["188", "Costa Rica"],
    CU: ["192", "Cuba"], CV: ["132", "Cabo Verde"], CY: ["196", "Chipre"], CZ: ["203", "Chéquia"], DE: ["276", "Alemanha"], DJ: ["262", "Djibouti"],
    DK: ["208", "Dinamarca"], DM: ["212", "Dominica"], DO: ["214", "República Dominicana"], DZ: ["012", "Argélia"], EC: ["218", "Equador"], EE: ["233", "Estónia"],
    EG: ["818", "Egito"], EH: ["732", "Saara Ocidental"], ER: ["232", "Eritreia"], ES: ["724", "Espanha"], ET: ["231", "Etiópia"], FI: ["246", "Finlândia"],
    FJ: ["242", "Fiji"], FK: ["238", "Ilhas Malvinas"], FR: ["250", "França"], GA: ["266", "Gabão"], GB: ["826", "Reino Unido"], GE: ["268", "Geórgia"],
    GH: ["288", "Gana"], GL: ["304", "Gronelândia"], GM: ["270", "Gâmbia"], GN: ["324", "Guiné"], GQ: ["226", "Guiné Equatorial"], GR: ["300", "Grécia"],
    GS: ["239", "Ilhas Geórgia do Sul e Sandwich do Sul"], GT: ["320", "Guatemala"], GW: ["624", "Guiné-Bissau"], GY: ["328", "Guiana"], HK: ["344", "Hong Kong"],
    HN: ["340", "Honduras"], HR: ["191", "Croácia"], HT: ["332", "Haiti"], HU: ["348", "Hungria"], ID: ["360", "Indonésia"], IE: ["372", "Irlanda"],
    IL: ["376", "Israel"], IN: ["356", "Índia"], IQ: ["368", "Iraque"], IR: ["364", "Irão"], IS: ["352", "Islândia"], IT: ["380", "Itália"], JM: ["388", "Jamaica"],
    JO: ["400", "Jordânia"], JP: ["392", "Japão"], KE: ["404", "Quénia"], KG: ["417", "Quirguistão"], KH: ["116", "Camboja"], KM: ["174", "Comores"],
    KP: ["408", "Coreia do Norte"], KR: ["410", "Coreia do Sul"], KW: ["414", "Kuwait"], KZ: ["398", "Cazaquistão"], LA: ["418", "Laos"], LB: ["422", "Líbano"],
    LK: ["144", "Sri Lanka"], LR: ["430", "Libéria"], LS: ["426", "Lesoto"], LT: ["440", "Lituânia"], LU: ["442", "Luxemburgo"], LV: ["428", "Letónia"],
    LY: ["434", "Líbia"], MA: ["504", "Marrocos"], MD: ["498", "Moldávia"], ME: ["499", "Montenegro"], MG: ["450", "Madagáscar"], MK: ["807", "Macedónia do Norte"],
    ML: ["466", "Mali"], MM: ["104", "Myanmar"], MN: ["496", "Mongólia"], MR: ["478", "Mauritânia"], MT: ["470", "Malta"], MU: ["480", "Maurícia"],
    MW: ["454", "Maláui"], MX: ["484", "México"], MY: ["458", "Malásia"], MZ: ["508", "Moçambique"], NA: ["516", "Namíbia"], NC: ["540", "Nova Caledónia"],
    NE: ["562", "Níger"], NG: ["566", "Nigéria"], NI: ["558", "Nicarágua"], NL: ["528", "Países Baixos"], NO: ["578", "Noruega"], NP: ["524", "Nepal"],
    NZ: ["554", "Nova Zelândia"], OM: ["512", "Omã"], PA: ["591", "Panamá"], PE: ["604", "Perú"], PF: ["258", "Polinésia Francesa"], PG: ["598", "Papua-Nova Guiné"],
    PH: ["608", "Filipinas"], PK: ["586", "Paquistão"], PL: ["616", "Polónia"], PR: ["630", "Porto Rico"], PS: ["275", "Palestina"], PT: ["620", "Portugal"],
    PY: ["600", "Paraguai"], QA: ["634", "Catar"], RO: ["642", "Roménia"], RS: ["688", "Sérvia"], RU: ["643", "Rússia"], RW: ["646", "Ruanda"],
    SA: ["682", "Arábia Saudita"], SB: ["090", "Ilhas Salomão"], SD: ["729", "Sudão"], SE: ["752", "Suécia"], SG: ["702", "Singapura"], SI: ["705", "Eslovénia"],
    SK: ["703", "Eslováquia"], SL: ["694", "Serra Leoa"], SN: ["686", "Senegal"], SO: ["706", "Somália"], SR: ["740", "Suriname"], SS: ["728", "Sudão do Sul"],
    ST: ["678", "São Tomé e Príncipe"], SV: ["222", "El Salvador"], SY: ["760", "Síria"], SZ: ["748", "Essuatíni"], TD: ["148", "Chade"],
    TF: ["260", "Terras Austrais e Antárticas Francesas"], TG: ["768", "Togo"], TH: ["764", "Tailândia"], TJ: ["762", "Tajiquistão"], TL: ["626", "Timor-Leste"],
    TM: ["795", "Turquemenistão"], TN: ["788", "Tunísia"], TR: ["792", "Turquia"], TT: ["780", "Trinidade e Tobago"], TW: ["158", "Taiwan"], TZ: ["834", "Tanzânia"],
    UA: ["804", "Ucrânia"], UG: ["800", "Uganda"], US: ["840", "Estados Unidos"], UY: ["858", "Uruguai"], UZ: ["860", "Uzbequistão"], VE: ["862", "Venezuela"],
    VN: ["704", "Vietname"], VU: ["548", "Vanuatu"], WS: ["882", "Samoa"], YE: ["887", "Iémen"], ZA: ["710", "África do Sul"], ZM: ["894", "Zâmbia"],
    ZW: ["716", "Zimbabué"],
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
    mexico: [-99.1, 19.4], toronto: [-79.4, 43.7], buenosaires: [-58.4, -34.6], caraibas: [-70.5, 18.6], baia: [-38.5, -13], rio: [-43.2, -22.9], saopaulo: [-46.6, -23.5], potosi: [-65.8, -19.6], lima: [-77, -12],
    ormuz: [56.45, 26.5], rastanura: [50.1, 26.6], ghawar: [49.2, 24.9], basra: [47.6, 30.6], abudhabi: [54.2, 24.0], khuzestan: [49.6, 31.6], yanbu: [38.1, 24.1], fujairah: [56.4, 25.2],
    jamnagar: [70, 22.4], ningbo: [121.8, 29.9], panama: [-79.7, 9.1],
    genebra: [6.14, 46.2], viena: [16.37, 48.2], haia: [4.3, 52.08], bruxelas: [4.35, 50.85], roma: [12.5, 41.9], bona: [7.1, 50.73], nairobi: [36.82, -1.29], cartum: [32.5, 15.6], niamey: [2.1, 13.5], biafra: [7.5, 5.6], kinshasa: [15.3, -4.3],
    washington: [-77.04, 38.9], reiquiavique: [-21.9, 64.1], budapeste: [19.04, 47.5], gaza: [34.4, 31.4], cabul: [69.2, 34.5], saofrancisco: [-122.4, 37.77], vancouver: [-123.1, 49.28], amchitka: [-178, 51.5], otava: [-75.7, 45.4], brasilia: [-47.9, -15.8],
    maputo: [32.6, -25.97], praia: [-23.5, 14.9], bissau: [-15.6, 11.86], saotome: [6.7, 0.3], malabo: [8.8, 3.75], dili: [125.6, -8.55],
    madrid: [-3.7, 40.42], teerao: [51.4, 35.7], wuhan: [114.3, 30.6], zurique: [8.54, 47.37], joanesburgo: [28.05, -26.2],
    atlantico: [-35, 30], atlsul: [-15, -15], indico: [70, -12], pacifico: [-150, 10],
  };
  const SEA = { x0: -19.7, x1: 19.7, z0: -9.9, z1: 8.0 };
  const mapa = new T.Group(); scene.add(mapa);                 // the sea, its rim and the countries
  mapa.add(box(SEA.x1 - SEA.x0, 0.5, SEA.z1 - SEA.z0, C.mar, 0, -0.25, (SEA.z0 + SEA.z1) / 2), box(SEA.x1 - SEA.x0 + 0.5, 0.3, SEA.z1 - SEA.z0 + 0.5, C.borda, 0, -0.52, (SEA.z0 + SEA.z1) / 2));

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
  /** Outlines that cross the edge of the map (Chukotka in Russia, one of the islands of Fiji) are cut in two there: without this a strip of land crosses the whole ocean. */
  function corta(polys) {
    const out = [];
    for (const poly of polys) {
      const ring = poly[0], sides = { l: [], r: [] };
      if (!ring.some((p, i) => Math.abs(p[0] - ring[(i + 1) % ring.length][0]) > 10)) { out.push(poly); continue; }
      ring.forEach((p) => sides[p[0] < 0 ? "l" : "r"].push(p));
      for (const k in sides) if (sides[k].length > 2) out.push([sides[k]]);
    }
    return out;
  }
  const tiles = {};                                            // ISO numeric code → the country's slab
  for (const id in MAPA.countries) {
    const polys = corta(MAPA.countries[id]);
    const material = clay(C.terra, { roughness: 0.75 });
    const land = mesh(slab(polys, 0.3), material); land.castShadow = false;   // flat land only receives shadows: lighter for the classroom computer
    const m = group(land, outline(polys, 0.302));
    m.position.y = -0.14;
    mapa.add(m);
    const big = polys.map((p) => p[0]).sort((a, b) => b.length - a.length)[0];   // the label stands in the middle of the largest piece
    let x0 = 99, x1 = -99, y0 = 99, y1 = -99;
    for (const [x, y] of big) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    tiles[id] = { m, land, mat: material, x: (x0 + x1) / 2, z: -(y0 + y1) / 2, y: -0.14, color: new T.Color(C.terra) };
  }
  // where a few large countries should carry their name and their notes (the middle of the outline is not always a good spot)
  const CENTROS = { US: [-98, 39], CA: [-105, 57], RU: [60, 60], CN: [104, 35], IN: [79, 22], BR: [-52, -10], FR: [2.5, 46.8], GB: [-1.5, 52.8], ID: [114, -1], JP: [138.5, 36.5], PT: [-8, 39.6], ES: [-2.9, 38.5],
    SA: [44.5, 23.5], IR: [54, 32.5], IQ: [43.5, 33], OM: [57.2, 21.5], AE: [54.3, 23.3], QA: [51.2, 25.3], KW: [47.6, 29.3] };
  for (const code in CENTROS) { const t = PAISES[code] && tiles[PAISES[code][0]]; if (t) [t.x, t.z] = geo(...CENTROS[code]); }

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
    moedas() {
      const m = clay(C.ouro, { metalness: 0.6, roughness: 0.35 }), g = group();
      [[0, 0, 5], [0.32, 0.1, 3], [-0.28, 0.14, 2]].forEach(([x, z, n]) => { for (let i = 0; i < n; i++) g.add(cyl(0.16, 0.06, m, x + (i % 2) * 0.02, 0.03 + i * 0.065, z, 18)); });
      g.userData = { h: 0.5 }; return g;
    },
  };
  /** Ships and planes; the bow points to +z. */
  function vessel(kind) {
    if (E && E.props["barco_" + kind]) return E.props["barco_" + kind]({});   // the light look has its own ships (modelos-tema.js)
    let g;
    if (kind === "nau") g = group(box(0.3, 0.16, 0.85, C.madeira, 0, 0.1, 0), box(0.22, 0.12, 0.2, C.madeira, 0, 0.22, -0.32), cyl(0.02, 0.75, C.navy, 0, 0.5, 0.12, 6), cyl(0.02, 0.6, C.navy, 0, 0.45, -0.2, 6), box(0.44, 0.34, 0.03, C.creme, 0, 0.6, 0.15), box(0.34, 0.26, 0.03, C.creme, 0, 0.52, -0.17), box(0.1, 0.1, 0.01, C.vermelho, 0, 0.62, 0.17));
    else if (kind === "vapor") g = group(box(0.3, 0.18, 1.0, C.navy, 0, 0.1, 0), box(0.24, 0.14, 0.5, C.creme, 0, 0.26, -0.05), cyl(0.07, 0.34, C.laranja, 0, 0.48, 0.02, 10), cyl(0.07, 0.34, C.laranja, 0, 0.48, -0.2, 10), ball(0.1, clay(0xcfd6dc, { transparent: true, opacity: 0.7 }), 0, 0.78, -0.12));
    else if (kind === "camiao") g = group(box(0.3, 0.3, 0.6, C.creme, 0, 0.27, -0.12), box(0.31, 0.08, 0.61, C.ceu, 0, 0.27, -0.12), box(0.28, 0.22, 0.2, C.azul, 0, 0.23, 0.3), cyl(0.07, 0.32, C.carvao, 0, 0.07, 0.22, 10), cyl(0.07, 0.32, C.carvao, 0, 0.07, -0.25, 10));
    else if (kind === "cargueiro") { g = group(box(0.34, 0.16, 1.3, C.navy, 0, 0.09, 0), box(0.3, 0.3, 0.16, C.creme, 0, 0.32, -0.5)); [C.laranja, C.azul, C.foco, C.verde, C.creme, C.laranja].forEach((c, i) => g.add(box(0.28, 0.14 + (i % 2) * 0.12, 0.16, c, 0, 0.24 + (i % 2) * 0.06, -0.3 + i * 0.16))); }
    else if (kind === "petroleiro") { g = group(box(0.36, 0.16, 1.45, C.navy, 0, 0.09, 0), box(0.32, 0.03, 1.1, 0x8a3b22, 0, 0.185, 0.12), box(0.05, 0.05, 1.0, C.creme, 0, 0.22, 0.12), box(0.3, 0.3, 0.16, C.creme, 0, 0.32, -0.58), cyl(0.05, 0.16, C.laranja, 0, 0.52, -0.6, 8)); }
    else { g = group(box(0.14, 0.14, 0.9, C.creme, 0, 0, 0), box(1.0, 0.04, 0.24, C.creme, 0, 0, 0.05), box(0.36, 0.04, 0.14, C.creme, 0, 0.02, -0.4), box(0.04, 0.2, 0.16, C.foco, 0, 0.1, -0.4)); }
    g.userData = { h: 0.9 };
    return g;
  }
  // the same ships and planes can also stand still, as pieces
  for (const k of ["nau", "vapor", "cargueiro", "petroleiro", "aviao"]) if (!PROPS[k]) PROPS[k] = () => vessel(k);
  /** A small crowd that walks along a route (migration). */
  function walkers() { const m = clay(C.creme, { roughness: 0.55 }), g = group(pawn(m, 0.36)); const b = pawn(m, 0.3); b.position.set(0.22, 0, -0.12); g.add(b); g.userData = { h: 0.6 }; return g; }
  function letter() { const g = group(box(0.4, 0.04, 0.28, C.creme, 0, 0.3, 0), cyl(0.05, 0.03, C.vermelho, 0, 0.33, 0, 10)); g.userData = { h: 0.5 }; return g; }

  /* ======================================================================
     CAPITULOS: one entry per chapter (the slide's id), one line per build.
       cam     camera shot: a name in VISTAS, or [west, south, east, north] in degrees
       paises  { PT: "foco" }: colour and name a country (null takes it away)
       rotas   { name: { de, para, via: [[lon, lat]…], tipo, n, uma, t } } (null takes it away)
               tipo: nau, vapor, cargueiro, aviao, gente, carta (they sail or fly) · mercadorias, dinheiro, cultura, dados, fio (sparks)
               uma: true = one trip only · parado: true = stopped · t = seconds to wait after the build
       pecas   { name: { tipo, em: place | [lon, lat], m: [x, z] on the table, s: size (0 hides), cor, t, … } }
       onda    { em, cor }: rings spreading from a place (this build only)
       luzes   number of city lights that are on (0 to 80), or { n, de: place } to light them from a place outwards
       todos   a colour for every country of the map (null takes it away): «almost every country is a member»
       mesa    true: the table is on stage · equador: true · limpa: true empties the board · semnomes: true hides the names of the countries
       k       size of the pieces on the map, for very close shots (0 = chosen by the camera's distance)
     ====================================================================== */
  const VISTAS = {
    mundo: [-128, -38, 152, 64], atlantico: [-100, -36, 30, 58], europa: [-14, 33, 34, 60], eurasia: [-16, -12, 136, 56], americas: [-128, -36, -30, 56], atlnorte: [-130, 20, 48, 70],
    indico: [-28, -40, 98, 52], asia: [62, -8, 146, 46], suez: [8, 8, 62, 46], triangulo: [-96, -30, 22, 56], rota: [-48, -30, 2, 44],
    africaeuropa: [-22, -12, 62, 52], crises: [-12, 0, 82, 56], portugal: [-34, 26, 24, 56],
    iberia: [-11.8, 35.4, 2.2, 44.4, 0.45], peninsula: [-10.6, 36.2, 0.6, 44.2, 1.0], mundoalto: [-126, -40, 150, 66, 3.6],   // light look: a little closer; and the world with room for tall buildings
    oesteafrica: [-16, 2, 20, 22, 0.9],   // close on West Africa, where ring vaccination was first tried
    britanha: [-12, 47, 6, 60],           // Britain, for Jenner and the first vaccine   // very close: a fifth number makes the camera box lower, so the shot can go closer (use with k)
  };
  // sea lanes used by several chapters: lists of [longitude, latitude]
  const VIA = {
    cabo: [[-17, 24], [-24, 6], [-26, -8], [-8, -30], [18, -37], [36, -24], [43, -5], [58, 7]],                       // Lisbon to India around Africa
    levante: [[60, 12], [46, 11.6], [40, 18], [34.5, 27], [32.6, 31.4], [26, 33.5], [19, 37.5], [14.2, 43.8]],          // India to Venice by the Red Sea
    oeste: [[-17, 28], [-45, 22]], brasil: [[-18, 26], [-27, 6], [-33, -6]],
    suezEuropa: [[113, 12], [104.5, 1], [96, 6], [80, 5], [60, 12], [45, 12], [41, 17], [34.5, 27], [32.5, 31.5], [20, 34.5], [10, 37.6], [-5.6, 36], [-10.2, 36.5]],
  };
  // groups of countries (the members of each organisation in December 2026), by ISO code; codes the map does not draw are left out
  const GRUPOS = {
    G7: "CA FR DE IT JP GB US",
    G20: "AR AU BR CA CN FR DE IN ID IT JP KR MX RU SA ZA TR GB US",
    UE: "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE",
    EURO: "AT BE BG HR CY EE FI FR DE GR IE IT LV LT LU MT NL PT SK SI ES",
    NATO: "AL BE BG CA HR CZ DK EE FI FR DE GR HU IS IT LV LT LU ME NL MK NO PL PT RO SK SI ES SE TR GB US",
    OCDE: "AU AT BE CA CL CO CR CZ DK EE FI FR DE GR HU IS IE IL IT JP KR LV LT LU MX NL NZ NO PL PT SK SI ES SE CH TR GB US",
    OPEP: "DZ CG GQ GA IR IQ KW LY NG SA VE",
    USMCA: "US CA MX",
    MERCOSUL: "AR BR PY UY BO",
    SADC: "AO BW KM CD SZ LS MG MW MU MZ NA ZA TZ ZM ZW",
    APEC: "AU BN CA CL CN HK ID JP KR MY MX NZ PG PE PH RU SG TW TH US VN",
    CEI: "AM AZ BY KZ KG RU TJ UZ",
    CPLP: "PT BR AO MZ CV GW ST TL GQ",
    VARIOLA67: "BR IN PK BD NP AF ID NG NE ML BF SN GN SL LR CI GH TG BJ CM TD CF SD ET SO KE UG TZ RW BI CD CG ZM MW BW ZA MR GW",
    VARIOLA_AMERICAS: "BR",
    VARIOLA_ASIA: "IN PK BD NP AF ID",
    VARIOLA_AFRICA: "NG NE ML BF SN GN SL LR CI GH TG BJ CM TD CF SD ET KE UG TZ RW BI CD CG ZM MW BW ZA MR GW",
    AFRICA: "AO BF BI BJ BW CD CF CG CI CM CV DJ DZ EG EH ER ET GA GH GM GN GQ GW KE KM LR LS LY MA MG ML MR MU MW MZ NA NE NG RW SD SL SN SO SS ST SZ TD TG TN TZ UG ZA ZM ZW",
    AMERICAS: "AR BO BR BS BZ CA CL CO CR CU DM DO EC GT GY HN HT JM MX NI PA PE PY SR SV TT US UY VE",
    SUBSARIANA: "AO BF BI BJ BW CD CF CG CI CM CV DJ ER ET GA GH GM GN GQ GW KE KM LR LS MG ML MR MU MW MZ NA NE NG RW SL SN SO SS ST SZ TD TG TZ UG ZM ZW",
    LATINA: "AR BO BR BS BZ CL CO CR CU DM DO EC GT GY HN HT JM MX NI PA PE PY SR SV TT UY VE",
    ASIAPERIF: "AF PK BD NP BT MM KH LA LK MN KP YE SY IQ JO LB UZ KG TJ TM TL PG",
  };
  /** Every country of a group painted with one colour (or, with null, cleared): grupo("UE", "azul") → { AT: "azul", BE: "azul", … } */
  const grupo = (nome, c) => Object.fromEntries(GRUPOS[nome].split(" ").map((k) => [k, c]));
  /** Many pieces or routes of the same kind: varios("f", list, (item, i) => spec) → { f0: spec, f1: spec, … } */
  const varios = (prefix, list, make) => Object.fromEntries(list.map((item, i) => [prefix + i, make(item, i)]));
  const NAVIOS_PARADOS = (list, parada) => Object.fromEntries(list.map(([lon, lat, r], i) => ["fila" + i, { tipo: "cargueiro", em: [lon, lat], r, s: 0.8, t: 0.4 + i * 0.25 }]));
  // countries whose economy shrank in 2009 (IMF, World Economic Outlook database): painted in the chapter `contagio`
  const REC09 = ["US", "CA", "MX", "AR", "GB", "IE", "PT", "ES", "FR", "IT", "DE", "NL", "BE", "AT", "DK", "SE", "FI", "GR", "CZ", "HU", "RO", "UA", "RU", "TR", "JP", "ZA"];
  const CAPITULOS = {
    /* ---------- Aula 1 ---------- */
    viagem: [
      { cam: { mesa: [5.6, 3.0, 2.2, 0, 0.2], alto: 0.35 }, mesa: true, pecas: { loja: { tipo: "loja", m: [-1.3, -0.4], s: 1.35, cor: "laranja" }, tu: { tipo: "peao", m: [1.0, 0.5], cor: "foco", s: 1.05, t: 0.5 }, tele: { tipo: "telemovel", m: [2.1, 0.5], s: 0.8, t: 0.9 } } },
      { cam: { mesa: [7.4, 3.0, 2.2, 0, 0.1], alto: 0.5 }, limpa: true, pecas: { proj: { tipo: "projeto", m: [0, 0] } } },
      { cam: { mesa: [8.2, 4.4, 1.6, 0.6, 0], alto: 0.75 }, limpa: true, pecas: { mina: { tipo: "mina", m: [-1.2, -0.2] }, bat: { tipo: "bateria", m: [3.7, 0.4], s: 1.15, t: 1.2 } } },
      { cam: { mesa: [6.2, 2.6, 2.1, 0, 0.1], alto: 0.5 }, limpa: true, pecas: { chip: { tipo: "chip", m: [-1.5, 0.1], s: 1.25 }, ecra: { tipo: "ecra", m: [1.6, 0.1], s: 1.05, t: 0.9 } } },
      { cam: { mesa: [11.4, 3.0, 1.5, 0.5, 0], alto: 0.42 }, limpa: true, pecas: { linha: { tipo: "montagem", m: [0, 0] } } },
      { cam: "eurasia", mesa: false, limpa: true, semnomes: true, paises: { CN: "laranja", PT: "foco", EG: "ouro" }, rotas: { mar: { de: "shenzhen", para: "sines", via: VIA.suezEuropa, tipo: "cargueiro", n: 3 } } },
      { cam: "mundoalto", paises: { CD: "verde", TW: "ouro", KR: "ceu", US: "azul", EG: null }, pecas: { mina2: { tipo: "mina", em: "kolwezi", s: 0.34 }, chip2: { tipo: "chip", em: "taiwan", s: 0.6, dx: 0.7 }, monta: { tipo: "fabrica", em: "shenzhen", s: 0.7, dx: -0.5 }, tele2: { tipo: "telemovel", em: "lisboa", s: 0.62, dx: -0.4 } },
        rotas: { r2: { de: "taiwan", para: "shenzhen", tipo: "mercadorias", n: 3, alt: 0.6 }, r3: { de: "seul", para: "shenzhen", tipo: "mercadorias", n: 4, alt: 1 }, r4: { de: "california", para: "shenzhen", tipo: "dados", n: 6, alt: 3 },
        r1: { de: "daressalam", para: "shenzhen", via: [[60, -6], [82, 2], [97, 5], [104.5, 1], [113, 12]], tipo: "cargueiro" } } },
      { cam: "mundoalto" },
    ],
    elo: [
      { cam: "eurasia", semnomes: true, paises: { CN: "laranja", EG: "ouro", NL: "azul" }, rotas: { mar: { de: "shenzhen", para: "roterdao", via: VIA.suezEuropa.concat([[-11, 44], [-4, 49.5], [2, 51.3]]), tipo: "cargueiro", n: 4 } } },
      { cam: { mesa: [5.4, 3.4, 1.5, 0, 0], alto: 0.6 }, mesa: true, limpa: true, pecas: { canal: { tipo: "canal", m: [0, 0] } } },
      { cam: { mesa: [13.4, 4.0, 1.2, 0, 0], alto: 0.55 }, limpa: true, pecas: { canal2: { tipo: "canal", m: [0, 0], L: 13, fila: 3 } } },
      { cam: { mesa: [7.4, 2.6, 2.5, 0, 0.2], alto: 0.35 }, limpa: true, pecas: { fab: { tipo: "fabrica", m: [-2.0, -0.1], s: 1.35, parada: true, cor: "cinza" }, prat: { tipo: "prateleiras", m: [1.9, -0.2], vazia: true, cliente: true, t: 0.8 } } },
      { cam: "eurasia", mesa: false, limpa: true, paises: { CN: "laranja", EG: "ouro", NL: "azul", PT: "foco" }, rotas: { mar: { de: "shenzhen", para: "roterdao", via: VIA.suezEuropa.concat([[-11, 44], [-4, 49.5], [2, 51.3]]), tipo: "cargueiro", n: 4 } } },
    ],
    /* ---------- Aula 2 ---------- */
    ormuz: [
      { cam: [40, 15, 66, 36], k: 0.5, semnomes: true, paises: { SA: "ouro", IQ: "ouro", KW: "ouro", AE: "ouro", QA: "ouro", IR: "ceu" },
        pecas: { t1: { tipo: "petroleo", em: [46.5, 24.5], s: 0.42, t: 0.2 }, t2: { tipo: "petroleo", em: [45.2, 31.6], s: 0.36, t: 0.6 }, t3: { tipo: "petroleo", em: [54.2, 23.4], s: 0.36, t: 1.0 }, t4: { tipo: "petroleo", em: [53, 31.6], s: 0.4, t: 1.4 } } },
      { cam: [44, 19, 64, 33], k: 0.26, semnomes: false, paises: { OM: "verde" }, pecas: { t1: null, t2: null, t3: null, t4: null }, rotas: { sai: { de: "rastanura", para: [63, 21], via: [[51.6, 27.3], [53.4, 26.3], [55.1, 26.05], [56.4, 26.6], [57.0, 25.9], [58.6, 24.7], [61, 23]], tipo: "petroleiro", n: 4, dur: 12 } } },
      { cam: [-14, -8, 142, 56], k: 0, semnomes: true, paises: { CN: "laranja", IN: "laranja", JP: "laranja", KR: "laranja" }, rotas: { sai: null,
          india: { de: "rastanura", para: "jamnagar", via: [[51.6, 27.3], [53.4, 26.3], [55.1, 26.05], [56.4, 26.6], [57.0, 25.9], [58.6, 24.7], [61, 23]].concat([[66, 21.5]]), tipo: "petroleiro", n: 2 },
          china: { de: "rastanura", para: "ningbo", via: [[51.6, 27.3], [53.4, 26.3], [55.1, 26.05], [56.4, 26.6], [57.0, 25.9], [58.6, 24.7], [61, 23]].concat([[66, 15], [78, 5], [95, 5.5], [104.5, 1], [112, 12], [121, 24]]), tipo: "petroleiro", n: 5, dur: 14 },
          japao: { de: "rastanura", para: "toquio", via: [[51.6, 27.3], [53.4, 26.3], [55.1, 26.05], [56.4, 26.6], [57.0, 25.9], [58.6, 24.7], [61, 23]].concat([[68, 12], [80, 3.5], [96, 4.5], [105.5, 0.5], [116, 14], [128, 27], [139, 33.5]]), tipo: "petroleiro", n: 4, dur: 16 },
          europa: { de: "rastanura", para: "roterdao", via: [[51.6, 27.3], [53.4, 26.3], [55.1, 26.05], [56.4, 26.6], [57.0, 25.9], [58.6, 24.7], [61, 23]].concat([[58, 17], [47, 12], [42.5, 14.5], [36, 25], [32.5, 31.5], [20, 34.5], [10, 37.6], [-5.6, 36], [-10.4, 39], [-10, 45], [-4, 49.5], [2, 51.3]]), tipo: "petroleiro", n: 3, dur: 16 } } },
      { cam: { mesa: [11.6, 2.8, 2.5, 0, 0.1], alto: 0.4 }, mesa: true, limpa: true, pecas: { ref: { tipo: "refinaria", m: [-4.0, -0.1], s: 1.05 }, pst: { tipo: "posto", m: [0.2, 0], s: 1.05, t: 1.2 }, fab: { tipo: "fabrica", m: [4.4, -0.1], s: 1.35, t: 2.4 } } },
      { cam: [44, 19, 64, 33], k: 0.26, mesa: false, limpa: true, semnomes: false, paises: { SA: "ouro", IQ: "ouro", KW: "ouro", AE: "ouro", QA: "ouro", IR: "vermelho", OM: "verde" }, pecas: {
          b1: { tipo: "petroleiro", s: 0.62, em: [52.0, 26.9], r: 1.9, t: 0.5 }, b2: { tipo: "petroleiro", s: 0.62, em: [53.3, 26.4], r: 1.9, t: 0.8 }, b3: { tipo: "petroleiro", s: 0.62, em: [54.4, 26.0], r: 1.7, t: 1.1 }, b4: { tipo: "petroleiro", s: 0.62, em: [55.3, 26.1], r: 1.4, t: 1.4 },
          b5: { tipo: "petroleiro", s: 0.62, em: [51.0, 27.7], r: 2.2, t: 1.7 }, b6: { tipo: "petroleiro", s: 0.62, em: [52.6, 25.6], r: 1.6, t: 2.0 }, b7: { tipo: "petroleiro", em: [58.4, 24.7], r: 5.2, t: 2.3 }, b8: { tipo: "petroleiro", em: [59.8, 23.7], r: 5.2, t: 2.6 } },
        onda: { em: "ormuz", cor: "vermelho", raio: 1.6 } },
      { cam: { mesa: [8.2, 2.8, 2.5, 0, 0.1], alto: 0.4 }, mesa: true, limpa: true, pecas: { ref2: { tipo: "refinaria", m: [-2.1, -0.1], s: 1.05, parada: true }, pst2: { tipo: "posto", m: [2.1, 0], s: 1.05, sobe: true, t: 0.8 } } },
      { cam: [26, 10, 66, 38], k: 0.36, mesa: false, semnomes: true, limpa: true, paises: { SA: "ouro", AE: "ouro", OM: "verde", IR: "vermelho" },
        rotas: { saudita: { de: "ghawar", para: "yanbu", via: [[45, 24.6], [41, 24.3]], tipo: "oleoduto", n: 9, alt: 0 }, emirados: { de: "abudhabi", para: "fujairah", via: [[55.4, 24.6]], tipo: "oleoduto", n: 3, alt: 0 },
          mar1: { de: "yanbu", para: [32.5, 31.4], via: [[36.5, 25.5], [34.2, 27.6], [32.6, 29.9]], tipo: "petroleiro", n: 2, t: 2.5 }, mar2: { de: "fujairah", para: [66, 18], via: [[58.5, 24], [62, 21]], tipo: "petroleiro", n: 2, t: 3 } } },
      { cam: "mundo", k: 0, limpa: true, semnomes: true, paises: { IR: "ceu", OM: "verde", EG: "ouro" }, pecas: { c1: { tipo: "petroleiro", em: "ormuz", s: 0.9 }, c2: { tipo: "cargueiro", em: "suez", s: 0.9 }, c3: { tipo: "cargueiro", em: "malaca", s: 0.9 }, c4: { tipo: "cargueiro", em: "panama", s: 0.9 } } },
    ],
    dimensoes: [
      { cam: { mesa: [9.8, 2.8, 2.6, 0, 0.1], alto: 0.4 }, mesa: true, pecas: { tres: { tipo: "circula", m: [0, 0] } } },
      { cam: "mundo", mesa: false, limpa: true, semnomes: true, rotas: { m1: { de: "shenzhen", para: "sines", via: VIA.suezEuropa, tipo: "cargueiro", n: 3 }, m2: { de: "saopaulo", para: "roterdao", via: [[-30, -5], [-20, 30], [-8, 47]], tipo: "cargueiro", n: 2 }, m3: { de: "novaiorque", para: "liverpool", via: [[-50, 44], [-20, 51]], tipo: "cargueiro", n: 2 },
        m4: { de: "mumbai", para: "dubai", tipo: "mercadorias", n: 3 } } },
      { cam: "mundo", limpa: true, rotas: { d1: { de: "novaiorque", para: "londres", tipo: "dinheiro", n: 7 }, d2: { de: "londres", para: "toquio", tipo: "dinheiro", n: 8, alt: 4 }, d3: { de: "frankfurt", para: "xangai", tipo: "dinheiro", n: 7, alt: 3 },
        d4: { de: "novaiorque", para: "saopaulo", tipo: "dinheiro", n: 5 }, d5: { de: "londres", para: "dubai", tipo: "dinheiro", n: 4 }, d6: { de: "toquio", para: "sydney", tipo: "dinheiro", n: 4 } },
        pecas: { b1: { tipo: "banco", texto: "BOLSA", em: "novaiorque", s: 0.65 }, b2: { tipo: "banco", texto: "BOLSA", em: "londres", s: 0.55, dx: -0.5, dz: -0.4 }, b3: { tipo: "banco", texto: "BOLSA", em: "toquio", s: 0.65 }, b4: { tipo: "banco", texto: "BOLSA", em: "xangai", s: 0.55 }, b5: { tipo: "banco", texto: "BOLSA", em: "frankfurt", s: 0.55, dx: 0.8, dz: 0.4 } } },
      { cam: "mundo", limpa: true, rotas: { c1: { de: "hollywood", para: "lisboa", tipo: "cultura", n: 6, alt: 3.5 }, c2: { de: "seul", para: "saopaulo", tipo: "cultura", n: 8, alt: 5 }, c3: { de: "mumbai", para: "londres", tipo: "cultura", n: 5 },
        c4: { de: "lagos", para: "novaiorque", tipo: "cultura", n: 5 }, c5: { de: "toquio", para: "paris", tipo: "cultura", n: 7, alt: 4 }, c6: { de: "lisboa", para: "toquio", tipo: "cultura", n: 7, alt: 4.6 } },
        pecas: { cine: { tipo: "claquete", em: "hollywood", s: 0.9, t: 0.4 }, fado: { tipo: "guitarra", em: "lisboa", s: 0.6, t: 1.0 } } },
      { cam: { mesa: [9.8, 2.8, 2.6, 0, 0.1], alto: 0.4 }, mesa: true, limpa: true, pecas: { fim: { tipo: "circula", m: [0, 0] } } },
    ],
    multinacionais: [
      { cam: { mesa: [6.0, 2.8, 3.0, 0, 0.1], alto: 0.3 }, mesa: true, pecas: { sede: { tipo: "empresa", m: [0, -0.2], s: 1.2 } } },
      { cam: "mundoalto", mesa: false, limpa: true, semnomes: true, paises: { US: "azul" }, pecas: Object.assign({ matriz: { tipo: "empresa", em: "detroit", s: 0.62 } }, varios("f", ["mexico", "saopaulo", "lisboa", "berlim", "lagos", "cabo", "dubai", "mumbai", "xangai", "toquio", "sydney", "moscovo", "singapura"], (em, i) => ({ tipo: i % 3 ? "loja" : "fabrica", em, s: 0.55, t: 0.4 + i * 0.2 }))),
        rotas: varios("o", ["mexico", "saopaulo", "lisboa", "lagos", "mumbai", "xangai", "sydney"], (em, i) => ({ de: "detroit", para: em, tipo: "dados", n: 3, t: 0.3 + i * 0.3, linha: 0.35 })) },
      { cam: "mundoalto", rotas: Object.assign(varios("o", [0, 1, 2, 3, 4, 5, 6], () => null), varios("l", ["mexico", "saopaulo", "lisboa", "berlim", "lagos", "dubai", "mumbai", "xangai", "toquio", "sydney"], (em, i) => ({ de: em, para: "detroit", tipo: "dinheiro", n: 4, t: i * 0.15 }))),
        pecas: { cofre: { tipo: "pilhas", em: "detroit", dx: 0.4, dz: 1.3, s: 0.7, t: 1.8 } } },
      { cam: { mesa: [6.4, 3.0, 2.3, 0.2, 0.2], alto: 0.42 }, mesa: true, limpa: true, pecas: { luc: { tipo: "lucro", m: [0, 0] } } },
    ],
    /* ---------- Aula 3 ---------- */
    especiarias: [
      { cam: [-14, 2, 84, 50], semnomes: true, paises: { IN: "verde", IT: "ouro", EG: "laranja" }, pecas: { pim: { tipo: "produto", qual: "pimenta", em: "calecute", s: 1.3 } },
        rotas: { levante: { de: "calecute", para: "veneza", via: VIA.levante, tipo: "nau", n: 3 } } },
      { cam: { mesa: [11.2, 3.0, 2.0, 0, 0.3], alto: 0.4 }, mesa: true, limpa: true, pecas: { maos: { tipo: "maos", m: [0, 0] } } },
      { cam: "indico", mesa: false, limpa: true, paises: { PT: "foco", IN: "verde" }, rotas: { cabo: { de: "lisboa", para: "calecute", via: VIA.cabo, tipo: "nau", n: 2, t: 0.5 } } },
      { cam: [-100, -40, 98, 52], paises: { ES: "laranja" }, rotas: { oeste: { de: "sevilha", para: "caraibas", via: VIA.oeste, tipo: "nau", n: 2, t: 0.5 } } },
      { cam: "mundoalto", rotas: { brasil: { de: "lisboa", para: "baia", via: VIA.brasil, tipo: "nau", n: 2 }, oriente: { de: "calecute", para: "macau", via: [[78, 6], [95, 6], [103, 1.5], [110, 12]], tipo: "nau", n: 2 } },
        pecas: varios("e", ["", "mina", "goa", "malaca", "macau", "baia", "mexico", "lima", "luanda"], (em, i) => (i ? { tipo: "entreposto", em, cor: em === "mexico" || em === "lima" ? "ouro" : "foco", s: 0.62, t: i * 0.3 } : null)) },
      { cam: { mesa: [11.4, 2.6, 1.5, 0, 0.3], alto: 0.5 }, mesa: true, limpa: true, pecas: { novos: { tipo: "produtos", m: [0, 0] } } },
    ],
    triangulo: [
      { cam: "triangulo", semnomes: true, paises: { PT: "foco", GB: "foco", FR: "foco", ES: "foco", NL: "foco" }, rotas: { a: { de: "lisboa", para: "mina", via: [[-18, 24], [-18, 9], [-8, 3]], tipo: "nau", n: 2 }, a2: { de: "liverpool", para: "luanda", via: [[-12, 46], [-20, 24], [-18, 6], [2, -2]], tipo: "nau", n: 2 } },
        pecas: { g1: { tipo: "carga", em: [-2, 47], s: 1.1 } } },
      { cam: "triangulo", paises: { GH: "laranja", AO: "laranja", NG: "laranja" }, rotas: { b: { de: "mina", para: "caraibas", via: [[-25, 6], [-50, 13]], tipo: "nau", n: 3 }, b2: { de: "luanda", para: "baia", via: [[-10, -11]], tipo: "nau", n: 3 } },
        pecas: { gr: { tipo: "grilhoes", em: [-33, -20], s: 1.7, t: 0.4 } } },
      { cam: "triangulo", paises: { BR: "verde", CU: "verde", HT: "verde", US: "verde" }, rotas: { c: { de: "caraibas", para: "liverpool", via: [[-62, 30], [-35, 45], [-10, 50]], tipo: "nau", n: 2 }, c2: { de: "baia", para: "lisboa", via: [[-30, 0], [-22, 25]], tipo: "nau", n: 2 } },
        pecas: { gr: null, s1: { tipo: "produto", qual: "acucar", em: [-48, -8], s: 1.4 }, s2: { tipo: "produto", qual: "tabaco", em: [-76, 21], s: 1.3 }, s3: { tipo: "produto", qual: "algodao", em: "novaorleaes", s: 1.3 } } },
      { cam: { mesa: [7.0, 4.4, 1.6, 0.4, 0.1], alto: 0.75 }, mesa: true, limpa: true, pecas: { mina: { tipo: "mina", minerio: "prata", m: [0, 0], s: 1.05 } } },
    ],
    burguesia: [
      { cam: { mesa: [10.4, 2.8, 3.5, 0, 0], alto: 0.24 }, mesa: true, pecas: { bal: { tipo: "riqueza", m: [0, 0], fase: 0 } } },
      { cam: { mesa: [10.4, 2.8, 3.5, 0, 0], alto: 0.24 }, pecas: { bal: { fase: 1 } } },
      { cam: { mesa: [10.4, 2.8, 3.5, 0, 0], alto: 0.24 }, pecas: { bal: { fase: 2 } } },
      { cam: { mesa: [11.4, 4.2, 2.2, 0.3, 0.3], alto: 0.4 }, limpa: true, pecas: { lojas: { tipo: "comprarvender", m: [0, 0] } } },
    ],
    /* ---------- Aula 4 ---------- */
    revolucoes: [
      { cam: { mesa: [6.0, 3.6, 2.2, 0, 0.2], alto: 0.75 }, mesa: true, pecas: { decl: { tipo: "documento", m: [0, 0.2], s: 1.9, titulo: "DECLARAÇÃO", linhas: ["de Independência", "4 de julho de 1776"], bolas: false, direita: "13 colónias", selos: 13 } } },
      { cam: { mesa: [8.8, 3.0, 3.0, 0.2, 0.2], alto: 0.32 }, limpa: true, pecas: { ord: { tipo: "ordens", m: [0, 0] }, ord2: { tipo: "igualdade", m: [0, 0] } } },
      { cam: { mesa: [11.4, 3.8, 2.4, 0.2, 0.3], alto: 0.42 }, limpa: true, pecas: { conc: { tipo: "concorrencia", m: [0, 0] } } },
    ],
    vapor: [
      { cam: { mesa: [12.4, 3.2, 2.7, 0, 0.2], alto: 0.32 }, mesa: true, pecas: { maq: { tipo: "vapor", m: [0, 0], fase: 0 } } },
      { cam: { mesa: [12.4, 3.2, 2.7, 0, 0.2], alto: 0.32 }, pecas: { maq: { fase: 1 } } },
      { cam: { mesa: [12.4, 3.2, 2.7, 0, 0.2], alto: 0.32 }, pecas: { maq: { fase: 2 } } },
      { cam: { mesa: [12.4, 3.2, 2.7, 0, 0.2], alto: 0.32 }, pecas: { maq: { fase: 3 } } },
      { cam: { mesa: [11.6, 3.2, 2.5, 0.2, 0], alto: 0.36 }, limpa: true, pecas: { cl: { tipo: "classes", m: [0, 0] } } },
    ],
    mercados: [
      { cam: { mesa: [6.4, 2.8, 2.4, 0, 0.2], alto: 0.4 }, mesa: true, pecas: { fab: { tipo: "fabrica", m: [-1.3, -0.2], s: 1.5 }, tec: { tipo: "tecidos", m: [1.6, 0.4], s: 1.35, t: 0.6 } } },
      { cam: [-100, -40, 98, 60], mesa: false, limpa: true, semnomes: true, paises: { GB: "laranja", IN: "verde", US: "verde" }, pecas: { a1: { tipo: "produto", qual: "algodao", em: "mumbai", s: 1.3, dx: 0.3 }, a2: { tipo: "produto", qual: "algodao", em: "novaorleaes", s: 1.3 }, f1: { tipo: "fabrica", em: "manchester", s: 0.6 } },
        rotas: { i: { de: "mumbai", para: "liverpool", via: [[60, 5], [42, -18], [18, -37], [-8, -28], [-22, 5], [-17, 28], [-11, 46]], tipo: "vapor", n: 3 }, u: { de: "novaorleaes", para: "liverpool", via: [[-84, 24.5], [-72, 32], [-40, 45], [-12, 51]], tipo: "vapor", n: 2 } } },
      { cam: [-100, -40, 98, 60], limpa: true, paises: { GB: "laranja", IN: "ouro", BR: "ouro", NG: "ouro" }, rotas: { v1: { de: "liverpool", para: "mumbai", via: [[-11, 46], [-17, 28], [-22, 5], [-8, -28], [18, -37], [42, -18], [60, 5]], tipo: "vapor", n: 3 }, v2: { de: "liverpool", para: "rio", via: [[-14, 44], [-25, 10], [-34, -10]], tipo: "vapor", n: 2 },
        v3: { de: "liverpool", para: "lagos", via: [[-12, 44], [-19, 20], [-12, 3]], tipo: "vapor", n: 2 } },
        pecas: { f2: { tipo: "fabrica", em: "manchester", s: 0.6 }, t1: { tipo: "tecidos", em: "mumbai", dx: 0.5, s: 0.9, t: 1.2 }, t2: { tipo: "tecidos", em: "rio", dx: -0.4, s: 0.9, t: 1.8 }, t3: { tipo: "tecidos", em: "lagos", dx: 0.4, dz: -0.3, s: 0.9, t: 2.4 } } },
      { cam: { mesa: [8.6, 2.4, 1.6, 0, 0], alto: 0.4 }, mesa: true, limpa: true, pecas: { loc: { tipo: "locomotiva", m: [0, 0] } } },
    ],
    oligopolio: [
      { cam: { mesa: [9.6, 4.4, 1.6, 0, 0.2], alto: 0.6 }, mesa: true, pecas: { cam: { tipo: "camisas", m: [0, 0], fase: 0 } } },
      { cam: { mesa: [9.0, 3.4, 2.2, 0, 0.3], alto: 0.45 }, pecas: { cam: { fase: 1 } } },
      { cam: { mesa: [7.6, 3.6, 3.0, 0, 0.3], alto: 0.4 }, pecas: { cam: { fase: 2 } } },
      { cam: { mesa: [6.4, 3.0, 2.6, 0, 0.2], alto: 0.4 }, limpa: true, pecas: { fa: { tipo: "fabrica", m: [-2.0, -0.4], s: 1.1 }, fb: { tipo: "fabrica", m: [2.0, -0.4], s: 1.1, t: 0.3 }, lei: { tipo: "leis", m: [0, 0.5], s: 1.9, cor: "navy", texto: "LEI", t: 0.8 } } },
    ],
    /* ---------- Aula 5 ---------- */
    bolsa: [
      { cam: { mesa: [5.2, 3.4, 1.7, 0, 0.1], alto: 0.5 }, mesa: true, pecas: { emp: { tipo: "fabrica", m: [0, -1.3], s: 1.3 }, ac: { tipo: "acoes", m: [0, 0.5], t: 0.8 } } },
      { cam: { mesa: [10.6, 2.8, 2.1, 0, 0.1], alto: 0.42 }, limpa: true, pecas: { emp: { tipo: "fabrica", m: [-4.0, -0.2], s: 1.2 }, bol: { tipo: "banco", m: [0, -0.2], s: 1.3, texto: "BOLSA" }, inv: { tipo: "delegacoes", m: [3.9, 0.3], n: 6, s: 1.1 }, din: { tipo: "moedas", m: [0, 0], a: [3.0, 0.8, 1.1], b: [-3.6, 0.8, 1.1], t: 1.6 } } },
      { cam: { mesa: [7.8, 2.4, 3.2, 0, 0.1], alto: 0.3 }, limpa: true, pecas: { gr: { tipo: "cotacao", m: [0, 0] } } },
      { cam: { mesa: [7.8, 2.4, 3.2, 0, 0.1], alto: 0.3 }, pecas: { gr: { compra: true } } },
      { cam: { mesa: [7.8, 2.4, 3.6, 0, 0.1], alto: 0.3 }, pecas: { gr: { venda: true } } },
      { cam: { mesa: [11.6, 2.8, 2.7, 0, 0.1], alto: 0.34 }, limpa: true, pecas: { cot: { tipo: "cotas", m: [-2.4, -0.2] }, pre: { tipo: "pregao", m: [3.5, 0], s: 1.1, texto: "COMPRO", t: 0.8 } } },
    ],
    crash: [
      { cam: { mesa: [13.0, 2.8, 2.7, 0.5, 0.1], alto: 0.34 }, mesa: true, pecas: { bol: { tipo: "banco", m: [-4.7, -0.2], s: 1.2, texto: "WALL STREET" }, cot: { tipo: "cotas", m: [0.2, -0.2], s: 0.95 }, com: { tipo: "pregao", m: [5.0, 0.1], n: 8, texto: "COMPRO", t: 0.8 } } },
      { cam: { mesa: [13.0, 2.8, 2.7, 0.5, 0.1], alto: 0.34 }, limpa: true, pecas: { bol: { tipo: "banco", m: [-4.7, -0.2], s: 1.2, texto: "WALL STREET", mau: true }, cot2: { tipo: "cotas", m: [0.2, -0.2], s: 0.95, cai: true }, ven: { tipo: "pregao", m: [5.0, 0.1], n: 8, texto: "VENDO", t: 0.8 } } },
      { cam: { mesa: [11.6, 3.0, 2.0, 0.1, 0.2], alto: 0.42 }, limpa: true, pecas: { ban: { tipo: "banco", m: [-4.4, 0], s: 1.15, cai: true }, fab: { tipo: "fabrica", m: [-1.3, -0.1], s: 1.2, parada: true, t: 0.8 }, loj: { tipo: "loja", m: [1.3, 0.1], s: 1.05, fechada: true, t: 1.4 }, fil: { tipo: "fila", m: [4.8, 0.3], n: 5, t: 2 } } },
      { cam: "mundoalto", mesa: false, limpa: true, semnomes: true, pecas: varios("b", ["novaiorque", "londres", "toquio", "xangai", "frankfurt", "saopaulo"], (em, i) => ({ tipo: "banco", texto: "BOLSA", em, s: 0.6, dx: [0, -0.5, 0, 0, 0.8, 0][i], dz: [0, -0.4, 0, 0, 0.4, 0][i], t: i * 0.2 })),
        rotas: { d1: { de: "novaiorque", para: "londres", tipo: "fio", n: 8 }, d2: { de: "londres", para: "toquio", tipo: "fio", n: 9, alt: 4 }, d3: { de: "frankfurt", para: "xangai", tipo: "fio", n: 8, alt: 3 }, d4: { de: "novaiorque", para: "saopaulo", tipo: "fio", n: 6 }, d5: { de: "toquio", para: "novaiorque", tipo: "fio", n: 9, alt: 3 } } },
    ],
    deslocalizar: [
      { cam: { mesa: [14.4, 3.6, 2.5, 0, 0.1], alto: 0.42 }, mesa: true, pecas: { mud: { tipo: "mudanca", m: [0, 0], fase: 0 } } },
      { cam: { mesa: [14.4, 3.6, 2.5, 0, 0.1], alto: 0.42 }, pecas: { mud: { fase: 1 } } },
      { cam: { mesa: [14.4, 3.6, 2.5, 0, 0.1], alto: 0.42 }, pecas: { mud: { fase: 2 } } },
      { cam: { mesa: [14.4, 3.6, 2.5, 0, 0.1], alto: 0.42 }, pecas: { mud: { fase: 3 } } },
    ],
    /* ---------- Aula 5C · the 2008 crisis: how it left the United States ---------- */
    // Three ways out: finance (banks everywhere had bought the mortgage packages), trade (fewer orders for the factories that
    // export) and confidence (the world recession of 2009). Then the public debts in Europe, and Portugal from 2011 to 2014.
    contagio: [
      { cam: { mesa: [6.9, 2.6, 2.1, 0.2, 0.1], alto: 0.4 }, mesa: true, pecas: { leh: { tipo: "banco", m: [-0.7, -0.2], s: 1.5, texto: "LEHMAN|BROTHERS", cai: true }, pac: { tipo: "pacotes", m: [2.6, 0.4], s: 0.95, t: 0.4 } } },
      { cam: "mundoalto", mesa: false, limpa: true, semnomes: true, paises: { US: "vermelho" }, rotas: varios("c", ["londres", "frankfurt", "paris", "lisboa", "toquio", "saopaulo"], (em, i) => ({ de: "novaiorque", para: em, tipo: "caixas", n: 3, t: 0.3 + i * 0.35, linha: 0.4 })), pecas: varios("b", ["londres", "frankfurt", "paris", "lisboa", "toquio", "saopaulo"], (em, i) => ({ tipo: "banco", em, s: 0.6, mau: true, dx: [-0.5, 0.75, 0, -0.5, 0, 0][i], dz: [-0.6, -0.2, 0.55, 0.9, 0, 0][i], t: 0.6 + i * 0.35 })) },
      { cam: { mesa: [11.2, 3.0, 2.0, 0.1, 0.2], alto: 0.42 }, mesa: true, limpa: true, pecas: { ban: { tipo: "banco", m: [-4.3, 0], s: 1.05, texto: "SEM CRÉDITO", mau: true }, fab: { tipo: "fabrica", m: [-1.4, -0.1], s: 1.1, parada: true, t: 0.8 }, loj: { tipo: "loja", m: [1.0, 0.1], s: 1.05, fechada: true, t: 1.4 }, fil: { tipo: "fila", m: [4.6, 0.3], n: 5, t: 2.4 } } },
      { cam: "eurasia", mesa: false, limpa: true, semnomes: true, paises: { CN: "laranja", NL: "azul" }, pecas: { fch: { tipo: "fabrica", em: "shenzhen", parada: true, cor: "cinza", s: 0.95 } }, rotas: { mar: { de: "shenzhen", para: "roterdao", via: VIA.suezEuropa.concat([[-11, 44], [-4, 49.5], [2, 51.3]]), tipo: "cargueiro", n: 3, parado: true } } },
      { cam: "mundoalto", limpa: true, paises: Object.assign(Object.fromEntries(REC09.map((c) => [c, "vermelho"])), { CN: "ouro", IN: "ouro" }) },
      { cam: [-26, 31, 34, 60], mesa: false, limpa: true, semnomes: true, paises: { GR: "vermelho", IE: "vermelho", PT: "vermelho" }, pecas: { g1: { tipo: "governo", em: [22, 39.4], cor: "vermelho", s: 0.55, t: 1 }, g2: { tipo: "governo", em: [-8, 53.2], cor: "vermelho", s: 0.55, t: 1.8 }, g3: { tipo: "governo", em: [-8, 39.6], cor: "vermelho", s: 0.55, t: 2.6 } } },
      { cam: { mesa: [10.4, 3.0, 2.2, 0, 0.2], alto: 0.42 }, mesa: true, limpa: true, pecas: { gov: { tipo: "governo", m: [-3.7, -0.3], cor: "verde", texto: "PORTUGAL", s: 1.1 }, emp: { tipo: "emprestimo", m: [0.1, 0], partes: [[["União Europeia", "52 mil milhões €"], 26, "azul"], [["FMI", "26 mil milhões €"], 13, "ouro"]], t: 0.5 }, sal: { tipo: "corte", m: [4.2, 0], s: 1.05, texto: "SALÁRIOS", t: 2.4 } } },
      { cam: { mesa: [10.4, 2.8, 1.9, 0.1, 0.2], alto: 0.42 }, limpa: true, pecas: { fil: { tipo: "fila", m: [-2.2, 0], n: 5, t: 0.2 }, emi: { tipo: "emigrantes", m: [0.4, 0.8], n: 6, longe: 4.0, t: 1.2 }, av: { tipo: "aviao", m: [4.2, 0.2], s: 1.25, t: 0.8 } } },
      { cam: "mundoalto", mesa: false, limpa: true, semnomes: true, paises: { US: "vermelho", CN: "laranja", PT: "foco" }, rotas: { c1: { de: "novaiorque", para: "lisboa", tipo: "dinheiro", n: 6 }, c2: { de: "novaiorque", para: "shenzhen", tipo: "dinheiro", n: 9, alt: 5 }, mar: { de: "shenzhen", para: "sines", via: VIA.suezEuropa, tipo: "cargueiro", n: 3 } } },
    ],
    /* ---------- Aula 6 ---------- */
    corrida: [
      { cam: "rota", semnomes: true, paises: { PT: "foco", BR: "verde" }, rotas: { r1500: { de: "lisboa", para: "rio", via: [[-18, 26], [-27, 6], [-36, -12]], tipo: "nau", uma: true, dur: 26, t: 1, linha: 0.6 } } },
      { cam: "rota", rotas: { r1900: { de: "lisboa", para: "rio", via: [[-17, 26], [-26, 6], [-35, -12]], tipo: "vapor", uma: true, dur: 9, t: 1, linha: 0.6 } } },
      { cam: "rota", rotas: { hoje: { de: "lisboa", para: "rio", tipo: "aviao", uma: true, dur: 2.2, t: 1, alt: 2, linha: 0.6 } } },
      { cam: "mundoalto", limpa: true, paises: { CN: "verde", BR: "verde", AU: "verde", PT: "foco", GB: "laranja" }, rotas: { cha: { de: "xangai", para: "londres", via: [[118, 22], [110, 6], [104.5, 1], [96, 6], [80, 5], [60, 12], [45, 12], [41, 17], [34.5, 27], [32.5, 31.5], [20, 34.5], [10, 37.6], [-5.6, 36], [-11, 40], [-9, 47]], tipo: "vapor", n: 3 },
        cafe: { de: "rio", para: "lisboa", via: [[-34, -10], [-26, 8], [-17, 28]], tipo: "vapor", n: 2 }, la: { de: "sydney", para: "londres", via: [[140, -42], [110, -36], [60, -20], [45, -30], [18, -37], [-8, -28], [-22, 5], [-17, 28], [-11, 46]], tipo: "vapor", n: 3 }, vinho: { de: "porto", para: "novaiorque", via: [[-30, 43], [-55, 42]], tipo: "vapor", n: 2 } },
        pecas: { c1: { tipo: "produto", qual: "cha", em: "xangai", dx: -0.6, s: 1.2 }, c2: { tipo: "produto", qual: "cafe", em: "rio", dx: -0.6, s: 1.2 }, c3: { tipo: "produto", qual: "la", em: "sydney", dx: -0.7, s: 1.2 }, c4: { tipo: "produto", qual: "vinho", em: "porto", dx: 0.3, s: 1.2 } } },
    ],
    noticia: [
      { cam: { mesa: [6.6, 2.8, 2.7, 0, 0.1], alto: 0.34 }, mesa: true, pecas: { ca: { tipo: "cartanau", m: [0, 0], s: 1.1 } } },
      { cam: "atlnorte", mesa: false, limpa: true, semnomes: true, paises: { IE: "verde", CA: "laranja" }, pecas: { m1: { tipo: "morse", em: [-7.5, 53.2], s: 1.3 }, m2: { tipo: "morse", em: [-60, 50.5], s: 1.3, t: 0.4 } }, rotas: { cabo: { de: [-53.2, 47.6], para: [-10.3, 51.9], via: [[-40, 50], [-25, 51.5]], tipo: "fio", n: 10, linha: 0.8 } } },
      { cam: { mesa: [8.8, 3.6, 2.6, 0, 0.3], alto: 0.42 }, mesa: true, limpa: true, pecas: { em: { tipo: "emissores", m: [0, 0] } } },
      { cam: { mesa: [8.0, 3.4, 2.2, 0, 0.2], alto: 0.42 }, limpa: true, pecas: { re: { tipo: "rede", m: [0, 0] } } },
    ],
    aldeia: [
      { cam: { mesa: [9.4, 3.8, 2.2, 0, 0.1], alto: 0.5 }, mesa: true, pecas: { al: { tipo: "aldeia", m: [0, 0] } } },
      { cam: "mundoalto", mesa: false, limpa: true, semnomes: true, onda: { em: "seul", cor: "foco", raio: 30 }, paises: { KR: "foco" }, pecas: Object.assign({ ev: { tipo: "telemovel", em: "seul", texto: ["▶"], s: 0.8 } }, varios("v", ["saopaulo", "lisboa", "lagos", "mumbai", "novaiorque", "sydney"], (em, i) => ({ tipo: "telemovel", em, texto: ["▶"], s: 0.5, t: 1.6 + i * 0.25 }))),
        rotas: varios("r", ["saopaulo", "lisboa", "lagos", "mumbai", "novaiorque", "sydney"], (em, i) => ({ de: "seul", para: em, tipo: "cultura", n: 6, alt: 3.4, t: 0.6 + i * 0.2 })) },
      { cam: { mesa: [5.0, 2.8, 3.7, 0, 0], alto: 0.24 }, mesa: true, limpa: true, pecas: { gl: { tipo: "globoaldeia", m: [0, 0] } } },
      // asymmetry: culture leaves one centre and nothing comes back
      { cam: "mundoalto", mesa: false, limpa: true, paises: { US: "roxo" }, pecas: { cla: { tipo: "claquete", em: [-105, 40], s: 0.9 } }, rotas: { c1: { de: "hollywood", para: "lisboa", tipo: "cultura", n: 7, alt: 3.5 }, c3: { de: "novaiorque", para: "lagos", tipo: "cultura", n: 6 }, c5: { de: "novaiorque", para: "mumbai", tipo: "cultura", n: 8, alt: 5 }, c6: { de: "hollywood", para: "saopaulo", tipo: "cultura", n: 6 } } },
      // the answer: exchanges in both directions
      { cam: { mesa: [9.8, 3.0, 2.0, 0, 0.3], alto: 0.4 }, mesa: true, limpa: true, pecas: { tro: { tipo: "troca", m: [0, 0] } } },
    ],
    /* ---------- Aula 7 ---------- */
    populacao: [
      { cam: { mesa: [9.8, 5.6, 4.9, 0, 0.9], alto: 0.25 }, mesa: true, pecas: { pop: { tipo: "degrausgente", m: [0, 0], v: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], anos: ["1804", "1927", "1960", "1974", "1987", "1999", "2011", "2022", "2037", "anos 2080"], k: 0.42, ate: 8, proj: 8 } } },
      { cam: { mesa: [9.8, 5.6, 4.9, 0, 0.9], alto: 0.25 }, pecas: { pop: { ate: 10 } } },
      { cam: "mundo", mesa: false, limpa: true, semnomes: true, equador: true, pecas: varios("g", [["novaiorque", 5], ["mexico", 4], ["saopaulo", 5], ["lagos", 6], ["londres", 5], ["istambul", 4], ["adisabeba", 4], ["mumbai", 9], ["deli", 9], ["daca", 8], ["pequim", 8], ["xangai", 9], ["toquio", 6], ["malaca", 4], ["cabo", 2], ["buenosaires", 2], ["sydney", 2], ["california", 3]], ([em, n], i) => ({ tipo: "pessoas", em, n, cor: ["foco", "azul", "verde", "roxo", "ouro"][i % 5], s: 1.05, t: i * 0.08 })) },
      { cam: { mesa: [11.6, 3.6, 2.6, -0.6, 0.1], alto: 0.42 }, mesa: true, limpa: true, equador: false, pecas: { li: { tipo: "litoral", m: [0, 0] } } },
    ],
    migrar: [
      { cam: [-22, 30, 24, 56], semnomes: true, paises: { PT: "foco", FR: "azul" }, pecas: { in1: { tipo: "pessoas", em: [-7.8, 41.3], n: 4, cor: "creme", s: 0.8 } }, rotas: { interna: { de: [-7.8, 41.3], para: "lisboa", tipo: "gente", n: 2, alt: 0 }, externa: { de: "lisboa", para: "paris", tipo: "gente", n: 2, alt: 0, via: [[-4, 43]] } } },
      { cam: { mesa: [11.4, 3.2, 2.0, 0, 0.3], alto: 0.42 }, mesa: true, limpa: true, pecas: { par: { tipo: "partir", m: [0, 0] } } },
      { cam: { mesa: [11.6, 3.0, 2.0, 0, 0.2], alto: 0.4 }, limpa: true, pecas: { atr: { tipo: "atrair", m: [0, 0] } } },
      { cam: { mesa: [6.6, 2.6, 1.2, 0, 0], alto: 0.5 }, limpa: true, pecas: { um: { tipo: "umem", m: [0, 0], n: 27, colunas: 9, quem: 13 } } },
      { cam: { mesa: [9.8, 3.0, 2.0, 0, 0.3], alto: 0.4 }, limpa: true, pecas: { enc: { tipo: "troca", m: [0, 0], nomes: ["quem chega", "quem já cá vivia"] } } },
    ],
    /* ---------- Aula 8 ---------- */
    america: [
      { cam: { mesa: [10.8, 3.0, 2.6, 0, 0.2], alto: 0.36 }, mesa: true, pecas: { ev: { tipo: "estilovida", m: [0, 0] } } },
      { cam: "mundoalto", mesa: false, limpa: true, semnomes: true, paises: { US: "azul", CA: "azul", JP: "azul", NL: "azul", DE: "azul", AU: "azul", FR: "azul", GB: "azul", BR: "azul", RU: "vermelho" }, pecas: varios("h", ["california", "toronto", "toquio", "frankfurt", "saopaulo"], (em, i) => ({ tipo: "hamburgueria", em, s: 0.45, t: i * 0.6 })) },
      { cam: { mesa: [12.6, 3.6, 2.2, 0.3, 0.1], alto: 0.42 }, mesa: true, limpa: true, pecas: { mu: { tipo: "muro", m: [-3.4, 0] }, ham: { tipo: "hamburgueria", m: [5.0, -0.2], s: 1.05, t: 1.6 }, fi: { tipo: "fila", m: [2.7, 0.9], n: 5, texto: "MOSCOVO", cor: "foco", t: 2.0 } } },
      // today: the countries of the engine's list where the chain has restaurants (it left Russia in 2022)
      { cam: "mundoalto", mesa: false, limpa: true, paises: Object.fromEntries("US CA MX BR AR PE CO VE CL PT ES FR GB DE IT NL PL UA TR CH SE NO FI DK IE BE AT GR CZ HU RO EG SA AE KW QA OM MA ZA IN PK CN TW KR JP VN ID PH TH MY AU NZ".split(" ").map((c) => [c, "azul"])), pecas: { hh: { tipo: "hamburgueria", em: "california", s: 0.6 } } },
      { cam: { mesa: [8.0, 2.8, 1.4, 0.2, 0.2], alto: 0.55 }, mesa: true, limpa: true, pecas: { me: { tipo: "menus", m: [0, 0] } } },
    ],
    consumo: [
      { cam: "mundoalto", semnomes: true, pecas: varios("p", [["cabo", "foco"], ["lagos", "verde"], ["mumbai", "ouro"], ["toquio", "vermelho"], ["saopaulo", "ceu"], ["novaiorque", "azul"], ["dubai", "roxo"], ["sydney", "creme"]], ([em, c], i) => ({ tipo: "pessoas", em, n: 6, cor: c, s: 1.35, t: i * 0.2 })) },
      { cam: { mesa: [11.2, 3.0, 2.5, 0, 0.3], alto: 0.38 }, mesa: true, limpa: true, pecas: { com: { tipo: "compras", m: [0, 0] } } },
      { cam: { mesa: [9.6, 3.6, 2.9, 0, 0.2], alto: 0.36 }, limpa: true, pecas: { an: { tipo: "anuncio", m: [0, 0] } } },
      { cam: { mesa: [9.6, 3.6, 1.8, 0, 0.1], alto: 0.5 }, limpa: true, pecas: { cons: { tipo: "consumismo", m: [0, 0] } } },
    ],
    hibrido: [
      { cam: { mesa: [9.2, 2.8, 2.0, 0, 0.3], alto: 0.4 }, mesa: true, pecas: { esc: { tipo: "escolhas", m: [0, 0] } } },
      { cam: { mesa: [10.2, 3.6, 1.6, -0.2, 0.3], alto: 0.5 }, limpa: true, pecas: { acu: { tipo: "aculturacao", m: [0, 0] } } },
      { cam: { mesa: [10.2, 3.2, 2.2, 0.3, 0.1], alto: 0.42 }, limpa: true, pecas: { bw: { tipo: "bollywood", m: [0, 0] } } },
      { cam: { mesa: [8.6, 2.6, 2.4, -0.2, 0.1], alto: 0.42 }, limpa: true, pecas: { lg: { tipo: "localglobal", m: [0, 0] } } },
      { cam: { mesa: [9.8, 3.0, 2.0, 0, 0.3], alto: 0.4 }, limpa: true, pecas: { mis: { tipo: "troca", m: [0, 0], nomes: ["Portugal", "Brasil"] } } },
    ],
  };

  /** The state of the board at build `step` of chapter `id`: every change up to it. */
  function stateAt(id, step) {
    const builds = CAPITULOS[id] || [{}];
    const st = { cam: "mundo", paises: {}, rotas: {}, pecas: {}, mesa: false, equador: false, luzes: 0, onda: null, k: 0, todos: null };
    for (let k = 0; k <= Math.min(step, builds.length - 1); k++) {
      const b = builds[k];
      if (b.limpa) { st.paises = {}; st.rotas = {}; st.pecas = {}; }
      for (const key of ["cam", "mesa", "equador", "luzes", "semnomes", "k", "todos"]) if (key in b) st[key] = b[key];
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
  const place = (em) => (Array.isArray(em) ? geo(em[0], em[1]) : LUGARES[em] ? geo(...LUGARES[em]) : PAISES[em] && tiles[PAISES[em][0]] ? [tiles[PAISES[em][0]].x, tiles[PAISES[em][0]].z] : [0, 0]);
  function goalOf(spec, out) {
    if (spec.m) return out.set(MESA.x + spec.m[0], spec.y || 0.06, MESA.z + spec.m[1]);
    const [x, z] = place(spec.em);
    return out.set(x + (spec.dx || 0), (claro ? 0.38 : 0.17) + (spec.y || 0), z + (spec.dz || 0));   // light look: a country in colour stands higher, and the pieces stand on it
  }
  function makePiece(key, spec) {
    const obj = ((claro && E.props[spec.tipo]) || PROPS[spec.tipo] || PROPS.loja)(spec);
    obj.scale.setScalar(0.001); obj.visible = false; scene.add(obj);
    const p = { obj, s: 0, born: false, mesa: !!spec.m };
    pieces[key] = p;
    return p;
  }
  function makeRoute(key, spec) {
    const kind = TIPOS[spec.tipo] || TIPOS.mercadorias;
    const a = place(spec.de), b = place(spec.para), mid = (spec.via || []).map(([lon, lat]) => geo(lon, lat));
    const flat = [a, ...mid, b], pts = [];
    if (kind.mar || spec.alt === 0) flat.forEach(([x, z]) => pts.push(new T.Vector3(x, kind.mar ? 0.06 : claro ? 0.41 : 0.34, z)));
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
    const SEG = 120, lineMaterial = new T.MeshBasicMaterial({ color: spec.cor === undefined ? kind.cor : cor(spec.cor), transparent: true, opacity: spec.linha === undefined ? 0.75 : spec.linha });
    const line = new T.Mesh(new T.TubeGeometry(curve, SEG, kind.pontos ? 0.025 : 0.035, 5, false), lineMaterial);
    line.visible = false; line.position.y = 0.02; scene.add(line);
    const n = spec.n || 1, movers = [];
    let swarm = null;
    if (kind.pontos) {
      swarm = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshStandardMaterial({ color: spec.cor === undefined ? kind.cor : cor(spec.cor), emissive: spec.cor === undefined ? kind.cor : cor(spec.cor), emissiveIntensity: 0.9 }), n);
      swarm.instanceMatrix.setUsage(T.DynamicDrawUsage); swarm.frustumCulled = false; swarm.castShadow = false; swarm.visible = false; scene.add(swarm);
    } else for (let i = 0; i < n; i++) {
      const m = spec.tipo === "gente" ? walkers() : spec.tipo === "carta" ? group(vessel("nau"), letter()) : spec.tipo === "caixas" ? group(box(0.32, 0.32, 0.32, 0xdcc096, 0, 0, 0), box(0.33, 0.08, 0.33, C.vermelho, 0, 0.02, 0)) : vessel(spec.tipo === "ajuda" ? "camiao" : spec.tipo);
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
        notes.push({ el, cena, slide: slide.id, step, until: Number(el.dataset.ate || step), t: Number(el.dataset.t || 0.4 + i * 1.4), em: el.dataset.em || "@dir", side: el.dataset.lado || "cima", longe: Number(el.dataset.longe || 0), wire, dot, shown: false });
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

  /* ---------- The two looks ---------- */
  let claro = false;
  /** Dark board (the first look) or light studio (estudio3d.js): colours, light, sea, table. */
  function setLook(on) {
    on = on && !!E;
    if (on === claro) return false;
    claro = on;
    Object.assign(C, on ? E.PALETA : C_ESCURO);
    scene.environment = on ? E.luz() : null;
    hemi.intensity = on ? 0.4 : 1.8; hemi.groundColor.setHex(on ? 0xd8cdbb : 0x27323b);
    sun.intensity = on ? 2.3 : 2.5; sun.color.setHex(on ? 0xfff3e0 : 0xfff0dc);
    const [sea, rim] = mapa.children;
    if (!sea.userData.escuro) sea.userData.escuro = sea.material;
    sea.material = on ? (sea.userData.claro = sea.userData.claro || new T.MeshPhysicalMaterial({ color: C.mar, roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 0.55 })) : sea.userData.escuro;
    rim.visible = !on; sea.scale.set(on ? 4 : 1, 1, on ? 4 : 1);   // light look: the sea has no edge
    lineMat.color.setHex(C.fronteira); lineMat.opacity = on ? 0.55 : 0.7;
    for (const id in tiles) { const tl = tiles[id]; tl.color.setHex(C.terra); tl.mat.bumpMap = on ? E.TEX.grao : null; tl.mat.bumpScale = 0.6; tl.mat.envMapIntensity = 0.6; tl.mat.needsUpdate = true; if (!on) tl.land.castShadow = false; }
    mesa.children.forEach((m) => { m.visible = !on; });
    E.chao.visible = on;
    if (!on) { mapa.visible = true; sun.target.position.set(0, 0, 0); sun.position.set(-12, 26, 16); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30 }); sun.shadow.camera.updateProjectionMatrix(); }
    return true;
  }
  /** Light look: what is on stage (the map or the board), and the lamp close to it, so that the shadows stay sharp. */
  function setStage(st) {
    const onTable = !!st.mesa, x = onTable ? MESA.x : 0, z = onTable ? MESA.z : -1, R = onTable ? 13 : 21;
    mapa.visible = !onTable;
    E.chao.position.y = onTable ? 0 : -0.68;
    sun.intensity = onTable ? 2.3 : 1.7;
    sun.target.position.set(x, 0, z); sun.position.set(x - 9, 20, z + 9);
    Object.assign(sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R }); sun.shadow.camera.updateProjectionMatrix();
  }
  /** Light look: where the message goes in this build ("lado" = beside the picture, "topo" = above it): data-lugar on the scene, or on the slide. */
  function setPlace(el, step) {
    if (!el.dataset.lugarBase) el.dataset.lugarBase = el.dataset.lugar || "lado";
    let place = el.dataset.lugarBase;
    el.querySelectorAll(".cena").forEach((c) => { if (Number(c.dataset.step || 0) === step && c.dataset.lugar) place = c.dataset.lugar; });
    if (window.innerWidth <= 900) place = "topo";
    el.dataset.lugar = place;
    // a long message beside the picture must not run into the strip below it: the letters get one size smaller
    el.classList.remove("apertada");
    const msg = el.querySelector(".mensagem"), strip = el.querySelector(".trilho");
    if (strip && place === "lado" && msg.getBoundingClientRect().bottom > strip.getBoundingClientRect().top - 14) el.classList.add("apertada");
  }

  /** The part of the picture not hidden by the title (top) and the sentence (bottom). */
  function freeArea() {
    const el = current.el, r = canvas.getBoundingClientRect();
    if (claro) {                                               // the message is at the side or on top; the strip with the logic is at the bottom
      const A = { x0: -0.96, x1: wide ? 1 - 2 * 74 / r.width : 0.94, y0: -0.8, y1: 0.86 };
      const msg = el.querySelector(".mensagem").getBoundingClientRect(), strip = el.querySelector(".trilho");
      if (el.dataset.lugar === "lado") A.x0 = 2 * (msg.right + 44 - r.left) / r.width - 1;
      else A.y1 = 1 - 2 * (msg.bottom + 26 - r.top) / r.height;
      current.el.style.setProperty("--fim-mensagem", Math.round(msg.bottom - r.top) + "px");   // the paper behind the words ends here (claro.css)
      if (strip) { const b = strip.getBoundingClientRect(); if (b.height) A.y0 = 1 - 2 * (b.top - 40 - r.top) / r.height; }
      if (A.y1 - A.y0 < 0.4) A.y0 = A.y1 - 0.4;
      return A;
    }
    let y0 = -0.92, y1 = 0.9;
    const head = el.querySelector(".cine-corpo > div:not(.palco):not(.falas)"), cap = el.querySelector(".falas");
    if (head) { const b = head.getBoundingClientRect(); y1 = Math.min(y1, 1 - 2 * (b.top + b.height * 0.45 - r.top) / r.height); }   // the board may pass a little under the title: the notes never do
    if (cap) { const b = cap.getBoundingClientRect(); if (b.height) y0 = Math.max(y0, 1 - 2 * (b.top - r.top - 10) / r.height); }
    if (y1 - y0 < 0.6) { y0 = -0.92; y1 = 0.9; }
    return { x0: -0.95, x1: 0.95, y0, y1 };
  }
  /** A camera shot → the box of the board it must show. */
  function shotBox(cam) {
    if (cam.mesa) { const [w, d, h = 1.6, x = 0, z = 0] = cam.mesa; return [MESA.x + x - w / 2, 0, MESA.z + z - d / 2, MESA.x + x + w / 2, h, MESA.z + z + d / 2]; }   // { mesa: [width, depth, height, x, z] }: a part of the board
    if (cam === "mesa") return [MESA.x - MESA.w / 2 - 0.3, 0, MESA.z - MESA.d / 2 - 0.3, MESA.x + MESA.w / 2 + 0.3, 3.2, MESA.z + MESA.d / 2 + 0.3];
    const [w, s, e, n] = Array.isArray(cam) ? cam : VISTAS[cam] || VISTAS.mundo;
    let x0 = 99, x1 = -99, z0 = 99, z1 = -99;
    for (const lon of [w, (w + e) / 2, e]) for (const lat of [s, (s + n) / 2, n]) { const [x, z] = geo(lon, lat); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    return [x0, 0, z0, x1, (Array.isArray(cam) ? cam[4] : (VISTAS[cam] || [])[4]) || 1.5, z1];   // a fifth number = height of the box: lower for very close shots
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
  /** Light look: beside a column of text the picture is tall, so the camera looks from higher up and the board fills it. */
  const tilt = () => { const A = freeArea(); return clamp(1.9 - (A.x1 - A.x0) / (A.y1 - A.y0) * camera.aspect * 0.62, 0.72, 1.35); };
  const aim = (st) => fitBox(shotBox(st.cam), claro ? (st.mesa ? [0.06, st.cam.alto || tilt(), 1] : [0, 1.5, 1]) : st.cam === "mesa" ? [0, 0.95, 1] : [0, 1.55, 1]);   // cam.alto: how high the camera looks from (0.4 = almost from the front)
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
    if (claro) { setPlace(current.el, newSt.passo); setStage(newSt); current.ajustado = false; }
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
    const dt = Math.max(0.001, Math.min((time - lastTime) / 1000 || 0.016, 0.1));   // capped, so a pause (another tab) does not make pieces jump; never negative (a frame asked for by hand can carry an older clock)
    lastTime = time;
    const t = time / 1000;
    const step = stepOf(current.el);
    if (step !== current.step) { current.step = step; setState(stateAt(current.id, step)); }
    const st = current.st, since = t - current.t0;
    if (claro && !current.ajustado && since > 0.7) { current.ajustado = true; shot = aim(st); }   // the text has settled: aim again with its real size
    const prefix = current.id + ":";

    // countries: colour and height
    const wanted = {};
    for (const code in st.paises) if (PAISES[code]) wanted[PAISES[code][0]] = cor(st.paises[code]);
    for (const id in tiles) {
      const tl = tiles[id], w = wanted[id] !== undefined ? wanted[id] : st.todos ? cor(st.todos) : undefined;
      tl.y = ease(tl.y, w !== undefined ? (claro ? 0.08 : 0.02) : -0.14, dt, 3);
      if (claro) tl.land.castShadow = tl.y > -0.1;
      tl.color.lerp(colorGoal.setHex(w !== undefined ? w : C.terra), 1 - Math.exp(-dt * 3));
      tl.mat.color.copy(tl.color); tl.m.position.y = tl.y;
    }
    equator.visible = !!st.equador;
    mesa.position.y = ease(mesa.position.y, st.mesa ? 0 : -4, dt, 3); mesa.visible = mesa.position.y > -3.9;
    if (claro) E.chao.position.y = st.mesa ? mesa.position.y : -0.68;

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

    // camera: glide to this build's shot (never a cut), with a slow drift; pieces on the map grow a little in wide shots
    const k = 1 - Math.exp(-dt * 1.9);
    look.lerp(shot.at, k);
    tmp.copy(shot.from); tmp.x += Math.sin(t / 5) * shot.dist * 0.008; tmp.y += Math.cos(t / 6.5) * shot.dist * 0.005;
    eye.lerp(tmp, k);
    camera.position.copy(eye); camera.lookAt(look);
    K = ease(K, st.k || clamp(eye.distanceTo(look) / 34, 0.8, 2.2), dt, 3);   // st.k: a chapter filmed from very close sets the size itself
    renderer.render(scene, camera);

    // country names
    const r = canvas.getBoundingClientRect();
    const project = (v) => { v.project(camera); return v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1 ? [(v.x + 1) / 2 * width, (1 - v.y) / 2 * height] : null; };
    const placed = [];
    for (const sel of [claro ? ".mensagem" : ".cine-corpo > div:not(.palco):not(.falas)", claro ? ".trilho" : ".falas", ".capitulos"]) {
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
      const L0 = claro ? (A.x0 + 1) / 2 * width : 4, L1 = claro ? (A.x1 + 1) / 2 * width : width - 4;
      const fits = (b) => b.x0 >= L0 && b.x1 <= L1 && b.y0 >= top - 4 && b.y1 <= bottom + 4 && placed.every((o) => (o.soft && !strict) || !overlap(b, o));
      for (const pass of [true, false]) {                    // second pass: a note may cover a country's name, never another note
        strict = pass;
        if (best) break;
        if (p) {
          const order = [n.side, "cima", "dir", "esq", "baixo"].filter((s, i, arr) => arr.indexOf(s) === i);
          search: for (const far of [gap, gap + 44, gap + 96, gap + 160].map((v) => v + n.longe)) for (const side of order) for (const slide of [0, -0.3, 0.3, -0.48, 0.48]) {
            const cx = side === "dir" ? p[0] + far + w / 2 : side === "esq" ? p[0] - far - w / 2 : p[0] + slide * w;
            const cy = side === "cima" ? p[1] - far - h / 2 : side === "baixo" ? p[1] + far + h / 2 : p[1] + slide * h;
            const b = { x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2 };
            if (fits(b)) { best = b; break search; }
          }
        } else {                                               // a free corner: stack from the top
          const x = n.em === "@esq" ? L0 + 12 : n.em === "@centro" ? (L0 + L1 - w) / 2 : L1 - w - 12;
          for (let y = top + 6; y < bottom - h; y += 8) { const b = { x0: x, x1: x + w, y0: y, y1: y + h }; if (fits(b)) { best = b; break; } }
        }
      }
      if (!best) { const cx = clamp(p ? p[0] : width / 2, w / 2 + L0 + 2, L1 - w / 2 - 2), cy = clamp(p ? p[1] - gap - h / 2 : top + h, top + h / 2, bottom - h / 2); best = { x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2 }; }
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
    const trocou = setLook(el.classList.contains("claro"));
    ro.disconnect(); ro.observe(palco);
    width = canvas.clientWidth || 1; height = canvas.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height; camera.updateProjectionMatrix();
    setMode();
    setState(stateAt(el.id, current.step), true);
    if (firstEnter || claro || trocou) {                       // no glide between the two looks, nor between the map and the board
      look.copy(shot.at); eye.copy(shot.from); firstEnter = false; mesa.position.y = current.st.mesa ? 0 : -4;
    }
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
