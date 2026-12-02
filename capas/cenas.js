/* ==========================================================================
   cenas.js — as ilustrações 3D dos cartões da página inicial (pasta capas/).
   Needs three.js (the copy in ai-2ano/o-trabalho/assets/vendor/three.min.js).

   Each lesson has one small scene, standing on a tile, built with the same
   look as the 3D boards of the lessons (matt "clay" pieces, game pawns, the
   deck's colours). The scenes are NOT drawn live on the home page: they are
   turned into pictures (capas/<name>.webp) and the home page only shows the
   pictures, so it stays light on phones.

   To change a picture: edit its scene in CENAS below, open capas/cenas.html
   in a browser, and press "Guardar imagem" under it. Save the file over the
   old one in this folder. To add a lesson: add a scene to CENAS (copy one),
   save its picture, and point to it in catalogo.js (imagem: 'capas/....webp').
   Any other picture of the same shape (16 by 9) works too.

   Code comments in English; every text people read in European Portuguese.
   ========================================================================== */
(function capas() {
  'use strict';
  const T = window.THREE;

  /* ---------- Colours (the deck's palette) and building blocks ---------- */
  const C = {
    navy: 0x1E2A33, orange: 0xA44A16, apricot: 0xF0A673, cream: 0xF6F3EC, peach: 0xF1CDB0,
    blue: 0x2A6390, green: 0x556B3C, plum: 0x6E3550, gold: 0xE2AE3A, white: 0xFBF8F1,
    slab: 0xEFEAE0, road: 0xCFC6B4, grey: 0x8C949B, wood: 0xB98556, woodDark: 0x7E5636, water: 0x8DB3CB,
  };
  const clay = (color, extra) => new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.82, metalness: 0 }, extra));
  const mat = color => (typeof color === 'number' ? clay(color) : color);
  function mesh(geometry, material, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geometry, material);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    return m;
  }
  const box = (w, h, d, color, x, y, z) => mesh(new T.BoxGeometry(w, h, d), mat(color), x, y, z);
  const cyl = (r, h, color, x, y, z, seg = 32) => mesh(new T.CylinderGeometry(r, r, h, seg), mat(color), x, y, z);
  const ball = (r, color, x, y, z) => mesh(new T.SphereGeometry(r, 24, 16), mat(color), x, y, z);
  const group = (...kids) => { const g = new T.Group(); kids.forEach(k => g.add(k)); return g; };
  const at = (obj, x, y, z, turn = 0) => { obj.position.set(x, y, z); obj.rotation.y = turn; return obj; };

  /** A flat outline (T.Shape) given thickness. It stands upright, facing the camera; lie(…) lays it down. */
  function solid(shape, depth, color, bevel = 0) {
    const geo = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 20 });
    geo.translate(0, 0, -depth / 2);
    return mesh(geo, mat(color));
  }
  const lie = obj => { obj.rotation.x = -Math.PI / 2; return obj; };

  /* Outlines */
  function roundRect(w, h, r) {
    const s = new T.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  function star(R, r) {
    const s = new T.Shape();
    for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
    s.closePath(); return s;
  }
  function gear(teeth, R, root, hole) {
    const s = new T.Shape(), step = Math.PI * 2 / teeth;
    for (let i = 0; i < teeth; i++) {
      [[0, root], [0.16, R], [0.5, R], [0.66, root]].forEach(([f, q], k) => { const a = (i + f) * step; s[i || k ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); });
    }
    s.closePath();
    const h = new T.Path(); h.absarc(0, 0, hole, 0, Math.PI * 2, true); s.holes.push(h);
    return s;
  }
  function heart() {
    const s = new T.Shape();
    s.moveTo(0, -0.55); s.bezierCurveTo(-1.0, 0.05, -0.62, 0.82, 0, 0.36); s.bezierCurveTo(0.62, 0.82, 1.0, 0.05, 0, -0.55);
    return s;
  }
  function bubble(w, h, r) {                               // a speech bubble with its tail at the bottom left
    const s = new T.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + 0.55, y); s.lineTo(x + 0.3, y - 0.5); s.lineTo(x + 1.1, y);
    s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  function triangle(ax, ay, bx, by, cx, cy) { const s = new T.Shape(); s.moveTo(ax, ay); s.lineTo(bx, by); s.lineTo(cx, cy); s.closePath(); return s; }

  /** A game pawn (about 1.3 units tall), the same as in the lessons. dot: the person we follow. */
  const OUTLINE = [[0, 0], [0.44, 0], [0.46, 0.09], [0.31, 0.18], [0.2, 0.52], [0.16, 0.8], [0.28, 0.86], [0.28, 0.93], [0.14, 0.97]];
  function pawn(color, opts = {}) {
    const m = clay(color, { roughness: 0.55 });
    const g = group(mesh(new T.LatheGeometry(OUTLINE.map(([x, y]) => new T.Vector2(x, y)), 32), m), mesh(new T.SphereGeometry(0.27, 24, 16), m, 0, 1.16, 0));
    if (opts.dot) g.add(mesh(new T.SphereGeometry(0.085, 14, 10), clay(0xFFFFFF, { roughness: 0.5 }), 0, 0.58, 0.19));
    g.scale.setScalar(opts.size || 0.9);
    return g;
  }
  /** The tile every scene stands on: a pale top with a rim in the colour of the discipline. */
  function tile(rim) {
    return group(at(lie(solid(roundRect(7.4, 4.8, 0.55), 0.3, C.slab)), 0, -0.15, 0), at(lie(solid(roundRect(7.7, 5.1, 0.65), 0.3, rim)), 0, -0.45, 0));
  }
  function house(w, h, d, wall, roof) {
    const r = solid(triangle(-w / 2 - 0.08, 0, w / 2 + 0.08, 0, 0, w * 0.5), d + 0.12, roof); r.position.y = h;
    return group(box(w, h, d, wall, 0, h / 2, 0), r, box(w * 0.22, h * 0.5, 0.04, C.navy, 0, h * 0.25, d / 2 + 0.01));
  }
  function tree(h) { return group(cyl(0.07, 0.3, C.woodDark, 0, 0.15, 0, 10), mesh(new T.ConeGeometry(0.32, h, 16), clay(C.green), 0, 0.3 + h / 2, 0)); }

  /* ---------- The scenes: one per lesson. Each returns the pieces that stand on the tile. ---------- */
  const CENAS = {

    /* Cidadania europeia: the citizen inside the circle of twelve stars */
    'cidadania-europeia': { rim: C.orange, build() {
      const g = group(cyl(2.05, 0.12, C.blue, 0, 0.06, 0, 64));
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.add(at(lie(solid(star(0.3, 0.125), 0.12, clay(C.gold, { roughness: 0.6 }))), Math.sin(a) * 1.55, 0.18, Math.cos(a) * 1.55)); }
      g.add(at(pawn(C.orange, { dot: true, size: 1.05 }), 0, 0.12, 0));
      return g;
    } },

    /* O trabalho: the worker beside two gears that turn each other */
    'o-trabalho': { rim: C.orange, build() {
      const big = lie(solid(gear(12, 1.45, 1.17, 0.3), 0.36, C.navy, 0.03)), small = lie(solid(gear(8, 0.98, 0.72, 0.22), 0.36, C.apricot, 0.03));
      small.rotation.z = 0.2;
      return group(at(big, -1.35, 0.3, -0.25), cyl(0.3, 0.75, C.grey, -1.35, 0.375, -0.25), at(small, 0.92, 0.3, 0.35), cyl(0.22, 0.75, C.grey, 0.92, 0.375, 0.35),
        at(pawn(C.orange, { dot: true, size: 1.0 }), 2.6, 0, 1.15, -0.5));
    } },

    /* Fatores e processos de aprendizagem: a maze to learn (Tolman) with a bell at the end (Pavlov) */
    'm4-aprendizagem': { rim: C.blue, build() {
      const g = group(), H = 0.38, wall = clay(C.blue);
      // walls as [x1, z1, x2, z2] on a grid of 1-unit cells; the way in is at the front right
      [[-2.5, -1.5, 2.5, -1.5], [-2.5, 1.5, 1.5, 1.5], [-2.5, -1.5, -2.5, 1.5], [2.5, -1.5, 2.5, 1.5],
        [1.5, 1.5, 1.5, -0.5], [0.5, -1.5, 0.5, 0.5], [-0.5, 1.5, -0.5, -0.5], [-1.5, -1.5, -1.5, 0.5]].forEach(([x1, z1, x2, z2]) => {
        g.add(box(Math.abs(x2 - x1) + 0.16, H, Math.abs(z2 - z1) + 0.16, wall, (x1 + x2) / 2, H / 2, (z1 + z2) / 2));
      });
      const bell = mesh(new T.LatheGeometry([[0, 0.62], [0.09, 0.6], [0.16, 0.48], [0.22, 0.22], [0.33, 0.06], [0.37, 0]].map(([x, y]) => new T.Vector2(x, y)), 32), clay(C.gold, { roughness: 0.45, side: T.DoubleSide }));
      g.add(at(group(bell, ball(0.09, C.navy, 0, 0.02, 0), ball(0.07, C.gold, 0, 0.66, 0)), -2, 0.02, 0.5));
      g.children[g.children.length - 1].scale.setScalar(1.5);
      g.add(at(pawn(C.orange, { dot: true, size: 0.8 }), 2, 0, 1.8, -0.3));
      return g;
    } },

    /* Culturas de urbanismo e mobilidade: a street with houses, a block of flats and the bus */
    'clc6': { rim: C.green, build() {
      const g = group(box(7.0, 0.04, 1.0, C.road, 0, 0.02, 1.25));
      for (let x = -2.8; x <= 2.81; x += 0.8) g.add(box(0.36, 0.045, 0.07, C.white, x, 0.022, 1.25));           // the dashes on the road
      const flats = group(box(1.15, 2.5, 1.0, C.navy, 0, 1.25, 0));
      for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) flats.add(box(0.2, 0.24, 0.04, (r + c) % 3 ? C.cream : C.gold, -0.32 + c * 0.32, 0.5 + r * 0.42, 0.51));
      g.add(at(flats, -2.4, 0, -0.75), at(house(1.25, 0.85, 1.0, C.cream, C.orange), -0.55, 0, -0.7), at(house(1.05, 0.75, 0.9, C.peach, C.navy), 1.05, 0, -0.85), at(house(1.0, 0.7, 0.9, C.cream, C.green), 2.6, 0, -0.6));
      g.add(at(tree(0.75), -1.45, 0, -0.1), at(tree(0.6), 0.3, 0, -0.2), at(tree(0.8), 1.85, 0, -0.1));
      const bus = group(box(1.5, 0.6, 0.62, C.orange, 0, 0.5, 0), box(1.3, 0.22, 0.64, C.cream, -0.02, 0.6, 0), box(1.52, 0.06, 0.64, C.orange, 0, 0.6, 0));
      [-0.45, 0.45].forEach(x => [-0.3, 0.3].forEach(z => { const w = cyl(0.16, 0.1, C.navy, x, 0.18, z, 18); w.rotation.x = Math.PI / 2; bus.add(w); }));
      g.add(at(bus, 0.9, 0.03, 1.25));
      return g;
    } },

    /* Saúde: língua e comunicação: two people talking about health */
    'clc3': { rim: C.green, build() {
      const b = solid(bubble(2.7, 1.75, 0.38), 0.3, C.white, 0.04), h = solid(heart(), 0.22, clay(C.orange, { roughness: 0.6 }), 0.04);
      h.scale.setScalar(0.9);
      return group(at(b, 0.25, 2.25, -0.3), at(h, 0.25, 2.2, -0.02), at(pawn(C.green, { size: 1.05 }), -1.75, 0, 0.5, 0.4), at(pawn(C.navy, { size: 1.05 }), 2.0, 0, 0.7, -0.5));
    } },

    /* Processos identitários: the ship of Theseus, with some planks already replaced */
    'cp4': { rim: C.plum, build() {
      const g = group(at(lie(solid(roundRect(6.6, 4.0, 0.4), 0.08, clay(C.water, { roughness: 0.4 }))), 0, 0.04, 0));
      const side = new T.Shape();
      side.moveTo(-1.45, 0); side.lineTo(1.35, 0); side.lineTo(2.2, 0.85); side.lineTo(1.5, 0.7); side.lineTo(-1.6, 0.7); side.lineTo(-2.05, 0.95); side.closePath();
      const ship = group(solid(side, 1.05, C.wood, 0.05));
      // planks on the side we see: old wood, and three new ones in a lighter colour
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
        const novo = (r === 0 && c === 1) || (r === 1 && c === 3) || (r === 2 && c === 0);
        ship.add(box(0.66, 0.17, 0.05, novo ? C.apricot : C.woodDark, -1.02 + c * 0.7 + (r % 2) * 0.08, 0.13 + r * 0.21, 0.58));
      }
      ship.add(cyl(0.06, 2.5, C.woodDark, 0.1, 1.95, 0, 12), box(1.3, 0.05, 0.05, C.woodDark, 0.1, 2.75, 0));
      ship.add(at(solid(roundRect(1.5, 1.55, 0.08), 0.05, C.cream), 0.1, 1.95, 0.06), at(solid(triangle(0, 0, 0.5, 0.16, 0, 0.32), 0.04, C.orange), 0.14, 3.0, 0));
      g.add(at(ship, -0.2, 0.1, -0.2, 0.25));
      // two old planks left on the quay
      g.add(at(box(1.1, 0.1, 0.22, C.woodDark, 0, 0, 0), 2.35, 0.13, 1.6, 0.5), at(box(1.0, 0.1, 0.22, C.woodDark, 0, 0, 0), 2.2, 0.23, 1.55, -0.25));
      return g;
    } },

    /* Processos sociais de mudança: one push and everything changes, one piece after the other */
    'cp2': { rim: C.plum, build() {
      const g = group(), tones = [C.navy, C.navy, C.plum, C.plum, C.plum, C.orange, C.orange, C.apricot, C.apricot, C.apricot];
      const lean = [84, 70, 52, 30, 10, 0, 0, 0, 0, 0];      // degrees: the first ones are already falling
      let x = -2.45;
      lean.forEach((deg, i) => {
        const piece = group(box(0.16, 1.05, 0.62, clay(tones[i], { roughness: 0.6 }), 0, 0.525, 0));
        piece.rotation.z = -deg * Math.PI / 180;
        g.add(at(piece, x, 0, 0)); x += deg > 60 ? 0.62 : 0.5;
      });
      const row = at(g, 0.2, 0, 0.1, 0.22);
      return group(row, at(pawn(C.orange, { dot: true, size: 0.95 }), -3.0, 0, 1.25, 0.9));
    } },

    /* Construção de projetos pessoais e sociais: from the plan on the ground to the flag on top */
    'cp8': { rim: C.plum, build() {
      const g = group(), S = 0.82, tones = [C.navy, C.plum, C.apricot, C.plum, C.orange, C.navy];
      let n = 0;
      [1, 2, 3].forEach((high, col) => { for (let k = 0; k < high; k++) g.add(box(S - 0.04, S - 0.04, S * 1.3, clay(tones[n++], { roughness: 0.7 }), 0.35 + col * S, S / 2 + k * S, -0.5)); });
      g.add(cyl(0.035, 1.1, C.navy, 0.35 + 2 * S, 3 * S + 0.55, -0.5, 10), at(solid(triangle(0, 0, 0.6, 0.2, 0, 0.4), 0.04, C.orange), 0.37 + 2 * S, 3 * S + 0.72, -0.5));
      g.add(at(pawn(C.orange, { dot: true, size: 0.8 }), 0.35 + S, 2 * S, -0.45, -0.3));
      // the plan: a blue sheet with a drawing
      const plan = group(box(2.3, 0.04, 1.6, C.blue, 0, 0.02, 0), box(1.7, 0.045, 0.04, C.cream, 0, 0.022, -0.5), box(0.04, 0.045, 1.0, C.cream, -0.85, 0.022, 0), box(0.04, 0.045, 1.0, C.cream, 0.85, 0.022, 0), box(1.7, 0.045, 0.04, C.cream, 0, 0.022, 0.5), box(0.04, 0.045, 1.0, C.cream, 0.2, 0.022, 0));
      g.add(at(plan, -2.0, 0, 0.9, 0.18));
      return g;
    } },

    /* ----- Themes still to come (the home page shows them unpainted until they have a site) ----- */

    /* Cultura global ou globalização das culturas?: people of every colour around the same globe */
    'cultura-global': { rim: C.orange, build() {
      const g = group(cyl(0.75, 0.14, C.navy, 0, 0.07, 0), cyl(0.1, 0.7, C.navy, 0, 0.45, 0, 12), ball(1.15, clay(C.blue, { roughness: 0.6 }), 0, 1.85, 0));
      const ring = mesh(new T.TorusGeometry(1.32, 0.05, 10, 48), clay(C.gold), 0, 1.85, 0); ring.rotation.x = Math.PI / 2.25; g.add(ring);
      [[C.orange, -2.5, 0.9], [C.green, -1.5, 1.6], [C.plum, 1.6, 1.6], [C.navy, 2.6, 0.8], [C.apricot, 2.4, -1.0], [C.gold, -2.4, -1.0]].forEach(([c, x, z]) => g.add(at(pawn(c, { size: 0.75 }), x, 0, z)));
      return g;
    } },

    /* O ser humano e a Terra: a person, a tree and water */
    'ser-humano-e-a-terra': { rim: C.orange, build() {
      const tronco = cyl(0.2, 1.5, C.woodDark, -1.4, 0.75, -0.4, 14);
      const copa = group(ball(1.0, C.green, -1.4, 2.1, -0.4), ball(0.75, C.green, -2.1, 1.75, -0.2), ball(0.7, C.green, -0.75, 1.8, -0.5));
      return group(at(lie(solid(roundRect(3.0, 2.0, 0.9), 0.08, clay(C.water, { roughness: 0.4 }))), 1.6, 0.04, 0.9), tronco, copa,
        mesh(new T.SphereGeometry(1.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), clay(0x8FA36B), 2.4, 0, -1.3), at(pawn(C.orange, { dot: true, size: 0.95 }), 0.2, 0, 0.3, 0.3));
    } },

    /* As organizações do trabalho: who is above whom */
    'organizacoes-do-trabalho': { rim: C.orange, build() {
      const g = group(), S = 1.0;
      [[3, 0, C.navy], [2, 1, C.plum], [1, 2, C.apricot]].forEach(([n, andar, cor]) => {
        for (let i = 0; i < n; i++) g.add(box(S - 0.06, S - 0.06, 1.3, clay(cor, { roughness: 0.7 }), (i - (n - 1) / 2) * S, S / 2 + andar * S, -0.3));
      });
      g.add(at(pawn(C.orange, { size: 0.7 }), 0, 3 * S, -0.3), at(pawn(C.green, { size: 0.7 }), -2.6, 0, 1.2, 0.5), at(pawn(C.green, { size: 0.7 }), -1.7, 0, 1.5, 0.3), at(pawn(C.green, { size: 0.7 }), 2.4, 0, 1.3, -0.4));
      return g;
    } },

    /* Das economias-mundo à economia global: coins and containers that cross the world */
    'economia-global': { rim: C.orange, build() {
      const g = group(), ouro = clay(C.gold, { roughness: 0.45 });
      [[-2.4, 0.6, 5], [-1.6, 1.2, 3], [-2.5, 1.6, 2]].forEach(([x, z, n]) => { for (let k = 0; k < n; k++) g.add(cyl(0.42, 0.14, ouro, x, 0.07 + k * 0.16, z)); });
      [[0.3, 0, C.orange], [0.3, 1, C.blue], [1.9, 0, C.green], [1.9, 1, C.plum], [1.1, 2, C.navy]].forEach(([x, andar, cor]) => g.add(box(1.5, 0.72, 0.9, clay(cor, { roughness: 0.7 }), x, 0.38 + andar * 0.76, -0.5)));
      g.add(at(pawn(C.orange, { dot: true, size: 0.85 }), 0.4, 0, 1.4, 0.2));
      return g;
    } },

    /* Organizações internacionais: countries around the same table */
    'organizacoes-internacionais': { rim: C.orange, build() {
      const g = group(cyl(1.7, 0.16, C.cream, 0, 0.75, 0, 48), cyl(0.3, 0.7, C.navy, 0, 0.35, 0, 16), ball(0.42, clay(C.blue, { roughness: 0.6 }), 0, 1.25, 0));
      [C.orange, C.green, C.plum, C.navy, C.gold, C.apricot, C.blue].forEach((c, i, a) => { const t = i / a.length * Math.PI * 2 + 0.3; g.add(at(pawn(c, { size: 0.8 }), Math.sin(t) * 2.35, 0, Math.cos(t) * 1.75, t + Math.PI)); });
      return g;
    } },

    /* A construção da democracia: a queue to vote */
    'construcao-da-democracia': { rim: C.orange, build() {
      const voto = box(0.8, 1.0, 0.05, C.white, 0, 1.95, 0); voto.rotation.z = 0.14;
      const urna = group(box(1.9, 1.4, 1.5, C.blue, 0, 0.7, 0), box(1.1, 0.04, 0.16, C.navy, 0, 1.41, 0), voto);
      return group(at(urna, -1.8, 0, -0.3, 0.2), at(pawn(C.orange, { dot: true, size: 0.9 }), -0.1, 0, 0.5, -0.6), at(pawn(C.green, { size: 0.9 }), 1.2, 0, 0.8, -0.6), at(pawn(C.plum, { size: 0.9 }), 2.4, 0, 1.1, -0.6));
    } },

    /* A região e o espaço nacional: this place on the map */
    'regiao-e-espaco-nacional': { rim: C.orange, build() {
      const monte = (r, x, z, cor) => mesh(new T.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), clay(cor), x, 0, z);
      const bico = mesh(new T.ConeGeometry(0.42, 1.0, 24), clay(C.orange, { roughness: 0.6 }), 0, 0.5, 0); bico.rotation.x = Math.PI;
      const alfinete = group(bico, ball(0.5, clay(C.orange, { roughness: 0.6 }), 0, 1.25, 0), ball(0.17, C.white, 0, 1.25, 0.4));
      return group(monte(1.7, -1.6, -0.5, 0x8FA36B), monte(1.15, 1.3, -1.1, C.green), at(lie(solid(roundRect(2.6, 1.3, 0.6), 0.08, clay(C.water, { roughness: 0.4 }))), 2.1, 0.04, 1.2),
        at(house(0.8, 0.6, 0.7, C.cream, C.orange), -0.2, 0, 1.3), at(house(0.7, 0.5, 0.7, C.peach, C.navy), -1.3, 0, 1.6), at(alfinete, 0.5, 0, 0.2));
    } },

    /* De Alexandria à Era Digital: from the column and the scroll to the computer */
    'alexandria-era-digital': { rim: C.orange, build() {
      const coluna = group(box(1.0, 0.2, 1.0, C.cream, 0, 0.1, 0), cyl(0.36, 2.2, C.cream, 0, 1.3, 0, 20), box(0.95, 0.22, 0.95, C.cream, 0, 2.5, 0));
      const rolo = cyl(0.16, 1.3, C.peach, 0, 0.16, 0, 16); rolo.rotation.z = Math.PI / 2;
      const ecra = box(1.9, 1.25, 0.1, C.navy, 0, 0.72, -0.62); ecra.rotation.x = -0.22;
      const vidro = box(1.65, 1.0, 0.02, C.blue, 0, 0.74, -0.55); vidro.rotation.x = -0.22;
      const portatil = group(box(1.9, 0.12, 1.3, C.grey, 0, 0.06, 0), ecra, vidro);
      return group(at(coluna, -2.3, 0, -0.5), at(group(rolo, cyl(0.2, 0.1, C.orange, -0.6, 0.16, 0, 16), cyl(0.2, 0.1, C.orange, 0.6, 0.16, 0, 16)), -0.9, 0, 1.2, 0.4), at(portatil, 1.7, 0, 0.1, -0.35));
    } },

    /* ---- Themes still to come (Psicologia) ---- */

    /* Processos relacionais e comportamento profissional: people linked to one another, each in a place of the circle */
    'processos-relacionais': { rim: C.blue, build() {
      const g = group(at(lie(mesh(new T.TorusGeometry(1.75, 0.07, 10, 64), clay(C.gold, { roughness: 0.6 }))), 0, 0.62, 0));
      [C.orange, C.blue, C.green, C.plum, C.navy].forEach((c, i) => { const a = i / 5 * Math.PI * 2 + 0.3; g.add(at(pawn(c, { size: 0.85, dot: i === 0 }), Math.sin(a) * 1.75, 0, Math.cos(a) * 1.75, a + Math.PI)); });
      return g;
    } },

    /* Da diferença dos comportamentos à diferenciação na intervenção: different people, a different step for each, the same height */
    'diferenciacao-na-intervencao': { rim: C.blue, build() {
      const g = group(), S = 0.62;
      [[1.05, 0, C.navy, -2.0], [0.85, 1, C.orange, 0], [0.62, 2, C.plum, 2.0]].forEach(([size, caixas, c, x]) => {
        for (let k = 0; k < caixas; k++) g.add(box(1.1, S, 1.1, clay(k % 2 ? C.apricot : C.blue, { roughness: 0.7 }), x, S / 2 + k * S, 0));
        g.add(at(pawn(c, { size: size }), x, caixas * S, 0));
      });
      g.add(box(6.2, 0.08, 0.08, C.gold, 0, 2.05, 0.6));   // the line all three now reach
      return g;
    } },
  };

  /* ---------- Turning a scene into a picture ---------- */
  let renderer;
  /** Draws the scene called `nome` and returns the picture as a data address (WebP where the browser can write it, otherwise PNG).
   *  cru = true gives the unpainted version (one pale clay for everything), used for themes that are still to come. */
  function imagem(nome, cru = false, largura = 800, altura = 450) {
    const cena = CENAS[nome];
    if (!renderer) {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    }
    renderer.setPixelRatio(1); renderer.setSize(largura, altura, false);
    const scene = new T.Scene();
    scene.add(new T.HemisphereLight(0xffffff, 0xb8b0a0, 1.9));
    const sun = new T.DirectionalLight(0xfff0dc, 2.2);
    sun.position.set(-7, 14, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 40 });
    sun.shadow.bias = -0.0006; sun.shadow.radius = 4;
    const pecas = group(tile(cena.rim), cena.build());
    if (cru) { const barro = clay(0xE3DCCE), base = clay(0xF4F0E8); pecas.traverse(o => { if (o.isMesh) o.material = barro; }); pecas.children[0].children[0].material = base; }
    scene.add(sun, pecas);
    const camera = new T.PerspectiveCamera(24, largura / altura, 0.1, 100);
    camera.position.set(5.4, 6.9, 11.8); camera.lookAt(0.1, 0.25, 0.15);
    renderer.render(scene, camera);
    const url = renderer.domElement.toDataURL('image/webp', 0.9);
    scene.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    return url;
  }

  window.CAPAS = { nomes: Object.keys(CENAS), imagem };
})();
