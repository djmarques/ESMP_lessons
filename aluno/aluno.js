/* =====================================================================
   aluno.js: a página do aluno.
   ---------------------------------------------------------------------
   1. Entrar         o código do cartão liga este telemóvel ao aluno (acesso/<sessão>).
                     Fica guardado: não volta a ser pedido, a não ser que o navegador
                     apague os dados ou o professor dê um código novo.
   2. Avatar         oito bichos, cinco cores. Sem fotografias.
   3. A página       disciplinas, em que aula vai a turma, participação e o que rever.
   4. Na aula        ouve aula/<turma>. Quando o professor abre uma atividade, abre
                     respostas/ numa moldura, já com o nome. Regista a participação.
   5. Registo        respostas/<turma>/<aluno>/<atividade>; o que não seguir por falta
                     de rede fica no telemóvel e segue na vez seguinte.
   O que cada um pode ler e escrever está nas regras (painel/regras.json).
   ===================================================================== */
(function () {
  'use strict';
  const T = window.ESMP_TURMA, esc = T.esc, app = document.getElementById('app');
  const ler = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const guardar = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* sem armazenamento */ } };
  const lerS = k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  const guardarS = (k, v) => { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { /* idem */ } };
  let L = null, uid = '', A = '', eu = null;               // ligação, sessão, id do aluno, { nome, turmas, avatar, cor }
  const turmas = {};                                       // id → { nome, base, peso, lancadas, respostas, … }
  const bola = (px, e) => '<div class="bola" style="width:' + px + 'px;height:' + px + 'px;background:' + T.fundo(e || eu) + '"><img src="' + T.avatar(e || eu) + '" alt=""></div>';
  const tela = (html, aula) => { app.className = aula ? 'aula' : ''; app.innerHTML = html; if (!aula) window.scrollTo(0, 0); };
  const semRede = () => { tela('<div class="miolo"><h1>Sem ligação</h1><p>Não foi possível abrir a tua página. Verifica o Wi-Fi ou os dados móveis.</p><button class="btn">Tentar outra vez</button></div>'); app.querySelector('button').onclick = () => location.reload(); };
  const negado = e => /permission/i.test(String(e && (e.code || e.message)));

  /* ---------- 1. Entrar ---------- */
  const doCartao = (/[#&]c=([^&]+)/.exec(location.hash) || [])[1];
  const pedida = (/[#&]r=([^&]+)/.exec(location.hash) || [])[1];       // atividade de um código QR lido com a câmara
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);   // o código não fica à vista no endereço

  async function arrancar() {
    try { L = await T.ligar('aluno'); } catch (e) { return semRede(); }
    try {
      const u = await L.utilizador();
      if (u) { uid = u.uid; const ac = await L.ler('acesso/' + uid); if (ac && ac.a) A = ac.a; }
      if (doCartao) { const c = T.limparCodigo(decodeURIComponent(doCartao)); if (await usarCodigo(c)) return abrir(); return ecraCodigo(c, 'Este cartão já não é válido. Pede um novo ao professor.'); }
      if (!A) { const antes = ler('esmp-aluno'); guardar('esmp-aluno', null); return ecraCodigo('', antes && u ? 'Este telemóvel já não está ligado à tua página. Escreve o código do teu cartão.' : ''); }
      abrir();
    } catch (e) { semRede(); }
  }
  async function usarCodigo(c) {
    if (!/^[A-Z]+-[A-Z]+-[A-Z]+-\d{3}$/.test(c)) return false;
    const u = await L.utilizador() || (await L.AU.signInAnonymously(L.auth)).user; uid = u.uid;
    const d = await L.ler('codigos/' + c); if (!d || !d.a) return false;
    await L.D.set(L.ref('acesso/' + uid), { a: d.a, c: c }); A = d.a; return true;
  }
  function ecraCodigo(valor, msg) {
    tela('<div class="escuro capa"><p>Aulas · Daniel Marques</p><h1>Entra uma vez. Fica para o ano todo.</h1><div class="trio">' + ['raposa', 'mocho', 'gato'].map(a => '<img src="' + T.avatar({ avatar: a }) + '" alt="">').join('') + '</div></div>' +
      '<form class="miolo"><label for="codigo">O teu código pessoal</label><input id="codigo" class="codigo" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="40" placeholder="LUA-MAR-PATO-482">' +
      '<p>Está no cartão que o professor te deu. São três palavras e três algarismos.</p><p class="erro" role="alert" hidden></p><button class="btn">Entrar</button>' +
      '<p class="privado">Sem email, sem telefone, sem fotografia. O site guarda o teu primeiro nome, a turma, as aulas em que estiveste e o que respondes nas atividades.</p><p>Perdeste o cartão? O professor dá-te um código novo e não perdes nada.</p></form>');
    const f = app.querySelector('form'), i = f.querySelector('input'), er = f.querySelector('.erro'), b = f.querySelector('.btn');
    const erro = t => { er.textContent = t; er.hidden = !t; }; i.value = valor || ''; erro(msg || '');
    f.onsubmit = async e => {
      e.preventDefault(); const c = T.limparCodigo(i.value); i.value = c; erro(''); b.disabled = true; b.textContent = 'A entrar…';
      try { if (await usarCodigo(c)) return abrir(); erro('Não encontro este código. Vê se está igual ao do cartão.'); }
      catch (x) { erro('Não foi possível entrar. Verifica a internet e tenta outra vez.'); }
      b.disabled = false; b.textContent = 'Entrar';
    };
  }
  async function abrir() {
    try { eu = await L.ler('alunos/' + A); } catch (e) { if (!negado(e)) return semRede(); eu = null; }
    if (!eu) { guardar('esmp-aluno', null); return ecraCodigo('', 'Este código já não está ativo. Fala com o professor.'); }
    guardar('esmp-aluno', eu.nome);
    // o professor retirou o acesso (código novo): sair
    L.D.onValue(L.ref('acesso/' + uid), s => { if (!s.exists()) { guardar('esmp-aluno', null); guardarS('esmp-na-aula', null); location.reload(); } }, () => {});
    enviarPendentes();
    if (pedida) return entrarNaAula(null, decodeURIComponent(pedida));
    const volta = lerS('esmp-na-aula'); if (volta && (eu.turmas || {})[volta]) return entrarNaAula(volta);
    eu.avatar ? pagina() : ecraAvatar();
  }

  /* ---------- 2. Avatar ---------- */
  function ecraAvatar() {
    const novo = { avatar: eu.avatar || 'raposa', cor: eu.cor || 0 };
    tela('<div class="miolo"><h1 style="font-size:36px;line-height:1.1">Olá, ' + esc(primeiro()) + '. Quem vais ser?</h1><div class="ver" style="align-self:center"></div><div class="grelha">' +
      Object.keys(T.AVATARES).map(k => '<button type="button" data-a="' + k + '" aria-label="' + T.AVATARES[k] + '"><img src="' + T.avatar({ avatar: k }) + '" alt=""></button>').join('') + '</div><div class="cores">' +
      T.CORES.map((c, i) => '<button type="button" data-c="' + i + '" aria-label="' + c[1] + '" style="background:' + c[0] + '"></button>').join('') + '</div><button class="btn fico">Fico com este</button><p style="text-align:center">Podes mudar quando quiseres.</p></div>');
    const pintar = () => {
      app.querySelector('.ver').innerHTML = bola(168, novo);
      app.querySelectorAll('[data-a]').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === novo.avatar)); app.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.c) === novo.cor));
    };
    app.querySelector('.grelha').onclick = e => { const b = e.target.closest('button'); if (b) { novo.avatar = b.dataset.a; pintar(); } };
    app.querySelector('.cores').onclick = e => { const b = e.target.closest('button'); if (b) { novo.cor = Number(b.dataset.c); pintar(); } };
    app.querySelector('.fico').onclick = () => { Object.assign(eu, novo); L.D.set(L.ref('alunos/' + A + '/avatar'), novo.avatar).catch(() => {}); L.D.set(L.ref('alunos/' + A + '/cor'), novo.cor).catch(() => {}); pagina(); };
    pintar();
  }
  const primeiro = () => String(eu.nome).split(' ')[0];

  /* ---------- 3. A página ---------- */
  const CAT = T.doCatalogo(), paginasLidas = {}, sinais = {};
  let naPagina = false, ouvidos = [];
  const pedir = c => fetch(window.PALCO_CONFIG.firebase.databaseURL.replace(/\/$/, '') + '/live/' + c + '.json').then(r => r.ok ? r.json() : null).catch(() => null);
  const lerPagina = pasta => paginasLidas[pasta] = paginasLidas[pasta] || fetch(T.RAIZ + pasta + 'index.html').then(r => r.ok ? r.text() : '').then(h => h ? window.ESMP_LER_TEMA(h) : null).catch(() => null);

  async function dados(t) {
    const zero = () => null;
    const v = await Promise.all(['turmas/' + t, 'lancadas/' + t, 'respostas/' + t + '/' + A, 'dias/' + t + '/' + A, 'ajustes/' + t + '/' + A, 'finais/' + t + '/' + A].map((c, i) => i ? L.ler(c).catch(zero) : L.ler(c)));
    const x = turmas[t] = { id: t, nome: v[0] ? v[0].nome : t, base: v[0] ? v[0].base : '', peso: v[0] ? v[0].peso : 80, lancadas: v[1] || {}, respostas: v[2] || {}, dias: v[3] || {}, ajustes: v[4] || {}, final: v[5] };
    x.cat = CAT.find(c => c.id === x.base) || { disciplina: x.nome, temas: [], cor: '#A44A16' };
    x.contas = T.contas({ lancadas: x.lancadas, respostas: x.respostas, dias: x.dias, ajustes: x.ajustes, peso: x.peso });
    return x;
  }
  /** O tema em que a turma está: o da última atividade lançada; senão o marcado no catálogo, o último do palco ou o primeiro. */
  function ondeVai(x, ultimo) {
    const comSite = x.cat.temas.filter(t => t.pasta), l = Object.values(x.lancadas).filter(i => i && i.f).sort((a, b) => b.n - a.n)[0];
    const quando = t => ((ultimo || {})[t.pasta.replace(/\/$/, '').replace(/\//g, '~')] || {}).n || 0;
    const doPalco = comSite.slice().sort((a, b) => quando(b) - quando(a)).find(quando);
    const tema = (l && comSite.find(t => t.pasta === l.f + '/')) || comSite.find(t => t.atual) || doPalco || comSite[0] || null;
    const slide = tema && ((ultimo || {})[tema.pasta.replace(/\/$/, '').replace(/\//g, '~')] || {}).s;
    return { tema: tema, aula: l && tema && l.f + '/' === tema.pasta ? l.au : '', slide: slide || '' };
  }

  async function pagina() {
    pararDeOuvir(); naPagina = true; guardarS('esmp-na-aula', null);
    tela('<p class="espera">A abrir a tua página…</p>');
    const ids = Object.keys(eu.turmas || {}); let ultimo;
    try { const r = await Promise.all([pedir('ultimo')].concat(ids.map(dados))); ultimo = r[0]; } catch (e) { return semRede(); }
    if (!naPagina) return;
    tela('<div class="escuro"><div class="quem"><button class="bola avatar" aria-label="Mudar de avatar" style="width:72px;height:72px;cursor:pointer;background:' + T.fundo(eu) + '"><img src="' + T.avatar(eu) + '" alt=""></button><div><h1>Olá, ' + esc(primeiro()) + '</h1><p>' + (ids.length === 1 ? esc(turmas[ids[0]].nome) : ids.length + ' disciplinas') + '</p></div></div><div class="entradas"></div></div>' +
      '<div class="miolo"><h2>' + (ids.length === 1 ? 'A tua disciplina' : 'As tuas disciplinas') + '</h2><div class="discs" style="display:grid;gap:14px"></div><p class="sm">Notas provisórias. As aulas a que faltaste não contam. Só tu e o professor veem isto.</p>' +
      '<section class="revisao" style="display:grid;gap:12px;margin-top:8px" hidden><h2>Para rever em casa</h2></section><button class="liga sair">Sair deste telemóvel</button></div>');
    app.querySelector('.avatar').onclick = () => { naPagina = false; pararDeOuvir(); ecraAvatar(); };
    app.querySelector('.sair').onclick = sair;
    entradas(ids);
    ids.forEach(t => { disciplina(turmas[t], ondeVai(turmas[t], ultimo)); rever(turmas[t]); });
    // se o professor abrir uma atividade enquanto o aluno está nesta página, o botão acende-se
    ids.forEach(t => ouvidos.push(L.D.onValue(L.ref('aula/' + t), s => { sinais[t] = s.val(); if (naPagina) entradas(ids); }, () => {})));
  }
  function pararDeOuvir() { ouvidos.forEach(f => f()); ouvidos = []; naPagina = false; }
  function entradas(ids) {
    const box = app.querySelector('.entradas'); if (!box) return;
    box.innerHTML = ids.map(t => { const s = sinais[t]; return '<button class="entrar' + (s ? '' : ' calma') + '" data-t="' + t + '"><span>' + (s ? 'Aula a decorrer' : 'Quando a aula começar') + '<br><b>' + esc(turmas[t].nome) + '</b></span><span class="ir">Entrar na aula</span></button>'; }).join('');
    box.querySelectorAll('button').forEach(b => { b.onclick = () => entrarNaAula(b.dataset.t); });
  }
  function disciplina(x, onde) {
    const c = x.contas, d = document.createElement('div'); d.className = 'disc';
    const nota = typeof x.final === 'number' ? x.final : c.nota;
    d.innerHTML = (onde.tema && onde.tema.imagem ? '<img src="../' + esc(onde.tema.imagem) + '" alt="">' : '') + '<div><p class="sm">' + esc(x.nome) + '</p>' + (onde.tema ? '<p class="tema">' + esc(onde.tema.titulo) + '</p><div class="tira" aria-hidden="true"></div><p class="vai"></p><p class="ligacoes"><a href="../' + esc(onde.tema.pasta) + 'index.html">Abrir o tema</a><a class="testa" href="../index.html#rever">Testa-te</a></p>' : '') +
      '<div class="parte"><span>Participação<br><span class="sm">' + (c.lancadas ? c.respondidas + ' de ' + c.lancadas + (c.lancadas === 1 ? ' atividade' : ' atividades') + (c.perguntas ? ' · ' + c.certas + ' de ' + c.perguntas + ' certas' : '') : 'Ainda não há atividades') + (typeof x.final === 'number' ? '<br>Nota dada pelo professor' : '') + '</span></span><b class="nota">' + T.num(nota) + '</b></div></div>';
    app.querySelector('.discs').append(d);
    const testa = d.querySelector('.testa'); if (testa) testa.onclick = () => guardar('esmp-turma', x.base);     // a página inicial abre já na turma certa
    if (!onde.tema) return;
    lerPagina(onde.tema.pasta).then(p => {
      if (!p) return;
      if (testa && !p.perguntas.length) { if (p.conceitos.length) testa.textContent = 'Rever os conceitos'; else testa.remove(); }
      const aulas = p.aulas.filter(a => !a.extra); let hoje = onde.aula ? aulas.findIndex(a => a.nome === onde.aula) : -1;
      if (hoje < 0 && p.daAula.has(onde.slide)) hoje = aulas.indexOf(p.aulas[p.daAula.get(onde.slide)]);
      const faltas = {}; c.aulas.forEach(a => { if (!a.esteve) faltas[a.au] = 1; else delete faltas[a.au]; });
      d.querySelector('.tira').innerHTML = aulas.map((a, i) => '<span class="' + (i === hoje ? 'hoje' : i < hoje ? (faltas[a.nome] ? 'falta' : 'dada') : '') + '"></span>').join('');
      d.querySelector('.vai').textContent = hoje >= 0 ? 'Vamos em «' + aulas[hoje].nome + '», parte ' + (hoje + 1) + ' de ' + aulas.length : aulas.length + ' partes';
    });
  }
  /** Perguntas falhadas (com a resposta certa escondida) e aulas a que faltou. */
  function rever(x) {
    const box = app.querySelector('.revisao'), sabidas = new Set(JSON.parse(ler('esmp-sei') || '[]')), falhadas = [];
    Object.keys(x.respostas).sort().reverse().forEach(i => Object.values(x.respostas[i].erros || {}).forEach(e => { if (!sabidas.has(e.p) && !falhadas.some(f => f.p === e.p)) falhadas.push({ p: e.p, c: e.c, de: x.respostas[i].t }); }));
    if (falhadas.length) {
      const d = document.createElement('details'); d.className = 'rever';
      const titulo = n => n === 1 ? '1 pergunta que falhaste' : n + ' perguntas que falhaste';
      d.innerHTML = '<summary></summary><p class="sm" style="padding-bottom:10px">' + esc(x.nome) + '</p><ul></ul>'; d.querySelector('summary').textContent = titulo(falhadas.length);
      falhadas.slice(0, 20).forEach(f => {
        const li = document.createElement('li'); li.innerHTML = '<p>' + esc(f.p) + '</p><button class="liga">Ver a resposta</button>'; d.querySelector('ul').append(li);
        li.querySelector('button').onclick = () => {
          li.querySelector('button').outerHTML = '<p class="resp">' + esc(f.c) + '</p><button class="liga">Já sei esta</button>';
          li.querySelector('button').onclick = () => { sabidas.add(f.p); guardar('esmp-sei', JSON.stringify(Array.from(sabidas).slice(-300))); li.remove(); const n = d.querySelectorAll('li').length; if (n) d.querySelector('summary').textContent = titulo(n); else { d.remove(); box.hidden = !box.querySelector('.rever'); } };
        };
      });
      box.append(d); box.hidden = false;
    }
    x.contas.aulas.filter(a => !a.esteve).slice(-3).forEach(a => {
      const l = x.lancadas[a.ids[0]], tema = x.cat.temas.find(t => t.pasta === l.f + '/'), d = document.createElement('details'); d.className = 'rever'; if (!tema) return;
      d.innerHTML = '<summary>A aula de ' + T.diaPt(a.dia) + ', a que faltaste</summary><p style="padding-bottom:14px">' + (a.au ? '«' + esc(a.au) + '», do tema ' : 'O tema ') + '<a href="../' + esc(tema.pasta) + 'index.html">' + esc(tema.titulo) + '</a></p>';
      if (a.au) lerPagina(tema.pasta).then(p => { const y = p && p.aulas.find(z => z.nome === a.au); if (y) d.querySelector('a').href += '#' + y.id; });
      box.append(d); box.hidden = false;
    });
  }
  function sair() {
    const p = app.querySelector('.sair'); if (p.dataset.certo !== '1') { p.dataset.certo = '1'; p.textContent = 'Toca outra vez para sair. Para voltares, vais precisar do código do cartão.'; return; }
    guardar('esmp-aluno', null); guardarS('esmp-na-aula', null);
    L.D.remove(L.ref('acesso/' + uid)).catch(() => {}).then(() => L.AU.signOut(L.auth)).catch(() => {}).then(() => location.reload());
  }

  /* ---------- 4. Na aula ---------- */
  const aula = { t: '', sinal: null, aberta: null, estado: '', colegas: [], nomes: {}, moldura: null, fim: [] };
  let luz = null;
  const acordado = async () => { try { if (navigator.wakeLock && document.visibilityState === 'visible') luz = await navigator.wakeLock.request('screen'); } catch (e) { /* sem autorização: o ecrã apaga-se como sempre */ } };

  /** t: a turma; busca: endereço de uma atividade lida por código QR (abre-se já, à espera do aviso do professor). */
  async function entrarNaAula(t, busca) {
    pararDeOuvir();
    const ids = Object.keys(eu.turmas || {});
    if (!t && ids.length === 1) t = ids[0];
    if (!t) {                                             // código QR e várias disciplinas: a que tem esta atividade aberta
      const s = await Promise.all(ids.map(x => L.ler('aula/' + x).catch(() => null)));
      t = ids[s.findIndex(x => x && x.u === 'respostas/' + busca)];
    }
    if (!t) return soltar(busca);
    aula.t = t; guardarS('esmp-na-aula', t); acordado(); moldar();
    if (!turmas[t]) { try { await dados(t); } catch (e) { return semRede(); } }
    L.ler('nomes/' + t).then(n => { aula.nomes = n || {}; if (!aula.aberta) espera(); }).catch(() => {});
    if (busca) { const s = await L.ler('aula/' + t).catch(() => null); if (!s || s.u !== 'respostas/' + busca) soltar(busca); }
    // presença: volta a marcar-se sempre que a ligação volta
    const P = L.ref('presenca/' + t + '/' + A), D = L.D; let diaMarcado = '';
    aula.fim.push(D.onValue(L.ref('.info/connected'), s => {
      if (!s.val()) return;
      D.onDisconnect(P).set({ t: D.serverTimestamp(), on: false }).catch(() => {}); D.set(P, { t: D.serverTimestamp(), on: true }).catch(() => {});
      if (diaMarcado !== T.hoje()) { diaMarcado = T.hoje(); D.set(L.ref('dias/' + t + '/' + A + '/' + diaMarcado), D.serverTimestamp()).catch(() => {}); }
    }));
    aula.fim.push(D.onValue(L.ref('aula/' + t), s => receber(s.val()), () => {}));
    if (!aula.aberta) espera();
  }
  function moldar() {
    tela('<div class="faixa">' + bola(40) + '<span>' + esc(primeiro()) + '</span><button class="volta">A minha página</button></div><div class="nova" hidden></div><div class="corpo" style="display:contents"></div>', true);
    app.querySelector('.volta').onclick = () => { if (aula.aberta) { fecharAtividade(); espera(); } else { sairDaAula(); pagina(); } };
  }
  const corpo = () => app.querySelector('.corpo');
  function sairDaAula() {
    aula.fim.forEach(f => f()); aula.fim = []; guardarS('esmp-na-aula', null); if (luz) { luz.release().catch(() => {}); luz = null; }
    if (aula.t) { const P = L.ref('presenca/' + aula.t + '/' + A); L.D.onDisconnect(P).cancel().catch(() => {}); L.D.set(P, { t: L.D.serverTimestamp(), on: false }).catch(() => {}); }
    aula.t = ''; aula.aberta = aula.sinal = null; aula.colegas = []; aula.estado = '';
  }
  const jaRespondi = id => !!(turmas[aula.t] && turmas[aula.t].respostas[id]);
  const eSala = u => /[?&]s=/.test(u);

  function receber(s) {
    const antes = aula.sinal; aula.sinal = s && T.enderecoBom(s.u) ? s : null;
    const nova = app.querySelector('.nova'); if (!nova) return; nova.hidden = true;
    if (!aula.sinal) { if (!aula.aberta) espera(); return; }
    if (aula.aberta && aula.aberta.u === s.u) { aula.aberta.id = s.id; aula.aberta.dia = T.hoje(); return; }     // já a tem aberta (por exemplo, pelo código QR)
    if (antes && antes.u === s.u && antes.n === s.n) return;
    if (!eSala(s.u) && jaRespondi(s.id)) { if (!aula.aberta) espera(); return; }
    // a meio de outra atividade: perguntar, a não ser que seja o jogo ao vivo dessa mesma atividade
    if (aula.aberta && aula.estado === 'meio' && aula.aberta.id !== s.id) {
      nova.innerHTML = '<span>O professor abriu «' + esc(s.ti) + '»</span><button>Abrir</button>'; nova.hidden = false;
      nova.querySelector('button').onclick = () => { nova.hidden = true; if (aula.sinal) abrirAtividade(aula.sinal); }; return;
    }
    abrirAtividade(s);
  }
  function abrirAtividade(s) {
    const esta = aula.aberta = { id: s.id, u: s.u, ti: s.ti, dia: T.hoje() }; aula.estado = eSala(s.u) ? 'sala' : 'abrir';
    // é com este objeto que respostas/aluno.js e respostas/vivo.js falam
    window.ESMP_ALUNO = {
      nome: eu.nome, colegas: () => aula.colegas.map(a => aula.nomes[a]).filter(Boolean),
      registar: r => { if (esta.id && aula.t) registar(aula.t, esta, r, aula.colegas.slice()); },
      estado: e => { if (aula.aberta === esta) { aula.estado = e; if (e === 'livre' && aula.sinal && aula.sinal.u !== esta.u && !app.querySelector('.nova').hidden) { app.querySelector('.nova').hidden = true; abrirAtividade(aula.sinal); } } }
    };
    corpo().innerHTML = '<iframe title="Atividade" allow="autoplay; vibrate"></iframe>';
    corpo().firstChild.src = '../' + s.u;
    app.querySelector('.volta').textContent = 'Voltar à aula';
  }
  function fecharAtividade() { aula.aberta = null; aula.estado = ''; window.ESMP_ALUNO = null; app.querySelector('.volta').textContent = 'A minha página'; }
  /** Atividade aberta fora de uma aula (código QR lido em casa): joga-se com o nome, mas não conta para a participação. */
  function soltar(busca) { if (!app.querySelector('.faixa')) moldar(); const u = 'respostas/' + busca; if (T.enderecoBom(u)) abrirAtividade({ id: '', u: u, ti: '' }); else espera(); }

  function espera() {
    if (!corpo()) return;
    const s = aula.sinal, feita = s && !eSala(s.u) && jaRespondi(s.id), c = aula.colegas;
    corpo().innerHTML = '<div class="sala">' + (aula.t ? '<p class="sm" style="color:#D5D8D9">' + esc((turmas[aula.t] || {}).nome || '') + '</p>' : '') + bola(180) + '<h1>' + (aula.t ? 'Estás na aula' : 'Feito') + '</h1>' +
      '<p class="grande">' + (feita ? 'Já respondeste a esta atividade. Olha para o quadro.' : aula.t ? 'Olha para o quadro. Quando o professor abrir uma atividade, ela aparece aqui sozinha.' : 'Volta à tua página.') + '</p>' +
      (c.length ? '<p>Respondes com ' + esc(c.map(a => aula.nomes[a]).join(' e ')) + '</p>' : '') + '<div class="lista"></div>' +
      '<div class="fundo">' + (s ? '<button class="btn abrir">' + (feita ? 'Fazer outra vez' : 'Abrir a atividade') + '</button>' : '') + (aula.t ? '<button class="btn claro com">Responder com um colega sem telemóvel</button>' : '') + '<p style="font-size:16px;color:#D5D8D9">Mantém esta página aberta. Se o ecrã se apagar, basta desbloqueares o telemóvel.</p></div></div>';
    const a = corpo().querySelector('.abrir'); if (a) a.onclick = () => abrirAtividade(s);
    const b = corpo().querySelector('.com'); if (b) b.onclick = escolherColega;
  }
  function escolherColega() {
    const box = corpo().querySelector('.lista'), ids = Object.keys(aula.nomes).filter(a => a !== A).sort((a, b) => aula.nomes[a].localeCompare(aula.nomes[b], 'pt'));
    box.className = 'colegas'; box.innerHTML = ids.length ? ids.map(a => '<button data-a="' + a + '" aria-pressed="' + aula.colegas.includes(a) + '">' + esc(aula.nomes[a]) + '</button>').join('') : '<p>Ainda não há colegas nesta turma.</p>';
    corpo().querySelector('.com').textContent = 'Pronto'; corpo().querySelector('.com').onclick = espera;
    box.onclick = e => {
      const b = e.target.closest('button'); if (!b) return; const k = aula.colegas.indexOf(b.dataset.a);
      if (k >= 0) aula.colegas.splice(k, 1); else if (aula.colegas.length < 3) aula.colegas.push(b.dataset.a);
      box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', aula.colegas.includes(x.dataset.a)));
    };
  }

  /* ---------- 5. Registo da participação ---------- */
  const PEND = 'esmp-participacao';
  const pendentes = () => { try { return JSON.parse(ler(PEND) || '[]').filter(p => p.a === A); } catch (e) { return []; } };
  function registar(t, at, r, colegas) {
    const x = { t: String(at.ti).slice(0, 200), dia: at.dia, n: Date.now() }, erros = {};
    if (r.total) { x.certas = Math.min(r.certas, r.total, 200); x.total = Math.min(r.total, 200); }
    (r.erros || []).slice(0, 6).forEach((e, i) => { erros[i] = { p: String(e.p).slice(0, 400), c: String(e.c).slice(0, 400) }; });
    if (Object.keys(erros).length) x.erros = erros;
    // repetir não baixa: fica o melhor resultado (a sala ao vivo vai somando, por isso o mesmo endereço substitui)
    const y = turmas[t] && turmas[t].respostas[at.id];
    if (y && y.total && at.gravada !== true && (x.certas || 0) / (x.total || 1) < y.certas / y.total) return;
    at.gravada = true; if (turmas[t]) turmas[t].respostas[at.id] = x;
    const p = { a: A, t: t, id: at.id, x: x, colegas: colegas };
    guardar(PEND, JSON.stringify(pendentes().filter(q => q.id !== p.id || q.t !== t).concat(p).slice(-30)));
    enviarUm(p);
  }
  async function enviarUm(p) {
    const D = L.D;
    try {
      await D.set(L.ref('respostas/' + p.t + '/' + A + '/' + p.id), p.x);
      await D.set(L.ref('lancadas/' + p.t + '/' + p.id + '/r'), true).catch(() => {});
      await Promise.all((p.colegas || []).map(c => D.set(L.ref('respostas/' + p.t + '/' + c + '/' + p.id), Object.assign({}, p.x, { por: A })).catch(() => {})));     // se o colega já tiver respondido, fica o que ele respondeu
    } catch (e) { if (!negado(e)) return; }
    guardar(PEND, JSON.stringify(pendentes().filter(q => !(q.id === p.id && q.t === p.t && q.x.n <= p.x.n))));
  }
  function enviarPendentes() { pendentes().forEach(enviarUm); }

  // 100 ligações ao mesmo tempo é o limite do plano gratuito: quem tem o ecrã apagado não ocupa nenhuma
  let sono = 0;
  document.addEventListener('visibilitychange', () => {
    clearTimeout(sono); if (!L) return;
    if (document.visibilityState === 'hidden') sono = setTimeout(() => L.D.goOffline(L.db), 20000);
    else { L.D.goOnline(L.db); if (aula.t) acordado(); }
  });
  window.addEventListener('pagehide', () => { if (L) L.D.goOffline(L.db); });
  window.addEventListener('pageshow', e => { if (e.persisted && L) L.D.goOnline(L.db); });
  arrancar();
})();
