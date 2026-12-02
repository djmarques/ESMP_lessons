# Capas dos temas

As ilustrações da página inicial. Cada uma é uma pequena cena 3D, com o mesmo aspeto dos tabuleiros 3D das aulas (peças mate, peões, as cores de sempre), guardada como imagem para a página inicial ficar leve nos telemóveis.

- `cenas.js`: as cenas, uma por tema, escritas com o three.js que já está em `ai-2ano/o-trabalho/assets/vendor/`.
- `cenas.html`: abre no navegador para ver todas as cenas e guardar cada uma como imagem («Guardar»).
- `nome.webp`: a cena pintada. É a que aparece quando o tema já tem site.
- `nome-cru.webp`: a mesma cena por pintar. É a que aparece no percurso do ano enquanto o tema ainda não tem site.

O `catalogo.js` diz qual é a imagem de cada tema, no campo `imagem` (sempre a pintada: a página troca sozinha para a versão por pintar quando o tema não tem `pasta`). Por isso, quando um tema passa a ter site, não é preciso mexer nas imagens.

## Mudar ou acrescentar uma capa

1. Altera a cena em `cenas.js` (ou copia uma e dá-lhe o nome do tema novo).
2. Abre `cenas.html`, carrega em «Guardar» nas duas versões e põe os ficheiros nesta pasta.
3. Num tema novo, acrescenta `imagem: 'capas/nome.webp'` ao tema, no `catalogo.js`.

Qualquer outra imagem com 16 de largura por 9 de altura serve: uma fotografia ou um desenho (nesse caso guarda também uma versão `-cru`, ou o tema por vir fica sem imagem).
