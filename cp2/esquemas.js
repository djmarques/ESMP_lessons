/* esquemas.js — the 2D schematics of CP 2. The drawing kit is in desenho.js.
   passo(n, …) shows its pieces at build n of the slide. To change a sentence, change it here. */
(function () {
  const { COR, passo, em, texto, caixa, seta, pessoa, grupo, casa, predio, estado, loja, folha, moeda, certo, relogio } = DESENHO;
  const forte = (x, y, t, o) => texto(x, y, t, { b: 1, ...o });

  const E = {};

  /* DR1: three ways of learning; two of them reach a certificate through a Qualifica centre. */
  E.aprender = { h: 392, desenho: () => {
    const forma = (y, cor, claro, nome, onde, exemplo, desenho) => `<rect x="0" y="${y}" width="590" height="118" rx="14" fill="${claro}"/>` + desenho +
      forte(130, y + 26, nome, { t: 24, a: 'start', c: cor }) + forte(130, y + 56, onde, { t: 20, a: 'start' }) + texto(130, y + 88, exemplo, { t: 19, a: 'start' });
    return passo(1, forma(0, COR.laranja, COR.pessego, 'Formal', 'na escola ou no centro de formação', 'organizada, com objetivos e certificado (este curso!)', estado(66, 96, { s: .62 })),
        seta(600, 59, 985, 128, { c: COR.laranja, e: 5, curva: -.12 }), folha(1010, 252, { s: 1.35, selo: 1 }), forte(1010, 280, 'certificado', { t: 23 })) +
      passo(2, forma(134, COR.azul, COR.azulClaro, 'Não formal', 'organizada, sem diploma oficial', 'uma formação na empresa, um curso numa associação', grupo(66, 236, 2, { s: .85, d: 44, cara: 'feliz' }))) +
      passo(3, forma(268, COR.verde, COR.verdeClaro, 'Informal', 'no dia a dia', 'aprender com colegas, a cuidar de alguém, a viajar', casa(66, 376, { s: .85 }))) +
      passo(4, seta(600, 193, 668, 240, { c: COR.azul, e: 5 }), seta(600, 327, 668, 292, { c: COR.verde, e: 5 }),
        caixa(676, 214, 220, 104, 'centro Qualifica\nreconhece o que\njá sabes fazer', { t: 21, b: 1, f: COR.tinta, c: '#fff' }), seta(904, 252, 956, 220, { e: 5 }));
  } };

  /* DR2: home and company joined by a line, which the law switches off in the rest period. */
  E.teletrabalho = { h: 214, desenho: () =>
    `<path d="M0 172H1100" stroke="${COR.linha}" stroke-width="3"/>` +
    passo(1, casa(110, 172, { s: 1.25 }), pessoa(232, 172, { s: 1.1, cara: 'feliz', c: COR.verde }),
      `<path d="M262 172L270 134H318L310 172Z" fill="${COR.cinza}"/><path d="M276 140H311L305 166H271Z" fill="${COR.ceu}"/>`,
      forte(160, 196, 'casa', { t: 22 }), predio(970, 172, { s: 1.1 }), forte(970, 196, 'empresa', { t: 22 }),
      seta(340, 116, 890, 116, { c: COR.azul }), seta(890, 146, 340, 146, { c: COR.azul }), caixa(480, 109, 270, 44, 'internet e telefone', { t: 21, b: 1, f: COR.azulClaro })) +
    passo(2, seta(890, 33, 262, 33, { c: COR.laranja }), moeda(800, 33, 16), moeda(760, 33, 16), caixa(395, 2, 310, 62, 'a empresa paga as despesas\nadicionais do teletrabalho', { t: 20, b: 1, f: COR.pessego }),
      relogio(480, 188, 22, 22, 0), forte(512, 188, 'período de descanso: sem contactos', { t: 20, a: 'start', c: COR.laranja })) };

  /* DR3: what civil society does, between the State and the market. */
  E.civil = { h: 232, desenho: () =>
    `<path d="M0 178H1100" stroke="${COR.linha}" stroke-width="3"/>` + estado(130, 178, { s: 1.1 }) + forte(130, 204, 'Estado', { t: 23 }) + loja(970, 178, { s: 1.15 }) + forte(970, 204, 'mercado', { t: 23 }) +
    passo(1, `<ellipse cx="550" cy="128" rx="205" ry="98" fill="${COR.pessego}"/>`, grupo(550, 162, 6, { s: 1, d: 52, cara: 'feliz' }), forte(550, 194, 'sociedade civil', { t: 24, c: COR.laranja })) +
    passo(4, seta(350, 108, 228, 108, { c: COR.laranja, e: 5 }), texto(288, 66, 'dar voz,\npressionar\no poder', { t: 19, b: 1 }), seta(750, 108, 886, 108, { c: COR.laranja, e: 5 }), texto(816, 66, 'defender\ninteresses', { t: 19, b: 1 }),
      caixa(395, 4, 310, 40, 'criar laços · prestar serviços que faltam', { t: 17, b: 1, f: COR.branco, l: COR.alperce, r: 20 })) };

  /* DR3: the three bodies of an association and what passes between them. */
  E.associacao = { h: 372, desenho: () => {
    const orgao = (x, y, cor, claro, nome, quem, linha, gente) => `<rect x="${x - 190}" y="${y}" width="380" height="136" rx="16" fill="${claro}"/>` + gente +
      forte(x + 60, y + 28, nome, { t: 24, c: cor }) + forte(x + 60, y + 60, quem, { t: 21 }) + texto(x + 60, y + 102, linha, { t: 19 });
    return passo(1, orgao(550, 0, COR.laranja, COR.pessego, 'Assembleia geral', 'todos os sócios', 'aprova estatutos e contas,\nelege os órgãos', grupo(430, 118, 3, { s: .8, d: 34 }))) +
      passo(2, seta(360, 90, 200, 226, { c: COR.laranja, e: 5, curva: .16 }), texto(206, 128, 'elege', { t: 21, b: 1, c: COR.laranja }),
        orgao(190, 232, COR.azul, COR.azulClaro, 'Direção', 'quem gere', 'dirige o dia a dia e\nrepresenta a associação', pessoa(66, 350, { s: 1, c: COR.azul }))) +
      passo(3, seta(740, 90, 900, 226, { c: COR.laranja, e: 5, curva: -.16 }), texto(896, 128, 'elege', { t: 21, b: 1, c: COR.laranja }),
        orgao(910, 232, COR.verde, COR.verdeClaro, 'Conselho fiscal', 'quem controla', 'verifica as contas e se\nos estatutos são cumpridos', pessoa(764, 350, { s: 1, c: COR.verde })),
        seta(712, 300, 390, 300, { c: COR.verde, e: 5 }), texto(551, 278, 'verifica', { t: 21, b: 1, c: COR.verde }));
  } };

  /* DR3: the loan that comes back and can be lent again. */
  E.microcredito = { h: 212, desenho: () => {
    const legenda = (x, t) => texto(x, 176, t, { t: 20, b: 1 });
    return passo(2, `<path d="M0 142H1100" stroke="${COR.linha}" stroke-width="3"/>`, predio(100, 142, { s: .92 }), legenda(100, 'banco'),
      seta(170, 92, 320, 92, { c: COR.laranja }), moeda(245, 66, 16), texto(245, 118, 'empresta\npouco', { t: 19 }),
      pessoa(385, 142, { s: 1.2, pele: COR.pele2, c: COR.lilas }), legenda(385, 'uma mulher pobre'),
      seta(450, 92, 600, 92, { c: COR.azul }), texto(525, 66, 'cria', { t: 19 }),
      loja(680, 142, { s: 1.05 }), legenda(680, 'um pequeno negócio'),
      seta(760, 92, 905, 92, { c: COR.verde }), texto(832, 66, 'ganha', { t: 19 }), moeda(945, 118, 20), moeda(985, 118, 20), moeda(965, 88, 20), legenda(965, 'rendimento'),
      `<path class="draw" pathLength="1" d="M1050 110H1080V200H20V104H30" fill="none" stroke="${COR.verde}" stroke-width="4"/><path d="M46 104L30 95V113Z" fill="${COR.verde}"/>`,
      caixa(360, 188, 380, 24, 'devolve o empréstimo, que serve a outra pessoa', { t: 18, b: 1, f: COR.branco, c: COR.verde, r: 0 }));
  } };

  /* DR4: two arrows between the world and the neighbourhood. */
  E.glocal = { h: 336, desenho: () => {
    const mundo = `<circle cx="150" cy="168" r="104" fill="${COR.ceu}"/><path d="M84 104Q120 76 150 90Q172 104 146 126Q150 154 118 160Q80 156 70 138Z M168 150Q210 132 236 156Q240 196 204 226Q180 220 184 192Q160 178 168 150Z M96 196Q124 188 132 212Q130 240 110 246Q92 226 96 196Z" fill="${COR.relva}"/>`;
    return mundo + forte(150, 300, 'global', { t: 25 }) +
      `<path d="M820 232H1100" stroke="${COR.linha}" stroke-width="3"/>` + casa(860, 232, { s: .95 }) + loja(970, 232, { s: .95 }) + pessoa(1062, 232, { s: 1.05, cara: 'feliz', c: COR.verde }) + forte(960, 300, 'local', { t: 25 }) +
      passo(2, seta(262, 118, 808, 118, { c: COR.laranja, e: 6, curva: -.1 }), caixa(306, 0, 458, 72, 'uma crise noutro continente\nfaz subir os preços na tua mercearia', { t: 21, b: 1, f: COR.pessego }), texto(535, 118, 'uma pandemia fecha a tua escola', { t: 20 })) +
      passo(3, seta(808, 214, 262, 214, { c: COR.azul, e: 6, curva: -.1 }), caixa(306, 262, 458, 72, 'uma associação de bairro\njunta-se a uma rede europeia', { t: 21, b: 1, f: COR.azulClaro }), texto(535, 210, 'uma petição online chega a milhões', { t: 20 }));
  } };

  desenhaEsquemas(E);
})();
