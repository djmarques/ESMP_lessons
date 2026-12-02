# Capas das aulas

As ilustrações dos cartões da página inicial. Cada uma é uma pequena cena 3D, com o mesmo aspeto dos tabuleiros 3D das aulas (peças mate, peões, as cores de sempre), guardada como imagem para a página inicial ficar leve nos telemóveis.

- `cenas.js`: as cenas, uma por aula, escritas com o three.js que já está em `ai-2ano/o-trabalho/assets/vendor/`.
- `cenas.html`: abre no navegador para ver todas as cenas e guardar cada uma como imagem («Guardar imagem»).
- `*.webp`: as imagens que a página inicial mostra (800 por 450). O `catalogo.js` diz qual é a de cada tema, no campo `imagem`.

## Mudar ou acrescentar uma capa

1. Altera a cena em `cenas.js` (ou copia uma e dá-lhe o nome da aula nova).
2. Abre `cenas.html`, carrega em «Guardar imagem» e põe o ficheiro nesta pasta.
3. Numa aula nova, acrescenta `imagem: 'capas/nome.webp'` ao tema, no `catalogo.js`.

Qualquer outra imagem com 16 de largura por 9 de altura serve: uma fotografia ou um desenho. Um tema sem `imagem` fica com o cartão só de texto.
