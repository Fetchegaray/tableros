"use strict";
/* =====================================================================
   INTERIOR — gabinete y fondo del tablero funcional: rieles, cablecanal,
   relés, timers, fuentes y borneras sobre la placa de montaje, en 2D, con
   generación automática desde el esquema de comando.
   Todo queda en S.gab y S.int, así el historial y el guardado son los del
   tablero. Coordenadas en mm desde la esquina superior izquierda de la placa.
   ===================================================================== */
const Interior=(()=>{
  const SEP=12, RIEL=7.5;                       /* placa separada del fondo y altura del riel DIN */
  const PASO={'2.5':5.2,'4':6.2,'6':8.2,'10':10.2,'16':12.2}, TOPE=6;
  const BOB=['12 Vcc','24 Vcc','24 Vca','48 Vcc','110 Vca','110 Vcc','220 Vca'];
  const CATS=[['mont','Rieles y cablecanal'],['bor','Borneras'],['rel','Relés, zócalos y timers'],['pot','Contactores y térmicos'],['prot','Protecciones'],['fue','Fuentes y transformadores'],['var','Varios']];
  const P=(k,l,o)=>({k,l,o});
  const T=(t,x,y,z,o)=>txt(t,x,y,{size:z,anchor:'middle',vb:'middle',bold:true,fill:'#222',...(o||{})});
  const torn=(xs,y,r=1.9)=>xs.map(x=>CC(x,y,r,'#c9ced2','#666',.2)+Ln(x-r*.6,y,x+r*.6,y,'#555',.35)).join('');
  const rep=(m,w)=>Array.from({length:m},(_,i)=>(i+.5)*w/m);

  /* ---------- componentes. riel: va sobre riel DIN. f: profundidad desde donde apoya ---------- */
  const K={};
  const d=(k,o)=>{ K[k]={k,riel:true,p:{},pd:[],pre:'A',forma:'caja',...o}; };
  /* los que ya están en el listado maestro se dibujan igual que en distribución */
  const c=(k,cat,o)=>{ const C=()=>Cat.def(k); d(k,{cat,get n(){ return C().n; },get pre(){ return C().pre; },get p(){ return C().p; },get pd(){ return C().pd; },forma:'mod',dim:p=>{ const q=Cat.dim({k,p}); return [q.w,q.h,q.f]; },dib:p=>Cat.dib({k,p}),desc:p=>Cat.desc({k,p}),...(o||{})}); };
  d('riel',{cat:'mont',n:'Riel DIN 35 mm',pre:'',riel:false,base:true,p:{largo:200},pd:[P('largo','Largo (mm)')],dim:p=>[+p.largo||100,35,RIEL],
    dib:(p,w)=>{ let s=R(0,0,w,35,.4,G('lin','#c3cad0'),'#7d868e',.25)+Ln(0,5,w,5,'#8d969e',.25)+Ln(0,30,w,30,'#8d969e',.25); for(let x=12;x<w-8;x+=25) s+=R(x-6,15.2,12,4.6,2.3,'#7d868e'); return s; },desc:p=>`Riel DIN 35×7,5 mm, ${fmt(p.largo)} mm`});
  d('canal',{cat:'mont',n:'Cablecanal ranurado',pre:'',riel:false,base:true,p:{largo:200,alto:'40',prof:'60'},pd:[P('largo','Largo (mm)'),P('alto','Ancho del canal (mm)',['25','40','60','80']),P('prof','Altura del canal (mm)',['40','60','80'])],dim:p=>[+p.largo||100,+p.alto||40,+p.prof||60],
    dib:(p,w,h)=>{ let s=R(0,0,w,h,.5,'#d5dade','#8b9298',.3); for(let x=5;x<w-3;x+=8) s+=R(x,.8,3,h*.24,0,'#b4bbc1')+R(x,h*.76-.8,3,h*.24,0,'#b4bbc1'); return s; },desc:p=>`Cablecanal ranurado ${p.alto}×${p.prof} mm, ${fmt(p.largo)} mm`});
  const bor=(k,n1,col,o)=>d(k,{cat:'bor',n:n1,pre:'X',forma:'bor',col,p:{sec:'2.5',lista:Array.from({length:10},()=>({d:'',i:''}))},pd:[P('sec','Sección (mm²)',Object.keys(PASO))],
    dim:p=>[(p.lista||[]).length*(PASO[p.sec]||5.2)+2*TOPE+1.5,60,47],desc:p=>`${n1} ${String(p.sec).replace('.',',')} mm²`,
    dib:(p,w,h)=>{ const a=PASO[p.sec]||5.2, L=p.lista||[]; let s=R(0,8,TOPE-.3,h-16,.6,'#8a9096','#555',.2)+R(w-TOPE+.3,8,TOPE-.3,h-16,.6,'#8a9096','#555',.2); L.forEach((b,i)=>{ const x=TOPE+i*a, res=/^reserva$/i.test(b.d||''); s+=R(x,.5,a-.25,h-1,.3,o&&o.pe?'#8fbf3f':res?'#dfe3e6':col,'#666',.15)+(o&&o.pe?R(x+a*.32,7,a*.32,h-14,0,'#f2d21a'):'')+CC(x+a/2,10,Math.min(2.2,a*.33),'#d9dde0','#555',.15)+CC(x+a/2,h-10,Math.min(2.2,a*.33),'#d9dde0','#555',.15)+R(x+.4,h/2-4.2,a-1,8.4,0,'#fff')+`<g transform="translate(${n(x+a/2)},${n(h/2)}) rotate(-90)">${txt(num(p,i),0,0,{size:Math.min(3,a*.52),anchor:'middle',vb:'middle',fill:res?'#777':'#111'})}</g>`; }); return s; },...(o||{})});
  bor('bor','Bornera de paso','#b9bec3'); bor('borpe','Bornera de tierra','#8fbf3f',{pe:true});
  d('rele',{cat:'rel',n:'Relé auxiliar con zócalo',pre:'K',forma:'rele',p:{con:'4',bob:'24 Vcc'},pd:[P('con','Contactos inversores',[['1','1 (delgado)'],['2','2'],['3','3 (undecal, 11 pines)'],['4','4']]),P('bob','Bobina',BOB)],dim:p=>p.con==='1'?[15.8,78,82]:p.con==='3'?[38,80,95]:[27,78,82],desc:p=>`Relé auxiliar, ${p.con} inversor${p.con==='1'?'':'es'}, bobina ${p.bob}, con zócalo`,
    dib:(p,w,h)=>{ const m=p.con==='1'?1:p.con==='3'?5:4; return R(.2,.2,w-.4,h-.4,1,'#3a4148','#1d2227',.25)+torn(rep(m,w),6)+torn(rep(m,w),h-6)+(m>1?torn(rep(m,w),12.5,1.6)+torn(rep(m,w),h-12.5,1.6):'')+R(w*.08,h*.24,w*.84,h*.5,1,'#a9cbdc','#4d6b7a',.3)+T(p.con+' inv',w/2,h*.4,Math.min(4,w*.2))+T(p.bob,w/2,h*.53,Math.min(3.2,w*.155),{bold:false})+R(w*.35,h*.62,w*.3,3.4,.6,'#f08a00'); }});
  d('zoc',{cat:'rel',n:'Zócalo para relé o timer, vacío',pre:'K',forma:'zoc',p:{pin:'8'},pd:[P('pin','Pines',[['8','8 pines planos'],['14','14 pines planos'],['8o','8 pines octal'],['11','11 pines undecal']])],dim:p=>/^8$|14/.test(p.pin)?[27,78,32]:[38,80,28],desc:p=>`Zócalo de ${p.pin.replace('8o','8 (octal)').replace(/^11$/,'11 (undecal)')} pines`,
    dib:(p,w,h)=>{ let s=R(.2,.2,w-.4,h-.4,1,'#3a4148','#1d2227',.25)+torn(rep(4,w),6)+torn(rep(4,w),h-6); if(p.pin==='8o'||p.pin==='11'){ s+=CC(w/2,h/2,15,'#23282d','#111',.3); for(let i=0;i<parseInt(p.pin);i++){ const q=polar(w/2,h/2,10,i*360/parseInt(p.pin)); s+=CC(q[0],q[1],1.4,'#c9a24a'); } } else for(let i=0;i<4;i++) for(let j=0;j<(p.pin==='14'?3:2);j++) s+=R((i+.5)*w/4-.6,h*.34+j*9,1.2,4,0,'#c9a24a'); return s; }});
  c('temp','rel',{n:'Timer multifunción de riel',pd:[P('fun','Función',['A la conexión','A la desconexión','Multifunción']),P('t','Tiempo'),P('bob','Bobina',BOB)],p:{fun:'A la conexión',t:'',bob:'24 Vcc'},pre:'KT',desc:p=>`Timer ${String(p.fun||'multifunción').toLowerCase()}${p.t?', '+p.t:''}, ${p.bob||''}`});
  d('timz',{cat:'rel',n:'Timer enchufable 48×48 con zócalo',pre:'KT',forma:'rele',p:{fun:'A la conexión',t:'',bob:'24 Vcc',pin:'8'},pd:[P('fun','Función',['A la conexión','A la desconexión','Multifunción']),P('t','Tiempo'),P('bob','Bobina',BOB),P('pin','Pines',['8','11'])],dim:()=>[48,82,115],desc:p=>`Timer enchufable 48×48, ${String(p.fun).toLowerCase()}${p.t?', '+p.t:''}, ${p.bob}, zócalo de ${p.pin} pines`,
    dib:(p,w,h)=>{ let s=R(.2,.2,w-.4,h-.4,1,'#3a4148','#1d2227',.25)+torn(rep(5,w),6)+torn(rep(5,w),h-6)+R(.8,h/2-23.5,w-1.6,47,1.5,'#e6e9ec','#777',.3)+CC(w/2,h/2+3,14,'#fff','#555',.4); for(let i=0;i<=10;i++){ const a=polar(w/2,h/2+3,11,135+i*27), b=polar(w/2,h/2+3,13.4,135+i*27); s+=Ln(a[0],a[1],b[0],b[1],'#333',.4); } return s+CC(w/2,h/2+3,6,'#3a4148')+T(p.t||'t',w/2,h/2-17.5,4); }});
  c('impul','rel'); c('vig3','rel');
  c('conti','pot',{pre:'K'}); c('termi','pot'); c('gmot','pot');
  c('mcb','prot'); c('fus','prot'); c('rcd','prot'); c('sec','prot');
  c('fte','fue'); c('trf','fue');
  const TRP={63:[78,90,90],100:[84,95,95],160:[96,100,105],250:[108,110,110],400:[126,125,125],630:[150,145,130]};
  d('trp',{cat:'fue',n:'Transformador de comando, a la placa',pre:'T',riel:false,p:{va:'160',Us:'24 Vca'},pd:[P('va','Potencia (VA)',Object.keys(TRP)),P('Us','Salida',['24 Vca','48 Vca','110 Vca','220 Vca'])],dim:p=>TRP[p.va]||TRP[160],desc:p=>`Transformador de comando ${p.va} VA, salida ${p.Us}`,
    dib:(p,w,h)=>R(0,h*.12,w,h*.76,1,'#7c858d','#444',.3)+R(w*.16,h*.2,w*.68,h*.6,2,G('lin','#b5672c'),'#5b3111',.3)+R(w*.06,0,w*.88,h*.14,.8,'#23282e')+R(w*.06,h*.86,w*.88,h*.14,.8,'#23282e')+torn(rep(5,w*.88).map(x=>x+w*.06),h*.07)+torn(rep(5,w*.88).map(x=>x+w*.06),h*.93)+[[4,h*.17],[w-4,h*.17],[4,h*.83],[w-4,h*.83]].map(([x,y])=>CC(x,y,1.8,'#e6e9ec','#444',.2)).join('')+T(p.va+' VA',w/2,h*.45,6,{fill:'#fff'})+T(p.Us,w/2,h*.58,4,{fill:'#fff'})});
  c('plc','var'); c('toma','var');
  d('gen',{cat:'var',n:'Componente a medida',pre:'A',p:{txt:'EQUIPO',mont:'riel'},pd:[P('txt','Texto'),P('mont','Montaje',[['riel','Sobre riel'],['placa','A la placa']])],dim:()=>[70,90,70],desc:p=>p.txt||'Componente a medida',
    dib:(p,w,h)=>R(.2,.2,w-.4,h-.4,1,'#e3e7ea','#6d757c',.35)+R(w*.08,h*.3,w*.84,h*.4,.8,'#fff','#a9b0b5',.2)+T(Exp.ajus(p.txt||'',w*.8,Math.min(6,w*.13),true),w/2,h/2,Math.min(6,w*.13))});
  const def=k=>Object.prototype.hasOwnProperty.call(K,k)?K[k]:K.gen;
  const num=(p,i)=>{ const b=(p.lista||[])[i]; return b&&b.n!=null&&b.n!==''?String(b.n):String((+p.ini||1)+i); };
  const enRiel=it=>def(it.k).riel&&!(it.k==='gen'&&it.p.mont==='placa');
  const med=it=>{ const q=def(it.k).dim(it.p||{}), m=it.p||{}; return [+m._w||q[0],+m._h||q[1],+m._f||q[2]]; };   /* sin girar */
  const caja=it=>{ const [w,h]=med(it), v=it.rot===90; return {x:it.x,y:it.y,w:v?h:w,h:v?w:h}; };
  const desc=it=>def(it.k).desc?def(it.k).desc(it.p||{}):def(it.k).n;
  const nombre=it=>it.tag||def(it.k).n;

  /* ---------- gabinete ---------- */
  const MCH=10;                                 /* borde libre de la chapa, cuando no hay gabinete */
  const gab=(s=S)=>{ const g=s.gab; if(g.tipo!=='gabinete') return {tipo:g.tipo,W:g.cw,H:g.ch,P:1e6,mx:MCH,my:MCH,color:g.color,pw:Math.max(10,g.cw-2*MCH),ph:Math.max(10,g.ch-2*MCH),ox:0,oy:0}; const W=g.igual?s.mimic.w:g.w, H=g.igual?s.mimic.h:g.h; return {tipo:g.tipo,W,H,P:g.p,mx:g.mx,my:g.my,color:g.color,pw:Math.max(10,W-2*g.mx),ph:Math.max(10,H-2*g.my),ox:(W-s.mimic.w)/2,oy:(H-s.mimic.h)/2}; };
  const I=()=>S.int, get=id=>I().items.find(x=>x.id===id);
  /* lo que un componente del frente mete hacia adentro (medida típica) */
  const atras=el=>{ const cu=cutOf(el), cat=LIB[el.kind].cat; return cu&&cat!=='gen'?LIB[el.kind].prof||(cat==='inst'||cat==='ctrl'?70:46):0; };
  const puerta=(s=S)=>{ const g=gab(s); return s.elements.filter(e=>e.type==='comp'&&LIB[e.kind]&&atras(e)).map(e=>{ const [w,h]=dimsOf(cutOf(e)), a=cutOf(e).s==='c'?6:0, [hw,hh]=rotHalf(w+a,h+a,e.rot||0); return {tag:e.tag,f:atras(e),x:e.x-hw+g.ox-g.mx,y:e.y-hh+g.oy-g.my,w:2*hw,h:2*hh}; }); };

  /* ---------- lectura del esquema ---------- */
  const MIM=t=>!!SYM[t].mim, CONTACTO=new Set(['no','nc','co','kmain','ton_no','ton_nc','tof_no','tof_nc']);
  function redes(sc){
    const it=sc.items.filter(i=>SYM[i.t]&&i.t!=='txt'), W=sc.wires.filter(w=>w.pts&&w.pts.length>1), pins=[]; it.forEach(i=>pinsW(i).forEach((q,k)=>pins.push({i,k,q})));
    const N=pins.length+W.length, pa=Array.from({length:N},(_,i)=>i), f=a=>{ while(pa[a]!==a) a=pa[a]=pa[pa[a]]; return a; }, u=(a,b)=>{ pa[f(a)]=f(b); };
    const toca=(q,w)=>{ for(let i=0;i<w.pts.length;i++) if(peq(q,w.pts[i])||(i&&onSeg(q,w.pts[i-1],w.pts[i]))) return true; return false; };
    W.forEach((w,a)=>{ pins.forEach((p,b)=>{ if(toca(p.q,w)) u(b,pins.length+a); }); W.forEach((v,b)=>{ if(b!==a&&(toca(w.pts[0],v)||toca(w.pts[w.pts.length-1],v))) u(pins.length+a,pins.length+b); }); });
    pins.forEach((p,a)=>pins.forEach((r,b)=>{ if(b>a&&(peq(p.q,r.q)||(p.i.t==='ref'&&r.i.t==='ref'&&p.i.p.l&&p.i.p.l===r.i.p.l)||(p.i.t==='gnd'&&r.i.t==='gnd'))) u(a,b); }));
    const m=new Map(); pins.forEach((p,a)=>{ const r=f(a); if(!m.has(r)) m.set(r,[]); m.get(r).push(p); }); return [...m.values()];
  }
  const clave=i=>i.tag||'·'+i.id;
  const LOCS={puerta:'En el frente',interior:'Adentro del tablero',campo:'Afuera del tablero'};
  /* todos los símbolos con la misma designación son el mismo aparato: la ubicación vale para todos */
  const locDe=(sc,i)=>i.loc||(i.tag&&i.t!=='term'?(sc.items.find(x=>x.tag===i.tag&&x.t!=='term'&&x.loc)||{}).loc:'')||'';
  function ubicar(L,v){ L.forEach(i=>(i.tag?S.sch.items.filter(x=>x.tag===i.tag&&x.t!=='term'):[i]).forEach(x=>{ if(!SYM[x.t]||SYM[x.t].nolabel) return; if(v) x.loc=v; else delete x.loc; if(SYM[x.t].mim) x.front=!v||v==='puerta'; })); }
  const lugar=(i,auto)=>{ if(auto&&i.loc){ const l=i.loc, o=S.sch.items.filter(x=>x.tag===i.tag&&x.loc), f=o.map(x=>x.front); o.forEach(x=>{ delete x.loc; if(SYM[x.t].mim) x.front=true; }); const z=analizar().zona(i); o.forEach((x,j)=>{ x.loc=l; if(f[j]===undefined) delete x.front; else x.front=f[j]; }); return LOCS[z]?z:''; } const z=analizar().zona(i); return LOCS[z]?z:''; };
  /* qué hay que preguntar: bobinas y contactos que no tienen bobina */
  function dudas(sc){
    const it=sc.items.filter(i=>SYM[i.t]), por=new Map(); it.forEach(i=>{ const k=clave(i); if(!por.has(k)) por.set(k,[]); por.get(k).push(i); });
    const out=[]; por.forEach((l,k)=>{ if(l.some(i=>locDe(sc,i))) return; const bob=l.find(i=>i.t==='coil'), cont=l.filter(i=>CONTACTO.has(i.t)), rot=l.map(i=>String(i.label||'').replace(/\s+/g,' ').trim()).find(Boolean)||'';
      if(bob){ const kp=cont.some(i=>i.t==='kmain'); out.push({k,tag:bob.tag||'sin nombre',rot:String(bob.label||'').replace(/\s+/g,' ').trim()||rot,tipo:'bob',n:cont.length,sug:kp?'contactor':cont.length?'rele':'valvula'}); }
      else if(cont.length&&!l.some(i=>MIM(i.t)||SYM[i.t].cat==='coil'||SYM[i.t].cat==='prot'||SYM[i.t].cat==='aut')&&!cont.some(i=>/^to|kmain/.test(i.t))) out.push({k,tag:cont[0].tag||'sin nombre',rot,tipo:'con',n:cont.length,sug:'campo'}); });
    return out.sort((a,b)=>a.tipo.localeCompare(b.tipo)||nat(a.tag,b.tag));
  }
  /* zona de cada símbolo (puerta, campo, interior) y qué aparatos y bornes hacen falta */
  function analizar(s=S,cfg=s.int.cfg){
    const sc=s.sch, it=sc.items.filter(i=>SYM[i.t]), resp=s.int.bob, du=new Map(dudas(sc).map(x=>[x.k,x])), av=[], por=new Map(); it.forEach(i=>{ const k=clave(i); if(!por.has(k)) por.set(k,[]); por.get(k).push(i); });
    const elec=k=>resp[k]||(du.get(k)||{}).sug, zona=i=>{ const D=SYM[i.t], l=por.get(clave(i)); if(i.t==='term') return 'borne'; if(i.t==='gnd') return 'tierra'; if(!D.pins.length||i.t==='ref') return ''; const lo=locDe(sc,i); if(LOCS[lo]) return lo;
      if(D.mim) return i.front===false?'campo':'puerta'; if(D.cat==='aut'||['valve','motor','gen'].includes(i.t)) return 'campo';
      if(i.t==='coil') return ['valvula','campo'].includes(elec(clave(i)))?'campo':'interior';
      if(CONTACTO.has(i.t)){ if(du.has(clave(i))){ const e=elec(clave(i)); return e==='puerta'?'puerta':['campo','valvula'].includes(e)?'campo':'interior'; } const m=l.find(x=>SYM[x.t].mim); if(m) return m.front===false?'campo':'puerta'; if(l.some(x=>SYM[x.t].cat==='aut')) return 'campo'; }
      return 'interior'; };
    /* aparatos del interior, uno por designación */
    const ap=[]; por.forEach((l,k)=>{ const q=l.filter(i=>zona(i)==='interior'); if(!q.length) return; const eqp=q.map(Plc.deInterior).find(Boolean); if(eqp){ ap.push({tag:q[0].tag||'',nombre:'',k:eqp.k,p:{},g:eqp.g,x:q[0].x}); return; } const tag=q[0].tag||'', tiene=(...t)=>q.find(i=>t.includes(i.t)), con=q.filter(i=>CONTACTO.has(i.t)).length, x=Math.min(...q.map(i=>i.x+i.y*3)), nom=q.map(i=>String(i.label||'').replace(/\s+/g,' ').trim()).find(Boolean)||'', bob=cfg.tens, a=(kk,p,g)=>ap.push({tag,nombre:nom,k:kk,p,g,x}); const pol=t=>({1:'1P',2:'2P',3:'3P'})[Math.min(4,q.filter(i=>i.t===t).length)]||'4P'; let z;
      if(q.some(i=>MIM(i.t)||['valve','motor','gen'].includes(i.t)||SYM[i.t].cat==='aut')) a('gen',{txt:nom||SYM[(q.find(i=>!CONTACTO.has(i.t))||q[0]).t].name},1); else if(z=tiene('coil_ton','coil_tof')) a('temp',{fun:z.t==='coil_ton'?'A la conexión':'A la desconexión',t:z.p.t||'',bob},1);
      else if(tiene('ton_no','ton_nc')) a('temp',{fun:'A la conexión',t:'',bob},1); else if(tiene('tof_no','tof_nc')) a('temp',{fun:'A la desconexión',t:'',bob},1);
      else if(tiene('coil_imp')) a('impul',{},1);
      else if(tiene('coil_int')){ if(con>1) av.push(`${tag} es un relé de interfaz de 1 contacto y el esquema le pide ${con}: reemplazalo por un relé auxiliar.`); a('relint',{bob:def('relint').pd[0].o.includes(bob)?bob:'24 Vcc'},1); }
      else if(tiene('kmain')||elec(k)==='contactor') a('conti',{In:9,bob},2);
      else if(tiene('coil','no','nc','co')){ if(con>4) av.push(`${tag} tiene ${con} contactos y un relé llega a 4: sumá otro relé en paralelo.`); a('rele',{con:con<=2?'2':'4',bob},1); }
      else if(tiene('ol_nc','ol_no')) a('termi',{},2); else if(tiene('brk')) a('mcb',{polos:pol('brk'),In:6},0); else if(tiene('rcd')) a('rcd',{polos:'2P'},0); else if(tiene('disc')) a('sec',{polos:pol('disc')},0); else if(tiene('fuse')) a('fus',{polos:pol('fuse')==='2P'?'1P+N':pol('fuse')==='4P'?'3P+N':pol('fuse'),In:4},0);
      else if(tiene('trafo')) a('trf',{},0); else if(tiene('dc')) a('fte',{Us:/Vcc/.test(bob)?bob:'24 Vcc'},0);
      else { const v=q[0]; /plc|rele prog|relé prog/i.test(v.p.txt||'')?a('plc',{},1):a('gen',{txt:v.p.txt||SYM[v.t].name},1); } });
    ap.sort((a,b)=>a.g-b.g||nat(a.tag,b.tag));
    /* bornes. Campo: uno por cada hilo que sale. Puerta: uno por cada conductor que cruza al frente */
    const R0=redes(sc), et=p=>`${p.i.tag||SYM[p.i.t].name}${p.i.terms&&p.i.terms[p.k]?':'+p.i.terms[p.k]:''}`, usados=new Set(it.map(i=>i.tag)), libre=b=>{ let x=b,j=2; while(usados.has(x)) x=b+(j++); return x; }, nP=libre('XP'), nC=libre('XC'), nT=libre('XPE');
    const rot=p=>{ const t=String((por.get(clave(p.i)).find(i=>i.label)||{}).label||'').replace(/\s+/g,' ').trim(); return t?' · '+t:''; }, XC=[], XP=[], dib=new Map(), red=[]; const cruza=cfg.bor!=='campo', sale=cfg.bor!=='puerta';
    R0.forEach((r,ri)=>{ const z=t=>r.filter(p=>zona(p.i)===t).sort((a,b)=>nat(et(a),et(b))), pu=z('puerta'), ca=z('campo'), ad=z('interior'), bo=z('borne'); if(r.length<2) return; const o={ri,pu,ca,ad,bo}; red.push(o);
      /* un borne dibujado entre un equipo de afuera y un solo punto de adentro ya es su borne */ const cub=bo.length&&ca.length&&ca.length<=bo.length&&pu.length+ad.length<=1; if(sale&&!cub) ca.forEach(p=>XC.push({d:et(p)+rot(p),o:et(p),red:ri})); if(cruza&&pu.length&&(ad.length||ca.length)) XP.push({d:pu.map(et).join(', '),red:ri,o:Math.min(...pu.map(p=>p.i.x))});
      bo.forEach((p,j)=>{ const t=p.i.tag||'X'; if(!dib.has(t)) dib.set(t,[]); dib.get(t).push({n:p.i.terms&&p.i.terms[p.k]||'',d:cub&&ca[j]?et(ca[j])+rot(ca[j]):'Exterior',red:ri}); }); });
    it.filter(i=>i.t==='term').forEach(i=>{ const t=i.tag||'X', l=dib.get(t)||[]; if(!l.some(b=>b.n===((i.terms||[])[0]||''))) { l.push({n:(i.terms||[])[0]||'',d:'Exterior',red:-1}); dib.set(t,l); } });
    XC.sort((a,b)=>nat(a.o,b.o)); XP.sort((a,b)=>a.o-b.o); const B=[]; dib.forEach((l,t)=>B.push({tag:t,nombre:'Bornes del esquema',l:l.sort((a,b)=>nat(a.n,b.n))})); if(XP.length) B.push({tag:nP,nombre:'Puerta',l:XP}); if(XC.length) B.push({tag:nC,nombre:'Afuera del tablero',l:XC});
    B.forEach(b=>b.l.forEach((x,i)=>{ if(x.n==null) x.n=String(i+1); }));
    /* lado de adentro: con qué se une cada borne */
    B.forEach(b=>b.l.forEach(x=>{ const r=red.find(q=>q.ri===x.red), y=[]; if(r){ const pte=b.l.filter(q=>q!==x&&q.red===x.red).map(q=>q.n); B.forEach(b2=>b2.l.forEach(q=>{ if(b2!==b&&q.red===x.red) y.push(b2.tag+':'+q.n); })); y.push(...r.ad.map(et)); if(!cruza||(b.tag!==nP&&!B.some(q=>q.tag===nP&&q.l.some(w=>w.red===x.red)))) y.push(...r.pu.map(et)); if(!sale) y.push(...r.ca.map(et)); if(pte.length) y.push('puente con '+pte.join(', ')); } x.i=[...new Set(y)].join(', '); }));
    const pe=['Entrada de tierra',s.gab.tipo==='frente'?'Chapa de montaje':'Placa de montaje',s.gab.tipo==='frente'?'Frente':'Puerta',...new Set(it.filter(i=>zona(i)==='campo'&&['coil','valve','motor'].includes(i.t)).map(i=>i.tag||SYM[i.t].name))].map((t,i)=>({n:String(i+1),d:t,i:''})); if(cfg.tierra!==false&&it.length) B.push({tag:nT,nombre:'Tierra',pe:true,l:pe});
    const bn=B.map(b=>{ const q=Math.ceil(b.l.length*(+cfg.res||0)/100), usa=new Set(b.l.map(x=>String(x.n))), l=b.l.map(x=>({n:x.n,d:x.d,i:x.i})); let j=1; for(let i=0;i<q;i++){ while(usa.has(String(j))) j++; usa.add(String(j)); l.push({n:String(j),d:'Reserva',i:''}); } return {tag:b.tag,nombre:b.nombre,k:b.pe?'borpe':'bor',p:{sec:cfg.sec||'2.5',lista:l},g:3}; });
    /* la misma designación en un borne y en otro aparato confunde al que cablea */
    dib.forEach((l,t)=>{ if(it.some(i=>i.tag===t&&i.t!=='term')) av.push(`${t} nombra a la vez un borne y ${SYM[it.find(i=>i.tag===t&&i.t!=='term').t].name.toLowerCase()} en el esquema: conviene cambiar una de las dos.`); });
    const ext=[]; por.forEach((l,k)=>{ const q=l.filter(i=>zona(i)==='campo'); if(q.length) ext.push({tag:q[0].tag||'',t:(q.find(i=>!CONTACTO.has(i.t))||q[0]).t,n:rot({i:q[0]}).slice(3)}); }); ext.sort((a,b)=>nat(a.tag,b.tag));
    return {ap,bn,av,zona,ext};
  }

  /* ---------- distribución automática: filas de riel con cablecanal entre medio ----------
     Arriba protecciones y fuentes, después relés y timers, después contactores y abajo borneras */
  /* un PLC pide unos 25 mm libres arriba y abajo para ventilar: 15 ya los da la separación al cablecanal */
  const aire=it=>def(it.k).plc?20:0;
  function filas(L,U,sep,parte){ const F=[]; let f=null; const nueva=()=>{ f={l:[],w:0,h:0}; F.push(f); }; let g=null;
    L.forEach(a=>{ let it={...a,p:deep(a.p)}; if(!f||(g!==null&&a.g!==g&&(sep===2||(sep===1&&a.g===3)))) nueva(); g=a.g;
      for(;;){ const [w,h]=med({k:it.k,p:{...def(it.k).p,...it.p}}), gap=f.l.length?(a.g===3?8:a.g===2?5:0):0;
        if(f.w+gap+w<=U){ f.l.push({it,x:f.w+gap,w,h}); f.w+=gap+w; f.h=Math.max(f.h,h+aire(it)); break; }
        if(a.g===3&&(parte||(w>U&&!f.l.length))){ const ps=PASO[it.p.sec]||5.2, ent=Math.floor((U-f.w-gap-2*TOPE-1.5)/ps); if(ent>=8&&ent<it.p.lista.length){ const p1={...it,p:{...it.p,lista:it.p.lista.slice(0,ent)}}, w1=med({k:it.k,p:p1.p})[0]; f.l.push({it:p1,x:f.w+gap,w:w1,h}); f.w+=gap+w1; f.h=Math.max(f.h,h); it={...it,p:{...it.p,lista:it.p.lista.slice(ent)}}; nueva(); continue; } }
        if(!f.l.length){ f.l.push({it,x:0,w,h}); f.w=w; f.h=h+aire(it); f.mal=true; break; } nueva(); } });
    return F; }
  function acomodar(L,W,H,cn,sep,parte){ const lat=cn&&W>=340?cn:0, m=lat?4:0, x0=lat+m, U=W-2*x0, F=filas(L,U,sep,parte), gp=cn?15:12, alto=suma(F,f=>f.h+2*gp)+cn*(F.length+1);
    return {F,U,x0,lat,cn,gp,alto,cabe:alto<=H+.01&&!F.some(f=>f.mal)}; }
  const mejor=(L,W,H)=>{ /* primero sin partir borneras; después partidas; sin cablecanal, último recurso */
    for(const [cn,sep,pa] of [[40,2],[40,1],[25,2],[25,1],[25,0],[40,1,1],[25,1,1],[25,0,1],[0,1],[0,0],[0,0,1]]){ const r=acomodar(L,W,H,cn,sep,pa); if(r.cabe) return r; } return acomodar(L,W,H,0,0,1); };
  function poner(r,H){ const o=[], libre=Math.max(0,H-r.alto), ex=r.F.length?Math.min(30,libre/r.F.length):0; let y=0; const cn=(x,y1,l,rot)=>o.push({k:'canal',x,y:y1,rot:rot||0,tag:'',nombre:'',p:{largo:Math.round(l),alto:String(r.cn),prof:'60'}});
    const W=r.U+2*r.x0; if(r.lat){ cn(0,0,H,90); cn(W-r.lat,0,H,90); }
    const hc=yy=>{ if(r.cn) cn(r.lat,yy,W-2*r.lat,0); };
    r.F.forEach(f=>{ hc(y); y+=r.cn; const alto=f.h+2*r.gp+ex, c0=y+alto/2; o.push({k:'riel',x:r.x0,y:c0-17.5,rot:0,tag:'',nombre:'',p:{largo:Math.floor(r.U)}}); f.l.forEach(q=>o.push({...q.it,x:r.x0+q.x,y:c0-q.h/2,rot:0})); y+=alto; }); hc(y); return o; }
  const MED=[[250,300],[300,300],[300,400],[400,400],[400,500],[400,600],[500,500],[500,700],[600,600],[600,800],[800,800],[600,1000],[800,1000],[800,1200],[1000,1200],[1000,1400]];
  /* el gabinete más chico, de las medidas habituales, donde entra todo con cablecanal */
  function sugerido(L,s=S){ const g=gab(s); return MED.filter(([w,h])=>w>=s.mimic.w&&h>=s.mimic.h).sort((a,b)=>a[0]*a[1]-b[0]*b[1]).find(([w,h])=>acomodar(L,w-2*g.mx,h-2*g.my,40,1).cabe)||null; }
  /* chapa plana, sin gabinete: la medida más chica y proporcionada donde entra todo con cablecanal */
  function chapa(L){ let m=null; for(let w=160;w<=1400;w+=20){ const r=acomodar(L,w,1e9,40,1); if(r.F.some(f=>f.mal)) continue; const W=w+2*MCH, H=Math.ceil((r.alto+2*MCH)/10)*10, pr=Math.max(W/H,H/W), c0=W*H*(1+Math.max(0,pr-1.5)); if(!m||c0<m[2]-1) m=[W,H,c0]; } return m; }
  /* con lo que ya está colocado: deja la chapa justa alrededor */
  function ajustarChapa(){ const L=I().items; if(!L.length) return false; const b=L.map(caja).reduce((a,c0)=>boxUnion(a,c0),null); L.forEach(i=>{ i.x=Math.round((i.x-b.x)*10)/10; i.y=Math.round((i.y-b.y)*10)/10; }); S.gab.cw=Math.ceil((b.w+2*MCH)/10)*10; S.gab.ch=Math.ceil((b.h+2*MCH)/10)*10; return true; }
  const cierra=(it,k)=>({id:nextId(),k:it.k,x:Math.round(it.x*10)/10,y:Math.round(it.y*10)/10,rot:it.rot||0,tag:it.tag||'',nombre:it.nombre||'',p:{...deep(def(it.k).p),...it.p}});
  function generar(){ const a=analizar(), L=[...a.ap,...a.bn]; if(!L.length){ toast('El esquema no tiene nada para poner adentro'); return; }
    const pone=()=>{ const g=gab(), r=mejor(L,g.pw,g.ph); I().items=poner(r,g.ph).map(cierra); isel.clear(); fin(r.cabe?`Interior generado: ${a.ap.length} aparato(s) y ${a.bn.length} bornera(s). Podés mover todo.`:'Interior generado, pero no entra en la placa: mirá la Verificación.'); };
    if(S.gab.tipo==='frente'){ const m=chapa(L), g=gab(), r=mejor(L,g.pw,g.ph), usa=()=>{ Object.assign(S.gab,{cw:m[0],ch:m[1],cauto:true}); pone(); }; if(!m||(!S.gab.cauto&&r.cabe&&r.cn>=25)){ pone(); return; } if(S.gab.cauto){ usa(); return; }
      openModal(r.cabe?'Entra justo, sin cablecanal':'No entra en esa chapa',`<p>La chapa que cargaste es de <b>${fmt(g.W,0)} × ${fmt(g.H,0)} mm</b>. Para que entre todo con cablecanal, la medida sugerida es <b>${m[0]} × ${m[1]} mm</b>.</p>`,[{label:'Cancelar'},{label:'Dejar la mía',fn:pone},{label:`Usar ${m[0]} × ${m[1]}`,cls:'primary',fn:usa}]); return; }
    const g=gab(), r=mejor(L,g.pw,g.ph), ideal=r.cabe&&r.cn>=25; if(ideal){ pone(); return; } const m=sugerido(L);
    if(!m||(m[0]<=g.W&&m[1]<=g.H)){ pone(); return; }
    openModal(r.cabe?'Entra justo, sin cablecanal':'No entra en este gabinete',`<p>El gabinete de <b>${fmt(g.W,0)} × ${fmt(g.H,0)} mm</b> deja una placa de ${fmt(g.pw,0)} × ${fmt(g.ph,0)} mm. ${r.cabe?'Entra todo, pero sin lugar para el cablecanal.':'No alcanza para todo lo que pide el esquema.'}</p><p>Con uno de <b>${m[0]} × ${m[1]} mm</b> entra ordenado y con cablecanal. El frente queda de ${fmt(S.mimic.w,0)} × ${fmt(S.mimic.h,0)} mm, centrado en la puerta.</p>`,[
      {label:'Cancelar'},{label:'Dejar el gabinete como está',fn:pone},{label:`Usar ${m[0]} × ${m[1]}`,cls:'primary',fn:()=>{ Object.assign(S.gab,{igual:false,w:m[0],h:m[1]}); pone(); const falta=()=>control().some(x=>x.lvl==='err'&&/profund/.test(x.msg)), p0=S.gab.p; for(const p of [200,250,300,400]){ if(!falta()) break; if(p>S.gab.p) S.gab.p=p; } if(S.gab.p!==p0) fin(`Interior generado. El gabinete quedó de ${m[0]} × ${m[1]} × ${S.gab.p} mm, para que cierre la puerta.`); }}]); }
  const fin=t=>{ sincro(); commit(); render(); renderProps(); zoomFit(); if(t) toast(t,5000); };
  /* suma lo que está en el esquema y falta adentro, sin mover lo que ya acomodaste */
  function completar(){ const a=analizar(), L=[...a.ap,...a.bn], ya=new Map(); I().items.forEach(i=>{ if(i.tag&&!ya.has(i.tag)) ya.set(i.tag,i); }); let mas=0, act=0, fuera=0;
    L.forEach(x=>{ const y=ya.get(x.tag); if(y){ if(x.g===3&&/^bor/.test(y.k)){ const to=I().items.filter(i=>i.tag===x.tag&&/^bor/.test(i.k)), antes=JSON.stringify(to.map(i=>i.p.lista)); let q=x.p.lista.slice(); to.forEach((i,j)=>{ const c0=j===to.length-1?q.length:Math.min(i.p.lista.length,q.length); i.p.lista=q.splice(0,c0); }); if(JSON.stringify(to.map(i=>i.p.lista))!==antes) act++; } return; }
      const it=cierra({...x,x:0,y:0}), p=hueco(it); if(p){ it.x=p[0]; it.y=p[1]; } else { it.x=0; it.y=gab().ph+10+fuera*8; fuera++; } I().items.push(it); mas++; });
    if(!mas&&!act){ toast('No falta nada: el interior ya tiene todo lo del esquema'); return; } fin(`${mas} agregado(s)${act?`, ${act} bornera(s) actualizada(s)`:''}${fuera?`. ${fuera} sin lugar en los rieles: quedaron debajo de la placa`:''}`); }
  function hueco(it){ const [w,h]=med(it); for(const r of I().items.filter(i=>i.k==='riel'&&!i.rot)){ const b=caja(r), oc=I().items.filter(i=>i!==it&&!def(i.k).base).map(caja).filter(q=>q.y<b.y+17.5+h/2&&q.y+q.h>b.y+17.5-h/2).sort((a,c0)=>a.x-c0.x); let x=b.x; for(const q of oc){ if(q.x-x>=w) break; x=Math.max(x,q.x+q.w+(/^bor/.test(it.k)?8:0)); } if(x+w<=b.x+b.w+.01) return [x,b.y+17.5-h/2]; } return null; }

  /* ---------- preguntas antes de generar ---------- */
  function preguntar(){
    if(!hayEsq()){ openModal('Falta el esquema',`<p>Para armar el interior solo hace falta el circuito de comando. Dibujalo en <b>Esquema</b>, o colocá los componentes a mano desde la biblioteca.</p>`,[{label:'Cerrar'},{label:'Ir al esquema',cls:'primary',fn:()=>$('#modules [data-mod=sch]').click()}]); return; }
    const D=dudas(S.sch), g=I().cfg, OB=[['valvula','Solenoide de válvula (afuera)'],['rele','Relé auxiliar'],['contactor','Contactor'],['campo','Otro equipo de afuera']], OC=[['campo','Está afuera del tablero'],['rele','Es de un relé del interior'],['puerta','Está en el frente']];
    const fila=x=>`<div class="row"><label><b style="color:var(--ink)">${esc(x.tag)}</b>${x.rot?' · '+esc(x.rot):''}<small style="display:block;color:var(--ink3)">${x.tipo==='bob'?(x.n?x.n+' contacto(s) en el esquema':'sin contactos en el esquema'):'contacto sin bobina'}</small></label><select data-du="${esc(x.k)}" style="width:215px">${Cam.ops(x.tipo==='bob'?OB:OC,I().bob[x.k]||x.sug)}</select></div>`;
    const bo=D.filter(x=>x.tipo==='bob'), co=D.filter(x=>x.tipo==='con');
    openModal('Generar el interior desde el esquema',(bo.length?`<div class="mtitle" style="margin-top:0">¿Qué es cada bobina?</div>${bo.map(fila).join('')}`:'')+(co.length?`<div class="mtitle">Contactos sin bobina: ¿dónde están?</div>${co.map(fila).join('')}`:'')
      +`<div class="mtitle">Borneras</div><div class="row"><label>Qué pasa por bornera</label><select id="iqB" style="width:215px">${Cam.ops(OPB,g.bor)}</select></div><div class="row"><label>Bornes de reserva</label><input type="number" id="iqR" min="0" max="100" value="${+g.res}"><span class="unit">%</span></div><div class="row"><label>Sección de los bornes</label><select id="iqS" style="width:215px">${Cam.ops(Object.keys(PASO).map(x=>[x,x.replace('.',',')+' mm²']),g.sec)}</select></div><div class="row"><label>Tensión de comando</label><select id="iqT" style="width:215px">${Cam.ops(BOB,g.tens)}</select></div><p class="hint">Suma siempre la bornera de tierra. No agrega térmica ni fuente que no estén en el esquema.</p>`
      +(I().items.length?'<div class="banner warn">Reemplaza el interior que ya tenés. Para conservarlo, cancelá y usá «Agregar lo que falta». Se puede deshacer con Ctrl+Z.</div>':''),
      [{label:'Cancelar'},{label:'Generar interior',cls:'primary',fn:()=>{ $$('[data-du]').forEach(x=>I().bob[x.dataset.du]=x.value); Object.assign(g,{bor:$('#iqB').value,res:clampNum($('#iqR').value,0,100),sec:$('#iqS').value,tens:$('#iqT').value}); generar(); }}]);
  }
  const OPB=[['ambas','Frente y afuera'],['campo','Solo lo de afuera'],['puerta','Solo el frente']];
  const hayEsq=()=>S.sch&&S.sch.items.some(i=>SYM[i.t]&&SYM[i.t].pins.length&&i.t!=='ref');

  /* ---------- verificación ---------- */
  const sobre=(it,r)=>{ if(!enRiel(it)||(it.rot||0)!==(r.rot||0)) return false; const a=caja(it), b=caja(r); return r.rot===90?Math.abs(a.x+a.w/2-b.x-b.w/2)<1&&a.y<b.y+b.h&&a.y+a.h>b.y:Math.abs(a.y+a.h/2-b.y-b.h/2)<1&&a.x<b.x+b.w&&a.x+a.w>b.x; };
  const rielDe=it=>I().items.find(r=>r.k==='riel'&&sobre(it,r));
  function control(){
    const s0=S, g=gab(), out=[], e=(m,ids)=>out.push({lvl:'err',msg:m,ids:ids||[]}), w=(m,ids)=>out.push({lvl:'warn',msg:m,ids:ids||[]}), conG=g.tipo==='gabinete';
    if(conG&&(S.mimic.w>g.W+.01||S.mimic.h>g.H+.01)) e(`El frente (${fmt(S.mimic.w,0)} × ${fmt(S.mimic.h,0)}) es más grande que el gabinete (${fmt(g.W,0)} × ${fmt(g.H,0)})`);
    const it=I().items, ap=it.filter(i=>!def(i.k).base), pu=conG?puerta():[], util=g.P-SEP-2-2;
    pu.filter(q=>q.f>g.P-SEP-4).forEach(q=>e(`${q.tag||'Un componente del frente'} toca la placa: el gabinete es poco profundo`));
    it.forEach(i=>{ const b=caja(i); if(b.x<-.05||b.y<-.05||b.x+b.w>g.pw+.05||b.y+b.h>g.ph+.05) e(`${nombre(i)} se sale de la ${conG?'placa':'chapa'}`,[i.id]); });
    ap.forEach((i,j)=>{ const b=caja(i), f=med(i)[2]+(enRiel(i)?RIEL:0);
      for(let k=j+1;k<ap.length;k++) if(boxOverlap(b,caja(ap[k]),.05)) e(`${nombre(i)} y ${nombre(ap[k])} se superponen`,[i.id,ap[k].id]);
      it.filter(q=>q.k==='canal'&&boxOverlap(b,caja(q),.05)).forEach(q=>e(`${nombre(i)} pisa un cablecanal`,[i.id,q.id]));
      if(enRiel(i)){ const r=rielDe(i); if(!r) w(`${nombre(i)} no está sobre un riel`,[i.id]); else { const c0=caja(r); if(r.rot===90?(b.y<c0.y-.5||b.y+b.h>c0.y+c0.h+.5):(b.x<c0.x-.5||b.x+b.w>c0.x+c0.w+.5)) w(`${nombre(i)} sobresale del riel`,[i.id,r.id]); } }
      if(f>util) e(`${nombre(i)} no entra en profundidad: necesita ${fmt(f+SEP+4,0)} mm y el gabinete tiene ${fmt(g.P,0)}`,[i.id]); else { const q=pu.filter(q=>boxOverlap(b,q)&&f+q.f>util).sort((a,c0)=>c0.f-a.f)[0]; if(q) e(`${nombre(i)} choca con ${q.tag||'un componente'} del frente al cerrar: hacen falta ${fmt(f+q.f+SEP+4,0)} mm de profundidad`,[i.id]); } });
    if(it.length&&hayEsq()){ const a=analizar(); [...a.ap,...a.bn].forEach(x=>{ const y=it.filter(i=>i.tag===x.tag); if(!y.length){ if(x.tag) w(`${x.tag} está en el esquema y falta en el interior`); } else if(x.g===3){ const t=suma(y.filter(i=>i.p.lista),i=>i.p.lista.length), nec=x.p.lista.filter(b=>b.d!=='Reserva').length; if(t<nec) w(`${x.tag} tiene ${t} bornes y el esquema usa ${nec}`,y.map(i=>i.id)); } }); a.av.forEach(m=>w(m)); /* algo que pasó a estar afuera, por ejemplo una bobina que ahora es de una válvula */ const pide=new Set([...a.ap,...a.bn].map(x=>x.tag)), esq=new Set(S.sch.items.map(i=>i.tag)); { const dis=x=>{ const D=def(x.k); return D.plc; }; a.ap.forEach(x=>{ const y=ap.find(i=>i.tag&&i.tag===x.tag); if(y&&(dis(x)||dis(y))&&x.k!==y.k) w(`${x.tag} es ${def(x.k).n} en el esquema y ${def(y.k).n} en el interior`,[y.id]); }); Plc.juegos().forEach(j=>{ const l=j.mods.map(m=>ap.find(i=>i.tag===m.tag&&dis(i))).filter(Boolean), r=new Set(l.map(i=>{ const q=rielDe(i); return q?q.id:''; })); if(r.size>1) w(`El PLC ${j.tag} quedó repartido en más de un riel: los módulos van uno al lado del otro, salvo que uses el cable de extensión del fabricante`,l.map(i=>i.id)); if(j.cpu&&j.mods.length-1>j.cpu.p.exp) w(`${j.tag}: la CPU ${j.cpu.p.n} admite ${j.cpu.p.exp} módulo(s) y hay ${j.mods.length-1}`,l.map(i=>i.id)); }); } ap.forEach(i=>{ if(i.tag&&!pide.has(i.tag)&&esq.has(i.tag)) w(`${i.tag} está en el interior, pero en el esquema es un equipo de afuera o del frente`,[i.id]); }); }
    if(s0===S) Plc.avisos().forEach(m=>w(m));
    const v={}; ap.forEach(i=>{ if(i.tag&&!/^bor/.test(i.k)) (v[i.tag]=v[i.tag]||[]).push(i.id); }); Object.entries(v).forEach(([t,l])=>{ if(l.length>1) w(`Designación repetida: ${t} (${l.length}×)`,l); });
    return out; }

  /* ---------- dibujo ---------- */
  function dibIt(it){ const [w,h]=med(it), D=def(it.k), q=D.dim(it.p), e=(w!==q[0]||h!==q[1])&&it.k!=='gen'&&!D.base?` scale(${n(w/q[0])},${n(h/q[1])})`:''; return `<g transform="translate(${n(it.x+(it.rot===90?h:0))},${n(it.y)})${it.rot===90?' rotate(90)':''}${e}">${D.dib(it.p,it.k==='gen'||D.base?w:q[0],it.k==='gen'||D.base?h:q[1])}</g>`; }
  const orden=l=>[...l.filter(i=>i.k==='canal'),...l.filter(i=>i.k==='riel'),...l.filter(i=>!def(i.k).base)];
  const capa=i=>i.k==='canal'?'CANALIZACION':i.k==='riel'?'RIEL':'COMPONENTES';
  function rotulos(it){ if(!it.tag||def(it.k).base) return ''; const b=caja(it), z=3.4, ancho=Math.max(tw(it.tag,{size:z,bold:true})+2.4,7), x=b.x+b.w/2; return R(x-ancho/2,b.y-5.6,ancho,4.8,.5,'#fff','#555',.15)+txt(it.tag,x,b.y-3.2,{size:z,bold:true,anchor:'middle',vb:'middle',fill:'#003c8c'}); }
  function dibujo(o={}){ const g=gab(); let s=Exp.g('GABINETE',(g.tipo==='gabinete'?R(-g.mx,-g.my,g.W,g.H,1,o.ui?'#aeb6bd':'#eef0f2','#333',.6)+R(0,0,g.pw,g.ph,.5,o.ui?'#eceae0':'#fff','#555',.4):R(-g.mx,-g.my,g.W,g.H,.5,o.ui?'#eceae0':'#fff','#333',.6))+[[8,8],[g.pw-8,8],[8,g.ph-8],[g.pw-8,g.ph-8]].map(([x,y])=>CC(x,y,2.2,'#fff','#777',.25)).join(''));
    orden(I().items).forEach(i=>{ const m=dibIt(i); s+=o.ui?`<g class="ii" data-id="${i.id}">${m}</g>`:Exp.g(capa(i),m); }); s+=(o.ui?'<g pointer-events="none">':'')+Exp.g('ETIQUETAS',I().items.map(rotulos).join(''))+externos()+(o.ui?'</g>':''); return s; }
  /* lo que está afuera del tablero, debajo, con los bornes a los que llega */
  let ultE=0;
  function externos(){ ultE=0; if(!I().items.length||!hayEsq()) return ''; const X=analizar().ext; if(!X.length) return ''; const g=gab(), pl=planilla(), w=52, h=17, x0=-g.mx, y0=g.ph+g.my+16, n1=Math.max(1,Math.floor((g.W+4)/(w+4))), t=(s0,x,y,z,o)=>txt(Exp.ajus(s0,w-19,z,o&&o.bold),x,y,{size:z,fill:'#222',...(o||{})}); ultE=16+Math.ceil(X.length/n1)*(h+4)+4;
    let s=txt('EXTERNO AL TABLERO',x0,y0-2,{size:3.4,bold:true,fill:'#b8480a'}); X.forEach((e,i)=>{ const x=x0+(i%n1)*(w+4), y=y0+Math.floor(i/n1)*(h+4), bo=pl.filter(b=>e.tag&&b.d.startsWith(e.tag+':')).map(b=>b.b+':'+b.n); s+=`<rect x="${n(x)}" y="${n(y)}" width="${w}" height="${h}" rx="1" fill="#fff" stroke="#b8480a" stroke-width="0.35" stroke-dasharray="2.4 0.8 0.5 0.8"/>`+`<g transform="translate(${n(x+9)},${n(y+h/2)}) scale(.62)">${SYM[e.t].draw(makeSym(e.t,0,0,true))}</g>`+t(e.tag||'s/n',x+17,y+5,3.4,{bold:true,fill:'#003c8c'})+t(e.n||SYM[e.t].name,x+17,y+9.2,2.5)+t(bo.length?bo.join(', '):'sin borne',x+17,y+14,2.7,{bold:true,fill:bo.length?'#222':'#c0261b'}); }); return Exp.g('DATOS',s); }
  function cotas(){ const g=gab(), t=(s,x,y,o)=>txt(s,x,y,{size:3.4,fill:'#000',anchor:'middle',...(o||{})}), y=g.ph+g.my+7; let s=Ln(0,y,g.pw,y,'#000',.2)+Ln(0,y-2,0,y+2,'#000',.2)+Ln(g.pw,y-2,g.pw,y+2,'#000',.2)+t((g.tipo==='gabinete'?'Placa ':'Útil ')+fmt(g.pw,0),g.pw/2,y-1.4); const x=-g.mx-7; s+=Ln(x,0,x,g.ph,'#000',.2);
    const ys=[...new Set([0,...I().items.filter(i=>i.k==='riel'&&!i.rot).map(i=>Math.round((i.y+17.5)*10)/10).sort((a,b)=>a-b),g.ph])]; ys.forEach((v,i)=>{ s+=Ln(x-2,v,x+2,v,'#000',.2); if(i){ const m=(v+ys[i-1])/2; s+=`<g transform="translate(${n(x-1.4)},${n(m)}) rotate(-90)">${t(fmt(v-ys[i-1],1),0,0)}</g>`; } }); return Exp.g('COTAS',s); }

  /* ---------- pantalla ---------- */
  let isel=new Set(), poni=null, fant=null, arr=null, mar=null, clip=null, verP=false;
  const elegidos=()=>I().items.filter(i=>isel.has(i.id));
  const vb=()=>{ const g=gab(), m=14, b=Math.max(g.ph+g.my,...I().items.map(i=>{ const c0=caja(i); return c0.y+c0.h; })); return {x:-g.mx-m,y:-g.my-m,w:g.W+2*m,h:b+g.my+2*m+ultE}; };
  function pintar(){
    const g=gab(); let v=vb(); const px=1/S.view.scale; RC.defs=new Map(); RC.asPath=false; RC.pfx='i'; let s;
    { s=dibujo({ui:true}); v=vb(); s=R(v.x,v.y,v.w,v.h,0,'#dfe5ea')+s; let u=''; if(verP&&g.tipo==='gabinete') puerta().forEach(q=>u+=R(q.x,q.y,q.w,q.h,2,'rgba(210,60,40,.10)','#c0392b',1.2*px,` stroke-dasharray="${n(4*px)} ${n(3*px)}"`)+txt(q.tag||'',q.x+q.w/2,q.y+q.h/2,{size:4,anchor:'middle',vb:'middle',fill:'#a5281b'}));
      const mal=new Set(); control().forEach(x=>{ if(x.lvl==='err') x.ids.forEach(i=>mal.add(i)); }); I().items.forEach(i=>{ const b=caja(i); if(mal.has(i.id)) u+=R(b.x,b.y,b.w,b.h,.5,'rgba(248,81,73,.14)','#f85149',1.5*px); if(isel.has(i.id)) u+=R(b.x-2*px,b.y-2*px,b.w+4*px,b.h+4*px,0,'none','#1a9bd0',2*px,` stroke-dasharray="${n(5*px)} ${n(3*px)}"`); });
      if(fant) u+=`<g opacity=".6">${dibIt(fant)}</g>`; if(mar) u+=R(Math.min(mar.a,mar.c),Math.min(mar.b,mar.d),Math.abs(mar.c-mar.a),Math.abs(mar.d-mar.b),0,'rgba(54,197,240,.1)','#36c5f0',px); s+=`<g pointer-events="none">${u}</g>`; }
    svg.setAttribute('viewBox',[v.x,v.y,v.w,v.h].map(n).join(' ')); svg.setAttribute('width',n(v.w*S.view.scale)); svg.setAttribute('height',n(v.h*S.view.scale)); svg.innerHTML=(RC.defs.size?`<defs>${[...RC.defs.values()].join('')}</defs>`:'')+s;
    $('#st-mimic').textContent=g.tipo==='gabinete'?`Placa ${fmt(g.pw,0)} × ${fmt(g.ph,0)}`:`Chapa ${fmt(g.W,0)} × ${fmt(g.H,0)}`; $('#st-sheet').textContent=g.tipo==='gabinete'?`gabinete ${fmt(g.W,0)}×${fmt(g.H,0)}×${fmt(g.P,0)}`:'sin gabinete'; $('#st-count').textContent=I().items.filter(i=>!def(i.k).base).length; $('#st-zoom').textContent=Math.round(S.view.scale/PX_PER_MM*100)+'%'; fbZoom.textContent=$('#st-zoom').textContent;
    lista(); updUndo(); if(!arr) paneles(); }
  function lista(){ $('#layer-count').textContent=I().items.length; $('#layers').innerHTML=I().items.length?orden(I().items).reverse().map(i=>`<div class="layer ${isel.has(i.id)?'sel':''}" data-ii="${i.id}"><span class="dot" style="background:${def(i.k).base?'#8b9298':/^bor/.test(i.k)?def(i.k).col:'#3a8fc2'}"></span><span class="tg">${esc(i.tag)}</span><span class="nm">${esc((i.nombre?i.nombre+' · ':'')+def(i.k).n)}</span></div>`).join(''):'<div class="empty">Todavía no hay nada adentro.<br>Generalo desde el esquema o colocá los componentes a mano.</div>'; }
  function paneles(){ const l=control(), b=$('#int-badge'), er=l.some(x=>x.lvl==='err'); b.textContent=l.length||'OK'; b.className='badge '+(er?'err':l.length?'':'ok');
    $('#int-drc').innerHTML=l.length?l.map((x,i)=>`<div class="drc ${x.lvl}" data-iv="${i}">${x.lvl==='err'?'⛔':'⚠'} <span>${esc(x.msg)}</span></div>`).join(''):`<div class="banner ok">✓ ${I().items.length?(S.gab.tipo==='gabinete'?'Todo entra en la placa y el gabinete cierra.':'Todo entra en la chapa.'):'Sin observaciones.'}</div>`; paneles.l=l;
    const f=planilla(); $('#int-bor-n').textContent=f.length; $('#int-bor').innerHTML=f.length?`<table class="ht"><tr><th>Borne</th><th>Afuera</th><th>Adentro</th></tr>${f.map(r=>`<tr data-ib="${r.id}"><td>${esc(r.b+':'+r.n)}</td><td>${esc(r.d)}</td><td>${esc(r.i)}</td></tr>`).join('')}</table>`:'<div class="empty">Sin borneras.</div>'; }
  const planilla=()=>I().items.filter(i=>/^bor/.test(i.k)).sort((a,b)=>nat(a.tag,b.tag)||a.y-b.y||a.x-b.x).flatMap(i=>i.p.lista.map((x,j)=>({id:i.id,b:i.tag||'X',n:num(i.p,j),d:x.d||'',i:x.i||''})));

  /* ---- biblioteca ---- */
  const cerr=new Set(['prot','fue','var',...Object.keys(PLCD.MARCAS).map(m=>'plc-'+m)]);
  function biblioteca(){ const q=($('#lib-search').value||'').toLowerCase().trim(); let h=''; CATS.forEach(([ca,cn])=>{ const l=Object.values(K).filter(x=>x.cat===ca&&(!q||(x.n+' '+cn).toLowerCase().includes(q))); if(!l.length) return; h+=`<div class="libcat${!q&&cerr.has(ca)?' closed':''}" data-cat="${ca}"><div class="lh"><span class="ar">▼</span><b>${cn}</b><span class="cnt">${l.length}</span></div><div class="lgrid">${!q&&cerr.has(ca)&&ca.startsWith('plc-')?'':l.map(x=>{ const it=nuevo(x.k,0,0,true); if(x.base) it.p.largo=80; const [w,hh]=med(it), m=Math.max(w,hh)*.06; return `<div class="libitem std${poni===x.k?' active':''}" draggable="true" data-int="${x.k}" title="${esc(x.n)}">${Exp.svgDe([-m,-m,w+2*m,hh+2*m],()=>dibIt(it),{pfx:'b'+x.k}).replace(/ width="[^"]*" height="[^"]*"/,'')}<span>${esc(x.n)}</span></div>`; }).join('')}</div></div>`; }); $('#lib').innerHTML=h||'<div class="empty">Sin resultados.</div>'; }
  function sigTag(pre){ if(!pre) return ''; let m=0; const re=new RegExp('^'+pre+'(\\d+)$'), v=t=>{ const r=re.exec(t||''); if(r) m=Math.max(m,+r[1]); }; I().items.forEach(i=>v(i.tag)); (S.sch.items||[]).forEach(i=>v(i.tag)); return pre+(m+1); }
  function nuevo(k,x,y,tmp){ const D=def(k), g=gab(), p=deep(D.p); if(k==='riel') p.largo=Math.min(p.largo,Math.floor(g.pw)); if(p.bob&&I().cfg.tens) p.bob=I().cfg.tens; return {id:tmp?'tmp':nextId(),k,x,y,rot:0,tag:tmp?'':sigTag(D.pre),nombre:'',p}; }
  function herr(k){ poni=k||null; fant=null; $$('.libitem[data-int]').forEach(x=>x.classList.toggle('active',x.dataset.int===poni)); $('#st-tool').textContent=poni?`Colocando: ${def(poni).n} — Esc para terminar`:''; svg.style.cursor=poni?'crosshair':'default'; scheduleRender(); }
  /* imán: al riel más cercano y al borde del vecino. Alt lo desactiva */
  function iman(it,x,y,e,fuera){ const r1=v=>Math.round(v*2)/2; if(e&&e.altKey) return [r1(x),r1(y)]; const q={...it,x,y}, b=caja(q), v=it.rot===90, no=fuera||new Set([it.id]);
    if(enRiel(it)){ let m=null, md=26; I().items.forEach(r=>{ if(r.k!=='riel'||(r.rot||0)!==(it.rot||0)||no.has(r.id)) return; const c0=caja(r), dd=v?Math.abs(b.x+b.w/2-c0.x-c0.w/2):Math.abs(b.y+b.h/2-c0.y-c0.h/2), en=v?b.y<c0.y+c0.h&&b.y+b.h>c0.y:b.x<c0.x+c0.w&&b.x+b.w>c0.x; if(en&&dd<md){ md=dd; m=c0; } });
      if(m){ let a=Math.round(v?y:x), l=v?b.h:b.w, mj=4.5; const pr=t=>{ const s0=Math.abs(t-(v?y:x)); if(s0<mj){ mj=s0; a=t; } }; pr(v?m.y:m.x); pr(v?m.y+m.h-l:m.x+m.w-l); I().items.forEach(i=>{ if(no.has(i.id)||def(i.k).base) return; const c0=caja(i); if(v?Math.abs(c0.x+c0.w/2-m.x-m.w/2)<1:Math.abs(c0.y+c0.h/2-m.y-m.h/2)<1){ pr(v?c0.y+c0.h:c0.x+c0.w); pr(v?c0.y-l:c0.x-l); } }); return v?[m.x+m.w/2-b.w/2,a]:[a,m.y+m.h/2-b.h/2]; } return [Math.round(x),Math.round(y)]; }
    const g=gab(), a=(t,l,mx)=>{ const s0=Math.round(t/5)*5; return Math.abs(t)<4?0:Math.abs(t+l-mx)<4?mx-l:s0; }; return [a(x,b.w,g.pw),a(y,b.h,g.ph)]; }
  const centro=(k,m)=>{ const it=nuevo(k,0,0,true), b=caja(it); [it.x,it.y]=iman(it,m.x-b.w/2,m.y-b.h/2,m.e); return it; };
  function colocar(k,m){ const q=centro(k,m), it=nuevo(k,q.x,q.y); I().items.push(it); isel=new Set([it.id]); commit(); render(); renderProps(); }
  const ev=e=>{ const m=clientToMm(e); m.e=e; return m; };
  function abajo(e){ if(e.button===1||spaceDown){ startPan(e); return; } if(e.button!==0) return; const m=ev(e); if(poni){ colocar(poni,m); return; }
    const g=e.target.closest('.ii'); if(!g){ if(!(e.shiftKey||e.ctrlKey)) isel.clear(); mar={a:m.x,b:m.y,c:m.x,d:m.y}; svg.setPointerCapture(e.pointerId); render(); renderProps(); return; }
    const id=g.dataset.id; if(e.shiftKey||e.ctrlKey){ if(isel.has(id)){ isel.delete(id); render(); renderProps(); return; } isel.add(id); } else if(!isel.has(id)) isel=new Set([id]);
    /* un riel arrastra lo que tiene montado */
    const mv=new Set(isel); elegidos().filter(i=>i.k==='riel').forEach(r=>I().items.forEach(i=>{ if(sobre(i,r)) mv.add(i.id); }));
    arr={it:get(id),m,mv,o:I().items.filter(i=>mv.has(i.id)).map(i=>[i,i.x,i.y]),x:get(id).x,y:get(id).y,ya:false}; svg.setPointerCapture(e.pointerId); render(); renderProps(); }
  function mover(e){ if(pan){ doPan(e); return; } const m=ev(e); $('#st-cursor').textContent=`X ${fmt(m.x,1)}  Y ${fmt(m.y,1)} mm`; if(poni){ fant=centro(poni,m); scheduleRender(); return; }
    if(arr){ const dx=m.x-arr.m.x, dy=m.y-arr.m.y; if(!arr.ya&&Math.hypot(dx,dy)*S.view.scale<4) return; arr.ya=true; const [x,y]=iman(arr.it,arr.x+dx,arr.y+dy,e,arr.mv); arr.o.forEach(([i,a,b])=>{ i.x=a+x-arr.x; i.y=b+y-arr.y; }); scheduleRender(); return; }
    if(mar){ mar.c=m.x; mar.d=m.y; scheduleRender(); } }
  function arriba(){ if(pan){ pan=null; return; } if(arr){ const y=arr.ya; arr=null; if(y) commit(); render(); renderProps(); } if(mar){ const b={x:Math.min(mar.a,mar.c),y:Math.min(mar.b,mar.d),w:Math.abs(mar.c-mar.a),h:Math.abs(mar.d-mar.b)}; if(b.w>1||b.h>1) I().items.forEach(i=>{ const q=caja(i); if(def(i.k).base?(q.x>=b.x&&q.y>=b.y&&q.x+q.w<=b.x+b.w&&q.y+q.h<=b.y+b.h):boxOverlap(b,q)) isel.add(i.id); }); mar=null; render(); renderProps(); } }
  function borrar(){ if(!isel.size) return; I().items=I().items.filter(i=>!isel.has(i.id)); isel.clear(); commit(); render(); renderProps(); }
  function girar(){ elegidos().forEach(i=>{ const b=caja(i); i.rot=i.rot===90?0:90; const c0=caja(i); i.x=Math.round((b.x+b.w/2-c0.w/2)*2)/2; i.y=Math.round((b.y+b.h/2-c0.h/2)*2)/2; }); commit(); render(); renderProps(); }
  function pegar(l){ if(!l||!l.length) return; const ids=[]; l.forEach(o=>{ const q=deep(o); q.id=nextId(); q.x+=10; q.y+=10; if(q.tag) q.tag=sigTag(def(q.k).pre||q.tag.replace(/\d+$/,'').replace(/[^\w]/g,'')||'A'); I().items.push(q); ids.push(q.id); }); isel=new Set(ids); commit(); render(); renderProps(); }
  function tecla(e){ const k=e.key.toLowerCase(), ct=e.ctrlKey||e.metaKey; if(ct){ if(k==='c'){ clip=elegidos().map(deep); if(clip.length) toast(clip.length+' copiado(s)'); return true; } if(k==='v'){ pegar(clip); return true; } if(k==='d'){ e.preventDefault(); pegar(elegidos().map(deep)); return true; } if(k==='a'){ e.preventDefault(); isel=new Set(I().items.map(i=>i.id)); render(); renderProps(); return true; } return !/^[zy]$/.test(k); }
    if(e.key==='Delete'||e.key==='Backspace') borrar(); else if(e.key==='Escape'){ if(poni) herr(null); else { isel.clear(); render(); renderProps(); } } else if(e.key.startsWith('Arrow')&&isel.size){ e.preventDefault(); const p=e.shiftKey?10:e.altKey?.5:1, dx=e.key==='ArrowLeft'?-p:e.key==='ArrowRight'?p:0, dy=e.key==='ArrowUp'?-p:e.key==='ArrowDown'?p:0; const mv=new Set(isel); elegidos().filter(i=>i.k==='riel').forEach(r=>I().items.forEach(i=>{ if(sobre(i,r)) mv.add(i.id); })); I().items.forEach(i=>{ if(mv.has(i.id)){ i.x+=dx; i.y+=dy; } }); commit(); render(); renderProps(); } else if(k==='r') girar(); else if(k==='v') herr(null); else if(k==='f') zoomFit(); else if(e.key===' ') return false; return true; }
  /* junta los componentes de un riel, de izquierda a derecha */
  function juntar(r){ const v=r.rot===90, b=caja(r); let p=v?b.y:b.x; I().items.filter(i=>sobre(i,r)).sort((a,c0)=>v?a.y-c0.y:a.x-c0.x).forEach((i,j)=>{ if(j&&/^bor/.test(i.k)) p+=5; if(v){ i.y=p; p+=caja(i).h; } else { i.x=p; p+=caja(i).w; } }); commit(); render(); }

  /* ---- propiedades ---- */
  function props(){ const box=$('#props'), l=elegidos(); if(!l.length){ box.innerHTML=`<div class="empty">Ningún elemento seleccionado.</div><div class="infobox"><b>Interior</b><br>Los componentes se prenden solos al riel. Al mover un riel, va con todo lo que tiene montado.<br><kbd>R</kbd> girar · <kbd>Supr</kbd> borrar · <kbd>Ctrl+D</kbd> duplicar · flechas mover · <kbd>Alt</kbd> sin imán</div>`; return; }
    const pie=`<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:12px"><button class="btn sm" data-ia="girar">Girar 90°</button><button class="btn sm" data-ia="dup">Duplicar</button><button class="btn sm danger" data-ia="borrar">Eliminar</button></div>`;
    if(l.length>1){ box.innerHTML=`<div class="infobox"><b>${l.length} elementos seleccionados</b><br>Arrastrá cualquiera para mover el grupo.</div>`+Reemplazar.boton+pie; return; }
    const it=l[0], D=def(it.k), [w,h,f]=med(it), nn=(k,v,at)=>`<input type="number" data-ip="${k}" value="${v===''?'':n(+v)}" step="any" ${at||''}>`; let s=`<div class="ptitle"><div><b>${esc(D.n)}</b><small>${fmt(w,1)} × ${fmt(h,1)} × ${fmt(f,1)} mm${D.base?'':' · medida típica, editable'}</small></div></div>`+Reemplazar.boton;
    if(!D.base) s+=F('Designación',`<input type="text" data-ip="tag" value="${esc(it.tag)}" style="width:110px">`)+F('Función',`<input type="text" data-ip="nombre" value="${esc(it.nombre)}">`);
    D.pd.forEach(q=>{ const v=it.p[q.k]??''; s+=F(esc(q.l),q.o?`<select data-ip="p.${q.k}">${Cam.ops(q.o,v)}</select>`:/^(largo|cant|mod)$/.test(q.k)?nn('p.'+q.k,v,'min="1"'):`<input type="text" data-ip="p.${q.k}" value="${esc(v)}">`); });
    if(it.p.lista) s+=F('Cantidad de bornes',nn('cant',it.p.lista.length,'min="1" max="200"'))+`<div class="sub">Bornes: número | afuera | adentro</div><textarea data-ip="lista" rows="${Math.min(12,it.p.lista.length+1)}" spellcheck="false" style="font-size:11px;white-space:pre;overflow-x:auto">${esc(it.p.lista.map((b,i)=>[num(it.p,i),b.d||'',b.i||''].join(' | ')).join('\n'))}</textarea>`;
    s+=`<div class="sub">Posición en la placa</div>`+F('Desde la izquierda',nn('x',it.x)+'<span class="unit">mm</span>')+F('Desde arriba',nn('y',it.y)+'<span class="unit">mm</span>');
    if(!D.base&&!it.p.lista) s+=`<div class="sub">Medidas del que vas a usar</div>`+[['_w','Ancho',w],['_h','Alto',h],['_f','Profundidad',f]].map(([k,t,v])=>F(t,nn('p.'+k,v,'min="1"')+'<span class="unit">mm</span>')).join('');
    if(it.k==='riel') s+=`<button class="btn sm" data-ia="juntar" style="width:100%;justify-content:center;margin-top:8px">Juntar lo que tiene montado</button>`; box.innerHTML=s+pie; }
  function cambia(e){ const t=e.target, k=t.dataset.ip, it=elegidos()[0]; if(!k||!it||isel.size!==1) return; let v=t.value; const eje=rielDe(it);
    if(k==='lista'){ it.p.lista=v.split('\n').filter((x,i,a)=>x.trim()||i<a.length-1).slice(0,200).map((x,i)=>{ const q=x.split('|').map(y=>y.trim()); return {n:q[0]||String(i+1),d:q[1]||'',i:q.slice(2).join('|')}; }); if(!it.p.lista.length) it.p.lista=[{n:'1',d:'',i:''}]; }
    else if(k==='cant'){ if(v==='') return; const c0=clampNum(v,1,200), L=it.p.lista; while(L.length>c0) L.pop(); while(L.length<c0){ const u=new Set(L.map((b,i)=>num(it.p,i))); let j=1; while(u.has(String(j))) j++; L.push({n:String(j),d:'',i:''}); } }
    else if(t.type==='number'){ if(v==='') return; v=+v; if(!isFinite(v)) return; if(k==='x'||k==='y') it[k]=v; else it.p[k.slice(2)]=Math.max(1,Math.min(5000,v)); }
    else if(k.startsWith('p.')){ const D=def(it.k), q=D.pd.find(z=>z.k===k.slice(2)); const o=q&&q.o&&q.o.map(z=>Array.isArray(z)?z[0]:z).find(z=>String(z)===v); it.p[k.slice(2)]=o!==undefined?o:v; if(q&&q.o){ delete it.p._w; delete it.p._h; delete it.p._f; } }
    else it[k]=v;
    if(eje&&!['x','y'].includes(k)&&!rielDe(it)){ const a=caja(eje), b=caja(it); if(it.rot===90) it.x=a.x+a.w/2-b.w/2; else it.y=a.y+a.h/2-b.h/2; }
    commit(); render(); if(e.type==='change'&&k!=='lista') props(); }

  /* ---------- salidas ---------- */
  const conS=(dd,f)=>{ const p=S; S=dd; try{ return f(); } finally{ S=p; } };
  const hay=(s=S)=>s.gab&&s.int&&s.int.items.length>0;
  function materiales(){ const m=new Map(); I().items.forEach(i=>{ const b=i.k==='riel'||i.k==='canal', k=b?desc({...i,p:{...i.p,largo:0}}).replace(/, 0 mm$/,''):desc(i); if(!m.has(k)) m.set(k,{c:0,l:0,t:[],d:k,b}); const r=m.get(k); if(b) r.l+=+i.p.largo; else if(i.p.lista) r.c+=i.p.lista.length; else r.c++; if(i.tag&&!r.t.includes(i.tag)) r.t.push(i.tag); }); return [...m.values()].map(r=>({c:r.b?fmt(r.l/1000,2)+' m':r.c,d:r.d,t:r.t.sort(nat).join(', ')})); }
  function bloques(){ const B=[{t:'COMPONENTES DEL INTERIOR',cols:[{t:'Desig.',k:'tag',w:16},{t:'Componente',k:'d',w:80},{t:'Función',k:'nombre',w:50},{t:'Ancho',k:'w',w:14,r:1},{t:'Alto',k:'h',w:14,r:1},{t:'Prof.',k:'f',w:14,r:1},{t:'X',k:'x',w:14,r:1},{t:'Y',k:'y',w:14,r:1}],filas:I().items.filter(i=>!def(i.k).base).sort((a,b)=>nat(a.tag,b.tag)).map(i=>{ const [w,h,f]=med(i); return {tag:i.tag,d:desc(i),nombre:i.nombre,w:fmt(w,1),h:fmt(h,1),f:fmt(f,1),x:fmt(i.x,1),y:fmt(i.y,1)}; })},
      {t:'MATERIALES',cols:[{t:'Cantidad',k:'c',w:18,r:1},{t:'Descripción',k:'d',w:100},{t:'Designaciones',k:'t',w:70}],filas:materiales()}]; const p=planilla(); if(hayEsq()){ const X=analizar().ext; if(X.length) B.push({t:'EXTERNO AL TABLERO',cols:[{t:'Desig.',k:'t',w:18},{t:'Componente',k:'c',w:60},{t:'Función',k:'n',w:60},{t:'Bornes',k:'b',w:50}],filas:X.map(x=>({t:x.tag,c:SYM[x.t].name,n:x.n,b:p.filter(b=>x.tag&&b.d.startsWith(x.tag+':')).map(b=>b.b+':'+b.n).join(', ')}))}); }
      if(p.length) B.push({t:'PLANILLA DE BORNERAS',cols:[{t:'Bornera',k:'b',w:18},{t:'Borne',k:'n',w:12},{t:'Afuera',k:'d',w:70},{t:'Adentro',k:'i',w:90}],filas:p}); B.push({nota:'X e Y en mm, desde la esquina superior izquierda de la placa. Las medidas son típicas de catálogo: verificalas con el componente que compres.'}); return B; }
  function hojas(dd,nom){ return conS(dd,()=>{ if(!hay()) return []; const g=gab(), h=Exp.hoja({titulo:'INTERIOR '+nom,doc:nom,b:(conS(dd,()=>externos()),{x:-g.mx-14,y:-g.my-3,w:g.W+18,h:g.H+16+ultE}),escalas:'1:1',min:'A3',dib:()=>conS(dd,()=>dibujo()+cotas()),nota:g.tipo==='gabinete'?`Gabinete ${fmt(g.W,0)} × ${fmt(g.H,0)} × ${fmt(g.P,0)} mm`:`Sin gabinete. Chapa de montaje de ${fmt(g.W,0)} × ${fmt(g.H,0)} mm`}); return [h,...Exp.tablas('INTERIOR Y BORNERAS '+nom,nom,bloques())]; }); }
  const vacio=()=>{ if(hay()) return false; toast('El interior está vacío: no hay nada para exportar'); return true; };
  const pdf=()=>{ if(!vacio()) Exp.pdf(fileBase()+'_interior',hojas(S,App.nombreDoc(App.docId))); };
  const csv=()=>{ if(!vacio()) Exp.csv(fileBase()+'_interior',[...bloques(),...Plc.bloques()]); };
  const dxf=()=>{ if(vacio()) return; const g=gab(); externos(); Exp.bajar(fileBase()+'_interior',Exp.entidades(Exp.svgDe([-g.mx-20,-g.my-5,g.W+40,g.H+25+ultE],()=>dibujo()+cotas()),g.ph)); };

  /* ---------- reemplazar por otro ---------- */
  function reem(){ const E=elegidos(); if(!E.length) return null; const a=E[0], base=def(a.k).base, eqp=def(a.k).plc; if(eqp&&a.tag&&S.sch.items.some(i=>i.tag===a.tag&&Plc.eq(i)===eqp)) return Plc.reem(a.tag,eqp); const op=(k,p,n1)=>{ const it=nuevo(k,0,0,true); Object.assign(it.p,p||{}); if(def(k).base) it.p.largo=80; const [w,h]=med(it), m=Math.max(w,h)*.06; return {id:k+(p?'|'+JSON.stringify(p):''),n:n1||def(k).n,svg:Exp.svgDe([-m,-m,w+2*m,h+2*m],()=>dibIt(it),{pfx:'w'+k+Object.values(p||{}).join('').replace(/\W/g,'')}).replace(/ width="[^"]*" height="[^"]*"/,''),act:E.every(e=>e.k===k&&(!p||Object.entries(p).every(([x,y])=>String(e.p[x])===String(y))))}; };
    /* variantes: la primera característica que cambia el tamaño o el modelo */
    const va=(def(a.k).pd.find(q=>q.o&&['con','pin','va','alto','sec','polos','In','tam'].includes(q.k))), G=[]; if(va) G.push(Reemplazar.una(def(a.k).n+': '+va.l.toLowerCase(),va.o.map(z=>{ const [v,t]=Array.isArray(z)?z:[z,z]; return op(a.k,{[va.k]:v},String(t)); })));
    CATS.filter(x=>x[0].startsWith('plc-')===!!eqp).sort((x,y)=>(y[0]===def(a.k).cat)-(x[0]===def(a.k).cat)).forEach(([c,n1])=>G.push(Reemplazar.una(n1,Object.values(K).filter(x=>x.cat===c&&!!x.base===!!base&&(!eqp||x.plc.t===eqp.t)).map(x=>op(x.k)))));
    return {t:nombre(a),n:E.length,ig:I().items.filter(i=>i.k===a.k&&!E.includes(i)).length,renum:!base,grupos:G,hacer(id,o){ const j=id.indexOf('|'), k=j<0?id:id.slice(0,j), px=j<0?null:JSON.parse(id.slice(j+1)), L=o.todos?I().items.filter(i=>i.k===a.k||E.includes(i)):E; let corri=0;
      L.forEach(i=>{ const D=def(k), r=rielDe(i), b=caja(i), v=i.rot===90, viejo=def(i.k), p=i.p; if(i.k!==k){ i.p=Reemplazar.comparte(p,D.p,D.pd); if(p.lista&&i.p.lista) i.p.lista=p.lista; if(D.base&&p.largo) i.p.largo=p.largo; i.k=k; if(k==='gen'&&!D.p.txt) i.p.txt=viejo.n; } if(px) Object.assign(i.p,px); delete i.p._w; delete i.p._h; delete i.p._f; if(o.renum&&viejo.pre!==D.pre) i.tag=sigTag(D.pre);
        const n1=caja(i), q=r&&caja(r); if(r&&enRiel(i)){ if(v){ i.x=q.x+q.w/2-n1.w/2; } else i.y=q.y+q.h/2-n1.h/2; /* si es más ancho, corre a los que siguen en el riel */
            let fin=v?i.y+n1.h:i.x+n1.w; I().items.filter(z=>z!==i&&sobre(z,r)&&(v?z.y>i.y:z.x>i.x)).sort((x,y)=>v?x.y-y.y:x.x-y.x).forEach(z=>{ const c0=caja(z); if((v?z.y:z.x)<fin-.01){ if(v) z.y=fin; else z.x=fin; corri++; } fin=(v?z.y+c0.h:z.x+c0.w); }); }
        else { i.x=Math.round((b.x+b.w/2-n1.w/2)*2)/2; i.y=Math.round((b.y+b.h/2-n1.h/2)*2)/2; }
        const t=k==='conti'?'contactor':k==='rele'?'rele':null; if(t&&i.tag&&dudas(S.sch).some(x=>x.k===i.tag&&x.tipo==='bob')) I().bob[i.tag]=t; });
      commit(); render(); renderProps(); const mal=control().some(x=>x.lvl==='err'&&x.ids.some(z=>L.some(i=>i.id===z))); return (corri?`Corrí ${corri} para hacerle lugar. `:'')+(mal?'No le alcanza el lugar: mirá la Verificación.':''); }}; }

  /* ---------- controles ---------- */
  function sincro(){ const g=S.gab, q=gab(); $$('#gab-tipo button').forEach(b=>b.classList.toggle('on',b.dataset.gt===g.tipo)); $('#gab-det').hidden=g.tipo!=='gabinete'; $('#cha-det').hidden=g.tipo==='gabinete'; const af=document.activeElement; if($('#cha-w')!==af) $('#cha-w').value=g.cw; if($('#cha-h')!==af) $('#cha-h').value=g.ch; $('#gab-igual').checked=g.igual; const a=document.activeElement, v=(i,x)=>{ if($(i)!==a) $(i).value=x; }; v('#gab-w',q.W); v('#gab-h',q.H); v('#gab-p',g.p); v('#gab-mx',g.mx); v('#gab-my',g.my); v('#gab-col',g.color); $('#gab-w').disabled=$('#gab-h').disabled=g.igual;
    const no=g.tipo==='gabinete'&&(q.W<S.mimic.w||q.H<S.mimic.h); $('#gab-nota').innerHTML=no?'<span style="color:var(--danger)">El frente es más grande que el gabinete.</span>':`Placa de montaje: ${fmt(q.pw,0)} × ${fmt(q.ph,0)} mm. El frente va centrado en la puerta.`; $('#int-puerta').checked=verP; $('#int-cfg-b').value=S.int.cfg.bor; $('#int-cfg-r').value=S.int.cfg.res; }
  function iniciar(){
    $('#gab-tipo').addEventListener('click',e=>{ const t=e.target.dataset.gt; if(!t) return; S.gab.tipo=t; sincro(); commit(); render(); renderProps(); if(S.view.module==='int') zoomFit(); });
    [['#cha-w','cw'],['#cha-h','ch']].forEach(([i,k])=>$(i).addEventListener('input',e=>{ if(+e.target.value<60) return; S.gab[k]=clampNum(e.target.value,60,5000); S.gab.cauto=false; commit(); render(); }));
    $('#cha-sug').onclick=()=>{ if(I().items.length) ajustarChapa(); else if(hayEsq()){ const a=analizar(), m=chapa([...a.ap,...a.bn]); if(m) Object.assign(S.gab,{cw:m[0],ch:m[1]}); } else { toast('Colocá componentes o dibujá el esquema para sugerir una medida'); return; } S.gab.cauto=true; fin(`Chapa sugerida: ${S.gab.cw} × ${S.gab.ch} mm`); };
    $('#gab-igual').addEventListener('change',e=>{ const q=gab(); S.gab.igual=e.target.checked; if(!S.gab.igual) Object.assign(S.gab,{w:q.W,h:q.H}); sincro(); commit(); render(); });
    [['#gab-w','w',50,5000],['#gab-h','h',50,5000],['#gab-p','p',40,1500],['#gab-mx','mx',0,300],['#gab-my','my',0,300]].forEach(([i,k,a,b])=>$(i).addEventListener('input',e=>{ if(e.target.value===''||+e.target.value<a) return; S.gab[k]=clampNum(e.target.value,a,b); sincro(); commit(); render(); }));
    $('#gab-col').addEventListener('input',e=>{ S.gab.color=e.target.value; commit(); });
    $('#int-gen').onclick=preguntar;
    $('#int-mas').onclick=()=>{ if(!hayEsq()||!I().items.length){ preguntar(); return; } completar(); };
    $('#int-puerta').onchange=e=>{ verP=e.target.checked; render(); };
    $('#int-cfg-b').onchange=e=>{ I().cfg.bor=e.target.value; commit(); render(); }; $('#int-cfg-r').onchange=e=>{ I().cfg.res=clampNum(e.target.value,0,100); e.target.value=I().cfg.res; commit(); render(); };
    const act=()=>S.view.module==='int';
    $('#lib').addEventListener('click',e=>{ if(!act()) return; const h=e.target.closest('.lh'); if(h){ const c0=h.parentElement; c0.classList.toggle('closed'); c0.classList.contains('closed')?cerr.add(c0.dataset.cat):cerr.delete(c0.dataset.cat); if(c0.dataset.cat.startsWith('plc-')) biblioteca(); return; } const i=e.target.closest('[data-int]'); if(i) herr(poni===i.dataset.int?null:i.dataset.int); });
    $('#lib').addEventListener('dragstart',e=>{ const i=act()&&e.target.closest('[data-int]'); if(!i) return; dragPayload={int:i.dataset.int}; e.dataTransfer.setData('text/plain',i.dataset.int); e.dataTransfer.effectAllowed='copy'; }); $('#lib').addEventListener('dragend',()=>{ if(act()){ dragPayload=null; fant=null; scheduleRender(); } });
    const pr=$('#props'); ['input','change'].forEach(t=>pr.addEventListener(t,e=>{ if(act()) cambia(e); })); pr.addEventListener('click',e=>{ const a=act()&&e.target.dataset.ia; if(!a) return; if(a==='girar') girar(); else if(a==='dup') pegar(elegidos().map(deep)); else if(a==='borrar') borrar(); else if(a==='juntar') juntar(elegidos()[0]); });
    $('#layers').addEventListener('click',e=>{ const l=act()&&e.target.closest('[data-ii]'); if(!l) return; const id=l.dataset.ii; if(e.shiftKey||e.ctrlKey){ isel.has(id)?isel.delete(id):isel.add(id); } else isel=new Set([id]); render(); renderProps(); });
    $('#int-drc').addEventListener('click',e=>{ const x=e.target.closest('[data-iv]'); if(!x) return; isel=new Set(paneles.l[+x.dataset.iv].ids); render(); renderProps(); }); $('#int-bor').addEventListener('click',e=>{ const x=e.target.closest('[data-ib]'); if(!x) return; isel=new Set([x.dataset.ib]); render(); renderProps(); });
  }
  return {alta:d,CATS,LOCS,ubicar,lugar,K,def,med,caja,enRiel,gab,atras,puerta,redes,dudas,analizar,generar,completar,preguntar,control,planilla,dibIt,pintar,biblioteca,props,abajo,mover,arriba,tecla,reem,herr,colocar,ev,vb,hojas,hay,pdf,csv,dxf,sincro,iniciar,nombre,SEP,RIEL,
    fantasma:m=>{ fant=m?centro(dragPayload.int,m):null; scheduleRender(); }, limpiar:()=>{ isel.clear(); poni=null; fant=null; arr=null; mar=null; }, get sel(){ return isel; }};
})();
