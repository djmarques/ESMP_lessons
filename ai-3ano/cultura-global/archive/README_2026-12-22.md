# Cultura global ou globalização das culturas?: interactive lessons

Área de Integração, 12.º ano, tema-problema 7.1. Seven lessons built from the PowerPoint deck
`Cultura_global_ou_globalização_de_culturas.pptx` (the essential facts taken from the refletE! textbook, Areal
Editores): the textbook content is rewritten in short form, not reproduced. Nearly every content slide is a chapter of
one 3D film on a board of the world; each lesson also has a game and a review quiz.

Plain HTML, CSS and JavaScript: no build step and nothing to install. It works on GitHub Pages and also when you open
`index.html` directly from your computer (internet is still needed for the fonts, icons and QR codes).

## Files

| File | What it holds |
|---|---|
| `index.html` | All the content: one `<article class="slide">` per slide, grouped by lesson |
| `style.css`, `app.js` | Appearance and behaviour shared with the site «Cidadania europeia» (same files) |
| `filme.css`, `filme.js` | The dark «film» slides: chapter bar, Reproduzir button, and (section 7 of the stylesheet) the words of the 3D board. Adapted from `fundadores.css` and `fundadores.js` of «Cidadania europeia» |
| `mundo3d.js` | The 3D board of the world, for every slide with the classes `cine tabuleiro m3d`. One canvas moves from chapter to chapter and the camera glides, so there is no cut |
| `mundo-mapa.js` | The outlines of the countries: Natural Earth 1:50m (public domain), Equal Earth projection (keeps areas honest). Made by `tools/build_mundo.js` (`npm i world-atlas@2 topojson-client@3`, then `node tools/build_mundo.js mundo-mapa.js`) |
| `assets/vendor/three.min.js` | three.js (release 160, MIT licence), the library that draws the board. Kept in the repository so the animations also work without internet |
| `atividades.js` | The phone activities of the extra group «Aula 1 · Jogos de aquecimento» that are not multiple-choice games: a word cloud, two estimates with a slider and a vote. Shown inside a slide with `<div class="esmp-ao-vivo" data-path="../../respostas/?f=ai-3ano/cultura-global&a=NAME"></div>` |
| `notes.js` | Teacher notes (key N), one entry per slide, written by hand: timings, how to read each animation, sources, and what to confirm before teaching |
| `diagramas.js`, `diagramas.css` | The 2D diagrams that show the logic of the theme, for every slide with the classes `cine dg`: the thread of the theme, chains of causes, cases to sort, the price of oil, the companies, the case study. Every sentence the students read is in a table at the top of its diagram |
| `crise2008.js`, `crise2008.css` | The eight 2008 crisis animations of lessons 5B and 5C (`c08-longo` to `c08-bolha`). The same two files as `../../ai-2ano/organizacoes-internacionais/` (which came from `../../clc6/`): a fix made in one copy can be copied to the others |
| `assets/logos/` | Empty by default: company logos are not kept in the repository. To show one on the slide `marcas`, save the image here and write its file name in the `logo` field of the table `CASOS` (diagram `marcas`, in `diagramas.js`) |

## The lessons

Ten lessons of about 50 minutes: eight of content, one case study with review, and the test (which has no slides). Every lesson from the second on opens with the slide `fio-N`: the thread of the theme, with the questions already answered and the question of the day (the lessons still to come are not shown, because the plan changes as the lessons go).

Rules for every lesson (16 December 2026): a lesson is one story, in which each slide answers the question the previous one raised; no slide of bare figures (a figure enters as a step of a chain or as a note inside an animation); in a diagram with arrows, a box appears, then the arrow, then the box it leads to; phone activities cost several minutes each, so a lesson has one game, at the end. A `<section class="lesson extra">` (styled at the end of `diagramas.css`) holds what was taken out of a lesson without deleting it.
The first note of the site (key N on the title slide) says what to cut, and in which order, if a lesson is lost.

