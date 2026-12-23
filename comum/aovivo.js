/* =====================================================================
   comum/aovivo.js — o lado do PROFESSOR (projetor) dos jogos ao vivo.
   Carregado pelo comum/aula.js em todos os sites das aulas.
   ---------------------------------------------------------------------
   1. Questionário ao vivo: qualquer questionário ou jogo dos slides, uma
      pergunta de cada vez para a turma toda. O professor avança; os
      telemóveis seguem (respostas/vivo.js). Depois de cada pergunta: as
      barras das respostas, a resposta certa e a classificação.
   2. Classificação de uma atividade feita ao ritmo de cada um (com nomes,
      só com a chave do professor).
   3. Jogos de turma (comum/jogos.js): mariposas, fábrica de sapatos e, com
      uma só função (jogoDeTurma), neurónio, reagir e decidir, treinar ao espelho
      e perceptrão. A rede que reconhece algarismos tem a sua (secção 3d),
      e a Bolsa de 2006 a 2011 também (secção 3e).
   Tudo passa pelo Google Apps Script de respostas/config.js (versão 4):
   ver comum/vivo.js para a explicação da ligação e dos seus limites.
   Sons e animações (comum/efeitos.js): música na sala de espera e durante
   cada pergunta (pára quando se revela a resposta, para o professor poder
   explicar), tiques nos últimos 5 segundos, quem foi o mais rápido, quem
   subiu na classificação, tambores e papelinhos no pódio.
   ===================================================================== */
