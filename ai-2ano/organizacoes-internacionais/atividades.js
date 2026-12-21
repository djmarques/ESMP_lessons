/* atividades.js — as atividades de telemóvel deste tema que não são jogos de escolha múltipla:
   uma nuvem de palavras, duas estimativas com cursor, uma votação e uma resposta escrita.
   (Os jogos e os questionários estão no index.html: o telemóvel lê-os diretamente dos slides.)
   Endereço de cada uma:  respostas/?f=ai-2ano/organizacoes-internacionais&a=<nome>
   Nos slides aparecem com <div class="esmp-ao-vivo" data-path="…&a=<nome>"></div> (código QR e
   respostas da turma dentro do slide). Os tipos de passo estão explicados em respostas/LEIA-ME.md.
   As respostas vão para a folha «Avaliação contínua», num separador «AI 11.º · <título>». */
window.ATIVIDADES = {
  // Aula 1 · votação de abertura (sem resposta certa no telemóvel: a animação «fronteira» responde)
  rio: {
    disciplina: 'AI 11.º', titulo: 'Quem manda parar a fábrica?',
    passos: [{ tipo: 'opiniao', p: 'Uma fábrica em Espanha suja um rio que entra em Portugal. Quem a pode mandar parar?', o: ['O governo de Portugal', 'O governo de Espanha', 'Qualquer um dos dois', 'Ninguém'] }]
  },
  // Conteúdo extra (abria a aula 1 até 14 de dezembro de 2026)
  conheces: {
    disciplina: 'AI 11.º', titulo: 'Organizações que conheces',
    passos: [{ tipo: 'nuvem', p: 'Que organizações internacionais conheces? Escreve até três.', max: 3 }]
  },
  // Aula 2 · os sete países mais industrializados: 10% da população, cerca de 45% da riqueza (números do manual)
  estimar: {
    disciplina: 'AI 11.º', titulo: 'Quanto achas? Os sete países mais industrializados',
    passos: [{ tipo: 'escala', titulo: 'Os sete países mais industrializados do mundo', min: 0, max: 100, passo: 5, unidade: '%', itens: [
      { p: 'Que percentagem das pessoas do mundo vive nesses sete países?', c: 10, tolerancia: 5, f: 'Cerca de 10% da população mundial.' },
      { p: 'Que percentagem da riqueza do mundo é produzida nesses sete países?', c: 45, tolerancia: 5, f: 'Cerca de 45% do produto interno bruto mundial.' }
    ] }]
  },
  // Aula 7 · votação (sem resposta certa) e uma frase
  escolha: {
    disciplina: 'AI 11.º', titulo: 'Qual destes direitos escolhias?',
    passos: [
      { tipo: 'opiniao', p: 'Se só pudesses garantir um destes direitos, qual escolhias?', o: ['Não ser preso sem motivo (artigo 9.º)', 'Não ser torturado (artigo 5.º)', 'Dizer o que pensas (artigo 19.º)', 'Reunir-te com quem quiseres (artigo 20.º)', 'Ir à escola (artigo 26.º)'] },
      { tipo: 'escrita', titulo: 'Porquê?', perguntas: ['Explica a tua escolha numa frase.'] }
    ]
  },
  // Aula 8 · pesquisa em pares
  noticia: {
    disciplina: 'AI 11.º', titulo: 'Uma notícia sobre uma organização não governamental',
    passos: [{ tipo: 'escrita', titulo: 'A notícia que encontraram', perguntas: ['Que organização escolheram, e em que país se passa a notícia?', 'Que problema estava a acontecer?', 'O que fez a organização? A quem pediu que agisse?', 'Onde leram a notícia (sítio e data)?'] }]
  },
  // Aula 10 · 117,8 milhões de pessoas deslocadas à força no fim de 2025 (Alto Comissariado das Nações Unidas para os Refugiados, Global Trends 2025)
  quantos: {
    disciplina: 'AI 11.º', titulo: 'Quanto achas? Pessoas que tiveram de fugir',
    passos: [{ tipo: 'escala', titulo: 'Estimativa', p: 'Quantos milhões de pessoas estavam deslocadas à força, em todo o mundo, no fim de 2025?', min: 0, max: 300, passo: 10, c: 120, tolerancia: 20, unidade: 'milhões', f: 'Cerca de 118 milhões: uma em cada 70 pessoas no mundo.' }]
  }
};