| Lesson | Animated chapters (slide ids) and other slides |
|---|---|
| 1 · O que é a globalização? | One story, with no phones until the final game: `tema` (the theme question and the first question of the path), `viagem` (the journey of a phone and its supply chain), **`porque`** (diagram: why so far away?), `elo` (the ship that blocked the Suez Canal), **`antes`** (diagram: was it always like this? the potato, 44 days under sail, 10 hours by plane), `definicao` (the definition of globalisation, built term by term). The warm-up activities that opened this lesson until 16 December 2026 (`palavra`, `fora`, `quanto`, `quanto-resposta`, `mito`, `voto`) are extra content, in the last group of the sidebar |
| 2 · Um estreito e três dimensões | `ormuz` (the oil supply chain and the 2026 closure of the Strait of Hormuz), **`preco`** (diagram: supply, demand and price, with a slider), `dimensoes`, `multinacionais`, **`marcas`** (six real companies: where is each one from?) |
| 3 · Capitalismo comercial | `especiarias`, **`ciclo`** (diagram: the cycle of profit), `triangulo`, `burguesia` (a seesaw: land against trade) |
| 4 · Capitalismo industrial | `revolucoes`, `vapor` (the steam engine, part by part), `mercados`, `oligopolio`, **`cadeia-industrial`** (diagram: the lesson in six steps) |
| 5 · Capitalismo financeiro | `bolsa` (a share price, day by day), `crash` (1929), `deslocalizar`, **`fases`** (six cases to sort into the three phases) |
| 5B · A crise de 2008: a bolha | **`banco`** (diagram: how a bank earns money, and that banks lend to banks), `c08-abertura` (house prices and the film), then five of the 2008 animations: `c08-longo`, `c08-short`, `c08-obrigacao`, `c08-hipotecaria`, `c08-tranches`. No game; review `revisao-5b` |
| 5C · A crise de 2008: o contágio | `c08-cdo`, `c08-apostas`, `c08-bolha`, `contagio` (map: how the crisis left the United States, by finance, trade and confidence, and reached Portugal), **`crise`** (the summary in six steps, moved here from lesson 5), `bolsa-jogo` (class game: the stock exchange from 2006 to 2011), `bolsa-sozinho` (the same game on one device), review `revisao-5c` |
| 6 · A aldeia global | `corrida` (Lisbon to Brazil: 44 days, 14 days, 10 hours), `noticia`, `aldeia` |
| 7 · Pessoas em movimento | `populacao`, **`emigrar`** (diagram: emigrant or immigrant?), `migrar`; then a research task, `portugal` |
| 8 · Cultura global ou globalização das culturas? | `top-10` (warm-up), `america` (one restaurant chain, country by country), `consumo`, `hibrido`, **`classificar`** (six cases: more alike or more mixed? This answers the question of the theme) |
| 9 · Caso prático e revisão | **`caso`** (the class runs a company: five decisions), **`levar`** (the thread of the theme with its nine answers), `jogo-9` (ten questions on the whole theme) |
| 10 · Teste | no slides |

Every content lesson ends with a game (`jogo-1` to `jogo-8`) and a review quiz to study at home (`revisao-1` to `revisao-8`).

## The 2008 crisis (lessons 5B and 5C, added on 21 December 2026)

Two lessons of 50 minutes between lesson 5 and lesson 6. The other lessons keep their numbers, so the thread of the theme
(`fio-N`) and the nine answers did not change: 5B and 5C go deeper into answer 5 (financial capitalism).

- **Reused:** eight of the nine animations that the 11.º ano site and CLC 6 already have (`crise2008.js`): everything except
  «O que é uma ação?», which lesson 5 teaches. Two sentences changed: the first caption of `c08-longo` recalls lesson 5, and the
  last question of `c08-bolha` now asks how the crisis reached the whole world.
- **New context:** the diagram `banco` (table `CADEIAS.banco` in `diagramas.js`): deposits, loans, interest, profit, banks
  lending to banks, and what happens when a bank is not paid back.
- **New for the theme of globalisation:** the chapter `contagio` of `mundo3d.js`, eight builds: the fall of Lehman Brothers,
  the three ways the crisis travelled (finance, trade, confidence), the world recession of 2009 (the countries of the list
  `REC09` are painted red), the public debts in Europe, Portugal from 2011 to 2014, and the definition of contagion.
