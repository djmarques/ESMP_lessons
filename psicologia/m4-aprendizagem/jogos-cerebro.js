/* =====================================================================
   jogos-cerebro.js — a aula «Jogos: o cérebro em ação» (slides s-j-…)
   ---------------------------------------------------------------------
   Os três jogos de turma desta aula («Sê um neurónio», «Reagir e decidir»,
   «Treinar ao espelho») estão em ../../comum/jogos.js, com os outros jogos
   de turma do site. O botão «Jogar com a turma toda» de cada slide
   (data-esmp-jogo) é ligado por ../../comum/aovivo.js. Este ficheiro faz só
   duas coisas, nos slides desta aula:

   1. Cartaz: em cada <div class="jc-cartaz" data-jogo="…" data-modo="…">
      desenha o ecrã do jogo, parado, tal como aparece no telemóvel.
   2. «Neste ecrã»: o botão <button data-jc-solo="…"> abre o jogo neste
      computador, sem telemóveis nem internet, com o gráfico ao lado. Serve
      para mostrar as regras com um voluntário, ou quando a rede falha. Cada
      jogada junta-se às anteriores no gráfico. Nada é registado.
   ===================================================================== */
(function () {
  'use strict';
  const TITULOS = { neuronio: 'Sê um neurónio', reflexo: 'Reagir e decidir', treino: 'Treinar ao espelho', perceptrao: 'Um neurónio que faz contas', cao: 'Treina o teu cão' };   // os dois últimos são de outras aulas (neuronio-ia.js; condicionamento)
  /** Espera pelos jogos (o comum/aula.js carrega o comum/jogos.js depois da página). */
  const jogos = () => new Promise(pronto => (function tentar() { const J = window.ESMP && window.ESMP.jogos; return J && J.rede ? pronto(J) : setTimeout(tentar, 150); })());
  /** Cliques dentro de `x` não passam para o slide (que avançaria). */
  const isolar = x => ['touchstart', 'touchmove', 'touchend', 'click', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'wheel'].forEach(t => x.addEventListener(t, e => e.stopPropagation()));

  /* ---------- 1. Cartaz: o ecrã do telemóvel, parado ---------- */
  document.querySelectorAll('.jc-cartaz[data-jogo]').forEach(async box => {
    const J = await jogos();
    J[box.dataset.jogo].jogar(box, { modo: box.dataset.modo, semente: 7, cartaz: true });
  });

  /* ---------- 2. «Neste ecrã» ---------- */
  document.querySelectorAll('[data-jc-solo]').forEach(b => { isolar(b); b.addEventListener('click', () => abrir(b.dataset.jcSolo, b.dataset.modo)); });

  async function abrir(id, modoInicial) {
    const J = await jogos(), G = J[id], modos = Object.keys(G.MODOS).sort((a, b) => (b === modoInicial) - (a === modoInicial));      // o modo pedido pelo slide fica em primeiro
    const ov = document.createElement('div'); ov.className = 'jc-ov';
    ov.innerHTML = '<header><div><p class="k">Neste ecrã · sem telemóveis · sem registo</p><h3>' + TITULOS[id] + '</h3></div><div class="jc-modos">' + modos.map((m, k) => '<button type="button" data-m="' + m + '"' + (k ? '' : ' class="sel"') + '>' + G.MODOS[m] + '</button>').join('') +
      '</div><button type="button" class="jc-ir">▶ Jogar</button><button type="button" class="jc-x">Fechar ✕</button></header><div class="jc-corpo"><div class="jc-fone"></div><div class="jc-res"><div class="jc-quadro"></div><p class="jc-frase">Escolhe em cima e carrega em «Jogar». Cada jogada junta-se às anteriores no gráfico.</p></div></div>';
    isolar(ov); document.body.appendChild(ov);
    const fone = ov.querySelector('.jc-fone'), quadro = ov.querySelector('.jc-quadro'), frase = ov.querySelector('.jc-frase'), ir = ov.querySelector('.jc-ir');
    const jogadas = {}, sementes = {}, memoria = {}; let modo = modos[0], aberto = true, n = 0;
    modos.forEach(m => { jogadas[m] = []; sementes[m] = 1 + Math.floor(Math.random() * 1e9); });        // a mesma semente por modo: as jogadas comparam-se no mesmo gráfico
    const painel = () => G.painel(quadro, { modo: modo, semente: sementes[modo], memoria: memoria });
    function parado() { G.jogar(fone, { modo: modo, semente: sementes[modo], cartaz: true }); const p = painel(); p.preparar(jogadas[modo].map(j => j.nome)); }
    ov.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => { if (ir.disabled) return; modo = b.dataset.m; ov.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('sel', x === b)); parado(); }));
    ir.addEventListener('click', async () => {
      ir.disabled = true; frase.textContent = '';
      const m = modo, d = await G.jogar(fone, { modo: m, semente: sementes[m], dur: G.DUR, espera: 3600 });
      if (!aberto) return;
      jogadas[m].push({ nome: 'Jogador ' + (++n), d: d });
      if (memoria.rondas) memoria.rondas = memoria.rondas.filter(r => r.modo !== m);                    // treino: a curva deste modo é desenhada de novo, com todos os jogadores
      const fecho = await painel().repetir(jogadas[m], html => { frase.innerHTML = html; });
      if (!aberto) return;
      frase.innerHTML = fecho.frase; ir.disabled = false;
    });
    // enquanto a janela está aberta, as teclas não mudam de slide; Esc fecha
    const tecla = e => { e.stopPropagation(); if (e.key === 'Escape') fechar(); };
    function fechar() { aberto = false; document.removeEventListener('keydown', tecla, true); ov.remove(); }
    document.addEventListener('keydown', tecla, true);
    ov.querySelector('.jc-x').addEventListener('click', fechar);
    parado();
  }
})();
