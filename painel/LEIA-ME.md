# Página do aluno e painel do professor

Os alunos entram uma vez com o código de um cartão. A partir daí, em cada aula tocam em «Entrar na aula» e as atividades abrem-se sozinhas no telemóvel, sem código QR. A participação é calculada aqui.

- **`aluno/`** é a página do aluno: avatar, disciplinas, participação, o que rever, e a aula.
- **`painel/`** é a tua: turmas, cartões, presenças, notas.

O código QR continua a funcionar como antes, para quem não tiver cartão ou se alguma coisa falhar.

## Instalar (uma vez)

1. Na [consola do Firebase](https://console.firebase.google.com/), projeto `esmp-lessons`: **Authentication** → **Sign-in method** → **Add new provider** → **Anonymous** → ligar. É assim que os telemóveis entram sem email.
2. **Realtime Database** → **Rules**. Guarda primeiro uma cópia das regras que lá estão. Cola o conteúdo de `painel/regras.json` e troca `EMAIL_DO_PROFESSOR`, nos **dois** sítios em que aparece, pelo email da tua conta Google (o que está nas regras antigas). Se a parte `live` das regras antigas for diferente, fica com a antiga: é a do palco. Carrega em **Publish**. Não escrevas o email no ficheiro do repositório, que é público.
3. Publica o site (commit e push) e abre `painel/`. Entra com a conta Google e carrega em «Criar turmas».
4. Em cada turma, **Alunos e cartões**: cola os nomes e imprime os cartões (dez por folha A4).
5. No computador da sala, uma vez: abre uma atividade num slide, carrega em «Professor: ligar este computador aos telemóveis da turma» e escreve a chave que está no painel, em **Computador da sala**.

Ensaia com dois ou três telemóveis antes da primeira aula. Para o ensaio, usa nomes inventados.

## Numa aula

1. Os alunos abrem a página deles e tocam em «Entrar na aula». Deixam a página aberta.
2. Tu abres as atividades nos slides como sempre.
   - Perguntas de opinião, nuvens de palavras e respostas escritas abrem-se logo nos telemóveis.
   - Nos jogos com pontos escolhes: «Abrir nos telemóveis da turma» (cada um ao seu ritmo) ou «Jogar ao vivo» (todos ao mesmo tempo).
3. A janela diz para que turma foi e quantos telemóveis estão na aula. Se houver duas turmas com o mesmo tema, é escolhida a que tem mais telemóveis na aula; podes trocar na lista.

Quem não tem telemóvel responde com um colega: na página da aula, «Responder com um colega sem telemóvel». Conta para os dois.

## A nota

    nota = 20 × (80% × atividades feitas / atividades da aula + 20% × respostas certas / perguntas)

- Só entram as aulas em que o aluno esteve. Esteve quem entrou na aula ou respondeu a alguma coisa nesse dia. Para corrigir, toca no nome do aluno e depois na aula.
- Uma atividade só conta se alguém da turma tiver respondido. A mesma atividade no mesmo dia conta uma vez, e fica o melhor resultado.
- Nas atividades sem certo nem errado conta só ter feito.
- O peso muda-se em **Definições da turma**. Uma nota escrita em «Nota final» substitui a calculada, também na página do aluno.
- A página do aluno calcula com o que está na base de dados. Um aluno com conhecimentos técnicos poderia enviar um resultado falso em seu próprio nome (nunca no lugar da resposta de um colega). Usa a nota como ajuda, não como prova.

## O que fica guardado, e quem vê

Primeiro nome e inicial, turmas, avatar, dias em que esteve, atividades respondidas, certas e erradas, e as notas. Sem email, telefone ou fotografia. As respostas continuam também a ir para a folha «Avaliação contínua».

- Cada aluno só lê os seus dados. Dos colegas de turma vê o nome curto, para poder responder com eles.
- O computador da sala vê as turmas e quantos estão na aula, nunca as notas.
- Só a tua conta lê tudo. Quem garante isto são as regras da base de dados, não a página.

Um nome com notas é um dado pessoal. Fala com a direção da escola ou com o encarregado da proteção de dados antes de pôr nomes verdadeiros. A base de dados está na Bélgica; as sessões (sem nome) são tratadas nos Estados Unidos. No fim do ano, **Definições da turma** → «Apagar a turma e os alunos».

## Limites

- O plano gratuito aceita 100 ligações ao mesmo tempo. Um telemóvel com o ecrã apagado não ocupa nenhuma.
- A página tem de estar aberta: um site não consegue acordar um telemóvel bloqueado.
- Alguns iPhones apagam os dados de um site que não é aberto durante uma semana. Depois das férias pode ser preciso escrever outra vez o código do cartão. Não se perde nada.
- O Firebase aceita cerca de 100 entradas novas por hora a partir da mesma rede. Na primeira aula, com várias turmas seguidas no Wi-Fi da escola, alguém pode ter de usar os dados móveis.
- Cartão perdido: no nome do aluno, «Dar um código novo». O antigo deixa de servir.

## Ficheiros

| Ficheiro | Para quê |
|---|---|
| `aluno/index.html`, `aluno.js`, `pagina.css` | página do aluno |
| `painel/index.html`, `painel.js`, `painel.css` | painel |
| `painel/regras.json` | regras da base de dados |
| `comum/turma.js` | ligação, contas da nota, códigos |
| `comum/avisar.js` | avisa os telemóveis quando abres uma atividade |
| `comum/tema.js` | lê as aulas e perguntas de um tema (também usado na página inicial) |
| `comum/avatares/` | os oito avatares |
