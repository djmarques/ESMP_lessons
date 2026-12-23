/* =====================================================================
   neuro-modelos.js — the 3D models of Psicologia, Módulo 4: animals, people and
   objects (22 December 2026). Loaded BEFORE neuro3d.js, which calls it once and
   hands over its tools (H: three.js, materials, balls…). cp4/index.html loads it too.

   The rule for every model: it is a word of the sentence it illustrates. «O Albert
   vê o rato» needs a white rat; «um martelo numa barra de ferro», a hammer and a bar.

   Animals and people face +x and stand on y = 0. Most bodies are made with loft():
   a list of cross-sections joined by a smooth skin.

     rato        white laboratory rat                 cao        Pavlov's dog
     chimpanze   Köhler's chimpanzee                  pessoa     an adult or a child (hair, clothes, moving arms and legs)
     bobo        Bandura's inflatable clown           martelo    the mallet a person holds
     banana, queijo, sino, taca, barra (iron bar and hammer), bola, baliza, ecra, regra, doces, caixaNegra
     casa, cafe, arvore, escola   the four places of the way to school

   Code comments in English; words written on the models are in European Portuguese.
   ===================================================================== */
window.NEURO_MODELOS = function (H) {
  'use strict';
  const { T, mat, laca, V, ball, lcg, clamp } = H;

  /* ---------- 1. Tools ---------- */
  /** A canvas drawn by `draw(g, w, h)`, as a texture. */
  function tex(w, h, draw, repeat) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
    return t;
  }
  let hairs = null;
  /** Fur: thousands of short strokes, lighter and darker than the colour, that also work as relief. */
  function pelo(color, extra) {
    if (!hairs) {
      const rnd = lcg(17);
      hairs = tex(512, 512, (g, w, h) => {
        g.fillStyle = '#e6e6e6'; g.fillRect(0, 0, w, h); g.lineWidth = 1.6;
        for (let i = 0; i < 9000; i++) { const x = rnd() * w, y = rnd() * h, k = 180 + rnd() * 75 | 0; g.strokeStyle = `rgba(${k},${k},${k},.55)`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 6, y + 8 + rnd() * 12); g.stroke(); }
      }, [2, 2]);
    }
    return mat(color, Object.assign({ map: hairs, bumpMap: hairs, bumpScale: 1.5, roughness: 0.95, envMapIntensity: 0.5 }, extra || {}));
  }
  /**
   * A body: cross-sections [x, y, z, a, b] joined by a smooth skin. a = half the width sideways (z), b = half the
   * thickness across the way the body runs (in the plane xy). Both ends are closed.
   */
  function loft(sections, material, along, round) {
    const N = along || 30, M = round || 22, P = new T.CatmullRomCurve3(sections.map(s => V(s[0], s[1], s[2])), false, 'centripetal');
    const L = P.getLengths(200), total = L[200], stop = sections.map((s, i) => i / (sections.length - 1));
    const at = (u, k) => { let i = 0; while (i < stop.length - 2 && u > stop[i + 1]) i++; let f = (u - stop[i]) / (stop[i + 1] - stop[i]); f = f * f * (3 - 2 * f) * 0.5 + f * 0.5; return sections[i][k] + (sections[i + 1][k] - sections[i][k]) * f; };
    const pos = [], uv = [], idx = [], side = V(0, 0, 1), nor = new T.Vector3();
    for (let i = 0; i <= N; i++) {
      const u = i / N, c = P.getPoint(u), t = P.getTangent(u); nor.crossVectors(side, t).normalize();
      const end = i === 0 || i === N ? 0.001 : 1, a = at(u, 3) * end, b = at(u, 4) * end;
      for (let j = 0; j <= M; j++) { const q = j / M * Math.PI * 2, s = Math.sin(q) * a, k = Math.cos(q) * b; pos.push(c.x + nor.x * k, c.y + nor.y * k, c.z + nor.z * k + s); uv.push(j / M * 1.5, u * total); }
    }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const p = i * (M + 1) + j, q = p + M + 1; idx.push(p, p + 1, q, p + 1, q + 1, q); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const n = g.getAttribute('normal');                                  // the seam: the first and the last column of points share their normal
    for (let i = 0; i <= N; i++) { const p = i * (M + 1), q = p + M; nor.set(n.getX(p) + n.getX(q), n.getY(p) + n.getY(q), n.getZ(p) + n.getZ(q)).normalize(); n.setXYZ(p, nor.x, nor.y, nor.z); n.setXYZ(q, nor.x, nor.y, nor.z); }
    return new T.Mesh(g, material);
  }
  /** A limb: loft with round sections, from points [x, y, z, radius]. */
  const membro = (pts, material, along) => loft(pts.map(p => [p[0], p[1], p[2], p[3], p[3]]), material, along || 16, 14);
  const blob = (m, s, p) => { const b = ball(1, m, p[0], p[1], p[2]); b.scale.set(s[0], s[1], s[2]); return b; };
  const cyl = (r1, r2, h, m, x, y, z, seg) => { const c = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg || 24), m); c.position.set(x || 0, y || 0, z || 0); return c; };
  const box = (w, h, d, m, x, y, z) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x || 0, y || 0, z || 0); return b; };
  /** A box with rounded edges, standing on y. */
  function rbox(w, h, d, m, x, y, z, r) {
    const b = Math.min(r || 0.04, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001), s = new T.Shape(), W = w / 2 - b, D = d / 2 - b;
    s.moveTo(-W, -D); s.lineTo(W, -D); s.lineTo(W, D); s.lineTo(-W, D); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3 }); g.rotateX(-Math.PI / 2); g.translate(0, b, 0);
    const o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); return o;
  }
  /** A turned piece: outline [[radius, height]…] smoothed into a curve. */
  const torno = (outline, material, seg) => new T.Mesh(new T.LatheGeometry(new T.SplineCurve(outline.map(p => new T.Vector2(p[0], p[1]))).getPoints(outline.length * 5), seg || 40), material);
  const group = (...kids) => { const g = new T.Group(); kids.forEach(k => g.add(k)); return g; };
  const olho = (r, x, y, z, color) => group(ball(r, laca(color || 0x2B2320, { roughness: 0.12, clearcoat: 1 }), x, y, z));

  const M = {};
  M.tools = { tex, pelo, loft, membro, blob, cyl, box, rbox, torno, group };

  /* ---------- 2. Animals ---------- */
  M.rato = function () {
    const fur = pelo(0xFBF8F2), pink = laca(0xEDB3AC, { roughness: 0.6 }), g = new T.Group();
    g.add(loft([[-0.56, 0.24, 0, 0.03, 0.03], [-0.5, 0.29, 0, 0.17, 0.18], [-0.28, 0.36, 0, 0.28, 0.29], [0.02, 0.35, 0, 0.26, 0.27], [0.28, 0.33, 0, 0.2, 0.21], [0.5, 0.36, 0, 0.13, 0.14]], fur));
    const head = new T.Group(); head.position.set(0.46, 0.38, 0); g.add(head);
    head.add(loft([[-0.1, 0, 0, 0.1, 0.1], [0.02, 0.01, 0, 0.155, 0.155], [0.18, -0.02, 0, 0.115, 0.115], [0.32, -0.055, 0, 0.055, 0.055], [0.38, -0.06, 0, 0.02, 0.02]], fur, 22), ball(0.026, pink, 0.385, -0.05, 0));
    for (const s of [1, -1]) {
      const ear = group(blob(fur, [0.028, 0.1, 0.085], [-0.012, 0, 0]), blob(pink, [0.022, 0.082, 0.068], [0.012, 0, 0])); ear.position.set(-0.02, 0.18, s * 0.12); ear.rotation.y = -s * 0.5; head.add(ear);
      head.add(olho(0.027, 0.17, 0.055, s * 0.09, 0x8E2B35));
      for (let i = 0; i < 3; i++) head.add(membro([[0.33, -0.06, s * 0.03, 0.004], [0.34 - i * 0.03, -0.03 - i * 0.03, s * 0.2, 0.0015]], mat(0xCFC7BC), 4));
      for (const [x, big] of [[0.3, 0], [-0.28, 1]]) {
        g.add(membro([[x - 0.02, 0.25, s * 0.14, 0.1 + big * 0.06], [x + 0.02, 0.12, s * 0.18, 0.06 + big * 0.03], [x + 0.05, 0.05, s * 0.19, 0.03]], fur));
        for (let i = -1; i <= 1; i++) g.add(membro([[x + 0.03, 0.03, s * 0.19, 0.026], [x + 0.15 + big * 0.03, 0.018, s * 0.19 + i * 0.045, 0.012]], pink, 5));
      }
    }
    g.add(membro([[-0.5, 0.24, 0, 0.05], [-0.8, 0.1, 0.1, 0.034], [-1.1, 0.05, 0.02, 0.022], [-1.38, 0.05, -0.16, 0.008]], pink, 24));
    return g;
  };

  /** Pavlov's dog. head, ears [{ e, side }], tail and mouth are the parts the scene moves. */
  M.cao = function () {
    const fur = pelo(0xC99B6B), light = pelo(0xF1E4CF), dark = pelo(0x8A5F3E), nose = laca(0x2B2320, { roughness: 0.25, clearcoat: 1 }), g = new T.Group();
    g.add(loft([[-1.12, 1.36, 0, 0.12, 0.12], [-1.0, 1.36, 0, 0.29, 0.31], [-0.65, 1.36, 0, 0.36, 0.38], [-0.1, 1.33, 0, 0.34, 0.36], [0.4, 1.28, 0, 0.4, 0.47], [0.78, 1.34, 0, 0.36, 0.42], [1.0, 1.5, 0, 0.2, 0.24]], fur, 36, 28));
    g.add(blob(light, [0.3, 0.36, 0.27], [0.76, 1.14, 0]));                                                        // the chest
    g.add(loft([[0.62, 1.42, 0, 0.3, 0.34], [0.9, 1.72, 0, 0.23, 0.26], [1.08, 1.98, 0, 0.22, 0.24]], fur, 14));     // the neck
    const collar = new T.Mesh(new T.TorusGeometry(0.25, 0.042, 12, 36), laca(0xC4584A)); collar.position.set(0.93, 1.74, 0); collar.rotation.set(Math.PI / 2, -0.6, 0); g.add(collar, ball(0.06, laca(0xE6BD5A, { metalness: 0.5 }), 1.13, 1.56, 0));
    for (const s of [1, -1]) {
      g.add(membro([[0.62, 1.2, s * 0.24, 0.2], [0.66, 0.78, s * 0.26, 0.115], [0.64, 0.4, s * 0.26, 0.085], [0.66, 0.1, s * 0.26, 0.08]], fur), blob(light, [0.15, 0.08, 0.105], [0.72, 0.08, s * 0.26]));
      g.add(membro([[-0.78, 1.24, s * 0.22, 0.28], [-0.68, 0.84, s * 0.26, 0.19], [-0.92, 0.5, s * 0.26, 0.085], [-0.82, 0.1, s * 0.26, 0.075]], fur, 20), blob(light, [0.15, 0.08, 0.105], [-0.75, 0.08, s * 0.26]));
    }
    const tail = new T.Group(); tail.position.set(-1.08, 1.48, 0); tail.add(membro([[0, 0, 0, 0.085], [0.03, 0.3, 0, 0.08], [0.0, 0.62, 0, 0.055], [-0.1, 0.86, 0, 0.012]], fur)); g.add(tail);
    const head = new T.Group(); head.position.set(1.1, 2.02, 0); g.add(head);
    head.add(blob(fur, [0.35, 0.33, 0.32], [0, 0.03, 0]), loft([[0.06, -0.02, 0, 0.25, 0.25], [0.3, -0.06, 0, 0.17, 0.165], [0.56, -0.08, 0, 0.13, 0.125], [0.74, -0.07, 0, 0.1, 0.095], [0.8, -0.06, 0, 0.03, 0.04]], light, 20), loft([[0.1, -0.18, 0, 0.12, 0.05], [0.4, -0.225, 0, 0.095, 0.045], [0.64, -0.215, 0, 0.06, 0.035]], dark, 12));
    head.add(blob(nose, [0.07, 0.06, 0.08], [0.79, 0.0, 0]), blob(laca(0xE08A8A), [0.14, 0.018, 0.06], [0.62, -0.21, 0]));
    const ears = [1, -1].map(side => { const e = new T.Group(); e.position.set(-0.06, 0.24, side * 0.27); e.add(loft([[0.02, 0.04, 0, 0.05, 0.09], [0.0, -0.18, side * 0.05, 0.05, 0.17], [0.02, -0.4, side * 0.04, 0.045, 0.14], [0.04, -0.5, side * 0.02, 0.02, 0.05]], dark, 14)); head.add(e); return { e, side }; });
    for (const s of [1, -1]) head.add(olho(0.052, 0.27, 0.12, s * 0.17), blob(dark, [0.06, 0.022, 0.05], [0.24, 0.225, s * 0.17]));
    const mouth = new T.Object3D(); mouth.position.set(0.62, -0.28, 0); head.add(mouth);
    return { group: g, head, ears, tail, mouth };
  };

  /** Köhler's chimpanzee. armR and armL turn at the shoulder (0 = hanging, π/2 = forwards) and are 1.12 long. */
  M.chimpanze = function () {
    const fur = pelo(0x4A3D37), skin = laca(0xC9A084, { roughness: 0.7, clearcoat: 0.15 }), g = new T.Group();
    g.add(loft([[-0.06, 0.42, 0, 0.26, 0.24], [-0.1, 0.62, 0, 0.42, 0.42], [-0.08, 1.05, 0, 0.45, 0.47], [0.02, 1.42, 0, 0.47, 0.4], [0.08, 1.66, 0, 0.3, 0.26], [0.12, 1.84, 0, 0.14, 0.14]], fur, 30, 26));
    for (const s of [1, -1]) {
      g.add(membro([[-0.02, 0.66, s * 0.24, 0.22], [0.2, 0.44, s * 0.32, 0.17], [0.06, 0.16, s * 0.32, 0.1], [0.1, 0.07, s * 0.32, 0.07]], fur, 18), blob(skin, [0.2, 0.055, 0.1], [0.2, 0.055, s * 0.33]));
      g.add(blob(fur, [0.2, 0.2, 0.17], [0.1, 1.5, s * 0.42]));                                                     // the shoulder
    }
    const head = new T.Group(); head.position.set(0.16, 2.02, 0); g.add(head);
    head.add(blob(fur, [0.33, 0.34, 0.31], [0, 0.03, 0]), blob(skin, [0.14, 0.19, 0.23], [0.2, 0.03, 0]), loft([[0.12, -0.12, 0, 0.17, 0.16], [0.28, -0.14, 0, 0.17, 0.14], [0.4, -0.14, 0, 0.12, 0.1], [0.45, -0.14, 0, 0.03, 0.03]], skin, 14));
    head.add(loft([[0.27, 0.15, -0.2, 0.02, 0.04], [0.3, 0.17, -0.09, 0.05, 0.05], [0.29, 0.16, 0, 0.05, 0.04], [0.3, 0.17, 0.09, 0.05, 0.05], [0.27, 0.15, 0.2, 0.02, 0.04]], fur, 16), blob(mat(0x6E4F40), [0.012, 0.012, 0.11], [0.445, -0.17, 0]));   // brow and mouth
    for (const s of [1, -1]) head.add(olho(0.042, 0.305, 0.075, s * 0.1), blob(skin, [0.045, 0.13, 0.09], [-0.02, 0.05, s * 0.35]), ball(0.014, mat(0x6E4F40), 0.44, -0.06, s * 0.035));
    const arm = z => {
      const a = new T.Group(); a.position.set(0.1, 1.5, z); a.add(membro([[0, 0.02, 0, 0.14], [-0.03, -0.45, 0, 0.115], [0, -0.58, 0, 0.1], [0.02, -1.0, 0, 0.075]], fur, 18), blob(skin, [0.065, 0.1, 0.075], [0.02, -1.08, 0]));
      for (let i = -1; i <= 2; i++) a.add(membro([[0.03, -1.1, i * 0.035 - 0.015, 0.024], [0.06, -1.24, i * 0.036 - 0.015, 0.021], [0.1, -1.29, i * 0.034 - 0.015, 0.016]], skin, 6));
      g.add(a); return a;
    };
    return { group: g, head, armR: arm(0.52), armL: arm(-0.52) };
  };

  /* ---------- 3. People ---------- */
  /**
   * A person about 2.5 units tall before scaling. o = { escala, camisola, calcas, cabelo, pele, longo (long hair), saia }.
   * Arms turn at the shoulders and legs at the hips: rotation.z = 0 hangs down, π/2 points forwards.
   * Returns { group, mats (for fading), head, armR, armL, legR, legL }.
   */
  M.pessoa = function (o) {
    const skin = laca(o.pele || 0xEBC1A0, { roughness: 0.6, clearcoat: 0.15 }), cloth = mat(o.camisola || 0x86AED0, { roughness: 0.85 }), pants = mat(o.calcas || 0x51677B, { roughness: 0.9 }), hair = mat(o.cabelo || 0x6B4A34, { roughness: 0.8 }), shoe = laca(o.sapatos || 0x3A4650), g = new T.Group();
    const mats = [skin, cloth, pants, hair, shoe];
    g.add(loft([[0, 0.98, 0, 0.24, 0.17], [0, 1.1, 0, 0.26, 0.19], [0, 1.45, 0, 0.25, 0.18], [0.01, 1.75, 0, 0.31, 0.2], [0, 1.9, 0, 0.24, 0.15], [0, 1.97, 0, 0.1, 0.09]], cloth, 26, 26), membro([[0, 1.9, 0, 0.095], [0.01, 2.08, 0, 0.09]], skin, 6));
    if (o.saia) g.add(torno([[0.001, 1.2], [0.22, 1.2], [0.3, 0.95], [0.4, 0.62], [0.41, 0.6], [0.36, 0.62], [0.001, 0.9]], cloth));
    const head = new T.Group(); head.position.set(0.02, 2.27, 0); g.add(head);
    head.add(blob(skin, [0.225, 0.265, 0.205], [0, 0, 0]), blob(skin, [0.035, 0.045, 0.03], [0.225, -0.03, 0]));
    const cap = new T.Mesh(new T.SphereGeometry(1, 32, 20, 0, Math.PI * 2, 0, 1.75), hair); cap.scale.set(0.25, 0.285, 0.232); cap.position.set(-0.035, 0.03, 0); cap.rotation.z = 0.42; head.add(cap);
    if (o.longo) head.add(loft([[-0.12, 0.1, 0, 0.21, 0.14], [-0.17, -0.12, 0, 0.23, 0.11], [-0.17, -0.36, 0, 0.2, 0.08], [-0.15, -0.44, 0, 0.08, 0.03]], hair, 14));
    head.add(loft([[0.196, -0.125, -0.07, 0.01, 0.006], [0.2, -0.14, 0, 0.03, 0.012], [0.196, -0.125, 0.07, 0.01, 0.006]], mat(0xB8685C), 8));
    for (const s of [1, -1]) head.add(olho(0.026, 0.2, 0.03, s * 0.08), blob(hair, [0.012, 0.01, 0.045], [0.215, 0.095, s * 0.08]), blob(skin, [0.04, 0.06, 0.025], [-0.01, -0.01, s * 0.21]));
    const arm = z => { const a = new T.Group(); a.position.set(0, 1.82, z); a.add(membro([[0, 0.02, 0, 0.115], [0, -0.2, 0, 0.1], [-0.01, -0.42, 0, 0.085]], cloth), membro([[-0.01, -0.36, 0, 0.066], [0.01, -0.7, 0, 0.05]], skin), blob(skin, [0.05, 0.09, 0.065], [0.02, -0.82, 0]), membro([[0.03, -0.78, z > 0 ? -0.05 : 0.05, 0.022], [0.07, -0.87, z > 0 ? -0.06 : 0.06, 0.018]], skin, 5)); g.add(a); return a; };
    const leg = z => { const l = new T.Group(); l.position.set(0, 1.04, z); l.add(membro([[0, 0.04, 0, 0.145], [0.01, -0.45, 0, 0.105], [-0.02, -0.92, 0, 0.08]], o.saia ? skin : pants, 18), loft([[-0.12, -0.97, 0, 0.05, 0.05], [-0.04, -0.96, 0, 0.082, 0.075], [0.1, -0.985, 0, 0.082, 0.055], [0.22, -1.0, 0, 0.05, 0.03]], shoe, 14)); g.add(l); return l; };
    const p = { group: g, mats, head, armR: arm(0.38), armL: arm(-0.38), legR: leg(0.13), legL: leg(-0.13) };
    g.scale.setScalar(o.escala || 1);
    return p;
  };
  /** A mallet held in a hand: it continues the arm. */
  M.martelo = function (arm) {
    const wood = laca(0xC9A26B), g = new T.Group(); g.position.y = -0.84;
    const headM = rbox(0.44, 0.24, 0.24, laca(0xB8865A), 0, 0, 0, 0.05); headM.position.y = -0.8; g.add(cyl(0.032, 0.036, 0.72, wood, 0, -0.3, 0), headM);
    arm.add(g); return g;
  };
  /** Bandura's doll: an inflatable clown with a weight in its base, so that it stands up again. It faces −x. */
  M.bobo = function () {
    const g = new T.Group(), white = laca(0xFBF7EF, { roughness: 0.25, clearcoat: 1 }), red = laca(0xD9695A, { roughness: 0.25, clearcoat: 1 }), blue = laca(0x86AED0, { roughness: 0.25, clearcoat: 1 }), hair = laca(0xE9A24E, { roughness: 0.35 });
    g.add(torno([[0.001, 0], [0.3, 0.0], [0.55, 0.12], [0.66, 0.4], [0.69, 0.72]], blue), torno([[0.69, 0.72], [0.67, 1.0], [0.58, 1.4], [0.42, 1.74], [0.33, 1.86]], white), torno([[0.3, 1.9], [0.44, 2.06], [0.49, 2.32], [0.42, 2.6], [0.24, 2.76], [0.001, 2.8]], white));
    const belt = new T.Mesh(new T.TorusGeometry(0.685, 0.045, 12, 48), red); belt.rotation.x = Math.PI / 2; belt.position.y = 0.73; g.add(belt);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; g.add(blob(i % 2 ? red : white, [0.15, 0.055, 0.15], [Math.cos(a) * 0.36, 1.87, Math.sin(a) * 0.36])); }                     // the ruff
    for (const y of [1.12, 1.45]) g.add(ball(0.075, red, -0.63 + (y - 1.12) * 0.32, y, 0));
    for (const s of [1, -1]) {
      for (const [x, y, z, r] of [[0.05, 2.42, 0.48, 0.17], [0.1, 2.6, 0.38, 0.15], [0.0, 2.26, 0.47, 0.12]]) g.add(ball(r, hair, x, y, s * z));
      const eye = group(blob(laca(0x9FCBE0), [0.03, 0.15, 0.085], [0, 0, 0]), blob(laca(0x2B2320, { roughness: 0.15 }), [0.03, 0.06, 0.04], [-0.022, 0, 0])); eye.position.set(-0.41, 2.47, s * 0.17); eye.rotation.y = -s * 0.36; g.add(eye);
    }
    g.add(ball(0.11, red, -0.53, 2.31, 0), loft([[-0.38, 2.2, -0.24, 0.02, 0.02], [-0.45, 2.08, -0.13, 0.04, 0.035], [-0.47, 2.045, 0, 0.05, 0.04], [-0.45, 2.08, 0.13, 0.04, 0.035], [-0.38, 2.2, 0.24, 0.02, 0.02]], red, 18));
    const hat = torno([[0.17, 0], [0.12, 0.18], [0.001, 0.42]], blue); hat.position.y = 2.72; g.add(hat, ball(0.075, red, 0, 3.15, 0));
    return g;
  };

  /* ---------- 4. Objects ---------- */
  M.banana = function () {
    const skin = laca(0xF0CB52, { roughness: 0.5, clearcoat: 0.3 }), tip = mat(0x6B5230);
    return group(membro([[-0.32, 0.04, 0, 0.022], [-0.25, -0.03, 0, 0.062], [-0.08, -0.105, 0, 0.085], [0.1, -0.1, 0, 0.083], [0.25, -0.01, 0, 0.055], [0.31, 0.05, 0, 0.022]], skin, 22), membro([[0.3, 0.04, 0, 0.022], [0.37, 0.13, 0, 0.02]], tip, 5), ball(0.022, tip, -0.325, 0.045, 0));
  };
  M.queijo = function () {
    const m = laca(0xF2CC66, { roughness: 0.55 }), hole = mat(0xD9A93F), s = new T.Shape(); s.moveTo(0, 0); s.lineTo(0.62, -0.2); s.absarc(0, 0, 0.65, -0.32, 0.32); s.lineTo(0, 0);
    const g = new T.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }); g.rotateX(-Math.PI / 2); g.translate(-0.4, -0.1, 0);
    const o = group(new T.Mesh(g, m)); for (const [x, y, z, r] of [[0.05, 0.145, 0.02, 0.05], [-0.12, 0.145, -0.03, 0.03], [0.12, 0.145, -0.1, 0.035], [0.0, 0.03, 0.11, 0.05], [0.14, 0.06, 0.155, 0.035]]) o.add(blob(hole, [r, y > 0.1 ? 0.008 : r, y > 0.1 ? r : 0.03], [x, y, z]));
    return o;
  };
  /** A brass bell; it hangs from its origin. */
  M.sino = function () {
    const brass = laca(0xE6BD5A, { metalness: 0.55, roughness: 0.28, side: T.DoubleSide });
    const b = torno([[0.001, -0.16], [0.13, -0.18], [0.21, -0.28], [0.25, -0.5], [0.31, -0.68], [0.44, -0.8], [0.45, -0.84], [0.4, -0.83]], brass), loop = new T.Mesh(new T.TorusGeometry(0.08, 0.025, 10, 24), brass); loop.position.y = -0.09;
    return group(b, loop, ball(0.095, mat(0x6B5230), 0, -0.84, 0));
  };
  /** The dog's bowl. */
  M.taca = () => torno([[0.001, 0.02], [0.4, 0.0], [0.52, 0.03], [0.5, 0.22], [0.52, 0.3], [0.46, 0.3], [0.38, 0.12], [0.001, 0.08]], laca(0x86AED0, { side: T.DoubleSide }));
  /** The «loud noise» of Watson and Rayner: a hammer that strikes a steel bar. bate(k): k = 1 → hammer on the bar. About 1.6 units wide. */
  M.barra = function () {
    const steel = laca(0xAEB9C2, { metalness: 0.7, roughness: 0.3 }), wood = laca(0xC9A26B), bar = cyl(0.07, 0.07, 1.7, steel); bar.rotation.z = Math.PI / 2;
    const ham = new T.Group(); ham.position.set(0.78, 0.36, 0); ham.add(membro([[0, 0, 0, 0.045], [-0.72, 0, 0, 0.035]], wood, 6)); const h = rbox(0.2, 0.44, 0.2, steel, -0.74, -0.24, 0, 0.04); ham.add(h);
    const g = group(bar, ham); g.userData.bate = k => { ham.rotation.z = -0.95 + 0.95 * clamp(k); }; g.userData.bate(0); return g;
  };
  M.bola = function (r) {
    const m = laca(0xffffff, { map: tex(512, 256, (g, w, h) => { g.fillStyle = '#fbf8f2'; g.fillRect(0, 0, w, h); g.fillStyle = '#22384c'; for (const [x, y] of [[0.1, 0.3], [0.3, 0.3], [0.5, 0.3], [0.7, 0.3], [0.9, 0.3], [0.0, 0.68], [0.2, 0.68], [0.4, 0.68], [0.6, 0.68], [0.8, 0.68], [1, 0.68]]) { g.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 - 1.57; g.lineTo(x * w + Math.cos(a) * 24, y * h + Math.sin(a) * 24); } g.fill(); } }) });
    return ball(r || 0.15, m);
  };
  /** A goal, open towards +z: about 1.7 wide and 0.9 tall. */
  M.baliza = function () {
    const post = laca(0xffffff), net = mat(0xffffff, { side: T.DoubleSide, alphaTest: 0.4, map: tex(128, 128, (g, w) => { g.clearRect(0, 0, w, w); g.strokeStyle = '#7f95a8'; g.lineWidth = 13; g.strokeRect(0, 0, w, w); }, [1, 1]) });
    const g = new T.Group(); for (const s of [1, -1]) g.add(cyl(0.035, 0.035, 0.92, post, s * 0.85, 0.46, 0)); const top = cyl(0.035, 0.035, 1.77, post, 0, 0.92, 0); top.rotation.z = Math.PI / 2; g.add(top);
    const sheet = (pts, u, v) => { const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(pts.flat(), 3)); q.setAttribute('uv', new T.Float32BufferAttribute([0, 0, u, 0, u, v, 0, v], 2)); q.setIndex([0, 1, 2, 0, 2, 3]); q.computeVertexNormals(); g.add(new T.Mesh(q, net)); };
    sheet([[-0.85, 0, -0.55], [0.85, 0, -0.55], [0.85, 0.92, -0.2], [-0.85, 0.92, -0.2]], 14, 8); sheet([[-0.85, 0.92, -0.2], [0.85, 0.92, -0.2], [0.85, 0.92, 0], [-0.85, 0.92, 0]], 14, 2);
    for (const s of [1, -1]) sheet([[s * 0.85, 0, 0], [s * 0.85, 0, -0.55], [s * 0.85, 0.92, -0.2], [s * 0.85, 0.92, 0]], 4, 8);
    return g;
  };
  /** A screen on a stand; `draw(g, w, h, t)` paints it (call .userData.pinta(t) every frame). It faces +z. */
  M.ecra = function (w, h, draw) {
    const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const g2 = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    const face = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t })); face.position.set(0, h / 2 + 0.38, 0.045);
    const g = group(rbox(w + 0.12, h + 0.12, 0.08, laca(0x3A4F62), 0, 0.32, 0, 0.03), face, cyl(0.04, 0.05, 0.34, laca(0x3A4F62), 0, 0.17, 0), cyl(0.26, 0.28, 0.04, laca(0x3A4F62), 0, 0.02, 0));
    g.userData.pinta = time => { draw(g2, c.width, c.height, time); t.needsUpdate = true; }; g.userData.pinta(0); return g;
  };
  /** The treats of the rewarded model: a bag of sweets and a soda bottle. */
  M.doces = function () {
    const g = new T.Group(); g.add(torno([[0.001, 0], [0.13, 0], [0.15, 0.06], [0.15, 0.4], [0.06, 0.58], [0.05, 0.7], [0.001, 0.7]], laca(0xC98A4A, { opacity: 0.92 })), cyl(0.06, 0.06, 0.05, laca(0xD9695A), 0, 0.72, 0), cyl(0.153, 0.153, 0.16, laca(0xFBF7EF), 0, 0.24, 0));
    const lolly = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 0.05, 30), laca(0xffffff, { map: tex(256, 256, (c, w) => { c.fillStyle = '#fbf7ef'; c.fillRect(0, 0, w, w); c.strokeStyle = '#d9695a'; c.lineWidth = 17; c.beginPath(); for (let a = 0; a < 22; a += 0.1) c.lineTo(w / 2 + Math.cos(a) * a * 5.8, w / 2 + Math.sin(a) * a * 5.8); c.stroke(); }) })); lolly.rotation.x = Math.PI / 2; lolly.position.set(0.42, 0.6, 0); g.add(lolly, cyl(0.014, 0.014, 0.5, mat(0xffffff), 0.42, 0.25, 0));
    return g;
  };
  /** The behaviourists' black box: six walls. abre(k) opens it (0 closed … 1 open and gone). */
  M.caixaNegra = function (s) {
    const m = laca(0x22384C, { roughness: 0.3, clearcoat: 1 }), g = new T.Group(), walls = [], h = s / 2;
    for (const [axis, sign] of [['x', 1], ['x', -1], ['z', 1], ['z', -1], ['y', 1]]) {
      const hinge = new T.Group(), w = rbox(s, 0.07, s, m, 0, 0, 0, 0.03);
      if (axis === 'y') { hinge.position.set(0, h, -h); w.position.set(0, 0, h); } else { hinge.position.set(axis === 'x' ? sign * h : 0, -h, axis === 'z' ? sign * h : 0); w.rotation[axis === 'x' ? 'z' : 'x'] = (axis === 'x' ? 1 : -1) * sign * Math.PI / 2; w.position.y = h; }
      hinge.add(w); g.add(hinge); walls.push({ hinge, axis, sign });
    }
    g.userData.mat = m;
    g.userData.abre = k => walls.forEach(({ hinge, axis, sign }) => { if (axis === 'y') hinge.rotation.x = -k * 2.0; else hinge.rotation[axis === 'x' ? 'z' : 'x'] = (axis === 'x' ? -1 : 1) * sign * k * 1.5; });
    return g;
  };

  /* ---------- 5. The four places of the way to school (about 1 unit tall) ---------- */
  const wall = () => mat(0xFBF6EC, { roughness: 0.9 }), roofM = c => mat(c, { roughness: 0.85 }), glass = () => laca(0xA9CFE2, { roughness: 0.1, clearcoat: 1 }), door = () => laca(0x8A6448);
  function telhado(w, h, d, m, y) { const s = new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0), new T.Vector2(0, h)]), g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, y, -d / 2); return new T.Mesh(g, m); }
  M.casa = () => group(box(0.8, 0.55, 0.6, wall(), 0, 0.275, 0), telhado(0.96, 0.38, 0.74, roofM(0xD29478), 0.54), box(0.17, 0.32, 0.03, door(), 0, 0.16, 0.31), box(0.15, 0.15, 0.03, glass(), -0.25, 0.32, 0.31), box(0.15, 0.15, 0.03, glass(), 0.25, 0.32, 0.31), box(0.12, 0.3, 0.12, roofM(0xC08468), 0.24, 0.78, -0.08));
  M.cafe = function () {
    const china = laca(0xffffff, { roughness: 0.2, clearcoat: 1, side: T.DoubleSide }), ear = new T.Mesh(new T.TorusGeometry(0.13, 0.035, 10, 24), china); ear.position.set(0.36, 0.33, 0);
    return group(torno([[0.001, 0.02], [0.2, 0.0], [0.42, 0.05], [0.5, 0.09], [0.42, 0.07], [0.001, 0.05]], china), torno([[0.001, 0.07], [0.15, 0.07], [0.24, 0.18], [0.32, 0.4], [0.33, 0.52], [0.3, 0.5], [0.001, 0.46]], china), cyl(0.295, 0.28, 0.02, laca(0x6B4630, { roughness: 0.2 }), 0, 0.465, 0), ear);
  };
  M.arvore = () => { const a = mat(0x8FBB88, { roughness: 0.95 }), b = mat(0xA9CB9C, { roughness: 0.95 }); return group(cyl(0.05, 0.075, 0.5, mat(0x9A7556), 0, 0.25, 0), ball(0.3, a, 0, 0.68, 0), ball(0.22, b, 0.2, 0.86, 0.06), ball(0.21, a, -0.19, 0.84, -0.04), ball(0.18, b, 0.0, 1.0, 0.05)); };
  M.escola = function () {
    const g = group(box(1.4, 0.55, 0.55, wall(), 0, 0.275, 0), box(1.5, 0.06, 0.65, roofM(0x7E97AB), 0, 0.58, 0), box(0.42, 0.75, 0.62, wall(), 0, 0.375, 0), telhado(0.54, 0.24, 0.72, roofM(0xD29478), 0.75), box(0.2, 0.34, 0.03, door(), 0, 0.17, 0.32));
    const clock = cyl(0.09, 0.09, 0.03, laca(0xffffff), 0, 0.6, 0.32); clock.rotation.x = Math.PI / 2; g.add(clock, box(0.012, 0.07, 0.01, mat(0x22384C), 0, 0.63, 0.342), box(0.05, 0.012, 0.01, mat(0x22384C), 0.02, 0.6, 0.342));
    for (const x of [-0.56, -0.34, 0.34, 0.56]) g.add(box(0.13, 0.2, 0.03, glass(), x, 0.33, 0.28));
    return g;
  };
  return M;
};
