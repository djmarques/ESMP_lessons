// tools/check_capitulos.js · Checks that the words (index.html) and the movement (CAPITULOS in mundo3d.js) agree:
// every animated slide has as many builds as scenes, and every note, piece and route points at something that exists.
// To run, from the site folder:  node tools/check_capitulos.js .
const fs = require('fs'); global.window = {}; global.document = { querySelectorAll: () => [] };
const src = fs.readFileSync(process.argv[2] + '/mundo3d.js', 'utf8');
const m = src.match(/const CAPITULOS = \{[\s\S]*?\n  \};\n/)[0];
const pre = src.match(/const VISTAS = [\s\S]*?const CAPITULOS/)[0].replace('const CAPITULOS', '');
const CAP = new Function(pre + m + 'return CAPITULOS;')();
const LUG = new Function('return ' + src.match(/const LUGARES = (\{[\s\S]*?\n  \});/)[1])();
const PAI = new Function('return ' + src.match(/const PAISES = (\{[\s\S]*?\n  \});/)[1])();
const html = fs.readFileSync(process.argv[2] + '/index.html', 'utf8');
let bad = 0;
for (const art of html.split('<article').slice(1)) {
  if (!/class="slide cine tabuleiro m3d( claro)?"/.test(art)) continue;
  const id = art.match(/id="([^"]+)"/)[1], cenas = art.split('<div class="cena"').slice(1);
  if (!CAP[id]) { console.log('NO CHAPTER', id); bad++; continue; }
  if (CAP[id].length !== cenas.length) { console.log('BUILDS', id, CAP[id].length, 'vs scenes', cenas.length); bad++; }
  const known = new Set();
  cenas.forEach((c, k) => {
    for (const name in (CAP[id][k] || {}).pecas || {}) known.add(name);
    for (const em of [...c.matchAll(/data-em="([^"]+)"/g)].map((x) => x[1])) {
      const base = em.split('.')[0];
      if (em[0] === '@' || /^~?-?[\d.]+,-?[\d.]+$/.test(em) || known.has(base) || LUG[em] || PAI[em]) continue;
      console.log('UNKNOWN ANCHOR', id, 'build', k, em); bad++;
    }
  });
  for (const b of CAP[id]) { for (const k in b.paises || {}) if (!PAI[k]) { console.log('COUNTRY', id, k); bad++; }
    for (const kind of ['pecas', 'rotas']) for (const n in b[kind] || {}) { const v = b[kind][n]; if (!v) continue; for (const f of ['em', 'de', 'para']) if (typeof v[f] === 'string' && !LUG[v[f]] && !PAI[v[f]]) { console.log('PLACE', id, n, v[f]); bad++; } } }
}
console.log(Object.keys(CAP).length, 'chapters checked;', bad, 'problems');
