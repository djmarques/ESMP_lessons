/* ==========================================================================
   industria3d.js — «A civilização industrial»: five 3D scenes, and the ENGINE of all the
   3D pictures of this theme. Light look since 22 December 2026 (see README.md).
   Needs assets/vendor/three.min.js (three.js release 160, 3D drawing), estudio3d.js
   (materials and light), modelos3d.js and modelos-tema.js (people, machines, buildings).
   percurso3d.js, loaded before this file, adds the scenes of «Do Toyotismo ao desemprego»
   through window.INDUSTRIA3D_CENAS.

   Scenes (one per slide, see SCENES below):
     s-ci-vapor    Newcomen's pump at a mine; a steam locomotive, cut open; a factory
     s-ci-motor    a four-stroke engine, cut open (and the Diesel variant)
     s-ci-dinamo   induction, one idea at a time: field lines, flux, voltage; then a turbine and a town
     s-ci-fabrica  a cotton mill by day and by night: shifts, the overlooker
     s-ci-cidade   an industrial city: the river, the sewers, the moths

   How it works (same ideas as the board in clc6/bairro3d.js):
   - ONE renderer for the whole lesson. When one of these slides is shown,
     the canvas and its HTML labels move into that slide's .i3d-palco and
     that slide's scene is built (the first time) and drawn.
   - The story is driven by the slide's builds: app.js puts the classes
     ge1…geN on the slide, and each scene reads "which build is this?"
     every frame. Everything is a function of the build (and of the sliders
     a scene offers), so going back a build simply plays it backwards.
   - Text is HTML (the message above or beside the picture, labels over it), never
     3D, so it stays sharp on a projector and is easy to edit. A label has a short arrow
     to its thing; S.liga() draws the arrow from a definition in the message to its thing.
   - The pieces stand on the page itself: no board, no frame, only a soft shadow.
   - The camera frames a box per build (fitBox), so the picture adapts to
     any screen, from the projector to a phone held upright.
   If WebGL is not available, the captions still tell the story.
   Code comments in English; every text students read in European Portuguese.
   ========================================================================== */
