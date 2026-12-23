# O papel das organizações internacionais: interactive lessons

Área de Integração, 11.º ano, tema-problema 7.3. Twelve lessons built from the PowerPoint deck
`O_papel_das_organizações_internacionais.pptx` (the essential facts and the pages of the refletE! textbook, Areal
Editores): the textbook content is rewritten in short form, not reproduced. Nearly every content slide is a chapter of
one 3D film; each lesson has a lightning game in the middle, a game at the end and a review quiz. There are no debates.

Plain HTML, CSS and JavaScript: no build step and nothing to install. It works on GitHub Pages and also when you open
`index.html` directly from your computer (internet is still needed for the fonts, icons and QR codes).

## Files

| File | What it holds |
|---|---|
| `index.html` | All the content: one `<article class="slide">` per slide, grouped by lesson |
| `style.css`, `app.js` | Appearance and behaviour shared with the sites «Cidadania europeia» and «Cultura global» (same files) |
| `filme.css`, `filme.js` | The dark «film» slides: chapter bar, Reproduzir button, the words of the 3D board. Same files as «Cultura global», plus section 8 of the stylesheet (quotations from the Universal Declaration, the button of a phone activity) |
| `mundo3d.js` | The 3D board, for every slide with the classes `cine tabuleiro m3d`. The engine is the one of «Cultura global»; the countries (every country of the map), the groups of countries (`GRUPOS`), the pieces and the chapters (`CAPITULOS`) are this theme's |
| `crise2008.js`, `crise2008.css` | The nine 2008 crisis animations (`c08-acao` to `c08-bolha`): one in lesson 3, eight in the extra block, copied from `../../clc6/` (see «The 2008 crisis» below) |
| `variola3d.js`, `variola3d.css` | The two 3D scenes of the extra block «A varíola»: one person (`corpo`) and one cell (`celula`). Its own small engine, same shape as `mundo3d.js` |
| `corpo-malha.js` | The body used by `variola3d.js`: the real anatomy, see «The smallpox block» below |
| `mundo-mapa.js` | The outlines of the countries: Natural Earth 1:50m (public domain), Equal Earth projection. Made by `tools/build_mundo.js` |
| `atividades.js` | The phone activities that are not multiple-choice games: a word cloud, two estimates with a slider, a vote and a written answer |
| `assets/vendor/three.min.js` | three.js (release 160, MIT licence), kept in the repository so the animations also work without internet |
| `notes.js` | Teacher notes (key N), one entry per slide, written by hand: timings, how to read each animation, sources, what was added to the textbook and what to confirm before teaching |
| `tools/corpo_build.py` | Rebuilds `corpo-malha.js` from the Human Reference Atlas file (see «The smallpox block») |
| `tools/check_capitulos.js` | Checks that the words and the movement agree (see below) |

