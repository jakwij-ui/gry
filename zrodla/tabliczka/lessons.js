/* Lekcje z kropkami i wszystkie kwestie lektora.
   Układ: n = rzędy, m = kolumny, g(r,c) = grupa: 0 i 1 to kolory, 2 to pusta kropka. t: obrócony. cut: odstęp przed tym rzędem. lab: podpisy [rząd od, rząd do, tekst]. */
const G = (n,m,x={}) => ({ n, m, g:()=>0, ...x });
const tail = k => r => r>=k ? 1 : 0, half = (r,c) => c>4 ? 2 : 0;
const SCHOOL = [
  { t:'Rzędy', before:0, s:[
    { s:'Cześć! Pokażę ci, jak mnożenie wygląda na kropkach. Popatrz: to jest jeden rząd. Są w nim 4 kropki.', v:G(1,4,{lab:[[0,0,'4']]}), b:'Dołóż rząd' },
    { s:'Teraz są dwa rzędy po 4. Dodajemy: 4 + 4 = 8.', v:G(2,4,{lab:[[0,0,'4'],[1,1,'8']]}), b:'Dołóż rząd' },
    { s:'Trzy rzędy po 4 to razem 12 kropek. Zapisujemy to tak: 3 × 4 = 12.', v:G(3,4,{lab:[[0,0,'4'],[1,1,'8'],[2,2,'12']]}), e:'3 × 4 = 12' },
    { s:'Teraz ty. Policz: ile kropek mają 2 rzędy po 5?', v:G(2,5), e:'2 × 5', q:10, o:[7,10,12] },
    { s:'Brawo! Mnożenie to szybkie liczenie równych rzędów.', v:G(2,5,{lab:[[0,0,'5'],[1,1,'10']]}), e:'2 × 5 = 10' } ] },
  { t:'Obracanie', before:0, s:[
    { s:'Tu są 3 rzędy po 5 kropek. 3 × 5 = 15.', v:G(3,5), e:'3 × 5 = 15', b:'Obróć' },
    { s:'Prostokąt się obrócił. Teraz jest 5 rzędów po 3. Ale żadna kropka nie zniknęła i żadna nie przybyła.', v:G(3,5,{t:1}), e:'5 × 3 = 15' },
    { s:'Dlatego 3 × 5 i 5 × 3 to tyle samo. Uczysz się jednego działania, a znasz od razu dwa!', v:G(3,5), e:'3 × 5 = 5 × 3' },
    { s:'Wiemy już, że 2 × 7 = 14. Ile to 7 × 2?', v:G(2,7), e:'7 × 2', q:14, o:[9,14,16] },
    { s:'Tak! Obracanie niczego nie zmienia.', v:G(2,7,{t:1}), e:'7 × 2 = 14' } ] },
  { t:'Podwajanie', before:0, s:[
    { s:'Razy 2 to podwajanie. Popatrz: w tym rzędzie jest 6 kropek.', v:G(1,6,{lab:[[0,0,'6']]}), b:'Podwój' },
    { s:'Pojawił się drugi, taki sam rząd. Dodajemy: 6 + 6 = 12. Czyli 2 × 6 = 12.', v:G(2,6,{lab:[[0,1,'12']]}), e:'2 × 6 = 12', b:'Podwój znowu' },
    { s:'Teraz są 4 rzędy. Dodajemy: 12 + 12 = 24. Czyli 4 × 6 = 24. Razy 4 to podwajanie dwa razy.', v:G(4,6,{g:tail(2),cut:2,lab:[[0,1,'12'],[2,3,'12']]}), e:'4 × 6 = 24' },
    { s:'Teraz ty. Podwój 3, a potem podwój jeszcze raz. Ile to 4 × 3?', v:G(4,3,{g:tail(2),cut:2}), e:'4 × 3', q:12, o:[7,12,14] },
    { s:'Świetnie! Najpierw 3, potem 6, a na końcu 12.', v:G(4,3,{g:tail(2),cut:2,lab:[[0,1,'6'],[2,3,'6']]}), e:'4 × 3 = 12' } ] },
  { t:'Potrajanie', before:0, s:[
    { s:'Razy 3 to podwojenie i jeszcze jeden rząd. Na początku w rzędzie jest 7 kropek.', v:G(1,7,{lab:[[0,0,'7']]}), b:'Podwój' },
    { s:'Dwa rzędy po 7 to 14.', v:G(2,7,{lab:[[0,1,'14']]}), e:'2 × 7 = 14', b:'Dołóż jeszcze jeden' },
    { s:'Teraz dodajemy: 14 + 7 = 21. Czyli 3 × 7 = 21.', v:G(3,7,{g:tail(2),cut:2,lab:[[0,1,'14'],[2,2,'7']]}), e:'3 × 7 = 21' },
    { s:'Teraz ty. Podwój 4 i dodaj jeszcze jedno 4. Ile to 3 × 4?', v:G(3,4,{g:tail(2),cut:2}), e:'3 × 4', q:12, o:[8,12,16] },
    { s:'Brawo! Dodajemy: 8 + 4 = 12.', v:G(3,4,{g:tail(2),cut:2,lab:[[0,1,'8'],[2,2,'4']]}), e:'3 × 4 = 12' } ] },
  { t:'Dziesięć i połowa', before:0, s:[
    { s:'Razy 10 jest najłatwiejsze. Cztery rzędy po 10 to cztery dziesiątki, czyli 40.', v:G(4,10,{lab:[[0,3,'40']]}), e:'4 × 10 = 40', b:'Przetnij na pół' },
    { s:'Przecinamy prostokąt na pół. W każdym rzędzie zostaje 5 kropek. Połowa to 20. Czyli 4 × 5 = 20.', v:G(4,10,{g:half,lab:[[0,3,'20']]}), e:'4 × 5 = 20' },
    { s:'Teraz ty. Wiemy, że 6 × 10 = 60. Ile to 6 × 5? To połowa.', v:G(6,10,{g:half}), e:'6 × 5', q:30, o:[16,30,35] },
    { s:'Tak jest! Znasz już sposoby z kropkami. Ruszamy na wyspy!', v:G(6,10,{g:half,lab:[[0,5,'30']]}), e:'6 × 5 = 30' } ] },
  { t:'Dziewiątka', before:9, s:[
    { s:'Razy 9 to razy 10 bez jednej kolumny. Oto 6 rzędów po 10, czyli 60.', v:G(6,10,{lab:[[0,5,'60']]}), e:'6 × 10 = 60', b:'Zabierz kolumnę' },
    { s:'Z każdego rzędu znika jedna kropka, razem 6. Odejmujemy: 60 − 6 = 54. Czyli 6 × 9 = 54.', v:G(6,10,{g:(r,c)=>c>8?2:0,lab:[[0,5,'54']]}), e:'6 × 9 = 54' },
    { s:'Teraz ty. Wiemy, że 7 × 10 = 70. Zabierz 7. Ile to 7 × 9?', v:G(7,10,{g:(r,c)=>c>8?2:0}), e:'7 × 9', q:63, o:[61,63,79] },
    { s:'Znakomicie! Dziewiątka już nie jest straszna.', v:G(7,10,{g:(r,c)=>c>8?2:0,lab:[[0,6,'63']]}), e:'7 × 9 = 63' } ] },
  { t:'Krojenie', before:11, s:[
    { s:'Duży prostokąt można pokroić na łatwe kawałki. Oto 6 rzędów po 7.', v:G(6,7), e:'6 × 7', b:'Pokrój' },
    { s:'Odcinamy 5 rzędów po 7, czyli 35. Zostaje jeden rząd, czyli 7. Razem 42.', v:G(6,7,{g:tail(5),cut:5,lab:[[0,4,'35'],[5,5,'7']]}), e:'6 × 7 = 42' },
    { s:'Teraz ty. Górny kawałek ma 40 kropek, a dolny 16. Ile to razem?', v:G(7,8,{g:tail(5),cut:5,lab:[[0,4,'40'],[5,6,'16']]}), e:'7 × 8', q:56, o:[46,54,56] },
    { s:'Brawo! Każde trudne działanie da się pokroić na łatwe.', v:G(7,8,{g:tail(5),cut:5,lab:[[0,4,'40'],[5,6,'16']]}), e:'7 × 8 = 56' } ] }
];
/* Kolejne obrazy do podpowiedzi przy pojedynczym działaniu. */
function scenes(k) {
  const [a,b] = ab(k), all = [0,a-1];
  if (a===1) return [G(1,b,{lab:[[0,0,b]]})];
  if (a===2) return [G(1,b,{lab:[[0,0,b]]}), G(2,b,{g:tail(1),lab:[[0,0,b],[1,1,b]]})];
  if (b===10) return [G(1,10,{lab:[[0,0,10]]}), G(a,10,{lab:[[...all,10*a]]})];
  if (a===5||b===5) { const o = a===5?b:a; return [G(o,10,{lab:[[0,o-1,10*o]]}), G(o,10,{g:half,lab:[[0,o-1,5*o]]})]; }
  const plus = n => [G(n,b,{lab:[[0,n-1,n*b]]}), G(a,b,{g:tail(n),cut:n,lab:[[0,n-1,n*b],[n,a-1,(a-n)*b]]})];
  if (a===3) return plus(2);
  if (a===4) return [G(1,b,{lab:[[0,0,b]]}), ...plus(2)];
  if (b===9) return [G(a,10,{lab:[[...all,10*a]]}), G(a,10,{g:(r,c)=>c>8?2:0,lab:[[...all,9*a]]})];
  return plus(a===8?4:5);
}
const RULES = [
  ['Balony','Przeczytaj działanie i przebij balon z dobrym wynikiem. Nie ma pośpiechu.'],
  ['Pary','Dotknij działania, a potem kartki z jego wynikiem. Dobra para zniknie.'],
  ['Wyścig','Masz 60 sekund. Wpisuj wyniki i naciskaj OK. Każda dobra odpowiedź przesuwa twojego bohatera do przodu.']
];
const LINES = {
  hello:'Cześć! Wybierz swojego bohatera i jego kolor. Potem naciśnij: ruszamy.',
  map:'To jest mapa wyprawy. Na każdej wyspie czeka kilka działań. Naciśnij Start, żeby zacząć.',
  type:'Wpisz wynik na klawiaturze i naciśnij OK. Jeśli nie pamiętasz, naciśnij: nie wiem. Wtedy pokażę ci kropki.',
  again:'Jeszcze nie. Policz kropki i spróbuj jeszcze raz.',
  game:'Teraz czas na grę. Wybierz jedną.',
  bye:'Wyprawa ukończona! Na dziś wystarczy, jutro ruszamy dalej.'
};
SCHOOL.forEach((l,i) => l.s.forEach((x,j) => LINES[`l${i}-${j}`] = x.s));
RULES.forEach((r,i) => LINES['r'+i] = r[1]);
ALL.forEach(k => LINES['f'+k] = `${ab(k).join(' × ')} = ${prod(k)}. Zobacz, dlaczego. ${hint(k)}`);
const schoolFor = (p,i) => i==null ? -1 : SCHOOL.findIndex((l,n) => l.before<=i && !(p.school||[]).includes(n));
if (typeof module !== 'undefined') module.exports = { SCHOOL, LINES, RULES, scenes, schoolFor };
