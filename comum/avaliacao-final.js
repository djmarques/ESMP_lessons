/* avaliacao-final.js — theme picker of the "Avaliação final" slides (clc6 and cp4).
   The texts live in the slide itself: one <li data-tema="…"> per theme, with four <span>, one per DR.
   To add a theme, add a <li> to the list .af-dados in index.html. */
document.querySelectorAll('.af-fio').forEach(function (box) {
  var temas = Array.prototype.slice.call(box.querySelectorAll('.af-dados li'));
  var barra = box.querySelector('.af-temas');
  var alvos = box.querySelectorAll('[data-fio]');
  function escolhe(i) {
    barra.querySelectorAll('button').forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
    var linhas = temas[i].querySelectorAll('span');
    alvos.forEach(function (a, k) { a.textContent = linhas[k] ? linhas[k].textContent : ''; });
  }
  temas.forEach(function (li, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = li.dataset.tema;
    // stopPropagation: choosing a theme must not also advance the slide
    b.addEventListener('click', function (e) { e.stopPropagation(); escolhe(i); b.blur(); });
    b.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') e.stopPropagation(); });
    barra.appendChild(b);
  });
  if (temas.length) escolhe(0);
});