- **The game «A Bolsa: de 2006 a 2011»** is not in this folder: it is section 9 of `../../comum/jogos.js` (rules, the phone and
  the chart), section 3e of `../../comum/aovivo.js` (the teacher's side) and one branch in `../../respostas/vivo.js`. See
  `../../comum/LEIA-ME.md`. The slide `bolsa-jogo` opens it for the whole class; `bolsa-sozinho` holds the same game for one
  device, in a `<div class="bolsa-sim"></div>`.

Figures to check before teaching: world trade in 2009 (minus 12% in volume, World Trade Organization); unemployment in
Portugal in 2013 (16,3%, Instituto Nacional de Estatística); emigration from Portugal in 2013 (about 120 thousand, Observatório
da Emigração). The ups and downs inside the game are illustrative, and the slide says so.

## How an animated slide is written

Words and movement are kept apart, so either can be changed without touching the other.

**The words are in `index.html`.** Inside the slide, each `<div class="cena">` is one build (`data-step`):

```html
<div class="cena" data-step="2">
  <p class="fala"><time>2 · As matérias-primas</time>A bateria precisa de <b>cobalto</b>…</p>
  <p class="nota num" data-em="mina" data-t="2.4" data-lado="dir"><b>73%</b>do cobalto do mundo saiu daqui em 2025</p>
</div>
```

- `.fala` is the sentence of the moment: large type, at the bottom of the screen.
- `.nota` is a note **inside the picture**. It appears `data-t` seconds after the build, so the text arrives with the
  animation and not all at once, and a dotted line ties it to what it describes. `data-em` says what it points at:
  a place (`lisboa`, `suez`… see `LUGARES` in `mundo3d.js`), a piece of that chapter (its name in `pecas`, or
  `name.part` for a part of a mechanism, such as `maq.caldeira`), a country (`PT`, `CN`…), a point (`"70,-6"` =
  longitude, latitude; `"~70,-6"` places the note there without the dotted line) or a free corner (`@dir`, `@esq`, `@centro`). `data-lado` (`cima`, `baixo`, `esq`, `dir`) is
  the side it prefers; `data-ate` is the last build in which it stays.
- Kinds of note: plain, `conceito` (a definition card), `num` (a large figure), `aviso` (something that goes wrong).
- On a phone, and where 3D is not available, the notes become a list under the sentence.

**What moves is in `mundo3d.js`,** in the table `CAPITULOS`, under the slide's id: one line per build, listing only
what changes (`paises`, `rotas`, `pecas`, `cam`…). The comment above the table explains every field. The number of
lines must equal the number of `.cena` in the slide.
After changing either side, `node tools/check_capitulos.js .` (run in this folder) says whether every note still
points at a place, a piece or a country that exists.

Sizes of the text: section 7 of `filme.css` (`.fala`, `.m-camada .nota`, `.nota.conceito`).
Seconds per build when playing by itself: `SECONDS_PER_BUILD` in `filme.js`.

## How a diagram slide is written

Slides in bold in the table above are 2D diagrams drawn by `diagramas.js`:

```html
<article class="slide cine dg" id="ciclo" data-src="a3-ciclo" data-nav="Diagrama: o ciclo do lucro" data-cap="O ciclo do lucro">
  <div class="cine-corpo">
    <div class="dg-topo"><p class="kicker">Aula 3 · Diagrama</p><h2>Como é que o comércio faz crescer o dinheiro?</h2></div>
    <div class="dg-palco" data-dg="cadeia" data-cadeia="comercial"></div>
    <div class="dg-rodape"></div>
  </div>
</article>
```

| `data-dg` | What it draws | Where its texts are (in `diagramas.js`) |
|---|---|---|
| `mapa` | the thread of the theme, as a path that snakes; `"1"` to `"9"` «you are here» (only the lessons already given and today's are drawn: first the answers, then the arrow and the linking sentence, then today's question), `"10"` revision, `data-aqui="0"` whole path, one box per build (not used) | `PERCURSO` (questions and answers), `LIGA` (linking sentences) |
| `cadeia` | six boxes joined by arrows; `data-cadeia="porque"`, `"antes"`, `"comercial"`, `"industrial"` or `"crise"` | `CADEIAS`: each box is [linking word, title, sentence] |
| `colunas` | cases to sort into columns; `data-colunas="fases"` or `"cultura"` | `TABELAS` |
| `preco` | supply, demand and price, with a slider | `T` |
| `marcas` | six companies: where is each one from? | `CASOS` (also the `logo` field) |
| `migra` | one person, one border, two words | `T` |
| `empresa` | the case study: five decisions, three meters | `CASOS`, `MEDIDORES` |

Adding a line to a table adds its builds by itself. The diagrams with cases (`marcas`, `colunas`, `empresa`) can be answered by touching the picture (the class's answer) or with the arrow key (which just shows the answer).

## Rule for the maps

Nothing is on a 3D map for decoration. A colour, a piece or a line appears only if the sentence or a note of that build says what it is, and a line needs both of its ends named. The camera glides between builds and then stands still.

## Figures to check before teaching (they change)

Cobalt mined in the Democratic Republic of the Congo (73%, 2025); internet users (6 thousand million, 2025);
international migrants (304 million, 2024); world population projections. Sources are on the slide «Fontes» and in
the teacher notes. The chapter `ormuz` describes a crisis that was still going on when it was written (December 2026): check the
state of the strait on the day and change the last note of the slide (`Dezembro de 2026: …`) when it changes; its
teacher note lists what each figure is and where it comes from. One figure is an order of magnitude rather than a sourced value: the two weeks of a steamship
from Lisbon to Rio de Janeiro around 1900 (see the note of the slide `corrida`).
Company figures (slides `marcas`, `america`, `classificar`, `caso`): restaurants and countries of McDonald's (45 356 at the end of 2025),
stores of Inditex (5460), the share of Biedronka in the sales of Jerónimo Martins (70%). They come from the 2025 annual reports and change every year.
The unemployment rate of 2013 on the slide `crise` («passa os 16 %») is 16,3% (Instituto Nacional de Estatística, Estatísticas do Emprego, 4th quarter of 2013).

## Licences

Map: Natural Earth (public domain), via the world-atlas package (ISC). three.js: MIT. Icons: Font Awesome Free.
Fonts: Caladea and Carlito (Google Fonts), used where Cambria and Calibri are not installed.
