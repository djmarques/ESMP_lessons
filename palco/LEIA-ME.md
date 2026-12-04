# Palco ao vivo: desenhar no telemóvel e aparecer no projetor

Esta pasta tem uma página que mostra qualquer aula dentro de um «palco» de tamanho fixo. O professor entra com a sua conta Google no telemóvel ou no tablet, muda de slide e desenha por cima; o projetor (e qualquer outro aparelho com a página aberta) acompanha.

Nenhum ficheiro das aulas foi alterado: a aula corre dentro do palco tal como está.

## Como usar

| Onde | O que abrir | Entrar com a conta? |
| --- | --- | --- |
| Computador da sala (projetor) | `https://djmarques.github.io/ESMP_lessons/palco/` | Não. Fica «À espera do professor…» e depois acompanha. |
| Telemóvel ou tablet do professor | `https://djmarques.github.io/ESMP_lessons/palco/?f=ai-2ano/o-trabalho` (a pasta da aula) | Sim: botão «Professor», no canto superior direito. |

Serve para todas as aulas do site, incluindo as que vierem a ser criadas: o palco não tem lista própria. O botão **Aulas** abre a página inicial do site dentro do palco, que lê o `catalogo.js`; um tema novo no catálogo aparece logo aí. Toca-se na aula e ela abre em todos os ecrãs. Sem `?f=…` no endereço, o telemóvel do professor retoma a última aula aberta; da primeira vez, começa nessa página.

No projetor, a tecla `F` põe em ecrã inteiro. O telemóvel funciona melhor deitado.

### O comando (só aparece ao professor)

Funciona como um comando de apresentações. Com o telemóvel deitado, as duas teclas grandes de mudar de slide ficam à esquerda e quatro teclas com nome ficam à direita. De pé, fica tudo em baixo.

Por omissão, **o dedo toca no slide**: carrega em botões, abre blocos, vira cartões, desliza a página. O que fizeres repete-se nos outros ecrãs (ver abaixo).

| Tecla | O que faz |
| --- | --- |
| Anterior, Seguinte | Passo ou slide anterior e seguinte |
| Desenhar | Liga e desliga a caneta. Enquanto está ligada, o dedo desenha, e aparecem ao lado as cores, a espessura, «apagar o último risco» e «apagar os riscos deste slide». Desligada, o dedo volta a tocar no slide |
| Zoom | Mostra ou esconde a régua de zoom (−, +, Ajustar) |
| Aulas | Escolher outra aula |
| Mais | Zoom também nos outros ecrãs, tamanho do palco, apagar os riscos de todos os slides, ecrã inteiro, terminar a aula e sair da conta |

### Zoom

- **Dois dedos no palco** aproximam, afastam e movem, tanto a tocar como a desenhar. Um dedo continua a tocar no slide (ou a desenhar).
- A **régua** tem níveis fixos, de 100% a 400%, e «Ajustar» volta a mostrar o palco inteiro.
- No computador: Ctrl + roda do rato, ou o gesto de aproximar do painel tátil.
- O zoom é só do teu aparelho, para veres e acertares melhor nos botões. Para o mostrar à turma, liga em **Mais** → «Mostrar o meu zoom também nos outros ecrãs».
- Um risco feito com zoom cai no mesmo sítio nos outros ecrãs.

Os riscos ficam guardados no slide onde foram feitos, até serem apagados: voltam a aparecer quando se regressa a esse slide, mesmo noutro dia.

**Terminar a aula e sair da conta** (em **Mais**) acaba a sessão para todos: os outros ecrãs deixam a aula e ficam em «À espera do professor…», e o aparelho do professor volta ao menu das aulas, já sem comando. Quem abrir o palco depois disso também fica à espera, em vez de retomar a aula antiga. Fechar só a página, sem sair, deixa a aula como estava: da próxima vez o palco retoma-a.

## O que acompanha e o que não acompanha

Acompanha:

- a aula aberta, o slide, o passo, o deslocamento da página, os riscos e o tamanho do palco (e o zoom, se o ligares em **Mais**);
- os toques dentro do slide (com «Desenhar» desligado): abrir e fechar um bloco, virar um cartão, escolher uma opção num questionário, carregar num botão do slide, mexer num cursor, escolher numa lista, escrever numa caixa de texto;
- as **janelas que se abrem por cima do slide** no aparelho do professor: código QR («Jogar», «Responder no telemóvel»), respostas da turma, pergunta rápida (`P`), menu «Ao vivo» (`J`), grafo de vocabulário (`G`) e o código QR das pesquisas. A janela corre só no aparelho do professor; os outros ecrãs mostram uma cópia do que lá está, que se atualiza sozinha e desaparece quando a janela é fechada. Assim não é preciso ir ao computador da sala para mostrar o código QR ou as respostas, e continua a haver um só registo na folha.

Não acompanha, de propósito:

- **Jogos ao vivo e classificação** (as janelas «Ao vivo» com a sala, os nomes de quem entrou, os cinco primeiros, o pódio). Mostram nomes de alunos, e tudo o que passa pelo palco fica, enquanto está à vista, num ramo da base de dados que qualquer pessoa na internet pode ler. Por isso **lançam-se no computador da sala**, como sempre. Se abrires uma destas janelas no telemóvel, ela fica só no telemóvel e aparece um aviso a lembrar.
- **Jogos dentro do slide** (`.game`, modo «Só neste ecrã») e **arrastar**: rodar uma cena 3D, arrastar peças para colunas. Só passam cliques e valores.
- **As ferramentas D e Q das aulas** (desenhar, quadro): são de cada aparelho. Para desenhar para todos usa-se «Desenhar» do palco.
- Quem abre a página a meio recebe o slide, os riscos e a janela aberta, mas não os blocos que já tinham sido abertos dentro do slide.

