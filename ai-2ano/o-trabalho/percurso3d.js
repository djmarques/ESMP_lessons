/* ==========================================================================
   percurso3d.js — «Do Toyotismo ao desemprego»: the 3D pictures of lesson 6.
   Loaded BEFORE industria3d.js, whose engine (camera, labels, arrows, heights) draws them.
   Needs estudio3d.js, modelos3d.js and modelos-tema.js (people, cars, tables, buildings).

   The worker we follow always wears an ORANGE shirt; whoever gives the orders wears a
   navy jacket and a tie. There is no board: each moment of the story has its own real place (a SET).

     sets        percurso   the four places of the lesson, side by side
                 ford       the moving line, identical cars, the full warehouse
                 toyota     the order first; the team and the boss at one table; then one car
                 casa       the worker at home, linked to the company
                 mesa       one worker facing one employer: the individual contract
                 coletivo   the union and the employers' association: the collective agreement
                 fecha      the factory moves to another country; the job centre
                 conta      16 people: who counts for the unemployment rate

     slides      s-sx-abertura   percurso, ford, toyota        s-sx-casa   toyota, casa
                 s-sx-mesa       casa, mesa, coletivo          s-sx-fila   coletivo, fecha, conta
                 s-sx-fim        percurso (one idea per place)

   To change what a slide shows, edit its list in SLIDES (one set per build). The sentences and
   the definitions are in index.html (.i3d-leg): S.liga(name, target, show) draws the arrow
   from the definition with data-def="name" to the thing it defines.
   Code comments in English; every text students read in European Portuguese.
   ========================================================================== */
