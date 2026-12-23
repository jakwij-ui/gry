// wypisuje kwestie lektora z liczbami zapisanymi słownie
const fs=require('fs'),vm=require('vm');const A='/home/user/app/';const c=vm.createContext({});
vm.runInContext(['core.js','lessons.js'].map(f=>fs.readFileSync(A+f,'utf8')).join('\n')+';this.L=LINES',c);
const J=['zero','jeden','dwa','trzy','cztery','pięć','sześć','siedem','osiem','dziewięć','dziesięć','jedenaście','dwanaście','trzynaście','czternaście','piętnaście','szesnaście','siedemnaście','osiemnaście','dziewiętnaście'],D=['','','dwadzieścia','trzydzieści','czterdzieści','pięćdziesiąt','sześćdziesiąt','siedemdziesiąt','osiemdziesiąt','dziewięćdziesiąt'];
const w=n=>n===100?'sto':n<20?J[n]:D[n/10|0]+(n%10?' '+J[n%10]:'');
const o={};for(const k in c.L)o[k]=c.L[k].replace(/(\d+) rzędy/g,(m,n)=>w(+n)+' rzędy').replace(/\d+/g,n=>w(+n)).replace(/ × /g,' razy ').replace(/ = /g,' równa się ').replace(/ \+ /g,' plus ').replace(/ − /g,' minus ').replace(/\bOK\b/g,'okej').replace(/(^|[.!?] )([a-ząćęłńóśźż])/g,(m,a,b)=>a+b.toUpperCase());
console.log(JSON.stringify(o,null,1));
