/* =====================================================================
   inicio.js — enche a página inicial (index.html) a partir do catalogo.js.

   1. Todas as disciplinas   uma secção por disciplina, um cartão por tema
   2. Código da sala         leva o aluno ao jogo que o professor abriu
   3. Onde vamos             o que o palco está a mostrar, ou mostrou por último
                             (acende o botão «Aula ao vivo» enquanto há aula)
   4. A turma                o aluno escolhe-a uma vez; fica guardada no aparelho
                             (as turmas de cada disciplina estão no catalogo.js)
   5. A página da turma      tema atual, percurso do ano, aulas, conceitos
   6. Testa-te               perguntas dos slides, para repetir sozinho

   Nothing here is sent anywhere: the class choice stays in the browser and
   the test answers are not recorded. The lessons, concepts and questions are
   not copied into the catalogue: they are read from the theme's own page
   (its index.html) each time, so they are always the ones in the slides.
   That reading needs a web address (GitHub, or a local server): when this
   page is opened as a file from the computer, the class page shows the theme
   and the year, and a link in place of the list of lessons.
   Code comments in English; every text people read in European Portuguese.
   ===================================================================== */
(function () {
  'use strict';
  const CAT = window.CATALOGO || [];
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const svg = (d, extra) => '<svg class="ic" viewBox="0 0 24 24" ' + (extra || 'aria-hidden="true"') + '>' + d + '</svg>';

  /* Two-tone icons (stroke + pale fill), same style as the palco's.
     Each discipline picks one in catalogo.js (icone: 'rede'); without it, the book.
     To add one: a 24 x 24 drawing made of strokes; the class "tom" makes the pale fill. */
  const ICONES = {
    livro: '<path class="tom" d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v14H6.5A2.5 2.5 0 0 0 4 19.5z"/><path d="M4 19.5v-14A2.5 2.5 0 0 1 6.5 3H20v14H6.5a2.5 2.5 0 0 0 0 5H20"/>',
    rede: '<circle class="tom" cx="6" cy="6.5" r="2.6"/><circle class="tom" cx="18" cy="6.5" r="2.6"/><circle class="tom" cx="12" cy="18" r="2.6"/><path d="M7.3 8.8l3.4 6.9M16.7 8.8l-3.4 6.9M8.6 6.5h6.8"/><circle cx="6" cy="6.5" r="2.6"/><circle cx="18" cy="6.5" r="2.6"/><circle cx="12" cy="18" r="2.6"/>',
    cabeca: '<path class="tom" d="M8 21v-3.6A7.6 7.6 0 1 1 19.2 10.6l1.5 3.4H19.2V16a2 2 0 0 1-2 2h-1.7v3z"/><path d="M8 21v-3.6A7.6 7.6 0 1 1 19.2 10.6l1.5 3.4H19.2V16a2 2 0 0 1-2 2h-1.7v3"/><circle cx="11.6" cy="10" r="2.3"/>',
    conversa: '<path class="tom" d="M4 4.5h10.5a2 2 0 0 1 2 2V12a2 2 0 0 1-2 2H9l-3.5 3v-3H4a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2z"/><path d="M4 4.5h10.5a2 2 0 0 1 2 2V12a2 2 0 0 1-2 2H9l-3.5 3v-3H4a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2z"/><path d="M19.5 9.5H20a2 2 0 0 1 2 2V16a2 2 0 0 1-2 2h-1v3l-3.5-3H12"/>',
    pessoas: '<circle class="tom" cx="9" cy="8" r="3.3"/><path class="tom" d="M2.8 20a6.2 6.2 0 0 1 12.4 0z"/><circle cx="9" cy="8" r="3.3"/><path d="M2.8 20a6.2 6.2 0 0 1 12.4 0M15.8 4.9a3.3 3.3 0 0 1 0 6.2M17.6 14.3A6.2 6.2 0 0 1 21.2 20"/>',
  };
  const SETA = svg('<path d="M5 12h14M13 6l6 6-6 6"/>');
  const DADA = svg('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16 9.5"/>', 'role="img" aria-label="Já dada"');
  const HOJE = svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/>');
  const PORDAR = svg('<circle cx="12" cy="12" r="9"/>');

  // inside the palco (which shows this page as its lesson menu) only the cards are shown, tight, without the teacher's link
  const emoldurado = window.self !== window.top;
  if (emoldurado) { document.documentElement.classList.add('emoldurado'); const p = document.querySelector('.palco'); if (p) p.hidden = true; }

  /* ---------- 1. Todas as disciplinas ---------- */
  const lista = $('lista');
  CAT.forEach(d => {
    const comSite = d.temas.filter(t => t.pasta), aVir = d.temas.filter(t => !t.pasta);
    const sec = el('section', 'disc'); sec.dataset.publico = d.publico;
    if (d.cor) sec.style.setProperty('--cor', d.cor);                       // the discipline's colour; without it, orange
    sec.style.setProperty('--n', Math.max(1, Math.min(comSite.length, 3)));  // how many cards: only used to arrange the menu inside the palco
    const head = el('header'), ic = el('span', 'icone'); ic.innerHTML = svg(ICONES[d.icone] || ICONES.livro);
    head.append(ic, el('h3', null, d.disciplina), el('p', 'nivel', d.nivel)); sec.append(head);
    const grid = el('div', 'temas');
    comSite.forEach(t => {
      const card = el('a', 'tema'); card.href = t.pasta + 'index.html';   // explicit file: also works when opened locally
      if (t.imagem) { const img = el('img', 'capa'); img.src = t.imagem; img.alt = ''; img.width = 800; img.height = 450; img.loading = 'lazy'; card.append(img); }
      const texto = el('div', 'texto'); card.append(texto);
      if (t.unidade) texto.append(el('p', 'un', t.unidade));
      texto.append(el('h4', null, t.titulo));
      if (t.perguntas && t.perguntas.length) texto.append(el('p', 'q', t.perguntas[0]));
      if (t.descricao) texto.append(el('p', 'desc', t.descricao));
      const go = el('div', 'go'); go.append(el('span', null, 'Abrir a aula')); go.insertAdjacentHTML('beforeend', SETA);
      texto.append(go); grid.append(card);
    });
    sec.append(grid);
    if (aVir.length) sec.append(el('p', 'avir', 'Ainda vêm aí: ' + aVir.map(t => t.titulo).join('; ') + '.'));
    lista.append(sec);
  });
  // filter tabs: show only the disciplines for the chosen audience
  document.querySelectorAll('.filters button').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.filters button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    document.querySelectorAll('.disc').forEach(s => { s.hidden = b.dataset.f !== 'todos' && s.dataset.publico !== b.dataset.f; });
  }));
  if (emoldurado) return;

  /* ---------- 2. Código da sala ---------- */
  // the four letters shown on the projector when the teacher opens a game; the join page (respostas/) does the rest
  $('sala').addEventListener('submit', e => {
    e.preventDefault();
    const codigo = $('codigo').value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    if (codigo) location.href = 'respostas/index.html?s=' + codigo; else $('codigo').focus();
  });

  /* ---------- 3. Onde vamos ---------- */
  /* The palco (palco/) keeps two public notes in its database, and anyone may read them:
       live/estado            what it is showing right now: { f: folder, s: slide, n: when }
       live/ultimo/<folder>   the last slide it showed of each theme: { s: slide, n: when }
     They are read here with a plain request, without loading the palco's library. No answer = no marks. */
  const BD = (((window.PALCO_CONFIG || {}).firebase || {}).databaseURL || '').replace(/\/$/, '');
  function pede(caminho) {
    if (!BD) return Promise.resolve(null);
    const corta = new AbortController(), relogio = setTimeout(() => corta.abort(), 4000);    // a slow network must not hold the page
    return fetch(BD + '/live/' + caminho + '.json', { signal: corta.signal }).then(r => (r.ok ? r.json() : null)).catch(() => null).finally(() => clearTimeout(relogio));
  }
  // a lesson is "going on" while the palco has changed something in the last 20 minutes (a closed tab leaves an old note behind)
  const aDecorrer = e => (e && typeof e.f === 'string' && typeof e.s === 'string' && Date.now() - e.n < 20 * 60 * 1000 ? e : null);
  const chaveDe = pasta => pasta.replace(/\/$/, '').replace(/\//g, '~');   // 'ai-2ano/o-trabalho/' → 'ai-2ano~o-trabalho'
  const palco = Promise.all([pede('estado'), pede('ultimo')]).then(([e, u]) => ({ estado: aDecorrer(e), ultimo: u && typeof u === 'object' ? u : {} }));
  /* The "Aula ao vivo" button: while a lesson is going on it lights up and says which one (the theme, and the lesson
     once the theme's page has been read). */
  const botaoVivo = document.querySelector('.palco'), lidos = {};
  function avisoVivo(e) {
    botaoVivo.classList.toggle('agora', !!e);
    $('vivo-rotulo').textContent = e ? 'Aula ao vivo agora:' : 'Aula ao vivo'; $('vivo-qual').textContent = '';
    if (!e) return;
    const pasta = e.f + '/', entrada = pasta + 'index.html';
    let tema = null; CAT.forEach(d => d.temas.forEach(t => { if (t.pasta === pasta) tema = t; }));
    if (!tema) return;
    $('vivo-qual').textContent = tema.titulo;
    lidos[pasta] = lidos[pasta] || fetch(entrada).then(r => (r.ok ? r.text() : '')).then(html => (html ? lerTema(html) : null)).catch(() => null);
    lidos[pasta].then(t => {
      const i = t ? t.daAula.get(e.s) : undefined;
      if (i >= 0 && botaoVivo.classList.contains('agora')) $('vivo-qual').textContent = tema.titulo + ', ' + t.aulas[i].nome;
    });
  }
  palco.then(p => avisoVivo(p.estado));
  setInterval(() => pede('estado').then(e => avisoVivo(aDecorrer(e))), 60000);

  /* ---------- 4. A turma ---------- */
  const GUARDA = 'esmp-turma';
  const ler = () => { try { return localStorage.getItem(GUARDA) || ''; } catch (e) { return ''; } };
  const guardar = v => { try { if (v) localStorage.setItem(GUARDA, v); else localStorage.removeItem(GUARDA); } catch (e) { /* no storage: the choice lasts until the page is closed */ } };
  const escolha = $('turma');
  /* Every class, from the catalogue. A discipline lists its classes in `turmas`; each may name the themes of ITS year,
     by folder and in order (the adult groups: who is on which unit). Without that list, the class follows all the themes. */
  const TURMAS = [];
  CAT.forEach(d => (d.turmas || []).forEach(x => {
    if (!x.id) return;
    const temas = x.temas ? x.temas.map(pasta => d.temas.find(t => t.pasta === pasta)).filter(Boolean) : d.temas;
    TURMAS.push({ id: x.id, nome: x.nome || d.disciplina, temas: temas });
  }));
  TURMAS.forEach(x => { const o = el('option', null, x.nome); o.value = x.id; escolha.append(o); });
  escolha.value = TURMAS.some(x => x.id === ler()) ? ler() : '';
  escolha.addEventListener('change', () => { guardar(escolha.value); mostrar(); });

  /* ---------- 5. A página da turma ---------- */
  let vez = 0;                                   // each change of class starts a new turn; late answers of an older one are dropped
  function mostrar() {
    const minha = ++vez, d = TURMAS.find(x => x.id === escolha.value);
    ['portal', 'antes', 'acoes'].forEach(id => { $(id).hidden = !d; });
    $('lead').hidden = !!d; $('pergunta').hidden = true;
    if (!d) { $('titulo').textContent = 'Aulas'; return; }
    $('titulo').textContent = d.nome;
    palco.then(p => { if (minha === vez) turma(d, p, minha); });
  }

  /** The theme the class is on: the one marked `atual` in the catalogue; else the one the palco showed last; else the first with a site. */
  function temaAtual(d, p) {
    const comSite = d.temas.filter(t => t.pasta);
    const quando = t => (p.ultimo[chaveDe(t.pasta)] || {}).n || 0;
    return comSite.find(t => t.atual) || comSite.slice().sort((a, b) => quando(b) - quando(a)).find(t => quando(t)) || comSite[0] || null;
  }

  function turma(d, p, minha) {
    const t = temaAtual(d, p), iAtual = d.temas.indexOf(t);

    // the year: one piece per theme, in the order of the class's year
    const percurso = $('percurso'); percurso.textContent = '';
    d.temas.forEach((x, i) => {
      const li = el('li'), caixa = el(x.pasta ? 'a' : 'div'); if (x.pasta) caixa.href = x.pasta + 'index.html';
      if (x.imagem) { const img = el('img'); img.src = x.pasta ? x.imagem : x.imagem.replace(/\.(\w+)$/, '-cru.$1'); img.alt = ''; img.width = 800; img.height = 450; caixa.append(img); }
      caixa.append(i === iAtual ? el('span', 'estado aqui', 'Estamos aqui') : (iAtual >= 0 && i === iAtual + 1 ? el('span', 'estado seguir', 'A seguir') : el('span', 'estado')), el('b', null, x.titulo));
      if (x.modulo) caixa.append(el('small', null, x.modulo));
      li.append(caixa); percurso.append(li);
    });
    const n = d.temas.length, aVir = d.temas.some(x => !x.pasta);
    $('ano-nota').textContent = (n === 1 ? 'Um tema.' : n + ' temas.') + (aVir ? ' Os que ainda estão por pintar são os que vêm a seguir.' : '');

    ['aulas', 'conceitos', 'teste'].forEach(id => { $(id).hidden = true; });
    $('ir-rever').hidden = true; $('acoes').hidden = !t; $('antes').hidden = !t;
    if (!t) return;                               // a class with no theme published yet: only its year is shown

    // the dark header: the theme, one of its questions, and the way in
    $('titulo').textContent = t.titulo;
    $('pergunta').hidden = !(t.perguntas && t.perguntas.length); if (!$('pergunta').hidden) $('pergunta').textContent = t.perguntas[0];
    const continuar = $('continuar'), entrada = t.pasta + 'index.html';
    continuar.href = entrada; continuar.firstElementChild.textContent = 'Abrir o tema';

    // the lessons, concepts and questions come from the theme's own page
    $('aulas').hidden = false; $('aulas-titulo').textContent = 'As aulas de «' + t.titulo + '»';
    const aviso = $('aulas-aviso'), listaAulas = $('lista-aulas'), extras = $('extras');
    listaAulas.textContent = ''; extras.hidden = true; extras.textContent = ''; aviso.hidden = false; aviso.textContent = 'A ler as aulas…';
    fetch(entrada).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).then(html => {
      if (minha !== vez) return;
      const tema = lerTema(html);
      if (!tema.aulas.length) throw new Error('sem aulas');
      aviso.hidden = true;

      // where the class is: written by hand in the catalogue (hoje), or the slide the palco is showing, or the last one it showed
      const slide = (p.estado && p.estado.f + '/' === t.pasta && p.estado.s) || (p.ultimo[chaveDe(t.pasta)] || {}).s || '';
      let hoje = t.hoje ? tema.aulas.findIndex(a => a.nome === t.hoje) : -1, aoSlide = false;
      if (hoje < 0 && tema.daAula.has(slide)) { hoje = tema.daAula.get(slide); aoSlide = true; }
      if (hoje >= 0) {
        continuar.href = entrada + '#' + (aoSlide ? slide : tema.aulas[hoje].id);
        continuar.firstElementChild.textContent = 'Continuar em «' + tema.aulas[hoje].nome + '»';
      }

      const aSaberMais = [];
      tema.aulas.forEach((a, i) => {
        const link = el('a'); link.href = entrada + '#' + a.id;
        if (a.extra) { link.textContent = a.nome.replace(/^extra\s*[·:.-]\s*/i, ''); aSaberMais.push(link); return; }
        link.className = 'aula' + (i === hoje ? ' hoje' : (hoje >= 0 && i < hoje ? ' dada' : ''));
        link.innerHTML = i === hoje ? HOJE : (hoje >= 0 && i < hoje ? DADA : PORDAR);
        link.append(el('span', null, a.nome), el('small', null, i === hoje ? 'É aqui que vamos' : (a.n === 1 ? '1 slide' : a.n + ' slides')));
        const li = el('li'); li.append(link); listaAulas.append(li);
      });
      if (aSaberMais.length) { extras.hidden = false; extras.textContent = 'Para saber mais: '; aSaberMais.forEach((l, i) => extras.append(l, i < aSaberMais.length - 1 ? ', ' : '.')); }

      conceitos(tema.conceitos, entrada);
      // the test asks about what was already taught, when that is known and gives enough questions
      const dadas = tema.perguntas.filter(q => q.aula >= 0 && !tema.aulas[q.aula].extra && (hoje < 0 || q.aula <= hoje));
      const todas = tema.perguntas.filter(q => q.aula < 0 || !tema.aulas[q.aula].extra);
      teste(dadas.length >= 5 ? dadas : todas);
      $('ir-rever').hidden = $('conceitos').hidden && $('teste').hidden;
    }).catch(() => {
      if (minha !== vez) return;
      aviso.hidden = false; aviso.textContent = 'As aulas estão dentro do tema: '; const a = el('a', null, 'abrir «' + t.titulo + '»'); a.href = entrada; aviso.append(a, '.');
    });
  }

  /** Reads a theme's page: its lessons (name, first slide, how many slides), the concepts it defines and its questions. */
  function lerTema(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const aulas = [], daAula = new Map();                       // daAula: slide id → position of its lesson in `aulas`
    const nova = (nome, extra) => aulas.push({ nome: nome, extra: extra, id: '', n: 0 }) - 1;
    const conta = (i, slide) => { const a = aulas[i]; a.n++; if (slide.id) { if (!a.id) a.id = slide.id; daAula.set(slide.id, i); } };
    const blocos = doc.querySelectorAll('section.lesson');
    if (blocos.length) {                                        // the older sites: one <section class="lesson" data-title="…"> per lesson
      blocos.forEach(b => { const nome = (b.dataset.title || '').trim(); if (!nome) return; const i = nova(nome, b.classList.contains('extra')); b.querySelectorAll('.slide').forEach(s => conta(i, s)); });
    } else {                                                    // the newer ones: every slide says its lesson in data-lesson
      let i = -1, anterior = null;
      doc.querySelectorAll('.slide[data-lesson]').forEach(s => {
        const nome = s.dataset.lesson.trim();
        if (nome !== anterior) { anterior = nome; i = /^[.\s]*$/.test(nome) ? -1 : nova(nome, /^extra\b/i.test(nome)); }
        if (i >= 0) conta(i, s);
      });
    }
    // keep only the lessons that can be opened (with slides that have a name), and point every slide at its place in that list
    const validas = aulas.filter(a => a.n && a.id);
    daAula.forEach((i, id) => daAula.set(id, validas.indexOf(aulas[i])));

    const conceitos = [], vistos = new Set();                   // concepts: the names in <span class="term">, each with the slide that defines it
    doc.querySelectorAll('.term').forEach(x => {
      const c = x.cloneNode(true); c.querySelectorAll('small').forEach(s => s.remove());
      const nome = c.textContent.trim(), slide = x.closest('.slide'), k = nome.toLowerCase();
      if (!nome || !slide || !slide.id || vistos.has(k)) return;
      vistos.add(k); conceitos.push({ nome: nome, id: slide.id });
    });
    conceitos.sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));

    const perguntas = [];                                       // questions: <div class="q" data-answer="b"> with .stem, .opts buttons and .why
    doc.querySelectorAll('.q[data-answer]').forEach(q => {
      const stem = q.querySelector('.stem'), slide = q.closest('.slide'), why = q.querySelector('.why');
      const ops = Array.from(q.querySelectorAll('.opts button[data-opt]')).map(b => ({ k: b.dataset.opt, texto: b.textContent.trim() }));
      if (!stem || ops.length < 2 || !ops.some(o => o.k === q.dataset.answer)) return;
      const cab = slide && (slide.dataset.title || (slide.querySelector('h2, h3') || {}).textContent || '');
      perguntas.push({ sobre: (cab || '').trim(), texto: stem.textContent.trim(), ops: ops, certa: q.dataset.answer, porque: why ? why.textContent.trim() : '', aula: slide && daAula.has(slide.id) ? daAula.get(slide.id) : -1 });
    });
    return { aulas: validas, daAula: daAula, conceitos: conceitos, perguntas: perguntas };
  }

  /** The concepts card: every concept leads to the slide that explains it; the box filters the list. */
  function conceitos(lista, entrada) {
    const POUCOS = 12;
    $('conceitos').hidden = !lista.length; if (!lista.length) return;
    $('conceitos-nota').textContent = (lista.length === 1 ? 'Um conceito definido' : lista.length + ' conceitos definidos') + ' nos slides deste tema. Toca num para ires ao slide que o explica.';
    const chips = $('chips'), mais = $('mais'), procura = $('procura'); let todos = false;
    const pintar = () => {
      const f = procura.value.trim().toLowerCase();
      const quais = lista.filter(c => !f || c.nome.toLowerCase().includes(f));
      chips.textContent = '';
      (f || todos ? quais : quais.slice(0, POUCOS)).forEach(c => { const a = el('a', null, c.nome); a.href = entrada + '#' + c.id; chips.append(a); });
      if (!quais.length) chips.append(el('span', 'nota', 'Nenhum conceito com esse nome.'));
      mais.hidden = !!f || lista.length <= POUCOS; mais.textContent = todos ? 'Ver menos' : 'Ver os ' + lista.length;
    };
    procura.value = ''; procura.oninput = pintar; mais.onclick = () => { todos = !todos; pintar(); };
    pintar();
  }

  /* ---------- 6. Testa-te ---------- */
  /** Five questions at a time, taken at random from the slides. Nothing is recorded or sent. */
  function teste(perguntas) {
    const corpo = $('teste-corpo'), RONDA = Math.min(5, perguntas.length);
    $('teste').hidden = !perguntas.length; if (!perguntas.length) return;
    const baralha = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

    function entrada() {
      corpo.textContent = '';
      corpo.append(el('p', 'nota', (perguntas.length === 1 ? 'Uma pergunta' : perguntas.length + ' perguntas') + ' dos slides deste tema, ' + RONDA + ' de cada vez. Não conta para a nota: as respostas não são guardadas nem enviadas.'));
      const b = el('button', 'botao', 'Começar'); b.type = 'button'; b.onclick = () => ronda(baralha(perguntas).slice(0, RONDA), 0, 0); corpo.append(b);
    }
    function ronda(qs, i, certas) {
      corpo.textContent = '';
      if (i >= qs.length) {
        corpo.append(el('p', 'enunciado', 'Acertaste ' + certas + ' em ' + qs.length + '.'));
        const b = el('button', 'botao', 'Outra ronda'); b.type = 'button'; b.onclick = () => ronda(baralha(perguntas).slice(0, RONDA), 0, 0); corpo.append(b); b.focus();
        return;
      }
      const q = qs[i], ops = el('div', 'opcoes'), fim = el('div');
      corpo.append(el('p', 'quanto', 'Pergunta ' + (i + 1) + ' de ' + qs.length + (q.sobre ? ' · ' + q.sobre : '')), el('p', 'enunciado', q.texto), ops, fim);
      q.ops.forEach(o => {
        const b = el('button', null, o.texto); b.type = 'button';
        b.onclick = () => {
          const acertou = o.k === q.certa;
          Array.from(ops.children).forEach((x, k) => { x.disabled = true; if (q.ops[k].k === q.certa) x.classList.add('certa'); });
          if (!acertou) b.classList.add('errada');
          const v = el('p', 'veredicto'); v.append(el('b', null, acertou ? 'Certo. ' : 'Errado. '), q.porque || (acertou ? '' : 'A resposta certa está assinalada.'));
          v.setAttribute('role', 'status');
          const s = el('button', 'botao', i + 1 < qs.length ? 'Seguinte' : 'Ver o resultado'); s.type = 'button'; s.onclick = () => ronda(qs, i + 1, certas + (acertou ? 1 : 0));
          fim.append(v, s); s.focus();
        };
        ops.append(b);
      });
    }
    entrada();
  }

  mostrar();
})();
