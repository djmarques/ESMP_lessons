/* =====================================================================
   neuronio-ia.js — a aula «Do neurónio à inteligência artificial» (slides s-ia-…)
   ---------------------------------------------------------------------
   Os dois jogos de turma desta aula («Um neurónio que faz contas» e «A turma
   é uma rede») estão em ../../comum/jogos.js (secções 6 e 7); os botões
   «Jogar com a turma toda» são ligados por ../../comum/aovivo.js e o botão
   «Experimentar neste ecrã» por jogos-cerebro.js. Este ficheiro põe a
   funcionar, nos próprios slides, os mesmos desenhos dos jogos:

   1. .ia-neur   um neurónio com duas entradas em que se toca para as ligar
                 e desligar; ao lado, a tabela das quatro combinações
                 vai-se preenchendo, e no fim aparece o nome da operação.
   2. .ia-rede   a rede que reconhece um algarismo de sete segmentos, a
                 correr sozinha: toca-se num segmento (ou num algarismo) e
                 os sensores e os neurónios dos algarismos respondem.
   ===================================================================== */
(function () {
  'use strict';
  /** Espera pelos jogos (o comum/aula.js carrega o comum/jogos.js depois da página). */
  const jogos = () => new Promise(pronto => (function tentar() { const J = window.ESMP && window.ESMP.jogos; return J && J.rede ? pronto(J) : setTimeout(tentar, 150); })());
  /** Cliques dentro de `x` não passam para o slide (que avançaria). */
  const isolar = x => ['touchstart', 'touchmove', 'touchend', 'click', 'pointerdown', 'pointerup', 'mousedown', 'mouseup'].forEach(t => x.addEventListener(t, e => e.stopPropagation()));

  /* ---------- 1. Um neurónio em que se mexe ---------- */
  document.querySelectorAll('.ia-neur').forEach(async box => {
    const P = (await jogos()).perceptrao, lado = box.parentNode.querySelector('.ia-lado'), tabela = lado.querySelector('.ia-tabela'), op = lado.querySelector('.ia-op');
    const vistos = { ou: {}, e: {}, nao: {} }; let modo = 'ou', a = 0, b = 0, cena = null;
    isolar(box); isolar(lado.querySelector('.ia-modos'));
    /** A tabela das quatro combinações: só mostra a soma e a saída das que já foram experimentadas. */
    function tabelar() {
      const R = P.REGRA[modo], v = vistos[modo];
      tabela.innerHTML = '<table><thead><tr><th>A</th><th>B</th><th>soma</th><th>dispara?</th></tr></thead><tbody>' + [0, 1, 2, 3].map(c => {
        const x = c >> 1, y = c & 1, s = P.soma(modo, x, y), d = P.saida(modo, x, y);
        return '<tr class="' + (c === a * 2 + b ? 'agora' : '') + '"><td><i class="' + (x ? 'um' : '') + '">' + x + '</i></td><td><i class="' + (y ? 'um' : '') + '">' + y + '</i></td><td>' + (v[c] ? String(s).replace('-', '−') : '?') + '</td><td>' + (v[c] ? '<b class="' + (d ? 'sim' : '') + '">' + (d ? 'sim · 1' : 'não · 0') + '</b>' : '?') + '</td></tr>';
      }).join('') + '</tbody></table>';
      const falta = 4 - Object.keys(v).length;
      op.innerHTML = falta ? 'Toca nas entradas A e B. Faltam <b>' + falta + '</b> ' + (falta === 1 ? 'combinação' : 'combinações') + '.' : 'Este neurónio faz a operação <b>' + R.nome + '</b>: ' + R.porque + '.';
    }
    function atualizar() {
      const d = P.saida(modo, a, b);
      cena.por(a, b); cena.conta(P.porExtenso(modo, a, b), d ? '#FFE28A' : '#F6F3EC'); cena.saida(d);
      vistos[modo][a * 2 + b] = 1; tabelar();
    }
    function desenhar() {
      box.innerHTML = '<svg viewBox="0 0 600 460" role="img" aria-label="Um neurónio artificial com duas entradas, dois pesos e um limiar. Toca numa entrada para a ligar ou desligar."></svg>';
      cena = P.cena(box.firstChild, modo);
      [cena.A, cena.B].forEach((g, i) => { g.style.cursor = 'pointer'; g.addEventListener('click', () => { if (i) b = 1 - b; else a = 1 - a; atualizar(); }); });
      atualizar();
    }
    lado.querySelectorAll('.ia-modos [data-m]').forEach(bt => bt.addEventListener('click', () => {
      modo = bt.dataset.m; a = 0; b = 0;
      lado.querySelectorAll('.ia-modos [data-m]').forEach(x => x.classList.toggle('sel', x === bt)); desenhar();
    }));
    desenhar();
  });

  /* ---------- 2. A rede a correr sozinha ---------- */
  document.querySelectorAll('.ia-rede').forEach(async box => {
    const D = (await jogos()).rede, barra = box.closest('.slide').querySelector('.ia-num'), nums = barra.querySelectorAll('[data-a]');
    let bits = D.bits(4), espera = 0;
    isolar(box); isolar(barra);
    const painel = D.painel(box, { nomes: false });
    /** Mostra o desenho, depois os sensores e, meio segundo mais tarde, os neurónios dos algarismos (uma camada de cada vez). */
    function correr() {
      clearTimeout(espera);
      painel.desenho(bits, k => { bits[k] = 1 - bits[k]; correr(); });
      painel.sensores(bits); painel.algarismos(null);
      nums.forEach(bt => bt.classList.toggle('sel', D.qual(bits) === +bt.dataset.a));
      espera = setTimeout(() => painel.algarismos(D.ALG.map((_, alg) => D.dispara(alg, bits)), bits), 650);
    }
    nums.forEach(bt => bt.addEventListener('click', () => { bits = D.bits(+bt.dataset.a); correr(); }));
    correr();
  });
})();
