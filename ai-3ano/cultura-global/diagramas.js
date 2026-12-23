/* ==========================================================================
   Diagrams that show the logic of the theme. Loaded after app.js.

   A diagram slide is written in index.html as:

     <article class="slide cine dg claro diagrama" data-lugar="topo" id="…" data-src="note-key" data-nav="…" data-cap="…">
       <div class="cine-corpo">
         <div class="mensagem"><h2>…</h2><div class="falas"><p class="fala dg-frase"></p></div></div>
                                                          ← the sentence of each build is written here (api.diz)
         <div class="dg-palco" data-dg="NAME"></div>      ← this file draws the diagram NAME here
         <div class="dg-rodape"></div>                    ← sliders, if the diagram has one
       </div>
     </article>

   Every diagram is one SVG drawing, 1200 units wide. It gives back
   { passos, caixa, pinta(p) }: how many builds it has, the part of the drawing that is
   used [x, y, width, height], and how to draw build p from scratch (so going back,
   jumping from the menu and entering backwards all work).

   WHERE TO CHANGE A TEXT: every sentence the students read is in a table at the top
   of its diagram (PERCURSO, CADEIAS, CASOS, COLUNAS…). Adding a case to a table adds
   its builds by itself.

   Diagrams:  mapa     the thread of the theme: nine questions, one per lesson
              cadeia   a chain of causes (data-cadeia="porque | antes | comercial | industrial | crise")
              preco    the strait of Hormuz, supply, demand and the price of oil
              marcas   six real companies: where is each one from?
              colunas  sort cases into columns (data-colunas="fases | cultura")
              migra    migrate, emigrate, immigrate: one person, two points of view
              empresa  the class runs a company: five decisions and what they cost
   ========================================================================== */

