/* Ekrany. */
const app = document.getElementById('app'), KEY = 'wyspy-tabliczki-v1', TABLET = /WyspyTablet/.test(navigator.userAgent), FRAMED = window.top !== window, WEB = !TABLET && !FRAMED && location.protocol.startsWith('http');
let keep = false, stay = false, S, P = null, view = 0, timers = [], keyFn = null, backFn = null;
const fresh = () => ({ v:1, shift:0, sound:true, voice:true, goal:['2027-01-10','2027-01-31'], profiles:[newProfile('a','Gracz 1','kot',3), newProfile('b','Gracz 2','smok',2)] });
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const dayNo = (d=new Date()) => Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);
const today = () => dayNo() + S.shift;
const goalNo = s => { const [y,m,d] = S.goal[s].split('-').map(Number); return Math.floor(Date.UTC(y,m-1,d)/864e5); };
const say = n => new Date(n*864e5).toLocaleDateString('pl-PL',{day:'numeric',month:'long',timeZone:'UTC'});
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const plural = (n,a,b,c) => n===1 ? a : (n%10>1 && n%10<5 && (n%100<12||n%100>14)) ? b : c;
const $ = s => app.querySelector(s), $$ = s => [...app.querySelectorAll(s)];
const later = (f,ms) => { const t = setTimeout(f,ms); timers.push(t); return t; };
const paint = p => { const c = COLORS[p.color%6], r = document.documentElement.style; r.setProperty('--c',c[1]); r.setProperty('--cd',c[1]); r.setProperty('--cl',c[2]); };
function show(html, acts={}, back=null) {
  timers.forEach(clearTimeout); timers = []; free(); if (!keep) hush(); keep = false; keyFn = null; backFn = back;
  const y = stay ? app.scrollTop : 0; stay = false;
  /* Usuwane pole nie może już zgłosić zmiany, bo rysowałoby ekran drugi raz. */
  if (app.contains(document.activeElement)) document.activeElement.onchange = null;
  app.innerHTML = html;
  if (back && app.firstElementChild.classList.contains('col')) { app.firstElementChild.classList.add('bk'); app.firstElementChild.insertAdjacentHTML('afterbegin',BACK); }
  $$('.wst').forEach(e => e.addEventListener('click', () => backFn && backFn()));
  app.scrollTop = y;
  for (const s in acts) $$(s).forEach((e,i) => e.addEventListener('click', ev => acts[s](e,i,ev)));
}
let ac;
function tone(kind) {
  if (!S.sound) return;
  try {
    ac = ac || new (window.AudioContext||window.webkitAudioContext)(); ac.resume();
    ({ ok:[660,880], no:[240,200], win:[523,659,784,1047], tap:[500] })[kind].forEach((f,i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i*.1;
      o.type = kind==='no' ? 'sine' : 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(kind==='tap'?.05:.16,t+.02); g.gain.exponentialRampToValueAtTime(.0001,t+.2);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t+.22);
    });
  } catch {}
}
addEventListener('keydown', e => { if (keyFn && !e.target.matches('input') && (/^\d$/.test(e.key) || ['Enter','Backspace'].includes(e.key))) { e.preventDefault(); keyFn(e.key); } });
/* Pewny dotyk: przeglądarka porzuca kliknięcie, gdy palec lekko się przesunie albo zostanie na przycisku dłużej.
   Jeśli puścił go nad tym samym przyciskiem albo tuż obok, a ekran się nie przewinął, klikamy sami.
   Puszczenie nad innym przyciskiem liczy się tylko dla dużych przycisków .go. */
{
  let press = null, mute = false;
  const at = e => e.target.closest?.('button,a.go');
  addEventListener('pointerdown', e => { mute = false; const el = e.isPrimary && e.pointerType!=='mouse' ? at(e) : null; press = el && { el, id:e.pointerId, x:e.clientX, y:e.clientY, top:app.scrollTop }; }, true);
  addEventListener('pointercancel', () => press = null, true);
  addEventListener('pointerup', e => {
    const p = press; press = null;
    if (!p || p.id!==e.pointerId || Math.hypot(e.clientX-p.x,e.clientY-p.y)>60 || app.scrollTop!==p.top) return;
    const over = document.elementFromPoint(e.clientX,e.clientY)?.closest('button,a.go');
    if (over && over!==p.el && !p.el.classList.contains('go')) return;
    press = p;
    setTimeout(() => { if (press!==p) return; press = null; if (p.el.isConnected && !p.el.disabled) { mute = true; p.el.click(); } }, 90);
  }, true);
  /* Zwykłe kliknięcie przyszło: nic nie dokładamy. Spóźnione po naszym: pomijamy. */
  addEventListener('click', e => { if (!e.isTrusted) return; press = null; if (mute) { mute = false; e.stopPropagation(); e.preventDefault(); } }, true);
  addEventListener('contextmenu', e => { if (at(e)) e.preventDefault(); });
}
/* Przycisk Wstecz na tablecie. Zwraca true, gdy aplikacja sama go obsłużyła. */
window.onTabletBack = () => { if (backFn) { backFn(); return true; } return false; };
const BACK = '<button class="wst"><svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M14 4 5 13l9 9M6 13h17" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>Wstecz</button>';
const lvl = (p,i) => { const f = LESSONS[i].f; return p.done.includes(i) ? f.reduce((s,k) => s+Math.min(MASTER,p.facts[k]?.b||0),0)/(f.length*MASTER) : 0; };
const day = () => { const t = today(); if (!P.day || P.day.d !== t) P.day = { d:t, warm:false, learn:false, game:false }; return P.day; };
const flip = k => { const [a,b] = ab(k); return Math.random()<.5 ? [a,b] : [b,a]; };

/* ---------- start ---------- */
function who() {
  P = null;
  show(`<div class="who col"><h1>Kto dziś rusza na wyprawę?</h1><div class="row">${S.profiles.map(p => `<button class="p"><div>${hero(p)}</div>${esc(p.name)}<small>${p.days.length ? p.days.length+' '+plural(p.days.length,'dzień','dni','dni')+' nauki' : 'nowa wyprawa'}</small></button>`).join('')}</div><button class="soft" id="par">Dla rodzica</button>${WEB&&!APP?`<button class="go" id="inst">Zainstaluj na tablecie</button>`:''}${WEB&&(!APP||APK&&!offline)?`<p id="net">${netText()}</p>`:''}</div>`,
    { '.p': (_,i) => { P = S.profiles[i]; paint(P); view = stage2Open(P)&&introduced(P,0)?1:0; P.placed && (P.done.length||P.days.length||P.school?.length) ? home() : make(true); } });
  if (WEB&&!APP) $('#inst').onclick = install;
  $('#par').onclick = gate;
}
/* ---------- wersja webowa: instalacja, praca bez internetu ---------- */
let installEvent = null, offline = false, got = 0;
/* APK: aplikacja z pliku, która otwiera tę samą stronę. */
const APK = /WyspyApka/.test(navigator.userAgent), APP = APK || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches, UA = navigator.userAgent;
/* Czytniki kodów QR i inne przeglądarki często nie potrafią instalować i mają osobny zapis postępów. */
const CHROME = /Chrome\/\d/.test(UA) && !/; wv\)|OPR\/|EdgA\/|SamsungBrowser|DuckDuckGo|YaBrowser|Firefox/.test(UA),
  /* Chrome na tablecie w trybie „Wersja na komputer” podaje się za Linuksa. */
  ANDROID = /Android/.test(UA) || /Linux/.test(UA) && navigator.maxTouchPoints > 0;
