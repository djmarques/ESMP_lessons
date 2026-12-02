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

Com o telemóvel deitado, os dois botões grandes de mudar de slide ficam à esquerda e as ferramentas à direita. De pé, fica tudo em baixo.

| Botão | O que faz |
| --- | --- |
| ◀ ▶ (grandes) | Passo ou slide anterior e seguinte |
| ✏️ Caneta | O dedo desenha por cima do slide |
| ✋ Mexer | O dedo toca no slide, e o que fizeres repete-se nos outros ecrãs (ver abaixo) |
| Cores, traço | Cor e espessura do risco |
| ↶ | Apaga o último risco deste slide |
| 🗑 | Apaga os riscos deste slide |
| ⋯ | Tamanho do palco, apagar os riscos de todos os slides, ecrã inteiro, terminar a aula e sair da conta |
| Aulas | Escolher outra aula |

Os riscos ficam guardados no slide onde foram feitos, até serem apagados: voltam a aparecer quando se regressa a esse slide, mesmo noutro dia.

**Terminar a aula e sair da conta** (em ⋯) acaba a sessão para todos: os outros ecrãs deixam a aula e ficam em «À espera do professor…», e o aparelho do professor volta ao menu das aulas, já sem comando. Quem abrir o palco depois disso também fica à espera, em vez de retomar a aula antiga. Fechar só a página, sem sair, deixa a aula como estava: da próxima vez o palco retoma-a.

## O que acompanha e o que não acompanha

Acompanha:

- a aula aberta, o slide, o passo, o deslocamento da página, os riscos e o tamanho do palco;
- no modo «Mexer», os toques dentro do slide: abrir e fechar um bloco, virar um cartão, escolher uma opção num questionário, carregar num botão do slide, mexer num cursor, escolher numa lista, escrever numa caixa de texto;
- as **janelas que se abrem por cima do slide** no aparelho do professor: código QR («Jogar», «Responder no telemóvel»), respostas da turma, pergunta rápida (`P`), menu «Ao vivo» (`J`), grafo de vocabulário (`G`) e o código QR das pesquisas. A janela corre só no aparelho do professor; os outros ecrãs mostram uma cópia do que lá está, que se atualiza sozinha e desaparece quando a janela é fechada. Assim não é preciso ir ao computador da sala para mostrar o código QR ou as respostas, e continua a haver um só registo na folha.

Não acompanha, de propósito:

- **Jogos ao vivo e classificação** (as janelas «Ao vivo» com a sala, os nomes de quem entrou, os cinco primeiros, o pódio). Mostram nomes de alunos, e tudo o que passa pelo palco fica, enquanto está à vista, num ramo da base de dados que qualquer pessoa na internet pode ler. Por isso continuam a ser lançados no computador da sala. Quando abres uma destas janelas no telemóvel, aparece um aviso a lembrar.
- **Jogos dentro do slide** (`.game`, modo «Só neste ecrã») e **arrastar**: rodar uma cena 3D, arrastar peças para colunas. Só passam cliques e valores.
- **As ferramentas D e Q das aulas** (desenhar, quadro): são de cada aparelho. Para desenhar para todos usa-se a caneta do palco.
- Quem abre a página a meio recebe o slide, os riscos e a janela aberta, mas não os blocos que já tinham sido abertos dentro do slide.
- A música dos jogos toca no aparelho onde a janela corre.

Um toque repetido no projetor pode não fazer som se ninguém tiver tocado nessa página antes: os navegadores só deixam uma página fazer som depois de um toque verdadeiro.

Se alguém mudar de slide no computador da sala sem ter entrado com a conta, o telemóvel não fica a saber. O projetor volta ao slide do professor assim que este muda de slide ou começa um risco.

## Porque é que há um palco de tamanho fixo

Os slides das aulas arrumam-se de maneira diferente em cada ecrã (colunas, tamanho da letra, alturas). Um círculo feito no telemóvel não cairia no mesmo sítio no projetor. No palco, a aula tem sempre a mesma largura e altura (1280 × 720 de origem) e é a moldura inteira que encolhe ou estica. Por isso o risco cai no mesmo sítio em todos os ecrãs.

Um palco mais pequeno dá letras maiores no projetor; um maior mostra mais de cada slide. Muda-se em ⋯ → «Tamanho do palco» e a lista está em `config.js`.

## Quem pode desenhar

A página é pública e o código também. Quem protege é a base de dados: as regras do Realtime Database (consola do Firebase → Realtime Database → Rules) deixam toda a gente ler o ramo `live` e só a conta Google do professor escrever nele. O endereço de email está nessas regras, não neste repositório.

Num computador que não seja teu, não entres com a conta: o projetor não precisa. Se entrares, sai no fim (⋯ → «Sair da conta»).

## Ensaiar sem internet e sem conta

Com o site servido no computador (na pasta do repositório: `python3 -m http.server 8000`), abre duas janelas do mesmo navegador:

    http://localhost:8000/palco/?ensaio&papel=comando&f=ai-2ano/o-trabalho
    http://localhost:8000/palco/?ensaio

A primeira faz de professor, a segunda de projetor. Nada passa pelo Firebase nem fica guardado.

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
| `palco.js` | Lê e muda o slide da aula, publica e segue o estado, desenha e sincroniza os riscos, repete os toques dentro do slide, espelha as janelas |
| `config.js` | Ligação ao projeto Firebase «esmp-lessons» e tamanhos do palco |
