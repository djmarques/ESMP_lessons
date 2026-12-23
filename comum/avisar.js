/* =====================================================================
   comum/avisar.js: abre as atividades nos telemóveis da turma, sem código QR.
   ---------------------------------------------------------------------
   Corre no computador da sala, dentro dos slides (carregado pelo aula.js).
   Quando se abre uma atividade ou um jogo ao vivo, escreve um aviso em
   aula/<turma>; os telemóveis que estão «na aula» (página aluno/) leem-no e
   abrem a atividade sozinhos. Fica também registada em lancadas/<turma>, para
   as contas da participação.

   O computador liga-se às turmas uma vez, com a chave do projetor, que o
   professor escolhe no painel (painel/). Sem essa ligação nada muda: o código
   QR funciona como sempre, e é a ele que se recorre se isto falhar.

     ESMP_AVISAR(sitio, { url, titulo, auto, discreto }) → { parar() }
       sitio     elemento onde aparece a linha «Telemóveis»
       auto      true: avisa logo; false: espera pelo botão
       discreto  true: se o computador não estiver ligado, não mostra nada
   ===================================================================== */
(function () {
  'use strict';
  const X = window.ESMP_CTX;
  if (!X || window.ESMP_AVISAR) return;
  const MARCA = 'esmp-projetor', ULTIMA = 'esmp-projetor-turma';
  const ler = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const guardar = (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) { /* sem armazenamento */ } };
  const carregar = src => new Promise((ok, erro) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = erro; document.head.appendChild(s); });
  let T = null, atual = null;                        // atual: o aviso que está no ar (só há um de cada vez neste computador)
  const partilhado = () => T ? Promise.resolve() : (window.ESMP_TURMA ? Promise.resolve() : carregar(X.RAIZ + 'comum/turma.js')).then(() => { T = window.ESMP_TURMA; });
  window.ESMP_LIGADO = () => !!ler(MARCA);

  async function ligar(chave) {
    await partilhado();
    const L = await T.ligar('projetor');
    const u = await L.utilizador() || (await L.AU.signInAnonymously(L.auth)).user;
    if (chave) await L.D.set(L.ref('projetores/' + u.uid), { k: chave });
    return L;
  }
  /** As turmas que seguem a pasta destes slides; se nenhuma a segue, todas. */
  async function turmas(L) {
    if (!window.CATALOGO) await carregar(X.RAIZ + 'catalogo.js').catch(() => {});
    const t = await L.ler('turmas') || {}, cat = {};
    T.doCatalogo().forEach(c => { cat[c.id] = c.temas.map(x => (x.pasta || '').replace(/\/$/, '')); });
    const todas = Object.keys(t).map(id => ({ id: id, nome: t[id].nome, base: t[id].base }));
    const minhas = todas.filter(x => (cat[x.base] || []).indexOf(X.PASTA) >= 0);
    return minhas.length ? minhas : todas;
  }
  const naAula = p => Object.keys(p || {}).filter(a => p[a].on && Date.now() - p[a].t < 3 * 3600e3).length;
  /** O nome da aula, tirado do slide que está no ecrã (serve para a página do aluno dizer onde a turma vai). */
  function aulaDoSlide() {
    const s = document.querySelector('.slide.current') || Array.from(document.querySelectorAll('.slide')).find(x => { const r = x.getBoundingClientRect(); return r.height && r.top < innerHeight / 2 && r.bottom > innerHeight / 2; });
    if (!s) return '';
    const l = s.closest('section.lesson');
    return ((l && l.dataset.title) || s.dataset.lesson || '').trim().slice(0, 120);
  }

  window.ESMP_AVISAR = function (sitio, o) {
    const eu = { vivo: true, turma: null, L: null, tirarOuvinte: null };
    const linha = X.el('<div class="esmp-tlm"></div>'); sitio.appendChild(linha);
    const au = aulaDoSlide();
    const diz = (html) => { linha.innerHTML = html; };

    function porLigar(msg) {
      if (o.discreto) { linha.remove(); return; }
      diz('<button type="button" class="et-liga">Professor: ligar este computador aos telemóveis da turma</button>');
      if (msg) formulario(msg);
      else linha.querySelector('button').onclick = () => formulario('');
    }
    function formulario(msg) {
      diz('<form><label>Chave do projetor <input type="password" autocomplete="off" maxlength="60"></label><button>Ligar</button><p>' + T_esc(msg || 'Está no painel do professor. Só é preciso uma vez neste computador.') + '</p></form>');
      const f = linha.querySelector('form'), i = f.querySelector('input'); i.focus();
      f.onsubmit = async e => {
        e.preventDefault(); if (!i.value.trim()) return;
        f.querySelector('p').textContent = 'A ligar…';
        try { await ligar(i.value.trim()); guardar(MARCA, '1'); pronto(true); }
        catch (err) { f.querySelector('p').textContent = /permission/i.test(String(err && (err.code || err.message))) ? 'A chave não é esta. Vê-a no painel do professor.' : 'Não foi possível ligar. Verifica a internet.'; }
      };
    }
    function pronto(lancar) {
      if (lancar) return lancarNaTurma(null);
      diz('<button type="button" class="et-abre">Abrir nos telemóveis da turma</button>');
      linha.querySelector('button').onclick = () => lancarNaTurma(null);
    }

    async function lancarNaTurma(escolhida) {
      diz('<p>A avisar os telemóveis…</p>');
      try {
        const L = eu.L = await ligar();
        const lista = await turmas(L);
        if (!lista.length) return diz('<p>Ainda não há turmas. Cria-as no painel do professor.</p>');
        let t = escolhida && lista.find(x => x.id === escolhida);
        if (!t) {                                    // a turma com mais telemóveis na aula; em caso de empate, a última usada neste computador
          const n = await Promise.all(lista.map(x => L.ler('presenca/' + x.id).then(naAula, () => 0)));
          const max = Math.max.apply(null, n), empate = lista.filter((x, k) => n[k] === max);
          t = empate.find(x => x.id === ler(ULTIMA)) || empate[0];
        }
        if (!eu.vivo) return;
        await avisar(L, t);
        pintar(L, lista, t);
      } catch (e) {
        if (/permission/i.test(String(e && (e.code || e.message)))) { guardar(MARCA, ''); return porLigar('Este computador deixou de estar ligado. Escreve outra vez a chave do projetor.'); }
        diz('<p>Os telemóveis não foram avisados. Usa o código QR. <button type="button">Tentar outra vez</button></p>');
        linha.querySelector('button').onclick = () => lancarNaTurma(escolhida);
      }
    }
    async function avisar(L, t) {
      const id = T.idAtividade(X.PASTA, o.titulo), D = L.D, sinal = L.ref('aula/' + t.id);
      const u = new URL(o.url, location.href).href.replace(X.RAIZ, '');
      if (!T.enderecoBom(u)) throw new Error('endereço');
      eu.turma = t.id; atual = eu; guardar(ULTIMA, t.id);
      await D.update(L.ref('lancadas/' + t.id + '/' + id), { ti: String(o.titulo).slice(0, 200), dia: T.hoje(), n: D.serverTimestamp(), f: X.PASTA, au: au });
      if (!eu.vivo) return;
      D.onDisconnect(sinal).remove();
      await D.set(sinal, { id: id, u: u, ti: String(o.titulo).slice(0, 200), n: D.serverTimestamp() });
      if (!eu.vivo) parar();                         // a janela fechou-se enquanto o aviso seguia
    }
    function pintar(L, lista, t) {
      if (!eu.vivo) return;
      diz('<p><b>Aberta nos telemóveis</b> ' + (lista.length > 1 ? '<select aria-label="Turma"></select>' : '<span></span>') + ' <span class="et-n"></span></p>');
      const s = linha.querySelector('select');
      if (s) { lista.forEach(x => { const op = document.createElement('option'); op.value = x.id; op.textContent = x.nome; s.appendChild(op); }); s.value = t.id; s.onchange = () => { tirar(); lancarNaTurma(s.value); }; }
      else linha.querySelector('span').textContent = t.nome;
      if (eu.tirarOuvinte) eu.tirarOuvinte();
      eu.tirarOuvinte = L.D.onValue(L.ref('presenca/' + t.id), v => { const n = naAula(v.val()), e = linha.querySelector('.et-n'); if (e) e.textContent = n ? '· ' + n + (n === 1 ? ' telemóvel na aula' : ' telemóveis na aula') : '· ainda ninguém entrou na aula'; }, () => {});
    }
    function tirar() {
      if (eu.tirarOuvinte) { eu.tirarOuvinte(); eu.tirarOuvinte = null; }
      if (!eu.L || !eu.turma || atual !== eu) return;
      const sinal = eu.L.ref('aula/' + eu.turma);
      eu.L.D.onDisconnect(sinal).cancel().catch(() => {}); eu.L.D.remove(sinal).catch(() => {});
      eu.turma = null;
    }
    function parar() { eu.vivo = false; tirar(); }

    if (!X.PUBLICADO) { linha.remove(); return { parar: parar }; }
    if (!ler(MARCA)) porLigar(); else pronto(o.auto);
    return { parar: parar };
  };
  const T_esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
})();
