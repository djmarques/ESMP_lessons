/* atividades.js — as atividades de telemóvel deste tema que não são jogos de escolha múltipla:
   uma nuvem de palavras, duas estimativas com cursor e uma votação. Desde 16 de dezembro de 2026 são
   conteúdo extra (grupo «Aula 1 · Jogos de aquecimento», no fim do menu): já não fazem parte da aula 1.
   (Os jogos e os questionários estão no index.html: o telemóvel lê-os diretamente dos slides.)
   Endereço de cada uma:  respostas/?f=ai-3ano/cultura-global&a=<nome>
   Nos slides aparecem com <div class="esmp-ao-vivo" data-path="…&a=<nome>"></div> (código QR e
   respostas da turma dentro do slide). Os tipos de passo estão explicados em respostas/LEIA-ME.md.
   As respostas vão para a folha «Avaliação contínua», num separador «AI 12.º · <título>». */
window.ATIVIDADES = {
  // Aula 1 · aquecimento
  palavra: {
    disciplina: 'AI 12.º', titulo: 'Globalização numa palavra',
    passos: [{ tipo: 'nuvem', p: 'Que palavras te vêm à cabeça quando ouves «globalização»? Escreve até três.', max: 3 }]
  },
  // Aula 1 · cerca de 80% do volume do comércio de mercadorias viaja por mar (Conferência das Nações Unidas
  // sobre Comércio e Desenvolvimento); a armada de Cabral demorou 44 dias de Lisboa ao Brasil, em 1500 (aula 6)
  quanto: {
    disciplina: 'AI 12.º', titulo: 'Quanto achas? O mundo em dois números',
    passos: [
      { tipo: 'escala', titulo: 'Mercadorias', p: 'De cada 100 toneladas de mercadorias trocadas entre países, quantas viajam de navio?', min: 0, max: 100, passo: 5, c: 80, tolerancia: 10, unidade: 'toneladas', f: 'Cerca de 80: quase tudo o que compramos passou por um porto.' },
      { tipo: 'escala', titulo: 'Viagens', p: 'Em 1500, quantos dias demorou a armada de Pedro Álvares Cabral de Lisboa ao Brasil?', min: 0, max: 120, passo: 2, c: 44, tolerancia: 10, unidade: 'dias', f: '44 dias. Hoje, de avião, são cerca de 10 horas.' }
    ]
  },
  // Aula 1 · a pergunta do tema, antes de a estudar (sem resposta certa); volta na aula 8
  voto: {
    disciplina: 'AI 12.º', titulo: 'Cultura global ou culturas misturadas? (antes)',
    passos: [{ tipo: 'opiniao', p: 'Com a globalização, as pessoas do mundo estão a ficar…', o: ['cada vez mais iguais: a mesma música, a mesma roupa, a mesma comida', 'cada vez mais misturadas: cada cultura aproveita coisas das outras', 'as duas coisas ao mesmo tempo'] }]
  }
};
