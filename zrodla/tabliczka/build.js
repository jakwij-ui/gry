// Składa jeden plik HTML (działa bez internetu). Użycie: node build.js <katalog z fontami> <plik wynikowy> <katalog v z nagraniami> [web]
const fs = require('fs'), path = require('path'), [,,fonts,out,voice,web] = process.argv, rd = f => fs.readFileSync(path.join(__dirname,f),'utf8');
const face = (f,r) => `@font-face{font-family:'Baloo 2';font-weight:400 800;font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(fonts,`baloo-2-${f}-wght-normal.woff2`)).toString('base64')}) format('woff2');unicode-range:${r}}`;
const put = { '/*FONT*/': face('latin','U+0000-00FF,U+2013,U+2014,U+201C,U+201D,U+201E,U+2026,U+2212')+face('latin-ext','U+0100-02FF,U+1E00-1EFF'), '/*CORE*/': rd('core.js').replace(/^if \(typeof module.*$/m,''), '/*LESSONS*/': rd('lessons.js').replace(/^if \(typeof module.*$/m,''), '/*ART*/': rd('art.js'), '/*UI*/': rd('ui.js').replace('/*VOICE*/{}', () => fs.readFileSync(path.join(voice,'czasy.json'),'utf8')) };
// web: dopisuje manifest i ikony do wersji instalowanej z Chrome
if (web) put['<!--HEAD-->'] = '<meta name="robots" content="noindex">\n<meta name="theme-color" content="#16a5b8">\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="ikona-192.png">\n<link rel="apple-touch-icon" href="ikona-192.png">'; else put['<!--HEAD-->\n'] = '';
let h = rd('template.html'); for (const k in put) h = h.replace(k, () => put[k]);
fs.mkdirSync(path.dirname(out),{recursive:true}); fs.writeFileSync(out,h); console.log(out,h.length);
