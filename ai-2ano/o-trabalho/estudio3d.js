/* ==========================================================================
   «Estúdio»: the light, more realistic look of the 3D board (22 December 2026).
   Loaded after three.min.js and modelos3d.js, and before mundo3d.js, which calls it once.

   A slide uses it when its <article> has the class "claro". Slides without that
   class keep the dark look, so lessons can be moved over one at a time.

   What is here:
     PALETA   clearer colours for countries and pieces (replaces the table C of mundo3d.js)
     luz()    studio light: a soft light box all around (reflections) and one warm lamp
     materials: varnished wood, lacquer, stone, glass, brass, grass, paper; all the
              textures are drawn by code, so there are no image files to load
     props    the pieces redrawn for this look; a piece that is not here falls back
              to the one in PROPS, in mundo3d.js
     chao     the ground: invisible, it only shows the shadows, so the pieces stand on the page

   Each piece follows the rules of PROPS: it stands on y = 0; userData.h is its height,
   userData.anda = it walks, userData.vive(t, spec, dt) = how it moves by itself,
   userData.ancoras = named points for the notes.
   ========================================================================== */
window.ESTUDIO3D = function (T, renderer, scene) {
  "use strict";
  // pastels for the countries and the pieces; navy only for a few details (the foot of the board, the felt, roofs, the cover of the treaty)
  const PALETA = {
    rio: 0x4f8fb8, mar: 0xd3e4ec, borda: 0xd8c3a2, terra: 0xeee6d6, fronteira: 0xa79c8a, creme: 0xf7f1e4, foco: 0xf0b489, laranja: 0xe9a67f, azul: 0x86aed0,
    ceu: 0x9fcbe0, verde: 0x97bf92, ouro: 0xebcb7c, roxo: 0xb39fd2, vermelho: 0xdc9189, cinza: 0xc6cbce, escuro: 0x9aa3aa, navy: 0x22384c, madeira: 0xb0906c, tampo: 0xe0cba9,
  };
  const cor = (c, fallback = PALETA.foco) => (typeof c === "number" ? c : PALETA[c] !== undefined ? PALETA[c] : fallback);

  /* ---------- Textures drawn by code ---------- */
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };   // always the same "chance", so the picture never changes
  function tex(w, h, draw, repeat, color = true) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    if (repeat) t.repeat.set(...repeat);
    if (color) t.colorSpace = T.SRGBColorSpace;
    return t;
  }
  const speck = (g, w, h, n, tones, size) => { for (let i = 0; i < n; i++) { g.fillStyle = tones[Math.floor(rnd() * tones.length)]; const s = size * (0.4 + rnd()); g.fillRect(rnd() * w, rnd() * h, s, s); } };
  function grain(base, dark, light) {
    return (g, w, h) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) {                          // long veins that wave a little
        const y = rnd() * h, a = 2 + rnd() * 7, f = 1 + Math.floor(rnd() * 2), p = rnd() * 6;
        g.strokeStyle = rnd() < 0.6 ? dark : light; g.globalAlpha = 0.05 + rnd() * 0.16; g.lineWidth = 0.6 + rnd() * 2.4;
        g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x / w * Math.PI * 2 * f + p) * a); g.stroke();
      }
      g.globalAlpha = 1;
    };
  }
  const TEX = {
    carvalho: tex(1024, 512, grain("#d6c8b2", "#a08c70", "#ebe1d0"), [0.14, 0.22]),
    nogueira: tex(512, 512, grain("#a88460", "#6f5038", "#cba985"), [0.6, 0.6]),
    relva: tex(256, 256, (g, w, h) => { g.fillStyle = "#b2c2a2"; g.fillRect(0, 0, w, h); speck(g, w, h, 5200, ["#a6b795", "#bccbae", "#9eb08d", "#c5d2b8"], 3); }, [0.7, 0.7]),
    pedra: tex(256, 256, (g, w, h) => { g.fillStyle = "#efe6d4"; g.fillRect(0, 0, w, h); speck(g, w, h, 2600, ["#e6dbc6", "#f6efe1", "#ded2bb"], 3); }, [1, 1]),
    grao: tex(256, 256, (g, w, h) => { g.fillStyle = "#808080"; g.fillRect(0, 0, w, h); speck(g, w, h, 9000, ["#747474", "#8c8c8c", "#7a7a7a", "#868686"], 2.4); }, [1.6, 1.6], false),
  };

  /* ---------- Materials ---------- */
  const laca = (c, extra) => new T.MeshPhysicalMaterial(Object.assign({ color: cor(c), roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.18, envMapIntensity: 0.75 }, extra));   // painted and varnished wood
  const fosco = (c, extra) => new T.MeshStandardMaterial(Object.assign({ color: cor(c), roughness: 0.85, envMapIntensity: 0.6 }, extra));
  const MAT = {
    carvalho: new T.MeshPhysicalMaterial({ map: TEX.carvalho, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.35, envMapIntensity: 0.6 }),
    nogueira: new T.MeshPhysicalMaterial({ map: TEX.nogueira, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.7 }),
    relva: new T.MeshStandardMaterial({ map: TEX.relva, bumpMap: TEX.grao, bumpScale: 1.2, roughness: 0.95, envMapIntensity: 0.5 }),
    praca: new T.MeshStandardMaterial({ color: 0xe3ebef, roughness: 0.95, envMapIntensity: 0.5 }),
    pedra: new T.MeshStandardMaterial({ map: TEX.pedra, roughness: 0.8, envMapIntensity: 0.6 }),
    prata: new T.MeshPhysicalMaterial({ color: 0xd3dade, metalness: 0.25, roughness: 0.35, clearcoat: 0.6 }), moeda: new T.MeshPhysicalMaterial({ color: 0xe6bd5a, metalness: 0.25, roughness: 0.35, clearcoat: 0.6 }),
    latao: new T.MeshStandardMaterial({ color: 0xe0b356, metalness: 0.6, roughness: 0.34 }),
    ferro: new T.MeshStandardMaterial({ color: 0x3a4148, metalness: 0.7, roughness: 0.45 }),
    cobre: new T.MeshStandardMaterial({ color: 0xb5663a, metalness: 0.9, roughness: 0.35 }),
    vidro: new T.MeshPhysicalMaterial({ color: 0x7fb4d2, metalness: 0.25, roughness: 0.08, clearcoat: 1, envMapIntensity: 1.3 }),
    louca: new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.2, clearcoat: 1 }),
    poste: fosco(0x8a6a4c), telhado: fosco(0xd29478), ardosia: fosco(0x2f475d, { roughness: 0.6 }), cal: fosco(0xfbf6ec), copa: fosco(0x7da377), copa2: fosco(0x93b588),
    feltro: new T.MeshStandardMaterial({ color: 0x2a4258, bumpMap: TEX.grao, bumpScale: 1, roughness: 1, envMapIntensity: 0.4 }),
    papel: fosco(0xfffdf6), lacre: laca(0xc4695c, { roughness: 0.3 }), base: laca("navy"), porta: fosco(0x4a3a2c),
  };
  const brilho = (c, k = 0.9) => new T.MeshStandardMaterial({ color: cor(c), emissive: cor(c), emissiveIntensity: k, roughness: 0.4 });

  /* ---------- Shapes ---------- */
  function mesh(geometry, material, x = 0, y = 0, z = 0) { const m = new T.Mesh(geometry, material); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; }
  const group = (...kids) => { const g = new T.Group(); kids.forEach((k) => g.add(k)); return g; };
  const anchor = (parent, x, y, z) => { const o = new T.Object3D(); o.position.set(x, y, z); parent.add(o); return o; };
  const ease = (v, goal, dt, k = 3) => v + (goal - v) * (1 - Math.exp(-dt * k));
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const boxes = {};
  /** A box with rounded edges: real objects have no perfectly sharp edge, and the edge is what catches the light. It stands on y. */
  function rbox(w, h, d, material, x = 0, y = 0, z = 0, r = 0.04, corner = r) {
    const key = [w, h, d, r, corner].join();
    if (!boxes[key]) {
      const b = Math.min(r, h / 2 - 0.001), hw = w / 2 - b, hd = d / 2 - b, c = Math.max(0.001, Math.min(corner, hw, hd)), s = new T.Shape();
      s.moveTo(-hw + c, -hd); s.lineTo(hw - c, -hd); s.absarc(hw - c, -hd + c, c, -Math.PI / 2, 0); s.lineTo(hw, hd - c); s.absarc(hw - c, hd - c, c, 0, Math.PI / 2);
      s.lineTo(-hw + c, hd); s.absarc(-hw + c, hd - c, c, Math.PI / 2, Math.PI); s.lineTo(-hw, -hd + c); s.absarc(-hw + c, -hd + c, c, Math.PI, Math.PI * 1.5);
      const g = new T.ExtrudeGeometry(s, { depth: Math.max(0.001, h - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: r > 0.05 ? 3 : 2, curveSegments: 6 });
      g.rotateX(-Math.PI / 2); g.translate(0, b, 0);
      boxes[key] = g;
    }
    return mesh(boxes[key], material, x, y, z);
  }
  const cyl = (r, h, m, x, y, z, seg = 24, top) => mesh(new T.CylinderGeometry(top === undefined ? r : top, r, h, seg), m, x, y + h / 2, z);
  const ball = (r, m, x, y, z, seg = 24) => mesh(new T.SphereGeometry(r, seg, Math.round(seg * 0.7)), m, x, y, z);
  /** A turned piece: the outline [[radius, height]…] is smoothed into a curve, as on a lathe. */
  const torno = (outline, seg = 40) => new T.LatheGeometry(new T.SplineCurve(outline.map(([x, y]) => new T.Vector2(x, y))).getPoints(outline.length * 3), seg);
  const PEAO = torno([[0.001, 0], [0.4, 0], [0.45, 0.03], [0.455, 0.1], [0.4, 0.16], [0.36, 0.19], [0.35, 0.24], [0.27, 0.32], [0.19, 0.5], [0.155, 0.7], [0.15, 0.82], [0.2, 0.86], [0.285, 0.885], [0.29, 0.93], [0.2, 0.965], [0.14, 0.985], [0.12, 1.0]], 28);
  const CABECA = new T.SphereGeometry(0.265, 24, 16);
  const pawn = (material, size) => { const g = group(mesh(PEAO, material), mesh(CABECA, material, 0, 1.2, 0)); g.scale.setScalar(size); return g; };
  const roofs = {};
  function telhado(w, h, d, material, x, y, z) {                // a pitched roof
    const key = [w, h, d].join();
    if (!roofs[key]) { const s = new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0), new T.Vector2(0, h)]); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); roofs[key] = g; }
    return mesh(roofs[key], material, x, y, z);
  }
  function casa(x, z, turn = 0, k = 1) {
    const g = group(rbox(0.46, 0.34, 0.36, MAT.cal, 0, 0, 0, 0.015), telhado(0.54, 0.22, 0.42, MAT.telhado, 0, 0.33, 0), rbox(0.09, 0.18, 0.02, MAT.porta, 0, 0, 0.18, 0.005),
      rbox(0.08, 0.08, 0.02, MAT.vidro, -0.14, 0.15, 0.18, 0.005), rbox(0.08, 0.08, 0.02, MAT.vidro, 0.14, 0.15, 0.18, 0.005), rbox(0.07, 0.2, 0.07, MAT.telhado, 0.13, 0.42, -0.05, 0.01));
    g.position.set(x, 0, z); g.rotation.y = turn; g.scale.setScalar(k); return g;
  }
  function arvore(x, z, k = 1) {
    const g = group(cyl(0.03, 0.2, MAT.poste, 0, 0, 0, 8), ball(0.15, MAT.copa, 0, 0.3, 0, 12), ball(0.12, MAT.copa2, 0.08, 0.42, 0.03, 12), ball(0.1, MAT.copa, -0.08, 0.4, -0.04, 12));
    g.position.set(x, 0, z); g.scale.setScalar(k); return g;
  }
  /** A telegraph pole with a cross-arm and two porcelain insulators. along = "x" or "z": the way the line runs. */
  const ALTO = 1.12;                                           // height of the wires
  function poste(x, z, along) {
    const arm = along === "x" ? rbox(0.05, 0.05, 0.36, MAT.poste, 0, 1.0, 0, 0.01) : rbox(0.36, 0.05, 0.05, MAT.poste, 0, 1.0, 0, 0.01);
    const [ax, az] = along === "x" ? [0, 0.14] : [0.14, 0];
    const g = group(cyl(0.045, 1.14, MAT.poste, 0, 0, 0, 10, 0.032), arm, cyl(0.032, 0.07, MAT.louca, ax, 1.05, az, 12, 0.02), cyl(0.032, 0.07, MAT.louca, -ax, 1.05, -az, 12, 0.02));
    g.position.set(x, 0, z); return g;
  }
  /** Two wires between two poles, sagging a little. */
  function fio(x0, z0, x1, z1) {
    const g = group(), len = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / len * 0.14, nz = (x1 - x0) / len * 0.14;
    for (const s of [1, -1]) {
      const c = new T.QuadraticBezierCurve3(new T.Vector3(x0 + nx * s, ALTO, z0 + nz * s), new T.Vector3((x0 + x1) / 2 + nx * s, ALTO - len * 0.07, (z0 + z1) / 2 + nz * s), new T.Vector3(x1 + nx * s, ALTO, z1 + nz * s));
      g.add(mesh(new T.TubeGeometry(c, 14, 0.013, 6, false), MAT.cobre));
    }
    return g;
  }

  /* ---------- Things that several pieces use ---------- */
  const VINTE = ["creme", "vermelho", null, "ceu", "ouro", "verde", "roxo", null, "foco", "navy", "azul", "creme", null, "vermelho", "ouro", "roxo", "ceu", null, "foco", "verde"].map((c) => c || "azul");   // the colours of the twenty delegates
  /** A piece of land seen from above: a rounded shape with a coast that is never quite straight. */
  function terra(w, d, h, material, y, k) {
    const pts = [], N = 26; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), sq = 1 / Math.pow(Math.pow(Math.abs(c), 5) + Math.pow(Math.abs(s), 5), 0.2), j = 1 - 0.045 * (1 + Math.sin(i * 2.3 + k * 1.7) * 0.6 + Math.sin(i * 4.1 + k) * 0.4); pts.push(new T.Vector2(c * sq * w / 2 * j, s * sq * d / 2 * j)); }
    const e = new T.ExtrudeGeometry(new T.Shape(new T.SplineCurve([...pts, pts[0]]).getPoints(130)), { depth: h - 0.04, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.03, bevelSegments: 2 }); e.rotateX(-Math.PI / 2); e.translate(0, 0.02, 0);
    return mesh(e, material, 0, y, 0);
  }
  /** A flat sign with words. o: x, y, z, fundo (null = transparent), tinta, largo (spaced capitals), calendario (days under the title). */
  function placa(lines, w, h, o = {}) {
    const H = 256, W = Math.min(2048, Math.round(H * w / h)), t = tex(W, H, (c) => {
      if (o.fundo) { c.fillStyle = o.fundo; c.fillRect(0, 0, W, H); }
      c.fillStyle = o.tinta || "#22384c"; c.textAlign = "center"; c.textBaseline = "middle";
      const top = o.calendario ? H * 0.2 : H * 0.53; let size = o.calendario ? 62 : lines.length > 1 ? 92 : 190;
      const font = () => { c.font = `700 ${size}px Georgia, "Times New Roman", serif`; }; font(); if (o.largo && "letterSpacing" in c) c.letterSpacing = "8px";
      while (Math.max(...lines.map((l) => c.measureText(l).width)) > W * 0.92) { size -= 4; font(); }
      lines.forEach((l, i) => c.fillText(l, W / 2, top + (i - (lines.length - 1) / 2) * size * 1.15));
      if (o.calendario) for (let i = 0; i < 18; i++) { c.fillStyle = i % 7 === 3 ? "#dc9189" : "#cfd8de"; c.fillRect(W * 0.1 + (i % 6) * W * 0.137, H * 0.4 + Math.floor(i / 6) * H * 0.19, W * 0.105, H * 0.14); }
    });
    const m = mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: 0.8, envMapIntensity: 0.5, transparent: !o.fundo }), o.x || 0, o.y || 0, o.z || 0); m.castShadow = false; return m;
  }
  /** A flag that waves; it stands on its pole. */
  function bandeira(c, k, alto) {
    const cloth = mesh(new T.PlaneGeometry(0.46 * k, 0.3 * k, 10, 1), new T.MeshStandardMaterial({ color: cor(c), roughness: 0.8, side: T.DoubleSide, envMapIntensity: 0.6 }), 0.24 * k, alto - 0.16 * k, 0), P = cloth.geometry.attributes.position;
    const g = group(cyl(0.016, alto, MAT.latao, 0, 0, 0, 8), ball(0.03, MAT.latao, 0, alto, 0, 10), cloth);
    g.userData = { vive(t) { for (let i = 0; i < P.count; i++) P.setZ(i, Math.sin(P.getX(i) * 11 - t * 5) * 0.03 * k * (P.getX(i) / k + 0.23) * 2); P.needsUpdate = true; } }; return g;
  }
  function delegado(c) { const m = laca(c), f = bandeira(c, 0.95, 1.32); f.position.set(0.3, 0, -0.06); const g = group(pawn(m, 0.62), f); g.userData = { h: 1.35, vive: f.userData.vive }; return g; }
  /** A telegram: big enough to be read from the back of the room. c: the colour of the State that wrote it. */
  function telegrama(c) {
    const t = tex(512, 320, (k, w, h) => { k.fillStyle = "#fffdf4"; k.fillRect(0, 0, w, h); k.fillStyle = c; k.fillRect(0, 0, w, 86); k.fillStyle = "#22384c"; k.font = "700 58px Georgia, serif"; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText("TELEGRAMA", w / 2, 47);
      for (let y = 0; y < 3; y++) { let x = 44; for (let i = 0; x < w - 80; i++) { const long = (i * 3 + y * 2) % 4 < 2; k.fillRect(x, 132 + y * 58, long ? 54 : 18, 18); x += (long ? 54 : 18) + 22; } } });
    const face = new T.MeshStandardMaterial({ map: t, roughness: 0.85, envMapIntensity: 0.5 }), g = group(rbox(0.86, 0.54, 0.03, MAT.papel, 0, -0.27, 0, 0.008)), a = mesh(new T.PlaneGeometry(0.84, 0.52), face, 0, 0, 0.017); a.castShadow = false; g.add(a); return g;
  }
  /** The little sign in front of a machine. */
  function etiqueta(word, z) { const g = group(rbox(1.0, 0.28, 0.05, MAT.nogueira, 0, 0, 0, 0.015), placa([word], 0.94, 0.23, { y: 0.14, z: 0.03, fundo: "#fffdf6" })); g.position.set(0, 0, z); g.rotation.x = -0.3; return g; }
  function morse() {
    const fita = tex(512, 64, (c, w, h) => { c.fillStyle = "#fffdf4"; c.fillRect(0, 0, w, h); c.fillStyle = "#22384c"; [[10, 60], [90, 18], [130, 18], [190, 60], [280, 60], [360, 18], [400, 60], [480, 18]].forEach(([x, l]) => c.fillRect(x, 22, l, 20)); }, [1, 1]);
    const strip = mesh(new T.PlaneGeometry(1.0, 0.17), new T.MeshStandardMaterial({ map: fita, roughness: 0.9, side: T.DoubleSide, envMapIntensity: 0.5 }), -0.72, 0.52, 0.2); strip.rotation.x = -0.5;
    const reel = group(mesh(new T.CylinderGeometry(0.4, 0.4, 0.12, 40), MAT.papel), mesh(new T.TorusGeometry(0.42, 0.03, 10, 40), MAT.latao), mesh(new T.CylinderGeometry(0.09, 0.09, 0.2, 20), MAT.latao)); reel.children[0].rotation.x = reel.children[2].rotation.x = Math.PI / 2; for (let i = 0; i < 3; i++) { const s = rbox(0.05, 0.76, 0.02, MAT.latao, 0, -0.38, 0.07, 0.006), q = group(s); q.rotation.z = i * Math.PI / 3; reel.add(q); } reel.position.set(0.1, 1.05, 0);
    const lever = group(rbox(0.62, 0.05, 0.08, MAT.latao, -0.06, 0, 0, 0.012), cyl(0.1, 0.07, MAT.ferro, 0.24, 0.03, 0, 20)); lever.position.set(0.5, 0.3, 0.26);
    const g = group(rbox(1.9, 0.16, 0.86, MAT.nogueira, -0.05, 0, 0, 0.03), rbox(0.62, 0.42, 0.34, MAT.latao, 0.02, 0.16, -0.12, 0.03), rbox(0.08, 0.5, 0.08, MAT.latao, 0.1, 0.55, -0.1, 0.01), cyl(0.12, 0.05, MAT.cobre, -0.1, 0.35, 0.06, 20), rbox(0.1, 0.16, 0.12, MAT.latao, 0.44, 0.15, 0.26, 0.01), strip, reel, lever); g.children[3].rotation.x = Math.PI / 2;
    g.userData = { h: 1.5, vive(t) { const on = Math.sin(t * 9) + Math.sin(t * 5.3) > 0.4; lever.rotation.z = on ? -0.12 : 0.05; reel.rotation.z = -t * 0.8; fita.offset.x = -t * 0.12 % 1; } }; return g;
  }
  function tratado(p) {
    const w = 640, h = 800, page = (draw) => new T.MeshStandardMaterial({ map: tex(w, h, (c) => { c.fillStyle = "#fffaf0"; c.fillRect(0, 0, w, h); c.fillStyle = "#22384c"; c.textAlign = "center"; c.textBaseline = "middle"; draw(c); }), roughness: 0.9, envMapIntensity: 0.5 });
    const left = page((c) => {
      c.font = "700 84px Georgia, serif"; c.fillText("TRATADO", w / 2, 86); c.fillRect(w / 2 - 90, 142, 180, 6);
      [["1", "o mesmo", "aparelho"], ["2", "as mesmas", "regras"], ["3", "preços", "combinados"]].forEach(([n, a, b], i) => { const y = 262 + i * 196; c.fillStyle = ["#86aed0", "#97bf92", "#ebcb7c"][i]; c.beginPath(); c.arc(98, y, 58, 0, 7); c.fill(); c.fillStyle = "#22384c"; c.textAlign = "center"; c.font = "700 74px Georgia, serif"; c.fillText(n, 98, y + 4); c.textAlign = "left"; c.font = "700 66px Georgia, serif"; c.fillText(a, 184, y - 36); c.fillText(b, 184, y + 38); });
    }), right = page((c) => { c.font = "700 54px Georgia, serif"; c.fillText("assinam", w / 2, 74); c.fillStyle = "#c9c0b0"; for (let i = 0; i < 20; i++) c.fillRect(48 + (i % 4) * 142, 236 + Math.floor(i / 4) * 128, 112, 5); });
    const leaf = (m, x) => { const o = mesh(new T.PlaneGeometry(1.04, 1.3), m, x, 0.075, 0); o.rotation.x = -Math.PI / 2; o.castShadow = false; return o; };
    const b = group(rbox(2.28, 0.05, 1.44, MAT.base, 0, 0, 0, 0.02), rbox(1.07, 0.05, 1.34, MAT.papel, -0.545, 0.022, 0, 0.012), rbox(1.07, 0.05, 1.34, MAT.papel, 0.545, 0.022, 0, 0.012), leaf(left, -0.545), leaf(right, 0.545));
    const seals = []; for (let i = 0; i < 20; i++) { const s = cyl(0.066, 0.028, laca(VINTE[i] === "creme" ? "cinza" : VINTE[i]), 0.2 + (i % 4) * 0.23, 0.072, -0.35 + Math.floor(i / 4) * 0.208, 24); b.add(s); seals.push(s); }
    b.rotation.x = 0.5; b.position.y = 0.36; const g = group(b); if (!p.pequeno) g.add(rbox(1.7, 0.36, 0.5, MAT.nogueira, 0, 0, -0.2, 0.03)); let age = 0, last = -9;
    g.userData = { h: 0.95, ancoras: { regras: anchor(b, -0.6, 0.1, -0.62), selos: anchor(b, 0.7, 0.05, 0.72) }, vive(t, s, dt) { if (t - last > 1) age = 0; last = t; age += dt; seals.forEach((o, i) => { const k = clamp((age - 1.6 - i * 0.16) * 4); o.visible = k > 0; o.position.y = 0.072 + (1 - k) * 0.35; }); } };
    return g;
  }

  /* ======================================================================
     The pieces
     ====================================================================== */
  const props = {
    peao(p) { const m = laca(p.cor), g = group(pawn(m, 0.62)); g.userData = { h: 0.98, anda: true, mat: m }; return g; },
    pessoas(p) {
      const m = laca(p.cor || "creme"), g = group(), n = p.n || 5, cols = p.colunas || Math.ceil(Math.sqrt(n));
      for (let i = 0; i < n; i++) { const q = pawn(m, 0.36); q.position.set((i % cols - (cols - 1) / 2) * 0.44, 0, (Math.floor(i / cols) - (Math.ceil(n / cols) - 1) / 2) * 0.42); g.add(q); }
      g.userData = { h: 0.6, anda: true, mat: m }; return g;
    },
    /** Someone who speaks for a State: a pawn with the flag of its colour. */
    delegado(p) { const g = delegado(p.cor); g.userData.anda = true; return g; },
    /** A State: a piece of land with an irregular coast; the earth under the grass has the colour of the State. w, d: its size; casas: false leaves the land free. */
    estado(p) {
      const w = p.w || 5.2, d = p.d || 4.8, g = group(terra(w, d, 0.16, laca(p.cor), 0, p.semente || 1), terra(w - 0.1, d - 0.1, 0.12, MAT.relva, 0.16, p.semente || 1));
      if (p.casas !== false) { const s = p.lado || 1, land = group(casa(-s * (w / 2 - 0.85), -d / 2 + 0.75, 0.1), arvore(-s * (w / 2 - 1.45), -d / 2 + 0.55, 1.1), arvore(-s * (w / 2 - 0.5), -d / 2 + 1.3, 0.9)); land.position.y = 0.28; g.add(land); }
      g.userData = { h: 0.4 }; return g;
    },
    /** The telegraph of Morse: a key that taps, and a reel of paper that comes out with dots and dashes. */
    morse(p) { const g = morse(); if (p.nome) g.add(etiqueta(p.nome, 0.46)); return g; },
    /** A dial telegraph: the needle stops at one letter after another. It cannot talk to the one of Morse. */
    mostrador() {
      const face = tex(512, 512, (c, w) => {
        c.fillStyle = "#fffdf6"; c.fillRect(0, 0, w, w); c.translate(w / 2, w / 2); c.fillStyle = "#22384c"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = "700 50px Georgia, serif";
        const L = "ABCDEFGHIJKLMNOPQRST"; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; c.fillText(L[i], Math.sin(a) * 200, -Math.cos(a) * 200); }
        c.lineWidth = 5; c.strokeStyle = "#c9a45a"; c.beginPath(); c.arc(0, 0, 160, 0, 7); c.stroke();
      });
      const g = group(rbox(1.35, 0.14, 1.0, MAT.nogueira, 0, 0, 0.1, 0.03), etiqueta("APARELHO", 0.62)), head = group(rbox(1.2, 1.25, 0.34, MAT.nogueira, 0, 0, 0, 0.05));
      const rim = mesh(new T.TorusGeometry(0.52, 0.045, 12, 48), MAT.latao, 0, 0.64, 0.18), disc = mesh(new T.CircleGeometry(0.52, 48), new T.MeshStandardMaterial({ map: face, roughness: 0.7, envMapIntensity: 0.5 }), 0, 0.64, 0.182); disc.castShadow = false;
      const hand = group(rbox(0.045, 0.34, 0.025, MAT.lacre, 0, 0, 0, 0.008)); hand.position.set(0, 0.64, 0.2);
      head.add(rim, disc, hand, cyl(0.05, 0.05, MAT.latao, 0, 0.6, 0.2, 16)); head.position.set(0, 0.12, -0.12); head.rotation.x = -0.24; g.add(head);
      const stops = [3, 14, 8, 18, 0, 11, 5]; let at = 0;
      g.userData = { h: 1.45, vive(t, p, dt) { const goal = -stops[Math.floor(t / 0.8) % stops.length] / 20 * Math.PI * 2; at = ease(at, goal, dt, 9); hand.rotation.z = at; } };
      return g;
    },
    /** The rules of one State: a book on a stand. grosso = how thick it is. */
    regras(p) {
      const k = p.grosso || 0.16, b = group(rbox(0.86, 1.08, k, laca(p.cor), 0, 0, 0, 0.02), rbox(0.8, 1.02, k - 0.05, MAT.papel, 0.05, 0.03, 0, 0.005), placa(["REGRAS"], 0.7, 0.24, { y: 0.62, z: k / 2 + 0.006, fundo: "#fffdf6", tinta: "#22384c" }), rbox(0.5, 0.02, 0.006, MAT.papel, 0, 0.36, k / 2, 0.002), rbox(0.36, 0.02, 0.006, MAT.papel, 0, 0.27, k / 2, 0.002));
      b.rotation.x = -0.42; b.position.set(0, 0.1, 0); const g = group(b, rbox(0.96, 0.1, 0.34, MAT.nogueira, 0, 0, 0.02, 0.02), rbox(0.08, 0.8, 0.08, MAT.nogueira, 0, 0, -0.46, 0.01)); g.userData = { h: 1.15 }; return g;
    },
    /** What a telegram costs in one State: a price tag and a pile of its own coins. */
    precos(p) {
      const g = group(), m = p.prata ? MAT.prata : MAT.moeda, r = p.prata ? 0.3 : 0.22;
      for (let i = 0; i < (p.n || 6); i++) g.add(cyl(r, 0.085, m, -0.3 + ((i * 7) % 3 - 1) * 0.02, i * 0.092, 0.05, 32));
      if (!p.prata) for (let i = 0; i < 3; i++) g.add(cyl(r, 0.085, m, -0.66, i * 0.092, 0.28, 32));
      const tag = group(rbox(0.86, 0.5, 0.05, laca(p.cor), 0, 0, 0, 0.02), placa(["PREÇO"], 0.74, 0.36, { y: 0.25, z: 0.03, fundo: "#fffdf6", tinta: "#22384c" })); tag.position.set(0.42, 0.18, 0); tag.rotation.x = -0.25;
      g.add(tag, rbox(0.06, 0.24, 0.06, MAT.nogueira, 0.42, 0, -0.04, 0.01)); g.userData = { h: 0.75 }; return g;
    },
    /** The border: a closed barrier, and an empty space between the two last poles, where the wire stops. */
    fronteira() {
      const g = group(rbox(1.5, 0.06, 5.0, MAT.pedra, 0, 0, 0, 0.02)), red = laca(0xd98379), white = laca(0xffffff);
      for (const [z0, z1] of [[-2.4, -0.1], [1.15, 2.4]]) {
        const n = Math.round((z1 - z0) / 0.32), s = (z1 - z0) / n;
        for (const y of [0.34, 0.62]) for (let i = 0; i < n; i++) g.add(rbox(0.16, 0.15, s, i % 2 ? red : white, 0, y, z0 + (i + 0.5) * s, 0.02));
        for (const z of [z0, z1]) g.add(cyl(0.07, 0.86, MAT.ferro, 0, 0.04, z, 14), ball(0.085, MAT.latao, 0, 0.93, z, 14));
      }
      g.userData = { h: 0.9, ancoras: { meio: anchor(g, 0, 0.9, -1.2) } }; return g;
    },
    /** What happened to a telegram before 1865: it came by wire as far as the border, a clerk copied it by hand, gave the copy to
        the clerk of the other State, and it was sent again. ax = where the two machines stand. */
    correio(p) {
      const g = group(), ax = p.ax || 4.5, L = 1.35, z = -0.35, up = 0.3;
      for (const s of [-1, 1]) {
        const a = poste(s * L, z, "x"), b = poste(s * (ax - 1.3), z, "x"); a.position.y = b.position.y = up; const w = fio(s * L, z, s * (ax - 1.3), z); w.position.y = up; g.add(a, b, w);
        const k = group(rbox(0.56, 0.05, 0.5, MAT.nogueira, 0, 0.42, 0, 0.012)); for (const u of [-0.22, 0.22]) for (const v of [-0.19, 0.19]) k.add(cyl(0.022, 0.42, MAT.nogueira, u, 0, v, 8)); k.position.set(s * 0.44, 0.06, 0.5); g.add(k);
      }
      const c1 = pawn(laca("navy"), 0.52), c2 = pawn(laca("creme"), 0.52), a = telegrama("#86aed0"), b = telegrama("#e9a67f"), pen = cyl(0.014, 0.26, MAT.ferro, 0, 0, 0, 8, 0.005);
      c1.position.set(-0.46, 0.06, 1.05); c2.position.set(0.46, 0.06, 1.05); g.add(c1, c2, a, b, pen);
      const H = up + ALTO + 0.02, desk = 0.56, S = (u, x0, x1) => clamp((u - x0) / (x1 - x0)), soft = (k) => k * k * (3 - 2 * k), mix = (x, y, k) => x + (y - x) * k;
      const put = (o, x, y, zz, flat, k = 1) => { o.position.set(x, y, zz); o.rotation.x = -flat * 1.25; o.scale.setScalar(Math.max(0.001, k)); };
      g.userData = { h: 1, ancoras: { copia: anchor(g, 0, 0.75, 0.6), fio: anchor(g, -L, H, z), espaco: anchor(g, 0, H, z) }, vive(t) {
        const u = t % 11, x0 = ax - 1.3;
        // 0-2.6 along the first wire; stops, trembles; 3.2-3.8 comes down to the desk; 3.8-6 is copied; 6-7 the copy crosses; 7.4-10.4 along the second wire
        const go = soft(S(u, 0, 2.4)), down = soft(S(u, 3.2, 3.9)); a.visible = u < 10.6;
        put(a, mix(mix(-x0, -L, go), -0.44, down), mix(H, desk, down) + (u > 2.4 && u < 3.2 ? Math.sin(t * 40) * 0.015 : 0), mix(z + 0.05, 0.5, down), down, mix(1, 0.62, down) * Math.min(S(u, 0, 0.4) + 0.001, 1 - S(u, 6.4, 7)));
        const born = S(u, 4, 5.8), cross = soft(S(u, 6, 7)), rise = soft(S(u, 7.2, 7.8)), run = soft(S(u, 7.8, 10.2)); b.visible = u > 4;
        put(b, mix(mix(mix(-0.3, 0.44, cross), L, rise), x0, run), mix(desk + 0.03 + Math.sin(cross * Math.PI) * 0.65, H, rise), mix(0.56, z + 0.05, rise), 1 - rise, mix(0.62, 1, rise) * Math.min(born, 1 - S(u, 10.2, 10.6)));
        pen.visible = u > 4 && u < 5.9; pen.position.set(-0.2 + Math.sin(t * 13) * 0.1, desk + 0.05, 0.6 + Math.cos(t * 3) * 0.05); pen.rotation.z = -0.5;
        c1.position.y = 0.06 + (u > 4 && u < 5.9 ? Math.abs(Math.sin(t * 9)) * 0.03 : 0); c2.position.y = 0.06 + (u > 6.6 && u < 7.4 ? Math.abs(Math.sin(t * 8)) * 0.1 : 0);
      } };
      return g;
    },
    /** A round table has no head: twenty delegates of the same height, each with a flag. The four seats on the diagonals stay free for the States of the story. */
    conferencia() {
      const g = group(mesh(torno([[0.001, 0.62], [1.1, 0.62], [1.22, 0.63], [1.27, 0.66], [1.27, 0.71], [1.22, 0.74], [1.12, 0.745], [0.001, 0.745]], 64), MAT.nogueira), cyl(1.08, 0.012, MAT.feltro, 0, 0.742, 0, 64),
        mesh(torno([[0.62, 0], [0.6, 0.05], [0.34, 0.1], [0.16, 0.2], [0.14, 0.4], [0.24, 0.55], [0.4, 0.63]], 32), MAT.nogueira));
      const seats = [];
      for (let i = 0; i < 20; i++) {
        const a = (9 + i * 18) * Math.PI / 180;
        g.add(rbox(0.17, 0.008, 0.12, MAT.papel, Math.cos(a) * 0.92, 0.755, Math.sin(a) * 0.92, 0.002));
        if (i % 5 === 2) continue;
        const q = delegado(VINTE[i]), h = group(q); q.scale.setScalar(0.71); h.position.set(Math.cos(a) * 1.76, 0, Math.sin(a) * 1.76); g.add(h); seats.push({ q: h, s: 0, i, viveBandeira: q.userData.vive });
      }
      let age = 0;
      g.userData = { h: 1.2, vive(t, p, dt) { age += dt; seats.forEach((o) => { o.s = ease(o.s, age > 0.8 + o.i * 0.08 ? 1 : 0, dt, 5); o.q.scale.setScalar(Math.max(0.001, o.s)); o.viveBandeira(t + o.i); }); } };
      return g;
    },
    /** Paris: the Arc de Triomphe (finished in 1836; the Eiffel Tower did not exist yet in 1865). */
    arco() {
      const face = (w, h, aw, ah, d, m) => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-aw / 2, 0); s.lineTo(-aw / 2, ah - aw / 2); s.absarc(0, ah - aw / 2, aw / 2, Math.PI, 0, true); s.lineTo(aw / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath(); const e = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 24 }); e.translate(0, 0, -d / 2); return mesh(e, m); };
      const g = group(face(2.3, 1.75, 0.82, 1.4, 1.1, MAT.pedra), rbox(2.46, 0.09, 1.26, MAT.cal, 0, 1.72, 0, 0.02), rbox(2.26, 0.4, 1.08, MAT.pedra, 0, 1.8, 0, 0.02), rbox(2.44, 0.08, 1.22, MAT.pedra, 0, 2.18, 0, 0.02), rbox(2.6, 0.08, 1.4, MAT.cal, 0, 0, 0, 0.02));
      for (const s of [-1, 1]) { g.add(rbox(0.44, 0.7, 0.07, MAT.cal, s * 0.77, 0.2, 0.56, 0.03), rbox(0.5, 0.05, 0.1, MAT.cal, s * 0.77, 0.95, 0.56, 0.01), rbox(0.42, 0.26, 0.05, MAT.cal, s * 0.77, 1.2, 0.56, 0.02), rbox(0.06, 1.15, 0.05, MAT.cal, s * 0.44, 0.1, 0.56, 0.01)); }
      for (let i = 0; i < 9; i++) g.add(cyl(0.075, 0.03, MAT.cal, -0.96 + i * 0.24, 0, 0, 16)); g.children.slice(-9).forEach((c) => { c.rotation.x = Math.PI / 2; c.position.y = 2.0; c.position.z = 0.55; });
      g.userData = { h: 2.3 }; return g;
    },
    /** The treaty. On the left page, one answer for each problem of the first scene; on the right, the twenty seals, one after another. */
    tratado(p) { return tratado(p); },
    /** The headquarters with the front open, as a doll's house: clerks at work downstairs, a meeting upstairs. */
    sedeaberta() {
      const W = 4.8, D = 1.9, F = 1.3, g = group(rbox(W + 0.6, 0.16, D + 1.0, MAT.pedra, 0, 0, 0.16, 0.03), rbox(W + 0.3, 0.3, D + 0.12, MAT.pedra, 0, 0.14, 0, 0.03));
      const wall = fosco(0xf3e7d3), wall2 = fosco(0xdfe9ee), floor = MAT.carvalho, B = 0.42;
      [wall, wall2].forEach((m, i) => { const y = B + i * (F + 0.1); g.add(rbox(W, 0.08, D, floor, 0, y, 0, 0.01), rbox(W, F, 0.08, m, 0, y + 0.08, -D / 2, 0.01), rbox(0.1, F, D, MAT.pedra, -W / 2, y + 0.08, 0, 0.01), rbox(0.1, F, D, MAT.pedra, W / 2, y + 0.08, 0, 0.01)); });
      const top = B + 2 * (F + 0.1); g.add(rbox(W + 0.24, 0.42, D + 0.22, MAT.pedra, 0, top, 0, 0.03));
      g.add(placa(["UNIÃO TELEGRÁFICA INTERNACIONAL"], W, 0.36, { y: top + 0.21, z: D / 2 + 0.12, fundo: "#22384c", tinta: "#f6f3ec", largo: true }));
      const roof = mesh(new T.CylinderGeometry(0.72, 1, 0.34, 4, 1), MAT.ardosia, 0, top + 0.58, 0); roof.rotation.y = Math.PI / 4; const rg = group(roof); rg.scale.set((W + 0.1) / 1.414, 1, (D + 0.1) / 1.414); g.add(rg);
      for (const [word, y] of [["FUNCIONÁRIOS", B - 0.01], ["REUNIÕES", B + F + 0.08]]) g.add(rbox(W + 0.1, 0.26, 0.06, MAT.cal, 0, y - 0.1, D / 2 + 0.03, 0.01), placa([word], 1.7, 0.23, { y: y + 0.03, z: D / 2 + 0.065, tinta: "#22384c", fundo: "#f8f3e9", largo: true }));
      const flag = bandeira(0xe9a67f, 0.8, 1.1); flag.position.set(0, top + 0.74, 0); g.add(flag);
      // downstairs: four clerks, desks, shelves of files
      const y1 = B + 0.08, clerks = [], ledgers = [0xb4695c, 0x86aed0, 0xebcb7c, 0x97bf92, 0x22384c];
      for (let i = 0; i < 3; i++) {
        const x = -1.55 + i * 1.4, k = group(rbox(0.86, 0.05, 0.42, MAT.nogueira, 0, 0.4, 0, 0.012), rbox(0.05, 0.4, 0.38, MAT.nogueira, -0.36, 0, 0, 0.01), rbox(0.05, 0.4, 0.38, MAT.nogueira, 0.36, 0, 0, 0.01), rbox(0.26, 0.012, 0.18, MAT.papel, -0.1, 0.45, 0.04, 0.003), rbox(0.24, 0.1, 0.18, MAT.papel, 0.24, 0.45, -0.04, 0.01), cyl(0.05, 0.02, MAT.latao, -0.32, 0.45, -0.08, 12), cyl(0.012, 0.2, MAT.latao, -0.32, 0.45, -0.08, 8), ball(0.06, brilho(0xffe2a8, 0.6), -0.32, 0.68, -0.08, 14));
        k.position.set(x, y1, 0.3); g.add(k); const q = pawn(laca("creme"), 0.56); q.position.set(x, y1, -0.12); g.add(q); clerks.push(q);
      }
      for (const x of [-1.6, -0.2, 1.2]) for (let r = 0; r < 2; r++) { g.add(rbox(1.1, 0.03, 0.18, MAT.nogueira, x, y1 + 0.62 + r * 0.3, -D / 2 + 0.14, 0.005)); for (let i = 0; i < 9; i++) g.add(rbox(0.08, 0.2 + ((i * 5 + r) % 3) * 0.02, 0.13, fosco(ledgers[(i + r * 2 + Math.round(x)) % 5 < 0 ? 0 : (i + r * 2 + Math.round(Math.abs(x))) % 5]), x - 0.45 + i * 0.112, y1 + 0.65 + r * 0.3, -D / 2 + 0.14, 0.004)); }
      const runner = pawn(laca("creme"), 0.56), load = rbox(0.26, 0.03, 0.2, MAT.papel, 0, 0.62, 0.16, 0.004); const rr = group(runner, load); g.add(rr);
      // upstairs: the meeting, a calendar and a clock
      const y2 = B + F + 0.18, mt = mesh(new T.CylinderGeometry(0.5, 0.5, 0.06, 48), MAT.nogueira, 0, y2 + 0.42, 0.05); mt.scale.x = 2.6; g.add(mt, rbox(0.9, 0.4, 0.2, MAT.nogueira, 0, y2, 0.05, 0.02));
      const reps = []; for (let i = 0; i < 9; i++) { const u = (i / 8) * Math.PI, q = pawn(laca(VINTE[(i * 3) % 20]), 0.52); q.position.set(-Math.cos(u) * 1.62, y2, 0.08 - Math.sin(u) * 0.62); g.add(q); reps.push(q); g.add(rbox(0.16, 0.008, 0.12, MAT.papel, -Math.cos(u) * 1.1, y2 + 0.455, 0.05 - Math.sin(u) * 0.33, 0.002)); }
      g.add(placa(["REUNIÃO"], 0.74, 0.62, { x: -1.55, y: y2 + 0.88, z: -D / 2 + 0.05, fundo: "#fffdf6", tinta: "#22384c", calendario: true }));
      const clock = group(mesh(new T.CircleGeometry(0.22, 32), MAT.papel), mesh(new T.TorusGeometry(0.22, 0.03, 10, 32), MAT.latao)), h1 = group(rbox(0.022, 0.16, 0.01, MAT.ferro, 0, 0, 0.01, 0.002)), h2 = group(rbox(0.026, 0.11, 0.01, MAT.ferro, 0, 0, 0.012, 0.002)); clock.add(h1, h2); clock.position.set(1.55, y2 + 0.92, -D / 2 + 0.06); g.add(clock);
      g.userData = { h: top + 1.0, ancoras: { porta: anchor(g, 0, top + 0.42, D / 2 + 0.1), parede: anchor(g, -W / 2, y2 + 0.5, D / 2) }, vive(t) {
        flag.userData.vive(t); h1.rotation.z = -t * 0.9; h2.rotation.z = -t * 0.075;
        clerks.forEach((q, i) => { q.rotation.x = Math.max(0, Math.sin(t * 2.2 + i * 2)) * 0.12; }); reps.forEach((q, i) => { q.position.y = y2 + (Math.floor(t / 1.6) % 9 === i ? Math.abs(Math.sin(t * 6)) * 0.07 : 0); });
        const u = (t * 0.12) % 1, x = u < 0.5 ? -2.05 + u * 2 * 4.1 : 2.05 - (u - 0.5) * 2 * 4.1; rr.position.set(x, y1 + Math.abs(Math.sin(t * 7)) * 0.03, 0.72);
      } };
      return g;
    },
    /** After the treaty: one wire from State to State, the same machine at both ends, and telegrams that no longer stop. a, b: the two ends [x, z]. */
    linha(p) {
      const g = group(), [a, b] = [p.a, p.b], up = 0.3, n = 3, len = b[0] - a[0], tg = [0, 1].map(() => { const o = telegrama("#f0b489"); g.add(o); return o; });
      for (let i = 0; i <= n; i++) { const q = poste(a[0] + len * i / n, a[1], "x"); q.position.y = i && i < n ? 0.12 : up; g.add(q); if (i) { const w = fio(a[0] + len * (i - 1) / n, a[1], a[0] + len * i / n, a[1]); w.position.y = up - 0.06; g.add(w); } }
      g.userData = { h: 1.5, ancoras: { fio: anchor(g, a[0] + len * 0.5, up + ALTO, a[1]) }, vive(t) { tg.forEach((o, i) => { const u = (t * 0.16 + i / 2) % 1; o.position.set(a[0] + len * u, up + ALTO, a[1] + 0.05); o.scale.setScalar(Math.max(0.001, 0.92 * clamp(Math.min(u, 1 - u) * 14))); }); } };
      return g;
    },
    /** The ground that belongs to the organisation: whoever stands on it is a member. */
    recinto(p) { const [w, d] = p.t2 || [11.6, 8.8], o = mesh(new T.CylinderGeometry(1, 1.012, 0.06, 96), MAT.praca, 0, 0.03, 0), g = group(o); o.scale.set(w / 2, 1, d / 2); o.castShadow = false; g.userData = { h: 0.3 }; return g; },
    /** Joining is voluntary: a gate that is always open, and the treaty on a stand before it. Two States read it, sign and go in; a third
        reads it and stays outside. The gate is at [x, z], turned to the right and to the front. */
    adesao(p) {
      const g = group(), [gx, gz] = p.porta, n = [0.7071, 0.7071], q = [0.7071, -0.7071], at = (a, b) => [gx + n[0] * a + q[0] * b, gz + n[1] * a + q[1] * b];
      const gate = group(rbox(0.3, 1.75, 0.3, MAT.pedra, -0.98, 0, 0, 0.03), rbox(0.3, 1.75, 0.3, MAT.pedra, 0.98, 0, 0, 0.03), rbox(2.5, 0.44, 0.36, MAT.base, 0, 1.75, 0, 0.03), placa(["ENTRADA LIVRE"], 2.3, 0.36, { y: 1.97, z: 0.19, fundo: "#22384c", tinta: "#f6f3ec", largo: true }));
      for (const s of [-1, 1]) { gate.add(ball(0.15, MAT.latao, s * 0.98, 2.32, 0, 20)); const leaf = group(); for (let i = 0; i < 5; i++) leaf.add(cyl(0.022, 1.15, MAT.latao, 0, 0.06, -0.12 - i * 0.16, 10)); for (const y of [0.2, 1.05]) leaf.add(rbox(0.035, 0.04, 0.78, MAT.latao, 0, y, -0.44, 0.008)); leaf.position.set(s * 0.82, 0, -0.1); leaf.rotation.y = -s * 0.25; gate.add(leaf); }
      gate.position.set(gx, 0.06, gz); gate.rotation.y = Math.PI / 4; g.add(gate);
      const stand = group(rbox(0.7, 0.08, 0.5, MAT.nogueira, 0, 0, 0, 0.02), rbox(0.14, 0.62, 0.14, MAT.nogueira, 0, 0.05, 0, 0.02)), book = tratado({ pequeno: true }); book.scale.setScalar(0.5); book.position.set(0, 0.62, 0); stand.add(book);
      const [sx, sz] = at(2.15, 1.0); stand.position.set(sx, 0, sz); stand.rotation.y = 0.35; g.add(stand);
      const [lx, lz] = at(2.3, 0.05), [ix, iz] = p.via, far = [gx + 5.6, gz + 1.5];
      const who = [{ cor: "roxo", fim: p.dentro[0], t0: 0.6 }, { cor: "vermelho", fim: p.dentro[1], t0: 5.0 }, { cor: "cinza", fim: p.fora, t0: 9.4, fora: true }].map((o) => { const d = delegado(o.cor); g.add(d); const S = [far, [lx, lz], ...(o.fora ? [] : [[gx, gz], [ix, iz]]), o.fim], T0 = [o.t0]; for (let i = 1; i < S.length; i++) T0.push(T0[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]) / 2.6 + (i === 2 ? 1.3 : 0)); return Object.assign(o, { d, S, T0 }); });
      const land = group(rbox(1.9, 0.12, 1.5, laca("cinza"), 0, 0, 0, 0.04, 0.2), rbox(1.74, 0.06, 1.34, MAT.relva, 0, 0.09, 0, 0.02, 0.16), casa(0.45, -0.3, 0, 0.9), arvore(-0.55, -0.35, 1)); land.children[2].position.y = land.children[3].position.y = 0.14; land.position.set(p.fora[0], 0, p.fora[1] - 0.1); g.add(land);
      let age = 0, last = -9;
      g.userData = { h: 2.3, ancoras: { porta: anchor(g, gx, 2.3, gz), tratado: anchor(g, sx, 1.15, sz), dentro: anchor(g, p.dentro[0][0], 1.1, p.dentro[0][1]), fora: anchor(g, p.fora[0], 1.1, p.fora[1]) }, vive(t, spec, dt) {
        if (t - last > 1) age = spec.passo === undefined || !spec.pronto ? 0 : 99; last = t; age += dt;
        for (const o of who) {
          let i = 0; while (i < o.S.length - 1 && age > o.T0[i + 1]) i++;
          const end = i === o.S.length - 1, a = o.S[i], b = o.S[Math.min(i + 1, o.S.length - 1)], hold = i === 1 ? 1.3 : 0, k = end ? 1 : clamp((age - o.T0[i] - hold) / Math.max(0.01, o.T0[i + 1] - o.T0[i] - hold)), moving = !end && k > 0;
          const inside = !o.fora && i >= 2, y = inside ? 0.06 : o.fora && end ? 0.15 : 0; o.d.position.set(a[0] + (b[0] - a[0]) * k, y + (moving ? Math.abs(Math.sin(t * 8)) * 0.14 : 0), a[1] + (b[1] - a[1]) * k);
          o.d.visible = age > o.t0; o.d.rotation.x = !moving && !end && i === 1 ? Math.max(0, Math.sin(t * 5)) * 0.12 : 0; o.d.userData.vive(t);
        }
      } };
      return g;
    },
    /** Headquarters on the map: a glass tower on a stone base. */
    sede(p) {
      const g = group(rbox(1.1, 0.12, 1.1, MAT.pedra, 0, 0, 0, 0.03), rbox(0.72, 1.7, 0.72, MAT.vidro, 0, 0.12, 0, 0.03), rbox(0.8, 0.08, 0.8, laca(p.cor || "creme"), 0, 1.82, 0, 0.02));
      for (let f = 1; f < 6; f++) g.add(rbox(0.76, 0.035, 0.76, MAT.cal, 0, 0.12 + f * 0.285, 0, 0.01));
      g.userData = { h: 2.0 }; return g;
    },
    /** The United Nations in New York: the tall glass slab and the low curved hall of the General Assembly. */
    onu() {
      const g = group(rbox(2.0, 0.1, 1.3, MAT.pedra, 0, 0, 0, 0.03), rbox(0.42, 2.1, 1.0, MAT.vidro, 0.45, 0.1, 0, 0.02), rbox(0.44, 2.14, 0.06, MAT.cal, 0.45, 0.1, 0.52, 0.01), rbox(0.44, 2.14, 0.06, MAT.cal, 0.45, 0.1, -0.52, 0.01));
      for (let f = 1; f < 9; f++) g.add(rbox(0.44, 0.02, 1.0, MAT.cal, 0.45, 0.1 + f * 0.23, 0, 0.004));
      const s = new T.Shape(); s.moveTo(-0.55, 0); s.lineTo(0.55, 0); s.lineTo(0.55, 0.42); s.quadraticCurveTo(0, 0.16, -0.55, 0.5); s.closePath(); const e = new T.ExtrudeGeometry(s, { depth: 0.8, bevelEnabled: false, curveSegments: 16 }); e.translate(0, 0, -0.4); g.add(mesh(e, MAT.cal, -0.42, 0.1, 0));
      g.userData = { h: 2.3 }; return g;
    },
    /** The African Union in Addis Ababa: a tower beside a round hall with a dome. */
    uniaoafricana() {
      const dome = mesh(new T.SphereGeometry(0.62, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), MAT.cal, -0.45, 0.42, 0.1); dome.scale.y = 0.62;
      const g = group(cyl(1.25, 0.1, MAT.pedra, 0, 0, 0, 48), cyl(0.68, 0.34, MAT.vidro, -0.45, 0.1, 0.1, 40), dome, rbox(0.5, 2.0, 0.46, MAT.vidro, 0.5, 0.1, -0.1, 0.03), rbox(0.54, 0.05, 0.5, MAT.cal, 0.5, 2.1, -0.1, 0.01));
      for (let f = 1; f < 8; f++) g.add(rbox(0.53, 0.025, 0.49, MAT.cal, 0.5, 0.1 + f * 0.25, -0.1, 0.004)); g.userData = { h: 2.2 }; return g;
    },
    /** The twelve stars of the European flag, turning slowly over the Union. */
    estrelas() {
      const s = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.09 : 0.22, a = i / 10 * Math.PI * 2 + Math.PI / 2; s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } s.closePath();
      const geo = new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }), g = group(), stars = [], m = laca(0xf2c550);
      for (let i = 0; i < 12; i++) { const o = mesh(geo, m); g.add(o); stars.push(o); }
      g.userData = { h: 1.1, vive(t) { stars.forEach((o, i) => { const a = i / 12 * Math.PI * 2 + t * 0.12; o.position.set(Math.cos(a) * 1.35, 1.0, Math.sin(a) * 1.35); o.rotation.x = -0.95; }); } }; return g;
    },
    /** A speech balloon: what these countries share is a language. */
    balao(p) {
      const s = new T.Shape(), w = 0.86, h = 0.5, r = 0.2; s.moveTo(-w + r, 0.3); s.lineTo(-0.2, 0.3); s.lineTo(-0.05, 0); s.lineTo(0.14, 0.3); s.lineTo(w - r, 0.3); s.absarc(w - r, 0.3 + r, r, -Math.PI / 2, 0); s.lineTo(w, 0.3 + 2 * h - r); s.absarc(w - r, 0.3 + 2 * h - r, r, 0, Math.PI / 2); s.lineTo(-w + r, 0.3 + 2 * h); s.absarc(-w + r, 0.3 + 2 * h - r, r, Math.PI / 2, Math.PI); s.lineTo(-w, 0.3 + r); s.absarc(-w + r, 0.3 + r, r, Math.PI, Math.PI * 1.5);
      const b = group(mesh(new T.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }), laca(p.cor || "creme"), 0, 0, 0), placa([p.texto || "olá"], 1.5, 0.72, { y: 0.8, z: 0.158, fundo: null, tinta: "#f6f3ec" })); b.rotation.x = -0.75;
      const g = group(b); g.userData = { h: 1.1, vive(t) { b.position.y = 0.05 + Math.sin(t * 1.6 + (p.fase || 0)) * 0.05; } }; return g;
    },
  };

  /* ---------- The ground: there is no board; the pieces stand on the page itself, which only receives their shadows ---------- */
  const chao = mesh(new T.PlaneGeometry(160, 160), new T.ShadowMaterial({ color: 0x4a4438, opacity: 0.2 })); chao.rotation.x = -Math.PI / 2; chao.castShadow = false; chao.visible = false; scene.add(chao);

  /* ---------- Light: a white room with bright panels, seen only in the reflections ---------- */
  let env = null;
  function luz() {
    if (env) return env;
    const room = new T.Scene(), wall = new T.Mesh(new T.BoxGeometry(20, 12, 20), new T.MeshBasicMaterial({ color: 0x8f8a82, side: T.BackSide })); room.add(wall);
    const panel = (w, h, k, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k * 0.98, k * 0.94), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
    panel(8, 8, 1.7, 0, 5.8, 0); panel(4, 7, 4.2, -9, 2, 4); panel(3, 6, 2.2, 9, 2, -3); panel(8, 2, 1.8, 0, 3, -9);
    const floor = new T.Mesh(new T.PlaneGeometry(20, 20), new T.MeshBasicMaterial({ color: 0x6f675b })); floor.rotation.x = -Math.PI / 2; floor.position.y = -5.9; room.add(floor);
    const pm = new T.PMREMGenerator(renderer); env = pm.fromScene(room, 0.03).texture; pm.dispose();
    return env;
  }
  // the tools above, for the pieces of the other lessons (modelos3d.js)
  const H = { T, PALETA, MAT, cor, tex, laca, fosco, brilho, mesh, group, anchor, ease, clamp, rbox, cyl, ball, torno, pawn, telhado, casa, arvore, terra, placa, bandeira, delegado, etiqueta, VINTE };
  if (window.MODELOS3D) Object.assign(props, window.MODELOS3D(H));
  if (window.MODELOS3D_TEMA) Object.assign(props, window.MODELOS3D_TEMA(H));   // the pieces of one theme only (modelos-tema.js), where there is one
  return { PALETA, TEX, MAT, props, chao, luz, H };   // H: the tools above, which mundo3d.js and bairro3d.js use to build their own pieces
};