Chegou a existir (2 de dezembro de 2026) uma maneira de lançar os jogos ao vivo a partir do telemóvel, com o jogo a correr no computador da sala e o telemóvel a servir de comando. Foi retirada no mesmo dia: num teste real, o telemóvel de quem entrava na sala ficava preso em «A entrar…», e a causa não foi encontrada.

Um toque repetido no projetor pode não fazer som se ninguém tiver tocado nessa página antes: os navegadores só deixam uma página fazer som depois de um toque verdadeiro.

Se alguém mudar de slide no computador da sala sem ter entrado com a conta, o telemóvel não fica a saber. O projetor volta ao slide do professor assim que este muda de slide ou começa um risco.

## Porque é que há um palco de tamanho fixo

Os slides das aulas arrumam-se de maneira diferente em cada ecrã (colunas, tamanho da letra, alturas). Um círculo feito no telemóvel não cairia no mesmo sítio no projetor. No palco, a aula tem sempre a mesma largura e altura (1280 × 720 de origem) e é a moldura inteira que encolhe ou estica. Por isso o risco cai no mesmo sítio em todos os ecrãs.

Um palco mais pequeno dá letras maiores no projetor; um maior mostra mais de cada slide. Muda-se em **Mais** → «Tamanho do palco» e a lista está em `config.js`.

## Quem pode desenhar

A página é pública e o código também. Quem protege é a base de dados: as regras do Realtime Database (consola do Firebase → Realtime Database → Rules) deixam toda a gente ler o ramo `live` e só a conta Google do professor escrever nele. O endereço de email está nessas regras, não neste repositório.

Num computador que não seja teu, não entres com a conta: o projetor não precisa. Se entrares, sai no fim (**Mais** → «Terminar a aula e sair da conta»).

## Ensaiar sem internet e sem conta

Com o site servido no computador (na pasta do repositório: `python3 -m http.server 8000`), abre duas janelas do mesmo navegador:

    http://localhost:8000/palco/?ensaio&papel=comando&f=ai-2ano/o-trabalho
    http://localhost:8000/palco/?ensaio

A primeira faz de professor, a segunda de projetor. Nada passa pelo Firebase nem fica guardado.

## Quadro em branco

O botão **Quadro** abre um quadro vazio que tapa o slide em todos os ecrãs, para escrever à mão. A caneta liga-se sozinha e fica a branco, como giz.

- O que se escreve no quadro fica guardado à parte dos riscos dos slides, um quadro por aula: ao fechar, o slide volta como estava; ao reabrir, o quadro ainda tem o que lá ficou. O caixote da caneta apaga só o quadro.
- Fecha-se no mesmo botão, ou mudando de slide.
- Com o quadro aberto, a caneta ganha uma tecla (um círculo meio cheio) que troca o fundo entre escuro e claro, em todos os ecrãs. A cor da caneta acompanha: branco no escuro, azul-escuro no claro. A escolha fica para a próxima vez que abrires o quadro.
- No aparelho do professor, o «Quadro» e o «Desenhar» da barra da própria aula (teclas Q e D) fazem o mesmo que os botões do palco: antes abriam uma janela que só se via nesse aparelho.

## O que a página inicial fica a saber

A página inicial do site mostra a cada turma em que aula vai. Para isso lê duas notas que o palco deixa na base de dados, ambas públicas e sem nada de pessoal (só a pasta da aula e o nome do slide):

- `live/estado`: o que o palco está a mostrar agora. É por aqui que o botão «Aula ao vivo» se acende e diz que aula está a ser dada. Apaga-se em «Terminar a aula e sair da conta».
- `live/ultimo/<pasta>`: o último slide mostrado de cada aula. Fica guardado depois de a aula acabar e é por aqui que a página inicial marca «É aqui que vamos». Só o aparelho do professor escreve esta nota, uma vez por slide.

Para corrigir à mão a aula em que uma turma vai, usa o campo `hoje` do tema no `catalogo.js`.

## Limites conhecidos

- **Rede da escola:** o computador da sala precisa de chegar a `www.gstatic.com` e a `*.firebasedatabase.app`. Se a rede os bloquear, aparece «Sem ligação ao serviço de sincronização» e a aula funciona sem desenho ao vivo.
- **Quebras de linha:** se um navegador partir uma linha de texto noutro sítio, os riscos junto a esse texto ficam um pouco desviados.
- **Passos que mexem no slide:** um risco fica onde foi feito. Se o passo seguinte deslocar o conteúdo, o risco não o acompanha.
- **Cenas 3D** podem ficar ligeiramente menos nítidas quando o palco é esticado num ecrã grande.
- **Plano gratuito do Firebase:** não há limite de tempo de utilização. Os limites são 100 aparelhos ligados ao mesmo tempo, 1 GB guardado e 10 GB descarregados por mês. Só os riscos, os toques e as mudanças de slide passam pelo Firebase (as aulas vêm do GitHub), por isso o uso normal fica muito abaixo.

## Ficheiros

| Ficheiro | O que faz |
| --- | --- |
| `index.html`, `palco.css` | A moldura, o comando e o menu |
| `palco.js` | Lê e muda o slide da aula, publica e segue o estado, desenha e sincroniza os riscos, repete os toques dentro do slide, espelha as janelas e trata do zoom |
| `config.js` | Ligação ao projeto Firebase «esmp-lessons» e tamanhos do palco |
