# Psicologia · Módulo 4 · Fatores e processos de aprendizagem

Site interativo para projetar na sala e para os alunos estudarem em casa. Constrói a ideia de aprendizagem peça a peça, como uma escada em que cada degrau acrescenta um só conceito:

1. **O que é aprender?** A definição montada em três peças (experiência, mudança, estável e duradoura), o que não é aprendizagem, aprender sem mostrar, voluntária e involuntária, desaprender.
2. **O que ajuda a aprender?** Um mapa animado arruma cada fator na sua família: individuais (maturação, atenção, motivação, aprendizagem anterior), sociais (estímulos, afetos, escola) e situacionais (sentido, feedback, reforço). Cada fator tem depois a sua cena animada, e um jogo de três opções («de que família é?») fecha a lição. Depois do meio sociocultural há três slides com dados (o elevador social, segundo a OCDE; o bairro onde se cresce, segundo Chetty e colegas; o meio e o cérebro, segundo Noble e Gianaros) e um jogo de escolha múltipla sobre eles; as fontes completas estão nas notas do professor.
3. **Degrau 1: habituação** (com simulação de som).
4. **Degrau 2: condicionamento clássico** (Pavlov, o pequeno Albert, Peter e o coelho, com a simulação do cão).
5. **Degrau 3: condicionamento operante** (Thorndike, Skinner, reforço e punição, com a simulação da caixa de Skinner e o quadro interativo das duas perguntas).
6. **Degrau 4: a mente entra em cena** (Köhler e o insight, Tolman e a aprendizagem latente).
7. **Degrau 5: aprender com os outros** (Bandura, o boneco Bobo, reforço e punição vicariantes, os fatores da modelação).
8. **Aprender a aprender** (Kolb, Honey e Mumford, um questionário de preferências e uma nota crítica sobre a investigação).
9. **Quando aprender é difícil** (dificuldades de aprendizagem, fatores do insucesso, o quociente de inteligência e a crítica de Gardner).

Há jogos de **escolha múltipla** e de **verdadeiro ou falso** ao longo das lições: uma pergunta de cada vez, com tempo, pontos e som. Teclas 1 a 4 (ou 1 e 2) escolhem a resposta; Enter passa à seguinte.

Fontes: o manual (páginas no PowerPoint do professor), a sebenta da escola (Módulo 4) e os diapositivos anteriores do professor. Não há fotografias de pessoas reais: os autores aparecem com as iniciais.

É HTML, CSS e JavaScript simples: não precisa de instalação. Funciona aberto no navegador e no GitHub Pages.

## Revisão no quadro: degraus 1 e 2 (23 de dezembro de 2026)

Uma aula de 50 minutos entre os degraus 2 e 3, com poucas palavras e letra grande, para rever a habituação e o condicionamento clássico. Tem dois exercícios que os alunos resolvem no quadro; cada solução está num slide à parte e aparece uma alínea por clique. Não usa telemóveis.

| Slide | O que é |
| --- | --- |
| `s-rev-palavras` | Estímulo e resposta, com três exemplos |
| `s-rev-hab` | O mesmo alarme, um susto cada vez menor |
| `s-rev-ex1`, `s-rev-ex1-sol` | Exercício 1: o Rui e o comboio (tabela, gráfico de barras, conclusão) |
| `s-rev-cl` | O cão de Pavlov na grelha antes, durante, depois |
| `s-rev-ex2`, `s-rev-ex2-sol` | Exercício 2: o duche da Inês (preencher a mesma grelha; extinção) |
| `s-rev-resumo` | Uma pergunta que separa as duas: quantos estímulos há? |
| `s-rev-jogo` | Corrida «A campainha»: cada aluno condiciona o seu cão (ver abaixo) |

