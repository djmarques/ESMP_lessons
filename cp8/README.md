# CP 8 · Construção de projetos pessoais e sociais

Site de **trabalho autónomo** para Cidadania e Profissionalidade 8 (formação de adultos). Como em CLC 3 e CP 2, a unidade trabalha-se em **portefólio**: o formando constrói, com pesquisa autónoma, uma apresentação em PowerPoint que cobre os quatro Domínios de Referência (DR), mostra-a ao formador no fim de cada DR (✋ ponto de verificação) e apresenta à turma uma visão geral (cerca de 15 minutos).

Os títulos e conteúdos seguem a ficha do Catálogo Nacional de Qualificações. O fio condutor do portefólio são quatro projetos do próprio formando, um por DR.

- **Começar aqui**: como trabalhar, os quatro contextos, temas e palavras-chave de cada DR, o fio condutor, como organizar o PowerPoint, pesquisar com cuidado, a apresentação final;
- **DR1 · Gestão prospetiva da vida pessoal** (contexto privado): papéis sociais e condição perante o trabalho, prospetividade e inovação, tecnologias e sociedade da informação, planear um projeto e os seus constrangimentos, gestão do tempo, conciliação e responsabilidade social empresarial, serviços de proximidade;
- **DR2 · Revitalizar empresas e instituições** (profissional): revitalização e sinergia, *empowerment*, estilos de liderança, delegação, autonomia e responsabilidade, descentralização e competitividade, *empowerment* na intervenção social, marketing e análise de mercado, prospeção e fidelização;
- **DR3 · Projetos coletivos** (institucional): intervenção e organização comunitária, negociar/planificar/dinamizar/avaliar, técnicas de trabalho em equipa, projetos não diretivos e não formais, discriminação, agentes governamentais e da sociedade civil na promoção da igualdade;
- **DR4 · Fenómenos coletivos** (macroestrutural): práticas individuais e consciência coletiva, responsabilidade social, identidade partilhada, direitos e deveres de cidadania, hierarquia dos resíduos, reciclagem e compostagem, consumo sustentável e ecodesign.

Cada DR tem: slides de teoria, um slide **«Pistas de pesquisa»** (perguntas e sítios onde procurar), uma atividade, um **exercício de texto**, os slides a fazer no PowerPoint e um teste rápido.

## Atividades no telemóvel

Abrem-se com o botão «Abrir a atividade →» na página partilhada `../respostas/` e ficam na folha «Avaliação contínua», em separadores «CP 8 · …» (ver `../respostas/LEIA-ME.md`):

| Atividade | O que é |
| --- | --- |
| `registo`, `situacao`, `guiaofinal` | registo de pesquisa, ponto da situação por DR, guião da apresentação final |
| `semana`, `lideranca`, `agentes`, `ecoponto` | uma atividade por DR (classificar e responder) |
| `texto-d1` a `texto-d4` | **exercícios de elaboração de texto**: o projeto pessoal, a proposta de melhoria, o projeto para a comunidade, a mudança no dia a dia. O formando escreve o plano (uma frase) e o texto (12 a 15 linhas); ficam em duas colunas «Escrita» |
| `jogo-d1` a `jogo-d4` | teste rápido de cada DR (8 perguntas) |

## Dados com data (atualizar)

- Código do Trabalho: artigos 56.º, 166.º-A e 199.º-A (confirmar a versão em vigor).
- Programa Creche Feliz (Lei n.º 2/2022).
- Comissão para a Igualdade e contra a Discriminação Racial (Lei n.º 3/2024): situação em 2026.
- Resíduos urbanos: cerca de 37% preparados para reutilização e reciclagem em 2024; metas de 55% (2025), 60% (2030) e 65% (2035).
- Sistema de depósito e reembolso «Volta»: desde 10 de abril de 2026, 10 cêntimos por embalagem.
- Regulamento (UE) 2024/1781 (conceção ecológica).

`app.js` e `style.css` são os de CP 2, com três regras a mais no fim do `style.css` (`.pistas`, `.txt-box`). Notas do formador em `notes.js` (tecla N).

## Mensagem em cima e esquemas 2D (22 de dezembro de 2026)

- A mensagem principal de um slide fica logo por baixo do título, em `<p class="msg">…</p>`, e nunca no fundo.
- O azul-escuro fica para definições, regras e pontos de verificação; os cartões de uma lista usam as cores claras.
- Os esquemas são desenhados por `esquemas.js` (os desenhos e as frases deste site) com as peças de `desenho.js` (pessoas, casas, setas, caixas; o mesmo ficheiro em `clc3`, `cp2` e `cp8`). Os dois têm de ser carregados antes de `app.js`.

| Slide | Esquema | O que mostra |
|---|---|---|
| `d2-descentralizar` | `descentralizar` | a mesma devolução decidida no topo ou ao balcão |
| `d2-social` | `porOuCom` | fazer por, fazer com |
| `d3-discriminacao` | `discriminar` | discriminação direta e indireta |
| `d4-comuns` | `comuns` | o pasto de todos, sem regras e com regras (número de ovelhas ilustrativo) |

Para mudar uma frase de um esquema, procura-a em `esquemas.js`. Para pôr um esquema noutro slide: `<div class="esq" data-esquema="NOME" role="img" aria-label="descrição"></div>`. Dentro do desenho, `passo(n, …)` faz aparecer as peças no passo n do slide. No telemóvel, os esquemas largos deslizam para o lado.

As versões anteriores de `index.html`, `style.css`, `notes.js` e `README.md` estão em `archive/`, com a data 2026-12-22.
