/* =====================================================================
   painel.js: o painel do professor.
   ---------------------------------------------------------------------
   1. Entrar        conta Google. A base de dados só aceita a do professor.
   2. Turmas        cria todas as do catalogo.js com um botão; mudar o nome; acrescentar
   3. Alunos        nomes colados de uma lista: fica só o primeiro nome e a inicial
   4. Cartões       um por aluno, com o código e um QR, dez por folha A4
   5. Notas         as contas estão em comum/turma.js (T.contas); aqui corrige-se a
                    presença, retira-se uma atividade, muda-se o peso ou escreve-se a nota
   6. Projetor      a chave que deixa o computador da sala avisar os telemóveis
   ===================================================================== */
(function () {
  'use strict';
  const T = window.ESMP_TURMA, esc = T.esc, app = document.getElementById('app'), $ = s => app.querySelector(s);
  let L = null, t = '', ouvintes = [], aberto = '', chave = '';
  const B = { turmas: {}, alunos: {}, codigos: {} }, C = {};        // B: tudo; C: a turma que está à vista
  const PARTES = ['lancadas', 'respostas', 'dias', 'ajustes', 'finais', 'presenca'];
  const CAT = T.doCatalogo(), cat = b => CAT.find(c => c.id === b) || { publico: '' };
  const avisar = (m, bom) => { let a = $('.recado'); if (!a) { a = document.createElement('p'); a.setAttribute('role', 'status'); app.prepend(a); } a.className = 'recado aviso' + (bom ? ' bom' : ''); a.textContent = m; if (!bom) a.scrollIntoView({ block: 'center' }); };
  const grava = (mudancas) => L.D.update(L.ref('/'), mudancas).catch(e => { avisar('Não ficou guardado. Verifica a internet e tenta outra vez.'); throw e; });
  const daTurma = x => Object.keys(B.alunos).filter(a => (B.alunos[a].turmas || {})[x]).sort((p, q) => B.alunos[p].nome.localeCompare(B.alunos[q].nome, 'pt'));
  const codigoDe = a => Object.keys(B.codigos).find(c => B.codigos[c].a === a) || '';

  /* ---------- 1. Entrar ---------- */
  (async function () {
    try { L = await T.ligar(''); } catch (e) { app.innerHTML = '<p class="espera">Sem ligação à internet.</p>'; return; }
    document.getElementById('sair').onclick = () => L.AU.signOut(L.auth);
    L.AU.onAuthStateChanged(L.auth, async u => {
      limpar(); document.getElementById('sair').hidden = !u || u.isAnonymous;
      if (!u || u.isAnonymous) return ecraEntrar('');
      try { await L.D.set(L.ref('professores/' + u.uid), true); }
      catch (e) { return /permission/i.test(String(e.code || e.message)) ? ecraEntrar('A base de dados não reconhece esta conta. Entra com a conta do professor ou vê, no LEIA-ME desta pasta, o passo das regras.') : ecraEntrar('Não foi possível ligar à base de dados.'); }
      abrir();
    });
  })();
  function ecraEntrar(m) {
    app.innerHTML = '<div class="cartao" style="max-width:560px;margin:40px auto;width:100%"><h1>Turmas e participação</h1><p>Entra com a conta Google que usas no palco.</p>' + (m ? '<p class="aviso">' + esc(m) + '</p>' : '') + '<button class="btn">Entrar com o Google</button></div>';
    $('button').onclick = () => L.AU.signInWithPopup(L.auth, new L.AU.GoogleAuthProvider()).catch(() => ecraEntrar('A janela do Google fechou-se antes de entrares.'));
  }
  function limpar() { ouvintes.forEach(f => f()); ouvintes = []; soltarTurma(); }
  let daVista = [];
  function soltarTurma() { daVista.forEach(f => f()); daVista = []; }

  async function abrir() {
    app.innerHTML = '<p class="espera">A abrir as turmas…</p>';
    const ouvir = (c, f) => new Promise((ok, erro) => { let p = true; ouvintes.push(L.D.onValue(L.ref(c), s => { f(s.val()); if (p) { p = false; ok(); } else redesenhar(); }, erro)); });
    try { await Promise.all([ouvir('turmas', v => { B.turmas = v || {}; }), ouvir('alunos', v => { B.alunos = v || {}; }), ouvir('codigos', v => { B.codigos = v || {}; }), ouvir('chave', v => { chave = v || ''; })]); }
    catch (e) { return ecraEntrar('Não foi possível ler as turmas.'); }
    const ids = ordem(); let ult = ''; try { ult = localStorage.getItem('esmp-painel-turma'); } catch (e) { /* sem armazenamento */ }
    if (!ids.length) return primeiraVez();
    verTurma(B.turmas[ult] ? ult : ids[0]);
  }
  const ordem = () => Object.keys(B.turmas).sort((a, b) => (B.turmas[a].ordem || 0) - (B.turmas[b].ordem || 0));

  /* ---------- 2. Turmas ---------- */
  function primeiraVez() {
    // o 12.º de Área de Integração são duas turmas com o mesmo programa
    const lista = []; CAT.forEach(c => { if (c.id === 'ai-12') lista.push([c, ', turma 1'], [c, ', turma 2']); else lista.push([c, '']); });
    app.innerHTML = '<h1>Criar as tuas turmas</h1><p>Vêm do catálogo do site. Muda os nomes como quiseres e tira as que não precisares.</p><div class="cartao">' +
      lista.map((x, i) => '<div class="linha"><input type="checkbox" id="q' + i + '" checked aria-label="Criar esta turma" style="width:22px;height:22px"><input data-i="' + i + '" value="' + esc(x[0].nome + x[1]) + '" maxlength="80" aria-label="Nome da turma" style="flex:1;min-width:260px"></div>').join('') + '</div><div><button class="btn">Criar turmas</button></div>';
    $('.btn').onclick = async () => {
      const m = {}; let n = 0, uma = '';
      lista.forEach((x, i) => { const nome = $('[data-i="' + i + '"]').value.trim(); if (!$('#q' + i).checked || !nome) return; const id = T.novoId(); uma = uma || id; m['turmas/' + id] = { nome: nome, base: x[0].id, peso: 80, ordem: ++n }; });
      if (!n) return avisar('Escolhe pelo menos uma turma.');
      if (!chave) m.chave = novaChave();
      await grava(m); verTurma(uma);
    };
  }
  const novaChave = () => [0, 0, 0, 0].map(() => T.PALAVRAS[T.sorte(T.PALAVRAS.length)].toLowerCase()).join('-');

  function verTurma(id) {
    soltarTurma(); t = id; aberto = ''; PARTES.forEach(p => { C[p] = {}; }); try { localStorage.setItem('esmp-painel-turma', id); } catch (e) { /* sem armazenamento */ }
    app.innerHTML = '<div class="abas" role="group" aria-label="Turmas"></div><div class="cabeca"></div><div class="notas"></div><div class="ferramentas" style="display:grid;gap:22px"></div>';
    PARTES.forEach(p => daVista.push(L.D.onValue(L.ref(p + '/' + id), s => { C[p] = s.val() || {}; redesenhar(); }, () => avisar('Não foi possível ler esta turma.'))));
    ferramentas(); redesenhar();
  }
  let relogio = 0;
  function redesenhar() { clearTimeout(relogio); relogio = setTimeout(() => { if (!t || !$('.notas')) return; if (!B.turmas[t]) { const i = ordem(); return i.length ? verTurma(i[0]) : primeiraVez(); } abas(); cabeca(); notas(); }, 60); }
  function abas() {
    $('.abas').innerHTML = ordem().map(x => '<button data-t="' + x + '" aria-pressed="' + (x === t) + '">' + esc(B.turmas[x].nome) + '</button>').join('') + '<button data-mais="1">+ Turma</button>';
    $('.abas').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.mais) return novaTurma(); verTurma(b.dataset.t); };
  }
  function novaTurma() {
    app.innerHTML = '<div class="cartao" style="max-width:640px"><h1>Nova turma</h1><label>Programa<br><select>' + CAT.map(c => '<option value="' + c.id + '">' + esc(c.nome) + '</option>').join('') + '</select></label><label>Nome<br><input maxlength="80" style="width:100%"></label><div class="linha"><button class="btn">Criar</button><button class="btn b2 nao">Cancelar</button></div></div>';
    const s = $('select'), i = $('input'); i.value = cat(s.value).nome; s.onchange = () => { i.value = cat(s.value).nome; };
    $('.nao').onclick = () => verTurma(t);
    $('.btn').onclick = async () => { if (!i.value.trim()) return; const id = T.novoId(); await grava({ ['turmas/' + id]: { nome: i.value.trim(), base: s.value, peso: 80, ordem: ordem().length + 1 } }); verTurma(id); };
  }

  const contasDe = a => T.contas({ lancadas: C.lancadas, respostas: C.respostas[a], dias: C.dias[a], ajustes: C.ajustes[a], peso: B.turmas[t].peso });
  const presente = a => { const p = C.presenca[a]; return !!(p && p.on && Date.now() - p.t < 3 * 3600e3); };
  function cabeca() {
    const dias = new Set(Object.values(C.lancadas).filter(x => x.r && !x.x).map(x => x.dia)).size, l = daTurma(t), n = l.filter(presente).length, c = Object.values(C.lancadas).filter(x => x.r && !x.x), hoje = Object.keys(C.lancadas).filter(i => C.lancadas[i].dia === T.hoje());
    const ult = hoje.sort((a, b) => C.lancadas[b].n - C.lancadas[a].n)[0];
    $('.cabeca').innerHTML = '<div class="cartao"><h1>' + esc(B.turmas[t].nome) + '</h1><div class="numeros"><span><b>' + l.length + '</b>' + (l.length === 1 ? 'aluno' : 'alunos') + '</span><span><b>' + n + '</b>na aula agora</span><span><b>' + dias + '</b>' + (dias === 1 ? 'aula' : 'aulas') + ' com atividades</span><span><b>' + c.length + '</b>' + (c.length === 1 ? 'atividade que conta' : 'atividades que contam') + '</span>' +
      (ult ? '<span><b>' + l.filter(a => (C.respostas[a] || {})[ult]).length + '</b>responderam a «' + esc(C.lancadas[ult].ti) + '»</span>' : '') + '</div></div>';
  }

  /* ---------- 5. Notas ---------- */
  function notas() {
    const foco = document.activeElement; if (foco && foco.dataset && foco.dataset.final) return;       // a escrever uma nota: não redesenhar por cima
    const l = daTurma(t), box = $('.notas');
    if (!l.length) { box.innerHTML = '<p class="aviso bom">Esta turma ainda não tem alunos. Junta-os em «Alunos e cartões».</p>'; return; }
    box.innerHTML = '<div class="cartao"><div class="linha" style="justify-content:space-between"><h2>Participação</h2><button class="btn b2 csv">Descarregar para Excel (CSV)</button></div><div class="rola"><table><thead><tr><th></th><th>Aluno</th><th class="n">Aulas</th><th class="n">Atividades</th><th class="n">Certas</th><th class="n">Nota calculada</th><th class="n">Nota final</th></tr></thead><tbody>' +
      l.map(a => { const c = contasDe(a), f = C.finais[a]; return '<tr><td><span class="bola' + (presente(a) ? ' on' : '') + '" style="background:' + T.fundo(B.alunos[a]) + '"' + (presente(a) ? ' title="Na aula agora"' : '') + '><img src="' + T.avatar(B.alunos[a]) + '" alt=""></span></td><td><button class="liga" data-a="' + a + '" aria-expanded="' + (a === aberto) + '">' + esc(B.alunos[a].nome) + '</button></td><td class="n">' + c.presentes + ' de ' + c.aulas.length + '</td><td class="n">' + c.respondidas + ' de ' + c.lancadas + '</td><td class="n">' + (c.perguntas ? c.certas + ' de ' + c.perguntas : '–') + '</td><td class="n"><b>' + T.num(c.nota) + '</b></td><td class="n"><input class="mini" inputmode="decimal" data-final="' + a + '" value="' + (typeof f === 'number' ? T.num(f) : '') + '" placeholder="' + T.num(c.nota) + '" aria-label="Nota final de ' + esc(B.alunos[a].nome) + '"></td></tr>' + (a === aberto ? detalhe(a, c) : ''); }).join('') + '</tbody></table></div>' +
      '<p class="sm">As aulas a que o aluno faltou não contam. Se escreveres uma nota final, é essa que o aluno vê; apaga-a para voltar à calculada.</p></div>';
    box.querySelectorAll('[data-a]').forEach(b => { b.onclick = () => { aberto = aberto === b.dataset.a ? '' : b.dataset.a; notas(); }; });
    box.querySelectorAll('[data-final]').forEach(i => { i.onchange = () => {
      const v = i.value.trim().replace(',', '.'), n = Number(v); i.blur();
      if (v && !(n >= 0 && n <= 20)) { avisar('A nota tem de estar entre 0 e 20.'); return redesenhar(); }
      grava({ ['finais/' + t + '/' + i.dataset.final]: v ? n : null });
    }; });
    box.querySelector('.csv').onclick = csv;
    const d = box.querySelector('.detalhe'); if (d) ligarDetalhe(d, aberto);
  }
  function detalhe(a, c) {
    const outras = Object.keys(B.alunos[a].turmas).filter(x => x !== t && B.turmas[x]).map(x => B.turmas[x].nome);
    return '<tr class="detalhe"><td colspan="7"><div style="display:grid;gap:12px"><h3>As aulas de ' + esc(B.alunos[a].nome) + '</h3><p class="sm">Toca numa aula para corrigir: quem esteve sem telemóvel, ou quem entrou sem estar na sala.</p><div class="dias">' +
      (c.aulas.map(x => '<button class="' + (x.esteve ? 'sim' : 'nao') + '" data-d="' + x.dia + '" data-esteve="' + (x.esteve ? 1 : '') + '" data-registo="' + (x.registo ? 1 : '') + '"><b>' + T.diaPt(x.dia) + '</b> · ' + (x.esteve ? 'esteve, ' + x.feitas + ' de ' + x.n : 'faltou') + (x.ajuste ? ' (corrigido)' : '') + '</button>').join('') || '<p>Ainda não há aulas com atividades.</p>') + '</div>' +
      '<div class="linha"><span>Código: <span class="codigo">' + esc(codigoDe(a) || 'sem código') + '</span></span><button class="btn b2 um">Imprimir este cartão</button><button class="btn b2 novo">Dar um código novo</button><button class="btn b2 nome">Mudar o nome</button><button class="btn perigo tirar">Tirar da turma</button></div>' + (outras.length ? '<p class="sm">O mesmo cartão serve também para: ' + esc(outras.join('; ')) + '.</p>' : '') + '</div></td></tr>';
  }
  function ligarDetalhe(d, a) {
    d.querySelectorAll('[data-d]').forEach(b => { b.onclick = () => { const quer = !b.dataset.esteve; grava({ ['ajustes/' + t + '/' + a + '/' + b.dataset.d]: quer === !!b.dataset.registo ? null : (quer ? 'e' : 'f') }); }; });
    d.querySelector('.um').onclick = () => imprimir([a]);
    certeza(d.querySelector('.novo'), 'O cartão antigo deixa de servir. Confirmar', async () => { const m = {}; await revogar(a, m); m['codigos/' + codigoNovo()] = { a: a }; await grava(m); avisar('Código novo criado. Imprime o cartão e entrega-o ao aluno.', true); });
    certeza(d.querySelector('.tirar'), 'Apaga as respostas dele nesta turma. Confirmar', () => tirar([a]));
    d.querySelector('.nome').onclick = e => {
      const s = document.createElement('span'); s.className = 'linha'; s.innerHTML = '<input maxlength="40" aria-label="Nome"><button class="btn">Guardar</button>'; e.target.replaceWith(s); const i = s.querySelector('input'); i.value = B.alunos[a].nome; i.focus();
      s.querySelector('button').onclick = () => { const v = i.value.trim(); if (!v) return; const m = { ['alunos/' + a + '/nome']: v }; Object.keys(B.alunos[a].turmas).forEach(x => { m['nomes/' + x + '/' + a] = v; }); grava(m); };
    };
  }
  /** Botões que apagam: o primeiro toque pergunta, o segundo faz. */
  function certeza(b, pergunta, f) { b.onclick = async () => { if (b.dataset.certo) { b.disabled = true; try { await f(); } finally { b.disabled = false; } return; } const antes = b.textContent; b.dataset.certo = '1'; b.textContent = pergunta; setTimeout(() => { delete b.dataset.certo; b.textContent = antes; }, 6000); }; }
  async function revogar(a, m) {
    Object.keys(B.codigos).forEach(c => { if (B.codigos[c].a === a) m['codigos/' + c] = null; });
    const ac = await L.ler('acesso') || {}; Object.keys(ac).forEach(u => { if (ac[u].a === a) m['acesso/' + u] = null; });
  }
  async function tirar(lista) {
    const m = {};
    for (const a of lista) {
      PARTES.filter(p => p !== 'lancadas').forEach(p => { m[p + '/' + t + '/' + a] = null; }); m['nomes/' + t + '/' + a] = null;
      if (Object.keys(B.alunos[a].turmas).some(x => x !== t)) m['alunos/' + a + '/turmas/' + t] = null;
      else { m['alunos/' + a] = null; await revogar(a, m); }
    }
    await grava(m);
  }
  function csv() {
    const q = s => '"' + String(s).replace(/"/g, '""').replace(/^([=+\-@])/, "'$1") + '"';
    const linhas = [['Aluno', 'Aulas em que esteve', 'Aulas', 'Atividades feitas', 'Atividades', 'Certas', 'Perguntas', 'Nota calculada', 'Nota final']].concat(daTurma(t).map(a => { const c = contasDe(a), f = C.finais[a]; return [B.alunos[a].nome, c.presentes, c.aulas.length, c.respondidas, c.lancadas, c.certas, c.perguntas, c.nota == null ? '' : T.num(c.nota), typeof f === 'number' ? T.num(f) : c.nota == null ? '' : T.num(c.nota)]; }));
    const l = document.createElement('a'); l.href = URL.createObjectURL(new Blob(['\ufeff' + linhas.map(x => x.map(q).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    l.download = 'participacao_' + B.turmas[t].nome.normalize('NFD').replace(/[^A-Za-z0-9]+/g, '-') + '_' + T.hoje() + '.csv'; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 5000);
  }

  /* ---------- 3. Alunos ---------- */
  /** «Inês Marques Silva» → «Inês S.»; se já houver uma Inês S., «Inês Si.», «Inês Sil.»… e por fim «Inês Silva 2». */
  function encurtar(linhas, usados) {
    const u = new Set(usados.map(x => x.toLowerCase())), out = [];
    linhas.forEach(l => {
      const p = l.replace(/^[\s\d.);\-–]+/, '').replace(/[\t;,].*$/, '').trim().split(/\s+/).filter(Boolean); if (!p.length) return;
      const pn = p[0], ap = p.length > 1 ? p[p.length - 1].replace(/\.$/, '') : ''; let n = ap ? pn + ' ' + ap[0].toUpperCase() + '.' : pn;
      for (let k = 2; u.has(n.toLowerCase()) && k <= ap.length; k++) n = pn + ' ' + ap.slice(0, k) + (k < ap.length ? '.' : '');
      const b = n; for (let k = 2; u.has(n.toLowerCase()); k++) n = b + ' ' + k;
      u.add(n.toLowerCase()); out.push(n);
    });
    return out;
  }
  const codigoNovo = () => { let c; do c = T.novoCodigo(); while (B.codigos[c]); B.codigos[c] = { a: '' }; return c; };

  function ferramentas() {
    const box = $('.ferramentas'), x = B.turmas[t];
    box.innerHTML = '<details class="cartao al"><summary>Alunos e cartões</summary><p>Cola os nomes, um por linha. Aqui fica só o primeiro nome e a inicial do último: o nome completo não é guardado.</p><textarea aria-label="Nomes dos alunos, um por linha" placeholder="Inês Marques Silva"></textarea><div class="linha"><button class="btn b2 ver">Ver como ficam</button></div><div class="ante"></div>' +
      '<div class="linha"><button class="btn todos">Imprimir os cartões da turma</button><span class="sm">Dez por folha A4.</span></div></details>' +
      '<details class="cartao ac"><summary>Atividades desta turma</summary><p>Só contam as atividades a que alguém respondeu. Tira a marca das que não queres na nota.</p><div class="lista"></div></details>' +
      '<details class="cartao de"><summary>Definições da turma</summary><div class="linha"><label>Nome <input class="nm" maxlength="80" style="width:min(460px,80vw)"></label><button class="btn b2 gn">Guardar nome</button></div><label>Peso de participar: <b class="pv"></b><br><input type="range" min="0" max="100" step="5" style="width:min(460px,80vw);padding:0"></label><p class="sm px"></p>' +
      '<div class="linha"><button class="btn perigo ano">Apagar presenças, respostas e notas</button><button class="btn perigo fim">Apagar a turma e os alunos</button></div></details>' +
      '<details class="cartao pr"><summary>Computador da sala</summary><p>Uma vez em cada computador que projeta as aulas: abre uma atividade num slide, escolhe «Professor: ligar este computador» e escreve esta chave. Não a mostres no projetor.</p><div class="linha"><span class="codigo ch"></span><button class="btn b2 vc">Mostrar a chave</button><button class="btn b2 lc">Ligar este computador</button><button class="btn perigo nc">Trocar a chave</button></div></details>';
    // alunos
    $('.ver').onclick = () => {
      const na = daTurma(t).map(a => B.alunos[a].nome), novos = encurtar($('.al textarea').value.split(/\n/), na), ante = $('.ante'); if (!novos.length) { ante.innerHTML = '<p class="aviso">Escreve pelo menos um nome.</p>'; return; }
      // já tem cartão noutra turma? nos cursos de adultos é quase sempre a mesma pessoa; nas outras turmas pergunta-se
      const outro = n => Object.keys(B.alunos).find(a => B.alunos[a].nome.toLowerCase() === n.toLowerCase() && !(B.alunos[a].turmas || {})[t]);
      const publico = z => cat((B.turmas[z] || {}).base).publico;
      ante.innerHTML = '<ol class="previa">' + novos.map((n, i) => { const o = outro(n), ts = o ? Object.keys(B.alunos[o].turmas) : [], ad = o && publico(t) === 'adultos' && ts.some(z => publico(z) === 'adultos'); return '<li>' + esc(n) + (o ? '<br><label class="sm"><input type="checkbox" data-o="' + o + '" data-i="' + i + '"' + (ad ? ' checked' : '') + '> é a mesma pessoa de ' + esc(ts.map(z => (B.turmas[z] || {}).nome).join('; ')) + '</label>' : '') + '</li>'; }).join('') + '</ol><div class="linha" style="margin-top:12px"><button class="btn junta">Juntar ' + novos.length + (novos.length === 1 ? ' aluno' : ' alunos') + '</button></div>';
      ante.querySelector('.junta').onclick = async e => {
        e.target.disabled = true; const m = {}, mesmos = {}; ante.querySelectorAll('[data-o]:checked').forEach(c => { mesmos[c.dataset.i] = c.dataset.o; });
        novos.forEach((n, i) => { const a = mesmos[i] || T.novoId(); if (mesmos[i]) m['alunos/' + a + '/turmas/' + t] = true; else { m['alunos/' + a] = { nome: n, turmas: { [t]: true } }; m['codigos/' + codigoNovo()] = { a: a }; } m['nomes/' + t + '/' + a] = n; });
        try { await grava(m); $('.al textarea').value = ''; ante.innerHTML = '<p class="aviso bom">Alunos juntos. Já podes imprimir os cartões.</p>'; } catch (x) { e.target.disabled = false; }
      };
    };
    $('.todos').onclick = () => imprimir(daTurma(t));
    // atividades
    const ac = $('.ac'); const pintarAc = () => {
      const ids = Object.keys(C.lancadas).filter(i => C.lancadas[i].r).sort((a, b) => C.lancadas[b].n - C.lancadas[a].n);
      ac.querySelector('.lista').innerHTML = ids.length ? ids.map(i => { const y = C.lancadas[i]; return '<p><label><input type="checkbox" data-i="' + i + '"' + (y.x ? '' : ' checked') + '> <b>' + esc(y.ti) + '</b></label> <span class="sm">' + T.diaPt(y.dia) + (y.au ? ' · ' + esc(y.au) : '') + ' · ' + daTurma(t).filter(a => (C.respostas[a] || {})[i]).length + ' com resposta</span></p>'; }).join('') : '<p>Ainda não há atividades com respostas.</p>';
      ac.querySelectorAll('[data-i]').forEach(c => { c.onchange = () => grava({ ['lancadas/' + t + '/' + c.dataset.i + '/x']: c.checked ? null : true }); });
    }; ac.ontoggle = () => { if (ac.open) pintarAc(); };
    // definições
    const r = $('.de [type=range]'), mostra = () => { $('.pv').textContent = r.value + '%'; $('.px').textContent = 'Nota = 20 × (' + r.value + '% das atividades feitas + ' + (100 - r.value) + '% das respostas certas), só com as aulas em que o aluno esteve.'; };
    r.value = x.peso == null ? 80 : x.peso; mostra(); r.oninput = mostra; r.onchange = () => grava({ ['turmas/' + t + '/peso']: Number(r.value) });
    $('.nm').value = x.nome; $('.gn').onclick = () => { const v = $('.nm').value.trim(); if (v) grava({ ['turmas/' + t + '/nome']: v }).then(() => avisar('Nome guardado.', true)); };
    const limpa = m => { PARTES.concat('aula').forEach(p => { m[p + '/' + t] = null; }); return m; };
    certeza($('.ano'), 'Não se pode desfazer. Confirmar', () => grava(limpa({})).then(() => avisar('Dados apagados. Os alunos e os cartões mantêm-se.', true)));
    certeza($('.fim'), 'Não se pode desfazer. Confirmar', async () => { const id = t; await tirar(daTurma(id)); await grava(limpa({ ['turmas/' + id]: null, ['nomes/' + id]: null })); });
    // projetor
    $('.vc').onclick = async () => { if (!chave) await grava({ chave: novaChave() }); const e = $('.ch'); e.textContent = e.textContent ? '' : chave; $('.vc').textContent = e.textContent ? 'Esconder' : 'Mostrar a chave'; };
    $('.lc').onclick = async () => {
      try { if (!chave) await grava({ chave: novaChave() }); const P = await T.ligar('projetor'), u = await P.utilizador() || (await P.AU.signInAnonymously(P.auth)).user; await P.D.set(P.ref('projetores/' + u.uid), { k: chave }); localStorage.setItem('esmp-projetor', '1'); avisar('Este computador já abre as atividades nos telemóveis.', true); }
      catch (e) { avisar(/operation-not-allowed|admin-restricted/.test(String(e.code)) ? 'Falta ligar as sessões anónimas no Firebase (Authentication, Anonymous). Vê o LEIA-ME.' : 'Não foi possível ligar este computador.'); }
    };
    certeza($('.nc'), 'Todos os computadores têm de ser ligados outra vez. Confirmar', () => grava({ chave: novaChave(), projetores: null }).then(() => { $('.ch').textContent = ''; $('.vc').textContent = 'Mostrar a chave'; avisar('Chave trocada.', true); }));
  }

  /* ---------- 4. Cartões ---------- */
  function imprimir(lista) {
    const box = document.getElementById('cartoes'); box.innerHTML = ''; if (!lista.length) return avisar('Esta turma ainda não tem alunos.');
    lista.forEach(a => {
      const c = codigoDe(a), d = document.createElement('div'); d.className = 'ct'; if (!c) return;
      d.innerHTML = '<div class="qr"></div><div><b></b><p class="tm"></p><p class="c"></p><p>Lê o código com a câmara uma vez, ou escreve-o em <br>' + esc(T.RAIZ.replace(/^https?:\/\//, '') + 'aluno') + '</p><p>É só teu. Guarda o cartão.</p></div>';
      d.querySelector('b').textContent = B.alunos[a].nome; d.querySelector('.tm').textContent = Object.keys(B.alunos[a].turmas).map(x => (B.turmas[x] || {}).nome).filter(Boolean).join(' · '); d.querySelector('.c').textContent = c;
      box.append(d); window.ESMP.qr(d.querySelector('.qr'), T.RAIZ + 'aluno/#c=' + c, 300);
    });
    setTimeout(() => window.print(), 400);          // as imagens dos códigos precisam de um instante
  }
  window.addEventListener('afterprint', () => { document.getElementById('cartoes').innerHTML = ''; });
})();