const netText = () => offline ? 'Gra jest zapisana na tablecie i działa bez internetu.' : `Pobieranie gry na tablet: ${got}%. Zostaw ją na chwilę otwartą.`;
const netShow = () => { const e = $('#net'); if (e) e.textContent = netText(); };
async function install() {
  const e = installEvent;
  if (e) { installEvent = null; e.prompt(); await e.userChoice.catch(()=>{}); return; }
  const link = `intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;end`;
  show(`<div class="col" style="background:var(--cl)"><h1>Instalacja na tablecie</h1>${!ANDROID ? `<ol class="tip how"><li>Otwórz menu przeglądarki.</li><li>Wybierz „Dodaj do ekranu głównego” albo „Zainstaluj”.</li></ol>` : CHROME ? `<ol class="tip how"><li>Dotknij „Pobierz aplikację”.</li><li>Otwórz pobrany plik wyspy-tabliczki.apk.</li><li>Jeśli tablet o to zapyta, pozwól Chrome instalować aplikacje.</li><li>Dotknij „Zainstaluj”, a potem „Otwórz”.</li></ol><a class="go link2" id="apk" href="../wyspy-tabliczki.apk" download>Pobierz aplikację</a><p class="tip"><b>Tablet z kontem dziecka w Family Link:</b> rodzic najpierw otwiera Family Link na swoim telefonie, wybiera dziecko i ten tablet, a potem włącza „Aplikacje z nieznanych źródeł”. Po instalacji można to wyłączyć.</p><p class="tip"><b>Dziecko już grało w Chrome?</b> Zapisz kopię w panelu rodzica, a potem wczytaj ją w panelu rodzica w aplikacji.</p>` : `<p class="tip">Gra otworzyła się w innej przeglądarce niż Chrome. Tutaj nie da się jej dobrze zainstalować, a postępy zapisałyby się osobno.</p><a class="go link2" href="${esc(link)}">Otwórz w Chrome</a>`}</div>`,{},who);
}
if (WEB) {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; });
  navigator.storage?.persist?.().catch(()=>{});
  if ('serviceWorker' in navigator) {
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('message', e => { if (typeof e.data?.got==='number') { got = e.data.got; netShow(); } });
    /* Najpierw gra, dopiero po chwili pobieranie całości w tle. */
    const start = () => navigator.serviceWorker.register('sw.js').then(r => addEventListener('visibilitychange', () => document.visibilityState==='visible' && r.update().catch(()=>{}))).catch(()=>{});
    had ? start() : setTimeout(start,4000);
    navigator.serviceWorker.ready.then(() => { offline = true; netShow(); });
    /* Nowa wersja wchodzi od razu tylko na ekranie wyboru gracza, żeby nie przerwać dziecku nauki. */
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !P && $('.who')) location.reload(); });
  }
}
/* Kopia zapasowa. Wczytujemy tylko znane pola, bo plik mógł zostać zmieniony. */
function restore(text) {
  const d = JSON.parse(text), int = (x,a,b,z=a) => Number.isInteger(x) && x>=a && x<=b ? x : z, big = 1e9;
  if (d?.v!==1 || !Array.isArray(d.profiles) || d.profiles.length<1 || d.profiles.length>6) throw 0;
  const list = (a,max) => Array.isArray(a) ? [...new Set(a.filter(x => Number.isInteger(x) && x>=0 && x<max))] : [];
  const goal = [0,1].map(i => /^\d{4}-\d\d-\d\d$/.test(d.goal?.[i]) ? d.goal[i] : S.goal[i]);
  const profiles = d.profiles.map((q,i) => {
    const p = newProfile('abcdef'[i], String(q.name||`Gracz ${i+1}`).slice(0,14), KINDS.includes(q.kind)?q.kind:'kot', int(q.color,0,5));
    for (const k of ALL) { const f = q.facts?.[k]; if (f) p.facts[k] = { b:int(f.b,0,5), due:int(f.due,0,big), ok:int(f.ok,0,big), err:int(f.err,0,big), t:Number.isInteger(f.t)?f.t:null, up:Number.isInteger(f.up)?f.up:null }; }
    p.done = list(q.done,LESSONS.length).filter(n => LESSONS[n].f.every(k => p.facts[k])); p.school = list(q.school,SCHOOL.length); p.days = list(q.days,big);
    p.wear = GEAR.includes(q.wear)?q.wear:null; p.best = int(q.best,0,999); p.placed = !!q.placed; p.open2 = !!q.open2; p.heard = q.placed ? { hello:1, map:1, type:1, game:1 } : {};
    p.tests = [0,1].map(n => q.tests?.[n] ? { n:int(q.tests[n].n,0,20), pass:!!q.tests[n].pass, d:int(q.tests[n].d,0,big) } : null);
    const y = q.day; if (y && Number.isInteger(y.d)) p.day = { d:y.d, warm:!!y.warm, learn:!!y.learn, game:!!y.game, lesson:LESSONS[y.lesson]?y.lesson:null };
    return p;
  });
  return { v:1, shift:0, sound:d.sound!==false, voice:d.voice!==false, goal, profiles };
}
/* Prosta bramka: dziecko nie wejdzie przypadkiem, a rodzic nie musi niczego pamiętać. */
function gate() {
  show(`<div class="play"><div class="bar">${BACK}<div class="steps"></div></div><div class="ask"><div class="q"><h2>Dla rodzica</h2><p style="margin:10px 0 18px">Wpisz rok swojego urodzenia.</p><div class="big"><span class="box"></span></div><div class="note"></div></div>${KEYS}</div></div>`,{},who);
  pad(x => { const age = new Date().getFullYear()-x; if (age>=20 && age<=100) return parent(); tone('no'); $('.box').textContent = ''; $('.note').textContent = 'Ten panel jest dla rodzica.'; },4);
}
/* Czyści jednego gracza. Drugi zostaje bez zmian. */
function startOver(i) {
  const p = S.profiles[i], n = p.days.length;
  show(`<div class="col" style="background:var(--cl)"><h1>${esc(p.name)} zaczyna od nowa?</h1><p class="tip">Znikną postępy tego gracza${n?` (dni nauki: ${n})`:''}, skarby i ukończone lekcje. Wybór bohatera i wszystkie objaśnienia lektora pojawią się jeszcze raz. Postępy drugiego dziecka zostaną.</p><button class="go" id="a">Tak, zacznij od nowa</button></div>`,
    { '#a':()=>{ told.clear(); S.profiles[i] = newProfile(p.id,p.name,p.kind,p.color); save(); who(); } },parent);
}
function make(first, again) {
  keep = stay = !!again; // wybór koloru nie przerywa lektorowi
  paint(P);
  const n = P.days.length;
  show(`<div class="col" style="background:var(--cl)"><h1>${first?'Wybierz bohatera':'Twój bohater'}</h1>${first?`<label class="name">Mam na imię <input id="me" maxlength="14" autocomplete="off" value="${/^Gracz \d$/.test(P.name)?'':esc(P.name)}"></label>`:''}<div style="height:min(230px,30vh);width:200px">${hero(P,'wow')}</div>
   <div class="row">${COLORS.map((c,i)=>`<button class="swatch ${i===P.color?'on':''}" style="background:${c[0]}" aria-label="Kolor ${i+1}"></button>`).join('')}</div>
   <div class="gear kinds">${KINDS.map(k=>`<button class="${k===P.kind?'on':''}"><div>${hero({...P,kind:k,wear:null})}</div>${k}</button>`).join('')}</div>
   ${first?'':`<h2>Skarby z wypraw: ${Math.min(n,GEAR.length)} z ${GEAR.length}</h2><div class="gear things">${GEAR.map((g,i)=>`<button ${i<n?'':'disabled'} class="${g===P.wear?'on':''}"><div>${i<n?hero({...P,wear:g}):'<svg viewBox="0 0 60 60" height="80"><path d="M12 26h36v26H12zM20 26v-8q10-14 20 0v8" fill="none" stroke="#17324d" stroke-width="6"/></svg>'}</div>${i<n?g:'dzień '+(i+1)}</button>`).join('')}</div>`}
   <div class="row ${first?'stick':''}">${first?EAR:''}<button class="go" id="ok">${first?'Ruszamy!':'Gotowe'}</button></div></div>`,
  { '.swatch':(_,i)=>{P.color=i;save();make(first,true)}, '.kinds button':(_,i)=>{P.kind=KINDS[i];save();make(first,true)}, '.things button':(_,i)=>{P.wear=P.wear===GEAR[i]?null:GEAR[i];save();make(first,true)}, '#ok':()=>{P.placed=true;save();home()} }, first?who:home);
  $$('.ear').forEach(e => e.onclick = () => speak('hello'));
  if (first) { $('#me').oninput = e => { P.name = e.target.value.trim()||P.name; save(); }; if (!again) speak('hello'); }
}