(window.INDUSTRIA3D_CENAS = window.INDUSTRIA3D_CENAS || []).push(function (SCENES, API) {
  'use strict';
  const { T, E, lights, ease, clamp, smooth, SOM } = API;
  const P = E.props, { MAT, laca, fosco, brilho, group, rbox, cyl, ball, anchor } = E.H;
  const LARANJA = 0xE58F5C;                                 // the shirt of the worker we follow
  const at = (o, x, y, z, ry) => { o.position.set(x, y, z); if (ry !== undefined) o.rotation.y = ry; return o; };
  const FRENTE = -Math.PI / 2, ESQ = Math.PI;               // turned to the camera; turned to the left
  const EU = o => Object.assign({ n: 0, camisola: LARANJA, cabelo: 0x5A3E2B }, o);
  const CHEFE = o => Object.assign({ n: 4, casaco: true, cabelo: 0x8A8F94 }, o);
  const moedas = n => { const g = group(); for (let i = 0; i < n; i++) g.add(cyl(0.13, 0.045, MAT.moeda, ((i * 7) % 3 - 1) * 0.01, i * 0.048, 0, 24)); return g; };
  /** A row of dots on the page: a path. */
  const trilho = (g, a, b, n) => { for (let i = 0; i < n; i++) { const u = i / (n - 1); const d = cyl(0.07, 0.012, laca('laranja'), a[0] + (b[0] - a[0]) * u, 0, a[1] + (b[1] - a[1]) * u, 14); d.castShadow = false; g.add(d); } };
  /** A thin line drawn on the page around a group of people. */
  function contorno(w, d, color) {
    const s = new T.Shape(), r = 0.5, f = (sh, W, D) => { sh.moveTo(-W + r, -D); sh.lineTo(W - r, -D); sh.absarc(W - r, -D + r, r, -Math.PI / 2, 0); sh.lineTo(W, D - r); sh.absarc(W - r, D - r, r, 0, Math.PI / 2); sh.lineTo(-W + r, D); sh.absarc(-W + r, D - r, r, Math.PI / 2, Math.PI); sh.lineTo(-W, -D + r); sh.absarc(-W + r, -D + r, r, Math.PI, Math.PI * 1.5); };
    f(s, w / 2, d / 2); const hole = new T.Path(); f(hole, w / 2 - 0.07, d / 2 - 0.07); s.holes.push(hole);
    const m = new T.Mesh(new T.ShapeGeometry(s, 8), new T.MeshBasicMaterial({ color })); m.rotation.x = -Math.PI / 2; m.position.y = 0.012; return m;
  }

  /* ======================================================================
     SETS. Each one: (S, on) => { g, box, dir, frame(t, dt, age) }
       on(step) says whether this set is on stage; age = seconds since it came on stage.
     ====================================================================== */
  const SETS = {
    percurso(S, on, fim) {
      const g = group(), X = [-10.2, -3.4, 3.4, 10.2];
      const fab = at(P.fabricaGrande('FÁBRICA'), X[0], 0, -1.2), casa = at(P.casaAberta(), X[1], 0, -1.2);
      const m = group(P.mesa(2.4, 1.2), at(P.sentado(EU()), -1.75, 0, 0), at(P.sentado(CHEFE()), 1.75, 0, 0, ESQ), at(P.folha(['CONTRATO'], 0.6, 0.8, { deitada: true }), 0, 0.98, 0)); at(m, X[2], 0, -0.6);
      const ce = at(P.centroEmprego(), X[3], 0, -1.2); casa.scale.setScalar(0.92); fab.scale.setScalar(0.9);
      const sec = group(P.mesa(1.3, 0.8), at(P.portatil(), 0.05, 0.98, 0)); at(sec, X[1] + 0.35, 0.08, -0.7); const quem = at(P.sentado(EU()), X[1] - 0.95, 0.08, -0.7);
      g.add(fab, casa, m, ce, sec, quem);
      for (let i = 0; i < 3; i++) g.add(at(P.figurante({ n: i + 1 }, 'pe'), X[3] - 1.9 + i * 0.85, 0, 0.9, 0));
      trilho(g, [X[0] - 1.5, 2.6], [X[3] + 1.5, 2.6], 48);
      const eu = P.figurante(EU(), 'anda'); g.add(eu);
      const nomes = ['1 · a fábrica', '2 · a casa', '3 · a mesa das regras', '4 · o centro de emprego'], H = [4.3, 4.35, 2.7, 2.7];
      const ideias = [['Toyotismo', 'produzir só o que é pedido'], ['Teletrabalho', 'trabalhar à distância'], ['Contrato coletivo', 'sindicato + associação<br>de empregadores'], ['Taxa de desemprego', 'desempregados ÷<br>população ativa × 100']];
      X.forEach((x, i) => { if (fim) S.label(`<b>${ideias[i][0]}</b>${ideias[i][1]}`, 'i3d-nota p3d-ideia', [x, H[i], -1.2], 0, on, { em: [x, i % 2 ? 5.0 : 6.7, -1.2] }); else S.label(nomes[i], 'i3d-nota i3d-forte', [x, H[i], -1.2], 0, on); });
      if (!fim) S.label('o trabalhador', 'i3d-pessoa', eu, -0.1, on, { baixo: true });
      return { g, box: [-12.2, 0, -2.0, 12.2, fim ? 8.2 : 5.0, 2.2], dir: [0, 0.3, 1], frame(t) { const u = (t * 0.045) % 1; at(eu, X[0] - 1.5 + u * (X[3] - X[0] + 3), Math.abs(Math.sin(t * 5)) * 0.05, 2.6, 0); } };
    },

    ford(S, on) {
      const g = group(rbox(11.4, 0.16, 1.5, MAT.feltro, -1.9, 0.46, 0, 0.06)), who = [], cars = [];
      for (let i = 0; i < 6; i++) for (const z of [-0.6, 0.6]) g.add(rbox(0.14, 0.46, 0.14, MAT.ferro, -7.2 + i * 2.1, 0, z, 0.02));
      for (const z of [-0.76, 0.76]) g.add(rbox(11.5, 0.12, 0.08, MAT.prata, -1.9, 0.5, z, 0.02));
      [-6.2, -3.8, -1.4, 1.0].forEach((x, i) => { const p = at(P.pessoa(i === 2 ? EU() : { n: i + 1 }), x, 0, -1.35, FRENTE); g.add(p); who.push(p); });
      const prototipo = P.funde(P.fordT()).geometry, carro = () => { const c = new T.Mesh(prototipo, cars.mat = cars.mat || P.funde(group(rbox(0.1, 0.1, 0.1, MAT.ferro))).material); c.castShadow = c.receiveShadow = true; return c; };
      for (let i = 0; i < 4; i++) { const c = carro(); g.add(c); cars.push(c); }
      // the warehouse: three floors full of the same car
      const A = group(rbox(0.16, 4.3, 0.16, MAT.nogueira, -2.35, 0, 0.9, 0.02), rbox(0.16, 4.3, 0.16, MAT.nogueira, 2.35, 0, 0.9, 0.02), rbox(4.9, 4.3, 0.1, fosco(0xE9DDC9), 0, 0, -1.1, 0.02));
      for (let f = 0; f < 3; f++) { if (f) A.add(rbox(4.8, 0.1, 2.0, MAT.carvalho, 0, f * 1.4 - 0.1, -0.05, 0.02)); for (const x of [-1.15, 1.15]) A.add(at(carro(), x, f * 1.4, 0)); }
      A.add(rbox(5.3, 0.14, 2.5, MAT.telhado, 0, 4.3, -0.05, 0.03)); at(A, 7.6, 0, -0.4); g.add(A);
      const cl = at(P.pessoa({ n: 2, longo: true, saia: true, camisola: 0x9FCBE0 }), 4.2, 0, 2.0, -0.5); g.add(cl);
      S.label('linhas de montagem caras', 'i3d-nota', [-5.6, 0.6, 0.8], 0, on, { baixo: true });
      S.label('sempre a mesma tarefa, sem autonomia', 'i3d-nota', who[2], 2.6, on);
      S.label('armazém cheio de carros iguais', 'i3d-nota i3d-forte', [7.6, 4.5, 0], 0, on);
      S.label('Queria um azul!', 'i3d-fala', cl, 2.65, on, { seta: false });
      return { g, box: [-7.7, 0, -1.8, 10.2, 5.0, 2.3], dir: [-0.05, 0.3, 1], frame(t) {
        cars.forEach((c, i) => { const u = (t * 0.05 + i / cars.length) % 1; at(c, -7 + u * 10.3, 0.62, 0); c.scale.setScalar(Math.max(0.001, clamp(Math.min(u, 1 - u) * 14))); });
        who.forEach(p => { const a = Math.sin(t * 3.4) * 0.25; p.userData.armR.rotation.z = 1.05 + a; p.userData.armL.rotation.z = 1.05 - a; });   // all of them, the same gesture
        cl.userData.armR.rotation.z = 1.2 + Math.sin(t * 2) * 0.1;
      } };
    },

    toyota(S, on, resumo) {
      const g = group(P.mesaRedonda(1.25)), team = [];
      [[EU(), -1.95, -0.35, -0.15], [{ n: 1 }, -0.75, -1.75, FRENTE + 0.3], [{ n: 3, longo: true }, 0.75, -1.75, FRENTE - 0.3], [CHEFE(), 1.95, -0.35, ESQ + 0.15]].forEach(([o, x, z, r]) => { const p = at(P.pessoa(o), x, 0, z, r); team.push(p); g.add(p); });
      const cl = at(P.pessoa({ n: 2, longo: true, saia: true, camisola: 0x9FCBE0 }), -6.0, 0, 0.7, 0); g.add(cl);
      const ped = P.folha(['ENCOMENDA', '1 carro', 'azul'], 0.8, 0.95), car = P.carro('rio'); g.add(ped, car);
      const fim = anchor(g, 4.6, 0.9, 0.5), mesa = anchor(g, 0, 3.0, -1.6); trilho(g, [-4.9, 0.7], [-1.7, 0.45], 9); trilho(g, [1.7, 0.45], [3.0, 0.5], 4);
      S.label('1.º a encomenda', 'i3d-fala', ped, 1.05, s => on(s) && S.idade < 2.8, { seta: false });
      S.label('cliente', 'i3d-pessoa', cl, 2.7, on);
      S.label('quem manda', 'i3d-pessoa', team[3], 2.3, on, { lado: 1, perto: true });
      S.label('o trabalhador', 'i3d-pessoa', team[0], 2.3, on, { lado: -1, perto: true });
      S.label('2.º o produto', 'i3d-fala', car, 1.15, (s) => on(s) && car.scale.x > 0.8, { seta: false });
      S.liga('toyotismo', mesa, on); S.liga('justintime', fim, s => on(s) && car.scale.x > 0.8);
      return { g, box: [-6.7, 0, -2.0, 6.0, 3.3, 1.6], dir: [0, 0.34, 1], frame(t, dt, age) {
        const a = resumo ? 9 : age, u = smooth((a - 1) / 1.6), k = resumo ? 1 : smooth((a - 3.2) / 0.8);
        ped.position.set(-5.25 + u * 5.25, 1.35 + Math.sin(u * Math.PI) * 1.0 - u * 0.36, 0.7 - u * 0.35); ped.rotation.x = -0.45 * u;
        cl.userData.armR.rotation.z = 1.3 * (1 - u) + 0.1; team.forEach((p, i) => { p.userData.armR.rotation.z = u > 0.9 ? 0.95 + Math.sin(t * 2 + i) * 0.12 : 0.15; });
        car.scale.setScalar(Math.max(0.001, k)); at(car, 4.6, 0, 0.5, -0.35);
      } };
    },

    casa(S, on, pergunta) {
      const casa = P.casaAberta(), g = group(at(casa, -3.4, 0, -0.4)), eu = P.sentado(EU()), sec = group(P.mesa(1.7, 1.0), at(P.portatil(['empresa']), 0.0, 0.98, 0), at(P.telemovel(), 0.5, 0.98, 0.25));
      at(sec, -2.9, 0.08, 0.35); at(eu, -4.35, 0.08, 0.35); g.add(sec, eu);
      const emp = at(P.empresa(), 4.3, 0, -1.0); g.add(emp); const ch = at(P.pessoa(CHEFE()), 2.6, 0, 1.0, ESQ); g.add(ch);
      const curva = new T.CatmullRomCurve3([[-2.8, 1.5, 0.3], [-1.6, 3.0, 1.3], [1.2, 4.9, 0.8], [4.0, 4.3, -0.6]].map(p => new T.Vector3(...p))), dados = Array.from({ length: 12 }, () => { const b = ball(0.09, brilho(0x5F9AC0, 0.6), 0, 0, 0, 12); b.castShadow = false; g.add(b); return b; });
      S.label('internet', 'i3d-nota', [0.4, 4.75, 0.9], 0, on);
      S.label('o trabalhador', 'i3d-pessoa', eu, 2.35, on);
      if (pergunta) S.label('Quem decide o salário,<br>o horário e as férias?', 'i3d-fala', [-0.3, 2.6, 1.2], 0, on, { seta: false });
      else S.label('a empresa', 'i3d-nota', [4.3, 4.3, 0], 0, on);
      S.liga('teletrabalho', anchor(sec, 0, 1.45, 0.1), on);
      return { g, box: [-5.9, 0, -1.6, 5.8, 5.2, 1.6], dir: [0.02, 0.24, 1], frame(t) { dados.forEach((d, i) => curva.getPointAt((t * 0.12 + i / dados.length) % 1, d.position)); eu.userData.armR.rotation.z = 1.0 + Math.sin(t * 7) * 0.05; eu.userData.armL.rotation.z = 1.0 - Math.sin(t * 7) * 0.05; ch.userData.armR.rotation.z = 0.7 + Math.sin(t * 1.5) * 0.15; } };
    },

    mesa(S, on) {
      const eu = at(P.sentado(EU()), -1.75, 0, 0), ch = at(P.sentado(CHEFE()), 1.75, 0, 0, ESQ), f = at(P.folha(['CONTRATO', 'individual'], 0.95, 1.05, { deitada: true }), -0.2, 0.98, 0.05), g = group(P.mesa(2.7, 1.4), eu, ch, f, at(moedas(9), 0.85, 0.98, 0.3), at(moedas(6), 1.1, 0.98, 0.05), at(moedas(4), 0.95, 0.98, -0.25));
      const caneta = cyl(0.018, 0.3, MAT.lacre, -0.45, 1.0, 0.35, 8); caneta.rotation.z = 0.5; g.add(caneta);
      S.label('o trabalhador, sozinho', 'i3d-pessoa', eu, 2.35, on);
      S.label('quem lhe paga o salário', 'i3d-pessoa', ch, 2.35, on);
      S.liga('individual', anchor(g, -0.35, 1.05, 0.3), on);
      return { g, box: [-2.7, 0, -1.0, 2.7, 2.75, 1.2], dir: [0, 0.42, 1], frame(t, dt, age) { const k = smooth((age - 1.2) / 0.8); eu.userData.armR.rotation.z = 0.6 + 0.5 * k; caneta.position.x = -0.45 + Math.sin(t * 5) * 0.06 * k; ch.userData.armR.rotation.z = 0.8; ch.userData.head.rotation.z = Math.sin(t * 1.3) * 0.05; } };
    },

    coletivo(S, on) {
      const g = group(P.mesa(3.4, 1.4)), cc = P.folha(['CONTRATO', 'COLETIVO', 'salário', 'horário', 'férias'], 1.5, 1.9), pes = [];
      const p = (o, x, z, r, sit) => { const q = at(sit ? P.sentado(o) : P.figurante(o, 'pe'), x, 0, z, r); g.add(q); pes.push(q); return q; };
      p(EU(), -2.1, 0.1, 0, true); p(CHEFE(), 2.1, 0.1, ESQ, true);
      [[1, -3.4, 0.7], [2, -3.3, -0.7], [3, -4.4, 0.0], [5, -4.5, 1.1], [4, -4.4, -1.2]].forEach(([n, x, z], i) => p({ n, longo: i % 2 === 1, camisola: [0x86AED0, 0x97BF92, 0xEBCB7C, 0xB39FD2, 0xDC9189][i] }, x, z, 0.15 - z * 0.1));
      [[CHEFE({ n: 1, cabelo: 0x3B2C24 }), 3.4, 0.7], [CHEFE({ n: 2, longo: true, cabelo: 0x6B4A34 }), 3.4, -0.7], [CHEFE({ n: 3, cabelo: 0x9A6B42 }), 4.5, 0.0]].forEach(([o, x, z]) => p(o, x, z, ESQ));
      at(cc, 0, 0.98, -0.25); cc.rotation.x = -0.12; g.add(cc);
      S.label('sindicato: os trabalhadores juntos', 'i3d-nota i3d-forte', [-3.6, 2.75, 0], 0, on, { seta: false });
      S.label('associação de empregadores', 'i3d-nota i3d-forte', [3.7, 2.75, 0], 0, on, { seta: false });
      S.liga('coletivo', anchor(g, -0.55, 2.5, -0.1), on);
      return { g, box: [-5.2, 0, -1.4, 5.2, 3.5, 1.7], dir: [0, 0.3, 1], frame(t, dt, age) { const k = smooth((age - 0.8) / 0.9); cc.scale.setScalar(Math.max(0.001, k)); pes[0].userData.armR.rotation.z = pes[1].userData.armR.rotation.z = 0.95 + Math.sin(t * 1.6) * 0.1; } };
    },

    fecha(S, on) {
      const g = group(), fab = P.fabricaGrande('FÁBRICA'), ce = P.centroEmprego(), eu = P.pessoa(EU()), cv = P.folha(['procuro', 'trabalho'], 0.62, 0.62), novos = [];
      ce.scale.setScalar(0.95); at(ce, -4.6, 0, -1.2); at(eu, -2.0, 0, 1.0, FRENTE - 0.35); at(cv, 0.62, 1.12, 0, Math.PI / 2); eu.add(cv); g.add(fab, ce, eu);
      const post = i => group(cyl(0.06, 1.0, MAT.nogueira, 0, 0, 0, 10), ball(0.08, MAT.latao, 0, 1.05, 0, 12)); for (let i = 0; i < 6; i++) g.add(at(post(), 1.4, 0, -3.2 + i * 1.15)); for (const y of [0.4, 0.8]) g.add(at(rbox(0.05, 0.06, 5.9, MAT.cal, 0, 0, 0, 0.01), 1.4, y, -0.35));
      g.add(at(P.letreiro('OUTRO PAÍS', 1.9, 0.42, { y: 0.55 }), 3.0, 0, 1.5), at(P.letreiro('FÁBRICA FECHADA', 2.2, 0.42, { y: 0.7, escuro: true }), -0.6, 0, -1.6));
      for (let i = 0; i < 3; i++) { const p = at(P.figurante({ n: i + 1, capacete: true }, 'anda'), 4.9 + i * 0.95, 0, 1.0, ESQ); g.add(p); novos.push(p); }
      const col = at(P.figurante({ n: 3, longo: true }, 'pe'), -3.3, 0, 0.75, ESQ + 0.6), col2 = at(P.figurante({ n: 1 }, 'pe'), -4.2, 0, 0.75, ESQ + 0.6); g.add(col, col2);
      S.label('a fábrica muda de país', 'i3d-nota i3d-forte', fab, 4.6, on, { seta: false });
      S.label('o trabalhador', 'i3d-pessoa', eu, -0.1, on, { baixo: true });
      S.liga('desempregado', anchor(eu, 0.35, 1.5, 0), on);
      return { g, box: [-6.8, 0, -2.0, 7.8, 4.8, 1.8], dir: [0, 0.34, 1], frame(t, dt, age) { const u = smooth((age - 0.7) / 3); at(fab, -0.8 + u * 5.8, Math.sin(u * Math.PI) * 1.3, -1.9); fab.scale.setScalar(0.92); novos.forEach((p, i) => p.scale.setScalar(Math.max(0.001, smooth((age - 3.6 - i * 0.25) / 0.6)))); eu.userData.armR.rotation.z = eu.userData.armL.rotation.z = 0.95; } };
    },

    conta(S, on) {
      const g = group(), LIVRO = laca('ouro'), folha = (p) => { const f = P.folha(['CV'], 0.42, 0.5); at(f, 0.5, 1.15, 0.0, Math.PI / 2); p.add(f); };
      for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) {
        const x = -3.3 + c * 1.45 + (c === 4 ? 0.7 : 0), z = -3.6 + r * 1.9, des = c === 4;
        const p = at(P.figurante(des ? (r ? EU() : { n: 3, longo: true, camisola: LARANJA }) : { n: r * 4 + c, longo: c % 2 === 1, camisola: 0x86AED0, capacete: c % 3 === 0 }, des ? 'trabalha' : 'pe'), x, 0, z, FRENTE); if (des) folha(p); g.add(p);
      }
      // the six inactive people: students, pensioners, someone who looks after the house
      [[{ n: 1, escala: 0.72 }, 'aluno'], [{ n: 3, longo: true, escala: 0.72 }, 'aluno'], [{ n: 0, cabelo: 0xE4E2DC }, 'bengala'], [{ n: 2, longo: true, saia: true, cabelo: 0xD8D6D0 }, 'bengala'], [{ n: 4, longo: true }, ''], [{ n: 2, cabelo: 0xCFCDC6 }, 'bengala']].forEach(([o, que], i) => {
        const p = at(P.figurante(Object.assign({ camisola: 0xC6CBCE }, o), 'pe'), -3.55 + i * 1.42, 0, 3.5, FRENTE); g.add(p);
        if (que === 'aluno') { const m = rbox(0.24, 0.6, 0.46, LIVRO, 0, 0, 0, 0.08); at(m, -0.3, 1.25, 0); p.add(m); } if (que === 'bengala') p.add(cyl(0.025, 1.05, MAT.nogueira, 0.18, 0, 0.42, 10));
      });
      g.add(at(contorno(8.9, 4.1, 0x22384C), 0, 0.012, -2.5), at(contorno(8.9, 1.5, 0x9AA3AA), 0, 0.012, 3.5));
      S.label('empregados: 8', 'i3d-nota', [-1.1, 2.7, -3.6], 0, on, { seta: false });
      S.label('desempregados: 2', 'i3d-nota p3d-d', [3.2, 2.75, -3.6], 0, on, { seta: false });
      S.label('população ativa: 10', 'i3d-nota i3d-forte', [-3.3, 0.05, -0.25], 0, on, { seta: false, baixo: true });
      S.label('inativos: 6 (não entram na conta)', 'i3d-nota', [0, 0.05, 4.35], 0, on, { seta: false, baixo: true });
      return { g, box: [-4.5, -0.3, -4.0, 4.5, 2.7, 4.5], dir: [0, 0.62, 1], frame() {} };
    },
  };

  /* ---------- Which set each build of each slide shows ---------- */
  const SLIDES = {
    's-sx-abertura': [['percurso'], ['ford'], ['toyota']],
    's-sx-casa': [['toyota', true], ['casa']],
    's-sx-mesa': [['casa', true], ['mesa'], ['coletivo']],
    's-sx-fila': [['coletivo'], ['fecha'], ['conta']],
    's-sx-fim': [['percurso', true]],
  };
  for (const id in SLIDES) {
    const lista = SLIDES[id];
    SCENES[id] = {
      build(S) {
        lights(S.scene, 14);
        S.sets = lista.map(([nome, opt], i) => { const s = SETS[nome](S, st => st === i, opt); S.scene.add(s.g); return s; });
        S.idade = 0;
      },
      cam(step, S) { const i = Math.min(step, lista.length - 1), s = S.sets[i]; return { box: s.box, dir: s.dir, corte: i }; },
      onStep(S) { S.idade = 0; SOM.play('clique'); },
      frame(S, dt, t, step) {
        const i = Math.min(step, lista.length - 1);
        S.idade += dt; S.sets.forEach((s, k) => { s.g.visible = k === i; }); S.sets[i].frame(t, dt, S.idade);
      },
    };
  }
});