(function industria3d() {
  'use strict';
  const slideEls = Array.from(document.querySelectorAll('.i3d-slide'));
  if (!slideEls.length) return;
  const T = window.THREE;
  let renderer;
  try {
    if (!T) throw new Error('three.js em falta');
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  } catch (error) { slideEls.forEach(el => el.classList.add('sem-3d')); return; }
  document.documentElement.classList.add('i3d-ok');
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  const layer = document.createElement('div');           // HTML labels over the picture
  layer.className = 'i3d-camada';
  // the arrows: from each label to its thing, and from the definition in the message to the picture
  const NS = 'http://www.w3.org/2000/svg';
  const arrows = document.createElementNS(NS, 'svg');
  arrows.setAttribute('class', 'i3d-setas'); arrows.setAttribute('aria-hidden', 'true');
  arrows.innerHTML = '<defs><marker id="i3d-ponta" markerUnits="userSpaceOnUse" markerWidth="13" markerHeight="13" refX="11" refY="6.5" orient="auto"><path d="M0 0 L13 6.5 L0 13 Z"/></marker><marker id="i3d-ponta-def" markerUnits="userSpaceOnUse" markerWidth="18" markerHeight="18" refX="15" refY="9" orient="auto"><path d="M0 0 L18 9 L0 18 Z"/></marker></defs>';
  const camera = new T.PerspectiveCamera(28, 1.6, 0.1, 400);

  /* ---------- Colours (pastels; navy and iron only for details) and materials ---------- */
  const E = window.ESTUDIO3D(T, renderer, new T.Scene());   // materials, light and models, shared by all the scenes
  const { MAT, rbox, casa, arvore, ball } = E.H, P = E.props;
  const C = {
    navy: 0x2F475D, orange: 0xDB9068, apricot: 0xF0B489, cream: 0xF7F1E4, peach: 0xF3D3BC,
    blue: 0x86AED0, blueL: 0xDCE8F2, green: 0x97BF92, greenL: 0xE9EEE2, grey: 0xAEB6BB, line: 0xD9DEE2,
    brick: 0xD9A48C, brickD: 0xC98F76, steel: 0xC3CCD2, iron: 0x59646D, copper: 0xD08C5E, coal: 0x3A3D40,
    water: 0x8FC4E2, dirty: 0x9A8256,
  };
  const hex = c => '#' + c.toString(16).padStart(6, '0');
  const METAL = { [C.iron]: 0.6, [C.steel]: 0.65, [C.copper]: 0.7 };

  /* ---------- Building blocks ---------- */
  /** Painted wood or plaster; iron, steel and copper look like metal. */
  const clay = (color, extra) => METAL[color] ? new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.38, metalness: METAL[color], envMapIntensity: 1 }, extra))
    : new T.MeshPhysicalMaterial(Object.assign({ color, roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.3, envMapIntensity: 0.7 }, extra));
  const glass = (color, opacity) => new T.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.1, transparent: true, opacity, depthWrite: false, side: T.DoubleSide });
  const glow = (color, intensity = 1) => new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.6 });
  function mesh(geometry, material, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geometry, material);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = !material.transparent;
    return m;
  }
  const edges = {};
  /** A box with softly rounded edges (they catch the light), centred on its middle. */
  function softBox(w, h, d) {
    const key = [w, h, d].join();
    if (!edges[key]) edges[key] = Math.min(w, h, d) < 0.05 ? new T.BoxGeometry(w, h, d) : rbox(w, h, d, MAT.cal, 0, 0, 0, Math.min(0.04, Math.min(w, h, d) * 0.2)).geometry.clone().translate(0, -h / 2, 0);
    return edges[key];
  }
  const box = (w, h, d, color, x, y, z) => mesh(softBox(w, h, d), typeof color === 'number' ? clay(color) : color, x, y, z);
  const group = (...kids) => { const g = new T.Group(); kids.forEach(k => g.add(k)); return g; };
  /** Cylinder along y (rotate it for other axes). */
  const cyl = (r, h, color, x, y, z, seg = 28) => mesh(new T.CylinderGeometry(r, r, h, seg), typeof color === 'number' ? clay(color) : color, x, y, z);
  /** A box stretched between two points (rods, belts, wires). */
  function rodBetween(m, a, b) {
    m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    const d = new T.Vector3().subVectors(b, a);
    m.scale.set(1, d.length(), 1);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
  }
  const unitRod = (r, color) => mesh(new T.CylinderGeometry(r, r, 1, 10), typeof color === 'number' ? clay(color, { roughness: 0.5, metalness: 0.4 }) : color);
  const tube = (points, r, color) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)), false, 'catmullrom', 0.05), 48, r, 10, false), typeof color === 'number' ? clay(color, { roughness: 0.5, metalness: 0.3 }) : color);

  /** A person, in one piece. kind: homem | mulher | crianca | capataz. `size` 0.42 gives a man 0.86 tall. */
  const ROUPA = {
    homem: [{ n: 0, camisola: 0xDB9068 }, { n: 1, camisola: 0x97BF92 }, { n: 3, camisola: 0xEBCB7C }],
    mulher: [{ n: 2, camisola: 0xB39FD2, saia: true, longo: true, touca: true }, { n: 4, camisola: 0x9FCBE0, saia: true, touca: true }],
    crianca: [{ n: 2, camisola: 0xEBCB7C }, { n: 0, camisola: 0xDC9189, saia: true, longo: true }],
    capataz: [{ n: 4, casaco: true, cartola: true }],
  };
  function person(size = 0.8, n = 0, pose = 'pe') {
    const g = group(); g.userData = { size, n, pose, kinds: {}, kind: '' };
    setKind(g, 'homem'); return g;
  }
  function setKind(p, kind) {
    const u = p.userData;
    if (u.kind === kind) return;
    if (u.kinds[u.kind]) u.kinds[u.kind].visible = false;
    if (!u.kinds[kind]) { const o = ROUPA[kind][u.n % ROUPA[kind].length], f = P.figurante(o, u.pose); f.scale.setScalar(u.size * 0.8 * (kind === 'crianca' ? 0.68 : 1)); u.kinds[kind] = f; p.add(f); }
    u.kinds[kind].visible = true; u.kind = kind;
  }
  /** A small label texture (letters on magnets, clock face). */
  function textTexture(text, bg, fg, w = 128, h = 128, font = 'bold 92px Carlito, Calibri, sans-serif') {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + 4);
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }
  /** Many small particles in one draw call (sparks, steam, smoke, gas). */
  function swarm(scene, n, color, size = 0.06, opts = {}) {
    const mat = new T.MeshStandardMaterial(Object.assign({ color: 0xffffff, roughness: 0.7 }, opts));
    const im = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), mat, n);
    im.instanceMatrix.setUsage(T.DynamicDrawUsage);
    const col = new T.Color(color);
    for (let i = 0; i < n; i++) im.setColorAt(i, col);
    im.frustumCulled = false;
    scene.add(im);
    const dummy = new T.Object3D(), tmp = new T.Color();
    return {
      im, n, size,
      set(i, x, y, z, s = 1, c) {
        dummy.position.set(x, y, z); dummy.scale.setScalar(size * s); dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
        if (c !== undefined) { tmp.set(c); im.setColorAt(i, tmp); }
      },
      hide(i) { dummy.position.set(0, -999, 0); dummy.scale.setScalar(0.0001); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); },
      done() { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; },
    };
  }
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();   // repeatable "random"
  /** Move a value towards a goal at a fixed speed (units per second). */
  const toward = (v, goal, speed, dt) => (Math.abs(goal - v) <= speed * dt ? goal : v + Math.sign(goal - v) * speed * dt);
  const ease = (v, goal, dt, k = 3) => v + (goal - v) * (1 - Math.exp(-dt * k));

  /** Light of a scene: a white room (reflections), a warm sun with soft shadows, and the page at height y, which only receives shadows. */
  function lights(scene, span = 14, y = 0) {
    const hemi = new T.HemisphereLight(0xffffff, 0xd8cdbb, 0.45);
    const sun = new T.DirectionalLight(0xfff0dc, 2.3);
    sun.position.set(-8, 16, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 1, far: 60 });
    sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
    sun.shadow.radius = 5;
    scene.environment = E.luz();
    const page = E.chao.clone(); page.visible = true; page.position.y = y;
    scene.add(hemi, sun, sun.target, page);
    return { hemi, sun, page };
  }

  /* ---------- Sounds (synthesised with the Web Audio API; no files) ----------
     The on/off choice is shared with the lesson's games (localStorage «jogo-som»). */
  const SOM = (() => {
    let ctx = null, muted = false;
    try { muted = localStorage.getItem('jogo-som') === 'off'; } catch (e) { /* storage unavailable */ }
    const last = {};
    function ac() { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; }
    function tone(f, start, dur, type = 'sine', vol = 0.12, f2) {
      const a = ac(), t = a.currentTime + start, o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
    }
    function noise(start, dur, freq = 800, vol = 0.15, q = 1, type = 'bandpass') {
      const a = ac(), t = a.currentTime + start, len = Math.ceil(a.sampleRate * dur);
      const buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      src.buffer = buf; f.type = type; f.frequency.value = freq; f.Q.value = q;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.02, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f).connect(g).connect(a.destination); src.start(t); src.stop(t + dur + 0.02);
    }
    const SOUNDS = {
      fogo: () => { noise(0, 1.2, 400, 0.08, 0.6, 'lowpass'); noise(0.2, 0.08, 2500, 0.05, 3); noise(0.55, 0.06, 3000, 0.04, 3); },
      ferver: () => { for (let k = 0; k < 8; k++) tone(300 + Math.random() * 500, k * 0.09, 0.07, 'sine', 0.04, 900); },
      vapor: () => { noise(0, 0.5, 4000, 0.07, 0.8, 'highpass'); },
      chug: () => { noise(0, 0.12, 900, 0.12, 0.7); },
      apito: () => { tone(740, 0, 0.9, 'triangle', 0.07); tone(932, 0, 0.9, 'triangle', 0.05); },
      clique: () => { noise(0, 0.03, 3000, 0.08, 4); },
      faisca: () => { noise(0, 0.04, 5000, 0.1, 5); tone(2600, 0, 0.05, 'square', 0.03); },
      explosao: () => { noise(0, 0.22, 180, 0.22, 0.8, 'lowpass'); tone(90, 0, 0.18, 'sine', 0.15, 50); },
      escape: () => { noise(0, 0.3, 700, 0.08, 0.6); },
      zumbido: () => { tone(100, 0, 0.8, 'sawtooth', 0.025); tone(200, 0, 0.8, 'sine', 0.02); },
      luz: () => { tone(880, 0, 0.12, 'sine', 0.06, 1320); },
      sino: () => { [0, 0.55, 1.1].forEach(s => { tone(660, s, 0.9, 'sine', 0.09); tone(1320, s, 0.6, 'sine', 0.03); }); },
      maquinas: () => { for (let k = 0; k < 10; k++) noise(k * 0.12, 0.05, 1500 + (k % 3) * 400, 0.05, 3); },
      passos: () => { for (let k = 0; k < 6; k++) noise(k * 0.14, 0.05, 1600, 0.05, 2); },
      apito2: () => { tone(1800, 0, 0.25, 'square', 0.03, 2200); },
      agua: () => { noise(0, 1.4, 600, 0.06, 0.4, 'lowpass'); },
      passaro: () => { tone(2400, 0, 0.08, 'sine', 0.05, 3200); tone(2600, 0.12, 0.1, 'sine', 0.05, 3400); },
      obras: () => { for (let k = 0; k < 3; k++) { noise(0.1 + k * 0.3, 0.07, 2400, 0.12, 3); tone(110, 0.1 + k * 0.3, 0.1, 'triangle', 0.1); } },
      sobe: () => { [523, 659, 784, 1046].forEach((f, k) => tone(f, k * 0.11, 0.22, 'triangle', 0.06)); },
      desce: () => { [784, 659, 523, 392].forEach((f, k) => tone(f, k * 0.12, 0.24, 'triangle', 0.06)); },
    };
    return {
      play(name, delay = 0) {
        if (muted || !SOUNDS[name]) return;
        const now = performance.now();
        if (last[name] && now - last[name] < 120 && !delay) return;    // no pile-ups
        last[name] = now;
        const go = () => { try { SOUNDS[name](); } catch (e) { /* no audio: the picture still works */ } };
        delay ? setTimeout(go, delay) : go();
      },
      get muted() { return muted; },
      toggle() { muted = !muted; try { localStorage.setItem('jogo-som', muted ? 'off' : 'on'); } catch (e) { /* ignore */ } return muted; },
    };
  })();

  /* ======================================================================
     Scenes. Each one: build(S) makes the objects; cam(step, S) gives the
     box to frame (and the direction to look from); frame(S, dt, t, step)
     moves things; labels are added with S.label(); controls (sliders and
     buttons) appear under the picture from a given build on.
     ====================================================================== */
  const SCENES = {};

  /* ---------- 1. The steam locomotive ---------- */
  SCENES['s-ci-vapor'] = {
    bg: 'dia',
    build(S) {
      const sc = S.scene;
      lights(sc, 16);
      const RZ = 0.85, WY = 0.8, WR = 0.72, CR = 0.32, ROD = 1.6;
      S.k = { RZ, WY, WR, CR, ROD, W1: -1.2, W2: 0.4 };
      // track: two rails and sleepers that slide when the train moves
      for (const z of [-RZ, RZ]) sc.add(box(27, 0.08, 0.08, C.iron, -5.5, 0.12, z));
      S.sleepers = [];
      for (let i = 0; i < 26; i++) { const s = box(0.22, 0.06, 2.2, 0xA88460, -16 + i * 0.9, 0.05, 0); sc.add(s); S.sleepers.push(s); }
      // trees that slide past (they show that the train is moving)
      S.posts = [];
      for (let i = 0; i < 5; i++) { const p = arvore(-14 + i * 4.6, -3.4, 4.2 + (i % 2));  sc.add(p); S.posts.push(p); }
      const loco = new T.Group(); sc.add(loco); S.loco = loco;
      // boiler (cut open: a see-through shell with water and steam inside)
      const BX0 = -1.6, BX1 = 3.0, BY = 1.75, BR = 0.75;
      const shell = mesh(new T.CylinderGeometry(BR, BR, BX1 - BX0, 36, 1, true), glass(C.steel, 0.22), (BX0 + BX1) / 2, BY, 0);
      shell.rotation.z = Math.PI / 2; loco.add(shell);
      const backShell = mesh(new T.CylinderGeometry(BR + 0.01, BR + 0.01, BX1 - BX0, 36, 1, true, Math.PI / 2, Math.PI), clay(0x8B969E, { side: T.BackSide }), (BX0 + BX1) / 2, BY, 0);
      backShell.rotation.z = Math.PI / 2; backShell.rotation.y = 0; loco.add(backShell);
      const water = mesh(new T.CylinderGeometry(BR - 0.04, BR - 0.04, BX1 - BX0 - 0.1, 36, 1, false, Math.PI, Math.PI), glass(C.water, 0.75), (BX0 + BX1) / 2, BY, 0);
      water.rotation.z = Math.PI / 2; loco.add(water); S.water = water;
      for (const x of [BX0, BX1]) { const ring = mesh(new T.TorusGeometry(BR, 0.05, 8, 36), clay(C.iron, { metalness: 0.4, roughness: 0.4 }), x, BY, 0); ring.rotation.y = Math.PI / 2; loco.add(ring); }
      const front = cyl(BR, 0.25, C.iron, BX1 + 0.12, BY, 0); front.rotation.z = Math.PI / 2; loco.add(front);
      const dome = cyl(0.26, 0.4, C.iron, 0.6, BY + BR + 0.1, 0); loco.add(dome);
      const chimney = mesh(new T.CylinderGeometry(0.3, 0.22, 1.0, 20), clay(C.iron), 2.6, BY + BR + 0.4, 0); loco.add(chimney);
      // firebox (open at the front so the fire shows)
      const fb = group(box(1.1, 1.6, 0.08, C.iron, 0, 0, -0.7), box(1.1, 0.08, 1.4, C.iron, 0, 0.8, 0), box(1.1, 0.1, 1.4, C.iron, 0, -0.8, 0), box(0.08, 1.6, 1.4, C.iron, -0.55, 0, 0), mesh(new T.BoxGeometry(1.1, 1.6, 1.4), glass(C.steel, 0.12)));
      fb.position.set(-2.15, 1.45, 0); loco.add(fb);
      S.coals = [];
      for (let i = 0; i < 9; i++) { const c = mesh(new T.IcosahedronGeometry(0.13 + rnd() * 0.06, 0), new T.MeshStandardMaterial({ color: C.coal, emissive: 0xff5a1a, emissiveIntensity: 0, flatShading: true, roughness: 0.9 }), -2.5 + (i % 3) * 0.3, 0.78 + Math.floor(i / 3) * 0.05, -0.35 + Math.floor(i / 3) * 0.32); loco.add(c); S.coals.push(c); }
      S.fireLight = new T.PointLight(0xff7a2a, 0, 6, 1.5); S.fireLight.position.set(-2.15, 1.2, 0.3); loco.add(S.fireLight);
      // cab and tender
      loco.add(box(1.4, 0.12, 1.8, C.navy, -3.3, 2.75, 0), box(0.1, 1.2, 1.7, C.orange, -2.65, 2.1, 0), box(1.4, 0.9, 0.1, C.orange, -3.3, 1.75, -0.85), box(1.4, 0.12, 1.8, C.iron, -3.3, 1.0, 0));
      const driver = P.figurante({ n: 1, camisola: 0x86AED0 }, 'trabalha'); driver.scale.setScalar(0.62); driver.position.set(-3.3, 1.06, 0.2); loco.add(driver); S.driver = driver;
      loco.add(box(2.3, 0.9, 1.6, C.orange, -5.3, 1.25, 0), box(2.3, 0.12, 1.7, C.iron, -5.3, 0.78, 0));
      for (let i = 0; i < 12; i++) loco.add(mesh(new T.IcosahedronGeometry(0.18, 0), clay(C.coal, { flatShading: true }), -6.2 + (i % 4) * 0.55, 1.78, -0.45 + Math.floor(i / 4) * 0.45));
      loco.add(box(7.4, 0.18, 1.3, C.iron, -1.2, 0.95, 0));             // frame
      // wheels (two driving wheels on each side, plus the tender's)
      S.wheels = [];
      const wheelGeo = new T.CylinderGeometry(WR, WR, 0.12, 32), wheelMat = clay(C.orange, { roughness: 0.5 });
      const spokes = () => { const g = new T.Group(); for (let k = 0; k < 6; k++) { const s = box(0.06, WR * 1.9, 0.05, C.iron, 0, 0, 0); s.rotation.z = k * Math.PI / 6; g.add(s); } return g; };
      for (const x of [S.k.W1, S.k.W2]) for (const z of [-RZ, RZ]) {
        const w = new T.Group(); const disc = mesh(wheelGeo, wheelMat); disc.rotation.x = Math.PI / 2; w.add(disc);
        const sp = spokes(); sp.position.z = z > 0 ? 0.07 : -0.07; w.add(sp);
        const pin = cyl(0.07, 0.2, C.iron, CR, 0, z > 0 ? 0.1 : -0.1, 10); pin.rotation.x = Math.PI / 2; w.add(pin);
        w.position.set(x, WY, z); loco.add(w); S.wheels.push(w);
      }
      for (const x of [-6.0, -4.6]) for (const z of [-RZ, RZ]) { const w = cyl(0.45, 0.1, C.iron, x, 0.53, z, 24); w.rotation.x = Math.PI / 2; loco.add(w); S.wheels.push(w); }
      // cylinder (see-through), piston, rods
      const CX0 = 2.1, CX1 = 3.1, CY = WY, CZ = RZ + 0.05;
      const cylShell = mesh(new T.CylinderGeometry(0.3, 0.3, CX1 - CX0, 24, 1, true), glass(C.steel, 0.25), (CX0 + CX1) / 2, CY, CZ);
      cylShell.rotation.z = Math.PI / 2; loco.add(cylShell);
      for (const x of [CX0, CX1]) { const cap = cyl(0.31, 0.04, C.iron, x, CY, CZ, 24); cap.rotation.z = Math.PI / 2; loco.add(cap); }
      S.piston = cyl(0.27, 0.12, C.copper, 2.5, CY, CZ, 24); S.piston.rotation.z = Math.PI / 2; loco.add(S.piston);
      S.pistonRod = unitRod(0.05, C.steel); loco.add(S.pistonRod);
      S.conRod = mesh(new T.BoxGeometry(0.12, 1, 0.06), clay(C.steel, { metalness: 0.5, roughness: 0.4 })); loco.add(S.conRod);
      S.coupRod = mesh(new T.BoxGeometry(0.1, 1, 0.05), clay(C.steel, { metalness: 0.5, roughness: 0.4 })); loco.add(S.coupRod);
      S.cross = box(0.18, 0.18, 0.14, C.iron, 0, CY, CZ); loco.add(S.cross);
      // steam pipe from the dome to the cylinder
      S.pipePts = [[0.6, BY + BR + 0.2, 0.25], [1.5, BY + BR + 0.15, 0.6], [2.4, BY + 0.3, CZ], [2.6, CY + 0.3, CZ]];
      loco.add(tube(S.pipePts, 0.07, glass(C.steel, 0.35)));
      S.pipeCurve = new T.CatmullRomCurve3(S.pipePts.map(p => new T.Vector3(...p)));
      // particles: fire sparks, bubbles in the boiler, steam in the pipe, smoke
      S.fire = swarm(sc, 40, 0xffa040, 0.05, { emissive: 0xff7a20, emissiveIntensity: 1.4 });
      S.bub = swarm(sc, 60, 0xffffff, 0.05, { transparent: true, opacity: 0.85 });
      S.steam = swarm(sc, 24, 0xffffff, 0.06, { transparent: true, opacity: 0.9 });
      S.smoke = swarm(sc, 40, 0x9aa1a8, 0.17, { transparent: true, opacity: 0.45, depthWrite: false });
      S.seeds = Array.from({ length: 60 }, () => [rnd(), rnd(), rnd()]);
      // the same engine in a factory (last build): a flywheel and a belt to three machines
      const fx = 12;
      sc.add(box(12.5, 4.6, 0.25, C.brick, fx + 3.6, 2.3, -2.4));
      for (let k = 0; k < 5; k++) sc.add(box(1.1, 1.4, 0.06, MAT.vidro, fx - 0.8 + k * 2.2, 2.9, -2.26));
      S.fly = new T.Group(); S.fly.position.set(fx, 1.6, 0);
      const flyDisc = mesh(new T.TorusGeometry(1.2, 0.12, 12, 40), clay(C.iron, { metalness: 0.4, roughness: 0.4 })); S.fly.add(flyDisc);
      for (let k = 0; k < 6; k++) { const s = box(0.08, 2.3, 0.08, C.iron); s.rotation.z = k * Math.PI / 6; S.fly.add(s); }
      sc.add(S.fly);
      sc.add(box(0.5, 1.4, 0.6, C.iron, fx, 0.7, -0.5), box(1.4, 0.8, 1.2, C.navy, fx - 2.2, 0.4, -0.2), cyl(0.5, 1.6, C.steel, fx - 2.2, 1.3, -0.2));
      S.shaft = cyl(0.07, 9, C.steel, fx + 4, 3.6, 0, 10); S.shaft.rotation.z = Math.PI / 2; sc.add(S.shaft);
      const belt1 = unitRod(0.04, C.navy); rodBetween(belt1, new T.Vector3(fx + 1.2, 1.6, 0.15), new T.Vector3(fx + 0.4, 3.6, 0.15)); sc.add(belt1);
      S.mach = [];
      for (let k = 0; k < 3; k++) {
        const mx = fx + 2.6 + k * 2.2;
        const m = P.fiar(); m.scale.setScalar(1.45); m.position.set(mx, 0, 0); sc.add(m, unitRodAt(0.03, C.navy, [mx - 0.6, 3.6, 0], [mx - 0.6, 1.15, 0]));
        const q = P.figurante(ROUPA.mulher[k % 2], 'trabalha'); q.scale.setScalar(0.72); q.position.set(mx + 0.2, 0, 1.0); q.rotation.y = Math.PI / 2; sc.add(q);
        S.mach.push(m.userData.rolo);
      }
      function unitRodAt(r, c, a, b) { const m = unitRod(r, c); rodBetween(m, new T.Vector3(...a), new T.Vector3(...b)); return m; }
      S.theta = 0; S.speed = 0; S.travel = 0; S.boil = 0; S.heat = 0;
      // 1712: Newcomen's engine pumps the water out of a coal mine (build 0). A beam: piston on one side, pump on the other
      const nx = -40, N = new T.Group(); N.position.x = nx; sc.add(N); S.newc = {};
      N.add(box(1.0, 3.5, 1.5, C.brick, 0, 1.75, -0.2), box(1.2, 0.14, 1.7, C.brickD, 0, 3.55, -0.2));
      const beam = group(box(5.2, 0.34, 0.3, MAT.nogueira, 0, 0, 0), box(0.24, 0.8, 0.34, MAT.nogueira, -2.6, -0.05, 0), box(0.24, 0.8, 0.34, MAT.nogueira, 2.6, -0.05, 0), (() => { const e = cyl(0.12, 0.9, C.iron, 0, 0, 0, 16); e.rotation.x = Math.PI / 2; return e; })());
      beam.position.set(0, 3.95, 0); N.add(beam);
      const boil = mesh(new T.SphereGeometry(0.85, 36, 24), clay(C.copper), -2.6, 0.95, 0); boil.scale.y = 0.72;   // the copper boiler over its fire
      N.add(boil, box(1.9, 0.5, 1.7, C.brickD, -2.6, 0.25, 0), box(0.7, 0.34, 0.06, C.coal, -2.6, 0.24, 0.86));
      N.add(mesh(new T.CylinderGeometry(0.36, 0.36, 1.3, 32, 1, true), glass(C.steel, 0.3), -2.6, 2.2, 0));
      for (const y of [1.56, 2.85]) { const o = mesh(new T.TorusGeometry(0.37, 0.04, 8, 32), clay(C.iron), -2.6, y, 0); o.rotation.x = Math.PI / 2; N.add(o); }
      const pist = cyl(0.33, 0.14, C.copper, -2.6, 2, 0), chainA = unitRod(0.035, C.iron), chainB = unitRod(0.035, C.iron); N.add(pist, chainA, chainB);
      // the mine shaft: a round stone mouth, the pump pipe, and the water that comes out into a trough
      const mouth = mesh(new T.TorusGeometry(0.72, 0.17, 12, 36), MAT.pedra, 2.6, 0.14, 0); mouth.rotation.x = Math.PI / 2;
      const hole = mesh(new T.CircleGeometry(0.72, 36), new T.MeshBasicMaterial({ color: 0x4A4E52 }), 2.6, 0.03, 0); hole.rotation.x = -Math.PI / 2; hole.castShadow = false;
      const spout = cyl(0.11, 1.0, C.iron, 3.15, 1.35, 0, 18); spout.rotation.z = Math.PI / 2;
      N.add(mouth, hole, cyl(0.2, 1.75, C.iron, 2.6, 0.88, 0, 20), spout, box(1.9, 0.12, 0.9, MAT.nogueira, 4.5, 0.06, 0), box(1.9, 0.42, 0.08, MAT.nogueira, 4.5, 0.27, 0.42), box(1.9, 0.42, 0.08, MAT.nogueira, 4.5, 0.27, -0.42), box(0.08, 0.42, 0.9, MAT.nogueira, 5.42, 0.27, 0), box(1.8, 0.05, 0.8, E.H.laca(C.water, { roughness: 0.1 }), 4.5, 0.36, 0));
      const miner = P.figurante({ n: 1, camisola: 0xC9A071, capacete: true }, 'pe'); miner.scale.setScalar(0.68); miner.position.set(4.4, 0, 1.5); miner.rotation.y = 2.2; N.add(miner);
      for (let i = 0; i < 14; i++) N.add(mesh(new T.IcosahedronGeometry(0.15 + (i % 3) * 0.03, 0), clay(C.coal, { flatShading: true }), -4.7 + (i % 5) * 0.27, 0.12 + (i > 8 ? 0.2 : 0), 0.1 + Math.floor(i / 5) * 0.28));
      Object.assign(S.newc, { nx, beam, pist, chainA, chainB, fire: glow(0xFF8A3A, 1), water: swarm(sc, 40, 0xA8D4EC, 0.075, { roughness: 0.15 }) });
      N.add(mesh(new T.SphereGeometry(0.2, 14, 10), S.newc.fire, -2.6, 0.24, 0.8));
      S.label('Caldeira: a água ferve', 'i3d-nota', [nx - 3.35, 1.1, 0.3], 0, st => st === 0, { em: [nx - 4.6, 1.9, 0.3] });
      S.label('Cilindro e pistão', 'i3d-nota i3d-forte', [nx - 2.95, 2.4, 0.2], 0, st => st === 0, { em: [nx - 4.6, 3.0, 0.2] });
      S.label('Balancim', 'i3d-nota', [nx, 4.2, 0.2], 0, st => st === 0);
      S.label('Bomba', 'i3d-nota', [nx + 2.7, 2.2, 0], 0, st => st === 0, { em: [nx + 4.0, 3.2, 0] });
      S.label('Água tirada da mina', 'i3d-nota i3d-forte', [nx + 3.95, 1.1, 0], 0, st => st === 0, { em: [nx + 4.9, 2.3, 0] });
      // labels
      S.label('Fornalha: arde o carvão', 'i3d-nota', [-2.15, 2.4, 0.7], 0, st => st >= 1 && st <= 3);
      S.label('Caldeira: a água ferve', 'i3d-nota', [-0.3, BY + BR + 0.05, 0.4], 0, st => st >= 2 && st <= 3);
      S.label('Vapor sob pressão', 'i3d-nota', [1.6, BY + BR + 0.35, 0.6], 0, st => st >= 2 && st <= 3);
      S.label('Cilindro e pistão', 'i3d-nota i3d-forte', [2.75, CY + 0.35, CZ + 0.2], 0, st => st === 3, { em: [3.75, CY + 1.35, CZ + 0.2] });
      S.label('Biela', 'i3d-nota', S.conRod, 0.2, st => st === 3);
      S.label('Roda', 'i3d-nota', [S.k.W2, WY - WR + 0.02, RZ + 0.2], 0, st => st === 3, { baixo: true });
      S.label('Chaminé', 'i3d-nota', [2.6, BY + BR + 1.1, 0], 0, st => st === 4);
      S.label('Máquina a vapor fixa', 'i3d-nota i3d-forte', [fx - 2.2, 2.15, 0], 0, st => st >= 5, { em: [fx - 2.4, 3.3, 0] });
      S.label('Veio e correias', 'i3d-nota', [fx + 4, 4.0, 0], 0, st => st >= 5);
      S.label('Máquinas de fiar', 'i3d-nota', [fx + 5.9, 1.55, 0.2], 0, st => st >= 5, { em: [fx + 5.9, 2.3, 0.2] });
    },
    cam(step) {
      if (step === 0) return { box: [-45.4, 0, -1.2, -34, 4.7, 1.6], dir: [0.12, 0.24, 1], corte: 'mina' };
      if (step === 1) return { box: [-3.4, 0.4, -1, -0.8, 3.0, 1.2], dir: [0.15, 0.25, 1] };
      if (step === 2) return { box: [-2.8, 0.6, -1, 3.4, 3.4, 1.2], dir: [0.1, 0.3, 1] };
      if (step === 3) return { box: [-2.2, -0.1, -0.6, 3.4, 3.0, 1.4], dir: [0.12, 0.18, 1] };
      if (step === 4) return { box: [-7.2, 0, -1.5, 3.8, 5.0, 1.5], dir: [0.3, 0.3, 1] };
      return { box: [9, 0, -1.5, 19.8, 4.4, 1.5], dir: [-0.1, 0.3, 1], corte: 'fabrica' };
    },
    frame(S, dt, t, step) {
      const k = S.k;
      // Newcomen: the beam rocks, the pump lifts, water comes out on each stroke of the pump
      const n = S.newc, sw = Math.sin(t * 1.5) * 0.13;
      if (step === 0) {
        n.beam.rotation.z = sw; const yA = 3.95 - Math.sin(sw) * 2.6, yB = 3.95 + Math.sin(sw) * 2.6;
        n.pist.position.y = yA - 1.75; rodBetween(n.chainA, new T.Vector3(-2.6, yA - 1.7, 0), new T.Vector3(-2.6, yA - 0.3, 0)); rodBetween(n.chainB, new T.Vector3(2.6, yB - 2.4, 0), new T.Vector3(2.6, yB - 0.3, 0));
        n.fire.emissiveIntensity = 1 + Math.sin(t * 9) * 0.3;
      }
      for (let i = 0; i < n.water.n; i++) {
        const ph = (t * 1.3 + i / n.water.n) % 1, out = step === 0 && Math.cos((t - ph * 0.7) * 1.5) > -0.2;
        if (!out) n.water.hide(i); else n.water.set(i, n.nx + 3.65 + ph * 0.55, 1.33 - ph * ph * 0.95, (S.seeds[i][1] - 0.5) * 0.14, 1);
      }
      n.water.done();
      S.heat = ease(S.heat, step >= 1 ? 1 : 0, dt, 1.5);
      S.boil = ease(S.boil, step >= 2 ? 1 : 0, dt, 1.2);
      const targetSpeed = step >= 3 ? (step === 3 ? 1.1 : step === 4 ? 4.2 : 3) : 0;   // radians per second
      S.speed = ease(S.speed, targetSpeed, dt, 1.4);
      S.theta += S.speed * dt;
      const moving = step === 4 ? S.speed * k.WR : 0;
      S.travel = ease(S.travel, moving, dt, 2);
      // fire
      S.coals.forEach((c, i) => { c.material.emissiveIntensity = S.heat * (0.7 + 0.35 * Math.sin(t * 7 + i * 1.7)); });
      S.fireLight.intensity = S.heat * (4 + Math.sin(t * 11) * 0.8);
      for (let i = 0; i < S.fire.n; i++) {
        const sd = S.seeds[i], ph = (t * 0.9 + sd[0]) % 1;
        if (S.heat < 0.05) { S.fire.hide(i); continue; }
        S.fire.set(i, -2.55 + sd[1] * 0.8, 0.85 + ph * 1.2, -0.45 + sd[2] * 0.9, (1 - ph) * S.heat * 1.4);
      }
      S.fire.done();
      // boiling: bubbles rise from the water surface into the upper half
      const BY = 1.75;
      for (let i = 0; i < S.bub.n; i++) {
        const sd = S.seeds[i], ph = (t * (0.5 + sd[2] * 0.5) + sd[0]) % 1;
        if (S.boil < 0.05) { S.bub.hide(i); continue; }
        const x = -1.4 + sd[1] * 4.2, y = BY - 0.55 + ph * 1.15, z = (sd[2] - 0.5) * 0.9;
        S.bub.set(i, x, y, z, S.boil * (y < BY ? 0.6 : 1.1));
      }
      S.bub.done();
      // steam along the pipe (when the piston works)
      const flow = clamp(S.speed / 1.1);
      for (let i = 0; i < S.steam.n; i++) {
        if (flow < 0.05) { S.steam.hide(i); continue; }
        const p = S.pipeCurve.getPoint((t * 0.8 + i / S.steam.n) % 1);
        S.steam.set(i, p.x + S.loco.position.x, p.y, p.z, flow);
      }
      S.steam.done();
      // smoke from the chimney, blown back when the train moves
      for (let i = 0; i < S.smoke.n; i++) {
        const sd = S.seeds[i], ph = (t * 0.35 + sd[0]) % 1;
        const amount = step >= 4 && step < 5 ? 1 : S.heat * 0.35;
        if (amount < 0.05) { S.smoke.hide(i); continue; }
        S.smoke.set(i, 2.6 - ph * (0.6 + S.travel * 1.6) + (sd[1] - 0.5) * 0.4, 3.4 + ph * 2.2, (sd[2] - 0.5) * 0.6 * (1 + ph), (0.6 + ph * 1.6) * amount);
      }
      S.smoke.done();
      // crank, piston and rods (front side of the engine)
      const th = S.theta, z = k.RZ + 0.05;
      const pin2 = new T.Vector3(k.W2 + k.CR * Math.cos(th), k.WY + k.CR * Math.sin(th), z + 0.13);
      const pin1 = new T.Vector3(k.W1 + k.CR * Math.cos(th), k.WY + k.CR * Math.sin(th), z + 0.13);
      const crossX = pin2.x + Math.sqrt(k.ROD * k.ROD - Math.pow(pin2.y - k.WY, 2));
      const cross = new T.Vector3(crossX, k.WY, z + 0.13);
      S.cross.position.set(crossX, k.WY, z);
      rodBetween(S.conRod, pin2, cross); S.conRod.scale.x = 1; S.conRod.scale.z = 1;
      rodBetween(S.coupRod, pin1, pin2);
      S.piston.position.x = crossX + 0.6;
      rodBetween(S.pistonRod, new T.Vector3(crossX, k.WY, z), new T.Vector3(crossX + 0.6, k.WY, z));
      S.wheels.forEach((w, i) => { if (i < 4) w.rotation.z = th; else w.rotation.y = th * 1.6; });
      // the world slides past when the train runs
      for (const s of S.sleepers) { s.position.x -= S.travel * dt; if (s.position.x < -16) s.position.x += 23.4; }
      for (const p of S.posts) { p.position.x -= S.travel * dt; if (p.position.x < -16) p.position.x += 23; }
      // the factory engine (last build)
      const f = step >= 5 ? 1 : 0;
      S.fly.rotation.z = -th * f * 0.8;
      S.shaft.rotation.x = th * f * 2;
      S.mach.forEach(m => { m.rotation.x = th * f * 5; });
      // sounds: a chug every half turn when running
      if (S.speed > 0.6) { const half = Math.floor(th / Math.PI); if (half !== S.lastHalf) { S.lastHalf = half; SOM.play(step === 4 ? 'chug' : 'vapor'); } }
    },
    onStep(S, step, prev) {
      if (step === 1 && prev < 1) SOM.play('fogo');
      if (step === 2 && prev < 2) SOM.play('ferver');
      if (step === 4 && prev < 4) SOM.play('apito');
    },
    readout(S, step) {
      if (step < 2 || step >= 5) return '';
      const p = Math.round(S.boil * 100);
      return `<span>Pressão do vapor <i class="i3d-barra-mini"><b style="width:${p}%"></b></i></span>` + (step >= 3 ? `<span>Rodas: <b>${(S.speed / (2 * Math.PI)).toFixed(1).replace('.', ',')}</b> voltas por segundo</span>` : '');
    },
  };

  /* ---------- 2. The four-stroke engine ---------- */
  const STROKES = ['Admissão', 'Compressão', 'Explosão', 'Escape'];
  SCENES['s-ci-motor'] = {
    bg: 'dia',
    build(S) {
      const sc = S.scene;
      lights(sc, 8, -1.55);
      const R = 1, CR = 0.9, ROD = 2.6, HEAD = 4.3;
      S.k = { R, CR, ROD, HEAD };
      // crankcase (see-through) and cylinder walls (see-through)
      sc.add(mesh(new T.BoxGeometry(3.2, 2.6, 2.2), glass(C.grey, 0.12), 0, -0.3, 0));
      const walls = mesh(new T.CylinderGeometry(R + 0.04, R + 0.04, 2.8, 40, 1, true), glass(C.steel, 0.2), 0, HEAD - 1.4, 0); sc.add(walls);
      const backWall = mesh(new T.CylinderGeometry(R + 0.06, R + 0.06, 2.8, 40, 1, true, Math.PI / 2, Math.PI), clay(0x98A3AA, { side: T.BackSide }), 0, HEAD - 1.4, 0); sc.add(backWall);
      for (const y of [HEAD - 2.8, HEAD]) { const r = mesh(new T.TorusGeometry(R + 0.05, 0.05, 8, 40), clay(C.iron, { metalness: 0.4 }), 0, y, 0); r.rotation.x = Math.PI / 2; sc.add(r); }
      sc.add(box(2.6, 0.6, 2.2, C.iron, 0, HEAD + 0.3, 0));
      // ports, valves, spark plug
      sc.add(tube([[-0.5, HEAD + 0.3, 0], [-1.1, HEAD + 0.8, 0], [-2.6, HEAD + 1.2, 0]], 0.28, glass(C.blue, 0.3)));
      sc.add(tube([[0.5, HEAD + 0.3, 0], [1.1, HEAD + 0.8, 0], [2.6, HEAD + 1.2, 0]], 0.28, glass(C.grey, 0.3)));
      const valve = color => group(cyl(0.3, 0.06, color, 0, 0, 0, 20), cyl(0.05, 1.2, C.steel, 0, 0.6, 0, 8));
      S.vIn = valve(C.blue); S.vIn.position.set(-0.5, HEAD - 0.03, 0); sc.add(S.vIn);
      S.vEx = valve(C.grey); S.vEx.position.set(0.5, HEAD - 0.03, 0); sc.add(S.vEx);
      S.plug = group(cyl(0.12, 0.7, C.cream, 0, 0.35, 0, 12), cyl(0.05, 0.15, C.steel, 0, -0.05, 0, 8));
      S.plug.position.set(0, HEAD, 0); sc.add(S.plug);
      S.flash = mesh(new T.SphereGeometry(0.22, 16, 12), new T.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: 0 }), 0, HEAD - 0.15, 0); sc.add(S.flash);
      S.flashLight = new T.PointLight(0xffc060, 0, 6, 1.5); S.flashLight.position.set(0, HEAD - 0.4, 0.4); sc.add(S.flashLight);
      // piston, rod, crankshaft
      S.piston = group(cyl(R - 0.03, 0.8, C.copper, 0, 0, 0, 36), cyl(R - 0.01, 0.05, C.iron, 0, 0.25, 0, 36), cyl(R - 0.01, 0.05, C.iron, 0, 0.12, 0, 36));
      sc.add(S.piston);
      S.rod = mesh(new T.BoxGeometry(0.22, 1, 0.16), clay(C.steel, { metalness: 0.5, roughness: 0.35 })); sc.add(S.rod);
      const shaft = cyl(0.16, 3.0, C.steel, 0, 0, 0, 16); shaft.rotation.x = Math.PI / 2; sc.add(shaft);
      S.crank = new T.Group(); sc.add(S.crank);
      const web = box(0.5, 1.3, 0.18, C.iron, 0, 0.3, 0.3); S.crank.add(web);
      const web2 = box(0.5, 1.3, 0.18, C.iron, 0, 0.3, -0.3); S.crank.add(web2);
      const cw = mesh(new T.CylinderGeometry(0.75, 0.75, 0.5, 24, 1, false, Math.PI / 2, Math.PI), clay(C.iron)); cw.rotation.x = Math.PI / 2; cw.position.y = -0.1; S.crank.add(cw);
      const cpin = cyl(0.13, 0.7, C.steel, 0, CR, 0, 12); cpin.rotation.x = Math.PI / 2; S.crank.add(cpin);
      // a flywheel at the back makes the rotation easy to see
      S.fw = group(mesh(new T.TorusGeometry(1.2, 0.1, 10, 40), clay(C.orange, { roughness: 0.5 })));
      for (let k = 0; k < 4; k++) { const s = box(0.08, 2.4, 0.08, C.orange); s.rotation.z = k * Math.PI / 4; S.fw.add(s); }
      S.fw.position.set(0, 0, -1.7); sc.add(S.fw);
      // gas particles
      S.gas = swarm(sc, 90, C.blue, 0.06, { emissive: 0x000000 });
      S.seeds = Array.from({ length: 90 }, () => [rnd() * Math.PI * 2, Math.sqrt(rnd()) * 0.86, rnd(), rnd()]);
      S.phi = 0; S.diesel = false;
      S.benz = P.benz(); S.benz.scale.setScalar(2.1); S.benz.position.set(5.6, -1.55, 0.3); S.benz.rotation.y = -0.35; sc.add(S.benz);
      S.label('Benz, 1886: o motor vai atrás do banco', 'i3d-nota i3d-forte', [5.4, 1.3, 0.3], 0, st => st === 0);
      S.label('Válvula de admissão', 'i3d-nota', [-1.6, HEAD + 1.3, 0], 0, st => st >= 1);
      S.label('Válvula de escape', 'i3d-nota', [1.6, HEAD + 1.3, 0], 0, st => st >= 1);
      S.plugLabel = S.label('Vela: faz a faísca', 'i3d-nota i3d-forte', [0, HEAD + 0.9, 0.3], 0, st => st >= 2);
      S.label('Pistão', 'i3d-nota i3d-forte', S.piston, 0.1, st => st >= 0, { lado: -1 });
      S.label('Biela', 'i3d-nota', S.rod, 0.0, st => st >= 1, { lado: 1 });
      S.label('Cambota: o vaivém vira rotação', 'i3d-nota', [0.7, -0.6, 0.9], 0, st => st >= 4, { baixo: true });
    },
    controls: [
      { type: 'slider', key: 'rpm', label: 'Rapidez do motor', min: 20, max: 300, step: 10, value: 60, from: 5, fmt: v => v + ' rotações por minuto' },
      { type: 'button', key: 'diesel', t: 'Motor Diesel (sem vela)', from: 5, f: S => { S.diesel = !S.diesel; } },
    ],
    cam(step) {
      if (step >= 5) return { box: [-2.8, -1.4, -2.2, 2.8, 6.5, 1.2], dir: [0.45, 0.2, 1] };
      if (step === 0) return { box: [-2.2, -1.5, -1.2, 8.0, 6.2, 1.2], dir: [0.2, 0.18, 1] };
      return { box: [-2.8, -1.4, -1.2, 2.8, 6.5, 1.2], dir: [0.35, 0.18, 1] };
    },
    frame(S, dt, t, step) {
      const k = S.k;
      const goal = [0, 180, 360, 540, 720][Math.min(step, 4)];
      if (step >= 5) S.phi += (S.user.rpm || 60) * 6 * dt;          // degrees per second
      else {
        if (S.phi > 720) S.phi = 720;
        S.phi = toward(S.phi, goal, 130, dt);
      }
      const phiAbs = S.phi;
      const phi = ((phiAbs % 720) + 720) % 720;
      const rad = phi * Math.PI / 180;
      // crank and piston
      const px = k.CR * Math.sin(rad), py = k.CR * Math.cos(rad);
      const pinY = py + Math.sqrt(k.ROD * k.ROD - px * px);
      S.crank.rotation.z = -rad;
      S.fw.rotation.z = -rad;
      S.piston.position.set(0, pinY, 0);
      rodBetween(S.rod, new T.Vector3(px, py, 0.05), new T.Vector3(0, pinY, 0.05)); S.rod.scale.x = 1; S.rod.scale.z = 1;
      const top = pinY + 0.4;
      // valves: intake open in the first stroke, exhaust in the fourth
      const lift = (a, b) => (phi > a && phi < b ? Math.sin((phi - a) / (b - a) * Math.PI) * 0.32 : 0);
      S.vIn.position.y = k.HEAD - 0.03 - lift(0, 180);
      S.vEx.position.y = k.HEAD - 0.03 - lift(540, 720);
      // spark (petrol) or self-ignition (Diesel) at the start of the third stroke
      const fire = phi > 360.5 && phi < 424 ? 1 - (phi - 360) / 64 : 0;
      S.flash.material.opacity = S.diesel ? 0 : fire;
      S.flash.scale.setScalar(0.6 + fire);
      S.flashLight.intensity = fire * 8;
      S.plug.children[0].material.color.setHex(S.diesel ? C.grey : C.cream);
      S.plugLabel.el.textContent = S.diesel ? 'Injetor: entra o gasóleo' : 'Vela: faz a faísca';
      // a boundary belongs to the stroke that just ended (so the end of build 2 is still «compression»)
      const phiB = ((phiAbs - 1e-3) % 720 + 720) % 720, stroke = Math.min(3, Math.floor(phiB / 180)), p = clamp((phiB % 180) / 180 + (phiAbs < 1e-3 ? 0 : 0));
      const N = S.gas.n, H = k.HEAD - top;
      const inPort = new T.Vector3(-2.6, k.HEAD + 1.2, 0), exPort = new T.Vector3(2.6, k.HEAD + 1.2, 0);
      const valveIn = new T.Vector3(-0.5, k.HEAD - 0.1, 0), valveEx = new T.Vector3(0.5, k.HEAD - 0.1, 0);
      const cFuel = S.diesel ? 0xBFD3E6 : C.blue;
      const resting = S.phi < 1e-3;
      for (let i = 0; i < N; i++) {
        const [a, r, h] = S.seeds[i];
        const slot = new T.Vector3(r * Math.cos(a), top + 0.05 + h * Math.max(0.05, H - 0.12), r * Math.sin(a) * 0.9);
        const order = i / N * 0.85;
        if (resting) { S.gas.hide(i); continue; }
        if (stroke === 0) {
          const e = clamp((p - order) / 0.15);
          if (e <= 0) { S.gas.hide(i); continue; }
          const pos = e < 0.5 ? inPort.clone().lerp(valveIn, e * 2) : valveIn.clone().lerp(slot, (e - 0.5) * 2);
          S.gas.set(i, pos.x, pos.y, pos.z, 1, cFuel);
        } else if (stroke === 1) {
          let c = cFuel;
          if (S.diesel && p > 0.8 && i % 4 === 0) c = 0xF0A673;                // fuel sprayed in at the end
          S.gas.set(i, slot.x, slot.y, slot.z, 1 + p * 0.25, c);
        } else if (stroke === 2) {
          const c = new T.Color(0xFFD27A).lerp(new T.Color(C.apricot), clamp(p * 2)).lerp(new T.Color(0x8A8F94), clamp(p * 1.4 - 0.4));
          S.gas.set(i, slot.x, slot.y, slot.z, 1.3 - p * 0.3, c.getHex());
        } else {
          const e = clamp((p - order) / 0.15);
          const pos = e <= 0 ? slot : e < 0.5 ? slot.clone().lerp(valveEx, e * 2) : valveEx.clone().lerp(exPort, (e - 0.5) * 2);
          if (e >= 1) { S.gas.hide(i); continue; }
          S.gas.set(i, pos.x, pos.y, pos.z, 1, 0x8A8F94);
        }
      }
      S.gas.done();
      // sounds and the stroke shown under the picture
      if (stroke !== S.lastStroke) {
        if (S.lastStroke !== undefined && step >= 5) { if (stroke === 2) SOM.play('explosao'); }
        else if (S.lastStroke !== undefined && Math.abs(S.phi - goal) > 1) {
          if (stroke === 2) SOM.play(S.diesel ? 'explosao' : 'faisca'), SOM.play('explosao', 30);
          else if (stroke === 3) SOM.play('escape');
          else SOM.play('clique');
        }
        S.lastStroke = stroke;
      }
      S.stroke = resting ? -1 : stroke;
    },
    readout(S, step) {
      if (step === 0) return '<span>Quatro tempos: a cada duas voltas, uma explosão.</span>';
      return '<span class="i3d-tempos">' + STROKES.map((s, i) => `<b class="${i === S.stroke ? 'agora' : ''}">${i + 1} ${s}</b>`).join('') + '</span>';
    },
  };

  /* ---------- 3. Turbine and dynamo: electromagnetic induction, one idea at a time ----------
     The idea the slide builds, in this order:
       B   the magnet's field, drawn as lines (a stronger magnet = more lines)
       Φ   the flux: how many lines pass THROUGH the coil (it depends on how the coil is turned)
       V   the voltage appears only while that number is changing (Faraday, 1831): V = ΔΦ ÷ Δt
       N   each turn of wire is one more «window»: the voltages add up
       ω   a turbine does the turning: the flux goes up and down like a wave, and so does the voltage
     Builds 1 to 4: the teacher turns the coil by hand, with a slider (the lamp lights only while it moves).
     Builds 5 to 7: the turbine turns it. The board on the right of the picture (in the HTML) shows
     a small oscilloscope (flux and voltage against time) and one equation at a time; this scene
     draws the traces and fills in the numbers (elements with data-ind). */
  SCENES['s-ci-dinamo'] = {
    bg: 'dia',
    build(S) {
      const sc = S.scene;
      lights(sc, 12);
      const CY = 1.8;
      S.CY = CY;
      // the magnet: a C shape with the north pole above and the south pole below
      const nTex = textTexture('N', hex(C.orange), '#ffffff'), sTex = textTexture('S', hex(C.blue), '#ffffff');
      const poleMat = (c, tex) => [clay(c), clay(c), clay(c), clay(c), new T.MeshStandardMaterial({ map: tex, roughness: 0.8 }), clay(c)];
      sc.add(mesh(new T.BoxGeometry(2.2, 0.8, 2.0), poleMat(C.orange, nTex), 0, CY + 1.5, 0));
      sc.add(mesh(new T.BoxGeometry(2.2, 0.8, 2.0), poleMat(C.blue, sTex), 0, CY - 1.5, 0));
      sc.add(box(2.2, 3.8, 0.5, C.grey, 0, CY, -1.25));
      // field lines from N to S. Three sets, one per magnet strength (6, 12 or 18 lines):
      // a stronger magnet is drawn with more lines. A line lights up while it passes through the coil.
      S.matOff = clay(0xA9B0B6, { roughness: 0.6 });
      S.matOn = glow(C.blue, 0.9);
      S.lines = [];
      const COLS = { 1: [0], 2: [-0.3, 0.3], 3: [-0.45, 0, 0.45] }, ROWS = [-0.36, -0.22, -0.08, 0.08, 0.22, 0.36];
      for (const level of [1, 2, 3]) for (const x of COLS[level]) for (const z of ROWS) {
        const rod = cyl(0.016, 2.2, S.matOff, 0, 0, 0, 6), tip = mesh(new T.ConeGeometry(0.06, 0.16, 8), S.matOff, 0, -0.55, 0);
        tip.rotation.x = Math.PI;
        rod.castShadow = tip.castShadow = false;
        const g = group(rod, tip); g.position.set(x, CY, z); sc.add(g);
        S.lines.push({ g, rod, tip, z, level, lit: false });
      }
      // the coil on a shaft along x, with a see-through «window» (the area the lines can cross)
      S.coilGroup = new T.Group(); S.coilGroup.position.set(0, CY, 0); sc.add(S.coilGroup);
      S.loops = [];
      const cu = clay(0xD08A4A, { metalness: 0.5, roughness: 0.35, emissive: 0x3A1A00 });
      for (let n = 0; n < 3; n++) {
        const w = 1.5 - n * 0.12, h = 1.1 - n * 0.12, r = 0.05;
        const g = group(mesh(new T.BoxGeometry(w, r * 2, r * 2), cu, 0, h / 2, 0), mesh(new T.BoxGeometry(w, r * 2, r * 2), cu, 0, -h / 2, 0), mesh(new T.BoxGeometry(r * 2, h, r * 2), cu, -w / 2, 0, 0), mesh(new T.BoxGeometry(r * 2, h, r * 2), cu, w / 2, 0, 0));
        g.position.x = n * 0.04; S.coilGroup.add(g); S.loops.push(g);
      }
      S.window = mesh(new T.PlaneGeometry(1.36, 0.96), glass(C.peach, 0.42));
      S.coilGroup.add(S.window);
      const shaft = cyl(0.06, 7.2, C.steel, -1.5, CY, 0, 12); shaft.rotation.z = Math.PI / 2; sc.add(shaft); S.shaft = shaft;
      // slip rings and brushes
      for (const x of [1.3, 1.6]) { const r = mesh(new T.TorusGeometry(0.16, 0.05, 8, 24), cu, x, CY, 0); r.rotation.y = Math.PI / 2; sc.add(r); }
      sc.add(box(0.12, 0.5, 0.12, C.coal, 1.3, CY - 0.42, 0), box(0.12, 0.5, 0.12, C.coal, 1.6, CY - 0.42, 0));
      // turbine wheel with blades, and the jet that turns it (from build 5)
      S.turb = new T.Group(); S.turb.position.set(-4.4, CY, 0); sc.add(S.turb);
      S.turb.add(mesh(new T.CylinderGeometry(0.35, 0.35, 0.4, 20), clay(C.navy), 0, 0, 0)); S.turb.children[0].rotation.z = Math.PI / 2;
      for (let b = 0; b < 12; b++) { const bl = box(0.32, 1.1, 0.12, C.blue, 0, 0, 0); bl.position.set(0, Math.cos(b * Math.PI / 6) * 0.8, Math.sin(b * Math.PI / 6) * 0.8); bl.rotation.x = b * Math.PI / 6; bl.rotation.y = 0.5; S.turb.add(bl); }
      sc.add(tube([[-4.4, CY + 3.4, 1.6], [-4.4, CY + 2.6, 1.4], [-4.4, CY + 1.6, 1.0]], 0.16, C.grey));
      S.jet = swarm(sc, 50, 0xE8F2FA, 0.07, { transparent: true, opacity: 0.85 });
      S.seeds = Array.from({ length: 60 }, () => [rnd(), rnd(), rnd()]);
      // wires to a lamp, and the current as dots that go back and forth
      const wireA = [[1.3, CY - 0.7, 0.05], [1.3, 0.1, 0.4], [3.5, 0.1, 0.4], [4.6, 0.1, 0.4], [4.6, 1.1, 0.12]];
      const wireB = [[1.6, CY - 0.7, -0.05], [1.6, 0.1, -0.4], [3.5, 0.1, -0.4], [4.9, 0.1, -0.4], [4.9, 1.1, -0.12]];
      S.wires = [wireA, wireB].map(w => { sc.add(tube(w, 0.035, C.coal)); return new T.CatmullRomCurve3(w.map(p => new T.Vector3(...p))); });
      S.dots = swarm(sc, 36, 0xFFE08A, 0.055, { emissive: 0xFFC040, emissiveIntensity: 1.2 });
      sc.add(cyl(0.35, 0.3, C.navy, 4.75, 0.15, 0, 20), cyl(0.06, 1.0, C.steel, 4.75, 0.7, 0, 8));
      S.bulb = mesh(new T.SphereGeometry(0.42, 24, 18), new T.MeshStandardMaterial({ color: 0xFFF6E0, emissive: 0xFFC860, emissiveIntensity: 0, transparent: true, opacity: 0.9, roughness: 0.2 }), 4.75, 1.55, 0);
      sc.add(S.bulb);
      S.lampLight = new T.PointLight(0xFFC860, 0, 7, 1.6); S.lampLight.position.set(4.75, 1.6, 0.6); sc.add(S.lampLight);
      // a small town that lights up (last build)
      S.windows = [];
      for (let i = 0; i < 6; i++) {
        const x = 7.5 + (i % 3) * 2.2, z = -1.4 + Math.floor(i / 3) * 2.6;
        sc.add(box(1.4, 1.1, 1.2, C.cream, x, 0.55, z), E.H.telhado(1.7, 0.75, 1.4, MAT.telhado, x, 1.1, z));
        const w = mesh(new T.PlaneGeometry(0.4, 0.4), new T.MeshStandardMaterial({ color: 0x3B434A, emissive: 0xFFC860, emissiveIntensity: 0 }), x, 0.6, z + 0.61); sc.add(w); S.windows.push(w);
      }
      sc.add(tube([[4.9, 0.1, -0.4], [6.2, 0.1, -0.4], [6.4, 1.6, 0], [12.4, 1.6, 0]], 0.03, C.coal));
      for (const x of [6.4, 9.4, 12.4]) sc.add(cyl(0.05, 1.6, 0xA88460, x, 0.8, 0, 8));
      S.angle = 0; S.omega = 0; S.rate = 0; S.Vabs = 0; S.Vnow = 0; S.hist = []; S.clock = 0; S.manual = true;
      // the board next to the picture: traces of the oscilloscope and live numbers
      S.ui = {
        phi: S.el.querySelector('.ig-phi-l'), v: S.el.querySelector('.ig-v-l'),
        phiDot: S.el.querySelector('.ig-phi-p'), vDot: S.el.querySelector('.ig-v-p'),
        out: {},
      };
      S.el.querySelectorAll('[data-ind]').forEach(n => { (S.ui.out[n.dataset.ind] = S.ui.out[n.dataset.ind] || []).push(n); });
      S.label('Polo norte', 'i3d-nota', [1.4, CY + 1.9, 0.9], 0, st => st <= 1);
      S.label('Polo sul', 'i3d-nota', [1.4, CY - 1.95, 0.9], 0, st => st <= 1);
      S.label('<span class="v c3">B</span> linhas do campo magnético', 'i3d-nota i3d-forte', [-0.75, CY + 0.8, 0.5], 0, st => st === 0);
      S.label('Bobina: uma volta de fio de cobre', 'i3d-nota', [0.3, CY - 0.8, 0.9], 0, st => st === 0);
      S.label('<span class="v c5">A</span> a «janela» da bobina', 'i3d-nota i3d-forte', [0.2, CY - 0.75, 0.9], 0, st => st === 1);
      S.label('Lâmpada', 'i3d-nota', [4.75, 2.15, 0], 0, st => st >= 2 && st <= 6);
      S.label('Corrente elétrica', 'i3d-nota', [3.0, 0.35, 0.7], 0, st => st >= 3 && st <= 6);
      S.label('Turbina', 'i3d-nota i3d-forte', [-4.4, CY + 1.4, 0.4], 0, st => st >= 5 && st <= 6);
      S.label('A cidade iluminada', 'i3d-nota i3d-forte', [9.7, 2.3, 0], 0, st => st >= 7);
    },
    controls: [
      { type: 'slider', key: 'iman', label: 'Força do íman', min: 1, max: 3, step: 1, value: 3, from: 0, fmt: v => ['', 'fraco', 'médio', 'forte'][v] },
      { type: 'slider', key: 'angulo', label: 'Roda a bobina', min: 0, max: 360, step: 2, value: 90, from: 1, to: 4, fmt: v => v + '°' },
      { type: 'slider', key: 'espiras', label: 'Voltas de fio', min: 1, max: 3, step: 1, value: 1, from: 4, fmt: v => v + (v === 1 ? ' volta' : ' voltas') },
      { type: 'slider', key: 'voltas', label: 'Rapidez da turbina', min: 0, max: 2, step: 0.25, value: 1, from: 5, fmt: v => String(v).replace('.', ',') + (v === 1 ? ' volta por segundo' : ' voltas por segundo') },
    ],
    cam(step) {
      if (step <= 1) return { box: [-1.5, 0.2, -1.3, 1.7, 3.8, 1.2], dir: [0.55, 0.5, 1] };
      if (step <= 4) return { box: [-1.6, 0, -1.4, 5.4, 3.9, 1.4], dir: [0.3, 0.45, 1] };
      if (step <= 6) return { box: [-5.6, 0, -1.5, 5.4, 4.6, 1.6], dir: [0.2, 0.4, 1] };
      return { box: [-5.6, 0, -2.4, 12.6, 4.6, 2.2], dir: [0.15, 0.55, 1] };
    },
    frame(S, dt, t, step) {
      const TAU = 2 * Math.PI;
      const B = S.user.iman ?? 3;                                  // 1, 2 or 3: six lines each
      const N = step >= 4 ? (S.user.espiras ?? 1) : 1;
      const manual = step <= 4;
      if (manual !== S.manual) { S.manual = manual; S.angle = ((S.angle % TAU) + TAU) % TAU; S.omega = 0; }
      const before = S.angle;
      if (manual) {
        // the coil follows the slider (edge-on in build 0), never faster than a hand could turn it
        const goal = step === 0 ? 0 : (S.user.angulo ?? 90) * Math.PI / 180;
        S.angle = toward(S.angle, goal, step === 1 && S.stepTime < 1.5 ? 1.6 : 10, dt);
      } else {
        S.omega = ease(S.omega, (S.user.voltas ?? 1) * TAU, dt, 1.6);
        S.angle += S.omega * dt;
      }
      const rate = dt > 0 ? (S.angle - before) / dt : 0;           // radians per second, right now
      S.coilGroup.rotation.x = S.angle;
      S.shaft.rotation.x = S.angle;
      S.turb.rotation.x = S.angle;
      S.loops.forEach((l, i) => { l.visible = i < N; });
      // flux: the coil's window, seen by the lines, is as wide as |sin(angle)|
      const s = Math.sin(S.angle), half = 0.45 * Math.abs(s);
      let count = 0;
      for (const ln of S.lines) {
        const shown = ln.level === B;
        ln.g.visible = shown;
        const lit = shown && step >= 1 && Math.abs(ln.z) < half;
        if (lit) count++;
        if (lit !== ln.lit) { ln.lit = lit; ln.rod.material = ln.tip.material = lit ? S.matOn : S.matOff; ln.g.scale.set(lit ? 2 : 1, 1, lit ? 2 : 1); }
      }
      S.window.material.opacity = step >= 1 ? 0.42 : 0.18;
      // voltage = turns × how fast the flux changes; 1 = the most this machine gives (3 turns, strong magnet, 2 turns per second)
      const fluxRate = 6 * B * Math.cos(S.angle) * rate;          // lines per second (signed)
      const V = (N / 3) * (B / 3) * Math.cos(S.angle) * rate / (2 * TAU);
      S.rate = ease(S.rate, Math.abs(fluxRate), dt, 6);
      S.Vabs = ease(S.Vabs, Math.abs(V), dt, 7);
      S.Vnow = manual ? ease(S.Vnow, V, dt, 14) : V; S.count = count; S.N = N; S.B = B;
      const on = step >= 2 ? 1 : 0;
      const bright = on * 1.6 * (1 - Math.exp(-9 * S.Vabs));       // the lamp answers even to a slow hand
      S.bulb.material.emissiveIntensity = bright * 2.2;
      S.lampLight.intensity = bright * 6;
      S.windows.forEach(w => { w.material.emissiveIntensity = step >= 7 ? bright * 1.6 : 0; });
      // jet of water or steam on the blades
      for (let i = 0; i < S.jet.n; i++) {
        const sd = S.seeds[i], ph = (t * 1.6 + sd[0]) % 1;
        if (step < 5) { S.jet.hide(i); continue; }
        const y = 1.8 + 1.6 - ph * 2.6, z = 1.0 - ph * 1.1 + (sd[1] - 0.5) * 0.15;
        S.jet.set(i, -4.4 + (sd[2] - 0.5) * 0.25, y, z, 1 - ph * 0.4);
      }
      S.jet.done();
      // the current: the charge that has passed is proportional to the change of flux, so the dots follow sin(angle)
      const swing = s * 0.05 * (B / 3) * (0.6 + 0.4 * N / 3);
      for (let i = 0; i < S.dots.n; i++) {
        if (step < 3) { S.dots.hide(i); continue; }
        const w = S.wires[i % 2], u = clamp(((Math.floor(i / 2) + 0.5) / (S.dots.n / 2)) + (i % 2 ? -swing : swing), 0, 1);
        const p = w.getPoint(u);
        S.dots.set(i, p.x, p.y, p.z, 1);
      }
      S.dots.done();
      // the oscilloscope: flux (as a share of the strongest magnet's) and voltage, over the last 5 seconds
      S.clock += dt;
      S.hist.push({ t: S.clock, phi: step >= 1 ? s * B / 3 : 0, v: clamp(S.Vnow, -1.05, 1.05) });
      while (S.hist.length && S.clock - S.hist[0].t > 5) S.hist.shift();
      const ui = S.ui;
      if (ui.phi) {
        const xOf = q => 16 + (1 - (S.clock - q.t) / 5) * 520;
        let a = '', b = '';
        for (const q of S.hist) { const x = xOf(q).toFixed(1); a += x + ',' + (60 - q.phi * 24).toFixed(1) + ' '; b += x + ',' + (154 - q.v * 42).toFixed(1) + ' '; }
        ui.phi.setAttribute('points', a); ui.v.setAttribute('points', b);
        const last = S.hist[S.hist.length - 1];
        ui.phiDot.setAttribute('cy', (60 - last.phi * 24).toFixed(1)); ui.vDot.setAttribute('cy', (154 - last.v * 42).toFixed(1));
      }
      if (!manual && S.omega > 2 && Math.floor(t * 1.2) !== S.lastHum) { S.lastHum = Math.floor(t * 1.2); SOM.play('zumbido'); }
      if (on && S.Vabs > 0.02 && !S.wasLit && S.clock - (S.lastLuz || -9) > 2) { S.lastLuz = S.clock; SOM.play('luz'); }
      S.wasLit = on && S.Vabs > 0.01;
    },
    onStep(S, step, prev) { if (step === 7 && prev < 7) SOM.play('sobe'); },
    readout(S, step) {
      // numbers on the board (four times a second)
      const pt = (v, d = 0) => v.toFixed(d).replace('.', ',');
      const w = S.user.voltas ?? 1;
      const vals = {
        total: String(6 * S.B),
        linhas: S.count + ' de ' + 6 * S.B,
        taxa: pt(S.rate < 0.5 ? 0 : S.rate),
        tensao: Math.round(clamp(S.Vabs) * 100) + ' %',
        N: S.N + (S.N === 1 ? ' volta' : ' voltas'),
        Nfrase: ['', 'a tensão de uma volta só', 'o dobro da tensão de uma volta', 'o triplo da tensão de uma volta'][S.N],
        B: ['', 'fraco', 'médio', 'forte'][S.B],
        w: pt(w, w % 1 ? 2 : 0) + (w === 1 ? ' volta por segundo' : ' voltas por segundo'),
        max: Math.round((S.N / 3) * (S.B / 3) * (w / 2) * 100) + ' %',
      };
      for (const k in vals) (S.ui.out[k] || []).forEach(n => { if (n.textContent !== vals[k]) n.textContent = vals[k]; });
      return '';
    },
  };

  /* ---------- 4. The cotton mill, by day and by night ---------- */
  SCENES['s-ci-fabrica'] = {
    bg: 'fabrica',
    build(S) {
      const sc = S.scene;
      const L = lights(sc, 18); S.L = L;
      S.sky = new T.Color(0xB4BEDA);         // night: a soft lilac blue, never dark
      // canal (the coal arrives by boat)
      sc.add(mesh(new T.BoxGeometry(46, 0.05, 1.7), clay(C.water, { roughness: 0.12, clearcoat: 1 }), 1, 0.0, 4.5), box(46, 0.12, 0.16, MAT.pedra, 1, 0.05, 3.6), box(46, 0.12, 0.16, MAT.pedra, 1, 0.05, 5.4));
      const barge = group(box(2.6, 0.35, 1.0, 0xB08A64, 0, 0.2, 0));
      for (let i = 0; i < 6; i++) barge.add(mesh(new T.IcosahedronGeometry(0.2, 0), clay(C.coal, { flatShading: true }), -0.9 + i * 0.36, 0.48, (i % 2) * 0.2 - 0.1));
      barge.position.set(-6.5, 0, 4.4); sc.add(barge);
      const FL = [0.2, 1.7, 3.2], X0 = -3, X1 = 7;
      S.FL = FL;
      // the mill: back wall with windows, side walls, floors, iron columns, roof
      sc.add(box(X1 - X0, 4.7, 0.25, C.brick, (X0 + X1) / 2, 2.35, -1.6));
      sc.add(box(0.25, 4.7, 1.7, C.brick, X1 + 0.12, 2.35, -0.75), box(0.25, 4.7, 0.5, C.brick, X1 + 0.12, 2.35, 1.35));
      S.winMat = new T.MeshStandardMaterial({ color: 0x8FA7B8, emissive: 0xFFC060, emissiveIntensity: 0, roughness: 0.4 });
      for (const y of FL) for (let x = X0 + 0.7; x < X1; x += 1.3) sc.add(mesh(new T.PlaneGeometry(0.6, 0.8), S.winMat, x, y + 0.75, -1.46));
      for (const y of FL) sc.add(box(X1 - X0, 0.12, 3.2, 0xE6D8BF, (X0 + X1) / 2, y - 0.06, 0));
      sc.add(box(X1 - X0 + 0.3, 0.2, 3.4, C.navy, (X0 + X1) / 2, 4.75, 0));
      for (const y of FL) for (let x = X0 + 1.25; x < X1; x += 2.5) sc.add(cyl(0.05, 1.38, C.iron, x, y + 0.69, 1.45, 8));
      // external stair on the right
      for (let f = 0; f < 2; f++) {
        const a = new T.Vector3(X1 + 0.75, FL[f], 1.2), b = new T.Vector3(X1 + 0.75, FL[f + 1], -0.9);
        const st = box(0.7, 0.08, 1, C.iron, 0, 0, 0); rodBetween(st, a, b); st.scale.set(1, a.distanceTo(b), 1); sc.add(st);
      }
      // the engine house (steam engine, boiler, coal) on the left
      S.engine = new T.Group(); sc.add(S.engine);
      sc.add(box(2.4, 3.6, 0.25, C.brickD, X0 - 1.2, 1.8, -1.6), box(0.25, 3.6, 3.2, C.brickD, X0 - 2.4, 1.8, 0), box(2.7, 0.2, 3.4, C.navy, X0 - 1.2, 3.7, 0));
      const boiler = cyl(0.55, 1.8, C.iron, X0 - 1.6, 0.75, -0.6, 24); boiler.rotation.x = Math.PI / 2; S.engine.add(boiler);
      S.boilerFire = mesh(new T.SphereGeometry(0.25, 12, 10), glow(0xFF7A2A, 1.2), X0 - 1.6, 0.45, 0.35); S.engine.add(S.boilerFire);
      S.flywheel = group(mesh(new T.TorusGeometry(0.85, 0.09, 10, 32), clay(C.iron, { metalness: 0.4 })));
      for (let k = 0; k < 4; k++) { const s = box(0.06, 1.7, 0.06, C.iron); s.rotation.z = k * Math.PI / 4; S.flywheel.add(s); }
      S.flywheel.position.set(X0 - 0.75, 1.3, 0.6); S.engine.add(S.flywheel);
      S.engine.add(box(0.4, 1.0, 0.5, C.iron, X0 - 0.75, 0.5, 0.6));
      S.coalHeap = new T.Group();
      for (let i = 0; i < 16; i++) S.coalHeap.add(mesh(new T.IcosahedronGeometry(0.2 + rnd() * 0.1, 0), clay(C.coal, { flatShading: true }), -6.6 + rnd() * 1.6, 0.15 + (i > 9 ? 0.25 : 0), 2.2 + rnd() * 1.2));
      S.engine.add(S.coalHeap);
      const chim = mesh(new T.CylinderGeometry(0.3, 0.45, 7.5, 20), clay(C.brick), X0 - 2.0, 3.75, -1.0); sc.add(chim);
      S.smoke = swarm(sc, 40, 0x8A9096, 0.25, { transparent: true, opacity: 0.5, depthWrite: false });
      // vertical and horizontal line shafts
      S.shafts = [];
      for (const y of FL) { const s = cyl(0.05, X1 - X0, C.steel, (X0 + X1) / 2, y + 1.22, -0.6, 8); s.rotation.z = Math.PI / 2; sc.add(s); S.shafts.push(s); }
      sc.add(cyl(0.06, 4.5, C.steel, X0 + 0.1, 2.25, -0.6, 8));
      // machines: five per floor, each with a spinning roller and a belt from the shaft
      S.machines = [];
      const addMachine = (x, f, extra) => {
        const y = FL[f];
        const f0 = P.fiar(), roll = f0.userData.rolo; f0.scale.set(1, 0.78, 1);
        const g = group(f0);
        const belt = unitRod(0.02, C.navy); g.add(belt);
        rodBetween(belt, new T.Vector3(0.45, 0.6, -0.05), new T.Vector3(0.45, 1.22, -0.6 + 0.3)); belt.position.z -= 0.25;
        g.position.set(x, y, -0.35); sc.add(g);
        const m = { g, roll, x, f, y, extra, speed: 0, slow: 0 };
        S.machines.push(m); return m;
      };
      for (let f = 0; f < 3; f++) for (let i = 0; i < 5; i++) addMachine(X0 + 1 + i * 2, f, false);
      // extra machines where the steam engine was (last build: electric motors)
      S.extraFloor = box(2.3, 0.12, 3.0, 0xE6D8BF, X0 - 1.2, FL[1] - 0.06, 0); S.extraFloor.scale.set(0.001, 1, 1); sc.add(S.extraFloor);
      for (const f of [0, 1]) for (const x of [X0 - 1.85, X0 - 0.55]) { const m = addMachine(x, f, true); m.g.scale.setScalar(0.001); }
      // workers: two shifts (day and night), one per machine
      const waypoints = (m) => {
        const y = m.y, SX = X1 + 0.75;
        const pts = [[9.4, 0.2, 2.2], [SX, 0.2, 2.0]];
        if (m.f === 0) pts.push([SX, 0.2, 0.9]);
        if (m.f >= 1) pts.push([SX, 0.2, 1.2], [SX, FL[1], -0.9]);
        if (m.f >= 2) pts.push([SX, FL[1], 1.2], [SX, FL[2], -0.9]);
        if (m.f >= 1) pts.push([SX, y, 0.9]);
        pts.push([X1 - 0.4, y, 0.9]);
        if (m.extra) pts.push([X0 + 0.3, y, 0.9]);
        pts.push([m.x, y, 0.9], [m.x, y, 0.45]);
        return pts.map(p => new T.Vector3(...p));
      };
      const KINDS = ['mulher', 'crianca', 'mulher', 'homem', 'crianca', 'mulher', 'homem', 'mulher', 'crianca', 'mulher', 'homem', 'mulher', 'crianca', 'mulher', 'homem', 'mulher', 'homem', 'crianca', 'mulher'];
      S.workers = [];
      for (const shift of ['dia', 'noite']) S.machines.forEach((m, i) => {
        const p = person(0.42, i + (shift === 'noite' ? 1 : 0), 'trabalha');
        const path = waypoints(m);
        const outside = new T.Vector3(10 + (i % 5) * 0.45 + (shift === 'noite' ? 2.5 : 0), 0.2, 1.4 + Math.floor(i / 5) * 0.5);
        path.unshift(outside);
        const lens = [0]; for (let k = 1; k < path.length; k++) lens.push(lens[k - 1] + path[k].distanceTo(path[k - 1]));
        p.position.copy(outside); sc.add(p);
        S.workers.push({ p, path, lens, len: lens[lens.length - 1], s: 0, goal: 0, wait: 0, shift, m, i, kind: KINDS[i % KINDS.length] });
      });
      const andar1 = k => S.workers.find(w => w.shift === 'dia' && w.m.f === 1 && w.kind === k);
      S.label('mulher', 'i3d-pessoa', andar1('mulher').p, 0.9, st => st === 5); S.label('criança', 'i3d-pessoa', andar1('crianca').p, 0.65, st => st === 5);
      // the overlooker (capataz) with a top hat, on the first floor
      S.boss = person(0.46); setKind(S.boss, 'capataz'); S.boss.position.set(13, 0.2, 2.5); sc.add(S.boss);
      S.bossX = 2;
      // clock on the roof (hands turn with the hour)
      const face = mesh(new T.CircleGeometry(0.55, 32), new T.MeshStandardMaterial({ color: C.cream, roughness: 0.7 }), 5.5, 5.55, 0.62);
      sc.add(box(1.4, 1.5, 1.1, C.brick, 5.5, 5.55, 0), face, mesh(new T.ConeGeometry(0.9, 0.6, 4), clay(C.navy), 5.5, 6.6, 0));
      sc.children[sc.children.length - 1].rotation.y = Math.PI / 4;
      for (let h = 0; h < 12; h++) sc.add(box(0.04, 0.1, 0.02, C.navy, 5.5 + Math.sin(h * Math.PI / 6) * 0.45, 5.55 + Math.cos(h * Math.PI / 6) * 0.45, 0.64));
      S.hHand = group(box(0.07, 0.3, 0.02, C.navy, 0, 0.15, 0)); S.hHand.position.set(5.5, 5.55, 0.66); sc.add(S.hHand);
      S.mHand = group(box(0.04, 0.45, 0.02, C.orange, 0, 0.22, 0)); S.mHand.position.set(5.5, 5.55, 0.67); sc.add(S.mHand);
      // lamps inside (gas, then electric)
      S.lamps = FL.map(y => { const l = new T.PointLight(0xFFB050, 0, 9, 1.4); l.position.set(2, y + 1.1, 0.6); sc.add(l); return l; });
      S.flames = [];
      for (const y of FL) for (let x = X0 + 1; x < X1; x += 2) { const fl = mesh(new T.SphereGeometry(0.07, 10, 8), glow(0xFFB050, 0)); fl.position.set(x, y + 1.15, 0.4); sc.add(fl); S.flames.push(fl); }
      S.hour = 8; S.prevInside = null;
      S.label('Casa da máquina a vapor', 'i3d-nota i3d-forte', [X0 - 1.2, 4.1, 0.6], 0, st => st === 0 || st === 1);
      S.label('Chaminé', 'i3d-nota', [X0 - 2.0, 7.7, -1.0], 0, st => st === 0);
      S.label('Canal: o carvão chega de barco', 'i3d-nota', [-6.5, 0.9, 4.4], 0, st => st === 0);
      S.label('Pisos de fiação', 'i3d-nota', [2, 4.5, 1.0], 0, st => st === 0);
      S.label('Veio: a máquina move todas as outras', 'i3d-nota', [3.0, FL[2] + 1.45, -0.4], 0, st => st === 1);
      S.label('Relógio e sino', 'i3d-nota i3d-forte', [5.5, 7.1, 0.6], 0, st => st === 2);
      S.bossLabel = S.label('Capataz', 'i3d-pessoa', S.boss, 0.85, st => st >= 2 && st <= 5);
      S.bubble = S.label('Mais depressa!', 'i3d-fala', [0, 0, 0], 0, st => st === 2);
      S.label('Iluminação a gás', 'i3d-nota i3d-forte', [-1, FL[2] + 1.5, 0.6], 0, st => st === 3);
      S.label('Mais máquinas no lugar da máquina a vapor', 'i3d-nota i3d-forte', [X0 - 0.6, 3.1, 1.0], 0, st => st >= 6);
    },
    controls: [
      { type: 'slider', key: 'hora', label: 'Hora do dia', min: 0, max: 23.5, step: 0.5, value: 22, from: 4, to: 4, fmt: v => String(Math.floor(v)).padStart(2, '0') + ':' + (v % 1 ? '30' : '00') },
    ],
    cam(step) {
      if (step === 0) return { box: [-7.6, 0, -1.8, 8.6, 7.6, 5.4], dir: [0.15, 0.4, 1] };
      if (step === 2) return { box: [-3.4, 0.2, -1.6, 7.6, 6.4, 1.6], dir: [0.1, 0.25, 1] };
      if (step === 5) return { box: [-2.8, 1.6, -1, 5.6, 3.3, 1.5], dir: [0.1, 0.2, 1] };
      if (step === 6) return { box: [-5.8, 0, -1.6, 8.6, 6.6, 2.4], dir: [0.12, 0.3, 1] };
      return { box: [-5.8, 0, -1.8, 13.2, 7.0, 3.2], dir: [0.12, 0.33, 1] };
    },
    frame(S, dt, t, step) {
      // the hour the scene shows: set by the build, or by the slider in build 4
      const HOURS = [8, 8, 9.5, 22, null, 10, 21];
      const goalH = step === 4 ? (S.user.hora ?? 22) : HOURS[Math.min(step, 6)];
      let dh = ((goalH - S.hour) % 24 + 24) % 24;            // always forwards, like a clock…
      if (step === 4 || dh > 12) dh = goalH - S.hour;        // …except when scrubbing or going back
      S.hour += Math.sign(dh) * Math.min(Math.abs(dh), dt * 6);
      S.hour = (S.hour + 24) % 24;
      const h = S.hour;
      S.hHand.rotation.z = -(h % 12) / 12 * Math.PI * 2;
      S.mHand.rotation.z = -(h % 1) * Math.PI * 2;
      const night = clamp(Math.max(smooth((h - 17.5) / 2), smooth((6.5 - h) / 1.5)));
      S.el.style.setProperty('--noite', night.toFixed(2));      // claro.css tints the sky behind the picture
      S.L.sun.intensity = 2.3 * (1 - night * 0.8); S.L.sun.color.setHex(0xfff0dc).lerp(S.sky, night);
      S.L.hemi.intensity = 0.45 + night * 0.25; S.L.hemi.color.setHex(0xffffff).lerp(S.sky, night);
      const electric = step >= 6;
      const lampsOn = step >= 3 ? night : 0;
      S.lamps.forEach(l => { l.intensity = lampsOn * 5; l.color.setHex(electric ? 0xFFF1D6 : 0xFFB050); });
      S.flames.forEach(fl => { fl.material.emissiveIntensity = lampsOn * 2; fl.material.emissive.setHex(electric ? 0xFFF6E0 : 0xFFB050); });
      S.winMat.emissiveIntensity = lampsOn * 0.9;
      S.winMat.emissive.setHex(electric ? 0xFFF1D6 : 0xFFC060);
      // which shift is inside
      const working = step >= 1;
      const dayShift = h >= 6 && h < 18;
      const inside = !working ? null : dayShift ? 'dia' : 'noite';
      if (inside !== S.prevInside) { if (S.prevInside !== null || inside) { SOM.play('sino'); SOM.play('passos', 400); } S.prevInside = inside; S.workers.forEach(w => { w.wait = (w.i % 19) * 0.06; }); }
      // the engine house is replaced by electric motors and machines in the last build
      const gone = electric ? 1 : 0;
      S.engineGone = ease(S.engineGone || 0, gone, dt, 2);
      S.engine.position.y = -4 * S.engineGone; S.engine.visible = S.engineGone < 0.98;
      S.extraFloor.scale.x = Math.max(0.001, S.engineGone);
      // machines turn when someone works at them
      S.machines.forEach((m, k) => {
        if (m.extra) m.g.scale.setScalar(Math.max(0.001, S.engineGone));
        const staffed = S.workers.some(w => w.m === m && w.s >= w.len - 0.01);
        m.speed = ease(m.speed, staffed ? (m.slow ? 0.25 : 1) : 0, dt, 2);
        m.roll.rotation.x += m.speed * dt * 14;
      });
      S.shafts.forEach(s => { s.rotation.x += (working ? 1 : 0) * dt * 6; });
      S.flywheel.rotation.z -= (working && !electric ? 1 : 0) * dt * 3;
      S.boilerFire.material.emissiveIntensity = working ? 1 + Math.sin(t * 9) * 0.3 : 0.2;
      // workers walk along their paths
      S.workers.forEach(w => {
        const wantIn = inside === w.shift && (!w.m.extra || electric);
        const goal = wantIn ? w.len : 0;
        if (w.wait > 0) { w.wait -= dt; return; }
        const prevS = w.s;
        w.s = toward(w.s, goal, 4, dt);
        let k = 1; while (k < w.lens.length - 1 && w.lens[k] < w.s) k++;
        const a = w.path[k - 1], b = w.path[k], u = (w.s - w.lens[k - 1]) / Math.max(1e-6, w.lens[k] - w.lens[k - 1]);
        w.p.position.lerpVectors(a, b, clamp(u));
        if (Math.abs(w.s - prevS) > 1e-4) w.p.position.y += Math.abs(Math.sin(t * 9 + w.i)) * 0.08;
        // walking: turned to where they go; at the machine: turned to it
        const walk = Math.abs(w.s - prevS) > 1e-4, way = w.s > prevS ? 1 : -1;
        const turn = walk && Math.hypot(b.x - a.x, b.z - a.z) > 0.01 ? Math.atan2(-(b.z - a.z) * way, (b.x - a.x) * way) : w.s > 0.05 ? Math.PI / 2 : Math.PI;
        if (walk || w.s > 0.05 || w.p.rotation.y === 0) w.p.rotation.y = turn;
        w.p.visible = step >= 1 || w.s > 0.05;
        setKind(w.p, step >= 5 ? w.kind : 'homem');
      });
      // the overlooker patrols the first floor; in build 2 a machine slows down and he goes to it
      const bossIn = step >= 2 && step <= 5;
      const f1 = S.FL[1];
      S.machines.forEach(m => { m.slow = 0; });
      let bx = 2 + Math.sin(t * 0.45) * 3.4, speech = false;
      const slowM = S.machines.find(m => m.f === 1 && !m.extra && Math.abs(m.x) < 0.01);
      if (step === 2) {
        const ph = t % 10;
        if (ph > 4 && ph < 8) { slowM.slow = ph < 6.5 ? 1 : 0; bx = slowM.x + 0.7; speech = ph > 5.2; }
      }
      S.bossX = ease(S.bossX, bx, dt, 1.6);
      S.boss.position.set(bossIn ? S.bossX : 11, bossIn ? f1 : 0.2, bossIn ? 0.95 : 2.5);
      S.boss.visible = bossIn; S.boss.rotation.y = -Math.PI / 2 + (speech ? 2.2 : 0);
      S.bubble.target = [S.bossX, f1 + 1.15, 1.0];
      S.bubble.el.style.visibility = speech ? 'visible' : 'hidden';
      // smoke while the steam engine works
      for (let i = 0; i < S.smoke.n; i++) {
        const ph = (t * 0.3 + i / S.smoke.n) % 1;
        if (!working || electric) { S.smoke.hide(i); continue; }
        S.smoke.set(i, -5 + ph * 2.5 + Math.sin(i) * 0.2, 7.6 + ph * 3, -1.0 + Math.cos(i * 1.3) * 0.3, 0.6 + ph * 1.8);
      }
      S.smoke.done();
      if (working && Math.floor(t / 1.4) !== S.lastClack) { S.lastClack = Math.floor(t / 1.4); SOM.play('maquinas'); }
      S.night = night; S.inside = inside;
    },
    onStep(S, step, prev) { if (step === 6 && prev < 6) SOM.play('luz'); },
    readout(S, step) {
      const h = S.hour, hh = String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.floor((h % 1) * 60)).padStart(2, '0');
      const who = S.inside === 'dia' ? 'turno de dia (6:00–18:00)' : S.inside === 'noite' ? 'turno da noite (18:00–6:00)' : 'ninguém a trabalhar';
      return `<span class="i3d-relogio"><b>${hh}</b> ${who}</span>` + (step >= 4 && step <= 4 ? '<span>Dois turnos de 12 horas: a fábrica nunca para.</span>' : '');
    },
  };

  /* ---------- 5. The industrial city: river, sewers, moths ---------- */
  SCENES['s-ci-cidade'] = {
    bg: 'cidade',
    build(S) {
      const sc = S.scene;
      const L = lights(sc, 14); S.L = L;
      S.fog = new T.FogExp2(0xCFCBC2, 0); sc.fog = S.fog;
      // the fields go on beyond the picture (claro.css fades its edges): no board, no border
      const field = (d, z) => { const m = mesh(new T.PlaneGeometry(70, d), MAT.relva.clone(), 0, 0, z); m.material.color.setHex(0xF3FBE9); m.material.map = m.material.map.clone(); m.material.map.repeat.set(24, d * 0.34); m.material.bumpMap = null; m.rotation.x = -Math.PI / 2; m.castShadow = false; sc.add(m); };
      field(30, -14.45); field(30, 17.45);
      // the river (its colour shows how dirty it is)
      S.river = mesh(new T.BoxGeometry(70, 0.08, 1.9), clay(C.water, { roughness: 0.12, clearcoat: 1 }), 0, -0.03, 1.5); sc.add(S.river);
      // embankments with the intercepting sewers (Bazalgette), raised in build 3
      S.embank = new T.Group();
      for (const z of [0.45, 2.55]) {
        S.embank.add(box(70, 0.45, 0.25, MAT.pedra, 0, 0.22, z));
        const sew = cyl(0.16, 70, glass(C.dirty, 0.6), 0, 0.22, z + (z < 1 ? -0.35 : 0.35), 14); sew.rotation.z = Math.PI / 2; S.embank.add(sew);
      }
      S.embank.position.y = -0.6; sc.add(S.embank);
      // houses on the north bank; more appear with the factories
      S.houses = [];
      const lar = P.funde(casa(0, 0, 0, 3.7)).geometry, lar2 = P.funde(casa(0, 0, 0.12, 3.4)).geometry, tijolo = P.funde(group(box(0.1, 0.1, 0.1, C.cream))).material;
      for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) {
        const x = -8.2 + c * 1.9 + (r % 2) * 0.6, z = -0.6 - r * 1.4;
        const late = r === 2 || c % 3 === 2;
        const g = group(mesh((r + c) % 2 ? lar : lar2, tijolo));
        g.position.set(x, 0, z); sc.add(g);
        S.houses.push({ g, late });
      }
      // factories with chimneys at the back
      S.factories = [];
      for (const [x, z] of [[-6, -5.2], [-0.5, -5.4], [5, -5.1]]) {
        const f = P.fabricaGrande(); f.scale.setScalar(0.78); f.position.x = -0.36; const g = group(f);
        g.position.set(x, 0, z); sc.add(g);
        S.factories.push(g);
      }
      S.smoke = swarm(sc, 60, 0x6E6E68, 0.35, { transparent: true, opacity: 0.45, depthWrite: false });
      // sewage pipes into the river, and the pump of Broad Street
      S.drains = [];
      for (let c = 0; c < 6; c++) { const x = -7.5 + c * 3; sc.add(box(0.12, 0.12, 0.5, C.iron, x, 0.12, 0.3)); S.drains.push(x); }
      S.sewage = swarm(sc, 60, C.dirty, 0.07);
      S.pump = group(cyl(0.12, 1.0, C.navy, 0, 0.5, 0, 18), cyl(0.18, 0.12, C.navy, 0, 1.05, 0, 18), (() => { const b = cyl(0.045, 0.3, C.navy, 0, 0.7, 0.18, 12); b.rotation.x = 1.2; return b; })(), cyl(0.13, 0.22, C.copper, 0, 0.11, 0.36, 18));
      S.handle = box(0.5, 0.05, 0.05, C.iron, 0.3, 0.85, 0); S.pump.add(S.handle);
      [[0.75, 0.5, 2.6, 'mulher'], [-0.75, 0.45, 0.5, 'homem'], [1.15, -0.1, Math.PI, 'crianca']].forEach(([x, z, a, k], i) => { const q = person(0.42, i); setKind(q, k); q.position.set(x, 0, z); q.rotation.y = a; S.pump.add(q); });
      S.pump.position.set(-2.6, 0, -1.25); sc.add(S.pump);
      S.ring = mesh(new T.TorusGeometry(0.45, 0.05, 8, 32), new T.MeshBasicMaterial({ color: 0xB3261E, transparent: true, opacity: 0 }), -2.6, 0.05, -1.25); S.ring.rotation.x = Math.PI / 2; sc.add(S.ring);
      S.stink = swarm(sc, 50, 0x7C8A3C, 0.08, { transparent: true, opacity: 0.6 });
      S.flow = swarm(sc, 40, C.dirty, 0.06);
      // trees on the south bank, with moths on the trunks
      S.trunks = []; S.moths = [];
      // bark, with the pale lichens that the soot will kill (the soot is a dark colour over this picture)
      const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g2 = cv.getContext('2d'); g2.fillStyle = '#c9c1ad'; g2.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 240; i++) { g2.fillStyle = ['#b0a68f', '#bdb39c', '#9f957f'][i % 3]; g2.globalAlpha = 0.5; g2.fillRect(rnd() * 512, rnd() * 512, 3 + rnd() * 5, 40 + rnd() * 110); }
      for (let i = 0; i < 90; i++) { g2.fillStyle = ['#e9ead9', '#dfe5cf', '#f1efe2'][i % 3]; g2.globalAlpha = 0.85; g2.beginPath(); g2.ellipse(rnd() * 512, rnd() * 512, 12 + rnd() * 26, 9 + rnd() * 20, rnd() * 3, 0, 7); g2.fill(); }
      const barkTex = new T.CanvasTexture(cv); barkTex.colorSpace = T.SRGBColorSpace; barkTex.wrapS = T.RepeatWrapping; barkTex.anisotropy = 4;
      const wing = new T.Shape();                              // a moth seen from above: wings open, head at the top
      wing.moveTo(0, 0.065); wing.bezierCurveTo(-0.035, 0.075, -0.12, 0.045, -0.175, -0.055); wing.bezierCurveTo(-0.13, -0.085, -0.045, -0.075, 0, -0.05);
      wing.bezierCurveTo(0.045, -0.075, 0.13, -0.085, 0.175, -0.055); wing.bezierCurveTo(0.12, 0.045, 0.035, 0.075, 0, 0.065);
      const mothGeo = new T.ShapeGeometry(wing);
      for (let i = 0; i < 8; i++) {
        const x = -7.9 + i * 2.25, z = 5.0;
        const trunk = mesh(new T.CylinderGeometry(0.19, 0.25, 1.7, 26), new T.MeshStandardMaterial({ map: barkTex, roughness: 0.95, envMapIntensity: 0.5 }), x, 0.85, z); trunk.rotation.y = i * 1.3; sc.add(trunk);
        for (const [dx, dy, dz, r] of [[0, 2.15, 0, 0.62], [0.42, 1.95, 0.1, 0.42], [-0.42, 2.0, -0.05, 0.45], [0.1, 2.55, -0.1, 0.42]]) { const c = ball(r, r > 0.5 ? MAT.copa : MAT.copa2, x + dx, dy, z + dz, 20); sc.add(c); }
        S.trunks.push(trunk);
        for (let k = 0; k < 3; k++) {
          const m = mesh(mothGeo, new T.MeshStandardMaterial({ color: 0xE6E2D6, roughness: 0.8, side: T.DoubleSide }), x + (k - 1) * 0.08, 0.45 + k * 0.42, z + 0.262 - (0.45 + k * 0.42) * 0.036);
          m.rotation.z = (rnd() - 0.5) * 1.2; m.scale.setScalar(1.05); sc.add(m);
          S.moths.push({ m, r: rnd(), seen: 0 });
        }
      }
      // birds that circle over the trees
      S.birds = [];
      for (let i = 0; i < 3; i++) {
        const m = clay(0x7C8FA0), body = ball(0.15, m, 0, 0, 0, 18), beak = mesh(new T.ConeGeometry(0.035, 0.12, 10), clay(C.copper), 0, 0.05, 0.36), tail = box(0.12, 0.02, 0.22, m, 0, 0, -0.32);
        body.scale.set(0.8, 0.75, 1.5); beak.rotation.x = Math.PI / 2;
        const b = group(body, ball(0.1, m, 0, 0.05, 0.24, 14), beak, tail, ball(0.09, clay(C.apricot), 0, -0.05, 0.1, 12));
        b.userData.wings = [-1, 1].map(s => { const w = group(box(0.42, 0.02, 0.2, m, s * 0.25, 0, 0)); b.add(w); return w; });
        sc.add(b); S.birds.push(b);
      }
      S.dirt = 0; S.smokeLv = 0; S.soot = 0; S.dark = 0.02; S.sewer = 0; S.growth = 0;
      S.label('Rio', 'i3d-nota', [4.6, 0.05, 1.2], 0, st => st <= 1);
      S.label('Fábricas a carvão', 'i3d-nota i3d-forte', [-0.5, 5.0, -5.4], 0, st => st === 1);
      S.label('Esgotos despejados no rio', 'i3d-nota i3d-forte', [4.5, 0.8, 0.6], 0, st => st === 2);
      S.label('Bomba de água de Broad Street, 1854', 'i3d-nota i3d-forte', [-2.6, 1.6, -1.25], 0, st => st === 2);
      S.label('Esgotos novos ao longo das margens', 'i3d-nota i3d-forte', [2.2, 0.35, 0.15], 0, st => st === 3);
      S.label('Troncos com fuligem', 'i3d-nota', [1.1, 0.25, 5.3], 0, st => st === 4);
      S.label('Troncos limpos', 'i3d-nota', [1.1, 0.25, 5.3], 0, st => st === 5);
      S.label('Mariposas', 'i3d-nota i3d-forte', [-1.1, 0.95, 5.3], 0, st => st >= 4, { em: [0.05, 1.35, 5.3] });
      S.label('Pássaros', 'i3d-nota', S.birds[0], 0.4, st => st >= 4);
    },
    cam(step) {
      if (step === 2) return { box: [-6, 0, -2.2, 6, 1, 3], dir: [0.05, 1.6, 1] };
      if (step === 0) return { box: [-6.6, 0, -3.4, 6.6, 2.4, 5.4], dir: [0, 0.62, 1] };
      if (step >= 4) return { box: [-3.0, 0.1, 4.7, 1.2, 2.5, 5.4], dir: [0.0, 0.2, 1] };
      return { box: [-8.4, 0, -6, 8.4, 3, 5.6], dir: [0.0, 0.8, 1] };
    },
    frame(S, dt, t, step) {
      // levels that change with the builds (all reversible)
      S.growth = ease(S.growth, step >= 1 ? 1 : 0, dt, 1.5);
      S.smokeLv = ease(S.smokeLv, step >= 1 && step <= 4 ? 1 : 0, dt, 1);
      S.dirt = ease(S.dirt, step === 2 ? 1 : step === 3 ? 0.25 : step >= 4 ? 0.2 : 0, dt, step === 3 ? 0.5 : 1.2);
      S.sewer = ease(S.sewer, step >= 3 ? 1 : 0, dt, 1.2);
      S.soot = ease(S.soot, step === 4 ? 1 : 0, dt, step === 5 ? 0.6 : 0.9);
      S.dark = ease(S.dark, step === 4 ? 0.95 : 0.04, dt, 0.6);
      // houses and factories
      S.houses.forEach(hs => { const s = hs.late ? Math.max(0.001, S.growth) : 1; hs.g.scale.setScalar(s); hs.g.visible = s > 0.02; });
      S.factories.forEach(f => { f.scale.y = Math.max(0.001, S.growth); f.visible = S.growth > 0.02; });
      // the river: clean blue → brown
      S.river.material.color.setHex(C.water).lerp(new T.Color(C.dirty), S.dirt);
      S.embank.position.y = -0.6 + 0.6 * S.sewer;
      S.fog.density = 0.011 * S.smokeLv;
      S.L.sun.intensity = 2.3 - 0.8 * S.smokeLv;
      for (let i = 0; i < S.smoke.n; i++) {
        const f = S.factories[i % 3], ph = (t * 0.25 + i / S.smoke.n * 3) % 1;
        if (S.smokeLv < 0.05) { S.smoke.hide(i); continue; }
        S.smoke.set(i, f.position.x + 1.2 + ph * 2.5, 3.6 + ph * 2.5, f.position.z - 0.55 + Math.sin(i) * 0.3, (0.6 + ph * 1.5) * S.smokeLv);
      }
      S.smoke.done();
      // sewage straight into the river (build 2); after the sewers, it flows along the banks and away
      for (let i = 0; i < S.sewage.n; i++) {
        const x = S.drains[i % S.drains.length], ph = (t * 0.8 + i / S.sewage.n * 6) % 1;
        if (step !== 2) { S.sewage.hide(i); continue; }
        S.sewage.set(i, x + Math.sin(i) * 0.05, 0.12 - ph * 0.1, 0.55 + ph * 0.8, 1 - ph * 0.5);
      }
      S.sewage.done();
      for (let i = 0; i < S.flow.n; i++) {
        if (S.sewer < 0.5) { S.flow.hide(i); continue; }
        const ph = (t * 0.12 + i / S.flow.n) % 1, z = i % 2 ? 0.1 : 2.9;
        S.flow.set(i, -10 + ph * 20, 0.22 + 0.6 * S.sewer - 0.6, z, 1);
      }
      S.flow.done();
      // the Great Stink (start of build 3)
      if (step === 3 && S.stepTime < 3.5) {
        for (let i = 0; i < S.stink.n; i++) {
          const ph = (t * 0.5 + i / S.stink.n) % 1;
          S.stink.set(i, -9 + (i * 0.37 % 1) * 18 + Math.sin(t * 2 + i) * 0.2, 0.2 + ph * 2.2, 1.0 + (i * 0.61 % 1) * 1.0, 1 - ph);
        }
      } else for (let i = 0; i < S.stink.n; i++) S.stink.hide(i);
      S.stink.done();
      // the pump: a red ring in build 2, the handle taken off after a moment
      S.ring.material.opacity = step === 2 ? 0.5 + 0.4 * Math.sin(t * 4) : 0;
      S.handle.visible = !(step === 2 && S.stepTime > 2.5) && step < 3;
      // soot on the trunks; the dark moths survive and spread
      const bark = new T.Color(0xFFFFFF).lerp(new T.Color(0x4A4844), S.soot);
      S.trunks.forEach(tr => tr.material.color.copy(bark));
      const light = new T.Color(0xE6E2D6), darkC = new T.Color(0x2B2B2A);
      S.moths.forEach((mo, i) => {
        const isDark = mo.r < S.dark;
        mo.m.material.color.copy(isDark ? darkC : light);
        const contrast = isDark ? 1 - S.soot : S.soot;      // easy to see on this bark?
        mo.m.visible = !(step >= 4 && contrast > 0.6 && ((t + mo.r * 7) % 7) < 1.2);   // the birds catch the ones that stand out
      });
      S.birds.forEach((b, i) => {
        const a = t * (0.5 + i * 0.12) + i * 2.1;
        b.position.set(Math.cos(a) * (5 + i), 3.4 + Math.sin(a * 2) * 0.4, 4.0 + Math.sin(a) * 1.4);
        b.rotation.y = -a; b.userData.wings.forEach((w, k) => { w.rotation.z = (k ? 1 : -1) * Math.sin(t * 12 + i) * 0.6; });
        b.visible = step >= 4;
      });
      if (step >= 4 && Math.floor(t / 3) !== S.lastTweet) { S.lastTweet = Math.floor(t / 3); SOM.play('passaro'); }
    },
    onStep(S, step, prev) {
      if (step === 1 && prev < 1) SOM.play('obras');
      if (step === 2 && prev < 2) SOM.play('agua');
      if (step === 3 && prev < 3) SOM.play('obras', 1500);
    },
    readout(S, step) {
      if (step < 4) return '';
      const pct = Math.round(S.dark * 100);
      return `<span>Mariposas escuras nesta animação: <b>${pct} %</b></span>`;
    },
  };

  /* ======================================================================
     Engine: one renderer, one scene at a time
     ====================================================================== */
  // scenes of other files (percurso3d.js): functions (SCENES, tools) in window.INDUSTRIA3D_CENAS
  (window.INDUSTRIA3D_CENAS || []).forEach(add => add(SCENES, { T, E, lights, ease, clamp, smooth, SOM }));
  const states = new Map();         // slide id -> S (scene state, kept while the lesson is open)
  let current = null;               // { el, S }
  const look = new T.Vector3(), eye = new T.Vector3(), tmpV = new T.Vector3();
  let width = 1, height = 1, running = false, lastTime = 0;
  const probe = new T.PerspectiveCamera();

  function stepOf(el) { let k = 0; while (el.classList.contains('ge' + (k + 1))) k++; return k; }

  function makeState(el) {
    const cfg = SCENES[el.id];
    const S = { el, cfg, scene: new T.Scene(), labels: [], user: {}, step: -1, stepTime: 0 };
    (cfg.controls || []).forEach(c => { if (c.type === 'slider') S.user[c.key] = c.value; });
    /** Label over a thing or a point [x, y, z]. opt: seta: false (no arrow) · baixo: true (under its thing) · lado: 1 or -1 (to its right or left; perto: true, close to it)
        em: [x, y, z] (the label stands there, and its arrow goes to the thing). */
    S.label = (html, cls, target, dy, show, opt = {}) => {
      const item = { el: document.createElement('div'), target, dy, show, opt };
      item.seta = opt.seta !== false && !/i3d-(pessoa|fala)/.test(cls);
      if (item.seta) { item.line = document.createElementNS(NS, 'line'); item.line.setAttribute('marker-end', 'url(#i3d-ponta)'); }
      item.el.className = 'i3d-et ' + cls;
      item.el.innerHTML = html;
      S.labels.push(item);
      return item;
    };
    /** Arrow from the definition with data-def="name" (in the message) to the thing it defines. */
    S.links = [];
    S.liga = (name, target, show) => {
      const def = el.querySelector(`[data-def="${name}"]`), line = document.createElementNS(NS, 'path');
      line.setAttribute('class', 'def'); line.setAttribute('marker-end', 'url(#i3d-ponta-def)');
      if (def) S.links.push({ def, target, show, line });
    };
    cfg.build(S);
    return S;
  }

  /** Where to put the camera so that a box fills the picture, seen from `dir`. */
  function fitBox(b, dir) {
    const corners = [];
    for (const x of [b[0], b[3]]) for (const y of [b[1], b[4]]) for (const z of [b[2], b[5]]) corners.push(new T.Vector3(x, y, z));
    const at = new T.Vector3((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2);
    const d = new T.Vector3(...dir).normalize();
    const M = 0.92;
    const bounds = (from, target) => {
      probe.copy(camera); probe.position.copy(from); probe.lookAt(target); probe.updateMatrixWorld(); probe.updateProjectionMatrix();
      const r = { x0: 9, x1: -9, y0: 9, y1: -9 };
      for (const p of corners) { tmpV.copy(p).project(probe); r.x0 = Math.min(r.x0, tmpV.x); r.x1 = Math.max(r.x1, tmpV.x); r.y0 = Math.min(r.y0, tmpV.y); r.y1 = Math.max(r.y1, tmpV.y); }
      return r;
    };
    let dist = 20;
    for (let pass = 0; pass < 3; pass++) {
      let lo = 1, hi = 300;
      for (let k = 0; k < 28; k++) {
        const mid = (lo + hi) / 2, r = bounds(at.clone().addScaledVector(d, mid), at);
        if (r.x1 - r.x0 <= 2 * M && r.y1 - r.y0 <= 2 * M) hi = mid; else lo = mid;
      }
      dist = hi;
      const r = bounds(at.clone().addScaledVector(d, dist), at);
      const h = dist * Math.tan(T.MathUtils.degToRad(camera.fov / 2)), w = h * camera.aspect;
      const right = new T.Vector3().setFromMatrixColumn(probe.matrixWorld, 0), up = new T.Vector3().setFromMatrixColumn(probe.matrixWorld, 1);
      at.addScaledVector(right, (r.x0 + r.x1) / 2 * w).addScaledVector(up, (r.y0 + r.y1) / 2 * h);
    }
    return { at, from: at.clone().addScaledVector(d, dist) };
  }

  /** Make the picture as tall as the window allows, leaving room for what sits under it. */
  function fitHeight(el) {
    const palco = el.querySelector('.i3d-palco');
    if (!palco) return;
    const leg = el.querySelector('.i3d-leg');
    if (leg && !leg.dataset.medido && leg.offsetWidth) {         // the captions keep the height of the longest one
      let max = 0;
      for (const p of leg.children) { const d = p.style.display; p.style.display = 'block'; max = Math.max(max, p.offsetHeight); p.style.display = d; }
      leg.style.minHeight = max + 'px'; leg.dataset.medido = '1';
    }
    if (matchMedia('(max-width: 860px)').matches) { palco.style.height = ''; return; }
    let below = 0;
    // what sits under the picture: its own next siblings and, when the picture is inside a box
    // (a board, a column), what comes after each box. Columns side by side (.lado-a-lado) are
    // next to the picture, not under it.
    for (let node = palco; node && node !== el; node = node.parentElement) {
      if (node !== palco) below += parseFloat(getComputedStyle(node).paddingBottom) || 0;
      if (node.parentElement && node.parentElement.classList.contains('lado-a-lado')) continue;
      for (let n = node.nextElementSibling; n; n = n.nextElementSibling) {
        if (n.offsetParent === null || getComputedStyle(n).visibility === 'hidden') continue;   // builds not shown yet take no room
        below += n.offsetHeight + 8;
      }
    }
    const top = palco.getBoundingClientRect().top - (el.closest('.stage') || document.body).getBoundingClientRect().top;
    palco.style.height = Math.max(260, Math.min(780, window.innerHeight - top - below - 84)) + 'px';   // 84: room for the navigation pill
  }

  function resize() {
    if (!canvas.parentElement) return;
    width = canvas.clientWidth || 1; height = canvas.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (current) current.shot = fitBox(...shotArgs(current.S));
  }
  const shotArgs = S => { const c = S.cfg.cam(Math.max(0, S.step), S); return [c.box, c.dir]; };
  const corteDe = S => S.cfg.cam(Math.max(0, S.step), S).corte;      // another place: the camera jumps there instead of gliding
  const ro = new ResizeObserver(() => resize());

  function syncControls(S) {
    S.el.querySelectorAll('.i3d-ctl [data-from]').forEach(n => {
      const from = Number(n.dataset.from), to = n.dataset.to !== undefined ? Number(n.dataset.to) : 99;
      n.hidden = !(S.step >= from && S.step <= to);
    });
  }

  function frame(time) {
    if (!current || !current.el.classList.contains('current')) { running = false; return; }
    requestAnimationFrame(frame);
    const dt = Math.min((time - lastTime) / 1000 || 0.016, 0.05);
    lastTime = time;
    const t = time / 1000;
    const S = current.S;
    const step = stepOf(current.el);
    if (step !== S.step) {
      const prev = S.step;
      S.step = step; S.stepTime = 0;
      if (S.cfg.onStep && prev >= 0) S.cfg.onStep(S, step, prev);
      syncControls(S);
      fitHeight(current.el);
      resize();
      if (corteDe(S) !== S.corte) { S.corte = corteDe(S); look.copy(current.shot.at); eye.copy(current.shot.from); S.labels.forEach(l => { l.y = undefined; }); }
    }
    S.stepTime += dt;
    S.cfg.frame(S, dt, t, step);
    // camera: glide to the shot for this build, with a slow drift
    const shot = current.shot;
    const k = 1 - Math.exp(-dt * 2.2);
    look.lerp(shot.at, k);
    tmpV.copy(shot.from);
    const dist = shot.from.distanceTo(shot.at);
    tmpV.x += Math.sin(t / 4.2) * dist * 0.012; tmpV.y += Math.cos(t / 5.3) * dist * 0.008;
    eye.lerp(tmpV, k);
    camera.position.copy(eye); camera.lookAt(look);
    renderer.render(S.scene, camera);
    // labels: project each one, then push apart any that would overlap (and keep them inside the picture)
    const placed = [];
    for (const item of S.labels) {
      const show = item.show(step, S) && item.el.style.visibility !== 'hidden';
      let vis = false;
      if (show) {
        const tg = item.target;
        if (Array.isArray(tg)) tmpV.set(...tg); else { tg.getWorldPosition(tmpV); tmpV.y += item.dy; }
        tmpV.project(camera);
        vis = tmpV.z < 1 && Math.abs(tmpV.x) < 1.1 && Math.abs(tmpV.y) < 1.1;
      }
      item.el.classList.toggle('visivel', vis);
      if (item.line) item.line.style.opacity = 0;
      if (!vis) { item.y = undefined; continue; }
      const w = item.el.offsetWidth || 80, h = item.el.offsetHeight || 22;
      let cx = (tmpV.x + 1) / 2 * width, bottom = (1 - tmpV.y) / 2 * height;
      const ax = cx, ay = bottom, gap = item.seta ? Math.min(26, height * 0.05) : 0, side = item.opt.lado;
      if (item.opt.em) { tmpV.set(...item.opt.em).project(camera); cx = (tmpV.x + 1) / 2 * width; bottom = (1 - tmpV.y) / 2 * height; }
      else if (side) { cx += side * (w / 2 + (item.opt.perto ? Math.min(34, width * 0.035) : width * 0.12)); bottom += h / 2; } else bottom += item.opt.baixo ? h + gap : -gap;
      cx = Math.max(w / 2 + 4, Math.min(width - w / 2 - 4, cx));
      bottom = Math.max(h + 4, Math.min(height - 4, bottom));
      // try the natural place, then a little higher or lower, until it touches no label already placed
      const free = b => placed.every(o => b - h >= o.b + 3 || b <= o.b - o.h - 3 || cx + w / 2 <= o.x - o.w / 2 - 3 || cx - w / 2 >= o.x + o.w / 2 + 3);
      let best = bottom;
      if (!free(bottom)) {
        for (let k = 1; k < 40; k++) {
          const up = bottom - k * 6, down = bottom + k * 6;
          if (up - h >= 2 && free(up)) { best = up; break; }
          if (down <= height - 2 && free(down)) { best = down; break; }
        }
      }
      item.y = item.y === undefined ? best : item.y + (best - item.y) * 0.35;     // glide, do not jump
      placed.push({ x: cx, b: best, w, h });
      item.el.style.transform = `translate(-50%, -100%) translate(${cx.toFixed(1)}px, ${item.y.toFixed(1)}px)`;
      if (item.line) {                                     // from the edge of the label nearest to the thing
        const sx = clamp(ax, cx - w / 2, cx + w / 2), sy = clamp(ay, item.y - h, item.y);
        if (Math.hypot(ax - sx, ay - sy) > 12) { item.line.style.opacity = 1; for (const [k, v] of [['x1', sx], ['y1', sy], ['x2', ax], ['y2', ay]]) item.line.setAttribute(k, v.toFixed(1)); }
      }
    }
    // the arrows from the definitions in the message
    const box0 = canvas.getBoundingClientRect(), z = box0.width / width || 1;
    for (const l of S.links) {
      const q = l.def.getBoundingClientRect(), on = l.show(step, S) && q.width > 0 && getComputedStyle(l.def).opacity > 0.6 && width > 500;
      l.line.style.opacity = on ? 1 : 0;
      if (!on) continue;
      if (Array.isArray(l.target)) tmpV.set(...l.target); else l.target.getWorldPosition(tmpV);
      tmpV.project(camera);
      const x2 = (tmpV.x + 1) / 2 * width, y2 = (1 - tmpV.y) / 2 * height, L = (q.left - box0.left) / z, Rr = (q.right - box0.left) / z, Tt = (q.top - box0.top) / z, B = (q.bottom - box0.top) / z;
      const beside = Rr < 20, x1 = beside ? Rr : clamp(x2, L + 20, Rr - 20), y1 = beside ? (Tt + B) / 2 : B;
      l.line.setAttribute('d', beside ? `M${x1} ${y1} C${x1 + (x2 - x1) * 0.5} ${y1} ${x1 + (x2 - x1) * 0.6} ${y2} ${x2} ${y2}` : `M${x1} ${y1} L${x2} ${y2}`);
    }
    // readout under the picture (4 times a second is enough)
    if (S.cfg.readout && time - (S.lastRead || 0) > 250) {
      S.lastRead = time;
      const r = S.el.querySelector('.i3d-read');
      if (r) { const html = S.cfg.readout(S, step); if (html !== r._html) { r.innerHTML = html; r._html = html; r.hidden = !html; } }
    }
  }

  function enter(el) {
    if (!states.has(el.id)) states.set(el.id, makeState(el));
    const S = states.get(el.id);
    const palco = el.querySelector('.i3d-palco');
    current = { el, S, shot: null };
    layer.replaceChildren(...S.labels.map(l => l.el));
    arrows.replaceChildren(arrows.firstChild, ...S.labels.filter(l => l.line).map(l => l.line), ...S.links.map(l => l.line));
    palco.prepend(canvas, arrows, layer);
    S.step = -1;
    fitHeight(el);
    ro.disconnect(); ro.observe(palco);
    width = canvas.clientWidth || 1; height = canvas.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height; camera.updateProjectionMatrix();
    S.step = stepOf(el); S.stepTime = 0; S.corte = corteDe(S); S.idade = 0;
    syncControls(S);
    current.shot = fitBox(...shotArgs(S));
    look.copy(current.shot.at); eye.copy(current.shot.from);
    if (!running) { running = true; lastTime = performance.now(); requestAnimationFrame(frame); }
  }

  /* ---------- Controls under the picture; the sound button ---------- */
  slideEls.forEach(el => {
    const cfg = SCENES[el.id];
    if (!cfg) return;
    const palco = el.querySelector('.i3d-palco');
    const sb = document.createElement('button');
    sb.type = 'button'; sb.className = 'i3d-som';
    const paint = () => { sb.textContent = SOM.muted ? '🔇' : '🔊'; sb.setAttribute('aria-label', SOM.muted ? 'Ligar o som' : 'Desligar o som'); sb.title = sb.getAttribute('aria-label'); };
    sb.addEventListener('click', e => { e.stopPropagation(); SOM.toggle(); document.querySelectorAll('.i3d-som').forEach(x => x.dispatchEvent(new Event('pintar'))); });
    sb.addEventListener('pintar', paint);
    paint(); palco.append(sb);
    const ctl = el.querySelector('.i3d-ctl');
    if (ctl && cfg.controls) cfg.controls.forEach(def => {
      let node;
      if (def.type === 'slider') {
        node = document.createElement('label');
        node.className = 'i3d-rng';
        node.innerHTML = '<span></span><input type="range"><output></output>';
        node.firstChild.textContent = def.label;
        const inp = node.querySelector('input'), out = node.querySelector('output');
        inp.min = def.min; inp.max = def.max; inp.step = def.step; inp.value = def.value;
        out.textContent = def.fmt(def.value);
        inp.addEventListener('input', e => {
          e.stopPropagation();
          const S = states.get(el.id); if (!S) return;
          S.user[def.key] = Number(inp.value); out.textContent = def.fmt(Number(inp.value));
        });
        inp.addEventListener('keydown', e => e.stopPropagation());
        inp.addEventListener('change', () => inp.blur());
      } else {
        node = document.createElement('button');
        node.type = 'button'; node.className = 'btn ghost'; node.textContent = def.t;
        node.addEventListener('click', e => {
          e.stopPropagation();
          const S = states.get(el.id); if (!S) return;
          def.f(S); node.classList.toggle('sel');
        });
      }
      node.dataset.from = def.from;
      if (def.to !== undefined) node.dataset.to = def.to;
      ['touchstart', 'touchend', 'click'].forEach(ev => node.addEventListener(ev, e => e.stopPropagation(), { passive: true }));
      node.hidden = true;
      ctl.append(node);
    });
    new MutationObserver(() => {
      if (el.classList.contains('current') && (!current || current.el !== el || !running)) enter(el);
    }).observe(el, { attributes: true, attributeFilter: ['class'] });
    if (el.classList.contains('current')) enter(el);
  });
  window.addEventListener('resize', () => { if (current) { fitHeight(current.el); resize(); } });
})();