/* ---------- mapa ---------- */
function home() {
  const d = day(), s = view, open = s===0 || stage2Open(P), nl = nextLesson(P,today()), can = lessonToday(P,today()), finished = d.game;
  const msg = finished ? 'Na dziś wystarczy. Dotknij wyspy, żeby ją powtórzyć, albo zagraj dla przyjemności.' : d.warm||d.learn ? 'Wyprawa trwa, dokończmy ją.' : !P.days.length ? 'Zaczynamy od krótkich lekcji z kropkami.' : can!=null ? 'Dziś odkrywamy nową wyspę.' : 'Dziś ćwiczymy odkryte wyspy.';
  show(`<div class="home"><svg id="map" role="img" aria-label="Mapa wysp"></svg>
   <div class="top"><button class="me" aria-label="Twój bohater"><i>${hero(P)}</i><span>${esc(P.name)}</span></button><div class="tabs"><button class="${s?'':'on'}">Od 1 do 5</button><button class="${s?'on':''}">Od 6 do 10</button></div><button class="soft" id="out">Zmień</button></div>
   <div class="dock"><p>${open?msg:'Kosmos otworzy się, gdy opanujesz tabliczkę od 1 do 5.'}</p><div class="row">${EAR}<button class="soft" id="les">Lekcje</button>${finished?'<button class="go" id="fun">Zagraj</button>':`<button class="go" id="go">${d.warm||d.learn?'Ruszajmy dalej':'Start!'}</button>`}</div></div></div>`,
  { '.me':()=>make(false), '#out':who, '.tabs button':(_,i)=>{view=i;home()}, '#go':session, '#les':lessons, '.ear':()=>speak('map'), '#fun':()=>games(true) }, who);
  const draw = () => { const m = $('#map'); if (m) drawMap(m,s,open,nl); };
  draw(); ro.disconnect(); ro.observe($('#map')); redraw = draw;
  if (!P.days.length && !P.done.length) speak('map');
}
let redraw = () => {};
const ro = new ResizeObserver(() => redraw());
function drawMap(m, s, open, nl) {
  const W = m.clientWidth, H = m.clientHeight, list = STAGES[s], n = list.length+1, wide = W > H*1.05;
  if (!W) return;
  const top = wide ? 150 : 170, bot = H - (W<=640?170:125), cols = wide ? Math.ceil(n/2) : 2, rows = Math.ceil(n/cols);
  const cw = (W-40)/cols, rh = (bot-top)/rows, z = Math.min(1.5, cw/150, rh/(wide?132:118));
  const pos = [...Array(n)].map((_,i) => { const r = Math.floor(i/cols), c = r%2 ? cols-1-i%cols : i%cols; return [20+cw*(c+.5)+(wide?0:(r%2?-1:1)*8), top+rh*(r+.62)+(wide?(c%2?-1:1)*rh*.1:(c?1:-1)*rh*.08)]; });
  const path = pos.map((p,i) => { if (!i) return `M${p}`; const q = pos[i-1]; return `Q${(p[0]+q[0])/2+(Math.abs(p[0]-q[0])<9?cw*.3*(p[0]>W/2?1:-1):0)} ${(p[1]+q[1])/2+16} ${p}`; }).join('');
  const isl = pos.map(([x,y],i) => {
    const last = i===n-1, id = list[i], done = last ? !!P.tests[s]?.pass : P.done.includes(id), next = !last && id===nl && open, ready = last && testOpen(P,s);
    const lit = done || next || ready, q = last?0:lvl(P,id);
    const g = `<ellipse cy="13" rx="62" ry="22" fill="#fff" opacity="${s?.12:.45}"/><path d="${s?'M-54 2q6 20 26 24l18 16 16-12 20-4Q46 20 54 2z':'M-54 2q4 22 54 22T54 2z'}" fill="${s?(lit?'#8a6fd0':'#4a4590'):(lit?'#d99a4e':'#6fb0bd')}"/><ellipse rx="54" ry="17" fill="${s?(lit?'#c9b5ff':'#6660ad'):(lit?'#ffe1a0':'#93cbd4')}"/><ellipse cy="-3" rx="43" ry="12" fill="${s?(lit?'#ff9ec4':'#7c76c2'):(lit?'#5cc97f':'#a9d8de')}"/><g ${lit?'':'opacity=".35"'} transform="translate(${last?0:-10} -4) scale(${last?.72:.86})">${last?castle:DECOR[id]}</g>`;
    const label = last ? 'Sprawdzian' : LESSONS[id].t, w = label.length*9+24;
    return `<g class="i" data-i="${last?'t':id}" transform="translate(${x} ${y}) scale(${z})">${g}<rect x="${-w/2}" y="14" width="${w}" height="27" rx="10" fill="${next||ready?'#ffd23f':'#fff'}"/><text y="33" font-size="17">${label}</text>${done&&!last?`<rect x="-34" y="44" width="68" height="8" rx="4" fill="#0a6f8c"/><rect x="-34" y="44" width="${68*q}" height="8" rx="4" fill="#ffd23f"/>`:''}${last&&done?star(44,-66,15,'#ffd23f'):''}</g>`;
  }).join('');
  let at = list.indexOf(nl); if (at<0) at = n-1; if (!open) at = -1;
  const boat = at>=0 ? `<svg x="${pos[at][0]+14*z}" y="${pos[at][1]-76*z}" width="${54*z}" height="${66*z}" viewBox="-6 -26 212 256">${hero(P)}${s?'<circle cx="100" cy="78" r="88" fill="#bfe9ff" fill-opacity=".28" stroke="#fff" stroke-width="7"/><path d="M44 48q14-32 44-38" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>':''}</svg>` : '';
  const space = `<rect width="${W}" height="${H}" fill="url(#sp)"/>${[...Array(70)].map((_,i)=>`<circle cx="${(i*173)%W}" cy="${(i*127+i*i*3)%H}" r="${1+i%3*.8}" fill="#fff" opacity="${.4+i%4*.2}"/>`).join('')}<circle cx="${W*.8}" cy="104" r="40" fill="#ff8a5c"/><path d="M${W*.8-30} 78q30 14 66 6M${W*.8-40} 104q40 16 80 0" stroke="#ffb48f" stroke-width="8" fill="none"/><ellipse cx="${W*.8}" cy="104" rx="72" ry="13" fill="none" stroke="#ffd23f" stroke-width="6" transform="rotate(-14 ${W*.8} 104)"/><circle cx="${W*.2}" cy="112" r="24" fill="#54cbd2"/><circle cx="${W*.2-7}" cy="106" r="6" fill="#a9ede0"/>`;
  m.innerHTML = `<defs><linearGradient id="sk" x2="0" y2="1"><stop stop-color="#ffcf8f"/><stop offset="1" stop-color="#fff0cf"/></linearGradient><linearGradient id="se" x2="0" y2="1"><stop stop-color="#54cbd2"/><stop offset="1" stop-color="#0f8fa8"/></linearGradient><linearGradient id="sp" x2="0" y2="1"><stop stop-color="#1b1650"/><stop offset="1" stop-color="#4b3aa8"/></linearGradient></defs>${s?space:`
   <rect width="${W}" height="118" fill="url(#sk)"/><circle cx="${W*.72}" cy="96" r="46" fill="#ff8a5c"/>
   <path d="M0 118V96q${W*.08}-26 ${W*.17} 0t${W*.15} 22zM${W} 118V88q-${W*.07}-20-${W*.13} 6t-${W*.1} 24z" fill="#e9a37c"/>
   <rect y="112" width="${W}" height="${H}" fill="url(#se)"/><path d="M${W*.72-60} 122h120M${W*.72-38} 134h76M${W*.72-20} 146h40" stroke="#ffd9a8" stroke-width="5" stroke-linecap="round"/>
   ${[...Array(14)].map((_,i)=>`<path d="M${(i*271)%W} ${150+(i*97)%Math.max(1,H-170)}q9-9 18 0t18 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35"/>`).join('')}`}
   <path d="${path}" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="2 17" stroke-linecap="round" opacity=".9"/>${isl}${boat}`;
  m.querySelectorAll('.i').forEach(e => e.onclick = () => e.dataset.i==='t' ? testInfo(s) : island(+e.dataset.i));
}
function island(i) {
  const seen = P.done.includes(i), f = LESSONS[i].f;
  show(`<div class="col" style="background:var(--cl)"><h1>Wyspa ${LESSONS[i].t}</h1>${seen?`<div class="row facts">${f.map(k=>{const [a,b]=ab(k);return `<button class="tip ${mastered(P,k)?'got':''}">${a}\u00a0×\u00a0${b} = ${a*b}</button>`}).join('')}</div><p>Dotknij działania, żeby zobaczyć kropki. Żółte są już opanowane.</p><div class="row"><button class="go" id="t">Pokaż kropki</button><button class="go" id="p">Ćwicz jeszcze raz</button></div>`:'<p class="tip">Ta wyspa jest jeszcze we mgle. Dopłyniesz do niej podczas codziennej wyprawy.</p>'}</div>`,
    { '#t':()=>tour(i,0,true), '#p':()=>practice(i), '.facts button':(_,n)=>tour(i,n,false) },home);
}
/* Powtarzanie wyspy: dowolnie wiele razy, bez wpływu na postępy i plan dnia. */
function tour(i, n, all) {
  const f = LESSONS[i].f, back = () => island(i);
  explain(f[n],[[`Wyspa ${LESSONS[i].t}`,(n+1)/f.length]],home,()=> all&&n+1<f.length ? tour(i,n+1,true) : back(),'Popatrz jeszcze raz',()=> all&&n ? tour(i,n-1,true) : back());
}
function practice(i) {
  const f = LESSONS[i].f, ones = f.filter(k=>k.startsWith('1-'));
  drill({ ks:shuffle([...f.filter(k=>!ones.includes(k)),...shuffle(ones).slice(0,3)]), steps:v=>[['Powtórka',v]], first:()=>island(i), record:()=>{}, then:()=>{
    tone('win');
    show(`<div class="col" style="background:var(--cl)"><div style="height:min(260px,36vh);width:220px">${hero(P,'wow')}</div><h1>Wyspa powtórzona!</h1><div class="row">${AGAIN}<button class="go" id="a">Na mapę</button></div></div>`,{ '#a':home, '.agn':()=>practice(i) },()=>island(i));
  } });
}

