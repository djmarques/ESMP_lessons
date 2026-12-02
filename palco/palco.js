/* =====================================================================
   palco/palco.js — o palco ao vivo: a aula numa moldura de tamanho fixo,
   com os riscos do professor a aparecerem em todos os ecrãs.
   ---------------------------------------------------------------------
   A mesma página serve para os dois papéis:
     · quem NÃO entrou com a conta do professor só segue (projetor, alunos);
     · quem entrou com a conta Google do professor comanda: muda de slide,
       desenha, apaga. É a base de dados que recusa as escritas dos outros
       (regras do Realtime Database), não esta página.

   O que viaja pelo Firebase (ramo «live»):
     live/estado            { f, s, p, r, w, h, n }
                            f pasta da aula · s id do slide · p passo ·
                            r deslocamento («a,b,c») · w×h tamanho do palco ·
                            z zoom partilhado («zoom,x,y»), só se o professor o ligar
     live/riscos/<slide>/<risco>   { c cor, e espessura, p: { 0: 'x,y;x,y', 1: … } }
                            coordenadas em décimos de milésimo da largura do
                            palco, medidas no conteúdo (contam com o deslocamento)
     live/toques/<toque>    { d aparelho, f, s, a: 'c' clique | 'v' valor, c caminho, v }
                            o que o professor faz dentro do slide (abrir um bloco,
                            virar um cartão, mexer num cursor); apaga-se segundos depois
                            a: 'j' lança um jogo ao vivo no ecrã da sala · a: 'r' tecla do
                            comando desse jogo (avançar, opção, fechar)
     live/janela/e          { d aparelho, f, h } o HTML das janelas abertas no aparelho do
                            professor (código QR, respostas da turma, pergunta rápida, grafo),
                            para os outros ecrãs mostrarem uma cópia que não se mexe
     live/janela/i/<hash>   as imagens dessas janelas (o código QR), guardadas uma vez

   A aula corre dentro de um <iframe> e NÃO sabe que está no palco: lê-se o
   slide e o passo pelas classes (.slide.current, ge1…geN, [data-step].on) e
   muda-se com o endereço (#id) e as setas, como faria uma pessoa. Por isso
   funciona com todos os sites das aulas sem lhes mexer.

   Ensaio sem internet: palco/?ensaio&papel=comando numa janela e
   palco/?ensaio noutra, no mesmo navegador (ver LEIA-ME.md).

   Secções: 1. utilitários · 2. ligação (Firebase ou ensaio) · 3. palco e
   aula · 4. seguir e publicar o estado · 5. riscos · 6. toques dentro do
   slide · 7. janelas espelhadas · 8. comando · 9. arranque
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- 1. Utilitários ----------------------------------------- */
  const CFG = window.PALCO_CONFIG || {};
  const RAIZ = new URL('../', document.currentScript.src).href;      // …/ESMP_lessons/
  const PAR = new URLSearchParams(location.search);
  const ENSAIO = PAR.has('ensaio');
  const U = 10000;                                // unidades por largura de palco
  const $ = s => document.querySelector(s);
  const moldura = $('#moldura'), palco = $('#palco'), quadro = $('#aula'), cv = $('#tinta'), ctx = cv.getContext('2d');
  const elEspera = $('#espera'), barra = $('#barra'), passos = $('#passos'), menu = $('#menu'), btEntrar = $('#entrar'), elAviso = $('#aviso');
  const tinteiro = $('#tinteiro'), jogoEl = $('#jogo'), lupa = $('#lupa');
  // Ecrã da sala: é onde correm os jogos ao vivo que o professor lança do telemóvel. Por omissão, qualquer
  // aparelho com rato (computador); telemóveis e tablets só acompanham. palco/?sala força, palco/?aluno impede.
  const ecraSala = PAR.has('sala') || (!PAR.has('aluno') && !matchMedia('(pointer: coarse)').matches);
  const FORMATOS = (CFG.formatos && CFG.formatos.length) ? CFG.formatos : [{ nome: 'Normal · 16:9', w: 1280, h: 720 }];
  const CORES = ['#E0732B', '#D64541', '#3C8DC9', '#6FA13F', '#1E2A33', '#FFFFFF'];
  const ESPESSURAS = [30, 55, 110];               // ≈ 4, 7 e 14 píxeis num palco de 1280

  const pastaValida = f => typeof f === 'string' && /^[a-z0-9][a-z0-9-]*(\/[a-z0-9][a-z0-9-]*)*$/.test(f);
  const idValido = s => typeof s === 'string' && /^[\w:.-]{1,80}$/.test(s);
  const inteiro = (v, min, max, d) => { v = Math.round(Number(v)); return isFinite(v) ? Math.max(min, Math.min(max, v)) : d; };
  const esperar = ms => new Promise(ok => setTimeout(ok, ms));

  let tAviso = null;
  /** Mensagem curta no fundo do ecrã. ms = 0 fica até ser substituída. */
  function aviso(texto, erro, ms) {
    clearTimeout(tAviso);
    if (!texto) { elAviso.hidden = true; return; }
    elAviso.textContent = texto; elAviso.classList.toggle('erro', !!erro); elAviso.hidden = false;
    if (ms !== 0) tAviso = setTimeout(() => { elAviso.hidden = true; }, ms || 4500);
  }
  function espera(texto) {
    elEspera.hidden = !texto; palco.hidden = !!texto;
    if (!texto) return;
    $('#espera-texto').textContent = texto;
    $('#espera-nota').textContent = (comando || texto.indexOf('À espera') !== 0) ? ''
      : ecraSala ? 'Este é um ecrã da sala: os jogos ao vivo que o professor lançar abrem aqui.' : 'Este aparelho acompanha o que o professor mostrar.';
  }

  /* ---------- 2. Ligação ---------------------------------------------- */
  /** Firebase: a mesma interface que ligarEnsaio(), para o resto do código não saber qual é. */
  async function ligarFirebase() {
    const base = 'https://www.gstatic.com/firebasejs/' + (CFG.versao || '13.4.0') + '/';
    const [A, D, AU] = await Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-database.js'), import(base + 'firebase-auth.js')]);
    const app = A.initializeApp(CFG.firebase), db = D.getDatabase(app), auth = AU.getAuth(app);
    const R = caminho => D.ref(db, 'live/' + caminho);
    return {
      aoEstado: f => D.onValue(R('estado'), s => f(s.val()), () => f(null)),
      setEstado: v => D.set(R('estado'), v),
      limpaEstado: () => D.remove(R('estado')),
      riscos(ch, h) {
        const r = R('riscos/' + ch);
        const a = D.onChildAdded(r, s => h.posto(s.key, s.val())), c = D.onChildChanged(r, s => h.posto(s.key, s.val())), t = D.onChildRemoved(r, s => h.tirado(s.key));
        return () => { a(); c(); t(); };
      },
      novaChave: ch => D.push(R('riscos/' + ch)).key,
      setRisco: (ch, k, v) => D.set(R('riscos/' + ch + '/' + k), v),
      junta: (ch, k, i, txt) => D.set(R('riscos/' + ch + '/' + k + '/p/' + i), txt),
      apaga: (ch, k) => D.remove(R('riscos/' + ch + '/' + k)),
      limpa: ch => D.remove(R('riscos/' + ch)),
      limpaTudo: () => D.remove(R('riscos')),
      aoUtilizador: f => AU.onAuthStateChanged(auth, u => f(u ? { nome: u.email || u.displayName || 'conta Google' } : null)),
      entrar: () => AU.signInWithPopup(auth, new AU.GoogleAuthProvider()),
      sair: () => AU.signOut(auth),
      // toques: cada um é um registo novo, que quem segue recebe uma vez; apaga-se passados uns segundos
      toque(v) { const r = D.push(R('toques')); setTimeout(() => D.remove(r).catch(() => {}), 5000); return D.set(r, Object.assign({ t: D.serverTimestamp() }, v)); },
      aoToque(fn) {
        let dif = 0; D.onValue(D.ref(db, '.info/serverTimeOffset'), s => { dif = s.val() || 0; });
        D.onChildAdded(R('toques'), s => { const v = s.val(); if (v && Date.now() + dif - (Number(v.t) || 0) < 6000) fn(v); });      // os antigos não se repetem
      },
      limpaToques: () => D.remove(R('toques')),
      // janelas: se o aparelho do professor perder a ligação, a cópia sai dos outros ecrãs
      setJanela(v) { if (!v) return D.remove(R('janela')); D.onDisconnect(R('janela')).remove().catch(() => {}); return D.set(R('janela/e'), v); },
      aoJanela: fn => D.onValue(R('janela/e'), s => fn(s.val()), () => fn(null)),
      setImagem: (h, url) => D.set(R('janela/i/' + h), url),
      imagem: h => D.get(R('janela/i/' + h)).then(s => s.val()),
      // as regras só deixam escrever em «live» à conta do professor: experimenta-se e vê-se
      podeEscrever: () => D.set(R('prof'), { visto: D.serverTimestamp() }).then(() => true, () => false),
      aoLigado: f => D.onValue(D.ref(db, '.info/connected'), s => f(!!s.val()))
    };
  }

  /** Ensaio: janelas do mesmo navegador a falar por BroadcastChannel, sem internet nem conta.
      ?ensaio&papel=comando faz de professor; ?ensaio só segue. Nada fica guardado. */
  function ligarEnsaio() {
    const canal = new BroadcastChannel('palco-ensaio');
    const loja = { estado: null, riscos: {}, janela: null, imgs: {} };
    let fEstado = null, fToque = null, fJanela = null, ouv = null;       // ouv = { ch, h } do slide à vista
    let comandante = PAR.get('papel') === 'comando', fConta = null;
    let n = 0;
    function faz(o) {
      if (o.t === 'estado') { loja.estado = o.v; if (fEstado) fEstado(o.v); }
      else if (o.t === 'risco') { (loja.riscos[o.ch] = loja.riscos[o.ch] || {})[o.k] = Object.assign({ p: {} }, o.v); if (ouv && ouv.ch === o.ch) ouv.h.posto(o.k, loja.riscos[o.ch][o.k]); }
      else if (o.t === 'junta') { const r = (loja.riscos[o.ch] || {})[o.k]; if (r) { r.p[o.i] = o.txt; if (ouv && ouv.ch === o.ch) ouv.h.posto(o.k, r); } }
      else if (o.t === 'apaga') { if (loja.riscos[o.ch]) delete loja.riscos[o.ch][o.k]; if (ouv && ouv.ch === o.ch) ouv.h.tirado(o.k); }
      else if (o.t === 'limpa') { const ks = Object.keys(loja.riscos[o.ch] || {}); delete loja.riscos[o.ch]; if (ouv && ouv.ch === o.ch) ks.forEach(k => ouv.h.tirado(k)); }
      else if (o.t === 'limpaTudo') { const ks = ouv ? Object.keys(loja.riscos[ouv.ch] || {}) : []; loja.riscos = {}; if (ouv) ks.forEach(k => ouv.h.tirado(k)); }
      else if (o.t === 'toque') { if (fToque) fToque(o.v); }
      else if (o.t === 'janela') { loja.janela = o.v; if (!o.v) loja.imgs = {}; if (fJanela) fJanela(o.v); }
      else if (o.t === 'imagem') { loja.imgs[o.h] = o.url; }
      else if (o.t === 'ola') { canal.postMessage({ t: 'tudo', loja: loja }); }
      else if (o.t === 'tudo' && !loja.estado && o.loja.estado) { loja.riscos = o.loja.riscos; loja.imgs = o.loja.imgs || {}; faz({ t: 'estado', v: o.loja.estado }); if (o.loja.janela) faz({ t: 'janela', v: o.loja.janela }); }
    }
    const manda = o => { if (!comandante) return Promise.reject(new Error('sem permissão')); faz(o); canal.postMessage(o); return Promise.resolve(); };
    canal.onmessage = e => faz(e.data);
    return Promise.resolve({
      aoEstado(f) { fEstado = f; canal.postMessage({ t: 'ola' }); setTimeout(() => { if (!loja.estado) f(null); }, 250); },
      setEstado: v => manda({ t: 'estado', v: v }),
      limpaEstado: () => manda({ t: 'estado', v: null }),
      riscos(ch, h) { ouv = { ch: ch, h: h }; Object.keys(loja.riscos[ch] || {}).forEach(k => h.posto(k, loja.riscos[ch][k])); return () => { if (ouv && ouv.ch === ch) ouv = null; }; },
      novaChave: () => Date.now().toString(36) + '-' + (n++).toString(36).padStart(4, '0'),
      setRisco: (ch, k, v) => manda({ t: 'risco', ch: ch, k: k, v: v }),
      junta: (ch, k, i, txt) => manda({ t: 'junta', ch: ch, k: k, i: i, txt: txt }),
      apaga: (ch, k) => manda({ t: 'apaga', ch: ch, k: k }),
      limpa: ch => manda({ t: 'limpa', ch: ch }),
      limpaTudo: () => manda({ t: 'limpaTudo' }),
      toque: v => manda({ t: 'toque', v: v }),
      aoToque(fn) { fToque = fn; },
      limpaToques: () => Promise.resolve(),
      setJanela: v => manda({ t: 'janela', v: v }),
      aoJanela(fn) { fJanela = fn; if (loja.janela) fn(loja.janela); },
      setImagem: (h, url) => manda({ t: 'imagem', h: h, url: url }),
      imagem: h => Promise.resolve(loja.imgs[h] || null),
      aoUtilizador(f) { fConta = f; f(comandante ? { nome: 'ensaio (sem conta)' } : null); },
      entrar: () => Promise.reject(new Error('ensaio')),
      sair() { comandante = false; if (fConta) fConta(null); return Promise.resolve(); },
      podeEscrever: () => Promise.resolve(comandante),
      aoLigado: f => f(true)
    });
  }

  /* ---------- 3. Palco e aula ----------------------------------------- */
  let T = null;                         // a ligação (secção 2); null se não houver
  let comando = false, quem = null;     // esta página pode escrever? com que conta?
  let palcoW = FORMATOS[0].w, palcoH = FORMATOS[0].h;
  let f = null;                         // pasta da aula que está no palco ('' = página inicial)
  let aCarregar = null;                 // pasta pedida e ainda não carregada
  let win = null, doc = null, pronto = false;
  let atual = null;                     // { s, p, r:[a,b,c] } lido da aula
  let conhecido = null;                 // último estado visto na base de dados (ou publicado por mim)
  let modo = 'mexer';                   // 'mexer': o dedo toca no slide (por omissão) · 'caneta': o dedo desenha
  let zoom = 1, zx = 0, zy = 0;         // zoom deste aparelho e ponto do palco que fica ao centro
  let zoomTodos = false;                // o professor quer o seu zoom também nos outros ecrãs
  let zoomRemoto = false;               // o zoom que tenho veio do professor
  let lupaAberta = false, jogoAberto = false;
  const area = { w: 1, h: 1, s0: 1 };   // espaço livre para o palco e escala que o faz caber inteiro
  const NIVEIS = [1, 1.25, 1.5, 2, 2.5, 3, 4];

  /** Reparte o ecrã entre o palco e o comando, e assenta o palco no espaço que sobra. */
  function medir() {
    const deitado = innerWidth >= innerHeight;
    document.body.classList.toggle('deitado', deitado);
    document.body.classList.toggle('em-pe', !deitado);
    document.body.classList.toggle('com-barra', comando);
    pintarModo();
    // B: ferramentas (ou comando do jogo) · P: anterior e seguinte · C: caneta, só enquanto se desenha
    const B = comando ? (jogoAberto ? (deitado ? 150 : 200) : (deitado ? 100 : 78)) : 0;
    const P = comando ? (deitado ? 92 : 84) : 0;
    const C = comando && modo === 'caneta' && !jogoAberto ? (deitado ? 96 : 60) : 0;
    const raiz = document.documentElement.style;
    raiz.setProperty('--barra', B + 'px'); raiz.setProperty('--passos', P + 'px'); raiz.setProperty('--tinteiro', C + 'px');
    area.w = innerWidth - (deitado ? B + P + C : 0); area.h = innerHeight - (deitado ? 0 : B + P + C);
    area.s0 = Math.min(area.w / palcoW, area.h / palcoH);
    palco.style.width = palcoW + 'px'; palco.style.height = palcoH + 'px';
    assentar(true);
  }

  /** Aplica o zoom e a posição ao palco. nitidez: refaz também a tela dos riscos (só no fim de um gesto, que é caro). */
  function assentar(nitidez) {
    zoom = Math.max(1, Math.min(4, zoom));
    if (zoom === 1) { zx = palcoW / 2; zy = palcoH / 2; }
    const e = area.s0 * zoom, W = palcoW * e, H = palcoH * e;
    let tx = area.w / 2 - zx * e, ty = area.h / 2 - zy * e;
    tx = W <= area.w ? (area.w - W) / 2 : Math.min(0, Math.max(area.w - W, tx));      // nunca mostra para lá das margens do palco
    ty = H <= area.h ? (area.h - H) / 2 : Math.min(0, Math.max(area.h - H, ty));
    zx = (area.w / 2 - tx) / e; zy = (area.h / 2 - ty) / e;
    palco.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + e + ')';
    if (nitidez) {
      const q = Math.max(1, Math.min(3, (window.devicePixelRatio || 1) * e, Math.sqrt(6e6 / (palcoW * palcoH))));
      const w = Math.round(palcoW * q), h = Math.round(palcoH * q);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      pintar();
    }
    pintarLupa();
  }

  /** Muda o zoom mantendo no sítio o ponto (cx, cy) desta página; sem ponto, o centro do palco à vista. */
  function zoomEm(novo, cx, cy) {
    const r = moldura.getBoundingClientRect(), m = palco.getBoundingClientRect(), e1 = area.s0 * zoom;
    if (cx == null) { cx = r.left + area.w / 2; cy = r.top + area.h / 2; }
    const px = (cx - m.left) / e1, py = (cy - m.top) / e1;                    // ponto do palco debaixo de (cx, cy)
    zoom = Math.max(1, Math.min(4, novo));
    const e = area.s0 * zoom;
    zx = (area.w / 2 - (cx - r.left - px * e)) / e; zy = (area.h / 2 - (cy - r.top - py * e)) / e;
    assentar(true); zoomMeu();
  }
  /** O zoom passou a ser o que eu escolhi: se o professor o partilha, publica-o. */
  function zoomMeu() { zoomRemoto = false; pintarLupa(); if (comando && zoomTodos) publicar(false); }

  function pintarLupa() {
    const pct = Math.round(zoom * 100) + '%';
    $('#nivel').textContent = pct;
    $('#nivel-tecla').textContent = zoom > 1.001 ? pct : '';
    lupa.hidden = !((comando && lupaAberta) || (zoom > 1.001 && !zoomRemoto));       // quem aproximou tem sempre como voltar
  }

  /* Dois dedos no palco: aproximar, afastar e mover. Um dedo continua a tocar no slide (ou a desenhar). */
  let belisco = null, engolir = false;
  function ligarBelisco(alvo, dentro) {
    // dentro da aula as posições vêm no referencial da aula: passam-se para o desta página
    const pt = t => { if (!dentro) return { x: t.clientX, y: t.clientY }; const m = palco.getBoundingClientRect(), k = m.width / palcoW; return { x: m.left + t.clientX * k, y: m.top + t.clientY * k }; };
    const o = { capture: true, passive: false };
    alvo.addEventListener('touchstart', e => {
      if (e.touches.length !== 2) return;
      e.preventDefault(); e.stopPropagation(); abortarRisco();
      const a = pt(e.touches[0]), b = pt(e.touches[1]), m = palco.getBoundingClientRect(), r = moldura.getBoundingClientRect(), e1 = area.s0 * zoom;
      const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
      belisco = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, zoom: zoom, px: (cx - m.left) / e1, py: (cy - m.top) / e1, ox: r.left, oy: r.top };
      engolir = true;
    }, o);
    alvo.addEventListener('touchmove', e => {
      if (!engolir) return;
      e.preventDefault(); e.stopPropagation();
      if (!belisco || e.touches.length < 2) return;
      const a = pt(e.touches[0]), b = pt(e.touches[1]);
      zoom = Math.max(1, Math.min(4, belisco.zoom * (Math.hypot(a.x - b.x, a.y - b.y) || 1) / belisco.d));
      const e2 = area.s0 * zoom;                                            // o ponto que estava debaixo dos dedos continua debaixo deles
      zx = (area.w / 2 - ((a.x + b.x) / 2 - belisco.ox - belisco.px * e2)) / e2; zy = (area.h / 2 - ((a.y + b.y) / 2 - belisco.oy - belisco.py * e2)) / e2;
      zoomRemoto = false; assentar(false);
    }, o);
    const fim = e => {
      if (!engolir) return;
      e.preventDefault(); e.stopPropagation();                               // a aula não vê o fim do gesto (senão mudava de slide)
      if (belisco && e.touches.length < 2) { belisco = null; if (zoom < 1.06) zoom = 1; assentar(true); zoomMeu(); }
      if (e.touches.length === 0) engolir = false;
    };
    alvo.addEventListener('touchend', fim, o); alvo.addEventListener('touchcancel', fim, o);
    // computador: Ctrl + roda do rato, ou o gesto de aproximar do painel tátil
    alvo.addEventListener('wheel', e => {
      if (!e.ctrlKey) return;
      e.preventDefault(); e.stopPropagation();
      const c = pt(e); zoomEm(zoom * Math.exp(-e.deltaY / 240), c.x, c.y);
    }, o);
  }
  ligarBelisco(moldura, false);

  /** A caneta só apanha os toques quando há um slide à vista: na página inicial o dedo tem de chegar aos cartões das aulas. */
  function pintarModo() { document.body.classList.toggle('caneta', comando && modo === 'caneta' && !!atual); }

  /** Abre uma aula no palco ('' abre a página inicial, para escolher). */
  function abrirAula(pasta, slide) {
    if (pasta && !pastaValida(pasta)) return;
    aCarregar = pasta; pronto = false; doc = win = null; atual = null; seguirChave(); pintarModo();
    espera(null);
    quadro.src = RAIZ + (pasta ? pasta + '/' : '') + 'index.html' + (slide && idValido(slide) ? '#' + slide : '');
  }

  /** Os três sítios onde uma aula pode deslizar: o palco dela, o slide à vista e a página. */
  function rolos() {
    const sl = doc.querySelector('.slide.current');
    return [doc.querySelector('.stage, #stage'), sl, doc.scrollingElement];
  }

  /** Lê da aula o slide à vista, o passo e o deslocamento. null se não for uma aula. */
  function ler() {
    if (!doc) return null;
    const sl = doc.querySelector('.slide.current');
    if (!sl || !sl.id) return null;
    let ge = 0; while (sl.classList.contains('ge' + (ge + 1))) ge++;
    let on = 0; sl.querySelectorAll('[data-step].on').forEach(e => { on = Math.max(on, Number(e.dataset.step) || 0); });
    return { s: sl.id, p: Math.max(ge, on), r: rolos().map(e => e ? Math.round(e.scrollTop) : 0) };
  }

  /** Carrega numa tecla dentro da aula, como se fosse o teclado. */
  function tecla(k) {
    if (!doc || !doc.body) return;
    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  }

  function ecraInteiro() {
    const d = document;
    if (d.fullscreenElement) d.exitFullscreen();
    else if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().catch(() => {});
  }

  /** A aula acabou de carregar dentro do palco: liga os observadores. */
  quadro.addEventListener('load', () => {
    try { win = quadro.contentWindow; doc = win.document; void doc.body.id; } catch (e) { win = doc = null; return; }
    if (win.location.href === 'about:blank') { win = doc = null; return; }      // palco esvaziado (ecrã de espera)
    const cam = decodeURI(win.location.pathname), raiz = decodeURI(new URL(RAIZ).pathname);
    f = cam.indexOf(raiz) === 0 ? cam.slice(raiz.length).replace(/index\.html$/, '').replace(/\/+$/, '') : '';
    aCarregar = null; pronto = true; atual = null;
    new win.MutationObserver(agendar).observe(doc.documentElement, { subtree: true, attributes: true, attributeFilter: ['class'] });
    doc.addEventListener('scroll', agendar, true);
    ligarBelisco(doc, true);
    if (ecraSala) win.alert = m => aviso(String(m), false, 7000);          // um aviso da aula não pode prender o ecrã da sala à espera de um clique
    // F dentro da aula: o ecrã inteiro tem de ser o desta página, não o da moldura
    win.addEventListener('keydown', e => {
      if ((e.key === 'f' || e.key === 'F') && !e.altKey && !e.ctrlKey && !e.metaKey && !(e.target.closest && e.target.closest('input, textarea, select'))) { e.preventDefault(); e.stopImmediatePropagation(); ecraInteiro(); }
    }, true);
    doc.addEventListener('click', aoClicar, true);
    doc.addEventListener('input', aoEscrever, true);
    new win.MutationObserver(agendarEspelho).observe(doc.body, { childList: true, subtree: true, attributes: true, characterData: true });
    doc.addEventListener('input', agendarEspelho, true); doc.addEventListener('change', agendarEspelho, true);
    if (ultimoEspelho && comando && T) T.setJanela(null).catch(() => {});      // a aula recarregou: as janelas que eu tinha aberto já não existem
    ultimoEspelho = ''; pintarEspelho();
    atual = ler(); seguirChave(); pintar(); pintarModo();
    if (!atual) {                                         // página inicial ou outra: nada a seguir
      if (comando && f === '') aviso('Toca numa aula para a abrir em todos os ecrãs.', false, 6000);
      return;
    }
    if (conhecido && conhecido.f === f) aplicar(conhecido);
    else if (comando) publicar(true);
  });

  /* ---------- 4. Seguir e publicar o estado --------------------------- */
  let aplicando = false, vez = 0, pend = false, ultimaPub = 0, tPub = null;

  function agendar() { if (pend) return; pend = true; setTimeout(() => { pend = false; observar(); }, 30); }

  /** Algo mudou na aula deste aparelho: acerta os riscos e, se for o professor, publica. */
  function observar() {
    if (!pronto || aplicando) return;
    const e = ler(); if (!e) return;
    const mudou = !atual || e.s !== atual.s || e.p !== atual.p || e.r.join() !== atual.r.join();
    atual = e;
    if (!mudou) return;
    seguirChave(); pintar();
    if (comando) publicar(false);
  }

  /** Publica o estado desta aula. forcar = publica mesmo que seja igual (os outros voltam a acertar por mim). */
  function publicar(forcar) {
    if (!T || !comando || aSair || !pronto || !atual || !pastaValida(f)) return;
    const r = atual.r.join(',');
    const z = zoomTodos && zoom > 1.001 ? [zoom.toFixed(2), Math.round(zx), Math.round(zy)].join(',') : '';
    const igual = conhecido && conhecido.f === f && conhecido.s === atual.s && conhecido.p === atual.p && conhecido.r.join(',') === r && conhecido.w === palcoW && conhecido.h === palcoH && (conhecido.z || '') === z;
    if (igual && !forcar) return;
    const agora = Date.now();
    if (!forcar && agora - ultimaPub < 90) { clearTimeout(tPub); tPub = setTimeout(() => publicar(false), 90); return; }   // deslizar não enche a ligação
    ultimaPub = agora;
    conhecido = { f: f, s: atual.s, p: atual.p, r: atual.r.slice(), w: palcoW, h: palcoH, z: z };
    const est = { f: f, s: atual.s, p: atual.p, r: r, w: palcoW, h: palcoH, n: agora };
    if (z) est.z = z;
    T.setEstado(est).catch(falhou);
  }

  function falhou() { aviso('Não foi possível enviar. Verifica a ligação e se entraste com a conta do professor.', true); }

  /** Confirma que um estado vindo da base de dados tem a forma esperada. */
  function valida(e) {
    if (!e || !pastaValida(e.f) || !idValido(e.s)) return null;
    const r = String(e.r || '').split(',').slice(0, 3).map(v => inteiro(v, 0, 1e6, 0)); while (r.length < 3) r.push(0);
    const w = inteiro(e.w, 320, 3840, FORMATOS[0].w), h = inteiro(e.h, 240, 2160, FORMATOS[0].h);
    const zp = String(e.z || '').split(',').map(Number);
    const zv = zp.length === 3 && zp.every(isFinite) && zp[0] > 1 ? [Math.min(4, zp[0]), Math.max(0, Math.min(w, zp[1])), Math.max(0, Math.min(h, zp[2]))] : null;
    return { f: e.f, s: e.s, p: inteiro(e.p, 0, 500, 0), r: r, w: w, h: h, zv: zv, z: zv ? [zv[0].toFixed(2), Math.round(zv[1]), Math.round(zv[2])].join(',') : '' };
  }

  /** Esvazia o palco e mostra uma mensagem (ninguém está a dar aula). */
  function esvaziar(texto) {
    aCarregar = null; pronto = false; doc = win = null; f = null; atual = null; seguirChave(); pintarModo();
    quadro.src = 'about:blank';
    espera(texto);
  }

  /** O professor terminou a aula (saiu da conta): já não há estado para seguir. */
  function semEstado() {
    conhecido = null;
    if (!arrancou || comando) return;                       // outro aparelho do professor continua com o que tem aberto
    if (pastaValida(f) || pastaValida(aCarregar)) esvaziar('À espera do professor…');     // quem está no menu das aulas fica lá
  }

  /** Chegou um estado da base de dados (o meu próprio também passa por aqui). */
  function recebe(bruto) {
    const e = valida(bruto); if (!e) return;
    conhecido = e;
    if (!arrancou) return;
    if (e.w !== palcoW || e.h !== palcoH) { palcoW = e.w; palcoH = e.h; pintarFormato(); medir(); }
    if (!comando) {                                         // zoom que o professor quis mostrar a todos
      if (e.zv) { zoom = e.zv[0]; zx = e.zv[1]; zy = e.zv[2]; zoomRemoto = true; assentar(true); }
      else if (zoomRemoto) { zoomRemoto = false; zoom = 1; assentar(true); }
    }
    if (aCarregar !== null) { if (aCarregar !== e.f) abrirAula(e.f, e.s); return; }       // ao carregar, aplica o conhecido
    if (e.f !== f) { abrirAula(e.f, e.s); return; }
    aplicar(e);
  }

  /** Leva a aula deste aparelho para o slide, o passo e o deslocamento pedidos. */
  async function aplicar(e) {
    if (!pronto || !doc) return;
    const minha = ++vez; aplicando = true;
    try {
      let c = ler();
      if (!c || c.s !== e.s) {
        if (!doc.getElementById(e.s)) return;
        win.location.hash = '#' + e.s;                      // a aula muda de slide no «hashchange», que não é imediato
        for (let i = 0; i < 60; i++) { await esperar(20); if (minha !== vez || !doc) return; c = ler(); if (c && c.s === e.s) break; }
        if (!c || c.s !== e.s) return;
      }
      let parado = 0;
      for (let i = 0; i < 200 && c.p !== e.p; i++) {
        tecla(c.p < e.p ? 'ArrowRight' : 'ArrowLeft');
        const d = ler();
        if (!d || d.s !== e.s) { win.location.hash = '#' + e.s; break; }      // passou para o slide do lado: volta e desiste do passo
        parado = d.p === c.p ? parado + 1 : 0; if (parado > 4) break;
        c = d;
      }
      rolos().forEach((x, i) => { if (x && Math.abs(x.scrollTop - e.r[i]) > 1) x.scrollTop = e.r[i]; });
    } finally {
      if (minha === vez) { aplicando = false; atual = ler(); seguirChave(); pintar(); }
    }
  }

  /* ---------- 5. Riscos ------------------------------------------------ */
  const riscos = new Map();             // riscos do slide à vista: chave → { c, e, pts }
  let chave = null, desliga = null;     // slide cujos riscos estou a ouvir
  let meu = null;                       // risco que estou a fazer agora
  let cor = CORES[0], esp = ESPESSURAS[1], porPintar = false;

  const chaveDe = (pasta, slide) => pasta.replace(/\//g, '~') + '|' + slide.replace(/[.#$\[\]\/]/g, '_');

  /** Passa a ouvir os riscos do slide que está à vista. */
  function seguirChave() {
    const ch = (pronto && atual && pastaValida(f)) ? chaveDe(f, atual.s) : null;
    if (ch === chave) return;
    if (desliga) desliga(); desliga = null; riscos.clear(); chave = ch;
    if (ch && T) desliga = T.riscos(ch, {
      posto(k, v) { if (meu && meu.k === k) return; riscos.set(k, lerRisco(v)); pintar(); },
      tirado(k) { riscos.delete(k); pintar(); }
    });
  }

  function lerRisco(v) {
    v = v || {};
    const pts = [], p = v.p || {};
    Object.keys(p).sort((a, b) => a - b).forEach(k => String(p[k]).split(';').forEach(par => {
      const xy = par.split(','), x = Number(xy[0]), y = Number(xy[1]);
      if (xy.length === 2 && isFinite(x) && isFinite(y)) pts.push([x, y]);
    }));
    return { c: /^#[0-9a-fA-F]{6}$/.test(v.c) ? v.c : CORES[0], e: inteiro(v.e, 5, 400, ESPESSURAS[1]), pts: pts };
  }

  // pinta no próximo fotograma; se a janela estiver tapada (o navegador suspende os fotogramas), pinta daí a um instante
  function pintar() {
    if (porPintar) return; porPintar = true;
    let feito = false;
    const agora = () => { if (feito) return; feito = true; porPintar = false; pintarJa(); };
    requestAnimationFrame(agora); setTimeout(agora, 120);
  }
  function pintarJa() {
    const q = cv.width / palcoW, k = palcoW / U;
    const dy = atual ? atual.r.reduce((a, b) => a + b, 0) : 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.setTransform(q, 0, 0, q, 0, 0);
    const um = r => {
      const P = r.pts; if (!P.length) return;
      ctx.strokeStyle = r.c; ctx.fillStyle = r.c; ctx.lineWidth = r.e * k; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const X = i => P[i][0] * k, Y = i => P[i][1] * k - dy;
      ctx.beginPath();
      if (P.length === 1) { ctx.arc(X(0), Y(0), r.e * k / 2, 0, 7); ctx.fill(); return; }
      ctx.moveTo(X(0), Y(0));
      for (let i = 1; i < P.length - 1; i++) ctx.quadraticCurveTo(X(i), Y(i), (X(i) + X(i + 1)) / 2, (Y(i) + Y(i + 1)) / 2);   // curva suave pelos pontos médios
      ctx.lineTo(X(P.length - 1), Y(P.length - 1)); ctx.stroke();
    };
    riscos.forEach(um);
    if (meu) um(meu);
  }

  /** Posição do dedo ou da caneta, em unidades do palco e contando com o deslocamento. */
  function ponto(e) {
    const b = cv.getBoundingClientRect();
    const dy = atual ? atual.r.reduce((a, c) => a + c, 0) : 0;
    return [Math.round((e.clientX - b.left) / b.width * U), Math.round(((e.clientY - b.top) / b.height * palcoH + dy) / palcoW * U)];
  }
  function enviarPontos() {
    if (!meu || meu.env >= meu.pts.length) return;
    const novos = meu.pts.slice(meu.env); meu.env = meu.pts.length;
    T.junta(meu.ch, meu.k, meu.i++, novos.map(p => p.join(',')).join(';')).catch(falhou);
  }
  /** Um segundo dedo pousou: afinal era um gesto de zoom, não um risco. */
  function abortarRisco() {
    if (!meu) return;
    clearInterval(meu.t); T.apaga(meu.ch, meu.k).catch(() => {});
    meu = null; pintar();
  }
  cv.addEventListener('pointerdown', e => {
    if (!comando || modo !== 'caneta' || e.button || meu || engolir || !chave || !T) return;
    e.preventDefault();
    try { cv.setPointerCapture(e.pointerId); } catch (x) { /* sem captura */ }
    meu = { k: T.novaChave(chave), ch: chave, c: cor, e: esp, pts: [ponto(e)], env: 0, i: 0, dedo: e.pointerId, t: 0 };
    publicar(true);                                           // quem se desviou volta ao meu slide antes de ver o risco
    T.setRisco(meu.ch, meu.k, { c: cor, e: esp, t: Date.now() }).catch(falhou);
    enviarPontos(); meu.t = setInterval(enviarPontos, 50);    // o risco vai seguindo aos bocadinhos enquanto é feito
    pintar();
  });
  cv.addEventListener('pointermove', e => {
    if (!meu || e.pointerId !== meu.dedo) return;
    (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(x => {
      const p = ponto(x), u = meu.pts[meu.pts.length - 1];
      if (Math.hypot(p[0] - u[0], p[1] - u[1]) >= 12) meu.pts.push(p);
    });
    pintar();
  });
  function fimRisco(e) {
    if (!meu || e.pointerId !== meu.dedo) return;
    clearInterval(meu.t); enviarPontos();
    if (meu.ch === chave) riscos.set(meu.k, { c: meu.c, e: meu.e, pts: meu.pts });
    meu = null; pintar();
  }
  cv.addEventListener('pointerup', fimRisco); cv.addEventListener('pointercancel', fimRisco);

  /* ---------- 6. Toques dentro do slide -------------------------------- */
  /* No modo «Mexer», o que o professor faz dentro do slide repete-se nos outros
     ecrãs: cliques (abrir um bloco, virar um cartão, escolher uma opção) e valores
     (cursores, listas, caixas de texto). Cada elemento é indicado pelo caminho
     desde o slide («2.0.3» = 3.º filho, 1.º filho, 4.º filho), que é igual em
     todos os aparelhos porque a página é a mesma.
     Ficam de fora, de propósito: os jogos (.game), as janelas que se abrem por
     cima do slide (código QR, respostas da turma, ao vivo) e as ligações que
     abrem outra página. Essas continuam a ser de cada aparelho. */
  const MEU = Math.random().toString(36).slice(2, 10);       // este aparelho (para não repetir os meus próprios toques)
  const FORA = '.game, [data-esmp-jogo], a[target="_blank"], a[href]:not([href^="#"])';      // [data-esmp-jogo] segue por lancarNaSala
  const janelas = () => Array.prototype.filter.call(doc.body.children, e => e.matches('.esmp-ov, .phone-modal:not([hidden])')).length;

  /** Caminho de um elemento desde o slide, ou null se não estiver dentro dele. */
  function caminhoDe(slide, el) {
    const c = [];
    for (let x = el; x !== slide; x = x.parentElement) {
      if (!x || !x.parentElement) return null;
      c.unshift(Array.prototype.indexOf.call(x.parentElement.children, x));
    }
    return c.join('.');
  }
  function elementoEm(slide, c) {
    let x = slide;
    if (c !== '') for (const i of c.split('.')) { x = x.children[Number(i)]; if (!x) return null; }
    return x;
  }
  /** O slide à vista e o alvo, se o toque for dos que se repetem nos outros ecrãs. */
  function alvoDe(e) {
    if (!comando || !T || !e.isTrusted || !pastaValida(f)) return null;            // isTrusted: só o que o professor fez com o dedo, não as repetições
    const sl = doc.querySelector('.slide.current'), el = e.target;
    if (!sl || !sl.id || !el || !el.closest || !sl.contains(el) || el.closest(FORA)) return null;
    const c = caminhoDe(sl, el);
    return c === null ? null : { s: sl.id, c: c, el: el };
  }
  let abridor = null;                   // botão do slide que abriu a janela de código QR que tenho aberta
  function aoClicar(e) {
    if (lancarNaSala(e)) return;
    const a = alvoDe(e);
    const sl = doc.querySelector('.slide.current'), el = e.target;
    const cand = (comando && e.isTrusted && sl && sl.id && el && el.closest && sl.contains(el)) ? { s: sl.id, c: caminhoDe(sl, el) } : null;
    if (!a && !cand) return;
    const antes = janelas();
    setTimeout(() => {                                       // depois de a aula tratar o clique
      if (!doc) return;
      if (janelas() > antes) { if (cand && cand.c !== null) abridor = cand; return; }      // abriu uma janela por cima do slide: é só deste aparelho (vai em cópia)
      if (a) T.toque({ d: MEU, f: f, s: a.s, a: 'c', c: a.c }).catch(() => {});
    }, 0);
  }

  /* Jogos ao vivo. A sala do jogo (com os nomes de quem entra, a música e as animações) corre no ECRÃ DA SALA,
     como sempre correu. No telemóvel ou tablet do professor, carregar em «Jogar ao vivo», num botão de jogo do
     slide ou numa opção do menu «Ao vivo» não abre a sala aqui: pede ao ecrã da sala que a abra, e este
     aparelho passa a comando (avançar, opções, fechar). Nenhum nome de aluno passa pela base de dados. */
  function lancarNaSala(e) {
    if (!comando || !T || !e.isTrusted || ecraSala || !pastaValida(f)) return false;
    const el = e.target; if (!el || !el.closest) return false;
    const sl = doc.querySelector('.slide.current'); if (!sl || !sl.id) return false;
    const noSlide = el.closest('[data-esmp-jogo]'), naJanela = el.closest('.esmp-sessao .es-vivo [data-v="quiz"]'), noMenu = el.closest('.ev-menu [data-j]');
    if (!noSlide && !naJanela && !noMenu) return false;
    e.preventDefault(); e.stopImmediatePropagation();          // a aula deste aparelho não chega a tratar o clique
    let v = null;
    if (noSlide) { const c = sl.contains(noSlide) ? caminhoDe(sl, noSlide) : null; if (c !== null) v = { t: 'slide', s: sl.id, c: c }; }
    else if (naJanela) { if (abridor && abridor.s === sl.id) v = { t: 'sessao', s: sl.id, c: abridor.c }; }
    else if (/^(quiz|mariposas|fabrica)$/.test(noMenu.dataset.j)) v = { t: 'menu', s: sl.id, j: noMenu.dataset.j };
    if (!v) { aviso('Não consegui passar este jogo para o ecrã da sala. Lança-o no computador.', true, 7000); return true; }
    const jan = el.closest('.esmp-ov'), x = jan && jan.querySelector('.es-x'); if (x) x.click();      // fecha a janela deste aparelho
    T.toque(Object.assign({ d: MEU, f: f, a: 'j' }, v)).catch(falhou);
    abrirComandoJogo();
    return true;
  }

  const topo = sel => Array.prototype.filter.call(doc.body.children, x => x.matches(sel)).pop() || null;
  const ateQue = (teste, ms) => new Promise(ok => { const t0 = Date.now(); (function ver() { let r = null; try { r = doc ? teste() : null; } catch (x) { r = null; } if (r || Date.now() - t0 > ms) ok(r || null); else setTimeout(ver, 120); })(); });
  /** Clica como o professor clicaria: as perguntas «tens a certeza?» da aula ficam respondidas com sim (ele já confirmou no telemóvel). */
  function clicarSim(el) { const c = win.confirm; win.confirm = () => true; try { el.click(); } finally { win.confirm = c; } }

  /** Ecrã da sala: chegou uma ordem do professor para lançar ou comandar um jogo ao vivo. */
  async function recebeComando(v) {
    if (!ecraSala || v.d === MEU || !pronto || !doc || v.f !== f) return;
    if (v.a === 'j') {
      if (!idValido(v.s)) return;
      await ateQue(() => !aplicando && atual && atual.s === v.s, 3000);
      if (!doc || !atual || atual.s !== v.s) return;
      const sl = doc.getElementById(v.s);
      if (v.t === 'slide' || v.t === 'sessao') {
        if (typeof v.c !== 'string' || !/^(\d+(\.\d+){0,60})?$/.test(v.c)) return;
        const el = sl && elementoEm(sl, v.c); if (!el) return;
        clicarSim(el);
        if (v.t === 'sessao') {                                  // abriu a janela do código QR: agora «Jogar ao vivo»
          const b = await ateQue(() => { const o = topo('.esmp-sessao'), x = o && o.querySelector('.es-vivo [data-v="quiz"]'); return x && !x.hidden ? x : null; }, 8000);
          if (b) clicarSim(b);
          else { const o = doc && topo('.esmp-sessao'), x = o && o.querySelector('.es-x'); if (x) x.click(); aviso('Esta atividade não tem jogo ao vivo.', true, 7000); }
        }
      } else if (v.t === 'menu' && /^(quiz|mariposas|fabrica)$/.test(v.j)) {
        const d = doc.querySelector('.esmp-doca [data-f="j"]'); if (!d) return;
        d.click();
        const b = await ateQue(() => { const o = topo('.esmp-rapida'), x = o && o.querySelector('.ev-menu [data-j="' + v.j + '"]'); return x && !x.disabled ? x : null; }, 6000);
        if (b) clicarSim(b);
      }
    } else if (v.a === 'r') {
      const o = topo('.esmp-vivo'); if (!o) return;
      if (v.b === 'ir') { const b = o.querySelector('.ev-corpo .ev-ir'); if (b) clicarSim(b); }
      else if (v.b === 'modo') { const b = o.querySelectorAll('.ev-modos button')[inteiro(v.n, 0, 9, 0)]; if (b) clicarSim(b); }
      else if (v.b === 'x') { const b = o.querySelector('.ev-x'); if (b) clicarSim(b); }
    }
  }
  const valores = new Map(); let tValores = null;
  function aoEscrever(e) {
    const a = alvoDe(e); if (!a) return;
    if (!a.el.matches('input, select, textarea') || /^(checkbox|radio|file|password)$/.test(a.el.type)) return;   // caixas de assinalar seguem pelo clique
    valores.set(a.s + '|' + a.c, { d: MEU, f: f, s: a.s, a: 'v', c: a.c, v: String(a.el.value).slice(0, 2000) });
    if (!tValores) tValores = setTimeout(() => {             // um cursor a ser arrastado manda, no máximo, um valor a cada 70 ms
      tValores = null; valores.forEach(v => T.toque(v).catch(() => {})); valores.clear();
    }, 70);
  }

  /** Chegou um toque do professor: repete-o na aula deste aparelho. */
  function recebeToque(v, tentativa) {
    if (v && (v.a === 'j' || v.a === 'r')) { recebeComando(v); return; }
    if (!v || v.d === MEU || !pronto || !doc || v.f !== f || !idValido(v.s) || typeof v.c !== 'string' || !/^(\d+(\.\d+){0,60})?$/.test(v.c)) return;
    if (aplicando || !atual || atual.s !== v.s) {            // ainda a chegar a esse slide: espera um instante
      if ((tentativa || 0) < 8) setTimeout(() => recebeToque(v, (tentativa || 0) + 1), 120);
      return;
    }
    const sl = doc.getElementById(v.s), el = sl && elementoEm(sl, v.c);
    if (!el || el.closest(FORA)) return;
    if (v.a === 'c') {
      if (typeof el.click === 'function') el.click();
      else el.dispatchEvent(new win.MouseEvent('click', { bubbles: true, cancelable: true, view: win }));
    } else if (v.a === 'v' && el.matches('input, select, textarea') && !/^(checkbox|radio|file|password)$/.test(el.type)) {
      el.value = String(v.v == null ? '' : v.v).slice(0, 2000);
      el.dispatchEvent(new win.Event('input', { bubbles: true })); el.dispatchEvent(new win.Event('change', { bubbles: true }));
    }
  }

  /* ---------- 7. Janelas espelhadas ------------------------------------ */
  /* As janelas que as aulas abrem por cima do slide (código QR, respostas da
     turma, pergunta rápida, grafo de vocabulário) correm só no aparelho do
     professor. Os outros ecrãs recebem uma cópia do que lá está desenhado, que
     não se mexe nem faz pedidos: assim há uma só sala e um só registo na folha.
     NÃO se espelham, de propósito:
       · .esmp-vivo (jogos ao vivo e classificação): mostram nomes de alunos, e o
         ramo «live» pode ser lido por qualquer pessoa na internet. Os jogos ao vivo
         correm no ecrã da sala e são comandados daqui (secção 6);
       · .esmp-quadro (D e Q): para desenhar para todos há a caneta do palco. */
  const ESPELHAR = '.esmp-sessao, .esmp-rapida, .esmp-grafo, .phone-modal:not([hidden])';
  const NAO_PASSA = 'script, iframe, object, embed, link, meta, base, style, audio, video';
  let ultimoEspelho = '', tEspelho = null, avisouVivo = false;
  const enviadas = new Set();           // imagens que já mandei
  let espelho = null;                   // janela recebida de outro aparelho
  const imagens = new Map(), pedidas = new Map();

  /** Tira de um pedaço de página tudo o que pudesse correr código. */
  function limpar(raiz) {
    raiz.querySelectorAll(NAO_PASSA).forEach(e => e.remove());
    raiz.querySelectorAll('*').forEach(e => {
      Array.from(e.attributes).forEach(a => {
        if (/^on/i.test(a.name) || (/^(href|src|action|formaction|xlink:href)$/i.test(a.name) && /^\s*(javascript|vbscript):/i.test(a.value))) e.removeAttribute(a.name);
      });
    });
  }
  function resumo(txt) {                 // FNV-1a: um nome curto para cada imagem
    let h = 2166136261;
    for (let i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36) + txt.length.toString(36);
  }

  /** Cópia em texto das janelas abertas, com o que não está no HTML: telas, valores escritos, caixas assinaladas. */
  function copiarJanelas(ovs) {
    const imgs = {};
    const guarda = url => { const h = resumo(url); imgs[h] = url; return 'palco-img:' + h; };
    const html = ovs.map(ov => {
      const c = ov.cloneNode(true);
      const to = ov.querySelectorAll('canvas'), tc = c.querySelectorAll('canvas');
      to.forEach((t, i) => {
        const im = doc.createElement('img'); let url = '';
        try { if (t.width * t.height <= 1500000) url = t.toDataURL('image/png'); } catch (e) { /* tela com imagens de fora */ }
        if (url) im.setAttribute('src', url);
        im.className = t.className; im.style.cssText = t.style.cssText;
        if (!im.style.width) im.style.width = t.clientWidth + 'px'; if (!im.style.height) im.style.height = t.clientHeight + 'px';
        if (getComputedStyle(t).display === 'none') im.style.display = 'none';
        tc[i].replaceWith(im);
      });
      const co = ov.querySelectorAll('input, textarea, select'), cc = c.querySelectorAll('input, textarea, select');
      co.forEach((o, i) => {
        const x = cc[i];
        if (o.type === 'password') { x.removeAttribute('value'); return; }           // nunca a chave do professor
        if (o.type === 'checkbox' || o.type === 'radio') { if (o.checked) x.setAttribute('checked', ''); else x.removeAttribute('checked'); }
        else if (o.tagName === 'TEXTAREA') x.textContent = o.value;
        else if (o.tagName === 'SELECT') Array.from(x.options).forEach((op, k) => { if (k === o.selectedIndex) op.setAttribute('selected', ''); else op.removeAttribute('selected'); });
        else x.setAttribute('value', o.value);
      });
      limpar(c);
      c.querySelectorAll('img').forEach(im => { const u = im.getAttribute('src') || ''; if (u.indexOf('data:') === 0) im.setAttribute('src', guarda(u)); });
      return c.outerHTML;
    }).join('');
    return { html: html, imgs: imgs };
  }

  function agendarEspelho() { if (tEspelho || !comando || !T) return; tEspelho = setTimeout(() => { tEspelho = null; publicarEspelho(); }, 300); }

  /** Professor: manda a cópia das janelas abertas neste aparelho, se mudou. */
  function publicarEspelho() {
    if (!comando || !T || !pronto || !doc || !doc.body) return;
    const filhos = Array.from(doc.body.children);
    const vivo = filhos.some(e => e.matches('.esmp-vivo'));
    if (vivo && !avisouVivo && !ecraSala) aviso('Esta janela mostra nomes de alunos: fica só neste aparelho, não passa para os outros ecrãs.', false, 8000);
    avisouVivo = vivo;
    const ovs = pastaValida(f) ? filhos.filter(e => e.matches(ESPELHAR)) : [];
    if (!ovs.length) {
      if (ultimoEspelho) { ultimoEspelho = ''; enviadas.clear(); T.setJanela(null).catch(() => {}); }
      return;
    }
    const r = copiarJanelas(ovs);
    if (r.html === ultimoEspelho) return;
    if (r.html.length > 300000) return;                       // janela grande de mais para mandar: fica só neste aparelho
    ultimoEspelho = r.html;
    Object.keys(r.imgs).forEach(h => { if (!enviadas.has(h)) { enviadas.add(h); T.setImagem(h, r.imgs[h]).catch(() => {}); } });
    T.setJanela({ d: MEU, f: f, h: r.html, n: Date.now() }).catch(falhou);
  }

  /** Quem segue: guarda a janela recebida e desenha-a por cima da aula. */
  function recebeJanela(v) {
    espelho = (v && v.d !== MEU && typeof v.h === 'string' && v.h.length <= 300000 && pastaValida(v.f)) ? v : null;
    pintarEspelho();
  }
  function pintarEspelho() {
    if (!doc || !pronto || !doc.body) return;
    let cx = doc.getElementById('palco-espelho');
    if (!espelho || espelho.f !== f) { if (cx) cx.remove(); return; }
    if (!cx) {
      cx = doc.createElement('div'); cx.id = 'palco-espelho'; cx.setAttribute('aria-hidden', 'true');
      cx.style.cssText = 'position:fixed;inset:0;z-index:2147483000;pointer-events:none';
      doc.body.appendChild(cx);
      if (!doc.getElementById('palco-espelho-css')) {       // a cópia é refeita a cada mudança: sem animações, para não piscar
        const st = doc.createElement('style'); st.id = 'palco-espelho-css';
        st.textContent = '#palco-espelho *{animation:none!important;transition:none!important}';
        doc.head.appendChild(st);
      }
    }
    const t = doc.createElement('template'); t.innerHTML = espelho.h; limpar(t.content);
    t.content.querySelectorAll('img').forEach(im => {
      const u = im.getAttribute('src') || '';
      if (u.indexOf('palco-img:') !== 0) return;
      const h = u.slice(10), url = imagens.get(h);
      if (url) im.setAttribute('src', url); else { im.removeAttribute('src'); pedirImagem(h, 0); }
    });
    cx.replaceChildren(t.content);
  }
  function pedirImagem(h, vez) {
    if (!T || !/^[a-z0-9]{2,24}$/.test(h) || (vez === 0 && pedidas.has(h))) return;
    pedidas.set(h, true);
    T.imagem(h).then(url => {
      if (typeof url === 'string' && /^data:image\/(png|jpeg|gif|webp|svg\+xml)[;,]/.test(url)) { imagens.set(h, url); pintarEspelho(); }
      else if (vez < 6) setTimeout(() => pedirImagem(h, vez + 1), 400);                // a imagem ainda vem a caminho
      else pedidas.delete(h);
    }).catch(() => pedidas.delete(h));
  }

  /* ---------- 8. Comando ----------------------------------------------- */
  const elCores = $('#cores'), elFormato = $('#formato'), elZoomTodos = $('#zoom-todos');
  CORES.forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.dataset.cor = c; b.style.setProperty('--c', c); b.setAttribute('aria-label', 'Cor'); elCores.appendChild(b); });
  FORMATOS.forEach((x, i) => { const o = document.createElement('option'); o.value = i; o.textContent = x.nome + ' (' + x.w + ' × ' + x.h + ')'; elFormato.appendChild(o); });

  function pintarFormato() { elFormato.value = String(FORMATOS.findIndex(x => x.w === palcoW && x.h === palcoH)); }
  function pintarBarra() {
    const aDesenhar = modo === 'caneta';
    passos.hidden = !comando; barra.hidden = !comando || jogoAberto; jogoEl.hidden = !comando || !jogoAberto;
    tinteiro.hidden = !comando || !aDesenhar || jogoAberto;
    btEntrar.hidden = comando || !T || ENSAIO;
    const bc = barra.querySelector('[data-a=caneta]');
    bc.setAttribute('aria-pressed', String(aDesenhar));
    barra.querySelector('[data-a=zoom]').setAttribute('aria-pressed', String(lupaAberta));
    elCores.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cor === cor)));
    tinteiro.querySelector('[data-a=esp] i').style.setProperty('--e', Math.max(2, Math.round(esp / 10)) + 'px');
    $('#quem').textContent = quem ? 'Entraste como ' + quem.nome + '. O que fizeres aqui aparece em todos os ecrãs que tiverem esta página aberta.' : '';
    menu.querySelector('[data-a=inteiro]').hidden = !document.documentElement.requestFullscreen;
    elZoomTodos.checked = zoomTodos;
    pintarFormato(); medir();
  }

  barra.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'caneta') modo = modo === 'caneta' ? 'mexer' : 'caneta';          // «Desenhar» liga e desliga; desligado, o dedo toca no slide
    else if (a === 'zoom') lupaAberta = !lupaAberta;
    else if (a === 'aulas') abrirAula('');
    else if (a === 'menu') { armado = false; menu.querySelector('[data-a=limpar-tudo]').textContent = 'Apagar os riscos de todos os slides'; menu.hidden = false; }
    pintarBarra();
  });

  tinteiro.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const a = b.dataset.a;
    if (b.dataset.cor) cor = b.dataset.cor;
    else if (a === 'esp') esp = ESPESSURAS[(ESPESSURAS.indexOf(esp) + 1) % ESPESSURAS.length];
    else if (a === 'desfazer') { const ks = Array.from(riscos.keys()); if (ks.length && chave) T.apaga(chave, ks[ks.length - 1]).catch(falhou); }
    else if (a === 'limpar') { if (chave) T.limpa(chave).catch(falhou); }
    pintarBarra();
  });

  lupa.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const z = b.dataset.z;
    if (z === 'ajustar') zoomEm(1);
    else if (z === 'mais') zoomEm(NIVEIS.find(n => n > zoom + 0.01) || 4);
    else if (z === 'menos') zoomEm(NIVEIS.slice().reverse().find(n => n < zoom - 0.01) || 1);
  });
  ['pointerdown', 'touchstart'].forEach(t => lupa.addEventListener(t, e => e.stopPropagation()));      // carregar na régua não é desenhar nem aproximar

  passos.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    tecla(b.dataset.a === 'anterior' ? 'ArrowLeft' : 'ArrowRight');
  });

  /* comando de um jogo ao vivo que está a correr no ecrã da sala */
  let tFechar = null;
  function abrirComandoJogo() { jogoAberto = true; desarmarFechar(); pintarBarra(); aviso('Jogo lançado no ecrã da sala.', false, 3500); }
  function desarmarFechar() { clearTimeout(tFechar); const b = jogoEl.querySelector('[data-j=x]'); b.classList.remove('armado'); b.textContent = 'Fechar o jogo'; }
  jogoEl.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !T) return;
    const j = b.dataset.j, manda = o => T.toque(Object.assign({ d: MEU, f: f, a: 'r' }, o)).catch(falhou);
    if (j === 'ir') manda({ b: 'ir' });
    else if (j === 'modo') manda({ b: 'modo', n: Number(b.dataset.n) });
    else if (j === 'x') {
      if (!b.classList.contains('armado')) {                 // dois toques: fechar acaba o jogo para todos
        b.classList.add('armado'); b.textContent = 'Fechar mesmo?';
        tFechar = setTimeout(desarmarFechar, 6000); return;
      }
      manda({ b: 'x' }); jogoAberto = false; desarmarFechar(); pintarBarra();
    }
    else if (j === 'voltar') { jogoAberto = false; desarmarFechar(); pintarBarra(); }
  });

  let armado = false;
  menu.addEventListener('click', e => {
    if (e.target === menu) { menu.hidden = true; return; }
    const b = e.target.closest('button'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'limpar-tudo') {
      if (!armado) { armado = true; b.textContent = 'Carrega outra vez para apagar tudo'; return; }   // dois toques, para não acontecer por engano
      T.limpaTudo().catch(falhou);
    }
    else if (a === 'comando-jogo') { jogoAberto = true; desarmarFechar(); pintarBarra(); }
    else if (a === 'inteiro') ecraInteiro();
    else if (a === 'sair') terminar();
    menu.hidden = true;
  });
  elZoomTodos.addEventListener('change', () => { zoomTodos = elZoomTodos.checked; publicar(true); });

  /** «Terminar e sair»: apaga o estado partilhado (os outros ecrãs ficam à espera), sai da conta
      e deixa este aparelho no menu das aulas. Os riscos ficam guardados nos slides. */
  let aSair = false;
  function terminar() {
    aSair = true;
    const limpezas = comando ? [T.limpaEstado(), T.setJanela(null)] : [];
    ultimoEspelho = '';
    Promise.all(limpezas).catch(() => {}).then(() => T.sair()).catch(() => {});
    setTimeout(() => { aSair = false; }, 8000);             // se a saída falhar, não fica preso
  }

  elFormato.addEventListener('change', () => {
    const x = FORMATOS[Number(elFormato.value)]; if (!x) return;
    palcoW = x.w; palcoH = x.h; medir(); publicar(true);
  });

  btEntrar.addEventListener('click', () => {
    T.entrar().catch(e => {
      const c = (e && e.code) || '';
      if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') return;
      aviso(c === 'auth/popup-blocked' ? 'O navegador bloqueou a janela de entrada. Autoriza as janelas desta página e tenta outra vez.'
        : c === 'auth/unauthorized-domain' ? 'Este endereço não está autorizado no Firebase (Authentication → Settings → Authorized domains).'
        : 'Não foi possível entrar (' + (c || 'erro') + ').', true, 8000);
    });
  });

  // teclado: com o foco nesta página (fora da aula), as teclas seguem para a aula
  window.addEventListener('keydown', e => {
    if (!menu.hidden) { if (e.key === 'Escape') menu.hidden = true; return; }
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest('select, input, textarea')) return;
    if (e.key === 'f' || e.key === 'F') { e.preventDefault(); ecraInteiro(); return; }
    if (e.target.closest('button') && (e.key === ' ' || e.key === 'Enter')) return;
    if (pronto && (e.key.length === 1 || /^(Arrow|Page|Home$|End$|Enter$|Escape$|Backspace$)/.test(e.key))) { e.preventDefault(); tecla(e.key); }
  });
  window.addEventListener('resize', medir);

  /* ---------- 9. Arranque ---------------------------------------------- */
  const F0 = pastaValida(PAR.get('f')) ? PAR.get('f') : null;      // palco/?f=ai-2ano/o-trabalho
  const S0 = idValido(location.hash.slice(1)) ? location.hash.slice(1) : null;
  let arrancou = false, sabeConta = false, sabeEstado = false;

  /** Decide o que mostrar quando já se sabe quem sou e o que o professor tem aberto. */
  function arrancar() {
    if (arrancou || !sabeConta || !sabeEstado) return;
    arrancou = true;
    if (comando && F0 && (!conhecido || conhecido.f !== F0)) abrirAula(F0, S0);       // o professor escolheu uma aula pelo endereço
    else if (conhecido) {
      palcoW = conhecido.w; palcoH = conhecido.h;
      if (!comando && conhecido.zv) { zoom = conhecido.zv[0]; zx = conhecido.zv[1]; zy = conhecido.zv[2]; zoomRemoto = true; }
      abrirAula(conhecido.f, conhecido.s);
    }
    else if (F0) abrirAula(F0, S0);
    else if (comando) abrirAula('');
    else espera('À espera do professor…');
    pintarBarra();
  }

  medir(); espera('A ligar…');
  (ENSAIO ? ligarEnsaio() : ligarFirebase()).then(t => {
    T = t;
    let jaLigou = false;
    T.aoLigado(l => { if (l) { if (jaLigou) { aviso('Ligação recuperada.'); ultimoEspelho = ''; agendarEspelho(); } jaLigou = true; } else if (jaLigou) aviso('Sem ligação: os riscos e as mudanças de slide não estão a chegar.', true, 0); });
    T.aoUtilizador(u => {
      const fim = pode => {
        if (u && !pode) { aviso('Esta conta não pode comandar o palco. Só a conta do professor desenha.', true, 7000); quem = null; comando = false; T.sair(); }
        else { quem = u; comando = !!(u && pode); }
        sabeConta = true;
        if (arrancou) {
          pintarBarra();
          if (aSair && !comando) { aSair = false; abrirAula(''); }                // acabei de sair: volta ao menu das aulas
          else if (comando && !pronto && aCarregar === null) abrirAula('');
          else if (comando && conhecido === null) publicar(true);
        }
        else arrancar();
      };
      if (u) T.podeEscrever().then(fim); else fim(false);
    });
    T.aoEstado(e => { sabeEstado = true; if (e) recebe(e); else semEstado(); arrancar(); });
    T.aoToque(v => recebeToque(v, 0));
    T.aoJanela(recebeJanela);
    setTimeout(() => { sabeConta = sabeEstado = true; arrancar(); }, 5000);              // não fica à espera para sempre
  }).catch(() => {
    aviso('Sem ligação ao serviço de sincronização. A aula funciona, mas sem desenho ao vivo.', true, 0);
    sabeConta = sabeEstado = true; arrancar();
  });
})();
