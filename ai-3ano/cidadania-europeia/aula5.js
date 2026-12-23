/* ==========================================================================
   Aula 5 · «Instituições, cidadania e desafios»: the interactive diagrams.
   Loaded after app.js, fundadores.js and mundo3d.js (and after europa-mapa.js,
   whose country outlines the climate map reuses). Styles: aula5.css.

   Which slides: every slide with the classes "cine dg". Inside it,
     <div class="dg-palco" data-dg="NAME"></div>
   receives one SVG drawing (1200 × 700 units), made by DIAGRAMAS[NAME] below:

     chaves        the two routes of a vote, and the lock that needs two keys
     cidadao       one question decides who is a citizen of the Union (six people)
     viagem        Inês moves to Munich: five stops, five rights (one exception)
     carta         the Charter as a house with six columns: where does each right go?
     espelho       my right is your duty (and the other way round)
     iniciativa    a citizens' initiative needs two conditions at the same time
     dentrofora    threats from inside and from outside the Union
     domino        one war outside the Union, six dominoes
     globalizacao  one slider (openness to trade), advantages and risks together
     clima         map: climate change by region, from north to south

   How a diagram follows the lesson: app.js records the number of builds shown in
   the slide's data-at. Each diagram says how many builds it has ("passos") and
   draws any of them from scratch ("pinta"), so the arrow keys, the sidebar and
   stepping backwards all show the right picture. Clicking inside a diagram
   either moves to another build (api.ir) or changes something local (a vote,
   a slider) that the next build resets.

   Every text students read is in the data at the top of each diagram, in
   European Portuguese. Code comments in English.
   ========================================================================== */