/* ---------- pytanie z klawiaturą ---------- */
const stepsBar = steps => `<div class="bar">${BACK}<div class="steps">${steps.map(([t,v])=>`<span><b><i style="width:${Math.round(v*100)}%"></i></b>${t}</span>`).join('')}</div><button class="x">Mapa</button></div>`;
const KEYS = `<div class="keys">${[1,2,3,4,5,6,7,8,9,'Usuń',0,'OK'].map(k=>`<button class="${k==='OK'||k==='Usuń'?'k':''}" data-k="${k}">${k}</button>`).join('')}</div>`;
function pad(onEnter, max=3) {
  let v = '', first = 0; const t0 = performance.now(), box = $('.box');
  keyFn = k => {
    if (k==='Backspace'||k==='Usuń') v = v.slice(0,-1);
    else if (k==='Enter'||k==='OK') { if (v) { const x = +v; v = ''; onEnter(x, first||performance.now()-t0); } return; }
    else if (v.length<max) { if (!first) first = performance.now()-t0; v += k; tone('tap'); }
    box.textContent = v;
  };
  $$('.keys button').forEach(b => b.addEventListener('click', () => keyFn && keyFn(b.dataset.k)));
}
/* quiet: bez poprawiania po błędzie (sprawdzian) */
function ask(o) {
  const { k, steps, exit, done, quiet, back=exit } = o;
  const [a,b] = flip(k), r = a*b;
  show(`<div class="play">${stepsBar(steps)}<div class="ask"><div class="q"><div class="pal">${hero(P)}</div><div class="big">${a} × ${b} = <span class="box"></span></div><div class="note"><div class="row">${quiet?'':EAR}<button class="link" id="dk">Nie wiem</button></div></div></div>${KEYS}</div></div>`,
    { '.x':exit, '.ear':()=>speak('type'), '#dk':()=>end(false,9e3) }, back);
  const end = (ok,ms) => {
    if (!keyFn) return; keyFn = null;
    if (quiet) { $('.box').textContent = ok?r:'…'; tone('tap'); return later(()=>done(ok,ms),250); }
    if (ok) { tone('ok'); const x = $('.box'); x.textContent = r; x.classList.add('good'); $('.pal').innerHTML = hero(P,'wow'); $('.note').textContent = shuffle(['Świetnie!','Tak jest!','Super!','Brawo!'])[0]; later(()=>done(true,ms),650); }
    else { tone('no'); explain(k,steps,exit,()=>done(false,ms),'Zapamiętajmy',()=>ask({...o, done:()=>done(false,ms)})); }
  };
  pad((x,ms) => end(x===r,ms)); once('type','type',3);
}
/* Kropki: te same kółka przesuwają się między układami, więc widać, skąd bierze się wynik. */
const DOTS = '<svg class="dots" viewBox="0 0 640 330" aria-hidden="true"></svg>';
function place(v, svg = $('.dots')) {
  if (!svg) return;
  const R = v.t ? v.m : v.n, C = v.t ? v.n : v.m, cut = v.cut||0, step = Math.min(58, 480/C, 316/(R+(cut?.5:0)));
  const w = C*step, x0 = 300-w/2, y0 = 165-(R+(cut?.5:0))*step/2, y = r => y0+(r+.5+(cut&&r>=cut?.5:0))*step;
  const old = [...svg.querySelectorAll('circle')], pos = [];
  for (let r=0;r<v.n;r++) for (let c=0;c<v.m;c++) { const [rr,cc] = v.t?[c,r]:[r,c]; pos.push([x0+(cc+.5)*step, y(rr), v.g(r,c)]); }
  svg.querySelectorAll('text,path').forEach(e => e.remove());
  old.slice(pos.length).forEach(e => e.remove());
  const put = (e,[x,yy,g]) => { e.style.transform = `translate(${x}px,${yy}px) scale(${step*.4/20})`; e.setAttribute('class','g'+g); };
  pos.forEach((q,i) => {
    let e = old[i];
    if (!e) {
      e = document.createElementNS('http://www.w3.org/2000/svg','circle'); e.setAttribute('r',20);
      if (old.length) e.style.transform = old[i%old.length].style.transform; else { put(e,q); e.style.opacity = 0; }
      svg.append(e); void e.getBoundingClientRect();
    }
    e.style.opacity = 1; put(e,q);
  });
  (v.lab||[]).forEach(([a,b,t]) => { const x = x0+w+10; svg.insertAdjacentHTML('beforeend',`<path d="M${x} ${y(a)-step*.4}h7V${y(b)+step*.4}h-7"/><text x="${x+18}" y="${(y(a)+y(b))/2+11}">${t}</text>`); });
}
const glue = s => s.replace(/ ([×]) /g,'\u00a0$1\u00a0');
function explain(k, steps, exit, next, title, back=exit) {
  const [a,b] = ab(k), sc = scenes(k);
  show(`<div class="play">${stepsBar(steps)}<div class="col"><h2>${title}</h2><div class="big">${a} × ${b} = ${a*b}</div>${DOTS}<p class="tip">${glue(hint(k))}${a!==b?`<br>${b} × ${a} to tyle samo.`:''}</p><div class="row">${EAR}<button class="go" id="a">Pamiętam</button></div></div></div>`,{ '.x':exit, '#a':next, '.ear':()=>run(true) },back);
  let mine = [];
  const run = again => {
    mine.forEach(clearTimeout); $('.dots').innerHTML = ''; place(sc[0]);
    const len = tell('f'+k,'#a',again) || 3.2;
    mine = sc.slice(1).map((v,i) => later(()=>place(v), 1000*len*(i+1)/sc.length));
  };
  run();
  later(()=>{ keyFn = x => x==='Enter' && !$('#a').disabled && next(); },300);
}