(function () {
  'use strict';
  const E = window.ESMP, X = window.ESMP_CTX;
  if (!E || !X || window.ESMP_VIVO) return;
  const J = E.jogos, esc = E.esc, el = X.el;
  const urlScript = () => (X.cfg().SCRIPT_URL || '').trim();
  const esperar = ms => new Promise(r => setTimeout(r, ms));
  const FORMAS = ['▲', '◆', '●', '■'], CORES = ['#A44A16', '#2F6E9E', '#5E7A3A', '#1E2A33'];
  // sons e animações: se o comum/efeitos.js não carregou, o jogo funciona na mesma, em silêncio
  const nada = () => {}, oco = new Proxy({}, { get: () => nada });
  const S = E.som || { fx: oco, musica: oco, botoes: () => document.createElement('span'), acordar: nada };
  const Festa = E.festa || oco;
  const primeiro = n => String(n).split(' + ').map(x => { const p = x.trim().split(/\s+/); return p[0] + (p.length > 1 ? ' ' + p[p.length - 1][0] + '.' : ''); }).join(' + ');

  /* ---------- a sala: janela a toda a largura, com o código QR e quem entrou ---------- */
  async function abrirSala(titulo, sub) {
    S.acordar();                 // dentro do clique que abriu a sala: o navegador só deixa tocar som depois de um clique
    const ov = el('<div class="esmp-ov esmp-vivo"><div class="ev-topo"><div><p class="ev-k">Ao vivo · ' + esc(sub || '') + '</p><h3>' + esc(titulo) + '</h3></div>' +
      '<div class="ev-sala"><span>sala</span><b></b></div><div class="ev-gente"><b>0</b><span>na sala</span></div><span class="ev-som"></span><button type="button" class="ev-x">Fechar ✕</button></div><div class="ev-corpo"><p class="ev-aviso">A abrir a sala…</p></div></div>');
    ov.querySelector('.ev-som').appendChild(S.botoes());
    const corpo = ov.querySelector('.ev-corpo');
    const ctx = { ov: ov, corpo: corpo, lista: {}, fora: [], v: 0, vivo: true, aoFechar: null, aoEntrar: null };
    X.abrir(ov, () => { ctx.vivo = false; S.musica.parar(); if (ctx.aoFechar) ctx.aoFechar(); if (ctx.avisoTurma) ctx.avisoTurma.parar(); if (ctx.sala && ctx.S) ctx.sala.fechar(ctx.S, ctx.K); });
    ov.querySelector('.ev-x').addEventListener('click', () => { if (!ctx.aMeio || confirm('Fechar a sala? O jogo acaba para todos.')) X.fechar(ov); });
    ctx.tecla = f => { const a = X.abertas[X.abertas.length - 1]; if (a && a.ov === ov) a.tecla = f; };
    await X.config;
    if (!urlScript()) { corpo.innerHTML = '<p class="ev-aviso">Falta o endereço do Google Apps Script em respostas/config.js.</p>'; return null; }
    if (!X.PUBLICADO) { corpo.innerHTML = '<p class="ev-aviso">Os jogos ao vivo só funcionam com o site publicado (GitHub Pages): os telemóveis precisam de um endereço para abrir.</p>'; return null; }
    ctx.sala = E.sala(urlScript());
    if ((await ctx.sala.versao()) < 4) {
      corpo.innerHTML = '<div class="ev-aviso"><b>É preciso atualizar o script no Google (versão 4).</b><br>Abre o projeto em script.google.com, apaga o código antigo e cola o de <code>respostas/apps-script.gs</code>. Depois: Implementar → Gerir implementações → lápis → Versão: Nova versão → Implementar. O endereço não muda.<br><span>Se já o fizeste, verifica a ligação à internet e volta a abrir.</span></div>';
      return null;
    }
    ctx.K = E.codigo(16);
    for (let t = 0; t < 4 && !ctx.S; t++) {
      const s = E.codigo(4);
      try { const j = await ctx.sala.abrir(s, ctx.K, { fase: 'espera', v: 0 }); if (j && j.ok) ctx.S = s; } catch (e) { /* tenta outro código */ }
    }
    if (!ctx.S) { corpo.innerHTML = '<p class="ev-aviso">Não foi possível abrir a sala. Verifica a ligação à internet.</p>'; return null; }
    ov.querySelector('.ev-sala b').textContent = ctx.S;
    ctx.url = X.RAIZ + 'respostas/?f=' + X.PASTA + '&s=' + ctx.S;
    if (window.ESMP_AVISAR && ctx.vivo) ctx.avisoTurma = window.ESMP_AVISAR(ov.querySelector('.ev-topo > div'), { url: ctx.url, titulo: titulo, auto: true });   // os telemóveis que estão na aula entram sozinhos
    ctx.presentes = () => Object.keys(ctx.lista).filter(u => ctx.fora.indexOf(u) < 0);
    ctx.publicar = e => { e.v = ++ctx.v; e.fora = ctx.fora; ctx.estado = e; return ctx.sala.publicar(ctx.S, ctx.K, e).catch(() => {}); };
    ctx.recolher = async r => {
      try {
        const j = await ctx.sala.recolher(ctx.S, ctx.K, r || '');
        if (j && j.ok) { ctx.lista = j.lista || {}; ov.querySelector('.ev-gente b').textContent = ctx.presentes().length; if (ctx.aoEntrar) ctx.aoEntrar(); return j.msgs || {}; }
      } catch (e) { /* sem ligação: fica com o que tinha */ }
      return null;
    };
    return ctx;
  }

  /** Sala de espera: código QR à esquerda, quem entrou à direita, e os botões do jogo por baixo. */
  function espera(ctx, htmlControlos, textoEspera) {
    ctx.corpo.innerHTML = '<div class="ev-espera"><div class="ev-qr"><div class="code"></div><p class="ev-url"></p><p>Lê o código com a câmara · escreve o teu nome · «Entrar»</p><p class="ev-pc">No computador ou no tablet: no slide do jogo, «Jogar» e escreve o código da sala, <b>' + esc(ctx.S) + '</b></p></div>' +
      '<div class="ev-lado"><p class="ev-k">Quem já entrou (clica num nome para o tirar da sala)</p><div class="ev-nomes"></div><div class="ev-controlos">' + htmlControlos + '</div></div></div>';
    E.qr(ctx.corpo.querySelector('.code'), ctx.url, 460);
    ctx.corpo.querySelector('.ev-url').textContent = ctx.url.replace(/^https?:\/\//, '');
    const box = ctx.corpo.querySelector('.ev-nomes');
    S.musica.tocar('espera');
    ctx.vistos = ctx.vistos || {};
    const pintar = () => {
      if (!box.isConnected) return;
      const us = ctx.presentes(), marca = us.map(u => u + ':' + ctx.lista[u]).join('|');
      if (marca === box.dataset.marca) return;
      box.dataset.marca = marca;
      if (us.filter(u => !ctx.vistos[u]).length) { S.fx.entrou(); us.forEach(u => { ctx.vistos[u] = 1; }); }
      box.innerHTML = us.length ? us.map(u => '<button type="button" data-u="' + u + '">' + esc(ctx.lista[u] || '?') + '</button>').join('') : '<p class="ev-vazio">' + esc(textoEspera || 'À espera dos telemóveis…') + '</p>';
    };
    box.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (confirm('Tirar «' + b.textContent + '» da sala?')) { ctx.fora.push(b.dataset.u); ctx.publicar(Object.assign({}, ctx.estado || { fase: 'espera' })); pintar(); }
    });
    ctx.aoEntrar = pintar; pintar();
    if (!ctx.rodaEspera) {
      ctx.rodaEspera = true;
      (async function roda() { while (ctx.vivo) { if (!ctx.aMeio) await ctx.recolher(''); await esperar(2000); } })();
    }
    return ctx.corpo.querySelector('.ev-controlos');
  }

  function tabela(linhas, max) {
    return '<ol class="ev-rank">' + linhas.slice(0, max).map((l, k) => '<li class="p' + (k + 1) + '"><span class="ev-pos">' + (k + 1) + '</span><span class="ev-nome">' + esc(l.nome) + (l.mov > 0 ? ' <i class="ev-mov" title="subiu ' + l.mov + (l.mov === 1 ? ' lugar' : ' lugares') + '">▲' + l.mov + '</i>' : '') + (l.seq >= 3 ? ' <i class="ev-seq" title="' + l.seq + ' certas seguidas">🔥' + l.seq + '</i>' : '') + '</span>' + (l.ganho ? '<span class="ev-ganho">+' + l.ganho + '</span>' : '<span></span>') + '<b>' + l.pontos + '</b></li>').join('') + '</ol>';
  }

  /* =====================================================================
     1. Questionário ao vivo
     ===================================================================== */
  async function quiz(def) {
    const qs = E.perguntasVivo(def);
    if (!qs.length) return alert('Esta atividade não tem perguntas de escolha com resposta certa.');
    const ctx = await abrirSala(def.titulo, 'uma pergunta de cada vez');
    if (!ctx) return;
    const pont = {};            // u → { pontos, certas, resp: [{pergunta, resposta, certa}] }
    let i = -1, relogio = null;
    ctx.aoFechar = () => clearInterval(relogio);

    const c = espera(ctx, '<p class="ev-info">' + qs.length + ' perguntas · pontos pela resposta certa e pela rapidez · quem joga em equipa escreve os nomes todos no mesmo telemóvel</p><button type="button" class="ev-ir">Começar →</button>');
    c.querySelector('.ev-ir').addEventListener('click', () => { if (!ctx.presentes().length && !confirm('Ainda ninguém entrou. Começar mesmo assim?')) return; pergunta(0); });
    ctx.tecla(e => { if (e.key === 'Enter') { const b = ctx.corpo.querySelector('.ev-ir'); if (b) { e.preventDefault(); b.click(); } } });
    ctx.publicar({ fase: 'espera' });

    function classificacao() {
      const l = ctx.presentes().map(u => ({ u: u, nome: ctx.lista[u], pontos: (pont[u] || {}).pontos || 0, certas: (pont[u] || {}).certas || 0, ganho: (pont[u] || {}).ganho || 0, seq: (pont[u] || {}).seq || 0 }));
      l.sort((a, b) => b.pontos - a.pontos || b.certas - a.certas || String(a.nome).localeCompare(String(b.nome), 'pt'));
      l.forEach((x, k) => { x.pos = k && l[k - 1].pontos === x.pontos ? l[k - 1].pos : k + 1; });
      return l;
    }
    const placar = l => { const p = {}; l.forEach(x => { p[x.u] = [x.pontos, x.pos, x.ganho, 0]; }); return p; };

    async function pergunta(n) {
      i = n; ctx.aMeio = true; ctx.aoEntrar = null;
      const q = qs[i], dur = (q.s || 25) * 1000, fim = ctx.sala.agora() + dur + 2500;     // 2,5 s para o estado chegar aos telemóveis
      ctx.publicar({ fase: 'pergunta', i: i, n: qs.length, p: q.p, o: q.o, fim: fim, dur: dur });
      ctx.corpo.innerHTML = '<div class="ev-perg"><div class="ev-linha"><span class="ev-num">Pergunta ' + (i + 1) + ' / ' + qs.length + '</span><div class="ev-tempo"><span></span></div><output class="ev-seg"></output></div>' +
        '<h2>' + esc(q.p) + '</h2><div class="ev-ops n' + q.o.length + '">' + q.o.map((t, j) => '<div class="ev-op" style="--c:' + CORES[j % 4] + '"><span class="ev-forma">' + FORMAS[j % 4] + '</span><span class="ev-tx">' + esc(t) + '</span><b class="ev-cont"></b><i class="ev-barra"></i></div>').join('') + '</div>' +
        '<div class="ev-pe"><span class="ev-resp">Responderam <b>0</b> de ' + ctx.presentes().length + '</span><button type="button" class="ev-ir">Revelar a resposta</button></div></div>';
      const barra = ctx.corpo.querySelector('.ev-tempo span'), seg = ctx.corpo.querySelector('.ev-seg'), resp = ctx.corpo.querySelector('.ev-resp b');
      S.musica.tocar('jogo'); if (n === 0) S.fx.inicio();
      let msgs = {}, revelado = false, ultimoSeg = null, jaResponderam = 0;
      const revelarJa = () => { if (!revelado) { revelado = true; clearInterval(relogio); revelar(q, dur, msgs); } };
      ctx.corpo.querySelector('.ev-ir').addEventListener('click', revelarJa);
      clearInterval(relogio);
      relogio = setInterval(() => {
        const resto = fim - ctx.sala.agora();
        const sg = Math.max(0, Math.ceil(resto / 1000));
        seg.textContent = sg; barra.style.width = Math.max(0, Math.min(100, resto / dur * 100)) + '%';
        if (sg !== ultimoSeg && !revelado) {                 // uma vez por segundo: aviso aos 10, tiques e música mais rápida nos últimos 5
          ultimoSeg = sg;
          if (sg === 10 && dur >= 15000) S.fx.aviso();
          if (sg >= 1 && sg <= 5) { S.fx.tique(sg); S.musica.tensao(true); const pq = ctx.corpo.querySelector('.ev-perg'); if (pq) pq.classList.add('pressa'); }
        }
        if (resto < -1800) revelarJa();                     // tempo esgotado, mais uma folga para as últimas respostas chegarem
      }, 200);
      while (ctx.vivo && !revelado && i === n) {
        const m = await ctx.recolher('q' + i);
        if (revelado || i !== n) break;
        if (m) { msgs = m; const k = ctx.presentes().filter(u => m[u]).length; if (k > jaResponderam) { S.fx.entrou(); Festa.saltar(resp); } jaResponderam = k; resp.textContent = k; resp.parentNode.lastChild.textContent = ' de ' + ctx.presentes().length; if (k && k >= ctx.presentes().length) { await esperar(400); revelarJa(); break; } }
        await esperar(1300);
      }
    }

    async function revelar(q, dur, msgs) {
      const ultimas = await ctx.recolher('q' + i);          // respostas que chegaram no último segundo
      if (ultimas) msgs = ultimas;
      const cont = q.o.map(() => 0);
      ctx.presentes().forEach(u => {
        const p = pont[u] = pont[u] || { pontos: 0, certas: 0, resp: [] }, m = msgs[u];
        while (p.resp.length < i) p.resp.push({ pergunta: qs[p.resp.length].p, resposta: '(não estava)', certa: false });
        const j = m && typeof m.r === 'number' ? m.r : null, certa = j === q.c;
        if (j != null && cont[j] != null) cont[j]++;
        p.ganho = certa ? E.pontosVivo(Number(m.ms) || 0, dur) : 0;
        p.pontos += p.ganho; if (certa) p.certas++;
        p.seq = certa ? (p.seq || 0) + 1 : 0;                  // respostas certas seguidas
        p.resp[i] = { pergunta: q.p, resposta: j == null ? '(sem resposta)' : q.o[j], certa: certa };
      });
      const l = classificacao(), pl = placar(l), ultima = i === qs.length - 1;
      l.forEach(x => { const p = pont[x.u]; x.mov = p && p.pos && i > 0 ? p.pos - x.pos : 0; if (p) p.pos = x.pos; });      // quem subiu desde a pergunta anterior
      // o que aconteceu nesta pergunta: quantos acertaram, quem foi o mais rápido, a maior série
      const certos = ctx.presentes().filter(u => pont[u].resp[i].certa), presentes = ctx.presentes().length;
      const pc = presentes ? Math.round(certos.length / presentes * 100) : 0;
      const rapido = certos.map(u => ({ u: u, ms: Number((msgs[u] || {}).ms) || 0 })).sort((a, b) => a.ms - b.ms)[0];
      const serie = l.filter(x => x.seq >= 3).sort((a, b) => b.seq - a.seq)[0];
      const factos = ['<b>' + pc + ' %</b> ' + (certos.length === 1 ? 'acertou' : 'acertaram') + (pc === 100 && presentes > 1 ? ': a turma toda!' : pc === 0 ? ': esta era difícil' : '')];
      if (rapido && presentes > 1) factos.push('⚡ mais rápido: <b>' + esc(primeiro(ctx.lista[rapido.u] || '?')) + '</b> (' + (rapido.ms < 1000 ? 'menos de 1 s' : (rapido.ms / 1000).toLocaleString('pt-PT', { maximumFractionDigits: 1 }) + ' s') + ')');
      if (serie) factos.push('🔥 <b>' + esc(primeiro(serie.nome || '?')) + '</b>: ' + serie.seq + ' seguidas');
      S.musica.parar(); S.fx.revelar();                         // silêncio depois do toque: é a altura de explicar a resposta
      if (pc >= 50) setTimeout(() => { if (ctx.vivo) Festa.confete({ x: 0.5, y: 0.35, n: pc === 100 ? 160 : 80, abertura: 2.6 }); }, 350);
      ctx.presentes().forEach(u => { if (pl[u]) { pl[u][3] = pont[u].resp[i].certa ? 1 : 0; pl[u][4] = pont[u].seq || 0; } });
      ctx.publicar({ fase: 'revelar', i: i, n: qs.length, p: q.p, o: q.o, c: q.c, f: q.f, placar: pl, total: l.length });
      const total = cont.reduce((a, b) => a + b, 0) || 1;
      ctx.corpo.querySelectorAll('.ev-op').forEach((op, j) => {
        op.classList.add(j === q.c ? 'certa' : 'errada'); op.querySelector('.ev-cont').textContent = cont[j];
        requestAnimationFrame(() => { op.querySelector('.ev-barra').style.width = (cont[j] / total * 100) + '%'; });
      });
      ctx.corpo.querySelector('.ev-linha').innerHTML = '<span class="ev-num">Pergunta ' + (i + 1) + ' / ' + qs.length + '</span><span class="ev-fb">' + esc(q.f || '') + '</span>';
      const pq = ctx.corpo.querySelector('.ev-perg'); if (pq) pq.classList.remove('pressa');
      ctx.corpo.querySelector('.ev-pe').insertAdjacentHTML('beforebegin', '<p class="ev-factos">' + factos.map(f => '<span>' + f + '</span>').join('') + '</p>');
      ctx.corpo.querySelector('.ev-pe').innerHTML = '<div class="ev-top5"><p class="ev-k">Classificação</p>' + tabela(l, 5) + '</div><button type="button" class="ev-ir">' + (ultima ? 'Ver o pódio →' : 'Pergunta seguinte →') + '</button>';
      ctx.corpo.querySelector('.ev-ir').addEventListener('click', () => (ultima ? fim() : pergunta(i + 1)));
    }

    async function fim() {
      ctx.aMeio = false;
      const l = classificacao();
      ctx.publicar({ fase: 'fim', placar: placar(l), total: l.length });
      l.forEach(x => { x.ganho = 0; x.mov = 0; x.seq = 0; });
      S.musica.parar(); S.fx.rufar(2.7);
      setTimeout(() => { if (!ctx.vivo) return; S.fx.podio(); Festa.confete({ chuva: true, n: 240 }); const f = ctx.corpo.querySelector('.ev-fim'); if (f) f.classList.add('revelado'); }, 2750);
      ctx.corpo.innerHTML = '<div class="ev-fim suspense"><div class="ev-podio">' + [1, 0, 2].map(k => l[k] ? '<div class="ev-degrau d' + (k + 1) + '"><span>' + esc(l[k].nome) + '</span><b>' + l[k].pontos + '</b><i>' + (k + 1) + '.º</i></div>' : '').join('') + '</div>' +
        '<div class="ev-todos"><p class="ev-k">Classificação final · ' + l.length + (l.length === 1 ? ' jogador' : ' jogadores ou equipas') + '</p>' + tabela(l, 40) + '<p class="ev-guardar">A guardar na folha «Avaliação contínua»…</p></div></div>';
      const g = ctx.corpo.querySelector('.ev-guardar');
      const linhas = l.map(x => { const p = pont[x.u] || { resp: [] }; return { nomes: String(x.nome).split(' + '), pontos: x.pontos, certas: x.certas, total: qs.length, jogo: qs.map((q, k) => p.resp[k] || { pergunta: q.p, resposta: '(não estava)', certa: false }), escrita: [] }; });
      async function guardar() {
        if (!linhas.length) { g.textContent = 'Ninguém jogou: nada para guardar.'; return; }
        try { const j = await ctx.sala.lote(def.disciplina || X.disciplina(), def.titulo, linhas); if (!j || !j.ok) throw 0; g.textContent = 'Guardado na folha «Avaliação contínua», separador «' + def.titulo + '».'; }
        catch (e) { g.innerHTML = 'Não foi possível guardar na folha. <button type="button">Tentar outra vez</button>'; g.querySelector('button').onclick = () => { g.textContent = 'A guardar…'; guardar(); }; }
      }
      guardar();
    }
  }

  /* =====================================================================
     2. Classificação de uma atividade feita ao ritmo de cada um
     ===================================================================== */
  function ranking(def) {
    const ov = el('<div class="esmp-ov esmp-vivo"><div class="ev-topo"><div><p class="ev-k">Classificação · ' + esc(def.disciplina || '') + '</p><h3>' + esc(def.titulo) + '</h3></div><span></span><span></span><span></span><button type="button" class="ev-x">Fechar ✕</button></div><div class="ev-corpo"></div></div>');
    const corpo = ov.querySelector('.ev-corpo'); let vivo = true, timer = null;
    X.abrir(ov, () => { vivo = false; clearInterval(timer); });
    ov.querySelector('.ev-x').addEventListener('click', () => X.fechar(ov));
    const K = 'esmp-chave-prof';
    const lerChave = () => { try { return localStorage.getItem(K) || ''; } catch (e) { return ''; } };
    function pedirChave(msg) {
      corpo.innerHTML = '<form class="ev-chave"><p>' + msg + '</p><input type="password" autocomplete="off" minlength="4" maxlength="60" placeholder="Chave do professor" required><button class="ev-ir">Ver a classificação</button><p class="ev-sm">A classificação mostra nomes, por isso só abre com a tua chave. Fica guardada neste computador; na primeira vez, a chave que escreveres passa a ser a tua.</p></form>';
      const f = corpo.querySelector('form'); f.querySelector('input').focus();
      f.addEventListener('submit', e => { e.preventDefault(); try { localStorage.setItem(K, f.querySelector('input').value.trim()); } catch (x) { /* sem armazenamento */ } carregar(f.querySelector('input').value.trim()); });
    }
    async function carregar(chave) {
      await X.config;
      const sala = E.sala(urlScript());
      async function uma() {
        try {
          const j = await sala.ranking(def.disciplina || X.disciplina(), def.titulo, chave);
          if (!vivo) return false;
          if (j && j.erro === 'chave') { clearInterval(timer); try { localStorage.removeItem(K); } catch (x) { /* nada */ } pedirChave('Essa não é a chave guardada no script. Tenta outra vez.'); return false; }
          if (!j || !j.ok) throw 0;
          const l = j.linhas.map(x => ({ nome: x.nomes.join(' + '), pontos: x.pontos, certas: x.certas }));
          corpo.innerHTML = l.length ? '<div class="ev-fim"><div class="ev-podio">' + [1, 0, 2].map(k => l[k] ? '<div class="ev-degrau d' + (k + 1) + '"><span>' + esc(l[k].nome) + '</span><b>' + l[k].pontos + '</b><i>' + (k + 1) + '.º</i></div>' : '').join('') + '</div><div class="ev-todos"><p class="ev-k">' + j.n + (j.n === 1 ? ' resposta' : ' alunos ou equipas') + ' · atualiza de 6 em 6 segundos</p>' + tabela(l, 60) + '</div></div>'
            : '<p class="ev-aviso">Ainda não há respostas com pontos nesta atividade.</p>';
          return true;
        } catch (e) { if (vivo && !corpo.querySelector('.ev-fim')) corpo.innerHTML = '<p class="ev-aviso">Não foi possível ir buscar a classificação. É preciso o script na versão 4 e ligação à internet.</p>'; return true; }
      }
      corpo.innerHTML = '<p class="ev-aviso">A carregar…</p>';
      if (await uma()) timer = setInterval(uma, 6000);
    }
    const ch = lerChave();
    ch ? carregar(ch) : pedirChave('Escreve a tua chave de professor.');
  }

  /* =====================================================================
     3a. Mariposas com a turma toda
     ===================================================================== */
  async function mariposas() {
    const M = J.mariposas;
    const ctx = await abrirSala('Sê o pássaro: a turma toda', 'jogo de turma');
    if (!ctx) return;
    const soma = { limpo: { c: 0, e: 0, n: 0 }, fuligem: { c: 0, e: 0, n: 0 } };
    let ronda = 0, tronco = 'limpo';
    const controlos = () => '<div class="ev-modos">' + ['limpo', 'fuligem'].map(t => '<button type="button" data-t="' + t + '" class="' + (t === tronco ? 'sel' : '') + '">' + M.NOMES[t] + '</button>').join('') + '</div><button type="button" class="ev-ir">Largar as mariposas · 10 segundos</button>';
    function ligar(c) {
      c.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { tronco = b.dataset.t; c.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('sel', x === b)); }));
      c.querySelector('.ev-ir').addEventListener('click', jogar);
    }
    ligar(espera(ctx, '<p class="ev-info">Cada telemóvel recebe um tronco com 12 mariposas claras e 12 escuras. Todos caçam ao mesmo tempo, durante 10 segundos. Depois, o ecrã repete a caçada da turma inteira.</p>' + controlos()));
    ctx.publicar({ fase: 'espera', titulo: 'Estás dentro!', msg: 'Vais ser um pássaro. Olha para o ecrã da sala.' });

    const barras = () => ['limpo', 'fuligem'].map(t => {
      const s = soma[t], tot = s.n * M.POR_TIPO;
      return '<div class="ev-conta' + (t === tronco ? ' agora' : '') + '"><p>' + M.NOMES[t] + '</p>' + ['c', 'e'].map(k => '<span class="ev-m ' + k + '"></span><i><b style="width:' + (tot ? s[k] / tot * 100 : 0) + '%"></b></i><output>' + s[k] + ' de ' + tot + (tot ? ' · ' + Math.round(s[k] / tot * 100) + ' %' : '') + '</output>').join('') + '</div>';
    }).join('');

    async function jogar() {
      const n = ctx.presentes().length;
      if (!n) return alert('Ainda ninguém entrou na sala.');
      ctx.aMeio = true; ctx.aoEntrar = null; ronda++;
      const inicio = ctx.sala.agora() + 6000, r = 'm' + ronda;
      ctx.publicar({ fase: 'jogo', jogo: 'mariposas', ronda: ronda, tronco: tronco, inicio: inicio, dur: M.DUR });
      ctx.corpo.innerHTML = '<div class="ev-jogo"><div class="ev-palco"><div class="ev-tronco"></div><div class="ev-grande"></div></div><div class="ev-lado2"><p class="ev-estado">Prepara-te…</p><div class="ev-tempo"><span></span></div><div class="ev-barras">' + barras() + '</div><div class="ev-controlos"></div></div></div>';
      const palco = M.palco(ctx.corpo.querySelector('.ev-tronco')), grande = ctx.corpo.querySelector('.ev-grande'), estado = ctx.corpo.querySelector('.ev-estado'), barra = ctx.corpo.querySelector('.ev-tempo span');
      palco.preparar(tronco, n);
      S.musica.parar(); let bip = null;
      while (ctx.vivo) {                                   // contagem e os 10 segundos, pelo relógio do servidor
        const t = ctx.sala.agora() - inicio;
        const cs = t < 0 ? Math.ceil(-t / 1000) : 0;
        if (cs !== bip) { bip = cs; if (cs <= 3) S.fx.contagem(cs); if (cs === 0) { S.musica.tocar('jogo'); S.musica.tensao(true); } }
        if (t < 0) { grande.textContent = Math.ceil(-t / 1000); estado.textContent = n + (n === 1 ? ' pássaro pronto' : ' pássaros prontos') + '…'; }
        else if (t < M.DUR) { grande.textContent = ''; estado.textContent = 'A turma está a caçar!'; barra.style.width = (100 - t / M.DUR * 100) + '%'; }
        else break;
        await esperar(100);
      }
      S.musica.parar(); S.fx.fim(true);
      barra.style.width = '0%'; estado.textContent = 'A juntar as caçadas de todos…';
      let msgs = {};
      for (let k = 0; k < 5 && ctx.vivo; k++) {            // os telemóveis enviam no fim: espera até 7 segundos por todos
        await esperar(1400);
        const m = await ctx.recolher(r);
        if (m) { msgs = m; if (Object.keys(m).length >= ctx.presentes().length) break; }
      }
      if (!ctx.vivo) return;
      const res = ctx.presentes().map(u => msgs[u]).filter(x => x && Array.isArray(x.t));
      if (!res.length) { estado.textContent = 'Não chegou nenhuma caçada. Verifica a ligação e joga outra vez.'; }
      else {
        if (res.length !== n) palco.preparar(tronco, res.length);
        estado.textContent = 'Repetição: ' + res.length + (res.length === 1 ? ' pássaro' : ' pássaros') + ' ao mesmo tempo';
        const total = res.length * M.POR_TIPO;
        const conta = await palco.repetir(res, M.DUR, (c, p) => { barra.style.width = (100 - p * 100) + '%'; grande.textContent = ''; estado.innerHTML = 'Repetição · claras <b>' + c.c + '</b> de ' + total + ' · escuras <b>' + c.e + '</b> de ' + total; });
        soma[tronco].c += conta.c; soma[tronco].e += conta.e; soma[tronco].n += res.length;
        const sobra = 2 * total - conta.c - conta.e;
        estado.innerHTML = sobra === 0 ? 'A turma apanhou <b>todas</b> as mariposas.' : 'Escaparam <b>' + (total - conta.c) + '</b> claras e <b>' + (total - conta.e) + '</b> escuras (nos círculos).';
      }
      ctx.aMeio = false;
      ctx.publicar({ fase: 'espera', titulo: 'Fim da caçada', msg: 'Olha para o ecrã da sala: a caçada da turma inteira.' });
      ctx.corpo.querySelector('.ev-barras').innerHTML = barras();
      const c = ctx.corpo.querySelector('.ev-controlos'); c.innerHTML = controlos(); ligar(c);
    }
  }

  /* =====================================================================
     3b. A fábrica de sapatos
     ===================================================================== */
  async function fabrica() {
    const F = J.fabrica;
    const ctx = await abrirSala('A fábrica de sapatos', 'jogo de turma');
    if (!ctx) return;
    const historia = []; let ronda = 0, modo = 'artesaos';
    const MODOS = { artesaos: 'Todos artesãos', linha: 'Todos na linha de montagem', metade: 'Metade artesãos, metade linha' };
    const controlos = () => '<div class="ev-modos">' + Object.keys(MODOS).map(m => '<button type="button" data-m="' + m + '" class="' + (m === modo ? 'sel' : '') + '">' + MODOS[m] + '</button>').join('') + '</div><button type="button" class="ev-ir">Começar o turno · ' + F.DUR / 1000 + ' segundos</button>';
    function ligar(c) {
      c.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => { modo = b.dataset.m; c.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('sel', x === b)); }));
      c.querySelector('.ev-ir').addEventListener('click', turno);
    }
    ligar(espera(ctx, '<p class="ev-info"><b>Artesão</b>: faz o sapato inteiro, quatro tarefas seguidas. <b>Linha de montagem</b>: cada um repete uma só tarefa; a linha só produz tantos sapatos quantas as peças do posto mais lento. Joguem um turno de cada maneira e comparem.</p>' + controlos()));
    ctx.publicar({ fase: 'espera', titulo: 'Estás dentro!', msg: 'Vais trabalhar numa fábrica de sapatos. Olha para o ecrã da sala.' });

    const tabelaTurnos = () => historia.length ? '<table class="ev-turnos"><thead><tr><th>Turno</th><th>Como</th><th>Pessoas</th><th>Sapatos</th><th>Por pessoa</th></tr></thead><tbody>' + historia.map((h, k) => '<tr><td>' + (k + 1) + '</td><td>' + h.como + '</td><td>' + h.n + '</td><td><b>' + h.sapatos + '</b></td><td>' + (h.n ? (h.sapatos / h.n).toLocaleString('pt-PT', { maximumFractionDigits: 1 }) : '–') + '</td></tr>').join('') + '</tbody></table>' : '';

    async function turno() {
      const ids = ctx.presentes();
      if (!ids.length) return alert('Ainda ninguém entrou na sala.');
      ctx.aMeio = true; ctx.aoEntrar = null; ronda++;
      const papeis = F.repartir(ids, modo), inicio = ctx.sala.agora() + 6000, r = 'f' + ronda;
      ctx.publicar({ fase: 'jogo', jogo: 'fabrica', ronda: ronda, inicio: inicio, dur: F.DUR, papeis: papeis });
      const nA = ids.filter(u => papeis[u] === 'A').length, nL = ids.length - nA;
      ctx.corpo.innerHTML = '<div class="ev-fab"><div class="ev-linha"><span class="ev-num">Turno ' + ronda + ' · ' + MODOS[modo] + '</span><div class="ev-tempo"><span></span></div><output class="ev-seg"></output></div><div class="ev-fab2">' +
        (nA ? '<div class="ev-oficina"><p class="ev-k">Oficina · ' + nA + (nA === 1 ? ' artesão' : ' artesãos') + '</p><b class="ev-n" data-o="A">0</b><span>sapatos prontos</span><div class="ev-sapatos" data-o="sA"></div></div>' : '') +
        (nL ? '<div class="ev-linha-m"><p class="ev-k">Linha de montagem · ' + nL + (nL === 1 ? ' pessoa' : ' pessoas') + '</p><div class="ev-postos">' + F.TAREFAS.map((t, k) => '<div class="ev-posto" data-p="' + k + '"><span>' + (k + 1) + '. ' + t.nome + '</span><i><b></b></i><output>0</output></div>').join('') + '</div><b class="ev-n" data-o="L">0</b><span>sapatos prontos (o posto mais lento manda)</span></div>' : '') +
        '</div><div class="ev-pe"><div class="ev-hist">' + tabelaTurnos() + '</div><div class="ev-controlos"></div></div></div>';
      const barra = ctx.corpo.querySelector('.ev-tempo span'), seg = ctx.corpo.querySelector('.ev-seg');
      let contas = F.contas(papeis, {});
      const pintar = () => {
        const a = ctx.corpo.querySelector('[data-o="A"]'), l = ctx.corpo.querySelector('[data-o="L"]');
        if (a) { a.textContent = contas.artesaos; ctx.corpo.querySelector('[data-o="sA"]').textContent = '👞'.repeat(Math.min(60, contas.artesaos)); }
        if (l) {
          l.textContent = contas.linha; const max = Math.max(1, ...contas.postos);
          ctx.corpo.querySelectorAll('.ev-posto').forEach((p, k) => { p.querySelector('b').style.width = (contas.postos[k] / max * 100) + '%'; p.querySelector('output').textContent = contas.postos[k]; p.classList.toggle('gargalo', k === contas.gargalo && max > 1); });
        }
      };
      let proxima = 0, bip = null, tic = null;
      S.musica.parar();
      while (ctx.vivo) {
        const t = ctx.sala.agora() - inicio;
        const cs = t < 0 ? Math.ceil(-t / 1000) : 0, falta = Math.ceil((F.DUR - t) / 1000);
        if (cs !== bip) { bip = cs; if (cs <= 3) S.fx.contagem(cs); if (cs === 0) S.musica.tocar('jogo'); }
        if (t >= 0 && falta <= 5 && falta >= 1 && falta !== tic) { tic = falta; S.fx.tique(falta); S.musica.tensao(true); }
        if (t < 0) seg.textContent = 'começa em ' + Math.ceil(-t / 1000);
        else if (t < F.DUR) { seg.textContent = Math.ceil((F.DUR - t) / 1000) + ' s'; barra.style.width = (100 - t / F.DUR * 100) + '%'; }
        else break;
        if (t > 3000 && Date.now() > proxima) { proxima = Date.now() + 2500; ctx.recolher(r).then(m => { if (m) { contas = F.contas(papeis, m); pintar(); } }); }
        await esperar(150);
      }
      S.musica.parar(); S.fx.fim(true);
      barra.style.width = '0%'; seg.textContent = 'a contar…';
      for (let k = 0; k < 3 && ctx.vivo; k++) { await esperar(1500); const m = await ctx.recolher(r); if (m) { contas = F.contas(papeis, m); pintar(); } }
      if (!ctx.vivo) return;
      seg.textContent = 'fim do turno';
      if (nA) historia.push({ como: 'Artesãos', n: nA, sapatos: contas.artesaos });
      if (nL) historia.push({ como: 'Linha de montagem', n: nL, sapatos: contas.linha });
      ctx.aMeio = false;
      ctx.publicar({ fase: 'espera', titulo: 'Fim do turno', msg: 'Olha para o ecrã da sala: quantos sapatos fez a fábrica?' });
      ctx.corpo.querySelector('.ev-hist').innerHTML = tabelaTurnos();
      const c = ctx.corpo.querySelector('.ev-controlos'); c.innerHTML = controlos(); ligar(c);
    }
  }

  /* =====================================================================
     3c. Jogos de turma com a mesma forma (comum/jogos.js, secções 3 a 5):
         «Sê um neurónio», «Reagir e decidir», «Treinar ao espelho».
         Todos jogam ao mesmo tempo no telemóvel; no fim, o projetor junta
         os resultados e desenha-os (G.painel). As rondas ficam numa tabela.
     ===================================================================== */
  const TURMA = {
    neuronio: { letra: 'n', titulo: 'Sê um neurónio: a turma toda', ir: 'Largar os sinais', nome: 'neurónio', plural: 'neurónios', jogando: 'A turma está a disparar!',
      info: 'Cada telemóvel é um neurónio. Chegam salvas de sinais e a carga sobe: só se carrega em «Dispara!» quando a carga passa o <b>limiar</b>. No fim, o ecrã mostra uma linha por aluno, com um traço em cada disparo. Joguem com um som fraco e com um som forte.',
      msg: 'Vais ser um neurónio. Olha para o ecrã da sala.', fim: 'Olha para o ecrã da sala: os disparos da turma inteira.' },
    reflexo: { letra: 'r', titulo: 'Reagir e decidir: a turma toda', ir: 'Começar', nome: 'aluno', plural: 'alunos', jogando: 'Seis tentativas: olhos no telemóvel!',
      info: 'Seis tentativas. <b>Reagir</b>: tocar mal o círculo acenda. <b>Decidir</b>: o círculo acende a laranja ou a azul e é preciso carregar no botão da mesma cor. No fim, cada aluno é um ponto numa régua de tempo. Joguem primeiro «Reagir» e depois «Decidir».',
      msg: 'Vamos medir o teu tempo de reação. Olha para o ecrã da sala.', fim: 'Olha para o ecrã da sala: os tempos da turma.' },
    treino: { letra: 't', titulo: 'Treinar ao espelho: a turma toda', ir: 'Começar', nome: 'aluno', plural: 'alunos', jogando: 'Oito alvos: olhos no telemóvel!',
      info: 'Cada um leva a bola a oito alvos, arrastando o dedo. <b>Com espelho</b>, a bola vai para o lado contrário ao do dedo. No fim, o ecrã desenha o tempo de cada alvo: a curva de aprendizagem da turma. Joguem com espelho duas vezes e comparem.',
      msg: 'Vais treinar um gesto novo. Olha para o ecrã da sala.', fim: 'Olha para o ecrã da sala: a curva da turma.' },
    perceptrao: { letra: 'p', titulo: 'Um neurónio que faz contas: a turma toda', ir: 'Começar', nome: 'neurónio', plural: 'neurónios', jogando: 'Oito casos: olhos no telemóvel!',
      info: 'Cada telemóvel é um neurónio com duas entradas (0 ou 1), dois pesos e um limiar. Em cada caso, somam-se os pesos das entradas que estão a 1; se a soma chegar ao limiar, carrega-se em «Dispara». No fim, o ecrã mostra o que a turma respondeu em cada combinação, e que operação o neurónio faz. Joguem com limiar 1, com limiar 2 e com um peso negativo.',
      msg: 'Vais ser um neurónio que faz contas. Olha para o ecrã da sala.', fim: 'Olha para o ecrã da sala: a tabela da turma.' },
    fundo: { letra: 'c', titulo: 'O fundo comum: a turma toda', ir: 'Abrir a ronda', nome: 'país', plural: 'países', jogando: 'Cada país decide, em segredo: quanto põe no fundo comum?',
      info: 'Cada telemóvel é um país com <b>10 moedas</b>. Cada um decide, em segredo, quantas põe no fundo comum: 0, 5 ou 10. O fundo <b>duplica</b> e é dividido por todos, tenham dado ou não. No fim, o ecrã mostra o que a turma decidiu e com quanto ficou cada grupo. Joguem duas vezes <b>sem regras</b> e depois <b>com tratado</b> (todos prometem dar as 10; quem der menos paga uma multa de 12).',
      msg: 'Vais ser um país. Olha para o ecrã da sala.', fim: 'Olha para o ecrã da sala: com quanto ficou cada país.' },
    cao: { letra: 'd', titulo: 'Treina o teu cão: a corrida da turma', ir: 'Começar a corrida', nome: 'treinador', plural: 'treinadores', jogando: 'Olhos no teu cão!',
      info: 'Cada telemóvel tem um cão. Ganha quem o ensinar <b>primeiro</b>. <b>A campainha:</b> quando o cão olhar, tocar e dar logo a comida, até ele salivar só com o som. <b>Senta!:</b> dar o biscoito no instante em que o cão se senta. Quem dá biscoitos à toa ensina-o a ladrar.',
      msg: 'Vais treinar um cão. Olha para o ecrã da sala.', fim: 'Olha para o ecrã da sala: a corrida da turma.' }
  };
  function jogoDeTurma(id) {
    return async function (modoInicial) {                    // o botão de um slide pode pedir um modo (data-esmp-modo)
      const G = J[id], o = TURMA[id];
      const ctx = await abrirSala(o.titulo, 'jogo de turma');
      if (!ctx) return;
      const historia = [], memoria = {}; let ronda = 0, modo = G.MODOS[modoInicial] ? modoInicial : Object.keys(G.MODOS)[0];
      const controlos = () => '<div class="ev-modos">' + Object.keys(G.MODOS).map(m => '<button type="button" data-m="' + m + '" class="' + (m === modo ? 'sel' : '') + '">' + G.MODOS[m] + '</button>').join('') + '</div><button type="button" class="ev-ir">' + o.ir + ' · ' + Math.round(G.DUR / 1000) + ' segundos</button>';
      function ligar(c) {
        c.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => { modo = b.dataset.m; c.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('sel', x === b)); }));
        c.querySelector('.ev-ir').addEventListener('click', jogar);
      }
      const tabelaRondas = () => historia.length ? '<table class="ev-turnos"><thead><tr>' + G.COLUNAS.map(c => '<th>' + c + '</th>').join('') + '</tr></thead><tbody>' + historia.map((h, k) => '<tr><td>' + (k + 1) + '</td>' + h.map((c, i) => '<td>' + (i >= 2 ? '<b>' + c + '</b>' : c) + '</td>').join('') + '</tr>').join('') + '</tbody></table>' : '';
      ligar(espera(ctx, '<p class="ev-info">' + o.info + '</p>' + controlos()));
      ctx.publicar({ fase: 'espera', titulo: 'Estás dentro!', msg: o.msg });

      async function jogar() {
        const n = ctx.presentes().length;
        if (!n) return alert('Ainda ninguém entrou na sala.');
        ctx.aMeio = true; ctx.aoEntrar = null; ronda++;
        const inicio = ctx.sala.agora() + 6000, r = o.letra + ronda, semente = 1 + Math.floor(Math.random() * 1e9);
        ctx.publicar({ fase: 'jogo', jogo: id, ronda: ronda, modo: modo, semente: semente, inicio: inicio, dur: G.DUR });
        ctx.corpo.innerHTML = '<div class="ev-jogo ev-turma"><div class="ev-palco"><div class="ev-quadro"></div><div class="ev-grande"></div></div><div class="ev-lado2"><p class="ev-k">Ronda ' + ronda + ' · ' + G.MODOS[modo] + '</p><p class="ev-estado">Prepara-te…</p><div class="ev-tempo"><span></span></div><div class="ev-controlos"></div></div><div class="ev-hist">' + tabelaRondas() + '</div></div>';
        const painel = G.painel(ctx.corpo.querySelector('.ev-quadro'), { modo: modo, semente: semente, memoria: memoria }), grande = ctx.corpo.querySelector('.ev-grande'), estado = ctx.corpo.querySelector('.ev-estado'), barra = ctx.corpo.querySelector('.ev-tempo span');
        const jogam = ctx.presentes();
        painel.preparar(jogam.map(u => primeiro(ctx.lista[u] || '?')));
        let bip = null, tic = null, vivos = {}, ultima = 0;      // vivos: o que os telemóveis já enviaram, só nas corridas (G.CORRIDA)
        S.musica.parar();
        while (ctx.vivo) {                                  // contagem e jogo, pelo relógio do servidor
          const t = ctx.sala.agora() - inicio, cs = t < 0 ? Math.ceil(-t / 1000) : 0, falta = Math.ceil((G.DUR - t) / 1000);
          if (cs !== bip) { bip = cs; if (cs <= 3) S.fx.contagem(cs); if (cs === 0) S.musica.tocar('jogo'); }
          if (t >= 0 && falta <= 5 && falta >= 1 && falta !== tic) { tic = falta; S.fx.tique(falta); S.musica.tensao(true); }
          if (t < 0) { grande.textContent = Math.ceil(-t / 1000); estado.textContent = n + ' ' + (n === 1 ? o.nome + ' pronto' : o.plural + ' prontos') + '…'; }
          else if (t < G.DUR) { grande.textContent = ''; estado.textContent = o.jogando; barra.style.width = (100 - t / G.DUR * 100) + '%'; if (painel.aoVivo) painel.aoVivo(t, jogam.map(u => vivos[u]));
            if (G.CORRIDA) {                                 // corrida: vai buscar o avanço de cada um e acaba quando todos chegarem
              if (Date.now() - ultima > 2500) { ultima = Date.now(); ctx.recolher(r).then(m => { if (m) vivos = m; }); }
              if (jogam.every(u => vivos[u] && vivos[u].fim)) break;
            } }
          else break;
          await esperar(100);
        }
        S.musica.parar(); S.fx.fim(true);
        barra.style.width = '0%'; estado.textContent = 'A juntar os resultados de todos…';
        let msgs = {};
        for (let k = 0; k < 5 && ctx.vivo; k++) {           // os telemóveis enviam no fim: espera até 7 segundos por todos
          await esperar(1400);
          const m = await ctx.recolher(r);
          if (m) { msgs = m; if (G.CORRIDA ? jogam.every(u => m[u] && m[u].fim) : Object.keys(m).length >= ctx.presentes().length) break; }
        }
        if (!ctx.vivo) return;
        let lugares = null;
        const res = ctx.presentes().map(u => ({ u: u, nome: primeiro(ctx.lista[u] || '?'), d: msgs[u] })).filter(x => G.valido(x.d));
        if (!res.length) estado.textContent = 'Não chegou nenhum resultado. Verifica a ligação e joguem outra vez.';
        else {
          const fecho = await painel.repetir(res, html => { estado.innerHTML = html; });
          if (!ctx.vivo) return;
          estado.innerHTML = fecho.frase; if (fecho.linha) historia.push(fecho.linha);
          if (fecho.lugares) { lugares = {}; res.forEach((x, i) => { lugares[x.u] = [fecho.lugares[i], res.length]; }); S.fx.podio(); Festa.confete({ chuva: true, n: 200 }); }
        }
        ctx.aMeio = false;
        ctx.publicar(Object.assign({ fase: 'espera', titulo: 'Fim da ronda', msg: o.fim }, lugares ? { lugares: lugares } : {}));
        ctx.corpo.querySelector('.ev-hist').innerHTML = tabelaRondas();
        const c = ctx.corpo.querySelector('.ev-controlos'); c.innerHTML = controlos(); ligar(c);
      }
    };
  }
  const neuronio = jogoDeTurma('neuronio'), reflexo = jogoDeTurma('reflexo'), treino = jogoDeTurma('treino'), perceptrao = jogoDeTurma('perceptrao'), fundo = jogoDeTurma('fundo'), cao = jogoDeTurma('cao');

  /* =====================================================================
     3d. A turma é uma rede: reconhecer um algarismo (comum/jogos.js, secção 7)
         Cada telemóvel é um neurónio com um papel: sensor de um segmento ou
         neurónio de um algarismo. Uma ronda tem dois passos, um por camada:
         1) os sensores olham para o desenho no ecrã e respondem 0 ou 1;
         2) os neurónios dos algarismos recebem esses sinais, somam e decidem.
         Onde há vários alunos no mesmo papel, conta a maioria; onde não há
         ninguém, o computador faz de neurónio («automático»).
     ===================================================================== */
  async function rede() {
    const D = J.rede;
    const ctx = await abrirSala('A turma é uma rede: reconhecer um algarismo', 'jogo de turma');
    if (!ctx) return;
    const historia = []; let ronda = 0, turno = 0, turnoVisto = -1, bits = D.bits(4);
    const mini = () => '<div class="ev-rede-escolha"><p class="ev-k">O que a rede vai ver</p><div class="ev-rede-num">' + D.ALG.map((_, a) => '<button type="button" data-a="' + a + '"' + (D.qual(bits) === a ? ' class="sel"' : '') + '>' + a + '</button>').join('') +
      '</div><button type="button" class="ev-rede-falha">Apagar um segmento ao acaso</button><button type="button" class="ev-rede-falha ev-rede-troca">Trocar os papéis</button></div><button type="button" class="ev-ir">Mostrar à rede</button>';
    function ligar(c, aoMudar) {
      const mudar = () => { c.querySelectorAll('[data-a]').forEach(b => b.classList.toggle('sel', D.qual(bits) === +b.dataset.a)); if (aoMudar) aoMudar(); };
      c.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => { bits = D.bits(+b.dataset.a); mudar(); }));
      c.querySelector('.ev-rede-falha:not(.ev-rede-troca)').addEventListener('click', () => { const on = bits.map((v, k) => (v ? k : -1)).filter(k => k >= 0); if (on.length > 1) { bits[on[Math.floor(Math.random() * on.length)]] = 0; mudar(); } });
      c.querySelector('.ev-rede-troca').addEventListener('click', e => { turno++; e.currentTarget.textContent = 'Papéis trocados: valem na próxima ronda'; });
      c.querySelector('.ev-ir').addEventListener('click', jogar);
    }
    const tabelaRondas = () => historia.length ? '<table class="ev-turnos"><thead><tr><th>Ronda</th><th>Desenho</th><th>A rede respondeu</th><th>Neurónios que se enganaram</th></tr></thead><tbody>' + historia.map((h, k) => '<tr><td>' + (k + 1) + '</td><td>' + h[0] + '</td><td><b>' + h[1] + '</b></td><td><b>' + h[2] + '</b></td></tr>').join('') + '</tbody></table>' : '';
    ligar(espera(ctx, '<p class="ev-info">Cada telemóvel é um neurónio. Sete <b>sensores</b> vigiam um segmento cada um; dez neurónios, um por <b>algarismo</b>, somam os sinais que chegam (+1 dos seus segmentos, −1 dos outros) e disparam se a soma chegar ao limiar. Nenhum neurónio vê o algarismo inteiro. Cada telemóvel mostra <b>o lugar do seu neurónio na rede</b>, e o nome de cada um aparece aqui, ao lado do mesmo neurónio. Os papéis mantêm-se de ronda para ronda. Com menos de 17 alunos, o computador faz dos neurónios que faltam.</p>' + mini()));
    ctx.publicar({ fase: 'espera', titulo: 'Estás dentro!', msg: 'Vais ser um neurónio de uma rede. Olha para o ecrã da sala.' });

    /** Espera pelas respostas de um passo: até todos os `us` responderem ou o tempo acabar. Devolve { u: 0 | 1 }. */
    async function passo(r, us, dur, estado, barra, texto) {
      const fim = ctx.sala.agora() + dur; let msgs = {};
      while (ctx.vivo) {
        const resto = fim - ctx.sala.agora(), tem = us.filter(u => msgs[u] && (msgs[u].v === 0 || msgs[u].v === 1)).length;
        barra.style.width = Math.max(0, resto / dur * 100) + '%'; estado.innerHTML = texto + '<br><b>' + tem + '</b> de ' + us.length + ' já responderam';
        if ((us.length && tem >= us.length) || resto < -1500) break;
        await esperar(1300);
        const m = await ctx.recolher(r); if (m) msgs = m;
      }
      const out = {}; us.forEach(u => { if (msgs[u] && (msgs[u].v === 0 || msgs[u].v === 1)) out[u] = msgs[u].v; });
      return out;
    }
    /** Junta as respostas dos alunos de cada papel: a maioria decide; sem respostas, vale o valor certo (automático). */
    function camada(papeis, prefixo, chaves, resp, certo) {
      const vals = [], erros = []; let enganos = 0;
      chaves.forEach((ch, k) => {
        const v = Object.keys(papeis).filter(u => papeis[u] === prefixo + ch && resp[u] !== undefined).map(u => resp[u]);
        enganos += v.filter(x => x !== certo[k]).length;
        vals.push(v.length ? (v.filter(x => x === 1).length * 2 > v.length ? 1 : 0) : certo[k]); erros.push(vals[k] !== certo[k]);
      });
      return { vals: vals, erros: erros, enganos: enganos };
    }

    async function jogar() {
      const us = ctx.presentes();
      if (!us.length) return alert('Ainda ninguém entrou na sala.');
      ctx.aMeio = true; ctx.aoEntrar = null; ronda++;
      const papeis = D.distribuir(us, turno), quem = {}, desenho = bits.slice(), SEGS = D.SEG.split(''), ALGS = D.ALG.map((_, a) => String(a));
      us.forEach(u => { (quem[papeis[u]] = quem[papeis[u]] || []).push(primeiro(ctx.lista[u] || '?')); });
      ctx.corpo.innerHTML = '<div class="ev-jogo ev-turma"><div class="ev-palco"><div class="ev-quadro"></div></div><div class="ev-lado2"><p class="ev-k">Ronda ' + ronda + '</p><p class="ev-estado"></p><div class="ev-tempo"><span></span></div><div class="ev-controlos"></div></div><div class="ev-hist">' + tabelaRondas() + '</div></div>';
      const painel = D.painel(ctx.corpo.querySelector('.ev-quadro')), estado = ctx.corpo.querySelector('.ev-estado'), barra = ctx.corpo.querySelector('.ev-tempo span');
      painel.desenho(desenho); painel.papeis(quem); painel.sensores(null); painel.algarismos(null);
      S.musica.parar(); S.fx.contagem(0);
      // passo 0: cada um encontra o seu lugar (o telemóvel mostra o mapa da rede com «TU»; aqui, o nome está ao lado do neurónio)
      ctx.publicar({ fase: 'jogo', jogo: 'rede', ronda: ronda, passo: 0, papeis: papeis });
      for (let t = (turno !== turnoVisto ? 8 : 3); t > 0 && ctx.vivo; t--) { estado.innerHTML = 'Cada um procura <b>o seu nome</b> na rede: é o mesmo neurónio que o telemóvel mostra com «TU».<br>Começamos em <b>' + t + '</b>…'; barra.style.width = '100%'; await esperar(1000); }
      turnoVisto = turno;
      if (!ctx.vivo) return;
      // passo 1: os sensores
      ctx.publicar({ fase: 'jogo', jogo: 'rede', ronda: ronda, passo: 1, papeis: papeis });
      const r1 = await passo('k' + ronda + 'a', us.filter(u => papeis[u][0] === 's'), 20000, estado, barra, 'Passo 1 · a <b>1.ª camada</b> (sensores) olha para o desenho: o seu traço está aceso?');
      if (!ctx.vivo) return;
      const c1 = camada(papeis, 's', SEGS, r1, desenho);
      painel.sensores(c1.vals, c1.erros); S.fx.fim(true);
      estado.innerHTML = 'Os sensores dispararam. Os sinais seguem para os neurónios dos algarismos…'; await esperar(2200);
      if (!ctx.vivo) return;
      // passo 2: os neurónios dos algarismos, com os sinais que os sensores enviaram (certos ou não)
      ctx.publicar({ fase: 'jogo', jogo: 'rede', ronda: ronda, passo: 2, papeis: papeis, s: c1.vals });
      const r2 = await passo('k' + ronda + 'b', us.filter(u => papeis[u][0] === 'd'), 40000, estado, barra, 'Passo 2 · a <b>2.ª camada</b> (algarismos) recebe os sinais: a soma chega ao limiar?');
      if (!ctx.vivo) return;
      const certo2 = D.ALG.map((_, a) => D.dispara(a, c1.vals)), c2 = camada(papeis, 'd', ALGS, r2, certo2);
      const quais = painel.algarismos(c2.vals, c1.vals, c2.erros), era = D.qual(desenho), enganos = c1.enganos + c2.enganos;
      const dito = quais.length === 1 ? String(quais[0]) : quais.length ? quais.join(' e ') : 'nenhum';
      barra.style.width = '0%'; S.fx.fim(true);
      estado.innerHTML = 'Desenho: <b>' + (era >= 0 ? era : 'um algarismo com falhas') + '</b>. A rede respondeu: <b>' + dito + '</b>. ' + (enganos ? '<b>' + enganos + '</b> ' + (enganos === 1 ? 'neurónio enganou-se' : 'neurónios enganaram-se') + (c1.erros.concat(c2.erros).some(Boolean) ? ' (a tracejado, onde o engano passou).' : ', mas a maioria corrigiu.') : 'Todos os neurónios acertaram.');
      historia.push([era >= 0 ? String(era) : 'com falhas', dito, enganos]);
      ctx.aMeio = false;
      ctx.publicar({ fase: 'espera', titulo: 'A rede respondeu: ' + dito, msg: 'Olha para o ecrã da sala. Na próxima ronda ficas no mesmo neurónio.' });
      ctx.corpo.querySelector('.ev-hist').innerHTML = tabelaRondas();
      const c = ctx.corpo.querySelector('.ev-controlos'); c.innerHTML = mini(); ligar(c);
    }
  }
  /* =====================================================================
     3e. A Bolsa: de 2006 a 2011 (comum/jogos.js, secção 9)
         Seis rondas. Em cada uma: o projetor mostra a pista e abre a
         Bolsa durante 40 segundos (cada telemóvel mexe na sua carteira e
         envia-a); depois junta as carteiras, aplica as variações da ronda
         e mostra a notícia, o gráfico e os cinco primeiros. O projetor é
         quem faz as contas: o estado publicado leva a carteira de cada
         telemóvel (`cart`), para o telemóvel a desenhar. No fim, o pódio,
         e o valor final de cada um fica na folha «Avaliação contínua».
     ===================================================================== */
  async function bolsa() {
    const B = J.bolsa, NR = B.RONDAS.length, TITULO = 'A Bolsa: de 2006 a 2011';
    const ctx = await abrirSala(TITULO, 'jogo de turma');
    if (!ctx) return;
    const g = E.codigo(6), cart = {}, diario = {};          // u → carteira [dinheiro livre, 5 ativos]; u → [o que tinha e com quanto ficou, por ronda]
    let k = -1, fechar = null;
    const c0 = espera(ctx, '<p class="ev-info">Cada telemóvel recebe <b>1000 €</b> em 2006 e decide onde os põe: um banco americano, uma fábrica chinesa, um banco português, ouro ou uma aposta contra as casas. São <b>seis rondas</b>: em cada uma há uma pista no ecrã, ' + Math.round(B.DUR / 1000) + ' segundos para comprar e vender, e depois a notícia do que aconteceu. Ganha quem chegar a 2011 com mais dinheiro.</p><button type="button" class="ev-ir">Abrir a Bolsa · ronda 1 de ' + NR + '</button>');
    c0.querySelector('.ev-ir').addEventListener('click', ronda);
    ctx.tecla(e => { if (e.key === 'Enter') { const b = ctx.corpo.querySelector('.ev-ir'); if (b) { e.preventDefault(); b.click(); } } });
    ctx.publicar({ fase: 'espera', titulo: 'Estás dentro!', msg: 'Vais receber 1000 € para investir. Olha para o ecrã da sala.' });

    const copia = o => { const x = {}; Object.keys(o).forEach(u => { x[u] = o[u].slice(); }); return x; };
    function classificacao() {
      const l = Object.keys(cart).filter(u => ctx.fora.indexOf(u) < 0).map(u => ({ u: u, nome: ctx.lista[u] || '?', v: B.total(cart[u]) }));
      l.sort((a, b) => b.v - a.v || String(a.nome).localeCompare(String(b.nome), 'pt'));
      l.forEach((x, i) => { x.pos = i && l[i - 1].v === x.v ? l[i - 1].pos : i + 1; });
      return l;
    }
    const lista = (l, max, ganhos) => '<ol class="ev-rank">' + l.slice(0, max).map((x, i) => '<li class="p' + (i + 1) + '" style="grid-template-columns:40px 1fr auto 150px"><span class="ev-pos">' + x.pos + '</span><span class="ev-nome">' + esc(primeiro(x.nome)) + '</span>' +
      (ganhos && ganhos[x.u] ? '<span class="ev-ganho">' + (ganhos[x.u] > 0 ? '+' : '−') + B.euro(Math.abs(ganhos[x.u])) + '</span>' : '<span></span>') + '<b>' + B.euro(x.v) + '</b></li>').join('') + '</ol>';

    async function ronda() {
      const n = ctx.presentes().length;
      if (!n) return alert('Ainda ninguém entrou na sala.');
      k++; ctx.aMeio = true; ctx.aoEntrar = null;
      ctx.presentes().forEach(u => { if (!cart[u]) cart[u] = B.nova(); });
      const R = B.RONDAS[k], r = 'b' + k, fim = ctx.sala.agora() + B.DUR + 3000;
      ctx.publicar({ fase: 'jogo', jogo: 'bolsa', g: g, ronda: k, passo: 'decidir', fim: fim, dur: B.DUR, cart: copia(cart) });
      ctx.corpo.innerHTML = '<div class="ev-jogo ev-turma"><div class="ev-palco"><div class="ev-quadro"></div></div><div class="ev-lado2"><p class="ev-k">Ronda ' + (k + 1) + ' de ' + NR + ' · ' + esc(R.ano) + '</p><p class="ev-estado"></p><div class="ev-tempo"><span></span></div><p class="ev-info ev-quantos"></p><div class="ev-controlos"></div></div><div class="ev-hist"></div></div>';
      const graf = B.grafico(ctx.corpo.querySelector('.ev-quadro')), estado = ctx.corpo.querySelector('.ev-estado'), barra = ctx.corpo.querySelector('.ev-tempo span'), quantos = ctx.corpo.querySelector('.ev-quantos'), ctl = ctx.corpo.querySelector('.ev-controlos'), hist = ctx.corpo.querySelector('.ev-hist');
      graf.ate(k, false);
      if (k) hist.innerHTML = '<p class="ev-k">Os cinco primeiros, até agora</p>' + lista(classificacao(), 5);
      estado.innerHTML = '<b>O que se ouve dizer:</b> ' + R.pista;
      ctl.innerHTML = '<button type="button" class="ev-ir">Fechar a ronda já</button>';
      let cedo = false; ctl.querySelector('.ev-ir').addEventListener('click', () => { cedo = true; });
      S.musica.tocar('jogo');
      let msgs = {}, ultima = 0, tic = null;
      while (ctx.vivo && !cedo) {                              // a Bolsa está aberta, pelo relógio do servidor
        const resto = fim - ctx.sala.agora(), sg = Math.ceil(resto / 1000);
        if (resto <= 0) break;
        barra.style.width = Math.max(0, Math.min(100, resto / B.DUR * 100)) + '%';
        if (sg <= 5 && sg >= 1 && sg !== tic) { tic = sg; S.fx.tique(sg); S.musica.tensao(true); }
        if (Date.now() - ultima > 3000) { ultima = Date.now(); ctx.recolher(r).then(m => { if (m) { msgs = m; quantos.textContent = Object.keys(m).length + ' de ' + Object.keys(cart).length + ' já mexeram na carteira'; } }); }
        await esperar(150);
      }
      if (!ctx.vivo) return;
      S.musica.parar(); barra.style.width = '0%'; ctl.innerHTML = ''; quantos.textContent = 'A Bolsa fechou. A juntar as carteiras…';
      if (cedo) ctx.publicar({ fase: 'jogo', jogo: 'bolsa', g: g, ronda: k, passo: 'decidir', fim: ctx.sala.agora(), dur: B.DUR, cart: copia(cart) });   // fecha também nos telemóveis
      await esperar(cedo ? 3200 : 2200);                       // os telemóveis enviam a última mexida
      for (let t = 0; t < 2 && ctx.vivo; t++) { const m = await ctx.recolher(r); if (m) { msgs = m; break; } await esperar(1200); }
      if (!ctx.vivo) return;
      // as contas: quem não enviou nada (ou enviou uma carteira impossível) fica como estava
      const antes = {}, ganhos = {}, soma = B.ATIVOS.map(() => 0); let livre = 0;
      Object.keys(cart).forEach(u => {
        const m = msgs[u], a = m && B.valida(m.h, B.total(cart[u])) ? m.h : cart[u];
        antes[u] = a.slice(); cart[u] = B.aplicar(a, k); ganhos[u] = B.total(cart[u]) - B.total(a);
        livre += a[0]; a.slice(1).forEach((x, i) => { soma[i] += x; });
        (diario[u] = diario[u] || [])[k] = { a: a, v: B.total(cart[u]) };
      });
      const l = classificacao(), lugar = {}; l.forEach(x => { lugar[x.u] = x.pos; });
      const ultimaRonda = k === NR - 1;
      ctx.publicar({ fase: 'jogo', jogo: 'bolsa', g: g, ronda: k, passo: ultimaRonda ? 'fim' : 'revelar', antes: antes, cart: copia(cart), lugar: lugar, n: l.length });
      S.fx.fim(true);
      estado.innerHTML = '<b>' + esc(R.titulo) + '.</b> ' + R.texto;
      await graf.ate(k + 1, true);
      if (!ctx.vivo) return;
      const tudo = livre + soma.reduce((a, b) => a + b, 0) || 1;
      quantos.innerHTML = 'Onde estava o dinheiro da turma: ' + B.ATIVOS.map((a, i) => ({ t: a.nome.toLowerCase(), p: Math.round(soma[i] / tudo * 100), v: B.RONDAS[k].v[i] })).concat([{ t: 'dinheiro livre', p: Math.round(livre / tudo * 100), v: 0 }]).filter(x => x.p > 0).sort((a, b) => b.p - a.p).map(x => '<b>' + x.p + ' %</b> ' + x.t).join(' · ');
      hist.innerHTML = '<p class="ev-k">Os cinco primeiros · ' + l.length + (l.length === 1 ? ' investidor' : ' investidores') + '</p>' + lista(l, 5, ganhos);
      ctx.aMeio = !ultimaRonda;
      ctl.innerHTML = '<button type="button" class="ev-ir">' + (ultimaRonda ? 'Ver o pódio' : 'Ronda ' + (k + 2) + ' de ' + NR + ' →') + '</button>';
      ctl.querySelector('.ev-ir').addEventListener('click', ultimaRonda ? podio : ronda);
    }

    function podio() {
      const l = classificacao();
      S.musica.parar(); S.fx.rufar(2.7);
      setTimeout(() => { if (!ctx.vivo) return; S.fx.podio(); Festa.confete({ chuva: true, n: 240 }); const f = ctx.corpo.querySelector('.ev-fim'); if (f) f.classList.add('revelado'); }, 2750);
      ctx.corpo.innerHTML = '<div class="ev-fim suspense"><div class="ev-podio">' + [1, 0, 2].map(i => l[i] ? '<div class="ev-degrau d' + (i + 1) + '"><span>' + esc(primeiro(l[i].nome)) + '</span><b>' + B.euro(l[i].v) + '</b><i>' + (i + 1) + '.º</i></div>' : '').join('') + '</div>' +
        '<div class="ev-todos"><p class="ev-k">Classificação final · todos começaram com ' + B.euro(B.INICIO) + '</p>' + lista(l, 40) + '<p class="ev-info" style="margin-top:14px">' + B.moral() + '</p><p class="ev-guardar">A guardar na folha «Avaliação contínua»…</p></div></div>';
      const gd = ctx.corpo.querySelector('.ev-guardar');
      const linhas = l.map(x => ({ nomes: String(x.nome).split(' + '), pontos: x.v, certas: (diario[x.u] || []).filter((d, i) => d && d.v > (i ? ((diario[x.u][i - 1] || {}).v || B.INICIO) : B.INICIO)).length, total: NR,
        jogo: B.RONDAS.map((R, i) => { const d = (diario[x.u] || [])[i]; return d ? { pergunta: R.titulo, resposta: ['dinheiro livre'].concat(B.ATIVOS.map(a => a.nome.toLowerCase())).map((t, j) => d.a[j] ? t + ' ' + d.a[j] + ' €' : '').filter(Boolean).join('; ') + ' → ' + d.v + ' €', certa: d.v >= B.total(d.a) } : { pergunta: R.titulo, resposta: '(não estava)', certa: false }; }), escrita: [] }));
      async function guardar() {
        if (!linhas.length) { gd.textContent = 'Ninguém jogou: nada para guardar.'; return; }
        try { const j = await ctx.sala.lote(X.disciplina(), TITULO, linhas); if (!j || !j.ok) throw 0; gd.textContent = 'Guardado na folha «Avaliação contínua», separador «' + TITULO + '».'; }
        catch (e) { gd.innerHTML = 'Não foi possível guardar na folha. <button type="button">Tentar outra vez</button>'; gd.querySelector('button').onclick = () => { gd.textContent = 'A guardar…'; guardar(); }; }
      }
      guardar();
    }
  }
  const JOGOS = { mariposas: mariposas, fabrica: fabrica, neuronio: neuronio, reflexo: reflexo, treino: treino, perceptrao: perceptrao, rede: rede, fundo: fundo, bolsa: bolsa, cao: cao };

  /* ---------- menu «Ao vivo» (tecla J) e botões nos slides ---------- */
  function defDoSlide() {
    const slide = document.querySelector('.slide.current'); if (!slide) return null;
    const comps = E.componentes(document), n = comps.findIndex(c => slide.contains(c));
    if (n < 0) return null;
    const def = E.extrair(document, n); if (def) def.disciplina = X.disciplina();
    return def;
  }
  function menu() {
    const def = defDoSlide();
    const ov = el('<div class="esmp-ov esmp-rapida"><div class="es-caixa ev-menu"><header><div><p class="es-k">Ao vivo · a turma toda ao mesmo tempo</p><h3>O que queres jogar?</h3></div><button type="button" class="es-x">Fechar ✕</button></header>' +
      '<button type="button" data-j="quiz"' + (def ? '' : ' disabled') + '><b>Questionário deste slide</b><span>' + (def ? esc(def.titulo) + ': uma pergunta de cada vez, com classificação' : 'este slide não tem questionário nem jogo') + '</span></button>' +
      '<button type="button" data-j="mariposas"><b>Sê o pássaro</b><span>a turma caça mariposas claras e escuras durante 10 segundos (seleção natural)</span></button>' +
      '<button type="button" data-j="fabrica"><b>A fábrica de sapatos</b><span>artesãos contra linha de montagem (divisão do trabalho, produtividade)</span></button>' +
      '<button type="button" data-j="neuronio"><b>Sê um neurónio</b><span>cada telemóvel dispara quando a carga passa o limiar; a turma faz um gráfico de disparos</span></button>' +
      '<button type="button" data-j="reflexo"><b>Reagir e decidir</b><span>tempos de reação da turma, com e sem escolha (quanto tempo demora uma decisão)</span></button>' +
      '<button type="button" data-j="treino"><b>Treinar ao espelho</b><span>um gesto novo, oito alvos: a curva de aprendizagem da turma</span></button>' +
      '<button type="button" data-j="perceptrao"><b>Um neurónio que faz contas</b><span>entradas, pesos e limiar: o mesmo neurónio faz «OU» ou «E»</span></button>' +
      '<button type="button" data-j="rede"><b>A turma é uma rede</b><span>cada telemóvel é um neurónio; juntos reconhecem um algarismo</span></button>' +
      '<button type="button" data-j="fundo"><b>O fundo comum</b><span>cada telemóvel é um país: cooperar ou ficar de fora? (tratados, organizações internacionais)</span></button>' +
      '<button type="button" data-j="bolsa"><b>A Bolsa: de 2006 a 2011</b><span>cada telemóvel tem 1000 € e seis rondas para os investir (a crise de 2008, da América ao mundo)</span></button>' +
      '<button type="button" data-j="cao"><b>Treina o teu cão</b><span>uma corrida: quem ensina primeiro o cão a sentar-se, ou a salivar com a campainha (condicionamento)</span></button></div></div>');
    X.abrir(ov);
    ov.querySelector('.es-x').addEventListener('click', () => X.fechar(ov));
    ov.addEventListener('click', e => {
      if (e.target === ov) return X.fechar(ov);
      const b = e.target.closest('[data-j]'); if (!b || b.disabled) return;
      X.fechar(ov); (b.dataset.j === 'quiz' ? () => quiz(def) : JOGOS[b.dataset.j])();
    });
  }
  document.querySelectorAll('[data-esmp-jogo]').forEach(b => {
    X.isolar(b);
    b.addEventListener('click', () => { const f = JOGOS[b.dataset.esmpJogo]; if (f) f(b.dataset.esmpModo); });
  });

  window.ESMP_VIVO = { quiz: quiz, ranking: ranking, mariposas: mariposas, fabrica: fabrica, neuronio: neuronio, reflexo: reflexo, treino: treino, perceptrao: perceptrao, rede: rede, fundo: fundo, bolsa: bolsa, cao: cao, menu: menu };
})();
