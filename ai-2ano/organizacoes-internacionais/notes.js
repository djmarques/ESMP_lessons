/* Teacher notes, shown with the N key. One entry per slide, by its data-src; each string is one paragraph. Written by hand: edit freely. */
window.NOTES = {
"inicio": [
 "Tema-problema 7.3, a seguir a «O trabalho». Doze tempos de cerca de 50 minutos: dez aulas de matéria, uma de revisão só com jogos (aula 11) e o teste (aula 12). Não há debates: onde o manual pedia debate, há um jogo ou uma votação no telemóvel.",
 "Todas as aulas têm a mesma forma: abertura com a pergunta do dia, dois ou três capítulos animados no tabuleiro 3D, um jogo relâmpago a meio (cartas de 10 a 15 segundos), um jogo de 4 ou 5 perguntas no fim e uma revisão de verdadeiro ou falso para quem quiser estudar.",
 "Se faltar tempo, cortar por esta ordem: 1) o segundo jogo relâmpago da aula 5, «Portugal pertence?» (pode abrir a aula 6); 2) a pesquisa da aula 8; 3) o capítulo da população, na aula 10. O jogo do fundo comum (aula 1) pode passar para o início da aula 2, mas não o cortes: é ele que faz sentir porque é que os países precisam de tratados. «A nova ordem mundial» e «Como funciona a Bolsa» saíram da aula 1 a 14 de dezembro de 2026 e estão no conteúdo extra.",
 "Como funcionam as animações: cada clique (seta para a direita) é um momento. A frase do momento está ao lado da imagem ou por cima dela, em letra grande; as definições ficam num cartão azul-escuro, junto à frase. Em baixo, uma tira de ícones constrói o raciocínio, uma ideia de cada vez: a última é a que está a azul-escuro. Entre as animações 3D há esquemas a duas dimensões, com a lógica do que se acabou de ver. A seta para a esquerda recua um momento. O botão Reproduzir avança sozinho, 10 segundos por momento. O altifalante liga e desliga os sons.",
 "Para mudar um texto: procura a frase no index.html (cada momento é um <div class=\"cena\">). Para mudar o que se mexe: tabela CAPITULOS, no mundo3d.js, pelo id do diapositivo."
],
"tema": [
 "O plano segue os teus diapositivos e o manual, por esta ordem: espaço mundial e globalização (aulas 1 e 2), a crise de 2008 e o FMI (aula 3), organizações internacionais e a sua abrangência (aula 4), organizações intergovernamentais (aula 5), a ONU (aula 6), o estudo de caso da Declaração Universal e do Museu do Aljube (aula 7), as organizações não governamentais (aula 8) e os organismos da ONU (aulas 9 e 10).",
 "As «três famílias» do cartão são uma arrumação para os alunos: entre governos (intergovernamentais), a ONU (que é intergovernamental, mas merece aulas próprias) e sem governos (não governamentais)."
],
"jogo": [
 "Botão «Jogar»: abre a janela com o código QR, «Jogar neste dispositivo» (para quem está no computador ou no tablet), «Jogar ao vivo» (uma pergunta de cada vez, tu avanças, com classificação e pódio) e «Só neste ecrã» (braço no ar, sem registo). As respostas ficam na folha «Avaliação contínua», num separador com o título do diapositivo.",
 "As perguntas usam só o que foi dito na aula. Para acrescentar uma: copiar um <div class=\"gq\"> no index.html e mudar os textos; data-answer diz qual é a opção certa (a, b, c ou d)."
],
"relampago": [
 "Jogo relâmpago: cartas curtas, com as mesmas opções em todas (ou quase), 10 a 15 segundos cada. Funciona melhor em «Jogar ao vivo»: a turma responde ao mesmo tempo, vê-se a percentagem de certas e podes comentar cada carta antes de avançar.",
 "Faz-se a meio da aula, logo a seguir à matéria que testa. Se a turma estiver cansada, joga-se «Só neste ecrã», de braço no ar."
],
"var": [
 "Conteúdo extra, acrescentado a 15 de dezembro de 2026: a varíola, do que o vírus faz a uma pessoa até à campanha que a apagou do mundo. Serve de exemplo concreto para a aula 1 («Um problema de todos», onde a Organização Mundial da Saúde aparece pela primeira vez) e para a aula 9, sobre a ONU no terreno. Não faz parte das doze aulas: dá-se quando houver tempo.",
 "Plano (cerca de 25 minutos): abertura, 1 minuto; «O que a varíola fazia a uma pessoa», 7; jogo relâmpago, 3; «Dentro de uma célula», 7; «Como é que o mundo apagou uma doença?», 6; jogo final, 4. A revisão de verdadeiro ou falso fica para casa.",
 "Se o tempo apertar, corta «Dentro de uma célula» (é a parte mais exigente) e fica com o corpo e a erradicação: a ligação às organizações internacionais não se perde.",
 "Porque é que isto interessa ao tema 7.3: nenhum país conseguia acabar com a varíola sozinho, porque bastava um foco em qualquer parte do mundo para a doença voltar a entrar. É o argumento da aula 1 com um caso real, e termina com a única doença humana alguma vez erradicada."
],
"var-corpo": [
 "Oito momentos, com os dias marcados: 1) contágio por gotículas; 2) o vírus multiplica-se no revestimento da garganta, sem sintomas; 3) gânglios linfáticos do pescoço; 4) sangue, baço e medula dos ossos, ainda em silêncio; 5) dias 8 a 12, o vírus invade o sangue em força e começa a febre; 6) feridas na boca: só agora a pessoa contagia; 7) a erupção na pele; 8) pus, crostas e a mortalidade.",
 "A ideia que vale a pena fixar: durante uma semana e meia a pessoa está infetada, não sente nada e não contagia ninguém. O contágio começa com as feridas na boca, mais ou menos ao mesmo tempo que a febre. É isto que torna uma doença difícil de travar e que explica, na animação seguinte, porque é que foi preciso procurar cada doente.",
 "Pergunta para fazer no momento 4, antes de avançar: «Se a pessoa se sente bem, consegue saber que está doente?» Serve para introduzir o período de incubação.",
 "Rigor: o vírus entra pelas vias respiratórias e multiplica-se na mucosa da orofaringe; segue para os gânglios linfáticos regionais, com uma primeira passagem pelo sangue ao terceiro ou quarto dia, depois para o baço, a medula óssea e mais gânglios; a segunda passagem pelo sangue, entre o oitavo e o décimo segundo dia, coincide com a febre e leva o vírus à mucosa da boca e aos vasos da pele. O doente só se torna contagioso quando as lesões da boca e da garganta se abrem, e continua contagioso até cair a última crosta. Incubação de 7 a 19 dias (em média 10 a 14). Mortalidade de cerca de 30 por cento na forma comum, entre não vacinados. Ao contrário da varicela, as borbulhas estão todas na mesma fase ao mesmo tempo, no mesmo ponto do corpo.",
 "O que a animação simplifica: não distingue as formas da doença (comum, plana, hemorrágica), não mostra a resposta do sistema imunitário e não desenha os vasos pequenos da pele, onde o vírus se instala. Os vírus estão desenhados milhões de vezes maiores do que são, e o diapositivo di-lo.",
 "O corpo é o modelo anatómico real «Skin, Male» do Human Reference Atlas, obtido a partir do Visible Human Male, simplificado para cerca de 11 000 triângulos. Todas as figuras levam calções acrescentados por cima do modelo, que é nu.",
 "Fontes: Centros de Controlo e Prevenção de Doenças dos Estados Unidos, «Clinical Signs and Symptoms of Smallpox» e «Signs and Symptoms of Smallpox» (cdc.gov); «Assessment of Future Scientific Needs for Live Variola Virus», Institute of Medicine, 1999, capítulo 3 (nap.edu); «Smallpox» no StatPearls (ncbi.nlm.nih.gov/books/NBK470418)."
],
"var-celula": [
 "Sete momentos: 1) a partícula, com o ADN e as enzimas lá dentro; 2) entra na célula; 3) a casca abre e larga o ADN no citoplasma, não no núcleo; 4) porquê: trouxe as suas próprias enzimas; 5) a fábrica, onde o ADN é copiado; 6) a montagem das partículas novas; 7) a célula morre e liberta-as.",
 "O momento 3 é o mais interessante e o mais fácil de falhar. Vale a pena parar aí e perguntar: «Onde é que está o ADN da célula?» (no núcleo). «E o vírus vai lá buscar as máquinas?» (não). Os vírus de ADN quase todos vão; os poxvírus, não, e é por isso que se multiplicam inteiramente no citoplasma.",
 "Rigor: o virião da varíola tem forma de tijolo, com um núcleo em forma de halteres e dois corpos laterais, e mede cerca de 300 por 250 por 200 nanómetros, o que faz dele um dos maiores vírus. Traz consigo a sua ARN polimerase e outras enzimas, transcreve os primeiros genes ainda dentro do núcleo da partícula, e só depois a casca se desfaz; a replicação do ADN acontece em zonas do citoplasma a que se chama fábricas, visíveis ao microscópio. Uma célula infetada produz milhares de partículas novas.",
 "O que a animação simplifica: não separa genes precoces, intermédios e tardios, não distingue as duas formas da partícula (a madura e a envolvida) e não mostra que parte das partículas sai da célula sem a destruir. Os tamanhos não estão à escala: a célula está mil vezes maior e o vírus cem mil vezes.",
 "Fontes: «Poxvirus DNA Replication», Moss, Cold Spring Harbor Perspectives in Biology, 2013 (PMC3753712); «Assessment of Future Scientific Needs for Live Variola Virus», Institute of Medicine, 1999, capítulo 2 (nap.edu); ViralZone, ciclo de replicação dos poxvírus (viralzone.expasy.org)."
],
"var-erradicacao": [
 "Sete momentos no tabuleiro do mundo: 1) 1796, Jenner e a doença das vacas; 2) 1967, a doença ainda comum em 31 países; 3) o programa intensivo da Organização Mundial da Saúde, a partir de Genebra; 4) as duas ferramentas (vacina seca e agulha de duas pontas); 5) a vacinação em anel; 6) as Américas e a Ásia ficam livres; 7) o último caso, na Somália, e a declaração de 1980.",
 "A pergunta que liga isto ao tema: no momento 5, antes de avançar, «porque é que não bastava cada país vacinar a sua gente?» Resposta: porque bastava um foco em qualquer parte do mundo para a doença voltar a entrar. Foi preciso uma organização com um plano único para todos os países, vacinas pagas em conjunto e equipas que atravessavam fronteiras.",
 "Rigor: Jenner mostrou em 1796 que a varíola das vacas protegia contra a varíola humana, e daí vem a palavra vacina (de vacca). A Organização Mundial da Saúde aprovou um programa de erradicação em 1959 e o Programa Intensivo arrancou a 1 de janeiro de 1967, altura em que havia 10 a 15 milhões de doentes por ano em 31 países. A agulha de duas pontas foi criada em 1961 e gastava um quarto da vacina usada nos métodos anteriores. A estratégia decisiva, a partir de 1968, foi a procura de casos seguida de vacinação em anel de todos os contactos. O último caso natural foi a 26 de outubro de 1977, na Somália; a Comissão Global certificou a erradicação em dezembro de 1979 e a 33.ª Assembleia Mundial da Saúde declarou-a a 8 de maio de 1980 (resolução WHA33.4).",
 "A confirmar / a dizer à turma: o mapa pinta a vermelho as regiões onde a doença era comum em 1967, e não a lista certificada dos 31 países, que não está no mapa país a país. O número 31 é o da Organização Mundial da Saúde; as regiões são uma aproximação feita para o diapositivo.",
 "Ligação ao resto do tema: esta animação pode substituir, ou acompanhar, o momento da aula 1 em que se fala da varíola, e serve de exemplo para a aula 9 («A ONU no terreno»).",
 "Fontes: Organização Mundial da Saúde, páginas «Smallpox» e «Smallpox vaccines» (who.int) e «Commemorating Smallpox Eradication» (8 de maio de 2020); «Smallpox and its Eradication», Fenner e outros, Organização Mundial da Saúde, 1988, capítulos 10, 11, 28 e 31."
],
"a1": [
 "Aula refeita a 14 de dezembro de 2026: parte do princípio de que a turma não conhece nenhuma organização internacional e fica-se por quatro ideias, pela ordem em que uma pede a outra: 1) um governo só manda até à sua fronteira (Estado soberano); 2) há problemas que atravessam fronteiras; 3) os países resolvem-nos cooperando e escrevendo as regras num tratado; 4) quando o problema é de muitos países e não acaba, criam uma organização internacional. No fim, cinco organizações concretas servem de mapa para o resto do tema.",
 "Plano (cerca de 50 minutos): abertura, 1 minuto; votação no telemóvel, 3; «Até onde manda um governo?», 7; jogo «Quem manda aqui?», 3; «Um problema de todos», 8; jogo «É uma organização internacional?», 3; «Cinco problemas, cinco organizações», 7; o mapa do tema, 3; jogo do fundo comum, 10; jogo final, 5.",
 "Se o tempo apertar: quando chegares ao diapositivo «O mapa do tema» com menos de 15 minutos, salta o fundo comum e vai direto ao jogo final; o fundo comum abre então a aula 2 (10 minutos). Nenhuma pergunta do jogo final depende dele.",
 "O que saiu desta aula (nuvem de palavras «Que organizações conheces?», «A nova ordem mundial» e «Como funciona a Bolsa») não foi apagado: está no fim do índice, no grupo «Conteúdo extra». A globalização e as multinacionais voltam na aula 2; a ideia de ação e de Bolsa está em «2008 · O que é uma ação?», no conteúdo extra sobre a crise de 2008."
],
"a1-rio": [
 "Votação sem resposta certa no telemóvel (3 minutos). Serve para a turma se comprometer com uma resposta antes da animação. Não corrijas: diz só que a animação seguinte responde.",
 "A resposta que a animação dá: só o governo de Espanha manda numa fábrica que está em Espanha. Portugal não a pode fechar; pode negociar com Espanha. É daí que nasce o tratado.",
 "Quem não tiver telemóvel responde de braço no ar. As respostas ficam na folha «Avaliação contínua», no separador «AI 11.º · Quem manda parar a fábrica?»."
],
"a1-fronteira": [
 "Sete momentos. 1) Portugal: território, população e governo. 2) A fronteira e o conceito de Estado soberano. 3) O Tejo nasce em Espanha e chega a Lisboa. 4) Uma fábrica espanhola suja o rio (exemplo inventado, e o diapositivo diz que é). 5) Portugal não pode fechar a fábrica. 6) Os dois governos sentam-se à mesa: cooperação. 7) O acordo fica escrito: tratado.",
 "Pergunta para fazer no momento 5, antes de avançar: «Então o que pode Portugal fazer?» Deixa aparecer ideias (queixar-se, pagar, ameaçar) e só depois mostra a mesa.",
 "Rigor: o caso da fábrica é inventado para se perceber a ideia; o tratado é real. A Convenção sobre Cooperação para a Proteção e o Aproveitamento Sustentável das Águas das Bacias Hidrográficas Luso-Espanholas foi assinada em Albufeira a 30 de novembro de 1998 e está em vigor desde 17 de janeiro de 2000. Cobre os rios Minho, Lima, Douro, Tejo e Guadiana e fixa, entre outras coisas, a quantidade mínima de água que Espanha tem de deixar passar para Portugal. O traçado do Tejo no mapa é simplificado (nasce na serra de Albarracín).",
 "A definição de Estado soberano é a mesma da aula 4 («Estado que governa o seu território sem obedecer a nenhum outro»), com uma frase a mais sobre as fronteiras. A de tratado também é a da aula 4.",
 "Fontes: Resolução da Assembleia da República n.º 66/99 (Diário da República); Agência Portuguesa do Ambiente, nota dos 25 anos da Convenção (2023)."
],
"a1-doenca": [
 "Sete momentos. 1) Pessoas a atravessar fronteiras todos os dias. 2) 2020: a covid-19 espalha-se pelo mundo; conceito de pandemia. 3) Um governo sozinho não chega. 4) A Organização Mundial da Saúde, criada por tratado em 1948, com sede em Genebra. 5) O que faz: junta informação, avisa, organiza vacinação. 6) A prova: a varíola. 7) O nome disto: organização internacional (definição do manual) e os três ingredientes.",
 "É o exemplo que a turma viveu: pergunta-lhes do que se lembram de 2020 (escola em casa, máscaras) antes do momento 2. No momento 7 aparecem os três ingredientes, um a um: países, tratado e sede. Antes de avançar, pergunta à turma quais são, no caso da Organização Mundial da Saúde.",
 "Rigor: os primeiros casos foram comunicados em Wuhan no fim de dezembro de 2019 e a Organização Mundial da Saúde declarou a pandemia a 11 de março de 2020. A organização existe desde 7 de abril de 1948, data em que o seu tratado fundador (a Constituição) entrou em vigor. O último caso natural de varíola foi em 1977, na Somália; a erradicação foi declarada a 8 de maio de 1980. A estimativa de cerca de 300 milhões de mortes no século XX é da própria organização.",
 "A confirmar antes da aula: no mapa, os Estados Unidos e a Argentina estão a cinzento porque saíram da organização em 2026 (22 de janeiro e 17 de março). Se alguém perguntar, é um bom exemplo de que a associação é voluntária. Se a situação mudar, tira «US» e «AR» da linha do capítulo «doenca», em mundo3d.js.",
 "O conceito de globalização não é dado aqui com esse nome (fica para a aula 2 e para o conteúdo extra): o primeiro momento mostra só a ideia."
],
"a1-circuito": [
 "Esquema da animação anterior: para que serve uma organização, passo a passo. Cinco momentos: um país deteta a doença; informa a Organização Mundial da Saúde; ela avisa todos; organiza a vacinação; todos se preparam a tempo.",
 "Pergunta antes do segundo clique: «E se esse país não contasse a ninguém?» A resposta liga à ideia de tratado: os países comprometeram-se a informar.",
 "Rigor: essa obrigação existe mesmo. Está no Regulamento Sanitário Internacional, que manda comunicar à organização, em 24 horas, os acontecimentos que possam ser uma emergência internacional. O esquema simplifica: a organização coordena e aconselha, mas quem vacina são os países, muitas vezes com a UNICEF e outros parceiros."
],
"a1-cinco": [
 "Cinco momentos, um por organização, sempre com a mesma forma: primeiro o problema, depois quem trata dele. ONU (guerra), Organização Mundial da Saúde (doenças), União Europeia (vizinhos separados), NATO (ser atacado), FIFA (as regras do futebol).",
 "Antes de cada clique, pergunta: «Para este problema, o que é que os países precisavam de combinar?» O objetivo não é decorar as cinco: é perceber que cada organização responde a um problema, e ficar com um mapa para as aulas seguintes (a ONU é a aula 6; a União Europeia e a NATO voltam na aula 5; as organizações sem governos são a aula 8).",
 "Rigor: ONU, 193 Estados-membros; Portugal entrou a 14 de dezembro de 1955. União Europeia, 27 países; Portugal entrou a 1 de janeiro de 1986. NATO, 32 países; Portugal é um dos 12 fundadores (4 de abril de 1949); em Portugal usa-se a sigla inglesa NATO, e em português também existe OTAN. FIFA: fundada em 1904, sede em Zurique, 211 federações (mais do que os países da ONU, porque há federações de territórios, como a Escócia).",
 "A FIFA não cabe na definição do manual (associação de Estados criada por tratado): os membros são federações de futebol, não governos. Está aqui por ser a organização que todos conhecem e para abrir a porta às organizações não governamentais da aula 8. O aviso no diapositivo diz isso mesmo."
],
"a1-mapa": [
 "O resumo da aula num só ecrã, para fotografar. Quatro cliques constroem a cadeia (problema, cooperação, tratado, organização internacional); o quinto mostra as cinco organizações, cada uma debaixo do seu problema; o sexto lembra que Portugal está em todas.",
 "Antes do quinto clique, pede que olhem para ti e não para o ecrã, e pergunta que organização trata de cada problema. É o treino para o jogo final."
],
"a1-conheces": [
 "Conteúdo extra desde 14 de dezembro de 2026 (abria a aula 1). Pode servir na aula de revisão: nessa altura a turma já conhece várias organizações.",
 "Aquecimento. O código QR e a nuvem aparecem no próprio diapositivo (o código só aparece com o site publicado no GitHub Pages). Costumam aparecer a ONU, a NATO, a União Europeia, a FIFA, a UNICEF, a Organização Mundial da Saúde, a Cruz Vermelha.",
 "Não corrigir nada nesta altura. Se aparecerem a FIFA ou o Comité Olímpico, aproveitar: o manual diz que há organizações internacionais com objetivos desportivos. Se aparecerem empresas (Google, Amazon), guardar para o capítulo seguinte: são multinacionais, não organizações internacionais."
],
"a1-ordem": [
 "Conteúdo extra desde 14 de dezembro de 2026 (era o primeiro capítulo da aula 1).",
 "Segue o texto «Espaço mundial, um cenário de relações complexas» do manual: a globalização da economia originou uma nova ordem mundial; os mercados e o sistema financeiro passaram para o controlo de grandes empresas e consórcios internacionais; os Estados ficaram «esvaziados de poder de intervenção e capacidade de resposta»; a cooperação surge como resposta ao isolamento.",
 "As duas definições são as do manual, abreviadas. A de organização internacional completa: «associação voluntária de sujeitos de direito internacional, instituída por tratado ou por ato não convencional, destinada a reger o comportamento dos Estados soberanos e outros atores do sistema internacional».",
 "A empresa do mapa é inventada (sede nos Estados Unidos). No terceiro momento, o governo fica do seu lado da cancela e a fábrica e o dinheiro passam para o outro: é a ideia do manual, um governo que só manda no seu território. O quarto momento não nomeia nenhuma crise em particular; exemplos que a turma conhece: a crise financeira de 2008, a pandemia de 2020, as alterações climáticas.",
 "Ligação ao 12.º ano: quem tem irmãos ou colegas no 12.º pode ter ouvido falar da viagem do telemóvel e do estreito de Ormuz (tema 7.1)."
],
"a1-bolsa": [
 "Conteúdo extra desde 14 de dezembro de 2026 (era o segundo capítulo da aula 1).",
 "Vem da tua nota no PowerPoint: «mencionar o funcionamento da bolsa de valores no contexto da globalização». É o capítulo da Bolsa do tema 7.1 do 12.º ano, com um final novo: as Bolsas estão ligadas e o dinheiro circula sem fronteiras.",
 "O exemplo dos preços (14 € e 39 €) é inventado. Serve para mostrar que se pode ganhar dinheiro com a diferença de preço, sem produzir nada, e que quem compra ações fica dono de uma parte da empresa, esteja ela onde estiver.",
 "É o primeiro corte se a aula estiver atrasada: saltar diretamente para o jogo do fundo comum."
],
"a1-fundo": [
 "Jogo de turma novo (botão «Jogar com a turma toda», ou tecla J → «O fundo comum»). Precisa do site publicado e dos telemóveis; quem não tem telemóvel joga com um colega.",
 "Regras: cada telemóvel é um país com 10 moedas; em 15 segundos decide, em segredo, pôr 0, 5 ou 10 no fundo comum; o fundo duplica e é dividido por todos, tenham dado ou não. No fim de cada ronda, o ecrã mostra quantos escolheram cada opção, o fundo, a parte de cada um e com quanto ficou cada grupo. Não aparecem nomes.",
 "Como jogar: duas rondas «Sem regras» (na segunda, quem deu tudo na primeira costuma dar menos: vale a pena perguntar porquê) e uma ronda «Com tratado» (todos se comprometem a dar as 10 moedas; quem der menos paga uma multa de 12, e por isso deixa de compensar ficar de fora). A tabela das rondas fica no ecrã para comparar.",
 "As contas dos três cartões: se ninguém der nada, cada um fica com as suas 10. Se todos derem tudo, o fundo é 10 × número de alunos, duplica, e cada um recebe 20. Se só um não der nada, numa turma de 20, fica com 10 + 19 = 29 e os outros com 19.",
 "O que o jogo mostra: cooperar é o melhor para o grupo, mas cada um tem a tentação de deixar os outros pagar. É o problema que os tratados resolvem: regras iguais para todos e alguém que verifique. O jogo mostra o mecanismo; não é uma experiência, e o resultado da turma pode ser diferente do esperado (se todos cooperarem logo à primeira, tanto melhor: perguntar o que os fez confiar)."
],
"a3-c08-extra": [
 "Abre o bloco de conteúdo extra com as oito animações da CLC 6 que saíram do caminho principal a 21 de dezembro de 2026, e o jogo de seis perguntas. A ordem é a da CLC 6; a nona animação, «A bolha rebenta», ficou na aula 3."
],
"a2": [
 "Plano (cerca de 45 minutos): estimativa no telemóvel, 4 minutos; vários centros de poder, 8; do G7 ao G20, 8; jogo relâmpago, 5; jogo final, 7. Dada a 21 de dezembro de 2026. Até esse dia esta aula tinha também a crise de 2008, que passou a ser a aula 3; as aulas seguintes subiram um número.",
 "Se for preciso encurtar, a estimativa pode sair, porque o capítulo do G7 dá os mesmos números.",
 "Corresponde ao texto «Globalização e a nova ordem mundial» e às figuras 1 e 2 do manual (países do G7 e do G20)."
],
"a2-estimar": [
 "Duas estimativas com cursor; o histograma da turma aparece ao lado do código QR. Só depois de todos responderem, avançar para o slide seguinte, que mostra as barras certas: cerca de 10% da população mundial e cerca de 45% do produto interno bruto (números do manual).",
 "Os quadros do manual com o produto interno bruto de cada país do G7 têm as unidades erradas («mil milhões de dólares» onde deviam estar biliões): não foram usados."
],
"a2-multipolar": [
 "É o parágrafo do manual sobre o espaço económico multipolar: tríade Estados Unidos, União Europeia e Japão; China; países emergentes (Índia, Filipinas, Vietname); potências regionais (Rússia, Austrália, África do Sul); espaços periféricos (a maioria dos países da África subsariana, da Ásia e da América Latina).",
 "O manual só diz que os espaços periféricos «são dependentes dos espaços centrais». O cartão acrescenta «têm menos riqueza e menos peso nas decisões», para os alunos perceberem em que consiste a dependência. No mapa, os países a cinzento são uma ilustração da ideia, não uma classificação oficial.",
 "A caixa do manual «Os países mais poderosos · ONU, 2020» não foi usada: essa lista é de uma revista norte-americana (U.S. News & World Report), não da ONU."
],
"a3-c08-abertura": [
 "Os nove diapositivos da crise de 2008 são os da CLC 6 (aula 3), quase sem mudanças: a mesma animação (crise2008.js) e as mesmas legendas. Mudaram duas frases que remetiam para as aulas de CLC sobre o preço das casas (na «ação» e no fim da «bolha») e a pergunta final, que agora leva ao mapa «Como é que a crise chegou a Portugal?».",
 "Os dois botões abrem os excertos do filme no YouTube (precisa de internet). Na aula 3 fica só «A bolha rebenta»; as outras oito animações estão no conteúdo extra. As duas últimas caixas da faixa, «O mundo» e «Portugal», são o resto da aula.",
 "Fonte dos preços: índice S&P/Case-Shiller nacional: mais 105% de 2000 ao máximo de 2006; menos 33,8% do 2.º trimestre de 2006 ao fim de 2011."
],
"a3-c08-acao": [
 "Seis passos. A altura dos cubos é o preço: sobem com boas notícias (130 €) e descem com más (70 €). Se a Bolsa foi dada na aula 1, lembrar: é o mesmo mecanismo, visto de perto. Se foi cortada, este diapositivo substitui-a. Números inventados (padaria de 10 000 €, 100 ações de 100 €)."
],
"a3-c08-longo": [
 "Gráfico: à esquerda o preço ao longo do tempo; à direita o que ganha ou perde cada posição. Passos 1 e 2: posição longa (sobe para 150 €: +50 €; desce para 60 €: −40 €). Passos 3 e 4: posição curta (o contrário). Passo 5: barra para a turma experimentar.",
 "Pergunta-chave: na posição longa, o pior é perder os 100 € (o preço não desce abaixo de zero); na curta, a perda não tem limite, porque o preço pode subir sempre mais. O diapositivo seguinte mostra como se vende uma ação que não se tem."
],
"a3-c08-short": [
 "Oito passos; é o coração do título do filme (short = posição curta). Sequência: pedir emprestado → vender → esperar → comprar de novo → devolver. Insistir: a Ana nunca foi dona da ação; ganhou a diferença entre o preço a que vendeu (100 €) e o preço a que recomprou (60 €). Passo 6: o caso que corre mal (150 €). Na realidade, o empréstimo de ações faz-se através de um corretor e paga-se uma taxa."
],
"a3-c08-obrigacao": [
 "Oito passos. Ideias: (1) uma obrigação é um empréstimo em papel; (2) o juro é o preço do dinheiro; (3) o papel pode ser vendido: é isto «vender dívida»; (4) mais risco, mais juro. Os passos 5 e 6 comparam duas padarias (3% e 12%): a que paga mais é a que fecha. Guardar esta ideia: volta nas fatias e, na aula 3, nos juros que Portugal pagava em 2011. Números inventados."
],
"a3-c08-hipotecaria": [
 "Sete passos. Ponto essencial (passo 5): quando o banco vende o pacote, deixa de ter interesse em saber se a família consegue pagar, porque ganha uma comissão por cada empréstimo. Passo 3: o pacote é vendido a investidores de todo o mundo; é por aqui que a crise vai atravessar o oceano (aula 3, «Como é que a crise chegou a Portugal?»). No filme: a cena da Margot Robbie na banheira explica as obrigações hipotecárias e o crédito de alto risco (subprime)."
],
"a3-c08-tranches": [
 "Sete passos. Modelo ilustrativo: fatias de 70% (AAA), 20% (BBB) e 10% (sem nota); juros de 4%, 8% e 15%. O dinheiro entra por cima: as perdas comem de baixo para cima. Com a barra (passo 5): até 2 em 20 só perde a fatia de baixo; até 6 em 20 perde também a BBB; a AAA só perde a partir de 7 em 20 (35%).",
 "Simplificação: na realidade, quando uma família não paga, o banco vende a casa e recupera uma parte; aqui cada família que falha é dinheiro que falta. No filme: a torre de Jenga do Jared Vennett (Ryan Gosling)."
],
"a3-c08-cdo": [
 "Sete passos. As fatias BBB de muitos pacotes juntam-se num pacote novo (CDO), que é outra vez cortado em fatias; a de cima recebe AAA porque se supõe que as fatias não falham todas ao mesmo tempo. Mas falham: são todas hipotecas de risco do mesmo país.",
 "Com a barra: com 4 em 20 (20%), a AAA do pacote recebe 100%, a «AAA» do CDO 71% e a do CDO de CDO 0%; com 6 em 20 (30%), a «AAA» do CDO fica a zero e a AAA verdadeira continua inteira. No filme: o cozinheiro Anthony Bourdain compara o CDO a uma caldeirada feita com o peixe que não se vendeu."
],
"a3-c08-apostas": [
 "Sete passos. O investidor do filme é Michael Burry: como não se pode vender casas a descoberto, compra aos bancos um seguro contra o incumprimento das obrigações hipotecárias (credit default swap). Paga prémios todos os meses e recebe muito se elas falharem. Depois, o CDO sintético: apostas sobre essa aposta.",
 "No filme: a cena da mesa de blackjack com Selena Gomez e o economista Richard Thaler; um gestor de CDO diz a Mark Baum que estas apostas valem 20 vezes mais do que as hipotecas (número do filme, não uma estatística oficial)."
],
"a3-c08-bolha": [
 "Nove passos; junta tudo e volta à lei da procura e da oferta. A altura das casas é o preço (ano 2000 = 100; cerca de 205 em meados de 2006; cerca de 136 no início de 2012: índice S&P/Case-Shiller nacional; o valor de 2004 é aproximado). O «6 em 20» das casas é ilustrativo.",
 "Factos: os preços atingem o máximo em meados de 2006 (FDIC); em abril de 2007 vai à falência a New Century, grande banco de crédito de alto risco (Federal Reserve History); 15 de setembro de 2008: falência do Lehman Brothers.",
 "A pergunta final (como é que a crise chegou a Portugal?) é a ponte para o mapa seguinte, «Como é que a crise chegou a Portugal?». Deixar a turma arriscar uma resposta antes do jogo: os pacotes de hipotecas tinham sido vendidos a bancos de todo o mundo."
],
"a3-c08-jogo": [
 "4 minutos. As mesmas seis perguntas da CLC 6, com 20 segundos cada (como os outros jogos deste tema, em vez de 25). Está no conteúdo extra desde 21 de dezembro de 2026, com as animações a que se refere.",
 "Na CLC 6 havia, no fim, uma pergunta de escrita no telemóvel; aqui não há (este tema não tem atividades de escrita)."
],
"a3": [
 "Aula nova (21 de dezembro de 2026): a crise de 2008 e o que as organizações internacionais fizeram, numa só aula. Uma história com um protagonista, Portugal, e quatro conceitos: bolha, recessão, FMI e troika. Plano (cerca de 50 minutos): o que aconteceu, 4 minutos; a bolha rebenta, 9; como a crise chegou a Portugal, 5; como funciona o FMI, 8; Portugal e a troika, 8; para levar, 3; a Bolsa (jogo de turma), 12.",
 "O fio lógico, para dizeres em voz alta entre diapositivos: as casas sobem e os bancos emprestam a toda a gente → a bolha rebenta e os bancos caem → os Estados endividam-se e a alguns já ninguém empresta → quem empresta a um país a quem ninguém empresta? → o FMI, que é um fundo comum dos países → e quando foi Portugal? → a troika.",
 "Se faltar tempo: o jogo abre a aula seguinte, ou joga-se a versão num só ecrã («A Bolsa: jogar sozinho»), que é mais rápida. As outras oito animações que vieram da CLC 6 (ação, longo ou curto, venda a descoberto, obrigação, hipotecas em pacote, fatias, CDO, apostas) e o jogo de seis perguntas não foram apagados: estão no fim do índice, em «Conteúdo extra · A crise de 2008 por dentro»."
],
"a3-contagio": [
 "Quatro momentos: a falência do Lehman Brothers; a crise atravessa o oceano; a recessão mundial de 2009; os Estados endividam-se e a três deles já quase ninguém empresta. Um só conceito: recessão. A última nota faz a pergunta do diapositivo seguinte.",
 "Factos e fontes. Lehman Brothers: falência a 15 de setembro de 2008. Recessão: «a recessão mais profunda desde a Segunda Guerra Mundial» (FMI, relatório anual de 2009). A Grécia pediu ajuda em abril e maio de 2010, a Irlanda em novembro de 2010 e Portugal em abril de 2011.",
 "Cuidado com a simplificação: a crise portuguesa não foi só consequência de 2008. Portugal crescia pouco desde 2000 e tinha dívida e défice altos; a crise de 2008 e depois a crise das dívidas na zona euro fizeram subir os juros a que o Estado conseguia pedir emprestado. Quem empresta a quem está em dificuldades exige um juro mais alto (é a ideia do diapositivo «O que é uma obrigação?», no conteúdo extra)."
],
"a3-fmi": [
 "Seis momentos, um mecanismo: 1) o FMI nasce em 1944; 2) é um fundo comum, para onde todos os países põem dinheiro; 3) um país em crise, a Islândia em 2008; 4) o FMI empresta aos poucos e com condições; 5) o país recupera e devolve; 6) em 2009, o G20 triplica o dinheiro do fundo. Um só conceito: FMI. O fundo é um cofre de vidro: o nível das moedas sobe quando os países contribuem ou devolvem e desce quando o FMI empresta. A altura é ilustrativa.",
 "A ponte para a aula 1 é o jogo do fundo comum: lá, cada um punha moedas num fundo que servia todos. Perguntar antes do segundo clique: «o que acontecia no jogo quando alguém não punha nada?». No FMI, a parte de cada país chama-se quota e depende do tamanho da economia; quem põe mais tem mais votos (a palavra «quota» não está no diapositivo, para não juntar mais um conceito).",
 "Factos e fontes. O FMI foi concebido em julho de 1944, na conferência de Bretton Woods, com 44 países; tem 191 membros e as quotas são a sua principal fonte de dinheiro (FMI, «IMF at a Glance»). Islândia: acordo aprovado a 19 de novembro de 2008, cerca de 2,1 mil milhões de dólares, com 827 milhões logo disponíveis e o resto em oito parcelas, depois de avaliações de três em três meses (FMI, comunicado n.º 08/296); a 9 de outubro de 2015, a Islândia pagou antes do prazo tudo o que ainda devia ao FMI (comunicado n.º 15/469).",
 "G20: os líderes reuniram-se pela primeira vez em Washington, a 14 e 15 de novembro de 2008; na cimeira de Londres, a 2 de abril de 2009, decidiram triplicar os recursos do FMI, de 250 para 750 mil milhões de dólares (comunicado da cimeira). No último momento, a mesa do G20 está ao lado do fundo, que fica cheio. O G20 já é conhecido da aula 2."
],
"a3-troika": [
 "Seis momentos: o pedido de ajuda; o empréstimo; a troika; as condições; o custo; o fim do programa. Um conceito: troika. A palavra «austeridade» aparece numa nota, sem cartão de conceito.",
 "Factos e fontes. O primeiro-ministro anunciou o pedido de ajuda a 6 de abril de 2011 (o pedido formal é de 7 de abril). Programa de 2011 a meados de 2014, com 78 mil milhões de euros: cerca de 26 mil milhões do Mecanismo Europeu de Estabilização Financeira (União Europeia), 26 mil milhões do Fundo Europeu de Estabilidade Financeira (zona euro) e cerca de 26 mil milhões do FMI (Comissão Europeia, «Financial assistance to Portugal»). O dinheiro chegava em parcelas, depois de cada avaliação trimestral da troika; houve doze.",
 "As condições estão no memorando de maio de 2011: subida de impostos (IVA, IRS, IMI), congelamento e cortes de salários e pensões do Estado, venda das participações do Estado na EDP e na REN, e mais tarde a concessão da ANA. Desemprego: 16,3% em 2013 (INE, Estatísticas do Emprego, 4.º trimestre de 2013). Emigração: cerca de 120 mil saídas em 2013, o máximo do século (Observatório da Emigração). A economia encolheu em 2011, 2012 e 2013.",
 "O programa terminou em maio de 2014. Portugal acabou de pagar ao FMI a 10 de dezembro de 2018, antes do prazo (Ministério das Finanças); os empréstimos europeus têm prazos muito mais longos e ainda estão a ser pagos.",
 "Rigor e equilíbrio: há quem defenda que, sem o empréstimo, o Estado deixava de conseguir pagar salários e pensões, e há quem defenda que a austeridade agravou a recessão e o desemprego. O diapositivo mostra as duas coisas (o dinheiro que chegou e o que custou) e não toma partido. Muitos alunos têm histórias de família destes anos (pais desempregados, familiares emigrados): vale a pena perguntar."
],
"a3-juros": [
 "O círculo da dívida: o Estado precisa de dinheiro, quem empresta tem medo, pede juros mais altos, o Estado fica a dever mais. O último clique mostra por onde se sai: alguém que empreste a juros mais baixos.",
 "Se a turma não souber o que é um juro: é o preço de usar dinheiro de outra pessoa. Exemplo rápido: pedir 100 € e devolver 107 €.",
 "Rigor: é um modelo simplificado, que mostra o sentido e não valores. Os juros não foram o único problema: Portugal crescia pouco e tinha contas públicas desequilibradas antes da crise. E o empréstimo quebra o círculo, mas não apaga a dívida: tem de ser pago, e veio com condições."
],
"a3-levar": [
 "O resumo da aula numa cadeia de quatro passos e três cartões. O que interessa ao tema 7.3 é a diferença entre os três: o G20 é um fórum (não tem sede nem tratado; aula 2), o FMI é uma organização intergovernamental (os membros são Estados) e a troika não é uma organização: são três instituições a trabalhar juntas num programa.",
 "A frase final é a ideia para levar: cooperar tem vantagens e tem um preço. Liga à aula 1 (o tratado obriga) e prepara a aula 4 (o que um Estado aceita quando entra numa organização)."
],
"a3-bolsa": [
 "Jogo de turma novo (21 de dezembro de 2026), o mesmo do 12.º ano. Aqui fecha a aula 3, para a turma reconhecer no jogo as organizações que acabou de ver: o G20 e o FMI aparecem na pista da ronda 5, a troika na notícia da ronda 6.",
 "Como se joga: botão «Jogar com a turma toda» (ou tecla J → «A Bolsa: de 2006 a 2011»). Precisa do site publicado e dos telemóveis; quem não tem telemóvel joga com um colega, no mesmo aparelho. Cada telemóvel recebe 1000 € e há seis rondas. Em cada ronda: o ecrã da sala mostra a pista («o que se ouve dizer»), a Bolsa abre 40 segundos, cada um mexe na carteira (cada toque em + ou − vale 100 €; o que não se investe fica em dinheiro livre) e, quando fecha, aparecem a notícia, o gráfico, onde estava o dinheiro da turma e os cinco primeiros. «Fechar a ronda já» serve para quando todos já mexeram. No fim, o pódio, e o valor final de cada um fica na folha «Avaliação contínua», no separador «A Bolsa: de 2006 a 2011».",
 "Os cinco sítios para pôr o dinheiro: banco americano (cheio de pacotes de hipotecas), fábrica chinesa (vive de exportar), banco português (empresta ao Estado), ouro (o refúgio de quem tem medo) e a «aposta contra as casas» (o seguro do diapositivo «Apostas sobre apostas»: custa um prémio e só paga se as hipotecas falharem). As seis rondas: 2006, a festa continua; 2007, as primeiras falhas; setembro de 2008, o Lehman Brothers; 2009, o comércio mundial encolhe; 2009 e 2010, o G20 e o FMI; 2011, Portugal pede ajuda.",
 "Rigor: é um modelo para a aula, não uma reconstituição. Os ativos são inventados e as percentagens são números redondos que seguem o sentido do que aconteceu a ativos parecidos: as ações dos bancos americanos caíram a pique em 2008 e recuperaram em parte; os exportadores sofreram em 2009, quando o comércio mundial caiu cerca de 12 % (Organização Mundial do Comércio); as ações dos bancos portugueses caíram mais com a crise das dívidas, de 2010 a 2012, do que com as hipotecas; o ouro subiu durante todo o período; os seguros contra o incumprimento das hipotecas custaram dinheiro até 2007 e renderam fortunas em 2008 (é a história do filme). Convém dizê-lo à turma: na vida real ninguém sabia a ronda seguinte.",
 "Depois do pódio, a frase no ecrã diz com quanto ficava quem pusesse tudo num só sítio em 2006 e não mexesse mais: ouro 2200 €, fábrica chinesa 1085 €, dinheiro livre 1000 €, aposta contra as casas 896 €, banco americano 572 €, banco português 283 €. Perguntas para a conversa: «quem perdeu mais na ronda 3, e onde tinha o dinheiro?»; «porque é que o banco português cai na ronda 6, se a crise começou nos Estados Unidos?»; «a aposta contra as casas rendeu muito em 2008 e depois perdeu quase tudo: porquê?» (um seguro só vale enquanto o perigo existe).",
 "Para mudar uma pista, uma notícia ou uma percentagem: tabela RONDAS, na secção 9 de comum/jogos.js (o jogo é o mesmo nos dois sites, 11.º e 12.º). Se a ligação falhar, o diapositivo seguinte tem o mesmo jogo num só aparelho: a turma decide em conjunto e tu carregas.",
 "A frase do segundo clique liga o jogo à aula: perguntar «em que ronda é que as bolsas voltam a subir, e quem se tinha reunido antes?» (o G20, em Londres, em abril de 2009) e «quem emprestou dinheiro a Portugal em 2011, e quem veio ver se Portugal cumpria?»."
],
"a3-bolsa-sozinho": [
 "O mesmo jogo, sem sala nem código QR: funciona no computador da sala (a turma decide em conjunto, de braço no ar, e tu carregas nos botões) e no telemóvel de cada aluno, em casa. Não fica registado na folha.",
 "«Fechar a ronda» mostra a notícia e o que aconteceu a cada ativo; «Ronda seguinte» avança. No fim compara-se o resultado com o de quem não mexesse no dinheiro."
],
"a2-g7g20": [
 "G7: fórum informal surgido em 1975; Canadá, França, Alemanha, Itália, Japão, Reino Unido e Estados Unidos. G8 entre 1998 e 2014; a Rússia foi suspensa por ter anexado a Crimeia. Cerca de 10% da população mundial e 45% do produto interno bruto (manual).",
 "G20: criado em 1999. O manual diz «as 19 maiores economias do mundo mais a União Europeia». Acrescentei a União Africana, membro permanente desde a cimeira de Nova Deli, em setembro de 2023 (fontes: g20.org e au.int). Os 85% da riqueza mundial são da página oficial do G20.",
 "«Fórum» não está definido no manual; a definição do cartão é a corrente. O que importa: nem o G7 nem o G20 aprovam leis nem têm sede.",
 "Quarto momento: a nota «em 1999, só ministros das Finanças» prepara a aula 3 («Quem empresta a um país a quem ninguém empresta?»). O G20 nasceu em 1999 como encontro de ministros das Finanças e governadores dos bancos centrais; os chefes de Estado e de governo só se juntaram a partir de novembro de 2008, por causa da crise."
],
"a2-clubes": [
 "Três círculos, uns dentro dos outros: os 193 países da ONU, o G20 e, dentro dele, o G7. Cada clique acrescenta um círculo; o último põe a diferença em palavras.",
 "Pergunta: «Quem fica de fora dos dois círculos de dentro?» A maior parte dos países do mundo, que mesmo assim sente as decisões.",
 "Rigor: o tamanho dos círculos não está à escala. O G20 tem 19 países, a União Europeia e a União Africana: 21 membros, apesar do nome. Segundo a página oficial (g20.org), representa cerca de 85% da riqueza e dois terços da população do mundo. Portugal não é membro; está representado através da União Europeia."
],
"a4": [
 "Plano (cerca de 50 minutos): do problema ao tratado, 10 minutos; um tratado ou muitos acordos, 5; de 1865 até hoje, 4; porque há cada vez mais, 5; mundial ou regional, 8; jogo relâmpago, 5; duas famílias, 3; jogo final, 7. Se faltar tempo, salta «De 1865 até hoje».",
 "Aula redesenhada a 22 de dezembro de 2026: fundo claro, a mensagem ao lado ou por cima da animação, e esquemas a duas dimensões entre as animações 3D. As animações mostram o que aconteceu; os esquemas mostram porquê.",
 "A aula mais «teórica» do tema. A animação do tratado dá-lhe um mecanismo: problema comum, Estados soberanos, tratado, órgãos comuns, novos membros."
],
"a4-nascer": [
 "O manual diz que as organizações internacionais surgiram em meados do século XIX, para a cooperação técnica entre as potências europeias. O exemplo é meu: a União Telegráfica Internacional, criada em Paris em 1865 por vinte Estados, hoje União Internacional de Telecomunicações (está na lista de organismos da ONU do manual, com a sigla UIT). Outro exemplo da mesma época: a União Postal Universal, de 1874.",
 "Primeiro momento: cada peça é uma palavra da frase. De cada lado, um aparelho diferente (à esquerda, o de Morse, com a fita de papel; à direita, um telégrafo de mostrador, com um ponteiro que aponta as letras), um livro de regras e um preço, pago em moedas diferentes. Seguir com a turma o telegrama: o fio acaba na fronteira, um funcionário copia-o à mão, entrega a cópia por cima da barreira e ela volta a ser enviada. Era o que acontecia em Estrasburgo: um empregado francês escrevia o telegrama vindo de Paris e dava-o ao colega alemão, que o traduzia e o reenviava. Fonte: https://www.itu.int/en/history/Pages/Pre1865Agreements.aspx",
 "Segundo momento: a mesa é redonda e as bandeiras têm todas a mesma altura, porque ninguém manda em ninguém. O monumento é o Arco do Triunfo (a Torre Eiffel ainda não existia em 1865). Portugal foi um dos vinte fundadores (o peão verde); o Reino Unido não participou. Os dois países do primeiro momento são inventados.",
 "Terceiro momento: o tratado responde, por ordem, aos três problemas do início: o mesmo aparelho (o de Morse), as mesmas regras, preços combinados (com uma só moeda para as contas, o franco francês). Boa pergunta antes de avançar: «O que é que tem de estar escrito neste tratado?» O texto do livro é um resumo, não uma citação. Foi assinado a 17 de maio de 1865. Fonte: https://www.itu.int/en/history/Pages/ITUBorn1865.aspx",
 "Quarto momento: a sede aberta, com os funcionários em baixo e as reuniões em cima; à frente, o mesmo aparelho dos dois lados e o telegrama que já não para. A sede permanente, em Berna, foi decidida na conferência de Viena, em 1868, três anos depois do tratado; mudou para Genebra em 1948. O edifício é imaginado. Fonte: https://www.itu.int/en/history/pages/ITUsHistory.aspx",
 "Quinto momento (dura cerca de quinze segundos): dois Estados leem o tratado, assinam e entram; o terceiro lê e fica de fora. É isso que quer dizer «voluntária».",
 "«Estado soberano» e «tratado» aparecem na definição do manual sem serem explicados; as duas definições dos cartões são as correntes, em linguagem simples.",
 "Pergunta para a turma, antes do último momento: o que acontece se um Estado assinar e depois não cumprir? (Liga ao jogo do fundo comum.)"
],
"a4-acordos": [
 "A lógica do tratado, em números pequenos. Dois Estados precisam de um acordo; quatro, combinados dois a dois, precisam de seis; vinte precisariam de 190 (cada um dos 20 com os outros 19, a dividir por dois). Com um só tratado, há um só texto.",
 "No segundo momento a resposta está escondida: pedir palpites de braço no ar antes de avançar. A barra pode ser arrastada em qualquer altura, de 2 a 20 Estados; a seta seguinte volta a pôr o número certo.",
 "Rigor: é um modelo simplificado. Antes de 1865 não havia 190 acordos: havia acordos entre dois Estados e também uniões regionais (a Austro-Alemã, de 1850, e a da Europa Ocidental, de 1855), com regras que não coincidiam. Foi essa confusão que levou à convenção única de Paris. Fonte: União Internacional de Telecomunicações, https://www.itu.int/en/history/Pages/Pre1865Agreements.aspx"
],
"a4-interdependencia": [
 "Responde à pergunta «porque há cada vez mais?» com um círculo: mais ligações, mais problemas comuns, mais regras comuns, mais organizações, e outra vez mais ligações. O exemplo do telégrafo dá uma volta completa ao círculo: vale a pena contá-lo outra vez com o dedo em cada caixa.",
 "Pergunta para a turma: dar outro exemplo que dê a volta toda (o correio, os aviões, a internet, uma pandemia).",
 "A definição de interdependência é a que já estava na aula. O círculo é um esquema da ideia, não uma lei: há momentos em que os Estados saem de organizações (o Reino Unido saiu da União Europeia em 2020)."
],
"a4-historia": [
 "Linha do tempo à escala. As datas não estão no manual; foram confirmadas a 22 de dezembro de 2026 nas páginas oficiais indicadas no diapositivo das fontes: União Telegráfica Internacional, 1865; União Postal Universal, 1874 (até 1878 chamou-se União Geral dos Correios); Sociedade das Nações, 1919 (em funções desde 10 de janeiro de 1920, quando entrou em vigor o Tratado de Versalhes); ONU, 24 de outubro de 1945; NATO, 4 de abril de 1949; Comunidade Económica Europeia, tratado assinado a 25 de março de 1957 e em vigor desde 1 de janeiro de 1958; Organização Mundial do Comércio, 1 de janeiro de 1995; União Africana, julho de 2002; Amnistia Internacional, 1961; Greenpeace, 1971 (a primeira viagem saiu de Vancouver a 15 de setembro); Médicos Sem Fronteiras, 22 de dezembro de 1971. O início da Guerra Fria não tem uma data única: 1947 é a do Imperial War Museum.",
 "Os quatro passos são os quatro pontos do teu diapositivo «Organizações internacionais»: meados do século XIX; século XX (depois das guerras mundiais e da Guerra Fria); interdependência crescente a partir de meados do século XX; integração em espaços económicos e políticos."
],
"a4-abrangencia": [
 "Corresponde às figuras 3 e 4 do manual. Usei só os exemplos que não levantam dúvidas: mundiais, a ONU, a Organização Mundial do Comércio, o Fundo Monetário Internacional e o Banco Mundial; regionais, a Organização dos Estados Americanos, a União Europeia, a União Africana e a Comunidade dos Países de Língua Portuguesa.",
 "A figura 3 do manual põe a OCDE, a Organização para a Segurança e Cooperação na Europa e o Conselho da Europa entre as de «abrangência mundial». As duas últimas são europeias e a OCDE tem 38 membros: deixei-as de fora para não ensinar uma classificação discutível.",
 "A Comunidade dos Países de Língua Portuguesa tem nove membros (Angola, Brasil, Cabo Verde, Guiné-Bissau, Guiné Equatorial, Moçambique, Portugal, São Tomé e Príncipe, Timor-Leste) e sede em Lisboa. O mapa não desenha Cabo Verde nem São Tomé e Príncipe à escala (são demasiado pequenos), mas as linhas chegam lá."
],
"a4-familias": [
 "Prepara as duas definições que vêm a seguir: organização intergovernamental (aula 5) e organização não governamental (aula 8)."
],
"a5": [
 "Plano (cerca de 50 minutos): os quatro degraus, 12 minutos; jogo «Que degrau é este?», 5; o mapa, 12; jogo «Portugal pertence?», 4; jogo final, 7. É a aula mais cheia: se faltar tempo, «Portugal pertence?» abre a aula 6.",
 "A pergunta de abertura parte de uma coisa que os alunos fazem: comprar na internet. Uma encomenda vinda de Espanha não passa na alfândega; uma vinda de fora da União Europeia passa."
],
"a5-degraus": [
 "São os quatro tipos de associação de Estados do manual, pela mesma ordem e com as mesmas definições: zona de comércio livre, união aduaneira, mercado comum, união económica e monetária. A animação mostra que cada degrau acrescenta uma coisa ao anterior.",
 "Como ler a animação: as três ilhas são os membros. O camião para em cada cancela e paga uma moeda: é a tarifa. No primeiro degrau, as cancelas abrem. Os muros à frente das ilhas são a tarifa que cada um cobra a quem vem de fora: primeiro com alturas diferentes, depois todos iguais. No terceiro degrau, circulam também pessoas (com malas) e capitais (moedas no ar); no quarto, as três moedas dão lugar a uma só.",
 "Exemplos: mantive os do manual para os três primeiros degraus (NAFTA, Mercosul, União Europeia). No quarto, o manual dá a Comunidade de Estados Independentes, «que mantém o rublo como moeda»: não é exato (cada um desses países tem hoje a sua moeda), por isso usei a zona euro, que os alunos conhecem. São 21 países desde 1 de janeiro de 2026, com a entrada da Bulgária (Banco Central Europeu).",
 "A definição de organização intergovernamental é a do manual. «Tarifa alfandegária» não está definida no manual; o cartão explica-a em linguagem simples."
],
"a5-escada": [
 "O resumo dos quatro degraus num só desenho. Cada degrau guarda o que os anteriores já tinham e acrescenta uma coisa.",
 "Antes de cada clique, pergunta: «O que é que ainda falta?» É um bom treino para o jogo que vem a seguir.",
 "Rigor: a escada é a arrumação do manual. Na vida real, os países não têm de subir degrau a degrau, nem de chegar ao fim: a NAFTA nunca quis passar do primeiro, e há países do mercado comum europeu que não usam o euro."
],
"a5-mapa": [
 "Corresponde à figura 6 do manual e à atividade 4 («indica um país-membro de cada organização» e «refere as organizações a que Portugal pertence»). Os países pintados são os membros em dezembro de 2026.",
 "NAFTA: em vigor desde 1994; foi substituído em 2020 por um novo acordo entre os mesmos três países (em inglês, USMCA). Em julho de 2026, na revisão prevista no próprio acordo, os Estados Unidos não aceitaram renová-lo na forma atual; continua em vigor até 2036, com revisões anuais. A rever se o assunto voltar às notícias.",
 "Mercosul: Argentina, Brasil, Paraguai e Uruguai, mais a Bolívia, membro de pleno direito desde 2024. A parte comercial do acordo entre a União Europeia e o Mercosul aplica-se, a título provisório, desde 1 de maio de 2026: bom exemplo de atualidade, se houver tempo.",
 "Comunidade para o Desenvolvimento da África Austral: o manual diz «fundada em 1994»; o tratado é de 1992. Comunidade de Estados Independentes: o manual fala em 11 repúblicas; hoje participam menos (a Geórgia saiu, a Ucrânia deixou de participar, a Moldávia está de saída). O mapa pinta oito e o diapositivo não dá número.",
 "NATO: 32 países desde a entrada da Suécia, em março de 2024. Portugal é um dos doze fundadores (1949). A frase «um ataque a um é um ataque a todos» resume o artigo 5.º do Tratado do Atlântico Norte.",
 "Organização dos Países Exportadores de Petróleo: criada em 1960, sede em Viena. Os Emirados Árabes Unidos anunciaram a saída com efeitos a 1 de maio de 2026 (Angola tinha saído em 2024); o mapa mostra os onze membros que ficam. A confirmar no dia, porque a página da organização demorou a atualizar a lista.",
 "OCDE: 38 países; a convenção foi assinada em 1960 e entrou em vigor em 1961. Portugal é fundador.",
 "Portugal: ONU desde 14 de dezembro de 1955; Comunidade Económica Europeia (hoje União Europeia) desde 1 de janeiro de 1986; Comunidade dos Países de Língua Portuguesa desde a fundação, em 1996. Estas datas não estão no manual."
],
"a6": [
 "Plano (cerca de 50 minutos): nasce em 1945, 8 minutos; seis órgãos, 10; o veto, 10; jogo «Passa ou não passa?», 5; jogo final, 7.",
 "Corresponde à página «Organismos especializados da ONU» do manual (texto de abertura e quadro dos principais órgãos)."
],
"a6-fundacao": [
 "Do manual: criada em 1945 por 51 países; hoje 193. Um pormenor que o diapositivo corrige: a 26 de junho assinaram 50; a Polónia, que não esteve na conferência, assinou a 15 de outubro e conta como o 51.º membro fundador (Nações Unidas, https://research.un.org/en/unmembers/founders). Também do manual: quatro pilares do Preâmbulo da Carta (paz e segurança, direitos humanos, Estado de Direito e desenvolvimento); sede em Nova Iorque e três sedes subsidiárias, em Genebra, Viena e Nairobi.",
 "A Carta foi assinada em São Francisco a 26 de junho de 1945 e entrou em vigor a 24 de outubro (Dia das Nações Unidas). No primeiro momento, as ruínas não são de uma cidade em particular.",
 "«Dezenas de milhões de mortos»: as estimativas para a Segunda Guerra Mundial variam entre 70 e 85 milhões."
],
"a6-orgaos": [
 "Os seis quadros do manual, com as mesmas funções. Um reparo: a Carta das Nações Unidas tem seis órgãos principais, e o sexto é o Conselho de Tutela (parado desde 1994), não os organismos especializados. Mantive a arrumação do manual porque é a que os alunos têm no livro.",
 "António Guterres: Secretário-Geral desde 1 de janeiro de 2017; o segundo mandato termina a 31 de dezembro de 2026. Foi primeiro-ministro de Portugal e Alto-Comissário das Nações Unidas para os Refugiados. Quando o sucessor for escolhido, acrescentar o nome à nota do peão (index.html, capítulo «orgaos», terceiro momento).",
 "O Tribunal Internacional de Justiça fica em Haia e tem 15 juízes. Não confundir com o Tribunal Penal Internacional, que julga pessoas e não pertence à ONU."
],
"a6-veto": [
 "O veto não está no manual; acrescentei-o porque explica muitas notícias que os alunos ouvem. Regra (artigo 27.º da Carta): as decisões precisam de 9 votos a favor em 15, e nenhum dos cinco membros permanentes pode votar contra. A abstenção de um membro permanente não bloqueia.",
 "Como ler a animação: os quinze lugares são os quinze membros; os cinco permanentes estão assinalados. Verde = a favor; vermelho = contra; cinzento = abstenção. O quadro em frente conta os votos e diz se a decisão passa.",
 "O caso de 2026 é real: o Conselho de Segurança tem de recomendar à Assembleia-Geral o próximo Secretário-Geral. Entre 30 de julho e 30 de novembro fez dez votações informais; na décima, a candidata mais votada, Rebeca Grynspan, da Costa Rica, teve 11 votos de encorajamento e 4 contra, dois deles de membros permanentes (fontes: Security Council Report e imprensa). São votações informais, mas mostram onde estão os vetos.",
 "A REVER NO DIA: quando deres esta aula, o Secretário-Geral pode já estar escolhido (o mandato começa a 1 de janeiro de 2027). Nesse caso, acrescentar uma frase ao quarto momento com o nome e a data. A história das dez votações continua a servir de exemplo.",
 "O último momento apresenta os dois argumentos habituais sem tomar partido. Não é para debate: chega pedir braços no ar (ou tecla P, pergunta rápida, «verdadeiro ou falso») e seguir para o jogo."
],
"a6-decisao": [
 "O caminho de uma decisão no Conselho de Segurança, com duas perguntas: tem 9 votos? Algum dos cinco permanentes votou contra? Só passa quem responder bem às duas.",
 "Serve de treino para «Passa ou não passa?»: volta a este esquema sempre que a turma se enganar numa carta.",
 "Rigor: artigos 25.º e 27.º da Carta. A regra das duas perguntas vale para os assuntos importantes; nas questões de organização dos trabalhos bastam 9 votos e não há veto. A abstenção de um permanente não bloqueia."
],
"a7": [
 "Plano (cerca de 50 minutos): a Declaração, 7 minutos; o Aljube, 12; jogo «Que direito foi violado?», 6; votação da turma, 6; jogo final, 7.",
 "É o «estudo de caso 1» do manual: Declaração Universal dos Direitos Humanos e Museu do Aljube. A atividade do manual pedia um debate em grupo; aqui, a identificação dos direitos violados (atividade 3.2) faz-se em jogo, e a importância da Declaração (3.1) numa votação.",
 "Se algum aluno tiver familiares que foram presos políticos ou que viveram a guerra colonial, pode querer contar. Vale a pena dar-lhe espaço."
],
"a7-dudh": [
 "Aprovada pela Assembleia-Geral da ONU a 10 de dezembro de 1948, em Paris; 30 artigos. As citações são da tradução portuguesa oficial (Diário da República, I Série, n.º 57, de 9 de março de 1978).",
 "«Direitos humanos» não está definido no manual; a definição do cartão é simples de propósito. Portugal só entrou na ONU em 1955, ainda em ditadura."
],
"a7-aljube": [
 "Factos que não estão no manual (o manual mostra só fotografias do museu): o Aljube foi cadeia política da ditadura até 1965; por lá passaram milhares de presos, levados pela polícia política (a PIDE, a partir de 1945); o museu abriu a 25 de abril de 2015. Fonte: Museu do Aljube, Resistência e Liberdade (museudoaljube.pt).",
 "Os quatro artigos citados são os que as fotografias do manual sugerem: as celas (artigo 9.º), o interrogatório (artigo 5.º), os ficheiros e a censura (artigo 19.º). O artigo 20.º (reunião e associação) completa o quadro. A animação não mostra violência: há uma cela, um preso a ser levado, uma sala de interrogatório, um jornal cortado e uma reunião vigiada. Os cravos do último momento lembram o 25 de Abril.",
 "As celas mais pequenas do Aljube ficaram conhecidas como «curros» ou «gavetas»: cerca de um metro por dois. Se houver possibilidade de visita de estudo, o museu fica junto à Sé de Lisboa."
],
"a7-direitos": [
 "Quatro atos da ditadura, à esquerda, e o artigo da Declaração que cada um violava, à direita. Mostra o ato, pergunta «que direito é este?» e só depois aponta o artigo.",
 "É a atividade 3.2 do manual, preparada para o jogo «Que direito foi violado?».",
 "Rigor: os textos dos artigos estão abreviados; os completos estão na Declaração Universal dos Direitos Humanos. Portugal só entrou na ONU em 1955, e a Declaração não é um tratado: diz o que é justo, mas não obrigava o regime por si só."
],
"a7-escolha": [
 "Votação sem resposta certa: as barras da turma aparecem ao lado do código QR. A segunda pergunta («porquê?», uma frase) só tu a vês, na folha.",
 "Não é um debate: mostrar o resultado, ler em voz alta duas ou três justificações (sem dizer de quem são) e fechar com a frase final. O artigo 26.º é o direito à educação."
],
"a8": [
 "Plano (cerca de 50 minutos): três organizações, 10 minutos; a força da opinião pública, 8; jogo «De que família é?», 5; pesquisa em pares, 10; jogo final, 7. Se faltar tempo, a pesquisa cai.",
 "Corresponde às páginas do manual sobre as organizações não governamentais (Amnistia Internacional, Greenpeace, Médicos Sem Fronteiras) e à atividade 5."
],
"a8-ong": [
 "Do manual: Amnistia Internacional (movimento global em mais de 150 países, independente, financiado por quotas e donativos); Greenpeace (1971, protesto contra os testes nucleares dos Estados Unidos no Alasca, doze pessoas num barco de pesca alugado, intercetados pela Guarda Costeira, criação de um santuário de aves); Médicos Sem Fronteiras (criada em França em 1971 por médicos e jornalistas, voluntários no Biafra no fim dos anos 1960; Nobel da Paz em 1999).",
 "Acrescentado: a Amnistia nasceu em Londres, em 1961, de um artigo do advogado Peter Benenson. Segundo a própria organização, o artigo foi escrito depois de ele ler que dois estudantes portugueses tinham sido presos por brindarem à liberdade; os historiadores nunca conseguiram identificar esses estudantes. É uma boa ponte com a aula anterior, desde que se diga que é a versão da organização.",
 "O manual fala em «mais de 7 milhões de pessoas»; a Amnistia fala hoje em mais de 10 milhões. O diapositivo diz apenas «milhões».",
 "A ilha dos testes é Amchitka, nas Aleutas. O barco chamava-se Phyllis Cormack."
],
"a8-pressao": [
 "É o parágrafo do manual sobre o papel das organizações não governamentais: a sua atividade «influencia a formação da opinião pública, nacional e internacional, exercendo, por essa via, pressão sobre os Estados que identificam como violadores de direitos humanos ou que governam de forma antidemocrática»; e também «ações de cariz humanitário, ambiental ou outro».",
 "«Opinião pública» não está definida no manual. Pergunta para a turma: já assinaram alguma petição? Já deixaram de comprar uma marca por causa de uma notícia?",
 "O quinto momento diz «nem sempre, e raramente depressa» de propósito: a pressão não funciona como um interruptor."
],
"a8-volta": [
 "Porque é que uma organização sem poder consegue mudar um Estado: o caminho direto está cortado, por isso dá a volta pelos jornais e pela opinião pública.",
 "Pergunta antes do segundo clique: «Se não pode obrigar, o que pode fazer?»",
 "Rigor: é um modelo. A pressão nem sempre resulta, e resulta pior onde os jornais não são livres: nesse caso, a volta fica cortada logo na segunda seta. Liga à censura da aula anterior."
],
"a8-noticias": [
 "É a atividade 5 do manual (notícias com exemplos de ações de cada organização), em pares e com tempo marcado. As respostas escrevem-se no telemóvel (botão «Escrever a resposta no telemóvel»; o botão ao lado, «Respostas da turma», abre o código QR) e ficam na folha.",
 "O código QR do diapositivo leva à página da Amnistia em Portugal. Os Médicos Sem Fronteiras não têm página em português de Portugal."
],
"a9": [
 "Plano (cerca de 50 minutos): 17 objetivos, 8 minutos; a fome, 10; crianças e saúde, 10; jogo «Quem trata disto?», 6; jogo final, 7.",
 "Corresponde às páginas do manual sobre o Programa das Nações Unidas para o Desenvolvimento (com a Agenda 2030), a Organização para a Alimentação e a Agricultura, o Programa Mundial de Alimentação, a UNICEF e a Organização Mundial da Saúde."
],
"a9-ods": [
 "Do manual: os Objetivos de Desenvolvimento Sustentável foram pensados a partir dos Objetivos de Desenvolvimento do Milénio (2000 a 2015) e vão mais longe; aplicam-se a países desenvolvidos e em desenvolvimento; «ninguém deve ser deixado para trás». O Programa das Nações Unidas para o Desenvolvimento existe desde 1966 e avalia todos os anos a progressão.",
 "Os números dos quadrados são os dos objetivos; as cores aproximam-se das oficiais. Os nomes em português de Portugal: 1, erradicar a pobreza; 2, erradicar a fome; 3, saúde de qualidade; 4, educação de qualidade; 13, ação climática; 14, proteger a vida marinha; 15, proteger a vida terrestre.",
 "«Desenvolvimento sustentável»: a expressão «sem comprometerem as gerações futuras» está no texto do manual sobre o Programa para o Meio Ambiente."
],
"a9-fome": [
 "Números atualizados (o manual citava 780 milhões, de uma notícia de 2023): 645 milhões de pessoas passaram fome em 2025, 7,8% da população mundial, e pela primeira vez África tem mais pessoas com fome do que a Ásia. Fonte: O Estado da Segurança Alimentar e da Nutrição no Mundo 2026, das Nações Unidas (julho de 2026).",
 "Programa Mundial de Alimentação: o manual fala em 90 milhões de pessoas por ano; em 2025 foram 121 milhões (wfp.org). Sede em Roma, como a da FAO. As pressões são as do manual: falta de acesso às zonas de guerra e falta de financiamento, que obriga a cortar rações.",
 "Os treze pratos do primeiro momento são a proporção: 7,8% é cerca de uma pessoa em cada treze, por isso um dos pratos está vazio. Os camiões parados junto às ruínas são a falta de acesso às zonas de guerra; não representam um sítio em particular."
],
"a9-criancas": [
 "UNICEF: sede em Nova Iorque; a única organização mundial dedicada especificamente às crianças (manual). Convenção sobre os Direitos da Criança: adotada a 20 de novembro de 1989, 54 artigos, quatro pilares (manual).",
 "Acrescentado: 196 Estados ratificaram a Convenção; só os Estados Unidos não o fizeram. No mapa aparecem a cinzento.",
 "Organização Mundial da Saúde: a definição de saúde é a do manual. Se os alunos perguntarem: os Estados Unidos saíram da organização a 22 de janeiro de 2026. O diapositivo não fala nisso; é um bom exemplo de que a participação é voluntária e de que as organizações dependem do dinheiro dos membros."
],
"a9-ciclo": [
 "Um círculo em que cada problema puxa o seguinte: fome, doença, faltar à escola, pobreza, e outra vez fome. O último clique mostra os organismos da ONU a cortar o círculo em vários pontos ao mesmo tempo.",
 "Pergunta: «Se só se der comida, o círculo para?» Ajuda, mas falta a escola e a saúde. É por isso que são precisos vários organismos.",
 "Rigor: é um esquema da ideia, não uma regra sem exceções. O manual trata cada organismo em separado; o círculo é uma ligação acrescentada."
],
"a10": [
 "Plano (cerca de 50 minutos): estimativa, 3 minutos; refugiados, 10; oito mil milhões, 7 (primeiro corte); ambiente, cultura e voluntários, 9; sopa de siglas, 5; jogo final, 7.",
 "Corresponde às páginas do manual sobre o Alto Comissariado para os Refugiados, o Fundo de População, o Programa para o Meio Ambiente, a UNESCO e o Programa de Voluntários."
],
"a10-quantos": [
 "Uma estimativa com cursor (de 0 a 300 milhões). Conta como certa entre 100 e 140. Depois de todos responderem, o slide seguinte mostra o número.",
 "117,8 milhões de pessoas deslocadas à força no fim de 2025, uma em cada 70; em 2024 eram 123,2 milhões. Fonte: Alto Comissariado das Nações Unidas para os Refugiados, Global Trends 2025 (junho de 2026). O número junta refugiados (os que atravessaram uma fronteira) e deslocados dentro do próprio país. Portugal tem cerca de 10,7 milhões de habitantes."
],
"a10-refugiados": [
 "Números atualizados (o manual citava 108,4 milhões, de 2022). Os motivos e as três soluções (repatriamento, integração local ou noutro país) são os do manual. A definição de refugiado do cartão é a corrente, simplificada.",
 "65% dos refugiados vivem em países vizinhos do seu (Global Trends 2025). Os percursos e os campos da animação são ilustrativos.",
 "É um tema que pode tocar alunos da turma. A animação mostra percursos, não sofrimento."
],
"a10-saidas": [
 "As três soluções do manual como um caminho com perguntas: já é seguro voltar? (repatriamento); pode ficar no país que o acolheu? (integração local); se não, um terceiro país (reinstalação).",
 "Pergunta à turma, antes de cada resposta, o que escolheria e porquê. Atenção a quem possa ter vivido isto.",
 "Rigor: na vida real, a ordem não é sempre esta e muitas pessoas esperam anos sem nenhuma das três. O regresso tem de ser voluntário. A reinstalação chega a uma parte muito pequena dos refugiados."
],
"a10-populacao": [
 "É a figura 8 do manual transformada em escada: mil milhões em 1804, 2 mil milhões em 1927 (123 anos), e depois 1960, 1974, 1987, 1999, 2011 e 2022 (8 mil milhões). As duas últimas barras, a laranja-claro, são previsões. Cada degrau é mais um milhar de milhões: a altura cresce sempre o mesmo, e o que encurta é o tempo entre as datas.",
 "O manual fala num pico de 10,4 mil milhões nos anos 2080; a revisão de 2024 das Nações Unidas aponta para cerca de 10,3 mil milhões a meio dessa década. O diapositivo diz «cerca de 10 mil milhões».",
 "Fundo de População das Nações Unidas: criado em 1969 (manual)."
],
"a10-planeta": [
 "Programa das Nações Unidas para o Meio Ambiente: sede em Nairobi, criado em 1972; a definição de economia verde é a do manual. Tratado dos plásticos: as negociações começaram em 2022 e deviam ter acabado em 2024; em 2026 continuavam sem acordo. A rever: se entretanto houver tratado, mudar a frase do segundo momento.",
 "UNESCO: fundada em 1945, sede em Paris (manual). Acrescentado: a Torre de Belém e o Mosteiro dos Jerónimos são Património Mundial desde 1983; o fado é Património Cultural Imaterial da Humanidade desde 2011.",
 "Programa de Voluntários das Nações Unidas: sede em Bona; cerca de 70% servem fora do seu país (manual)."
],
"a11": [
 "Aula só de jogos. Sugestão (cerca de 50 minutos): o tema em oito ideias, 6 minutos; «Quem sou eu?» ao vivo, 8; o grande jogo ao vivo, com pódio, 14; o fundo comum, a desforra, 10. O verdadeiro ou falso fica para quem acabar mais cedo ou para estudar em casa.",
 "Os dois jogos grandes funcionam melhor em «Jogar ao vivo»: uma pergunta de cada vez, classificação entre perguntas e pódio no fim. A classificação com nomes pede a tua chave de professor."
],
"levar": [
 "As oito ideias cobrem as nove aulas e são o guião do teste. Um clique de cada vez; pedir à turma um exemplo para cada uma antes de avançar."
],
"relampago-final": [
 "Dez frases sem tempo. No telemóvel (botão «Responder no telemóvel»), cada aluno responde ao seu ritmo e vê a explicação de cada frase."
],
"a11-desforra": [
 "O mesmo jogo da aula 1. Jogar uma ronda «Sem regras» e uma «Com tratado» e comparar com a tabela: o que mudou desde a primeira aula? É a conclusão do tema."
],
"teste": [
 "O teste não tem diapositivos. A turma tem 50 minutos e, pela regra da escola, o teste não deve ser difícil."
],
"fontes": [
 "Tudo o que não vem do manual está assinalado nas notas de cada diapositivo, com a fonte. Os números de 2025 e 2026 (fome, refugiados, zona euro, membros das organizações, escolha do Secretário-Geral) foram confirmados em dezembro de 2026: vale a pena revê-los se o tema for dado noutro ano."
]
};
