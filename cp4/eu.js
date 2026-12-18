/* =====================================================================
   eu.js — o fecho da unidade, «Onde mora o eu?»: «Sê tu o modelo»
   ---------------------------------------------------------------------
   Um modelo de linguagem de brincar, no slide e-llm-jogo (<div class="llm-jogo">).
   A frase começa em «O meu nome é» e cresce uma palavra de cada vez. Em cada
   passo há três ou quatro palavras candidatas, cada uma com a sua
   probabilidade; escolhe-se «a mais provável», «à sorte» (respeitando as
   probabilidades) ou tocando numa palavra.

   As palavras e as probabilidades estão escritas à mão em MODELO, mais
   abaixo: cada estado tem a lista [palavra, probabilidade, estado seguinte].
   Para mudar a história, basta mudar essa tabela (as probabilidades de cada
   estado somam 1). Um modelo verdadeiro calcula estas probabilidades com
   milhares de milhões de pesos; aqui estão simplesmente escritas.
   ===================================================================== */
(function () {
  'use strict';
  const INICIO = ['O', 'meu', 'nome', 'é'];
  const MODELO = {
    inicio: [['Maria', 0.38, 'nome'], ['João', 0.30, 'nome'], ['Ana', 0.20, 'nome'], ['um', 0.12, 'um']],
    nome: [['e', 0.50, 'e'], ['.', 0.32, 'fim'], ['Silva', 0.18, 'apelido']],
    apelido: [['e', 0.62, 'e'], ['.', 0.38, 'fim']],
    e: [['tenho', 0.42, 'tenho'], ['sou', 0.36, 'sou'], ['gosto', 0.22, 'gosto']],
    tenho: [['um', 0.36, 'tenhoUm'], ['trinta', 0.34, 'trinta'], ['dois', 0.30, 'dois']],
    tenhoUm: [['cão', 0.40, 'ponto'], ['sonho', 0.35, 'ponto'], ['emprego', 0.25, 'ponto']],
    trinta: [['anos', 0.86, 'ponto'], ['euros', 0.14, 'ponto']],
    dois: [['filhos', 0.55, 'ponto'], ['gatos', 0.25, 'ponto'], ['empregos', 0.20, 'ponto']],
    sou: [['de', 0.40, 'souDe'], ['eletricista', 0.22, 'ponto'], ['feliz', 0.20, 'ponto'], ['estudante', 0.18, 'ponto']],
    souDe: [['Lisboa', 0.50, 'ponto'], ['Portugal', 0.42, 'ponto'], ['Marte', 0.08, 'ponto']],
    gosto: [['de', 0.88, 'gostoDe'], ['muito', 0.12, 'muito']],
    muito: [['de', 0.80, 'gostoDe'], ['.', 0.20, 'fim']],
    gostoDe: [['futebol', 0.34, 'ponto'], ['música', 0.30, 'ponto'], ['aprender', 0.22, 'ponto'], ['ti', 0.14, 'ponto']],
    um: [['segredo', 0.50, 'ponto'], ['mistério', 0.30, 'ponto'], ['problema', 0.20, 'ponto']],
    ponto: [['.', 1, 'fim']]
  };
  /** Cliques dentro de `x` não passam para o slide (que avançaria). */
  const isolar = x => ['touchstart', 'touchmove', 'touchend', 'click', 'pointerdown', 'pointerup', 'mousedown', 'mouseup'].forEach(t => x.addEventListener(t, e => e.stopPropagation()));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  document.querySelectorAll('.llm-jogo').forEach(box => {
    isolar(box);
    box.innerHTML = '<div class="llm-frase"><p class="k">O texto até agora</p><p class="llm-texto" aria-live="polite"></p><p class="llm-nota"></p></div>' +
      '<div class="llm-apostas"><p class="k">As apostas do modelo para a palavra seguinte</p><div class="llm-lista fechada"></div>' +
      '<div class="llm-botoes"><button type="button" class="btn orange" data-f="ver">Ver as apostas</button><button type="button" class="btn" data-f="maior" hidden>A mais provável</button><button type="button" class="btn" data-f="sorte" hidden>Tirar à sorte</button><button type="button" class="btn ghost" data-f="repor">Recomeçar</button></div></div>';
    const texto = box.querySelector('.llm-texto'), nota = box.querySelector('.llm-nota'), lista = box.querySelector('.llm-lista');
    const bt = f => box.querySelector('[data-f="' + f + '"]');
    let frase, estado, abertas = false, escolhas;

    function pintar(nova) {
      texto.innerHTML = frase.map((w, i) => '<span class="' + (nova && i === frase.length - 1 ? 'nova' : '') + '">' + esc(w) + '</span>').join('').replace(/<span class="(nova)?">\.<\/span>/, '<span class="$1" style="margin-left:-.28em">.</span>') + (estado === 'fim' ? '' : '<i></i>');
      const fim = estado === 'fim', cand = fim ? [] : MODELO[estado];
      lista.classList.toggle('fechada', !abertas);
      lista.innerHTML = cand.map((c, k) => '<button type="button" data-k="' + k + '" style="--p:' + Math.round(c[1] * 100) + '%"><span>' + (c[0] === '.' ? 'ponto final' : esc(c[0])) + '</span><b>' + Math.round(c[1] * 100) + ' %</b></button>').join('');
      bt('ver').hidden = abertas || fim; bt('maior').hidden = bt('sorte').hidden = !abertas || fim;
      if (fim) nota.innerHTML = 'Frase completa, em <b>' + escolhas + '</b> ' + (escolhas === 1 ? 'escolha' : 'escolhas') + '. O modelo nunca planeou a frase, nem foi ver se é verdade: escolheu uma palavra de cada vez. Carreguem em «Recomeçar» e tirem à sorte.';
      else if (!abertas) nota.innerHTML = 'Antes de ver: que palavra punham vocês a seguir?';
      else if (!nova) nota.innerHTML = 'Escolham «a mais provável», tirem à sorte, ou toquem numa palavra.';
    }
    function escolher(k, como) {
      const c = MODELO[estado][k]; if (!c) return;
      frase.push(c[0]); estado = c[2]; escolhas++;
      nota.innerHTML = como === 'sorte' ? 'Saiu <b>«' + esc(c[0]) + '»</b>, que tinha ' + Math.round(c[1] * 100) + ' % de probabilidade.' + (c[1] < 0.2 ? ' Pouco provável, mas acontece: é assim que um modelo escreve coisas estranhas com toda a confiança.' : '') : 'Juntou-se <b>«' + esc(c[0]) + '»</b>. E agora recomeça: novas apostas, com a frase mais comprida.';
      pintar(true);
    }
    function repor() { frase = INICIO.slice(); estado = 'inicio'; abertas = false; escolhas = 0; pintar(false); }
    bt('ver').addEventListener('click', () => { abertas = true; pintar(false); });
    bt('maior').addEventListener('click', () => { const cand = MODELO[estado]; if (!cand) return; let k = 0; cand.forEach((c, i) => { if (c[1] > cand[k][1]) k = i; }); escolher(k, 'maior'); });
    bt('sorte').addEventListener('click', () => { const cand = MODELO[estado]; if (!cand) return; let r = Math.random(), k = 0; while (k < cand.length - 1 && r >= cand[k][1]) { r -= cand[k][1]; k++; } escolher(k, 'sorte'); });
    bt('repor').addEventListener('click', repor);
    lista.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b && abertas) escolher(+b.dataset.k, 'mao'); });
    repor();
  });
})();
