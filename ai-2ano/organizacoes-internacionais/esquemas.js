/* ==========================================================================
   The 2D schematics: slides that show the logic of a process, between the 3D animations.
   Loaded after app.js and filme.js. Appearance: section 5 of claro.css.

   A slide is <article class="slide cine dg claro"> with <div class="dg-palco" data-dg="NAME">.
   The sentences are in index.html, one <div class="cena"> per build; the drawing is the
   function DIAGRAMAS.NAME below. Each one creates its shapes once and gives back pinta(p),
   which draws build p from scratch: going back, or arriving from the next slide, just works.
   The words inside a drawing are in the table at the top of its function.
   ========================================================================== */
(function esquemas() {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  // pastels to fill a shape that has words on it (the words are always navy); TOM = the same colours a little deeper, for lines and small figures
  const COR = { azul: "#BBD3E4", laranja: "#F3CDB3", verde: "#C6DABD", ouro: "#F2E2B0", roxo: "#D6CAE6", vermelho: "#EFC4BE", ceu: "#C3E0E0", tinta: "#22384C", cinza: "#9AA5AE", realce: "#A2502E", guerra: "#94483F" };
  const TOM = { azul: "#7BA3C2", laranja: "#DF9F79", verde: "#8DB384", ouro: "#D8BA68", roxo: "#A592C4", vermelho: "#D08C84", ceu: "#82BABB" };
  const RODA = [TOM.azul, TOM.laranja, TOM.verde, TOM.ouro, TOM.roxo, TOM.vermelho, TOM.ceu];

  /* ---------- Drawing tools ---------- */
  function el(tag, attrs = {}, kids = []) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    for (const kid of [].concat(kids)) if (kid) e.append(kid);
    return e;
  }
  /** Text of one or more lines ("\n"), centred on y. */
  function texto(x, y, str, size = 24, cls = "") {
    const t = el("text", { x, y, class: cls, "font-size": size }), lines = str.split("\n");
    lines.forEach((l, i) => t.append(el("tspan", { x, dy: (i ? 1.16 : -((lines.length - 1) / 2) * 1.16) + "em" }, l)));
    return t;
  }
  const g = (kids, attrs) => el("g", attrs, kids);
  /** Show or hide a group (CSS fades it). late = it waits for the arrow before it. */
  const ver = (node, on, late) => { node.setAttribute("data-v", ""); node.classList.toggle("atraso", !!late); node.classList.toggle("some", !on); };
  /** An arrow along a path; it draws itself when shown. */
  let n = 0;
  function seta(d, color = COR.tinta, w = 5) {
    const id = "dg-ponta-" + n++;
    return g([el("defs", {}, el("marker", { id, viewBox: "0 0 10 10", refX: 7, refY: 5, markerWidth: 4.2, markerHeight: 4.2, orient: "auto" }, el("path", { d: "M0 0 10 5 0 10Z", fill: color }))),
      el("path", { d, fill: "none", stroke: color, "stroke-width": w, "stroke-linecap": "butt", pathLength: 1, class: "traco", "marker-end": `url(#${id})` })]);
  }
  /** A State, seen as the pawns of the 3D board. */
  const peao = (x, y, color, k = 1) => g([el("circle", { cx: 0, cy: -15, r: 11 }), el("path", { d: "M-7-3H7L10 12H16V21H-16V12H-10Z" })], { transform: `translate(${x} ${y}) scale(${k})`, fill: color });
  const folha = (x, y, k = 1) => g([el("path", { d: "M-24-32H12L24-20V32H-24Z", fill: "#fff", stroke: COR.tinta, "stroke-width": 3, "stroke-linejoin": "round" }), el("path", { d: "M-14-14H10M-14-3H14M-14 8H14", stroke: COR.cinza, "stroke-width": 3 }), el("circle", { cx: 10, cy: 20, r: 6, fill: TOM.vermelho })], { transform: `translate(${x} ${y}) scale(${k})` });

  const DIAGRAMAS = {};

  /* ---------- «Porque é que todos assinam o mesmo texto?» ----------
     n States agreeing two by two need n(n-1)/2 agreements; one treaty is one text. */
  DIAGRAMAS.acordos = function (api) {
    const NOS = [2, 4, 4, 20, 20], CX = 400, CY = 350, R = 290;
    const lines = g([]), nodes = g([]), doc = g([el("circle", { cx: CX, cy: CY, r: 96, fill: COR.tinta }), folha(CX, CY - 12, 1.35), texto(CX, CY + 56, "Tratado", 27, "serifa branco")]);
    const ask = texto(CX, CY, "?", 190, "serifa realce");
    api.svg.append(lines, nodes, doc, ask);
    const range = api.slide.querySelector(".dg-regua input"), count = api.slide.querySelector(".dg-conta");
    let step = 0;
    function draw(k) {
      const treaty = step === 4, hide = step === 1 && k === 4, pts = [];
      for (let i = 0; i < k; i++) { const a = -Math.PI / 2 + (k === 2 ? Math.PI / 2 : k === 4 ? Math.PI / 4 : 0) + i / k * Math.PI * 2; pts.push([CX + Math.cos(a) * R, CY + Math.sin(a) * R]); }
      lines.replaceChildren(); nodes.replaceChildren();
      const w = k > 12 ? 1.8 : k > 6 ? 2.6 : 4.5;
      if (treaty) pts.forEach(([x, y], i) => lines.append(el("line", { x1: x, y1: y, x2: CX, y2: CY, stroke: RODA[i % 7], "stroke-width": 4 })));
      else if (!hide) for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) lines.append(el("line", { x1: pts[i][0], y1: pts[i][1], x2: pts[j][0], y2: pts[j][1], stroke: RODA[(i * 3 + j) % 7], "stroke-width": w, opacity: k > 12 ? 0.75 : 1 }));
      if (!treaty && !hide && k <= 4) for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) { const u = k === 4 && (j - i) === 2 ? 0.36 : 0.5; lines.append(folha(pts[i][0] + (pts[j][0] - pts[i][0]) * u, pts[i][1] + (pts[j][1] - pts[i][1]) * u, 0.62)); }
      pts.forEach(([x, y], i) => nodes.append(el("circle", { cx: x, cy: y, r: k > 12 ? 31 : 48, fill: "#FBF8F2" }), peao(x, y, RODA[i % 7], k > 12 ? 1.15 : k > 6 ? 1.5 : 1.9)));
      ver(doc, treaty); ver(ask, hide);
      const total = treaty ? 1 : k * (k - 1) / 2;
      count.innerHTML = hide ? "<b>?</b>acordos" : `<b>${total}</b>${treaty ? "tratado, igual para todos" : total === 1 ? "acordo" : "acordos, dois a dois"}`;
    }
    range.addEventListener("input", () => draw(Number(range.value)));
    for (const ev of ["change", "pointerup", "touchend"]) range.addEventListener(ev, () => range.blur());   // the arrow keys go back to the slides
    range.addEventListener("keydown", (e) => e.stopPropagation());
    return { caixa: [800, 700], passos: 4, pinta(p) { step = p; range.value = NOS[p]; draw(NOS[p]); } };
  };

  /* ---------- «Quando nasceram?»: a line of time, with the wars and what was born after them ---------- */
  DIAGRAMAS.historia = function (api) {
    // [year, name, build in which it appears, height of the flag, colour]
    const NASCEM = [
      [1865, "União Telegráfica\nInternacional", 0, 155, "azul"], [1874, "União Postal\nUniversal", 0, 64, "azul"],
      [1919, "Sociedade\ndas Nações", 1, 155, "laranja"], [1945, "ONU", 1, 220, "laranja"], [1949, "NATO", 1, 155, "laranja"], [1995, "Organização Mundial\ndo Comércio", 1, 215, "laranja"],
      [1957, "Comunidade\nEconómica Europeia", 2, 64, "verde"], [2002, "União\nAfricana", 2, 64, "verde"],
    ];
    const SEM = [[1961, "Amnistia Internacional"], [1971, "Greenpeace, Médicos Sem Fronteiras"]];   // non-governmental, under the line
    const GUERRAS = [[1914, 1918, "1.ª Guerra\nMundial"], [1939, 1945, "2.ª Guerra\nMundial"], [1947, 1991, "Guerra Fria"]];
    const X = (y) => 42 + (y - 1858) * 6.45, Y = 300;
    const axis = g([el("line", { x1: 20, y1: Y, x2: 1170, y2: Y, stroke: COR.tinta, "stroke-width": 5 }), el("path", { d: `M1165 ${Y - 11} 1188 ${Y} 1165 ${Y + 11}Z`, fill: COR.tinta })]);
    for (const y of [1875, 1900, 1925, 1950, 1975, 2000, 2025]) axis.append(el("line", { x1: X(y), y1: Y - 9, x2: X(y), y2: Y + 9, stroke: COR.tinta, "stroke-width": 3 }), texto(X(y), Y + 30, String(y), 24, "suave"));
    const wars = g(GUERRAS.map(([a, b, name], i) => g([el("rect", { x: X(a), y: Y - 15, width: X(b) - X(a), height: 30, fill: TOM.vermelho, opacity: i === 2 ? 0.4 : 1 }), texto(i === 2 ? X(1984) : (X(a) + X(b)) / 2, i === 2 ? Y + 64 : Y + 80, name, 25, "forte")])));
    wars.querySelectorAll("text").forEach((t) => { t.style.fill = COR.guerra; });
    const flags = NASCEM.map(([year, name, at, h, c]) => {
      const x = X(year), lines = name.split("\n"), w = Math.max(...lines.map((l) => l.length)) * 13.2 + 24, hh = lines.length * 30 + 14;
      const f = g([el("line", { x1: x, y1: Y - 4, x2: x, y2: Y - h, stroke: TOM[c], "stroke-width": 4 }), el("circle", { cx: x, cy: Y, r: 9, fill: TOM[c], stroke: "#fff", "stroke-width": 3 }),
        el("rect", { x: x - 14, y: Y - h - hh / 2, width: w, height: hh, rx: 6, fill: COR[c] }), texto(x - 14 + w / 2, Y - h, name, 26, "forte")]);
      f.at = at; return f;
    });
    const without = g([texto(X(1961) - 26, Y + 194, "Criadas por pessoas, sem governos:", 25, "forte fim")]);
    SEM.forEach(([year, name]) => { const x = X(year), y = Y + (year === 1961 ? 194 : 152); without.append(el("circle", { cx: x, cy: y, r: 9, fill: TOM.roxo }), el("line", { x1: x, y1: Y + 10, x2: x, y2: y, stroke: TOM.roxo, "stroke-width": 3, "stroke-dasharray": "3 6" }), texto(x + 20, y, name, 25, "esq")); });
    api.svg.append(without, axis, wars, ...flags);
    return { caixa: [1200, 500, 0, 20], passos: 3, pinta(p) { ver(wars, p >= 1); flags.forEach((f) => ver(f, p >= f.at, f.at === 1)); ver(without, p >= 3); } };
  };

  /* ---------- «Porque há cada vez mais?»: the circle of interdependence ---------- */
  DIAGRAMAS.interdependencia = function (api) {
    const NOS = [
      ["Mais ligações\nentre países", "comércio, viagens, internet", 450, 80, "azul"],
      ["Mais problemas\ncomuns", "uma pandemia, uma crise", 745, 350, "vermelho"],
      ["Mais regras\ncomuns", "tratados", 450, 620, "ouro"],
      ["Mais organizações\ninternacionais", "ONU, União Europeia…", 155, 350, "verde"],
    ];
    const boxes = NOS.map(([name, ex, x, y, c]) => g([el("rect", { x: x - 152, y: y - 72, width: 304, height: 144, rx: 12, fill: COR[c] }), texto(x, y - 20, name, 32, "serifa"), texto(x, y + 46, ex, 24, "suave")]));
    const D = ["M606 80C700 90 745 160 745 262", "M745 426C745 530 705 610 616 620", "M298 620C205 610 155 540 155 438", "M155 274C155 160 205 90 284 80"];
    const arrows = D.map((d) => seta(d));
    const centre = texto(450, 350, "Interdependência", 32, "serifa realce"), dot = el("circle", { r: 13, fill: TOM.laranja });
    const loop = el("path", { d: "M450 80C690 80 745 190 745 350C745 510 690 620 450 620C215 620 155 510 155 350C155 190 215 80 450 80Z", fill: "none" });
    api.svg.append(loop, dot, ...arrows, ...boxes, centre);
    dot.append(el("animateMotion", { dur: "9s", repeatCount: "indefinite", path: loop.getAttribute("d") }));   // it goes round and passes behind the boxes
    return { caixa: [900, 700], passos: 4, pinta(p) { boxes.forEach((b, i) => ver(b, p >= i, i > 0)); arrows.forEach((a, i) => ver(a, p > i)); ver(centre, p >= 4, true); ver(dot, p >= 4, true); } };
  };

  /* ---------- «Duas grandes famílias»: one question, two answers ---------- */
  DIAGRAMAS.familias = function (api) {
    const T = { pergunta: "Quem são os membros?",
      a: ["Estados", "Organizações intergovernamentais", "ONU · União Europeia · NATO · Mercosul"],
      b: ["pessoas e associações", "Organizações não governamentais", "Amnistia Internacional · Greenpeace\nMédicos Sem Fronteiras"] };
    const ask = g([el("rect", { x: 420, y: 4, width: 360, height: 66, rx: 33, fill: COR.tinta }), texto(600, 38, T.pergunta, 30, "serifa branco")]);
    const casa = (x, y, c) => g([el("path", { d: "M-30-8 0-28 30-8Z" }), el("path", { d: "M-24-4h8v22h-8zM-4-4h8v22h-8zM16-4h8v22h-8zM-30 20H30v8H-30z" })], { transform: `translate(${x} ${y})`, fill: c });
    const pessoa = (x, y, c) => g([el("circle", { cx: 0, cy: -14, r: 11 }), el("path", { d: "M-18 22C-18-6 18-6 18 22Z" })], { transform: `translate(${x} ${y})`, fill: c });
    function lado(cx, words, color, icon, middle, d) {
      const arrow = seta(d, COR.tinta, 5), ring = g([el("circle", { cx, cy: 245, r: 98, fill: "none", stroke: color, "stroke-width": 5, "stroke-dasharray": "2 9", "stroke-linecap": "round" }), middle]);
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + Math.PI / 6, x = cx + Math.cos(a) * 98, y = 245 + Math.sin(a) * 98; ring.append(el("circle", { cx: x, cy: y, r: 38, fill: "#FBF8F2" }), icon(x, y, RODA[i])); }
      const label = texto(cx + (cx < 600 ? -8 : 8), 98, words[0], 26, "forte");
      const names = g([texto(cx, 402, words[1], 31, "serifa"), texto(cx, words[2].includes("\n") ? 458 : 446, words[2], 24, "suave")]);
      return { arrow, rest: g([label, ring, names]) };
    }
    const heart = g([el("path", { d: "M0 26C-52-8-26-40 0-16C26-40 52-8 0 26Z", fill: TOM.vermelho, transform: "translate(900 236)" }), texto(900, 278, "uma causa", 23, "forte")]);
    const A = lado(300, T.a, TOM.azul, casa, g([folha(300, 236, 0.95), texto(300, 288, "tratado", 23, "forte")]), "M415 37H300V72"), B = lado(900, T.b, TOM.roxo, pessoa, heart, "M785 37H900V72");
    api.svg.append(A.arrow, A.rest, B.arrow, B.rest, ask);
    return { caixa: [1200, 490], passos: 3, pinta(p) { ver(A.arrow, p >= 1); ver(A.rest, p >= 1, true); ver(B.arrow, p >= 2); ver(B.rest, p >= 2, true); } };
  };

  /* ---------- Engine ---------- */
  /* ---------- «Quem está em que grupo?» ---------- each group is drawn inside the larger one */
  DIAGRAMAS.clubes = function (api) {
    const ANEIS = [[400, 350, 335, COR.ceu, "193 países", "ONU", 66], [400, 420, 235, COR.laranja, "19 países e 2 uniões", "G20", 234], [400, 520, 128, COR.tinta, "7 países", "G7", 0]];
    const NUM = [[400, 318, "85% da riqueza", 25], [400, 348, "cerca de dois terços das pessoas", 21], [400, 545, "45% da riqueza", 23], [400, 573, "10% das pessoas", 21]];
    const rings = ANEIS.map(([x, y, r, fill, sub, nome, ty], i) => { const o = g([el("circle", { cx: x, cy: y, r, fill }), texto(x, i === 2 ? 455 : ty, nome, i === 2 ? 50 : 46, "serifa" + (i === 2 ? " branco" : "")), texto(x, i === 2 ? 505 : ty + 44, sub, 25, i === 2 ? "branco" : "")]); api.svg.append(o); return o; });
    const n = NUM.map(([x, y, t, k], i) => { const o = texto(x, y, t, k, i > 1 ? "forte branco" : "forte realce"); api.svg.append(o); return o; });
    return { caixa: [800, 700], passos: 3, pinta(p) { rings.forEach((o, i) => ver(o, p >= i)); n.forEach((o) => ver(o, p >= 3)); } };
  };

  /* ---------- «Os quatro degraus» ---------- a stair built of blocks: each step keeps the blocks of the step before and adds one on top */
  DIAGRAMAS.escada = function (api) {
    const BLOCOS = [["menos tarifas\nentre os membros", COR.azul], ["tarifa igual para\nquem vem de fora", COR.ouro], ["pessoas e capitais\ncirculam", COR.verde], ["moeda comum", COR.laranja]];
    const DEGRAUS = [["Zona de\ncomércio livre", "NAFTA"], ["União\naduaneira", "Mercosul"], ["Mercado\ncomum", "União Europeia"], ["União económica\ne monetária", "zona euro"]];
    const W = 238, H = 104, X0 = 30, Y0 = 640, cols = DEGRAUS.map(([nome, ex], i) => {
      const x = X0 + i * (W + 8), top = Y0 - (i + 1) * (H + 6), o = g([]);
      for (let k = 0; k <= i; k++) { const y = Y0 - (k + 1) * (H + 6), novo = k === i; o.append(el("rect", { x, y, width: W, height: H, rx: 10, fill: BLOCOS[k][1], opacity: novo ? 1 : 0.5 }), texto(x + W / 2, y + H / 2, BLOCOS[k][0], 23, novo ? "forte" : "")); }
      o.append(texto(x + W / 2, top - 44, nome, 26, "serifa"), texto(x + W / 2, Y0 + 28, "exemplo: " + ex, 21)); api.svg.append(o); return o;
    });
    return { caixa: [1040, 700], passos: 3, pinta(p) { cols.forEach((o, i) => ver(o, p >= i)); } };
  };

  /* ---------- The flow charts written as tables in fluxos.js ---------- */
  /** Where the line from the centre of box a towards (x, y) leaves the box. */
  function borda(a, x, y, folga) {
    const dx = x - a.x, dy = y - a.y, w = a.w / 2 + folga, h = a.h / 2 + folga;
    const k = a.forma === "losango" ? 1 / (Math.abs(dx) / w + Math.abs(dy) / h) : 1 / Math.max(Math.abs(dx) / w, Math.abs(dy) / h);
    return [a.x + dx * k, a.y + dy * k];
  }
  function fluxo(spec) {
    return function (api) {
      const itens = [], B = spec.caixas, lines = g([]), boxes = g([]), words = g([]);
      let last = 0;
      for (const [de, para, passo, frase, curva = 0, corta] of spec.setas) {
        const a = B[de], b = B[para], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        const cx = mx + (b.y - a.y) / len * curva * 2, cy = my - (b.x - a.x) / len * curva * 2;      // the control point of the bend
        const [x0, y0] = borda(a, curva ? cx : b.x, curva ? cy : b.y, 6), [x1, y1] = borda(b, curva ? cx : a.x, curva ? cy : a.y, 12);
        const color = corta ? COR.guerra : COR.tinta, line = seta(curva ? `M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}` : `M${x0} ${y0} L${x1} ${y1}`, color, 5);
        const px = curva ? (x0 + 2 * cx + x1) / 4 : (x0 + x1) / 2, py = curva ? (y0 + 2 * cy + y1) / 4 : (y0 + y1) / 2, kids = [line];
        if (corta) kids.push(el("path", { d: `M${px - 20} ${py - 20} L${px + 20} ${py + 20} M${px + 20} ${py - 20} L${px - 20} ${py + 20}`, stroke: color, "stroke-width": 8, "stroke-linecap": "round" }));
        if (frase) { const vertical = Math.abs(y1 - y0) > Math.abs(x1 - x0); kids.push(texto(vertical ? px + 16 : px, vertical ? py : py - (corta ? 48 : 24), frase, 25, "forte realce" + (vertical ? " esq" : ""))); }
        const o = g(kids); lines.append(o); itens.push([o, passo, false]); last = Math.max(last, passo);
      }
      for (const k in B) {
        const b = B[k], dark = b.cor === "tinta", fill = COR[b.cor] || "#fff", t = b.t.split("\n"), big = Math.max(...t.map((l) => l.length));
        const size = b.letra || Math.min(32, Math.max(22, (b.w * (b.forma ? 0.66 : 0.9)) / big / 0.52));
        const shape = b.forma === "losango" ? el("path", { d: `M${b.x} ${b.y - b.h / 2} L${b.x + b.w / 2} ${b.y} L${b.x} ${b.y + b.h / 2} L${b.x - b.w / 2} ${b.y}Z`, fill, "stroke-linejoin": "round", stroke: fill, "stroke-width": 10 })
          : el("rect", { x: b.x - b.w / 2, y: b.y - b.h / 2, width: b.w, height: b.h, rx: 14, fill });
        const o = g([shape, texto(b.x, b.y, b.t, size, "forte" + (dark ? " branco" : ""))]); boxes.append(o); itens.push([o, b.passo, b.passo > 0]); last = Math.max(last, b.passo);
      }
      api.svg.append(lines, boxes, words);
      return { caixa: spec.caixa || [800, 700], passos: last, pinta(p) { itens.forEach(([o, k, late]) => ver(o, p >= k, late && p === k)); } };
    };
  }
  for (const nome in window.FLUXOS || {}) DIAGRAMAS[nome] = fluxo(window.FLUXOS[nome]);

  for (const slide of document.querySelectorAll(".slide.dg")) {
    const stage = slide.querySelector(".dg-palco"), make = stage && DIAGRAMAS[stage.dataset.dg];
    if (!make) continue;
    const svg = el("svg", { preserveAspectRatio: "xMidYMid meet", role: "img", "aria-label": slide.querySelector("h2").textContent });
    stage.append(svg);
    stage.addEventListener("touchstart", (e) => { if (stage.scrollWidth > stage.clientWidth + 4) e.stopPropagation(); }, { passive: true });   // scrolling a wide drawing on a phone must not change slide
    const d = make({ slide, svg });
    svg.setAttribute("viewBox", `${d.caixa[2] || 0} ${d.caixa[3] || 0} ${d.caixa[0]} ${d.caixa[1]}`);
    const paint = () => d.pinta(Math.min(Number(slide.dataset.at || 0), d.passos));
    new MutationObserver(paint).observe(slide, { attributes: true, attributeFilter: ["data-at"] });
    paint();
  }
})();