**Ficheiros:** `revisao.js` (os desenhos), `revisao.css` e `desenho.js` (as peças: pessoas, setas, caixas). `desenho.js` e `revisao.js` são carregados, por esta ordem, antes de `app.js`. **Para mudar um exercício**, altera as tabelas `HAB` e `CLA` no início de `revisao.js`; as perguntas estão no `index.html`. Os tempos, as ajudas e os erros prováveis estão nas notas do professor (tecla `N`).

### Treina o teu cão: duas corridas

| Slide | Corrida | Ideia |
| --- | --- | --- |
| `s-rev-jogo` | A campainha: tocar quando o cão olha e dar logo a comida, até ele salivar só com o som | Condicionamento clássico |
| `s-op-jogo` (degrau 3) | Senta!: dar o biscoito no instante em que o cão se senta | Condicionamento operante, reforço |

É um só jogo de turma, com dois modos: `cao`, em `../../comum/jogos.js`, secção 10 (o cão, o telemóvel e a corrida), `../../comum/aovivo.js` (`TURMA.cao`) e `../../respostas/vivo.js`. **Para o mudar:** a duração, a meta, o que se ganha por cada prémio e os tempos do cão estão no cimo da secção 10. O botão do slide escolhe o modo com `data-esmp-modo`. Não grava na folha «Avaliação contínua».

## O aspeto claro (22 de dezembro de 2026)

Todas as cenas 3D deixaram o fundo azul-escuro. As regras são as mesmas dos outros sites:

- **A frase primeiro.** A ideia de cada passo está ao lado da imagem ou por cima dela, nunca por baixo. No `index.html`, a frase (`.leg3d`) e o palco (`.palco3d`) estão dentro de `<div class="n3-corpo" data-lugar="lado">` ou `data-lugar="topo"`; escolhe-se conforme o espaço de que a cena precisa. Um gráfico pequeno ou uns cartões que vão com a frase ficam na mesma coluna (`.n3-lado`).
- **Cada modelo é uma palavra da frase.** O rato, o cão de Pavlov, o chimpanzé, as pessoas, o Bobo, a caixa negra, o martelo e a barra estão em `neuro-modelos.js`, uma função por modelo. As peças estão pousadas na página, só com uma sombra (`stage.ground`).
- **Cores.** Tons pastel, na tabela `COR` de `neuro3d.js`; o azul-escuro fica para os conceitos, as setas e pequenos pormenores; o laranja vivo (`sinal`) é sempre um sinal a passar.
- **Etiquetas.** Nunca saem da imagem: o motor empurra-as para dentro. A classe `livre` desliga isso.
- Versões anteriores: `archive`, sufixo 2026-12-22.

## Por dentro do cérebro e Degrau 1 em 3D (27 de novembro de 2026)

Entre a lição 2 e a escada há um grupo novo, **«Por dentro do cérebro»**, e o Degrau 1 passou a ter cenas 3D. Os degraus 2 a 5 e o ciclo de Kolb vieram a seguir (secção abaixo).

| Slide | O que é |
| --- | --- |
| `s-n-caixa` | A «caixa negra» abre-se: crânio, córtex, pré-frontal, tálamo, hipocampo, amígdala, cerebelo (anatomia real) |
| `s-n-neuronio` | Dois neurónios: impulso elétrico, sinapse, neurotransmissor (modelo esquemático) |
| `s-n-rede` | Jogo de sala: praticar um caminho reforça as ligações; meses sem praticar podam as outras |
| `s-n-cortex` | O artigo de Piccolo e colegas (2016): gráfico simplificado, construído por passos, com cursor da idade |
| `s-n-medir` | Eletroencefalograma, ressonância magnética funcional e o percurso de um som no cérebro |
| `s-hab-sim` | A sirene, agora no cérebro: a resposta diminui a cada toque; um som novo repõe-na |
| `s-hab-kandel` | A lesma-do-mar de Kandel: tocar no sifão, choque na cauda, descansar |
| `s-hab-jogo` | Jogo de verdadeiro ou falso (com o botão «Jogar» para os telemóveis) |

