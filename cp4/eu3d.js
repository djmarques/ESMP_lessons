/* =====================================================================
   eu3d.js — the three 3D scenes written for the closing lesson of CP 4,
   «Onde mora o eu?» (slides e-…). Loaded BEFORE neuro3d.js.

   The other 3D slides of that lesson reuse scenes of Psicologia as they are
   (piramidal, hebb). The engine is the one of Psicologia, Módulo 4:
   ../psicologia/m4-aprendizagem/neuro3d.js (stage, camera, labels, real
   anatomy, clouds of neurons, fibre bundles). This file only adds scenes to
   it, through window.NEURO3D_CENAS (see section 26b of neuro3d.js).

     eu           the question of the lesson: Gage's iron in a real skull beside the ship of Theseus, the brain, 86 thousand million neurons
     identidade   memory, emotion and decision on the real brain, linked by real fibre bundles: identity as a pattern
     llm          what a language model does: text → numbers → layers of artificial neurons → one probability per word → one word → again

   What is real and what is a model: skull, cortex, deep structures (FreeSurfer fsaverage, BodyParts3D) and
   fibre bundles (HCP1065 atlas) are real anatomy. The points of light stand for neurons (each one for millions),
   their firing is random, and the lit areas are approximate. The scene «llm» is a diagram: a real model has
   dozens of layers and thousands of numbers per piece of text, and the percentages shown are invented for the lesson.
   The ship is a model: its hull is made of separate planks, so that one can be changed at a time.

   Code comments in English; every text students read is in European Portuguese.
   ===================================================================== */
