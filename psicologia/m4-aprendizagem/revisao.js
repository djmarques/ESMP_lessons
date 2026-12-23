/* revisao.js — the drawings of the lesson «Revisão no quadro: degraus 1 e 2».
   The drawing kit is in desenho.js. passo(n, …) shows its pieces at build n of the slide.

   The two exercises are tables at the top (HAB and CLA): change a word or a number there and
   the statement and its solution change together. */
(function () {
  const { COR, passo, em, texto, caixa, seta, pessoa } = DESENHO;
  const forte = (x, y, t, o) => texto(x, y, t, { b: 1, ...o });

  /* ---------- The two exercises ---------- */
  // Exercise 1: seconds that Rui spends looking at each train (invented numbers), and at the helicopter.
  const HAB = { segundos: [10, 6, 4, 2, 1], novo: 9 };
  // Classical conditioning always has the same four pieces; only the words change.
  const PAVLOV = { neutro: 'campainha', forte: 'comida', reacao: 'saliva' };
  const CLA = { neutro: 'cano range', forte: 'água gelada', reacao: 'encolhe-se' };

  /* The colours of the names, the same as in the rest of the module. */
  const NOME = {
    EN: { f: '#E6E9EC', c: COR.tinta }, EI: { f: COR.azulClaro, c: '#1F4E73' }, RI: { f: COR.azulClaro, c: '#1F4E73' },
    EC: { f: COR.laranja, c: '#fff' }, RC: { f: COR.laranja, c: '#fff' }
  };

  /* ---------- Small pictures ---------- */
  const comboio = (x, y, s = 1) => em(x, y, s, `<rect x="-90" y="-62" width="180" height="50" rx="12" fill="${COR.azul}"/><rect x="-90" y="-28" width="180" height="8" fill="${COR.amarelo}"/>`,
    [-72, -36, 0, 36].map(i => `<rect x="${i}" y="-54" width="26" height="20" rx="3" fill="${COR.azulClaro}"/>`).join(''), [-60, -30, 30, 60].map(i => `<circle cx="${i}" cy="-8" r="8" fill="${COR.tinta}"/>`).join(''));
  const helicoptero = (x, y, s = 1) => em(x, y, s, `<ellipse cx="0" cy="0" rx="34" ry="20" fill="${COR.laranja}"/><path d="M28 -4L78 -12V-2L30 8Z" fill="${COR.laranja}"/><path d="M-20 -2Q-14 -14 0 -14V2H-22Z" fill="${COR.azulClaro}"/>` +
    `<path d="M-54 -30H54M0 -30V-18M-26 28H26M-14 18V28M14 18V28M78 -22V6" stroke="${COR.tinta}" stroke-width="4" stroke-linecap="round"/>`);
  const bola = (x, y, r = 20) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${COR.tinta}" stroke-width="3"/><path d="M${x} ${y - r * .45}L${x + r * .43} ${y - r * .1}L${x + r * .27} ${y + r * .4}H${x - r * .27}L${x - r * .43} ${y - r * .1}Z" fill="${COR.tinta}"/>`;
  const campainha = (x, y, s = 1) => em(x, y, s, `<path d="M-30 0Q-26 -8 -24 -26Q-22 -52 0 -54Q22 -52 24 -26Q26 -8 30 0Z" fill="${COR.amarelo}" stroke="${COR.laranja}" stroke-width="3"/><circle cx="0" cy="6" r="7" fill="${COR.laranja}"/>`);
  const som = (x, y, n = 3, c = COR.laranja) => Array.from({ length: n }, (_, i) => `<path d="M${x + i * 12} ${y - 10 - i * 7}Q${x + 10 + i * 14} ${y} ${x + i * 12} ${y + 10 + i * 7}" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`).join('');
  const tigela = (x, y, s = 1) => em(x, y, s, `<path d="M-26 -26Q-14 -44 0 -32Q14 -46 26 -26Z" fill="${COR.cabelo}"/><path d="M-38 -26H38L28 0H-28Z" fill="${COR.azul}"/>`);
  const gotas = (x, y, n = 3) => Array.from({ length: n }, (_, i) => `<path d="M${x + i * 15} ${y}q-7 11 0 15q7 -4 0 -15Z" fill="${COR.azul}"/>`).join('');
  const cao = (x, y, s = 1) => em(x, y, s, `<path d="M-46 -2V-44Q-44 -58 -20 -58H22V-2H8V-26H-30V-2Z" fill="${COR.alperce}"/><path d="M-46 -50Q-64 -62 -58 -80" fill="none" stroke="${COR.alperce}" stroke-width="9" stroke-linecap="round"/>` +
    `<path d="M10 -52L20 -96Q46 -104 52 -84L74 -78Q80 -64 62 -60H40L30 -44Z" fill="${COR.alperce}"/><path d="M22 -96Q8 -90 10 -62Q24 -62 28 -88Z" fill="${COR.cabelo}"/><circle cx="46" cy="-83" r="3.5" fill="${COR.tinta}"/><circle cx="75" cy="-75" r="5" fill="${COR.tinta}"/>`);
  /** A shower. agua: true when the cold water is running. range: the pipe creaks. */
  const duche = (x, y, agua, range) => `<path d="M${x - 50} ${y}V${y - 142}H${x}V${y - 128}" fill="none" stroke="${COR.cinza}" stroke-width="8" stroke-linejoin="round"/><path d="M${x - 24} ${y - 114}Q${x} ${y - 138} ${x + 24} ${y - 114}Z" fill="${COR.cinza}"/>` +
    (agua ? [-16, -5, 6, 17].map((d, i) => `<path d="M${x + d} ${y - 106}V${y - 14 - (i % 2) * 12}" stroke="${COR.azul}" stroke-width="4" stroke-dasharray="11 8" stroke-linecap="round"/>`).join('') : '') +
    (range ? em(x - 74, y - 92, 1, `<path d="M0 -22L-22 -32M-2 0H-26M0 22L-22 32" stroke="${COR.laranja}" stroke-width="5" stroke-linecap="round"/>`) : '');
  /** Startle marks around a head; the bigger the reaction, the longer the marks. */
  const susto = (x, y, k) => k <= 0 ? '' : [-70, -35, 0, 35, 70].map(a => { const r = a * Math.PI / 180, q = 32, w = 32 + 30 * k;
    return `<path d="M${(x + Math.sin(r) * q).toFixed(1)} ${(y - Math.cos(r) * q).toFixed(1)}L${(x + Math.sin(r) * w).toFixed(1)} ${(y - Math.cos(r) * w).toFixed(1)}" stroke="${COR.laranja}" stroke-width="5" stroke-linecap="round"/>`; }).join('');

  /* ---------- The grid «antes, durante, depois» ----------
     p: the words (PAVLOV or CLA), or null for the empty grid that the students fill in.
     b: the build at which each piece appears. */
  function grelha(p, b, letras) {
    const LINHA = [4, 118, 232], ALTO = 100;
    const peca = (x, y, w, nome, frase) => {
      if (!p) return `<rect x="${x}" y="${y}" width="${w}" height="68" rx="12" fill="#fff" stroke="${COR.cinza}" stroke-width="2.5" stroke-dasharray="8 7"/>` + forte(x + w / 2, y + 34, '?', { t: 30, c: COR.cinza });
      const n = NOME[nome];
      return n ? `<rect x="${x}" y="${y}" width="${w}" height="68" rx="12" fill="${n.f}"/>` + forte(x + w / 2, y + 20, nome, { t: 24, c: n.c }) + texto(x + w / 2, y + 48, frase, { t: 23, c: n.c })
        : `<rect x="${x}" y="${y}" width="${w}" height="68" rx="12" fill="#fff" stroke="${COR.linha}" stroke-width="2.5"/>` + texto(x + w / 2, y + 34, frase, { t: 23 });
    };
    const liga = (x, y, sinal) => forte(x, y + 34, sinal, { t: 34, c: COR.laranja });
    const w = p || {}, y = LINHA.map(l => l + 16);
    const fundo = ['Antes', 'Durante', 'Depois'].map((t, i) => `<rect x="0" y="${LINHA[i]}" width="1100" height="${ALTO}" rx="14" fill="${COR.creme}"/>` +
      forte(20, LINHA[i] + 50, (letras ? letras[i] + ' ' : '') + t, { t: 26, a: 'start', c: COR.laranja })).join('');
    return fundo +
      passo(b[0], peca(170, y[0], 200, 'EI', w.forte), liga(395, y[0], '→'), peca(420, y[0], 190, 'RI', w.reacao)) +
      passo(b[1], `<path d="M640 ${LINHA[0] + 16}V${LINHA[0] + 84}" stroke="${COR.linha}" stroke-width="3"/>`, peca(670, y[0], 200, 'EN', w.neutro), liga(895, y[0], '→'), peca(920, y[0], 160, '', 'nada')) +
      passo(b[2], peca(170, y[1], 200, 'EN', w.neutro), liga(395, y[1], '+'), peca(420, y[1], 190, 'EI', w.forte), liga(640, y[1], '→'), peca(670, y[1], 200, 'RI', w.reacao), forte(985, y[1] + 34, 'muitas vezes', { t: 24 })) +
      passo(b[3], peca(170, y[2], 200, 'EC', w.neutro), liga(395, y[2], '→'), peca(420, y[2], 190, 'RC', w.reacao), p ? forte(670, y[2] + 34, 'já não precisa do segundo estímulo', { t: 23, a: 'start' }) : '');
  }

  const E = {};

  /* The two words that everything depends on. */
  E.palavras = { h: 372, desenho: () => {
    const linha = (n, y, est, resp, d1, d2) => passo(n, `<rect x="0" y="${y}" width="470" height="100" rx="14" fill="#E6E9EC"/>` + d1 + forte(160, y + 50, est, { t: 26, a: 'start' }) +
      seta(485, y + 50, 605, y + 50, { c: COR.laranja, e: 6 }) + `<rect x="620" y="${y}" width="480" height="100" rx="14" fill="${COR.pessego}"/>` + d2 + forte(780, y + 50, resp, { t: 26, a: 'start' }));
    return forte(235, 18, 'Estímulo: o que acontece', { t: 27 }) + forte(860, 18, 'Resposta: o que o corpo faz', { t: 27, c: COR.laranja }) +
      linha(1, 44, 'uma bola vem à cara', 'fecho os olhos', bola(80, 94, 28), em(700, 184, 1, pessoa(0, -50, { s: .82 }), `<path d="M-12 -117H-1M2 -117H12" stroke="${COR.tinta}" stroke-width="4"/>`)) +
      linha(2, 156, 'um barulho forte', 'assusto-me', campainha(62, 232, .9) + som(98, 206), pessoa(700, 250, { s: .72, cara: 'triste', c: COR.verde }) + susto(700, 194, .3)) +
      linha(3, 268, 'comida na boca', 'saliva', tigela(80, 342, 1.1), pessoa(700, 362, { s: .82, cara: 'feliz', c: COR.lilas }) + gotas(728, 300, 2));
  } };

  /* Habituation: the same alarm, smaller and smaller reactions; then a new sound. */
  E.habituacao = { h: 360, desenho: () => {
    const X = [120, 330, 540, 750], F = [1, .55, .2, 0], base = 330;
    const vez = (i, t) => passo(i + 1, campainha(X[i] - 58, 108, .8), som(X[i] - 30, 86, 2), pessoa(X[i] + 36, 168, { s: 1, c: COR.azul, cara: F[i] > .4 ? 'triste' : 'neutra' }), susto(X[i] + 36, 88, F[i]),
      forte(X[i], 192, t, { t: 24 }), `<rect x="${X[i] - 40}" y="${base - 12 - 100 * F[i]}" width="80" height="${12 + 100 * F[i]}" rx="6" fill="${COR.alperce}"/>`);
    return `<path d="M20 ${base}H1090" stroke="${COR.tinta}" stroke-width="3"/>` + forte(20, 350, 'tamanho do susto', { t: 20, a: 'start', c: COR.cinza }) +
      vez(0, '1.ª vez') + vez(1, '2.ª vez') + vez(2, '5.ª vez') + vez(3, '10.ª vez') +
      passo(5, `<path d="M860 20V${base}" stroke="${COR.linha}" stroke-width="3" stroke-dasharray="6 8"/>`, helicoptero(930, 66, .75), pessoa(1030, 168, { s: 1, c: COR.azul, cara: 'triste' }), susto(1030, 88, .9), forte(980, 192, 'som novo', { t: 24, c: COR.laranja }),
        `<rect x="940" y="${base - 105}" width="80" height="105" rx="6" fill="${COR.laranja}"/>`);
  } };

  /* Exercise 1. resolvido: false draws the statement, true adds the solution, one build per question. */
  const exercicio1 = (resolvido) => () => {
    const X0 = 560, base = 292, U = 24, passoX = 84;                       // origin of the chart, units per second, distance between bars
    const eixo = `<path d="M${X0} 24V${base}H1096" fill="none" stroke="${COR.tinta}" stroke-width="4"/>` + [2, 4, 6, 8, 10].map(s => `<path d="M${X0} ${base - s * U}H1090" stroke="${COR.linha}" stroke-width="1.5"/>` + texto(X0 - 12, base - s * U, s, { t: 21, a: 'end' })).join('') +
      forte(X0 - 6, 14, 'segundos a olhar', { t: 21, a: 'start' }) + HAB.segundos.map((_, i) => forte(X0 + 54 + i * passoX, base + 18, `${i + 1}.º`, { t: 23 })).join('') + forte(X0 + 54 + 5 * passoX, base + 18, 'helicóptero', { t: 18, c: COR.laranja });
    const cel = (i, cima, baixo) => { const x = i < 0 ? 0 : 108 + i * 74, l = i < 0 ? 104 : 70;                                // i = -1 is the column with the names of the rows
      return `<rect x="${x}" y="210" width="${l}" height="44" fill="${COR.azulClaro}"/><rect x="${x}" y="258" width="${l}" height="52" fill="${COR.creme}"/>` + forte(x + l / 2, 232, cima, { t: i < 0 ? 20 : 22 }) + forte(x + l / 2, 284, baixo, { t: i < 0 ? 20 : 27 }); };
    const historia = `<path d="M0 170H470" stroke="${COR.linha}" stroke-width="4"/>` + comboio(130, 168, 1.25) + som(262, 116, 3) + pessoa(370, 170, { s: 1.25, c: COR.verde }) + bola(430, 154, 16) +
      cel(-1, 'comboio', 'segundos') + HAB.segundos.map((s, i) => cel(i, `${i + 1}.º`, s)).join('');
    if (!resolvido) return historia + eixo + forte(X0 + 54 + 5 * passoX, base - 60, '?', { t: 54, c: COR.laranja });
    const barra = (i, s, c) => `<rect x="${X0 + 24 + i * passoX}" y="${base - s * U}" width="60" height="${s * U}" rx="5" fill="${c}"/>` + forte(X0 + 54 + i * passoX, base - s * U - 14, s, { t: 22 });
    return historia + eixo +
      passo(1, HAB.segundos.map((s, i) => barra(i, s, COR.alperce)).join('')) +
      passo(2, caixa(10, 0, 230, 38, 'estímulo: o comboio', { t: 22, b: 1, f: '#E6E9EC' }), caixa(265, 0, 210, 38, 'resposta: olhar', { t: 22, b: 1, f: COR.pessego })) +
      passo(3, seta(X0 + 110, 62, X0 + 420, 236, { c: COR.azul, e: 6, curva: .12 }), forte(X0 + 330, 86, 'cada vez menos', { t: 25, c: COR.azul })) +
      passo(4, barra(5, HAB.novo, COR.laranja), helicoptero(X0 + 40 + 5 * passoX, 32, .5));
  };
  E.ex1 = { h: 326, desenho: exercicio1(false) };
  E.ex1sol = { h: 326, desenho: exercicio1(true) };

  /* Classical conditioning, with the dog that they already know. */
  E.pavlov = { h: 332, desenho: () => grelha(PAVLOV, [1, 2, 3, 4]) };
  E.pavlovCena = { h: 104, desenho: () => { const y = 98;
    return `<path d="M0 ${y}H1100" stroke="${COR.linha}" stroke-width="3"/>` + campainha(250, y - 12, 1.1) + som(290, y - 38, 3) + forte(380, y - 40, '+', { t: 40, c: COR.laranja }) + tigela(480, y, 1.3) + seta(560, y - 36, 690, y - 36, { c: COR.laranja, e: 6 }) + cao(800, y, 1) + gotas(868, y - 52, 3); } };

  /* Exercise 2: the story in three pictures, and the grid. */
  E.duche = { h: 186, desenho: () => {
    const y = 150, quadro = (x, t) => `<rect x="${x}" y="0" width="350" height="184" rx="14" fill="${COR.creme}"/>` + forte(x + 175, 168, t, { t: 22 });
    return quadro(0, '1. O cano range.') + duche(150, y, false, true) + pessoa(250, y, { s: 1.05, c: COR.lilas }) + quadro(375, '2. A água sai gelada.') + duche(525, y, true) + pessoa(625, y, { s: 1.05, c: COR.lilas }) +
      quadro(750, '3. A Inês encolhe-se.') + duche(880, y, true) + pessoa(985, y, { s: .92, c: COR.lilas, cara: 'triste' }) + susto(985, y - 74, .25); } };
  E.ex2 = { h: 334, desenho: () => grelha(null, [0, 0, 0, 0], ['a)', 'b)', 'c)']) };
  E.ex2sol = { h: 334, desenho: () => grelha(CLA, [1, 2, 3, 4], ['a)', 'b)', 'c)']) };

  /* One question separates the two ways of learning. */
  E.resumo = { h: 396, desenho: () => {
    const lado = (x, cor, claro, um, nome, faz, ex) => `<rect x="${x}" y="112" width="530" height="284" rx="16" fill="${claro}"/>` + forte(x + 265, 140, um, { t: 25 }) + forte(x + 265, 272, nome, { t: 31, c: cor }) + texto(x + 265, 316, faz, { t: 25 }) + texto(x + 265, 364, ex, { t: 22, i: 1 });
    return caixa(300, 0, 500, 58, 'Quantos estímulos há na história?', { t: 27, b: 1, f: COR.tinta, c: '#fff' }) +
      passo(1, seta(430, 62, 290, 106, { c: COR.azul, e: 6 }), lado(0, COR.azul, COR.azulClaro, 'um, que se repete', 'Habituação', 'reajo cada vez menos', 'o Rui e o comboio'), [130, 230, 330].map(x => comboio(x + 35, 226, .42)).join('')) +
      passo(2, seta(670, 62, 810, 106, { c: COR.laranja, e: 6 }), lado(570, COR.laranja, COR.pessego, 'dois, que aparecem juntos', 'Condicionamento clássico', 'reajo ao que antes não me fazia nada', 'a Inês e o cano que range'), campainha(770, 222, .8), forte(835, 204, '+', { t: 36, c: COR.laranja }), tigela(905, 226, 1)); } };

  desenhaEsquemas(E);
})();
