/* desenho.js — the small drawing kit behind the 2D schematics.
   This is a copy of the kit of clc3/, cp2/ and cp8/, used here by revisao.js.

   A schematic is a function in revisao.js that returns SVG text. In index.html it is placed with
     <div class="esq" data-esquema="NAME" role="img" aria-label="…"></div>
   This file must load before app.js: app.js counts the builds of a slide by its [data-step] elements,
   and the ones inside a schematic count like any other.

   Coordinates are the units of each drawing (most are 1100 wide). People and buildings stand on the
   point (x, y) given to them: x is their middle and y is the ground. */
(function () {
  const COR = {
    tinta: '#1E2A33', laranja: '#A44A16', alperce: '#F0A673', pessego: '#FBE3D2',
    azul: '#2F6E9E', azulClaro: '#DCE8F2', ceu: '#A9C8DF', verde: '#556B3C', verdeClaro: '#E9EEE2', relva: '#B9CBA3',
    creme: '#F6F3EC', areia: '#E4DBCB', linha: '#C9D1D8', cinza: '#5F6870', lilas: '#CFC6E0', amarelo: '#F2D27A',
    branco: '#FFFFFF', pele: '#E9BD98', pele2: '#B98560', cabelo: '#4A3B32'
  };

  /** Pieces that appear together at build n. With n = 0 they are there from the start. */
  const passo = (n, ...partes) => n ? `<g data-step="${n}">${partes.join('')}</g>` : partes.join('');
  /** Move and scale a group of pieces. */
  const em = (x, y, s, ...partes) => `<g transform="translate(${x} ${y}) scale(${s})">${partes.join('')}</g>`;

  /** Text of one or more lines ("\n"). y is the middle of the block. o: t size, c colour, b bold, a anchor, i italic. */
  function texto(x, y, frase, o = {}) {
    const t = o.t || 21, linhas = String(frase).split('\n'), alto = t * 1.22;
    const y0 = y - (linhas.length - 1) * alto / 2 + t * 0.35;
    return `<text font-size="${t}" fill="${o.c || COR.tinta}" text-anchor="${o.a || 'middle'}"` +
      `${o.b ? ' font-weight="700"' : ''}${o.i ? ' font-style="italic"' : ''}>` +
      linhas.map((l, i) => `<tspan x="${x}" y="${(y0 + i * alto).toFixed(1)}">${l}</tspan>`).join('') + '</text>';
  }

  /** Rounded box with its text in the middle. (x, y) is the top left corner. */
  function caixa(x, y, w, h, frase, o = {}) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 12}" fill="${o.f || COR.creme}"` +
      `${o.l ? ` stroke="${o.l}" stroke-width="${o.e || 2}"` : ''}/>` +
      (frase ? texto(x + w / 2, y + h / 2, frase, o) : '');
  }

  /** Arrow that draws itself when its build appears. curva bends it (positive bends to the left of the way). */
  function seta(x1, y1, x2, y2, o = {}) {
    const c = o.c || COR.tinta, e = o.e || 4, k = o.curva || 0;
    const mx = (x1 + x2) / 2 + (y2 - y1) * k, my = (y1 + y2) / 2 - (x2 - x1) * k;
    const ang = Math.atan2(y2 - my, x2 - mx), p = e * 3.4;
    const bx = x2 - Math.cos(ang) * p, by = y2 - Math.sin(ang) * p, n = p * 0.62;
    const ponta = `M${x2} ${y2}L${(bx - Math.sin(ang) * n).toFixed(1)} ${(by + Math.cos(ang) * n).toFixed(1)}` +
      `L${(bx + Math.sin(ang) * n).toFixed(1)} ${(by - Math.cos(ang) * n).toFixed(1)}Z`;
    const traco = `M${x1} ${y1}Q${mx} ${my} ${bx.toFixed(1)} ${by.toFixed(1)}`;
    const linha = o.pontos
      ? `<path d="${traco}" fill="none" stroke="${c}" stroke-width="${e}" stroke-dasharray="3 10" stroke-linecap="round"/>`
      : `<path class="draw" pathLength="1" d="${traco}" fill="none" stroke="${c}" stroke-width="${e}"/>`;
    return linha + `<path d="${ponta}" fill="${c}"/>`;
  }

  /** A person, 100 tall. o: s size, c clothes, pele skin, cara 'feliz' | 'triste' | 'neutra', cabelo hair colour. */
  function pessoa(x, y, o = {}) {
    const boca = { feliz: 'M-7 -77Q0 -69 7 -77', triste: 'M-7 -72Q0 -79 7 -72', neutra: 'M-6 -75H6' }[o.cara || 'neutra'];
    return em(x, y, o.s || 1,
      `<path d="M-22 0V-32Q-22 -56 0 -56Q22 -56 22 -32V0Z" fill="${o.c || COR.azul}"/>`,
      `<circle cx="0" cy="-80" r="19" fill="${o.pele || COR.pele}"/>`,
      `<path d="M-19 -80Q-20 -101 0 -101Q20 -101 19 -80Q12 -91 0 -90Q-12 -91 -19 -80Z" fill="${o.cabelo || COR.cabelo}"/>`,
      `<circle cx="-7" cy="-82" r="2" fill="${COR.tinta}"/><circle cx="7" cy="-82" r="2" fill="${COR.tinta}"/>`,
      `<path d="${boca}" fill="none" stroke="${COR.tinta}" stroke-width="2.2" stroke-linecap="round"/>`);
  }
  /** Several people side by side, each with a colour of its own. */
  function grupo(x, y, n, o = {}) {
    const cores = o.cores || [COR.azul, COR.alperce, COR.verde, COR.lilas, COR.amarelo, COR.ceu];
    const peles = [COR.pele, COR.pele2, COR.pele], d = o.d || 46 * (o.s || 1);
    return Array.from({ length: n }, (_, i) =>
      pessoa(x + (i - (n - 1) / 2) * d, y, { ...o, c: cores[i % cores.length], pele: peles[i % 3] })).join('');
  }

  /** A house, 110 wide and 110 tall. */
  const casa = (x, y, o = {}) => em(x, y, o.s || 1,
    `<rect x="-45" y="-66" width="90" height="66" fill="${o.f || COR.creme}" stroke="${COR.linha}" stroke-width="2"/>`,
    `<path d="M-58 -62L0 -110L58 -62Z" fill="${o.telhado || COR.alperce}"/>`,
    `<rect x="-30" y="-50" width="22" height="20" fill="${COR.ceu}"/><rect x="8" y="-42" width="24" height="42" fill="${COR.laranja}"/>`);
  /** An office building, 110 wide and 140 tall. */
  const predio = (x, y, o = {}) => em(x, y, o.s || 1,
    `<rect x="-52" y="-140" width="104" height="140" rx="4" fill="${o.f || COR.azulClaro}" stroke="${COR.ceu}" stroke-width="2"/>`,
    [0, 1, 2].map(l => [0, 1, 2].map(c => `<rect x="${-40 + c * 30}" y="${-126 + l * 32}" width="20" height="20" fill="${COR.ceu}"/>`).join('')).join(''),
    `<rect x="-14" y="-30" width="28" height="30" fill="${COR.azul}"/>`);
  /** A public building with columns, 150 wide and 120 tall. */
  const estado = (x, y, o = {}) => em(x, y, o.s || 1,
    `<path d="M-78 -78L0 -120L78 -78Z" fill="${COR.areia}" stroke="${COR.linha}" stroke-width="2"/>`,
    `<rect x="-72" y="-78" width="144" height="10" fill="${COR.linha}"/>`,
    [-56, -24, 8, 40].map(c => `<rect x="${c}" y="-68" width="16" height="56" fill="${COR.creme}" stroke="${COR.linha}" stroke-width="2"/>`).join(''),
    `<rect x="-78" y="-12" width="156" height="12" fill="${COR.areia}"/>`);
  /** A shop with an awning, 120 wide and 110 tall. */
  const loja = (x, y, o = {}) => em(x, y, o.s || 1,
    `<rect x="-54" y="-86" width="108" height="86" fill="${COR.creme}" stroke="${COR.linha}" stroke-width="2"/>`,
    `<rect x="-42" y="-48" width="46" height="34" fill="${COR.ceu}"/><rect x="14" y="-48" width="28" height="48" fill="${COR.laranja}"/>`,
    [0, 1, 2, 3, 4, 5].map(i => `<path d="M${-60 + i * 20} -92H${-40 + i * 20}V-66Q${-50 + i * 20} -56 ${-60 + i * 20} -66Z" fill="${i % 2 ? COR.branco : COR.alperce}" stroke="${COR.linha}"/>`).join(''));
  /** A sheet of paper; selo adds a seal, as on a certificate. */
  const folha = (x, y, o = {}) => em(x, y, o.s || 1,
    `<rect x="-34" y="-86" width="68" height="86" rx="4" fill="${COR.branco}" stroke="${COR.linha}" stroke-width="2.5"/>`,
    [-70, -58, -46, -34].map((l, i) => `<rect x="-24" y="${l}" width="${[48, 40, 48, 30][i]}" height="5" rx="2" fill="${COR.linha}"/>`).join(''),
    o.selo ? `<circle cx="20" cy="-14" r="13" fill="${COR.laranja}"/><path d="M13 -14L18 -9L27 -20" fill="none" stroke="#fff" stroke-width="3.5"/>` : '');
  /** A coin. */
  const moeda = (x, y, r = 14) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${COR.amarelo}" stroke="${COR.laranja}" stroke-width="2.5"/>` +
    texto(x, y, '€', { t: r * 1.25, b: 1, c: COR.laranja });
  /** Right or wrong, inside a circle. */
  const certo = (x, y, r = 18) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${COR.verde}"/>` +
    `<path d="M${x - r * .45} ${y}L${x - r * .1} ${y + r * .38}L${x + r * .5} ${y - r * .36}" fill="none" stroke="#fff" stroke-width="${r * .22}" stroke-linecap="round"/>`;
  const errado = (x, y, r = 18) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${COR.laranja}"/>` +
    `<path d="M${x - r * .38} ${y - r * .38}L${x + r * .38} ${y + r * .38}M${x + r * .38} ${y - r * .38}L${x - r * .38} ${y + r * .38}" stroke="#fff" stroke-width="${r * .22}" stroke-linecap="round"/>`;
  /** A clock showing h hours and m minutes. */
  function relogio(x, y, r, h, m = 0) {
    const p = (a, c) => `${(x + Math.sin(a) * r * c).toFixed(1)} ${(y - Math.cos(a) * r * c).toFixed(1)}`;
    const am = m / 60 * 2 * Math.PI, ah = (h % 12 + m / 60) / 12 * 2 * Math.PI;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${COR.tinta}" stroke-width="3"/>` +
      `<path d="M${x} ${y}L${p(ah, .5)}M${x} ${y}L${p(am, .75)}" stroke="${COR.tinta}" stroke-width="3" stroke-linecap="round"/>`;
  }

  window.DESENHO = { COR, passo, em, texto, caixa, seta, pessoa, grupo, casa, predio, estado, loja, folha, moeda, certo, errado, relogio };

  /** Put every schematic of the page in its place. Called at the end of revisao.js. */
  window.desenhaEsquemas = function (esquemas) {
    document.querySelectorAll('.esq[data-esquema]').forEach(sitio => {
      const feito = esquemas[sitio.dataset.esquema];
      if (!feito) { console.error('Schematic not found:', sitio.dataset.esquema); return; }
      const { w = 1100, h, desenho } = feito;
      sitio.innerHTML = `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${desenho()}</svg>`;
      // On a phone a wide drawing scrolls sideways: that swipe must not also change the slide.
      ['touchstart', 'touchend'].forEach(t => sitio.addEventListener(t, e => {
        if (sitio.scrollWidth > sitio.clientWidth + 4) e.stopPropagation();
      }, { passive: true }));
    });
  };
})();