/* ---------- głos ---------- */
const VOICE = /*VOICE*/{}; // długość nagrań w sekundach, wpisuje build.js
let talk = null, line = null;
document.addEventListener('visibilitychange', () => { if (document.hidden) { hush(); free(); } });
const EAR = '<button class="ear" aria-label="Posłuchaj jeszcze raz"><svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><path d="M3 11h6l8-7v22l-8-7H3z" fill="currentColor"/><path d="M21 10q4 5 0 10M24 6q8 9 0 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button>';
function hush() { if (talk) { talk.pause(); talk = null; } }
/* Zwraca długość nagrania albo 0, gdy lektor milczy. */
function speak(id) {
  hush(); line = id;
  if (S.voice===false || !VOICE[id]) return 0;
  const a = talk = new Audio(`v/${id}.mp3`);
  /* Przy słabym Wi-Fi plik potrafi się nie wczytać za pierwszym razem. */
  a.onerror = () => later(() => { if (talk===a) { a.onerror = null; a.load(); a.play().catch(()=>{}); } }, 700);
  a.addEventListener('ended', () => { told.add(card(id)); if (lock?.a===a) free(); });
  a.play().catch(e => { if (e.name==='NotAllowedError' && lock?.a===a) free(); });
  return VOICE[id];
}
/* Karta z objaśnieniem: przyciski `sel` czekają, aż lektor skończy. Kartę wysłuchaną dziś do końca można minąć od razu.
   Gdy lektor milczy, nie wystartuje albo coś mu przerwie, przyciski się odblokowują. `again`: powtórka głośnikiem. */
let lock = null;
const told = new Set(), card = id => `${P?.id} ${today()} ${id}`;
function free() {
  if (!lock) return;
  const l = lock; lock = null; l.timers.forEach(clearTimeout);
  l.els.forEach(([e,text]) => { e.disabled = false; e.classList.remove('waits','runs'); if (text) e.textContent = text; });
}
function tell(id, sel, again=false) {
  const held = !!lock; free();
  const len = speak(id), a = talk;
  if (!len || (again && !held) || told.has(card(id))) return len;
  const els = $$(sel);
  lock = { a, els: els.map(e => {
    const text = els.length===1 && e.textContent;
    if (text) { e.style.minWidth = e.offsetWidth+'px'; e.textContent = 'Posłuchaj…'; }
    e.style.setProperty('--len',len+'s'); e.disabled = true; e.classList.add('waits'); return [e,text];
  }), timers: [setTimeout(() => { if (lock?.a===a && !a.currentTime) free(); },4000), setTimeout(() => { if (lock?.a===a) free(); },1000*len+6000)] };
  a.addEventListener('playing', () => { if (lock?.a===a) els.forEach(e => e.classList.add('runs')); });
  return len;
}
function once(id, line=id, times=1, sel) { P.heard = P.heard||{}; const n = P.heard[id]||0; if (n>=times) return; P.heard[id] = n+1; save(); sel ? tell(line,sel) : speak(line); }

const AGAIN = '<button class="soft agn"><svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><path d="M23 14a9 9 0 1 1-3-6.7" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M24 2v9h-9z" fill="currentColor"/></svg>Jeszcze raz</button>';

/* ---------- lekcje z kropkami ---------- */
function school(i, done, exit, j=0) {
  const L = SCHOOL[i];
  show(`<div class="play">${stepsBar([[`Lekcja ${i+1}: ${L.t}`,0]])}<div class="col lesson"><div class="big"></div>${DOTS}<p class="tip"></p><div class="row act"></div></div></div>`,{ '.x':home },exit);
  const next = () => {
    if (++j < L.s.length) return step();
    P.school = P.school||[]; if (!P.school.includes(i)) P.school.push(i); save(); tone('win');
    show(`<div class="col" style="background:var(--cl)"><div style="height:min(260px,36vh);width:220px">${hero(P,'wow')}</div><h1>Lekcja ukończona!</h1><p class="tip">Możesz ją powtórzyć tyle razy, ile chcesz.</p><div class="row">${AGAIN}<button class="go" id="a">Dalej</button></div></div>`,{ '#a':done, '.agn':()=>school(i,done,exit) },()=>school(i,done,exit,L.s.length-1));
  };
  const step = () => {
    const x = L.s[j];
    backFn = () => { if (!j) return exit(); j--; step(); };
    $('.steps i').style.width = j/L.s.length*100+'%';
    $('.big').textContent = x.e||'\u00a0'; $('.tip').textContent = glue(x.s);
    if (x.q) $('.dots').innerHTML = '';
    place(x.v);
    $('.act').innerHTML = EAR + (x.q ? x.o.map(n=>`<button class="go n">${n}</button>`).join('') : `<button class="go n">${x.b||'Dalej'}</button>`);
    $('.ear').onclick = () => tell(`l${i}-${j}`,'.n',true);
    $$('.n').forEach((e,n) => e.onclick = () => {
      if (!x.q) { tone('tap'); return next(); }
      if (x.o[n]===x.q) { tone('ok'); return next(); }
      tone('no'); e.disabled = true; e.style.opacity = .35; $('.tip').textContent = LINES.again; speak('again');
    });
    tell(`l${i}-${j}`,'.n');
  };
  step();
}
function lessons() {
  show(`<div class="col" style="background:var(--cl)"><h1>Lekcje z kropkami</h1><div class="gear les">${SCHOOL.map((l,i)=>`<button class="${(P.school||[]).includes(i)?'on':''}"><div><svg class="dots mini" viewBox="0 0 640 330"></svg></div><b>${i+1}. ${l.t}</b></button>`).join('')}</div></div>`,
    { '.gear button':(_,i)=>school(i,lessons,lessons) },home);
  $$('.mini').forEach((e,i)=>{ const v = SCHOOL[i].s[2].v; place({...v,lab:[]},e); });
}

