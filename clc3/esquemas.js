/* esquemas.js — the 2D schematics of CLC 3. The drawing kit is in desenho.js.
   passo(n, …) shows its pieces at build n of the slide. To change a sentence, change it here. */
(function () {
  const { COR, passo, em, texto, caixa, seta, pessoa, grupo, casa, estado, moeda, certo, relogio } = DESENHO;
  const forte = (x, y, t, o) => texto(x, y, t, { b: 1, ...o });
  const barril = (x, y, cor, sinal) => em(x, y, 1,
    `<rect x="-34" y="-84" width="68" height="84" rx="10" fill="${cor}"/><path d="M-34 -58H34M-34 -26H34" stroke="#fff" stroke-width="4" opacity=".7"/>`,
    texto(0, -42, sinal, { t: 28, b: 1, c: '#fff' }));

  const E = {};

  /* Session 2: the same conditions, two evaluations. */
  E.qualidade = { w: 560, h: 268, desenho: () => {
    const lado = (x, cara, cor, frase) => casa(x - 42, 176, { s: 1.05 }) + pessoa(x + 58, 176, { s: 1.05, cara, c: cor }) +
      caixa(x - 110, 4, 220, 40, frase, { t: 19, b: 1, f: cara === 'feliz' ? COR.verdeClaro : COR.pessego, c: cara === 'feliz' ? COR.verde : COR.laranja, r: 20 });
    return `<path d="M10 176H550" stroke="${COR.linha}" stroke-width="3"/>` +
      lado(135, 'feliz', COR.azul, '«Sinto-me bem.»') + lado(425, 'triste', COR.azul, '«Falta-me tudo.»') +
      forte(280, 128, '=', { t: 48, c: COR.laranja }) +
      caixa(40, 200, 480, 58, 'o mesmo salário · a mesma casa · a mesma saúde', { t: 20, f: COR.creme });
  } };

  /* Session 6: a controlled clinical trial. */
  E.ensaio = { w: 560, h: 372, desenho: () => {
    const comprimido = (x, y) => `<rect x="${x - 24}" y="${y - 11}" width="48" height="22" rx="11" fill="${COR.branco}" stroke="${COR.cinza}" stroke-width="2.5"/><path d="M${x} ${y - 11}V${y + 11}" stroke="${COR.cinza}" stroke-width="2.5"/>`;
    const ramo = (x, frase, cor, melhoram) => caixa(x - 125, 128, 250, 196, '', { f: cor }) + forte(x, 150, frase, { t: 19 }) + comprimido(x, 184) +
      [0, 1, 2, 3].map(i => pessoa(x - 84 + i * 56, 304, { s: .84, c: COR.ceu, cara: i < melhoram ? 'feliz' : 'triste' })).join('');
    return grupo(280, 70, 8, { s: .66, d: 38, cores: [COR.ceu], cara: 'triste' }) +
      seta(230, 78, 150, 124) + seta(330, 78, 410, 124) + texto(280, 104, 'à sorte', { t: 18, i: 1 }) +
      ramo(135, 'tratamento', COR.azulClaro, 3) + ramo(425, 'falso tratamento', COR.creme, 1) +
      texto(280, 350, 'Melhoram claramente mais com o tratamento? Só então há provas.', { t: 20, b: 1, c: COR.laranja });
  } };

  /* DR2: where each preventive measure acts, from the danger to the worker. */
  E.prevenir = { h: 380, desenho: () => {
    const X = [110, 330, 550, 770, 990], chao = 262;
    const nome = (i, titulo, linha) => forte(X[i], 22, `${i + 1} · ${titulo}`, { t: 23, c: COR.laranja }) + texto(X[i], 60, linha, { t: 20 });
    return `<path d="M10 ${chao}H1090" stroke="${COR.linha}" stroke-width="3"/>` +
      `<path d="M155 206L925 222V232L155 238Z" fill="${COR.alperce}" opacity=".45"/>` +
      barril(110, chao, COR.laranja, '!') + pessoa(990, chao, { s: 1.35, c: COR.azul }) +
      texto(110, chao + 22, 'o perigo', { t: 20, b: 1 }) + texto(990, chao + 22, 'o trabalhador', { t: 20, b: 1 }) +
      passo(3, nome(0, 'Eliminar', 'tirar o perigo'), `<path d="M62 168L158 272M158 168L62 272" stroke="${COR.tinta}" stroke-width="8" stroke-linecap="round"/>`,
        `<path d="M60 318H1040L1040 326L60 350Z" fill="${COR.verde}" opacity=".85"/>`, forte(60, 366, 'mais eficaz', { t: 19, a: 'start', c: COR.verde }), forte(1040, 346, 'menos eficaz', { t: 19, a: 'end', c: COR.cinza })) +
      passo(4, nome(1, 'Substituir', 'por algo menos\nperigoso'), barril(330, chao, COR.verde, '✓')) +
      passo(5, nome(2, 'Proteção coletiva', 'guardas,\nventilação'),
        `<rect x="528" y="128" width="44" height="134" rx="4" fill="${COR.ceu}"/>`, [0, 1, 2, 3, 4].map(i => `<path d="M534 ${146 + i * 26}H566" stroke="#fff" stroke-width="7"/>`).join('')) +
      passo(6, nome(3, 'Organização', 'formação, pausas,\nrotação'), relogio(770, 180, 42, 10, 0), `<path d="M770 222V${chao}" stroke="${COR.tinta}" stroke-width="4"/>`) +
      passo(7, nome(4, 'Proteção individual', 'capacete, luvas,\nbotas'),
        `<path d="M960 153Q960 116 990 116Q1020 116 1020 153Z" fill="${COR.amarelo}" stroke="${COR.laranja}" stroke-width="2.5"/><path d="M952 153H1030" stroke="${COR.laranja}" stroke-width="6" stroke-linecap="round"/>`);
  } };

  /* DR3: everybody pays, everybody is protected. */
  E.providencia = { h: 236, desenho: () => {
    const servico = (y, frase, cor) => caixa(790, y, 180, 42, frase, { t: 21, b: 1, f: cor });
    return em(65, 0, 1, grupo(140, 128, 4, { s: 1, d: 52 }), forte(140, 152, 'todos', { t: 22 }),
      passo(1, seta(262, 84, 430, 84, { c: COR.laranja }), moeda(310, 60), moeda(345, 60), moeda(380, 60), texto(346, 116, 'impostos e\ncontribuições', { t: 20 }),
        estado(535, 132, { s: 1.05 }), forte(535, 152, 'Estado', { t: 22 }),
        [23, 71, 119, 167].map(y => seta(636, 88, 782, y + 2, { c: COR.azul, e: 3 })).join(''),
        servico(4, 'saúde', COR.azulClaro), servico(52, 'educação', COR.verdeClaro), servico(100, 'pensões', COR.pessego), servico(148, 'subsídios', COR.creme),
        `<path class="draw" pathLength="1" d="M880 194V214H140V186" fill="none" stroke="${COR.verde}" stroke-width="4"/><path d="M140 170L131 187H149Z" fill="${COR.verde}"/>`,
        caixa(400, 198, 270, 34, 'proteção para todos', { t: 21, b: 1, f: COR.branco, c: COR.verde })));
  } };

  /* DR3: the three kinds of prevention along the course of a disease. */
  E.prevencao = { h: 340, desenho: () => {
    const X = [120, 407, 694, 981], chao = 196;
    const fase = (i, frase, o) => pessoa(X[i], chao, { s: 1.35, ...o }) + texto(X[i], chao + 24, frase, { t: 21, b: 1 });
    const entrada = (i, cor, claro, nome, linha) => {
      const x = (X[i] + X[i + 1]) / 2;
      return seta(x, 250, x, 176, { c: cor, e: 5 }) + caixa(x - 134, 250, 268, 84, '', { f: claro }) + forte(x, 268, nome, { t: 21, c: cor }) + texto(x, 306, linha, { t: 19 });
    };
    return [0, 1, 2].map(i => seta(X[i] + 60, 150, X[i + 1] - 60, 150, { c: COR.linha, e: 6 })).join('') +
      fase(0, 'com saúde', { cara: 'feliz', c: COR.verde }) +
      fase(1, 'doença sem sinais', { cara: 'neutra', c: COR.verde }) + `<circle cx="407" cy="166" r="9" fill="${COR.laranja}"/>` +
      fase(2, 'doente', { cara: 'triste', c: COR.alperce }) +
      fase(3, 'a recuperar', { cara: 'neutra', c: COR.azul }) +
      passo(2, entrada(0, COR.verde, COR.verdeClaro, 'Prevenção primária', 'evitar que apareça: vacinas,\nalimentação, exercício'), `<path d="M242 88L263 80L284 88V116Q284 136 263 146Q242 136 242 116Z" fill="${COR.verde}"/><path d="M254 112L261 120L274 102" fill="none" stroke="#fff" stroke-width="5"/>`) +
      passo(3, entrada(1, COR.azul, COR.azulClaro, 'Prevenção secundária', 'detetar cedo:\nrastreios, análises'), `<circle cx="546" cy="106" r="22" fill="#fff" stroke="${COR.azul}" stroke-width="7"/><path d="M562 123L580 142" stroke="${COR.azul}" stroke-width="9" stroke-linecap="round"/>`) +
      passo(4, entrada(2, COR.laranja, COR.pessego, 'Prevenção terciária', 'reduzir as consequências:\nreabilitação, acompanhamento'), `<rect x="812" y="82" width="52" height="58" rx="8" fill="${COR.laranja}"/><path d="M838 94V128M821 111H855" stroke="#fff" stroke-width="10"/>`);
  } };

  /* DR4: the ageing index as people. Each figure stands for ten. */
  E.envelhecimento = { h: 206, desenho: () => {
    const fila = (n, y, o) => Array.from({ length: Math.ceil(n) }, (_, i) => pessoa(250 + i * 44, y, { ...o, s: .78 })).join('');
    return forte(210, 46, '100 jovens', { t: 22, a: 'end' }) + texto(210, 72, 'até aos 14 anos', { t: 18, a: 'end' }) + fila(10, 88, { c: COR.alperce, cara: 'feliz' }) +
      forte(210, 142, '189 idosos', { t: 22, a: 'end', c: COR.azul }) + texto(210, 168, '65 anos ou mais', { t: 18, a: 'end' }) + fila(19, 184, { c: COR.azul, cabelo: '#C6CBD0', cara: 'feliz' }) +
      texto(1090, 40, 'cada figura vale\ncerca de dez pessoas', { t: 18, a: 'end', i: 1, c: COR.cinza });
  } };

  desenhaEsquemas(E);
})();
