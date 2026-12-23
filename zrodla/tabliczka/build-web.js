// Składa stronę do publikacji. Użycie: node build-web.js <katalog z fontami> <katalog z nagraniami> <katalog z ikonami> <katalog strony>
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const [,,fonts,voice,icons,site] = process.argv, out = path.join(site,'tabliczka'), here = f => path.join(__dirname,f);
if (fs.existsSync(out)) throw new Error('Podaj nowy, pusty katalog: ' + out);
fs.mkdirSync(path.join(out,'v'),{recursive:true});
execFileSync('node',[here('build.js'),fonts,path.join(out,'index.html'),voice,'web']);
fs.copyFileSync(here('web/start.html'),path.join(site,'index.html')); fs.writeFileSync(path.join(site,'.nojekyll'),'');
fs.copyFileSync(here('web/manifest.webmanifest'),path.join(out,'manifest.webmanifest'));
for (const f of fs.readdirSync(icons)) fs.copyFileSync(path.join(icons,f),path.join(out,f));
for (const f of fs.readdirSync(voice)) if (f.endsWith('.mp3')) fs.copyFileSync(path.join(voice,f),path.join(out,'v',f));
const files = [...fs.readdirSync(out).filter(f => fs.statSync(path.join(out,f)).isFile()), ...fs.readdirSync(path.join(out,'v')).map(f => 'v/'+f)].sort();
const h = crypto.createHash('sha256'); for (const f of files) h.update(f).update(fs.readFileSync(path.join(out,f))); h.update(fs.readFileSync(here('web/sw.js')));
const sum = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(out,f))).digest('hex').slice(0,10);
const list = files.map(f => `${JSON.stringify(f==='index.html' ? './' : f)}:'${sum(f)}'`).join(',');
fs.writeFileSync(path.join(out,'sw.js'), fs.readFileSync(here('web/sw.js'),'utf8').replace('/*VERSION*/',h.digest('hex').slice(0,10)).replace('/*FILES*/',() => list));
console.log(files.length,'plików w',out);