**Ficheiros:** `neuro3d.js` (as cenas) e `neuro3d.css`. A biblioteca three.js e a anatomia real **não estão nesta pasta**: são carregadas de `../../cp4/assets/vendor/three.min.js` e `../../cp4/cerebro3d-dados.js` (os mesmos dados do cérebro 3D de «Processos identitários», cerca de 3,7 MB). Se a pasta `cp4` mudar de sítio, é preciso corrigir esses dois caminhos no fim do `index.html`.

**Como se escreve uma cena:** `<div class="palco3d" data-cena="nome">` dentro de um slide com a classe `n3d`. As frases são os `<p data-step="n">` dentro de `.leg3d` (uma por clique), ao lado ou por cima do palco (ver «O aspeto claro»); os botões levam `data-act` e os cursores `data-ctl`. O que cada cena mostra em cada passo, as etiquetas e as câmaras estão em `neuro3d.js`, uma secção por cena.

**O que é real e o que é modelo:** o crânio, o córtex e as estruturas profundas são anatomia real (FreeSurfer fsaverage, BodyParts3D). Os neurónios, a rede, a lesma e os valores das simulações (por exemplo, a resposta cair um terço a cada toque) são modelos para a aula; cada slide diz isso na linha das fontes. As curvas do gráfico do córtex foram redesenhadas à mão a partir da figura 1 do artigo e são aproximadas; a figura original (CC BY) está em `assets/`.

A versão anterior do `index.html` e do `notes.js` está em `archive/`, com a data de 27 de novembro.

## Degraus 2 a 5 e ciclo de Kolb em 3D (27 de novembro de 2026, segunda parte)

As lições 4 a 8 ganharam onze slides 3D: três substituem versões em 2D (mantendo o `id`) e oito são novos. A lição 9 não foi alterada.