(function aula5() {
  "use strict";
  const slidesDg = [...document.querySelectorAll(".slide.dg")];

  /* ======================================================================
     Small helpers for drawing in SVG
     ====================================================================== */
  const NS = "http://www.w3.org/2000/svg";
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const num = (v) => Math.round(v).toLocaleString("pt-PT").replace(/\./g, " ");   // 1 200 000 (thin spaces on any browser)

  /** Create an SVG element with attributes and children (strings become text). */
  function el(tag, attrs = {}, kids = []) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] !== null && attrs[k] !== undefined) e.setAttribute(k, attrs[k]);
    for (const kid of [].concat(kids)) if (kid !== null && kid !== undefined && kid !== false) e.append(kid);
    return e;
  }
  const grupo = (cls, kids = [], attrs = {}) => el("g", Object.assign({ class: cls }, attrs), kids);

  /**
   * Text of one or more lines ("\n"), centred vertically on `y`.
   * A part written *like this* is set in bold apricot.
   * The returned element has .escreve(str) to change the text later.
   */
  function texto(x, y, str, cls = "t2", lh = 1.24) {
    const t = el("text", { x, y, class: cls });
    t.escreve = (s) => {
      t.textContent = "";
      const linhas = String(s).split("\n");
      linhas.forEach((linha, i) => {
        const dy = i === 0 ? -((linhas.length - 1) / 2) * lh : lh;
        const span = el("tspan", { x, dy: dy + "em" });
        for (const parte of linha.split(/(\*[^*]+\*)/)) {
          if (!parte) continue;
          if (parte[0] === "*") span.append(el("tspan", { class: "b f-alperce" }, parte.slice(1, -1)));
          else span.append(parte);
        }
        t.append(span);
      });
      return t;
    };
    return t.escreve(str);
  }
  /**
   * The conclusion of a diagram, written under the title (never at the bottom of the picture).
   * *Like this* is bold. Its line is kept free from the start, so the drawing does not jump.
   */
  function conclusao(slide, str) {
    const p = document.createElement("p");
    p.className = "dg-regra";
    for (const parte of str.split(/(\*[^*]+\*)/)) {
      if (parte[0] === "*") { const b = document.createElement("b"); b.textContent = parte.slice(1, -1); p.append(b); } else p.append(parte);
    }
    slide.querySelector(".dg-topo").append(p);
    return p;
  }
  /** Show or hide a piece (CSS fades it). */
  const ver = (node, on) => { node.setAttribute("data-v", ""); node.classList.toggle("some", !on); return node; };
  const placa = (x, y, w, h, cls = "", r = 12) => el("rect", { x, y, width: w, height: h, rx: r, class: "placa " + cls });
  /** Arrow head at (x, y) pointing in direction `graus` (0 = right, 90 = down). */
  const ponta = (x, y, graus, cls = "f-areia") => el("path", { d: "M0 0 L-18 -9 L-18 9 Z", class: cls, transform: `translate(${x} ${y}) rotate(${graus})` });

  /** Make an SVG group behave like a button (click, Enter, Space). */
  function clicavel(node, fn, rotulo) {
    node.setAttribute("role", "button");
    node.setAttribute("tabindex", "0");
    if (rotulo) node.setAttribute("aria-label", rotulo);
    node.addEventListener("click", (e) => { e.stopPropagation(); fn(e); node.blur(); });
    node.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault(); e.stopPropagation(); fn(e);        // stopPropagation: Space must not also move the slide
    });
    return node;
  }
  /** A button drawn in the diagram: rounded box with a centred label. */
  function botao(x, y, w, h, label, cls, fn) {
    const t = texto(x + w / 2, y + h / 2 + 1, label, "");
    const g = grupo("btn " + (cls || ""), [el("rect", { x, y, width: w, height: h, rx: h / 2 }), t]);
    g.escreve = (s) => { t.escreve(s); g.setAttribute("aria-label", s); };
    return clicavel(g, fn, label);
  }
  /** A pawn, as on the 3D board: feet at (x, y); `s` scales it; `cor` is a CSS colour. */
  function peao(x, y, s = 1, cor = "var(--areia)") {
    return grupo("peao", [
      el("ellipse", { class: "sombra", cx: 0, cy: 2, rx: 19, ry: 6 }),
      el("path", { class: "corpo", d: "M-15 0 Q-15 -31 0 -35 Q15 -31 15 0 Z" }),
      el("circle", { class: "corpo", cx: 0, cy: -46, r: 12 }),
    ], { transform: `translate(${x} ${y}) scale(${s})`, style: `--cor:${cor}` });
  }
  /** The site's right and wrong sounds (defined in app.js); silent if they are not there. */
  function som(ok) { try { ok ? sfx.right() : sfx.wrong(); } catch (e) { /* no sound: the diagram still works */ } }
  /** Restart a CSS animation class on a node. */
  function anima(node, cls) { node.classList.remove(cls); void node.getBoundingClientRect(); node.classList.add(cls); }
  /** Glide a number from its current value to `alvo`, calling `desenha(v)` on every frame. */
  function deslizador(inicial, desenha) {
    let valor = inicial, quadro = null;
    const d = {
      get valor() { return valor; },
      poe(v) { cancelAnimationFrame(quadro); valor = v; desenha(valor); },
      vai(alvo, ms = 900) {
        cancelAnimationFrame(quadro);
        if (calm) return d.poe(alvo);
        const de = valor, t0 = performance.now();
        const passo = (agora) => {
          const t = Math.min(1, (agora - t0) / ms), e = t * t * (3 - 2 * t);
          valor = de + (alvo - de) * e; desenha(valor);
          if (t < 1) quadro = requestAnimationFrame(passo);
        };
        quadro = requestAnimationFrame(passo);
      },
    };
    return d;
  }
  /** A range input that gives the arrow keys back to the slides as soon as it is released. */
  function cursor(input, fn) {
    input.addEventListener("input", () => fn(Number(input.value)));
    for (const ev of ["change", "pointerup", "touchend"]) input.addEventListener(ev, () => input.blur());
    input.addEventListener("keydown", (e) => e.stopPropagation());
  }

  /**
   * Shared logic of the diagrams made of cases with a right answer.
   * With two builds per case: build 2i shows case i, build 2i + 1 shows its answer,
   * and build 2n (one more than the last answer) is the rule.
   */
  function passosDeCasos(n) {
    return {
      passos: 2 * n,
      /** → { i: the case on screen, respondido, regra } */
      le(p) {
        if (p >= 2 * n) return { i: n - 1, respondido: true, regra: true };
        return { i: Math.floor(p / 2), respondido: p % 2 === 1, regra: false };
      },
    };
  }

  /* ======================================================================
     The diagrams. Each one receives `api` and returns { passos, pinta(p) }.
       api.svg      the <svg> to draw in
       api.rodape   the <div class="dg-rodape"> under it (HTML controls), or null
       api.ir(n)    move the slide to build n
       api.passo()  the build on screen
     ====================================================================== */
  const DIAGRAMAS = {};

  /* ----------------------------------------------------------------------
     chaves · The two routes of a vote and the lock with two keys
     ---------------------------------------------------------------------- */
  DIAGRAMAS.chaves = function (api) {
    const T = {
      pergunta: "Como é que o teu voto\nchega a uma lei europeia?",
      tu: "Tu",
      viaA: "eleições\neuropeias",
      viaB: "eleições\nlegislativas",
      parlamento: ["Parlamento Europeu", "a voz dos cidadãos"],
      governo: "Governo\nde Portugal",
      conselho: ["Conselho da UE", "a voz dos governos"],
      comissao: ["Comissão Europeia", "propõe a lei"],
      espera: "toquem para votar", sim: "✔ aprova", nao: "✘ rejeita",
      lei: "LEI", semLei: "não há\nlei",
      regra: "Duas chaves para cada lei: *a dos cidadãos* e *a dos governos*.",
    };
    const svg = api.svg;
    const votos = { a: null, b: null };

    const pergunta = texto(330, 300, T.pergunta, "t4 serif f-alperce");
    const tu = grupo("", [peao(95, 395, 1.7, "var(--tinta)"), texto(95, 432, T.tu, "t3 b serif meio")]);

    /** One of the two institutions that vote: a box that can be clicked once the lock is on screen. */
    function instituicao(chave, x, y, cor, nomes) {
      const estado = texto(x + 170, y + 104, T.espera, "t1 i meio f-areia");
      const g = grupo("voto", [
        placa(x, y, 340, 128, cor),
        texto(x + 170, y + 34, nomes[0], "t2 b serif meio"),
        texto(x + 170, y + 70, nomes[1], "t1 b meio " + (cor === "ceu" ? "f-ceu" : "f-alperce")),
        estado,
      ]);
      g.estado = estado;
      clicavel(g, () => {
        if (api.passo() < 3) return api.ir(3);
        votos[chave] = votos[chave] === true ? false : true;
        som(votos[chave]);
        desenha();
      }, nomes[0]);
      return g;
    }
    // Route A: European elections → Parliament
    const viaA = el("path", { d: "M130 335 C150 200 330 134 518 134", class: "traco ceu desenha", pathLength: 1 });
    const rotA = texto(196, 142, T.viaA, "t1 b f-ceu meio");
    const parl = instituicao("a", 520, 70, "ceu", T.parlamento);
    const pontaA = ponta(520, 134, 0, "f-ceu");
    // Route B: national elections → government → Council
    const viaB = el("path", { d: "M130 445 C140 545 190 562 248 562", class: "traco alperce desenha", pathLength: 1 });
    const rotB = texto(262, 470, T.viaB, "t1 b f-alperce meio");
    const gov = grupo("", [placa(250, 520, 200, 84, "alperce"), texto(350, 562, T.governo, "t1 b meio")]);
    const viaB2 = el("path", { d: "M450 562 H516", class: "traco alperce desenha", pathLength: 1 });
    const cons = instituicao("b", 520, 498, "alperce", T.conselho);
    const pontaB = ponta(520, 562, 0, "f-alperce");
    // The Commission proposes; the lock needs both keys
    const com = grupo("", [placa(560, 284, 260, 110), texto(690, 322, T.comissao[0], "t2 b serif meio"), texto(690, 360, T.comissao[1], "t1 b meio f-areia")]);
    const fios = grupo("", [
      el("path", { d: "M820 339 H942", class: "traco" }), ponta(956, 339, 0),
      el("path", { d: "M860 134 C960 134 1010 180 1010 248", class: "traco ceu" }), ponta(1010, 262, 90, "f-ceu"),
      el("path", { d: "M860 562 C960 562 1010 500 1010 432", class: "traco alperce" }), ponta(1010, 418, -90, "f-alperce"),
    ]);
    const furoA = el("circle", { class: "furo", cx: 990, cy: 352, r: 12, stroke: "var(--ceu)" });
    const furoB = el("circle", { class: "furo", cx: 1030, cy: 352, r: 12, stroke: "var(--alperce)" });
    const cadeado = grupo("cadeado", [
      el("path", { class: "arco", d: "M982 306 V288 a28 28 0 0 1 56 0 V306" }),
      el("rect", { class: "caixa", x: 958, y: 306, width: 104, height: 92, rx: 14 }),
      furoA, furoB,
    ]);
    const selo = grupo("selo", [el("circle", { cx: 1138, cy: 352, r: 50, fill: "var(--certo)" }), texto(1138, 354, T.lei, "t3 b serif meio f-fundo")]);
    const semLei = texto(1138, 352, T.semLei, "t2 b meio f-errado");
    const regra = conclusao(api.slide, T.regra);
    svg.append(viaA, pontaA, rotA, parl, viaB, rotB, gov, viaB2, pontaB, cons, com, fios, cadeado, selo, semLei, tu, pergunta);

    function desenha() {
      const p = api.passo();
      for (const [g, v] of [[parl, votos.a], [cons, votos.b]]) {
        g.estado.escreve(p < 3 ? "" : v === null ? T.espera : v ? T.sim : T.nao);
        g.estado.setAttribute("class", "t1 meio " + (v === null ? "i f-areia" : v ? "b f-certo" : "b f-errado"));
      }
      furoA.setAttribute("class", "furo" + (votos.a === true ? " sim" : votos.a === false ? " nao" : ""));
      furoB.setAttribute("class", "furo" + (votos.b === true ? " sim" : votos.b === false ? " nao" : ""));
      const aberta = votos.a === true && votos.b === true;
      cadeado.classList.toggle("aberto", aberta);
      ver(selo, p >= 3 && aberta);
      ver(semLei, p >= 3 && (votos.a === false || votos.b === false));
    }
    return {
      passos: 4,
      pinta(p, antes) {
        if (p < 4 || antes < 4) { votos.a = votos.b = p >= 4 ? true : null; }
        ver(pergunta, p < 3);
        for (const n of [viaA, rotA, parl, pontaA]) ver(n, p >= 1);
        for (const n of [viaB, rotB, gov, viaB2, cons, pontaB]) ver(n, p >= 2);
        for (const n of [com, fios, cadeado]) ver(n, p >= 3);
        ver(regra, p >= 4);
        desenha();
      },
    };
  };

  /* ----------------------------------------------------------------------
     cidadao · One question decides who is a citizen of the Union
     ---------------------------------------------------------------------- */
  DIAGRAMAS.cidadao = function (api) {
    const CASOS = [
      { nome: "Inês", f: true, cor: "var(--alperce)", nac: "portuguesa", vive: "Lisboa, Portugal", sim: true,
        porque: "Portugal é um dos 27: a Inês é portuguesa *e* cidadã da União." },
      { nome: "Lukas", f: false, cor: "var(--ceu)", nac: "alemã", vive: "Munique, Alemanha\n(nunca saiu de lá)", sim: true,
        porque: "É automático: não é preciso viajar nem pedir nada." },
      { nome: "Camila", f: true, cor: "var(--areia)", nac: "brasileira", vive: "Porto, Portugal\n(há 10 anos)", sim: false,
        porque: "Viver cá não chega. Só com a nacionalidade portuguesa, e quem a dá é Portugal." },
      { nome: "Tiago", f: false, cor: "var(--areia)", nac: "portuguesa", vive: "Zurique, Suíça", sim: true,
        porque: "Conta a nacionalidade, não a morada (e a Suíça nem pertence à União)." },
      { nome: "Emma", f: true, cor: "var(--areia)", nac: "britânica", vive: "Londres, Reino Unido", sim: false,
        porque: "Desde o Brexit (2020), o Reino Unido já não é um dos 27." },
      { nome: "Sofia", f: true, cor: "var(--areia)", nac: "portuguesa e brasileira", vive: "São Paulo, Brasil", sim: true,
        porque: "Basta *uma* nacionalidade de um Estado-Membro." },
    ];
    const T = {
      caso: (i) => `Caso ${i + 1} de ${CASOS.length}`,
      nac: "nacionalidade", vive: "vive em", naoConta: "não conta",
      pergunta: "Nacionalidade\nde um dos 27\nEstados-Membros?",
      sim: "SIM", nao: "NÃO",
      eSim: (f) => `É ${f ? "cidadã" : "cidadão"} da União`, eNao: "Não é",
      caixaSim: ["Cidadania da União", "junta-se à cidadania nacional,", "não a substitui"],
      caixaNao: ["Não tem cidadania da União", "viver cá não chega"],
      regra: "A regra: *nacionalidade de um Estado-Membro = cidadania da União*. Quem dá e tira a nacionalidade é cada país, não a União.",
    };
    const svg = api.svg, C = passosDeCasos(CASOS.length);
    const escolhas = [];

    const contador = texto(44, 96, "", "rotulo");
    const pe = grupo("");                                            // the pawn is redrawn for each person
    const nome = texto(210, 215, "", "t4 b serif");
    const rNac = texto(72, 318, T.nac, "rotulo"), vNac = texto(72, 356, "", "t3 b");
    const linhaVive = grupo("", []);
    const rVive = texto(72, 424, T.vive, "rotulo"), vVive = texto(72, 470, "", "t2");
    const naoConta = texto(388, 424, T.naoConta, "t1 b i fim f-errado");
    linhaVive.append(rVive, vVive);
    const cartao = grupo("", [placa(40, 120, 380, 410), pe, nome, rNac, vNac, linhaVive, naoConta]);

    const losango = grupo("", [el("path", { class: "losango", d: "M600 195 L740 335 L600 475 L460 335 Z" }), texto(600, 335, T.pergunta, "t1 b meio")]);
    const entra = grupo("", [el("path", { d: "M424 335 H440", class: "traco alperce" }), ponta(458, 335, 0, "f-alperce")]);
    const ramoSim = el("path", { d: "M740 335 C790 335 780 215 838 215", class: "traco" });
    const ramoNao = el("path", { d: "M740 335 C790 335 780 462 838 462", class: "traco" });
    const letSim = texto(772, 252, T.sim, "t2 b f-certo"), letNao = texto(772, 420, T.nao, "t2 b f-errado");
    const pSim = placa(840, 130, 330, 170), pNao = placa(840, 400, 330, 124);
    const caixaSim = grupo("", [pSim, texto(1005, 172, T.caixaSim[0], "t2 b serif meio"), texto(1005, 222, T.caixaSim[1], "t1 meio f-areia"), texto(1005, 252, T.caixaSim[2], "t1 meio f-areia")]);
    const caixaNao = grupo("", [pNao, texto(1005, 442, T.caixaNao[0], "t2 b serif meio"), texto(1005, 486, T.caixaNao[1], "t1 meio f-areia")]);
    const responde = (v) => { const { i, respondido } = C.le(api.passo()); if (respondido) return; escolhas[i] = v; som(v === CASOS[i].sim); api.ir(2 * i + 1); };
    const bSim = botao(280, 566, 350, 62, "", "", () => responde(true));
    const bNao = botao(660, 566, 260, 62, T.eNao, "", () => responde(false));
    const porque = texto(600, 664, "", "t2 meio");
    const regra = conclusao(api.slide, T.regra);
    svg.append(cartao, entra, losango, ramoSim, ramoNao, letSim, letNao, caixaSim, caixaNao, bSim, bNao, porque, contador);

    return {
      passos: C.passos,
      pinta(p) {
        const { i, respondido, regra: fim } = C.le(p), caso = CASOS[i];
        if (!respondido) escolhas.length = i;                        // going back forgets the class's answers
        contador.escreve(T.caso(i));
        pe.replaceChildren(peao(125, 268, 2.1, caso.cor));
        nome.escreve(caso.nome); vNac.escreve(caso.nac); vVive.escreve(caso.vive);
        vNac.setAttribute("class", "t3 b " + (respondido ? "f-alperce" : ""));
        linhaVive.classList.toggle("apagado", respondido);
        ver(naoConta, respondido);
        // the branch that was taken lights up, the other one dims
        const s = respondido && caso.sim, n = respondido && !caso.sim;
        ramoSim.setAttribute("class", "traco" + (s ? " ceu" : "")); ramoNao.setAttribute("class", "traco" + (n ? " alperce" : ""));
        pSim.setAttribute("class", "placa" + (s ? " certo" : "")); pNao.setAttribute("class", "placa" + (n ? " errado" : ""));
        caixaSim.classList.toggle("apagado", n); caixaNao.classList.toggle("apagado", s);
        if (s) anima(caixaSim, "pulsa"); if (n) anima(caixaNao, "pulsa");
        // buttons: the right answer in green; the class's wrong choice struck through
        bSim.escreve(T.eSim(caso.f));
        for (const [b, v] of [[bSim, true], [bNao, false]]) {
          b.classList.toggle("gasta", respondido);
          b.classList.toggle("certa", respondido && caso.sim === v);
          b.classList.toggle("errada", respondido && escolhas[i] === v && caso.sim !== v);
          ver(b, !fim);
        }
        porque.escreve(respondido ? caso.porque : "");
        ver(porque, respondido && !fim);
        ver(regra, fim);
      },
    };
  };

  /* ----------------------------------------------------------------------
     viagem · Inês moves to Munich: five stops, five rights
     ---------------------------------------------------------------------- */
  DIAGRAMAS.viagem = function (api) {
    const PARAGENS = [
      { nome: "Munique", titulo: "Chegar a Munique",
        pergunta: "A Inês, portuguesa, quer ir viver para Munique.\nPrecisa de visto?", sim: false,
        porque: "Até 3 meses basta o cartão de cidadão. Para ficar mais tempo:\ntrabalhar, estudar ou ter meios para se sustentar.",
        direito: "circular e viver na União", curto: "circular\ne viver" },
      { nome: "Câmara", titulo: "A câmara municipal",
        pergunta: "Há eleições para a câmara de Munique.\nA Inês pode votar?", sim: true,
        porque: "Vota e pode ser candidata nas eleições municipais e nas europeias,\nno país da União onde vive.",
        direito: "votar e ser eleita: municipais e europeias", curto: "votar e\nser eleita" },
      { nome: "Parlamento alemão", titulo: "O parlamento alemão",
        pergunta: "E nas eleições para o parlamento alemão?\nPode votar?", sim: false, excecao: true,
        porque: "As eleições nacionais ficam para os nacionais de cada país.\nA Inês continua a votar nas legislativas portuguesas.",
        direito: "a exceção: as eleições nacionais", curto: "exceção:\nnacionais" },
      { nome: "Férias, longe", titulo: "De férias, fora da União",
        pergunta: "Perde o passaporte num país onde Portugal não tem embaixada.\nPode pedir ajuda à embaixada de Espanha?", sim: true,
        porque: "Qualquer embaixada de um país da União a ajuda\ncomo ajudaria os seus próprios cidadãos.",
        direito: "proteção diplomática e consular", curto: "proteção\nconsular" },
      { nome: "Instituições", titulo: "As instituições europeias",
        pergunta: "Escreve em português a uma instituição europeia e não lhe respondem.\nPode queixar-se?", sim: true,
        porque: "Tem direito a resposta na sua língua. Queixa-se ao Provedor de Justiça\nEuropeu, ou faz uma petição ao Parlamento Europeu.",
        direito: "resposta na sua língua, queixa e petição", curto: "língua, queixa\ne petição" },
    ];
    const T = {
      partida: "Lisboa", paragem: (i, t) => `Paragem ${i + 1} de ${PARAGENS.length} · ${t}`,
      sim: "Sim", nao: "Não", direito: "direito:",
      regraRotulo: "A regra",
      regra: "Onde quer que estejas na União,\ntratam-te como tratam os de lá.",
      excecao: "A grande exceção: as eleições nacionais.",
    };
    const svg = api.svg, C = passosDeCasos(PARAGENS.length);
    const escolhas = [];
    const X = (i) => 220 + i * 195;                                // x of stop i
    const linha = el("path", { d: `M90 124 H${X(PARAGENS.length - 1) + 40}`, class: "traco" });
    const partida = grupo("", [el("circle", { cx: 90, cy: 124, r: 9, fill: "var(--areia)" }), texto(90, 162, T.partida, "t1 b meio f-areia")]);
    const paragens = PARAGENS.map((pa, i) => {
      const curto = texto(X(i), 216, pa.curto, "t1 b meio " + (pa.excecao ? "f-errado" : "f-certo"));
      const g = grupo("paragem" + (pa.excecao ? " excecao" : ""), [
        el("circle", { cx: X(i), cy: 124, r: 21 }), texto(X(i), 125, String(i + 1), "t1 b meio"),
        texto(X(i), 164, pa.nome, "t1 b meio f-areia"), curto,
      ]);
      g.curto = curto;
      clicavel(g, () => api.ir(2 * i), pa.titulo);
      return g;
    });
    const ines = grupo("move", [peao(0, 0, 1.25, "var(--alperce)")]);
    const rotulo = texto(140, 322, "", "rotulo");
    const pergunta = texto(140, 382, "", "t3 serif");
    const responde = (v) => { const { i, respondido } = C.le(api.passo()); if (respondido) return; escolhas[i] = v; som(v === PARAGENS[i].sim); api.ir(2 * i + 1); };
    const bSim = botao(140, 440, 170, 60, T.sim, "", () => responde(true));
    const bNao = botao(330, 440, 170, 60, T.nao, "", () => responde(false));
    const direito = texto(540, 471, "", "t2 b f-alperce");
    const porque = texto(140, 556, "", "t2 f-areia");
    const regra = grupo("", [texto(600, 398, T.regra, "t4 serif meio"), texto(600, 520, T.excecao, "t2 meio f-errado b")]);
    const painel = placa(100, 280, 1000, 330);
    svg.append(linha, partida, ...paragens, ines, painel, rotulo, pergunta, bSim, bNao, direito, porque, regra);

    return {
      passos: C.passos,
      pinta(p) {
        const { i, respondido, regra: fim } = C.le(p), pa = PARAGENS[i];
        if (!respondido) escolhas.length = i;
        paragens.forEach((g, k) => {
          const feita = k < i || (k === i && respondido);
          g.classList.toggle("feita", feita); g.classList.toggle("ativa", k === i && !respondido && !fim);
          ver(g.curto, feita);
        });
        ines.style.transform = `translate(${fim ? X(PARAGENS.length - 1) + 40 : X(i)}px, 97px)`;
        rotulo.escreve(fim ? T.regraRotulo : T.paragem(i, pa.titulo));
        pergunta.escreve(pa.pergunta); ver(pergunta, !fim);
        for (const [b, v] of [[bSim, true], [bNao, false]]) {
          b.classList.toggle("gasta", respondido);
          b.classList.toggle("certa", respondido && pa.sim === v);
          b.classList.toggle("errada", respondido && escolhas[i] === v && pa.sim !== v);
          ver(b, !fim);
        }
        direito.escreve(`${T.direito} ${pa.direito}`);
        direito.setAttribute("class", "t2 b " + (pa.excecao ? "f-errado" : "f-alperce"));
        ver(direito, respondido && !fim);
        porque.escreve(pa.porque); ver(porque, respondido && !fim);
        ver(regra, fim);
      },
    };
  };

  /* ----------------------------------------------------------------------
     carta · The Charter as a house with six columns
     ---------------------------------------------------------------------- */
  DIAGRAMAS.carta = function (api) {
    const TITULOS = [
      { n: "I", nome: "Dignidade", ideia: "vida,\nintegridade" },
      { n: "II", nome: "Liberdades", ideia: "expressão,\nvida privada,\ndados" },
      { n: "III", nome: "Igualdade", ideia: "sem\ndiscriminação" },
      { n: "IV", nome: "Solidariedade", ideia: "trabalho,\nsaúde,\nambiente" },
      { n: "V", nome: "Cidadania", ideia: "votar,\ncircular,\nreclamar" },
      { n: "VI", nome: "Justiça", ideia: "julgamento\njusto" },
    ];
    // In the order they are asked; `col` is the index of the right column above.
    const CASOS = [
      { texto: "Não te podem recusar um emprego por causa\nda tua origem, do teu sexo ou da tua religião.", col: 2, ficha: "emprego sem\ndiscriminação", art: "art. 21.º" },
      { texto: "Ninguém pode ser condenado à pena de morte.", col: 0, ficha: "sem pena\nde morte", art: "art. 2.º" },
      { texto: "Podes votar nas eleições europeias\nno país da União onde vives.", col: 4, ficha: "votar nas\neuropeias", art: "art. 39.º" },
      { texto: "Tens direito a horário máximo de trabalho,\na descanso e a férias pagas.", col: 3, ficha: "descanso e\nférias pagas", art: "art. 31.º" },
      { texto: "Se fores acusado, és inocente\naté prova em contrário.", col: 5, ficha: "presunção\nde inocência", art: "art. 48.º" },
      { texto: "Os teus dados pessoais são protegidos.", col: 1, ficha: "dados\npessoais", art: "art. 8.º" },
    ];
    const T = {
      nome: "Carta dos Direitos Fundamentais", artigos: "54 artigos · 6 títulos de direitos",
      base: "com o mesmo valor que os tratados desde 2009 (Tratado de Lisboa)",
      rotulo: (i) => `Em que coluna cabe? · ${i + 1} de ${CASOS.length}`, fimRotulo: "Quem tem de a cumprir?",
      fim: "As instituições da União e os 27 países,\nquando aplicam o direito da União.",
    };
    const svg = api.svg, CX = (j) => 160 + j * 176;
    const escolhas = [];
    const casa = grupo("", [
      el("path", { class: "telhado", d: "M64 150 L600 26 L1136 150 Z" }),
      texto(600, 98, T.nome, "t3 b serif meio"), texto(600, 132, T.artigos, "t1 b meio f-alperce"),
      el("rect", { x: 64, y: 150, width: 1072, height: 22, fill: "#DCE8F1" }),
      el("rect", { x: 44, y: 470, width: 1112, height: 38, fill: "#DCE8F1" }),
      texto(600, 490, T.base, "t1 meio f-areia"),
    ]);
    const colunas = TITULOS.map((t, j) => {
      const g = grupo("coluna", [
        el("rect", { class: "fuste", x: CX(j) - 80, y: 178, width: 160, height: 288, rx: 6 }),
        texto(CX(j), 204, t.n, "t1 b meio f-alperce"), texto(CX(j), 236, t.nome, "t1 b serif meio"),
        texto(CX(j), 304, t.ideia, "t1 meio f-areia"),
      ]);
      clicavel(g, () => {
        const i = api.passo(); if (i >= CASOS.length) return;
        const ok = CASOS[i].col === j; escolhas[i] = j; som(ok);
        if (!ok) anima(g, "abana");
        api.ir(i + 1);
      }, t.nome);
      return g;
    });
    const fichas = CASOS.map((c) => grupo("ficha", [
      el("rect", { x: CX(c.col) - 72, y: 384, width: 144, height: 72, rx: 8 }), texto(CX(c.col), 421, c.ficha, ""),
    ]));
    const rotulo = texto(600, 546, "", "rotulo meio");
    const caso = texto(600, 618, "", "t3 serif meio");
    svg.append(casa, ...colunas, ...fichas, rotulo, caso);

    return {
      passos: CASOS.length,
      pinta(p, antes) {
        const fim = p >= CASOS.length;
        fichas.forEach((f, k) => ver(f, k < p));
        colunas.forEach((c, j) => c.classList.toggle("certa", CASOS.some((cs, k) => k < p && cs.col === j)));
        if (p === antes + 1 && p > 0) { anima(colunas[CASOS[p - 1].col], "pulsa"); anima(fichas[p - 1], "pulsa"); }
        rotulo.escreve(fim ? T.fimRotulo : T.rotulo(p));
        caso.escreve(fim ? T.fim : CASOS[p].texto);
      },
    };
  };

  /* ----------------------------------------------------------------------
     espelho · My right is your duty
     ---------------------------------------------------------------------- */
  DIAGRAMAS.espelho = function (api) {
    const DIREITOS = [
      { botao: "Vida privada", direito: "Vida privada e familiar", art: "Carta, art. 7.º",
        dever: "Não atentar contra\na privacidade do outro", ex: "ex.: não partilhar mensagens\nnem fotografias sem autorização" },
      { botao: "Integridade", direito: "Integridade física e mental", art: "Carta, art. 3.º",
        dever: "Respeitar a integridade\ndos outros", ex: "ex.: não agredir nem humilhar" },
      { botao: "Vida", direito: "Vida", art: "Carta, art. 2.º",
        dever: "Não atentar contra\na vida de outrem", ex: "" },
    ];
    const P = [{ nome: "Inês", de: "da Inês", cor: "var(--alperce)" }, { nome: "Lukas", de: "do Lukas", cor: "var(--ceu)" }];
    const T = {
      direito: (q) => `direito ${q.de}`, dever: (q) => `dever ${q.de}`,
      qual: "Qual é o dever\ncorrespondente?", inverter: "⇄ Trocar", garante: "garante",
      regra: "O direito de um é o dever do outro: *reciprocidade*.",
    };
    const svg = api.svg;
    let d = 0, lado = 0, revelado = false;                           // which right, who holds it (0 = Inês), is the duty shown

    const escolha = DIREITOS.map((dr, k) => botao(150 + k * 310, 26, 280, 56, dr.botao, "", () => { d = k; desenha(); }));
    const pessoas = P.map((q, k) => grupo("", [peao(k ? 900 : 300, 318, 2.3, q.cor), texto(k ? 900 : 300, 356, q.nome, "t3 b serif meio")]));
    const trocar = botao(490, 222, 220, 58, T.inverter, "alperce", () => { if (api.passo() < 2) api.ir(2); else { lado = 1 - lado; revelado = true; desenha(); } });
    // two cards; which one is the right and which the duty depends on `lado`
    const cartoes = [0, 1].map((k) => {
      const x = k ? 660 : 60, p = placa(x, 400, 480, 200);
      const rot = texto(x + 30, 436, "", "rotulo"), principal = texto(x + 30, 494, "", "t3 b serif"), nota = texto(x + 30, 564, "", "t1 i f-areia");
      const g = grupo("", [p, rot, principal, nota]);
      Object.assign(g, { p, rot, principal, nota });
      clicavel(g, () => { if (!revelado) api.ir(Math.max(1, api.passo())); });
      return g;
    });
    const seta = grupo("move", [el("path", { d: "M-44 0 H30", class: "traco alperce" }), ponta(48, 0, 0, "f-alperce")]);
    seta.style.transformBox = "fill-box";
    const garante = texto(600, 462, T.garante, "t1 b i meio f-alperce");
    const regra = conclusao(api.slide, T.regra);
    svg.append(...escolha, ...pessoas, trocar, ...cartoes, seta, garante);

    function desenha() {
      const dr = DIREITOS[d], titular = P[lado], outro = P[1 - lado];
      escolha.forEach((b, k) => b.classList.toggle("ligado", k === d));
      const cDireito = cartoes[lado], cDever = cartoes[1 - lado];
      cDireito.p.setAttribute("class", "placa certo");
      cDireito.rot.escreve(T.direito(titular)); cDireito.nota.escreve(dr.art);
      cDireito.principal.setAttribute("y", 500); cDireito.principal.escreve(dr.direito);
      cDireito.principal.setAttribute("class", "t3 serif b");
      cDever.p.setAttribute("class", "placa " + (revelado ? "alperce" : ""));
      cDever.rot.escreve(T.dever(outro));
      cDever.principal.setAttribute("y", revelado ? 494 : 510);
      cDever.principal.escreve(revelado ? dr.dever : T.qual);
      cDever.principal.setAttribute("class", "t3 serif " + (revelado ? "b" : "i f-areia"));
      cDever.nota.escreve(revelado ? dr.ex : "");
      // the arrow goes from the duty to the right it guarantees
      seta.style.transform = `translate(600px, 500px) rotate(${lado === 0 ? 180 : 0}deg)`;
      ver(seta, revelado); ver(garante, revelado);
    }
    return {
      passos: 3,
      pinta(p) {
        lado = p >= 2 ? 1 : 0; revelado = p >= 1;
        ver(regra, p >= 3);
        desenha();
      },
    };
  };

  /* ----------------------------------------------------------------------
     iniciativa · Two conditions at the same time
     ---------------------------------------------------------------------- */
  DIAGRAMAS.iniciativa = function (api) {
    const MILHAO = 1e6, MAX = 1.5e6, PAISES = 27, MINIMO = 7;
    const T = {
      c1: "Condição 1 · muita gente", c2: "Condição 2 · de muitos países",
      assinaturas: "assinaturas", milhao: "1 milhão",
      paises: (n) => `${n} de ${PAISES} países com o mínimo de assinaturas`,
      minimo: "mínimo: 7 países (um quarto dos 27) · em Portugal, 15 120 assinaturas",
      e: "E", caixa1: "1 milhão de assinaturas", caixa2: "mínimo em 7 países",
      valida: "Válida: a Comissão Europeia tem de responder em 6 meses",
      invalida: "Ainda não é válida",
      falas: [
        "7 cidadãos de 7 países lançam a iniciativa. Têm 12 meses para recolher assinaturas.",
        "1,2 milhões de assinaturas… mas quase todas de 3 países.",
        "Agora sim: muita gente *e* de muitos países.",
        "A Comissão responde: propõe uma lei, ou explica porque não o faz.",
      ],
      livre: "Experimentem: mexam nos dois cursores.",
      fim: "Quem propõe as leis continua a ser a Comissão. Até fevereiro de 2026, 14 iniciativas chegaram a este ponto.",
    };
    const svg = api.svg;
    // condition 1: the meter
    const numero = texto(60, 150, "0", "t5 b serif"), unidade = texto(60, 196, T.assinaturas, "t2 f-areia");
    const barra = el("rect", { x: 60, y: 226, width: 0, height: 34, rx: 6, fill: "var(--ceu)" });
    const marca1 = texto(555, 66, "", "t3 b fim");
    const medidor = grupo("", [
      texto(60, 66, T.c1, "rotulo"), numero, unidade, marca1,
      el("rect", { x: 60, y: 226, width: 480, height: 34, rx: 6, fill: "rgba(246,243,236,.12)" }), barra,
      el("path", { d: "M380 212 V274", class: "traco alperce" }), texto(380, 296, T.milhao, "t1 b meio f-alperce"),
    ]);
    // condition 2: 27 countries, 7 needed
    const px = (k) => 664 + (k % 9) * 56, py = (k) => 122 + Math.floor(k / 9) * 56;
    const pontos = Array.from({ length: PAISES }, (_, k) => el("circle", { cx: px(k), cy: py(k), r: 19, fill: "rgba(246,243,236,.12)", stroke: "var(--linha)", "stroke-width": 2 }));
    const organizadores = grupo("", Array.from({ length: MINIMO }, (_, k) => peao(px(k), py(k) + 14, 0.62, "var(--tinta)")));
    const marca2 = texto(1140, 66, "", "t3 b fim");
    const contaPaises = texto(888, 296, "", "t1 b meio");
    const paises = grupo("", [
      texto(640, 66, T.c2, "rotulo"), marca2,
      el("rect", { x: 636, y: 94, width: 392, height: 56, rx: 28, fill: "none", stroke: "var(--alperce)", "stroke-width": 2.5, "stroke-dasharray": "3 9", "stroke-linecap": "round" }),
      ...pontos, organizadores, contaPaises, texto(888, 328, T.minimo, "t1 meio f-areia"),
    ]);
    const fala = texto(600, 392, "", "t2 serif i meio f-alperce");
    // the two conditions meet in an "E" (and)
    const cx1 = placa(110, 440, 380, 70), cx2 = placa(710, 440, 380, 70);
    const porta = grupo("", [
      cx1, texto(300, 476, T.caixa1, "t2 b meio"), cx2, texto(900, 476, T.caixa2, "t2 b meio"),
      el("path", { d: "M490 475 H556 M710 475 H644", class: "traco" }),
      el("circle", { cx: 600, cy: 475, r: 42, fill: "#F8E1D1", stroke: "var(--alperce)", "stroke-width": 3 }), texto(600, 477, T.e, "t4 b serif meio f-alperce"),
      el("path", { d: "M600 517 V548", class: "traco" }), ponta(600, 562, 90),
    ]);
    const pRes = placa(190, 566, 820, 68), tRes = texto(600, 601, "", "t2 b meio");
    const resultado = grupo("", [pRes, tRes]);
    const fim = texto(600, 668, T.fim, "t1 meio f-areia");
    svg.append(medidor, paises, fala, porta, resultado, fim);

    // controls under the diagram
    const [rA, rP] = api.rodape ? api.rodape.querySelectorAll("input[type=range]") : [];
    let nPaises = 0, livre = false;
    const ass = deslizador(0, () => desenha());
    function desenha() {
      const v = ass.valor, ok1 = v >= MILHAO, ok2 = nPaises >= MINIMO, ok = ok1 && ok2, p = api.passo();
      numero.escreve(num(v));
      barra.setAttribute("width", 480 * Math.min(1, v / MAX));
      barra.setAttribute("fill", ok1 ? "var(--certo)" : "var(--ceu)");
      pontos.forEach((c, k) => { c.setAttribute("fill", k < nPaises ? (ok2 ? "var(--certo)" : "var(--ceu)") : "rgba(246,243,236,.12)"); });
      contaPaises.escreve(T.paises(nPaises));
      const mostra = p >= 1 || livre;
      marca1.escreve(mostra ? (ok1 ? "✔" : "✘") : ""); marca1.setAttribute("class", "t3 b fim " + (ok1 ? "f-certo" : "f-errado"));
      marca2.escreve(mostra ? (ok2 ? "✔" : "✘") : ""); marca2.setAttribute("class", "t3 b fim " + (ok2 ? "f-certo" : "f-errado"));
      cx1.setAttribute("class", "placa " + (mostra ? (ok1 ? "certo" : "errado") : ""));
      cx2.setAttribute("class", "placa " + (mostra ? (ok2 ? "certo" : "errado") : ""));
      pRes.setAttribute("class", "placa " + (ok ? "certo" : ""));
      tRes.escreve(ok ? T.valida : T.invalida); tRes.setAttribute("class", "t2 b meio " + (ok ? "f-certo" : "f-areia"));
      ver(organizadores, p === 0 && !livre);
      fala.escreve(livre ? T.livre : T.falas[Math.min(p, T.falas.length - 1)]);
      if (rA && document.activeElement !== rA) rA.value = Math.round(v / 1000);
      if (rP && document.activeElement !== rP) rP.value = nPaises;
    }
    if (rA) cursor(rA, (v) => { livre = true; ass.poe(v * 1000); });
    if (rP) cursor(rP, (v) => { livre = true; nPaises = v; desenha(); });
    return {
      passos: 3,
      pinta(p) {
        livre = false;
        nPaises = p === 0 ? 0 : p === 1 ? 3 : Math.max(MINIMO, 9);
        ver(porta, p >= 1); ver(resultado, p >= 1); ver(fim, p >= 3);
        if (api.rodape) api.rodape.toggleAttribute("data-oculto", p < 1);
        ass.vai(p === 0 ? 0 : 1.2e6);
        desenha();
      },
    };
  };

  /* ----------------------------------------------------------------------
     dentrofora · Threats from inside and from outside
     ---------------------------------------------------------------------- */
  DIAGRAMAS.dentrofora = function (api) {
    const CASOS = [
      { texto: "A Rússia invade a Ucrânia (2022).", curto: "Guerra na Ucrânia", fora: true, desafio: "energia e alimentos mais caros, inflação, refugiados." },
      { texto: "O Reino Unido sai da União (Brexit, 2020).", curto: "Brexit", fora: false, desafio: "construir a relação futura com o Reino Unido." },
      { texto: "A população envelhece e nascem poucas crianças.", curto: "Envelhecimento", fora: false, desafio: "manter a segurança social e a competitividade." },
      { texto: "A China e os Estados Unidos avançam mais depressa na tecnologia.", curto: "Atraso tecnológico", fora: true, desafio: "a transição digital." },
      { texto: "O clima está a mudar em todo o planeta.", curto: "Alterações climáticas", fora: true, desafio: "impacto neutro no clima até 2050." },
      { texto: "Há países da União muito mais ricos do que outros.", curto: "Desigualdades", fora: false, desafio: "recuperação económica e combate à pobreza." },
    ];
    const T = {
      rotulo: (i) => `Ameaça ${i + 1} de ${CASOS.length} · de dentro ou de fora?`,
      ue: "União Europeia", dentro: "De dentro (interna)", fora: "De fora (externa)",
      veredito: (c) => (c.fora ? "*Externa.*" : "*Interna.*") + " O desafio: " + c.desafio,
      regraRotulo: "A regra",
      regra1: "*De dentro:* nascem na própria União.", regra2: "*De fora:* vêm de fora… e entram cá dentro.",
    };
    const svg = api.svg, C = passosDeCasos(CASOS.length), escolhas = [];
    const CXY = [600, 392], R = 186;
    const estrelas = Array.from({ length: 27 }, (_, k) => {
      const a = (k / 27) * Math.PI * 2 - Math.PI / 2;
      return el("circle", { cx: CXY[0] + R * Math.cos(a), cy: CXY[1] + R * Math.sin(a), r: 7, fill: "#E3BE62" });
    });
    const anel = grupo("", [el("circle", { cx: CXY[0], cy: CXY[1], r: R, fill: "rgba(47,110,158,.18)" }), ...estrelas, texto(600, 262, T.ue, "rotulo meio")]);
    // where each threat lands: three places inside the ring, three outside (with an arrow towards it)
    const DENTRO = [[600, 322], [600, 392], [600, 462]], FORA = [[178, 300, 1], [1022, 300, -1], [178, 492, 1]];
    let nd = 0, nf = 0;
    const fichas = CASOS.map((c) => {
      const lugar = c.fora ? FORA[nf++] : DENTRO[nd++], [x, y] = lugar;
      const g = grupo("", [
        el("rect", { x: x - 128, y: y - 29, width: 256, height: 58, rx: 10, fill: c.fora ? "rgba(232,130,107,.2)" : "rgba(240,166,115,.2)", stroke: c.fora ? "var(--errado)" : "var(--alperce)", "stroke-width": 2 }),
        texto(x, y + 1, c.curto, "t1 b meio"),
      ]);
      if (c.fora) {
        const s = lugar[2], x1 = x + s * 136, x2 = CXY[0] - s * (R + 26);
        g.append(el("path", { d: `M${x1} ${y} L${x2} ${y + (CXY[1] - y) * 0.45}`, class: "traco", stroke: "var(--errado)" }),
          ponta(x2 + s * 14, y + (CXY[1] - y) * 0.45 + (CXY[1] - y) * 0.03, s > 0 ? (y < CXY[1] ? 12 : -12) : (y < CXY[1] ? 168 : 192), "f-errado"));
      }
      return g;
    });
    const cartao = placa(150, 14, 900, 150);
    const rotulo = texto(184, 46, "", "rotulo");
    const linha1 = texto(184, 92, "", "t3 serif"), linha2 = texto(184, 136, "", "t2");
    const responde = (fora) => { const { i, respondido } = C.le(api.passo()); if (respondido) return; escolhas[i] = fora; som(fora === CASOS[i].fora); api.ir(2 * i + 1); };
    const bD = botao(270, 618, 320, 60, T.dentro, "", () => responde(false));
    const bF = botao(610, 618, 320, 60, T.fora, "", () => responde(true));
    svg.append(anel, ...fichas, cartao, rotulo, linha1, linha2, bD, bF);

    return {
      passos: C.passos,
      pinta(p, antes) {
        const { i, respondido, regra: fim } = C.le(p), c = CASOS[i];
        if (!respondido) escolhas.length = i;
        fichas.forEach((f, k) => ver(f, k < i || (k === i && respondido)));
        if (respondido && !fim && p === antes + 1) anima(fichas[i], "pulsa");
        rotulo.escreve(fim ? T.regraRotulo : T.rotulo(i));
        linha1.escreve(fim ? T.regra1 : c.texto);
        linha2.escreve(fim ? T.regra2 : respondido ? T.veredito(c) : "");
        linha2.setAttribute("class", fim ? "t3 serif" : "t2");
        for (const [b, v] of [[bD, false], [bF, true]]) {
          b.classList.toggle("gasta", respondido);
          b.classList.toggle("certa", respondido && c.fora === v);
          b.classList.toggle("errada", respondido && escolhas[i] === v && c.fora !== v);
          ver(b, !fim);
        }
      },
    };
  };

  /* ----------------------------------------------------------------------
     domino · One war outside the Union, six dominoes
     ---------------------------------------------------------------------- */
  DIAGRAMAS.domino = function (api) {
    const PECAS = [
      { texto: "24 fev. 2022\nA Rússia invade\na Ucrânia", rotulo: "guerra", fora: true },
      { texto: "Gás e petróleo\nmais caros", rotulo: "energia" },
      { texto: "Cereais e adubos\nmais caros", rotulo: "alimentos" },
      { texto: "Inflação: 10,6%\nna zona euro\n(out. 2022)", rotulo: "preços" },
      { texto: "O Banco Central\nEuropeu sobe\nos juros (2022)", rotulo: "juros" },
      { texto: "A prestação\nda casa sobe", rotulo: "famílias" },
    ];
    const QUEM = ["Conselho Europeu\ndeu o rumo", "Comissão Europeia\npropôs medidas", "Parlamento e Conselho\naprovaram novas leis", "Banco Central Europeu\nsubiu os juros"];
    const T = {
      pergunta: "Uma guerra fora da União: o que tem isso a ver\ncom a prestação da casa de uma família portuguesa?",
      regra: "Uma ameaça de fora torna-se um problema cá dentro.",
      fora: "fora da União", dentro: "dentro da União", quem: "Quem respondeu? As instituições da primeira parte",
    };
    const svg = api.svg, n = PECAS.length;
    const X = (i) => 92 + i * 176, CHAO = 470, ALT = 176, LARG = 44;
    const topo = texto(600, 62, T.pergunta, "t3 serif meio f-alperce");
    const chao = el("path", { d: `M50 ${CHAO} H1150`, class: "traco" });
    const fronteira = grupo("", [
      el("path", { d: `M${X(0) + 112} 148 V${CHAO + 62}`, class: "traco fino ponteado" }),
      texto(X(0) + 100, 148, T.fora, "rotulo fim"), texto(X(0) + 124, 148, T.dentro, "rotulo"),
    ]);
    const pecas = PECAS.map((pc, i) => {
      const g = grupo("peca" + (pc.fora ? " fora" : ""), [
        el("rect", { x: X(i), y: CHAO - ALT, width: LARG, height: ALT, rx: 6 }),
        el("circle", { cx: X(i) + LARG / 2, cy: CHAO - ALT / 2, r: 7 }),
      ]);
      clicavel(g, () => api.ir(api.passo() === i + 1 ? i : i + 1), pc.rotulo);
      return g;
    });
    const textos = PECAS.map((pc, i) => texto(X(i) + 52, 232, pc.texto, "t1 b meio"));
    // the last domino falls on a family's house
    const cx = X(n - 1) + 168;
    const casa = grupo("", [
      el("path", { d: `M${cx} ${CHAO} V${CHAO - 78} L${cx + 50} ${CHAO - 122} L${cx + 100} ${CHAO - 78} V${CHAO} Z`, fill: "#DCE8F1", stroke: "var(--areia)", "stroke-width": 2.5, "stroke-linejoin": "round" }),
      el("rect", { x: cx + 38, y: CHAO - 44, width: 24, height: 44, fill: "var(--alperce)" }),
    ]);
    const rotulos = PECAS.map((pc, i) => texto(X(i) + (i === n - 1 ? 130 : 30), CHAO + 28, pc.rotulo, "rotulo meio"));
    const quem = grupo("", [
      texto(600, 556, T.quem, "rotulo meio"),
      ...QUEM.flatMap((q, k) => [placa(40 + k * 286, 582, 262, 92), texto(171 + k * 286, 629, q, "t1 b meio")]),
    ]);
    svg.append(topo, chao, fronteira, casa, ...rotulos, ...pecas, ...textos, quem);

    return {
      passos: n + 1,
      pinta(p) {
        pecas.forEach((g, i) => g.classList.toggle("caida", i < p));
        textos.forEach((t, i) => ver(t, i < p));
        rotulos.forEach((t, i) => ver(t, i < p));
        topo.escreve(p > n ? T.regra : T.pergunta);
        ver(quem, p > n);
      },
    };
  };

  /* ----------------------------------------------------------------------
     globalizacao · One slider, advantages and risks together
     ---------------------------------------------------------------------- */
  DIAGRAMAS.globalizacao = function (api) {
    const T = {
      loja: "Na loja", porto: "No porto", fabrica: "Na fábrica",
      variedade: "variedade", preco: "preço",
      vLoja: "preços mais baixos,\nmais variedade", vPorto: "mercados no\nmundo inteiro",
      desloc: "*Deslocalização:* a produção\nmuda-se para outro país",
      semEmprego: (u) => (u ? `${u} sem emprego` : "todos a trabalhar"), formacao: (u) => `${u} em formação,\na caminho de novo emprego`,
      vantagens: "vantagens", riscos: "riscos",
      regra: "A mesma abertura traz vantagens e riscos ao mesmo tempo.",
      feg: ["Fundo Europeu de Ajustamento à Globalização (criado em 2006)", "formação e apoio para quem perdeu o emprego voltar a trabalhar"],
    };
    const svg = api.svg, N = 6;                                     // workers
    const paineis = grupo("", [placa(30, 20, 370, 480), placa(415, 20, 370, 480), placa(800, 20, 370, 480),
      texto(60, 54, T.loja, "rotulo"), texto(445, 54, T.porto, "rotulo"), texto(830, 54, T.fabrica, "rotulo")]);
    // shop: products on the shelf and the price
    const CORES = ["var(--alperce)", "var(--ceu)", "var(--areia)", "#97BF92", "#E3BE62", "#B39FD2"];
    const produtos = Array.from({ length: 12 }, (_, k) => el("rect", { x: 62 + (k % 4) * 78, y: 100 + Math.floor(k / 4) * 62, width: 60, height: 46, rx: 8, fill: CORES[k % CORES.length] }));
    const preco = texto(62, 344, "", "t4 b f-alperce"), vLoja = texto(62, 440, T.vLoja, "t1 b f-certo");
    const loja = grupo("", [texto(62, 84, T.variedade, "t1 f-areia"), ...produtos, texto(62, 306, T.preco, "t1 f-areia"), preco, vLoja]);
    // port: a ship that carries more containers
    const contentores = Array.from({ length: 10 }, (_, k) => el("rect", { x: 480 + (k % 5) * 48, y: 262 - Math.floor(k / 5) * 34, width: 44, height: 30, rx: 3, fill: CORES[(k * 2) % CORES.length] }));
    const vPorto = texto(445, 440, T.vPorto, "t1 b f-certo");
    const porto = grupo("", [
      ...contentores, el("path", { d: "M452 296 H748 L716 348 H484 Z", fill: "#DCE8F1", stroke: "var(--areia)", "stroke-width": 2 }),
      el("path", { d: "M430 362 q20 -14 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0", class: "traco ceu fino" }),
      vPorto,
    ]);
    // factory: it leaves, and some workers lose their jobs
    const fabrica = grupo("", [
      el("path", { d: "M0 0 V-74 L46 -104 V-74 L92 -104 V-74 L138 -104 V0 Z", fill: "#DCE8F1", stroke: "var(--areia)", "stroke-width": 2 }),
      el("rect", { x: 152, y: -126, width: 24, height: 126, fill: "#DCE8F1", stroke: "var(--areia)", "stroke-width": 2 }),
      el("rect", { x: 22, y: -44, width: 30, height: 26, fill: "var(--alperce)" }), el("rect", { x: 78, y: -44, width: 30, height: 26, fill: "var(--alperce)" }),
    ]);
    const desloc = texto(830, 96, T.desloc, "t1 f-errado");
    const trabalhadores = Array.from({ length: N }, (_, k) => grupo("", [peao(858 + k * 50, 404, 0.95, "var(--alperce)")]));
    const estado = texto(830, 462, "", "t1 b");
    const fabricaG = grupo("", [desloc, fabrica, ...trabalhadores, estado]);
    const regra = conclusao(api.slide, T.regra);
    const feg = grupo("", [placa(150, 548, 900, 96, "ceu"), texto(600, 580, T.feg[0], "t2 b meio"), texto(600, 616, T.feg[1], "t1 meio f-areia")]);
    svg.append(paineis, loja, porto, fabricaG, feg);

    const range = api.rodape && api.rodape.querySelector("input[type=range]");
    const botaoFeg = api.rodape && api.rodape.querySelector("button");
    let fundo = false;
    const a = deslizador(0.1, () => desenha());
    function desenha() {
      const v = a.valor, p = api.passo();
      const nProd = 2 + Math.round(10 * v);
      produtos.forEach((r, k) => ver(r, k < nProd));
      preco.escreve("€".repeat(4 - Math.round(3 * v)));
      const nCont = Math.round(10 * v);
      contentores.forEach((r, k) => ver(r, k < nCont));
      ver(vLoja, v >= 0.45); ver(vPorto, v >= 0.45);
      const sai = Math.max(0, (v - 0.6) / 0.4);                    // 0 → 1: how far the factory has moved away
      fabrica.setAttribute("transform", `translate(${850 + sai * 150} 330)`);
      fabrica.setAttribute("opacity", 1 - sai * 0.72);
      ver(desloc, sai > 0.05);
      const u = Math.round(sai * 4);
      trabalhadores.forEach((g, k) => {
        const fora = k >= N - u;
        g.firstChild.setAttribute("style", `--cor:${fora ? (fundo ? "var(--ceu)" : "#9AA5AE") : "var(--alperce)"}`);
        g.setAttribute("transform", fora ? "translate(0 12)" : "");
      });
      estado.escreve(u && fundo ? T.formacao(u) : T.semEmprego(u));
      estado.setAttribute("class", "t1 b " + (u ? (fundo ? "f-ceu" : "f-errado") : "f-areia"));
      ver(feg, fundo);
      if (range && document.activeElement !== range) range.value = Math.round(v * 100);
      if (botaoFeg) botaoFeg.setAttribute("aria-pressed", String(fundo));
      ver(regra, p >= 3);
    }
    if (range) cursor(range, (v) => a.poe(v / 100));
    if (botaoFeg) botaoFeg.addEventListener("click", () => { fundo = !fundo; desenha(); botaoFeg.blur(); });
    return {
      passos: 3,
      pinta(p) {
        fundo = p >= 3;
        a.vai([0.1, 0.55, 1, 1][p], 1300);
        desenha();
      },
    };
  };

  /* ----------------------------------------------------------------------
     clima · Climate change by region, on the map
     ---------------------------------------------------------------------- */
  DIAGRAMAS.clima = function (api) {
    // Lines: "+" more, "-" less, "!" at risk. Order: from north to south.
    const REGIOES = [
      { nome: "Ártico", lon: 24, lat: 69.6, cor: "#A9D3E6", linhas: [["+", "temperatura muito acima\nda média"], ["-", "gelo no mar e na Gronelândia"], ["!", "biodiversidade e populações\nlocais em risco"]] },
      { nome: "Região boreal", lon: 26.5, lat: 63.2, cor: "#7FB0D0", linhas: [["+", "chuvas fortes"], ["-", "neve"], ["+", "pragas nas florestas"], ["+", "colheitas (e menos gasto\nem aquecimento)"]] },
      { nome: "Região atlântica", lon: -9.3, lat: 52, cor: "#5FA3D0", linhas: [["+", "chuvas fortes e cheias"], ["+", "tempestades de inverno\nmais destrutivas"]] },
      { nome: "Região continental", lon: 19.5, lat: 52, cor: "#D9B85A", linhas: [["+", "fenómenos extremos"], ["-", "chuva no verão"], ["+", "cheias e incêndios"]] },
      { nome: "Zonas de montanha", lon: 9.6, lat: 46.6, cor: "#B9AE9B", linhas: [["-", "glaciares"], ["+", "espécies a subir em altitude"], ["-", "turismo de inverno"]] },
      { nome: "Costas e mares", lon: 2.6, lat: 57.6, cor: "#6FC2C0", linhas: [["+", "nível do mar"], ["+", "oceanos mais quentes\ne mais ácidos"], ["+", "zonas marinhas mortas"]] },
      { nome: "Região mediterrânica\n· Portugal", lon: -4.6, lat: 39.6, cor: "#E08D5F", linhas: [["+", "calor extremo e secas"], ["-", "água para a agricultura"], ["+", "incêndios florestais"], ["+", "mortes em ondas de calor"]] },
    ];
    const T = {
      inicio: "Onde vai chover mais?\nOnde vai faltar água?", toque: "Toquem numa região do mapa.",
      rotulo: (i) => `Região ${i + 1} de ${REGIOES.length}`, legenda: "▲ mais     ▼ menos",
      regraRotulo: "A regra",
      regra: "As regiões húmidas\nficam mais húmidas;\nas secas, mais secas.",
      portugal: "Portugal fica do lado\nquente e seco.",
      norte: "mais chuva\ne cheias", sul: "mais calor, seca\ne incêndios", fonte: "Agência Europeia do Ambiente",
    };
    const svg = api.svg, n = REGIOES.length;
    // Same projection as europa-mapa.js (Lambert azimuthal equal-area, centred on 52° N 10° E; 1 unit = 190 km).
    const Rt = 6371, LAT0 = 52 * Math.PI / 180, LON0 = 10 * Math.PI / 180, ESC = 190;
    function projeta(lon, lat) {
      const l = lon * Math.PI / 180, f = lat * Math.PI / 180;
      const k = Math.sqrt(2 / (1 + Math.sin(LAT0) * Math.sin(f) + Math.cos(LAT0) * Math.cos(f) * Math.cos(l - LON0)));
      return [Rt * k * Math.cos(f) * Math.sin(l - LON0) / ESC, Rt * k * (Math.cos(LAT0) * Math.sin(f) - Math.sin(LAT0) * Math.cos(f) * Math.cos(l - LON0)) / ESC];
    }
    const S = 29, X0 = -15.2, X1 = 11.6, Y1 = 11.6, OX = 16, OY = 26;   // board units → drawing units
    const mx = (x) => OX + (x - X0) * S, my = (y) => OY + (Y1 - y) * S;
    const UE = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE".split(" ");
    const id = "a5-clima-recorte";
    const mapa = grupo("", [], { "clip-path": `url(#${id})` });
    svg.append(el("defs", {}, [
      el("clipPath", { id }, el("rect", { x: OX, y: OY, width: (X1 - X0) * S, height: 22.2 * S, rx: 10 })),
      el("linearGradient", { id: id + "-g", x1: 0, y1: 0, x2: 0, y2: 1 }, [el("stop", { offset: 0, "stop-color": "#5FA3D0" }), el("stop", { offset: 1, "stop-color": "#E08D5F" })]),
    ]));
    mapa.append(el("rect", { x: OX, y: OY, width: (X1 - X0) * S, height: 22.2 * S, fill: "#D3E4EC" }));
    const M = window.EUROPA_MAPA;
    if (M) for (const codigo in M.countries) {
      let d = "";
      for (const poligono of M.countries[codigo]) for (const anel of poligono) d += "M" + anel.map(([x, y]) => `${mx(x).toFixed(1)} ${my(y).toFixed(1)}`).join("L") + "Z";
      mapa.append(el("path", { d, class: "pais" + (UE.includes(codigo) ? " ue" : "") + (codigo === "PT" ? " pt" : ""), "fill-rule": "evenodd" }));
    }
    const regioes = REGIOES.map((r, i) => {
      const [x, y] = projeta(r.lon, r.lat), cx = mx(x), cy = my(y);
      // the glow around a region is a gradient that fades out (drawn the same way by every browser)
      svg.querySelector("defs").append(el("radialGradient", { id: `${id}-h${i}` }, [
        el("stop", { offset: 0, "stop-color": r.cor, "stop-opacity": 1 }), el("stop", { offset: 0.45, "stop-color": r.cor, "stop-opacity": 0.55 }), el("stop", { offset: 1, "stop-color": r.cor, "stop-opacity": 0 }),
      ]));
      const nomeCurto = r.nome.split("\n")[0].replace("Região ", "").replace("Zonas de ", "");
      const aEsquerda = r.lon < 5 && r.lat > 50;                 // by the ocean: the name goes over the water
      const g = grupo("regiao", [
        el("circle", { class: "halo", cx, cy, r: 84, fill: `url(#${id}-h${i})` }),
        el("circle", { class: "ponto", cx, cy, r: 13, fill: r.cor }),
        texto(cx + (aEsquerda ? -22 : 22), cy + 1, nomeCurto.charAt(0).toUpperCase() + nomeCurto.slice(1), "t1 b" + (aEsquerda ? " fim" : "")),
      ]);
      clicavel(g, () => api.ir(i + 1), r.nome.replace("\n", " "));
      return g;
    });
    // the north–south rule, drawn over the Atlantic on the last build
    const seta = grupo("", [
      el("rect", { x: 44, y: 150, width: 16, height: 420, rx: 8, fill: `url(#${id}-g)` }),
      texto(74, 176, T.norte, "t1 b f-ceu"), texto(74, 548, T.sul, "t1 b f-alperce"),
    ]);
    // the panel on the right
    const PX = 822;
    const painel = placa(PX, 26, 362, 644);
    const rotulo = texto(PX + 26, 62, "", "rotulo");
    const nome = texto(PX + 26, 122, "", "t3 b serif");
    const linhas = grupo("");
    const legenda = texto(PX + 26, 640, T.legenda, "t1 f-areia");
    const fonte = texto(PX + 26, 640, T.fonte, "t1 i f-areia");
    svg.append(mapa, ...regioes, seta, painel, rotulo, nome, linhas, legenda, fonte);

    function escreveLinhas(lista) {
      linhas.replaceChildren();
      let y = 214;
      for (const [sinal, frase] of lista) {
        const nl = frase.split("\n").length;
        linhas.append(
          texto(PX + 26, y, sinal === "+" ? "▲" : sinal === "-" ? "▼" : "!", "t2 b " + (sinal === "+" ? "f-alperce" : sinal === "-" ? "f-ceu" : "f-errado")),
          texto(PX + 62, y + (nl - 1) * 14, frase, "t2"));
        y += 44 + nl * 32;
      }
    }
    return {
      passos: n + 1,
      pinta(p) {
        const fim = p > n, i = p - 1;
        regioes.forEach((g, k) => { g.classList.toggle("ativa", k === i); g.classList.toggle("vista", k < i || fim); });
        ver(seta, fim); ver(legenda, p >= 1 && !fim); ver(fonte, fim);
        if (p === 0) { rotulo.escreve(""); nome.setAttribute("y", 150); nome.escreve(T.inicio); nome.setAttribute("class", "t3 serif f-alperce"); linhas.replaceChildren(texto(PX + 26, 260, T.toque, "t2 f-areia")); }
        else if (fim) { rotulo.escreve(T.regraRotulo); nome.setAttribute("y", 190); nome.escreve(T.regra); nome.setAttribute("class", "t3 b serif"); linhas.replaceChildren(texto(PX + 26, 360, T.portugal, "t3 serif f-alperce")); }
        else {
          const r = REGIOES[i];
          rotulo.escreve(T.rotulo(i)); nome.setAttribute("y", 122); nome.escreve(r.nome); nome.setAttribute("class", "t3 b serif");
          escreveLinhas(r.linhas);
        }
      },
    };
  };

  /* ======================================================================
     Engine: one SVG per diagram slide, redrawn whenever the build changes
     ====================================================================== */
  for (const slide of slidesDg) {
    const palco = slide.querySelector(".dg-palco");
    const fabrica = palco && DIAGRAMAS[palco.dataset.dg];
    if (!fabrica) continue;
    const titulo = slide.querySelector("h2");
    const svg = el("svg", { viewBox: "0 0 1200 700", preserveAspectRatio: "xMidYMid meet", role: "group", "aria-label": titulo ? titulo.textContent : "" });
    palco.append(svg);
    // On a phone the drawing is wider than the screen and scrolls sideways: that swipe must not change slide (app.js).
    palco.addEventListener("touchstart", (e) => { if (palco.scrollWidth > palco.clientWidth + 4) e.stopPropagation(); }, { passive: true });
    const api = {
      slide, svg, rodape: slide.querySelector(".dg-rodape"),
      passo: () => Number(slide.dataset.at || 0),
      // setStep comes from app.js: it records the build and shows the matching [data-step] elements
      ir: (k) => { if (typeof setStep === "function") setStep(slide, k); else slide.dataset.at = k; },
    };
    let d;
    try { d = fabrica(api); } catch (erro) { console.error("aula5.js · " + palco.dataset.dg, erro); continue; }
    // app.js counts a slide's builds by its [data-step] elements: one invisible marker per build
    for (let k = 1; k <= d.passos; k++) slide.insertAdjacentHTML("beforeend", `<i class="dg-marca" data-step="${k}"></i>`);
    let antes = -1;
    const pinta = () => { const p = Math.min(api.passo(), d.passos); d.pinta(p, antes); antes = p; };
    new MutationObserver(pinta).observe(slide, { attributes: true, attributeFilter: ["data-at"] });
    pinta();
  }

  /* ======================================================================
     Chapter bar of the lesson: three parts instead of one chip per slide
     ----------------------------------------------------------------------
     fundadores.js gives every film slide a bar with one link per film slide of
     its lesson. This lesson has too many for that, so here the links become:
     the parts of the lesson (data-parte on each slide) and, for the part on
     screen, one dot per slide.
     ====================================================================== */
  for (const aula of document.querySelectorAll(".lesson[data-partes]")) {
    const filme = [...aula.querySelectorAll(".slide.cine")];
    const nomes = aula.dataset.partes.split("|");                  // "Abertura|1 · Quem decide?|…"
    const parteDe = (s) => Number(s.dataset.parte || 0);
    for (const slide of filme) {
      const barra = slide.querySelector(".capitulos");
      if (!barra) continue;
      barra.querySelectorAll("a").forEach((a) => a.remove());
      const primeiro = barra.firstChild, aqui = parteDe(slide);
      nomes.forEach((nome, k) => {
        const daParte = filme.filter((s) => parteDe(s) === k);
        if (!daParte.length) return;
        const a = document.createElement("a");
        a.href = "#" + daParte[0].id; a.textContent = nome;
        a.classList.toggle("visto", k < aqui);
        if (k === aqui) a.setAttribute("aria-current", "true");
        barra.insertBefore(a, primeiro);
        if (k !== aqui || daParte.length < 2) return;
        for (const s of daParte) {
          const ponto = document.createElement("a");
          ponto.href = "#" + s.id; ponto.className = "pt"; ponto.title = s.dataset.cap || "";
          ponto.setAttribute("aria-label", s.dataset.cap || s.id);
          ponto.classList.toggle("visto", filme.indexOf(s) < filme.indexOf(slide));
          if (s === slide) ponto.setAttribute("aria-current", "true");
          barra.insertBefore(ponto, primeiro);
        }
      });
    }
  }
})();
