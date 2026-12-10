/* =====================================================================
   catalogo.js — lista de disciplinas e temas mostrados na página inicial.
   ---------------------------------------------------------------------
   Para acrescentar um tema: copia uma linha de `temas` e muda os campos.
   A ordem dos temas é a ordem do ano: é assim que aparecem no percurso
   («O teu ano») da página inicial.
     unidade    (opcional) a unidade, mostrada por cima do título (ex.: 'CLC 3')
     titulo     nome do tema, como aparece no cartão
     descricao  uma frase curta
     pasta      caminho da pasta do site do tema, a partir da raiz do
                repositório, terminado em "/". Sem pasta = tema que ainda
                vem aí: aparece no percurso por pintar e não tem cartão.
     imagem     (opcional) ilustração do tema, com 16 de largura por 9 de
                altura. As da pasta capas/ são cenas 3D feitas em
                capas/cenas.js (abre capas/cenas.html para as ver e guardar).
                Num tema sem pasta a página usa a versão por pintar, que
                tem o mesmo nome acabado em "-cru" (capas/nome-cru.webp).
     perguntas  (opcional) perguntas da aula. A página inicial mostra a
                primeira em itálico. As que aqui estão são títulos de
                slides do próprio tema.
     modulo     (opcional) o módulo a que o tema pertence (ex.: 'Módulo 3'),
                mostrado por baixo do nome no percurso.
     atual      (opcional) atual: true no tema em que a turma está agora.
                Sem isto, a página escolhe o tema que o palco mostrou por
                último; se o palco nunca mostrou nenhum, o primeiro da turma.
     hoje       (opcional) nome da aula em que a turma vai, escrito como no
                índice do site do tema (ex.: hoje: '5 · Organizar o trabalho I').
                Sem isto, a página marca a aula do último slide que o palco
                mostrou. Só é preciso para corrigir o palco à mão.
   Para acrescentar uma disciplina: copia um bloco { ... } inteiro.
     turmas     as turmas que o aluno pode escolher em «A tua turma». Cada uma:
                  id     nome curto e único, sem espaços (ex.: 'ai-11'). É o
                         que o telemóvel do aluno guarda quando escolhe.
                  nome   como aparece na lista de turmas.
                  temas  (opcional) os temas do ano DESTA turma, pela ordem,
                         cada um pela sua `pasta`. Serve para grupos da mesma
                         disciplina que vão em unidades diferentes. Sem isto,
                         a turma segue todos os temas, pela ordem em que estão.
     icone      desenho ao lado do nome da disciplina: 'rede', 'cabeca',
                'conversa', 'pessoas' ou 'livro' (os desenhos estão no
                inicio.js). Sem isto, fica o livro.
     cor        cor da disciplina. Em uso: laranja '#A44A16', azul '#2A6390',
                verde '#556B3C', ameixa '#6E3550'. De reserva, no mesmo
                tom: petróleo '#1F6468' e ocre '#8A6418'. Sem isto, laranja.
   Kept as a .js file (not JSON) so the page works from a local file and
   on GitHub Pages without fetch().
   ===================================================================== */
