/* =====================================================================
   comum/jogos.js — os jogos de turma (desenho e regras), usados pelo
   projetor (comum/aovivo.js) e pelo telemóvel (respostas/vivo.js).
   ---------------------------------------------------------------------
   ESMP.jogos.mariposas   «Sê o pássaro», com a turma toda: cada telemóvel tem
                          um tronco com 12 mariposas claras e 12 escuras e 10
                          segundos. O projetor junta as caçadas de todos e
                          repete-as num só tronco.
   ESMP.jogos.fabrica     A fábrica de sapatos: artesãos (cada um faz o sapato
                          inteiro, quatro tarefas) contra a linha de montagem
                          (cada um repete uma só tarefa). A produção da linha
                          é a do posto mais lento.
   ESMP.jogos.neuronio    «Sê um neurónio»: cada telemóvel soma os sinais que
                          chegam e dispara quando a carga passa o limiar. O
                          projetor desenha uma linha por aluno, com um traço
                          em cada disparo.
   ESMP.jogos.reflexo     «Reagir e decidir»: seis tentativas de tempo de
                          reação, simples ou com escolha de cor. O projetor
                          mostra um ponto por aluno numa régua de tempo.
   ESMP.jogos.treino      «Treinar ao espelho»: levar uma bola a oito alvos com
                          o comando trocado. O projetor desenha a curva de
                          aprendizagem da turma.
   ESMP.jogos.perceptrao  «Um neurónio que faz contas»: duas entradas (0 ou 1),
                          dois pesos e um limiar. O projetor mostra, para cada
                          combinação, que parte da turma disparou.
   ESMP.jogos.rede        «A turma é uma rede»: sete neurónios sensores e dez
                          neurónios de algarismos reconhecem um algarismo de
                          sete segmentos, em dois passos. Tem a sua própria
                          forma: telefone(host, o) e painel(host).
   ESMP.jogos.fundo       «O fundo comum»: cada telemóvel é um país com 10 moedas
                          e decide quantas põe num fundo que duplica e é
                          dividido por todos. O projetor mostra o que a turma
                          decidiu e com quanto ficou cada grupo (cooperação,
                          tratados, organizações internacionais).
   ESMP.jogos.bolsa       «A Bolsa: de 2006 a 2011»: cada telemóvel tem 1000 € e seis
                          rondas para os dividir por cinco ativos; em cada ronda há
                          uma pista, 40 segundos para comprar e vender, e a notícia
                          do que aconteceu (a crise de 2008). Tem a sua própria
                          forma: telefone(host, o), grafico(host) e sozinho(host),
                          que é o jogo completo num só aparelho, dentro de um slide.
   ESMP.jogos.cao         «Treina o teu cão»: uma corrida. Cada telemóvel ensina o seu
                          cão, com biscoitos («Senta!», condicionamento operante) ou
                          com a campainha de Pavlov (condicionamento clássico). O
                          projetor mostra uma pista por aluno e o pódio.
   Os quatro primeiros têm a mesma forma: jogar(host, { modo, semente, dur, espera })
   no telemóvel e painel(host, { modo, semente, memoria }) no projetor.
   Os desenhos são feitos aqui, com as cores escritas no próprio SVG, para
   ficarem iguais em qualquer site de aula e no telemóvel.
   ===================================================================== */