/* Seria pytań; błędne wracają po dwóch kolejnych. Wstecz pozwala zrobić poprzednie działania jeszcze raz, bez wpisywania ich do postępów. */
function drill({ ks, steps, then, first, record }) {
  const q = [...ks], total = q.length, past = []; let good = 0;
  const next = () => {
    if (!q.length) return then();
    const k = q[0], st = steps(good/total);
    const redo = i => i<0 ? first() : ask({ k:past[i], steps:st, exit:home, back:()=>redo(i-1), done:()=> i+1<past.length ? redo(i+1) : now() });
    const now = () => ask({ k, steps:st, exit:home, back:()=>redo(past.length-1), done:(ok,ms)=>{ q.shift(); past.push(k); record(k,ok,ms); if (ok) good++; else q.splice(Math.min(2,q.length),0,k); next(); } });
    now();
  };
  next();
}

/* ---------- codzienna wyprawa ---------- */
function session() {
  const d = day(), t = today(), exit = home;
  const bar = (i,v) => ['Rozgrzewka','Nowość','Gra'].map((n,j)=>[n, j<i?1:j===i?v:0]);
  const quiz = (ks, i, from, then, first=exit) => drill({ ks, steps:v=>bar(i,from+(1-from)*v), then, first, record:(k,ok,ms)=>{ answer(P,k,ok,ms,t); save(); } });
  if (!d.warm) {
    const w = warmup(P,t);
    return quiz(w,0,0,()=>{ d.warm = true; d.lesson = lessonToday(P,t); save(); session(); });
  }
  if (!d.learn) {
    const i = d.lesson;
    if (i==null) { d.learn = true; save(); return session(); }
    const dot = schoolFor(P,i);
    if (dot>=0) return school(dot,session,exit);
    const news = LESSONS[i].f.filter(k=>!k.startsWith('1-'));
    const fin = () => { d.learn = true; P.extra = null; save(); session(); };
    let n = 0;
    const one = () => {
      if (n>=news.length) { introduce(P,i,t); save(); return quiz(shuffle(news),1,.6,fin,()=>{ n = news.length-1; one(); }); }
      const k = news[n], st = bar(1,.6*n/news.length);
      explain(k,st,exit,()=>{ const again = () => ask({ k, steps:st, exit, back:one, done:ok => ok ? (n++,one()) : again() }); again(); },'Nowe działanie',()=>{ if (n) { n--; one(); } else i===0 ? rule() : exit(); });
    };
    if (P.done.includes(i)) return quiz(shuffle(news),1,.6,fin);
    const rule = () => explain('1-7',bar(1,0),exit,one,'Zasada razy 1');
    return i===0 ? rule() : one();
  }
  if (!d.game) return games(false);
  home();
}

