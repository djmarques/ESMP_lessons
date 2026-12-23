/* ==========================================================================
   modelos-tema.js — the 3D pieces of «O trabalho» (22 December 2026).
   Loaded before industria3d.js. estudio3d.js calls it once and hands over its tools (H):
   materials, rounded boxes, signs. The people come from the Psicologia lesson
   (../../psicologia/m4-aprendizagem/neuro-modelos.js), which must be loaded too.

   The rule for every piece: it is a word of the sentence it illustrates. «O armazém
   está cheio» needs a warehouse full of cars; «assina um contrato», a sheet of paper
   with the word CONTRATO.

     pessoa      a person with moving arms             figurante   a person in one piece (for crowds)
     sentado     a person on a chair                   funde       bakes a group into one single piece
     fiar        a spinning machine                    carro, fordT      a modern car, a Ford Model T
     mesa, cadeira, portatil, folha, livro             empresa, casaAberta, centroEmprego

   People face +x and stand on y = 0. Code comments in English; words written on the
   pieces are in European Portuguese.
   ========================================================================== */
window.MODELOS3D_TEMA = function (H) {
  'use strict';
  const { T, MAT, cor, tex, laca, fosco, brilho, mesh, group, rbox, cyl, ball, telhado, arvore, placa, clamp } = H;
  const NAVY = '#22384c', PAPEL = '#fffdf6';
  const at = (o, x, y, z, ry) => { o.position.set(x, y, z); if (ry !== undefined) o.rotation.y = ry; return o; };
  const P = {};

  /* ---------- 1. People ---------- */
  const lcg = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const M = window.NEURO_MODELOS ? window.NEURO_MODELOS({
    T, lcg, clamp, laca: (c, extra) => laca(c, extra),
    mat: (c, extra) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8, envMapIntensity: 0.6 }, extra)),
    V: (x, y, z) => new T.Vector3(x, y, z || 0), ball: (r, m, x, y, z) => mesh(new T.SphereGeometry(r, 20, 14), m, x || 0, y || 0, z || 0),
  }) : null;
  const PELE = [0xEBC1A0, 0xD9A47E, 0xF0CDB2, 0xB07A56, 0xE6B68F], CABELO = [0x6B4A34, 0x3B2C24, 0x9A6B42, 0x2B2422, 0xB9884F];
  const CAMISOLA = [0x86AED0, 0x97BF92, 0xEBCB7C, 0xB39FD2, 0xDC9189, 0x9FCBE0];
  /**
   * A person about 2.5 units tall. o: { n (picks skin, hair and shirt), camisola, calcas, saia, longo, escala, casaco (a boss: navy jacket
   * and tie), cartola (top hat), touca (a mill worker's cap), capacete (helmet) }. Returns the group; its arms are in userData.armR / armL.
   */
  P.pessoa = (o = {}) => {
    const n = o.n || 0, p = M.pessoa({ pele: o.pele || PELE[n % 5], cabelo: o.cabelo || CABELO[(n * 3 + 1) % 5], camisola: cor(o.casaco ? 0x2F475D : o.camisola || CAMISOLA[n % 6]), calcas: o.calcas || (o.casaco ? 0x2A3E52 : 0x6E8295), saia: o.saia, longo: o.longo });
    p.group.traverse(c => { if (c.isMesh) c.castShadow = c.receiveShadow = true; });
    if (o.casaco) p.group.add(rbox(0.03, 0.34, 0.13, MAT.papel, 0.19, 1.52, 0, 0.01), rbox(0.03, 0.3, 0.05, laca(0xC4695C), 0.205, 1.53, 0, 0.01));
    if (o.cartola) p.head.add(cyl(0.23, 0.34, laca('navy'), -0.03, 0.17, 0, 24, 0.24), cyl(0.38, 0.035, laca('navy'), -0.03, 0.16, 0, 28));
    if (o.touca) { const t = ball(0.27, MAT.cal, -0.05, 0.1, 0, 20); t.scale.set(1.02, 0.85, 1); p.head.add(t); }
    if (o.capacete) { const t = ball(0.29, laca('ouro'), -0.02, 0.1, 0, 20); t.scale.y = 0.8; p.head.add(t); }
    const g = group(p.group); g.scale.setScalar(o.escala || 1);
    g.userData = { h: 2.55, head: p.head, armR: p.armR, armL: p.armL, legR: p.legR, legL: p.legL, corpo: p.group };
    return g;
  };
  /** The same person on a chair (the seat is 0.62 high). */
  P.sentado = (o = {}) => {
    const g = P.pessoa(o), u = g.userData, m = u.legR.children[0].material, sap = u.legR.children[1].material;
    u.legR.visible = u.legL.visible = false; u.corpo.position.y = -0.36;
    for (const z of [0.14, -0.14]) {
      const coxa = mesh(new T.CapsuleGeometry(0.13, 0.42, 6, 14), m, 0.24, 1.02, z); coxa.rotation.z = Math.PI / 2;
      const canela = mesh(new T.CapsuleGeometry(0.095, 0.42, 6, 14), m, 0.5, 0.72, z);
      u.corpo.add(coxa, canela, rbox(0.3, 0.12, 0.15, sap, 0.57, 0.36, z, 0.05));
    }
    u.corpo.add(at(P.cadeira(), 0, 0.36, 0)); u.h = 2.2;
    return g;
  };
  P.cadeira = () => { const g = group(rbox(0.56, 0.06, 0.52, MAT.carvalho, 0, 0.52, 0, 0.02), rbox(0.06, 0.62, 0.5, MAT.carvalho, -0.27, 0.56, 0, 0.02)); for (const x of [-0.24, 0.24]) for (const z of [-0.21, 0.21]) g.add(cyl(0.028, 0.53, MAT.nogueira, x, 0, z, 10)); return g; };

  /** Bakes a group into ONE piece (colours become vertex colours): a crowd of people costs one drawing each. Printed signs are not kept. */
  P.funde = (g, material) => {
    g.updateMatrixWorld(true);
    const pos = [], nor = [], col = [], idx = [], inv = new T.Matrix4().copy(g.matrixWorld).invert(), m4 = new T.Matrix4(), n3 = new T.Matrix3(), v = new T.Vector3();
    g.traverseVisible(o => {
      if (!o.isMesh || o.material.transparent) return;
      const a = o.geometry.attributes.position, b = o.geometry.attributes.normal, base = pos.length / 3, c = o.material.color, i = o.geometry.index;
      m4.multiplyMatrices(inv, o.matrixWorld); n3.getNormalMatrix(m4);
      for (let k = 0; k < a.count; k++) { v.fromBufferAttribute(a, k).applyMatrix4(m4); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(b, k).applyMatrix3(n3).normalize(); nor.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); }
      const flip = m4.determinant() < 0, N = i ? i.count : a.count;
      for (let k = 0; k < N; k += 3) { const q = [0, 1, 2].map(j => base + (i ? i.getX(k + j) : k + j)); if (flip) q.reverse(); idx.push(...q); }
    });
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx);
    return mesh(geo, material || FUNDIDO);
  };
  const FUNDIDO = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.65, envMapIntensity: 0.65 });
  const feitos = {};
  /** A person in one piece. pose: 'pe' (arms down), 'trabalha' (both arms on the machine), 'anda'. The same person is built only once. */
  P.figurante = (o = {}, pose = 'pe') => {
    const key = JSON.stringify([o, pose]);
    if (!feitos[key]) {
      const g = P.pessoa(Object.assign({}, o, { escala: 1 })), u = g.userData;
      if (pose === 'trabalha') { u.armR.rotation.z = 1.15; u.armL.rotation.z = 1.0; }
      if (pose === 'anda') { u.armR.rotation.z = 0.35; u.armL.rotation.z = -0.35; u.legR.rotation.z = -0.28; u.legL.rotation.z = 0.28; }
      if (pose === 'braco') u.armR.rotation.z = 2.7;
      feitos[key] = P.funde(g).geometry;
    }
    const f = mesh(feitos[key], FUNDIDO); f.scale.setScalar(o.escala || 1); f.userData = { h: 2.55 }; return f;
  };

  /* ---------- 2. Factory ---------- */
  /** A spinning machine: iron frame, the row of bobbins where the thread is wound, and the roller that turns (userData.rolo). 1.3 wide. */
  P.fiar = () => {
    const f = laca('verde'), g = group();
    for (const x of [-0.62, 0.62]) g.add(rbox(0.07, 0.62, 0.5, f, x, 0, 0, 0.02), rbox(0.05, 0.42, 0.06, f, x, 0.55, -0.16, 0.01));
    g.add(rbox(1.2, 0.07, 0.16, MAT.nogueira, 0, 0.44, 0.17, 0.02), rbox(1.2, 0.06, 0.12, MAT.nogueira, 0, 0.16, 0.12, 0.02), rbox(1.24, 0.05, 0.14, MAT.nogueira, 0, 0.93, -0.16, 0.01));
    for (let i = 0; i < 8; i++) { const x = -0.49 + i * 0.14; g.add(cyl(0.012, 0.3, MAT.ferro, x, 0.5, 0.17, 6), cyl(0.042, 0.17, MAT.papel, x, 0.52, 0.17, 12, 0.03), cyl(0.045, 0.14, MAT.papel, x, 0.98, -0.16, 12)); }
    for (let i = 0; i < 8; i++) { const x = -0.49 + i * 0.14, a = new T.Vector3(x, 0.98, -0.12), b = new T.Vector3(x, 0.69, 0.17), l = a.distanceTo(b), s = mesh(new T.CylinderGeometry(0.005, 0.005, l, 4), MAT.papel); s.position.copy(a).add(b).multiplyScalar(0.5); s.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize()); g.add(s); }
    const fixo = P.funde(g), rolo = group(mesh(new T.CylinderGeometry(0.075, 0.075, 1.16, 16), MAT.cobre)); rolo.children[0].rotation.z = Math.PI / 2;
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; rolo.add(at(rbox(1.16, 0.02, 0.02, MAT.latao, 0, -0.01, 0, 0.004), 0, Math.cos(a) * 0.078, Math.sin(a) * 0.078)); }
    rolo.position.set(0, 0.76, 0); const o = group(fixo, rolo); o.userData = { rolo, h: 1.1 }; return o;
  };
  const rodaZ = (r, x, y, z, m = MAT.ferro, w = 0.1) => { const c = mesh(new T.CylinderGeometry(r, r, w, 24), m, x, y, z); c.rotation.x = Math.PI / 2; return c; };
  /** Ford's Model T: all of them black, all of them the same. 2 units long, faces +x. */
  P.fordT = (c = 0x3A4148) => {
    const m = laca(c), g = group(rbox(1.75, 0.08, 0.5, m, 0, 0.3, 0, 0.02), rbox(0.55, 0.26, 0.42, m, 0.58, 0.36, 0, 0.04), rbox(0.05, 0.28, 0.4, MAT.latao, 0.87, 0.34, 0, 0.02), rbox(0.98, 0.3, 0.62, m, -0.27, 0.36, 0, 0.05), rbox(0.42, 0.12, 0.56, MAT.nogueira, -0.4, 0.62, 0, 0.04), rbox(1.02, 0.05, 0.66, m, -0.28, 1.12, 0, 0.02, 0.08));
    for (const x of [-0.75, 0.2]) for (const z of [-0.29, 0.29]) g.add(rbox(0.035, 0.5, 0.035, m, x, 0.64, z, 0.008));
    for (const x of [-0.62, 0.62]) for (const z of [-0.34, 0.34]) { g.add(rodaZ(0.25, x, 0.25, z, MAT.ferro, 0.06), rodaZ(0.2, x, 0.25, z, laca(0xE9DDC4), 0.07), rodaZ(0.05, x, 0.25, z, MAT.latao, 0.1), at(rbox(0.6, 0.03, 0.12, m, 0, 0, 0, 0.012), x, 0.5, z)); }
    for (const z of [-0.2, 0.2]) { const f = ball(0.075, MAT.latao, 0.93, 0.56, z, 14); g.add(f); }
    g.userData = { h: 1.2 }; return g;
  };
  /** The Benz of 1886: a bench, one small wheel in front, two big ones behind and the engine at the back. 2 units long, faces +x. */
  P.benz = () => {
    const g = group(), raios = (r, x, z) => { const w = group(mesh(new T.TorusGeometry(r, 0.022, 10, 40), MAT.ferro), rodaZ(0.05, 0, 0, 0, MAT.latao, 0.1)); for (let k = 0; k < 8; k++) { const s = rbox(0.014, r * 2, 0.014, MAT.latao, 0, -r, 0, 0.004), q = group(s); q.rotation.z = k * Math.PI / 8; w.add(q); } at(w, x, r, z); g.add(w); };
    raios(0.5, -0.45, 0.48); raios(0.5, -0.45, -0.48); raios(0.32, 0.85, 0);
    g.add(rbox(1.5, 0.05, 0.6, MAT.nogueira, 0.02, 0.52, 0, 0.015), rbox(0.42, 0.24, 0.72, laca('vermelho'), -0.25, 0.62, 0, 0.06), rbox(0.1, 0.42, 0.72, laca('vermelho'), -0.46, 0.8, 0, 0.04), rbox(0.42, 0.26, 0.4, MAT.cobre, -0.85, 0.5, 0, 0.05), cyl(0.026, 0.62, MAT.ferro, 0.55, 0.52, 0, 10), rbox(0.05, 0.03, 0.34, MAT.latao, 0.55, 1.13, 0, 0.01), rbox(0.05, 0.36, 0.07, MAT.ferro, 0.82, 0.24, 0.1, 0.01));
    const v = mesh(new T.TorusGeometry(0.34, 0.035, 10, 36), MAT.ferro, -0.85, 0.34, 0); v.rotation.x = Math.PI / 2; g.add(v); g.userData = { h: 1.2 }; return g;
  };
  /** A modern car, in any colour. 2 units long, faces +x. */
  P.carro = (c) => {
    const m = laca(c), g = group(rbox(2.0, 0.34, 0.94, m, 0, 0.2, 0, 0.1, 0.22), rbox(1.1, 0.34, 0.82, MAT.vidro, -0.1, 0.52, 0, 0.12, 0.2), rbox(0.86, 0.05, 0.76, m, -0.1, 0.84, 0, 0.02, 0.16));
    for (const x of [-0.6, 0.6]) for (const z of [-0.45, 0.45]) g.add(rodaZ(0.21, x, 0.21, z, MAT.ferro, 0.12), rodaZ(0.11, x, 0.21, z, MAT.prata, 0.14));
    for (const z of [-0.3, 0.3]) g.add(rbox(0.04, 0.1, 0.2, laca(0xFFF3C8), 0.98, 0.36, z, 0.02), rbox(0.04, 0.1, 0.18, laca('vermelho'), -0.98, 0.36, z, 0.02));
    g.userData = { h: 0.95 }; return g;
  };

  /* ---------- 3. Tables, papers, screens ---------- */
  P.mesa = (w, d, m = MAT.carvalho, h = 0.98) => { const g = group(rbox(w, 0.08, d, m, 0, h - 0.08, 0, 0.03)); for (const x of [-w / 2 + 0.14, w / 2 - 0.14]) for (const z of [-d / 2 + 0.13, d / 2 - 0.13]) g.add(cyl(0.05, h - 0.08, MAT.nogueira, x, 0, z, 14, 0.06)); g.userData = { h }; return g; };
  P.mesaRedonda = (r = 1, h = 0.98) => group(cyl(r, 0.08, MAT.carvalho, 0, h - 0.08, 0, 48), cyl(0.12, h - 0.1, MAT.nogueira, 0, 0, 0, 20), cyl(0.5, 0.06, MAT.nogueira, 0, 0, 0, 32));
  const T1 = (linhas, w, h, o = {}) => tex(Math.round(w * 420), Math.round(h * 420), (c, W, Hh) => {
    c.fillStyle = o.fundo || PAPEL; c.fillRect(0, 0, W, Hh); c.fillStyle = o.tinta || NAVY; c.textAlign = 'center'; c.textBaseline = 'middle';
    const n = linhas.length, tam = o.tam || Hh / (n + 1.2); linhas.forEach((l, i) => { let s = tam; do { c.font = `700 ${s}px Cambria, Georgia, serif`; s -= 2; } while (c.measureText(l).width > W * 0.88); c.fillText(l, W / 2, Hh * (i + 0.8) / (n + 0.6)); });
  });
  const face = (t, w, h) => { const m = mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: 0.9, envMapIntensity: 0.5 })); m.castShadow = false; return m; };
  /** A sheet of paper with a word on it, lying down (deitada) or upright. */
  P.folha = (linhas, w = 0.8, h = 1.05, o = {}) => { const g = group(rbox(w, h, 0.02, MAT.papel, 0, 0, 0, 0.008), at(face(T1([].concat(linhas), w * 0.94, h * 0.94, o), w * 0.94, h * 0.94), 0, h / 2, 0.0125)); if (o.deitada) { const q = group(g); g.rotation.x = -Math.PI / 2; g.position.z = h / 2; q.userData = { h: 0.05 }; return q; } g.userData = { h }; return g; };
  /** A laptop, open; the screen faces -x (towards the person who sits at -x). texto = what the screen shows. */
  P.portatil = (texto = ['empresa']) => { const s = group(rbox(0.62, 0.42, 0.025, MAT.prata, 0, 0, 0, 0.01), at(face(T1(texto, 0.56, 0.36, { fundo: '#cfe4f0' }), 0.56, 0.36), 0, 0.21, 0.015)); s.rotation.x = -0.22; s.position.set(0, 0.03, -0.2); const g = group(rbox(0.62, 0.03, 0.42, MAT.prata, 0, 0, 0, 0.01), rbox(0.52, 0.006, 0.2, MAT.escuro || MAT.ferro, 0, 0.03, -0.05, 0.002), s), o = group(g); g.rotation.y = -Math.PI / 2; o.userData = { h: 0.5 }; return o; };
  P.telemovel = () => group(rbox(0.12, 0.02, 0.24, MAT.ferro, 0, 0, 0, 0.008), rbox(0.1, 0.004, 0.2, laca('ceu'), 0, 0.02, 0, 0.001));
  /** A sign standing on two posts, as wide as its words need. */
  P.letreiro = (texto, w = 2, h = 0.5, o = {}) => { const y = o.y === undefined ? 1 : o.y, g = group(rbox(w + 0.12, h + 0.12, 0.08, o.escuro ? MAT.base : MAT.nogueira, 0, y, 0, 0.02), at(placa([].concat(texto), w, h, { fundo: o.escuro ? NAVY : PAPEL, tinta: o.escuro ? '#f6f3ec' : NAVY }), 0, y + h / 2 + 0.06, 0.046)); if (y > 0.05) for (const x of [-w * 0.36, w * 0.36]) g.add(cyl(0.045, y + 0.05, MAT.nogueira, x, 0, -0.02, 12)); g.userData = { h: y + h }; return g; };

  /* ---------- 4. Buildings ---------- */
  const janelas = (g, w, z, y0, linhas, cols, m = MAT.vidro) => { for (let r = 0; r < linhas; r++) for (let c = 0; c < cols; c++) g.add(rbox(w / cols * 0.56, 0.42, 0.04, m, (c - (cols - 1) / 2) * w / cols, y0 + r * 0.78, z, 0.02)); };
  /** An office building, 3 wide and about 4.4 tall. */
  P.empresa = (texto = 'EMPRESA') => { const g = group(rbox(3, 4, 2, fosco(0xDDE7ED), 0, 0, 0, 0.04), rbox(3.16, 0.16, 2.16, MAT.cal, 0, 4, 0, 0.03), rbox(0.7, 0.95, 0.06, MAT.vidro, 0, 0, 1.01, 0.02), rbox(1.9, 0.44, 0.1, MAT.base, 0, 1.04, 1.02, 0.02), at(placa([texto], 1.8, 0.38, { fundo: NAVY, tinta: '#f6f3ec' }), 0, 1.26, 1.078)); janelas(g, 2.7, 1.01, 1.72, 3, 4); g.userData = { h: 4.2 }; return g; };
  /** A factory with a saw-tooth roof and a chimney. 5.2 wide. */
  P.fabricaGrande = (texto) => {
    const tijolo = fosco(0xD9A48C), g = group(rbox(5, 2.1, 2.6, tijolo, 0, 0, 0, 0.03), rbox(1.15, 1.35, 0.06, MAT.ferro, 1.55, 0, 1.31, 0.02), cyl(0.3, 4.4, tijolo, 2.0, 0, -0.75, 26, 0.22), cyl(0.27, 0.16, MAT.cal, 2.0, 4.36, -0.75, 26));
    for (let i = 0; i < 4; i++) { const s = new T.Shape([new T.Vector2(-0.62, 0), new T.Vector2(0.62, 0), new T.Vector2(0.62, 0.72)]); g.add(mesh(new T.ExtrudeGeometry(s, { depth: 2.56, bevelEnabled: false }), MAT.telhado, -1.87 + i * 1.247, 2.1, -1.28)); }
    for (let i = 0; i < 4; i++) g.add(rbox(0.56, 0.6, 0.05, MAT.vidro, -2.1 + i * 0.78, 0.95, 1.3, 0.02));
    if (texto) g.add(rbox(2.3, 0.44, 0.08, MAT.base, -0.95, 1.62, 1.32, 0.02), at(placa([texto], 2.2, 0.38, { fundo: NAVY, tinta: '#f6f3ec' }), -0.95, 1.84, 1.368));
    g.userData = { h: 4.6 }; return g;
  };
  /** A room of a house, open to the front: floor, two walls, window, lamp, plant. 4.6 wide. */
  P.casaAberta = () => {
    const par = fosco(0xF3E7D3), g = group(rbox(4.6, 0.08, 3.0, MAT.carvalho, 0, 0, 0, 0.02), rbox(4.6, 3.0, 0.12, par, 0, 0.08, -1.46, 0.02), rbox(0.12, 3.0, 3.0, par, -2.26, 0.08, 0, 0.02));
    const teto = telhado(5.2, 1.3, 3.3, MAT.telhado, 0, 3.08, -0.0); g.add(teto, rbox(1.2, 1.0, 0.06, MAT.cal, 0.9, 1.3, -1.4, 0.02), rbox(1.04, 0.84, 0.07, MAT.vidro, 0.9, 1.38, -1.39, 0.02), rbox(0.05, 0.84, 0.09, MAT.cal, 0.9, 1.38, -1.38, 0.01));
    g.add(rbox(1.1, 0.05, 0.26, MAT.nogueira, -1.2, 1.9, -1.28, 0.01)); ['azul', 'ouro', 'laranja', 'verde', 'roxo'].forEach((c, i) => g.add(rbox(0.1, 0.32 + (i % 2) * 0.06, 0.2, laca(c), -1.55 + i * 0.13, 1.95, -1.28, 0.01)));
    g.add(cyl(0.16, 0.26, MAT.telhado, 1.95, 0.08, -1.1, 18, 0.2), ball(0.3, MAT.copa, 1.95, 0.62, -1.1, 16), ball(0.22, MAT.copa2, 2.08, 0.86, -1.05, 14)); g.userData = { h: 4.4 }; return g;
  };
  P.centroEmprego = () => { const g = group(rbox(4.6, 2.3, 1.8, MAT.cal, 0, 0, 0, 0.03), rbox(4.8, 0.14, 2.0, laca('azul'), 0, 2.3, 0, 0.03), rbox(0.9, 1.4, 0.06, MAT.vidro, 1.3, 0, 0.91, 0.02), rbox(3.9, 0.5, 0.1, MAT.base, 0, 1.6, 0.92, 0.02), at(placa(['CENTRO DE EMPREGO'], 3.7, 0.42, { fundo: NAVY, tinta: '#f6f3ec' }), 0, 1.85, 0.978)); for (const x of [-1.5, -0.4]) g.add(rbox(0.8, 0.75, 0.05, MAT.vidro, x, 0.6, 0.91, 0.02)); g.userData = { h: 2.4 }; return g; };
  P.arvoreGrande = (k = 1) => arvore(0, 0, 3.6 * k);
  return P;
};
