/* ==========================================================================
   The flow charts of lessons 1 to 10: boxes and arrows, written as tables (22 December 2026).
   Loaded before esquemas.js, which draws them. A slide shows one with
     <div class="dg-palco" data-dg="NAME">      (the sentences of each build are in index.html)

   A box:    name: { x, y, w, h, t: "words\nof the box", cor, passo, icone }
             x, y = its centre, in a drawing of 800 × 700 (or `caixa`); passo = the build in which it appears;
             cor = azul, laranja, verde, ouro, roxo, vermelho, ceu, or tinta (navy, for the one that counts);
             forma: "losango" makes it a question.
   An arrow: ["from", "to", build, "word on the arrow", bend]      bend: 0 = straight, 60 = bent 60 units to one side
             Each arrow is drawn after the box it comes from and before the box it goes to.
   ========================================================================== */
window.FLUXOS = {
  /* Lesson 1 · what the World Health Organization does with the news of a new disease */
  circuito: {
    caixas: {
      pais: { x: 112, y: 350, w: 215, h: 190, t: "Um país\ndeteta uma\ndoença nova", cor: "vermelho", passo: 0 },
      oms: { x: 432, y: 350, w: 215, h: 190, t: "Organização\nMundial\nda Saúde", cor: "tinta", passo: 1 },
      aviso: { x: 680, y: 110, w: 230, h: 130, t: "Avisa todos\nos países", cor: "ouro", passo: 2 },
      vacina: { x: 680, y: 590, w: 230, h: 130, t: "Organiza a\nvacinação", cor: "ceu", passo: 3 },
      todos: { x: 680, y: 350, w: 230, h: 150, t: "Preparam-se\na tempo", cor: "verde", passo: 4 },
    },
    setas: [["pais", "oms", 1, "informa"], ["oms", "aviso", 2], ["oms", "vacina", 3], ["aviso", "todos", 4], ["vacina", "todos", 4]],
  },
  /* Lesson 3 · why a country in debt cannot get out by itself */
  juros: {
    caixas: {
      deve: { x: 400, y: 80, w: 290, h: 120, t: "O Estado precisa\nde dinheiro emprestado", cor: "azul", passo: 0 },
      medo: { x: 655, y: 290, w: 270, h: 120, t: "Quem empresta tem\nmedo de o perder", cor: "ouro", passo: 1 },
      juro: { x: 400, y: 500, w: 290, h: 120, t: "Pede juros\nmais altos", cor: "laranja", passo: 2 },
      mais: { x: 145, y: 290, w: 270, h: 120, t: "O Estado fica\na dever mais", cor: "vermelho", passo: 3 },
      ajuda: { x: 400, y: 290, w: 200, h: 150, t: "União\nEuropeia\ne FMI", cor: "tinta", passo: 4 },
    },
    setas: [["deve", "medo", 1, "", 30], ["medo", "juro", 2, "", 30], ["juro", "mais", 3, "", 30], ["mais", "deve", 3, "", 30], ["ajuda", "deve", 4, "juros mais baixos"]],
  },
  /* Lesson 6 · how a decision of the Security Council is taken */
  decisao: {
    caixa: [800, 700],
    caixas: {
      prop: { x: 560, y: 60, w: 330, h: 90, t: "Uma proposta vai a votos", cor: "azul", passo: 0 },
      nove: { x: 560, y: 245, w: 380, h: 170, t: "Tem pelo menos\n9 votos em 15?", cor: "ouro", passo: 1, forma: "losango" },
      cai1: { x: 120, y: 245, w: 190, h: 90, t: "Rejeitada", cor: "vermelho", passo: 2 },
      veto: { x: 560, y: 460, w: 420, h: 180, t: "Algum dos 5 permanentes\nvotou contra?", cor: "ouro", passo: 3, forma: "losango" },
      cai2: { x: 110, y: 460, w: 170, h: 110, t: "Vetada", cor: "vermelho", passo: 4 },
      sim: { x: 560, y: 645, w: 400, h: 90, t: "Aprovada: todos cumprem", cor: "tinta", passo: 5 },
    },
    setas: [["prop", "nove", 1], ["nove", "cai1", 2, "não"], ["nove", "veto", 3, "sim"], ["veto", "cai2", 4, "sim"], ["veto", "sim", 5, "não"]],
  },
  /* Lesson 7 · what the dictatorship did, and the right it broke */
  direitos: {
    caixa: [900, 640],
    caixas: {
      a1: { x: 200, y: 80, w: 370, h: 110, t: "Prender sem julgamento", cor: "vermelho", passo: 0 }, b1: { x: 700, y: 80, w: 370, h: 110, t: "Artigo 9.º\nninguém é preso\nsem razão legal", cor: "azul", passo: 0 },
      a2: { x: 200, y: 235, w: 370, h: 110, t: "Torturar presos", cor: "vermelho", passo: 1 }, b2: { x: 700, y: 235, w: 370, h: 110, t: "Artigo 5.º\nninguém é torturado", cor: "azul", passo: 1 },
      a3: { x: 200, y: 390, w: 370, h: 110, t: "Cortar notícias e livros", cor: "vermelho", passo: 2 }, b3: { x: 700, y: 390, w: 370, h: 110, t: "Artigo 19.º\nliberdade de expressão", cor: "azul", passo: 2 },
      a4: { x: 200, y: 545, w: 370, h: 110, t: "Proibir reuniões", cor: "vermelho", passo: 3 }, b4: { x: 700, y: 545, w: 370, h: 110, t: "Artigo 20.º\nliberdade de reunião", cor: "azul", passo: 3 },
    },
    setas: [["a1", "b1", 0, "viola"], ["a2", "b2", 1, "viola"], ["a3", "b3", 2, "viola"], ["a4", "b4", 3, "viola"]],
  },
  /* Lesson 8 · the long way round: an organisation with no power over the State */
  volta: {
    caixas: {
      ong: { x: 135, y: 560, w: 250, h: 130, t: "Organização não\ngovernamental", cor: "ouro", passo: 0 },
      estado: { x: 665, y: 560, w: 250, h: 130, t: "Estado que viola\nos direitos", cor: "vermelho", passo: 0 },
      media: { x: 135, y: 130, w: 250, h: 130, t: "Jornais, televisão\ne redes sociais", cor: "azul", passo: 1 },
      povo: { x: 665, y: 130, w: 250, h: 130, t: "Opinião pública", cor: "tinta", passo: 2 },
    },
    setas: [["ong", "estado", 0, "não o pode obrigar", 0, "cortada"], ["ong", "media", 1, "denuncia"], ["media", "povo", 2, "informam"], ["povo", "estado", 3, "pressiona"]],
  },
  /* Lesson 9 · why the agencies work together */
  ciclo: {
    caixas: {
      fome: { x: 400, y: 75, w: 220, h: 100, t: "Fome", cor: "laranja", passo: 0 },
      doenca: { x: 680, y: 340, w: 210, h: 100, t: "Doença", cor: "vermelho", passo: 1 },
      escola: { x: 400, y: 605, w: 260, h: 100, t: "Faltar à escola", cor: "azul", passo: 2 },
      pobreza: { x: 120, y: 340, w: 210, h: 100, t: "Pobreza", cor: "ouro", passo: 3 },
      onu: { x: 400, y: 340, w: 290, h: 170, t: "Agências da ONU:\nalimentação, saúde,\ninfância, trabalho", cor: "tinta", passo: 4 },
    },
    setas: [["fome", "doenca", 1, "", 45], ["doenca", "escola", 2, "", 45], ["escola", "pobreza", 3, "", 45], ["pobreza", "fome", 3, "", 45], ["onu", "fome", 4], ["onu", "doenca", 4], ["onu", "escola", 4], ["onu", "pobreza", 4]],
  },
  /* Lesson 10 · the three ways out for a refugee */
  saidas: {
    caixa: [800, 700],
    caixas: {
      foge: { x: 560, y: 60, w: 360, h: 90, t: "Teve de fugir do seu país", cor: "vermelho", passo: 0 },
      seguro: { x: 560, y: 235, w: 360, h: 160, t: "Já é seguro\nvoltar?", cor: "ouro", passo: 1, forma: "losango" },
      casa: { x: 120, y: 235, w: 190, h: 110, t: "1 · Regressa\na casa", cor: "verde", passo: 2 },
      fica: { x: 560, y: 450, w: 380, h: 170, t: "Pode ficar no país\nque o acolheu?", cor: "ouro", passo: 3, forma: "losango" },
      integra: { x: 120, y: 450, w: 190, h: 110, t: "2 · Fica e\nintegra-se", cor: "azul", passo: 4 },
      outro: { x: 560, y: 640, w: 400, h: 90, t: "3 · Recomeça noutro país", cor: "roxo", passo: 5 },
    },
    setas: [["foge", "seguro", 1], ["seguro", "casa", 2, "sim"], ["seguro", "fica", 3, "não"], ["fica", "integra", 4, "sim"], ["fica", "outro", 5, "não"]],
  },
};