/* ---------- gry ---------- */
const balloon = (c,t) => `<svg viewBox="0 0 100 150"><path d="M50 108q-12 20 0 40" fill="none" stroke="#17324d" stroke-width="2"/><path d="M50 4c56 0 52 74 0 100C-2 78-6 4 50 4z" fill="${c}"/><path d="m43 112 7-10 7 10z" fill="${c}"/><path d="M24 28q6-12 16-13" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".7"/><text x="50" y="66" text-anchor="middle" font-size="40" font-weight="800" fill="#fff">${t}</text></svg>`;
function games(free) {
  if (known(P).length<6) return finish(free,'');
  const exit = home;
  show(`<div class="col" style="background:var(--cl)"><div class="row"><h1>Wybierz grę</h1>${EAR}</div><div class="cards">
   <button>${balloon('#d6335c','24')}Balony<small>Przebij balon z wynikiem</small></button>
   <button><svg viewBox="0 0 120 150"><rect x="6" y="22" width="70" height="52" rx="12" fill="var(--c)"/><rect x="44" y="78" width="70" height="52" rx="12" fill="#ffd23f"/><text x="41" y="57" text-anchor="middle" font-size="25" font-weight="800" fill="#fff">3 × 4</text><text x="79" y="114" text-anchor="middle" font-size="30" font-weight="800" fill="#17324d">12</text></svg>Pary<small>Połącz działanie z wynikiem</small></button>
   <button>${hero(P,'wow')}Wyścig<small>${P.best?`60 sekund, rekord: ${P.best}`:'60 sekund, ustanów rekord'}</small></button></div></div>`,
   { '.cards button':(_,i)=>rules(i,free), '.ear':()=>speak('game') },exit);
  once('game','game',3);
}
function rules(i, free) {
  const go = () => [balloons,pairs,race][i](free);
  show(`<div class="col" style="background:var(--cl)"><div style="height:min(230px,32vh);width:200px">${hero(P)}</div><h1>${RULES[i][0]}</h1><p class="tip">${RULES[i][1]}</p><div class="row">${EAR}<button class="go" id="a">Gramy!</button></div></div>`,{ '#a':go, '.ear':()=>tell('r'+i,'#a',true) },()=>games(free));
  once('r'+i,'r'+i,2,'#a');
}
function finish(free, line, again) {
  const d = day(); tone('win');
  let gift = '';
  if (!free) { d.game = true; if (!P.days.includes(d.d)) { P.days.push(d.d); const g = GEAR[P.days.length-1]; if (g) { P.wear = g; gift = g; } } save(); }
  show(`<div class="col" style="background:linear-gradient(var(--cl),#fff3c4)"><div style="height:min(320px,42vh);width:270px">${hero(P,'wow')}</div><h1>${free?'Dobra gra!':'Wyprawa ukończona!'}</h1><p class="tip">${line} ${gift?`Nowy skarb: <b>${gift}</b>. `:''}${free?'':'Na dziś wystarczy, jutro ruszamy dalej.'}</p><div class="row"><button class="go" id="a">Na mapę</button>${AGAIN}</div></div>`,{ '#a':home,'.agn':()=>again?again():games(true) },home);
  if (!free) later(()=>speak('bye'),600);
}
function balloons(free) {
  const q = gameFacts(P,10); let good = 0, clean = 0; const total = q.length, cs = ['#d6335c','#6a48e0','#0b7d7a','#c65300'], again = new Set();
  const next = () => {
    if (!q.length) return finish(free,`Bezbłędne balony: ${clean} z ${total}.`,()=>balloons(true));
    const k = q.shift(), [a,b] = flip(k), o = options(k), c = shuffle(cs); let lock = false;
    show(`<div class="play air">${stepsBar([['Balony',good/total]])}<div class="ask" style="grid-template-columns:1fr"><div class="big">${a} × ${b}</div><div class="bal">${o.map((x,i)=>`<button aria-label="${x}">${balloon(c[i],x)}</button>`).join('')}</div></div></div>`,
    { '.x':home, '.bal button':(e,i)=>{
      if (lock) return; lock = true;
      const ok = o[i]===a*b; answer(P,k,ok,0,today(),'pick'); save();
      if (ok) { tone('ok'); good++; if (!again.has(k)) clean++; e.classList.add('pop'); later(next,400); }
      else { tone('no'); again.add(k); q.splice(Math.min(2,q.length),0,k); $$('.bal button').forEach((x,j)=>o[j]!==a*b&&x.classList.add('no')); $('.big').textContent = `${a} × ${b} = ${a*b}`; later(next,2200); }
    } },()=>games(free));
  };
  next();
}
function pairs(free) {
  let round = 0, miss = 0;
  const deal = () => {
    if (round===2) return finish(free, miss?`Wszystkie pary połączone, pomyłki: ${miss}.`:'Wszystkie pary bez pomyłki!',()=>pairs(true));
    const seen = new Set(), ks = gameFacts(P,99).filter(k=>!seen.has(prod(k))&&seen.add(prod(k))).slice(0,6);
    const cs = shuffle(ks.flatMap(k=>[{k,t:flip(k).join(' × ')},{k,t:prod(k),r:1}])); let sel = -1, left = ks.length;
    show(`<div class="play">${stepsBar([['Pary',round/2]])}<div class="ask" style="grid-template-columns:1fr"><h2>Połącz działanie z wynikiem</h2><div class="pairs">${cs.map(c=>`<button class="${c.r?'r':''}">${c.t}</button>`).join('')}</div></div></div>`,
    { '.x':home, '.pairs button':(e,i)=>{
      const bs = $$('.pairs button');
      if (sel===i) { e.classList.remove('on'); sel = -1; return; }
      if (sel<0 || !cs[sel].r===!cs[i].r) { bs[sel]?.classList.remove('on'); e.classList.add('on'); sel = i; tone('tap'); return; }
      const ok = cs[sel].k===cs[i].k, ex = cs[sel].r?cs[i].k:cs[sel].k; answer(P,ex,ok,0,today(),'pick'); save();
      if (ok) { tone('ok'); e.classList.add('gone'); bs[sel].classList.add('gone'); if (!--left) { round++; later(deal,400); } }
      else { tone('no'); miss++; [e,bs[sel]].forEach(x=>{ x.classList.remove('on','shake'); void x.offsetWidth; x.classList.add('shake'); }); }
      sel = -1;
    } },()=>games(free));
  };
  deal();
}
function race(free) {
  let n = 0, q = [], left = 60, live = true, last = null;
  const goal = Math.max(8,P.best+1);
  show(`<div class="play">${stepsBar([['60 s',1]])}<div class="ask"><div class="q"><div class="track"><svg class="f" style="left:88%" viewBox="0 0 30 52"><path d="M4 0v52" stroke="#17324d" stroke-width="5"/><path d="M6 2h22l-6 9 6 9H6z" fill="#e8364f"/></svg><div>${hero(P)}</div></div><div class="big" style="margin-top:14px"></div><div class="note"></div></div>${KEYS}</div></div>`,{ '.x':home },()=>games(free));
  const next = () => {
    if (!q.length) q = gameFacts(P,12).filter(k=>k!==last);
    const k = q.shift(), [a,b] = flip(k); last = k;
    $('.big').innerHTML = `${a} × ${b} = <span class="box"></span>`;
    const box = $('.box'), t0 = performance.now(); let v = '', first = 0;
    keyFn = c => {
      if (!live) return;
      if (c==='Backspace'||c==='Usuń') v = v.slice(0,-1);
      else if (c==='Enter'||c==='OK') {
        if (!v) return; const ok = +v===a*b; answer(P,k,ok,first,today()); save(); keyFn = null;
        if (ok) { n++; tone('ok'); $('.track div').style.left = Math.min(84,84*n/goal)+'%'; $('.note').textContent = `Dobre odpowiedzi: ${n}`; next(); }
        else { tone('no'); box.textContent = a*b; box.classList.add('good'); $('.note').textContent = `${a} × ${b} = ${a*b}`; later(next,1500); }
        return;
      } else if (v.length<3) { if (!first) first = performance.now()-t0; v += c; tone('tap'); }
      box.textContent = v;
    };
  };
  $$('.keys button').forEach(b=>b.addEventListener('click',()=>keyFn&&keyFn(b.dataset.k)));
  const tick = () => { left--; $('.steps i').style.width = left/60*100+'%'; $('.steps span').lastChild.textContent = left+' s'; if (left>0) return later(tick,1000); live = false; const rec = n>P.best; if (rec) P.best = n; save(); finish(free,`${n} ${plural(n,'dobra odpowiedź','dobre odpowiedzi','dobrych odpowiedzi')} w minutę.${rec?' Nowy rekord!':` Rekord: ${P.best}.`}`,()=>race(true)); };
  next(); later(tick,1000);
}

/* ---------- sprawdzian etapu ---------- */
function testInfo(s) {
  const ok = testOpen(P,s), t = P.tests[s];
  show(`<div class="col" style="background:var(--cl)"><svg viewBox="-60 -136 120 142" height="180">${castle}</svg><h1>Zamek: ${s?'od 6 do 10':'od 1 do 5'}</h1><p class="tip">${ok?'20 działań. Co najmniej 18 dobrych odpowiedzi otwiera zamek.':'Brama otworzy się, gdy odkryjesz wszystkie wyspy i opanujesz większość działań.'}${t?`<br>Ostatni wynik: ${t.n} z 20.`:''}</p>${ok?'<button class="go" id="a">Otwórz bramę</button>':''}<button class="link" id="b">Na mapę</button></div>`,
  { '#b':home, '#a':()=>{
    const q = shuffle(stageFacts(s).filter(k=>!k.startsWith('1-'))); while (q.length<20) q.push(...shuffle(q).slice(0,20-q.length)); q.length = 20;
    let n = 0, i = 0; const bad = [];
    const next = () => {
      if (i===20) { const pass = n>=18; P.tests[s] = { n, pass:pass||!!P.tests[s]?.pass, d:today() }; save(); return result(s,n,pass,bad); }
      const k = q[i]; ask({ k, quiet:true, steps:[['Sprawdzian',i++/20]], exit:home, back:()=>testInfo(s), done:(r,ms)=>{ answer(P,k,r,ms,today()); save(); r ? n++ : bad.push(k); next(); } });
    };
    next();
  } },home);
}
function result(s, n, pass, bad) {
  tone('win');
  show(`<div class="col" style="background:linear-gradient(#ffe48a,#fff3c4)"><div style="height:min(260px,36vh);width:220px">${hero(P,'wow')}</div><h1>${pass?'Zamek otwarty!':'Już blisko!'}</h1><p class="tip"><b>${esc(P.name)}</b>: ${n} z 20. ${pass?`Tabliczka ${s?'od 6 do 10':'od 1 do 5'} zdobyta.`:'Te działania wrócą w powtórkach.'}</p>${bad.length?`<div class="row">${[...new Set(bad)].map(k=>`<span class="tip">${ab(k).join(' × ')} = ${prod(k)}</span>`).join('')}</div>`:''}<button class="go" id="a">Na mapę</button></div>`,{ '#a':home },home);
}

