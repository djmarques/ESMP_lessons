# CP 2 · Processos sociais de mudança

Site de **trabalho autónomo** para Cidadania e Profissionalidade 2 (formação de adultos). A unidade trabalha-se em **portefólio**: o formando constrói, com pesquisa autónoma, uma apresentação em PowerPoint que cobre os quatro DR, mostra-a ao formador no fim de cada DR (✋ ponto de verificação) e apresenta à turma uma visão geral (cerca de 15 minutos).

- **Começar aqui**: como trabalhar, os quatro contextos, temas e palavras-chave de cada DR, como organizar o PowerPoint, a apresentação final;
- **DR1 · Aprendizagem ao longo da vida** (contexto privado): aprendente, lifelong e lifewide, aprendizagem significativa, formal/não formal/informal, RVCC, dimensões da aprendizagem, tecnologias;
- **DR2 · Novos processos de trabalho** (profissional): teletrabalho (Lei n.º 83/2021), organigramas verticais e horizontais, responsabilidade social das empresas;
- **DR3 · Movimentos associativos** (institucional): sociedade civil, órgãos de uma associação, empreendedorismo social;
- **DR4 · Instâncias supranacionais** (macroestrutural): organizações internacionais por área, global e local, cidadania planetária, unidade na diversidade.

As atividades (`atividades.js`) abrem-se com o botão «Abrir a atividade →» na página partilhada `../respostas/` e ficam na folha «Avaliação contínua», em separadores «CP 2 · …»: `registo`, `situacao`, `aprendi`, `guiaofinal`, `jogo-d1` a `jogo-d4`.

`app.js` e `style.css` são os de CLC 3 (com as definições em diagrama `.ddef` e a tabela `.cmp`). Notas do formador em `notes.js` (tecla N).

## Mensagem em cima e esquemas 2D (22 de dezembro de 2026)

- A mensagem principal de um slide fica logo por baixo do título, em `<p class="msg">…</p>`, e nunca no fundo.
- O azul-escuro fica para definições, regras e pontos de verificação; os cartões de uma lista usam as cores claras.
- Os esquemas são desenhados por `esquemas.js` (os desenhos e as frases deste site) com as peças de `desenho.js` (pessoas, casas, setas, caixas; o mesmo ficheiro em `clc3`, `cp2` e `cp8`). Os dois têm de ser carregados antes de `app.js`.

| Slide | Esquema | O que mostra |
|---|---|---|
| `d1-formal` | `aprender` | os dois caminhos para o certificado |
| `d2-teletrabalho` | `teletrabalho` | casa e empresa ligadas; despesas e período de descanso |
| `d3-sociedade` | `civil` | a sociedade civil entre o Estado e o mercado |
| `d3-associacao` | `associacao` | quem elege e quem verifica |
| `d3-empreender` | `microcredito` | o empréstimo que volta e serve a outra pessoa |
| `d4-glocal` | `glocal` | do global para o local e do local para o global |

Para mudar uma frase de um esquema, procura-a em `esquemas.js`. Para pôr um esquema noutro slide: `<div class="esq" data-esquema="NOME" role="img" aria-label="descrição"></div>`. Dentro do desenho, `passo(n, …)` faz aparecer as peças no passo n do slide. No telemóvel, os esquemas largos deslizam para o lado.

As versões anteriores de `index.html`, `style.css`, `notes.js` e `README.md` estão em `archive/`, com a data 2026-12-22.
