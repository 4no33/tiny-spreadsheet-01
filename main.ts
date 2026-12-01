import fs from'node:fs'
const P=process.env,I=P.MAKEFUN_INPUT_DIR??'/input',O=P.MAKEFUN_OUTPUT_DIR??'/output'
const E=c=>({e:c}),V=E('#VALUE!'),N=E('#N/A'),R=E('#REF!'),U=E('#NUM!'),G=E('#DIV/0!'),H=E('#NAME?'),Z=E('#CIRC!')
const T=v=>{if(v&&v.e)throw v;return v},fin=x=>isFinite(x)?x:U
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/
const toN=v=>typeof v=='number'?v:v===null?0:v&&v.e?v:typeof v=='boolean'?+v:(m=>m?m[2]?+m[1]/100:+m[1]:V)(NT.exec(v))
const toT=v=>typeof v=='string'?v:v===null?'':v&&v.e?v:typeof v=='boolean'?v?'TRUE':'FALSE':''+ +v.toPrecision(15)
const toB=v=>typeof v=='boolean'?v:v&&v.e?v:v===null?false:typeof v=='number'?v!==0:/^true$/i.test(v)?true:/^false$/i.test(v)?false:V
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2
const bl=v=>typeof v=='number'?0:typeof v=='string'?'':false
const ord=(a,b)=>{a=a??bl(b);b=b??bl(a);const x=rk(a),y=rk(b);if(x!==y)return x-y;if(x===1)a=a.toLowerCase(),b=b.toLowerCase();return(a>b)-(a<b)}
const EP=Date.UTC(1899,11,30)
const rc=s=>[s.charCodeAt(0)&31,+s.slice(1)]
const TR=/\s*(?:(\d+(?:\.\d+)?)|"((?:[^"]|"")*)"|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|.))/y
function tok(s){s=s.trim();const t=[];let i=0;while(i<s.length){TR.lastIndex=i;const m=TR.exec(s);if(!m)throw 0;i=TR.lastIndex;t.push(m[1]?['n',+m[1]]:m[2]!==undefined?['s',m[2].replace(/""/g,'"')]:m[3]?['r',m[3].replace(/\$/g,'')]:m[4]?['w',m[4].toUpperCase()]:['o',m[5]])}return t}
function parse(src){const t=tok(src);let i=0;const D=[]
const isOp=v=>i<t.length&&t[i][0]=='o'&&t[i][1]==v
const ex=v=>{if(!isOp(v))throw 0;i++}
const bin=(n,o)=>()=>{let a=n();while(i<t.length&&t[i][0]=='o'&&o.includes(t[i][1]))a=['b',t[i++][1],a,n()];return a}
const prim=()=>{const x=t[i++];if(x===undefined)throw 0
if(x[0]=='n'||x[0]=='s')return['l',x[1]]
if(x[0]=='r'){const p=x[1].split(':'),q=rc(p[0]);let n
if(p[1]){const b=rc(p[1]);n=['g',Math.min(q[0],b[0]),Math.min(q[1],b[1]),Math.max(q[0],b[0]),Math.max(q[1],b[1])]}else n=['f',q[0],q[1]]
D.push(n);return n}
if(x[0]=='w'){if(isOp('(')){i++;const A=[];while(!isOp(')')){A.push(cmp());if(!isOp(','))break;i++}ex(')');return['c',x[1],A]}
return x[1]=='TRUE'||x[1]=='FALSE'?['l',x[1]=='TRUE']:['n',x[1]]}
if(x[1]!='(')throw 0;const e=cmp();ex(')');return e}
const una=()=>isOp('-')||isOp('+')?['u',t[i++][1],una()]:prim()
const pct=()=>{let a=una();while(isOp('%')){i++;a=['p',a]}return a}
const pw=bin(pct,'^'),mu=bin(pw,'*/'),ad=bin(mu,'+-'),ca=bin(ad,'&'),cmp=bin(ca,'=<> < > <= >=')
const y=cmp();if(i<t.length)throw 0;return[y,D]}
const K=s=>s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s
const fmt=v=>v&&v.e?v.e:typeof v=='boolean'?v?'TRUE':'FALSE':typeof v=='string'?JSON.stringify(v):''+(v||0)
let AT=[]
const cv=(c,r)=>{const x=AT[r*32+c];if(!x)return null;if(!x.f)return x.v;if(x.C)return Z;if(x.v===undefined){try{x.v=ev(x.t)??0}catch(e){x.v=e.e?e:V}}return x.v}
const rO=n=>n[0]=='g'?n:n[0]=='f'?['g',n[1],n[2],n[1],n[2]]:null
const cellsOf=q=>{const o=[];for(let r=q[2],c;r<=q[4];r++)for(c=q[1];c<=q[3];c++)o.push(cv(c,r));return o}
const nums=A=>A.flatMap(a=>{const q=rO(a);if(q!==null)return cellsOf(q).map(T).filter(v=>v===+v);return[T(toN(ev(a)))]})
const lk=(v,L,t)=>{let f=-1;const r=rk(v);for(let k=0;k<L.length;k++){const x=L[k];if(x===null||x&&x.e||rk(x)!=r)continue;const o=ord(x,v);if(t===0){if(o===0)return k}else if(t===1?o<=0:o>=0)f=k;else break}return f}
const EV={l:n=>n[1],f:n=>cv(n[1],n[2]),g:()=>V,n:()=>H,u:n=>n[1]=='+'?ev(n[2]):-T(toN(ev(n[2])))||0,p:n=>T(toN(ev(n[1])))/100,c:n=>(F[n[1]]||(_=>H))(n[2])}
function ev(n){const f=EV[n[0]];return f?f(n):bin(n[1],ev(n[2]),ev(n[3]))}
function bin(o,a,b){
if(o=='&')return T(toT(a))+T(toT(b))
if(!'+-*/^'.includes(o)){T(a);T(b);const r=ord(a,b);return{'=':r===0,'<>':r!==0,'<':r<0,'>':r>0,'<=':r<=0,'>=':r>=0}[o]}
const x=T(toN(a)),y=T(toN(b))
if(o=='+'||o=='-'||o=='*')return fin(o=='+'?x+y:o=='-'?x-y:x*y)
if(o=='/')return y===0?G:fin(x/y)
if(x===0)return y===0?U:y<0?G:0
const p=x**y
return p!==p?U:fin(p)}
const AC=(A,a,b)=>{if(A.length<a||A.length>b)throw V}
const G2=(A,i)=>Math.trunc(T(toN(ev(A[i]))))
const V0=A=>{const v=T(ev(A[0]));if(v===null)throw N;const q=rO(A[1]);if(q===null)throw V;return[v,q]}
function side(A,l){AC(A,1,2);const t=T(toT(ev(A[0])));const n=A[1]?G2(A,1):1;if(n<0)throw V;return l?t.slice(0,n):n===0?'':t.slice(-n)}
function part(A,k){AC(A,1,1);const n=Math.floor(T(toN(ev(A[0]))));if(n<61||n>2958465)throw U;const d=new Date(EP+n*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]}
const F={
SUM:A=>fin(nums(A).reduce((a,b)=>a+b,0)),
AVERAGE:A=>{const x=nums(A);if(!x.length)throw G;return fin(x.reduce((a,b)=>a+b,0)/x.length)},
MIN:A=>{const x=nums(A);return x.length?Math.min(...x):0},
MAX:A=>{const x=nums(A);return x.length?Math.max(...x):0},
COUNT:A=>{let n=0;for(const a of A){const q=rO(a);if(q!==null)n+=cellsOf(q).filter(v=>v===+v).length;else{const v=ev(a);n+=v!==null&&!(toN(v)||0).e}}return n},
IF:A=>{AC(A,2,3);return T(toB(ev(A[0])))?ev(A[1]):A[2]?ev(A[2]):false},
VLOOKUP:A=>{AC(A,3,4);const[v,q]=V0(A);const col=G2(A,2);const ap=A[3]?T(toB(ev(A[3]))):true;if(col<1||col>q[3]-q[1]+1)throw col<1?V:R;q[3]=q[1];const k=lk(v,cellsOf(q),ap?1:0);if(k<0)throw N;return cv(q[1]+col-1,q[2]+k)},
INDEX:A=>{AC(A,2,3);const q=rO(A[0]);if(q===null)throw V;let row=G2(A,1),col=A[2]?G2(A,2):1;if(!A[2]&&q[2]===q[4]&&q[3]>q[1])col=row,row=1;if(row<1||col<1||row>q[4]-q[2]+1||col>q[3]-q[1]+1)throw row<1||col<1?V:R;return cv(q[1]+col-1,q[2]+row-1)},
MATCH:A=>{AC(A,2,3);const[v,q]=V0(A);const t=A[2]?Math.sign(G2(A,2)):1;if(q[2]!==q[4]&&q[1]!==q[3])throw N;const k=lk(v,cellsOf(q),t);if(k<0)throw N;return k+1},
CONCAT:A=>A.flatMap(a=>{const q=rO(a);return q!==null?cellsOf(q):[ev(a)]}).map(v=>T(toT(v))).join(''),
LEFT:A=>side(A,true),
RIGHT:A=>side(A,false),
LEN:A=>{AC(A,1,1);return T(toT(ev(A[0]))).length},
DATE:A=>{AC(A,3,3);const y=G2(A,0),m=G2(A,1),d=G2(A,2);if(y<1900||y>9999)throw U;const s=(Date.UTC(y,m-1,d)-EP)/864e5;if(!(s>=61&&s<=2958465))throw U;return s},
YEAR:A=>part(A,0),
MONTH:A=>part(A,1),
DAY:A=>part(A,2)}
function evaluate(txt){
AT=[];const forms=[]
for(const line of txt.split('\n')){
if(!line)continue
const q=line.split('\t'),s=q[1],c=q[0].charCodeAt(0)&31,r=+q[0].slice(1),f=s[0]=='='
const cell={c,r,f,a:q[0]}
if(f){[cell.t,cell.d]=parse(s.slice(1));forms.push(cell)}else cell.v=K(s)
AT[r*32+c]=cell}
for(const f of forms){
const out=new Set(),ad=(c,r)=>{const x=AT[r*32+c];x&&x.f&&out.add(x)}
for(const n of f.d){
if(n[0]=='f')ad(n[1],n[2])
else for(let r=n[2],c;r<=n[4];r++)for(c=n[1];c<=n[3];c++)ad(c,r)}
f.ds=[...out]}
for(const f of forms){const s=new Set(f.ds);for(const w of s)if(w===f){f.C=1;break}else for(const x of w.ds)s.add(x)}
const L=forms.map(x=>x.a+'\t'+fmt(cv(x.c,x.r)))
return L.length?L.join('\n')+'\n':''}
for(const i of fs.readdirSync(I)){fs.mkdirSync(O+'/'+i,{recursive:true});fs.writeFileSync(O+'/'+i+'/values.txt',evaluate(fs.readFileSync(I+'/'+i+'/workbook.txt','utf8')))}