(function diagramas() {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";

  /* ---------- Building blocks ---------- */
  function el(tag, attrs = {}, kids = []) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    for (const kid of [].concat(kids)) if (kid != null && kid !== false) e.append(kid);
    return e;
  }
  /** Break a sentence into lines of at most `max` characters ("\n" between lines). */
  function quebra(s, max) {
    const linhas = []; let linha = "";
    for (const palavra of String(s).split(" ")) {
      if (linha && (linha + " " + palavra).replace(/\*/g, "").length > max) { linhas.push(linha); linha = palavra; }
      else linha = linha ? linha + " " + palavra : palavra;
    }
    if (linha) linhas.push(linha);
    return linhas.join("\n");
  }
  /** Text of one or more lines ("\n"), centred vertically on y; *this* is bold. Has .escreve(str). */
  function texto(x, y, str, cls = "t2", lh = 1.22) {
    const t = el("text", { x, y, class: cls });
    t.escreve = (s) => {
      t.textContent = "";
      const linhas = String(s).split("\n"); let forte = false;
      linhas.forEach((linha, i) => {
        const span = el("tspan", { x, dy: (i === 0 ? -((linhas.length - 1) / 2) * lh : lh) + "em" });
        linha.split("*").forEach((parte, j) => {
          if (j > 0) forte = !forte;
          if (parte) span.append(forte ? el("tspan", { class: "b f-alperce" }, parte) : parte);
        });
        t.append(span);
      });
      return t;
    };
    return t.escreve(str);
  }
  const caixa = (x, y, w, h, cls = "placa", r = 14) => el("rect", { x, y, width: w, height: h, rx: r, class: cls });
  /** Show or hide a piece (the style sheet fades it). */
  const ver = (node, on) => { node.setAttribute("data-v", ""); node.classList.toggle("some", !on); return node; };
  /** Switch one class on or off without touching the others. */
  const marca = (node, cls, on) => { node.classList.toggle(cls, !!on); return node; };
  /** Arrow from (x1, y1) to (x2, y2). */
  function seta(x1, y1, x2, y2, cls = "seta") {
    const a = Math.atan2(y2 - y1, x2 - x1), s = 13;
    const ponta = `M${x2},${y2} L${x2 - s * Math.cos(a - 0.45)},${y2 - s * Math.sin(a - 0.45)} L${x2 - s * Math.cos(a + 0.45)},${y2 - s * Math.sin(a + 0.45)} Z`;
    return el("g", { class: cls }, [el("line", { x1, y1, x2: x2 - 6 * Math.cos(a), y2: y2 - 6 * Math.sin(a) }), el("path", { d: ponta })]);
  }
  /** Make a group behave like a button. stopPropagation: Space must not also move the slide. */
  function clicavel(node, fn, rotulo) {
    node.setAttribute("role", "button"); node.setAttribute("tabindex", "0"); node.classList.add("botao");
    if (rotulo) node.setAttribute("aria-label", rotulo);
    node.addEventListener("click", (e) => { e.stopPropagation(); fn(e); node.blur(); });
    node.addEventListener("keydown", (e) => { if (e.key !== "Enter" && e.key !== " ") return; e.preventDefault(); e.stopPropagation(); fn(e); });
    return node;
  }
  /** The site's sounds (app.js); silent if they are not there. */
  function som(ok) { try { ok ? sfx.right() : sfx.wrong(); } catch (e) { /* no sound */ } }
  /** A game pawn (a person), standing with its feet on (x, y). */
  function peao(x, y, cls = "peao", s = 1) {
    return el("g", { class: cls, transform: `translate(${x} ${y}) scale(${s})` }, [
      el("path", { d: "M-26,0 L-12,-58 L12,-58 L26,0 Z" }), el("circle", { cx: 0, cy: -76, r: 20 }),
    ]);
  }
  /** Two builds per case: build 2i asks case i, build 2i + 1 answers it, build 2n is the rule. */
  function passosDeCasos(n) {
    return { passos: 2 * n, le(p) {
      if (p >= 2 * n) return { i: n - 1, respondido: true, regra: true };
      return { i: Math.floor(p / 2), respondido: p % 2 === 1, regra: false };
    } };
  }

  /** Small line drawings (48 × 48) that say at a glance what a box is about. */
  const ICONES = {
    mundo: "M42 24a18 18 0 1 1-36 0 18 18 0 0 1 36 0ZM6 24h36M24 6c-12 11-12 25 0 36M24 6c12 11 12 25 0 36",
    navio: "M4 30h40l-6 11H10ZM9 30V19h7v11M18 30V19h7v11M27 30V19h7v11M38 30V14h4",
    vela: "M5 33h38l-6 9H11ZM24 33V5M22 8C12 12 9 20 9 28h13ZM27 12c8 3 11 9 11 16H27Z",
    aviao: "M24 4c3 0 3 5 3 13l17 10v5l-17-5-1 10 6 4v3l-8-2-8 2v-3l6-4-1-10-17 5v-5l17-10c0-8 0-13 3-13Z",
    conversa: "M6 8h36v24H22l-10 9v-9H6ZM14 17h20M14 24h13",
    moeda: "M41 24a17 17 0 1 1-34 0 17 17 0 0 1 34 0ZM31 16c-8-5-16 0-16 8s8 13 16 8M11 21h13M11 27h13",
    fabrica: "M5 42V20l11 7v-7l11 7v-7l11 7V6h5v36ZM13 34h5M24 34h5",
    elo: "M20 28l8-8M17 21l-6 6c-6 6 4 16 10 10l6-6M31 27l6-6c6-6-4-16-10-10l-6 6",
    planta: "M24 43V20M24 28C12 28 8 20 8 12c10 0 16 6 16 16ZM24 22c0-10 6-15 16-15 0 9-5 15-16 15Z",
    volta: "M39 15a18 18 0 1 0 3 12M41 6v10H31",
    caixa: "M5 14l19-8 19 8v22l-19 8-19-8ZM5 14l19 8 19-8M24 22v22",
    loja: "M6 20 10 7h28l4 13ZM9 20v22h30V20M19 42V29h10v13M6 20c0 6 9 6 9 0 0 6 9 6 9 0 0 6 9 6 9 0 0 6 9 6 9 0",
    sobe: "M5 36l12-12 8 7 17-19M31 11h11v11",
    desce: "M5 12l12 12 8-7 17 19M31 37h11V26",
    roda: "M32 24a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM24 5v7M24 36v7M5 24h7M36 24h7M10.5 10.5l5 5M32.5 32.5l5 5M37.5 10.5l-5 5M15.5 32.5l-5 5",
    juntar: "M4 8l12 10M16 8v10H6M44 8 32 18M32 8v10h10M4 42l12-10M16 42V32H6M44 42 32 32M32 42V32h10M21 25h6",
    banco: "M5 18 24 6l19 12ZM10 18v18M19 18v18M29 18v18M38 18v18M5 41h38",
    casa: "M6 23 24 7l18 16M11 20v22h26V20M20 42V29h8v13",
    juro: "M12 38 36 10M19 14a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM39 34a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z",
    alerta: "M24 6 44 40H4ZM24 18v11M24 34v1",
    nao: "M42 24a18 18 0 1 1-36 0 18 18 0 0 1 36 0ZM12 12l24 24",
    mao: "M4 20l9-6 11 5 11-5 9 6M13 14v15l11 9 11-9V14M19 27l5-4 5 4",
    jornal: "M6 9h30v32H10c-3 0-4-2-4-4ZM36 17h6v20c0 5-6 5-6 0M12 16h18M12 24h8M12 31h8M25 24h5v7h-5Z",
    mala: "M5 15h38v26H5ZM17 15V7h14v8M15 15v26M33 15v26",
    cultura: "M8 8c10 4 22 4 32 0 2 18-4 30-16 34C12 38 6 26 8 8ZM15 20h6M27 20h6M17 29c4 4 10 4 14 0",
    voto: "M8 24h32v18H8ZM16 24V7h16v17M20 14l3 4 6-7",
  };
  /** An icon in a round frame, centred on (x, y). */
  const icone = (nome, x, y, raio = 32) => el("g", { class: "icone", transform: `translate(${x} ${y}) scale(${raio / 32})` }, [
    el("circle", { cx: 0, cy: 0, r: 32 }), el("path", { d: ICONES[nome], transform: "translate(-20.4 -20.4) scale(.85)" })]);

  const DIAGRAMAS = {};          // DIAGRAMAS.name = (api) => ({ passos, pinta(p) })

  /* ==========================================================================
     mapa: the thread of the theme. One question per lesson; each answer raises
     the next question. The path snakes (row 1 left to right, row 2 right to left,
     row 3 left to right), so that every box is tied to the next one by an arrow.
     Lessons still to come are never drawn before their day: the plan may change.
       data-aqui="1…9" «you are here», at the start of lesson n: first the answers
                       already given, then the arrow and the sentence that raises
                       today's question, and only then today's question
       data-aqui="10"  the answers come back one by one (revision)
       data-aqui="0"   the whole path, one box per build (not used in the lessons)
     ========================================================================== */
  DIAGRAMAS.mapa = function (api) {
    const PERCURSO = [
      { i: "mundo", q: "O que é a globalização?", r: "O mundo ligado: o que acontece longe mexe connosco." },
      { i: "roda", q: "Como funciona?", r: "Cadeias de abastecimento, três dimensões, multinacionais." },
      { i: "vela", q: "Como começou?", r: "Capitalismo comercial: o lucro vem do comércio à distância." },
      { i: "fabrica", q: "O que a acelerou?", r: "Capitalismo industrial: máquinas, matérias-primas e mercados." },
      { i: "moeda", q: "E hoje, o que a move?", r: "Capitalismo financeiro: o dinheiro circula sem fronteiras." },
      { i: "jornal", q: "E as notícias, como viajam?", r: "Aldeia global: a informação chega em segundos." },
      { i: "mala", q: "E as pessoas?", r: "Migrações: quem parte leva consigo a sua cultura." },
      { i: "cultura", q: "O que acontece às culturas?", r: "Homogeneização e hibridismo, ao mesmo tempo." },
      { i: "voto", q: "E se fôssemos nós a decidir?", r: "Cada decisão de uma empresa tem ganhos e custos." },
    ];
    const FILAS = ["O que é e como funciona", "Como chegámos aqui", "O que muda nas nossas vidas"];
    // the sentence that ties the previous lesson to today's
    const LIGA = {
      0: "Aula 10: teste. A pergunta do tema fica respondida na aula 8.",
      1: "Antes de responder, é preciso perceber *o que é* a globalização. Começamos por um objeto que todos temos no bolso.",
      2: "O mundo está ligado. Mas *como* é que essa ligação funciona, na prática?",
      3: "Quem organiza tudo isto são empresas à procura de lucro. *Quando* é que isto começou?",
      4: "O comércio enriqueceu a burguesia. *O que fez* ela com esse dinheiro?",
      5: "As fábricas produzem cada vez mais. *Para onde vai* o dinheiro que sobra?",
      6: "Mercadorias e dinheiro já dão a volta ao mundo. *E a informação?*",
      7: "A informação viaja em segundos. *E as pessoas*, também se movem?",
      8: "Mercadorias, dinheiro, notícias e pessoas circulam. *O que acontece às culturas?*",
      9: "Já temos as peças todas. Hoje *usamo-las*: vamos gerir uma empresa.",
      10: "A globalização atua nos dois sentidos. O que fazemos com ela também depende de nós.",
    };
    const aqui = Number(api.palco.dataset.aqui || 0);
    const todo = aqui === 0, revisao = aqui === 10;
    const X = [30, 420, 810], Y = [44, 284, 524], W = 360, H = 186;
    const pos = (i) => { const f = Math.floor(i / 3), c = i % 3; return { x: X[f % 2 ? 2 - c : c], y: Y[f] }; };
    const nos = PERCURSO.map((c, i) => {
      const { x, y } = pos(i);
      // the arrow that arrives at this box is a piece of its own: it can appear before the box does
      let chega = null;
      if (i > 0) {
        const a = pos(i - 1);
        chega = i % 3 === 0 ? seta(x + W / 2, a.y + H + 4, x + W / 2, y - 4)
          : a.x < x ? seta(a.x + W + 3, y + H / 2, x - 3, y + H / 2) : seta(a.x - 3, y + H / 2, x + W + 3, y + H / 2);
        api.svg.append(chega);
      }
      const g = el("g", { class: "no" }, [
        caixa(x, y, W, H),
        el("circle", { cx: x + 36, cy: y + 38, r: 23, class: "bola" }), texto(x + 36, y + 39, String(i + 1), "t2 b meio num"),
        texto(x + 72, y + 39, quebra(c.q, 19), "t2 b perg"),
      ]);
      const desenho = icone(c.i, x + 48, y + 128, 30);
      const resp = texto(x + 92, y + 129, quebra(c.r, 26), "t1 resp");
      g.append(desenho, resp);
      api.svg.append(g);
      return { g, resp, desenho, chega };
    });
    const filas = FILAS.map((f, i) => api.svg.appendChild(texto(600, Y[i] - 20, f.toUpperCase(), "t1 fila meio")));
    // only the rows in use are framed; with one or two boxes the drawing comes closer
    const linhas = todo || revisao ? 3 : Math.floor((aqui - 1) / 3) + 1;
    if (aqui === 1) filas[0].setAttribute("x", X[0] + W / 2); if (aqui === 1) [...filas[0].children].forEach((s) => s.setAttribute("x", X[0] + W / 2));
    const largura = aqui === 1 ? 640 : aqui === 2 ? 900 : 1200;
    return {
      caixa: [aqui === 1 ? -110 : aqui === 2 ? -45 : 0, 0, largura, [250, 480, 720][linhas - 1]],
      passos: todo || revisao ? 9 : aqui === 1 ? 1 : 2,
      pinta(p) {
        const feitos = todo ? 0 : revisao ? p : aqui - 1;
        const hoje = todo ? Math.min(p, 8) + 1 : revisao ? p + 1 : aqui;
        // is box i on the screen? and the arrow that arrives at it? (the arrow comes one build earlier)
        const caixaVista = (i) => todo ? i <= p : revisao || i < aqui - 1 || (i === aqui - 1 && (aqui === 1 || p >= 2));
        const setaVista = (i) => todo ? i <= p : revisao || i < aqui - 1 || (i === aqui - 1 && p >= 1);
        nos.forEach((n, i) => {
          ver(n.g, caixaVista(i)); if (n.chega) ver(n.chega, setaVista(i));
          marca(n.g, "feito", i < feitos); marca(n.g, "hoje", i + 1 === hoje && !(todo && p >= 9));
          ver(n.resp, i < feitos); ver(n.desenho, i < feitos || i + 1 === hoje);
        });
        filas.forEach((f, i) => ver(f, caixaVista(i * 3)));
        api.diz((todo || revisao ? p >= 9 : p >= 1) ? LIGA[aqui] : "");
      },
    };
  };

  /* ==========================================================================
     cadeia: a chain of causes. One box per build; the word at the top of each
     box says how it follows from the one before. data-cadeia chooses the table.
     ========================================================================== */
  DIAGRAMAS.cadeia = function (api) {
    const CADEIAS = {
      // Aula 1: why does a T-shirt come from so far away?
      porque: { regra: "Globalização: os países ficam ligados e dependentes uns dos outros.", icones: "navio conversa moeda fabrica elo mundo", nos: [
        ["Para começar", "Transportes baratos", "Um contentor leva milhares de t-shirts: cada uma viaja por poucos cêntimos."],
        ["E", "Comunicações rápidas", "A encomenda chega à fábrica, do outro lado do mundo, em segundos."],
        ["E", "Salários diferentes", "Coser a mesma t-shirt custa muito menos noutros países."],
        ["Por isso", "Produzir longe", "As empresas fabricam onde sai mais barato."],
        ["Então", "Cadeias longas", "Cada produto passa por vários países antes de chegar à loja."],
        ["Logo", "Interdependência", "Se um elo da cadeia falha, o produto falta em todo o lado."],
      ] },
      // Aula 1: has the world always been this connected? The potato, the sailing ship and the plane
      antes: { regra: "Quando viajar e comunicar fica rápido e barato, tudo começa a circular.", icones: "planta vela aviao conversa mundo volta", nos: [
        ["Há 500 anos", "Já havia trocas", "A batata nasceu nos Andes. Chegou à Europa de navio, no século XVI."],
        ["Mas", "Viajar era lento", "Em 1500, a armada de Cabral demorou 44 dias de Lisboa ao Brasil, à vela."],
        ["Hoje", "Viajar é rápido", "A mesma viagem, de avião, faz-se em cerca de 10 horas."],
        ["E", "Comunicar é imediato", "Uma mensagem chega ao outro lado do mundo em menos de um segundo."],
        ["Por isso", "Tudo circula", "Mercadorias, dinheiro, pessoas e ideias atravessam fronteiras todos os dias."],
        ["Logo", "É um processo", "A globalização não tem data: começou há séculos e continua a acontecer."],
      ] },
      // Aula 3: the cycle of commercial capitalism
      comercial: { ciclo: true, regra: "Capitalismo comercial: o lucro vem do comércio.", icones: "caixa vela loja moeda volta sobe", nos: [
        ["Para começar", "Comprar barato, longe", "Pimenta na Índia, onde é abundante."],
        ["Depois", "Transportar", "Meses de viagem por mar, com risco de naufrágio."],
        ["E", "Vender caro, perto", "Na Europa a pimenta é rara: vale muito mais."],
        ["O que dá", "Lucro", "A diferença entre o preço de venda e tudo o que custou."],
        ["Com ele", "Reinvestir", "Com o lucro, armam-se mais navios para a viagem seguinte."],
        ["A cada volta", "Acumular capital", "O comerciante enriquece: cresce a burguesia."],
      ] },
      // Aula 4: from the steam engine to the oligopoly
      industrial: { regra: "Capitalismo industrial: o lucro vem da produção.", icones: "roda fabrica planta caixa mundo juntar", nos: [
        ["Para começar", "Máquina a vapor", "Uma máquina faz o trabalho de muitas pessoas."],
        ["Então", "Produzir muito mais", "A fábrica substitui a oficina: maquinofatura."],
        ["Mas", "Faltam matérias-primas", "Algodão, carvão, borracha: vão buscar-se a outros continentes."],
        ["E", "Sobram produtos", "É preciso vender fora: procuram-se novos mercados."],
        ["Por isso", "Expansão", "As potências industriais disputam colónias e rotas."],
        ["Entretanto", "Concentração", "As empresas maiores compram as mais pequenas: oligopólios."],
      ] },
      // Aula 5B: what a bank does (the context the 2008 slides need: interest, and banks lending to banks)
      banco: { regra: "Um banco empresta dinheiro que não é dele: vive da confiança.", icones: "moeda casa juro sobe banco alerta", nos: [
        ["Para começar", "Depósitos", "As famílias guardam o dinheiro no banco. O banco paga-lhes um juro pequeno."],
        ["Com esse dinheiro", "Empréstimos", "O banco empresta a quem quer comprar casa ou abrir uma empresa."],
        ["Em troca", "Juros", "Quem pede emprestado devolve mais do que recebeu: o juro é o preço do dinheiro."],
        ["O que dá", "Lucro", "O banco ganha a diferença entre o juro que cobra e o juro que paga."],
        ["Todos os dias", "Banco empresta a banco", "Quando falta dinheiro a um banco, ele pede-o a outro, mesmo noutro país."],
        ["Mas", "E se não lhe pagam?", "Se o banco não recebe o que emprestou, os outros deixam de lhe emprestar."],
      ] },
      // Aula 5C (was in aula 5 until 21 December 2026): the crisis of 2008, from houses in the United States to jobs in Portugal
      crise: { regra: "Globalização financeira: uma crise num país chega a todos.", icones: "casa caixa desce banco nao mao", nos: [
        ["2000 a 2006", "Crédito fácil", "Nos Estados Unidos, os bancos emprestam para comprar casa a quem não vai conseguir pagar."],
        ["Depois", "Dívidas em pacotes", "Esses empréstimos são vendidos a bancos do mundo inteiro."],
        ["2007", "As prestações falham", "As casas perdem valor e os pacotes também."],
        ["Setembro de 2008", "Um banco cai", "O Lehman Brothers vai à falência. As bolsas caem em todo o mundo."],
        ["Por isso", "O crédito seca", "Os bancos deixam de emprestar. Empresas fecham, os Estados endividam-se."],
        ["2011 · Portugal", "Pedido de resgate", "78 mil milhões de euros da troika. Em 2013, o desemprego passa os 16 %."],
      ] },
    };
    const C = CADEIAS[api.palco.dataset.cadeia]; const n = C.nos.length;
    const W = 340, H = 232, X = [30, 430, 830], Y = [6, 306], ICO = C.icones.split(" ");
    const pos = (i) => ({ x: i < 3 ? X[i] : X[5 - i], y: Y[i < 3 ? 0 : 1] });
    const nos = C.nos.map(([liga, titulo, frase], i) => {
      const { x, y } = pos(i);
      const g = el("g", { class: "no" }, [
        caixa(x, y, W, H), icone(ICO[i], x + 52, y + 50), texto(x + 100, y + 50, liga, "t2 b f-alperce"),
        texto(x + 22, y + 112, titulo, "t3 b"), texto(x + 22, y + 174, quebra(frase, 31), "t1 resp"),
      ]);
      if (i > 0) {                                   // the arrow that arrives at this box
        const a = pos(i - 1);
        if (i < 3) g.append(seta(a.x + W + 6, y + H / 2, x - 6, y + H / 2));
        else if (i === 3) g.append(seta(a.x + W / 2, a.y + H + 6, x + W / 2, y - 6));
        else g.append(seta(a.x - 6, y + H / 2, x + W + 6, y + H / 2));
      }
      api.svg.append(g);
      return g;
    });
    const volta = api.svg.appendChild(el("g", {}, [seta(X[0] + W / 2, Y[1] - 6, X[0] + W / 2, Y[0] + H + 6, "seta forte"), texto(X[0] + W / 2 + 18, (Y[0] + H + Y[1]) / 2, "e outra vez…", "t2 b f-alperce")]));
    return { passos: n, caixa: [20, 0, 1160, 545], pinta(p) {
      nos.forEach((g, i) => { ver(g, i <= p); marca(g, "hoje", i === p && p < n); });
      ver(volta, !!C.ciclo && p >= n);
      api.diz(p >= n ? "*" + C.regra + "*" + (C.ciclo ? " E cada volta começa com mais dinheiro." : "") : "");
    } };
  };

  /* ==========================================================================
     preco: the strait of Hormuz and the price of oil. A fifth of the oil the
     world uses passes there: when less passes, supply falls, demand does not,
     and the price rises for everybody. Stylised: directions, not real values.
     ========================================================================== */
  DIAGRAMAS.preco = function (api) {
    const T = {
      procura: "Procura", procura2: "o que o mundo\nquer gastar",
      oferta: "Oferta", oferta2: "o que chega\nao mercado",
      preco: "Preço", falta: "falta",
      aberto: "Ormuz aberto: a oferta chega para a procura.",
      fechado: "Ormuz quase fechado: um quinto do petróleo deixa de chegar.",
      domino: ["Gasolina e gasóleo mais caros", "Transportes mais caros:\ncamiões, navios, aviões", "Tudo o que é transportado\nfica mais caro: a comida também"],
      regra: "Menos oferta, a mesma procura: o preço sobe. E sobe para todos.",
      modelo: "Modelo simplificado: mostra o sentido dos efeitos, não valores reais.",
      cursor: "Petróleo que passa em Ormuz",
    };
    const BASE = 500, ALT = 330;                        // floor of the bars and height of «100 %»
    const svg = api.svg;
    svg.append(texto(150, 96, T.procura, "t3 b meio"), texto(330, 96, T.oferta, "t3 b meio"), texto(498, 96, T.preco, "t3 b meio f-alperce"));
    svg.append(caixa(90, BASE - ALT, 120, ALT, "barra procura", 6), texto(150, BASE + 46, T.procura2, "t1 meio"));
    svg.append(caixa(270, BASE - ALT, 120, ALT, "barra vazia", 6));
    const oferta = svg.appendChild(caixa(270, BASE - ALT, 120, ALT, "barra oferta", 6));
    const falta = svg.appendChild(texto(330, BASE - ALT + 28, T.falta, "t1 b meio f-errado"));
    svg.append(texto(330, BASE + 46, T.oferta2, "t1 meio"));
    svg.append(caixa(474, BASE - ALT, 48, ALT, "barra vazia", 24));
    const preco = svg.appendChild(caixa(474, BASE - 110, 48, 110, "barra preco", 24));
    const dom = T.domino.map((d, i) => {
      const y = 70 + i * 150;
      const g = el("g", { class: "no" }, [caixa(640, y, 520, 112), texto(900, y + 57, d, "t2 meio")]);
      if (i > 0) g.append(seta(900, y - 34, 900, y - 5));
      svg.append(g); return g;
    });
    const liga = svg.appendChild(seta(540, 300, 628, 300 - 174, "seta fraca"));
    svg.append(texto(1160, 540, T.modelo, "t0 fim"));

    // the slider: how much oil passes (100 = strait open)
    const rotulo = document.createElement("label"); rotulo.className = "dg-cursor";
    rotulo.innerHTML = `<span>${T.cursor}</span><input type="range" min="0" max="100" value="100" step="1"><output>100 %</output>`;
    api.rodape.append(rotulo);
    const input = rotulo.querySelector("input"), saida = rotulo.querySelector("output");
    let v = 100, alvo = 100, quadro = 0;
    function desenha() {
      const of = 0.8 + 0.2 * v / 100;                   // a fifth of the oil depends on the strait
      oferta.setAttribute("y", BASE - ALT * of); oferta.setAttribute("height", ALT * of);
      ver(falta, v < 90);
      const h = 110 + (100 - v) * 2.1;                  // the price rises as supply falls
      preco.setAttribute("y", BASE - h); preco.setAttribute("height", h);
      input.value = Math.round(v); saida.textContent = Math.round(v) + " %";
      if (api.passo() < 5) api.diz(v > 60 ? T.aberto : T.fechado);
    }
    function desliza() { v += (alvo - v) * 0.12; if (Math.abs(alvo - v) < 0.6) v = alvo; desenha(); quadro = v === alvo ? 0 : requestAnimationFrame(desliza); }
    input.addEventListener("input", () => { cancelAnimationFrame(quadro); quadro = 0; v = alvo = Number(input.value); desenha(); });
    for (const ev of ["change", "pointerup", "touchend"]) input.addEventListener(ev, () => input.blur());
    input.addEventListener("keydown", (e) => e.stopPropagation());
    return { passos: 5, caixa: [30, 52, 1140, 520], pinta(p) {
      alvo = p >= 1 ? 12 : 100; if (!quadro) quadro = requestAnimationFrame(desliza);
      dom.forEach((g, i) => { ver(g, p >= i + 2); marca(g, "hoje", p === i + 2); });
      ver(liga, p >= 2);
      if (p >= 5) api.diz("*" + T.regra + "*"); else desenha();
    } };
  };

  /* ==========================================================================
     marcas: six real companies. The class guesses where each one is from.
     LOGOS: the site does not carry the companies' logos. To show one, save the
     image in assets/logos/ and write its file name in `logo` (for example
     logo: "mcdonalds.svg"). With logo: "" the slide shows the name only.
     ========================================================================== */
  DIAGRAMAS.marcas = function (api) {
    const CASOS = [
      { marca: "McDonald's", setor: "restaurantes", logo: "", pergunta: "De que país é?", opcoes: ["Reino Unido", "Estados Unidos", "Canadá"], certa: 1, facto: "45 mil restaurantes em mais de 100 países." },
      { marca: "Zara", setor: "roupa · grupo Inditex", logo: "", pergunta: "De que país é?", opcoes: ["Espanha", "Itália", "França"], certa: 0, facto: "Nasceu na Corunha, na Galiza. O grupo tem 5460 lojas pelo mundo." },
      { marca: "Samsung", setor: "telemóveis e eletrónica", logo: "", pergunta: "De que país é?", opcoes: ["Japão", "China", "Coreia do Sul"], certa: 2, facto: "Fabrica grande parte dos telemóveis no Vietname e na Índia." },
      { marca: "IKEA", setor: "móveis", logo: "", pergunta: "De que país é?", opcoes: ["Alemanha", "Suécia", "Países Baixos"], certa: 1, facto: "Os mesmos móveis à venda em mais de 60 países." },
      { marca: "TikTok", setor: "rede social", logo: "", pergunta: "De que país é?", opcoes: ["Estados Unidos", "Coreia do Sul", "China"], certa: 2, facto: "Foi criado pela empresa chinesa ByteDance." },
      { marca: "Pingo Doce", setor: "supermercados · grupo Jerónimo Martins", logo: "", pergunta: "Onde é que o grupo vende mais?", opcoes: ["Portugal", "Polónia", "Colômbia"], certa: 1, facto: "A cadeia polaca Biedronka dá 70 % das vendas do grupo." },
    ];
    const REGRA = "Multinacional: sede num país, produção e vendas em muitos.";
    const C = passosDeCasos(CASOS.length), escolhas = [];
    const svg = api.svg;
    const responde = (k) => { const { i, respondido } = C.le(api.passo()); if (respondido) return; escolhas[i] = k; som(k === CASOS[i].certa); api.ir(2 * i + 1); };
    // left: the company
    const cartao = svg.appendChild(el("g", {}, [caixa(40, 60, 470, 430, "placa forte")]));
    const logo = cartao.appendChild(el("image", { x: 165, y: 90, width: 220, height: 220, preserveAspectRatio: "xMidYMid meet" }));
    const nome = cartao.appendChild(texto(275, 275, "", "t5 b meio"));
    const setor = cartao.appendChild(texto(275, 430, "", "t1 meio"));
    // right: the question and three answers
    const pergunta = svg.appendChild(texto(580, 96, "", "t3 b"));
    const botoes = [0, 1, 2].map((k) => {
      const y = 150 + k * 112;
      const fundo = caixa(580, y, 580, 88), rot = texto(660, y + 45, "", "t3"), sinal = texto(618, y + 45, "", "t3 b meio");
      const g = clicavel(el("g", { class: "opcao" }, [fundo, rot, sinal]), () => responde(k));
      svg.append(g); return { g, rot, sinal };
    });
    const facto = svg.appendChild(texto(580, 530, "", "t2"));
    const pontos = CASOS.map((c, i) => svg.appendChild(el("circle", { cx: 60 + i * 34, cy: 536, r: 10, class: "ponto" })));
    return { passos: C.passos, caixa: [30, 50, 1140, 520], pinta(p) {
      const { i, respondido, regra: fim } = C.le(p); const c = CASOS[i];
      if (!respondido) escolhas.length = i;            // going back forgets the class's answers
      nome.escreve(c.marca); nome.setAttribute("y", c.logo ? 370 : 275); setor.escreve(c.setor);
      if (c.logo) logo.setAttribute("href", "assets/logos/" + c.logo); else logo.removeAttribute("href");
      pergunta.escreve(c.pergunta);
      botoes.forEach((b, k) => {
        b.rot.escreve(c.opcoes[k]);
        const certa = respondido && k === c.certa, errada = respondido && escolhas[i] === k && k !== c.certa;
        marca(b.g, "certa", certa); marca(b.g, "errada", errada); marca(b.g, "fora", respondido && !certa && !errada);
        b.sinal.escreve(certa ? "✔" : errada ? "✘" : "");
      });
      facto.escreve(quebra(c.facto, 46)); ver(facto, respondido);
      pontos.forEach((pt, k) => { marca(pt, "feito", k < i || (k === i && respondido)); marca(pt, "hoje", k === i); });
      api.diz(fim ? "*" + REGRA + "*" : "");
    } };
  };

  /* ==========================================================================
     colunas: sort cases into columns. data-colunas chooses the table.
     ========================================================================== */
  DIAGRAMAS.colunas = function (api) {
    const TABELAS = {
      // Aula 5: the three phases of capitalism
      fases: { regra: "O objetivo é sempre o lucro. O que muda é de onde ele vem.",
        colunas: [["Comercial", "séculos XV a XVIII", "lucro no *comércio*"], ["Industrial", "séculos XVIII e XIX", "lucro na *produção*"], ["Financeiro", "séculos XX e XXI", "lucro nas *finanças*"]],
        casos: [
          { texto: "Uma nau traz pimenta da Índia para vender em Lisboa.", curto: "nau da pimenta", col: 0, porque: "Comprar longe e vender caro: comércio." },
          { texto: "Uma fábrica de tecidos com máquinas a vapor, em Manchester.", curto: "fábrica a vapor", col: 1, porque: "A máquina substitui a oficina: maquinofatura." },
          { texto: "Uma empresa fecha a fábrica na Alemanha e abre-a no Vietname.", curto: "fábrica muda de país", col: 2, porque: "Deslocalização da produção." },
          { texto: "Navios levam pessoas escravizadas de África para a América.", curto: "comércio de pessoas escravizadas", col: 0, porque: "O comércio triangular." },
          { texto: "Operários criam um sindicato para exigir melhores salários.", curto: "sindicato de operários", col: 1, porque: "Trabalho assalariado e operariado." },
          { texto: "Milhões de ações mudam de dono num segundo, na bolsa.", curto: "ações na bolsa", col: 2, porque: "Especulação e mercados financeiros." },
        ] },
      // Aula 8: more alike, or mixed?
      cultura: { regra: "As duas coisas acontecem ao mesmo tempo: a globalização atua nos dois sentidos.",
        colunas: [["Homogeneização", "ficamos mais parecidos", "a cultura dominante *substitui* a local"], ["Hibridismo", "as culturas misturam-se", "a cultura local *transforma* o que recebe"]],
        casos: [
          { texto: "A mesma série estreia no mesmo dia em 190 países.", curto: "a mesma série em 190 países", col: 0, porque: "Todos veem o mesmo, ao mesmo tempo." },
          { texto: "Na Índia, o Big Mac é de frango e chama-se Maharaja Mac.", curto: "Maharaja Mac, na Índia", col: 1, porque: "A marca global adapta-se à cultura local." },
          { texto: "Jovens de Lisboa, Seul e Lagos usam as mesmas sapatilhas.", curto: "as mesmas sapatilhas", col: 0, porque: "O mesmo padrão de consumo em todo o lado." },
          { texto: "Bollywood: técnicas de Hollywood com dança e música indianas.", curto: "Bollywood", col: 1, porque: "Duas culturas combinadas dão uma coisa nova." },
          { texto: "O Halloween festeja-se nas escolas portuguesas.", curto: "Halloween em Portugal", col: 0, porque: "Uma festa de outra cultura adotada quase sem mudanças." },
          { texto: "Sushi com abacate: o «California roll» nasceu na América do Norte.", curto: "sushi com abacate", col: 1, porque: "A cozinha japonesa misturada com ingredientes locais." },
        ] },
    };
    const T = TABELAS[api.palco.dataset.colunas], nc = T.colunas.length;
    const W = (1140 - (nc - 1) * 30) / nc, X = T.colunas.map((c, k) => 30 + k * (W + 30));
    const C = passosDeCasos(T.casos.length), escolhas = [];
    const svg = api.svg;
    const responde = (k) => { const { i, respondido } = C.le(api.passo()); if (respondido) return; escolhas[i] = k; som(k === T.casos[i].col); api.ir(2 * i + 1); };
    const colunas = T.colunas.map(([titulo, quando, lucro], k) => {
      const g = clicavel(el("g", { class: "coluna" }, [
        caixa(X[k], 176, W, 396), texto(X[k] + W / 2, 206, titulo, "t3 b meio"),
        texto(X[k] + W / 2, 242, quando, "t1 meio"), texto(X[k] + W / 2, 272, lucro, "t1 meio resp"),
        el("line", { x1: X[k] + 20, x2: X[k] + W - 20, y1: 294, y2: 294, class: "linha" }),
      ]), () => responde(k), titulo);
      svg.append(g); return g;
    });
    // the place of each case inside its column, once it is answered
    const conta = T.colunas.map(() => 0);
    const fichas = T.casos.map((c) => {
      const y = 308 + conta[c.col]++ * 86;
      const g = el("g", { class: "ficha" }, [caixa(X[c.col] + 16, y, W - 32, 74, "placa ficha", 10), texto(X[c.col] + W / 2, y + 38, quebra("✔ " + c.curto, nc === 3 ? 24 : 40), "t1 meio")]);
      svg.append(g); return g;
    });
    const caso = svg.appendChild(el("g", {}, [caixa(110, 4, 980, 104, "placa forte")]));
    const fala = caso.appendChild(texto(600, 57, "", "t3 meio"));
    const porque = svg.appendChild(texto(600, 142, "", "t2 meio"));
    const dica = svg.appendChild(texto(600, 142, "Toquem na coluna certa.", "t1 meio"));
    const pontos = T.casos.map((c, i) => svg.appendChild(el("circle", { cx: 600 + (i - (T.casos.length - 1) / 2) * 34, cy: 600, r: 10, class: "ponto" })));
    return { passos: C.passos, caixa: [20, 0, 1160, 618], pinta(p) {
      const { i, respondido, regra: fim } = C.le(p); const c = T.casos[i];
      if (!respondido) escolhas.length = i;
      fichas.forEach((f, k) => ver(f, k < i || (k === i && respondido)));
      fala.escreve(quebra(c.texto, 54)); ver(caso, !fim);
      const errou = respondido && escolhas[i] != null && escolhas[i] !== c.col;
      porque.escreve((errou ? "✘ Não é «" + T.colunas[escolhas[i]][0] + "». " : "") + "*" + T.colunas[c.col][0] + ":* " + c.porque);
      ver(porque, respondido && !fim); ver(dica, !respondido);
      colunas.forEach((g, k) => { marca(g, "certa", respondido && !fim && k === c.col); marca(g, "errada", errou && !fim && k === escolhas[i]); });
      pontos.forEach((pt, k) => { marca(pt, "feito", k < i || (k === i && respondido)); marca(pt, "hoje", k === i && !fim); });
      api.diz(fim ? "*" + T.regra + "*" : "");
    } };
  };

  /* ==========================================================================
     migra: one person crosses one border. The same journey has two names,
     depending on the country that tells it.
     ========================================================================== */
  DIAGRAMAS.migra = function (api) {
    const T = {
      partida: "País de partida", chegada: "País de chegada", fronteira: "fronteira",
      falas: [
        "A Ana vive no país onde nasceu.",
        "A Ana muda de país: *migra*. Migrar é mudar de região ou de país para lá viver.",
        "No país de onde sai, dizem: a Ana *emigrou*. É uma *emigrante*.",
        "No país onde chega, dizem: a Ana *imigrou*. É uma *imigrante*.",
        "Quase ninguém parte por acaso: há razões que *empurram* e razões que *atraem*.",
        "Portugal é as duas coisas: um país de *emigrantes* e um país de *imigrantes*.",
      ],
      sai: "emigrar = sair", entra: "imigrar = entrar",
      empurra: ["O que empurra", "guerra", "pobreza", "seca e cheias"], atrai: ["O que atrai", "trabalho", "segurança", "escola e saúde"],
    };
    const svg = api.svg;
    const esq = svg.appendChild(caixa(40, 40, 520, 430, "pais", 40)), dir = svg.appendChild(caixa(640, 40, 520, 430, "pais", 40));
    svg.append(texto(300, 76, T.partida, "t3 b meio"), texto(900, 76, T.chegada, "t3 b meio"));
    svg.append(el("line", { x1: 600, x2: 600, y1: 30, y2: 480, class: "fronteira" }), texto(600, 494, T.fronteira, "t1 meio"));
    const caminho = svg.appendChild(seta(360, 330, 835, 330, "seta forte"));
    const ana = svg.appendChild(peao(0, 0, "peao ana"));
    const sai = svg.appendChild(texto(300, 430, T.sai, "t2 b meio f-alperce")), entra = svg.appendChild(texto(900, 430, T.entra, "t2 b meio f-alperce"));
    const lista = (x, linhas, cls) => svg.appendChild(el("g", {}, [texto(x, 130, linhas[0], "t2 b meio " + cls)].concat(linhas.slice(1).map((l, k) => texto(x, 172 + k * 36, l, "t2 meio")))));
    const empurra = lista(190, T.empurra, "f-errado"), atrai = lista(1010, T.atrai, "f-certo");
    return { passos: T.falas.length - 1, caixa: [30, 24, 1140, 492], pinta(p) {
      ana.style.transform = `translate(${p >= 1 ? 900 : 300}px, 372px)`;
      ver(caminho, p >= 1);
      marca(esq, "aceso", p === 2 || p === 5); marca(dir, "aceso", p === 3 || p === 5);
      ver(sai, p === 2 || p >= 5); ver(entra, p === 3 || p >= 5);
      ver(empurra, p >= 4); ver(atrai, p >= 4);
      api.diz(T.falas[Math.min(p, T.falas.length - 1)]);
    } };
  };

  /* ==========================================================================
     empresa: the class runs a company of trainers. Five decisions, two options
     each; three meters show what every choice gains and costs. If nobody votes,
     the arrow key takes the option that large companies usually take (`real`).
     ========================================================================== */
  DIAGRAMAS.empresa = function (api) {
    const MEDIDORES = ["Lucro da empresa", "Emprego em Portugal", "Diversidade cultural"];
    const CASOS = [
      { pergunta: "Onde vamos fabricar as sapatilhas?", a: "Em Portugal: mais caro, mas perto dos clientes.", b: "No Vietname: muito mais barato, mas longe.",
        efeitos: [[-1, 2, 0], [2, -2, 0]], real: 1, conceito: "Deslocalização · aula 5", vida: "A Nike não tem fábricas próprias: o calçado é feito por fábricas contratadas, sobretudo no Vietname, na Indonésia e na China." },
      { pergunta: "Onde vamos vender?", a: "Só em Portugal.", b: "Em 50 países, com lojas próprias em cada um.",
        efeitos: [[0, 0, 0], [2, 0, -1]], real: 1, conceito: "Empresa multinacional · aula 2", vida: "A Zara e a IKEA vendem os mesmos produtos em dezenas de países." },
      { pergunta: "Como pagamos tantas lojas novas?", a: "Com os nossos lucros, devagar.", b: "Vendemos ações da empresa na bolsa.",
        efeitos: [[0, 0, 0], [1, -1, 0]], real: 1, conceito: "Capitalismo financeiro · aula 5", vida: "Quem compra ações quer lucro todos os anos: a pressão para cortar custos aumenta." },
      { pergunta: "Que publicidade fazemos?", a: "O mesmo anúncio em todo o mundo, com uma estrela internacional.", b: "Um anúncio em cada país, com artistas locais.",
        efeitos: [[1, 0, -2], [0, 0, 1]], real: 0, conceito: "Homogeneização ou hibridismo · aula 8", vida: "As grandes marcas fazem as duas coisas: a mesma imagem em todo o lado e produtos adaptados a cada país." },
      { pergunta: "Um vídeo mostra más condições na nossa fábrica e torna-se viral.", a: "Ignoramos: daqui a uma semana já ninguém fala disto.", b: "Melhoramos os salários e as condições da fábrica.",
        efeitos: [[-2, 0, 0], [-1, 0, 0]], real: 1, conceito: "Aldeia global · aula 6", vida: "Nos anos 1990, as denúncias sobre fábricas na Ásia obrigaram a Nike a mudar as regras para os fornecedores." },
    ];
    const CURTO = [["Fabricar\nem Portugal", "Fabricar\nno Vietname"], ["Vender só\nem Portugal", "Vender em\n50 países"], ["Crescer\ndevagar", "Vender ações\nna bolsa"], ["O mesmo\nanúncio para\ntodos", "Um anúncio\nem cada país"], ["Ignorar\no vídeo", "Melhorar a\nfábrica"]];   // the choices, for the last build
    const REGRA = "Não há decisão sem custos: o que uns ganham, outros podem perder.";
    const C = passosDeCasos(CASOS.length), escolhas = [];
    const svg = api.svg;
    const escolhe = (k) => { const { i, respondido } = C.le(api.passo()); if (respondido) return; escolhas[i] = k; api.ir(2 * i + 1); };
    const opcoes = ["A", "B"].map((letra, k) => {
      const x = 40 + k * 580;
      const rot = texto(x + 92, 216, "", "t2");
      const g = clicavel(el("g", { class: "opcao" }, [caixa(x, 136, 540, 160), el("circle", { cx: x + 46, cy: 216, r: 28, class: "bola" }), texto(x + 46, 217, letra, "t3 b meio num"), rot]), () => escolhe(k), "Opção " + letra);
      svg.append(g); return { g, rot };
    });
    const conceito = svg.appendChild(texto(40, 336, "", "t1 fila"));
    const vida = svg.appendChild(texto(40, 392, "", "t2"));
    const resumo = svg.appendChild(el("g", {}, [texto(40, 160, "As decisões que tomámos", "t3 b")]));
    const cartoes = CASOS.map((c, k) => { const rot = texto(145 + k * 228, 292, "", "t2 meio"); resumo.append(caixa(40 + k * 228, 200, 210, 170), el("circle", { cx: 145 + k * 228, cy: 200, r: 22, class: "bola" }), texto(145 + k * 228, 201, String(k + 1), "t2 b meio num"), rot); return rot; });
    const CX = 760, U = 110;                           // centre of the meters and the width of one point
    const medidores = MEDIDORES.map((m, k) => {
      const y = 484 + k * 68;
      svg.append(texto(40, y + 20, m, "t2 b"), caixa(CX - 3 * U, y, 6 * U, 40, "barra vazia", 8), el("line", { x1: CX, x2: CX, y1: y - 8, y2: y + 48, class: "linha" }));
      const barra = svg.appendChild(caixa(CX, y + 4, 0, 32, "barra", 6));
      const sinal = svg.appendChild(texto(CX + 3 * U + 20, y + 21, "", "t2 b"));
      return { barra, sinal };
    });
    svg.append(texto(CX - 3 * U, 466, "perde", "t1"), texto(CX + 3 * U, 466, "ganha", "t1 fim"));
    return { passos: C.passos, caixa: [30, 124, 1160, 560], pinta(p) {
      const { i, respondido, regra: fim } = C.le(p); const c = CASOS[i];
      if (!respondido) escolhas.length = i;
      const feita = (k) => (escolhas[k] != null ? escolhas[k] : CASOS[k].real);      // no vote: what companies usually do
      api.diz(fim ? "*" + REGRA + "*" : c.pergunta, fim ? "" : `Decisão ${i + 1} de ${CASOS.length} · votem de braço no ar`);
      cartoes.forEach((t, k) => t.escreve(CURTO[k][feita(k)])); ver(resumo, fim);
      opcoes.forEach((o, k) => {
        o.rot.escreve(quebra(k === 0 ? c.a : c.b, 32));
        marca(o.g, "certa", respondido && feita(i) === k); marca(o.g, "fora", respondido && feita(i) !== k);
        ver(o.g, !fim);
      });
      conceito.escreve("O QUE ESTÁ EM JOGO: " + c.conceito.toUpperCase() + "   ·   NA VIDA REAL:"); ver(conceito, respondido && !fim);
      vida.escreve(quebra(c.vida, 86)); ver(vida, respondido && !fim);
      const total = [0, 0, 0], ate = respondido ? i : i - 1;
      for (let k = 0; k <= ate; k++) CASOS[k].efeitos[feita(k)].forEach((e, m) => { total[m] += e; });
      medidores.forEach((m, k) => {
        const t = Math.max(-3, Math.min(3, total[k])), w = Math.abs(t) * U;
        m.barra.setAttribute("x", t < 0 ? CX - w : CX); m.barra.setAttribute("width", w);
        marca(m.barra, "menos", t < 0); m.sinal.escreve(total[k] > 0 ? "+" + total[k] : total[k] < 0 ? "−" + Math.abs(total[k]) : "0");
      });
    } };
  };

  /* ---------- Start every diagram slide ---------- */
  for (const slide of document.querySelectorAll(".slide.dg")) {
    const palco = slide.querySelector(".dg-palco"), fabrica = palco && DIAGRAMAS[palco.dataset.dg];
    if (!fabrica) continue;
    const svg = el("svg", { viewBox: "0 0 1200 700", preserveAspectRatio: "xMidYMid meet", role: "group" });
    palco.append(svg);
    // on a phone the drawing scrolls sideways: that swipe must not change slide
    palco.addEventListener("touchstart", (e) => { if (palco.scrollWidth > palco.clientWidth + 4) e.stopPropagation(); }, { passive: true });
    const frase = slide.querySelector(".dg-frase"); let dito = null;
    const api = { slide, palco, svg, rodape: slide.querySelector(".dg-rodape"),
      /** The sentence above the drawing; *this* is in bold. hora = the small line over it. */
      diz(s, hora = "") {
        if (dito === hora + "|" + s) return; dito = hora + "|" + s;
        frase.replaceChildren(...s.split("*").map((parte, i) => (i % 2 ? Object.assign(document.createElement("b"), { textContent: parte }) : parte)).filter(Boolean));
        if (hora) frase.prepend(Object.assign(document.createElement("time"), { textContent: hora }));
        frase.style.animation = "none"; void frase.offsetWidth; frase.style.animation = "";   // the new sentence comes in, as on the other slides
      },
      passo: () => Number(slide.dataset.at || 0),
      ir: (k) => { if (typeof setStep === "function") setStep(slide, k); else slide.dataset.at = k; } };
    let d;
    try { d = fabrica(api); } catch (erro) { console.error(palco.dataset.dg, erro); continue; }
    if (d.caixa) svg.setAttribute("viewBox", d.caixa.join(" "));
    // app.js counts a slide's builds by its [data-step] elements: one invisible marker per build
    for (let k = 1; k <= d.passos; k++) slide.insertAdjacentHTML("beforeend", `<i class="dg-marca" data-step="${k}"></i>`);
    const pinta = () => d.pinta(Math.min(api.passo(), d.passos));
    new MutationObserver(pinta).observe(slide, { attributes: true, attributeFilter: ["data-at"] });
    pinta();
  }
})();
