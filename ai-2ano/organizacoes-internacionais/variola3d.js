/* ==========================================================================
   «A varíola»: the two 3D scenes of the extra block, for the theme
   «O papel das organizações internacionais» (Área de Integração, 11.º ano).

   Needs assets/vendor/three.min.js (three.js) and corpo-malha.js (the body). Loaded after app.js
   and filme.js.
   The third animation of the block, the eradication campaign, is NOT here: it is a
   chapter of the world board (mundo3d.js), because it happens on the map.

   Every slide with the class "v3d" is one scene. The scene is named in
       <div class="palco" data-cena="corpo"></div>
   and there are two:
     corpo    what the virus does inside one person, from the first breath to the scabs
     celula   what it does inside one cell: entry, its own enzymes, the factory, the copies

   HOW A SCENE IS WRITTEN (the same two sides as mundo3d.js, so either can change alone)
   1. The words are in index.html, inside the slide: one <div class="cena"> per build.
        <p class="fala">    the sentence of that moment (large, at the bottom)
        <p class="nota" data-em="ANCHOR" data-t="2">  a note INSIDE the picture: it
            appears 2 seconds after the build and a dotted line ties it to what it names.
            data-em is an anchor of the scene (the lists ANCORAS below: boca, garganta,
            ganglios, sangue, pele…) or a free corner (@esq, @dir, @centro).
            data-lado = cima | baixo | esq | dir, data-ate = last build it stays in.
        class="nota conceito" is a definition card, "nota aviso" something that goes wrong,
        "nota num" a large figure.
   2. What moves is in this file: each scene returns `passos` (how many builds), `camara(p)`
      (where the camera looks) and `anima(p, desde, t, dt)` (what the pieces do at build p,
      `desde` seconds after it started). Every build is drawn from the build number alone, so
      going back, or opening the slide from the sidebar, always shows the right picture.

   Biology: the steps and the days follow the sources in the teacher notes (key N). The sizes
   are not to scale: a virus particle is drawn about a hundred times too large beside the cell,
   and the cell about a thousand times too large beside the body, so that both can be seen.

   Code comments in English; everything students read is in European Portuguese.
   ========================================================================== */