| Slide | Lição | O que é |
| --- | --- | --- |
| `s-pav-sim` (substituído) | 4 | O cão de Pavlov: campainha, comida, ou as duas; a associação cresce e extingue-se |
| `s-cl-cerebro` (novo) | 4 | O pequeno Albert no cérebro: rato e ruído encontram-se na amígdala; o córtex pré-frontal trava o medo |
| `s-skinner-sim` (substituído) | 5 | A caixa de Skinner com as quatro consequências (reforço e punição, positivos e negativos) |
| `s-op-cerebro` (novo) | 5 | A dopamina como sinal de surpresa (Schultz, Dayan e Montague, 1997) |
| `s-insight-3d` (novo) | 6 | O chimpanzé, a vara e a banana: o insight de Köhler |
| `s-tolman-jogo` (novo) | 6 | Jogo do labirinto: correr para o queijo sem e com exploração prévia |
| `s-mapa-cerebro` (novo) | 6 | Células de lugar no hipocampo (O'Keefe, 1971) |
| `s-bobo-3d` (novo) | 7 | O boneco Bobo: o adulto bate, a criança observa e depois imita |
| `s-bobo-65` (novo) | 7 | Bandura, 1965: modelo premiado, modelo castigado, e a diferença entre aprender e fazer |
| `s-espelho` (novo) | 7 | Fazer e ver fazer ativam zonas comuns; o que se sabe e o que se discute sobre neurónios-espelho |
| `s-kolb` (substituído) | 8 | O ciclo de Kolb em quatro pequenas cenas 3D, com o exemplo do penálti, e os quatro estilos |

**Um só contexto WebGL:** todas as cenas partilham um único `WebGLRenderer` e um único `<canvas class="c3d">`, que passa para o slide que está a ser mostrado (`sharedRenderer` em `neuro3d.js`). Os navegadores só mantêm vivos poucos contextos WebGL (cerca de 16 num computador, menos nos telemóveis): com um por cena, as primeiras cenas da página ficavam em branco. Ao acrescentar cenas, nunca criar outro `WebGLRenderer`.

**Setas para o sítio certo:** nos slides com anatomia real, cada etiqueta tem uma seta que termina num ponto verdadeiro da estrutura que nomeia. Em `neuro3d.js`, o quinto argumento de `stage.label(html, âncora, quando, classe, alvo)` é esse ponto; `onMesh('talamo_e')` devolve o vértice da malha mais próximo do centro (ou de uma pista dada em milímetros). Sem `alvo`, a etiqueta não tem seta.

**Conceitos dentro da animação:** os nomes dos conceitos (estímulo condicionado, reforço negativo, insight, reforço vicariante…) aparecem como etiquetas azul-escuras presas ao objeto a que dizem respeito (classe `conceito` em `stage.label`), e não só na frase ao lado.

**Extras de uma cena:** `data-dx="0.2"` no `.palco3d` desloca a imagem para a esquerda (para dar lugar a um cartão à direita); `data-dy="0.1"` sobe-a um décimo da altura (quase nunca é preciso); um elemento com `data-em="2 3"`, dentro do palco ou ao lado da frase, só aparece nos passos 2 e 3.

**Teclado no jogo do labirinto:** <kbd>Shift</kbd> + setas. As setas sozinhas mudam de slide, e as letras D, Q, G, P e J abrem as ferramentas da aula (`comum/aula.js`), por isso o jogo não usa letras.

**O que é real e o que é modelo:** nos slides «por dentro do cérebro» a anatomia é real e as zonas iluminadas são aproximadas; os percursos dos sinais estão simplificados. O cão, o rato, o chimpanzé, as pessoas, o labirinto e o anel de Kolb são desenhos esquemáticos, e os números das simulações (por exemplo, cada associação somar 30% do que falta) foram escolhidos para a aula. O mecanismo do medo foi estudado em ratos; aplicá-lo ao pequeno Albert é uma ilustração, e o slide diz isso. As fontes estão na última linha de cada slide e nas notas do professor.

As versões anteriores a esta segunda parte estão em `archive/`, com o sufixo `_2026-11-27b`.

## «Por dentro do cérebro» e Degrau 1: terceira ronda (28 de novembro de 2026)

O bloco «Por dentro do cérebro» passou de seis para dez slides (onze com `s-n-som`, descrito na secção seguinte), e os dois slides 3D do Degrau 1 foram refeitos.

| Slide | O que mudou |
| --- | --- |
| `s-n-memoria` (novo) | Como se guarda uma memória: zonas do córtex, **feixes de fibras reais**, hipocampo, consolidação durante o sono |
| `s-n-neuronio` | Dois neurónios piramidais do córtex (dendrites com espinhas, corpo celular, axónio): 3 sinais não chegam, 7 sinais juntos fazem disparar |
| `s-n-sinapse` (novo) | Uma sinapse muito ampliada: vesículas, neurotransmissor, recetores, entrada de sódio, despolarização |
| `s-n-potencial` (novo) | O potencial de ação: canais de sódio e de potássio na membrana, com o gráfico da voltagem ao lado |
| `s-n-rede` | Jogo «disparam juntos, ligam-se»: um aluno aprende o caminho para a escola (substitui o jogo «treina a rede») |
| `s-n-cortex` | O cérebro aparece cortado: o córtex é a faixa laranja de fora e afina com o cursor da idade |
| `s-n-medir` | Eletroencefalograma e ressonância funcional sobre uma nuvem de cerca de 60 mil pontos de luz («neurónios»); o som passou para `s-n-som` (secção seguinte) |
| `s-n-jogo` (novo) | Jogo de escolha múltipla (8 perguntas) sobre o bloco, com o botão «Jogar» |
| `s-hab-sim` | O alarme: os mesmos pontos de luz, a amígdala a responder menos, e um gráfico grande ao lado |
| `s-hab-kandel` | A lesma-do-mar em três escalas (animal, circuito, sinapse), com um gráfico grande ao lado |

**Ficheiros novos:** `neuro-feixes.js` (oito feixes de fibras, 96 KB) e `tools/build_feixes.py`, o programa que o gera a partir do atlas HCP1065 (descarrega-se à parte, 588 MB; a morada está no cabeçalho do programa). Só é preciso voltar a correr o programa para acrescentar feixes.

**Frase por cima do par:** nos slides com um gráfico ao lado (`.hab-split`), a frase fica por cima dos dois (`<div class="leg3d fora">`, logo a seguir ao título). A altura do par palco e gráfico é calculada a partir da altura do ecrã (`neuro3d.css`, secção 2), para que tudo caiba sem tapar o botão das notas: num ecrã de 720 píxeis de altura o palco fica com cerca de 300 píxeis, num de 1080 chega aos 620.

**Cores fixas:** neurotransmissor a verde, sódio a laranja, potássio a violeta, nos slides da sinapse, do potencial de ação e da lesma.

**O que é real e o que é modelo, nesta ronda:**

- Real: a forma do cérebro e das estruturas profundas (FreeSurfer fsaverage), o corte do córtex, e os feixes de `neuro-feixes.js`: fascículo longitudinal inferior, cíngulo (parte para-hipocampal), fascículo uncinado, fórnix, fascículo fronto-occipital inferior, fascículo longitudinal superior e nervo auditivo. Vêm do atlas de tratografia HCP1065 (Fang-Cheng Yeh, *Nature Communications*, 2022), com licença CC BY-SA 4.0: a quem reutilizar pede-se a mesma licença e a referência.
- Modelo: os pontos de luz (cada um representa muitos neurónios; os disparos são gerados ao acaso com uma frequência que a cena define, ou, no som e no alarme, pelo modelo descrito na secção seguinte; não são um registo), o troço entre o tálamo e o córtex auditivo (desenhado à mão, porque a «radiação acústica» do atlas não acaba no córtex auditivo), os neurónios piramidais, a sinapse, a membrana, a rede do caminho e a lesma. No corte do córtex, a diferença de espessura entre idades está ampliada 5 vezes; os milímetros mostrados são os reais.
- A lesma é um modelo 3D feito por código (forma, pele com manchas, fundo do mar), não uma fotografia nem um modelo digitalizado do animal.

As versões anteriores estão em `archive/`, com o sufixo `_2026-11-28`.

## O som seguido por um modelo de neurónios (28 de novembro de 2026, segunda parte)

O percurso do som saiu de `s-n-medir` (que ficou só com o eletroencefalograma e a ressonância funcional) e passou a ter um slide próprio, `s-n-som`, antes do jogo `s-n-jogo`. O cérebro vê-se de frente, e ao lado há um gráfico de disparos (cada linha é um neurónio, cada traço é um disparo).

**O modelo** está na secção 9 de `neuro3d.js` (`HEAR` e `simulate`): uma cadeia de neurónios do tipo «integra e dispara com fuga». A voltagem de cada neurónio decai para o repouso (dV/dt = −V/tau), cada disparo que chega soma-lhe alguns milivolts depois de um atraso, e o neurónio dispara ao chegar ao limiar (15 milivolts acima do repouso). As fibras do nervo auditivo disparam ao acaso, com uma frequência que salta quando o som chega. São 160 neurónios por estação (nervo, três estações no tronco cerebral, tálamo, córtex auditivo primário, áreas auditivas à volta, amígdala); o modelo corre de cada vez que o som toca (cerca de 12 milésimos de segundo de cálculo). Os atrasos e os pesos foram afinados para que as primeiras respostas caiam onde se medem em pessoas: cerca de 2 milésimos de segundo no nervo, 3 a 6 no tronco cerebral, 8 no tálamo e 13 no córtex (Parkkonen, Fujiki e Mäkelä, *Human Brain Mapping*, 2009). Para mudar um tempo, altera-se o `delay` da estação em `HEAR.pops`.

O slide do alarme (`s-hab-sim`) usa o mesmo modelo: a habituação é a probabilidade de uma sinapse da amígdala libertar neurotransmissor, que desce a cada repetição.

É um modelo para a aula, não um modelo dos circuitos reais: não tem inibição, nem ligações de retorno, nem diferenças entre frequências do som.

As versões anteriores a esta mudança estão em `archive/`, com o sufixo `_2026-11-28b`.

## Aula de jogos: «Jogos: o cérebro em ação» (6 de dezembro de 2026)

Cinco slides novos, a seguir ao bloco «Por dentro do cérebro» e antes do Degrau 1, para consolidar esse bloco com jogos de turma. Seguem a lógica do jogo das mariposas: todos jogam ao mesmo tempo no telemóvel, e depois o projetor junta e desenha os resultados da turma.

| Slide | Jogo | O que a turma vê no fim | Ideia |
| --- | --- | --- | --- |
| `s-j-abertura` | | | Os três jogos e como se entra |
| `s-j-neuronio` | Sê um neurónio | Um gráfico de disparos: uma linha por aluno, um traço por disparo | Limiar, tudo ou nada, intensidade = número de disparos |
| `s-j-reflexo` | Reagir e decidir | Um ponto por aluno numa régua de tempo, com e sem escolha | Um sinal demora tempo; decidir acrescenta estações |
| `s-j-treino` | Treinar ao espelho | A curva de aprendizagem da turma, alvo a alvo | Plasticidade, memória de procedimentos |
| `s-j-quiz` | Jogo final | Escolha múltipla, 6 perguntas (grava na folha) | Revisão |

**Onde está o código.** Os três jogos estão com os outros jogos de turma do site, em `comum/jogos.js` (secções 3 a 5: o que o telemóvel desenha e o gráfico do projetor), `comum/aovivo.js` (secção 3c, uma só função para os três) e `respostas/vivo.js`. Abrem-se pelo botão de cada slide (`data-esmp-jogo="neuronio"`, `"reflexo"`, `"treino"`) ou pela tecla `J`, em qualquer aula do site. Não foi preciso mexer no script do Google.

Nesta pasta ficam só `jogos-cerebro.js` e `jogos-cerebro.css`: o desenho de cada jogo nos slides (`.jc-cartaz`) e o modo «Experimentar neste ecrã» (`data-jc-solo`), que corre o jogo no computador da sala, sem telemóveis nem internet, com o gráfico ao lado.

**Para mudar um jogo:** as durações, o limiar e o número de tentativas ou de alvos estão no cimo de cada secção de `comum/jogos.js` (`N`, `R`, `T`). As salvas, as tentativas e os alvos de cada ronda saem de uma «semente» que o projetor envia, para serem iguais em todos os telemóveis.

**Limites.** Os três jogos de turma não gravam na folha «Avaliação contínua». Os tempos de reação medidos em telemóveis incluem o atraso do ecrã e do toque: servem para comparar rondas, não alunos nem valores de laboratório. Os jogos foram testados com telemóveis simulados (toques automáticos), não com uma turma.

## «Do neurónio à inteligência artificial» (7 de dezembro de 2026)

Quatro slides novos, a seguir à aula de jogos e antes do Degrau 1. A ideia: cada telemóvel é um neurónio que só pode responder 0 ou 1. Primeiro um neurónio sozinho, depois a turma ligada em rede, e por fim a ponte para a inteligência artificial.

| Slide | O que tem | Jogo de turma |
| --- | --- | --- |
| `s-ia-neuronio` | Um neurónio com duas entradas, dois pesos e um limiar, em que se toca; a tabela das quatro combinações vai-se preenchendo | «Um neurónio que faz contas»: oito casos por aluno; o projetor mostra, para cada combinação, que parte da turma disparou. Três rondas: limiar 1 («OU»), limiar 2 («E»), um peso negativo |
| `s-ia-rede` | Uma rede que reconhece um algarismo de sete segmentos, a correr sozinha: sete sensores e dez neurónios, um por algarismo | «A turma é uma rede»: cada telemóvel recebe um papel (sensor ou algarismo); uma ronda tem dois passos, um por camada |
| `s-ia-ia` | Neurónio real e neurónio artificial, alinhados: entradas, pesos, limiar, saída | |
| `s-ia-quiz` | Escolha múltipla, 6 perguntas (grava na folha) | |

**Como funciona a rede.** Cada neurónio de algarismo soma +1 por cada sinal que vem de um segmento seu e −1 por cada sinal de um segmento que não é seu, e dispara se a soma chegar ao número de segmentos do algarismo. Com estes pesos, para os dez algarismos bem desenhados dispara exatamente um neurónio (verificado para os dez). Com um segmento apagado, pode não disparar nenhum, ou disparar o de outro algarismo (o 8 sem o segmento do meio é um 0).

**Onde está o código.** Em `comum/jogos.js`, secções 6 (`perceptrao`) e 7 (`rede`); em `comum/aovivo.js`, a entrada `perceptrao` de `TURMA` e a secção 3d (`rede`, que tem dois passos por ronda); em `respostas/vivo.js`, a função `fJogo`. Nesta pasta ficam `neuronio-ia.js` e `neuronio-ia.css`, que põem os mesmos desenhos a funcionar nos slides. Não foi preciso mexer no script do Google.

**Limites.** Os dois jogos não gravam na folha «Avaliação contínua». No jogo da rede, cada passo espera pelas respostas (até 20 segundos para os sensores e 40 para os algarismos); os telemóveis leem o estado da sala de 2 em 2 segundos, por isso uma ronda demora perto de meio minuto. Foram testados com telemóveis simulados, não com uma turma. A rede é um exemplo com pesos escolhidos à mão: não aprende.

## O jogo da rede simplificado e cenas usadas em CP 4 (18 de dezembro de 2026)

O jogo «A turma é uma rede» era difícil de jogar: os alunos não percebiam em que sítio da rede estavam. Mudou assim (em `comum/jogos.js`, secção 7, `comum/aovivo.js`, secção 3d, e `respostas/vivo.js`):

- o telemóvel mostra, em cima, o mapa da rede com o neurónio do aluno em grande e a palavra «TU», e o título diz a camada («1.ª camada · sensor do traço…» ou «2.ª camada · neurónio do algarismo…»); no projetor, o nome de cada aluno aparece a amarelo ao lado do mesmo neurónio;
- cada ronda começa com uns segundos só para cada um encontrar o seu lugar;
- na 2.ª camada, o telemóvel mostra a conta já feita (fichas +1 e −1, a soma, uma barra com a linha do limiar): o aluno só decide se a barra chega à linha;
- os papéis ficam os mesmos de ronda para ronda; o botão «Trocar os papéis» muda-os.

A aula de fecho de CP 4 («Onde mora o eu?», `../../cp4/`) usa as cenas `piramidal` e `hebb` e os jogos desta pasta, e junta as suas cenas ao motor 3D através de `window.NEURO3D_CENAS` (secção 26b de `neuro3d.js`); desde 22 de dezembro de 2026, os três slides de Phineas Gage e da lobotomia usam o mesmo motor. Ao mudar `neuro3d.js`, `neuro3d.css`, `jogos-cerebro.*` ou `neuronio-ia.*`, convém abrir também essa aula.

As versões anteriores estão em `archive/`, com a data de 18 de dezembro.

## Texto de apoio

Cada slide tem, por baixo do título, um parágrafo curto de contexto (a classe `lede`), útil na aula e para quem estuda em casa. As notas do professor (tecla `N`) começam por um guião, «COMO CONDUZIR»: objetivo, o que dizer, o que perguntar e o que mostra cada clique. Os textos estão no ficheiro `leads.js` do gerador; no site, ficam diretamente no `index.html` e no `notes.js`.

## Ficheiros

| Ficheiro | O que tem |
| --- | --- |
| `index.html` | Todo o conteúdo: um `<section class="slide">` por slide |
| `style.css` | Aspeto (secção 16: as composições e simulações deste módulo; secção 17: as cenas animadas da lição 2) |
| `app.js` | Comportamento: navegação, passos, jogos, simulações, temporizadores |
| `notes.js` | Notas do professor, uma por slide |
| `jogos-cerebro.js`, `jogos-cerebro.css` | Aula de jogos: o desenho de cada jogo nos slides e o modo «neste ecrã» |
| `neuronio-ia.js`, `neuronio-ia.css` | Aula «Do neurónio à inteligência artificial»: o neurónio e a rede com que se mexe nos slides |
| `neuro3d.js`, `neuro3d.css` | As cenas 3D e o seu aspeto (uma secção por cena) |
| `neuro-modelos.js` | Os modelos 3D: animais, pessoas e objetos (carregado antes de `neuro3d.js`; também usado por CP 4) |
| `revisao.js`, `revisao.css`, `desenho.js` | Aula «Revisão no quadro»: os desenhos 2D e os dois exercícios |
| `neuro-feixes.js` | Feixes de fibras reais usados nas cenas 3D (gerado por `tools/build_feixes.py`) |

## Atalhos na sala

| Tecla | Ação |
| --- | --- |
| `→`, espaço | Passo seguinte (ou slide seguinte) |
| `←` | Passo anterior (ou slide anterior) |
| `N` | Notas do professor |
| `F` | Ecrã inteiro |

## Cenas animadas e mapa dos fatores (lição 2)

Funcionam como as cenas de «O trabalho». Os slides com a classe `cena` têm um desenho SVG (`.palco`) em que quem aprende é sempre a figura laranja com um ponto branco no peito.

- `data-step="n"` faz aparecer elementos, dentro e fora do desenho.
- Para mover ou trocar coisas num clique, o `app.js` acrescenta ao slide as classes `ge1`, `ge2`… («o passo é pelo menos n»). As regras de cada cena estão no fim do `style.css` (por exemplo `#s-cerebro.ge2 #cer-f { transform: translateX(250px) scale(1.5) }`).
- `data-steps="n"` no `<section>` indica quantos cliques tem a cena.
- A faixa por cima do título (`<div class="fam">`) mostra as três famílias; a família do slide leva a classe `now` e abre com os seus fatores, e o fator do slide também leva `now`.

A versão anterior desta lição está em `archive/index_2026-11-16.html`.

## Simulações

- **Habituação** (`.habit`): cada toque da sirene mostra um susto menor.
- **Cão de Pavlov** (`.pavlov`): campainha, comida, ou as duas; a associação cresce com os pares e enfraquece só com a campainha (extinção).
- **Caixa de Skinner** (`.skinner`): um rato desenhado vai à alavanca, põe-se de pé e pressiona-a. Com reforço positivo, a comida cai pelo tubo até ao comedouro (com som) e o rato come; com reforço negativo, o som alto para; com punição positiva, apanha um choque; com punição negativa, a comida do comedouro é retirada. «Iniciar» deixa-o correr sozinho; «Uma vez» mostra um só ensaio. É ilustrativa: não usa dados reais.
- **Motivação** (`.yd`): a curva em U invertido.
- **Reforço ou punição?** (`.matrix2`): duas perguntas, uma resposta.
- **Questionário de preferências** (`.kolb`): seis perguntas, feito para a aula; não é o inventário de Kolb nem um diagnóstico. As respostas não saem do navegador.
