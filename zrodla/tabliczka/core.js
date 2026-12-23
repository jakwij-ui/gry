/* Zasady nauki: kolejność działań, powtórki, tempo. Bez dostępu do ekranu, dzięki czemu da się je testować osobno. */
const LESSONS = [
  { t: '×1 i ×2', f: ['1-1','1-2','1-3','1-4','1-5','1-6','1-7','1-8','1-9','1-10','2-2','2-3','2-4','2-5'] },
  { t: '×2', f: ['2-6','2-7','2-8','2-9','2-10'] },
  { t: '×10 i ×5', f: ['3-10','4-10','5-10','3-5','4-5','5-5'] },
  { t: '×5', f: ['5-6','5-7','5-8','5-9'] },
  { t: '×3', f: ['3-3','3-4','3-6'] },
  { t: '×3', f: ['3-7','3-8','3-9'] },
  { t: '×4', f: ['4-4','4-6','4-7'] },
  { t: '×4', f: ['4-8','4-9'] },
  { t: '×10', f: ['6-10','7-10','8-10','9-10','10-10'] },
  { t: '×9', f: ['6-9','7-9'] },
  { t: '×9', f: ['8-9','9-9'] },
  { t: '×6', f: ['6-6','6-7'] },
  { t: '6, 7, 8', f: ['6-8','7-7'] },
  { t: '7 i 8', f: ['7-8','8-8'] }
];
const STAGES = [[0,1,2,3,4,5,6,7],[8,9,10,11,12,13]];
const GAP = [0,1,2,4,7,14];   // po ilu dniach wraca działanie na danym poziomie
const MASTER = 3;             // od tego poziomu działanie uznajemy za opanowane
const SLOW = 6000;            // wolniejsza odpowiedź to jeszcze liczenie, nie pamięć
const ab = k => k.split('-').map(Number);
const prod = k => { const [a,b] = ab(k); return a*b; };
const stageFacts = s => STAGES[s].flatMap(i => LESSONS[i].f);
const ALL = [...stageFacts(0), ...stageFacts(1)];
const shuffle = a => { a = [...a]; for (let i=a.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };

const newProfile = (id,name,kind,color) => ({ id,name,kind,color, wear:null, facts:{}, done:[], day:null, days:[], best:0, tests:[null,null], open2:false, extra:null, placed:false });
const known = p => Object.keys(p.facts);
const mastered = (p,k) => (p.facts[k]?.b||0) >= MASTER;
const share = (p,s) => { const f = stageFacts(s); return f.filter(k => mastered(p,k)).length / f.length; };
const introduced = (p,s) => STAGES[s].every(i => p.done.includes(i));
const stage2Open = p => p.open2 || (introduced(p,0) && (share(p,0) >= .8 || !!p.tests[0]?.pass));
const testOpen = (p,s) => introduced(p,s) && share(p,s) >= .8;

/* how: 'type' = wpisana z pamięci, 'pick' = wybrana z podanych */
function answer(p, k, ok, ms, today, how='type') {
  const f = p.facts[k] || (p.facts[k] = { b:0, due:today, ok:0, err:0, t:null, up:null });
  if (!ok) {
    f.err++;
    f.b = how==='pick' ? Math.max(0,f.b-1) : (f.b>=3 ? 1 : 0);
    f.due = today; f.up = null;
    return f;
  }
  f.ok++;
  if (how==='pick') return f;
  f.t = f.t==null ? ms : Math.round(f.t*.6 + ms*.4);
  if (f.due > today || f.up === today) return f;
  let b = Math.min(5, f.b+1);
  if (ms > SLOW && b > 2) b = Math.max(2, Math.min(f.b,b));
  f.b = b; f.up = today; f.due = today + GAP[b];
  return f;
}
function warmup(p, today, max=16) {
  const due = shuffle(known(p).filter(k => p.facts[k].due <= today));
  return shuffle(due.sort((x,y) => p.facts[x].b - p.facts[y].b).slice(0,max));
}
function nextLesson(p, today) {
  const i = LESSONS.findIndex((_,n) => !p.done.includes(n));
  if (i < 0 || (i >= 8 && !stage2Open(p))) return null;
  return i;
}
const shaky = p => known(p).filter(k => p.facts[k].b === 0).length;
/* Nowe działania dopiero wtedy, gdy poprzednie nie sprawiają dużego kłopotu. */
const lessonToday = (p, today) => shaky(p) > 4 && p.extra !== today ? null : nextLesson(p, today);
function introduce(p, i, today) {
  if (!p.done.includes(i)) p.done.push(i);
  LESSONS[i].f.forEach((k,n) => { if (!p.facts[k]) {
    const one = k.startsWith('1-');
    p.facts[k] = { b: one?2:0, due: one ? today+1+n%3 : today, ok:0, err:0, t:null, up:null };
  }});
}
function gameFacts(p, n) {
  const pool = known(p).map(k => ({ k, w: (k.startsWith('1-') ? .15 : 1) * (6 - p.facts[k].b) * (1 + Math.min(3,p.facts[k].err)*.4) }));
  const out = [];
  while (out.length < n && pool.length) {
    let r = Math.random() * pool.reduce((s,x) => s+x.w, 0), i = 0;
    while (i < pool.length-1 && (r -= pool[i].w) > 0) i++;
    out.push(pool.splice(i,1)[0].k);
  }
  return out;
}
function options(k) {
  const [a,b] = ab(k), r = a*b, set = new Set();
  shuffle([(a+1)*b,(a-1)*b,a*(b+1),a*(b-1),r+10,r-10,r+1,r-1,r+2]).forEach(x => { if (x>0 && x!==r && x<=110 && set.size<3) set.add(x); });
  return shuffle([r,...set]);
}
/* Ile dni nauki zostało do końca etapu, przy jednej lekcji dziennie. */
function daysLeft(p, s, today) {
  const left = STAGES[s].filter(i => !p.done.includes(i)).length;
  const lack = stageFacts(s).filter(k => p.facts[k] && !mastered(p,k));
  if (!left && !lack.length) return 0;
  const used = p.day?.d === today && p.day.learn ? 1 : 0;
  if (left) return left - 1 + used + 3;
  return Math.max(1, ...lack.map(k => { const f = p.facts[k]; let d = Math.max(0,f.due-today); for (let b=f.b+1;b<MASTER;b++) d += GAP[b]; return d; }));
}
function hint(k) {
  const [a,b] = ab(k), r = a*b;
  if (a===1) return `Razy 1 nic nie zmienia: zostaje ${b}.`;
  if (a===2) return `Podwój: ${b} + ${b} = ${r}.`;
  if (b===10) return `Razy 10 to dopisane zero: 10 × ${a} = ${r}.`;
  if (a===5||b===5) { const o = a===5?b:a; return `10 × ${o} = ${10*o}, a 5 × ${o} to połowa: ${r}.`; }
  if (a===3) return `2 × ${b} = ${2*b} i jeszcze jedno ${b}: ${2*b} + ${b} = ${r}.`;
  if (a===4) return `Podwój dwa razy: ${b}, ${2*b}, ${r}.`;
  if (b===9) return `10 × ${a} = ${10*a}, zabierz ${a}: ${10*a} − ${a} = ${r}.`;
  if (a===6) return `5 × ${b} = ${5*b} i jeszcze jedno ${b}: ${5*b} + ${b} = ${r}.`;
  if (k==='7-7') return '5 × 7 = 35 i 2 × 7 = 14. Razem 35 + 14 = 49.';
  if (k==='7-8') return 'Zapamiętaj kolejne cyfry: 5, 6, 7, 8. To znaczy 56 = 7 × 8.';
  return '4 × 8 = 32, a 8 × 8 to dwa razy tyle: 32 + 32 = 64.';
}
if (typeof module !== 'undefined') module.exports = { LESSONS, STAGES, ALL, GAP, ab, prod, stageFacts, newProfile, known, mastered, share, introduced, stage2Open, testOpen, answer, warmup, nextLesson, lessonToday, introduce, gameFacts, options, daysLeft, hint };
