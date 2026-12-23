/* ==========================================================================
   The 3D pieces of lessons 1 to 10 in the light look (22 December 2026).
   Loaded before estudio3d.js, which calls it once and hands it its tools (H): materials,
   rounded boxes, pawns, flags, signs. The pieces of lesson 4 are in estudio3d.js itself.

   The rule for every piece: it is a word of the sentence it illustrates. «O fundo comum» is a
   jar where countries put coins; «a fronteira» is a barrier; a government that cannot act is a
   law book that stops at that barrier.

   In CAPITULOS (mundo3d.js) a piece is { tipo, m: [x, z] } on the page or { tipo, em: place } on
   the map. The words written on a piece are parameters (texto, titulo, linhas), so they are
   changed in CAPITULOS and not here. A sign leans back more on the map, which is seen from above.
   ========================================================================== */
window.MODELOS3D = function (H) {
  "use strict";
  const { T, MAT, cor, tex, laca, fosco, brilho, mesh, group, anchor, ease, clamp, rbox, cyl, ball, torno, pawn, telhado, casa, arvore, terra, placa, bandeira, delegado, VINTE } = H;
  const NAVY = "#22384c", PAPEL = "#fffdf6";
  const LUGARES = ["azul", "laranja", "verde", "ouro", "roxo", "vermelho", "ceu", "creme"];
  const tijolo = fosco(0xd9a48c), agua = new T.MeshPhysicalMaterial({ color: 0x9fcbe0, roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.75 }), lama = fosco(0x9a7048, { roughness: 0.5 });
  const cristal = new T.MeshPhysicalMaterial({ color: 0xd6e8f0, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.28, envMapIntensity: 1.4, depthWrite: false });
  const at = (o, x, y, z, ry) => { o.position.set(x, y, z); if (ry !== undefined) o.rotation.y = ry; return o; };
  const hop = (t, k = 0, a = 0.1) => Math.abs(Math.sin(t * 6 + k)) * a;
  /** A clock that starts again each time the piece comes back on stage. */
  const relogio = () => { let age = 0, last = -9; return (t, dt) => { if (t - last > 1) age = 0; last = t; age += dt; return age; }; };
  /** A sign on two legs. p.em = it stands on the map, so it leans back to be read from above. */
  function letreiro(p, texto, w = 1.4, h = 0.36, o = {}) {
    const s = group(rbox(w + 0.08, h + 0.08, 0.05, o.escuro ? MAT.base : MAT.nogueira, 0, 0, 0, 0.015), placa([].concat(texto), w, h, { y: h / 2 + 0.04, z: 0.031, fundo: o.escuro ? NAVY : PAPEL, tinta: o.escuro ? "#f6f3ec" : NAVY }));
    s.rotation.x = p.em ? -0.8 : -0.22; return s;
  }
  const chapa = (texto, w, h, fundo = PAPEL, tinta = NAVY) => placa([].concat(texto), w, h, { fundo, tinta });
  /** A sheet or page with a title and short lines, drawn large. */
  function pagina(titulo, linhas, w, h, o = {}) {
    const W = 700, Hh = Math.round(W * h / w), t = tex(W, Hh, (c) => {
      c.fillStyle = o.fundo || "#fffaf0"; c.fillRect(0, 0, W, Hh); c.fillStyle = NAVY; c.textAlign = "center"; c.textBaseline = "middle";
      let y = Hh * 0.1;
      const titulos = [].concat(titulo); let size = o.titulo || 88;
      const fit = (l, s, max) => { let k = s; do { c.font = `700 ${k}px Georgia, serif`; k -= 3; } while (c.measureText(l).width > max); return k + 3; };
      titulos.forEach((l) => { size = Math.min(size, fit(l, size, W * 0.88)); }); y = Math.max(y, size * 0.72); titulos.forEach((l) => { c.font = `700 ${size}px Georgia, serif`; c.fillText(l, W / 2, y); y += size * 1.15; });
      if (linhas && linhas.length) { c.fillRect(W / 2 - 90, y - size * 0.4, 180, 6); y += 18; }
      const room = (Hh * 0.95 - y) / Math.max(1, linhas.length), CORES = ["#86aed0", "#97bf92", "#ebcb7c", "#e9a67f", "#b39fd2"];
      linhas.forEach((l, i) => { const s = fit(l, Math.min(o.letra || 66, room * 0.8), W * (o.bolas ? 0.72 : 0.88)), yy = y + room * (i + 0.5); if (o.bolas) { c.fillStyle = CORES[i % 5]; c.beginPath(); c.arc(80, yy, Math.min(34, room * 0.32), 0, 7); c.fill(); c.fillStyle = NAVY; c.textAlign = "left"; c.font = `700 ${s}px Georgia, serif`; c.fillText(l, 135, yy + 3); } else { c.font = `700 ${s}px Georgia, serif`; c.fillText(l, W / 2, yy); } });
    });
    const m = mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: 0.9, envMapIntensity: 0.5 })); m.castShadow = false; return m;
  }
  const moeda = (r = 0.2, m = MAT.moeda) => { const c = cyl(r, 0.06, m, 0, 0, 0, 28); c.geometry.translate(0, -0.03, 0); return c; };
  const pilha = (n, r = 0.2, m = MAT.moeda) => { const g = group(); for (let i = 0; i < n; i++) g.add(cyl(r, 0.07, m, ((i * 7) % 3 - 1) * 0.012, i * 0.076, ((i * 5) % 3 - 1) * 0.012, 28)); return g; };
  const nota = (w = 0.5) => { const g = group(rbox(w, 0.02, w * 0.52, laca(0xb9d3b0, { clearcoat: 0.1 }), 0, 0, 0, 0.004)); g.add(cyl(w * 0.14, 0.004, MAT.papel, 0, 0.02, 0, 20)); return g; };
  const roda = (r, x, y, z) => { const c = mesh(new T.CylinderGeometry(r, r, 0.08, 20), MAT.ferro, x, y, z); c.rotation.x = Math.PI / 2; return c; };
  const caixote = (c = "foco", k = 1) => { const g = group(rbox(0.5, 0.3, 0.36, fosco(0xc9a071), 0, 0, 0, 0.015)); for (let i = 0; i < 6; i++) g.add(ball(0.085, laca(c), -0.15 + (i % 3) * 0.15, 0.33, -0.08 + Math.floor(i / 3) * 0.16, 12)); g.scale.setScalar(k); return g; };
  function mala(c = "laranja") { return group(rbox(0.3, 0.22, 0.12, laca(c), 0, 0, 0, 0.025), rbox(0.1, 0.05, 0.03, MAT.ferro, 0, 0.21, 0, 0.01)); }
  /** Glides a list of things along a path [[x, y, z]…]; each one grows at the start and shrinks at the end. */
  function corrente(g, coisas, pts, vel = 0.25) {
    const c = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)), false, "catmullrom", 0.3); coisas.forEach((o) => g.add(o));
    return (t, on = 1) => coisas.forEach((o, i) => { const u = (t * vel + i / coisas.length) % 1; c.getPointAt(u, o.position); o.scale.setScalar(Math.max(0.001, on * clamp(Math.min(u, 1 - u) * 9))); o.visible = on > 0.02; });
  }

  const P = {};
  /* ======================================================================
     Things that several lessons use
     ====================================================================== */
  /** A government: stone steps, columns, a flag. texto = the word on the front. */
  P.governo = (p) => {
    const g = group(rbox(2.0, 0.1, 1.3, MAT.pedra, 0, 0, 0, 0.02), rbox(1.8, 0.1, 1.14, MAT.pedra, 0, 0.1, 0, 0.02), rbox(1.36, 0.74, 0.62, MAT.cal, 0, 0.2, -0.14, 0.01), rbox(0.26, 0.5, 0.03, MAT.porta, 0, 0.2, 0.18, 0.01), rbox(1.66, 0.24, 1.0, MAT.cal, 0, 0.94, 0, 0.02), telhado(1.7, 0.34, 1.04, laca(p.cor || "azul"), 0, 1.18, 0));
    for (let i = 0; i < 6; i++) g.add(cyl(0.06, 0.74, MAT.cal, -0.7 + i * 0.28, 0.2, 0.38, 16, 0.05));
    const s = chapa(p.texto || "GOVERNO", 1.5, 0.2); s.position.set(0, 1.06, 0.505); g.add(s);
    const f = bandeira(p.cor || "azul", 0.9, 0.85); f.position.set(0, 1.45, 0); g.add(f);
    g.userData = { h: 2.3, ancoras: { porta: anchor(g, 0, 0.6, 0.4) }, vive: (t) => f.userData.vive(t) }; return g;
  };
  /** An open book on a stand: titulo and linhas on the left page, the signatures (selos) on the right one. */
  P.documento = (p) => {
    const n = p.selos === undefined ? 8 : p.selos, cols = n > 24 ? 9 : n > 12 ? 5 : n > 4 ? 4 : 2, rows = Math.ceil(n / cols);
    const L = pagina(p.titulo || "TRATADO", p.linhas || [], 1.04, 1.3, { bolas: p.bolas !== false, letra: p.letra }), R = pagina(p.direita || (n ? "assinam" : " "), p.linhasDir || [], 1.04, 1.3, { titulo: n ? 60 : 80 });
    for (const [m, x] of [[L, -0.545], [R, 0.545]]) { m.rotation.x = -Math.PI / 2; m.position.set(x, 0.075, 0); }
    const b = group(rbox(2.28, 0.05, 1.44, laca(p.cor || "navy"), 0, 0, 0, 0.02), rbox(1.07, 0.05, 1.34, MAT.papel, -0.545, 0.022, 0, 0.012), rbox(1.07, 0.05, 1.34, MAT.papel, 0.545, 0.022, 0, 0.012), L, R);
    const seals = [], r = Math.min(0.09, 0.42 / cols, 0.5 / rows);
    for (let i = 0; i < n; i++) { const c = VINTE[i % 20], s = cyl(r, 0.028, laca(p.coresSelos ? p.coresSelos[i % p.coresSelos.length] : c === "creme" ? "cinza" : c), 0.545 + ((i % cols) - (cols - 1) / 2) * (0.9 / cols), 0.072, -0.3 + (rows > 1 ? Math.floor(i / cols) / (rows - 1) : 0.4) * 0.8, 20); b.add(s); seals.push(s); }
    b.rotation.x = p.em ? 0.25 : 0.55; b.position.y = p.em ? 0.3 : 0.4;
    const g = group(b, rbox(1.7, 0.36, 0.5, MAT.nogueira, 0, 0, -0.2, 0.03)), clock = relogio();
    g.userData = { h: 1.0, ancoras: { selos: anchor(b, 0.6, 0.05, 0.6), texto: anchor(b, -0.6, 0.1, -0.6) }, vive(t, s, dt) { const age = clock(t, dt); seals.forEach((o, i) => { const k = clamp((age - 1.2 - i * Math.min(0.2, 3 / n)) * 4); o.visible = k > 0; o.position.y = 0.072 + (1 - k) * 0.35; }); } };
    return g;
  };
  /** One page on an easel: titulo and linhas. */
  P.quadro = (p) => {
    const w = p.w || 1.9, h = p.h || 1.5, s = pagina(p.titulo || "", p.linhas || [], w, h, { letra: p.letra || 58, titulo: p.tam || 80, bolas: p.bolas, fundo: p.fundo }); s.position.set(0, h / 2 + 0.04, 0.045);
    const b = group(rbox(w + 0.12, h + 0.1, 0.07, laca(p.cor || "navy"), 0, 0, 0, 0.02), s); b.position.y = 0.45; b.rotation.x = p.em ? -0.7 : -0.16;
    const g = group(b, at(rbox(0.07, 0.95, 0.07, MAT.nogueira, 0, 0, 0, 0.01), -w * 0.34, 0, 0.02), at(rbox(0.07, 0.95, 0.07, MAT.nogueira, 0, 0, 0, 0.01), w * 0.34, 0, 0.02), rbox(w * 0.9, 0.06, 0.2, MAT.nogueira, 0, 0.42, 0.06, 0.01));
    g.userData = { h: h + 0.6 }; return g;
  };
  /** The laws of one country: a thick book, standing, with its title. bate: it runs into something and shakes. */
  P.leis = (p) => {
    const k = 0.26, b = group(rbox(0.96, 1.16, k, laca(p.cor || "azul"), 0, 0, 0, 0.02), rbox(0.9, 1.1, k - 0.06, MAT.papel, 0.05, 0.03, 0, 0.005)), s = chapa(p.texto || "LEIS", 0.82, 0.62); s.position.set(0, 0.62, k / 2 + 0.006); b.add(s);
    b.rotation.x = p.em ? -0.75 : -0.35; b.position.y = 0.05; const g = group(b);
    g.userData = { h: 1.15, anda: !!p.anda, vive(t, q) { b.rotation.z = q.bate ? Math.sin(t * 16) * 0.05 * Math.max(0, Math.sin(t * 2.2)) : 0; } }; return g;
  };
  /** A border barrier. aberta: the arm goes up. comp = length; it runs from north to south unless r is given. */
  P.cancela = (p) => {
    const L = p.comp || 2, n = Math.max(4, Math.round(L / 0.3)), red = laca(0xd98379), white = laca(0xffffff), arm = group();
    for (let i = 0; i < n; i++) arm.add(rbox(0.13, 0.13, L / n, i % 2 ? red : white, 0, -0.065, (i + 0.5) * L / n, 0.02));
    arm.position.set(0, 0.62, -L / 2); const box = group(rbox(0.5, 0.85, 0.5, MAT.cal, 0, 0, 0, 0.02), rbox(0.6, 0.07, 0.6, MAT.telhado, 0, 0.85, 0, 0.02), rbox(0.02, 0.3, 0.3, MAT.vidro, 0.25, 0.42, 0, 0.004), rbox(0.3, 0.3, 0.02, MAT.vidro, 0, 0.42, 0.25, 0.004)); box.position.set(0, 0, -L / 2 - 0.42);
    const g = group(arm, box, cyl(0.07, 0.72, MAT.ferro, 0, 0, -L / 2, 14), cyl(0.05, 0.6, MAT.ferro, 0, 0, L / 2, 12)); let k = p.aberta ? 1 : 0;
    g.userData = { h: 1.0, ancoras: { braco: anchor(g, 0, 0.75, 0) }, vive(t, q, dt) { k = ease(k, q.aberta ? 1 : 0, dt, 3); arm.rotation.x = -k * 1.25; } }; return g;
  };
  /** A factory. rio: a pipe that pours dirty water. parada: no smoke. */
  P.fabrica = (p) => {
    const g = group(rbox(1.5, 0.62, 0.9, tijolo, 0, 0, 0, 0.015), cyl(0.11, 1.5, tijolo, 0.52, 0, -0.28, 18, 0.085), cyl(0.12, 0.06, MAT.cal, 0.52, 1.36, -0.28, 18), rbox(0.3, 0.38, 0.03, MAT.porta, 0.45, 0, 0.45, 0.008));
    for (let i = 0; i < 3; i++) { const s = new T.Shape([new T.Vector2(-0.24, 0), new T.Vector2(0.24, 0), new T.Vector2(0.24, 0.3)]), e = new T.ExtrudeGeometry(s, { depth: 0.88, bevelEnabled: false }); g.add(mesh(e, MAT.telhado, -0.5 + i * 0.49, 0.62, -0.44)); }
    for (let i = 0; i < 3; i++) g.add(rbox(0.2, 0.2, 0.02, MAT.vidro, -0.55 + i * 0.3, 0.26, 0.45, 0.004));
    const smoke = [0, 1, 2, 3].map((i) => { const b = ball(0.13, new T.MeshStandardMaterial({ color: 0xbfc4c6, transparent: true, opacity: 0.7, roughness: 1 }), 0.52, 1.5, -0.28, 14); b.castShadow = false; g.add(b); return b; });
    let pour = null; if (p.rio) { const cano = mesh(new T.CylinderGeometry(0.1, 0.1, 0.5, 18), MAT.ferro, -0.95, 0.24, 0.2); cano.rotation.z = Math.PI / 2; g.add(cano); pour = corrente(g, Array.from({ length: 9 }, () => ball(0.09, lama, 0, 0, 0, 10)), [[-1.15, 0.24, 0.2], [-1.4, 0.12, 0.24], [-1.52, -0.05, 0.3]], 0.9); }
    g.userData = { h: 1.7, ancoras: { cano: anchor(g, -1.3, 0.3, 0.2) }, vive(t, q) { smoke.forEach((s, i) => { const u = (t * 0.28 + i / 4) % 1; s.position.set(0.52 + u * 0.35, 1.5 + u * 0.9, -0.28); s.scale.setScalar(q.parada ? 0.001 : 0.5 + u * 1.2); s.material.opacity = 0.65 * (1 - u); }); if (pour) pour(t); } }; return g;
  };
  /** Countries around one round table, all of the same height, each with its flag. cores = list of colours; texto = words on the table; sai = number of the seat whose delegate walks away. */
  P.cimeira = (p) => {
    const n = p.n || 8, k = n > 12 ? 0.62 : 0.8, R = Math.max(0.75, n * 0.5 * k / Math.PI * 1.25), C = p.cores || LUGARES;
    const top = torno([[0.001, 0.52], [R * 0.9, 0.52], [R, 0.54], [R + 0.04, 0.57], [R, 0.62], [R * 0.92, 0.63], [0.001, 0.63]], 64), g = group(mesh(top, MAT.nogueira), cyl(R * 0.86, 0.012, MAT.feltro, 0, 0.628, 0, 64), cyl(R * 0.32, 0.52, MAT.nogueira, 0, 0, 0, 32, R * 0.2));
    if (p.texto) { const s = placa([].concat(p.texto), R * 1.5, R * 0.75, { tinta: "#f6f3ec" }); s.rotation.x = -Math.PI / 2; s.position.y = 0.645; g.add(s); }
    const seats = []; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI * 2 + Math.PI / 2, d = delegado(C[i % C.length]), h = group(d); d.scale.setScalar(k); h.position.set(Math.cos(a) * (R + 0.42), 0, Math.sin(a) * (R + 0.42)); g.add(h); seats.push({ h, a, s: 0, out: 0, vive: d.userData.vive }); }
    const clock = relogio(), anc = { mesa: anchor(g, 0, 0.7, 0) }; seats.forEach((o, i) => { anc["l" + i] = anchor(o.h, 0, 1.1, 0); });
    g.userData = { h: 1.25, ancoras: anc, vive(t, q, dt) { const age = clock(t, dt); seats.forEach((o, i) => { o.s = ease(o.s, age > 0.3 + i * Math.min(0.15, 1.6 / n) ? 1 : 0, dt, 5); o.h.scale.setScalar(Math.max(0.001, o.s)); o.out = ease(o.out, q.sai === i ? 1 : 0, dt, 1.2); const r = R + 0.42 + o.out * 1.7; o.h.position.set(Math.cos(o.a) * r, o.out > 0.02 && o.out < 0.97 ? hop(t) : 0, Math.sin(o.a) * r); o.vive(t + i); }); } };
    return g;
  };
  /** The headquarters of an organisation, with its name on the front. */
  P.casaorg = (p) => {
    const g = group(rbox(1.9, 0.1, 1.2, MAT.pedra, 0, 0, 0, 0.03), rbox(1.6, 1.15, 0.8, MAT.vidro, 0, 0.1, 0, 0.03), rbox(1.72, 0.1, 0.92, MAT.cal, 0, 1.25, 0, 0.02));
    for (let f = 1; f < 5; f++) g.add(rbox(1.64, 0.03, 0.84, MAT.cal, 0, 0.1 + f * 0.23, 0, 0.004)); for (let i = 0; i < 7; i++) g.add(rbox(0.03, 1.15, 0.84, MAT.cal, -0.78 + i * 0.26, 0.1, 0, 0.004));
    const s = letreiro(p, p.texto || "SEDE", p.lt || 1.5, p.at || 0.46, { escuro: true }); s.position.set(0, 1.35, 0.3); g.add(s); const f = bandeira(p.cor || "ceu", 1, 1.5); f.position.set(1.15, 0, 0.3); g.add(f);
    g.userData = { h: 2.0, vive: (t) => f.userData.vive(t) }; return g;
  };
  /** A hospital: white, with a green cross. */
  P.hospital = (p) => {
    const cross = laca(0x6fa77a), g = group(rbox(1.9, 0.08, 1.2, MAT.pedra, 0, 0, 0, 0.02), rbox(1.6, 0.85, 0.85, MAT.cal, 0, 0.08, 0, 0.02), rbox(0.7, 0.5, 0.7, MAT.cal, 0, 0.93, 0, 0.02), rbox(0.36, 0.12, 0.04, cross, 0, 1.13, 0.36, 0.01), rbox(0.12, 0.36, 0.04, cross, 0, 1.01, 0.36, 0.01), rbox(0.34, 0.4, 0.03, MAT.vidro, 0, 0.08, 0.43, 0.005));
    for (const x of [-0.6, -0.35, 0.35, 0.6]) for (const y of [0.25, 0.6]) g.add(rbox(0.15, 0.2, 0.02, MAT.vidro, x, y, 0.43, 0.004));
    g.userData = { h: 1.6 }; return g;
  };
  /** A field tent with an open door. cruz: a tent of doctors, with beds inside; n = how many tents. */
  P.tenda = (p) => {
    const g = group(), n = p.n || 1, pano = laca(p.cor || "creme", { clearcoat: 0, roughness: 0.9 });
    for (let i = 0; i < n; i++) { const t = group(telhado(1.1, 0.8, 1.2, pano, 0, 0, 0), telhado(0.5, 0.56, 0.02, MAT.porta, 0, 0, 0.605), cyl(0.02, 0.95, MAT.poste, 0, 0, 0.62, 8)); t.position.set((i % 3 - (Math.min(n, 3) - 1) / 2) * 1.35, 0, -Math.floor(i / 3) * 1.4); g.add(t); }
    if (p.cruz) { const v = laca(0x6fa77a), s = group(rbox(0.56, 0.56, 0.04, MAT.papel, 0, 0, 0, 0.02), rbox(0.36, 0.12, 0.03, v, 0, 0.22, 0.03, 0.006), rbox(0.12, 0.36, 0.03, v, 0, 0.1, 0.03, 0.006)); s.position.set(0, 0.82, 0.5); s.rotation.x = p.em ? -0.7 : -0.15; g.add(s); }
    g.userData = { h: p.cruz ? 1.45 : 0.95 }; return g;
  };
  /** Scientific, not scary: a ball with the spikes seen in the pictures of the coronavirus. */
  const geoVirus = (() => { const pts = []; for (let i = 0; i < 26; i++) { const y = 1 - 2 * (i + 0.5) / 26, a = i * 2.39996; pts.push(new T.Vector3(Math.cos(a) * Math.sqrt(1 - y * y), y, Math.sin(a) * Math.sqrt(1 - y * y))); } return pts; })();
  function virus(r, c = "vermelho") {
    const m = laca(c, { clearcoat: 0.3 }), g = group(ball(r, m, 0, 0, 0, 26)), k = laca(0xb9574c);
    geoVirus.forEach((d) => { const s = group(cyl(r * 0.05, r * 0.24, m, 0, 0, 0, 8), ball(r * 0.12, k, 0, r * 0.28, 0, 10)); s.position.copy(d).multiplyScalar(r * 0.96); s.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); g.add(s); }); return g;
  }
  P.virus = (p) => { const v = virus(0.34, p.cor); const g = group(v); g.userData = { h: 1.1, anda: false, vive(t) { v.position.y = 0.6 + Math.sin(t * 2 + (p.fase || 0)) * 0.08; v.rotation.y = t * 0.5; v.rotation.x = t * 0.3; } }; return g; };
  function frasco(texto = "VACINA") { const s = chapa(texto, 0.4, 0.17); s.position.set(0, 0.3, 0.226); return group(cyl(0.2, 0.55, cristal, 0, 0, 0, 28), cyl(0.17, 0.4, laca("ceu", { transparent: true, opacity: 0.85 }), 0, 0.02, 0, 24), cyl(0.11, 0.1, cristal, 0, 0.55, 0, 20), cyl(0.13, 0.12, MAT.latao, 0, 0.62, 0, 20), rbox(0.42, 0.19, 0.02, MAT.papel, 0, 0.21, 0.205, 0.004), s); }
  function seringa() { const s = group(cyl(0.09, 0.7, cristal, 0, 0, 0, 20), cyl(0.075, 0.42, laca("ceu"), 0, 0.02, 0, 18), cyl(0.012, 0.38, MAT.prata, 0, -0.36, 0, 8), cyl(0.03, 0.42, MAT.cal, 0, 0.5, 0, 10), cyl(0.11, 0.03, MAT.cal, 0, 0.92, 0, 18), rbox(0.36, 0.03, 0.1, MAT.cal, 0, 0.69, 0, 0.008)); return s; }
  P.vacina = (p) => { const s = seringa(); s.position.set(0.5, 0.42, 0.1); s.rotation.z = -0.35; const g = group(frasco(p.texto), s); if (p.em) g.children[0].rotation.x = -0.4; g.userData = { h: 1.1 }; return g; };
  /** The end of smallpox: vaccination on every side, and the virus shrinks until nothing is left. */
  P.variola = () => {
    const v = virus(0.95), ring = [], g = group(v); for (let i = 0; i < 6; i++) { const a = Math.PI * (0.08 + i * 0.168), s = seringa(), h = group(s); s.rotation.z = Math.PI / 2 - 0.12; h.position.set(Math.cos(a) * -2.5, 0.9, Math.sin(a) * 0.9 - 0.2); h.rotation.y = -a; g.add(h); ring.push({ h, a }); }
    const clock = relogio(), ano = chapa("1980", 1.8, 0.8, null); ano.position.set(0, 0.8, 0.1); ano.material.transparent = true; g.add(ano);
    g.userData = { h: 2.2, ancoras: { centro: anchor(g, 0, 1.3, 0) }, vive(t, q, dt) { const age = q.pronto ? 99 : clock(t, dt), k = clamp((age - 1.5) / 6); v.scale.setScalar(Math.max(0.001, 1 - k)); v.position.y = 1.1; v.visible = k < 0.99; v.rotation.y = t * 0.4; ano.visible = k > 0.95; ring.forEach((o, i) => { const u = Math.max(0, Math.sin(t * 2.4 + i)); o.h.position.x = Math.cos(o.a) * -(2.5 - u * 0.4 - k * 0.4); }); } };
    return g;
  };
  /** A dove with an olive branch. */
  P.pomba = (p) => {
    const s = new T.Shape(); s.moveTo(-0.9, 0.16); s.quadraticCurveTo(-0.72, 0.34, -0.52, 0.2); s.quadraticCurveTo(-0.2, 0.0, 0.25, 0.08); s.lineTo(0.85, 0.3); s.lineTo(0.72, -0.02); s.lineTo(0.8, -0.22); s.quadraticCurveTo(0.2, -0.42, -0.25, -0.3); s.quadraticCurveTo(-0.6, -0.2, -0.68, 0.06); s.closePath();
    const w = new T.Shape(); w.moveTo(-0.25, 0); w.quadraticCurveTo(-0.1, 0.65, 0.4, 0.95); w.quadraticCurveTo(0.5, 0.45, 0.3, 0); w.closePath();
    const o = { depth: 0.1, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 }, m = laca(0xffffff), b = mesh(new T.ExtrudeGeometry(s, o), m, 0, 0, -0.05), a1 = group(mesh(new T.ExtrudeGeometry(w, Object.assign({}, o, { depth: 0.03 })), m)), a2 = a1.clone(); a1.position.set(0, 0.02, 0.08); a2.position.set(0.05, 0.02, -0.1);
    const ramo = group(); for (let i = 0; i < 5; i++) { const l = ball(0.06, MAT.copa, -0.06 * i, -0.05 * i, i % 2 ? 0.05 : -0.05, 8); l.scale.set(1.3, 0.5, 0.7); ramo.add(l); } ramo.position.set(-0.92, 0.08, 0);
    const d = group(b, a1, a2, ramo, ball(0.025, MAT.ferro, -0.68, 0.2, 0.1, 8)), g = group(d); d.position.y = 1; g.userData = { h: 2, vive(t) { const k = Math.sin(t * 3.2); a1.rotation.x = 0.35 + k * 0.4; a2.rotation.x = -0.35 - k * 0.4; d.position.y = 1 + Math.sin(t * 1.4) * 0.1; if (p.em) d.rotation.x = -0.6; } }; return g;
  };
  /** Collective defence: one shield that stands before all. texto = the word on it. */
  P.escudo = (p) => {
    const s = new T.Shape(); s.moveTo(-0.8, 0.85); s.quadraticCurveTo(0, 1.1, 0.8, 0.85); s.quadraticCurveTo(0.85, -0.35, 0, -1.0); s.quadraticCurveTo(-0.85, -0.35, -0.8, 0.85); s.closePath();
    const o = (d) => ({ depth: d, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 }), rim = mesh(new T.ExtrudeGeometry(s, o(0.1)), MAT.prata), face = mesh(new T.ExtrudeGeometry(s, o(0.06)), laca(p.cor || "navy"), 0, 0.02, 0.09); face.scale.set(0.86, 0.86, 1);
    const b = group(rim, face); if (p.texto) { const w = placa([p.texto], 1.25, 0.42, { tinta: "#f6f3ec" }); w.position.set(0, 0.25, 0.21); b.add(w); } b.position.y = 1.1; b.rotation.x = p.em ? -0.7 : -0.12;
    const g = group(b); g.userData = { h: 2.1, vive(t) { b.rotation.y = Math.sin(t * 0.9) * 0.16; } }; return g;
  };
  /** A football: white leather with twelve dark patches, as in the classic ball. */
  P.bola = () => {
    const phi = (1 + Math.sqrt(5)) / 2, V = []; for (const a of [-1, 1]) for (const b of [-phi, phi]) V.push([0, a, b], [a, b, 0], [b, 0, a]);
    const b = group(ball(0.5, laca(0xffffff, { roughness: 0.5 }), 0, 0, 0, 36)); V.forEach((v) => { const d = new T.Vector3(...v).normalize(), c = mesh(new T.CylinderGeometry(0.17, 0.17, 0.03, 5), MAT.ardosia); c.position.copy(d).multiplyScalar(0.488); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); b.add(c); });
    b.position.y = 0.5; const g = group(b); g.userData = { h: 1.1, vive(t) { b.rotation.y = t * 0.7; b.rotation.x = Math.sin(t * 0.5) * 0.4; b.position.y = 0.5 + Math.abs(Math.sin(t * 2.2)) * 0.35; } }; return g;
  };
  P.taca = () => { const g = group(rbox(0.6, 0.2, 0.6, MAT.nogueira, 0, 0, 0, 0.02), mesh(torno([[0.2, 0], [0.18, 0.08], [0.06, 0.2], [0.06, 0.45], [0.26, 0.6], [0.36, 0.95], [0.34, 1.0], [0.24, 0.66], [0.001, 0.56]], 40), MAT.moeda, 0, 0.2, 0)); for (const s of [-1, 1]) { const h = mesh(new T.TorusGeometry(0.17, 0.03, 10, 24), MAT.moeda, s * 0.38, 0.98, 0); g.add(h); } g.userData = { h: 1.35 }; return g; };
  P.placar = (p) => { const s = letreiro(p, p.texto, p.w || 1.8, p.h || 0.46, { escuro: p.escuro }), g = group(s); g.userData = { h: 0.7 }; return g; };
  P.casas = (p) => { const g = group(casa(-0.5, 0, 0.15, 1), casa(0.3, -0.3, -0.1, 0.9), arvore(0.8, 0.1, 1.1), arvore(-1, -0.1, 0.9)); g.userData = { h: 0.7 }; return g; };
  P.arvores = (p) => { const g = group(), n = p.n || 4; for (let i = 0; i < n; i++) g.add(arvore((i % 3 - 1) * 0.42 + (Math.floor(i / 3) % 2) * 0.2, -Math.floor(i / 3) * 0.4, 1.2 + (i % 2) * 0.3)); g.userData = { h: 0.8 }; return g; };
  /** The virus jumps over a closed barrier, again and again: it does not stop at the border. */
  P.viruspassa = () => {
    const vs = [0, 1, 2].map(() => virus(0.27)), g = group(...vs);
    g.userData = { h: 1.4, vive(t) { vs.forEach((v, i) => { const u = (t * 0.16 + i / 3) % 1; v.position.set(3 - u * 5.4, 0.45 + Math.abs(Math.sin(u * Math.PI * 3)) * 1.1, 0.75 + (i - 1) * 0.35); v.rotation.set(t, t * 0.7, 0); v.scale.setScalar(clamp(Math.min(u, 1 - u) * 10, 0.001, 1)); }); } }; return g;
  };
  /** Several countries, each one a delegate with its flag. n = how many. */
  P.delegacoes = (p) => { const g = group(), n = p.n || 6, cols = p.colunas || 3, ds = []; for (let i = 0; i < n; i++) { const d = delegado((p.cores || LUGARES)[i % (p.cores || LUGARES).length]); d.position.set((i % cols - (cols - 1) / 2) * 0.95 + (Math.floor(i / cols) % 2) * 0.25, 0, -Math.floor(i / cols) * 0.95 + 0.5); g.add(d); ds.push(d); } g.userData = { h: 1.35, vive: (t) => ds.forEach((d, i) => d.userData.vive(t + i)) }; return g; };
  P.campo = () => {                                            // a football pitch
    const t = tex(700, 440, (c, w, h) => { for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? "#a9c69b" : "#b6d0a8"; c.fillRect(i * w / 10, 0, w / 10, h); } c.strokeStyle = "#fffdf6"; c.lineWidth = 7; c.strokeRect(20, 20, w - 40, h - 40); c.beginPath(); c.moveTo(w / 2, 20); c.lineTo(w / 2, h - 20); c.stroke(); c.beginPath(); c.arc(w / 2, h / 2, 62, 0, 7); c.stroke(); for (const x of [20, w - 110]) c.strokeRect(x, h / 2 - 95, 90, 190); });
    const top = mesh(new T.PlaneGeometry(4.9, 3.1), new T.MeshStandardMaterial({ map: t, roughness: 0.95 }), 0, 0.105, 0); top.rotation.x = -Math.PI / 2; top.castShadow = false; const g = group(rbox(5.0, 0.1, 3.2, MAT.relva, 0, 0, 0, 0.03), top);
    for (const s of [-1, 1]) { const z = group(cyl(0.03, 0.6, MAT.cal, 0, 0, -0.5, 10), cyl(0.03, 0.6, MAT.cal, 0, 0, 0.5, 10), rbox(0.06, 0.06, 1.06, MAT.cal, 0, 0.58, 0, 0.02)); z.position.set(s * 2.3, 0.1, 0); g.add(z); } g.userData = { h: 0.5 }; return g;
  };
  /** The river Tagus, simplified: it comes from Spain, crosses the border and reaches the sea. It turns brown after the factory. */
  P.rio = () => {
    const pts = [[5.7, -0.2], [4.9, 0.9], [3.6, 1.35], [1.8, 1.25], [0.6, 1.0], [-0.6, 1.2], [-2.2, 1.55], [-3.8, 1.25], [-5.4, 1.5]].map(([x, z]) => new T.Vector3(x, 0, z)), c = new T.CatmullRomCurve3(pts), k = 0.37;
    const leito = (a, b, m) => { const s = new T.CatmullRomCurve3(Array.from({ length: 24 }, (_, i) => c.getPointAt(a + (b - a) * i / 23))), o = mesh(new T.TubeGeometry(s, 60, 0.2, 10, false), m); o.scale.y = 0.16; o.castShadow = false; return o; };
    const limpo = laca(0x8fc0dc, { roughness: 0.15 }), sujo = laca(0xa98a68, { roughness: 0.3 }), g = group(leito(0, k, limpo), leito(k, 1, sujo)), gotas = [];
    for (let i = 0; i < 26; i++) { const o = ball(0.05, laca(0xffffff), 0, 0, 0, 8); o.scale.y = 0.4; o.castShadow = false; g.add(o); gotas.push({ o, dz: (i % 3 - 1) * 0.09 }); }
    const claro = laca(0xffffff), escuro = laca(0x7d5f40);
    g.userData = { h: 0.2, ancoras: { suja: anchor(g, -2.2, 0.05, 1.6) }, vive(t) { gotas.forEach(({ o, dz }, i) => { const u = (t * 0.06 + i / 26) % 1; c.getPointAt(u, o.position); o.position.z += dz; o.position.y = 0.035; o.material = u > k ? escuro : claro; }); } }; return g;
  };
  /* ======================================================================
     Lessons 2 and 3: economic power, the crisis of 2008
     ====================================================================== */
  /** A centre of economic power: a group of glass towers. n = how many; alto = height of the tallest. */
  P.cidade = (p) => {
    const g = group(cyl(0.95, 0.06, MAT.pedra, 0, 0, 0, 40)), n = p.n || 6, H0 = p.alto || 2.2, F = [1, 0.72, 0.6, 0.82, 0.5, 0.42, 0.55], X = [[0, 0], [0.42, 0.1], [-0.42, 0.14], [0.18, -0.42], [-0.28, -0.4], [0.5, 0.52], [-0.1, 0.5]];
    for (let i = 0; i < n; i++) { const h = H0 * F[i], w = 0.3 + (i % 3) * 0.03; g.add(rbox(w, h, w, i % 3 === 1 ? laca(p.cor || "azul") : MAT.vidro, X[i][0], 0.06, X[i][1], 0.02), rbox(w + 0.03, 0.04, w + 0.03, MAT.cal, X[i][0], h + 0.05, X[i][1], 0.008)); for (let f = 1; f < h / 0.24; f++) g.add(rbox(w + 0.012, 0.018, w + 0.012, MAT.cal, X[i][0], 0.06 + f * 0.24, X[i][1], 0.003)); }
    g.userData = { h: H0 + 0.1 }; return g;
  };
  /** An economy that is growing: a tower under construction, and a crane. */
  P.grua = (p) => {
    const g = group(cyl(0.8, 0.06, MAT.pedra, 0, 0, 0, 40)), am = laca("ouro"), floors = []; for (let i = 0; i < 6; i++) { const f = group(rbox(0.62, 0.05, 0.62, MAT.cal, 0, 0, 0, 0.01)); for (const x of [-0.26, 0.26]) for (const z of [-0.26, 0.26]) f.add(cyl(0.03, 0.24, laca(p.cor || "laranja"), x, 0.05, z, 8)); f.position.set(-0.15, 0.06 + i * 0.29, 0); g.add(f); floors.push(f); }
    const arm = group(rbox(1.5, 0.07, 0.07, am, -0.3, 0, 0, 0.01), rbox(0.2, 0.18, 0.14, MAT.ferro, 0.4, -0.08, 0, 0.01), cyl(0.008, 0.6, MAT.ferro, -0.8, -0.6, 0, 6), rbox(0.24, 0.05, 0.12, MAT.cal, -0.8, -0.65, 0, 0.01)); arm.position.set(0.5, 2.15, 0); g.add(cyl(0.05, 2.15, am, 0.5, 0.06, 0, 10), arm);
    const clock = relogio(); g.userData = { h: 2.3, vive(t, q, dt) { const a = clock(t, dt); arm.rotation.y = Math.sin(t * 0.5) * 0.5; floors.forEach((f, i) => { const k = clamp((a - 0.6 - i * 0.7) * 2); f.scale.setScalar(Math.max(0.001, k)); }); } }; return g;
  };
  /** What a poorer country sells: ore and crops, without transforming them. */
  P.minerio = () => { const c = group(rbox(0.8, 0.34, 0.5, MAT.ferro, 0, 0.14, 0, 0.03), roda(0.12, -0.25, 0.12, 0.25), roda(0.12, 0.25, 0.12, 0.25)); for (let i = 0; i < 9; i++) { const s = mesh(new T.IcosahedronGeometry(0.13, 0), laca(i % 2 ? "laranja" : "ouro", { roughness: 0.8 }), -0.26 + (i % 5) * 0.13, 0.52 + (i % 3) * 0.05, -0.12 + Math.floor(i / 5) * 0.2); s.rotation.set(i, i * 2, 0); c.add(s); } const g = group(c); g.userData = { h: 0.8 }; return g; };
  /** Ten people and twenty bars of gold: how many people the G7 has, and how much of the wealth. fase 1 colours the person, 2 the bars. */
  P.proporcao = () => {
    const g = group(), who = [], bars = []; for (let i = 0; i < 10; i++) { const m = laca("creme"), q = pawn(m, 0.62); q.position.set(-3.6 + i * 0.8, 0, -0.9); g.add(q); who.push(m); }
    for (let i = 0; i < 20; i++) { const m = laca(0xe9e2d2, { roughness: 0.35 }), b = rbox(0.68, 0.22, 0.4, m, -3.6 + Math.floor(i / 2) * 0.8, (i % 2) * 0.24, 0.8, 0.04); g.add(b); bars.push(m); }
    const c = new T.Color(); g.userData = { h: 1, ancoras: { gente: anchor(g, -3.6, 1.1, -0.9), ouro: anchor(g, -2, 0.6, 0.8) }, vive(t, q, dt) { const f = q.fase || 0; who.forEach((m, i) => m.color.lerp(c.setHex(f >= 1 && i < 1 ? cor("azul") : 0xf7f1e4), 1 - Math.exp(-dt * 3))); bars.forEach((m, i) => m.color.lerp(c.setHex(f >= 2 && i < 9 ? 0xe6bd5a : 0xe9e2d2), 1 - Math.exp(-dt * 3))); } }; return g;
  };
  /** A bank with its name. cai: it cracks and falls. mau: it lost money and its roof turns red. */
  P.banco = (p) => {
    const roof = laca(p.cor || "azul"), left = group(), right = group(), g = group(rbox(2.0, 0.1, 1.3, MAT.pedra, 0, 0, 0, 0.02), left, right);
    for (const [h, s] of [[left, -1], [right, 1]]) { h.add(rbox(0.88, 1.05, 0.7, MAT.cal, s * 0.44, 0.1, -0.1, 0.01), rbox(0.95, 0.24, 1.0, MAT.cal, s * 0.475, 1.15, 0, 0.01), rbox(0.95, 0.1, 1.04, roof, s * 0.475, 1.39, 0, 0.01)); for (let i = 0; i < 3; i++) h.add(cyl(0.07, 1.05, MAT.cal, s * (0.16 + i * 0.32), 0.1, 0.4, 16, 0.06)); }
    const words = String(p.texto || "BANCO").split("|"), full = words.length > 1 ? words : null;
    if (full) { const a = chapa(full[0], 0.88, 0.2), b = chapa(full[1], 0.88, 0.2); a.position.set(-0.475, 1.27, 0.508); b.position.set(0.475, 1.27, 0.508); left.add(a); right.add(b); } else { const a = chapa(words[0], 1.5, 0.2); a.position.set(0, 1.27, 0.51); g.add(a); }
    const clock = relogio(), c = new T.Color();
    g.userData = { h: 1.6, vive(t, q, dt) { const age = clock(t, dt), k = q.cai ? clamp((age - 1.4) / 1.2) : 0, e = k * k; left.rotation.z = e * 0.38; right.rotation.z = -e * 0.3; left.position.set(-e * 0.16, -e * 0.22, 0); right.position.set(e * 0.16, -e * 0.22, 0); if (q.cai && age > 0.6 && k < 1) g.rotation.z = Math.sin(t * 40) * 0.008; else g.rotation.z = 0; roof.color.lerp(c.setHex(cor(q.mau || q.cai ? "vermelho" : p.cor || "azul")), 1 - Math.exp(-dt * 2)); } }; return g;
  };
  /** Mortgages sold in packages: cardboard boxes with a house on the front. */
  P.pacotes = (p) => { const g = group(), n = p.n || 5, face = () => { const t = tex(256, 256, (c) => { c.fillStyle = "#e2c69c"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#a2502e"; c.beginPath(); c.moveTo(128, 45); c.lineTo(215, 120); c.lineTo(41, 120); c.fill(); c.fillRect(66, 116, 124, 90); c.fillStyle = "#fffdf6"; c.fillRect(108, 146, 40, 60); }); return new T.MeshStandardMaterial({ map: t, roughness: 0.9 }); }, f = face(); for (let i = 0; i < n; i++) { const b = group(rbox(0.56, 0.56, 0.56, fosco(0xdcc096), 0, 0, 0, 0.02), mesh(new T.PlaneGeometry(0.5, 0.5), f, 0, 0.28, 0.284)); b.position.set(i < 3 ? (i - 1) * 0.6 : (i - 3.5) * 0.6, i < 3 ? 0 : 0.57, i < 3 ? 0 : -0.03); g.add(b); } g.userData = { h: 1.2 }; return g; };
  /** A shop. fechada: the shutter comes down and the sign says FECHADO. */
  P.loja = (p) => {
    const g = group(rbox(1.5, 1.15, 0.9, MAT.cal, 0, 0, 0, 0.02), rbox(1.58, 0.08, 0.98, MAT.telhado, 0, 1.15, 0, 0.02), rbox(1.2, 0.72, 0.03, MAT.vidro, 0, 0.08, 0.45, 0.01)), a = laca(p.cor || "foco"), w = laca(0xffffff);
    for (let i = 0; i < 8; i++) { const s = rbox(0.19, 0.05, 0.42, i % 2 ? w : a, -0.665 + i * 0.19, 0.86, 0.62, 0.01); s.rotation.x = 0.4; g.add(s); }
    const sh = group(); for (let i = 0; i < 9; i++) sh.add(rbox(1.24, 0.075, 0.04, MAT.prata, 0, -0.08 * (i + 1), 0, 0.012)); sh.position.set(0, 0.82, 0.5); g.add(sh); const s = chapa("FECHADO", 0.95, 0.24, "#a2502e", "#ffffff"); s.position.set(0, 0.46, 0.54); g.add(s); let k = 0; const clock = relogio();
    g.userData = { h: 1.4, vive(t, q, dt) { const age = clock(t, dt); k = ease(k, q.fechada && age > 0.9 ? 1 : 0, dt, 2.5); sh.scale.y = Math.max(0.001, k); sh.visible = k > 0.02; s.visible = k > 0.9; } }; return g;
  };
  /** People with no job, in a line. */
  P.fila = (p) => { const g = group(), n = p.n || 6, m = laca(p.cor || "cinza"), q = []; for (let i = 0; i < n; i++) { const o = pawn(m, 0.6); o.position.set(-i * 0.62, 0, (i % 2) * 0.12); g.add(o); q.push(o); } const s = letreiro(p, p.texto || "EMPREGO", 1.3, 0.32); s.position.set(0.95, 0.3, 0); g.add(at(rbox(0.07, 0.35, 0.07, MAT.nogueira, 0, 0, 0, 0.01), 0.95, 0, -0.03), s); const clock = relogio(); g.userData = { h: 1.1, vive(t, d, dt) { const a = clock(t, dt); q.forEach((o, i) => { o.visible = a > i * 0.35; }); } }; return g; };
  /** The common fund: a glass jar. nivel = how full (0 to 1); n = countries around it; fluxo: "entra" (they put coins in). The coins are of different sizes: who has more puts more. */
  P.fundo = (p) => {
    const R = 0.95, Hh = 2.0, g = group(cyl(1.12, 0.1, MAT.nogueira, 0, 0, 0, 48)), glass = mesh(new T.CylinderGeometry(R, R, Hh, 48, 1, true), cristal, 0, 0.1 + Hh / 2, 0), rim = mesh(new T.TorusGeometry(R, 0.04, 10, 48), MAT.prata, 0, 0.1 + Hh, 0); rim.rotation.x = Math.PI / 2; glass.castShadow = false;
    const heap = [], N = 190; for (let i = 0; i < N; i++) { const a = i * 2.39996, r = Math.sqrt(((i * 37) % 100) / 100) * (R - 0.2), y = 0.14 + Math.floor(i / 16) * 0.155 + ((i * 13) % 7) * 0.012, c = moeda(0.17); c.position.set(Math.cos(a) * r, y, Math.sin(a) * r); c.rotation.set(((i * 5) % 9 - 4) * 0.09, i, ((i * 7) % 9 - 4) * 0.09); c.castShadow = false; g.add(c); heap.push(c); }
    const s = chapa(p.texto || "FMI", 1.15, 0.5, NAVY, "#f6f3ec"); s.position.set(0, 1.0, R + 0.03); g.add(rbox(1.22, 0.56, 0.05, MAT.base, 0, 0.72, R - 0.02, 0.015), s, rim, glass);
    const who = [], n = p.n || 0; for (let i = 0; i < n; i++) { const a = Math.PI * (-0.14 + 1.28 * i / Math.max(1, n - 1)) + Math.PI, d = delegado(LUGARES[i % 8]), k = [1.2, 0.8, 1, 0.75, 1.1, 0.8, 0.95, 0.75][i % 8], x = Math.cos(a) * 2.1, z = Math.sin(a) * 1.75 + 0.5, c = moeda(0.14 * k * k * 1.25); d.position.set(x, 0, z); g.add(d, c); who.push({ d, c, x, z }); }
    let lvl = p.nivel || 0; const clock = relogio();
    g.userData = { h: 2.5, ancoras: { topo: anchor(g, 0, 2.3, 0), frente: anchor(g, 0, 0.6, 1.1) }, vive(t, q, dt) { const a = clock(t, dt); lvl = ease(lvl, q.nivel === undefined ? 0.5 : q.nivel, dt, 0.9); heap.forEach((c, i) => { c.visible = i < lvl * N; }); who.forEach((o, i) => { o.d.userData.vive(t + i); const u = (t * 0.4 + i * 0.37) % 1; o.c.visible = q.fluxo === "entra"; o.c.position.set(o.x * (1 - u), 1.0 + Math.sin(u * Math.PI * 0.75) * 1.7, o.z * (1 - u)); o.c.rotation.set(t * 4 + i, 0, 0.4); }); } }; return g;
  };
  /** Coins that travel from one point to another: de, para = [x, y, z]; n = how many. */
  P.moedas = (p) => { const g = group(), a = p.a, b = p.b, go = corrente(g, Array.from({ length: p.n || 7 }, () => moeda(0.2)), [a, [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + (p.arco || 1), (a[2] + b[2]) / 2], b], p.vel || 0.22); g.userData = { h: 2, ancoras: { meio: anchor(g, (a[0] + b[0]) / 2, Math.max(a[1], b[1]) + (p.arco || 1) * 0.6, (a[2] + b[2]) / 2) }, vive(t) { go(t); g.children.forEach((c, i) => { if (c.isMesh) c.rotation.x = t * 3 + i; }); } }; return g; };
  /** The loan, coin by coin: one pile for each lender. partes = [[words, coins, colour]…]; pago = number of the pile that was paid back. */
  P.emprestimo = (p) => {
    const g = group(), piles = p.partes.map(([w, n, c], i) => { const h = group(), x = (i - (p.partes.length - 1) / 2) * 2.5, cs = []; for (let k = 0; k < n; k++) { const m = cyl(0.42, 0.12, MAT.moeda, (k % 2 - 0.5) * 0.92 + ((k * 7) % 3 - 1) * 0.02, Math.floor(k / 2) * 0.13, 0, 32); h.add(m); cs.push(m); } const s = letreiro(p, w, 2.0, 0.5); s.position.set(0, 0, 1.0); h.add(s, rbox(2.2, 0.03, 1.0, laca(c), 0, -0.02, 0, 0.01)); h.position.set(x, 0.02, 0); g.add(h); return { cs, k: 1 }; });
    const clock = relogio(); g.userData = { h: 1.6, vive(t, q, dt) { const a = clock(t, dt); piles.forEach((o, i) => { o.k = ease(o.k, q.pago === i ? 0 : 1, dt, 0.8); o.cs.forEach((c, j) => { c.visible = j < Math.min(o.k * o.cs.length + 0.02, (a - 0.4 - i * 0.8) * 14); }); }); } }; return g;
  };
  /** The price of borrowing goes up: a stair of bars and an arrow. desce: it comes down again. */
  P.juros = (p) => {
    const g = group(), b = []; for (let i = 0; i < 5; i++) { const o = rbox(0.42, 1, 0.42, laca(["verde", "ouro", "foco", "laranja", "vermelho"][i]), -1 + i * 0.5, 0, 0, 0.01, 0.03); g.add(o); b.push(o); }
    const s = letreiro(p, p.texto || "JUROS", 1.5, 0.4, { escuro: true }); s.position.set(0, 0, 0.6); g.add(s); const clock = relogio(); g.userData = { h: 2.2, vive(t, q, dt) { const a = clock(t, dt); b.forEach((o, i) => { const k = q.desce ? 4 - i : i; o.scale.y = Math.max(0.02, clamp((a - 0.4 - i * 0.5) * 2) * (0.35 + k * 0.4)); }); } }; return g;
  };
  /** The State pays: salaries, pensions, old debts. A pile of bills on a tray of paper. */
  P.contas = (p) => { const g = group(); (p.linhas || ["SALÁRIOS", "PENSÕES", "DÍVIDAS"]).forEach((w, i) => { const f = group(rbox(1.15, 0.03, 0.8, MAT.papel, 0, 0, 0, 0.005)), s = pagina(w, ["€ € €"], 1.1, 0.75, { titulo: 130, letra: 130 }); s.rotation.x = -Math.PI / 2; s.position.y = 0.034; f.add(s); f.position.set((i - 1) * 1.25, 0.25 + (i % 2) * 0.04, 0); f.rotation.x = 0.55; g.add(f); }); g.userData = { h: 0.8 }; return g; };
  /** The three institutions: one person for each, with a folder, and the name in front. */
  P.trio = (p) => { const g = group(), ds = [], names = p.nomes; names.forEach((w, i) => { const c = ["azul", "ouro", "verde"][i], q = pawn(laca(c), 0.85), m = rbox(0.4, 0.3, 0.12, MAT.nogueira, 0.42, 0.12, 0.12, 0.03), s = letreiro(p, w, 1.65, 0.6), h = group(q, m, s); s.position.set(0, 0, 0.72); h.position.set((i - 1) * 2.05, 0, 0); g.add(h); ds.push(q); }); g.userData = { h: 1.4, vive(t) { ds.forEach((q, i) => { q.rotation.x = Math.max(0, Math.sin(t * 1.5 + i)) * 0.08; }); } }; return g; };
  /** Scissors that cut a sheet of paper in two. texto = what is cut. */
  P.corte = (p) => {
    const W = 1.8, a = group(), b = group(), L = pagina(p.texto || "SALÁRIOS", [" ", " "], W, 1.2, { titulo: 110 }); const half = (s) => { const m = mesh(new T.PlaneGeometry(W / 2, 1.2), L.material, 0, 0.6, 0.02), uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) / 2 + (s > 0 ? 0.5 : 0)); m.position.x = s * W / 4; m.castShadow = false; return group(rbox(W / 2, 1.2, 0.03, MAT.papel, s * W / 4, 0, 0, 0.004), m); };
    a.add(half(-1)); b.add(half(1)); const blade = (s) => { const h = mesh(new T.TorusGeometry(0.17, 0.05, 10, 24), laca("navy"), s * 0.2, -0.72, 0), l = rbox(0.1, 1.05, 0.03, MAT.prata, 0, -0.45, s * 0.02, 0.01); return group(h, l); }, k1 = blade(1), k2 = blade(-1), sc = group(k1, k2); sc.position.set(0, 0.35, 0.12); const g = group(a, b, sc); g.rotation.x = -0.15; const clock = relogio();
    g.userData = { h: 1.4, vive(t, q, dt) { const age = clock(t, dt), u = clamp((age - 0.8) / 2.2), o = 0.18 + Math.abs(Math.sin(age * 4)) * 0.3 * (u < 1 ? 1 : 0); k1.rotation.z = o; k2.rotation.z = -o; sc.position.y = 0.2 + u * 1.0; a.position.x = -u * 0.22; b.position.x = u * 0.22; a.rotation.z = u * 0.1; b.rotation.z = -u * 0.1; } }; return g;
  };
  /** A public company for sale. */
  P.venda = (p) => { const s = letreiro(p, p.texto || "VENDE-SE", 1.4, 0.4, { escuro: true }), g = group(rbox(1.5, 0.9, 0.8, MAT.cal, 0, 0, -0.3, 0.02), rbox(1.6, 0.08, 0.9, MAT.ardosia, 0, 0.9, -0.3, 0.02)); for (let i = 0; i < 4; i++) g.add(rbox(0.22, 0.28, 0.02, MAT.vidro, -0.5 + i * 0.33, 0.45, 0.11, 0.005)); const w = chapa(p.nomes || "EDP · REN · ANA", 1.3, 0.18); w.position.set(0, 0.81, 0.12); s.position.set(0, 0, 0.45); g.add(w, s); g.userData = { h: 1.1 }; return g; };
  /** People who leave with a suitcase. */
  P.emigrantes = (p) => {
    const g = group(), n = p.n || 5, L = p.longe || 5, q = Array.from({ length: n }, (_, i) => { const m = mala(LUGARES[(i * 3) % 8]); m.position.set(0.3, 0.06, 0.1); const o = group(pawn(laca(LUGARES[i % 8]), 0.62), m); g.add(o); return o; }); g.userData = { h: 1.1, vive(t) { q.forEach((o, i) => { const u = (t * 0.09 + i / n) % 1; o.position.set(u * L, hop(t, i, 0.1), (i % 2) * 0.35); o.scale.setScalar(Math.max(0.001, clamp(Math.min(u, 1 - u) * 10))); }); } }; return g;
  };
  P.aviao = () => { const w = laca(0xffffff), a = laca("azul"), f = mesh(new T.CapsuleGeometry(0.2, 1.5, 8, 20), w, 0, 0, 0); f.rotation.z = Math.PI / 2; const wing = rbox(0.45, 0.04, 2.3, w, 0, -0.06, 0, 0.015), fin = rbox(0.3, 0.42, 0.05, a, -0.82, 0.12, 0, 0.015), tail = rbox(0.25, 0.03, 0.8, w, -0.82, 0.08, 0, 0.01), b = group(f, wing, fin, tail); for (const z of [-0.6, 0.6]) { const e = mesh(new T.CylinderGeometry(0.09, 0.09, 0.32, 14), a, 0.1, -0.15, z); e.rotation.z = Math.PI / 2; b.add(e); } b.position.y = 0.75; const g = group(b); g.userData = { h: 1.3, vive(t) { b.position.y = 0.75 + Math.sin(t) * 0.05; b.rotation.z = 0.1; } }; return g; };
  /* ======================================================================
     Lessons 5 and 6: economic integration; the United Nations
     ====================================================================== */
  /** Three countries that join their economies. fase 0: a customs barrier between them and a coin paid at each one;
      1: the barriers between them open, each keeps its own wall to the outside; 2: one equal wall for the three;
      3: people and money cross too; 4: one coin for the three. */
  P.mercado = () => {
    const X = [-3.15, 0, 3.15], CO = ["azul", "laranja", "verde"], H0 = [0.32, 1.1, 0.66], g = group();
    X.forEach((x, i) => { const l = group(terra(2.95, 3.1, 0.16, laca(CO[i]), 0, i + 1), terra(2.86, 3.0, 0.1, MAT.relva, 0.16, i + 1), at(casa(0, 0), -0.75, 0.26, -0.95, 0.1), at(arvore(0, 0, 1), 0.85, 0.26, -1.0), at(bandeira(CO[i], 1.1, 1.15), 0.1, 0.26, -1.0)); l.position.x = x; g.add(l); });
    const road = rbox(9.6, 0.02, 0.62, fosco(0xe6dcc8), 0, 0.27, 0.15, 0.005); road.castShadow = false; g.add(road);
    const gates = [-1.575, 1.575].map((x) => { const c = P.cancela({ comp: 1.1 }); at(c, x, 0.27, 0.15); g.add(c); return { c, open: { aberta: false } }; });
    const walls = X.map((x, i) => { const m = laca("creme"), w = group(); for (let k = 0; k < 6; k++) w.add(rbox(0.44, 1, 0.2, m, -1.13 + k * 0.452, 0, 0, 0.02)); w.position.set(x, 0.0, 1.72); g.add(w); return { w, m, h: 0.01 }; });
    const truck = group(rbox(0.72, 0.3, 0.4, fosco(0xc9a071), -0.12, 0.12, 0, 0.015), rbox(0.26, 0.36, 0.38, laca("azul"), 0.4, 0.1, 0, 0.05), rbox(0.02, 0.16, 0.3, MAT.vidro, 0.53, 0.26, 0, 0.004), roda(0.1, -0.32, 0.1, 0.2), roda(0.1, 0.36, 0.1, 0.2), roda(0.1, -0.32, 0.1, -0.2), roda(0.1, 0.36, 0.1, -0.2));
    for (let i = 0; i < 8; i++) truck.add(ball(0.095, laca("foco"), -0.38 + (i % 4) * 0.17, 0.46, -0.09 + Math.floor(i / 4) * 0.18, 12)); truck.scale.setScalar(1.25); g.add(truck);
    const fee = moeda(0.24); fee.rotation.x = Math.PI / 2; g.add(fee);
    const folk = [0, 1, 2].map((i) => { const q = group(pawn(laca(["roxo", "ouro", "ceu"][i]), 0.52), at(mala("laranja"), 0.3, 0.04, 0.08)); g.add(q); return q; });
    const cash = corrente(g, Array.from({ length: 5 }, () => moeda(0.17)), [[4.2, 0.75, -0.55], [1.5, 1.25, -0.55], [-1.5, 1.25, -0.55], [-4.2, 0.75, -0.55]], 0.09);
    const own = X.map((x, i) => { const s = pilha(5, 0.23, [MAT.moeda, MAT.prata, laca(0xc98a62)][i]); at(s, x + 0.35, 0.27, 0.95); g.add(s); return s; }), eur = X.map((x) => { const s = pilha(5, 0.23); at(s, x + 0.35, 0.27, 0.95); g.add(s); return s; });
    const big = group(cyl(0.72, 0.12, MAT.moeda, 0, -0.06, 0, 48)), sign = [1, -1].map((k) => { const s = placa(["€"], 1.0, 1.0, { tinta: "#7a5a1c" }); s.position.y = k * 0.065; s.rotation.x = -k * Math.PI / 2; return s; }); big.add(...sign); const bigo = group(big); big.rotation.x = Math.PI / 2; at(bigo, 0, 2.15, -0.7); g.add(bigo);
    const tint = new T.Color(); let u = 0, sp = 0, sn = 1, sc = 0; const eased = (o, v) => { o.scale.setScalar(Math.max(0.001, v)); o.visible = v > 0.02; };
    g.userData = { h: 2.4, ancoras: { porta: anchor(g, -1.575, 1.25, -0.7), porta2: anchor(g, 1.575, 1.25, -0.7), muro: anchor(g, 0, 0.8, 1.8), murob: anchor(g, 0, 1.15, 1.8), gente: anchor(folk[1], 0, 0.8, 0), capital: anchor(g, 2.4, 1.2, -0.55), moeda: anchor(g, 0, 2.95, -0.7) },
      vive(t, q, dt) {
        const f = q.fase || 0; gates.forEach((o) => { o.open.aberta = f >= 1; o.c.userData.vive(t, o.open, dt); });
        walls.forEach((o, i) => { o.h = ease(o.h, f === 0 ? 0.01 : f === 1 ? H0[i] : 0.7, dt, 2.5); o.w.scale.y = Math.max(0.01, o.h); o.w.visible = o.h > 0.03; o.m.color.lerp(tint.setHex(cor(f >= 2 ? "ouro" : "creme")), 1 - Math.exp(-dt * 3)); });
        const S = [-4.6, -2.35, 0.8, 4.6]; u = (u + dt * (f ? 0.14 : 0.1)) % 1; let pay = -1, x;
        if (!f) { const v = u * 3, k = Math.floor(v), r = v - k, m = Math.min(1, r / 0.5); x = S[k] + (S[k + 1] - S[k]) * (m * m * (3 - 2 * m)); if (k < 2 && r > 0.5) { pay = k; gates[k].open.aberta = r > 0.85; gates[k].c.userData.vive(t, { aberta: r > 0.8 }, dt * 2); } } else x = -4.6 + u * 9.2;
        truck.position.set(x, 0.28, 0.15); truck.scale.setScalar(1.25 * clamp(Math.min(u, 1 - u) * 14, 0.001, 1));
        fee.visible = pay >= 0; if (pay >= 0) { fee.position.set([-1.575, 1.575][pay], 1.35 + hop(t, 0, 0.2), -0.45); fee.rotation.z = t * 3; }
        sp = ease(sp, f >= 3 ? 1 : 0, dt, 3); folk.forEach((o, i) => { eased(o, sp); const w = ((t * 0.09 + i / 3) % 1) * 8.4 - 4.2; o.position.set(i % 2 ? w : -w, 0.27 + hop(t, i), 0.72); }); cash(t, sp);
        sn = ease(sn, f >= 4 ? 0 : 1, dt, 3); sc = ease(sc, f >= 4 ? 1 : 0, dt, 3); own.forEach((o) => eased(o, sn)); eur.forEach((o) => eased(o, sc)); eased(bigo, sc); bigo.rotation.y = Math.sin(t * 0.9) * 0.6;
      } }; return g;
  };
  /** An oil pump that nods, with barrels. */
  P.petroleo = () => {
    const beam = group(rbox(1.5, 0.12, 0.14, laca("laranja"), 0, 0, 0, 0.03), rbox(0.22, 0.42, 0.2, laca("laranja"), 0.78, -0.18, 0, 0.05), cyl(0.18, 0.16, MAT.ferro, -0.72, -0.12, 0, 18)); beam.position.y = 1.15;
    const rod = cyl(0.025, 1, MAT.ferro, 0.82, 0, 0, 8), g = group(rbox(1.9, 0.08, 0.7, MAT.pedra, 0, 0, 0, 0.02), beam, rod); for (const s of [-1, 1]) { const l = cyl(0.04, 1.2, MAT.ferro, s * 0.18, 0, 0, 10); l.rotation.z = s * 0.16; g.add(l); }
    [[-0.55, 0.62], [-0.15, 0.72], [0.25, 0.62]].forEach(([x, z], i) => g.add(cyl(0.16, 0.42, laca(["azul", "navy", "azul"][i]), x, 0, z, 22), cyl(0.165, 0.03, MAT.ferro, x, 0.2, z, 22)));
    g.userData = { h: 1.6, vive(t) { const a = Math.sin(t * 1.6) * 0.2; beam.rotation.z = a; rod.scale.y = 0.95 + Math.sin(a) * 0.8; rod.position.y = rod.scale.y / 2; } }; return g;
  };
  /** A city in ruins: broken walls, empty windows, rubble. */
  P.ruinas = (p) => {
    const g = group(), n = p.n || 5, wall = fosco(0xcfc4b4), dark = fosco(0x5b5650), rnd = (i) => (Math.sin(i * 91.7) * 43758.5 % 1 + 1) % 1;
    for (let b = 0; b < n; b++) { const x = (b - (n - 1) / 2) * 1.5, z = (b % 2) * -0.9, cols = 4; for (let c = 0; c < cols; c++) { const h = 0.45 + rnd(b * 7 + c) * 1.5; g.add(rbox(0.29, h, 0.7, wall, x + (c - 1.5) * 0.3, 0, z, 0.01)); for (let f = 0; f < Math.floor(h / 0.45); f++) g.add(rbox(0.13, 0.2, 0.02, dark, x + (c - 1.5) * 0.3, 0.16 + f * 0.45, z + 0.355, 0.003)); } }
    for (let i = 0; i < 34; i++) { const s = 0.08 + rnd(i) * 0.18, o = rbox(s * 1.5, s, s, i % 4 ? wall : tijolo, (rnd(i + 40) - 0.5) * n * 1.55, 0, 0.45 + rnd(i + 80) * 0.75, 0.01); o.rotation.set(rnd(i) * 0.5, rnd(i + 9) * 3, rnd(i + 5) * 0.4); g.add(o); }
    const smoke = Array.from({ length: 6 }, (_, i) => { const m = ball(0.25, new T.MeshStandardMaterial({ color: 0xb9b6b2, transparent: true, opacity: 0.4, roughness: 1, depthWrite: false }), 0, 0, 0, 14); m.castShadow = false; g.add(m); return m; });
    g.userData = { h: 2.2, vive(t) { smoke.forEach((s, i) => { const u = (t * 0.1 + i / 6) % 1; s.position.set((i % 2 ? 1.7 : -1.6) + u * 0.6, 1.1 + u * 1.7, -0.6); s.scale.setScalar(0.5 + u * 1.4); s.material.opacity = 0.4 * (1 - u); }); } }; return g;
  };
  /** Four pillars that hold up a roof: textos = the word at the foot of each one. */
  P.pilares = (p) => {
    const g = group(), names = p.textos || [], L = names.length * 1.75, roof = group(rbox(L + 0.2, 0.24, 1.1, MAT.cal, 0, 0, 0, 0.02), telhado(L + 0.3, 0.75, 1.1, laca("ceu"), 0, 0.24, 0), at(chapa(p.texto || "ONU", 1.6, 0.4, null), 0, 0.5, 0.56));
    g.add(rbox(L + 0.3, 0.14, 1.5, MAT.pedra, 0, 0, 0, 0.02), roof); const co = names.map((w, i) => { const x = (i - (names.length - 1) / 2) * 1.75, c = group(cyl(0.3, 0.1, MAT.cal, 0, 0, 0, 28), cyl(0.22, 1.7, laca(["azul", "ouro", "verde", "laranja"][i % 4]), 0, 0.1, 0, 28, 0.19), cyl(0.3, 0.1, MAT.cal, 0, 1.8, 0, 28)); at(c, x, 0.14, -0.1); const s = letreiro(p, w, 1.5, 0.5); at(s, x, 0.14, 0.62); g.add(c, s); return { c, s }; });
    const clock = relogio(); let k = 0; g.userData = { h: 3.2, vive(t, q, dt) { const a = clock(t, dt); co.forEach((o, i) => { const v = clamp((a - 0.5 - i * 0.9) * 2); o.c.scale.y = Math.max(0.01, v); o.s.visible = v > 0.5; }); k = clamp((a - 0.6 - co.length * 0.9) * 1.5); roof.visible = k > 0; roof.position.y = 2.04 + (1 - k) * 0.9; } }; return g;
  };
  /** The United Nations building: the tall glass slab, the low hall and the row of flags. */
  P.nacoes = (p) => {
    const g = group(rbox(1.3, 2.7, 0.42, MAT.vidro, -0.35, 0, -0.35, 0.02), rbox(1.34, 0.07, 0.46, MAT.cal, -0.35, 2.7, -0.35, 0.01), rbox(0.05, 2.7, 0.46, MAT.cal, -1.0, 0, -0.35, 0.01), rbox(0.05, 2.7, 0.46, MAT.cal, 0.3, 0, -0.35, 0.01), rbox(2.2, 0.46, 0.95, MAT.cal, 0.45, 0, 0.35, 0.05), cyl(0.36, 0.16, MAT.cal, 0.95, 0.46, 0.3, 32, 0.2));
    for (let i = 1; i < 12; i++) g.add(rbox(1.3, 0.014, 0.43, MAT.cal, -0.35, i * 0.225, -0.35, 0.003)); const s = chapa(p.texto || "NAÇÕES UNIDAS", 1.7, 0.2); at(s, 0.45, 0.25, 0.83); g.add(s);
    const f = VINTE.slice(0, 9).map((c, i) => { const b = bandeira(c === "creme" ? "vermelho" : c, 0.62, 0.95); at(b, -0.95 + i * 0.33, 0, 1.15); g.add(b); return b; });
    g.userData = { h: 2.8, vive: (t) => f.forEach((b, i) => b.userData.vive(t + i)) }; return g;
  };
  /** The General Assembly: 193 seats in half circles in front of the speaker. */
  P.assembleia = (p) => {
    const g = group(), rows = [17, 20, 23, 27, 31, 35, 40], N = rows.reduce((a, b) => a + b), body = new T.InstancedMesh(new T.CapsuleGeometry(0.075, 0.1, 4, 10), laca(0xffffff), N), head = new T.InstancedMesh(new T.SphereGeometry(0.07, 14, 10), laca(0xffffff), N), m = new T.Matrix4(), c = new T.Color(); let k = 0;
    rows.forEach((n, r) => { const R = 1.55 + r * 0.42, y = r * 0.14;
      const ring = mesh(new T.RingGeometry(R - 0.2, R + 0.22, 80, 1, Math.PI * 0.03, Math.PI * 0.94), fosco(r % 2 ? 0xe9d9bf : 0xf3e8d4, { side: T.DoubleSide }), 0, y + 0.01, 0); ring.rotation.x = -Math.PI / 2; g.add(ring);
      const front = mesh(new T.CylinderGeometry(R - 0.2, R - 0.2, 0.14, 80, 1, true, Math.PI / 2 + Math.PI * 0.03, Math.PI * 0.94), fosco(0xd2bb95, { side: T.DoubleSide }), 0, y - 0.06, 0); front.castShadow = false; g.add(front);
      for (let i = 0; i < n; i++) { const a = Math.PI * (0.06 + 0.88 * i / (n - 1)), x = Math.cos(a) * R, z = -Math.sin(a) * R; m.makeTranslation(x, y + 0.14, z); body.setMatrixAt(k, m); m.makeTranslation(x, y + 0.31, z); head.setMatrixAt(k, m); c.set(cor(LUGARES[(i * 5 + r * 3) % 7])); body.setColorAt(k, c); head.setColorAt(k, c); k++; } });
    body.castShadow = head.castShadow = true; g.add(body, head);
    const orador = pawn(laca("foco"), 0.55), pod = group(rbox(1.7, 0.18, 0.8, MAT.nogueira, 0, 0, 0, 0.03), rbox(0.7, 0.62, 0.3, MAT.base, 0, 0.18, 0.12, 0.03), at(orador, 0, 0.18, -0.2)); pod.position.z = 0.15; pod.rotation.y = Math.PI; g.add(pod);
    const s = letreiro(p, "ASSEMBLEIA-GERAL", 2.6, 0.42); at(s, 0, 0, 1.0); g.add(s); g.userData = { h: 1.6, ancoras: { orador: anchor(g, 0, 1.0, 0.2) }, vive(t) { orador.position.y = 0.18 + hop(t, 0, 0.06); } }; return g;
  };
  /** The Security Council: a horseshoe table with 15 seats. The five permanent members sit at the back, with their names.
      voto: 15 letters, S (yes), N (no), A (abstains); the first five are the permanent members, from left to right. */
  P.seguranca = (p) => {
    const R = 1.95, g = group(), ang = (u) => Math.PI * (0.78 + 1.44 * u), lugar = (i) => (i < 5 ? 0.02 + i * 0.054 : i < 10 ? 0.5 + (i - 7) * 0.105 : 0.764 + (i - 10) * 0.054), NOMES = [["CHINA"], ["ESTADOS", "UNIDOS"], ["FRANÇA"], ["REINO", "UNIDO"], ["RÚSSIA"]];
    for (let i = 0; i < 40; i++) { const a = ang(i / 39), o = rbox(0.32, 0.09, 0.46, MAT.nogueira, Math.cos(a) * R, 0.5, Math.sin(a) * R, 0.01); o.rotation.y = -a + Math.PI / 2; g.add(o); if (i % 3 === 0) g.add(cyl(0.05, 0.5, MAT.nogueira, Math.cos(a) * R, 0, Math.sin(a) * R, 10)); }
    const seats = [], anc = {}, sim = laca("verde"), nao = laca("vermelho"), abs = laca("cinza");
    for (let i = 0; i < 15; i++) { const a = ang(lugar(i)), perm = i >= 5 && i < 10, q = group(pawn(laca(perm ? "ouro" : "creme"), perm ? 0.72 : 0.56)), r = R + (perm ? 0.62 : 0.55), y = perm ? 1.02 : 0.82; q.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      const vt = [sim, nao, abs].map((m) => { const o = group(cyl(0.02, 0.34, MAT.poste, 0, 0, 0, 8), rbox(0.34, 0.26, 0.05, m, 0, 0.3, 0, 0.02)); at(o, 0.02, y - 0.08, 0.14); o.visible = false; q.add(o); return o; }); g.add(q);
      const k = perm ? i - 5 : i < 5 ? 5 + i : i; seats.push({ q, vt, k, s: 0 }); anc[(perm ? "p" : "e") + (perm ? i - 5 : i < 5 ? i : i - 5)] = anchor(q, 0, y + 0.1, 0); }
    if (p.nomes !== false) NOMES.forEach((w, i) => { const a = ang(lugar(i + 5)), s = letreiro(p, w, 0.74, 0.32); at(s, Math.cos(a) * (R - 0.05), 0.59, Math.sin(a) * (R - 0.05) + 0.12); g.add(s); });
    anc.mesa = anchor(g, 0, 0.6, 0); g.userData = { h: 1.6, ancoras: anc, vive(t, q, dt) { const v = q.voto || ""; seats.forEach((o, i) => { const c = v[o.k]; o.s = ease(o.s, c ? 1 : 0, dt, 1.5 + (15 - i) * 0.25); o.vt.forEach((x, j) => { x.visible = o.s > 0.05 && "SNA"[j] === c; x.scale.setScalar(Math.max(0.001, o.s)); }); o.q.position.y = c === "N" && o.k < 5 ? hop(t, 0, 0.12) : 0; }); } }; return g;
  };
  /** The count of a vote: two rows of coloured discs. sim, nao = numbers; texto = the result. */
  P.contagem = (p) => {
    const g = group(rbox(4.0, 0.1, 0.5, MAT.nogueira, 0, 0, 0, 0.02)), d = []; for (let i = 0; i < 15; i++) { const y = i < p.sim ? "verde" : i < p.sim + p.nao ? "vermelho" : "cinza", c = mesh(new T.CylinderGeometry(0.115, 0.115, 0.06, 26), laca(y), -1.82 + i * 0.26, 0.24, 0); c.rotation.x = Math.PI / 2; g.add(c); d.push(c); }
    const s = letreiro(p, p.texto, 2.6, 0.46, { escuro: true }); at(s, 0, 0.42, 0.02); g.add(s); const clock = relogio(); g.userData = { h: 1.1, vive(t, q, dt) { const a = clock(t, dt); d.forEach((c, i) => { c.scale.setScalar(Math.max(0.001, clamp((a - 1.4 - i * 0.12) * 4))); }); s.visible = a > 3.4; } }; return g;
  };
  /** The Secretariat: people at their desks, and the Secretary-General in front. */
  P.secretariado = (p) => {
    const g = group(), who = []; for (let i = 0; i < 12; i++) { const x = (i % 4 - 1.5) * 1.15, z = -0.6 - Math.floor(i / 4) * 0.95, q = pawn(laca(LUGARES[i % 7]), 0.48); at(q, x, 0, z - 0.34); g.add(q, rbox(0.8, 0.06, 0.42, MAT.carvalho, x, 0.42, z, 0.015), rbox(0.06, 0.42, 0.36, MAT.carvalho, x - 0.34, 0, z, 0.01), rbox(0.06, 0.42, 0.36, MAT.carvalho, x + 0.34, 0, z, 0.01), rbox(0.3, 0.02, 0.22, MAT.papel, x - 0.12, 0.48, z, 0.004), rbox(0.24, 0.2, 0.03, MAT.base, x + 0.2, 0.48, z, 0.01)); who.push(q); }
    const sg = pawn(laca("foco"), 0.85), s = letreiro(p, p.texto || "SECRETÁRIO-GERAL", 2.1, 0.38); at(sg, 0, 0, 0.75); at(s, 0, 0, 1.45); g.add(sg, s); g.userData = { h: 1.4, ancoras: { sg: anchor(g, 0, 1.3, 0.75) }, vive(t) { who.forEach((q, i) => { q.position.y = hop(t * 0.5, i * 1.3, 0.05); }); } }; return g;
  };
  /** The International Court of Justice: judges on a bench, scales, two States that disagree. */
  P.tribunal = (p) => {
    const g = group(rbox(4.0, 0.3, 1.0, MAT.nogueira, 0, 0, -0.75, 0.03), rbox(3.8, 0.7, 0.26, MAT.nogueira, 0, 0.3, -0.4, 0.03)); for (let i = 0; i < 7; i++) { const q = pawn(laca("navy"), 0.62), x = (i - 3) * 0.52; at(q, x, 0.3, -0.85); q.children[1].material = laca("creme"); g.add(q); const f = cyl(0.09, 0.05, MAT.papel, x, 0.88, -0.6, 16); g.add(f); }
    const s = letreiro(p, p.texto || ["TRIBUNAL INTERNACIONAL", "DE JUSTIÇA"], 2.5, 0.52); at(s, 0, 0, 1.45); g.add(s); const beam = group(rbox(1.0, 0.04, 0.04, MAT.latao, 0, 0, 0, 0.01)); for (const k of [-1, 1]) { const c = mesh(torno([[0.001, 0], [0.12, 0.02], [0.2, 0.09]], 24), MAT.latao, k * 0.48, -0.42, 0); beam.add(c, cyl(0.006, 0.36, MAT.latao, k * 0.48 - 0.1, -0.34, 0, 6), cyl(0.006, 0.36, MAT.latao, k * 0.48 + 0.1, -0.34, 0, 6)); }
    const bal = group(cyl(0.2, 0.06, MAT.latao, 0, 0, 0, 26), cyl(0.03, 1.0, MAT.latao, 0, 0, 0, 12), beam); beam.position.y = 1.0; at(bal, 0, 0, 0.55); const a = delegado("azul"), b = delegado("laranja"); at(a, -1.35, 0, 0.75); at(b, 1.15, 0, 0.75); a.scale.setScalar(1.15); b.scale.setScalar(1.15); g.add(bal, a, b);
    g.userData = { h: 1.7, vive(t) { beam.rotation.z = Math.sin(t * 1.1) * 0.12; a.userData.vive(t); b.userData.vive(t + 1); } }; return g;
  };
  /** The Economic and Social Council: a table, and the plan that everybody follows. */
  P.economico = (p) => { const m = P.cimeira({ n: 12, s: 1 }), q = P.quadro({ titulo: p.titulo || "METAS", linhas: p.linhas || ["economia", "sociedade", "ambiente"], bolas: true, w: 2.0, h: 1.5 }); at(m, -0.9, 0, 0.3); at(q, 2.75, 0, -0.7, -0.35); const g = group(m, q); g.userData = { h: 1.8, vive(t, s, dt) { m.userData.vive(t, {}, dt); } }; return g; };
  /** Sacks of food with a word on them. */
  P.sacos = (p) => { const g = group(), m = fosco(0xe3cfa6), n = p.n || 6; for (let i = 0; i < n; i++) { const r = i < 3 ? 0 : i < 5 ? 1 : 2, o = mesh(new T.SphereGeometry(0.34, 20, 14), m, 0, 0, 0); o.scale.set(1, 0.55, 0.62); at(o, ((i < 3 ? i - 1 : i < 5 ? i - 3.5 : 0)) * 0.62, 0.19 + r * 0.31, 0); g.add(o); } const s = letreiro(p, p.texto || "ARROZ", 1.1, 0.34); at(s, 0, 0, 0.4); g.add(s); g.userData = { h: 1.2 }; return g; };
  /** A school: a blackboard, a teacher and children at their desks. */
  P.escola = (p) => { const g = group(), kids = [], b = pagina(p.titulo || "A B C", p.linhas || ["1 + 1 = 2"], 1.9, 1.0, { titulo: 120, letra: 90, fundo: "#cfe0cf" }); b.position.set(0, 1.0, -0.86); g.add(rbox(2.0, 1.1, 0.06, MAT.nogueira, 0, 0.45, -0.9, 0.02), rbox(0.08, 0.5, 0.08, MAT.nogueira, -0.8, 0, -0.9, 0.01), rbox(0.08, 0.5, 0.08, MAT.nogueira, 0.8, 0, -0.9, 0.01), b, at(pawn(laca("laranja"), 0.72), 1.35, 0, -0.7)); for (let i = 0; i < 6; i++) { const x = (i % 3 - 1) * 0.85, z = 0.1 + Math.floor(i / 3) * 0.8, q = pawn(laca(LUGARES[(i * 3 + 1) % 7]), 0.42); at(q, x, 0, z + 0.3); g.add(q, rbox(0.6, 0.05, 0.3, MAT.carvalho, x, 0.34, z, 0.01), rbox(0.05, 0.34, 0.26, MAT.carvalho, x, 0, z, 0.01), rbox(0.24, 0.02, 0.18, MAT.papel, x, 0.39, z, 0.003)); kids.push(q); } g.userData = { h: 1.7, vive(t) { kids.forEach((q, i) => { q.position.y = hop(t * 0.6, i * 1.9, 0.06); }); } }; return g; };

  /* ======================================================================
     Lessons 7 to 10: human rights; non-governmental organisations; the agencies of the UN
     ====================================================================== */
  /** A prison cell seen from the front: bars, a bed, a small high window, the prisoner. aberta: the door opens and the prisoner walks out. */
  P.cela = (p) => {
    const wall = fosco(0xd9d2c4), g = group(rbox(2.9, 0.08, 2.0, MAT.pedra, 0, 0, 0, 0.01), rbox(2.9, 1.9, 0.12, wall, 0, 0.08, -0.95, 0.01), rbox(0.12, 1.9, 1.9, wall, -1.4, 0.08, 0, 0.01), rbox(0.12, 1.9, 1.9, wall, 1.4, 0.08, 0, 0.01), rbox(0.6, 0.4, 0.03, fosco(0x9fc3d8), 0, 1.3, -0.88, 0.005), rbox(1.15, 0.14, 0.55, MAT.poste, -0.72, 0.25, -0.58, 0.02), rbox(1.1, 0.1, 0.5, MAT.papel, -0.72, 0.39, -0.58, 0.03), rbox(0.3, 0.09, 0.4, laca("creme"), -1.1, 0.48, -0.58, 0.04));
    for (let i = 0; i < 4; i++) g.add(cyl(0.018, 0.4, MAT.ferro, -0.22 + i * 0.147, 1.3, -0.86, 8)); const bars = (x0, n) => { const b = group(rbox(n * 0.2, 0.07, 0.07, MAT.ferro, x0 + n * 0.1, 0, 0, 0.01), rbox(n * 0.2, 0.07, 0.07, MAT.ferro, x0 + n * 0.1, 1.78, 0, 0.01)); for (let i = 0; i <= n; i++) b.add(cyl(0.025, 1.85, MAT.ferro, x0 + i * 0.2, 0, 0, 10)); return b; };
    const door = bars(0, 5), left = bars(-1.4, 7); left.position.set(0, 0.08, 0.95); door.position.set(0.12, 0.08, 0.95); g.add(left, door, at(bars(1.12, 1), 0, 0.08, 0.95)); const who = pawn(laca(p.cor || "foco"), 0.78); g.add(who); let k = p.aberta ? 1 : 0;
    g.userData = { h: 2.1, ancoras: { preso: anchor(who, 0, 1.6, 0), porta: anchor(g, 0.6, 1.9, 0.95) }, vive(t, q, dt) { k = ease(k, q.aberta ? 1 : 0, dt, 1.3); door.rotation.y = -k * 1.9 * -1; const w = clamp(k * 1.6 - 0.6); who.position.set(0.55 + (1 - w) * Math.sin(t * 0.6) * 0.35, 0.08 * (1 - w) + (w > 0.02 && w < 0.98 ? hop(t) : 0), -0.05 + w * 2.0); } }; return g;
  };
  /** An interrogation: a lamp over the table, the prisoner on one side, the political police on the other. */
  P.interrogatorio = () => {
    const luz = new T.MeshBasicMaterial({ color: 0xffe9b0, transparent: true, opacity: 0.32, depthWrite: false }), cone = mesh(new T.ConeGeometry(0.95, 1.65, 40, 1, true), luz, 0, 1.45, 0); cone.castShadow = cone.receiveShadow = false;
    const g = group(rbox(1.9, 0.08, 0.9, MAT.nogueira, 0, 0.6, 0, 0.02), rbox(0.08, 0.6, 0.7, MAT.nogueira, -0.8, 0, 0, 0.01), rbox(0.08, 0.6, 0.7, MAT.nogueira, 0.8, 0, 0, 0.01), cone, mesh(new T.ConeGeometry(0.34, 0.26, 30, 1, true), laca("navy", { side: T.DoubleSide }), 0, 2.32, 0), ball(0.11, brilho(0xffe2a0, 0.9), 0, 2.2, 0), cyl(0.012, 1.0, MAT.ferro, 0, 2.42, 0, 6), rbox(0.5, 0.02, 0.34, MAT.papel, 0.5, 0.69, 0.05, 0.003));
    const preso = pawn(laca("foco"), 0.85), a = pawn(laca("navy"), 0.92), b = pawn(laca("navy"), 0.92); at(preso, -1.45, 0, 0.1); at(a, 1.4, 0, 0.15); at(b, 2.0, 0, -0.6); for (const x of [a, b]) x.add(cyl(0.36, 0.05, MAT.ferro, 0, 1.36, 0, 28), cyl(0.24, 0.2, MAT.ferro, 0, 1.4, 0, 28)); g.add(preso, a, b);
    g.userData = { h: 2.3, ancoras: { preso: anchor(g, -1.45, 1.3, 0.1), policia: anchor(g, 1.5, 1.7, 0) }, vive(t) { a.rotation.z = Math.sin(t * 2.2) * 0.07 + 0.08; preso.rotation.z = Math.sin(t * 1.1) * 0.03; } }; return g;
  };
  /** A newspaper page and the blue pencil of the censors: it crosses out line after line. cortado: false = the page comes back whole. */
  P.censura = (p) => {
    const W = 2.1, L = pagina("JORNAL", [], W, 2.7, { titulo: 150 }), g = group(rbox(W + 0.06, 2.76, 0.05, MAT.papel, 0, 0, 0, 0.01)), n = 7, riscos = []; L.position.set(0, 1.38, 0.032); g.add(L);
    const gris = fosco(0x8c959c), azul = laca(0x4f7fb8); for (let i = 0; i < n; i++) { const y = 1.92 - i * 0.26; g.add(rbox(i < 3 ? 0.85 : 1.75, 0.07, 0.005, gris, i < 3 ? -0.45 : 0, y, 0.034, 0.002)); if (i < 3) continue; const r = rbox(1, 0.13, 0.012, azul, 0, 0, 0, 0.004); r.position.set(0, y - 0.03, 0.045); g.add(r); riscos.push({ r, y }); } g.add(rbox(0.72, 0.62, 0.006, fosco(0xc9d8e2), 0.5, 1.33, 0.034, 0.002));
    const pen = group(cyl(0.085, 1.25, azul, 0, 0.24, 0, 6), cyl(0.004, 0.24, fosco(0xe6cda6), 0, 0, 0, 6, 0.085), cyl(0.087, 0.1, MAT.latao, 0, 1.45, 0, 6)); pen.rotation.z = -0.75; g.add(pen); g.rotation.x = -0.18; const G = group(g), clock = relogio();
    G.userData = { h: 2.8, ancoras: { lapis: anchor(pen, 0, 1.55, 0) }, vive(t, q, dt) { const a = clock(t, dt), on = q.cortado !== false; riscos.forEach((o, i) => { const k = on ? clamp((a - 1 - i * 0.7) / 0.6) : 0; o.r.scale.x = Math.max(0.001, k * 1.75); o.r.position.x = -0.875 + k * 0.875; o.r.visible = k > 0.01; }); const i = Math.min(3, Math.max(0, Math.floor((a - 1) / 0.7))), k = clamp((a - 1 - i * 0.7) / 0.6); pen.visible = on; pen.position.set(-0.875 + k * 1.75, riscos[i].y - 0.02, 0.1); } }; return G;
  };
  /** People round a table who talk about politics. policia: a policeman arrives and the meeting stops. */
  P.reuniao = (p) => {
    const g = group(mesh(torno([[0.001, 0.5], [0.8, 0.5], [0.86, 0.54], [0.8, 0.6], [0.001, 0.61]], 48), MAT.nogueira), cyl(0.12, 0.5, MAT.nogueira, 0, 0, 0, 16)), q = [], fala = []; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3, o = pawn(laca(LUGARES[i]), 0.68); at(o, Math.cos(a) * 1.25, 0, Math.sin(a) * 1.1 - 0.05); g.add(o); q.push(o); const b = group(rbox(0.34, 0.2, 0.04, MAT.papel, 0, 0, 0, 0.05), rbox(0.2, 0.025, 0.01, MAT.base, 0, 0.12, 0.022, 0.003), rbox(0.14, 0.025, 0.01, MAT.base, -0.03, 0.06, 0.022, 0.003)); at(b, o.position.x + 0.15, 1.05, o.position.z); g.add(b); fala.push(b); }
    const s = letreiro(p, p.texto || "PROIBIDO", 1.9, 0.46, { escuro: true }); at(s, 0, 0, 1.75); g.add(s); const pol = pawn(laca("navy"), 0.95); pol.add(cyl(0.34, 0.05, MAT.ferro, 0, 1.38, 0.05, 26), cyl(0.27, 0.13, laca("navy"), 0, 1.42, 0, 26, 0.32)); at(pol, 4, 0, 0.5); g.add(pol); const clock = relogio();
    g.userData = { h: 1.6, ancoras: { gente: anchor(g, -0.4, 1.4, -0.6), pol: anchor(pol, 0, 1.7, 0) }, vive(t, r, dt) { const a = clock(t, dt), on = r.policia !== false, w = on ? clamp((a - 2) / 1.8) : 0; pol.visible = on; pol.position.set(4 - w * 1.95, w > 0.01 && w < 1 ? hop(t) : 0, 0.5); s.visible = w > 0.95; fala.forEach((b, i) => { b.visible = w < 0.9 && Math.sin(t * 1.5 + i * 2.1) > 0; }); q.forEach((o, i) => { o.position.y = w < 0.9 ? hop(t * 0.6, i * 1.7, 0.05) : 0; }); } }; return g;
  };
  /** Someone taken from home by two policemen. */
  P.detido = () => { const g = group(), v = pawn(laca("foco"), 0.72), pol = [-0.62, 0.62].map((x) => { const o = pawn(laca("navy"), 0.8); o.add(cyl(0.34, 0.05, MAT.ferro, 0, 1.38, 0.05, 26), cyl(0.27, 0.13, laca("navy"), 0, 1.42, 0, 26, 0.32)); return at(o, x, 0, 0); }); g.add(v, ...pol); const G = group(g), clock = relogio(); G.userData = { h: 1.4, vive(t, q, dt) { const u = clamp((clock(t, dt) - 0.6) / 5); g.position.x = -1.8 + u * 2.4; [v, ...pol].forEach((o, i) => { o.position.y = u < 1 ? hop(t, i * 0.7, 0.07) : 0; }); } }; return G; };
  const cravo = (k = 1) => { const g = group(cyl(0.022, 0.8, laca(0x7da377), 0, 0, 0, 8)), r = laca(0xd0584c); for (let i = 0; i < 16; i++) { const a = i * 2.4, d = 0.02 + i * 0.008, o = ball(0.075, r, Math.cos(a) * d, 0.86 + (i % 4) * 0.02 - d * 0.3, Math.sin(a) * d, 10); o.scale.y = 0.75; g.add(o); } for (const s of [-1, 1]) { const f = ball(0.13, laca(0x7da377), s * 0.12, 0.35, 0, 10); f.scale.set(1, 0.18, 0.3); f.rotation.z = s * 0.7; g.add(f); } g.scale.setScalar(k); return g; };
  /** People in the street with red carnations (25 April 1974). semcravo: the same people, without them. */
  P.cravos = (p) => { const g = group(), q = [], n = p.n || 12; for (let i = 0; i < n; i++) { const o = group(pawn(laca(LUGARES[(i * 3) % 7]), 0.62)); if (!p.semcravo) o.add(at(cravo(0.85), 0.34, 0.25, 0.08)); at(o, (i % 6 - 2.5) * 0.85 + (Math.floor(i / 6) % 2) * 0.4, 0, -Math.floor(i / 6) * 0.85); g.add(o); q.push(o); } const s = letreiro(p, p.texto || "LIBERDADE", 2.2, 0.48); at(s, 0, 0, 0.85); if (p.texto !== "") g.add(s); g.userData = { h: 1.4, vive(t) { q.forEach((o, i) => { o.position.y = hop(t * 0.7, i * 1.1, 0.14); }); } }; return g; };

  /** People who write letters, and the letters that fly away. para = [x, y, z] where they land. */
  P.cartas = (p) => {
    const g = group(rbox(3.0, 0.08, 0.9, MAT.carvalho, 0, 0.55, 0, 0.02), rbox(0.08, 0.55, 0.7, MAT.carvalho, -1.35, 0, 0, 0.01), rbox(0.08, 0.55, 0.7, MAT.carvalho, 1.35, 0, 0, 0.01)), q = []; for (let i = 0; i < 4; i++) { const x = -1.1 + i * 0.73, o = pawn(laca(LUGARES[i + 2]), 0.75), pen = cyl(0.018, 0.3, laca("navy"), 0, 0, 0, 8); at(o, x, 0, -0.75); at(pen, x + 0.08, 0.68, 0.05); pen.rotation.z = -0.5; g.add(o, pen, rbox(0.4, 0.015, 0.5, MAT.papel, x, 0.635, 0.02, 0.003)); q.push(pen); }
    const env = Array.from({ length: p.n || 6 }, () => { const e = group(rbox(0.5, 0.32, 0.03, MAT.papel, 0, -0.16, 0, 0.006), cyl(0.05, 0.02, MAT.lacre, 0, 0, 0.02, 14)); e.children[1].rotation.x = Math.PI / 2; const a = new T.Shape([new T.Vector2(-0.24, 0.15), new T.Vector2(0.24, 0.15), new T.Vector2(0, -0.03)]), m = mesh(new T.ShapeGeometry(a), fosco(0xe6dcc6), 0, 0, 0.017); e.add(m); return e; }), b = p.para || [5, 0.8, 0], go = corrente(g, env, [[1.1, 0.8, 0], [1.1 + (b[0] - 1.1) * 0.5, 2.0, b[2] / 2], b], 0.16);
    if (p.texto) { const s = letreiro(p, p.texto, 2.4, 0.5); at(s, 0, 0, 0.85); g.add(s); } g.userData = { h: 1.4, vive(t) { q.forEach((o, i) => { o.position.x = -1.02 + i * 0.73 + Math.sin(t * 7 + i) * 0.06; }); go(t); } }; return g;
  };
  /** A small fishing boat with a sail and its crew. guarda: a bigger ship crosses in front of it. */
  P.barco = (p) => {
    const hull = (L, w, h, m) => { const s = new T.Shape(); s.moveTo(-L / 2, w / 2); s.lineTo(L * 0.2, w / 2); s.quadraticCurveTo(L * 0.42, w * 0.42, L / 2, 0); s.quadraticCurveTo(L * 0.42, -w * 0.42, L * 0.2, -w / 2); s.lineTo(-L / 2, -w / 2); s.closePath(); const e = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }); e.rotateX(-Math.PI / 2); return mesh(e, m); };
    const boat = group(hull(2.5, 0.85, 0.34, laca("verde")), at(hull(2.52, 0.87, 0.05, MAT.cal), 0, 0.35, 0), rbox(0.72, 0.5, 0.5, MAT.cal, -0.55, 0.4, 0, 0.03), rbox(0.8, 0.06, 0.58, laca("laranja"), -0.55, 0.9, 0, 0.02), rbox(0.02, 0.2, 0.34, MAT.vidro, -0.18, 0.6, 0, 0.004), cyl(0.03, 1.9, MAT.poste, 0.1, 0.38, 0, 10)), sail = mesh(new T.ShapeGeometry(new T.Shape([new T.Vector2(0, 0), new T.Vector2(1.0, 0), new T.Vector2(0, 1.35)])), new T.MeshStandardMaterial({ color: 0xfff8ea, side: T.DoubleSide, roughness: 0.9 }), 0.14, 0.75, 0); boat.add(sail);
    if (p.texto) { const w = placa([p.texto], 0.7, 0.2, {}); at(w, 0.45, 1.05, 0.012); boat.add(w); } for (let i = 0; i < 3; i++) boat.add(at(pawn(laca(LUGARES[i * 2 + 1]), 0.34), 0.25 + i * 0.27, 0.42, 0.18 - i * 0.12));
    const G = group(boat), wave = []; for (let i = 0; i < 7; i++) { const w = mesh(new T.TorusGeometry(0.5, 0.035, 8, 30, Math.PI), agua, -1.8 + i * 0.75, -0.28, 0.75 + (i % 2) * 0.35); w.castShadow = false; if (!p.em) { G.add(w); wave.push(w); } }
    let ship = null; if (p.guarda) { ship = group(hull(3.6, 1.0, 0.55, laca("cinza")), at(hull(3.62, 1.02, 0.06, laca("navy")), 0, 0.56, 0), rbox(1.5, 0.55, 0.7, MAT.cal, -0.3, 0.6, 0, 0.03), rbox(0.7, 0.4, 0.55, MAT.cal, -0.1, 1.15, 0, 0.03), rbox(0.02, 0.16, 0.45, MAT.vidro, 0.26, 1.3, 0, 0.004), cyl(0.12, 0.5, laca("laranja"), -0.75, 1.15, 0, 18), at(bandeira("azul", 1.1, 1.0), -1.6, 0.6, 0), at(chapa("GUARDA COSTEIRA", 1.7, 0.24, null), 0.15, 0.34, 0.545)); ship.position.set(6, 0, 0.2); ship.rotation.y = Math.PI; ship.children[ship.children.length - 1].rotation.y = Math.PI; ship.children[ship.children.length - 1].position.z = -0.545; G.add(ship); }
    const clock = relogio(); G.userData = { h: p.em ? 2.2 : 2.3, vive(t, q, dt) { const a = clock(t, dt), k = clamp((a - 0.5) / 2.4), e = 1 - Math.pow(1 - k, 2); boat.position.y = Math.sin(t * 1.7) * 0.05; boat.rotation.z = Math.sin(t * 1.4) * 0.05; if (ship) { ship.position.x = 6 - e * 2.6; ship.position.y = Math.sin(t * 1.3 + 1) * 0.03; } wave.forEach((w, i) => { w.position.x = -1.8 + i * 0.95 + Math.sin(t * 1.2 + i) * 0.12; }); } }; return G;
  };
  /** The news everywhere: a television, a newspaper, a telephone. texto = what they say. */
  P.noticias = (p) => {
    const w = p.texto || "PRESO SEM JULGAMENTO", tv = group(rbox(1.9, 1.2, 0.14, MAT.ferro, 0, 0.3, 0, 0.04), rbox(0.9, 0.06, 0.4, MAT.ferro, 0, 0, 0, 0.02), rbox(0.1, 0.3, 0.1, MAT.ferro, 0, 0.03, 0, 0.01), at(pagina("NOTÍCIAS", [].concat(w), 1.74, 1.04, { fundo: "#cfe3f0", titulo: 96, letra: 110 }), 0, 0.9, 0.075)), jr = group(rbox(1.0, 1.35, 0.04, MAT.papel, 0, 0, 0, 0.01), at(pagina("JORNAL", [].concat(w), 0.96, 1.3, { titulo: 120, letra: 92 }), 0, 0.68, 0.025)), tl = group(rbox(0.62, 1.16, 0.06, MAT.base, 0, 0, 0, 0.02), at(pagina(" ", [].concat(w), 0.54, 1.02, { fundo: "#fdf0e2", letra: 100 }), 0, 0.58, 0.035));
    at(jr, -1.75, 0, 0.25, 0.25); at(tl, 1.55, 0, 0.3, -0.25); jr.rotation.x = tl.rotation.x = -0.1; const g = group(tv, jr, tl), on = [tv, jr, tl], clock = relogio(); g.userData = { h: 1.7, vive(t, q, dt) { const a = clock(t, dt); on.forEach((o, i) => { o.scale.setScalar(Math.max(0.001, 1 - Math.pow(1 - clamp((a - 0.2 - i * 0.6) * 2), 3))); }); } }; return g;
  };
  /** People in the street with boards and a megaphone. textos = the words on the boards. */
  P.protesto = (p) => {
    const g = group(), q = [], n = p.n || 12, w = p.textos || ["LIBERDADE", "JUSTIÇA", "BASTA"]; for (let i = 0; i < n; i++) { const o = group(pawn(laca(LUGARES[(i * 5) % 8]), 0.62)), r = Math.floor(i / 4); if (i % 4 === (r % 2 ? 2 : 1) || i % 4 === 3) { const b = group(cyl(0.022, 1.3, MAT.poste, 0, 0, 0, 8), rbox(1.0, 0.46, 0.04, MAT.papel, 0, 1.1, 0, 0.01), at(chapa(w[(i >> 1) % w.length], 0.95, 0.4, null), 0, 1.33, 0.026)); at(b, 0.3, 0.25, 0.05); o.add(b); } at(o, (i % 4 - 1.5) * 1.0 + (r % 2) * 0.35, 0, -r * 0.8); g.add(o); q.push(o); }
    const lead = pawn(laca("foco"), 0.8), meg = mesh(new T.CylinderGeometry(0.22, 0.06, 0.5, 24, 1, true), laca("vermelho", { side: T.DoubleSide }), 0.42, 1.0, 0.1); meg.rotation.z = -1.35; const L = group(lead, meg); at(L, 0.6, 0, 1.0); g.add(L); g.userData = { h: 1.9, ancoras: { lider: anchor(L, 0, 1.4, 0) }, vive(t) { q.forEach((o, i) => { o.position.y = hop(t * 0.8, i * 1.3, 0.12); }); L.position.y = hop(t, 0, 0.1); } }; return g;
  };
  /** The report: a file with evidence, and a magnifying glass over it. */
  P.relatorio = (p) => { const s = pagina(p.titulo || "RELATÓRIO", p.linhas || ["nomes", "datas", "provas"], 1.5, 2.0, { bolas: true, titulo: 100 }), g = group(rbox(1.62, 2.12, 0.07, laca("laranja"), 0, 0, 0, 0.03), rbox(1.52, 2.02, 0.04, MAT.papel, 0, 0.05, 0.035, 0.01), at(s, 0, 1.06, 0.085)); g.rotation.x = -0.22; const l = group(mesh(new T.TorusGeometry(0.36, 0.05, 14, 40), MAT.latao), mesh(new T.CircleGeometry(0.35, 40), cristal), cyl(0.05, 0.75, MAT.nogueira, 0, -1.12, 0, 14)); const G = group(g, l); G.userData = { h: 2.1, vive(t) { l.position.set(0.1 + Math.sin(t * 0.8) * 0.4, 0.95 + Math.sin(t * 1.3) * 0.3, 0.42); l.rotation.z = 0.45; } }; return G; };

  /** The 17 goals as numbered tiles. ate: how many stand (8 = the older goals); destaque: the ones that come forward, with their picture. */
  P.objetivos = (p) => {
    const NOMES = p.milenio ? ["pobreza e fome", "educação", "igualdade", "saúde infantil", "saúde das mães", "doenças", "ambiente", "parcerias"] : ["pobreza", "fome", "saúde", "educação", "igualdade", "água", "energia", "trabalho", "indústria", "menos desigualdade", "cidades", "consumo", "clima", "oceanos", "terra", "paz", "parcerias"], CO = [0xe08a80, 0xe2bd6e, 0x8fbf88, 0xd3868c, 0xe99a7e, 0x86c5da, 0xefd27a, 0xb58296, 0xeaa57a, 0xdc8fb0, 0xf0bd7c, 0xcdb27a, 0x8ba98a, 0x86b3d8, 0x9acb8c, 0x7f9fc0, 0x7b8fae];
    const g = group(), q = NOMES.map((w, i) => { const f = pagina(String(i + 1), [w], 0.92, 0.92, { fundo: "#" + new T.Color(CO[i]).lerp(new T.Color(0xffffff), 0.35).getHexString(), titulo: 230, letra: 118 }), o = group(rbox(0.98, 0.98, 0.14, laca(CO[i]), 0, 0, 0, 0.05), at(f, 0, 0.49, 0.075)); g.add(o); return { o, x: 0, y: 0, z: 0, s: 0 }; }), clock = relogio();
    g.userData = { h: 3.4, vive(t, s, dt) { const a = clock(t, dt), n = s.ate || 17, d = s.destaque || [], cols = n > 8 ? 6 : 4; q.forEach((o, i) => { const r = Math.floor(i / cols), rows = Math.ceil(n / cols), j = d.indexOf(i + 1), last = n - r * cols < cols ? n - r * cols : cols; const X = (i % cols - (last - 1) / 2) * 1.08, Y = (rows - 1 - r) * 1.08, on = i < n && a > 0.2 + i * 0.08; const gx = j >= 0 ? (j - (d.length - 1) / 2) * 1.75 : X, gy = j >= 0 ? 0.35 : Y, gz = j >= 0 ? 2.0 : d.length ? -0.8 : 0, gs = on ? (j >= 0 ? 1.6 : 1) : 0.001; o.x = ease(o.x, gx, dt, 4); o.y = ease(o.y, gy, dt, 4); o.z = ease(o.z, gz, dt, 4); o.s = ease(o.s, gs, dt, 6); o.o.position.set(o.x, o.y, o.z); o.o.scale.setScalar(Math.max(0.001, o.s)); }); } }; return g;
  };
  const prato = (cheio) => { const g = group(mesh(torno([[0.001, 0], [0.2, 0], [0.3, 0.03], [0.44, 0.08], [0.43, 0.095], [0.29, 0.05], [0.001, 0.035]], 40), MAT.louca)); if (cheio) { const m = ball(0.24, laca(0xf3e3bd), 0, 0.04, 0, 20); m.scale.y = 0.55; g.add(m, ball(0.09, laca("verde"), 0.13, 0.13, 0.08, 12), ball(0.09, laca("verde"), -0.1, 0.14, 0.1, 12), ball(0.09, laca("laranja"), 0.02, 0.17, -0.05, 12)); } return g; };
  /** One in every n: a row of people, each with a plate; the plate of one of them is empty. */
  P.pratos = (p) => { const n = p.n || 13, k = p.linhas || 1, g = group(), per = Math.ceil(n / k), who = Math.floor(per / 2); let one; for (let i = 0; i < n; i++) { const r = Math.floor(i / per), x = (i % per - (Math.min(per, n - r * per) - 1) / 2) * 1.0, z = -r * 1.5, vazio = i === who, o = pawn(laca(vazio ? "foco" : "creme"), 0.72); at(o, x, 0, z); g.add(o, at(prato(!vazio), x, 0.01, z + 0.68)); if (vazio) one = o; } g.userData = { h: 1.3, ancoras: { um: anchor(one, 0, 1.6, 0), prato: anchor(g, one.position.x, 0.2, one.position.z + 0.68) }, vive(t) { one.position.y = hop(t * 0.6, 0, 0.12); } }; return g; };
  /** One in every n: a crowd with one person in another colour, who carries a suitcase. */
  P.umem = (p) => { const n = p.n || 70, per = p.colunas || 14, g = group(), body = laca("creme"), who = p.quem === undefined ? Math.floor(per * 2.5) : p.quem; let one; for (let i = 0; i < n; i++) { const o = pawn(i === who ? laca("foco") : body, i === who ? 0.62 : 0.5); at(o, (i % per - (per - 1) / 2) * 0.56, 0, (Math.floor(i / per) - (n / per - 1) / 2) * 0.62); if (i === who) { one = o; const m = mala("laranja"); m.scale.setScalar(1.6); at(m, 0.55, 0.05, 0.2); o.add(m); } g.add(o); } g.userData = { h: 1.1, ancoras: { um: anchor(one, 0, 1.6, 0) }, vive(t) { one.position.y = hop(t * 0.6, 0, 0.15); } }; return g; };
  const planta = (k = 1) => { const g = group(cyl(0.02, 0.5, laca(0x86ab78), 0, 0, 0, 8)); for (let i = 0; i < 4; i++) { const f = ball(0.13, laca(0x93b588), (i % 2 ? 1 : -1) * 0.12, 0.16 + i * 0.1, 0, 10); f.scale.set(1, 0.25, 0.5); f.rotation.z = (i % 2 ? 1 : -1) * 0.6; g.add(f); } g.add(ball(0.07, laca("ouro"), 0, 0.54, 0, 10)); g.scale.setScalar(k); return g; };
  /** Farming taught in the field: rows of plants that grow, and a teacher with a board. */
  P.lavoura = (p) => { const g = group(terra(4.2, 2.7, 0.14, laca(0xb58a63), 0, 3)), q = []; for (let r = 0; r < 4; r++) { g.add(rbox(3.2, 0.07, 0.28, lama, -0.2, 0.13, -0.85 + r * 0.55, 0.03)); for (let i = 0; i < 8; i++) { const o = planta(); at(o, -1.6 + i * 0.41, 0.19, -0.85 + r * 0.55); g.add(o); q.push(o); } } const s = P.quadro({ titulo: p.texto || "FAO", linhas: p.linhas || ["semear", "regar", "poupar"], bolas: true, w: 1.3, h: 1.05 }), m = pawn(laca("azul"), 0.78), a = [0, 1].map((i) => at(pawn(laca(["laranja", "ouro"][i]), 0.62), 1.35 + i * 0.55, 0.14, 0.95)); at(s, 2.65, 0, -0.35, -0.25); at(m, 1.72, 0.14, -0.15); g.add(s, m, ...a); g.userData = { h: 1.5, vive(t) { q.forEach((o, i) => { const u = (t * 0.12 + (i % 8) * 0.03) % 1; o.scale.setScalar(0.15 + 0.85 * clamp(u * 2.2)); }); m.position.y = 0.14 + hop(t * 0.6, 0, 0.05); } }; return g; };
  /** Lorries with sacks of food. parado: they stop at a barrier. */
  P.comboio = (p) => {
    const lorry = () => { const g = group(rbox(1.5, 0.12, 0.7, MAT.ferro, 0, 0.18, 0, 0.02), rbox(0.5, 0.7, 0.66, laca("ceu"), 0.72, 0.24, 0, 0.07), rbox(0.02, 0.28, 0.52, MAT.vidro, 0.97, 0.56, 0, 0.004), rbox(1.05, 0.12, 0.7, MAT.nogueira, -0.2, 0.3, 0, 0.02), roda(0.19, -0.5, 0.19, 0.34), roda(0.19, 0.68, 0.19, 0.34), roda(0.19, -0.5, 0.19, -0.34), roda(0.19, 0.68, 0.19, -0.34)); for (let i = 0; i < 5; i++) { const s = mesh(new T.SphereGeometry(0.28, 16, 12), fosco(0xe3cfa6)); s.scale.set(1, 0.6, 0.85); at(s, -0.5 + (i < 3 ? i : i - 2.5) * 0.33, i < 3 ? 0.56 : 0.82, 0); g.add(s); } return g; };
    const g = group(), L = p.longe || 6, q = Array.from({ length: p.n || 3 }, lorry); q.forEach((o) => g.add(o)); let gate = null; if (p.parado) { gate = P.cancela({ comp: 1.5 }); at(gate, L / 2 - 0.4, 0, 0); g.add(gate); }
    const clock = relogio(); g.userData = { h: 1.2, vive(t, s, dt) { const a = clock(t, dt); q.forEach((o, i) => { let x; if (p.parado) x = Math.min(-L / 2 - i * 1.9 + a * 1.2, L / 2 - 1.55 - i * 1.9); else x = ((a * 0.09 + i / q.length) % 1) * L - L / 2; o.position.set(x, p.parado ? 0 : hop(t * 1.4, i, 0.02), 0); const e = p.parado ? clamp((x + L / 2 + 0.6) * 3, 0, 1) : clamp(Math.min(x + L / 2, L / 2 - x) * 1.6); o.scale.setScalar(Math.max(0.001, e)); o.visible = e > 0.01; }); if (gate) gate.userData.vive(t, { aberta: false }, dt); } }; return g;
  };
  /** The ration that is cut: a full plate next to a half plate. */
  P.racao = () => { const a = prato(true), b = prato(false), m = ball(0.12, laca(0xf3e3bd), 0, 0.05, 0, 16); m.scale.y = 0.5; b.add(m); a.scale.setScalar(1.7); b.scale.setScalar(1.7); at(a, -0.95, 0, 0); at(b, 0.95, 0, 0); const s = rbox(0.5, 0.06, 0.06, MAT.base, -0.14, 0.25, 0, 0.01), h = mesh(new T.ConeGeometry(0.12, 0.24, 20), MAT.base, 0.2, 0.28, 0); h.rotation.z = -Math.PI / 2; const g = group(a, b, s, h); g.userData = { h: 0.8 }; return g; };
  const crianca = (c, k = 0.5) => group(pawn(laca(c), k));
  /** Children who play. */
  P.criancas = (p) => { const g = group(), q = [], n = p.n || 7; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, o = crianca(LUGARES[(i * 3) % 7], 0.5); at(o, Math.cos(a) * (p.r || 1.2), 0, Math.sin(a) * (p.r || 1.2) * 0.8); g.add(o); q.push({ o, a }); } const b = P.bola(); b.scale.setScalar(0.45); if (p.bola !== false) g.add(b); g.userData = { h: 1.1, vive(t) { q.forEach((e, i) => { const a = e.a + t * 0.25; e.o.position.set(Math.cos(a) * (p.r || 1.2), hop(t, i * 1.2, 0.16), Math.sin(a) * (p.r || 1.2) * 0.8); }); b.position.y = hop(t * 0.7, 0, 0.5); } }; return g; };
  /** A sick child in bed, with a doctor. */
  P.doente = () => { const c = pawn(laca("foco"), 0.55), d = pawn(MAT.louca, 0.85), g = group(rbox(1.9, 0.12, 0.9, MAT.cal, 0, 0.3, 0, 0.03), rbox(1.8, 0.16, 0.84, laca(0xffffff), 0, 0.42, 0, 0.05), rbox(1.2, 0.14, 0.88, laca("ceu"), 0.3, 0.52, 0, 0.06), rbox(0.4, 0.12, 0.6, laca(0xffffff), -0.68, 0.56, 0, 0.05), rbox(0.06, 0.95, 0.9, MAT.nogueira, -0.97, 0, 0, 0.02), rbox(0.06, 0.6, 0.9, MAT.nogueira, 0.97, 0, 0, 0.02)); c.rotation.z = 1.4; at(c, 0.05, 0.72, 0); const x = group(rbox(0.26, 0.08, 0.02, MAT.lacre, 0, -0.04, 0, 0.004), rbox(0.08, 0.26, 0.02, MAT.lacre, 0, -0.13, 0, 0.004)); at(x, 0, 0.52, 0.26); d.add(x); at(d, 0.1, 0, -0.95); g.add(c, d); g.userData = { h: 1.5, vive(t) { d.rotation.z = Math.sin(t * 1.2) * 0.05; } }; return g; };
  /** An empty school desk. */
  P.carteira = () => { const g = group(rbox(1.2, 0.07, 0.62, MAT.carvalho, 0, 0.66, 0, 0.02), rbox(0.06, 0.66, 0.5, MAT.ferro, -0.52, 0, 0, 0.01), rbox(0.06, 0.66, 0.5, MAT.ferro, 0.52, 0, 0, 0.01), rbox(0.36, 0.05, 0.28, laca("azul"), -0.2, 0.73, 0, 0.01), cyl(0.02, 0.4, laca("ouro"), 0.3, 0.75, 0, 6), rbox(0.6, 0.06, 0.5, MAT.carvalho, 0, 0.4, 0.75, 0.02), rbox(0.6, 0.5, 0.06, MAT.carvalho, 0, 0.55, 1.0, 0.02), rbox(0.05, 0.4, 0.4, MAT.ferro, -0.25, 0, 0.78, 0.01), rbox(0.05, 0.4, 0.4, MAT.ferro, 0.25, 0, 0.78, 0.01)); g.children[4].rotation.z = Math.PI / 2; g.children[4].position.set(0.3, 0.75, 0.05); g.userData = { h: 1.2 }; return g; };

  /** Families that leave a bombed town: they walk from left to right with suitcases. */
  P.fuga = (p) => { const L = p.longe || 7, r = P.ruinas({ n: 3 }), e = P.emigrantes({ n: p.n || 8, longe: L }); at(r, -L / 2 - 0.4, 0, -0.6); at(e, -L / 2 + 1.2, 0, 0.8); const g = group(r, e); g.userData = { h: 1.6, vive(t, q, dt) { r.userData.vive(t, q, dt); e.userData.vive(t, q, dt); } }; return g; };
  /** Three ways out: three doors, each with its words. textos = [[line, line]…] */
  P.portas = (p) => {
    const g = group(), q = (p.textos || []).map((w, i, L) => { const x = (i - (L.length - 1) / 2) * 2.6, c = ["verde", "azul", "roxo"][i], leaf = group(rbox(0.86, 1.7, 0.07, laca(c), 0.43, 0, 0, 0.02), ball(0.05, MAT.latao, 0.74, 0.85, 0.06, 12)), o = group(rbox(0.13, 1.95, 0.2, MAT.cal, -0.52, 0, 0, 0.02), rbox(0.13, 1.95, 0.2, MAT.cal, 0.52, 0, 0, 0.02), rbox(1.3, 0.14, 0.24, MAT.cal, 0, 1.86, 0, 0.02), at(leaf, -0.43, 0.02, 0)), s = letreiro(p, w, 2.1, 0.56), who = group(pawn(laca("foco"), 0.72), at(mala("laranja"), 0.42, 0.05, 0.1)); who.children[1].scale.setScalar(1.3); at(s, 0, 0, 1.55); o.add(s, who); o.position.x = x; g.add(o); return { leaf, who, o }; }), clock = relogio();
    g.userData = { h: 2.1, vive(t, s, dt) { const a = clock(t, dt); q.forEach((e, i) => { const k = clamp((a - 0.6 - i * 1.4) * 1.2), u = clamp((a - 1.4 - i * 1.4) / 1.6); e.leaf.rotation.y = -k * 1.7 * -1; e.o.visible = a > 0.1 + i * 1.4; e.who.position.set(0, u > 0.01 && u < 0.99 ? hop(t) : 0, 0.75 - u * 1.5); }); } }; return g;
  };
  /** How many people the world has: one bar for each thousand million. ate: how many bars stand; proj: from this bar on it is a forecast. */
  P.degrausgente = (p) => {
    const V = p.v, K = p.k || 0.32, g = group(), q = V.map((v, i) => { const x = (i - (V.length - 1) / 2) * 0.92, f = i >= (p.proj || 99), m = f ? new T.MeshPhysicalMaterial({ color: cor("laranja"), transparent: true, opacity: 0.45, roughness: 0.3, clearcoat: 1 }) : laca(["azul", "ceu"][i % 2]), b = rbox(0.8, 1, 0.8, m, x, 0, 0, 0.02), who = pawn(laca(f ? "laranja" : "foco"), 0.42), n = chapa(String(Math.round(v)), 0.5, 0.3, null); n.position.set(x, 0.24, 0.415); const an = p.anos && p.anos[i] ? letreiro(p, p.anos[i], 0.78, 0.2) : null; if (an) { at(an, x, 0, 0.72); g.add(an); } g.add(b, who, n); return { b, who, n, an, x, h: v * K, s: 0 }; }), anc = {}; q.forEach((o, i) => { anc["b" + i] = anchor(o.who, 0, 1.6, 0); });
    g.userData = { h: 3.6, ancoras: anc, vive(t, s, dt) { q.forEach((o, i) => { o.s = ease(o.s, i < (s.ate || 1) ? 1 : 0, dt, 5 - Math.min(3.4, i * 0.4)); const h = Math.max(0.001, o.s * o.h), v = o.s > 0.02; o.b.scale.y = h; o.b.visible = o.n.visible = o.who.visible = v; if (o.an) o.an.visible = o.s > 0.5; o.who.position.set(o.x, h + hop(t * 0.6, i, 0.06), 0); o.n.visible = o.s > 0.9; o.n.position.y = h - 0.17; }); } }; return g;
  };
  /** A green economy: a wind turbine, solar panels, trees. */
  P.verde = () => { const g = group(terra(4.4, 2.8, 0.14, laca("verde"), 0, 2), at(terra(4.3, 2.7, 0.08, MAT.relva, 0, 2), 0, 0.14, 0)), rot = [[-1.3, -0.5, 1], [-0.2, -0.8, 0.85]].map(([x, z, k]) => { const h = group(ball(0.09, MAT.louca, 0, 0, 0, 14)); for (let i = 0; i < 3; i++) { const b = rbox(0.09, 0.95, 0.03, MAT.louca, 0, 0.05, 0, 0.02), c = group(b); c.rotation.z = i * Math.PI * 2 / 3; h.add(c); } const o = group(cyl(0.07, 2.1, MAT.louca, 0, 0, 0, 16, 0.045), at(h, 0, 2.1, 0.12)); o.scale.setScalar(k); at(o, x, 0.22, z); g.add(o); return h; }); for (let i = 0; i < 3; i++) { const s = group(rbox(0.8, 0.04, 0.55, MAT.vidro, 0, 0, 0, 0.01), rbox(0.02, 0.045, 0.56, MAT.cal, 0, 0, 0, 0.003), rbox(0.8, 0.045, 0.02, MAT.cal, 0, 0, 0, 0.003)); s.rotation.x = 0.5; at(s, -1.1 + i * 0.95, 0.42, 0.7); s.rotation.y = 0; g.add(s, cyl(0.03, 0.3, MAT.ferro, -1.1 + i * 0.95, 0.2, 0.62, 8)); } [[1.2, -0.6, 2], [1.75, 0.1, 1.7], [1.5, -1.0, 1.5], [0.7, -0.95, 1.5]].forEach(([x, z, k]) => g.add(at(arvore(0, 0, k), x, 0.22, z))); g.add(at(casa(0, 0, 0, 1.3), 1.55, 0.22, 0.75)); g.userData = { h: 2.4, vive(t) { rot.forEach((h, i) => { h.rotation.z = -t * (1.1 + i * 0.3); }); } }; return g; };
  /** Plastic at sea: bottles and bags that arrive one after another, and a fish among them. */
  P.plastico = () => {
    const mar = new T.MeshPhysicalMaterial({ color: 0x86bdd6, roughness: 0.12, clearcoat: 1, transparent: true, opacity: 0.82 }), g = group(terra(5.6, 3.2, 0.3, mar, 0, 4)), q = [], garrafa = (c) => { const m = new T.MeshPhysicalMaterial({ color: cor(c), roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.75 }), o = group(cyl(0.15, 0.55, m, 0, -0.3, 0, 20), cyl(0.15, 0.16, m, 0, 0.25, 0, 20, 0.06), cyl(0.07, 0.1, laca("vermelho"), 0, 0.41, 0, 16), cyl(0.153, 0.16, MAT.papel, 0, -0.08, 0, 20)); o.rotation.z = 1.45; return group(o); }, saco = () => { const m = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.3, transparent: true, opacity: 0.7, side: T.DoubleSide }), o = ball(0.26, m, 0, 0, 0, 12); o.scale.set(1, 0.7, 0.8); return group(o, at(mesh(new T.TorusGeometry(0.1, 0.02, 8, 20), m), 0.1, 0.2, 0)); }, copo = () => { const o = cyl(0.1, 0.3, laca("laranja"), 0, -0.15, 0, 20, 0.14); o.rotation.z = 1.2; return group(o); };
    for (let i = 0; i < 22; i++) { const o = [() => garrafa("ceu"), saco, () => garrafa("verde"), copo][i % 4](), r = 0.35 + (i * 0.618 % 1) * 1.0, a = i * 2.4; o.rotation.y = i * 1.7; g.add(o); q.push({ o, x: Math.cos(a) * r * 1.9, z: Math.sin(a) * r * 1.0 }); }
    const f = group(ball(0.24, laca("ouro"), 0, 0, 0, 18), mesh(new T.ConeGeometry(0.17, 0.28, 4), laca("ouro"), -0.38, 0, 0), ball(0.035, MAT.base, 0.17, 0.06, 0.13, 8)); f.children[0].scale.set(1.3, 0.8, 0.55); f.children[1].rotation.z = -Math.PI / 2; g.add(f); const clock = relogio();
    g.userData = { h: 1.0, vive(t, s, dt) { const a = clock(t, dt); q.forEach((e, i) => { const k = clamp((a - 0.4 - i * 0.28) * 1.5), y = 0.38 + Math.sin(t * 1.4 + i) * 0.03; e.o.position.set(e.x, y + (1 - k) * (1 - k) * 1.8, e.z); e.o.visible = k > 0; }); const u = (t * 0.12) % 1; f.position.set(-2.1 + u * 4.2, 0.3 + Math.sin(u * Math.PI) * 0.62, 1.05); f.rotation.z = Math.cos(u * Math.PI) * 0.7; f.visible = u > 0.05 && u < 0.95; } }; return g;
  };
  /** The Tower of Belém. */
  P.belem = (p) => {
    const st = MAT.cal, dome = (x, y, z, k = 1) => group(cyl(0.12 * k, 0.24 * k, st, x, y, z, 14), ball(0.125 * k, st, x, y + 0.26 * k, z, 14), cyl(0.012, 0.12 * k, MAT.latao, x, y + 0.36 * k, z, 6)), g = group(rbox(2.6, 0.55, 1.7, st, 0.35, 0, 0.1, 0.06, 0.35), rbox(1.15, 2.0, 1.15, st, -0.45, 0.3, -0.05, 0.02), rbox(1.3, 0.1, 1.3, st, -0.45, 1.55, -0.05, 0.01), rbox(1.3, 0.09, 1.3, st, -0.45, 2.3, -0.05, 0.01), rbox(0.8, 0.5, 0.8, st, -0.45, 2.38, -0.05, 0.02), rbox(0.9, 0.08, 0.9, st, -0.45, 2.88, -0.05, 0.01), rbox(0.8, 0.4, 0.14, fosco(0xe9e0cd), -0.45, 1.0, 0.6, 0.02), at(bandeira("verde", 1.0, 0.8), -0.45, 2.95, -0.05));
    for (let i = 0; i < 4; i++) g.add(rbox(0.12, 0.28, 0.02, MAT.porta, -0.72 + i * 0.18, 1.06, 0.675, 0.02), rbox(0.14, 0.16, 0.02, MAT.porta, -0.35 + i * 0.5, 0.22, 0.965, 0.02)); [[-1.0, -0.6], [0.1, -0.6], [-1.0, 0.5], [0.1, 0.5]].forEach(([x, z]) => g.add(dome(x, 2.38, z))); [[-0.75, 0.8], [1.45, 0.8], [1.45, -0.6]].forEach(([x, z]) => g.add(dome(x, 0.55, z, 1.1))); for (let i = 0; i < 9; i++) g.add(rbox(0.16, 0.18, 0.05, st, -0.45 + i * 0.24, 0.55, 0.93, 0.01));
    const w = []; if (!p.em) for (let i = 0; i < 6; i++) { const m = mesh(new T.TorusGeometry(0.38, 0.03, 8, 26, Math.PI), agua, -1.6 + i * 0.75, -0.2, 1.45 + (i % 2) * 0.25); m.castShadow = false; g.add(m); w.push(m); } g.userData = { h: 3.7, vive(t) { g.children[7].userData.vive(t); w.forEach((m, i) => { m.position.x = -1.5 + i * 0.75 + Math.sin(t + i) * 0.1; }); } }; return g;
  };
  /** Volunteers with a blue vest, each with the tool of their work. */
  P.voluntarios = (p) => { const g = group(), q = [], T4 = [() => group(rbox(0.36, 0.26, 0.14, MAT.papel, 0, 0, 0, 0.03), rbox(0.16, 0.05, 0.02, MAT.lacre, 0, 0.1, 0.075, 0.004), rbox(0.05, 0.16, 0.02, MAT.lacre, 0, 0.045, 0.075, 0.004)), () => group(rbox(0.34, 0.42, 0.06, laca("laranja"), 0, 0, 0, 0.02), rbox(0.28, 0.36, 0.02, MAT.papel, 0, 0.03, 0.03, 0.004)), () => group(cyl(0.025, 0.75, MAT.poste, 0, 0, 0, 8), rbox(0.3, 0.12, 0.12, MAT.ferro, 0, 0.7, 0, 0.02)), () => group(rbox(0.42, 0.28, 0.03, MAT.ferro, 0, 0, 0, 0.02), rbox(0.36, 0.22, 0.01, brilho("ceu", 0.4), 0, 0.03, 0.017, 0.004)), () => planta(1.1)]; for (let i = 0; i < 5; i++) { const o = group(pawn(laca(LUGARES[(i * 2 + 1) % 8]), 0.85), cyl(0.27, 0.26, laca("ceu"), 0, 0.36, 0, 28, 0.19), at(T4[i](), 0.46, 0.3, 0.16)); at(o, (i - 2) * 1.2, 0, (i % 2) * -0.6); g.add(o); q.push(o); } const s = letreiro(p, p.texto || "VOLUNTÁRIOS", 2.3, 0.46); at(s, 0, 0, 1.0); g.add(s); g.userData = { h: 1.5, vive(t) { q.forEach((o, i) => { o.position.y = hop(t * 0.6, i * 1.4, 0.08); }); } }; return g; };

  /* ======================================================================
     Extra content: the Stock Exchange; how smallpox was eradicated
     ====================================================================== */
  /** Shares: the company is cut into equal papers. */
  P.acoes = (p) => { const g = group(), n = p.n || 8, q = []; for (let i = 0; i < n; i++) { const o = group(rbox(0.8, 1.02, 0.03, MAT.papel, 0, 0, 0, 0.01), rbox(0.7, 0.92, 0.012, laca("ouro"), 0, 0.05, 0.012, 0.01), at(pagina("AÇÃO", ["1 parte", "da empresa"], 0.62, 0.84, { titulo: 170, letra: 104 }), 0, 0.51, 0.026)); at(o, (i % 4 - 1.5) * 0.92, Math.floor(i / 4) * 0, Math.floor(i / 4) * 0.75); o.rotation.x = -0.2; g.add(o); q.push(o); } const clock = relogio(); g.userData = { h: 1.2, vive(t, s, dt) { const a = clock(t, dt); q.forEach((o, i) => { const k = clamp((a - 0.6 - i * 0.18) * 2.5); o.scale.setScalar(Math.max(0.001, k)); }); } }; return g; };
  /** The price of a share, day after day. compra, venda: a person stands on the day of the purchase and of the sale. */
  P.cotacao = (p) => {
    const V = [20, 23, 19, 14, 17, 22, 28, 33, 39, 36], K = 0.075, g = group(), m = laca("azul"), hi = laca("verde"), ve = laca("ouro"), q = V.map((v, i) => { const b = rbox(0.6, 1, 0.6, m, (i - 4.5) * 0.74, 0, 0, 0.02); g.add(b); return { b, v }; }), who = pawn(laca("foco"), 0.62), s1 = letreiro(p, ["COMPRA", "14 €"], 1.3, 0.62), s2 = letreiro(p, ["VENDE", "39 €"], 1.3, 0.62); at(s1, (3 - 4.5) * 0.74, 0, 0.75); at(s2, (8 - 4.5) * 0.74, 0, 0.75); g.add(who, s1, s2); const clock = relogio();
    g.userData = { h: 3.4, vive(t, s, dt) { const a = clock(t, dt); q.forEach((o, i) => { o.b.scale.y = Math.max(0.001, clamp((a - 0.3 - i * 0.2) * 2) * o.v * K); o.b.material = i === 3 && (s.compra || s.venda) ? hi : i === 8 && s.venda ? ve : m; }); s1.visible = !!(s.compra || s.venda); s2.visible = !!s.venda; const i = s.venda ? 8 : 3; who.visible = s1.visible; who.position.x = ease(who.position.x, (i - 4.5) * 0.74, dt, 2.5); who.position.y = ease(who.position.y, V[i] * K, dt, 2.5) + hop(t * 0.6, 0, 0.01); } }; return g;
  };
  /** Ring vaccination: the sick person in the middle; the people around are vaccinated one after another and close the ring. */
  P.anel = () => { const g = group(), sick = pawn(laca("vermelho"), 0.85), q = []; g.add(sick); for (let r = 0; r < 2; r++) { const n = r ? 16 : 9, R = r ? 2.5 : 1.45; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, m = laca("creme"), o = pawn(m, 0.56), e = group(mesh(new T.CylinderGeometry(0.17, 0.17, 0.04, 24), laca("azul"))); e.children[0].rotation.x = Math.PI / 2; at(e, 0, 0.62, 0.3); o.add(e); at(o, Math.cos(a) * R, 0, Math.sin(a) * R * 0.85); g.add(o); q.push({ o, e, m, k: (r * 9 + i) }); } } const v = [0, 1, 2].map((i) => { const b = P.virus({ cor: "vermelho" }); b.scale.setScalar(0.4); g.add(b); return b; }), azul = new T.Color(cor("ceu")), creme = new T.Color(cor("creme")), clock = relogio(); g.userData = { h: 1.4, ancoras: { doente: anchor(sick, 0, 1.6, 0) }, vive(t, s, dt) { const a = clock(t, dt); q.forEach((o) => { const k = clamp((a - 1 - o.k * 0.14) * 3); o.m.color.copy(creme).lerp(azul, k); o.e.scale.setScalar(Math.max(0.001, k)); }); v.forEach((b, i) => { const u = (t * 0.35 + i / 3) % 1, x = i * 2.1 + 0.6; b.position.set(Math.cos(x) * u * 1.05, 0.55 + Math.sin(u * 3.1) * 0.3, Math.sin(x) * u * 0.9); b.visible = u < 0.95; }); } }; return g; };

  // the helpers above, for a file with the pieces of one theme only (window.MODELOS3D_TEMA, called by estudio3d.js)
  Object.assign(H, { P, NAVY, PAPEL, LUGARES, at, hop, relogio, letreiro, chapa, pagina, moeda, pilha, nota, roda, caixote, mala, corrente, tijolo, agua, cristal });
  return P;
};
