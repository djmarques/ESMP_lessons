# Palco ao vivo: desenhar no telemóvel e aparecer no projetor

Esta pasta tem uma página que mostra qualquer aula dentro de um «palco» de tamanho fixo. O professor entra com a sua conta Google no telemóvel ou no tablet, muda de slide e desenha por cima; o projetor (e qualquer outro aparelho com a página aberta) acompanha.

Nenhum ficheiro das aulas foi alterado: a aula corre dentro do palco tal como está.

## Como usar

| Onde | O que abrir | Entrar com a conta? |
| --- | --- | --- |
| Computador da sala (projetor) | `https://djmarques.github.io/ESMP_lessons/palco/` | Não. Fica «À espera do professor…» e depois acompanha. |
| Telemóvel ou tablet do professor | `https://djmarques.github.io/ESMP_lessons/palco/?f=ai-2ano/o-trabalho` (a pasta da aula) | Sim: botão «Professor», no canto superior direito. |

Sem `?f=…`, o telemóvel do professor abre a página inicial dentro do palco, para escolher a aula. No projetor, a tecla `F` põe em ecrã inteiro.

O telemóvel funciona melhor deitado.

### O comando (só aparece ao professor)

| Botão | O que faz |
| --- | --- |
| ◀ ▶ | Passo ou slide anterior e seguinte |
| ✏️ Caneta | O dedo desenha por cima do slide |
| ✋ Mexer | O dedo toca no slide: deslizar, botões, cartões |
| Cores, traço | Cor e espessura do risco |
| ↶ | Apaga o último risco deste slide |
| 🗑 | Apaga os riscos deste slide |
| ⋯ | Tamanho do palco, escolher outra aula, apagar os riscos de todos os slides, ecrã inteiro, sair da conta |

Os riscos ficam guardados no slide onde foram feitos, até serem apagados: voltam a aparecer quando se regressa a esse slide, mesmo noutro dia.

## O que acompanha e o que não acompanha

Acompanha: a aula aberta, o slide, o passo, o deslocamento da página, os riscos e o tamanho do palco.

Não acompanha: o que se faz dentro de um slide no modo «Mexer» (virar um cartão, mexer num cursor, rodar uma cena 3D, responder a um questionário). Isso acontece só no aparelho em que se toca. Os jogos e os códigos QR continuam a funcionar no projetor, a partir do computador da sala.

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
- **Plano gratuito do Firebase:** 100 aparelhos ligados ao mesmo tempo.

## Ficheiros

| Ficheiro | O que faz |
| --- | --- |
| `index.html`, `palco.css` | A moldura, o comando e o menu |
| `palco.js` | Lê e muda o slide da aula, publica e segue o estado, desenha e sincroniza os riscos |
| `config.js` | Ligação ao projeto Firebase «esmp-lessons» e tamanhos do palco |
