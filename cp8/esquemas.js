/* esquemas.js — the 2D schematics of CP 8. The drawing kit is in desenho.js.
   passo(n, …) shows its pieces at build n of the slide. To change a sentence, change it here. */
(function () {
  const { COR, passo, em, texto, caixa, seta, pessoa, grupo, casa, predio, loja, folha, certo, errado, relogio } = DESENHO;
  const forte = (x, y, t, o) => texto(x, y, t, { b: 1, ...o });
  const ovelha = (x, y, s = 1) => em(x, y, s, `<path d="M-12 -8V0M12 -8V0" stroke="${COR.tinta}" stroke-width="4"/>`,
    `<ellipse cx="0" cy="-20" rx="22" ry="14" fill="#fff" stroke="${COR.cinza}" stroke-width="2"/><ellipse cx="23" cy="-25" rx="8" ry="7" fill="${COR.tinta}"/>`);
  const mesa = (x, y, w = 120) => `<path d="M${x - w / 2} ${y - 44}H${x + w / 2}" stroke="${COR.laranja}" stroke-width="9" stroke-linecap="round"/><path d="M${x - w / 2 + 14} ${y - 42}V${y}M${x + w / 2 - 14} ${y - 42}V${y}" stroke="${COR.laranja}" stroke-width="6"/>`;

  const E = {};

  /* DR2: the same return of a product, decided at the top or at the counter. */
  E.descentralizar = { h: 254, desenho: () => {
    const X = [150, 380, 610, 840], alto = 84, baixo = 220;
    const linha = (y) => `<path d="M60 ${y}H1090" stroke="${COR.linha}" stroke-width="3"/>`;
    return linha(alto) + pessoa(X[0], alto, { s: .8, c: COR.lilas, cara: 'triste' }) + folha(X[0] + 36, alto, { s: .4 }) + pessoa(X[1], alto, { s: .8, c: COR.alperce }) + pessoa(X[2], alto, { s: .8, c: COR.azul }) + pessoa(X[3], alto, { s: .8, c: COR.tinta }) +
      ['cliente', 'balcão', 'chefia', 'direção'].map((t, i) => texto(X[i], alto + 16, t, { t: 20, b: 1 })).join('') +
      seta(205, 44, 345, 44, { c: COR.cinza }) + seta(415, 44, 575, 44, { c: COR.cinza }) + seta(645, 44, 805, 44, { c: COR.cinza }) +
      forte(990, 34, 'três semanas', { t: 25, c: COR.laranja }) + forte(990, 62, 'o cliente foi-se embora', { t: 19 }) +
      `<path d="M0 120H1100" stroke="${COR.linha}" stroke-width="2" stroke-dasharray="4 8"/>` +
      linha(baixo) + pessoa(X[0], baixo, { s: .8, c: COR.lilas, cara: 'feliz' }) + folha(X[0] + 36, baixo, { s: .4 }) + pessoa(X[1], baixo, { s: .8, c: COR.alperce, cara: 'feliz' }) + certo(X[1] + 42, 158, 17) +
      texto(X[0], baixo + 16, 'cliente', { t: 20, b: 1 }) + texto(X[1], baixo + 16, 'balcão decide', { t: 20, b: 1 }) + seta(205, 180, 345, 180, { c: COR.verde }) +
      forte(990, 170, 'na hora', { t: 25, c: COR.verde }) + forte(990, 198, 'o cliente fica', { t: 19 }) + caixa(470, 152, 385, 52, 'a autonomia é uma vantagem competitiva', { t: 20, b: 1, f: COR.verdeClaro, c: COR.verde });
  } };

  /* DR2: doing it for the person, or with the person. */
  E.porOuCom = { h: 268, desenho: () => {
    const quadro = (x, claro) => `<rect x="${x}" y="0" width="530" height="264" rx="14" fill="${claro}"/>`;
    return passo(1, quadro(0, COR.pessego), forte(265, 24, 'Assistencialismo: fazer por', { t: 23, c: COR.laranja }),
        predio(90, 170, { s: .85 }), pessoa(190, 170, { s: .95, c: COR.laranja }), seta(230, 128, 360, 128, { c: COR.laranja, e: 5 }),
        `<rect x="268" y="80" width="46" height="38" rx="4" fill="${COR.alperce}"/><path d="M291 80V118" stroke="#fff" stroke-width="5"/>`, pessoa(410, 170, { s: .95, c: COR.ceu }),
        texto(265, 216, 'A instituição decide e entrega. Resolve a urgência,\nmas a pessoa fica dependente.', { t: 20 })) +
      passo(2, quadro(570, COR.verdeClaro), forte(835, 24, 'Capacitação: fazer com', { t: 23, c: COR.verde }),
        pessoa(745, 170, { s: .95, c: COR.laranja, cara: 'feliz' }), pessoa(925, 170, { s: .95, c: COR.ceu, cara: 'feliz' }), mesa(835, 170, 130), folha(835, 120, { s: .55 }),
        texto(835, 216, 'A pessoa participa no diagnóstico e nas decisões,\nganha competências e passa a resolver por si.', { t: 20 }));
  } };

  /* DR3: excluded openly, or by a rule that is the same for everybody. */
  E.discriminar = { h: 268, desenho: () => {
    const quadro = (x, claro) => `<rect x="${x}" y="0" width="530" height="264" rx="14" fill="${claro}"/>`;
    return passo(2, quadro(0, COR.pessego), forte(265, 24, 'Direta', { t: 24, c: COR.laranja }),
        casa(150, 176, { s: 1.15, f: '#fff' }), caixa(236, 38, 284, 38, '«Não arrendo a estrangeiros.»', { t: 19, b: 1, f: '#fff', l: COR.laranja }),
        pessoa(400, 176, { s: .95, c: COR.verde, pele: COR.pele2, cara: 'triste' }), seta(365, 146, 275, 146, { c: COR.cinza }), errado(252, 146, 16),
        texto(265, 220, 'A pessoa é excluída abertamente,\npor ser quem é.', { t: 20 })) +
      passo(3, quadro(570, COR.azulClaro), forte(835, 24, 'Indireta', { t: 24, c: COR.azul }),
        relogio(622, 84, 28, 7, 0), texto(622, 134, 'reuniões às\n19 horas', { t: 18, b: 1 }),
        grupo(745, 176, 2, { s: .95, d: 44, cara: 'feliz' }), certo(745, 60, 15),
        pessoa(925, 176, { s: .95, c: COR.lilas, cara: 'triste' }), pessoa(972, 176, { s: .58, c: COR.amarelo }), pessoa(1008, 176, { s: .46, c: COR.alperce }), errado(955, 60, 15),
        texto(835, 220, 'A regra é igual para todos, mas na prática\nafasta quem tem filhos pequenos.', { t: 20 }));
  } };

  /* DR4: a common pasture, without rules and with rules. */
  E.comuns = { h: 250, desenho: () => {
    const pasto = (x, cor) => `<rect x="${x}" y="64" width="330" height="96" rx="14" fill="${cor}"/>`;
    const nome = (x, t, c) => forte(x + 165, 30, t, { t: 21, c });
    const rebanho = (x, n, s) => Array.from({ length: n }, (_, i) => ovelha(x + 46 + (i % 5) * 58, 112 + Math.floor(i / 5) * 38, s)).join('');
    return passo(1, nome(0, 'Um pasto usado por todos', COR.verde), pasto(0, COR.relva), ovelha(60, 130), ovelha(160, 116), ovelha(255, 140), texto(165, 200, 'Cada pastor ganha em pôr\nlá mais uma ovelha.', { t: 20 }),
        seta(336, 112, 378, 112, { e: 5, c: COR.laranja }),
        nome(385, 'Se todos o fizerem…', COR.laranja), pasto(385, COR.areia), rebanho(385, 10, .95), texto(550, 212, '…o pasto acaba. Garrett Hardin\nchamou-lhe, em 1968, a\ntragédia dos comuns.', { t: 20 })) +
      passo(2, `<path d="M742 10V240" stroke="${COR.linha}" stroke-width="2" stroke-dasharray="4 8"/>`, nome(770, 'Com regras de quem o usa', COR.verde), pasto(770, COR.relva), ovelha(815, 132), ovelha(880, 118), ovelha(930, 146),
        folha(1000, 146, { s: .8, selo: 1 }), pessoa(1052, 150, { s: .8, c: COR.azul, cara: 'feliz' }), texto(935, 212, 'O pasto dura. Elinor Ostrom mostrou-o\nem regadios, florestas e pescas:\nNobel da Economia em 2009.', { t: 19 }));
  } };

  desenhaEsquemas(E);
})();
