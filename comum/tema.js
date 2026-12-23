/* =====================================================================
   comum/tema.js: lê a página de um tema (o seu index.html) e devolve as
   aulas, os conceitos e as perguntas que lá estão. Usado pela página
   inicial (inicio.js) e pela página do aluno (aluno/aluno.js).
   ===================================================================== */
(function () {
  'use strict';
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
  window.ESMP_LER_TEMA = lerTema;
})();
