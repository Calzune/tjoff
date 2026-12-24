// Writes the file list and version into sw.js and js/version.js. Run before every upload: node tools/version.js (add "kolla" to only check)
const fs = require('fs'), path = require('path'), R = path.join(__dirname,'..'), hash = L => { const h = require('crypto').createHash('sha256'); for (const f of L) h.update(f).update(fs.readFileSync(path.join(R,f))); return h.digest('hex').slice(0,10); };
const ls = d => fs.readdirSync(path.join(R,d)).filter(f => !/^\.|LICENSE|\.txt$/i.test(f)).sort().map(f => d+'/'+f), skriv = (f, t) => { const p = path.join(R,f), o = fs.existsSync(p) ? fs.readFileSync(p,'utf8') : ''; if (o === t) return; if (process.argv[2] === 'kolla') { console.log(f+' är gammal, kör node tools/version.js'); process.exit(1); } fs.writeFileSync(p,t); };
// phones can only play together if these files are the same
skriv('js/version.js',`// Written by tools/version.js\nconst VERSION = '${hash(['js/core.js','js/bana.js','js/hal.js','js/spel.js','js/net.js'])}';\n`);
const F = ['index.html','stil.css','manifest.webmanifest',...ls('js'),...ls('font'),...ls('img')]; skriv('sw.js',fs.readFileSync(path.join(R,'sw.js'),'utf8').replace(/^const V = .*$/m,`const V = '${hash(F)}';`).replace(/^const F = .*$/m,`const F = ${JSON.stringify(['./',...F.filter(f => f !== 'index.html')])};`));
console.log('version',hash(F));