(function variola3d() {
  "use strict";
  const slideEls = [...document.querySelectorAll(".slide.v3d")];
  if (!slideEls.length) return;
  const T = window.THREE;
  let renderer;
  try {
    if (!T) throw new Error("three.js is missing");
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  } catch (error) {
    slideEls.forEach((s) => { const p = s.querySelector(".palco"); if (p) p.classList.add("sem-3d"); });
    return;                                                    // the sentences still tell the story
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  const layer = document.createElement("div");                 // the notes, over the picture
  layer.className = "m-camada";
  const SVG = "http://www.w3.org/2000/svg";
  const wires = document.createElementNS(SVG, "svg");          // the dotted line from each note to what it names
  wires.setAttribute("class", "m-fios");
  layer.append(wires);

  /* ---------- Colours: the site's palette ---------- */
  const C = {
    pele: 0xd9a98a, tinta: 0x22384c, areia: 0xddd0b8, creme: 0xf7f1e4,
    laranja: 0xd98a63, alperce: 0xf0b489, azul: 0x86aed0, ceu: 0x86b9d6, ouro: 0xe6bb55,
    navy: 0x22384c, carvao: 0x9aa3aa, verde: 0x97bf92, vermelho: 0xd2695c, rosa: 0xe0a094,
    virus: 0xd9774f, adn: 0xe6b03c, enzima: 0x5f9fc4, nucleo: 0x86aed0, fabrica: 0xdc8178,
  };

  /* ---------- Small helpers ---------- */
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (v, target, dt, k = 3) => v + (target - v) * (1 - Math.exp(-dt * k));
  const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
  const clay = (color, extra) => new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.78, metalness: 0 }, extra));
  function put(m, x = 0, y = 0, z = 0) { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; }
  const ball = (r, mat, x, y, z, seg = 20) => put(new T.Mesh(new T.SphereGeometry(r, seg, Math.ceil(seg * 0.7)), mat), x, y, z);
  const box = (w, h, d, mat, x, y, z) => put(new T.Mesh(new T.BoxGeometry(w, h, d), mat), x, y, z);
  const cyl = (rTop, rBot, h, mat, x, y, z, seg = 20) => put(new T.Mesh(new T.CylinderGeometry(rTop, rBot, h, seg), mat), x, y, z);
  const group = (...kids) => { const g = new T.Group(); kids.forEach((k) => k && g.add(k)); return g; };
  const curve = (pts) => new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)));
  function tube(pts, r, mat, closed = false) {
    const c = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)), closed);
    const m = new T.Mesh(new T.TubeGeometry(c, Math.max(24, pts.length * 8), r, 10, closed), mat);
    m.castShadow = false; m.receiveShadow = false;
    m.userData.curva = c;
    return m;
  }
  /** The real body: Human Reference Atlas «Skin, Male», decoded from corpo-malha.js. */
  function malhaDoCorpo() {
    const d = window.CORPO_MALHA;
    if (!d) return null;
    const bytes = (b64) => { const bin = atob(b64), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; };
    const pos = new Float32Array(bytes(d.pos).buffer);
    const raw = bytes(d.idx).buffer;
    const idx = d.i32 ? new Uint32Array(raw) : new Uint16Array(raw);
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(pos, 3));
    g.setIndex(new T.BufferAttribute(idx, 1));
    g.computeVertexNormals();
    g.computeBoundingBox();
    return { geo: g, pos, altura: d.altura };
  }

  /** A shape turned on a lathe from a profile [[radius, y], …]: smooth, with no joins. */
  function perfil(pts, mat, segs = 28) {
    const g = new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(Math.max(r, 0.0001), y)), segs);
    g.computeVertexNormals();
    return put(new T.Mesh(g, mat));
  }
  /** A tapered limb segment from point a to point b. */
  function osso(a, b, rA, rB, mat, segs = 16) {
    const va = new T.Vector3(...a), vb = new T.Vector3(...b), d = new T.Vector3().subVectors(vb, va);
    const m = put(new T.Mesh(new T.CylinderGeometry(rB, rA, d.length(), segs, 1, true), mat));
    m.position.copy(va).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize());
    return m;
  }
  /** A helix, for a strand of DNA. */
  function helice(voltas, raio, altura, passoR, mat) {
    const pts = [];
    for (let i = 0; i <= voltas * 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      pts.push(new T.Vector3(Math.cos(a) * raio, (i / (voltas * 16)) * altura - altura / 2, Math.sin(a) * raio));
    }
    const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), voltas * 20, passoR, 7), mat);
    m.castShadow = false;
    return m;
  }

  /** A swarm of identical little things that travel along curves. */
  function enxame(scene, capacidade, geo, mat) {
    const im = new T.InstancedMesh(geo, mat, capacidade);
    im.instanceMatrix.setUsage(T.DynamicDrawUsage);
    im.frustumCulled = false; im.castShadow = false;
    scene.add(im);
    const d = new T.Object3D();
    return {
      im,
      /** fluxos: [{ curva, n, vel, fase, s, de, ate }] — only those with `on` true are drawn. */
      desenha(fluxos, t) {
        let k = 0;
        for (const f of fluxos) {
          if (!f.on) continue;
          for (let i = 0; i < f.n && k < capacidade; i++) {
            const u = (((t * f.vel + i / f.n + (f.fase || 0)) % 1) + 1) % 1;
            f.curva.getPointAt(f.unica ? clamp(t * f.vel + (f.fase || 0)) : u, d.position);
            d.rotation.set(t * 1.7 + i, t * 2.3 + i * 0.7, 0);
            const fade = f.unica ? 1 : Math.min(1, Math.min(u, 1 - u) * 14);
            d.scale.setScalar(Math.max(0.001, (f.s || 1) * fade));
            d.updateMatrix(); im.setMatrixAt(k++, d.matrix);
          }
        }
        for (let i = k; i < capacidade; i++) { d.position.set(0, -999, 0); d.scale.setScalar(0.0001); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }
        im.instanceMatrix.needsUpdate = true;
      },
    };
  }

  /** One virus particle: a brick with a dumbbell-shaped core, as variola really looks. */
  function virionGeo() { return new T.BoxGeometry(0.9, 0.62, 0.62); }
  function virion(escala = 1) {
    const casca = clay(C.virus, { roughness: 0.5, transparent: true, opacity: 0.42, depthWrite: false });
    const corpoV = put(new T.Mesh(virionGeo(), casca));
    const arestas = new T.LineSegments(new T.EdgesGeometry(virionGeo()), new T.LineBasicMaterial({ color: C.alperce, transparent: true, opacity: 0.9 }));
    const g = group(corpoV, arestas);
    g.userData.casca = casca; g.userData.arestas = arestas.material;
    // the core: two lobes and a waist (a dumbbell), the shape seen under the electron microscope
    const nucleoMat = clay(0x7a3410, { roughness: 0.6 });
    const core = group(ball(0.15, nucleoMat, -0.2, 0, 0), ball(0.15, nucleoMat, 0.2, 0, 0), cyl(0.07, 0.07, 0.4, nucleoMat, 0, 0, 0));
    core.children[2].rotation.z = Math.PI / 2;
    g.add(core); g.userData.core = core;
    // the two lateral bodies, one on each side of the core
    const lat = clay(C.alperce, { roughness: 0.6 });
    g.add(ball(0.11, lat, 0, 0, 0.19, 12), ball(0.11, lat, 0, 0, -0.19, 12));
    g.scale.setScalar(escala);
    return g;
  }

  /* ======================================================================
     SCENE 1 · «corpo»: the virus inside one person
     ====================================================================== */
  function cenaCorpo() {
    const scene = new T.Scene();
    scene.add(new T.HemisphereLight(0xffffff, 0xd9cdb8, 1.7));
    const sun = new T.DirectionalLight(0xfff0dc, 2.4);
    sun.position.set(-5, 9, 7); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536);
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 9, bottom: -3, near: 0.5, far: 30 });
    sun.shadow.bias = -0.0006; sun.shadow.radius = 4;
    scene.add(sun);
    // no board: the person stands on the page, which only receives the shadow
    const chao = put(new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ color: 0x4a4438, opacity: 0.2 })));
    chao.rotation.x = -Math.PI / 2; chao.castShadow = false;
    scene.add(chao);

    /* ---- the person: translucent, so what happens inside can be seen ---- */
    const peleMat = clay(C.pele, { transparent: true, opacity: 0.3, roughness: 0.6, depthWrite: false });
    const corpo = new T.Group();
    /* The body is the real thing: the Human Reference Atlas reference organ «Skin, Male», segmented
       from the Visible Human Male and simplified to about 11 000 triangles (see corpo-malha.js).
       It stands 5,84 units tall with the feet on y = 0, faces the camera, and holds its arms a little
       out from the sides, as anatomical references do. */
    const MALHA = malhaDoCorpo();
    if (MALHA) corpo.add(put(new T.Mesh(MALHA.geo, peleMat), 0, 0, 0));
    else corpo.add(perfil([[0.02, 0], [0.5, 0.2], [0.5, 4.3], [0.3, 4.7], [0.02, 5.84]], peleMat, 22));   // should not happen
    /** The reference body is a nude anatomical model, so every figure on this slide wears shorts.
        The legs separate at about y = 2.5, so the hem sits just below that. */
    function calcoes(mat) {
      const c = perfil([[0.58, 2.20], [0.70, 2.30], [0.77, 2.52], [0.79, 2.74], [0.77, 2.96], [0.70, 3.16], [0.56, 3.28]], mat, 26);
      c.scale.z = 0.63;
      return c;
    }
    corpo.add(calcoes(clay(0x5f7d95, { roughness: 0.8 })));
    scene.add(corpo);

    /* ---- what is inside ---- */
    const viaMat = clay(C.ceu, { transparent: true, opacity: 0.5, roughness: 0.5 });
    const via = tube([[0, 5.22, 0.3], [0, 5.06, 0.1], [0, 4.92, 0.02], [0, 4.6, 0.0], [0, 4.4, 0.0]], 0.07, viaMat);
    const pulmaoMat = clay(0x9fb9cc, { transparent: true, opacity: 0.45, roughness: 0.6 });
    const pulmoes = group();
    for (const s of [-1, 1]) {
      const p = ball(0.42, pulmaoMat, s * 0.3, 4.2, 0, 18); p.scale.set(0.8, 1.35, 0.6);
      pulmoes.add(p, tube([[0, 4.4, 0], [s * 0.16, 4.3, 0], [s * 0.28, 4.2, 0]], 0.042, viaMat));
    }
    scene.add(via, pulmoes);

    // the lining of the throat, where the virus first multiplies
    const mucosaMat = clay(C.rosa, { emissive: C.vermelho, emissiveIntensity: 0, roughness: 0.5 });
    const mucosa = cyl(0.1, 0.11, 0.46, mucosaMat, 0, 4.95, 0.03, 16);
    scene.add(mucosa);

    // lymph nodes: small beans in the neck and the armpits
    const gangMat = clay(C.verde, { emissive: C.verde, emissiveIntensity: 0, roughness: 0.55 });
    const ganglios = group();
    for (const [x, y, z] of [[-0.19, 5.08, 0.1], [0.19, 5.08, 0.1], [-0.22, 4.86, 0.08], [0.22, 4.86, 0.08], [-0.58, 4.5, 0.02], [0.58, 4.5, 0.02]]) {
      const n = ball(0.072, gangMat, x, y, z, 14); n.scale.set(1, 1.3, 1); ganglios.add(n);
    }
    scene.add(ganglios);

    // the spleen and the bone marrow: where it multiplies again, still in silence
    const orgaoMat = clay(0x8a5a6a, { emissive: 0x8a5a6a, emissiveIntensity: 0, roughness: 0.55 });
    const baco = ball(0.19, orgaoMat, -0.36, 3.78, 0, 14); baco.scale.set(1.3, 0.9, 0.7);
    const medula = group(cyl(0.06, 0.06, 1.15, orgaoMat, -0.3, 1.95, 0, 10), cyl(0.06, 0.06, 1.15, orgaoMat, 0.3, 1.95, 0, 10));
    scene.add(baco, medula);

    // the blood: a loop through the body, with the heart at its centre
    const sangueMat = clay(C.vermelho, { emissive: C.vermelho, emissiveIntensity: 0.25, transparent: true, opacity: 0.55, roughness: 0.5 });
    const volta = [[0.05, 4.12, 0.08], [0.4, 4.52, 0.05], [0.25, 5.12, 0.06], [-0.25, 5.12, 0.06], [-0.4, 4.52, 0.05], [-0.46, 3.7, 0.05], [-0.34, 2.9, 0.05], [-0.3, 1.6, 0.03], [0.3, 1.6, 0.03], [0.34, 2.9, 0.05], [0.46, 3.7, 0.05]];
    const sangue = tube(volta, 0.035, sangueMat, true);
    const coracao = ball(0.16, clay(C.vermelho, { roughness: 0.5 }), 0.05, 4.12, 0.08, 14);
    scene.add(sangue, coracao);

    /* ---- the spots on the skin ---- */
    const BORBULHAS = [];
    const spotMat = [clay(C.rosa, { roughness: 0.6 }), clay(C.vermelho, { roughness: 0.55 }), clay(0xf2e3c8, { roughness: 0.45 }), clay(0x6b4a33, { roughness: 0.8 })];
    /* Each spot sits on a real vertex of the body, on the side the camera sees, a hair above the skin.
       They come out in the order the rash really followed: the face, then the trunk, then the limbs. */
    (function semeia() {
      if (!MALHA) return;
      const pos = MALHA.pos, N = pos.length / 3, H = MALHA.altura;
      const candidatos = [];
      for (let i = 0; i < N; i++) {
        const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
        if (z < 0.02) continue;                                // only the front of the body is ever on screen
        const grupo = y > 0.86 * H ? 0 : y > 0.42 * H ? 1 : 2;  // face · trunk and arms · legs
        candidatos.push({ x, y, z, grupo });
      }
      const quantos = [30, 46, 22];
      for (let g = 0; g < 3; g++) {
        const deste = candidatos.filter((c) => c.grupo === g);
        for (let k = 0; k < quantos[g] && deste.length; k++) {
          const c = deste.splice(Math.floor(Math.random() * deste.length), 1)[0];
          const r = Math.hypot(c.x, c.z) || 1;
          const base = [c.x + (c.x / r) * 0.02, c.y, c.z + (c.z / r) * 0.02];
          const m = ball(g === 0 ? 0.045 : 0.055, spotMat[0], base[0], base[1], base[2], 8);
          m.visible = false; m.castShadow = false;
          scene.add(m);
          BORBULHAS.push({ m, base, grupo: g, atraso: Math.random() });
        }
      }
    })();

    /* ---- the other people: the one who passes it on, and the one who catches it ---- */
    function figura(x, z, cor, rodar) {
      const m = clay(cor, { roughness: 0.65 });
      const g = new T.Group();
      if (MALHA) { g.add(put(new T.Mesh(MALHA.geo, m), 0, 0, 0)); g.add(calcoes(clay(0x5f7d95, { roughness: 0.8 }))); }
      else g.add(perfil([[0.02, 0], [0.5, 0.2], [0.5, 4.3], [0.02, 5.84]], m, 16));
      g.position.set(x, 0, z); g.rotation.y = rodar || 0; g.scale.setScalar(0.96);
      return g;
    }
    const doente = figura(3.4, -0.5, C.carvao, -0.5);                // the person who coughs at the start
    const vizinho = figura(-3.5, -0.4, 0xa9bccb, 0.6);               // the person infected at the end
    scene.add(doente, vizinho);

    /* ---- the virus particles ---- */
    const swarm = enxame(scene, 150, virionGeo(), clay(C.virus, { emissive: C.virus, emissiveIntensity: 0.3, roughness: 0.5 }));
    const F = {
      entra: { curva: curve([[3.0, 3.6, -0.3], [1.9, 4.6, 0.3], [0.85, 5.2, 0.5], [0.1, 5.22, 0.34]]), n: 14, vel: 0.22, s: 0.16 },
      desce: { curva: curve([[0.08, 5.22, 0.34], [0, 5.08, 0.12], [0, 5.0, 0.04], [0, 4.9, 0.02]]), n: 10, vel: 0.3, s: 0.14 },
      aosGanglios: { curva: curve([[0, 4.94, 0.03], [0.1, 5.0, 0.07], [0.19, 5.08, 0.1]]), n: 8, vel: 0.33, s: 0.13 },
      aosGanglios2: { curva: curve([[0, 4.94, 0.03], [-0.1, 5.0, 0.07], [-0.19, 5.08, 0.1]]), n: 8, vel: 0.33, s: 0.13 },
      primeiroSangue: { curva: new T.CatmullRomCurve3(volta.map((p) => new T.Vector3(...p)), true), n: 10, vel: 0.1, s: 0.12 },
      aoBaco: { curva: curve([[0.28, 4.6, 0.06], [0, 4.2, 0.05], [-0.36, 3.78, 0.03]]), n: 7, vel: 0.26, s: 0.13 },
      segundoSangue: { curva: new T.CatmullRomCurve3(volta.map((p) => new T.Vector3(...p)), true), n: 34, vel: 0.26, s: 0.15 },
      paraBoca: { curva: curve([[0.32, 4.6, 0.06], [0.16, 5.02, 0.2], [0.04, 5.22, 0.34]]), n: 8, vel: 0.3, s: 0.13 },
      sai: { curva: curve([[0.04, 5.22, 0.38], [-1.1, 5.2, 0.8], [-2.4, 5.0, 0.3], [-3.4, 4.8, -0.3]]), n: 16, vel: 0.14, s: 0.17 },
      paraPele: { curva: curve([[0.2, 4.4, 0.12], [0.12, 5.0, 0.28], [0.05, 5.45, 0.32]]), n: 9, vel: 0.3, s: 0.12 },
    };
    const fluxos = Object.keys(F).map((k) => F[k]);

    const ANCORAS = {
      boca: new T.Vector3(0.04, 5.24, 0.36), garganta: new T.Vector3(0, 4.95, 0.18), pulmao: new T.Vector3(0.32, 4.2, 0.28),
      ganglios: new T.Vector3(0.24, 5.08, 0.18), sangue: new T.Vector3(0.44, 4.5, 0.18), coracao: new T.Vector3(0.05, 4.12, 0.26),
      baco: new T.Vector3(-0.42, 3.78, 0.2), medula: new T.Vector3(0.3, 1.95, 0.14), cabeca: new T.Vector3(0, 5.9, 0.2),
      pele: new T.Vector3(0.78, 4.1, 0.3), doente: new T.Vector3(3.4, 5.4, -0.5), vizinho: new T.Vector3(-3.5, 5.4, -0.4),
      peito: new T.Vector3(0, 4.3, 0.42),
    };

    /* fov is 30°, and the title and the sentence leave only about half the height of the picture, so a
       subject N units tall needs roughly N × 3.6 units of distance. The whole body (5.9 units) therefore
       needs about 21. Aiming a little to the left puts the body on the right, clear of the sentence box. */
    const CAM = [                                              // at = the middle of what matters, alto = its height
      { at: [1.5, 4.7, 0.1], alto: 2.6, from: [3.40, 5.49, 11.95] },  // the two people and the droplets between them
      { at: [0, 5.1, 0.08], alto: 1.5, from: [1.47, 5.37, 6.92] },    // the throat
      { at: [0, 5.0, 0.1], alto: 1.9, from: [1.89, 5.44, 8.69] },     // the lymph nodes of the neck
      { at: [-0.3, 3.6, 0.1], alto: 3.4, from: [2.52, 4.62, 15.31] }, // trunk: spleen and marrow
      { at: [-0.6, 2.95, 0.1], alto: 5.9, from: [1.83, 3.67, 22.97] },// the whole person, with the fever
      { at: [-1.6, 4.7, 0.1], alto: 2.6, from: [0.78, 5.37, 11.85] }, // the mouth, and the person who catches it
      { at: [-0.6, 2.95, 0.1], alto: 5.9, from: [1.49, 3.67, 22.98] },// the rash
      { at: [-0.6, 2.95, 0.1], alto: 5.9, from: [-2.83, 3.68, 22.9] },// the scabs, from the other side
    ];

    // each inner part fades in for the builds that speak about it, so the body is never a heap of coloured blobs
    const VISIVEL = {
      via: [0, 2], pulmoes: [0, 2], mucosa: [1, 2], ganglios: [2, 4],
      baco: [3, 4], medula: [3, 4], sangue: [3, 7], coracao: [3, 7],
    };
    const partes = { via, pulmoes, mucosa, ganglios, baco, medula, sangue, coracao };
    const mats = { via: viaMat, pulmoes: pulmaoMat, mucosa: mucosaMat, ganglios: gangMat, baco: orgaoMat, medula: orgaoMat, sangue: sangueMat, coracao: null };
    const opacidadeBase = { via: 0.5, pulmoes: 0.45, mucosa: 1, ganglios: 1, baco: 1, medula: 1, sangue: 0.55, coracao: 1 };
    const quanto = {};
    for (const k in VISIVEL) quanto[k] = 0;
    let febre = 0, erupcao = 0, crosta = 0;
    return {
      scene, ancoras: ANCORAS, passos: CAM.length,
      camara: (p) => CAM[Math.min(p, CAM.length - 1)],
      anima(p, desde, t, dt) {
        // which flows run at this build
        F.entra.on = p === 0;
        F.desce.on = p === 1;
        F.aosGanglios.on = F.aosGanglios2.on = p === 2;
        F.primeiroSangue.on = p === 3;
        F.aoBaco.on = p === 3;
        F.segundoSangue.on = p >= 4;
        F.paraBoca.on = p === 5;
        F.sai.on = p >= 5;
        F.paraPele.on = p === 6;
        swarm.desenha(fluxos, t);

        for (const k in VISIVEL) {
          const [de, ate] = VISIVEL[k];
          quanto[k] = ease(quanto[k], p >= de && p <= ate ? 1 : p > ate ? 0.18 : 0, dt, 1.8);   // afterwards it stays faint, not gone
          const alvo = partes[k], m = mats[k];
          alvo.visible = quanto[k] > 0.02;
          if (m) { m.transparent = true; m.opacity = opacidadeBase[k] * quanto[k]; }
          else alvo.traverse((o) => { if (o.material) { o.material.transparent = true; o.material.opacity = quanto[k]; } });
        }
        mucosaMat.emissiveIntensity = ease(mucosaMat.emissiveIntensity, p >= 1 ? 0.5 + Math.sin(t * 2) * 0.12 : 0, dt, 2);
        gangMat.emissiveIntensity = ease(gangMat.emissiveIntensity, p >= 2 ? 0.45 + Math.sin(t * 2.2) * 0.12 : 0, dt, 2);
        orgaoMat.emissiveIntensity = ease(orgaoMat.emissiveIntensity, p >= 3 ? 0.4 : 0, dt, 2);
        ganglios.children.forEach((n, i) => { const k = p >= 2 ? 1 + 0.5 * smooth(clamp((desde - i * 0.1) / 1.5)) : 1; n.scale.set(k, k * 1.35, k); });

        // fever: the whole body warms and glows from build 4
        febre = ease(febre, p >= 4 ? 1 : 0, dt, 1.4);
        peleMat.color.setHex(C.pele).lerp(new T.Color(C.vermelho), febre * 0.4);
        peleMat.opacity = 0.3 + febre * 0.06;
        sangueMat.emissiveIntensity = 0.25 + febre * 0.5 + (p >= 4 ? Math.sin(t * 3) * 0.1 : 0);
        coracao.scale.setScalar(1 + Math.sin(t * (p >= 4 ? 6 : 3)) * (p >= 4 ? 0.12 : 0.05));

        // the rash: spots appear, swell, then dry into scabs
        erupcao = ease(erupcao, p >= 6 ? 1 : 0, dt, 0.7);
        crosta = ease(crosta, p >= 7 ? 1 : 0, dt, 0.7);
        for (const b of BORBULHAS) {
          const atraso = b.grupo * 0.26 + b.atraso * 0.2;      // the face first, then the trunk, then the limbs
          const v = clamp((erupcao - atraso) / (1 - atraso));
          b.m.visible = v > 0.02;
          if (!b.m.visible) continue;
          const seca = clamp((crosta - b.atraso * 0.25) / 0.75);
          b.m.material = seca > 0.5 ? spotMat[3] : v > 0.75 ? spotMat[2] : v > 0.4 ? spotMat[1] : spotMat[0];
          const s = 0.5 + v * 0.9 - seca * 0.35;
          b.m.scale.setScalar(s);
          b.m.position.set(b.base[0] * (1 + v * 0.012), b.base[1], b.base[2] * (1 + v * 0.012));
        }
        // the two other people
        doente.position.y = Math.sin(t * 1.6) * 0.03;
        doente.visible = p <= 1;
        vizinho.visible = p >= 5;
        if (p >= 5) vizinho.position.y = Math.sin(t * 1.4) * 0.03;
      },
    };
  }

  /* ======================================================================
     SCENE 2 · «celula»: the virus inside one cell
     ====================================================================== */
  function cenaCelula() {
    const scene = new T.Scene();
    scene.add(new T.HemisphereLight(0xffffff, 0xd9cdb8, 1.8));
    const sun = new T.DirectionalLight(0xfff0dc, 2.3);
    sun.position.set(-6, 9, 8); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536);
    Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 0.5, far: 34 });
    sun.shadow.bias = -0.0006; sun.shadow.radius = 4;
    scene.add(sun);

    /* ---- the cell ---- */
    const membMat = clay(C.ceu, { transparent: true, opacity: 0.2, roughness: 0.3, side: T.DoubleSide, depthWrite: false });
    const membrana = ball(3.2, membMat, 0, 0, 0, 44);
    // a rim: a slightly larger shell seen from the inside, which lights up only at the edge of the cell
    const rimMat = new T.MeshBasicMaterial({ color: C.ceu, transparent: true, opacity: 0.3, side: T.BackSide, depthWrite: false });
    const rim = ball(3.34, rimMat, 0, 0, 0, 44); rim.castShadow = rim.receiveShadow = false;
    scene.add(rim);
    const citoMat = clay(0x9fcbe0, { transparent: true, opacity: 0.1, roughness: 0.6, depthWrite: false });
    const citoplasma = ball(3.1, citoMat, 0, 0, 0, 32);
    const nucMat = clay(C.nucleo, { transparent: true, opacity: 0.82, roughness: 0.5, emissive: C.nucleo, emissiveIntensity: 0 });
    const nucleo = ball(1.05, nucMat, 1.4, 0.35, -0.5, 26);
    const envelope = new T.Mesh(new T.SphereGeometry(1.13, 26, 18), clay(C.ceu, { transparent: true, opacity: 0.22, side: T.DoubleSide, depthWrite: false }));
    envelope.position.copy(nucleo.position);
    scene.add(membrana, citoplasma, nucleo, envelope);
    // a few ribosomes, so the cell is not empty
    const ribMat = clay(0x8fa3b0, { roughness: 0.7 });
    for (let i = 0; i < 40; i++) {
      const a = Math.random() * Math.PI * 2, b = Math.acos(2 * Math.random() - 1), r = 1.5 + Math.random() * 1.4;
      scene.add(ball(0.07, ribMat, Math.sin(b) * Math.cos(a) * r, Math.cos(b) * r, Math.sin(b) * Math.sin(a) * r, 8));
    }

    /* ---- the virus particle ---- */
    const vir = virion(1.25);
    vir.position.set(-5.4, 0.6, 1.2);
    scene.add(vir);
    const adnMat = clay(C.adn, { emissive: C.adn, emissiveIntensity: 0.3, roughness: 0.5 });
    const adn = helice(3, 0.3, 1.6, 0.07, adnMat);
    scene.add(adn);                                            // starts coiled inside the particle, then is released
    const enzMat = clay(C.enzima, { emissive: C.enzima, emissiveIntensity: 0.35, roughness: 0.5 });
    const enzimas = group();
    for (let i = 0; i < 5; i++) {
      const e = ball(0.14, enzMat, 0, 0, 0, 12);
      e.userData.base = [Math.cos(i * 1.3) * 0.75, Math.sin(i * 2.1) * 0.5, Math.sin(i * 1.7) * 0.6];
      enzimas.add(e);
    }
    scene.add(enzimas);

    /* ---- the factory: where the copies are made ---- */
    const fabMat = clay(C.fabrica, { transparent: true, opacity: 0.3, roughness: 0.6, depthWrite: false });
    const fabrica = ball(1, fabMat, -1.4, 0.1, 0.8, 26);
    fabrica.scale.setScalar(0.001);
    scene.add(fabrica);
    const copias = group();
    for (let i = 0; i < 9; i++) {
      const c = helice(2, 0.16, 0.8, 0.04, adnMat);
      const a = (i / 9) * Math.PI * 2;
      c.position.set(Math.cos(a) * 0.7, (i % 3 - 1) * 0.42, Math.sin(a) * 0.55);
      c.rotation.set(Math.random(), Math.random(), Math.random());
      copias.add(c);
    }
    copias.position.copy(fabrica.position); copias.visible = false;
    scene.add(copias);

    /* ---- the new virus particles ---- */
    const novos = [];
    const novoMat = clay(C.virus, { emissive: C.virus, emissiveIntensity: 0.25, roughness: 0.5 });
    for (let i = 0; i < 46; i++) {
      const m = put(new T.Mesh(virionGeo(), novoMat));
      m.scale.setScalar(0.34);
      const a = (i / 46) * Math.PI * 2 * 3.1, r = 0.4 + (i / 46) * 1.0;
      m.userData.dentro = [fabrica.position.x + Math.cos(a) * r, fabrica.position.y + ((i % 5) - 2) * 0.3, fabrica.position.z + Math.sin(a) * r * 0.8];
      const b = Math.acos(2 * ((i + 0.5) / 46) - 1), c2 = i * 2.4;
      m.userData.fora = [Math.sin(b) * Math.cos(c2) * 7.5, Math.cos(b) * 6.4, Math.sin(b) * Math.sin(c2) * 7.5];
      m.visible = false;
      scene.add(m); novos.push(m);
    }

    const ANCORAS = {
      virus: vir, nucleo: new T.Vector3(1.4, 1.45, -0.5), membrana: new T.Vector3(-2.3, 2.1, 1.2),
      adn: adn, enzimas: enzimas, fabrica: fabrica, citoplasma: new T.Vector3(-2.2, -1.6, 1.4),
      novos: new T.Vector3(0, -2.4, 1.6), celula: new T.Vector3(0, 3.4, 0),
    };

    const CAM = [                                              // the cell is 6.4 across: it needs about 12 units of distance
      { at: [-6.1, 0.7, 1.2], alto: 1.5, from: [-5.4, 1.4, 5.7] },   // close on the particle alone
      { at: [-1.6, 0.4, 0.6], alto: 7.0, from: [-3.6, 2.8, 11.5] },  // it reaches the cell
      { at: [0, 0.3, 0.3], alto: 7.0, from: [-2.4, 3.0, 12.6] },     // the core opens, the nucleus stays shut
      { at: [0.3, 0.3, 0.1], alto: 7.0, from: [-1.8, 3.2, 12.6] },   // its own tools
      { at: [-1.0, 0.1, 0.5], alto: 7.0, from: [-3.0, 2.6, 12.2] },  // the factory
      { at: [-0.8, 0.0, 0.5], alto: 7.0, from: [-2.6, 2.6, 12.8] },  // the new particles
      { at: [0, 0, 0], alto: 13.0, from: [-1.2, 3.4, 17.8] },        // the cell bursts
    ];

    let entrada = 0, abre = 0, fab = 0, monta = 0, rebenta = 0;
    return {
      scene, ancoras: ANCORAS, passos: CAM.length,
      camara: (p) => CAM[Math.min(p, CAM.length - 1)],
      anima(p, desde, t, dt) {
        // 0 the virus outside · 1 it enters · 2 the core opens in the cytoplasm
        entrada = ease(entrada, p >= 1 ? 1 : 0, dt, 1.1);
        const path = [[-5.4, 0.6, 1.2], [-3.9, 0.9, 1.6], [-2.7, 0.6, 1.3], [-1.5, 0.2, 0.9]];
        const seg = clamp(entrada) * (path.length - 1), i0 = Math.min(Math.floor(seg), path.length - 2), f = seg - i0;
        vir.position.set(lerp(path[i0][0], path[i0 + 1][0], f), lerp(path[i0][1], path[i0 + 1][1], f), lerp(path[i0][2], path[i0 + 1][2], f));
        vir.rotation.set(Math.sin(t * 0.6) * 0.3, t * 0.35, Math.cos(t * 0.5) * 0.2);

        abre = ease(abre, p >= 2 ? 1 : 0, dt, 1.2);
        vir.userData.casca.opacity = 0.42 * (1 - abre * 0.92);
        vir.userData.arestas.opacity = 0.9 * (1 - abre * 0.92);
        vir.userData.core.scale.setScalar(1 - abre * 0.8);
        vir.visible = rebenta < 0.5;
        // the DNA is coiled inside the particle from the first build, and unwinds out of it when the core opens
        adn.scale.setScalar(0.3 + abre * 0.7);
        adn.rotation.set(0, t * 0.5, (1 - abre) * Math.PI / 2);   // coiled lengthways inside the brick, upright once released
        adn.position.set(vir.position.x + abre * 0.1, vir.position.y + abre * 0.95, vir.position.z);
        enzimas.position.copy(vir.position);
        enzimas.children.forEach((e, k) => {
          const b = e.userData.base, r = 0.22 + abre * 1.1;
          e.position.set(b[0] * r * (1 + Math.sin(t + k) * 0.08), b[1] * r + abre * (0.95 + Math.sin(t * 1.3 + k) * 0.1), b[2] * r);
          e.scale.setScalar(0.3 + abre * 0.7);
        });
        // the nucleus lights up only while the slide says the virus does NOT go there
        nucMat.emissiveIntensity = ease(nucMat.emissiveIntensity, p === 2 || p === 3 ? 0.4 + Math.sin(t * 2) * 0.1 : 0, dt, 2);

        // 4 the factory · 5 the new particles are assembled · 6 the cell bursts
        fab = ease(fab, p >= 4 ? 1 : 0, dt, 0.9);
        fabrica.scale.setScalar(Math.max(0.001, fab * 1.45 * (1 + Math.sin(t * 1.5) * 0.03)));
        fabMat.opacity = 0.3 * fab;
        copias.visible = fab > 0.05;
        copias.rotation.y = t * 0.25;
        copias.children.forEach((c, k) => { const v = clamp((fab - k / 14) * 1.6); c.scale.setScalar(v); c.visible = v > 0.02; });

        monta = ease(monta, p >= 5 ? 1 : 0, dt, 0.8);
        rebenta = ease(rebenta, p >= 6 ? 1 : 0, dt, 0.8);
        membMat.opacity = (0.2 + monta * 0.04) * (1 - rebenta * 0.88);
        membrana.scale.setScalar(1 + rebenta * 0.5);
        rim.scale.setScalar(1 + rebenta * 0.5);
        rimMat.opacity = 0.3 * (1 - rebenta * 0.9);
        citoMat.opacity = 0.1 * (1 - rebenta);
        nucMat.opacity = 0.82 * (1 - rebenta * 0.7);
        novos.forEach((m, k) => {
          const v = clamp((monta - (k / novos.length) * 0.85) * 2.4);
          m.visible = v > 0.02;
          if (!m.visible) return;
          const d = m.userData.dentro, o = m.userData.fora, r = smooth(clamp((rebenta - (k % 7) * 0.05) * 1.3));
          m.position.set(lerp(d[0], o[0], r), lerp(d[1], o[1], r), lerp(d[2], o[2], r));
          m.rotation.set(t * 0.8 + k, t * 1.1 + k * 0.4, 0);
          m.scale.setScalar(0.34 * v);
        });
      },
    };
  }

  /* ======================================================================
     Engine: one renderer, the scene of the slide on screen
     ====================================================================== */
  const CENAS = {};
  const camera = new T.PerspectiveCamera(30, 1.6, 0.1, 200);

  // the notes written in index.html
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
  /** On a wide screen the notes sit inside the picture; on a phone they stay under the sentence. */
  function setMode() {
    const now = window.innerWidth > 820;
    if (now === wide) return;
    wide = now;
    for (const n of notes) { if (wide) layer.append(n.el); else n.cena.append(n.el); n.el.style.transform = ""; }
    wires.style.display = wide ? "" : "none";
  }

  let current = null, width = 1, height = 1, running = false, lastTime = 0;
  const look = new T.Vector3(), eye = new T.Vector3(0, 4, 12), tmp = new T.Vector3(), tmp2 = new T.Vector3();
  const stepOf = (el) => Number(el.dataset.at || 0);
  const overlap = (a, b) => !(a.x1 <= b.x0 || a.x0 >= b.x1 || a.y1 <= b.y0 || a.y0 >= b.y1);

  function resize() {
    if (!canvas.parentElement) return;
    width = canvas.clientWidth || 1; height = canvas.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height; camera.updateProjectionMatrix();
    setMode();
  }
  const ro = new ResizeObserver(() => resize());

  /** The part of the picture that the title and the sentence do not hide. */
  function freeArea() {
    const el = current.el, r = canvas.getBoundingClientRect();
    // light look: the message has its own column beside the picture (variola3d.css), so only the strip at the bottom takes space
    if (el.classList.contains("claro")) {
      if (wide) return { x0: -0.95, x1: 0.95, y0: -0.66, y1: 0.86 };
      const m = el.querySelector(".mensagem").getBoundingClientRect();
      return { x0: -0.95, x1: 0.95, y0: -0.62, y1: Math.max(0, 1 - 2 * (m.bottom - r.top + 8) / r.height) };
    }
    let y0 = -0.92, y1 = 0.9;
    const head = el.querySelector(".cine-corpo > div:not(.palco):not(.falas)"), cap = el.querySelector(".falas");
    if (head) { const b = head.getBoundingClientRect(); y1 = Math.min(y1, 1 - 2 * (b.top + b.height * 0.45 - r.top) / r.height); }
    // the slide also lays a dark band over the top of the picture (9rem, .v3d .palco::after in variola3d.css):
    // a head that ends up inside it looks cut off, so the band counts as taken
    const faixa = 9 * parseFloat(getComputedStyle(document.documentElement).fontSize || "16");
    y1 = Math.min(y1, 1 - 2 * (faixa + 6) / r.height);
    if (cap) { const b = cap.getBoundingClientRect(); if (b.height) y0 = Math.max(y0, 1 - 2 * (b.top - r.top - 10) / r.height); }
    if (y1 - y0 < 0.6) { y0 = -0.92; y1 = 0.9; }
    return { x0: -0.95, x1: 0.95, y0, y1 };
  }

  function anchorOf(note, cena, out) {
    if (note.em[0] === "@") return null;
    const a = cena.ancoras[note.em];
    if (!a) return null;
    if (a.isVector3) return out.copy(a);
    return a.getWorldPosition(out);
  }

  function frame(time) {
    if (!current) { running = false; return; }
    requestAnimationFrame(frame);
    const dt = Math.max(0.001, Math.min((time - lastTime) / 1000 || 0.016, 0.1));
    lastTime = time;
    const t = time / 1000;
    const cena = current.cena;
    const p = Math.min(stepOf(current.el), cena.passos - 1);
    if (p !== current.step) { current.step = p; current.t0 = t; }
    const desde = t - current.t0;

    cena.anima(p, desde, t, dt);

    // camera: glides from shot to shot, and drifts slowly so the picture is never still
    const shot = cena.camara(p);
    const back = Math.max(1, 1.45 / camera.aspect);             // step back on a narrow screen
    // the title sits on top of the picture and the sentence at the bottom: aim at the middle of what is left,
    // so the head of the figure, or the top of the cell, is never hidden behind them
    const A0 = freeArea(), meio = (A0.y0 + A0.y1) / 2;
    const dist = Math.hypot(shot.from[0] - shot.at[0], shot.from[1] - shot.at[1], shot.from[2] - shot.at[2]) * back;
    const meiaAltura = dist * Math.tan(T.MathUtils.degToRad(camera.fov / 2));
    // shot.alto is the height of what the shot is about: the subject is pushed into the free band only as
    // far as it can go without its top or its feet leaving the picture
    const meta = (shot.alto || 0) / 2 / meiaAltura;            // half the subject, as a share of half the picture
    const baixo = A0.y0 + meta, cima = A0.y1 - meta;
    const centro = meta >= 0.95 ? 0                            // taller than the picture: just centre it
      : baixo <= cima ? clamp(meio, baixo, cima)               // it fits in the free band: keep it there
        : clamp(meio, -0.98 + meta, 0.98 - meta);              // too tall for the band: at least keep it on screen
    const sobe = -centro * meiaAltura;
    tmp.set(shot.at[0], shot.at[1] + sobe, shot.at[2]);
    look.lerp(tmp, 1 - Math.exp(-dt * 2.2));
    tmp.set(shot.at[0] + (shot.from[0] - shot.at[0]) * back + Math.sin(t / 7) * 0.22,
      shot.at[1] + sobe + (shot.from[1] - shot.at[1]) * back,
      shot.at[2] + (shot.from[2] - shot.at[2]) * back + Math.cos(t / 9) * 0.18);
    eye.lerp(tmp, 1 - Math.exp(-dt * 2.2));
    camera.position.copy(eye); camera.lookAt(look);
    renderer.render(cena.scene, camera);

    // the notes: each appears at its moment, beside what it names, never over another note
    const r = canvas.getBoundingClientRect();
    const project = (v) => { v.project(camera); return v.z < 1 && Math.abs(v.x) < 1.2 && Math.abs(v.y) < 1.2 ? [(v.x + 1) / 2 * width, (1 - v.y) / 2 * height] : null; };
    const placed = [];
    for (const sel of [".cine-corpo > div:not(.palco):not(.falas)", ".falas", ".capitulos", ".escala"]) {
      const e = current.el.querySelector(sel); if (!e) continue;
      const b = e.getBoundingClientRect(); if (b.width && b.height) placed.push({ x0: b.left - r.left - 6, x1: b.right - r.left + 6, y0: b.top - r.top - 6, y1: b.bottom - r.top + 6 });
    }
    for (const e of document.querySelectorAll(".esmp-doca, .menu-btn, #controls .pill")) {
      const b = e.getBoundingClientRect(); if (b.width && b.height) placed.push({ x0: b.left - r.left - 6, x1: b.right - r.left + 6, y0: b.top - r.top - 6, y1: b.bottom - r.top + 6 });
    }
    const A = freeArea(), top = (1 - A.y1) / 2 * height, bottom = (1 - A.y0) / 2 * height;
    for (const n of notes) {
      const show = n.slide === current.id && p >= n.step && p <= n.until && (p > n.step || desde >= n.t);
      if (show && !n.shown && desde < 90) SOM.play(n.el.classList.contains("conceito") ? "conceito" : "nota");
      n.shown = show;
      n.el.classList.toggle("visivel", show);
      if (!wide || !show) { n.wire.style.display = n.dot.style.display = "none"; continue; }
      const w = n.el.offsetWidth, h = n.el.offsetHeight, gap = 30;
      const a = anchorOf(n, cena, tmp2), q = a ? project(a) : null;
      let best = null, strict = true;
      const fits = (b) => b.x0 >= 4 && b.x1 <= width - 4 && b.y0 >= top - 4 && b.y1 <= bottom + 4 && placed.every((o) => (o.soft && !strict) || !overlap(b, o));
      for (const pass of [true, false]) {
        strict = pass;
        if (best) break;
        if (q) {
          const order = [n.side, "cima", "dir", "esq", "baixo"].filter((s, i, arr) => arr.indexOf(s) === i);
          search: for (const far of [gap, gap + 46, gap + 100, gap + 164]) for (const side of order) for (const sl of [0, -0.3, 0.3, -0.48, 0.48]) {
            const cx = side === "dir" ? q[0] + far + w / 2 : side === "esq" ? q[0] - far - w / 2 : q[0] + sl * w;
            const cy = side === "cima" ? q[1] - far - h / 2 : side === "baixo" ? q[1] + far + h / 2 : q[1] + sl * h;
            const b = { x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2 };
            if (fits(b)) { best = b; break search; }
          }
        } else {
          const x = n.em === "@esq" ? 16 : n.em === "@centro" ? (width - w) / 2 : width - w - 16;
          for (let y = top + 6; y < bottom - h; y += 8) { const b = { x0: x, x1: x + w, y0: y, y1: y + h }; if (fits(b)) { best = b; break; } }
        }
      }
      if (!best) { const cx = clamp(q ? q[0] : width / 2, w / 2 + 6, width - w / 2 - 6), cy = clamp(q ? q[1] - gap - h / 2 : top + h, top + h / 2, bottom - h / 2); best = { x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2 }; }
      n.x = n.x === undefined || !n.wasShown ? best.x0 : ease(n.x, best.x0, dt, 9);
      n.y = n.y === undefined || !n.wasShown ? best.y0 : ease(n.y, best.y0, dt, 9);
      n.el.style.transform = `translate(${n.x.toFixed(1)}px, ${n.y.toFixed(1)}px)`;
      placed.push({ x0: best.x0 - 5, x1: best.x1 + 5, y0: best.y0 - 5, y1: best.y1 + 5 });
      if (q) {
        const ex = clamp(q[0], n.x + 8, n.x + w - 8), ey = clamp(q[1], n.y, n.y + h);
        const inside = q[0] > n.x && q[0] < n.x + w && q[1] > n.y && q[1] < n.y + h;
        n.wire.style.display = n.dot.style.display = inside ? "none" : "";
        n.wire.setAttribute("d", `M${q[0].toFixed(1)},${q[1].toFixed(1)} L${ex.toFixed(1)},${ey.toFixed(1)}`);
        n.dot.setAttribute("cx", q[0].toFixed(1)); n.dot.setAttribute("cy", q[1].toFixed(1));
      } else n.wire.style.display = n.dot.style.display = "none";
    }
    for (const n of notes) n.wasShown = n.shown;
  }

  /* ---------- Sounds: the same little chimes as the board, and the same on/off choice ---------- */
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
    };
    return { play(name) { if (muted || !SOUNDS[name]) return; try { SOUNDS[name](); } catch (e) { /* no audio */ } } };
  })();

  function enter(el) {
    const palco = el.querySelector(".palco");
    if (!palco) return;
    const nome = palco.dataset.cena;
    if (!CENAS[nome]) CENAS[nome] = nome === "corpo" ? cenaCorpo() : cenaCelula();
    current = { el, id: el.id, cena: CENAS[nome], step: -1, t0: performance.now() / 1000 };
    palco.append(canvas, layer);
    el.classList.add("m3d-vivo");
    ro.disconnect(); ro.observe(palco);
    resize();
    for (const n of notes) { n.shown = false; n.wasShown = false; n.x = undefined; }
    const shot = current.cena.camara(Math.min(stepOf(el), current.cena.passos - 1));
    look.set(...shot.at); eye.set(...shot.from);
    camera.position.copy(eye); camera.lookAt(look);
    if (!running) { running = true; lastTime = performance.now(); requestAnimationFrame(frame); }
  }
  function leave(el) {
    el.classList.remove("m3d-vivo");
    if (current && current.el === el) { current = null; running = false; }
  }

  // app.js marks the slide on screen with the class "current" and the build in data-at
  const watch = new MutationObserver((changes) => {
    for (const ch of changes) {
      const el = ch.target;
      if (ch.attributeName === "class") { if (el.classList.contains("current")) { if (!current || current.el !== el) enter(el); } else if (current && current.el === el) leave(el); }
    }
  });
  slideEls.forEach((s) => watch.observe(s, { attributes: true, attributeFilter: ["class", "data-at"] }));
  const aberto = slideEls.find((s) => s.classList.contains("current"));
  if (aberto) enter(aberto);
  window.addEventListener("resize", () => resize());
})();