One game lives outside this folder, because every lesson site can open it: «O fundo comum» (`fundo`), in
`../../comum/jogos.js` (rules and drawings), `../../comum/aovivo.js` (the teacher's side) and `../../respostas/vivo.js`
(the phone's side). The folder is also listed in `../../respostas/config.js`, so its answers go to the sheet as «AI 11.º».

## The light look (22 December 2026; all the lessons)

Lesson 4 was the sample; the other lessons and the extra content followed on the same day. A slide uses the look when its `<article>` has the
class `claro` next to `cine`; without it, the slide goes back to the dark screen of `filme.css`.

| File | What it holds |
|---|---|
| `claro.css` | Colours, the place of the message, the strip with the logic, the 2D schematics |
| `estudio3d.js` | The light and the materials of the 3D pictures (pale oak, lacquer, stone, glass, drawn by code: no image files) and the pieces redrawn for them. A piece that is not there falls back to the one in `PROPS`, in `mundo3d.js` |
| `esquemas.js` | The 2D schematics: `acordos` (one treaty or many agreements, with a slider), `historia` (line of time), `interdependencia` (the circle), `familias` (one question, two answers) |
| `modelos3d.js` | The pieces of lessons 1 to 3 and 5 to 10 and of the extra content (about 80), one function each, in blocks by lesson |
| `fluxos.js` | Flow charts written as tables, one per lesson: `circuito`, `juros`, `decisao`, `direitos`, `volta`, `ciclo`, `saidas` (the first lines of the file say how to add a box or an arrow). `clubes` and `escada` are drawn in `esquemas.js` |
| `crise2008.css`, `variola3d.css` | The last block of each file holds the light look of those slides |

- **Where the message goes.** `data-lugar="lado"` puts it beside the picture and `data-lugar="topo"` above it. It is written on the
  slide and any `<div class="cena">` can choose another. Rule of thumb: tall pictures (Africa, the table) take `lado`, wide ones
  (the world, the long board) take `topo`. The camera frames the space that is left by itself.
- **A definition** is a `<p class="definicao">` inside the scene, next to the sentence, and no longer a card over the picture.
- **The strip** (`<ol class="trilho">`) builds the logic of the animation one idea at a time; add `pares` for a comparison without arrows.
- **No tray.** The pieces stand on the page itself, which only receives their shadows, and the sea of the map has no edge.
- **Each model is a word of the sentence.** In `nascer`: `morse`, `mostrador`, `regras`, `precos`, `fronteira` and `correio` (machines, rules, prices, the wire that
  stops), `conferencia` and `arco` (twenty equal States, Paris), `tratado` (one answer for each problem), `sedeaberta` and `linha` (clerks, meetings, the telegram that
  no longer stops), `adesao` (two States sign and go in, one stays outside). They are functions in `estudio3d.js`; the words written on them are there too.
- **Camera:** `cam: { mesa: [width, depth, height, x, z], alto: 0.5 }` films a part of the scene; `alto` is how high it looks from (0.4 = almost from the front).
- **A label that would cover its model** can be pushed away with `data-longe="60"` (pixels).
- **Colours:** pastels for countries, pieces and boxes, always with navy words on them; navy also marks the one thing that counts now (the
  current chapter, the newest idea of the strip, a definition). To change them: the first lines of `claro.css`, `COR` and `TOM` in
  `esquemas.js`, `PALETA` in `estudio3d.js`.
- **A number that matters** is a `<p class="numero"><b>31</b>países</p>` inside the scene; a second, smaller sentence is a `<p class="pequena">`.
- **Pieces that change with the lesson** take their state from the table: `mercado` has `fase` 0 to 4 (the steps of integration), `seguranca`
  has `voto`, 15 letters (S yes, N no, A abstains; the first five are the permanent members), `fundo` has `nivel` (how full it is).
  Give a new piece a new name: a name used twice in a chapter keeps the piece it had first.
- The versions before this change are in `archive/`, dated 2026-12-22.

## The lessons

Twelve lessons of about 50 minutes: ten of content, one of revision made only of games, and the test (one slide).
The first note of the site (key N on the title slide) says what to cut, and in which order, if a lesson is lost.

| Lesson | Animated chapters (slide ids) | Games and phone activities |
|---|---|---|
| 1 · Porque é que os países se juntam? | `fronteira` (how far a government rules: a river, a factory, a treaty), `doenca` (a problem of every country: a pandemic and the World Health Organization), `cinco` (five problems, five organisations), then `mapa-mental` (the lesson on one light slide) | `rio` (a vote), `manda` and `eounao` (lightning games), `fundo` (whole-class game: the common fund), `jogo-1` |
| 2 · Quem manda no mundo? | `multipolar` (centre and periphery), `g7g20` | `estimar` (two estimates), `clube` (G7, G20 or neither), `jogo-2` |
| 3 · A crise de 2008: quem socorre um país? | two 2008 slides (`c08-abertura`, `c08-bolha`), then `contagio` (how the crisis reached Portugal), `fmi` (how the International Monetary Fund works, with Iceland in 2008), `troika` (Portugal, 2011 to 2014) | `bolsa-jogo` (class game «A Bolsa: de 2006 a 2011»), `bolsa-sozinho` |
| 4 · Como nasce uma organização internacional? | `nascer` (from a problem to a treaty), `abrangencia` (worldwide or regional); 2D: `acordos`, `historia`, `interdependencia`, `familias` | `regiao`, `jogo-4` |
| 5 · Juntar economias | `degraus` (the four steps of integration), `mapa` (the map of the organisations) | `degrau-jogo`, `portugal`, `jogo-5` |
| 6 · A ONU por dentro | `fundacao` (1945), `orgaos` (six organs), `veto` (a vote in the Security Council) | `passa` (does it pass?), `jogo-6` |
| 7 · Os direitos humanos e o Aljube | `dudh` (the Universal Declaration), `aljube` (four rights violated) | `direito`, `escolha` (a vote), `jogo-7` |
| 8 · As organizações não governamentais | `ong` (three organisations), `pressao` (public opinion) | `familia`, `noticias` (research in pairs), `jogo-8` |
| 9 · A ONU no terreno: fome, crianças e saúde | `ods` (the 17 goals), `fome`, `criancas` | `quem`, `jogo-9` |
| 10 · A ONU no terreno: refugiados, população, ambiente e cultura | `refugiados`, `populacao`, `planeta` | `quantos` (an estimate), `siglas`, `jogo-10` |
| 11 · Revisão: só jogos | none | `levar` (the theme in eight ideas), `quem-sou`, `relampago-final`, `grande`, `desforra` (the common fund again) |
| 12 · Teste | none | one slide |

Every content lesson also ends with a true or false review (`revisao-1` to `revisao-10`).

## Lesson 1, rewritten on 14 December 2026

Lesson 1 now assumes the class knows no international organisation and teaches four ideas, each asking for the next:
a government rules only as far as its border (`fronteira`), some problems cross borders, countries solve them by
cooperating and writing the rules in a treaty, and when the problem belongs to many countries and never ends they create
an international organisation (`doenca`). Five organisations (`cinco`) then give the class a map for the rest of the theme.
The plan, minute by minute, and what to skip when time is short are in the first teacher note of the lesson (key N).

- The three slides that opened the lesson until then (`conheces`, `ordem`, `bolsa`) were not deleted: they are the group
  **«Conteúdo extra · A nova ordem mundial e a Bolsa»**, after «Fecho». A group of extra content is a
  `<section class="lesson extra">`: the sidebar sets it apart and every slide in it gets the badge «Conteúdo extra».
  To bring a slide back, move its `<article>` into a lesson.
- `fronteira` is filmed from very close (`cam: "iberia"`, `k: 0.3`). A fifth number in a camera shot is the height of the box the
  camera must show (default 1.5): a lower box lets the camera come closer. Rivers are routes of the kinds `agua` and
  `sujo`, drawn flat with `alt: 0`.
- Figures to check before teaching: the members of the World Health Organization (the United States and Argentina left
  in 2026 and are grey in `doenca`), 193 members of the United Nations, 27 of the European Union, 32 of NATO, 211 football
  federations in FIFA.

**Larger type (same day).** `style.css`: the root size is now `min(1.1vw, 2.05vh) + 5px` (was `min(1vw, 1.85vh) + 4px`),
labels, notes and sources grew, body text on light slides is 1.1rem and the sidebar is 15.5rem wide. `filme.css`,
section 7: larger sentence, notes, definition cards and country names. Slides that became too tall were made more
compact (reviews, sources, lesson openings) and a slide that is still taller than the screen now starts at the top
(`justify-content: safe center`) and scrolls. The previous files are in `archive/`, dated 2026-12-14.

## The smallpox block (extra content, 15 December 2026)

A group of about 25 minutes, after the other extra group: why no country could end smallpox alone, and how
the World Health Organization did it. It is not one of the twelve lessons; it is there for when there is time,
and it is the worked example behind «Um problema de todos» in lesson 1 and behind lesson 9.

| Slide | What it is |
|---|---|
| `var-abertura` | opening, with the three chapters |
| `var-corpo` | 3D: what the virus does inside one person, day by day (eight builds) |
| `var-celula` | 3D: what it does inside one cell (seven builds) |
| `var-jogo-1` | lightning game, four cards |
| `var-erradicacao` | the eradication campaign, on the world board of `mundo3d.js` (seven builds) |
| `var-jogo-2`, `var-revisao` | final game of five questions, and the review for home |

**The body is real anatomy.** `corpo-malha.js` holds the Human Reference Atlas 3D reference organ
**«Skin, Male» v1.4**, segmented from the Visible Human Male, **licensed Creative Commons Attribution 4.0**
(https://humanatlas.io/3d-reference-library). The attribution must stay wherever this site is published; it is
on the slide «Fontes» and at the top of `corpo-malha.js`. The original is 829 184 triangles and 20 MB; the file
here is the same mesh simplified to about 11 000 triangles and rewritten as base64 inside a script, so that the
page still works when `index.html` is opened straight from disk (`fetch` does not, from `file://`). To rebuild it:

```
pip install fast-simplification numpy
curl -o skin-male.glb https://cdn.humanatlas.io/digital-objects/ref-organ/skin-male/v1.4/assets/3d-vh-m-skin.glb
python3 -I tools/corpo_build.py skin-male.glb corpo-malha.js 11000
```

`tools/corpo_build.py` welds the vertices, simplifies, turns the body so that it stands on y = 0 and is 5,84
units tall, and prints the bounding box it measured. The reference body is nude, so `variola3d.js` draws a pair
of shorts (`calcoes()`) over every figure on the slide.

**How a scene of `variola3d.js` is written.** Exactly as in `mundo3d.js`: the words are the `<div class="cena">`
blocks in `index.html`, one per build, with `.fala` for the sentence and `.nota` for a note inside the picture.
`data-em` names an anchor of the scene instead of a place on the map: `boca`, `garganta`, `ganglios`, `sangue`,
`baco`, `medula`, `pele`, `doente`, `vizinho` for the body; `virus`, `nucleo`, `membrana`, `adn`, `enzimas`,
`fabrica`, `novos`, `celula` for the cell; or a free corner (`@esq`, `@dir`, `@centro`). What moves is in the
`anima()` of each scene, and where the camera stands is in its `CAM` table: `at` is the middle of what the shot is
about, `alto` is the height of it, and the engine pushes the subject into the band that the title and the sentence
leave free, so a head never ends up behind the title.

**The eradication chapter** is not in `variola3d.js`: it is the chapter `"var-erradicacao"` of `CAPITULOS`, in
`mundo3d.js`, because it happens on the map. It uses three pieces made for it (`vaca`, `frasco`, `agulha`) and the
country groups `VARIOLA67`, `VARIOLA_AMERICAS`, `VARIOLA_ASIA` and `VARIOLA_AFRICA`. Those groups are the
**regions** where smallpox was common in 1967, not the certified list of the 31 countries; the teacher note says so.

**Figures to check before teaching:** 31 endemic countries and 10 to 15 million cases a year in 1967; a quarter of
the vaccine for the bifurcated needle; the last natural case on 26 October 1977; the declaration of 8 May 1980.
Sources are in the teacher notes of each slide.

## The 2008 crisis (lesson 3 and one extra block)

Added on 10 December 2026, between «Vários centros de poder» and «Do G7 ao G20»: the slides of CLC 6 (lesson 3) that explain the
ideas of the film «A Queda de Wall Street» (*The Big Short*, 2015), almost unchanged. `crise2008.js` is the file of
`../../clc6/` with three small changes, listed at its top, so that it follows this site's `app.js` (the current build is
read from `data-at`); `crise2008.css` holds the rules it needs from CLC 6's stylesheet, so that `style.css` stays the same as
in the other AI sites. To change a story, edit the function `pose` of that scene in `SCENES`, in `crise2008.js`; to change a
caption, edit the `<p>` inside `.c08-leg` in `index.html`. A fix made in one copy of `crise2008.js` can be copied to the other.

Changes from CLC 6: two sentences that pointed to the CLC lessons on house prices, the question at the end of «A bolha
rebenta» (now: how did a crisis in American houses reach Portugal?), the game (20 seconds per question, no writing question at
the end) and the opening slide, rewritten with this site's cards. Sources are in the teacher notes.

**One lesson of its own (21 December 2026).** Until then all of this was inside lesson 2, «Quem manda no mundo?», which
held about 100 minutes of material and too many ideas at once. Lesson 2 is again only about the G7, the G20 and the
multipolar world, and the crisis is lesson 3, «A crise de 2008: quem socorre um país?», with one story and four concepts
(bolha, recessão, FMI, troika). The lessons after it moved up one number (ids, note keys and kickers included).

- Lesson 3 keeps two of the CLC 6 slides, `c08-abertura` and `c08-bolha` (the bubble), and then has three short chapters
  of the 3D board: `contagio` (four builds: Lehman Brothers, the crisis crosses the ocean, the recession of 2009, three
  States nobody lends to), `fmi` (six builds: the Fund as a common pot, Iceland borrows in 2008 and pays back in 2015, the
  G20 triples the Fund's money in 2009) and `troika` (six builds: Portugal asks for help in April 2011, 78 billion euros,
  the troika, the conditions, what they cost, the end of the programme and the last repayment to the IMF in 2018).
  `levar-3` sums the lesson up and the stock exchange game closes it.
- The other eight CLC 6 animations (`c08-acao`, `c08-longo`, `c08-short`, `c08-obrigacao`, `c08-hipotecaria`,
  `c08-tranches`, `c08-cdo`, `c08-apostas`) and the six-question game `c08-jogo` were not deleted: they are the extra block
  «Conteúdo extra · A crise de 2008 por dentro», at the end of the index. To bring one back, move its `<article>` into
  lesson 3.

**The stock exchange game (21 December 2026).** Lesson 3 ends with `bolsa-jogo`: the class game «A Bolsa: de 2006 a 2011»,
the same one as in «Cultura global» (12.º ano). Each phone starts in 2006 with 1000 euros and has six rounds to move them between
an American bank, a Chinese factory, a Portuguese bank, gold and a bet against the houses; the last two rounds are the G20 with the
IMF, and Portugal's request for help. The sentence under the button points the class to rounds 5 and 6, where the G20, the IMF and the
troika come in. `bolsa-sozinho` holds the same game for one device (`<div class="bolsa-sim"></div>`). The game
lives in `../../comum/jogos.js` (section 9), `../../comum/aovivo.js` (section 3e) and `../../respostas/vivo.js`.

## Games

- **A game on a slide** is a `<div class="game">` with one `<div class="gq" data-answer="b">` per question. To add a
  question, copy a `.gq` block and change the texts. `data-seconds` on `.game` is the time per question (10 to 15 in
  the lightning games, 20 in the others). The button «Jogar», the QR code, «Jogar neste dispositivo», the live mode with
  ranking and «Só neste ecrã» are added by `../../comum/aula.js`: nothing to write.
- **A true or false quiz** is a `<div class="quiz">` with one `<div class="q" data-answer="V">` (or `F`) per sentence.
- **An activity of `atividades.js`** is shown inside a slide with
  `<div class="esmp-ao-vivo" data-path="../../respostas/?f=ai-2ano/organizacoes-internacionais&a=NAME"></div>`: QR code on
  the left, the class's answers on the right.
- **The whole-class game** opens with `<button type="button" data-esmp-jogo="fundo">…</button>` (or key J).

## How an animated slide is written

Words and movement are kept apart, so either can be changed without touching the other.

**The words are in `index.html`.** Inside the slide, each `<div class="cena">` is one build (`data-step`):

```html
<div class="cena" data-step="2">
  <p class="fala"><time>O veto</time>Mas basta um membro permanente votar contra…</p>
  <p class="nota aviso" data-em="cs.p2" data-t="1.5"><b>Veto</b></p>
</div>
```

- `.fala` is the sentence of the moment: large type, at the bottom of the screen.
- `.nota` is a note **inside the picture**. It appears `data-t` seconds after the build, and a dotted line ties it to
  what it describes. `data-em` says what it points at: a place (`lisboa`, `genebra`… see `LUGARES` in `mundo3d.js`), a
  piece of that chapter (its name in `pecas`, or `name.part` for a part of a mechanism, such as `cs.p2`, the third
  permanent seat of the Security Council), a country by its two-letter code (`PT`, `US`…), a point (`"70,-6"` = longitude,
  latitude) or a free corner (`@dir`, `@esq`, `@centro`). `data-lado` (`cima`, `baixo`, `esq`, `dir`) is the side it prefers.
- Kinds of note: plain, `conceito` (a definition card), `conceito artigo` (a quotation from the Universal Declaration),
  `num` (a large figure), `aviso` (something that goes wrong).
- On a phone, and where 3D is not available, the notes become a list under the sentence.

**What moves is in `mundo3d.js`,** in the table `CAPITULOS`, under the slide's id: one line per build, listing only
what changes (`paises`, `rotas`, `pecas`, `cam`, `todos`…). The comment above the table explains every field.
`grupo("NATO", "azul")` paints all the members of an organisation; the lists are in `GRUPOS`, just above. The pieces
made for this theme (round table, Security Council, the steps of integration, prison cell, newspaper, the 17 goals…)
are in `PROPS`, under «pieces made for this theme».
After changing either side, `node tools/check_capitulos.js .` (run in this folder) says whether every slide has as
many builds as scenes and whether every note still points at something that exists.

Sizes of the text: section 7 of `filme.css`. Seconds per build when playing by itself: `SECONDS_PER_BUILD` in `filme.js`.

## What changes from year to year (check before teaching)

Members of the organisations (`GRUPOS` in `mundo3d.js`: European Union 27, euro area 21, NATO 32, OCDE 38, OPEP 11
after the United Arab Emirates left in May 2026, Mercosul with Bolivia); the choice of the next Secretary-General of the
United Nations (chapter `veto`, fourth build: ten informal votes without agreement by 30 November 2026); hunger in the
world (645 million in 2025); people helped by the World Food Programme (121 million in 2025); people forcibly displaced
(117.8 million at the end of 2025); the plastics treaty (still not agreed in 2026). Sources are on the slide «Fontes»
and in the teacher notes, which also list what was added to the textbook and where the textbook is out of date.

## Licences

Body: Human Reference Atlas «Skin, Male» v1.4, from the Visible Human Male, Creative Commons Attribution 4.0.
Map: Natural Earth (public domain), via the world-atlas package (ISC). three.js: MIT. Icons: Font Awesome Free.
Fonts: Caladea and Carlito (Google Fonts), used where Cambria and Calibri are not installed.