(window.NEURO3D_CENAS = window.NEURO3D_CENAS || []).push(function (SCENES, A) {
  'use strict';
  const { T, D, FX, S, laca, spot, COR, clamp, lerp, ease, toward, mat, rgb, centre, onMesh, buildHead, paint, fade, makeStage, director, shotsMm, V, lcg, burst, makeFibres, makeBundle, makeCloud, brainCloud, DEEP, ghost } = A;

  /* ---------- 0. The ship of Theseus ---------- */
  /** A small Greek ship made of separate planks. draw(time): one old plank at a time is taken out and a new, lighter one takes its place. */
  function navio() {
    const group = new T.Group(), OLD = 0xB08A5E, NEW = 0xF0C48F, ROWS = 5, COLS = 6, planks = [];
    // a point of the hull: u = −1 (stern) … 1 (bow), v = 0 (keel) … 1 (edge), s = side
    const hull = (u, v, s) => V(1.75 * u * (0.86 + 0.14 * v), 0.95 * v + 0.62 * Math.pow(Math.abs(u), 3.2) * (0.35 + 0.65 * v), s * 0.62 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u), 3))) * Math.pow(v, 0.55));
    for (const s of [1, -1]) for (let a = 0; a < ROWS; a++) for (let b = 0; b < COLS; b++) {
      const pos = [], idx = [], u0 = -1 + 2 * b / COLS, u1 = u0 + 2 / COLS - 0.012, v0 = a / ROWS, v1 = v0 + 1 / ROWS - 0.02, N = 6;
      for (let i = 0; i <= N; i++) for (const v of [v0, v1]) { const p = hull(lerp(u0, u1, i / N), v, s); pos.push(p.x, p.y, p.z); if (i < N && v === v0) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      const m = laca(OLD, { side: T.DoubleSide, roughness: 0.6, clearcoat: 0.25 }), o = new T.Mesh(g, m); group.add(o); planks.push({ o, m, s });
    }
    const wood = laca(0x8F6B45, { roughness: 0.6 }), cloth = mat(0xFBF6EC, { side: T.DoubleSide, roughness: 0.9 });
    const rod = (r, h, x, y, z, rx) => { const o = new T.Mesh(new T.CylinderGeometry(r, r, h, 16), wood); o.position.set(x, y, z || 0); if (rx) o.rotation.x = rx; group.add(o); return o; };
    rod(0.045, 2.5, 0, 1.9); rod(0.035, 1.9, 0, 2.95, 0.02, Math.PI / 2).rotation.set(0, 0, Math.PI / 2);
    const sail = new T.PlaneGeometry(1.75, 1.35, 16, 12), p = sail.getAttribute('position'); for (let i = 0; i < p.count; i++) p.setZ(i, 0.28 * Math.cos(p.getX(i) / 1.75 * Math.PI) * Math.cos(p.getY(i) / 1.35 * Math.PI * 0.8)); sail.computeVertexNormals();
    const s1 = new T.Mesh(sail, cloth); s1.position.set(0, 2.25, 0.05); group.add(s1);
    const band = new T.Mesh(sail.clone().scale(1, 0.16, 1.02), mat(0xE39468, { side: T.DoubleSide, roughness: 0.9 })); band.position.set(0, 2.25, 0.065); group.add(band);
    group.add(...[1, -1].map(e => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([hull(e * 0.98, 0.9, 0), V(e * 1.85, 1.85, 0), V(e * 1.62, 2.1, 0)]), 16, 0.06, 10), wood)));      // the raised ends
    // the planks on the side that the class sees, one every 1,3 seconds
    const near = planks.filter(q => q.s > 0), ORDER = near.map((_, i) => (i * 7) % near.length), T1 = 1.3;
    function draw(time) {
      const n = A.calm ? 11 : time / T1 % (near.length + 4), now = Math.floor(n), f = n - now;
      ORDER.forEach((k, i) => {
        const q = near[k], done = i < now, mine = i === now, out = mine ? (f < 0.45 ? ease(f / 0.45) : 1 - ease((f - 0.5) / 0.4)) : 0;
        q.m.color.setHex(done || (mine && f >= 0.47) ? NEW : OLD); q.o.position.set(0, mine && f < 0.47 ? -out * 0.5 : out * 0.5, out * 0.8); q.m.opacity = 1 - 0.85 * (out > 0.7 ? (out - 0.7) / 0.3 : 0);
      });
    }
    return { group, draw };
  }

  /* ---------- 1. eu: where does the «I» live? ---------- */
  SCENES.eu = box => {
    if (!D) return box.classList.add('sem-3d');
    const head = buildHead(), cloud = brainCloud(head, DEEP);
    // Gage's tamping iron, to scale (Harlow, 1868: 109 cm long, 3.2 cm thick, pointed), frozen as it crosses the head
    const G = D.gage, E = new T.Vector3(...G.E), X = new T.Vector3(...G.X), dir = X.clone().sub(E).normalize();
    const prof = [[0, 0], [16, 0], [16, 790], [3, 1086], [0, 1090]].map(([r, y]) => new T.Vector2(r, y));
    const rodMat = A.laca(0x66737F, { metalness: 0.7, roughness: 0.35, clearcoat: 0.3 }), rod = new T.Mesh(new T.LatheGeometry(prof, 40), rodMat);
    rod.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); rod.position.copy(E).addScaledVector(dir, E.distanceTo(X) + 160 - 1090); rod.renderOrder = 6; head.group.add(rod);
    const ship = navio();                                            // beside the head, to the right as the camera sees it
    ship.group.position.copy(V(-0.72, 0, 0.69).multiplyScalar(4.1)).setY(-1.9); ship.group.rotation.y = -Math.PI * 0.76; ship.group.scale.setScalar(0.92);
    // activity that wanders over the cortex, so that the cloud looks alive: a few areas that brighten in turn
    const SPOTS = [[-40, 30, 40], [-50, -30, 40], [-30, -80, 20], [-55, -10, -10], [-20, 55, 10], [40, 20, 45], [45, -50, 35], [-10, -20, 65]].map(c => cloud.near('cortex', c, 26));
    let cloudA = 0;
    const stage = makeStage(box, (step, dt, time) => {
      cam(step, dt, time);
      ship.group.visible = step === 0; if (step === 0) ship.draw(time);
      fade(rodMat, step === 0 ? 1 : 0, dt, [rod]);
      fade(head.mats.osso, step === 0 ? 1 : 0, dt, head.osso);
      fade(head.mats.cortex, step <= 1 ? 1 : 0.08, dt, head.cortex);
      fade(head.mats.cerebelo, step <= 1 ? 1 : 0.08, dt, head.cerebelo);
      for (const k of ['tronco', 'talamo', 'hipocampo', 'amigdala']) fade(head.mats[k], step <= 1 ? 1 : 0.08, dt, head[k]);
      cloudA = toward(cloudA, step >= 2 ? 1 : 0, dt, 3); cloud.obj.visible = cloudA > 0.01; cloud.mat.uniforms.alpha.value = cloudA;
      if (cloud.obj.visible) {
        cloud.rest(0.035);
        SPOTS.forEach((set, i) => cloud.drive(set, 0.5 * Math.max(0, Math.sin(time * 0.7 + i * 2.1))));
        cloud.step(dt, stage);
      }
    });
    if (!stage) return;
    stage.scene.add(head.group, ship.group);
    const cam = director(stage.camera, shotsMm([[[-66, -62, 8], [-640, 510, 96]], [[0, -15, 34], [-480, 215, 130]], [[0, -15, 34], [-520, 70, 110]], [[-30, 20, 40], [-300, 110, 75]]]));
    stage.label('<b>Phineas Gage, 1848</b>a barra atravessou o lobo frontal', head.anchor([-95, -95, 104]), s => s === 0, 'conceito', head.anchor(G.X));
    stage.label('<b>o navio de Teseu</b>trocam-se as peças: continua o mesmo?', spot(ship.group, 0, -0.15, 0), s => s === 0, 'baixo');
    stage.label('<b>o cérebro</b>cerca de 1,3 kg', head.anchor([-35, -10, 80]), s => s === 1);
    stage.label('<b>86 mil milhões de neurónios</b>cada ponto de luz representa milhões', head.anchor([-35, -10, 80]), s => s === 2, 'conceito');
    stage.label('<b>nenhum neurónio sabe quem tu és</b>cada um só dispara, ou não dispara', head.anchor([-40, 20, 74]), s => s >= 3, 'conceito');
  };

  /* ---------- 2. identidade: a pattern of connections, on the real brain ---------- */
  SCENES.identidade = box => {
    if (!D || !FX) return box.classList.add('sem-3d');
    const head = buildHead(); ghost(head, 0.1, 0.12);
    head.talamo.forEach(m => (m.visible = false)); head.tronco.forEach(m => (m.visible = false));
    const cloud = brainCloud(head, { hipocampo: ['hipocampo_e', 'hipocampo_d'], amigdala: ['amigdala_e', 'amigdala_d'] });
    const B = {}; for (const [n, cor] of [['ILF_L', 0x6FA3CC], ['C_PHP_L', 0x6FA86F], ['F_L', 0xB367A0], ['UF_L', 0xD0708F], ['IFOF_L', 0xE08D5F], ['SLF2_L', 0xD9A52E]]) B[n] = makeBundle(head.group, n, cor);
    // three sides of who you are: where they sit (approximately), the bundles that serve them, and the step that shows each
    const hipC = centre('hipocampo_e'), amiC = centre('amigdala_e');
    const SIDES = [
      { step: 1, sets: [cloud.near('hipocampo', hipC, 40), cloud.near('cortex', [-52, -20, -22], 24)], feixes: ['C_PHP_L', 'F_L', 'ILF_L'] },
      { step: 2, sets: [cloud.near('amigdala', amiC, 30), cloud.near('cortex', [-30, 30, -18], 18)], feixes: ['UF_L'] },
      { step: 3, sets: [cloud.near('cortex', [-30, 50, 22], 30)], feixes: ['SLF2_L', 'IFOF_L'] },
    ];
    let painted = -1, hipA = 0.12, amiA = 0.12, alpha = 1;
    const stage = makeStage(box, (step, dt, time, since) => {
      cam(step, dt, time);
      const want = step === 3 ? 1 : 0;
      if (want !== painted) { painted = want; paint(head, want ? pf => (pf ? rgb(COR.prefrontal) : null) : null); }
      fade(head.mats.cortex, step === 3 ? 0.3 : 0.1, dt, head.cortex); head.mats.cortex.depthWrite = false;
      hipA = toward(hipA, step === 1 ? 1 : step >= 4 ? 0.6 : 0.12, dt, 4); head.mats.hipocampo.opacity = hipA; head.mats.hipocampo.depthWrite = false;
      amiA = toward(amiA, step === 2 ? 1 : step >= 4 ? 0.6 : 0.12, dt, 4); head.mats.amigdala.opacity = amiA; head.mats.amigdala.depthWrite = false;
      cloud.rest(0.02);
      const lit = {};                                                    // how bright each bundle is, and where its pulse is
      SIDES.forEach((sd, i) => {
        const all = step >= 4, mine = step === sd.step;
        // one side at a time (its own step), or the three in turn, overlapping (step 4 onwards)
        const t = all ? (time * 0.55 + i * 0.9) % 2.7 : since % 3.2, on = mine ? burst((t - 0.2) / 2.2) : all ? burst((t - 0.1) / 1.5) : 0;
        sd.sets.forEach(set => cloud.drive(set, on * 0.9));
        sd.feixes.forEach((f, j) => { lit[f] = { base: mine || all ? 0.42 : step === 0 ? 0.22 : 0.05, pulso: mine || all ? ((t - 0.3 - j * 0.25) / 1.2) : -1 }; });
      });
      for (const n in B) {
        const l = lit[n], u = B[n].u, p = step === 0 ? ((time * 0.4 + n.length * 0.37) % 2) : l.pulso, back = step >= 4 && Math.floor(time * 0.55 / 2.7) % 2;
        u.base.value = toward(u.base.value, l.base, dt, 4); u.pulso.value = p >= 0 && p <= 1.2 ? (back ? 1 - p : p) : -1; u.forca.value = p >= 0 && p <= 1.2 ? (step === 0 ? 0.5 : 1) : 0;
      }
      // step 5, the ship of Theseus: the «pieces» (the points) fade and come back in waves, the pattern of bundles stays
      alpha = toward(alpha, step >= 5 ? 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 1.6)) : 1, dt, 5); cloud.mat.uniforms.alpha.value = alpha;
      cloud.step(dt, stage);
    });
    if (!stage) return;
    stage.scene.add(head.group);
    const cam = director(stage.camera, shotsMm([[[0, -14, 36], [-520, 105, 95]], [[0, -20, 32], [-490, 70, 46]], [[0, 0, 30], [-480, 180, 28]], [[0, 10, 40], [-440, 275, 99]], [[0, -14, 36], [-550, 70, 105]]]));
    const hipReal = head.anchor(onMesh('hipocampo_e')), amiReal = head.anchor(onMesh('amigdala_e', amiC.map((v, i) => v + (i === 1 ? 7 : 0))));
    stage.label('<b>feixes de fibras</b>milhões de axónios, lado a lado', head.anchor([-50, 40, 84]), s => s === 0, 'conceito', head.anchor([-38, -4, 44]));
    stage.label('<b>a tua história</b>hipocampo: o teu nome, as tuas pessoas, os teus lugares', head.anchor([-40, -40, 72]), s => s === 1, 'conceito', hipReal);
    stage.label('<b>o que sentes</b>amígdala: medo, afeto, o que te importa', head.anchor([-40, 30, 66]), s => s === 2, 'conceito', amiReal);
    stage.label('<b>como decides</b>córtex pré-frontal: planear, travar impulsos', head.anchor([-40, 10, 74]), s => s === 3, 'conceito', head.anchor(onMesh('lh', [-30, 55, 22])));
    stage.label('aqui passou a barra de Gage', head.anchor([-20, 130, -20]), s => s === 3, 'peq', head.anchor(onMesh('lh', [-14, 52, -8])));
    stage.label('<b>identidade</b>não está num sítio: é o padrão de todas as ligações', head.anchor([-40, -10, 86]), s => s === 4, 'conceito');
    stage.label('história', head.anchor([-40, -90, -30]), s => s >= 4, 'peq', hipReal);
    stage.label('emoções', head.anchor([-40, 70, -42]), s => s >= 4, 'peq', amiReal);
    stage.label('decisões', head.anchor([-40, 122, 40]), s => s >= 4, 'peq', head.anchor(onMesh('lh', [-30, 55, 22])));
    stage.label('<b>o navio de Teseu, no cérebro</b>as peças vão sendo trocadas; o padrão continua', head.anchor([-40, -10, 86]), s => s >= 5, 'conceito');
  };

  /* ---------- 3. llm: what a language model does, one word at a time ---------- */
  SCENES.llm = box => {
    const world = new T.Group(), mm = new T.Group(); mm.scale.setScalar(S); world.add(mm);     // `mm`: the clouds and fibres of the engine work in millimetres
    const rnd = lcg(77), U = 1 / S;                                                              // U millimetres = 1 scene unit
    const FRASE = ['O', 'meu', 'nome', 'é'], yTok = i => 1.65 - i * 0.82, XT = -6.3, XV = -4.15, XL0 = -2.2, DXL = 1.1, NL = 5, XB = 4.7, LB = 4.5;   // LB: scene units of bar per 100 %
    // each piece of text becomes a row of numbers: here eight little blocks, coloured by their value
    const blocks = [];
    for (let i = 0; i < 5; i++) for (let k = 0; k < 8; k++) {
      const v = rnd(), m = mat(0x5BA4E0, { roughness: 0.5, emissive: 0x5BA4E0, emissiveIntensity: 0.25 }); m.color.setHex(0x86AED0).lerp(new T.Color(0xEBA377), v); m.emissive.copy(m.color);
      const b = new T.Mesh(new T.BoxGeometry(0.19, 0.42, 0.19), m); b.position.set(XV + (k - 3.5) * 0.24, yTok(i), 0); b.scale.setScalar(0.001); world.add(b); blocks.push({ b, i, k });
    }
    // layers of artificial neurons: NL sheets of 6 × 6 points, and the weighted links between one sheet and the next
    const cloud = makeCloud(mm), sheet = l => { const pts = []; for (let a = 0; a < 6; a++) for (let c = 0; c < 6; c++) pts.push((XL0 + l * DXL) * U, (a - 2.5) * 0.62 * U, (c - 2.5) * 0.62 * U); return pts; };
    const P = []; for (let l = 0; l < NL; l++) { P.push(sheet(l)); cloud.add('c' + l, P[l]); } cloud.build(4.2); cloud.mat.uniforms.dim.value = 0.3;      // the points are few: larger and brighter at rest than the «neurons» of a brain
    const node = (l, i) => [P[l][i * 3], P[l][i * 3 + 1], P[l][i * 3 + 2]], links = [];
    for (let l = 0; l < NL - 1; l++) { const lines = []; for (let i = 0; i < 36; i++) for (let j = 0; j < 3; j++) lines.push([node(l, i), node(l + 1, Math.floor(rnd() * 36))]); links.push(makeFibres(mm, lines, l % 2 ? 0x6FA3CC : 0xE39468)); }
    const neuronios = new T.InstancedMesh(new T.SphereGeometry(0.085, 16, 12), laca(0xB39FD2, { opacity: 0 }), NL * 36), M4 = new T.Matrix4();
    for (let l = 0; l < NL; l++) for (let i = 0; i < 36; i++) { const q = node(l, i); neuronios.setMatrixAt(l * 36 + i, M4.makeTranslation(q[0] * S, q[1] * S, q[2] * S)); } world.add(neuronios);
    const entra = makeFibres(mm, FRASE.concat('x').map((_, i) => [[(XV + 1.0) * U, yTok(i) * U, 0], node(0, Math.floor(rnd() * 36))]).concat(Array.from({ length: 20 }, (_, i) => [[(XV + 1.0) * U, yTok(i % 4) * U, 0], node(0, Math.floor(rnd() * 36))])), 0x6FA3CC);
    const sai = makeFibres(mm, Array.from({ length: 24 }, (_, i) => [node(NL - 1, Math.floor(rnd() * 36)), [(XB - 1.75) * U, (1.5 - (i % 4) * 0.95) * U, 0]]), 0xE0731A);
    // the answer: one bar per candidate word. Two rounds, to show that the model starts again with the longer sentence.
    const RONDAS = [[['Maria', 0.24], ['João', 0.19], ['Ana', 0.11], ['outras', 0.46]], [['e', 0.31], ['ponto final', 0.27], ['Silva', 0.14], ['outras', 0.28]]];
    const bars = RONDAS[0].map((_, i) => { const m = mat(i === 3 ? 0xBAC6CF : 0xF0A97C, { roughness: 0.5 }), b = new T.Mesh(new T.BoxGeometry(1, 0.42, 0.3), m); b.position.set(XB, 1.5 - i * 0.95, 0); world.add(b); return { b, m, w: 0 }; });
    let ronda = 0, mostrada = -1; const etq = [], pct = [], fimBarra = [];
    const stage = makeStage(box, (step, dt, time, since) => {
      cam(step, dt, time);
      // the story repeats every CICLO seconds while a step is shown; in step 4 the second half is the second round
      const CICLO = step === 4 ? 9 : 6, t = since % CICLO; ronda = step === 4 && (since % (CICLO * 2)) >= CICLO ? 1 : 0;
      const comMaria = step === 4 && (ronda === 1 || t > 5.2);
      blocks.forEach(o => { const on = step >= 1 && (o.i < 4 || comMaria); o.b.scale.setScalar(toward(o.b.scale.x, on ? 1 : 0.001, dt, 6)); o.b.visible = o.b.scale.x > 0.01; o.b.position.y = yTok(o.i) + (on && !A.calm ? 0.03 * Math.sin(time * 2 + o.k) : 0); });
      const flow = step >= 2, wave = step === 5 ? (since * 0.55) % 1.9 : (t * 0.75) % 4.5;            // where the wave of activity is: 0 = entering, NL = leaving
      cloud.mat.uniforms.alpha.value = toward(cloud.mat.uniforms.alpha.value, flow ? 1 : 0, dt, 4); neuronios.visible = cloud.obj.visible = cloud.mat.uniforms.alpha.value > 0.01; neuronios.material.opacity = cloud.mat.uniforms.alpha.value;
      cloud.rest(0.03);
      for (let l = 0; l < NL; l++) { const g = cloud.groups['c' + l], a = Math.exp(-((wave * 1.6 - 0.9 - l) ** 2) / 0.5); if (flow && step !== 5) for (let i = g.from; i < g.from + g.n; i++) cloud.rate[i] += a * (0.35 + 0.65 * ((i * 7919) % 13) / 12); }
      const fio = (f, k, base) => { const p = wave * 1.6 - k; f.u.base.value = toward(f.u.base.value, flow ? base : 0, dt, 4); f.u.pulso.value = flow && step !== 5 && p >= 0 && p <= 1.2 ? p : -1; f.u.forca.value = f.u.pulso.value >= 0 ? 0.9 : 0; };
      fio(entra, 0, 0.25); links.forEach((f, l) => fio(f, l + 1, 0.2)); fio(sai, NL, step >= 3 ? 0.25 : 0);
      // step 5, training: the weights (the links) are nudged, one group at a time
      if (step === 5) links.forEach((f, l) => { f.u.base.value = 0.2 + 0.5 * Math.max(0, Math.sin(since * 2.2 - (NL - l) * 0.9)); });
      const R = RONDAS[ronda], cresce = step >= 3 ? ease((step === 3 ? since : t - 3.2) / 1.2) : 0;
      if (ronda !== mostrada) { mostrada = ronda; etq.forEach((el, i) => { el.firstChild.textContent = R[i][0]; }); }
      bars.forEach((o, i) => {
        o.w = toward(o.w, step >= 3 ? (step === 4 ? cresce : 1) * R[i][1] : 0, dt, 6); o.b.scale.x = Math.max(0.001, o.w * LB); o.b.position.x = XB + o.w * LB / 2; o.b.visible = o.w > 0.004;
        if (fimBarra[i]) fimBarra[i].position.x = XB + o.w * LB + 0.15;
        const eleita = step === 4 && ronda === 0 && i === 0 && t > 4.4; o.m.emissive.setHex(eleita ? 0xE0731A : 0x000000); o.m.emissiveIntensity = eleita ? 0.6 : 0;
        if (pct[i]) pct[i].textContent = Math.round(o.w * 100) + ' %';
      });
      // the chosen word flies from its bar to the end of the sentence
      const f = step === 4 ? ease((t - 4.4) / 1.0) : 0; voa.position.set(lerp(XB - 0.6, XT, f), lerp(1.5, yTok(4) - 0.3, f) + Math.sin(f * Math.PI) * 1.2, 0);
      voaOn = step === 4 && ronda === 0 && t > 4.4;
      cloud.step(dt, stage);
    });
    if (!stage) return;
    stage.scene.add(world);
    // the stage of this slide is wide and low (about 2.3 times wider than tall): the shots are written for that shape, and the camera steps back on narrower screens
    const cam = director(stage.camera, [{ at: V(-3.6, 0.45, 0), from: V(-3.9, 0.9, 11.4) }, { at: V(-3.3, 0.45, 0), from: V(-3.8, 1.0, 11.4) }, { at: V(-1.6, 0.45, 0), from: V(-2.8, 1.5, 11.5) }, { at: V(0.05, 0.45, 0), from: V(-1.1, 1.5, 12.8) }, { at: V(0.05, 0.45, 0), from: V(-0.7, 1.3, 12.8) }, { at: V(-0.4, 0.45, 0), from: V(-1.8, 1.6, 11.5) }], 2.3);
    const at = (x, y, z) => { const o = new T.Object3D(); o.position.set(x, y, z || 0); world.add(o); return o; };
    FRASE.forEach((w, i) => stage.label(w, at(XT, yTok(i) - 0.3), () => true, 'ficha livre'));
    let voaOn = false; const voa = at(XT, yTok(4));
    stage.label('Maria', voa, () => voaOn, 'ficha nova livre');
    stage.label('Maria', at(XT, yTok(4) - 0.3), s => s === 4 && ronda === 1, 'ficha nova livre');
    stage.label('?', at(XT, yTok(4) - 0.3), s => s === 0, 'ficha vazia livre');
    RONDAS[0].forEach((r, i) => { etq.push(stage.label(`<span>${r[0]}</span>`, at(XB - 0.15, 1.5 - i * 0.95), s => s >= 3, 'barra livre')); fimBarra.push(at(XB, 1.5 - i * 0.95)); pct.push(stage.label('', fimBarra[i], s => s >= 3, 'pct livre')); });
    stage.label('<b>que palavra vem a seguir?</b>é a única pergunta a que o modelo responde', at(-3.4, 2.25), s => s === 0, 'conceito');
    stage.label('<b>números</b>cada pedaço de texto passa a ser uma lista de números', at(-3.6, 2.25), s => s === 1, 'conceito');
    stage.label('<b>camadas de neurónios artificiais</b>pesar, somar, passar à frente: como no jogo da rede', at(XL0 + 2 * DXL, 2.45), s => s === 2, 'conceito');
    stage.label('<b>uma probabilidade por palavra</b>não «sabe» a resposta: aposta', at(XB + 0.2, 2.45), s => s === 3, 'conceito');
    stage.label('<b>uma palavra de cada vez</b>escolhe, junta à frase e recomeça', at(0.3, 2.45), s => s === 4, 'conceito');
    stage.label('<b>treino</b>a cada erro, os pesos mudam um pouco', at(XL0 + 2 * DXL, 2.45), s => s === 5, 'conceito');
  };
});
