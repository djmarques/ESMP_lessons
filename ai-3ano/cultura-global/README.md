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
| `notes.js` | Teacher notes (key N), one entry per slide, written by hand: timings, how to read each animation, sources, and what to confirm before teaching |

## The lessons

Ten lessons of about 50 minutes: eight of content, one of debate and review, and the test (which has no slides).
The first note of the site (key N on the title slide) says what to cut, and in which order, if a lesson is lost.

| Lesson | Animated chapters (slide ids) and other slides |
|---|---|
| 1 · O que é a globalização? | `etiquetas` (warm-up on the phone), `viagem` (the journey of a phone and its supply chain), `elo` (the ship that blocked the Suez Canal) |
| 2 · Um estreito e três dimensões | `ormuz` (the oil supply chain and the 2026 closure of the Strait of Hormuz), `dimensoes`, `multinacionais` |
| 3 · Capitalismo comercial | `especiarias`, `triangulo`, `burguesia` (a seesaw: land against trade) |
| 4 · Capitalismo industrial | `revolucoes`, `vapor` (the steam engine, part by part), `mercados`, `oligopolio` |
| 5 · Capitalismo financeiro | `bolsa` (a share price, day by day), `crash` (1929), `deslocalizar`; then a plain summary slide, `fases` |
| 6 · A aldeia global | `corrida` (Lisbon to Brazil: 44 days, 14 days, 10 hours), `noticia`, `aldeia` |
| 7 · Pessoas em movimento | `populacao`, `migrar`; then a research task, `portugal` |
| 8 · Cultura global ou globalização das culturas? | `top-10` (warm-up), `america`, `consumo`, `hibrido` |
| 9 · Debate e revisão | `debate`, `levar` (the theme in seven ideas), `jogo-9` (ten questions on the whole theme) |
| 10 · Teste | no slides |

Every content lesson ends with a game (`jogo-1` to `jogo-8`) and a review quiz to study at home (`revisao-1` to `revisao-8`).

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

## Figures to check before teaching (they change)

Cobalt mined in the Democratic Republic of the Congo (73%, 2025); internet users (6 thousand million, 2025);
international migrants (304 million, 2024); world population projections. Sources are on the slide «Fontes» and in
the teacher notes. The chapter `ormuz` describes a crisis that was still going on when it was written (December 2026): check the
state of the strait on the day and change the last note of the slide (`Dezembro de 2026: …`) when it changes; its
teacher note lists what each figure is and where it comes from. One figure is an order of magnitude rather than a sourced value: the two weeks of a steamship
from Lisbon to Rio de Janeiro around 1900 (see the note of the slide `corrida`).

## Licences

Map: Natural Earth (public domain), via the world-atlas package (ISC). three.js: MIT. Icons: Font Awesome Free.
Fonts: Caladea and Carlito (Google Fonts), used where Cambria and Calibri are not installed.
