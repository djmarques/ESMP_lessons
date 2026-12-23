# CLC 3 · Saúde: língua e comunicação

Site de **trabalho autónomo** para os formandos de Cultura, Língua e Comunicação 3 (formação de adultos), que trabalham na mesma sala e à mesma hora em que decorre CLC 6. Funciona no telemóvel (mínimo) ou no computador.

Cada sessão abre com um **guião** (objetivos, passos com tempos, o que se entrega). Os textos explicam a matéria; as tarefas abrem-se no próprio aparelho com o botão laranja «Abrir a atividade →» e as respostas ficam na folha de cálculo «Avaliação contínua», em separadores «CLC 3 · …» (ver `../respostas/LEIA-ME.md`). Os slides com «✋ Ponto de verificação» são momentos de contacto com o formador. Cada sessão termina com um teste rápido.

Por agora tem a introdução e o **DR1 · Qualidade de vida**: sessão 1 (já feita: texto de opinião sobre a falta de casa e a saúde), 2 (qualidade de vida e IDH), 3 (hábitos e objetivo SMART), 4 (lazer; texto informativo vs panfletário), 5 (técnicas de resumo), 6 (terapêuticas tradicionais e «alternativas», Lei 71/2013, dicionário e simpósio) e 7 (trabalho final, apresentação e autoavaliação).

**Novembro de 2026 · portefólio.** Para quem termina as sessões antes do tempo, a unidade passa a trabalhar-se em portefólio: o formando constrói, com pesquisa autónoma, uma apresentação em PowerPoint que cobre os quatro DR, e no fim apresenta à turma uma visão geral (cerca de 15 minutos). O site dá a teoria e as atividades:

- **Portefólio · Começar aqui** (logo a seguir a «O programa de CLC 3»): o que é o portefólio, os quatro contextos, Cultura/Língua/Comunicação em cada DR, como organizar o PowerPoint, pesquisar com cuidado, o plano e a apresentação final;
- **DR2 · Segurança e saúde no trabalho**, **DR3 · Saúde pública** e **DR4 · Esperança de vida** (no fim): slides de base, a proposta de slides para o PowerPoint e um teste rápido por DR.

Atividades novas no telemóvel: `registo` (registo de pesquisa), `situacao` (ponto da situação por DR), `guiaofinal` (guião da apresentação final), `jogo-d2`, `jogo-d3`, `jogo-d4`. Atualizar os números do DR4 (esperança de vida, índice de envelhecimento) quando o INE publicar novas tábuas.

| Ficheiro | O que tem |
| --- | --- |
| `index.html` | Todo o conteúdo: um `<section class="slide">` por slide |
| `atividades.js` | As atividades para responder no telemóvel |
| `notes.js` | Notas do formador (tecla N) |
| `style.css`, `app.js` | Iguais aos de CLC 6, com o estilo do botão `.act-btn` |

## Mensagem em cima e esquemas 2D (22 de dezembro de 2026)

- A mensagem principal de um slide fica logo por baixo do título, em `<p class="msg">…</p>`, e nunca no fundo.
- O azul-escuro fica para definições, regras e pontos de verificação; os cartões de uma lista usam as cores claras.
- Os esquemas são desenhados por `esquemas.js` (os desenhos e as frases deste site) com as peças de `desenho.js` (pessoas, casas, setas, caixas; o mesmo ficheiro em `clc3`, `cp2` e `cp8`). Os dois têm de ser carregados antes de `app.js`.

| Slide | Esquema | O que mostra |
|---|---|---|
| `s2-conceito` | `qualidade` | as mesmas condições, duas avaliações |
| `s6-provas` | `ensaio` | um ensaio clínico: dois grupos, uma comparação (modelo simplificado, sem valores reais) |
| `d2-risco` | `prevenir` | onde atua cada medida, entre o perigo e o trabalhador |
| `d3-estado` | `providencia` | todos contribuem, todos são protegidos |
| `d3-prevencao` | `prevencao` | os três tipos de prevenção ao longo de uma doença |
| `d4-numeros` | `envelhecimento` | o índice de envelhecimento em pessoas; muda com os dados do INE |

Para mudar uma frase de um esquema, procura-a em `esquemas.js`. Para pôr um esquema noutro slide: `<div class="esq" data-esquema="NOME" role="img" aria-label="descrição"></div>`. Dentro do desenho, `passo(n, …)` faz aparecer as peças no passo n do slide. No telemóvel, os esquemas largos deslizam para o lado.

As versões anteriores de `index.html`, `style.css`, `notes.js` e `README.md` estão em `archive/`, com a data 2026-12-22.