(function () {
  'use strict';
  const E = window.ESMP = window.ESMP || {};
  const J = E.jogos = {};
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  /** Números ao acaso que se repetem com a mesma semente (o tronco fica igual em todos os ecrãs). */
  function sorte(semente) { let a = semente >>> 0 || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  let audio = null;
  function som(freq, dur, vol) {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
      o.frequency.value = freq; o.type = 'triangle'; g.gain.setValueAtTime(vol || 0.07, t); g.gain.exponentialRampToValueAtTime(0.001, t + (dur || 0.12));
      o.connect(g).connect(audio.destination); o.start(); o.stop(t + (dur || 0.12) + 0.02);
    } catch (e) { /* sem som: o jogo funciona na mesma */ }
  }
  J.som = som;

  /* ================= 1. Mariposas ================= */
  const ASA = 'M0,-13 C-7,-15 -24,-9 -35,11 C-26,17 -9,15 0,10 C9,15 26,17 35,11 C24,-9 7,-15 0,-13 Z';
  const TONS = {
    limpo: { base: '#CFCBBB', racha: '#8E8A79', manchas: ['#E4E6D6', '#D9DEC4', '#EEEBDD', '#C9CCB8'], pontos: '#5E5C52' },
    fuligem: { base: '#3B3935', racha: '#1C1B19', manchas: ['#45423D', '#33312E', '#4A4741', '#2A2927'], pontos: '#565249' }
  };
  const COR = { c: { asa: '#DEDDCC', orla: '#C2BFAE', pinta: '#5E5C52', corpo: '#CFCCBA' }, e: { asa: '#2F2E2B', orla: '#262523', pinta: '#4A4741', corpo: '#262523' } };
  const M = J.mariposas = { POR_TIPO: 12, DUR: 10000, NOMES: { limpo: 'Tronco limpo · cerca de 1800', fuligem: 'Tronco com fuligem · cerca de 1890' } };

  M.tronco = function (g, tipo, W, H, rnd) {
    const tn = TONS[tipo], r = (a, b) => a + rnd() * (b - a);
    g.replaceChildren();
    svgEl('rect', { width: W, height: H, fill: tn.base }, g);
    const nR = Math.round(W / 56);
    for (let i = 0; i < nR; i++) {
      const x = (i + r(0.2, 0.8)) * W / nR; let d = 'M' + x.toFixed(0) + ',0';
      for (let y = 60; y <= H + 30; y += 60) d += ' Q' + (x + r(-16, 16)).toFixed(0) + ',' + (y - 30) + ' ' + (x + r(-8, 8)).toFixed(0) + ',' + y;
      svgEl('path', { d: d, fill: 'none', stroke: tn.racha, 'stroke-width': r(2, 6).toFixed(1), opacity: 0.45 }, g);
    }
    const area = W * H / 387000;
    for (let i = 0; i < 110 * area; i++) svgEl('ellipse', { cx: r(0, W).toFixed(0), cy: r(0, H).toFixed(0), rx: r(10, 42).toFixed(0), ry: r(8, 26).toFixed(0), fill: tn.manchas[i % 4], opacity: r(0.45, 0.9).toFixed(2), transform: 'rotate(' + r(0, 180).toFixed(0) + ' ' + r(0, W).toFixed(0) + ' ' + r(0, H).toFixed(0) + ')' }, g);
    for (let i = 0; i < 420 * area; i++) svgEl('circle', { cx: r(0, W).toFixed(0), cy: r(0, H).toFixed(0), r: r(0.8, 2.2).toFixed(1), fill: tn.pontos, opacity: 0.7 }, g);
  };
  M.mariposa = function (parent, tipo, rnd) {
    const c = COR[tipo], g = svgEl('g', { 'data-tipo': tipo }, parent);
    svgEl('path', { d: ASA, fill: c.asa, stroke: c.orla, 'stroke-width': 1 }, g);
    for (let i = 0; i < (tipo === 'c' ? 16 : 7); i++) {
      const y = -8 + rnd() * 19, x = (rnd() * 2 - 1) * (y + 14) * 1.25;
      svgEl('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: (0.9 + rnd() * 1.1).toFixed(1), fill: c.pinta }, g);
    }
    svgEl('ellipse', { cx: 0, cy: 0, rx: 3.4, ry: 12, fill: c.corpo }, g);
    return g;
  };
  /** Espalha n pontos sem ficarem em cima uns dos outros. */
  function espalhar(n, W, H, margem, dist, rnd) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      let x, y, t = 0;
      do { x = margem + rnd() * (W - 2 * margem); y = margem + rnd() * (H - 2 * margem); t++; } while (t < 120 && pts.some(p => Math.hypot(p[0] - x, p[1] - y) < dist));
      pts.push([x, y]);
    }
    return pts;
  }

  /**
   * Telemóvel: uma caçada. Devolve uma promessa com { c, e, t: [[ms, 'c'|'e'], …] }.
   *   o.tronco 'limpo' | 'fuligem' · o.dur ms · o.espera ms até começar (contagem 3, 2, 1)
   */
  M.jogar = function (host, o) {
    const W = 600, H = 700, rnd = sorte((Math.random() * 1e9) | 0);
    host.innerHTML = '<div class="jg-topo"><b class="jg-conta">Prepara-te…</b><div class="jg-tempo"><span></span></div></div><svg class="jg-tronco" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="A casca de um tronco com mariposas pousadas"></svg><p class="jg-msg">Tu és o pássaro: quando começar, toca nas mariposas que vires.</p>';
    const svg = host.querySelector('svg'), gB = svgEl('g', {}, svg), gM = svgEl('g', {}, svg);
    const conta = host.querySelector('.jg-conta'), barra = host.querySelector('.jg-tempo span');
    M.tronco(gB, o.tronco, W, H, rnd);
    svg.style.touchAction = 'none';
    return new Promise(resolve => {
      const res = { c: 0, e: 0, t: [] };
      let t0 = 0, vivo = false;
      const tipos = []; for (let i = 0; i < M.POR_TIPO; i++) tipos.push('c', 'e');
      tipos.sort(() => rnd() - 0.5);
      const pts = espalhar(tipos.length, W, H, 52, 96, rnd);
      function largar() {
        tipos.forEach((tp, i) => {
          const m = M.mariposa(gM, tp, rnd);
          m.setAttribute('transform', 'translate(' + pts[i][0].toFixed(0) + ',' + pts[i][1].toFixed(0) + ') rotate(' + (rnd() * 140 - 70).toFixed(0) + ') scale(1.25)');
          svgEl('circle', { r: 40, fill: 'transparent' }, m);           // área de toque maior do que a mariposa
          m.style.cursor = 'pointer';
          m.addEventListener('pointerdown', ev => {
            ev.preventDefault();
            if (!vivo || m.dataset.fora) return;
            m.dataset.fora = '1'; m.style.transition = 'opacity .18s'; m.style.opacity = '0';
            res[tp]++; res.t.push([Math.round(performance.now() - t0), tp]); som(tp === 'c' ? 880 : 660);
            conta.textContent = 'Apanhadas: ' + (res.c + res.e);
            if (res.c + res.e === tipos.length) fim();
          });
        });
      }
      function fim() {
        if (!vivo) return; vivo = false;
        barra.style.width = '0%';
        gM.querySelectorAll('g').forEach(m => { if (!m.dataset.fora) svgEl('circle', { r: 40, fill: 'none', stroke: '#F0A673', 'stroke-width': 4, 'stroke-dasharray': '9 7' }, m); });
        conta.textContent = 'Apanhaste ' + res.c + ' claras e ' + res.e + ' escuras';
        host.querySelector('.jg-msg').textContent = 'As do círculo escaparam-te. Agora olha para o ecrã da sala.';
        resolve(res);
      }
      const ate = performance.now() + Math.max(0, o.espera || 0);
      (function antes() {
        const falta = ate - performance.now();
        if (falta > 0) { conta.textContent = falta > 3200 ? 'Prepara-te…' : String(Math.ceil(falta / 1000)); return requestAnimationFrame(antes); }
        largar(); vivo = true; t0 = performance.now(); conta.textContent = 'Já!'; som(1040, 0.2, 0.1);
        (function tic() {
          if (!vivo) return;
          const resto = o.dur - (performance.now() - t0);
          barra.style.width = Math.max(0, resto / o.dur * 100) + '%';
          if (resto <= 0) return fim();
          requestAnimationFrame(tic);
        })();
      })();
    });
  };

  /**
   * Projetor: um tronco grande com as mariposas de toda a turma.
   *   palco.preparar(tronco, n)   desenha 24 × n mariposas
   *   palco.repetir(resultados, dur, aoContar)   repete as caçadas de todos, ao mesmo tempo
   */
  M.palco = function (host) {
    const W = 1200, H = 520;
    host.innerHTML = '<svg class="jg-tronco" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="O tronco da turma"></svg>';
    const svg = host.querySelector('svg'), gB = svgEl('g', {}, svg), gM = svgEl('g', {}, svg);
    let pecas = [];
    return {
      preparar: function (tronco, n) {
        const rnd = sorte(n * 7919 + (tronco === 'limpo' ? 1 : 2) + ((Math.random() * 1e6) | 0));
        M.tronco(gB, tronco, W, H, rnd); gM.replaceChildren(); pecas = [];
        const total = 2 * M.POR_TIPO * Math.max(1, n);
        // tamanho de cada mariposa conforme o espaço que lhe cabe: 24 mariposas grandes, 600 pequenas
        const esc = Math.max(0.22, Math.min(1.1, 0.55 * Math.sqrt(W * H / total) / 70));
        const pts = espalhar(total, W, H, 30, 66 * esc, rnd);
        for (let j = 0; j < Math.max(1, n); j++) for (let i = 0; i < 2 * M.POR_TIPO; i++) {
          const tp = i % 2 ? 'e' : 'c', k = j * 2 * M.POR_TIPO + i;
          const m = M.mariposa(gM, tp, rnd);
          m.setAttribute('transform', 'translate(' + pts[k][0].toFixed(0) + ',' + pts[k][1].toFixed(0) + ') rotate(' + (rnd() * 140 - 70).toFixed(0) + ') scale(' + esc.toFixed(2) + ')');
          pecas.push({ el: m, tipo: tp, dono: j });
        }
      },
      /** resultados: [{ c, e, t }] por telemóvel. Devolve uma promessa que acaba com a repetição. */
      repetir: function (resultados, dur, aoContar) {
        const fila = [];
        resultados.forEach((r, j) => {
          const livres = { c: pecas.filter(p => p.dono === j && p.tipo === 'c'), e: pecas.filter(p => p.dono === j && p.tipo === 'e') };
          (r.t || []).forEach(x => { const p = livres[x[1]] && livres[x[1]].pop(); if (p) fila.push({ ms: Math.min(dur, Math.max(0, x[0])), p: p }); });
        });
        fila.sort((a, b) => a.ms - b.ms);
        const conta = { c: 0, e: 0 };
        return new Promise(resolve => {
          const t0 = performance.now(); let k = 0, ultimoSom = 0;
          (function tic() {
            const t = performance.now() - t0;
            while (k < fila.length && fila[k].ms <= t) {
              const p = fila[k++].p; p.el.style.transition = 'opacity .25s'; p.el.style.opacity = '0'; p.fora = true; conta[p.tipo]++;
              if (t - ultimoSom > 45) { som(p.tipo === 'c' ? 880 : 660, 0.08, 0.04); ultimoSom = t; }
            }
            if (aoContar) aoContar(conta, Math.min(1, t / dur));
            if (t < dur) return requestAnimationFrame(tic);
            pecas.forEach(p => { if (!p.fora) svgEl('circle', { r: 40, fill: 'none', stroke: '#F0A673', 'stroke-width': 5, 'stroke-dasharray': '9 7' }, p.el); });
            resolve(conta);
          })();
        });
      }
    };
  };

  /* ================= 2. A fábrica de sapatos ================= */
  const F = J.fabrica = {
    DUR: 45000,
    TAREFAS: [
      { nome: 'Cortar a sola', verbo: 'corta', pts: [[45, 156], [100, 160], [160, 160], [220, 160], [266, 153]] },
      { nome: 'Coser a gáspea', verbo: 'cose', pts: [[50, 134], [50, 96], [100, 86], [150, 112], [232, 124]] },
      { nome: 'Pôr os atacadores', verbo: 'enfia', pts: [[106, 98], [136, 82], [140, 114], [170, 98], [174, 130]] },
      { nome: 'Engraxar', verbo: 'engraxa', pts: [[66, 116], [112, 128], [158, 134], [204, 138], [250, 142]] }
    ],
    // As quatro tarefas têm o mesmo número de pontos: a diferença entre artesãos e linha vem de TROCAR
    // de ferramenta. O artesão perde tempo entre tarefas (Adam Smith: «o tempo que se perde ao passar de
    // um trabalho para outro»); quem está na linha repete a mesma tarefa sem parar.
    TROCA: 1200, FERRAMENTAS: ['a faca', 'a agulha', 'os atacadores', 'a escova']
  };
  /** Desenha o sapato até à tarefa `ate` (0 nada … 4 pronto). */
  F.sapato = function (g, ate, cor) {
    g.replaceChildren();
    svgEl('path', { d: 'M40,145 L40,95 Q40,80 60,80 L110,80 L150,110 L235,120 Q272,125 275,145 Z', fill: ate >= 2 ? (cor || '#7A4A2A') : 'none', stroke: '#B9B2A6', 'stroke-width': 2, 'stroke-dasharray': ate >= 2 ? '0' : '5 5' }, g);
    svgEl('path', { d: 'M30,145 L275,145 L275,150 Q275,166 250,166 L50,166 Q30,166 30,150 Z', fill: ate >= 1 ? '#1E2A33' : 'none', stroke: '#B9B2A6', 'stroke-width': 2, 'stroke-dasharray': ate >= 1 ? '0' : '5 5' }, g);
    if (ate >= 2) svgEl('path', { d: 'M50,134 L50,96 Q50,88 60,87 L100,86', fill: 'none', stroke: '#F6F3EC', 'stroke-width': 2, 'stroke-dasharray': '6 5' }, g);
    if (ate >= 3) [[110, 94, 130, 84], [128, 108, 150, 98], [148, 122, 170, 112], [130, 84, 128, 108], [150, 98, 148, 122]].forEach(l => svgEl('line', { x1: l[0], y1: l[1], x2: l[2], y2: l[3], stroke: '#F6F3EC', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, g));
    if (ate >= 4) { svgEl('path', { d: 'M70,112 Q150,128 255,136', fill: 'none', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.55 }, g); [[262, 100], [286, 122], [248, 84]].forEach(p => svgEl('path', { d: 'M' + p[0] + ',' + (p[1] - 9) + ' L' + (p[0] + 3) + ',' + (p[1] - 3) + ' L' + (p[0] + 9) + ',' + p[1] + ' L' + (p[0] + 3) + ',' + (p[1] + 3) + ' L' + p[0] + ',' + (p[1] + 9) + ' L' + (p[0] - 3) + ',' + (p[1] + 3) + ' L' + (p[0] - 9) + ',' + p[1] + ' L' + (p[0] - 3) + ',' + (p[1] - 3) + ' Z', fill: '#F0A673' }, g)); }
  };
  /** Reparte os telemóveis pelos papéis. modo: 'artesaos' | 'linha' | 'metade'.
      Devolve { id: 'A' } para artesãos ou { id: [postos] } para a linha (um posto, ou vários se forem poucos). */
  F.repartir = function (ids, modo) {
    const l = ids.slice().sort(() => Math.random() - 0.5), papeis = {};
    let linha = modo === 'linha' ? l : (modo === 'artesaos' ? [] : l.slice(0, Math.max(Math.min(4, l.length - 1), Math.floor(l.length / 2))));
    if (modo === 'metade' && l.length < 2) linha = [];
    l.forEach(u => { if (linha.indexOf(u) < 0) papeis[u] = 'A'; });
    const L = linha.length;
    linha.forEach((u, i) => { papeis[u] = L >= 4 ? [i % 4] : [0, 1, 2, 3].filter(k => k % L === i); });
    return papeis;
  };
  /** Produção: artesãos = soma dos sapatos; linha = o posto que fez menos peças. */
  F.contas = function (papeis, msgs) {
    const r = { artesaos: 0, nA: 0, postos: [0, 0, 0, 0], nL: 0, linha: 0, gargalo: -1 };
    Object.keys(papeis).forEach(u => {
      const m = msgs[u] || {};
      if (papeis[u] === 'A') { r.nA++; r.artesaos += Number(m.sapatos) || 0; }
      else { r.nL++; (m.pecas || []).forEach((n, k) => { r.postos[k] += Number(n) || 0; }); }
    });
    if (r.nL) { r.linha = Math.min.apply(null, r.postos); r.gargalo = r.postos.indexOf(r.linha); }
    return r;
  };
  /**
   * Telemóvel: um turno de trabalho.
   *   o.papel 'A' (artesão) ou [postos] · o.dur · o.espera · o.aoProgredir(estado)
   * Devolve uma promessa com { sapatos } ou { pecas: [n0, n1, n2, n3] }.
   */
  F.jogar = function (host, o) {
    const artesao = o.papel === 'A', postos = artesao ? [0, 1, 2, 3] : o.papel;
    host.innerHTML = '<div class="jg-topo"><b class="jg-conta">Prepara-te…</b><div class="jg-tempo"><span></span></div></div>' +
      '<p class="jg-papel">' + (artesao ? '<b>És artesão.</b> Fazes o sapato inteiro: quatro tarefas, e trocas de ferramenta entre cada uma.' : '<b>Estás na linha de montagem.</b> O teu posto: ' + postos.map(k => F.TAREFAS[k].nome.toLowerCase()).join(' e ') + '. Sempre a mesma tarefa.') + '</p>' +
      '<svg class="jg-sapato" viewBox="0 0 300 200" role="img" aria-label="Um sapato em construção"></svg><p class="jg-msg">Quando começar, toca nos pontos pela ordem dos números.</p>';
    const svg = host.querySelector('svg'), gS = svgEl('g', {}, svg), gP = svgEl('g', {}, svg);
    const conta = host.querySelector('.jg-conta'), barra = host.querySelector('.jg-tempo span'), msg = host.querySelector('.jg-msg');
    svg.style.touchAction = 'none';
    const res = artesao ? { sapatos: 0 } : { pecas: [0, 0, 0, 0] };
    const CORES = ['#7A4A2A', '#2F6E9E', '#5E7A3A', '#8A2F2F', '#444'];
    return new Promise(resolve => {
      let vivo = false, t0 = 0, vez = 0, proximo = 0, feitos = 0;
      function tarefa() {
        const k = postos[vez % postos.length], T = F.TAREFAS[k];
        F.sapato(gS, artesao ? k : k, CORES[feitos % CORES.length]);          // o que já está feito quando a peça chega a este posto
        gP.replaceChildren(); proximo = 0;
        msg.innerHTML = '<b>' + T.nome + '</b>: toca nos pontos, do 1 ao ' + T.pts.length + '.';
        T.pts.forEach((p, i) => {
          const g = svgEl('g', { transform: 'translate(' + p[0] + ',' + p[1] + ')' }, gP);
          svgEl('circle', { r: 26, fill: 'transparent' }, g);
          const c = svgEl('circle', { r: 13, fill: i === 0 ? '#A44A16' : '#fff', stroke: '#A44A16', 'stroke-width': 3 }, g);
          const tx = svgEl('text', { y: 5, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, 'font-family': 'Arial, sans-serif', fill: i === 0 ? '#fff' : '#A44A16', 'pointer-events': 'none' }, g); tx.textContent = i + 1;
          g.addEventListener('pointerdown', ev => {
            ev.preventDefault();
            if (!vivo || i !== proximo) return;
            proximo++; g.style.opacity = '0.15'; som(520 + 60 * i, 0.07, 0.05);
            const nx = gP.children[proximo];
            if (nx) { nx.children[1].setAttribute('fill', '#A44A16'); nx.children[2].setAttribute('fill', '#fff'); }
            else pronta(k);
          });
          void c;
        });
      }
      function pronta(k) {
        if (artesao) {
          if (k === 3) { res.sapatos++; feitos++; F.sapato(gS, 4, CORES[(feitos - 1) % CORES.length]); som(1040, 0.18, 0.09); }
          conta.textContent = 'Sapatos prontos: ' + res.sapatos;
        } else { res.pecas[k]++; feitos++; conta.textContent = 'Peças feitas: ' + res.pecas.reduce((a, b) => a + b, 0); F.sapato(gS, k + 1, CORES[(feitos - 1) % CORES.length]); }
        vez++; gP.replaceChildren();
        if (o.aoProgredir) o.aoProgredir(res);
        if (artesao) msg.innerHTML = 'A trocar de ferramenta: pousas ' + F.FERRAMENTAS[k] + ', pegas n' + F.FERRAMENTAS[(k + 1) % 4] + '…';
        setTimeout(() => { if (vivo) tarefa(); }, artesao ? F.TROCA : 160);
      }
      function fim() {
        if (!vivo) return; vivo = false; barra.style.width = '0%'; gP.replaceChildren();
        conta.textContent = artesao ? 'Fizeste ' + res.sapatos + (res.sapatos === 1 ? ' sapato' : ' sapatos') : 'Fizeste ' + res.pecas.reduce((a, b) => a + b, 0) + ' peças';
        msg.textContent = 'Acabou o turno. Olha para o ecrã da sala.';
        resolve(res);
      }
      const ate = performance.now() + Math.max(0, o.espera || 0);
      (function antes() {
        const falta = ate - performance.now();
        if (falta > 0) { conta.textContent = falta > 3200 ? 'Prepara-te…' : String(Math.ceil(falta / 1000)); F.sapato(gS, 0); return requestAnimationFrame(antes); }
        vivo = true; t0 = performance.now(); conta.textContent = artesao ? 'Sapatos prontos: 0' : 'Peças feitas: 0'; som(1040, 0.2, 0.1); tarefa();
        (function tic() {
          if (!vivo) return;
          const resto = o.dur - (performance.now() - t0);
          barra.style.width = Math.max(0, resto / o.dur * 100) + '%';
          if (resto <= 0) return fim();
          requestAnimationFrame(tic);
        })();
      })();
    });
  };

  /* ================= 3. Sê um neurónio ================= */
  /* Cada telemóvel é um neurónio. Chegam salvas de sinais; a carga sobe e volta a
     descer. O aluno carrega em «Dispara!» só quando a carga passa o limiar. No
     projetor, cada aluno é uma linha e cada disparo um traço: o gráfico de
     disparos do slide «O que acontece quando ouves um som?», feito pela turma. */
  const N = J.neuronio = { DUR: 20000, LIMIAR: 6, MAX: 10, JANELA: 900, MODOS: { fraco: 'Som fraco', forte: 'Som forte' } };
  /** Baralha uma lista com a sorte dada (igual em todos os navegadores, ao contrário de sort com números ao acaso). */
  function baralhar(lista, rnd) { for (let i = lista.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)), x = lista[i]; lista[i] = lista[j]; lista[j] = x; } return lista; }
  const mediana = v => { const s = v.slice().sort((a, b) => a - b), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : NaN; };
  const virg = (x, casas) => x.toLocaleString('pt-PT', { minimumFractionDigits: casas || 0, maximumFractionDigits: casas || 0 });
  const texto = (parent, x, y, s, attrs) => { const t = svgEl('text', Object.assign({ x: x, y: y, 'font-family': 'Carlito, Calibri, sans-serif', fill: '#F6F3EC' }, attrs || {}), parent); t.textContent = s; return t; };
  const vibrar = ms => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* sem vibração */ } };
  /** Contagem «Prepara-te… 3, 2, 1» antes de um jogo; chama `ir` na hora certa. */
  function contagem(conta, espera, ir) {
    const ate = performance.now() + Math.max(0, espera || 0);
    (function antes() {
      const falta = ate - performance.now();
      if (falta > 0) { conta.textContent = falta > 3200 ? 'Prepara-te…' : String(Math.ceil(falta / 1000)); return requestAnimationFrame(antes); }
      som(1040, 0.2, 0.1); ir();
    })();
  }
  /** As salvas de uma ronda, iguais em todos os aparelhos (mesma semente): [{ t: ms em que chegam, n: quantos sinais }]. */
  N.salvas = function (modo, semente) {
    const rnd = sorte(semente), total = 12, fortes = modo === 'forte' ? 9 : 3, out = [];
    const quais = baralhar(Array.from({ length: total }, (_, i) => i), rnd).slice(0, fortes);
    for (let i = 0; i < total; i++) out.push({ t: Math.round(1700 + i * 1500 + (rnd() - 0.5) * 420), n: quais.indexOf(i) >= 0 ? 7 + Math.floor(rnd() * 3) : 2 + Math.floor(rnd() * 4) });
    return out;
  };
  /**
   * Telemóvel: 20 segundos como neurónio. Devolve uma promessa com
   *   { t: [ms de cada disparo certo], f: [ms de cada disparo em falso], n: salvas fortes }.
   *   o.modo 'fraco' | 'forte' · o.semente · o.dur ms · o.espera ms até começar · o.cartaz: só o desenho
   */
  N.jogar = function (host, o) {
    const W = 600, H = 640, salvas = N.salvas(o.modo, o.semente), SOMA = [250, 330], Y0 = 560, Y1 = 110, yDe = c => Y0 - (Y0 - Y1) * c / N.MAX;
    host.innerHTML = '<div class="jg-topo"><b class="jg-conta">Prepara-te…</b><div class="jg-tempo"><span></span></div></div><svg class="jg-quadro" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Um neurónio: sinais chegam pelas dendrites e a carga sobe"></svg><p class="jg-msg">Tu és o neurónio: carrega em «Dispara!» só quando a carga passar o <b>limiar</b>.</p>';
    const svg = host.querySelector('svg'), conta = host.querySelector('.jg-conta'), barra = host.querySelector('.jg-tempo span'), msg = host.querySelector('.jg-msg');
    svg.style.touchAction = 'none';
    svgEl('rect', { width: W, height: H, rx: 22, fill: '#18222B' }, svg);
    const ramos = [50, 150, 250, 350, 450].map(x => svgEl('path', { d: 'M' + x + ',26 Q' + (x * 0.55 + 112) + ',170 ' + SOMA[0] + ',' + SOMA[1], fill: 'none', stroke: '#5E93BC', 'stroke-width': 11, 'stroke-linecap': 'round' }, svg));
    svgEl('path', { d: 'M' + SOMA[0] + ',' + (SOMA[1] + 60) + ' V500', stroke: '#5E93BC', 'stroke-width': 16, fill: 'none' }, svg);
    const pulso = svgEl('circle', { cx: SOMA[0], cy: SOMA[1] + 70, r: 15, fill: '#FFE28A', opacity: 0 }, svg);
    const brilho = svgEl('circle', { cx: SOMA[0], cy: SOMA[1], r: 96, fill: '#F0A673', opacity: 0 }, svg);
    const corpo = svgEl('circle', { cx: SOMA[0], cy: SOMA[1], r: 72, fill: '#2E6189', stroke: '#8FC4E8', 'stroke-width': 5 }, svg);
    // o medidor da carga, com a linha do limiar
    texto(svg, 525, 84, 'carga', { 'font-size': 24, 'text-anchor': 'middle', 'font-weight': 700 });
    svgEl('rect', { x: 496, y: Y1, width: 58, height: Y0 - Y1, rx: 12, fill: '#0F171D', stroke: '#3A4A57', 'stroke-width': 2 }, svg);
    const nivel = svgEl('rect', { x: 500, y: Y0, width: 50, height: 0, rx: 9, fill: '#5E93BC' }, svg);
    svgEl('line', { x1: 470, x2: 572, y1: yDe(N.LIMIAR), y2: yDe(N.LIMIAR), stroke: '#F6F3EC', 'stroke-width': 4, 'stroke-dasharray': '10 7' }, svg);
    texto(svg, 462, yDe(N.LIMIAR) + 8, 'limiar', { 'font-size': 26, 'text-anchor': 'end', 'font-weight': 700 });
    const gS = svgEl('g', {}, svg);
    const botao = svgEl('g', {}, svg);
    const bRect = svgEl('rect', { x: 40, y: 500, width: 420, height: 118, rx: 26, fill: '#F0A673' }, botao);
    texto(botao, 250, 574, 'DISPARA!', { 'font-size': 46, 'text-anchor': 'middle', 'font-weight': 700, fill: '#1E2A33' });
    svgEl('rect', { x: 0, y: 470, width: 480, height: 170, fill: 'transparent' }, botao); botao.style.cursor = 'pointer';
    const comp = ramos.map(p => p.getTotalLength());
    if (o.cartaz) return null;                                    // só o desenho, parado (para mostrar num slide)
    return new Promise(resolve => {
      const res = { t: [], f: [], n: salvas.filter(s => s.n >= N.LIMIAR).length };
      const feito = salvas.map(() => false), pontos = [];          // pontos: os sinais a descer as dendrites
      let t0 = 0, vivo = false, carga = 0, quieto = 0;
      salvas.forEach((s, k) => { for (let i = 0; i < s.n; i++) pontos.push({ k: k, ramo: (i + k) % ramos.length, sai: s.t - 700 + (i % 3) * 30, el: null }); });
      function cargaEm(t) {                                       // a carga agora: sobe com a salva, aguenta e cai
        let c = 0;
        salvas.forEach((s, k) => { const d = t - s.t; if (d >= 0 && d < N.JANELA + 250 && !feito[k]) c = Math.max(c, d < N.JANELA ? s.n : s.n * (1 - (d - N.JANELA) / 250)); });
        return c;
      }
      botao.addEventListener('pointerdown', ev => {
        ev.preventDefault(); if (!vivo) return;
        const t = performance.now() - t0; if (t < quieto) return;
        const k = salvas.findIndex((s, i) => !feito[i] && t >= s.t && t < s.t + N.JANELA + 250 && cargaEm(t) >= N.LIMIAR);
        if (k >= 0) {
          feito[k] = true; res.t.push(Math.round(t)); quieto = t + 350; som(990, 0.14, 0.1); vibrar(30);
          corpo.setAttribute('fill', '#FFE28A'); setTimeout(() => corpo.setAttribute('fill', '#2E6189'), 160);
          pulso.setAttribute('opacity', 1); pulso.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(110px)' }], { duration: 260 }).onfinish = () => pulso.setAttribute('opacity', 0);
          conta.textContent = 'Disparos: ' + res.t.length;
        } else {
          res.f.push(Math.round(t)); quieto = t + 250; som(180, 0.16, 0.08);
          bRect.setAttribute('fill', '#C8553D'); setTimeout(() => bRect.setAttribute('fill', '#F0A673'), 220);
          msg.innerHTML = 'Abaixo do limiar o neurónio <b>não dispara</b>. Espera pela carga.';
        }
      });
      function fim() {
        if (!vivo) return; vivo = false; barra.style.width = '0%'; gS.replaceChildren(); nivel.setAttribute('height', 0); brilho.setAttribute('opacity', 0);
        conta.textContent = res.t.length + ' de ' + res.n + ' disparos certos';
        msg.innerHTML = (res.f.length ? res.f.length + (res.f.length === 1 ? ' disparo em falso. ' : ' disparos em falso. ') : '') + 'Agora olha para o ecrã da sala: cada linha é um de vocês.';
        resolve(res);
      }
      contagem(conta, o.espera, () => {
        vivo = true; t0 = performance.now(); conta.textContent = 'Disparos: 0';
        (function tic() {
          if (!vivo) return;
          const t = performance.now() - t0, resto = o.dur - t;
          barra.style.width = Math.max(0, resto / o.dur * 100) + '%';
          if (resto <= 0) return fim();
          pontos.forEach(p => {
            const f = (t - p.sai) / 640;
            if (f < 0 || p.fim) return;
            if (f >= 1) { p.fim = true; if (p.el) p.el.remove(); return; }
            if (!p.el) p.el = svgEl('circle', { r: 11, fill: '#FFD27A' }, gS);
            const pt = ramos[p.ramo].getPointAtLength(comp[p.ramo] * f); p.el.setAttribute('cx', pt.x.toFixed(1)); p.el.setAttribute('cy', pt.y.toFixed(1));
          });
          const c = cargaEm(t);
          if (c > carga + 0.5 && c >= 1) som(c >= N.LIMIAR ? 620 : 330, 0.07, 0.05);
          carga = c;
          const y = yDe(Math.min(N.MAX, c)); nivel.setAttribute('y', y); nivel.setAttribute('height', Y0 - y); nivel.setAttribute('fill', c >= N.LIMIAR ? '#F0A673' : '#5E93BC');
          brilho.setAttribute('opacity', (Math.min(1, c / N.MAX) * 0.55).toFixed(2));
          requestAnimationFrame(tic);
        })();
      });
    });
  };
  N.valido = d => d && Array.isArray(d.t);
  N.COLUNAS = ['Ronda', 'Som', 'Neurónios', 'Disparos por neurónio', 'Salvas fortes apanhadas', 'Disparos em falso'];
  /**
   * Projetor: os sinais que chegaram (em cima) e uma linha por aluno, com um traço em cada disparo.
   *   painel.preparar(nomes) · painel.aoVivo(ms) durante o jogo · painel.repetir(res, dizer) no fim
   *   res: [{ nome, d }] · devolve uma promessa com { frase, linha } para a tabela das rondas
   */
  N.painel = function (host, o) {
    const W = 1200, H = 600, X0 = 190, X1 = 1180, salvas = N.salvas(o.modo, o.semente), xDe = t => X0 + (X1 - X0) * t / N.DUR, YB = 132;
    host.innerHTML = '<svg class="jg-painel" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Os disparos da turma: uma linha por aluno"></svg>';
    const svg = host.querySelector('svg'); let gL = null, cursor = null, linhas = [], hL = 30;
    function base(nomes) {
      svg.replaceChildren(); svgEl('rect', { width: W, height: H, rx: 16, fill: '#18222B' }, svg);
      texto(svg, X0 - 14, 60, 'sinais que', { 'font-size': 22, 'text-anchor': 'end', fill: '#FFD27A', 'font-weight': 700 }); texto(svg, X0 - 14, 86, 'chegam', { 'font-size': 22, 'text-anchor': 'end', fill: '#FFD27A', 'font-weight': 700 });
      const n = Math.max(1, nomes.length); hL = Math.min(58, (H - YB - 62) / n);
      salvas.forEach(s => {
        const forte = s.n >= N.LIMIAR;
        if (forte) svgEl('rect', { x: xDe(s.t), y: YB + 8, width: xDe(N.JANELA + 250) - X0, height: n * hL + 14, fill: '#F0A673', opacity: 0.13 }, svg);
        svgEl('rect', { x: xDe(s.t) - 2, y: YB - s.n * 10, width: 30, height: s.n * 10, rx: 4, fill: forte ? '#F0A673' : '#5E7F99' }, svg);
      });
      svgEl('line', { x1: X0, x2: X1, y1: YB - N.LIMIAR * 10 + 4, y2: YB - N.LIMIAR * 10 + 4, stroke: '#F6F3EC', 'stroke-width': 3, 'stroke-dasharray': '9 7' }, svg);
      texto(svg, X1, YB - N.LIMIAR * 10 - 6, 'limiar', { 'font-size': 22, 'text-anchor': 'end', 'font-weight': 700 });
      svgEl('line', { x1: X0, x2: X1, y1: YB, y2: YB, stroke: '#3A4A57', 'stroke-width': 2 }, svg);
      gL = svgEl('g', {}, svg); linhas = [];
      for (let seg = 5; seg <= 20; seg += 5) texto(svg, xDe(seg * 1000), H - 14, seg + (seg === 20 ? ' segundos' : ''), { 'font-size': 20, 'text-anchor': seg === 20 ? 'end' : 'middle', opacity: 0.75 });
      nomes.forEach((nome, i) => {
        const y = YB + 16 + i * hL;
        svgEl('rect', { x: X0, y: y + hL * 0.12, width: X1 - X0, height: hL * 0.76, fill: '#F6F3EC', opacity: 0.05 }, gL);
        texto(gL, X0 - 14, y + hL * 0.5 + Math.min(20, hL * 0.7) * 0.35, nome, { 'font-size': Math.min(20, hL * 0.7).toFixed(0), 'text-anchor': 'end' });
        linhas.push(y);
      });
      cursor = svgEl('line', { x1: X0, x2: X0, y1: 20, y2: YB + 22 + n * hL, stroke: '#FFE28A', 'stroke-width': 3, opacity: 0 }, svg);
    }
    const mover = t => { const x = xDe(Math.max(0, Math.min(N.DUR, t))); cursor.setAttribute('x1', x); cursor.setAttribute('x2', x); cursor.setAttribute('opacity', 1); };
    return {
      preparar: base,
      aoVivo: mover,
      repetir: function (res, dizer) {
        base(res.map(r => r.nome));
        const fila = [];
        res.forEach((r, i) => { (r.d.t || []).forEach(ms => fila.push({ ms: ms, i: i, ok: true })); (r.d.f || []).forEach(ms => fila.push({ ms: ms, i: i, ok: false })); });
        fila.sort((a, b) => a.ms - b.ms);
        const fortes = salvas.filter(s => s.n >= N.LIMIAR).length * res.length, DURA = 7000;
        let ok = 0, falsos = 0;
        return new Promise(resolve => {
          const t0 = performance.now(); let k = 0, ultimo = 0;
          (function tic() {
            const p = Math.min(1, (performance.now() - t0) / DURA), t = p * N.DUR; mover(t);
            while (k < fila.length && fila[k].ms <= t) {
              const e = fila[k++], y = linhas[e.i];
              if (e.ok) { ok++; svgEl('rect', { x: xDe(e.ms) - 3, y: y + hL * 0.14, width: 6, height: hL * 0.72, rx: 2, fill: '#F6F3EC' }, gL); }
              else { falsos++; svgEl('rect', { x: xDe(e.ms) - 2, y: y + hL * 0.32, width: 4, height: hL * 0.36, fill: '#E0604A' }, gL); }
              if (performance.now() - ultimo > 40) { som(e.ok ? 1200 : 200, 0.05, 0.04); ultimo = performance.now(); }
            }
            if (dizer) dizer('Repetição · disparos certos <b>' + ok + '</b> de ' + fortes + ' · em falso <b>' + falsos + '</b>');
            if (p < 1) return requestAnimationFrame(tic);
            cursor.setAttribute('opacity', 0);
            const pct = fortes ? Math.round(ok / fortes * 100) : 0, porN = ok / res.length;
            resolve({ frase: 'Salvas fortes: a turma disparou em <b>' + pct + ' %</b>. Cada neurónio disparou, em média, <b>' + virg(porN, 1) + '</b> vezes' + (falsos ? '; disparos em falso: <b>' + falsos + '</b>.' : '.'),
              linha: [N.MODOS[o.modo], res.length, virg(porN, 1), pct + ' %', falsos] });
          })();
        });
      }
    };
  };

  /* ================= 4. Reagir e decidir ================= */
  /* Seis tentativas. «Reagir»: tocar mal o círculo acenda. «Decidir»: o círculo
     acende a laranja ou a azul e é preciso carregar no botão da mesma cor. O
     projetor mostra um ponto por aluno (a mediana dos seus tempos). Decidir
     demora mais: o sinal passa por mais estações antes de chegar ao dedo. */
  const R = J.reflexo = { N: 6, FATIA: 3300, DUR: 21000, MODOS: { simples: 'Reagir', escolha: 'Decidir' } };
  /** As tentativas de uma ronda (iguais em todos os aparelhos): [{ t: ms em que o círculo acende, cor: 'l' | 'a' }]. */
  R.tentativas = function (modo, semente) {
    const rnd = sorte(semente), cores = baralhar(['l', 'l', 'l', 'a', 'a', 'a'], rnd);
    return Array.from({ length: R.N }, (_, i) => ({ t: Math.round(600 + i * R.FATIA + 900 + rnd() * 1200), cor: modo === 'escolha' ? cores[i] : 'l' }));
  };
  /** Telemóvel. Devolve uma promessa com { rt: [ms de cada tentativa, 0 se falhou], e: cores erradas, c: toques cedo demais }. */
  R.jogar = function (host, o) {
    const W = 600, H = 640, tent = R.tentativas(o.modo, o.semente), escolha = o.modo === 'escolha', COR = { l: '#F0A673', a: '#5BA4E0' }, CINZA = '#3A4A57';
    host.innerHTML = '<div class="jg-topo"><b class="jg-conta">Prepara-te…</b><div class="jg-tempo"><span></span></div></div><svg class="jg-quadro" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Um círculo que acende"></svg><p class="jg-msg">' +
      (escolha ? 'O círculo acende a <b>laranja</b> ou a <b>azul</b>: carrega no botão da mesma cor, o mais depressa que conseguires.' : 'Quando o círculo <b>acender</b>, toca-lhe o mais depressa que conseguires.') + '</p>';
    const svg = host.querySelector('svg'), conta = host.querySelector('.jg-conta'), barra = host.querySelector('.jg-tempo span');
    svg.style.touchAction = 'none';
    svgEl('rect', { width: W, height: H, rx: 22, fill: '#18222B' }, svg);
    const cy = escolha ? 230 : 300, raio = escolha ? 170 : 220;
    const bola = svgEl('circle', { cx: 300, cy: cy, r: raio, fill: CINZA }, svg);
    const num = texto(svg, 300, cy + 26, 'espera…', { 'font-size': 54, 'text-anchor': 'middle', 'font-weight': 700 });
    const sub = texto(svg, 300, cy + 74, '', { 'font-size': 26, 'text-anchor': 'middle' });
    const botoes = {};
    if (escolha) [['l', 20, 'LARANJA'], ['a', 310, 'AZUL']].forEach(b => {
      const g = svgEl('g', { 'data-c': b[0] }, svg); svgEl('rect', { x: b[1], y: 450, width: 270, height: 170, rx: 26, fill: COR[b[0]] }, g);
      texto(g, b[1] + 135, 548, b[2], { 'font-size': 40, 'text-anchor': 'middle', 'font-weight': 700, fill: '#1E2A33' }); g.style.cursor = 'pointer'; botoes[b[0]] = g;
    });
    if (o.cartaz) return null;
    return new Promise(resolve => {
      const res = { rt: tent.map(() => 0), e: 0, c: 0 };
      let t0 = 0, vivo = false, k = -1, estado = 'pausa', aceso = 0;      // estado: pausa → espera → aceso → feito
      const dizer = (a, b, cor) => { num.textContent = a; sub.textContent = b || ''; if (cor) bola.setAttribute('fill', cor); };
      function toque(c) {
        if (!vivo) return;
        if (estado === 'espera') { estado = 'feito'; res.c++; som(180, 0.16, 0.08); return dizer('Cedo demais!', 'espera que acenda', CINZA); }
        if (estado !== 'aceso') return;
        const ms = Math.round(performance.now() - aceso); estado = 'feito';
        if (escolha && c !== tent[k].cor) { res.e++; som(180, 0.16, 0.08); return dizer('Cor errada', '', CINZA); }
        res.rt[k] = ms; som(990, 0.1, 0.09); vibrar(20); dizer(String(ms), 'milésimos de segundo', CINZA);
      }
      if (escolha) Object.keys(botoes).forEach(c => botoes[c].addEventListener('pointerdown', ev => { ev.preventDefault(); toque(c); }));
      else svg.addEventListener('pointerdown', ev => { ev.preventDefault(); toque('l'); });
      function fim() {
        if (!vivo) return; vivo = false; barra.style.width = '0%';
        const bons = res.rt.filter(x => x > 0);
        dizer(bons.length ? String(Math.round(mediana(bons))) : '–', bons.length ? 'a tua mediana, em milésimos de segundo' : 'sem tentativas válidas', CINZA);
        conta.textContent = bons.length + ' de ' + R.N + ' tentativas válidas';
        host.querySelector('.jg-msg').textContent = 'Agora olha para o ecrã da sala: cada ponto é um de vocês.';
        resolve(res);
      }
      contagem(conta, o.espera, () => {
        vivo = true; t0 = performance.now();
        (function tic() {
          if (!vivo) return;
          const t = performance.now() - t0, resto = o.dur - t;
          barra.style.width = Math.max(0, resto / o.dur * 100) + '%';
          if (resto <= 0) return fim();
          const i = Math.min(R.N - 1, Math.floor(Math.max(0, t - 600) / R.FATIA));
          if (t >= 600 && i !== k && t < 600 + R.N * R.FATIA) { k = i; estado = 'espera'; conta.textContent = 'Tentativa ' + (k + 1) + ' de ' + R.N; dizer('espera…', '', CINZA); }
          if (k >= 0 && estado === 'espera' && t >= tent[k].t) { estado = 'aceso'; aceso = performance.now(); dizer(escolha ? '' : 'JÁ!', '', COR[tent[k].cor]); }
          if (k >= 0 && estado === 'aceso' && t >= tent[k].t + 1300) { estado = 'feito'; dizer('Tarde demais', '', CINZA); }
          requestAnimationFrame(tic);
        })();
      });
    });
  };
  R.valido = d => d && Array.isArray(d.rt);
  R.COLUNAS = ['Ronda', 'O que se pede', 'Alunos', 'Mediana da turma', 'Mais rápido'];
  /** Projetor: um ponto por aluno, numa régua de tempo; uma faixa para «Reagir» e outra para «Decidir». */
  R.painel = function (host, o) {
    const W = 1200, H = 600, X0 = 70, X1 = 1170, MAXMS = 900, xDe = ms => X0 + (X1 - X0) * Math.min(MAXMS, Math.max(0, ms)) / MAXMS, mem = o.memoria;
    const FAIXA = { simples: { y: 215, cor: '#F0A673' }, escolha: { y: 420, cor: '#5BA4E0' } };
    host.innerHTML = '<svg class="jg-painel" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Os tempos da turma: um ponto por aluno"></svg>';
    const svg = host.querySelector('svg'); let gP = null;
    function pontos(modo, lista, animar) {                        // lista: [{ nome, ms }] · devolve uma promessa
      const f = FAIXA[modo], r = Math.max(7, Math.min(15, 150 / Math.sqrt(lista.length || 1))), pilha = {};
      const ordem = lista.slice().sort((a, b) => b.ms - a.ms);
      const por = (p, k) => {
        const col = Math.round(xDe(p.ms) / (r * 1.7)), n = pilha[col] = (pilha[col] || 0) + 1, dy = (n >> 1) * (n % 2 ? -1 : 1) * r * 2.05;
        svgEl('circle', { cx: xDe(p.ms), cy: f.y + dy, r: r, fill: f.cor, stroke: '#18222B', 'stroke-width': 2 }, gP);
        if (animar) som(500 + 700 * (1 - Math.min(MAXMS, p.ms) / MAXMS), 0.06, 0.05);
      };
      const fecho = () => {
        const m = mediana(lista.map(p => p.ms)); if (!isFinite(m)) return;
        svgEl('line', { x1: xDe(m), x2: xDe(m), y1: f.y - 92, y2: f.y + 92, stroke: '#F6F3EC', 'stroke-width': 4, 'stroke-dasharray': '10 7' }, gP);
        texto(gP, xDe(m) + 12, f.y - 72, 'mediana: ' + Math.round(m), { 'font-size': 26, 'font-weight': 700 });
      };
      if (!animar) { ordem.forEach(por); fecho(); return Promise.resolve(); }
      return new Promise(resolve => { let k = 0; (function mais() { if (k < ordem.length) { por(ordem[k], k++); return setTimeout(mais, Math.min(260, 4200 / ordem.length)); } fecho(); resolve(); })(); });
    }
    function base() {
      svg.replaceChildren(); svgEl('rect', { width: W, height: H, rx: 16, fill: '#18222B' }, svg);
      for (let ms = 0; ms <= MAXMS; ms += 100) { svgEl('line', { x1: xDe(ms), x2: xDe(ms), y1: 96, y2: 530, stroke: '#F6F3EC', opacity: ms % 500 ? 0.08 : 0.2, 'stroke-width': 2 }, svg); texto(svg, xDe(ms), 562, String(ms), { 'font-size': 22, 'text-anchor': 'middle' }); }
      texto(svg, (X0 + X1) / 2, 590, 'milésimos de segundo entre o círculo acender e o dedo tocar', { 'font-size': 20, 'text-anchor': 'middle', opacity: 0.8 });
      svgEl('line', { x1: xDe(13), x2: xDe(13), y1: 62, y2: 530, stroke: '#FFE28A', 'stroke-width': 3 }, svg);
      texto(svg, xDe(13) + 10, 56, '13: um som já chegou ao córtex', { 'font-size': 22, fill: '#FFE28A', 'font-weight': 700 });
      Object.keys(FAIXA).forEach(m => texto(svg, X1, FAIXA[m].y - 78, R.MODOS[m], { 'font-size': 30, 'text-anchor': 'end', 'font-weight': 700, fill: FAIXA[m].cor }));
      gP = svgEl('g', {}, svg);
      Object.keys(FAIXA).forEach(m => { if (mem[m] && m !== o.modo) pontos(m, mem[m], false); });
    }
    return {
      preparar: base,
      aoVivo: null,
      repetir: async function (res, dizer) {
        base();
        const lista = res.map(r => ({ nome: r.nome, ms: mediana(r.d.rt.filter(x => x > 0)) })).filter(p => isFinite(p.ms));
        if (dizer) dizer('Um ponto por aluno: a mediana das suas tentativas…');
        await pontos(o.modo, lista, true); mem[o.modo] = lista;
        const m = mediana(lista.map(p => p.ms)), podio = lista.slice().sort((a, b) => a.ms - b.ms).slice(0, 3);
        let frase = 'Mediana da turma a ' + R.MODOS[o.modo].toLowerCase() + ': <b>' + (isFinite(m) ? Math.round(m) : '–') + '</b> milésimos de segundo.';
        if (mem.simples && mem.escolha) { const d = Math.round(mediana(mem.escolha.map(p => p.ms)) - mediana(mem.simples.map(p => p.ms))); frase += d > 0 ? ' Decidir demorou mais <b>' + d + '</b> do que reagir.' : ' Desta vez, decidir não demorou mais do que reagir.'; }
        if (podio.length) frase += ' Mais rápidos: ' + podio.map(p => p.nome + ' (' + Math.round(p.ms) + ')').join(', ') + '.';
        return { frase: frase, linha: [R.MODOS[o.modo], lista.length, isFinite(m) ? Math.round(m) : '–', podio.length ? podio[0].nome + ' · ' + Math.round(podio[0].ms) : '–'] };
      }
    };
  };

  /* ================= 5. Treinar ao espelho ================= */
  /* Levar a bola a oito alvos, com o dedo. Com o espelho ligado, a bola vai para
     o lado contrário ao do dedo. O projetor desenha o tempo de cada alvo: a
     curva de aprendizagem da turma, feita em meio minuto. */
  const T = J.treino = { ALVOS: 8, DUR: 32000, MODOS: { espelho: 'Com espelho', normal: 'Sem espelho' } };
  /** Os alvos de uma ronda (iguais em todos os aparelhos), cada um longe do anterior. */
  T.alvos = function (semente) {
    const rnd = sorte(semente), out = []; let ant = [300, 300];
    while (out.length < T.ALVOS) { const p = [80 + rnd() * 440, 80 + rnd() * 440]; if (Math.hypot(p[0] - ant[0], p[1] - ant[1]) > 230) { out.push(p); ant = p; } }
    return out;
  };
  /** Telemóvel. Devolve uma promessa com { t: [ms que demorou cada alvo alcançado] }. */
  T.jogar = function (host, o) {
    const W = 600, H = 600, alvos = T.alvos(o.semente), espelho = o.modo === 'espelho';
    host.innerHTML = '<div class="jg-topo"><b class="jg-conta">Prepara-te…</b><div class="jg-tempo"><span></span></div></div><svg class="jg-quadro" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Uma bola para levar até ao alvo"></svg><p class="jg-msg">' +
      (espelho ? 'Arrasta o dedo para levar a bola ao alvo. Atenção: está ao <b>espelho</b>. Dedo para a direita, bola para a esquerda.' : 'Arrasta o dedo para levar a bola ao alvo. Desta vez <b>sem espelho</b>.') + '</p>';
    const svg = host.querySelector('svg'), conta = host.querySelector('.jg-conta'), barra = host.querySelector('.jg-tempo span');
    svg.style.touchAction = 'none';
    svgEl('rect', { width: W, height: H, rx: 22, fill: '#18222B' }, svg);
    if (espelho) { svgEl('line', { x1: 300, x2: 300, y1: 14, y2: 586, stroke: '#8FC4E8', 'stroke-width': 3, 'stroke-dasharray': '4 12', opacity: 0.5 }, svg); texto(svg, 300, 40, 'espelho', { 'font-size': 22, 'text-anchor': 'middle', fill: '#8FC4E8' }); }
    const alvo = svgEl('circle', { r: 46, fill: 'none', stroke: '#F6F3EC', 'stroke-width': 8, opacity: 0 }, svg), miolo = svgEl('circle', { r: 10, fill: '#F6F3EC', opacity: 0 }, svg);
    const bola = svgEl('circle', { cx: 300, cy: 300, r: 24, fill: '#F0A673', stroke: '#FFE28A', 'stroke-width': 4 }, svg);
    if (o.cartaz) { alvo.setAttribute('cx', alvos[0][0]); alvo.setAttribute('cy', alvos[0][1]); miolo.setAttribute('cx', alvos[0][0]); miolo.setAttribute('cy', alvos[0][1]); alvo.setAttribute('opacity', 1); miolo.setAttribute('opacity', 1); return null; }
    return new Promise(resolve => {
      const res = { t: [] }; let t0 = 0, vivo = false, k = 0, tAlvo = 0, pos = [300, 300], dedo = null;
      const por = () => { alvo.setAttribute('cx', alvos[k][0]); alvo.setAttribute('cy', alvos[k][1]); miolo.setAttribute('cx', alvos[k][0]); miolo.setAttribute('cy', alvos[k][1]); alvo.setAttribute('opacity', 1); miolo.setAttribute('opacity', 1); conta.textContent = 'Alvo ' + (k + 1) + ' de ' + T.ALVOS; tAlvo = performance.now(); };
      svg.addEventListener('pointerdown', ev => { ev.preventDefault(); dedo = [ev.clientX, ev.clientY]; try { svg.setPointerCapture(ev.pointerId); } catch (e) { /* sem captura */ } });
      svg.addEventListener('pointerup', () => { dedo = null; });
      svg.addEventListener('pointermove', ev => {
        if (!vivo || !dedo) return;
        const f = W / (svg.clientWidth || W) * 1.25, dx = (ev.clientX - dedo[0]) * f, dy = (ev.clientY - dedo[1]) * f; dedo = [ev.clientX, ev.clientY];
        pos = [Math.max(24, Math.min(W - 24, pos[0] + (espelho ? -dx : dx))), Math.max(24, Math.min(H - 24, pos[1] + dy))];
        bola.setAttribute('cx', pos[0].toFixed(1)); bola.setAttribute('cy', pos[1].toFixed(1));
        if (Math.hypot(pos[0] - alvos[k][0], pos[1] - alvos[k][1]) < 44) {
          res.t.push(Math.round(performance.now() - tAlvo)); som(700 + k * 70, 0.12, 0.09); vibrar(20); k++;
          if (k >= T.ALVOS) return fim();
          por();
        }
      });
      function fim() {
        if (!vivo) return; vivo = false; barra.style.width = '0%'; alvo.setAttribute('opacity', 0); miolo.setAttribute('opacity', 0);
        conta.textContent = res.t.length + ' de ' + T.ALVOS + ' alvos';
        host.querySelector('.jg-msg').textContent = 'Agora olha para o ecrã da sala: a curva de aprendizagem da turma.';
        resolve(res);
      }
      contagem(conta, o.espera, () => {
        vivo = true; t0 = performance.now(); por();
        (function tic() { if (!vivo) return; const resto = o.dur - (performance.now() - t0); barra.style.width = Math.max(0, resto / o.dur * 100) + '%'; if (resto <= 0) return fim(); requestAnimationFrame(tic); })();
      });
    });
  };
  T.valido = d => d && Array.isArray(d.t);
  T.COLUNAS = ['Ronda', 'Como', 'Alunos', '1.º alvo (segundos)', 'Último alvo (segundos)'];
  /** Projetor: o tempo de cada alvo, do 1.º ao 8.º. Linhas finas: cada aluno. Linha grossa: a mediana da turma. */
  T.painel = function (host, o) {
    const W = 1200, H = 600, X0 = 120, X1 = 1140, Y0 = 520, Y1 = 60, mem = o.memoria; mem.rondas = mem.rondas || [];
    const CORES = ['#F0A673', '#FFD27A', '#E98B8B', '#C9A0E8'], xDe = k => X0 + (X1 - X0) * k / (T.ALVOS - 1);
    host.innerHTML = '<svg class="jg-painel" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="A curva de aprendizagem da turma"></svg>';
    const svg = host.querySelector('svg'); let teto = 6, gC = null;
    const yDe = s => Y0 - (Y0 - Y1) * Math.min(teto, s) / teto;
    const medianas = res => Array.from({ length: T.ALVOS }, (_, k) => { const v = res.map(r => r.d.t[k]).filter(x => x > 0); return v.length >= Math.max(1, res.length / 2) ? mediana(v) / 1000 : NaN; });
    function base() {
      svg.replaceChildren(); svgEl('rect', { width: W, height: H, rx: 16, fill: '#18222B' }, svg);
      for (let s = 0; s <= teto; s += teto > 8 ? 2 : 1) { svgEl('line', { x1: X0, x2: X1, y1: yDe(s), y2: yDe(s), stroke: '#F6F3EC', opacity: s ? 0.1 : 0.5, 'stroke-width': 2 }, svg); texto(svg, X0 - 16, yDe(s) + 8, String(s), { 'font-size': 24, 'text-anchor': 'end' }); }
      texto(svg, 26, 34, 'segundos para chegar ao alvo', { 'font-size': 22, opacity: 0.85 });
      for (let k = 0; k < T.ALVOS; k++) texto(svg, xDe(k), Y0 + 36, (k + 1) + '.º', { 'font-size': 24, 'text-anchor': 'middle' });
      texto(svg, (X0 + X1) / 2, H - 10, 'alvos, por ordem', { 'font-size': 20, 'text-anchor': 'middle', opacity: 0.8 });
      gC = svgEl('g', {}, svg);
      mem.rondas.forEach(r => curva(r.m, r.cor, 0.5));
      legenda(mem.rondas);
    }
    function curva(m, cor, opac) {
      const pts = m.map((s, k) => isFinite(s) ? [xDe(k), yDe(s)] : null).filter(Boolean); if (!pts.length) return;
      svgEl('polyline', { points: pts.map(p => p[0].toFixed(0) + ',' + p[1].toFixed(0)).join(' '), fill: 'none', stroke: cor, 'stroke-width': 7, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: opac }, gC);
    }
    /** A legenda, em cima à direita: uma linha por ronda, com a sua cor. */
    function legenda(lista) {
      lista.forEach((r, i) => { const y = 34 + i * 30; svgEl('line', { x1: X1 - 44, x2: X1, y1: y - 7, y2: y - 7, stroke: r.cor, 'stroke-width': 7, 'stroke-linecap': 'round' }, gC); texto(gC, X1 - 56, y, r.nome, { 'font-size': 23, 'text-anchor': 'end', fill: r.cor, 'font-weight': 700 }); });
    }
    return {
      preparar: base,
      aoVivo: null,
      repetir: function (res, dizer) {
        const m = medianas(res), vistos = m.filter(isFinite);
        teto = Math.max(4, Math.min(12, Math.ceil(Math.max.apply(null, vistos.concat(mem.rondas.map(r => Math.max.apply(null, r.m.filter(isFinite))), [3])) * 1.2)));
        base();
        res.forEach(r => { const pts = r.d.t.slice(0, T.ALVOS).map((ms, k) => xDe(k).toFixed(0) + ',' + yDe(ms / 1000).toFixed(0)); if (pts.length > 1) svgEl('polyline', { points: pts.join(' '), fill: 'none', stroke: '#8FC4E8', 'stroke-width': 2, opacity: 0.28 }, gC); });
        const nEsp = mem.rondas.filter(r => r.modo === 'espelho').length, cor = o.modo === 'normal' ? '#5BA4E0' : CORES[nEsp % CORES.length];
        const nome = o.modo === 'normal' ? 'sem espelho' : 'espelho, ' + (nEsp + 1) + '.ª vez';
        legenda(mem.rondas.concat([{ cor: cor, nome: nome }]));
        if (dizer) dizer('Linhas finas: cada um de vocês. Linha grossa: a mediana da turma…');
        return new Promise(resolve => {
          let k = 0; const feitos = [];
          (function mais() {
            if (k < T.ALVOS && isFinite(m[k])) {
              feitos.push(m[k]); const g = svgEl('g', {}, gC);
              if (feitos.length > 1) svgEl('line', { x1: xDe(k - 1), y1: yDe(m[k - 1]), x2: xDe(k), y2: yDe(m[k]), stroke: cor, 'stroke-width': 8, 'stroke-linecap': 'round' }, g);
              svgEl('circle', { cx: xDe(k), cy: yDe(m[k]), r: 11, fill: cor }, g);
              if (k === 0 || k === T.ALVOS - 1 || !isFinite(m[k + 1])) texto(g, xDe(k) + (k ? -14 : 14), yDe(m[k]) - 18, virg(m[k], 1), { 'font-size': 30, 'font-weight': 700, 'text-anchor': k ? 'end' : 'start' });
              som(300 + 900 / (1 + m[k]), 0.16, 0.07); k++; return setTimeout(mais, 520);
            }
            if (!feitos.length) return resolve({ frase: 'Poucos alunos chegaram aos alvos: joguem outra vez.', linha: null });
            mem.rondas.push({ m: m, cor: cor, nome: nome, modo: o.modo });
            const a = feitos[0], b = feitos[feitos.length - 1];
            resolve({ frase: 'Mediana da turma (' + nome + '): <b>' + virg(a, 1) + '</b> segundos no 1.º alvo, <b>' + virg(b, 1) + '</b> no ' + feitos.length + '.º.', linha: [nome[0].toUpperCase() + nome.slice(1), res.length, virg(a, 1), virg(b, 1)] });
          })();
        });
      }
    };
  };

  /* ================= 6. Um neurónio que faz contas (perceptrão) ================= */
  /* Um neurónio simplificado: cada entrada vale 0 ou 1 e tem um peso; o neurónio
     soma os pesos das entradas ligadas e dispara (1) se a soma chegar ao limiar.
     Com os mesmos pesos, mudar o limiar muda a operação: limiar 1 faz «OU»,
     limiar 2 faz «E». Um peso negativo trava o neurónio. Cada aluno decide oito
     casos; o projetor mostra, para cada combinação, que parte da turma disparou. */
  const P = J.perceptrao = { DUR: 45000, CASOS: 8, MODOS: { ou: 'Limiar 1', e: 'Limiar 2', nao: 'Um peso negativo' },
    REGRA: { ou: { w: [1, 1], L: 1, nome: '«OU»', porque: 'basta uma das entradas' },
             e: { w: [1, 1], L: 2, nome: '«E»', porque: 'são precisas as duas entradas' },
             nao: { w: [1, -1], L: 1, nome: '«A, mas não B»', porque: 'a entrada B trava o neurónio' } } };
  const sinal = w => (w > 0 ? '+' : '−') + Math.abs(w);
  P.soma = (modo, a, b) => P.REGRA[modo].w[0] * a + P.REGRA[modo].w[1] * b;
  P.saida = (modo, a, b) => (P.soma(modo, a, b) >= P.REGRA[modo].L ? 1 : 0);
  /** Os casos de uma ronda: as quatro combinações de entradas, duas vezes cada, baralhadas. Cada caso é a * 2 + b. */
  P.casos = semente => baralhar([0, 1, 2, 3, 0, 1, 2, 3], sorte(semente));
  /**
   * O desenho do neurónio (usado no telemóvel e no slide): duas entradas, os pesos, o corpo com o limiar e a saída.
   * Devolve { por(a, b), conta(txt, cor), saida(v), A, B, corpo }.
   */
  P.cena = function (svg, modo) {
    const R = P.REGRA[modo], Y = [130, 330], CX = 400, CY = 230;
    svgEl('rect', { width: 600, height: 640, rx: 22, fill: '#18222B' }, svg);
    const ent = Y.map((y, i) => {
      svgEl('line', { x1: 150, y1: y, x2: CX - 80, y2: CY + (i ? 30 : -30), stroke: R.w[i] > 0 ? '#F0A673' : '#5BA4E0', 'stroke-width': 9, 'stroke-linecap': 'round' }, svg);
      const mx = 235, my = (y + CY + (i ? 30 : -30)) / 2 + (i ? 34 : -22);
      texto(svg, mx, my, 'peso ' + sinal(R.w[i]), { 'font-size': 28, 'text-anchor': 'middle', 'font-weight': 700, fill: R.w[i] > 0 ? '#F0A673' : '#5BA4E0' });
      const g = svgEl('g', {}, svg), c = svgEl('circle', { cx: 92, cy: y, r: 62, fill: '#0F171D', stroke: '#8FC4E8', 'stroke-width': 5 }, g);
      const t = texto(g, 92, y + 24, '0', { 'font-size': 70, 'text-anchor': 'middle', 'font-weight': 700 });
      texto(svg, 92, y - 76, 'entrada ' + 'AB'[i], { 'font-size': 24, 'text-anchor': 'middle', opacity: 0.85 });
      return { g: g, c: c, t: t };
    });
    svgEl('line', { x1: CX + 92, y1: CY, x2: 584, y2: CY, stroke: '#5E93BC', 'stroke-width': 12, 'stroke-linecap': 'round' }, svg);
    const corpo = svgEl('circle', { cx: CX, cy: CY, r: 96, fill: '#2E6189', stroke: '#8FC4E8', 'stroke-width': 5 }, svg);
    texto(svg, CX, CY - 28, 'limiar', { 'font-size': 26, 'text-anchor': 'middle' });
    const lim = texto(svg, CX, CY + 44, String(R.L), { 'font-size': 76, 'text-anchor': 'middle', 'font-weight': 700 });
    const conta = texto(svg, 300, 432, '', { 'font-size': 34, 'text-anchor': 'middle', 'font-weight': 700 });
    const sai = texto(svg, 548, CY - 22, '', { 'font-size': 54, 'text-anchor': 'middle', 'font-weight': 700, fill: '#FFE28A' });
    return {
      A: ent[0].g, B: ent[1].g, corpo: corpo, lim: lim,
      por: function (a, b) { [a, b].forEach((v, i) => { ent[i].t.textContent = v; ent[i].c.setAttribute('fill', v ? '#F0A673' : '#0F171D'); ent[i].t.setAttribute('fill', v ? '#1E2A33' : '#F6F3EC'); }); },
      conta: function (txt, cor) { conta.textContent = txt; conta.setAttribute('fill', cor || '#F6F3EC'); },
      saida: function (v) { sai.textContent = v === null ? '' : String(v); corpo.setAttribute('fill', v ? '#C8763A' : '#2E6189'); }
    };
  };
  /** A conta escrita por extenso: «1 − 1 = 0: não chega a 1». */
  P.porExtenso = function (modo, a, b) {
    const R = P.REGRA[modo], s = P.soma(modo, a, b), partes = [a ? sinal(R.w[0]).replace('+', '') : '0', b ? sinal(R.w[1]) : '+0'];
    return partes[0] + ' ' + partes[1][0] + ' ' + partes[1].slice(1) + ' = ' + String(s).replace('-', '−') + (s >= R.L ? ': chega a ' : ': não chega a ') + R.L;
  };
  /** Telemóvel: oito casos. Devolve uma promessa com { r: [[caso, resposta 0 ou 1], …] }. o.cartaz: só o desenho. */
  P.jogar = function (host, o) {
    const casos = P.casos(o.semente || 1);
    host.innerHTML = '<div class="jg-topo"><b class="jg-conta">Prepara-te…</b><div class="jg-tempo"><span></span></div></div><svg class="jg-quadro" viewBox="0 0 600 640" role="img" aria-label="Um neurónio com duas entradas, dois pesos e um limiar"></svg><p class="jg-msg">Soma os pesos das entradas que estão a <b>1</b>. Se a soma chegar ao <b>limiar</b>, o neurónio dispara.</p>';
    const svg = host.querySelector('svg'), conta = host.querySelector('.jg-conta'), barra = host.querySelector('.jg-tempo span'), cena = P.cena(svg, o.modo);
    svg.style.touchAction = 'none';
    const botoes = [['NÃO DISPARA', '0', 20, '#5E7F99'], ['DISPARA', '1', 310, '#F0A673']].map((b, v) => {
      const g = svgEl('g', {}, svg); svgEl('rect', { x: b[2], y: 470, width: 270, height: 150, rx: 26, fill: b[3] }, g);
      texto(g, b[2] + 135, 532, b[0], { 'font-size': 34, 'text-anchor': 'middle', 'font-weight': 700, fill: '#1E2A33' }); texto(g, b[2] + 135, 596, b[1], { 'font-size': 56, 'text-anchor': 'middle', 'font-weight': 700, fill: '#1E2A33' });
      g.style.cursor = 'pointer'; return g;
    });
    cena.por(1, 0);
    if (o.cartaz) return null;
    return new Promise(resolve => {
      const res = { r: [] }; let k = -1, vivo = false, livre = false, t0 = 0, certas = 0;
      function proximo() {
        k++; if (k >= casos.length) return fim();
        cena.por(casos[k] >> 1, casos[k] & 1); cena.conta('a soma chega ao limiar?'); cena.saida(null); conta.textContent = 'Caso ' + (k + 1) + ' de ' + casos.length; livre = true;
      }
      botoes.forEach((g, v) => g.addEventListener('pointerdown', ev => {
        ev.preventDefault(); if (!vivo || !livre) return; livre = false;
        const a = casos[k] >> 1, b = casos[k] & 1, certo = P.saida(o.modo, a, b); res.r.push([casos[k], v]);
        if (v === certo) { certas++; som(990, 0.1, 0.09); } else som(180, 0.16, 0.08);
        vibrar(20); cena.conta(P.porExtenso(o.modo, a, b), v === certo ? '#9BE0A8' : '#FF9C8A'); cena.saida(certo);
        setTimeout(() => { if (vivo) proximo(); }, v === certo ? 1100 : 2000);
      }));
      function fim() {
        if (!vivo) return; vivo = false; livre = false; barra.style.width = '0%';
        conta.textContent = certas + ' de ' + res.r.length + ' certas'; cena.conta('');
        host.querySelector('.jg-msg').textContent = 'Agora olha para o ecrã da sala: o que a turma inteira respondeu.';
        resolve(res);
      }
      contagem(conta, o.espera, () => {
        vivo = true; t0 = performance.now(); proximo();
        (function tic() { if (!vivo) return; const resto = o.dur - (performance.now() - t0); barra.style.width = Math.max(0, resto / o.dur * 100) + '%'; if (resto <= 0) return fim(); requestAnimationFrame(tic); })();
      });
    });
  };
  P.valido = d => d && Array.isArray(d.r);
  P.COLUNAS = ['Ronda', 'Neurónio', 'Alunos', 'Operação', 'Respostas certas'];
  /** Projetor: as quatro combinações de entradas, com a conta, a parte da turma que disparou e a resposta certa. */
  P.painel = function (host, o) {
    const W = 1200, H = 600, R = P.REGRA[o.modo], LIN = [0, 1, 2, 3], yDe = i => 150 + i * 104;
    host.innerHTML = '<svg class="jg-painel" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="A tabela do neurónio: para cada combinação de entradas, que parte da turma disparou"></svg>';
    const svg = host.querySelector('svg'); let barras = [], certos = [], pcts = [], nomeOp = null;
    function base() {
      svg.replaceChildren(); svgEl('rect', { width: W, height: H, rx: 16, fill: '#18222B' }, svg);
      texto(svg, 40, 52, 'Pesos ' + sinal(R.w[0]) + ' e ' + sinal(R.w[1]) + ' · limiar ' + R.L, { 'font-size': 34, 'font-weight': 700, fill: '#FFD27A' });
      nomeOp = texto(svg, W - 40, 52, '', { 'font-size': 34, 'font-weight': 700, 'text-anchor': 'end', fill: '#F0A673' });
      [['A', 80], ['B', 180], ['soma', 330], ['a turma disparou', 720], ['certo', 1140]].forEach(c => texto(svg, c[1], 104, c[0], { 'font-size': 24, 'text-anchor': 'middle', opacity: 0.8 }));
      barras = []; certos = []; pcts = [];
      LIN.forEach(i => {
        const a = i >> 1, b = i & 1, y = yDe(i), s = P.soma(o.modo, a, b);
        [a, b].forEach((v, k) => { svgEl('circle', { cx: 80 + k * 100, cy: y, r: 34, fill: v ? '#F0A673' : '#0F171D', stroke: '#8FC4E8', 'stroke-width': 3 }, svg); texto(svg, 80 + k * 100, y + 13, String(v), { 'font-size': 38, 'text-anchor': 'middle', 'font-weight': 700, fill: v ? '#1E2A33' : '#F6F3EC' }); });
        texto(svg, 330, y + 14, String(s).replace('-', '−'), { 'font-size': 44, 'text-anchor': 'middle', 'font-weight': 700 });
        svgEl('rect', { x: 440, y: y - 26, width: 560, height: 52, rx: 10, fill: '#0F171D' }, svg);
        barras.push(svgEl('rect', { x: 440, y: y - 26, width: 0, height: 52, rx: 10, fill: '#F0A673' }, svg));
        pcts.push(texto(svg, 1010, y + 12, '', { 'font-size': 30, 'font-weight': 700 }));
        const g = svgEl('g', { opacity: 0 }, svg), v = P.saida(o.modo, a, b);
        svgEl('circle', { cx: 1140, cy: y, r: 34, fill: v ? '#C8763A' : '#2E6189', stroke: '#F6F3EC', 'stroke-width': 3 }, g); texto(g, 1140, y + 13, String(v), { 'font-size': 38, 'text-anchor': 'middle', 'font-weight': 700 });
        certos.push(g);
      });
    }
    return {
      preparar: base,
      aoVivo: null,
      repetir: function (res, dizer) {
        base();
        const disp = [0, 0, 0, 0], tot = [0, 0, 0, 0]; let ok = 0, n = 0;
        res.forEach(r => r.d.r.forEach(x => { tot[x[0]]++; disp[x[0]] += x[1]; n++; if (x[1] === P.saida(o.modo, x[0] >> 1, x[0] & 1)) ok++; }));
        if (dizer) dizer('Para cada combinação de entradas: que parte da turma disparou?');
        return new Promise(resolve => {
          let i = 0;
          (function mais() {
            if (i < 4) {
              const p = tot[i] ? disp[i] / tot[i] : 0; barras[i].setAttribute('width', (560 * p).toFixed(0)); pcts[i].textContent = tot[i] ? Math.round(p * 100) + ' %' : '–';
              certos[i].setAttribute('opacity', 1); som(p > 0.5 ? 880 : 330, 0.14, 0.07); i++; return setTimeout(mais, 900);
            }
            nomeOp.textContent = 'operação ' + R.nome; const pct = n ? Math.round(ok / n * 100) : 0;
            resolve({ frase: 'Com estes pesos e limiar ' + R.L + ', o neurónio faz a operação <b>' + R.nome + '</b>: ' + R.porque + '. Respostas certas da turma: <b>' + pct + ' %</b>.', linha: ['Pesos ' + sinal(R.w[0]) + ' e ' + sinal(R.w[1]) + ', limiar ' + R.L, res.length, R.nome, pct + ' %'] });
          })();
        });
      }
    };
  };

  /* ================= 7. A turma é uma rede: reconhecer um algarismo ================= */
  /* Um algarismo de sete segmentos (como num relógio digital). Primeira camada:
     sete neurónios sensores, um por segmento; cada um só vê o seu e dispara se
     ele estiver aceso. Segunda camada: dez neurónios, um por algarismo; cada um
     soma +1 por cada sinal que vem de um segmento seu e −1 por cada sinal que
     vem de um segmento que não é seu, e dispara se a soma chegar ao seu limiar
     (o número de segmentos do algarismo). Só o neurónio do algarismo desenhado
     chega ao limiar. Nenhum neurónio vê o algarismo inteiro. */
  const D = J.rede = {
    SEG: 'abcdefg',
    NOMES: { a: 'cima', b: 'direita, em cima', c: 'direita, em baixo', d: 'baixo', e: 'esquerda, em baixo', f: 'esquerda, em cima', g: 'meio' },
    ALG: ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'],
    // a ordem em que os papéis são dados: um sensor, um algarismo, um sensor… (com poucos alunos há sempre gente nas duas camadas)
    ORDEM: ['sa', 'd0', 'sb', 'd1', 'sc', 'd2', 'sd', 'd3', 'se', 'd4', 'sf', 'd5', 'sg', 'd6', 'd7', 'd8', 'd9']
  };
  D.bits = alg => D.SEG.split('').map(s => (D.ALG[alg].indexOf(s) >= 0 ? 1 : 0));
  D.peso = (alg, k) => (D.ALG[alg].indexOf(D.SEG[k]) >= 0 ? 1 : -1);
  D.soma = (alg, s) => s.reduce((t, v, k) => t + (v ? D.peso(alg, k) : 0), 0);
  D.limiar = alg => D.ALG[alg].length;
  D.dispara = (alg, s) => (D.soma(alg, s) >= D.limiar(alg) ? 1 : 0);
  /** Que algarismo é este desenho? -1 se não for nenhum. */
  D.qual = s => D.ALG.findIndex((_, alg) => D.bits(alg).every((v, k) => v === s[k]));
  /** Distribui os papéis pelos telemóveis: { u: papel }. Os papéis só rodam quando o `turno` muda (botão «Trocar os papéis»). */
  D.distribuir = function (us, turno) { const out = {}; us.forEach((u, i) => { out[u] = D.ORDEM[(i + (turno || 0) * 5) % D.ORDEM.length]; }); return out; };
  /**
   * Um mostrador de sete segmentos dentro de um SVG. Devolve { g, seg: { a: rect, … }, por(bits, corAceso, corApagado), etiqueta(k, txt, cor) }.
   */
  D.sete = function (parent, x, y, k) {
    const g = svgEl('g', { transform: 'translate(' + x + ',' + y + ') scale(' + k + ')' }, parent), seg = {}, rot = {};
    const FORMA = { a: [20, 0, 60, 18], g: [20, 81, 60, 18], d: [20, 162, 60, 18], f: [0, 20, 18, 59], b: [82, 20, 18, 59], e: [0, 101, 18, 59], c: [82, 101, 18, 59] };
    Object.keys(FORMA).forEach(s => { const f = FORMA[s]; seg[s] = svgEl('rect', { x: f[0], y: f[1], width: f[2], height: f[3], rx: 8, fill: '#26333E' }, g); });
    return {
      g: g, seg: seg,
      por: function (bits, aceso, apagado) { D.SEG.split('').forEach((s, i) => seg[s].setAttribute('fill', bits[i] ? (aceso || '#F0A673') : (apagado || '#26333E'))); },
      etiqueta: function (s, txt, cor) {
        const f = FORMA[s]; if (rot[s]) rot[s].remove();
        rot[s] = texto(g, f[0] + f[2] / 2, f[1] + f[3] / 2 + 5.5, txt, { 'font-size': 15, 'text-anchor': 'middle', 'font-weight': 700, fill: cor || '#1E2A33' });
      }
    };
  };
  /**
   * O mapa da rede em ponto pequeno, para o telemóvel: sete sensores à esquerda, dez algarismos à direita,
   * e o neurónio deste aluno em grande, a laranja, com a palavra «TU». Responde à pergunta «onde é que eu estou?».
   *   o.papel o papel do aluno · o.s (passo 2) os sinais que os sensores enviaram
   */
  D.mapa = function (svg, x, y, w, h, o) {
    const g = svgEl('g', { transform: 'translate(' + x + ',' + y + ')' }, svg);
    const sensor = o.papel[0] === 's', quem = o.papel.slice(1), meuS = sensor ? D.SEG.indexOf(quem) : -1, meuA = sensor ? -1 : +quem;
    const xS = w * 0.3, xA = w * 0.7, yS = k => 62 + k * (h - 84) / 6, yA = a => 56 + a * (h - 72) / 9;
    svgEl('rect', { width: w, height: h, rx: 18, fill: '#0F171D' }, g);
    texto(g, xS, 26, '1.ª camada', { 'font-size': 19, 'text-anchor': 'middle', 'font-weight': 700, fill: sensor ? '#FFE28A' : '#8FC4E8' });
    texto(g, xS, 46, 'sensores', { 'font-size': 16, 'text-anchor': 'middle', opacity: 0.8 });
    texto(g, xA, 26, '2.ª camada', { 'font-size': 19, 'text-anchor': 'middle', 'font-weight': 700, fill: sensor ? '#8FC4E8' : '#FFE28A' });
    texto(g, xA, 46, 'algarismos', { 'font-size': 16, 'text-anchor': 'middle', opacity: 0.8 });
    // as ligações: muito ténues, menos as que tocam no neurónio do aluno
    D.SEG.split('').forEach((_, k) => D.ALG.forEach((_, a) => {
      const minha = k === meuS || a === meuA, chegou = o.s ? o.s[k] : 0;
      let cor = '#5E7385', op = minha ? 0.5 : 0.13, sw = minha ? 2 : 1;
      if (o.s && a === meuA && chegou) { cor = D.peso(a, k) > 0 ? '#F0A673' : '#5BA4E0'; op = 0.95; sw = 3; }
      else if (o.s && a === meuA) op = 0.15;
      svgEl('line', { x1: xS + 9, y1: yS(k), x2: xA - 9, y2: yA(a), stroke: cor, 'stroke-width': sw, opacity: op }, g);
    }));
    D.SEG.split('').forEach((_, k) => { if (k !== meuS) svgEl('circle', { cx: xS, cy: yS(k), r: 8, fill: o.s && o.s[k] ? '#F0A673' : '#26333E', stroke: '#8FC4E8', 'stroke-width': 2 }, g); });
    D.ALG.forEach((_, a) => { if (a !== meuA) { svgEl('circle', { cx: xA, cy: yA(a), r: 8, fill: '#26333E', stroke: '#8FC4E8', 'stroke-width': 2 }, g); texto(g, xA + 18, yA(a) + 5, String(a), { 'font-size': 14, opacity: 0.6 }); } });
    // o aluno: um círculo grande, com um halo que pulsa e a palavra «TU» ao lado (do lado de fora da rede)
    const mx = sensor ? xS : xA, my = sensor ? yS(meuS) : yA(meuA), lado = sensor ? -1 : 1;
    const halo = svgEl('circle', { cx: mx, cy: my, r: 22, fill: 'none', stroke: '#FFE28A', 'stroke-width': 3, opacity: 0.8 }, g);
    try { halo.animate([{ r: 16, opacity: 0.9 }, { r: 30, opacity: 0 }], { duration: 1400, iterations: Infinity }); } catch (e) { /* sem animação: o halo fica parado */ }
    svgEl('circle', { cx: mx, cy: my, r: 15, fill: '#F0A673', stroke: '#FFE28A', 'stroke-width': 3 }, g);
    if (!sensor) texto(g, mx, my + 6, String(meuA), { 'font-size': 18, 'text-anchor': 'middle', 'font-weight': 700, fill: '#1E2A33' });
    const tx = mx + lado * 86;
    svgEl('path', { d: 'M' + (tx - lado * 34) + ' ' + my + ' L' + (mx + lado * 24) + ' ' + my, stroke: '#FFE28A', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
    svgEl('path', { d: 'M' + (mx + lado * 22) + ' ' + my + ' l' + (lado * 12) + ' -8 v16 z', fill: '#FFE28A' }, g);
    svgEl('rect', { x: tx - 32, y: my - 22, width: 64, height: 44, rx: 12, fill: '#FFE28A' }, g);
    texto(g, tx, my + 9, 'TU', { 'font-size': 27, 'text-anchor': 'middle', 'font-weight': 700, fill: '#1E2A33' });
    return g;
  };
  /**
   * Telemóvel: o que este neurónio tem de fazer agora. Em cima, o mapa da rede com o lugar do aluno;
   * por baixo, só aquilo que este neurónio «vê»; em baixo, dois botões.
   *   o.papel 'sa'…'sg' (sensor de um segmento) ou 'd0'…'d9' (neurónio de um algarismo)
   *   o.passo 0 (apresentação: cada um procura o seu lugar), 1 (os sensores olham) ou 2 (os algarismos somam)
   *   o.s sinais dos sensores (passo 2) · o.feito resposta já enviada (0 ou 1) ou undefined · o.aoResponder(v)
   */
  D.telefone = function (host, o) {
    const sensor = o.papel[0] === 's', quem = o.papel.slice(1), alg = sensor ? -1 : +quem, meu = sensor ? D.SEG.indexOf(quem) : -1;
    const age = (sensor && o.passo === 1) || (!sensor && o.passo === 2);
    const titulo = sensor ? '1.ª camada · sensor do traço «' + D.NOMES[quem] + '»' : '2.ª camada · neurónio do algarismo ' + alg;
    const s = !sensor && o.passo === 2 ? (o.s || []) : null, soma = s ? D.soma(alg, s) : 0, L = sensor ? 0 : D.limiar(alg);
    let msg;
    if (o.passo === 0) msg = 'Este é o teu lugar na rede. <b>Procura o teu nome no ecrã da sala</b>: está ao lado do mesmo neurónio.';
    else if (sensor) msg = o.passo === 1 ? 'Olha para o algarismo no ecrã da sala. O <b>teu traço</b> (' + D.NOMES[quem] + ') está aceso?' : 'O teu sinal já seguiu para a 2.ª camada. Olha para o ecrã da sala.';
    else msg = o.passo === 1 ? 'Ainda não é a tua vez: primeiro respondem os sensores. Os sinais deles vão chegar-te a seguir.' : 'Chegaram os sinais dos sensores. A <b>barra da soma</b> chega à <b>linha do limiar</b>?';
    host.innerHTML = '<div class="jg-topo"><b class="jg-conta">' + titulo + '</b></div><svg class="jg-quadro" viewBox="0 0 600 770" role="img" aria-label="' + titulo + '"></svg><p class="jg-msg">' + msg + '</p>';
    const svg = host.querySelector('svg'); svg.style.touchAction = 'none';
    svgEl('rect', { width: 600, height: 770, rx: 22, fill: '#18222B' }, svg);
    D.mapa(svg, 16, 14, 568, 230, { papel: o.papel, s: s });
    const m = D.sete(svg, 44, 268, 1.5);
    if (sensor) {
      m.por(D.SEG.split('').map((x, i) => (i === meu ? 1 : 0)), '#F0A673', '#26333E');
      if (o.passo === 1) { try { m.seg[quem].animate([{ opacity: 1 }, { opacity: 0.45 }, { opacity: 1 }], { duration: 1100, iterations: Infinity }); } catch (e) { /* sem animação */ } }
      texto(svg, 400, 330, 'Vigias só', { 'font-size': 30, 'text-anchor': 'middle' }); texto(svg, 400, 372, 'este traço', { 'font-size': 30, 'text-anchor': 'middle' });
      texto(svg, 400, 440, 'aceso → 1', { 'font-size': 30, 'text-anchor': 'middle', 'font-weight': 700, fill: '#F0A673' }); texto(svg, 400, 484, 'apagado → 0', { 'font-size': 30, 'text-anchor': 'middle', 'font-weight': 700, fill: '#8FA9BD' });
    } else {
      D.SEG.split('').forEach((seg, i) => {
        const p = D.peso(alg, i), chegou = s ? s[i] : 1;
        m.seg[seg].setAttribute('fill', !chegou ? '#26333E' : p > 0 ? '#F0A673' : '#5BA4E0');
        if (chegou) m.etiqueta(seg, sinal(p), '#12191F');
      });
      if (!s) {
        texto(svg, 400, 320, 'Os traços do ' + alg, { 'font-size': 27, 'text-anchor': 'middle' }); texto(svg, 400, 356, 'valem +1', { 'font-size': 29, 'text-anchor': 'middle', 'font-weight': 700, fill: '#F0A673' });
        texto(svg, 400, 410, 'Os outros', { 'font-size': 27, 'text-anchor': 'middle' }); texto(svg, 400, 446, 'valem −1', { 'font-size': 29, 'text-anchor': 'middle', 'font-weight': 700, fill: '#5BA4E0' });
        texto(svg, 400, 510, 'Disparas se a soma', { 'font-size': 24, 'text-anchor': 'middle', opacity: 0.85 }); texto(svg, 400, 540, 'chegar a ' + L, { 'font-size': 26, 'text-anchor': 'middle', 'font-weight': 700, fill: '#FFE28A' });
      } else {
        // a conta feita à vista: uma ficha por sinal que chegou, a soma, e uma barra com a linha do limiar
        const fichas = []; s.forEach((v, i) => { if (v) fichas.push(D.peso(alg, i)); }); fichas.sort((a, b) => b - a);
        texto(svg, 236, 292, fichas.length ? 'Sinais que chegaram' : 'Não chegou nenhum sinal', { 'font-size': 23, opacity: 0.85 });
        fichas.forEach((p, i) => {
          const fx = 236 + (i % 4) * 86, fy = 306 + Math.floor(i / 4) * 54;
          svgEl('rect', { x: fx, y: fy, width: 76, height: 44, rx: 12, fill: p > 0 ? '#F0A673' : '#5BA4E0' }, svg);
          texto(svg, fx + 38, fy + 32, sinal(p), { 'font-size': 29, 'text-anchor': 'middle', 'font-weight': 700, fill: '#12191F' });
        });
        texto(svg, 236, 452, 'soma', { 'font-size': 24, opacity: 0.85 });
        texto(svg, 306, 458, String(soma).replace('-', '−'), { 'font-size': 52, 'font-weight': 700, fill: '#FFE28A' });
        const bx = 236, bw = 330, by = 478, passo7 = bw / 7, cheio = Math.max(0, soma) * passo7, lx = bx + L * passo7;
        svgEl('rect', { x: bx, y: by, width: bw, height: 30, rx: 9, fill: '#26333E' }, svg);
        if (cheio > 0) svgEl('rect', { x: bx, y: by, width: cheio, height: 30, rx: 9, fill: '#FFE28A' }, svg);
        svgEl('line', { x1: lx, y1: by - 10, x2: lx, y2: by + 40, stroke: '#FF9C8A', 'stroke-width': 5, 'stroke-linecap': 'round' }, svg);
        texto(svg, Math.min(lx, bx + bw - 50), by + 66, 'limiar ' + L, { 'font-size': 24, 'text-anchor': 'middle', 'font-weight': 700, fill: '#FF9C8A' });
      }
    }
    if (!age) return;
    const nomes = sensor ? ['APAGADO', 'ACESO'] : ['NÃO DISPARO', 'DISPARO'];
    const botoes = nomes.map((n, v) => {
      const g = svgEl('g', {}, svg), x = v ? 310 : 20; const r = svgEl('rect', { x: x, y: 606, width: 270, height: 150, rx: 26, fill: v ? '#F0A673' : '#5E7F99' }, g);
      texto(g, x + 135, 668, n, { 'font-size': 34, 'text-anchor': 'middle', 'font-weight': 700, fill: '#1E2A33' }); texto(g, x + 135, 732, String(v), { 'font-size': 56, 'text-anchor': 'middle', 'font-weight': 700, fill: '#1E2A33' });
      g.style.cursor = 'pointer'; return { g: g, r: r };
    });
    function marcar(v) { botoes.forEach((b, k) => { b.g.setAttribute('opacity', k === v ? 1 : 0.25); b.g.style.pointerEvents = 'none'; }); host.querySelector('.jg-msg').innerHTML = 'Enviaste <b>' + v + '</b>. ' + (sensor ? 'O teu sinal segue para os dez neurónios da 2.ª camada.' : 'Olha para o ecrã da sala: o que respondeu a rede?'); }
    if (o.feito === 0 || o.feito === 1) return marcar(o.feito);
    botoes.forEach((b, v) => b.g.addEventListener('pointerdown', ev => { ev.preventDefault(); som(v ? 990 : 440, 0.1, 0.09); vibrar(20); marcar(v); if (o.aoResponder) o.aoResponder(v); }));
  };
  /**
   * Projetor (e slide): o desenho, os sete sensores, os dez neurónios dos algarismos e a resposta da rede.
   *   painel.desenho(bits, aoClicar)   o que está «à frente» da rede; com aoClicar(k), os segmentos são botões
   *   painel.papeis({ papel: [nomes] }) quem faz de cada neurónio (sem ninguém: «automático»)
   *   painel.sensores(vals | null, erros) e painel.algarismos(vals | null, s, erros): o que cada camada respondeu
   * o.nomes === false: sem a linha de quem faz de cada neurónio (no slide, onde a rede corre sozinha).
   */
  D.painel = function (host, o) {
    const comNomes = !(o && o.nomes === false);
    const W = 1200, H = 560, XS = 500, XD = 900, yS = k => 70 + k * 72, yD = a => 56 + a * 52;
    host.innerHTML = '<svg class="jg-painel" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Uma rede de neurónios que reconhece um algarismo: sete sensores e dez neurónios, um por algarismo"></svg>';
    const svg = host.querySelector('svg');
    svgEl('rect', { width: W, height: H, rx: 16, fill: '#18222B' }, svg);
    texto(svg, 140, 30, 'o que a rede vê', { 'font-size': 24, 'text-anchor': 'middle', opacity: 0.85 });
    const gFios = svgEl('g', {}, svg), mostr = D.sete(svg, 65, 50, 1.5);
    texto(svg, XS, 24, '1.ª camada · sensores', { 'font-size': 23, 'text-anchor': 'middle', fill: '#8FC4E8', 'font-weight': 700 }); texto(svg, XD + 60, 24, '2.ª camada · algarismos', { 'font-size': 23, 'text-anchor': 'middle', fill: '#8FC4E8', 'font-weight': 700 });
    const S = D.SEG.split('').map((s, k) => {
      const y = yS(k);
      // à esquerda de cada sensor, um mostrador pequeno só com o segmento que ele vigia
      D.sete(svg, XS - 86, y - 30, 0.33).por(D.SEG.split('').map(x => (x === s ? 1 : 0)), '#F0A673', '#5E7385');
      const c = svgEl('circle', { cx: XS, cy: y, r: 28, fill: '#0F171D', stroke: '#8FC4E8', 'stroke-width': 4 }, svg);
      const v = texto(svg, XS, y + 12, '', { 'font-size': 34, 'text-anchor': 'middle', 'font-weight': 700 });
      const q = texto(svg, XS - 100, y + 8, '', { 'font-size': 22, 'text-anchor': 'end', 'font-weight': 700, fill: '#FFE28A' });
      return { c: c, v: v, q: q };
    });
    const A = D.ALG.map((_, a) => {
      const y = yD(a), c = svgEl('circle', { cx: XD, cy: y, r: 22, fill: '#0F171D', stroke: '#8FC4E8', 'stroke-width': 4 }, svg);
      texto(svg, XD, y + 10, String(a), { 'font-size': 28, 'text-anchor': 'middle', 'font-weight': 700 });
      const conta = texto(svg, XD + 38, y + (comNomes ? -2 : 8), 'limiar ' + D.limiar(a), { 'font-size': 22, opacity: 0.85 });
      const q = texto(svg, XD + 38, y + 20, '', { 'font-size': 20, 'font-weight': 700, fill: '#FFE28A' });
      return { c: c, conta: conta, q: q };
    });
    texto(svg, 140, 372, 'a rede responde', { 'font-size': 24, 'text-anchor': 'middle', opacity: 0.85 });
    const resp = texto(svg, 140, 492, '', { 'font-size': 124, 'text-anchor': 'middle', 'font-weight': 700, fill: '#FFE28A' });
    const resp2 = texto(svg, 140, 532, '', { 'font-size': 21, 'text-anchor': 'middle' });
    texto(svg, (XS + XD) / 2, 550, 'ligação laranja: +1 · ligação azul: −1', { 'font-size': 21, 'text-anchor': 'middle', opacity: 0.75 });
    const curto = l => (l && l.length ? (l.length > 2 ? l.slice(0, 2).join(', ') + ' +' + (l.length - 2) : l.join(', ')) : '');   // sem ninguém: o computador faz de neurónio, e não se escreve nada
    return {
      desenho: function (bits, aoClicar) {
        mostr.por(bits);
        D.SEG.split('').forEach((s, k) => { const el = mostr.seg[s]; el.style.cursor = aoClicar ? 'pointer' : ''; el.onclick = aoClicar ? ev => { ev.stopPropagation(); aoClicar(k); } : null; if (aoClicar) { el.setAttribute('stroke', '#5E7F99'); el.setAttribute('stroke-width', 1.5); } else el.removeAttribute('stroke'); });
      },
      papeis: function (quem) { if (!comNomes) return; D.SEG.split('').forEach((s, k) => { S[k].q.textContent = curto(quem['s' + s]); }); A.forEach((n, a) => { n.q.textContent = curto(quem['d' + a]); }); },
      sensores: function (vals, erros) {
        gFios.replaceChildren();
        S.forEach((n, k) => {
          const v = vals ? vals[k] : null;
          n.v.textContent = v === null ? '' : String(v); n.v.setAttribute('fill', v ? '#1E2A33' : '#F6F3EC'); n.c.setAttribute('fill', v ? '#F0A673' : '#0F171D');
          n.c.setAttribute('stroke-dasharray', erros && erros[k] ? '7 6' : ''); n.c.setAttribute('stroke', erros && erros[k] ? '#FF9C8A' : '#8FC4E8');
          if (v) A.forEach((_, a) => svgEl('line', { x1: XS + 29, y1: yS(k), x2: XD - 23, y2: yD(a), stroke: D.peso(a, k) > 0 ? '#F0A673' : '#5BA4E0', 'stroke-width': D.peso(a, k) > 0 ? 3 : 2, opacity: D.peso(a, k) > 0 ? 0.65 : 0.5 }, gFios));
        });
      },
      algarismos: function (vals, s, erros) {
        const quais = [];
        A.forEach((n, a) => {
          const v = vals ? vals[a] : null;
          n.conta.textContent = v === null ? 'limiar ' + D.limiar(a) : 'soma ' + String(D.soma(a, s)).replace('-', '−') + ' · limiar ' + D.limiar(a);
          n.c.setAttribute('fill', v ? '#F0A673' : '#0F171D'); n.c.setAttribute('r', v ? 26 : 22);
          n.c.setAttribute('stroke-dasharray', erros && erros[a] ? '7 6' : ''); n.c.setAttribute('stroke', erros && erros[a] ? '#FF9C8A' : '#8FC4E8');
          n.conta.setAttribute('fill', v ? '#FFE28A' : '#F6F3EC'); n.conta.setAttribute('font-weight', v ? 700 : 400);
          if (v) quais.push(a);
        });
        resp.textContent = vals === null ? '' : quais.length === 1 ? String(quais[0]) : quais.length ? quais.join(' ') : '?';
        resp.setAttribute('font-size', quais.length > 2 ? 56 : 124);
        resp2.textContent = vals === null ? '' : quais.length === 1 ? '' : quais.length ? 'dispararam vários' : 'nenhum disparou';
        return quais;
      }
    };
  };

  /* ================= 8. O fundo comum (cooperar ou ficar de fora) ================= */
  /* Um jogo de bens públicos, feito para a Área de Integração (o papel das
     organizações internacionais). Cada telemóvel é um país com 10 moedas e
     decide, em segredo, quantas põe no fundo comum: 0, 5 ou 10. O fundo
     duplica e é dividido por todos, tenham dado ou não. Se todos derem tudo,
     cada um fica com 20; mas quem não dá nada recebe a sua parte na mesma e
     fica com mais do que os que deram. «Com tratado», todos se comprometem a
     dar as 10 moedas e quem der menos paga uma multa de 12: deixa de compensar
     ficar de fora. O projetor mostra quantos países escolheram cada
     opção, o fundo a duplicar e com quanto ficou cada grupo.
     Mostra o mecanismo (porque é que a cooperação precisa de regras); não é
     uma experiência controlada. */
  const FC = J.fundo = { DUR: 15000, MOEDAS: 10, MULTA: 12, OPCOES: [0, 5, 10], MODOS: { livre: 'Sem regras', tratado: 'Com tratado' } };
  /** Com quanto fica um país que deu `d`, quando cada um recebe `parte` do fundo já duplicado (nunca menos de zero). */
  FC.fica = (modo, d, parte) => Math.max(0, FC.MOEDAS - d + parte - (modo === 'tratado' && d < FC.MOEDAS ? FC.MULTA : 0));
  /** Telemóvel: três botões; a escolha pode mudar até o tempo acabar. Devolve uma promessa com { d: 0 | 5 | 10 }. */
  FC.jogar = function (host, o) {
    const W = 600, H = 640, tratado = o.modo === 'tratado';
    host.innerHTML = '<div class="jg-topo"><b class="jg-conta">Prepara-te…</b><div class="jg-tempo"><span></span></div></div><svg class="jg-quadro" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Três botões: não dar nada, dar metade ou dar tudo"></svg><p class="jg-msg">' +
      'És um país e tens <b>10 moedas</b>. O que puseres no fundo comum <b>duplica</b> e é dividido por todos os países.' + (tratado ? ' <b>Tratado:</b> todos prometeram pôr as 10; quem puser menos paga uma multa de ' + FC.MULTA + '.' : '') + '</p>';
    const svg = host.querySelector('svg'), conta = host.querySelector('.jg-conta'), barra = host.querySelector('.jg-tempo span');
    svg.style.touchAction = 'none';
    svgEl('rect', { width: W, height: H, rx: 22, fill: '#18222B' }, svg);
    texto(svg, 300, 62, tratado ? 'Com tratado: menos de 10 dá multa' : 'Sem regras: decides como quiseres', { 'font-size': 30, 'text-anchor': 'middle', 'font-weight': 700, fill: tratado ? '#FFD27A' : '#8FC4E8' });
    const DEF = [['Não dou nada', 'fico com as minhas 10', '#5E7F99'], ['Dou metade', '5 para o fundo, 5 para mim', '#C8A24A'], ['Dou tudo', '10 para o fundo comum', '#F0A673']];
    const botoes = DEF.map((b, i) => {
      const y = 100 + i * 176, g = svgEl('g', {}, svg), r = svgEl('rect', { x: 30, y: y, width: 540, height: 156, rx: 26, fill: b[2], stroke: '#F6F3EC', 'stroke-width': 0 }, g);
      texto(g, 62, y + 70, b[0], { 'font-size': 50, 'font-weight': 700, fill: '#1E2A33' }); texto(g, 62, y + 118, b[1], { 'font-size': 28, fill: '#1E2A33' });
      texto(g, 540, y + 100, String(FC.OPCOES[i]), { 'font-size': 84, 'font-weight': 700, 'text-anchor': 'end', fill: '#1E2A33', opacity: 0.55 });
      g.style.cursor = 'pointer'; return { g: g, r: r };
    });
    if (o.cartaz) return null;
    return new Promise(resolve => {
      let vivo = false, escolha = -1, t0 = 0;
      const pintar = () => botoes.forEach((b, i) => { b.g.setAttribute('opacity', escolha < 0 || i === escolha ? 1 : 0.35); b.r.setAttribute('stroke-width', i === escolha ? 8 : 0); });
      botoes.forEach((b, i) => b.g.addEventListener('pointerdown', ev => { ev.preventDefault(); if (!vivo) return; escolha = i; pintar(); som(660 + i * 160, 0.1, 0.08); vibrar(20); conta.textContent = 'Podes mudar até o tempo acabar'; }));
      function fim() {
        if (!vivo) return; vivo = false; barra.style.width = '0%';
        const d = escolha < 0 ? 0 : FC.OPCOES[escolha];
        if (escolha < 0) { escolha = 0; pintar(); }
        conta.textContent = d ? 'Puseste ' + d + ' moedas no fundo' : 'Não puseste nada no fundo';
        host.querySelector('.jg-msg').textContent = 'Agora olha para o ecrã da sala: o que os outros países fizeram, e com quanto ficaste.';
        resolve({ d: d });
      }
      contagem(conta, o.espera, () => {
        vivo = true; t0 = performance.now(); conta.textContent = 'Quanto pões no fundo comum?';
        (function tic() { if (!vivo) return; const resto = o.dur - (performance.now() - t0); barra.style.width = Math.max(0, resto / o.dur * 100) + '%'; if (resto <= 0) return fim(); requestAnimationFrame(tic); })();
      });
    });
  };
  FC.valido = d => d && typeof d.d === 'number';
  FC.COLUNAS = ['Ronda', 'Regras', 'Países', 'Deram tudo', 'Não deram nada', 'Quem deu tudo ficou com', 'Quem não deu nada ficou com'];
  /** Projetor: quantos países escolheram cada opção, o fundo a duplicar e com quanto ficou cada grupo. */
  FC.painel = function (host, o) {
    const W = 1200, H = 600, COR = ['#5E7F99', '#C8A24A', '#F0A673'], NOME = ['não deu nada', 'deu metade', 'deu tudo'], X0 = 60, LARG = 150, BASE = 430, ALT = 300;
    host.innerHTML = '<svg class="jg-painel" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="O fundo comum: quantos países deram 0, 5 ou 10 moedas, e com quanto ficou cada grupo"></svg>';
    const svg = host.querySelector('svg'); let barras = [], contas = [], linhas = [], lFundo = null, lParte = null, lTodos = null;
    function base() {
      svg.replaceChildren(); svgEl('rect', { width: W, height: H, rx: 16, fill: '#18222B' }, svg);
      texto(svg, 40, 52, o.modo === 'tratado' ? 'Com tratado: quem der menos de 10 paga uma multa de ' + FC.MULTA : 'Sem regras', { 'font-size': 34, 'font-weight': 700, fill: '#FFD27A' });
      texto(svg, X0, 100, 'O que cada país pôs no fundo', { 'font-size': 24, opacity: 0.8 });
      barras = []; contas = []; linhas = [];
      FC.OPCOES.forEach((d, i) => {
        const x = X0 + i * (LARG + 30);
        svgEl('rect', { x: x, y: BASE - ALT, width: LARG, height: ALT, rx: 10, fill: '#0F171D' }, svg);
        barras.push(svgEl('rect', { x: x, y: BASE, width: LARG, height: 0, rx: 10, fill: COR[i] }, svg));
        contas.push(texto(svg, x + LARG / 2, BASE - 14, '', { 'font-size': 44, 'font-weight': 700, 'text-anchor': 'middle' }));
        texto(svg, x + LARG / 2, BASE + 46, String(d), { 'font-size': 46, 'font-weight': 700, 'text-anchor': 'middle', fill: COR[i] });
        texto(svg, x + LARG / 2, BASE + 78, d === 1 ? 'moeda' : 'moedas', { 'font-size': 22, 'text-anchor': 'middle', opacity: 0.8 });
      });
      lFundo = texto(svg, 660, 150, '', { 'font-size': 36, 'font-weight': 700 });
      lParte = texto(svg, 660, 204, '', { 'font-size': 32, fill: '#FFD27A', 'font-weight': 700 });
      FC.OPCOES.forEach((d, i) => linhas.push(texto(svg, 660, 290 + i * 62, '', { 'font-size': 32, fill: COR[i], 'font-weight': 700 })));
      lTodos = texto(svg, 660, 520, '', { 'font-size': 28, opacity: 0.9 });
    }
    return {
      preparar: base,
      aoVivo: null,
      repetir: function (res, dizer) {
        base();
        const n = res.length, c = FC.OPCOES.map(d => res.filter(r => r.d.d === d).length), soma = res.reduce((t, r) => t + r.d.d, 0), parte = n ? 2 * soma / n : 0, maior = Math.max(1, c[0], c[1], c[2]);
        const fica = FC.OPCOES.map(d => FC.fica(o.modo, d, parte));
        if (dizer) dizer('Primeiro: o que cada país decidiu, em segredo.');
        return new Promise(resolve => {
          let passo = 0;
          (function mais() {
            if (passo < 3) {
              const h = ALT * c[passo] / maior; barras[passo].setAttribute('y', BASE - h); barras[passo].setAttribute('height', h); contas[passo].textContent = String(c[passo]); contas[passo].setAttribute('y', Math.min(BASE - 14, BASE - h + 50));
              contas[passo].setAttribute('fill', h > 70 ? '#1E2A33' : '#F6F3EC'); som(440 + passo * 160, 0.14, 0.07); passo++; return setTimeout(mais, 900);
            }
            if (passo === 3) { lFundo.textContent = 'Fundo: ' + soma + ' moedas × 2 = ' + 2 * soma; if (dizer) dizer('O fundo duplica…'); som(880, 0.2, 0.08); passo++; return setTimeout(mais, 1500); }
            if (passo === 4) { lParte.textContent = 'Cada país recebe ' + virg(parte, parte % 1 ? 1 : 0) + ', tenha dado ou não'; if (dizer) dizer('…e é dividido por todos.'); som(990, 0.2, 0.08); passo++; return setTimeout(mais, 1700); }
            if (passo < 8) {
              const i = passo - 5;
              if (c[i]) linhas[i].textContent = 'Quem ' + NOME[i] + ' ficou com ' + virg(fica[i], fica[i] % 1 ? 1 : 0);
              else linhas[i].textContent = '';
              if (c[i]) som(520 + i * 120, 0.14, 0.07);
              passo++; return setTimeout(mais, c[i] ? 1100 : 50);
            }
            lTodos.textContent = 'Se todos tivessem dado tudo: 20 moedas para cada um.';
            const melhor = fica[0] > fica[2] && c[0] && c[2];
            const frase = !soma ? 'Ninguém pôs nada no fundo: cada país ficou com as suas <b>10 moedas</b>. Com cooperação total, seriam 20.'
              : c[2] === n ? 'Todos deram tudo: cada país ficou com <b>20 moedas</b>, o dobro. É o melhor resultado para o grupo.'
              : o.modo === 'tratado' ? 'Com o tratado, quem não cumpriu pagou a multa de ' + FC.MULTA + ': quem deu tudo ficou com <b>' + virg(fica[2], fica[2] % 1 ? 1 : 0) + '</b>, mais do que os outros. Deixou de compensar ficar de fora.'
              : melhor ? 'Quem não deu nada ficou com <b>' + virg(fica[0], fica[0] % 1 ? 1 : 0) + '</b>; quem deu tudo, com <b>' + virg(fica[2], fica[2] % 1 ? 1 : 0) + '</b>. Quem não coopera ganha mais… enquanto houver quem pague.'
              : 'Cada país recebeu <b>' + virg(parte, parte % 1 ? 1 : 0) + '</b> do fundo. Se todos tivessem dado tudo, seriam 20.';
            resolve({ frase: frase, linha: [FC.MODOS[o.modo], n, c[2], c[0], c[2] ? virg(fica[2], fica[2] % 1 ? 1 : 0) : '–', c[0] ? virg(fica[0], fica[0] % 1 ? 1 : 0) : '–'] });
          })();
        });
      }
    };
  };

  /* ================= 9. A Bolsa: de 2006 a 2011 (a crise de 2008) ================= */
  /* Um simulador de bolsa muito simples, feito para as aulas sobre a crise de 2008
     (Área de Integração, 11.º e 12.º anos). Cada jogador começa em 2006 com 1000 €
     e, em seis rondas, decide onde os põe: cinco ativos e o dinheiro que fica no
     bolso. Em cada ronda lê uma pista, mexe na carteira (cada toque compra ou vende
     100 €) e depois vê o que aconteceu: a notícia e quanto subiu ou desceu cada ativo.
       B.sozinho(host)     o jogo completo num só aparelho, dentro de um slide:
                           <div class="bolsa-sim"></div>
       B.telefone(host, o) o telemóvel no jogo ao vivo (respostas/vivo.js)
       B.grafico(host, o)  o gráfico dos cinco ativos (projetor e jogo sozinho)
     O lado do professor no jogo ao vivo está em comum/aovivo.js (secção 3e).
     Os cinco ativos são inventados e as variações são ILUSTRATIVAS: seguem o sentido
     do que aconteceu a ativos parecidos entre 2006 e 2011 (bancos americanos e
     portugueses, exportadores, ouro, seguros contra o incumprimento das hipotecas),
     com números redondos. Os factos estão nas notícias (RONDAS), com as mesmas
     fontes dos slides da crise de 2008. Para mudar uma notícia ou uma variação,
     basta mudar a tabela RONDAS: `v` tem a variação, em %, de cada ativo, pela
     ordem de ATIVOS. */
  const B = J.bolsa = { INICIO: 1000, DUR: 40000 };
  B.ATIVOS = [
    { nome: 'Banco americano', sub: 'Nova Iorque · cheio de pacotes de hipotecas', cor: '#2F6E9E', luz: '#8FC4E8', sigla: 'EUA' },
    { nome: 'Fábrica chinesa', sub: 'China · vende telemóveis ao mundo inteiro', cor: '#A44A16', luz: '#F0A673', sigla: 'CHN' },
    { nome: 'Banco português', sub: 'Lisboa · empresta às famílias e ao Estado', cor: '#3F7A4E', luz: '#9BD3A8', sigla: 'PT' },
    { nome: 'Ouro', sub: 'o refúgio de quem tem medo', cor: '#8A6A0C', luz: '#FFD27A', sigla: 'Au' },
    { nome: 'Aposta contra as casas', sub: 'um seguro · só paga se as hipotecas falharem', cor: '#7A4A8A', luz: '#D7B0E4', sigla: '↓' }
  ];
  B.RONDAS = [
    { ano: '2006', pista: 'Nos Estados Unidos, o preço das casas duplicou em seis anos. Os bancos emprestam a quase toda a gente. Diz-se: «as casas sobem sempre».',
      titulo: '2006: a festa continua', texto: 'Os bancos continuam a lucrar com as hipotecas. Quem apostou contra as casas pagou o prémio do seguro… e não recebeu nada.', v: [20, 15, 10, 10, -20] },
    { ano: '2007', pista: 'Cada vez mais famílias americanas falham a prestação da casa. Há casas à venda que ninguém compra.',
      titulo: '2007: as primeiras falhas', texto: 'Os pacotes de hipotecas começam a perder valor. Os bancos que os compraram, nos Estados Unidos e na Europa, anunciam as primeiras perdas.', v: [-25, 10, -10, 15, 60] },
    { ano: 'Setembro de 2008', pista: 'Corre o rumor de que um dos maiores bancos de Nova Iorque não consegue pagar o que deve.',
      titulo: '15 de setembro de 2008: o Lehman Brothers vai à falência', texto: 'Ninguém sabe que banco cai a seguir. Os bancos deixam de emprestar uns aos outros e as bolsas caem no mundo inteiro, no mesmo dia.', v: [-60, -25, -35, 5, 150] },
    { ano: 'Fim de 2008', pista: 'Sem crédito e com medo, as famílias americanas e europeias compram menos: menos carros, menos telemóveis, menos roupa.',
      titulo: '2009: o comércio mundial encolhe', texto: 'Menos compras, menos encomendas. As fábricas que exportam, da Alemanha à China, param máquinas e despedem. É a pior recessão mundial desde a Segunda Guerra Mundial.', v: [-15, -35, -20, 20, -30] },
    { ano: 'Abril de 2009', pista: 'Os governos salvam bancos com dinheiro público. O G20 reúne-se em Londres e triplica o dinheiro do FMI para emprestar aos países em dificuldade.',
      titulo: '2009 e 2010: os países respondem em conjunto', texto: 'Com os países a agir ao mesmo tempo, a confiança volta aos poucos. As bolsas dos Estados Unidos e da China recuperam. Já ninguém quer o seguro contra as casas.', v: [70, 60, 10, 15, -50] },
    { ano: '2010', pista: 'Para travar a crise, os Estados gastaram muito e ficaram endividados. Os juros que Portugal paga para pedir dinheiro emprestado não param de subir.',
      titulo: '2011: Portugal pede ajuda', texto: 'Portugal deixa de conseguir pedir emprestado a juros que possa pagar. Recebe 78 mil milhões de euros da União Europeia e do FMI, em troca de cortes e reformas: chega a troika.', v: [10, 10, -50, 20, -20] }
  ];
  B.EIXO = ['2006', 'fim de 2006', '2007', 'set. 2008', '2009', '2010', '2011'];
  const NBSP = '\u00A0';
  const euro = x => virg(Math.round(x)) + NBSP + '€';
  const pct = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + NBSP + '%';
  const seta = v => (v > 0 ? '▲' : v < 0 ? '▼' : '■');
  B.euro = euro; B.pct = pct;
  B.total = h => h.reduce((a, b) => a + b, 0);
  /** Quanto vale um toque: 100 € até a carteira chegar aos 1500 €, depois um décimo dela (arredondado às centenas). */
  B.passo = t => (t < 1500 ? 100 : Math.round(t / 1000) * 100);
  B.nova = () => [B.INICIO].concat(B.ATIVOS.map(() => 0));
  /** A carteira depois da ronda k: [dinheiro livre, ativo 1, …, ativo 5], em euros inteiros. */
  B.aplicar = (h, k) => [h[0]].concat(B.ATIVOS.map((a, i) => Math.round(h[i + 1] * (1 + B.RONDAS[k].v[i] / 100))));
  /** Uma carteira enviada por um telemóvel é aceite se tiver o mesmo dinheiro que a carteira de partida. */
  B.valida = (h, total) => Array.isArray(h) && h.length === B.ATIVOS.length + 1 && h.every(x => Number.isInteger(x) && x >= 0) && Math.abs(B.total(h) - total) <= 1;
  /** Quanto valem hoje 100 € postos em cada ativo no início de 2006, depois de k rondas. */
  B.indice = (i, k) => { let x = 100; for (let r = 0; r < k; r++) x *= 1 + B.RONDAS[r].v[i] / 100; return x; };

  function estiloBolsa() {
    if (document.getElementById('bo-css')) return;
    const s = document.createElement('style'); s.id = 'bo-css';
    s.textContent = [
      '.bo{--bo-tinta:#1E2A33;--bo-papel:#fff;--bo-linha:#D9D3C5;--bo-laranja:#A44A16;font-family:Carlito,Calibri,sans-serif;color:var(--bo-tinta);text-align:left;-webkit-tap-highlight-color:transparent}',
      '.bo *{box-sizing:border-box}',
      '.bo-topo{display:flex;align-items:center;gap:12px;margin:0 0 8px}',
      '.bo-ano{font:700 15px Carlito,Calibri,sans-serif;letter-spacing:.06em;text-transform:uppercase;background:var(--bo-tinta);color:#fff;border-radius:99px;padding:4px 12px;white-space:nowrap}',
      '.bo-tempo{flex:1;height:10px;border-radius:5px;background:var(--bo-linha);overflow:hidden}.bo-tempo i{display:block;height:100%;width:100%;background:var(--bo-laranja)}',
      '.bo-seg{font:700 17px Carlito,Calibri,sans-serif;min-width:2ch;text-align:right;font-variant-numeric:tabular-nums}',
      '.bo-pista{margin:0 0 10px;font-size:17px;line-height:1.3;background:#FBEBDD;border-left:5px solid var(--bo-laranja);border-radius:0 10px 10px 0;padding:8px 12px}',
      '.bo-pista b{display:block;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--bo-laranja)}',
      '.bo-total{display:flex;justify-content:space-between;align-items:baseline;gap:10px;background:var(--bo-tinta);color:#fff;border-radius:12px;padding:9px 14px;margin:0 0 8px}',
      '.bo-total span{font-size:14px;opacity:.85}.bo-total b{font:700 25px Caladea,Cambria,Georgia,serif;font-variant-numeric:tabular-nums}.bo-total .bo-livre b{font-size:20px;color:#FFD27A}',
      '.bo-lista{list-style:none;margin:0;padding:0;display:grid;gap:6px}',
      '.bo-lista li{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center;background:var(--bo-papel);border:2px solid var(--bo-linha);border-left:8px solid var(--c);border-radius:12px;padding:6px 8px 6px 10px}',
      '.bo-lista li.tem{border-color:var(--c)}',
      '.bo-sigla{display:grid;place-items:center;width:42px;height:42px;border-radius:10px;background:var(--c);color:#fff;font:700 14px Carlito,Calibri,sans-serif}',
      '.bo-nome{min-width:0}.bo-nome b{display:block;font-size:17px;line-height:1.15}.bo-nome small{display:block;font-size:12.5px;line-height:1.2;opacity:.75}',
      '.bo-var{display:inline-block;font-size:13px;font-weight:700}.bo-var.sobe{color:#2E6B3F}.bo-var.desce{color:#A3261C}',
      '.bo-ctl{display:grid;grid-template-columns:46px minmax(62px,auto) 46px;gap:4px;align-items:center}',
      '.bo-ctl output{text-align:center;font:700 17px Carlito,Calibri,sans-serif;font-variant-numeric:tabular-nums;white-space:nowrap}',
      '.bo-ctl button{width:46px;height:46px;border-radius:12px;border:0;font:700 26px/1 Carlito,Calibri,sans-serif;cursor:pointer;color:#fff;background:var(--bo-tinta);touch-action:manipulation;user-select:none;-webkit-user-select:none}',
      '.bo-ctl button.bo-mais{background:var(--bo-laranja)}.bo-ctl button:disabled{opacity:.25;cursor:default}.bo-ctl button:active:not(:disabled){transform:scale(.93)}',
      '.bo-msg{margin:8px 0 0;font-size:14.5px;line-height:1.3;opacity:.85}.bo-msg b.ok{color:#2E6B3F}',
      '.bo-rev h3{font:700 22px/1.2 Caladea,Cambria,Georgia,serif;margin:0 0 6px}.bo-rev>p{margin:0 0 10px;font-size:16.5px;line-height:1.35}',
      '.bo-rev .bo-lista li{grid-template-columns:auto minmax(0,1fr) auto}.bo-quanto{text-align:right;font-size:14px;line-height:1.2;white-space:nowrap}.bo-quanto b{display:block;font-size:19px}',
      '.bo-quanto b.sobe{color:#2E6B3F}.bo-quanto b.desce{color:#A3261C}',
      '.bo-saldo{margin:8px 0 0;border-radius:12px;padding:10px 14px;color:#fff;display:flex;justify-content:space-between;align-items:baseline;gap:10px;background:#2E6B3F}.bo-saldo.desce{background:#A3261C}.bo-saldo.igual{background:var(--bo-tinta)}',
      '.bo-saldo b{font:700 26px Caladea,Cambria,Georgia,serif}.bo-saldo span{font-size:15px}',
      '.bo-lugar{margin:8px 0 0;text-align:center;font-size:18px}.bo-lugar b{font:700 24px Caladea,Cambria,Georgia,serif;color:var(--bo-laranja)}',
      '.bo-graf{display:block;width:100%;height:auto;border-radius:14px}',
      /* o jogo sozinho, dentro de um slide */
      '.bolsa-sim{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(300px,1fr);gap:18px;align-items:start;max-width:76rem}',
      '.bolsa-sim .bo-esq{display:grid;gap:10px}.bolsa-sim .bo-acoes{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:10px}',
      '.bolsa-sim .bo-ir{font:700 18px Carlito,Calibri,sans-serif;border:0;border-radius:999px;padding:11px 22px;background:#A44A16;color:#fff;cursor:pointer}',
      '.bolsa-sim .bo-ir.sec{background:none;color:#1E2A33;border:2px solid #1E2A33}',
      '.bolsa-sim .bo-fim{background:#fff;border:2px solid #D9D3C5;border-radius:12px;padding:10px 14px;font-size:16.5px;line-height:1.35}.bolsa-sim .bo-fim ul{margin:6px 0 0;padding-left:20px}',
      '@media (max-width:900px){.bolsa-sim{grid-template-columns:minmax(0,1fr)}.bolsa-sim .bo-esq{display:contents}.bolsa-sim .bo-dir{order:1}.bolsa-sim .bo-acoes{order:2;margin-top:0}.bolsa-sim .bo-g{order:3}}',
      '@media (max-width:700px){.bolsa-sim{padding-right:50px}}',                 /* a barra de ferramentas da aula fica à direita */
      '@media (max-width:480px){.bo-sigla{display:none}.bo-lista li,.bo-rev .bo-lista li{grid-template-columns:minmax(0,1fr) auto}.bo-ctl{grid-template-columns:44px minmax(56px,auto) 44px}.bo-ctl button{width:44px;height:44px}.bo-nome small{font-size:12px}}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /** A carteira: uma linha por ativo, com «−» e «+». o = { ronda, h, parado, aoMudar(h) }. Devolve { h(), parar() }. */
  B.mesa = function (host, o) {
    estiloBolsa();
    const k = o.ronda, R = B.RONDAS[k], h = o.h.slice(), tot = B.total(h), passo = B.passo(tot);
    let parado = !!o.parado;
    host.innerHTML = '<div class="bo">' + (o.topo || '') +
      '<p class="bo-pista"><b>' + R.ano + ' · o que se ouve dizer</b>' + R.pista + '</p>' +
      '<div class="bo-total"><span>A tua carteira<br><b class="bo-t"></b></span><span class="bo-livre">Dinheiro livre<br><b class="bo-l"></b></span></div>' +
      '<ul class="bo-lista">' + B.ATIVOS.map((a, i) => {
        const v = k > 0 ? B.RONDAS[k - 1].v[i] : null;
        return '<li style="--c:' + a.cor + '"><span class="bo-sigla">' + a.sigla + '</span><div class="bo-nome"><b>' + a.nome + '</b>' +
          (v == null ? '<small>' + a.sub + '</small>' : '<span class="bo-var ' + (v > 0 ? 'sobe' : v < 0 ? 'desce' : '') + '">' + seta(v) + ' ' + pct(v) + ' na última ronda</span>') + '</div>' +
          '<div class="bo-ctl"><button type="button" class="bo-menos" aria-label="Vender ' + euro(passo) + ' de ' + a.nome + '">−</button><output></output><button type="button" class="bo-mais" aria-label="Comprar ' + euro(passo) + ' de ' + a.nome + '">+</button></div></li>';
      }).join('') + '</ul><p class="bo-msg">Cada toque em <b>+</b> compra ' + euro(passo) + ' e em <b>−</b> vende ' + euro(passo) + '. O dinheiro livre não sobe nem desce.</p></div>';
    const linhas = Array.from(host.querySelectorAll('.bo-lista li'));
    function pintar() {
      if (!host.querySelector('.bo-t')) return;
      host.querySelector('.bo-t').textContent = euro(tot); host.querySelector('.bo-l').textContent = euro(h[0]);
      linhas.forEach((li, i) => {
        li.classList.toggle('tem', h[i + 1] > 0);
        li.querySelector('output').textContent = euro(h[i + 1]);
        li.querySelector('.bo-menos').disabled = parado || h[i + 1] <= 0;
        li.querySelector('.bo-mais').disabled = parado || h[0] <= 0;
      });
    }
    linhas.forEach((li, i) => {
      const mexer = (sinal) => (ev) => {
        ev.preventDefault(); if (parado) return;
        const q = sinal > 0 ? Math.min(passo, h[0]) : Math.min(passo, h[i + 1]);
        if (q <= 0) return;
        h[0] -= sinal * q; h[i + 1] += sinal * q;
        som(sinal > 0 ? 740 : 520, 0.07, 0.06); vibrar(12); pintar();
        if (o.aoMudar) o.aoMudar(h.slice());
      };
      li.querySelector('.bo-mais').addEventListener('click', mexer(1));
      li.querySelector('.bo-menos').addEventListener('click', mexer(-1));
    });
    pintar();
    return { h: () => h.slice(), parar: () => { parado = true; pintar(); }, msg: html => { const m = host.querySelector('.bo-msg'); if (m) m.innerHTML = html; } };
  };

  /** O que aconteceu numa ronda. o = { ronda, antes, depois, lugar, n, fim } */
  B.resultado = function (host, o) {
    estiloBolsa();
    const R = B.RONDAS[o.ronda], a = B.total(o.antes), d = B.total(o.depois), dif = d - a;
    host.innerHTML = '<div class="bo bo-rev">' + (o.topo || '') + '<h3>' + R.titulo + '</h3><p>' + R.texto + '</p>' +
      '<ul class="bo-lista">' + B.ATIVOS.map((at, i) => {
        const v = R.v[i], tinha = o.antes[i + 1];
        return '<li style="--c:' + at.cor + '" class="' + (tinha ? 'tem' : '') + '"><span class="bo-sigla">' + at.sigla + '</span><div class="bo-nome"><b>' + at.nome + '</b><small>' +
          (tinha ? 'tinhas ' + euro(tinha) + ' → valem ' + euro(o.depois[i + 1]) : 'não tinhas nada aqui') + '</small></div>' +
          '<div class="bo-quanto"><b class="' + (v > 0 ? 'sobe' : v < 0 ? 'desce' : '') + '">' + seta(v) + ' ' + pct(v) + '</b></div></li>';
      }).join('') + '</ul>' +
      '<div class="bo-saldo ' + (dif < 0 ? 'desce' : dif === 0 ? 'igual' : '') + '"><span>' + (o.fim ? 'Acabaste com' : 'A tua carteira') + '<br>' + (dif === 0 ? 'ficou igual' : (dif > 0 ? 'ganhaste ' : 'perdeste ') + euro(Math.abs(dif))) + '</span><b>' + euro(d) + '</b></div>' +
      (o.lugar ? '<p class="bo-lugar"><b>' + o.lugar + '.º lugar</b>' + (o.n ? ' de ' + o.n : '') + '</p>' : '') + '</div>';
    if (dif > 0) { som(660, 0.1, 0.07); setTimeout(() => som(880, 0.16, 0.07), 110); } else if (dif < 0) som(220, 0.3, 0.07);
  };

  /** O gráfico: quanto valem 100 € postos em cada ativo no início de 2006. Devolve { ate(k, animar) }. */
  B.grafico = function (host, o) {
    o = o || {};
    const W = o.W || 1200, H = o.H || 600, f = o.fonte || 24, mE = f * 2.9, mD = f * 11.2, mT = f * 2.2, mB = f * 2.4, n = B.EIXO.length - 1, MAX = 340;
    const X = j => mE + j * (W - mE - mD) / n, Y = v => H - mB - Math.min(v, MAX) / MAX * (H - mT - mB);
    host.innerHTML = '<svg class="bo-graf jg-painel" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Gráfico: quanto valem hoje 100 euros postos em cada ativo no início de 2006"></svg>';
    const svg = host.querySelector('svg');
    svgEl('rect', { width: W, height: H, rx: 16, fill: '#18222B' }, svg);
    texto(svg, mE, f * 1.35, 'Quanto valem 100 € postos em cada ativo no início de 2006', { 'font-size': f * 0.92, opacity: 0.85 });
    [0, 100, 200, 300].forEach(v => {
      svgEl('line', { x1: mE, x2: W - mD, y1: Y(v), y2: Y(v), stroke: '#F6F3EC', 'stroke-width': v === 100 ? 2 : 1, 'stroke-dasharray': v === 100 ? '8 6' : '', opacity: v === 100 ? 0.6 : 0.18 }, svg);
      texto(svg, mE - 10, Y(v) + f * 0.3, v + ' €', { 'font-size': f * 0.75, 'text-anchor': 'end', opacity: 0.75 });
    });
    const eixo = B.EIXO.map((t, j) => texto(svg, X(j), H - mB + f * 1.3, t, { 'font-size': f * 0.75, 'text-anchor': 'middle', opacity: 0.3 }));
    const linhas = B.ATIVOS.map(a => svgEl('polyline', { fill: 'none', stroke: a.luz, 'stroke-width': Math.max(3, f / 5), 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg));
    const pontos = B.ATIVOS.map(a => svgEl('circle', { r: f / 3.4, fill: a.luz }, svg));
    const rotulos = B.ATIVOS.map(a => { const g = svgEl('g', {}, svg); return { g: g, nome: texto(g, 0, 0, a.nome, { 'font-size': f * 0.8, 'font-weight': 700, fill: a.luz }), val: texto(g, 0, f * 0.95, '', { 'font-size': f * 0.78, fill: a.luz }) }; });
    let quadro = 0;
    function desenhar(k, u) {                      // k rondas reveladas; u de 0 a 1 = quanto da última já se vê
      const fim = B.ATIVOS.map((a, i) => { const antes = B.indice(i, Math.max(0, k - 1)), agora = B.indice(i, k); return k ? antes + (agora - antes) * u : agora; });
      const xf = k ? X(k - 1) + (X(k) - X(k - 1)) * u : X(0);
      B.ATIVOS.forEach((a, i) => {
        const pts = []; for (let j = 0; j < k; j++) pts.push(X(j).toFixed(1) + ',' + Y(B.indice(i, j)).toFixed(1));
        pts.push(xf.toFixed(1) + ',' + Y(fim[i]).toFixed(1));
        linhas[i].setAttribute('points', pts.join(' ')); pontos[i].setAttribute('cx', xf); pontos[i].setAttribute('cy', Y(fim[i]));
      });
      eixo.forEach((t, j) => t.setAttribute('opacity', j <= k ? 0.9 : 0.3));
      // os rótulos, à direita do último ponto, sem ficarem uns em cima dos outros
      const ordem = B.ATIVOS.map((a, i) => ({ i: i, y: Y(fim[i]) })).sort((p, q) => p.y - q.y), alto = f * 2.15;
      ordem.forEach((p, j) => { if (j && p.y < ordem[j - 1].y + alto) p.y = ordem[j - 1].y + alto; });
      const baixo = H - mB - f * 0.2; let sobra = ordem.length ? ordem[ordem.length - 1].y + f - baixo : 0;
      if (sobra > 0) for (let j = ordem.length - 1; j >= 0; j--) { ordem[j].y -= sobra; if (j && ordem[j].y >= ordem[j - 1].y + alto) break; }
      ordem.forEach(p => {
        const r = rotulos[p.i], v = k ? B.RONDAS[k - 1].v[p.i] : 0;
        r.g.setAttribute('transform', 'translate(' + (W - mD + f * 0.6) + ',' + (p.y - f * 0.1).toFixed(1) + ')');
        r.val.textContent = euro(fim[p.i]) + (k && u >= 1 ? '   ' + seta(v) + ' ' + pct(v) : '');
      });
    }
    desenhar(0, 1);
    return {
      ate: function (k, animar) {
        const meu = ++quadro;
        if (!animar || !k) { desenhar(k, 1); return Promise.resolve(); }
        return new Promise(resolve => {
          const t0 = performance.now(), dur = 1600;
          (function tic() {
            if (meu !== quadro) return resolve();
            const u = Math.min(1, (performance.now() - t0) / dur);
            desenhar(k, 1 - Math.pow(1 - u, 3));
            if (u < 1) requestAnimationFrame(tic); else resolve();
          })();
        });
      }
    };
  };

  /** Com quanto ficava quem pusesse os 1000 € num só sítio e não mexesse mais. */
  B.parados = () => [{ nome: 'dinheiro livre', v: B.INICIO }].concat(B.ATIVOS.map((a, i) => ({ nome: a.nome.toLowerCase(), v: Math.round(B.indice(i, B.RONDAS.length) * B.INICIO / 100) })));
  B.moral = function () {
    const p = B.parados().sort((a, b) => b.v - a.v);
    return 'Quem pusesse os 1000 € num só sítio em 2006 e não mexesse mais acabava com: ' + p.map(x => x.nome + ' <b>' + euro(x.v) + '</b>').join(' · ') + '.';
  };

  /**
   * Telemóvel, no jogo ao vivo. o = { e: estado da sala, u: este telemóvel, agora(): hora do servidor,
   *   guardada: a carteira que este telemóvel já tinha escolhido nesta ronda, enviar(h): promessa }
   */
  let relogioBolsa = null;
  B.telefone = function (host, o) {
    clearInterval(relogioBolsa);
    const e = o.e, k = e.ronda, minha = (e.cart || {})[o.u];
    const topo = (extra) => '<div class="bo-topo"><span class="bo-ano">Ronda ' + (k + 1) + ' de ' + B.RONDAS.length + '</span>' + (extra || '') + '</div>';
    if (!minha) { estiloBolsa(); host.innerHTML = '<div class="vv-centro"><div class="vv-bola"></div><h2>A Bolsa já abriu</h2><p>Entras na próxima ronda, com 1000 €. Olha para o ecrã da sala.</p></div>'; return; }
    if (e.passo !== 'decidir') {
      const antes = (e.antes || {})[o.u] || minha;
      return B.resultado(host, { ronda: k, antes: antes, depois: minha, lugar: (e.lugar || {})[o.u], n: e.n, fim: e.passo === 'fim', topo: topo() });
    }
    const partida = B.valida(o.guardada, B.total(minha)) ? o.guardada : minha;
    let fila = null, ultimo = null, aEnviar = false, fechada = false;
    const mesa = B.mesa(host, { ronda: k, h: partida, topo: topo('<span class="bo-tempo"><i></i></span><span class="bo-seg"></span>'), aoMudar: h => { ultimo = h; clearTimeout(fila); fila = setTimeout(mandar, 700); mesa.msg('A guardar…'); } });
    const barra = host.querySelector('.bo-tempo i'), seg = host.querySelector('.bo-seg');
    async function mandar() {
      if (aEnviar || !ultimo) return;
      aEnviar = true; const h = ultimo; ultimo = null;
      try { await o.enviar(h); if (!ultimo) mesa.msg(fechada ? '<b class="ok">Ronda fechada.</b> Olha para o ecrã da sala.' : '<b class="ok">Carteira guardada.</b> Podes mudar até o tempo acabar.'); }
      catch (err) { if (!ultimo) ultimo = h; if (!fechada) mesa.msg('Sem ligação: a tentar outra vez…'); }
      aEnviar = false; if (ultimo && !fechada) fila = setTimeout(mandar, 900);
    }
    let tique = null;
    relogioBolsa = setInterval(() => {
      if (!barra.isConnected) return clearInterval(relogioBolsa);          // o ecrã já mudou
      const resto = e.fim - o.agora(), sg = Math.max(0, Math.ceil(resto / 1000));
      seg.textContent = sg; barra.style.width = Math.max(0, Math.min(100, resto / e.dur * 100)) + '%';
      if (sg !== tique && sg >= 1 && sg <= 5 && resto <= e.dur) { tique = sg; som(880, 0.05, 0.05); }
      if (resto <= 0) {
        clearInterval(relogioBolsa); fechada = true; mesa.parar(); clearTimeout(fila);
        mesa.msg('<b class="ok">Ronda fechada.</b> Olha para o ecrã da sala: o que aconteceu?');
        if (ultimo) mandar();
      }
    }, 200);
  };

  /** O jogo completo num só aparelho (dentro de um slide, ou para quem não tem ligação). */
  B.sozinho = function (host) {
    estiloBolsa();
    host.classList.add('bo');
    host.innerHTML = '<div class="bo-esq"><div class="bo-g"></div><div class="bo-acoes"></div></div><div class="bo-dir"></div>';
    const graf = B.grafico(host.querySelector('.bo-g'), { W: 720, H: 430, fonte: 21 }), dir = host.querySelector('.bo-dir'), acoes = host.querySelector('.bo-acoes');
    let k = 0, h = B.nova(), mesa = null;
    const topo = () => '<div class="bo-topo"><span class="bo-ano">Ronda ' + (k + 1) + ' de ' + B.RONDAS.length + '</span></div>';
    const botao = (txt, f, sec) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'bo-ir' + (sec ? ' sec' : ''); b.textContent = txt; b.addEventListener('click', f); acoes.appendChild(b); return b; };
    function decidir() {
      graf.ate(k, false); acoes.replaceChildren();
      mesa = B.mesa(dir, { ronda: k, h: h, topo: topo() });
      botao('Fechar a ronda: o que aconteceu?', revelar);
    }
    function revelar() {
      const antes = mesa.h(); h = B.aplicar(antes, k);
      const ultima = k === B.RONDAS.length - 1;
      B.resultado(dir, { ronda: k, antes: antes, depois: h, fim: ultima, topo: topo() });
      acoes.replaceChildren(); graf.ate(k + 1, true);
      if (!ultima) botao('Ronda seguinte →', () => { k++; decidir(); });
      else {
        const p = document.createElement('div'); p.className = 'bo-fim';
        p.innerHTML = 'Começaste com ' + euro(B.INICIO) + ' e acabaste com <b>' + euro(B.total(h)) + '</b>. ' + B.moral();
        acoes.appendChild(p);
        botao('Jogar outra vez', () => { k = 0; h = B.nova(); decidir(); }, true);
      }
    }
    decidir();
  };
  /* ================= 10. Treina o teu cão (condicionamento operante e clássico) ================= */
  /* Uma corrida: cada telemóvel tem um cão, e ganha quem o ensinar primeiro.
     «Senta!» (operante): o cão faz coisas ao acaso (senta-se, deita-se, ladra,
       salta, anda à roda). O biscoito torna mais provável o que o cão está a
       fazer nesse instante, seja o que for. Aprende quando se senta em 90 % das
       vezes. Quem carrega sem olhar ensina-o a ladrar.
     «A campainha» (clássico, o cão de Pavlov): tocar quando o cão está atento e dar
       logo a comida. Cada par fortalece a ligação; a campainha sem comida
       enfraquece-a. No fim há uma prova: só a campainha, e o cão saliva.
     As frações foram afinadas com milhares de partidas simuladas: quem olha e
     acerta aprende em perto de 20 segundos; quem carrega à toa quase nunca ganha.
     As contas são um modelo simples: cada biscoito (ou cada par) aproxima a
     probabilidade de 1 numa fração fixa, maior quanto mais depressa se reage.
     A mesma semente dá a mesma sorte a todos os cães. Os textos, os tempos e as
     frações estão aqui em cima; o desenho do cão está em `desenhoCao`. */
  const CAO = J.cao = {
    DUR: 60000, CORRIDA: true, MODOS: { campainha: 'A campainha', senta: 'Senta!' },
    META: 0.9,                                             // a partir daqui, o cão aprendeu
    GANHO: [[550, 0.30], [950, 0.23], [9999, 0.16]],       // [milésimos de segundo até reagir, fração que o cão aprende]
    FAZ: 1300, PAUSA: 350, COME: 650,                      // «Senta!»: quanto dura cada comportamento, a pausa de pé e o biscoito
    PERDE: 0.4, DISTRAI: 1300,                             // «Senta!»: um biscoito errado tira esta fração a «sentar-se», e demora isto a passar
    ABRE: [0, 1, 0, 0, 1, 0, 1, 0],                        // «Senta!»: os primeiros comportamentos são iguais para todos (1 = senta-se, 0 = outro), para ninguém ganhar por sorte
    ATENTO: 1700, JANELA: 1200                             // «A campainha»: quanto tempo olha para ti, e até quando a comida ainda conta
  };
  const FAZERES = { senta: 'sentar-se', deita: 'deitar-se', ladra: 'ladrar', salta: 'saltar', roda: 'andar à roda' };
  /** Pelo, orelhas e focinho de cada cão. */
  const PELOS = [['#D9955B', '#A8653A', '#F6DFC4'], ['#8A5F43', '#5C3B28', '#D8B99C'], ['#7C8791', '#4E5962', '#D5DBE0'], ['#EBD5AE', '#C79F63', '#FFF6E3'], ['#FFFFFF', '#6B4A36', '#F7EADB'], ['#4A5058', '#2B3036', '#C9A27E']];
  const TINTA = '#1E2A33', LARANJA = '#A44A16', PAPEL = '#F6F0E4', CHAO = '#DDE6CF', ALPERCE = '#F0A673', CEU = '#DCE8F2';

  /** Um cão de perfil, virado para a direita, com as patas em (0, 0) e perto de 250 de altura. Devolve SVG. */
  function desenhoCao(pose, cor, o) {
    o = o || {};
    const c = PELOS[cor % PELOS.length], risco = 'stroke="' + TINTA + '" stroke-opacity=".28" stroke-width="2.5"';
    const pata = (x, y, inclina) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + (inclina || 0) + ')"><rect x="-10" y="0" width="21" height="' + -y + '" rx="10" fill="' + c[0] + '" ' + risco + '/><ellipse cx="4" cy="' + (-y - 5) + '" rx="15" ry="7" fill="' + c[2] + '" ' + risco + '/></g>';
    const cauda = d => '<g class="cao-cauda"><path d="' + d + '" fill="none" stroke="' + c[1] + '" stroke-width="15" stroke-linecap="round"/></g>';
    const cabeca = (x, y, roda, espelho) => '<g transform="translate(' + x + ' ' + y + ') rotate(' + (roda || 0) + ')' + (espelho ? ' scale(-1 1)' : '') + '">' +
      (o.boca ? '<path d="M18 16Q34 48 58 22Z" fill="#8E2F2A"/><path d="M28 24q14 20 24 2Z" fill="#EE9C96"/>' : '') +
      '<circle r="44" fill="' + c[0] + '" ' + risco + '/><rect x="10" y="-12" width="58" height="' + (o.boca ? 28 : 36) + '" rx="16" fill="' + c[2] + '" ' + risco + '/><ellipse cx="64" cy="-5" rx="10" ry="8" fill="' + TINTA + '"/>' +
      (o.feliz ? '<path d="M6 -14q8 -11 16 0" fill="none" stroke="' + TINTA + '" stroke-width="5" stroke-linecap="round"/>' : '<circle cx="14" cy="-16" r="6.5" fill="' + TINTA + '"/><circle cx="16" cy="-18" r="2.2" fill="#fff"/>') +
      (o.orelhas ? '<path d="M-30 -26L-24 -82Q2 -66 4 -40Z" fill="' + c[1] + '" ' + risco + '/>' : '<path d="M-10 -40Q-54 -36 -44 26Q-18 30 -8 -6Z" fill="' + c[1] + '" ' + risco + '/>') +
      (o.baba ? Array.from({ length: o.baba }, (_, i) => '<path class="cao-gota" style="animation-delay:' + i * 0.18 + 's" d="M' + (28 + i * 14) + ' 28q-8 14 0 19q8 -5 0 -19Z" fill="#5BA4E0"/>').join('') : '') + '</g>';
    const coleira = (x, y, r) => '<rect x="-34" y="-7" width="68" height="14" rx="7" fill="' + LARANJA + '" transform="translate(' + x + ' ' + y + ') rotate(' + r + ')"/>';
    const dePe = (roda, abre) => cauda('M-84 -118q-36 -10 -34 -54') + pata(-68, -80, abre) + pata(56, -80, -abre) + '<path d="M44 -132L66 -186L122 -168L92 -96Z" fill="' + c[0] + '"/><rect x="-94" y="-146" width="188" height="84" rx="40" fill="' + c[0] + '" ' + risco + '/><ellipse cx="0" cy="-78" rx="60" ry="14" fill="' + c[2] + '" opacity=".7"/>' + pata(-44, -72, abre) + pata(78, -72, -abre) + coleira(84, -150, 24) + cabeca(104, -190, roda);
    if (pose === 'senta') return cauda('M-80 -18q-38 6 -52 -20') + '<ellipse cx="6" cy="-94" rx="46" ry="88" transform="rotate(20 6 -94)" fill="' + c[0] + '" ' + risco + '/>' + pata(38, -92) + '<ellipse cx="-34" cy="-44" rx="54" ry="44" fill="' + c[0] + '" ' + risco + '/><ellipse cx="2" cy="-8" rx="28" ry="9" fill="' + c[2] + '" ' + risco + '/>' + pata(58, -88) + coleira(38, -160, 14) + cabeca(50, -200, 0);
    if (pose === 'deita') return cauda('M-104 -24q-34 6 -46 -10') + '<ellipse cx="-10" cy="-38" rx="104" ry="37" fill="' + c[0] + '" ' + risco + '/><circle cx="-66" cy="-33" r="33" fill="' + c[0] + '" ' + risco + '/><rect x="42" y="-21" width="92" height="21" rx="10" fill="' + c[2] + '" ' + risco + '/>' + coleira(72, -62, 50) + cabeca(98, -84, 0, o.espelho);
    if (pose === 'come') return cauda('M-84 -118q-36 -10 -34 -54') + pata(-68, -80, 0) + pata(56, -80, 0) + '<path d="M50 -132L118 -110L112 -56L70 -70Z" fill="' + c[0] + '"/><rect x="-94" y="-146" width="188" height="84" rx="40" fill="' + c[0] + '" ' + risco + '/>' + pata(-44, -72, 0) + pata(78, -72, 0) + coleira(100, -98, 108) + cabeca(126, -68, 34);
    if (pose === 'salta') return '<g transform="translate(0 -48) rotate(-10)">' + dePe(-6, 24) + '</g>';
    return dePe(pose === 'ladra' ? -16 : 0, 0);
  }
  CAO.desenho = desenhoCao;
  const osso = (x, y, s, cor) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ') rotate(-18)" fill="' + (cor || '#FFF6E3') + '"><rect x="-26" y="-8" width="52" height="16"/><circle cx="-28" cy="-9" r="11"/><circle cx="-28" cy="9" r="11"/><circle cx="28" cy="-9" r="11"/><circle cx="28" cy="9" r="11"/></g>';
  const sino = (x, y, s) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M-34 22Q-24 12 -24 -8Q-24 -34 0 -36Q24 -34 24 -8Q24 12 34 22Z" fill="#F3CE6B" stroke="' + LARANJA + '" stroke-width="4" stroke-linejoin="round"/><circle cy="29" r="8" fill="' + LARANJA + '"/></g>';
  const taca = (x, y, s) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M-34 -14Q-22 -34 -6 -22Q6 -38 18 -22Q32 -28 36 -14Z" fill="#7A4B32"/><path d="M-46 -14H46L36 22H-36Z" fill="#2F6E9E"/></g>';

  /** Telemóvel. Devolve uma promessa com { fim: 1, p: 0 a 100, ms: tempo até aprender (0 se não aprendeu), c: cor do pelo, b: prémios certos, e: enganos }. */
  CAO.jogar = function (host, o) {
    const W = 600, H = 640, senta = o.modo === 'senta', rnd = sorte(o.semente), sortes = Array.from({ length: 300 }, rnd);
    const outros = baralhar(['deita', 'ladra', 'salta', 'roda'], rnd), abre = CAO.ABRE.map((s, i) => s ? 'senta' : outros[i % 4]);
    let pelo = 0; try { pelo = o.cartaz ? 0 : +(localStorage.getItem('esmp-cao') || Math.floor(Math.random() * PELOS.length)) % PELOS.length || 0; } catch (e) { /* sem armazenamento */ }
    host.innerHTML = '<style>.cao-cauda{transform-box:fill-box;transform-origin:100% 100%;animation:caoCauda .5s ease-in-out infinite alternate}.cao-gota{animation:caoGota .8s ease-in infinite}@keyframes caoCauda{to{transform:rotate(-14deg)}}@keyframes caoGota{to{transform:translateY(34px);opacity:0}}@media (prefers-reduced-motion:reduce){.cao-cauda,.cao-gota{animation:none}}</style>' +
      '<div class="jg-topo"><b class="jg-conta">Prepara-te…</b><div class="jg-tempo"><span></span></div></div><svg class="jg-quadro" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="O teu cão"></svg><p class="jg-msg">' +
      (senta ? 'Dá o biscoito <b>só quando ele se senta</b>, e depressa. <b>Toca no cão</b> para lhe mudares a cor.' : 'Quando ele <b>olhar para ti</b>, toca a campainha e dá <b>logo</b> a comida. <b>Toca no cão</b> para lhe mudares a cor.') + '</p>';
    const svg = host.querySelector('svg'), conta = host.querySelector('.jg-conta'), barra = host.querySelector('.jg-tempo span');
    svg.style.touchAction = 'none';
    svgEl('rect', { width: W, height: H, rx: 22, fill: PAPEL }, svg);
    svgEl('path', { d: 'M0 372H600V618a22 22 0 0 1 -22 22H22a22 22 0 0 1 -22 -22Z', fill: CHAO }, svg);
    // o que o cão já aprendeu: uma barra com a meta
    const nomeBarra = texto(svg, 28, 40, senta ? 'Senta-se' : 'A campainha quer dizer comida', { 'font-size': 25, 'font-weight': 700, fill: TINTA });
    const valor = texto(svg, 572, 40, '', { 'font-size': 27, 'font-weight': 700, 'text-anchor': 'end', fill: LARANJA });
    svgEl('rect', { x: 28, y: 52, width: 544, height: 24, rx: 12, fill: '#fff' }, svg);
    const cheio = svgEl('rect', { x: 28, y: 52, width: 0, height: 24, rx: 12, fill: ALPERCE }, svg);
    cheio.style.transition = 'width .35s';
    svgEl('line', { x1: 28 + 544 * CAO.META, x2: 28 + 544 * CAO.META, y1: 45, y2: 83, stroke: TINTA, 'stroke-width': 4 }, svg);
    const fala = texto(svg, 300, 122, '', { 'font-size': 27, 'font-weight': 700, 'text-anchor': 'middle', fill: TINTA });
    const gExtra = svgEl('g', {}, svg), gCao = svgEl('g', { style: 'cursor:pointer' }, svg);
    let pose = '', vista = {};
    /** Desenha o cão; `x` são as opções do desenho (boca, orelhas, baba…) e `fora` o que está à volta dele. */
    function por(p, x, fora) {
      pose = p; vista = { x: x, fora: fora };
      gCao.setAttribute('transform', 'translate(' + (senta ? 280 : 210) + ' 436) scale(1.06)' + (x && x.vira ? ' scale(-1 1)' : ''));
      gCao.innerHTML = desenhoCao(p, pelo, x); gExtra.innerHTML = (senta ? '' : taca(478, 408, 1.1)) + (fora || '');
    }
    const rotulo = (x, y, s, t, cor) => '<text x="' + x + '" y="' + y + '" font-family="Carlito, Calibri, sans-serif" font-size="' + t + '" font-weight="700" text-anchor="middle" fill="' + (cor || TINTA) + '">' + s + '</text>';
    const botoes = {};
    (senta ? [['premio', 24, 552, 'DAR O BISCOITO', osso(110, 545, 1.15), 345]] : [['sino', 20, 272, 'CAMPAINHA', sino(156, 512, 1), 156], ['premio', 308, 272, 'COMIDA', taca(444, 522, 1), 444]]).forEach(b => {
      const g = svgEl('g', { 'data-b': b[0], style: 'cursor:pointer' }, svg);
      g.innerHTML = '<rect x="' + b[1] + '" y="462" width="' + b[2] + '" height="160" rx="28" fill="' + (b[0] === 'sino' ? CEU : ALPERCE) + '" stroke="' + TINTA + '" stroke-width="3"/>' + b[4] + rotulo(b[5], senta ? 556 : 598, b[3], senta ? 42 : 34);
      botoes[b[0]] = g;
    });
    const aprendido = v => { cheio.setAttribute('width', (544 * Math.min(1, v)).toFixed(0)); valor.textContent = Math.round(v * 100) + ' %'; };
    aprendido(senta ? 0.2 : 0);
    if (o.cartaz) { por('senta', { orelhas: !senta, feliz: senta }, ''); fala.textContent = senta ? 'Sentou-se: biscoito, já!' : 'Está a olhar para ti!'; host.style.lineHeight = 0; return null; }
    por('pe');
    gCao.addEventListener('pointerdown', ev => { ev.preventDefault(); pelo = (pelo + 1) % PELOS.length; try { localStorage.setItem('esmp-cao', pelo); } catch (e) { /* sem armazenamento */ } por(pose, vista.x, vista.fora); });
    return new Promise(resolve => {
      const res = { fim: 0, p: 0, ms: 0, c: pelo, b: 0, e: 0 };
      let vivo = false, t0 = 0, fase = '', desde = 0, ate = 0, k = 0, marco = 0, vira = 0;
      const agora = () => performance.now(), ganho = ms => CAO.GANHO.find(g => ms <= g[0])[1];
      const dizer = (s, cor) => { fala.textContent = s; fala.setAttribute('fill', cor || TINTA); };
      const passar = (f, dur) => { fase = f; desde = agora(); ate = desde + dur; };
      /** Atualiza a barra e, a cada quarto do caminho, avisa o projetor (poucas mensagens: a sala é partilhada). */
      function avancar(v, de) {
        aprendido(v); res.p = Math.round(Math.max(0, Math.min(1, (v - de) / (CAO.META - de))) * 100); res.c = pelo;
        const q = Math.floor(res.p / 25);
        if (q > marco && q < 4) { marco = q; if (o.aoProgredir) o.aoProgredir(Object.assign({}, res)); }
      }
      function fim(aprendeu) {
        if (!vivo) return; vivo = false; barra.style.width = '0%';
        res.fim = 1; res.c = pelo; if (aprendeu) { res.p = 100; res.ms = Math.round(agora() - t0); } else res.p = Math.min(99, res.p);
        por('senta', { feliz: aprendeu, boca: aprendeu && senta, baba: aprendeu && !senta ? 4 : 0 }, '');
        dizer(aprendeu ? 'Aprendeu em ' + virg(res.ms / 1000, 1) + ' segundos!' : 'Acabou o tempo', LARANJA); conta.textContent = aprendeu ? 'O teu cão aprendeu!' : 'Quase…';
        host.querySelector('.jg-msg').textContent = 'Agora olha para o ecrã da sala: a corrida da turma.';
        Object.keys(botoes).forEach(b => botoes[b].setAttribute('opacity', 0.35));
        if (aprendeu) { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => som(f, 0.18, 0.09), i * 110)); vibrar([40, 40, 80]); if (E.festa && E.festa.confete) E.festa.confete({ x: 0.5, y: 0.3, n: 70, abertura: 2.4 }); }
        resolve(res);
      }

      /* ---- «Senta!» ---- */
      const prob = { senta: 0.2, deita: 0.2, ladra: 0.2, salta: 0.2, roda: 0.2 }; let faz = '';
      function comportar() {
        let u = sortes[k % sortes.length]; faz = 'roda';
        for (const f in prob) { if (u < prob[f]) { faz = f; break; } u -= prob[f]; }
        faz = abre[k++] || faz;
        passar('faz', CAO.FAZ); vira = 0;
        por(faz, { boca: faz === 'ladra' }, faz === 'ladra' ? rotulo(500, 190, 'AU! AU!', 40, LARANJA) : '');
        if (faz === 'ladra') { som(210, 0.1, 0.08); setTimeout(() => vivo && som(190, 0.12, 0.08), 190); }
      }
      function biscoito() {
        if (fase === 'come') return;
        if (fase !== 'faz') { res.e++; som(180, 0.14, 0.08); dizer('Tarde demais: já se levantou', LARANJA); return passar('come', CAO.COME); }
        const g = ganho(agora() - desde), certo = faz === 'senta';
        if (certo) { for (const f in prob) prob[f] *= 1 - g; prob.senta += g; }
        else { const d = prob.senta * CAO.PERDE; prob.senta -= d; prob[faz] += d; }
        if (prob.senta < 0.1) { const s = (1 - 0.1) / (1 - prob.senta); for (const f in prob) prob[f] *= s; prob.senta = 0.1; }      // nunca deixa de haver uma hipótese
        if (certo) { res.b++; som(880, 0.1, 0.09); vibrar(20); dizer(g > 0.25 ? 'Boa! Mesmo a tempo' : 'Certo, mas mais depressa!'); por('senta', { boca: true, feliz: true }, osso(425, 215, 0.8, '#E9C08A')); }
        else { res.e++; som(180, 0.16, 0.08); dizer('Ups! Ensinaste-o a ' + FAZERES[faz], LARANJA); }
        avancar(prob.senta, 0.2);
        if (prob.senta >= CAO.META) return fim(true);
        passar('come', certo ? CAO.COME : CAO.DISTRAI);
      }
      function rodaSenta(t) {
        if (fase === 'faz' && faz === 'roda' && Math.floor((t - desde) / 230) !== vira) { vira = Math.floor((t - desde) / 230); por('pe', { vira: vira % 2 }, ''); }
        if (t < ate) return;
        if (fase === 'faz') { if (faz === 'senta') dizer('Sentou-se e não ganhou nada…'); por('pe'); return passar('pausa', CAO.PAUSA); }
        if (fase === 'come') { por('pe'); return passar('pausa', CAO.PAUSA); }
        comportar();
      }

      /* ---- «A campainha» ---- */
      let liga = 0;                                        // a força da ligação entre a campainha e a comida, de 0 a 1
      const borboleta = '<g transform="translate(60 236)"><ellipse cx="-11" cy="-7" rx="13" ry="17" fill="#C9A0E8"/><ellipse cx="11" cy="-7" rx="13" ry="17" fill="#C9A0E8"/><rect x="-2" y="-18" width="4" height="30" rx="2" fill="' + TINTA + '"/></g>';
      const distrair = () => { passar('longe', 600 + sortes[k++ % sortes.length] * 1100); por('deita', { espelho: true }, borboleta); };
      const olhar = () => { passar('atento', CAO.ATENTO); por('senta', { orelhas: true }, rotulo(345, 215, '!', 64, LARANJA)); };
      function tocar() {
        if (fase === 'come' || fase === 'ouviu') return;
        som(1320, 0.5, 0.1); setTimeout(() => som(1760, 0.4, 0.06), 60);
        const ondas = '<g fill="none" stroke="' + LARANJA + '" stroke-width="6" stroke-linecap="round"><path d="M452 196q16 24 0 48"/><path d="M474 182q26 38 0 76"/></g>' + sino(410, 220, 1);
        if (fase === 'prova') { por('senta', { orelhas: true, baba: 4 }, ondas); return fim(true); }
        if (fase === 'longe') { res.e++; dizer('Estava distraído: não ouviu', LARANJA); return passar('longe', 700); }
        por('senta', { orelhas: true, baba: Math.floor(liga * 4) }, ondas); dizer(liga > 0.5 ? 'Já saliva só de ouvir!' : 'E agora… a comida!'); passar('ouviu', CAO.JANELA);
      }
      function comida() {
        if (fase === 'come' || fase === 'prova') return;
        if (fase === 'ouviu') {
          liga += ganho(agora() - desde) * (1 - liga); res.b++; som(880, 0.1, 0.09); vibrar(20); avancar(liga, 0);
          dizer('Campainha e comida: ligou as duas!'); por('come', { feliz: true }, ''); return passar('come', 900);
        }
        res.e++; som(180, 0.14, 0.08); dizer('Comeu, mas não ouviu a campainha', LARANJA); por('come', {}, ''); passar('come', 1100);
      }
      function rodaCampainha(t) {
        if (fase === 'prova' || t < ate) return;
        if (fase === 'ouviu') { liga *= 0.88; res.e++; avancar(liga, 0); dizer('Só campainha, sem comida: esquece um pouco', LARANJA); return distrair(); }
        if (fase === 'come' && liga >= CAO.META) { fase = 'prova'; botoes.premio.setAttribute('opacity', 0.25); dizer('A prova: toca SÓ a campainha!', LARANJA); return por('senta', { orelhas: true }, ''); }
        if (fase === 'longe') return olhar();
        distrair();
      }

      botoes.premio.addEventListener('pointerdown', ev => { ev.preventDefault(); if (vivo) (senta ? biscoito : comida)(); });
      if (botoes.sino) botoes.sino.addEventListener('pointerdown', ev => { ev.preventDefault(); if (vivo) tocar(); });
      contagem(conta, o.espera, () => {
        vivo = true; t0 = agora(); conta.textContent = senta ? 'Ensina-o a sentar-se!' : 'Ensina-lhe a campainha!';
        if (senta) comportar(); else distrair();
        (function tic() {
          if (!vivo) return;
          const t = agora(), resto = o.dur - (t - t0);
          barra.style.width = Math.max(0, resto / o.dur * 100) + '%';
          if (resto <= 0) return fim(false);
          (senta ? rodaSenta : rodaCampainha)(t);
          requestAnimationFrame(tic);
        })();
      });
    });
  };
  CAO.valido = d => d && typeof d.p === 'number';
  CAO.COLUNAS = ['Ronda', 'O que se ensina', 'Cães', 'Aprenderam', 'Mais rápido', 'Enganos por cão'];
  /** Projetor: uma pista por aluno. Durante o jogo os cães avançam a cada quarto do caminho; no fim, a corrida repete-se pelos tempos reais. */
  CAO.painel = function (host, o) {
    const W = 1200, H = 600;
    host.innerHTML = '<svg class="jg-painel" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="A corrida dos cães da turma"></svg>';
    const svg = host.querySelector('svg'); let pistas = [];
    function base(nomes) {
      svg.replaceChildren(); svgEl('rect', { width: W, height: H, rx: 16, fill: PAPEL }, svg);
      const cols = nomes.length > 12 ? 2 : 1, linhas = Math.max(1, Math.ceil(nomes.length / cols)), hL = Math.min(92, (H - 24) / linhas), largo = W / cols, y0 = (H - hL * linhas) / 2;
      const letra = Math.max(15, Math.min(28, hL * 0.5)), esc = Math.min(0.32, hL * 0.86 / 250), nomeL = cols > 1 ? 140 : 210;
      pistas = nomes.map((nome, i) => {
        const x = Math.floor(i / linhas) * largo, y = y0 + (i % linhas) * hL, x0 = x + nomeL + 40, x1 = x + largo - (cols > 1 ? 118 : 120), chao = y + hL - 5;
        svgEl('rect', { x: x + 10, y: y + 2, width: largo - 20, height: hL - 4, rx: 10, fill: i % 2 ? CEU : CHAO, opacity: 0.85 }, svg);
        texto(svg, x + 22, y + hL / 2 + letra * 0.34, nome.length > 15 ? nome.slice(0, 14) + '…' : nome, { 'font-size': letra, 'font-weight': 700, fill: TINTA });
        svgEl('line', { x1: x1 + 12, x2: x1 + 12, y1: y + 4, y2: y + hL - 4, stroke: LARANJA, 'stroke-width': 5, 'stroke-dasharray': '7 5' }, svg);
        const g = svgEl('g', {}, svg), fimT = texto(svg, x + largo - 20, y + hL / 2 + letra * 0.34, '', { 'font-size': letra, 'font-weight': 700, 'text-anchor': 'end', fill: LARANJA });
        const p = { x0: x0, x1: x1, chao: chao, g: g, fimT: fimT, v: 0, alvo: 0, cor: i, pose: '' };
        p.por = (pose, v, salto) => { p.v = v; if (pose + p.cor !== p.pose) { p.pose = pose + p.cor; g.innerHTML = desenhoCao(pose, p.cor, { feliz: pose === 'senta' }); } g.setAttribute('transform', 'translate(' + (x0 + (x1 - x0 - 20) * v).toFixed(1) + ' ' + (chao - (salto || 0)).toFixed(1) + ') scale(' + esc.toFixed(3) + ')'); };
        p.por('pe', 0); return p;
      });
    }
    return {
      preparar: base,
      /** `lista`: o que cada aluno já enviou, pela ordem dos nomes de `preparar` (undefined se ainda nada). */
      aoVivo: function (t, lista) {
        pistas.forEach((p, i) => {
          const d = lista && lista[i];
          if (CAO.valido(d)) { p.alvo = d.p / 100; p.cor = d.c | 0; if (d.ms && !p.fimT.textContent) { p.fimT.textContent = virg(d.ms / 1000, 1) + ' s'; som(880, 0.15, 0.08); } }
          const falta = p.alvo - p.v, v = p.v + Math.sign(falta) * Math.min(Math.abs(falta), 0.018);
          p.por(p.alvo >= 1 && v >= 0.999 ? 'senta' : 'pe', v, Math.abs(falta) > 0.002 ? Math.abs(Math.sin(t / 90 + i)) * 7 : 0);
        });
      },
      repetir: function (res, dizer) {
        const ordem = res.map((r, i) => i).sort((a, b) => (res[a].d.ms || 1e9) - (res[b].d.ms || 1e9) || res[b].d.p - res[a].d.p);
        const lugares = []; ordem.forEach((i, k) => { const ant = ordem[k - 1], igual = k && res[ant].d.ms === res[i].d.ms && res[ant].d.p === res[i].d.p; lugares[i] = igual ? lugares[ant] : k + 1; });
        const bons = ordem.filter(i => res[i].d.ms), maxMs = Math.max.apply(null, bons.map(i => res[i].d.ms).concat([1])), enganos = mediana(res.map(r => r.d.e || 0));      // mediana: quem carrega sem parar não estraga a conta dos outros
        base(ordem.map(i => res[i].nome)); ordem.forEach((i, k) => { pistas[k].cor = res[i].d.c | 0; });
        if (dizer) dizer('A corrida outra vez, do mais rápido para o mais lento…');
        return new Promise(resolve => {
          const DURA = 4200, ini = performance.now();
          (function tic() {
            const f = Math.min(1, (performance.now() - ini) / DURA);
            ordem.forEach((i, k) => {
              const d = res[i].d, p = pistas[k], v = d.ms ? Math.min(1, f * maxMs / d.ms) : f * d.p / 100, chegou = d.ms && v >= 1;
              p.por(chegou ? 'senta' : 'pe', v, chegou || f >= 1 ? 0 : Math.abs(Math.sin(performance.now() / 80 + k)) * 7);
              if ((chegou || f >= 1) && !p.fimT.textContent) { p.fimT.textContent = d.ms ? virg(d.ms / 1000, 1) + ' s' : d.p + ' %'; if (chegou) som(600 + 40 * k, 0.1, 0.05); }
            });
            if (f < 1) return requestAnimationFrame(tic);
            const podio = bons.slice(0, 3).map(i => lugares[i] + '.º <b>' + E.esc(res[i].nome) + '</b> (' + virg(res[i].d.ms / 1000, 1) + ' s)').join(', ');
            resolve({
              frase: (bons.length ? podio + '. ' : '') + (bons.length === 1 ? 'Aprendeu <b>1</b> cão' : 'Aprenderam <b>' + bons.length + '</b> cães') + ' em ' + res.length + '. Enganos (mediana): <b>' + virg(enganos, enganos % 1 ? 1 : 0) + '</b> por cão.',
              linha: [CAO.MODOS[o.modo], res.length, bons.length, bons.length ? E.esc(res[bons[0]].nome) + ' · ' + virg(res[bons[0]].d.ms / 1000, 1) + ' s' : '–', virg(enganos, enganos % 1 ? 1 : 0)],
              lugares: lugares
            });
          })();
        });
      }
    };
  };

  try { document.querySelectorAll('.bolsa-sim').forEach(x => { if (!x.dataset.pronto) { x.dataset.pronto = '1'; B.sozinho(x); } }); } catch (e) { /* página sem slides */ }
})();