window.CATALOGO = [
  {
    disciplina: 'Área de Integração', icone: 'rede', cor: '#A44A16',
    turmas: [{ id: 'ai-12', nome: 'Área de Integração, 12.º ano' }],
    nivel: '3.º ano · 12.º · Ensino profissional',
    publico: 'profissional',
    temas: [
      { titulo: 'Cidadania europeia', descricao: 'Tema-problema 5.2: a União Europeia e o que significa ser cidadão europeu.', pasta: 'ai-3ano/cidadania-europeia/', imagem: 'capas/cidadania-europeia.webp', perguntas: ['O que significa ser cidadão europeu?', 'O que é a União Europeia?'] },
      { titulo: 'Cultura global ou globalização das culturas?', descricao: 'Tema-problema 7.1: a viagem de um telemóvel, as três fases do capitalismo, a aldeia global, as migrações, homogeneização e hibridismo cultural.', pasta: 'ai-3ano/cultura-global/', imagem: 'capas/cultura-global.webp', perguntas: ['Por onde andou o teu telemóvel?', 'É possível ganhar dinheiro sem produzir nada?', 'As culturas locais desaparecem?'] },
      { titulo: 'O ser humano e a Terra', descricao: 'Tema-problema 3.1.', modulo: 'Módulo 6', imagem: 'capas/ser-humano-e-a-terra.webp' },
      { titulo: 'As organizações do trabalho', descricao: 'Tema-problema 6.3.', modulo: 'Módulo 6', imagem: 'capas/organizacoes-do-trabalho.webp' },
      { titulo: 'Das economias-mundo à economia global', descricao: 'Tema-problema 8.1.', modulo: 'Módulo 6', imagem: 'capas/economia-global.webp' },
    ],
  },
  {
    disciplina: 'Área de Integração', icone: 'rede', cor: '#A44A16',
    turmas: [{ id: 'ai-11', nome: 'Área de Integração, 11.º ano' }],
    nivel: '2.º ano · 11.º · Ensino profissional',
    publico: 'profissional',
    temas: [
      { titulo: 'O trabalho', descricao: 'Tema-problema 6.1: o que é trabalhar, do ócio ao dever, direito do trabalho, teatro, história, Taylor e Ford, Marx, desemprego, currículo e entrevista.', pasta: 'ai-2ano/o-trabalho/', modulo: 'Módulo 3', imagem: 'capas/o-trabalho.webp', perguntas: ['O que é trabalhar?', 'Porque trabalhamos?', 'Isto é trabalho?'] },
      { titulo: 'O papel das organizações internacionais', descricao: 'Tema-problema 7.3: porque é que os países cooperam, G7 e G20, a crise de 2008, os degraus da integração, a ONU e o veto, os direitos humanos e o Aljube, organizações não governamentais, a ONU no terreno.', pasta: 'ai-2ano/organizacoes-internacionais/', modulo: 'Módulo 3', imagem: 'capas/organizacoes-internacionais.webp', perguntas: ['Porque é que os países se juntam?', 'Quem manda no mundo?', 'Quem decide na ONU?'] },
      { titulo: 'A construção da democracia', descricao: 'Tema-problema 2.3.', modulo: 'Módulo 4', imagem: 'capas/construcao-da-democracia.webp' },
      { titulo: 'A região e o espaço nacional', descricao: 'Tema-problema 4.2.', modulo: 'Módulo 4', imagem: 'capas/regiao-e-espaco-nacional.webp' },
      { titulo: 'De Alexandria à Era Digital', descricao: 'Tema-problema 8.3: a difusão do conhecimento através dos seus suportes.', modulo: 'Módulo 4', imagem: 'capas/alexandria-era-digital.webp' },
    ],
  },
  {
    disciplina: 'Psicologia', icone: 'cabeca', cor: '#2A6390',
    turmas: [{ id: 'psicologia', nome: 'Psicologia' }],
    nivel: 'Ensino profissional',
    publico: 'profissional',
    temas: [
      { titulo: 'Fatores e processos de aprendizagem', descricao: 'Módulo 4: o que é aprender, fatores, habituação, Pavlov, Skinner, Köhler, Tolman, Bandura, estilos de aprendizagem e insucesso escolar.', pasta: 'psicologia/m4-aprendizagem/', modulo: 'Módulo 4', imagem: 'capas/m4-aprendizagem.webp', perguntas: ['O que é aprender?', 'O que te distrai?'] },
      { titulo: 'Processos relacionais e comportamento profissional', descricao: 'Módulo 5.', modulo: 'Módulo 5', imagem: 'capas/processos-relacionais.webp' },
      { titulo: 'Da diferença dos comportamentos à diferenciação na intervenção', descricao: 'Módulo 6.', modulo: 'Módulo 6', imagem: 'capas/diferenciacao-na-intervencao.webp' },
    ],
  },
  {
    disciplina: 'Cultura, Língua e Comunicação', icone: 'conversa', cor: '#556B3C',
    // quem está a fazer a CLC 6 nas aulas passa à CLC 3 no 2.º semestre; quem já tinha a CLC 6 feita está na CLC 3
    turmas: [
      { id: 'clc-6', nome: 'Cultura, Língua e Comunicação: CLC 6 (nas aulas)', temas: ['clc6/', 'clc3/'] },
      { id: 'clc-3', nome: 'Cultura, Língua e Comunicação: trabalho autónomo', temas: ['clc3/'] },
    ],
    nivel: 'Formação de adultos',
    publico: 'adultos',
    temas: [
      { unidade: 'CLC 6', titulo: 'Culturas de urbanismo e mobilidade', descricao: 'Programa · DR1 a casa · DR2 o bairro e o trabalho · DR3 as instituições · DR4 as mobilidades. Com Geografia A (renda locativa, movimentos pendulares, rede urbana, migrações) e simulações interativas.', pasta: 'clc6/', imagem: 'capas/clc6.webp', perguntas: ['Casa ou lar?', 'O que faz uma casa boa?', 'Quem decide o preço de uma casa?'] },
      { unidade: 'CLC 3 · trabalho autónomo', titulo: 'Saúde: língua e comunicação', descricao: 'Portefólio em PowerPoint · DR1 qualidade de vida · DR2 segurança e saúde no trabalho · DR3 saúde pública · DR4 esperança de vida.', pasta: 'clc3/', imagem: 'capas/clc3.webp', perguntas: ['O que é qualidade de vida?', 'Informar ou convencer?'] },
    ],
  },
  {
    disciplina: 'Cidadania e Profissionalidade', icone: 'pessoas', cor: '#6E3550',
    // quem está a fazer a CP 4 nas aulas passa à CP 8 no 2.º semestre; quem já tinha a CP 4 feita está nas CP 2 e 8
    turmas: [
      { id: 'cp-4', nome: 'Cidadania e Profissionalidade: CP 4 (nas aulas)', temas: ['cp4/', 'cp8/'] },
      { id: 'cp-2-8', nome: 'Cidadania e Profissionalidade: trabalho autónomo', temas: ['cp2/', 'cp8/'] },
    ],
    nivel: 'Formação de adultos',
    publico: 'adultos',
    temas: [
      { unidade: 'CP 4', titulo: 'Processos identitários', descricao: 'DR1 identidade e alteridade (o nome, o navio de Teseu, Phineas Gage, como tratar o outro) · DR2 deontologia, organizações, códigos de conduta, motivação · DR3 políticas públicas de inclusão · DR4 identidade europeia e património comum · projeto de grupo.', pasta: 'cp4/', imagem: 'capas/cp4.webp', perguntas: ['Igual ou o mesmo?', 'A quem damos nome próprio?'] },
      { unidade: 'CP 2 · trabalho autónomo', titulo: 'Processos sociais de mudança', descricao: 'Portefólio em PowerPoint · DR1 aprendizagem ao longo da vida · DR2 novos processos de trabalho · DR3 movimentos associativos · DR4 instâncias supranacionais.', pasta: 'cp2/', imagem: 'capas/cp2.webp', perguntas: ['Existe uma cidadania planetária?'] },
      { unidade: 'CP 8 · trabalho autónomo', titulo: 'Construção de projetos pessoais e sociais', descricao: 'Portefólio em PowerPoint · DR1 gestão prospetiva da vida pessoal · DR2 revitalizar empresas e instituições · DR3 projetos coletivos · DR4 responsabilidades em fenómenos coletivos.', pasta: 'cp8/', imagem: 'capas/cp8.webp', perguntas: ['Quantos papéis tens num dia?', 'O que eu faço conta?'] },
    ],
  },
];
