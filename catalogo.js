/* =====================================================================
   catalogo.js — lista de disciplinas e temas mostrados na página inicial.
   ---------------------------------------------------------------------
   Para acrescentar um tema: copia uma linha de `temas` e muda os campos.
     unidade    (opcional) a unidade, mostrada por cima do título (ex.: 'CLC 3')
     titulo     nome do tema, como aparece no cartão
     descricao  uma frase curta
     pasta      caminho da pasta do site do tema, a partir da raiz do
                repositório, terminado em "/". Sem pasta = "em preparação".
     imagem     (opcional) ilustração do cartão, com 16 de largura por 9 de
                altura. As da pasta capas/ são cenas 3D feitas em
                capas/cenas.js (abre capas/cenas.html para as ver e guardar).
     perguntas  (opcional) perguntas da aula. O cartão do tema mostra a
                primeira, em itálico, por baixo do título. As que aqui estão
                são títulos de slides do próprio tema.
   Para acrescentar uma disciplina: copia um bloco { ... } inteiro.
     icone      desenho ao lado do nome da disciplina: 'rede', 'cabeca',
                'conversa', 'pessoas' ou 'livro' (os desenhos estão no
                script do index.html). Sem isto, fica o livro.
     cor        cor da disciplina. Em uso: laranja '#A44A16', azul '#2A6390',
                verde '#556B3C', ameixa '#6E3550'. De reserva, no mesmo
                tom: petróleo '#1F6468' e ocre '#8A6418'. Sem isto, laranja.
   Kept as a .js file (not JSON) so the page works from a local file and
   on GitHub Pages without fetch().
   ===================================================================== */
window.CATALOGO = [
  {
    disciplina: 'Área de Integração', icone: 'rede', cor: '#A44A16',
    nivel: '3.º ano · 12.º · Ensino profissional',
    publico: 'profissional',
    temas: [
      { titulo: 'Cidadania europeia', descricao: 'Tema-problema 5.2: a União Europeia e o que significa ser cidadão europeu.', pasta: 'ai-3ano/cidadania-europeia/', imagem: 'capas/cidadania-europeia.webp', perguntas: ['O que significa ser cidadão europeu?', 'O que é a União Europeia?'] },
      { titulo: 'Cultura global ou globalização das culturas?', descricao: 'Tema-problema 7.1.' },
    ],
  },
  {
    disciplina: 'Área de Integração', icone: 'rede', cor: '#A44A16',
    nivel: '2.º ano · 11.º · Ensino profissional',
    publico: 'profissional',
    temas: [
      { titulo: 'O trabalho', descricao: 'Tema-problema 6.1: o que é trabalhar, do ócio ao dever, direito do trabalho, teatro, história, Taylor e Ford, Marx, desemprego, currículo e entrevista.', pasta: 'ai-2ano/o-trabalho/', imagem: 'capas/o-trabalho.webp', perguntas: ['O que é trabalhar?', 'Porque trabalhamos?', 'Isto é trabalho?'] },
    ],
  },
  {
    disciplina: 'Psicologia', icone: 'cabeca', cor: '#2A6390',
    nivel: 'Ensino profissional',
    publico: 'profissional',
    temas: [
      { titulo: 'Fatores e processos de aprendizagem', descricao: 'Módulo 4: o que é aprender, fatores, habituação, Pavlov, Skinner, Köhler, Tolman, Bandura, estilos de aprendizagem e insucesso escolar.', pasta: 'psicologia/m4-aprendizagem/', imagem: 'capas/m4-aprendizagem.webp', perguntas: ['O que é aprender?', 'O que te distrai?'] },
    ],
  },
  {
    disciplina: 'Cultura, Língua e Comunicação', icone: 'conversa', cor: '#556B3C',
    nivel: 'Formação de adultos',
    publico: 'adultos',
    temas: [
      { unidade: 'CLC 6', titulo: 'Culturas de urbanismo e mobilidade', descricao: 'Programa · DR1 a casa · DR2 o bairro e o trabalho · DR3 as instituições · DR4 as mobilidades. Com Geografia A (renda locativa, movimentos pendulares, rede urbana, migrações) e simulações interativas.', pasta: 'clc6/', imagem: 'capas/clc6.webp', perguntas: ['Casa ou lar?', 'O que faz uma casa boa?', 'Quem decide o preço de uma casa?'] },
      { unidade: 'CLC 3 · trabalho autónomo', titulo: 'Saúde: língua e comunicação', descricao: 'Portefólio em PowerPoint · DR1 qualidade de vida · DR2 segurança e saúde no trabalho · DR3 saúde pública · DR4 esperança de vida.', pasta: 'clc3/', imagem: 'capas/clc3.webp', perguntas: ['O que é qualidade de vida?', 'Informar ou convencer?'] },
    ],
  },
  {
    disciplina: 'Cidadania e Profissionalidade', icone: 'pessoas', cor: '#6E3550',
    nivel: 'Formação de adultos',
    publico: 'adultos',
    temas: [
      { unidade: 'CP 4', titulo: 'Processos identitários', descricao: 'DR1 identidade e alteridade (o nome, o navio de Teseu, Phineas Gage, como tratar o outro) · DR2 deontologia, organizações, códigos de conduta, motivação · DR3 políticas públicas de inclusão · DR4 identidade europeia e património comum · projeto de grupo.', pasta: 'cp4/', imagem: 'capas/cp4.webp', perguntas: ['Igual ou o mesmo?', 'A quem damos nome próprio?'] },
      { unidade: 'CP 2 · trabalho autónomo', titulo: 'Processos sociais de mudança', descricao: 'Portefólio em PowerPoint · DR1 aprendizagem ao longo da vida · DR2 novos processos de trabalho · DR3 movimentos associativos · DR4 instâncias supranacionais.', pasta: 'cp2/', imagem: 'capas/cp2.webp', perguntas: ['Existe uma cidadania planetária?'] },
      { unidade: 'CP 8 · trabalho autónomo', titulo: 'Construção de projetos pessoais e sociais', descricao: 'Portefólio em PowerPoint · DR1 gestão prospetiva da vida pessoal · DR2 revitalizar empresas e instituições · DR3 projetos coletivos · DR4 responsabilidades em fenómenos coletivos.', pasta: 'cp8/', imagem: 'capas/cp8.webp', perguntas: ['Quantos papéis tens num dia?', 'O que eu faço conta?'] },
    ],
  },
];