/* ---------- rodzic ---------- */
let pi = 0;
function parent() {
  stay = !!$('.par'); // zmiana ustawienia nie przewija panelu na początek
  const p = S.profiles[pi], t = today(); paint(p);
  const s = introduced(p,0)&&share(p,0)===1 ? 1 : 0, left = daysLeft(p,s,t), end = t+left, slack = goalNo(s)-end, name = s?'6–10':'1–5';
  const got = stageFacts(s).filter(k=>mastered(p,k)).length, all = stageFacts(s).length;
  const pace = left===0 ? `Etap ${name} jest opanowany.` : `Etap ${name}: opanowane ${got} z ${all} działań. Przy codziennej nauce koniec około ${say(end)}, ${slack>=0?`czyli z zapasem ${slack} ${plural(slack,'dnia','dni','dni')}.`:`czyli ${-slack} ${plural(-slack,'dzień','dni','dni')} po terminie. Pomoże dodatkowa lekcja.`}`;
  const hard = known(p).filter(k=>p.facts[k].err).sort((x,y)=>p.facts[y].err-p.facts[x].err).slice(0,6);
  const cell = (a,b) => { const k = a<b?`${a}-${b}`:`${b}-${a}`, f = p.facts[k]; return `<span class="${!f?'':f.b>=MASTER?'c':f.b?'b':'a'}">${a*b}</span>`; };
  show(`<div class="par"><header><h1>Panel rodzica</h1><button class="soft" id="x">Zamknij</button></header>
   <div class="tabs" style="margin-bottom:14px">${S.profiles.map((q,i)=>`<button class="${i===pi?'on':''}">${esc(q.name)}</button>`).join('')}</div>
   <p class="state">${pace}</p>
   <div class="row" style="justify-content:flex-start;margin-bottom:22px"><button class="soft" id="rs">${esc(p.name)}: zacznij od nowa</button><button class="soft" id="vt">Sprawdź lektora</button><span id="vi" role="status"></span></div>
   <div class="two"><div><h2>Co już umie</h2><div class="grid" style="margin-top:10px"><span class="h">×</span>${[...Array(10)].map((_,i)=>`<span class="h">${i+1}</span>`).join('')}${[...Array(10)].map((_,r)=>`<span class="h">${r+1}</span>${[...Array(10)].map((_,c)=>cell(r+1,c+1)).join('')}`).join('')}</div>
   <div class="key"><span class="c">opanowane</span><span class="b">w nauce</span><span class="a">sprawia kłopot</span><span class="n">przed nami</span></div></div>
   <div><h2>Najtrudniejsze</h2><p style="margin:8px 0 18px">${hard.length?hard.map(k=>`${ab(k).join(' × ')} = ${prod(k)} (${p.facts[k].err} ${plural(p.facts[k].err,'błąd','błędy','błędów')})`).join('<br>'):'Jeszcze brak danych.'}</p>
   <h2>Regularność</h2><p style="margin:8px 0 18px">Dni nauki: ${p.days.length}. Ostatnio: ${p.days.length?say(p.days[p.days.length-1]):'jeszcze nie było'}. Rekord wyścigu: ${p.best}.${p.tests.map((x,i)=>x?`<br>Sprawdzian ${i?'6–10':'1–5'}: ${x.n} z 20, ${say(x.d)}.`:'').join('')}</p>
   <h2>Opanowane, czyli jak?</h2><p style="margin:8px 0 0">Dobra odpowiedź z pamięci w trzech różnych dniach, w rosnących odstępach, a za trzecim razem w czasie do 6 sekund.</p></div></div>
   <section class="set"><h2>Ustawienia</h2>
   <label>Imię <input id="nm" maxlength="14" value="${esc(p.name)}"></label>
   <label>Termin etapu 1–5 <input type="date" id="g0" value="${S.goal[0]}"></label><label>Termin etapu 6–10 <input type="date" id="g1" value="${S.goal[1]}"></label>
   <label>Głos lektora <input type="checkbox" id="vo" ${S.voice!==false?'checked':''}></label><label>Dźwięki gry <input type="checkbox" id="sn" ${S.sound?'checked':''}></label>
   <div class="row" style="justify-content:flex-start"><button class="soft" id="ex">Dodatkowa lekcja dziś</button>${stage2Open(p)?'':'<button class="soft" id="o2">Otwórz etap 6–10 już teraz</button>'}${!FRAMED?'':'<button class="soft" id="nx">Podgląd: przejdź do jutra</button>'}</div><p id="info" role="status">${FRAMED?`Data w aplikacji: ${say(t)}.`:''}</p></section>
   <section class="set"><h2>Kopia zapasowa</h2><p>Postępy są zapisane tylko na tym tablecie. Zrób kopię od czasu do czasu, najlepiej na Dysk Google, i zawsze przed ${APK?'odinstalowaniem aplikacji':'czyszczeniem danych Chrome'}.</p>
   <div class="row" style="justify-content:flex-start">${WEB?'<button class="soft" id="bs">Zapisz kopię</button>':''}<label class="soft file">Wczytaj kopię<input type="file" id="bl" accept=".json,application/json"></label></div><p id="bi" role="status"></p>${WEB?`<p id="net">${netText()}</p>`:''}</section></div>`,
  { '#x':who, '.tabs button':(_,i)=>{pi=i;parent()},
    '#ex':()=>{ const i = nextLesson(p,t); if (i==null) return $('#info').textContent = 'Teraz nie ma kolejnej lekcji do dodania.'; p.extra = t; if (p.day?.d===t) { p.day.warm = true; p.day.learn = false; p.day.game = false; p.day.lesson = p.day.lesson!=null&&!p.done.includes(p.day.lesson)?p.day.lesson:i; } save(); $('#info').textContent = `Gotowe. Lekcja ${LESSONS[i].t} czeka na mapie.`; },
    '#o2':()=>{p.open2=true;save();parent()}, '#nx':()=>{S.shift++;save();parent()},
    '#rs':()=>startOver(pi) },
  who);
  $('#vt').onclick = () => {
    const m = t => { const e = $('#vi'); if (e) e.textContent = t; }, on = S.voice; S.voice = true; m('Wczytuję nagranie…'); speak('map'); S.voice = on;
    const a = talk; a.addEventListener('playing', () => m('Lektor mówi. Jeśli go nie słychać, podgłośnij multimedia na tablecie.')); a.addEventListener('error', () => m('Nie udało się wczytać nagrania. Sprawdź internet i spróbuj ponownie.'));
  };
  if (WEB) $('#bs').onclick = async () => {
    const d = new Date(), name = `tabliczka-kopia-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`, blob = new Blob([JSON.stringify(S)],{type:'application/json'});
    if (APK) { window.onTabletSaved = done => { const e = $('#bi'); if (e) e.textContent = done ? 'Kopia zapisana.' : 'Kopia nie została zapisana.'; }; return Tablet.save(name, JSON.stringify(S)); }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),9e3);
    $('#bi').textContent = `Kopia ${name} jest w folderze Pobrane.`;
  };
  $('#bl').onchange = async e => {
    let n; try { n = restore(await e.target.files[0].text()); } catch { return $('#bi').textContent = 'To nie jest kopia z tej gry. Nic się nie zmieniło.'; }
    show(`<div class="col bk" style="background:var(--cl)"><h1>Wczytać kopię?</h1><p class="tip">W kopii: ${n.profiles.map(q=>`${esc(q.name)}, dni nauki: ${q.days.length}`).join('; ')}. Zastąpi ona obecne postępy na tym tablecie.</p><button class="go" id="a">Wczytaj</button></div>`,{ '#a':()=>{ S = n; pi = 0; save(); parent(); } },parent);
  };
  $('#nm').onchange = e => { p.name = e.target.value.trim()||p.name; save(); parent(); };
  [0,1].forEach(i => $('#g'+i).onchange = e => { if (e.target.value) { S.goal[i] = e.target.value; save(); parent(); } });
  $('#vo').onchange = e => { S.voice = e.target.checked; save(); };
  $('#sn').onchange = e => { S.sound = e.target.checked; save(); };
}

function boot(d) {
  let old = d?.S; if (!old) try { old = JSON.parse(localStorage.getItem(KEY)); } catch {}
  S = old?.profiles ? old : fresh(); who();
}
window.claude?.hot?.snapshot?.(() => ({ S }));
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
