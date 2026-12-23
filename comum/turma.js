/* =====================================================================
   comum/turma.js — o que a página do aluno (aluno/), o painel do professor
   (painel/) e o aviso aos telemóveis (comum/avisar.js) têm em comum:
   a ligação ao Firebase, as contas da participação e os códigos dos cartões.
   ---------------------------------------------------------------------
   Usa o mesmo projeto Firebase do palco (palco/config.js). Cada papel tem a
   sua sessão, para que o aluno, o projetor e o professor não se atropelem no
   mesmo navegador:
     ''          o professor, com a conta Google (a mesma sessão do palco)
     'aluno'     sessão anónima; o código do cartão diz quem é
     'projetor'  sessão anónima; a chave do projetor deixa-a avisar os telemóveis
   Quem pode ler e escrever o quê está em painel/regras.json.
   ===================================================================== */
(function () {
  'use strict';
  const T = window.ESMP_TURMA = window.ESMP_TURMA || {};
  const RAIZ = T.RAIZ = new URL('..', document.currentScript.src).href;          // …/ESMP_lessons/
  const carregar = src => new Promise((ok, erro) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = erro; document.head.appendChild(s); });

  /* ---------- 1. Ligação ---------- */
  const ligacoes = {};
  /** Devolve { D, AU, db, auth, ref(caminho), ler(caminho), utilizador() }. Uma ligação por papel. */
  T.ligar = function (papel) {
    papel = papel || '';
    return ligacoes[papel] = ligacoes[papel] || (async () => {
      if (!window.PALCO_CONFIG) await carregar(RAIZ + 'palco/config.js');
      const CFG = window.PALCO_CONFIG, base = 'https://www.gstatic.com/firebasejs/' + (CFG.versao || '13.4.0') + '/';
      const [A, D, AU] = await Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-database.js'), import(base + 'firebase-auth.js')]);
      const app = papel ? A.initializeApp(CFG.firebase, papel) : A.initializeApp(CFG.firebase);
      const db = D.getDatabase(app), auth = AU.getAuth(app);
      if (CFG.emulador) { D.connectDatabaseEmulator(db, '127.0.0.1', CFG.emulador.bd); AU.connectAuthEmulator(auth, 'http://127.0.0.1:' + CFG.emulador.auth, { disableWarnings: true }); }   // só para ensaios no computador
      const ref = c => D.ref(db, c);
      return { D: D, AU: AU, db: db, auth: auth, ref: ref, ler: c => D.get(ref(c)).then(s => s.val()), utilizador: () => auth.authStateReady().then(() => auth.currentUser) };
    })().catch(e => { delete ligacoes[papel]; throw e; });
  };

  /* ---------- 2. Datas, nomes de atividades ---------- */
  const dois = n => String(n).padStart(2, '0');
  T.hoje = d => { d = d || new Date(); return d.getFullYear() + '-' + dois(d.getMonth() + 1) + '-' + dois(d.getDate()); };
  const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  T.diaPt = s => { const p = String(s).split('-'); return Number(p[2]) + ' ' + (MESES[Number(p[1]) - 1] || ''); };
  /** A mesma atividade, no mesmo dia, tem sempre o mesmo nome: jogar duas vezes conta uma. */
  T.idAtividade = function (pasta, titulo) {
    let h = 2166136261; const s = pasta + '|' + titulo;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return T.hoje() + '-' + (h >>> 0).toString(36);
  };
  /** Só se abrem no telemóvel endereços da página respostas/ deste site. */
  T.enderecoBom = u => typeof u === 'string' && /^respostas\/\?[A-Za-z0-9_\-=&%./~]+$/.test(u) && u.indexOf('..') < 0;

  /* ---------- 3. Contas da participação ---------- */
  /* Conta uma atividade se: alguém da turma respondeu (r), o professor não a tirou (x) e o aluno esteve
     nessa aula. Esteve = entrou na aula, ou respondeu a alguma coisa nesse dia; o professor pode corrigir
     (ajustes: 'e' esteve, 'f' faltou).
     nota = 20 × (peso × respondidas/lançadas + (1 − peso) × certas/perguntas). */
  T.contas = function (o) {
    const lancadas = o.lancadas || {}, minhas = o.respostas || {}, dias = o.dias || {}, aj = o.ajustes || {}, peso = (o.peso == null ? 80 : Number(o.peso)) / 100;
    const contam = Object.keys(lancadas).filter(i => lancadas[i] && lancadas[i].r && !lancadas[i].x && lancadas[i].dia);
    const respDia = {}; Object.keys(minhas).forEach(i => { if (minhas[i] && minhas[i].dia) respDia[minhas[i].dia] = 1; });
    const porDia = {}; contam.forEach(i => { (porDia[lancadas[i].dia] = porDia[lancadas[i].dia] || []).push(i); });
    const r = { aulas: [], lancadas: 0, respondidas: 0, certas: 0, perguntas: 0, presentes: 0, nota: null };
    Object.keys(porDia).sort().forEach(d => {
      const registo = !!(dias[d] || respDia[d]), esteve = aj[d] === 'f' ? false : aj[d] === 'e' ? true : registo;
      const feitas = porDia[d].filter(i => minhas[i]);
      const au = (lancadas[porDia[d][0]] || {}).au || '';
      r.aulas.push({ dia: d, au: au, esteve: esteve, registo: registo, ajuste: aj[d] || '', n: porDia[d].length, feitas: feitas.length, ids: porDia[d] });
      if (!esteve) return;
      r.presentes++; r.lancadas += porDia[d].length; r.respondidas += feitas.length;
      feitas.forEach(i => { r.certas += Number(minhas[i].certas) || 0; r.perguntas += Number(minhas[i].total) || 0; });
    });
    if (r.lancadas) {
      const p = r.respondidas / r.lancadas;
      r.nota = 20 * (r.perguntas ? peso * p + (1 - peso) * r.certas / r.perguntas : p);
    }
    return r;
  };
  T.num = v => (v == null ? '–' : Number(v).toFixed(1).replace('.', ','));

  /* ---------- 4. Avatares ---------- */
  T.AVATARES = { mocho: 'Mocho', raposa: 'Raposa', gato: 'Gato', polvo: 'Polvo', mariposa: 'Mariposa', baleia: 'Baleia', tartaruga: 'Tartaruga', robo: 'Robô' };
  T.CORES = [['#F0C9A8', 'Pêssego'], ['#BFD4E4', 'Azul'], ['#CBD8B4', 'Verde'], ['#E3C6D3', 'Rosa'], ['#EBDDA6', 'Amarelo']];
  T.avatar = a => RAIZ + 'comum/avatares/' + (T.AVATARES[a && a.avatar] ? a.avatar : 'mocho') + '.svg';
  T.fundo = a => (T.CORES[(a && a.cor) || 0] || T.CORES[0])[0];

  /* ---------- 5. Códigos: três palavras e três algarismos (mais de 16 mil milhões) ---------- */
  T.PALAVRAS = ('ABA ACO AGUA ALHO ALMA ALTO ALVO AMOR ANEL ANO ARCO AREIA ARO ARTE ASA ATUM AULA AVE AVO AZUL BALA BALDE BANCO BARCO BARRO BASE BEIJO BICO BOCA BODE BOIA BOLA BOLO BOLSA BOTA BOTE BRISA BULE BURRO CABO CACAU CACO CAFE CAIS CALMA CALOR CAMA CAMPO CANA CANTO CAPA CARRO CARTA CASA CASCA CAULE CAVE CEDO CEDRO CERA CESTO CHA CHAVE CHEIA CHUVA CINCO CINTO CINZA CIRCO CLARO COBRA COCO COFRE COLA COPO CORAL CORDA CORO CORPO CORVO COSTA COURO COUVE COVA CRAVO CUBO CUME CURVA DADO DANCA DEDO DENTE DIA DISCO DOCE DOZE DUNA DUQUE EIXO ERVA ESPIGA FACA FADA FAIA FAROL FATIA FAVA FEIRA FENO FERRO FESTA FIBRA FICHA FIGO FILA FILME FIO FITA FLOR FOCA FOGO FOLHA FONTE FORNO FORTE FRASE FRUTA FUMO GAITA GALHO GALO GANSO GARFO GATO GELO GEMA GIRO GIZ GLOBO GOLFO GOMA GOTA GRALHA GRAMA GRILO GRUA GRUTA GUIA HERA HINO HORA HORTA ILHA IRIS JANELA JARRO JATO JOGO JOIA JUBA JUNCO LAGO LAMA LARGO LATA LEAO LEBRE LEITE LEME LENHA LENTO LEQUE LIMA LINHA LINHO LIRIO LIVRO LOBO LOJA LONA LOURO LUA LUME LUVA LUZ MACIO MALA MALTA MANGA MANTA MAPA MAR MARE MASSA MATO MEIA MEL MELRO MENTA MESA METRO MILHO MINA MOLA MONTE MORRO MOSCA MURO MUSGO NATA NAVE NAVIO NEVE NINHO NOITE NORTE NOVE NOZ NUVEM OITO OLHO OLIVA ONDA ONZE OURO OVO PALCO PALHA PALMA PANO PAPEL PARDAL PATO PEDRA PEIXE PENA PENTE PERA PILHA PINHA PINO PIPA PISTA POEMA POLO POMAR PONTE PORTA PORTO POTE PRADO PRAIA PRATO PRETO PRIMA QUEIJO QUINTA RADIO RAIO RAIZ RAMO RATO REDE REGUA REMO RENDA RIO ROCHA RODA ROLHA ROMA ROSA ROTA ROXO RUA SACO SAL SALA SALTO SAPO SELO SELVA SERRA SETA SETE SINO SOBRO SOL SOLO SOPA SUL SUMO TACHO TALHA TAMPA TANGO TAPETE TARDE TEIA TELA TELHA TEMA TERRA TIGRE TINTA TOGA TOLDO TORRE TOURO TREVO TRIGO TRONCO TUBO TULIPA URSO UVA VACA VALE VASO VELA VENTO VERDE VESPA VIDRO VILA VINHA VIOLA VOO ZEBRA ZERO').split(' ');
  const sorte = n => { const lim = Math.floor(4294967296 / n) * n, r = new Uint32Array(1); do crypto.getRandomValues(r); while (r[0] >= lim); return r[0] % n; };
  T.sorte = sorte;
  T.novoCodigo = () => [0, 0, 0].map(() => T.PALAVRAS[sorte(T.PALAVRAS.length)]).join('-') + '-' + String(sorte(1000)).padStart(3, '0');
  T.limparCodigo = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/([A-Z])(\d)/g, '$1-$2').replace(/^-+|-+$/g, '').slice(0, 40);
  T.novoId = () => { const abc = 'abcdefghjkmnpqrstuvwxyz23456789'; let s = ''; for (let i = 0; i < 12; i++) s += abc[sorte(abc.length)]; return s; };
  T.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- 6. Turmas do catálogo ---------- */
  /** As turmas escritas no catalogo.js: { id, nome, disciplina, cor, publico, temas: [...] }. */
  T.doCatalogo = function () {
    const l = [];
    (window.CATALOGO || []).forEach(d => (d.turmas || []).forEach(x => l.push({
      id: x.id, nome: x.nome, disciplina: d.disciplina, nivel: d.nivel, cor: d.cor || '#A44A16', publico: d.publico,
      temas: x.temas ? x.temas.map(p => d.temas.find(t => t.pasta === p)).filter(Boolean) : d.temas
    })));
    return l;
  };
})();
