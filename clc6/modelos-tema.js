/* ==========================================================================
   modelos-tema.js — the 3D pieces of CLC 6 (22 December 2026): houses, streets,
   shops, public buildings, papers. Called by estudio3d.js, which hands over its
   tools (H): materials, rounded boxes, signs. Used by mundo3d.js (lesson 5) and
   by bairro3d.js (lesson 3).

   The rule for every piece: it is a word of the sentence it illustrates. «Granito»
   is a house of granite blocks; «um andaime na rua» is a scaffold.

   Each piece is a function that returns an object standing on y = 0.
   userData.vive(t) = how it moves by itself; userData.tinta = the material whose
   colour a scene may change; userData.h = its height.
   The words written on the pieces are the parameters titulo, texto and linhas.
   ========================================================================== */
window.MODELOS3D_TEMA = function (H) {
  "use strict";
  const { T, MAT, cor, tex, laca, fosco, mesh, group, rbox, cyl, ball, torno, pawn, terra, bandeira, arvore: arvoreH, at, chapa, pagina, roda, NAVY } = H;
  const P = {};
  const hexCss = (c) => "#" + new T.Color(cor(c)).getHexString();
  let seed = 11;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };   // always the same "chance"

  /* ---------- Walls: pictures drawn by code ---------- */
  /** Rows of stones. tons = the greys; alto = height of a row; junta = colour of the joints. */
  const pedras = (tons, alto, largo, junta) => tex(512, 512, (g, w, h) => {
    g.fillStyle = junta; g.fillRect(0, 0, w, h);
    for (let y = 0, r = 0; y < h; r++) { const hh = alto * (0.8 + rnd() * 0.4); for (let x = -rnd() * largo; x < w;) { const ww = largo * (0.6 + rnd() * 0.8); g.fillStyle = tons[Math.floor(rnd() * tons.length)]; g.beginPath(); g.roundRect(x + 2, y + 2, ww - 4, hh - 4, Math.min(8, hh / 4)); g.fill(); x += ww; } y += hh; }
  });
  const PAREDES = {};
  const parede = (nome) => PAREDES[nome] || (PAREDES[nome] = {
    granito: () => fosco(0xffffff, { map: pedras(["#a9adb1", "#b9bcbf", "#9b9fa4", "#c4c5c5", "#aeb0b0"], 74, 130, "#83878c") }),
    xisto: () => fosco(0xffffff, { map: pedras(["#6d6259", "#7d7066", "#5d544d", "#8a7a6b", "#69625e"], 22, 120, "#453e39") }),
    ardosia: () => fosco(0xffffff, { map: pedras(["#59616a", "#666e77", "#4e555d", "#707880"], 34, 60, "#3d434a") }),
    telha: () => fosco(0xffffff, { map: tex(256, 256, (g, w, h) => { g.fillStyle = "#c98566"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { const k = g.createLinearGradient(x, 0, x + 32, 0); k.addColorStop(0, "#b46f52"); k.addColorStop(0.45, "#dfa182"); k.addColorStop(1, "#b46f52"); g.fillStyle = k; g.fillRect(x, 0, 32, h); } g.fillStyle = "rgba(120,60,40,.35)"; for (let y = 0; y < h; y += 42) g.fillRect(0, y, w, 4); }) }),
    adobe: () => fosco(0xffffff, { map: pedras(["#cfa67a", "#c69b6e", "#d8b188"], 64, 128, "#e8d5b8") }),
  }[nome]());
  const material = (m) => (typeof m === "string" && ["granito", "xisto", "ardosia", "telha", "adobe"].includes(m) ? parede(m) : m && m.isMaterial ? m : fosco(m === undefined ? 0xfbf6ec : m));
  /** The picture on a box repeats once per unit of size, so the stones have the same size on every wall. */
  function muro(w, h, d, m, x = 0, y = 0, z = 0) {
    const g = new T.BoxGeometry(w, h, d), uv = g.attributes.uv, k = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) uv.setXY(f * 4 + i, uv.getX(f * 4 + i) * k[f][0], uv.getY(f * 4 + i) * k[f][1]);
    return mesh(g, m, x, y + h / 2, z);
  }
  /** A tiled roof with two slopes and eaves. */
  function cobertura(w, d, alto, m, y, beiral = 0.09) {
    const g = group(), W = w / 2 + beiral, lado = Math.hypot(W, alto + alto * beiral / (w / 2)), a = Math.atan2(alto, w / 2), D = d + beiral * 2;
    for (const s of [-1, 1]) { const t = muro(lado, 0.05, D, m); const h = group(t); t.position.set(lado / 2, 0, 0); h.rotation.z = s > 0 ? -a : Math.PI + a; h.position.set(0, y + alto, 0); g.add(h); }
    return g;
  }
  function empena(w, d, alto, m, y) {                        // the triangle of wall under the roof
    const s = new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0), new T.Vector2(0, alto)]), e = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); e.translate(0, 0, -d / 2);
    return mesh(e, m, 0, y, 0);
  }
  const janela = (x, y, z, w = 0.2, h = 0.24, moldura = MAT.cal) => group(rbox(w + 0.06, h + 0.06, 0.03, moldura, x, y - 0.03, z, 0.006), rbox(w, h, 0.03, MAT.vidro, x, y, z + 0.012, 0.004), rbox(0.018, h, 0.012, moldura, x, y, z + 0.032, 0.002), rbox(w, 0.018, 0.012, moldura, x, y + h / 2, z + 0.032, 0.002));
  const porta = (x, z, w = 0.24, h = 0.5, m = MAT.porta, y = 0) => group(rbox(w + 0.06, h + 0.03, 0.03, MAT.cal, x, y, z, 0.006), rbox(w, h, 0.03, m, x, y, z + 0.012, 0.004), ball(0.016, MAT.latao, x + w * 0.32, y + h * 0.48, z + 0.035, 8));

  /** A small house. p.parede and p.telhado: a colour, a material or the name of a wall above. frente = "x" turns the ridge. */
  P.moradia = (p = {}) => {
    const w = p.w || 1, h = p.h || 0.62, d = p.d || 0.8, r = p.alto || w * 0.36, m = material(p.parede), t = material(p.telhado || "telha");
    const g = group(muro(w, h, d, m), empena(w, d - 0.01, r, m, h), cobertura(w, d, r, t, h));
    if (!p.lisa) { g.add(porta(p.portaX === undefined ? -w * 0.2 : p.portaX, d / 2, Math.min(0.24, w * 0.22), Math.min(0.5, h * 0.72), p.porta ? laca(p.porta) : undefined), janela(w * 0.24, h * 0.36, d / 2, Math.min(0.24, w * 0.22), Math.min(0.24, h * 0.36))); for (const s of [-1, 1]) { const j = janela(0, h * 0.36, 0, 0.2, Math.min(0.24, h * 0.36)); at(j, s * w / 2, 0, 0, s * Math.PI / 2); g.add(j); } }
    if (p.chamine !== false) g.add(rbox(0.14, 0.3, 0.14, MAT.cal, w * 0.24, h + r * 0.45, -d * 0.2, 0.01), rbox(0.18, 0.05, 0.18, MAT.telhado, w * 0.24, h + r * 0.45 + 0.3, -d * 0.2, 0.01));
    g.userData = { h: h + r, tinta: m }; return g;
  };
  /** A block of flats or offices; the windows are painted on its walls. p.loja = colour of the awning of a shop on the ground floor. */
  P.predio = (p = {}) => {
    const w = p.w || 1.2, h = p.h || 2.2, d = p.d || w, n = Math.max(2, Math.round(h / 0.42)), c = hexCss(p.cor || "creme"), cols = Math.max(2, Math.round(w / 0.36));
    const pintura = (k) => tex(64 * k, 64 * n, (g, W, Hh) => {
      g.fillStyle = c; g.fillRect(0, 0, W, Hh);
      for (let f = 0; f < n; f++) { g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(0, f * 64, W, 5); for (let i = 0; i < k; i++) { const x = i * 64, y = f * 64; g.fillStyle = "#fffaf0"; g.fillRect(x + 13, y + 15, 38, 38); g.fillStyle = (i * 7 + f * 5) % 9 === 0 ? "#f3dca0" : (i + f) % 3 ? "#8fb9d0" : "#a9cbdc"; g.fillRect(x + 17, y + 19, 30, 30); g.fillStyle = "#fffaf0"; g.fillRect(x + 30, y + 19, 3, 30); } }
    });
    const face = (k) => new T.MeshStandardMaterial({ map: pintura(k), roughness: 0.6, envMapIntensity: 0.6 }), a = face(cols), topo = MAT.cal;
    const corpo = mesh(new T.BoxGeometry(w, h, d), [a, a, topo, topo, a, a], 0, h / 2, 0), g = group(corpo, rbox(w + 0.08, 0.07, d + 0.08, MAT.cal, 0, h, 0, 0.012), rbox(w * 0.3, 0.16, d * 0.3, MAT.prata, w * 0.15, h + 0.07, -d * 0.1, 0.01));
    if (p.loja) g.add(at(P.toldo(w * 0.96, p.loja), 0, 0.42, d / 2));
    g.userData = { h }; return g;
  };
  /** A striped awning. */
  P.toldo = (w, c) => { const g = group(), n = Math.max(4, Math.round(w / 0.16) | 1), a = laca(c), b = laca(0xffffff); for (let i = 0; i < n; i++) { const s = rbox(w / n, 0.03, 0.34, i % 2 ? b : a, (i + 0.5 - n / 2) * w / n, 0, 0.15, 0.006); g.add(s); } g.rotation.x = 0.4; return g; };
  P.arvore = (s = 1) => arvoreH(0, 0, 2.6 * s);
  /** A person: a pawn whose colours may change (tinta = body, tintaH = head). */
  P.peao = (c, h) => {
    const mb = laca(c), mh = laca(h === undefined || h === null ? c : h), q = pawn(mb, 1); q.children[1].material = mh;
    const g = group(q); g.userData = { tinta: mb, tintaH: mh, h: 1.47 }; return g;
  };
  P.carro = (c) => {
    const m = laca(c), g = group(rbox(0.86, 0.17, 0.42, m, 0, 0.09, 0, 0.05, 0.1), rbox(0.46, 0.16, 0.36, MAT.vidro, -0.04, 0.25, 0, 0.05, 0.08), rbox(0.36, 0.03, 0.34, m, -0.04, 0.405, 0, 0.012, 0.06));
    for (const x of [-0.26, 0.26]) for (const z of [-0.19, 0.19]) g.add(roda(0.095, x, 0.095, z));
    for (const z of [-0.13, 0.13]) g.add(rbox(0.02, 0.05, 0.07, laca(0xfff3c8), 0.425, 0.17, z, 0.005), rbox(0.02, 0.05, 0.07, laca("vermelho"), -0.425, 0.17, z, 0.005));
    g.userData = { h: 0.44 }; return g;
  };
  P.autocarro = () => {
    const m = laca("azul"), g = group(rbox(1.7, 0.52, 0.5, m, 0, 0.12, 0, 0.05, 0.08), rbox(1.6, 0.2, 0.515, MAT.vidro, 0, 0.36, 0, 0.01), rbox(1.66, 0.05, 0.46, MAT.cal, 0, 0.63, 0, 0.015, 0.06), rbox(0.02, 0.26, 0.42, MAT.vidro, 0.845, 0.3, 0, 0.004));
    for (let i = -2; i <= 2; i++) g.add(rbox(0.03, 0.2, 0.52, m, i * 0.32, 0.36, 0, 0.004)); for (const x of [-0.52, 0.52]) for (const z of [-0.23, 0.23]) g.add(roda(0.12, x, 0.12, z));
    g.userData = { h: 0.7 }; return g;
  };
  P.bicicleta = () => {
    const f = laca("foco"), g = group(), tubo = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0), o = cyl(0.022, L, f, 0, 0, 0, 8), h = group(o); h.position.set(x0, y0, 0); h.rotation.z = Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2; g.add(h); };
    const rodas = [-0.42, 0.42].map((x) => { const r = group(mesh(new T.TorusGeometry(0.26, 0.022, 8, 32), MAT.ferro)); for (let i = 0; i < 4; i++) { const b = rbox(0.5, 0.008, 0.008, MAT.prata, 0, -0.004, 0, 0.001), h = group(b); h.rotation.z = i * Math.PI / 4; r.add(h); } r.position.set(x, 0.28, 0); g.add(r); return r; });
    tubo(-0.42, 0.28, -0.14, 0.62); tubo(-0.42, 0.28, 0, 0.26); tubo(0, 0.26, -0.16, 0.68); tubo(0, 0.26, 0.3, 0.6); tubo(-0.14, 0.6, 0.3, 0.62); tubo(0.42, 0.28, 0.28, 0.74);
    g.add(rbox(0.2, 0.05, 0.09, MAT.porta, -0.17, 0.68, 0, 0.02), rbox(0.03, 0.03, 0.4, MAT.ferro, 0.28, 0.74, 0, 0.01)); g.userData = { h: 0.8, vive(t, ativo) { if (ativo) rodas.forEach((r) => { r.rotation.z = -t * 6; }); } }; return g;
  };
  /** A public building: steps, columns, a pediment with its name, a flag that waves. About 2.9 wide. */
  P.publico = (p = {}) => {
    const f = bandeira("verde", 1.3, 1.1), g = group(rbox(2.9, 0.12, 2.0, MAT.pedra, 0, 0, 0, 0.02), rbox(2.7, 0.12, 1.8, MAT.pedra, 0, 0.12, 0, 0.02), rbox(2.3, 1.2, 1.2, MAT.cal, 0, 0.24, -0.16, 0.02), porta(0, 0.44, 0.36, 0.78, undefined, 0.24));
    const col = torno([[0.14, 0], [0.14, 0.05], [0.105, 0.09], [0.1, 0.6], [0.09, 1.08], [0.13, 1.14], [0.14, 1.2]], 20);
    for (const x of [-1.02, -0.4, 0.4, 1.02]) g.add(mesh(col, MAT.cal, x, 0.24, 0.72)); for (const x of [-0.72, 0.72]) g.add(janela(x, 0.62, 0.44, 0.26, 0.42));
    g.add(rbox(2.56, 0.26, 1.72, MAT.cal, 0, 1.44, 0, 0.015), empena(2.6, 1.74, 0.46, MAT.pedra, 1.7), at(cobertura(2.6, 1.7, 0.46, material("telha"), 0, 0.05), 0, 1.7, -0.02), at(chapa(p.texto || "CÂMARA MUNICIPAL", 2.4, 0.2, null, NAVY), 0, 1.57, 0.87), at(f, 0, 2.1, 0));
    g.userData = { h: 3.2, vive: (t) => f.userData.vive(t) }; return g;
  };
  /** A shop or service: a shop window, an awning and a sign that says what it is. */
  P.loja = (p = {}) => {
    const w = p.w || 2.2, h = p.h || 1.1, d = p.d || 1.3, g = group(rbox(w, h, d, p.parede ? laca(p.parede) : MAT.cal, 0, 0, 0, 0.02), rbox(w + 0.1, 0.08, d + 0.1, MAT.telhado, 0, h, 0, 0.02), porta(-w * 0.27, d / 2, 0.34, 0.68), rbox(w * 0.46, 0.44, 0.04, MAT.vidro, w * 0.18, 0.2, d / 2, 0.006));
    if (p.toldo !== false) g.add(at(P.toldo(w * 0.96, p.cor || "foco"), 0, 0.78, d / 2));
    const s = group(rbox(w * 0.96, 0.4, 0.06, MAT.base, 0, 0, 0, 0.015), at(chapa(p.texto || "LOJA", w * 0.92, 0.36, null, "#f6f3ec"), 0, 0.2, 0.034)); at(s, 0, h + 0.08, d / 2 - 0.06); s.rotation.x = -0.12; g.add(s);
    g.userData = { h: h + 0.5 }; return g;
  };
  /** A paper that stands up and can be read. linhas = its lines; cor = the band at its foot. */
  P.papel = (p) => {
    const w = p.w || 1.3, h = p.h || 1.75, g = group(rbox(w, h, 0.045, MAT.papel, 0, 0, 0, 0.01), at(pagina(p.titulo, p.linhas || [], w * 0.95, h * 0.94, { titulo: p.t || 96, letra: p.letra || 74, bolas: p.bolas }), 0, h / 2, 0.026)); if (p.cor) g.add(rbox(w, 0.07, 0.055, laca(p.cor), 0, 0, 0, 0.01));
    const G = group(g); g.rotation.x = p.incl === undefined ? -0.2 : p.incl; G.userData = { h }; return G;
  };
  /** An envelope with a wax seal. */
  P.envelope = (c) => { const f = mesh(new T.ShapeGeometry(new T.Shape([new T.Vector2(-0.38, 0.24), new T.Vector2(0.38, 0.24), new T.Vector2(0, -0.04)])), fosco(0xefe5d0, { side: T.DoubleSide }), 0, 0.25, 0.03); const g = group(rbox(0.78, 0.5, 0.05, MAT.papel, 0, 0, 0, 0.01), f, mesh(new T.CylinderGeometry(0.08, 0.08, 0.03, 20).rotateX(Math.PI / 2), laca(c), 0, 0.23, 0.05)); const G = group(g); g.rotation.x = -0.35; G.userData = { h: 0.5 }; return G; };
  /** A ploughed field with rows of crops. */
  P.campo = (w, d) => { const g = group(at(terra(w, d, 0.07, fosco(0xc9a77c), 0, w), 0, 0, 0)), v = fosco(0xa8bf7c), o = fosco(0xe3cf86); for (let i = 0, x = -w / 2 + 0.28; x < w / 2 - 0.2; x += 0.3, i++) g.add(rbox(0.15, 0.1, d * 0.82, i % 3 ? o : v, x, 0.06, 0, 0.04)); g.userData = { h: 0.2 }; return g; };
  P.trator = () => { const m = laca("vermelho"), g = group(rbox(0.52, 0.2, 0.26, m, 0.14, 0.2, 0, 0.04), rbox(0.28, 0.3, 0.3, MAT.vidro, -0.2, 0.36, 0, 0.02), rbox(0.34, 0.04, 0.36, m, -0.2, 0.66, 0, 0.01), rbox(0.3, 0.16, 0.3, m, -0.2, 0.2, 0, 0.03), cyl(0.02, 0.24, MAT.ferro, 0.28, 0.4, 0.06, 8)); for (const z of [-0.2, 0.2]) g.add(roda(0.21, -0.22, 0.21, z), roda(0.12, 0.3, 0.12, z)); g.userData = { h: 0.7 }; return g; };
  P.fabrica = (p = {}) => H.P.fabrica(p);
  /** A flat patch of ground with a soft edge: grass, a paved square, sand. */
  P.chao = (w, d, m, k = 1) => { const o = terra(w, d, 0.07, m || MAT.relva, 0, k); o.castShadow = false; return o; };
  /** A street: grey, with a dashed line. */
  P.rua = (w, d) => { const g = group(rbox(w, 0.025, d, fosco(0xd9d8d4), 0, 0, 0, 0.01, 0.3)); for (let x = -w / 2 + 0.5; x < w / 2 - 0.4; x += 0.8) g.add(rbox(0.36, 0.006, 0.05, MAT.cal, x, 0.024, 0, 0.002)); g.traverse((o) => { o.castShadow = false; }); return g; };
  P.andaime = () => {
    const g = group(), f = MAT.prata; for (const x of [-1, 0, 1]) for (const z of [0, 0.46]) g.add(cyl(0.028, 1.95, f, x, 0, z, 10)); for (const y of [0.55, 1.15, 1.75]) { g.add(rbox(2.15, 0.05, 0.5, MAT.carvalho, 0, y, 0.23, 0.01)); for (const z of [0, 0.46]) { const b = cyl(0.018, 2, f, 0, 0, 0, 8); b.position.set(0, y + 0.2, z); b.rotation.z = Math.PI / 2; g.add(b); } }
    for (const s of [-1, 1]) { const b = cyl(0.016, 1.15, f, 0, 0, 0, 8), h = group(b); b.position.y = 0; h.rotation.z = s * 1.05; h.position.set(s * 0.5, 0.86, 0.47); g.add(h); } g.userData = { h: 1.95 }; return g;
  };
  /** Water that drips from a damp patch on a wall. */
  P.infiltracao = () => { const a = new T.MeshPhysicalMaterial({ color: 0x7fb4d2, roughness: 0.05, clearcoat: 1 }), m = mesh(new T.CircleGeometry(0.34, 28), new T.MeshStandardMaterial({ color: 0x8aa3ad, transparent: true, opacity: 0.75, roughness: 1 })), g = group(m), q = [0, 1, 2, 3].map((i) => { const o = ball(0.06, a, 0, 0, 0.06, 12); o.scale.y = 1.4; g.add(o); return o; }); m.scale.set(1.25, 0.8, 1); m.castShadow = false; g.userData = { h: 0.4, vive(t) { q.forEach((o, i) => { const u = (t * 0.55 + i / 4) % 1; o.position.set((i - 1.5) * 0.17, 0.05 - u * u * 0.95, 0.08); o.scale.setScalar(u < 0.12 ? u / 0.12 : 1); }); } }; return g; };
  /** A closed book that stands up, with its title on the cover. */
  P.livro = (p) => { const w = p.w || 1.1, h = p.h || 1.5, m = laca(p.cor || "navy"), g = group(rbox(w, h, 0.05, m, 0, 0, 0.13, 0.01), rbox(w, h, 0.05, m, 0, 0, -0.13, 0.01), rbox(0.05, h, 0.3, m, -w / 2, 0, 0, 0.01), rbox(w - 0.08, h - 0.08, 0.22, MAT.papel, -0.01, 0.04, 0, 0.01), at(chapa(p.texto, w * 0.9, h * 0.42, null, p.tinta || "#f6f3ec"), 0, h * 0.58, 0.16)); const G = group(g); g.rotation.x = -0.12; g.rotation.y = p.ry || 0; G.userData = { h }; return G; };
  return P;
};
