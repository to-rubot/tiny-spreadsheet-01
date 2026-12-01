// Tiny spreadsheet: make.fun formula subset (SPEC v1).
import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const[DV,VL,RF,NM,NA,NU,CI]=['#DIV/0!','#VALUE!','#REF!','#NAME?','#N/A','#NUM!','#CIRC!'].map(c=>({e:c}));
const isE=v=>v!==null&&typeof v==='object'&&'e'in v,fin=x=>Number.isFinite(x)?x:NU,fl=Math.floor;
const TK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d*(?::\$?[A-Z]\$?[1-9]\d*)?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const ps=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function parse(src){
const ts=[];TK.lastIndex=0;let m;
while(TK.lastIndex<src.length&&(m=TK.exec(src)))ts.push(m);
let i=0;const op=v=>ts[i]?.[5]===v,one=[],rc=[];
const bin=(nx,os)=>()=>{let a=nx();while(ts[i]&&os.includes(ts[i][5]))a=['b',ts[i++][5],a,nx()];return a;};
const prim=()=>{
const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const s=t[3].replaceAll('$','').split(':').map(ps);if(s.length===1){const n=['r',...s[0]];one.push(n);return n;}const n=['g',Math.min(s[0][0],s[1][0]),Math.min(s[0][1],s[1][1]),Math.max(s[0][0],s[1][0]),Math.max(s[0][1],s[1][1])];rc.push(n);return n;}
if(t[4]){const w=t[4].toUpperCase();if(!op('('))return['l',w==='TRUE'?true:w==='FALSE'?false:NM];const A=[];for(i++;!op(')');op(',')&&i++)A.push(cmp());i++;return['f',w,A];}
const e=cmp();i++;return e;};
const un=()=>op('-')||op('+')?['n',ts[i++][5],un()]:prim();
const pct=()=>{let a=un();while(op('%')){i++;a=['p',a];}return a;};
const cmp=bin(bin(bin(bin(bin(pct,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
return[cmp(),one,rc];}
function book(text){
const C=new Map();
for(const ln of text.split('\n')){if(!ln)continue;const t=ln.indexOf('\t'),rf=ln.slice(0,t),s=ln.slice(t+1),[c,r]=ps(rf),x={c,r,rf};if(s[0]==='=')[x.a,x.one,x.rc]=parse(s.slice(1));else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;C.set(r*32+c,x);}
const fs=[...C.values()].filter(x=>x.a),dp=new Map();
for(const f of fs){const out=new Set();for(const s of f.one){const g=C.get(s[2]*32+s[1]);if(g?.a)out.add(g);}for(const q of f.rc)for(const g of fs)if(g.c>=q[1]&&g.c<=q[3]&&g.r>=q[2]&&g.r<=q[4])out.add(g);dp.set(f,[...out]);}
const cc=new Set();
for(const f of fs){const seen=new Set(),go=x=>{for(const w of dp.get(x)){if(w===f)return 1;if(!seen.has(w)){seen.add(w);if(go(w))return 1;}}return 0;};if(go(f))cc.add(f);}
const get=(c,r)=>{const x=C.get(r*32+c);if(!x)return null;if(!x.a)return x.v;if(cc.has(x))return CI;if(x.v===undefined){const v=ev(x.a);x.v=v===null?0:v;}return x.v;};
const NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const tN=v=>typeof v==='number'?v:v===null?0:isE(v)?v:typeof v==='boolean'?+v:(m=>m===null?VL:m[2]==='%'?+m[1]/100:+m[1])(NR.exec(v));
const tS=v=>typeof v==='string'||isE(v)?v:v===null?'':typeof v==='boolean'?(v?'TRUE':'FALSE'):v===0?'0':String(Number(v.toPrecision(15)));
const tB=v=>typeof v==='boolean'||isE(v)?v:v===null?false:typeof v==='number'?v!==0:v.toUpperCase()==='TRUE'?true:v.toUpperCase()==='FALSE'?false:VL;
const rk=v=>typeof v==='number'?0:typeof v==='string'?1:2;
const od=(a,b)=>{const z=(v,o)=>v===null?(o===null?0:typeof o==='number'?0:typeof o==='string'?'':false):v;a=z(a,b);b=z(b,a);const x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;if(x===1){a=a.toLowerCase();b=b.toLowerCase();}return a<b?-1:a>b?1:0;};
const rcOf=x=>x[0]==='g'?x:x[0]==='r'?['g',x[1],x[2],x[1],x[2]]:null;
const all=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(get(c,r));return o;};
const nums=A=>{const o=[];for(const a of A){const q=rcOf(a);if(q)for(const v of all(q)){if(isE(v))return v;if(typeof v==='number')o.push(v);}else{const v=tN(ev(a));if(isE(v))return v;o.push(v);}}return o;};
const look=(v,L,t)=>{let f=-1;for(let k=0;k<L.length;k++){const x=L[k];if(x===null||isE(x)||rk(x)!==rk(v))continue;const o=od(x,v);if(t===0){if(o===0)return k;}else if(t===1?o<=0:o>=0)f=k;else break;}return f;};
const wh=v=>isE(v)?v:Math.trunc(v),ia=x=>wh(tN(ev(x))),cn=(a,l,h)=>a.length>=l&&a.length<=h;
const agg=(a,f)=>{const x=nums(a);return isE(x)?x:f(x);};
const sm=x=>x.reduce((s,y)=>s+y,0);
const side=(A,l)=>{if(!cn(A,1,2))return VL;const t=tS(ev(A[0]));if(isE(t))return t;const k=A.length===2?ia(A[1]):1;if(isE(k))return k;return k<0?VL:l?t.slice(0,k):k===0?'':t.slice(-k);};
const part=(A,k)=>{if(!cn(A,1,1))return VL;let v=tN(ev(A[0]));if(isE(v))return v;v=fl(v);if(v<61||v>2958465)return NU;const d=new Date((v-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];};
const lk=(a,lo,hi)=>{if(!cn(a,lo,hi))return VL;const v=ev(a[0]);if(isE(v))return v;if(v===null)return NA;const q=rcOf(a[1]);return q?[v,q]:VL;};
const F={
SUM:a=>agg(a,x=>fin(sm(x))),
AVERAGE:a=>agg(a,x=>x.length===0?DV:fin(sm(x)/x.length)),
MIN:a=>agg(a,x=>x.length?Math.min(...x):0),
MAX:a=>agg(a,x=>x.length?Math.max(...x):0),
COUNT:a=>{let k=0;for(const x of a){const q=rcOf(x);if(q)for(const v of all(q))k+=typeof v==='number';else{const v=ev(x);k+=typeof v==='number'||typeof v==='boolean'||(typeof v==='string'&&!isE(tN(v)));}}return k;},
IF:a=>{if(!cn(a,2,3))return VL;const c=tB(ev(a[0]));if(isE(c))return c;return c?ev(a[1]):a.length===3?ev(a[2]):false;},
VLOOKUP:a=>{const s=lk(a,3,4);if(isE(s))return s;const[v,q]=s,col=ia(a[2]);if(isE(col))return col;const ap=a.length===4?tB(ev(a[3])):true;if(isE(ap))return ap;if(col<1)return VL;if(col>q[3]-q[1]+1)return RF;const k=look(v,all(['g',q[1],q[2],q[1],q[4]]),ap?1:0);return k<0?NA:get(q[1]+col-1,q[2]+k);},
INDEX:a=>{if(!cn(a,2,3))return VL;const q=rcOf(a[0]);if(!q)return VL;let r=ia(a[1]);if(isE(r))return r;let c=1;if(a.length===3){c=ia(a[2]);if(isE(c))return c;}else if(q[2]===q[4]&&q[3]>q[1]){c=r;r=1;}if(r<1||c<1)return VL;if(r>q[4]-q[2]+1||c>q[3]-q[1]+1)return RF;return get(q[1]+c-1,q[2]+r-1);},
MATCH:a=>{const s=lk(a,2,3);if(isE(s))return s;const[v,q]=s;let t=1;if(a.length===3){t=ia(a[2]);if(isE(t))return t;t=Math.sign(t);}if(q[2]!==q[4]&&q[1]!==q[3])return NA;const k=look(v,all(q),t);return k<0?NA:k+1;},
CONCAT:a=>{let s='';for(const x of a){const q=rcOf(x);for(const v of q?all(q):[ev(x)]){const t=tS(v);if(isE(t))return t;s+=t;}}return s;},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
LEN:a=>{if(!cn(a,1,1))return VL;const t=tS(ev(a[0]));return isE(t)?t:t.length;},
DATE:a=>{if(!cn(a,3,3))return VL;const p=a.map(x=>ia(x));for(const v of p)if(isE(v))return v;if(p[0]<1900||p[0]>9999)return NU;const ms=p[0]*12+p[1]-1,y=fl(ms/12),s=Date.UTC(y,ms-y*12,1)/864e5+25569+p[2]-1;return s>=61&&s<=2958465?s:NU;},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)};
function ev(x){
if(x[0]==='l')return x[1];if(x[0]==='r')return get(x[1],x[2]);if(x[0]==='g')return VL;
if(x[0]==='n'){const v=ev(x[2]);if(x[1]==='+')return v;const k=tN(v);return isE(k)?k:k===0?0:-k;}
if(x[0]==='p'){const k=tN(ev(x[1]));return isE(k)?k:k/100;}
if(x[0]==='f')return Object.hasOwn(F,x[1])?F[x[1]](x[2]):NM;
const o=x[1],a=ev(x[2]),b=ev(x[3]);
if(o==='&'){const s=tS(a);if(isE(s))return s;const t=tS(b);return isE(t)?t:s+t;}
if('=<>' .includes(o[0])){if(isE(a))return a;if(isE(b))return b;const k=od(a,b);return o==='='?k===0:o==='<>'?k!==0:o==='<'?k<0:o==='>'?k>0:o==='<='?k<=0:k>=0;}
const u=tN(a);if(isE(u))return u;const v=tN(b);if(isE(v))return v;
if(o==='+')return fin(u+v);if(o==='-')return fin(u-v);if(o==='*')return fin(u*v);
if(o==='/')return v===0?DV:fin(u/v);
if(u===0&&v===0)return NU;if(u===0&&v<0)return DV;
const p=Math.pow(u,v);return Number.isNaN(p)?NU:fin(p);}
const fmt=v=>isE(v)?v.e:typeof v==='boolean'?(v?'TRUE':'FALSE'):typeof v==='string'?JSON.stringify(v):v===null?'0':String(v===0?0:v);
return fs.map(f=>f.rf+'\t'+fmt(get(f.c,f.r))+'\n').join('');}
for(const id of readdirSync(I).sort()){mkdirSync(O+'/'+id,{recursive:true});writeFileSync(O+'/'+id+'/values.txt',book(readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
