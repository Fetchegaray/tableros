/* ===== sch.js ===== */
/* =====================================================================
   MÓDULO ESQUEMAS — circuitos funcionales / de comando (IEC 60617)
   Coordenadas en mm sobre la hoja. Símbolos de 2 bornes: pines en (0,±10).
   ===================================================================== */
const SCH_SHEETS={A4:[297,210],A3:[420,297],A2:[594,420],A1:[841,594],A0:[1189,841]};
const SW=0.35;
const SCH_CATS=[['ct','Contactos de relé / contactor'],['man','Mando manual'],['aut','Contactos de sensores'],['tmp','Temporizados'],['coil','Bobinas y receptores'],['sig','Señalización y medida'],['prot','Protección y maniobra'],['pow','Potencia y fuentes'],['con','Conexión y referencias']];
const SYM={};
function sdef(k,o){ o.key=k; o.pins=o.pins||[[0,-10],[0,10]]; o.box=o.box||[-6,-10,12,20]; o.terms=o.terms||['','']; o.params=o.params||{}; o.pdefs=o.pdefs||[]; SYM[k]=o; }
const sln=(x1,y1,x2,y2,w,ex)=>`<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="#000" stroke-width="${n(w||SW)}" stroke-linecap="round"${ex||''}/>`;
const spth=(d,fill,w)=>`<path d="${d}" fill="${fill||'none'}" stroke="#000" stroke-width="${n(w||SW)}" stroke-linejoin="round" stroke-linecap="round"/>`;
const sdsh=(x1,x2)=>`<line x1="${n(x1)}" y1="0" x2="${n(x2)}" y2="0" stroke="#000" stroke-width="0.25" stroke-dasharray="1.1 0.8"/>`;
const sT=(s,x,y,sz,o)=>txt(s,x,y,{size:sz||2.5,anchor:'middle',vb:'middle',fill:'#000',...(o||{})});
const sC=(x,y,r,f)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f||'none'}" stroke="#000" stroke-width="${SW}"/>`;
const sR=(x,y,w,h,f)=>`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f||'none'}" stroke="#000" stroke-width="${SW}"/>`;

/* ---------- contactos ---------- */
const HEAD={
  man:x=>sln(x,-2.4,x,2.4),
  push:x=>spth(`M${x+1.2},-2.4 H${x} V2.4 H${x+1.2}`),
  mush:x=>spth(`M${x},-3.4 A3.4,3.4 0 0 0 ${x},3.4 Z`),
  turn:x=>spth(`M${x+1.2},-2.4 H${x} V2.4 H${x-1.2}`),
  key:x=>sC(x-1.7,0,1.5)+sln(x-0.2,0,x+0.6,0),
  p:x=>sR(x-4.4,-2.2,4.4,4.4)+sT('P',x-2.2,0,2.6),
  th:x=>sR(x-4.4,-2.2,4.4,4.4)+sT('θ',x-2.2,0,2.6),
  flow:x=>sR(x-4.4,-2.2,4.4,4.4)+sT('F',x-2.2,0,2.6),
  lvl:x=>sC(x-2,0,2)+sln(x-4.6,2.6,x+0.6,2.6),
  lim:x=>sC(x-1.4,0,1.4),
  therm:x=>sR(x-4.6,-2.4,4.6,4.8)+spth(`M${x-0.8},-1.2 H${x-2.3} V1.2 H${x-3.8}`)
};
function contact(nc,head,o={}){
  return ()=>{
    let s=sln(0,-10,0,-4)+sln(0,4,0,10);
    s+= nc? sln(0,-4,2.6,-4)+sln(0,4,3.2,-4.8) : sln(0,4,-3.6,-4.8);
    if(o.brk) s+=sln(-1,-5,1,-3)+sln(-1,-3,1,-5);
    if(o.disc) s+=sln(-1.3,-4,1.3,-4);
    if(o.km) s+=spth('M-1.5,-4 A1.5,1.5 0 0 0 1.5,-4');
    const mx=nc?1.45:-1.64;
    if(head){ const hx=-7.4; s+=sdsh(mx,hx+(head==='mush'?0:0))+HEAD[head](hx);
      if(o.latch) s+=spth('M-5.4,0 L-4.4,-1.5 L-3.4,0'); }
    if(o.ton||o.tof){ const ax=-4.2; s+=sdsh(mx,ax-1.2)+(o.ton?spth(`M${ax-1.2},-2.2 A2.2,2.2 0 0 1 ${ax-1.2},2.2`):spth(`M${ax+0.4},-2.2 A2.2,2.2 0 0 0 ${ax+0.4},2.2`))+sln(ax-1.2,-2.2,ax+0.4,-2.2)+sln(ax-1.2,2.2,ax+0.4,2.2); }
    return s;
  };
}
const BOX_C=[-12,-10,16,20];
sdef('no',{cat:'ct',name:'Contacto NA',prefix:'K',terms:['13','14'],box:[-5,-10,9,20],draw:contact(false)});
sdef('nc',{cat:'ct',name:'Contacto NC',prefix:'K',terms:['21','22'],box:[-3,-10,9,20],draw:contact(true)});
sdef('co',{cat:'ct',name:'Contacto conmutado',prefix:'K',pins:[[0,10],[-5,-10],[5,-10]],terms:['11','12','14'],box:[-7,-10,14,20],
  draw:()=>sln(0,10,0,4)+sln(-5,-10,-5,-4)+sln(-5,-4,-2.6,-4)+sln(5,-10,5,-4)+sln(0,4,-3,-4.6)});
sdef('kmain',{cat:'ct',name:'Contacto principal de contactor',prefix:'K',terms:['1','2'],box:[-5,-10,9,20],draw:contact(false,null,{km:true})});
sdef('pb_no',{cat:'man',name:'Pulsador NA',prefix:'S',terms:['13','14'],box:BOX_C,draw:contact(false,'push'),colors:C_PB,color:'verde',mim:it=>({kind:'pb_flush'})});
sdef('pb_nc',{cat:'man',name:'Pulsador NC',prefix:'S',terms:['11','12'],box:BOX_C,draw:contact(true,'push'),colors:C_PB,color:'rojo',mim:it=>({kind:'pb_flush'})});
sdef('pb_lat',{cat:'man',name:'Pulsador con retención NA',prefix:'S',terms:['13','14'],box:BOX_C,draw:contact(false,'push',{latch:true}),colors:C_PB,color:'negro',mim:it=>({kind:'pb_ext'})});
sdef('estop',{cat:'man',name:'Parada de emergencia NC',prefix:'S',terms:['11','12'],box:[-12,-10,16,20],draw:contact(true,'mush',{latch:true}),mim:it=>({kind:'estop'})});
sdef('mush_no',{cat:'man',name:'Contacto NA de hongo de emergencia',prefix:'S',terms:['13','14'],box:[-12,-10,16,20],draw:contact(false,'mush',{latch:true}),mim:it=>({kind:'estop'})});
sdef('sel_no',{cat:'man',name:'Selector / interruptor manual NA',prefix:'S',terms:['13','14'],box:BOX_C,draw:contact(false,'turn',{latch:true}),colors:C_KNOB,color:'negro',
  params:{leg:'0|I'},pdefs:[{k:'leg',l:'Posiciones en el mímico (sep. |)',t:'text'}],mim:it=>({kind:'sel2',p:{leg:it.p.leg||'0|I'}})});
sdef('sel_nc',{cat:'man',name:'Selector NC',prefix:'S',terms:['11','12'],box:BOX_C,draw:contact(true,'turn',{latch:true}),colors:C_KNOB,color:'negro',
  params:{leg:'0|I'},pdefs:[{k:'leg',l:'Posiciones en el mímico (sep. |)',t:'text'}],mim:it=>({kind:'sel2',p:{leg:it.p.leg||'0|I'}})});
sdef('key_no',{cat:'man',name:'Llave NA',prefix:'S',terms:['13','14'],box:[-13,-10,17,20],draw:contact(false,'key',{latch:true}),mim:it=>({kind:'key2'})});
sdef('joy_no',{cat:'man',name:'Contacto de joystick NA',prefix:'S',terms:['13','14'],box:BOX_C,draw:contact(false,'man'),mim:it=>({kind:'joy2'})});
[['ps','Presostato','p'],['ts','Termostato','th'],['lv','Flotante / nivel','lvl'],['fs','Flujostato','flow'],['ls','Fin de carrera','lim']].forEach(([k,nm,h])=>{
  sdef(k+'_no',{cat:'aut',name:nm+' NA',prefix:'B',terms:['13','14'],box:[-13,-10,17,20],draw:contact(false,h)});
  sdef(k+'_nc',{cat:'aut',name:nm+' NC',prefix:'B',terms:['11','12'],box:[-13,-10,17,20],draw:contact(true,h)});
});
sdef('ol_nc',{cat:'prot',name:'Contacto de relé térmico NC',prefix:'F',terms:['95','96'],box:[-13,-10,17,20],draw:contact(true,'therm')});
sdef('ol_no',{cat:'prot',name:'Contacto de relé térmico NA',prefix:'F',terms:['97','98'],box:[-13,-10,17,20],draw:contact(false,'therm')});
sdef('ton_no',{cat:'tmp',name:'Contacto temporizado a la conexión NA',prefix:'KT',terms:['17','18'],box:[-8,-10,12,20],draw:contact(false,null,{ton:true})});
sdef('ton_nc',{cat:'tmp',name:'Contacto temporizado a la conexión NC',prefix:'KT',terms:['15','16'],box:[-8,-10,12,20],draw:contact(true,null,{ton:true})});
sdef('tof_no',{cat:'tmp',name:'Contacto temporizado a la desconexión NA',prefix:'KT',terms:['17','18'],box:[-8,-10,12,20],draw:contact(false,null,{tof:true})});
sdef('tof_nc',{cat:'tmp',name:'Contacto temporizado a la desconexión NC',prefix:'KT',terms:['15','16'],box:[-8,-10,12,20],draw:contact(true,null,{tof:true})});

/* ---------- bobinas y receptores ---------- */
const coilBase=()=>sln(0,-10,0,-3)+sln(0,3,0,10)+sR(-5,-3,10,6,'#fff');
sdef('coil',{cat:'coil',name:'Bobina de relé / contactor',prefix:'K',terms:['A1','A2'],box:[-6,-10,12,20],draw:coilBase});
sdef('coil_ton',{cat:'coil',name:'Bobina temporizador a la conexión',prefix:'KT',terms:['A1','A2'],box:[-10,-10,16,20],params:{t:'5 s'},pdefs:[{k:'t',l:'Tiempo',t:'text'}],
  draw:it=>coilBase()+sR(-9.5,-3,4.5,6,'#fff')+sln(-9.5,-3,-5,3)+sln(-9.5,3,-5,-3)+sT(it.p.t||'',0,0,1.9)});
sdef('coil_tof',{cat:'coil',name:'Bobina temporizador a la desconexión',prefix:'KT',terms:['A1','A2'],box:[-10,-10,16,20],params:{t:'5 s'},pdefs:[{k:'t',l:'Tiempo',t:'text'}],
  draw:it=>coilBase()+sR(-9.5,-3,4.5,6,'#000')+sT(it.p.t||'',0,0,1.9)});
sdef('coil_imp',{cat:'coil',name:'Relé de impulso / biestable',prefix:'K',terms:['A1','A2'],box:[-6,-10,12,20],draw:()=>coilBase()+sln(-2.2,-3,-2.2,3)+sln(2.2,-3,2.2,3)});
sdef('valve',{cat:'coil',name:'Electroválvula (solenoide)',prefix:'Y',terms:['A1','A2'],box:[-11,-10,17,20],
  draw:()=>coilBase()+sln(-5,0,-6.5,0)+spth('M-6.5,-2.6 L-10.5,2.6 V-2.6 L-6.5,2.6 Z')});
sdef('motor',{cat:'coil',name:'Motor',prefix:'M',terms:['U','V'],box:[-7,-10,14,20],params:{tp:'3~'},pdefs:[{k:'tp',l:'Tipo',t:'sel',o:[['3~','Trifásico 3~'],['1~','Monofásico 1~'],['=','Corriente continua']]}],
  draw:it=>sln(0,-10,0,-6)+sln(0,6,0,10)+sC(0,0,6,'#fff')+sT('M',0,-1.4,4,{bold:true})+sT(it.p.tp||'',0,2.9,2.4)});
sdef('dev',{cat:'coil',name:'Dispositivo genérico (caja)',prefix:'A',terms:['1','2'],box:[-9,-10,18,20],params:{txt:'PLC'},pdefs:[{k:'txt',l:'Texto',t:'text'}],
  draw:it=>sln(0,-10,0,-5)+sln(0,5,0,10)+sR(-8,-5,16,10,'#fff')+sT(it.p.txt||'',0,0,2.6,{bold:true})});

/* ---------- señalización y medida ---------- */
sdef('lamp',{cat:'sig',name:'Lámpara / ojo de buey',prefix:'H',terms:['X1','X2'],box:[-5,-10,10,20],colors:C_LAMP,color:'blanco',mim:it=>({kind:'pl22'}),
  draw:()=>sln(0,-10,0,-4.2)+sln(0,4.2,0,10)+sC(0,0,4.2,'#fff')+sln(-2.97,-2.97,2.97,2.97)+sln(-2.97,2.97,2.97,-2.97)});
sdef('buzzer',{cat:'sig',name:'Zumbador / sirena',prefix:'H',terms:['X1','X2'],box:[-5,-10,10,20],mim:it=>({kind:'buzzer'}),
  draw:()=>sln(0,-10,0,-2.6)+sln(0,1.6,0,10)+spth('M-4.4,1.6 H4.4 M-4.4,1.6 A4.4,4.4 0 0 1 4.4,1.6','#fff')});
sdef('meter',{cat:'sig',name:'Instrumento de medida',prefix:'P',terms:['',''],box:[-5,-10,10,20],params:{unit:'V'},pdefs:[{k:'unit',l:'Magnitud',t:'sel',o:[['V','Voltímetro V'],['A','Amperímetro A'],['Hz','Frecuencímetro Hz'],['kW','Vatímetro kW'],['cos φ','Cosfímetro'],['h','Horómetro h']]}],
  mim:it=>it.p.unit==='h'?{kind:'horo48'}:{kind:'meter96',p:{unit:it.p.unit}},
  draw:it=>sln(0,-10,0,-4.5)+sln(0,4.5,0,10)+sC(0,0,4.5,'#fff')+sT(it.p.unit||'',0,0,it.p.unit&&it.p.unit.length>2?2:3.2,{bold:true})});

/* ---------- protección y maniobra ---------- */
sdef('fuse',{cat:'prot',name:'Fusible',prefix:'F',terms:['1','2'],box:[-3,-10,6,20],draw:()=>sln(0,-10,0,10)+sR(-1.8,-5,3.6,10)});
sdef('brk',{cat:'prot',name:'Interruptor termomagnético',prefix:'Q',terms:['1','2'],box:[-12,-10,16,20],draw:contact(false,null,{brk:true}),
  extra:true});
sdef('disc',{cat:'prot',name:'Seccionador',prefix:'Q',terms:['1','2'],box:[-5,-10,9,20],draw:contact(false,null,{disc:true})});
sdef('rcd',{cat:'prot',name:'Interruptor diferencial',prefix:'Q',terms:['1','2'],box:[-13,-10,17,20],
  draw:()=>contact(false,null,{brk:true})()+sdsh(-1.64,-6)+sR(-11,-2.4,5,4.8)+sT('IΔ',-8.5,0,1.9)});

/* ---------- potencia y fuentes ---------- */
sdef('trafo',{cat:'pow',name:'Transformador',prefix:'T',terms:['1','2'],box:[-5,-10,10,20],draw:()=>sln(0,-10,0,-8)+sln(0,8,0,10)+sC(0,-3.4,4.6)+sC(0,3.4,4.6)});
sdef('dc',{cat:'pow',name:'Batería / fuente de CC',prefix:'G',terms:['+','−'],box:[-5,-10,10,20],
  draw:()=>sln(0,-10,0,-1.2)+sln(0,1.2,0,10)+sln(-4,-1.2,4,-1.2,0.5)+sln(-2,1.2,2,1.2,0.9)+sT('+',3.6,-3.4,2.6)});
sdef('gen',{cat:'pow',name:'Generador',prefix:'G',terms:['',''],box:[-7,-10,14,20],draw:()=>sln(0,-10,0,-6)+sln(0,6,0,10)+sC(0,0,6,'#fff')+sT('G',0,-1.4,4,{bold:true})+sT('~',0,2.9,2.6)});

/* ---------- conexión ---------- */
sdef('term',{cat:'con',name:'Borne',prefix:'X',pins:[[0,0]],terms:[''],box:[-2,-2,4,4],draw:()=>sC(0,0,1.2,'#fff')});
sdef('gnd',{cat:'con',name:'Tierra de protección (PE)',prefix:'',pins:[[0,-10]],terms:[''],box:[-4,-10,8,13],nolabel:true,
  draw:()=>sln(0,-10,0,-3)+sln(-4,-3,4,-3)+sln(-2.6,-1.5,2.6,-1.5)+sln(-1.2,0,1.2,0)});
sdef('ref',{cat:'con',name:'Referencia / continuación',prefix:'',pins:[[0,0]],terms:[''],box:[0,-3.5,8,7],nolabel:true,params:{l:'A'},pdefs:[{k:'l',l:'Letra / número',t:'text'}],
  draw:it=>sln(0,0,1,0)+sC(4.3,0,3.3,'#fff')+`<g transform="translate(4.3,0) rotate(${-(it.rot||0)})">${sT(it.p.l||'',0,0,3.2,{bold:true})}</g>`});
sdef('txt',{cat:'con',name:'Texto',prefix:'',pins:[],terms:[],box:[0,-3,20,6],nolabel:true,params:{s:'TEXTO',sz:'3.5',b:'si'},pdefs:[{k:'s',l:'Texto',t:'text'},{k:'sz',l:'Altura (mm)',t:'num'},{k:'b',l:'Negrita',t:'sel',o:[['si','Sí'],['no','No']]}],
  draw:it=>txt(it.p.s||'',0,0,{size:+it.p.sz||3.5,bold:it.p.b!=='no',vb:'middle',fill:'#000'})});

/* ===================== estado / utilidades ===================== */
function schDefault(){ return {sheet:'A3',grid:5,showGrid:true,items:[],wires:[],img:null,title:'ESQUEMA FUNCIONAL DE COMANDO'}; }
function SS(){ if(!S.sch) S.sch=schDefault(); return S.sch; }
let ssel=new Set(), stool='select', splace=null, sdraft=null, sdrag=null, smarq=null, sghost=null, sclip=null, shover=null;
const sgetI=id=>SS().items.find(i=>i.id===id), sgetW=id=>SS().wires.find(w=>w.id===id);
const ssnap=(v,e)=>{ const g=(e&&e.altKey)?0.5:SS().grid; return Math.round(v/g)*g; };
const peq=(a,b)=>Math.abs(a[0]-b[0])<0.01&&Math.abs(a[1]-b[1])<0.01;
function sheetWH(){ return SCH_SHEETS[SS().sheet]||SCH_SHEETS.A3; }
function pinW(it,i){ const p=SYM[it.t].pins[i]; const [x,y]=rotPt(p[0],p[1],0,0,it.rot||0); return [Math.round((it.x+x)*100)/100,Math.round((it.y+y)*100)/100]; }
function pinsW(it){ return SYM[it.t].pins.map((p,i)=>pinW(it,i)); }
function itemBox(it){ const b=SYM[it.t].box; let xs=[],ys=[]; [[b[0],b[1]],[b[0]+b[2],b[1]],[b[0]+b[2],b[1]+b[3]],[b[0],b[1]+b[3]]].forEach(([x,y])=>{ const [a,c]=rotPt(x,y,0,0,it.rot||0); xs.push(it.x+a); ys.push(it.y+c); });
  if(it.t==='txt'){ const w=tw(it.p.s||'',{size:+it.p.sz||3.5,bold:it.p.b!=='no'}); return {x:it.x,y:it.y-(+it.p.sz||3.5)*0.6,w:Math.max(w,2),h:(+it.p.sz||3.5)*1.2}; }
  return {x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)}; }
function wireBox(w){ const xs=w.pts.map(p=>p[0]), ys=w.pts.map(p=>p[1]); return {x:Math.min(...xs)-0.6,y:Math.min(...ys)-0.6,w:Math.max(...xs)-Math.min(...xs)+1.2,h:Math.max(...ys)-Math.min(...ys)+1.2}; }
function onSeg(p,a,b){ if(Math.abs(a[0]-b[0])<0.01) return Math.abs(p[0]-a[0])<0.01&&p[1]>Math.min(a[1],b[1])+0.01&&p[1]<Math.max(a[1],b[1])-0.01;
  if(Math.abs(a[1]-b[1])<0.01) return Math.abs(p[1]-a[1])<0.01&&p[0]>Math.min(a[0],b[0])+0.01&&p[0]<Math.max(a[0],b[0])-0.01; return false; }
function cleanWire(w){
  let p=w.pts.filter((q,i)=>i===0||!peq(q,w.pts[i-1]));
  let ch=true; while(ch&&p.length>2){ ch=false; for(let i=1;i<p.length-1;i++){ const a=p[i-1],b=p[i],c=p[i+1];
    if((Math.abs(a[0]-b[0])<0.01&&Math.abs(b[0]-c[0])<0.01)||(Math.abs(a[1]-b[1])<0.01&&Math.abs(b[1]-c[1])<0.01)){ p.splice(i,1); ch=true; break; } } }
  w.pts=p;
}
function schNextTag(prefix){ if(!prefix) return ''; let mx=0; const re=new RegExp('^'+prefix+'(\\d+)$'); SS().items.forEach(i=>{ const m=(i.tag||'').match(re); if(m)mx=Math.max(mx,+m[1]); }); return prefix+(mx+1); }
function makeSym(t,x,y,temp){ const d=SYM[t]; return {id:temp?'tmp':nextId(),t,x,y,rot:0,tag:temp?'':(d.prefix?schNextTag(d.prefix):''),label:'',terms:[...d.terms],color:d.colors?d.color:null,front:!!d.mim,p:deep(d.params)}; }
function junctions(){
  const W=SS().wires, cnt=new Map(), out=[]; const key=p=>p[0].toFixed(2)+','+p[1].toFixed(2);
  W.forEach(w=>[w.pts[0],w.pts[w.pts.length-1]].forEach(p=>cnt.set(key(p),(cnt.get(key(p))||0)+1)));
  const pins=new Set(); SS().items.forEach(it=>pinsW(it).forEach(p=>pins.add(key(p))));
  const seen=new Set();
  W.forEach(w=>[w.pts[0],w.pts[w.pts.length-1]].forEach(p=>{ const k=key(p); if(seen.has(k))return;
    let mid=false; W.forEach(o=>{ for(let i=0;i<o.pts.length-1;i++) if(onSeg(p,o.pts[i],o.pts[i+1])) mid=true; for(let i=1;i<o.pts.length-1;i++) if(peq(p,o.pts[i])&&o!==w) mid=true; });
    const c=cnt.get(k)+(pins.has(k)?1:0);
    if(mid||c>=3){ seen.add(k); out.push(p); } }));
  return out;
}

/* ===================== render ===================== */
function symMarkup(it,o){
  const d=SYM[it.t]; if(!d) return '';
  let s=`<g class="sy" data-id="${it.id}"><g transform="translate(${n(it.x)},${n(it.y)})${it.rot?` rotate(${it.rot})`:''}">`;
  if(o.ui){ const b=d.box; s+=`<rect x="${b[0]-1}" y="${b[1]}" width="${b[2]+2}" height="${b[3]}" fill="transparent"/>`; }
  s+=d.draw(it)+'</g>';
  /* externo al tablero: recuadro de trazo y punto alrededor del símbolo */
  if(it.loc==='campo'&&!d.nolabel){ const b=itemBox(it), hz=(it.rot||0)%180===90, x=b.x-(hz?-2:1.4), y=b.y+(hz?-1.4:2), w=b.w+(hz?-4:2.8), h=b.h+(hz?2.8:-4); s+=`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="0.8" fill="none" stroke="#b8480a" stroke-width="0.3" stroke-dasharray="2.4 0.8 0.5 0.8"/>`+txt('EXT',x+.6,y-.6,{size:1.7,bold:true,fill:'#b8480a'}); }
  if(!d.nolabel){
    const r=((it.rot||0)%360+360)%360, hor=r===90||r===270, b=itemBox(it);
    let tx,ty,anch;
    if(!hor){ tx=r===180?b.x-1.2:it.x+Math.max(4.6,b.x+b.w-it.x+0.8); anch=r===180?'end':'start'; ty=it.y-1.4; }
    else { tx=it.x; anch='middle'; ty= r===90? b.y+b.h+3 : b.y-6.2; }
    if(it.tag) s+=txt(it.tag,tx,ty,{size:2.8,bold:true,anchor:anch,vb:'middle',fill:'#003c8c'});
    if(it.label&&!it.ol) String(it.label).split('\n').forEach((l,i)=>s+=txt(l,tx,ty+3.3+i*3,{size:2.4,anchor:anch,vb:'middle',fill:'#000'}));
    pinsW(it).forEach((p,i)=>{ const t=it.terms&&it.terms[i]; if(!t)return; if(d.vt){ const q=d.pins[i], r0=rotPt(q[0]+1,q[1]+(q[1]<(d.box[1]+d.box[3]/2)?2.6:-2.6),0,0,it.rot||0); s+=txt(t,it.x+r0[0],it.y+r0[1],{size:1.9,vb:'middle',fill:'#333'}); return; } const dx=it.x-p[0], dy=it.y-p[1], L=Math.hypot(dx,dy); if(L<0.01){ s+=txt(t,p[0],p[1]+3.4,{size:1.9,anchor:'middle',vb:'middle',fill:'#333'}); return; }
      const q=[p[0]+dx/L*2.6,p[1]+dy/L*2.6];
      s+= Math.abs(dy)>=Math.abs(dx) ? txt(t,q[0]+1.1,q[1],{size:1.9,vb:'middle',fill:'#333'}) : txt(t,q[0],q[1]-1.3,{size:1.9,anchor:'middle',fill:'#333'}); });
  }
  return s+'</g>';
}
function tbSVG(x,y,title,sheetLbl){
  const P=S.project, w=180, h=28; let s=`<g fill="none" stroke="#000"><rect x="${x}" y="${y}" width="${w}" height="${h}" stroke-width="0.5"/>`;
  s+=sln(x+105,y,x+105,y+h,0.2)+sln(x,y+12,x+105,y+12,0.2)+sln(x,y+20,x+105,y+20,0.2)+sln(x+142,y,x+142,y+h,0.2); for(let i=1;i<4;i++) s+=sln(x+105,y+i*7,x+w,y+i*7,0.2); s+='</g>';
  const lab=(t,xx,yy)=>txt(t,xx,yy,{size:1.6,fill:'#666'}), val=(t,xx,yy,sz,b)=>txt(t||'—',xx,yy,{size:sz||2.6,bold:!!b,fill:'#000'});
  s+=lab('PROYECTO / OBRA',x+1.5,y+2.6)+val(P.name,x+1.5,y+9,4,true)+lab('CLIENTE / BUQUE',x+1.5,y+14.4)+val(P.client,x+1.5,y+18.4)+lab('TABLERO',x+55,y+14.4)+val(P.panel,x+55,y+18.4)+lab('PLANO',x+1.5,y+22.4)+val(title,x+1.5,y+26.4,3,true);
  [['N° PLANO',P.drawing],['REVISIÓN',P.rev],['FECHA',P.date],['ESCALA','—']].forEach(([l,v],i)=>s+=lab(l,x+106.5,y+i*7+2.5)+val(v,x+106.5,y+i*7+6,2.6,true));
  [['DIBUJÓ',P.author],['EMPRESA',P.company],['HOJA',sheetLbl],['NORMA','IEC 60617']].forEach(([l,v],i)=>s+=lab(l,x+143.5,y+i*7+2.5)+val(v,x+143.5,y+i*7+6,2.4));
  return s;
}
function buildSchSVG(o={}){
  RC.defs=new Map(); RC.asPath=!!o.asPath; RC.pfx=o.ui?'s':'y';
  const [W,H]=sheetWH(), sc=SS(); let out='';
  out+=`<rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>`;
  if(o.ui&&sc.img&&sc.img.on!==false) out+=`<image href="${sc.img.src}" x="${n(sc.img.x)}" y="${n(sc.img.y)}" width="${n(sc.img.w)}" height="${n(sc.img.h)}" opacity="${sc.img.op}" preserveAspectRatio="none"/>`;
  if(o.ui&&sc.showGrid){ let g=''; const st=sc.grid*(S.view.scale<2.5?2:1); for(let x=15;x<=W-15;x+=st) g+=`<line x1="${x}" y1="15" x2="${x}" y2="${H-15}"/>`; for(let y=15;y<=H-15;y+=st) g+=`<line x1="15" y1="${y}" x2="${W-15}" y2="${y}"/>`; out+=`<g stroke="#dfe6ee" stroke-width="0.12">${g}</g>`; }
  // marco con zonas
  let fr=`<rect x="10" y="10" width="${W-20}" height="${H-20}" fill="none" stroke="#000" stroke-width="0.5"/><rect x="15" y="15" width="${W-30}" height="${H-30}" fill="none" stroke="#000" stroke-width="0.35"/>`;
  const nc=Math.round((W-30)/50), nr=Math.round((H-30)/50), cw=(W-30)/nc, rh=(H-30)/nr;
  for(let i=0;i<nc;i++){ const x=15+i*cw; if(i) fr+=sln(x,10,x,15,0.25)+sln(x,H-15,x,H-10,0.25); fr+=txt(String(i+1),x+cw/2,12.5,{size:2.4,anchor:'middle',vb:'middle'})+txt(String(i+1),x+cw/2,H-12.5,{size:2.4,anchor:'middle',vb:'middle'}); }
  for(let j=0;j<nr;j++){ const y=15+j*rh; if(j) fr+=sln(10,y,15,y,0.25)+sln(W-15,y,W-10,y,0.25); const L=String.fromCharCode(65+j); fr+=txt(L,12.5,y+rh/2,{size:2.4,anchor:'middle',vb:'middle'})+txt(L,W-12.5,y+rh/2,{size:2.4,anchor:'middle',vb:'middle'}); }
  fr+=tbSVG(W-15-180,H-15-28,sc.title||'ESQUEMA FUNCIONAL','1');
  out+=`<g data-layer="MARCO">${fr}</g>`;
  // cables
  let wr='';
  sc.wires.forEach(w=>{ const pts=w.pts.map(p=>`${n(p[0])},${n(p[1])}`).join(' ');
    wr+=`<g class="wr" data-id="${w.id}"><polyline points="${pts}" fill="none" stroke="#000" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round"/>${o.ui?`<polyline points="${pts}" fill="none" stroke="transparent" stroke-width="2.6"/>`:''}</g>`; });
  junctions().forEach(p=>wr+=`<circle cx="${n(p[0])}" cy="${n(p[1])}" r="0.8" fill="#000"/>`);
  let sy=''; sc.items.forEach(it=>sy+=symMarkup(it,o));
  out+=`<g data-layer="ESQUEMA">${wr}${sy}</g>`;
  if(o.ui) out+=schOverlay();
  const defs=RC.defs.size?`<defs>${[...RC.defs.values()].join('')}</defs>`:''; RC.asPath=false;
  const size=o.ui?`width="${n(W*S.view.scale)}" height="${n(H*S.view.scale)}"`:`width="${W}mm" height="${H}mm"`;
  return {W,H,inner:defs+out,svg:`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" ${size} viewBox="0 0 ${W} ${H}">${defs}${out}</svg>`};
}
function schOverlay(){
  const px=1/S.view.scale; let s='';
  ssel.forEach(id=>{ const it=sgetI(id), w=sgetW(id); const b=it?itemBox(it):w?wireBox(w):null; if(!b)return; const p=1.5*px;
    s+=R(b.x-p,b.y-p,b.w+2*p,b.h+2*p,0,'rgba(54,197,240,0.06)','#1a9bd0',1.3*px,` stroke-dasharray="${n(5*px)} ${n(3*px)}"`); });
  if(sghost){ const g=makeSym(sghost.t,sghost.x,sghost.y,true); s+=`<g opacity="0.5">${symMarkup(g,{})}</g>`; }
  if(sdraft){ const pts=[...sdraft.pts,...(sdraft.prev||[])]; s+=`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#e2600a" stroke-width="${n(Math.max(SW,1.6*px))}" stroke-dasharray="${n(4*px)} ${n(2*px)}"/>`; }
  if(shover) s+=`<circle cx="${shover[0]}" cy="${shover[1]}" r="${n(4*px)}" fill="none" stroke="#e2600a" stroke-width="${n(1.5*px)}"/>`;
  if(smarq){ const x=Math.min(smarq.x0,smarq.x1), y=Math.min(smarq.y0,smarq.y1); s+=R(x,y,Math.abs(smarq.x1-smarq.x0),Math.abs(smarq.y1-smarq.y0),0,'rgba(54,197,240,0.08)','#36c5f0',px); }
  return `<g pointer-events="none">${s}</g>`;
}
function schRender(){
  const r=buildSchSVG({ui:true});
  svg.setAttribute('viewBox',`0 0 ${r.W} ${r.H}`); svg.setAttribute('width',n(r.W*S.view.scale)); svg.setAttribute('height',n(r.H*S.view.scale));
  svg.innerHTML=r.inner;
  $('#st-mimic').textContent=`Esquema ${SS().sheet} ${r.W}×${r.H}`; $('#st-sheet').textContent=`${SS().items.length} símbolos · ${SS().wires.length} cables`;
  $('#st-count').textContent=SS().items.filter(i=>SYM[i.t].mim&&i.front).length+' al frente';
  $('#st-zoom').textContent=Math.round(S.view.scale/PX_PER_MM*100)+'%'; fbZoom.textContent=$('#st-zoom').textContent;
  schLayers(); updUndo(); Plc.panel();
}

/* ===================== biblioteca ===================== */
const schClosed=new Set(['tmp','pow','prot','aut']);
function schThumb(t){
  const it=makeSym(t,0,0,true); RC.defs=new Map(); RC.asPath=false;
  const b=SYM[t].box, p=2.5; const inner=SYM[t].draw(it);
  return `<svg viewBox="${b[0]-p} ${b[1]-p} ${b[2]+2*p} ${b[3]+2*p}" preserveAspectRatio="xMidYMid meet">${inner}</svg>`;
}
function schLibrary(){
  const q=($('#lib-search').value||'').toLowerCase().trim(); let h='';
  SCH_CATS.forEach(([c,cn])=>{ const ks=Object.values(SYM).filter(d=>d.cat===c&&(!q||(d.name+' '+cn).toLowerCase().includes(q))); if(!ks.length)return;
    h+=`<div class="libcat${!q&&schClosed.has(c)?' closed':''}" data-cat="${c}"><div class="lh"><span class="ar">▼</span><b>${cn}</b><span class="cnt">${ks.length}</span></div><div class="lgrid">`;
    ks.forEach(d=>h+=`<div class="libitem std" draggable="true" data-sym="${d.key}" title="${esc(d.name)}">${schThumb(d.key)}<span>${esc(d.name)}</span></div>`);
    h+='</div></div>'; });
  const box=$('#lib'); box.innerHTML=h||'<div class="empty">Sin resultados.</div>';
  box.querySelectorAll('.libcat>.lh').forEach(l=>l.addEventListener('click',()=>{ const c=l.parentElement; c.classList.toggle('closed'); const k=c.dataset.cat; c.classList.contains('closed')?schClosed.add(k):schClosed.delete(k); }));
  box.querySelectorAll('.libitem').forEach(it=>{
    it.addEventListener('dragstart',e=>{ dragPayload={sym:it.dataset.sym}; e.dataTransfer.setData('text/plain',it.dataset.sym); });
    it.addEventListener('dragend',()=>{ dragPayload=null; sghost=null; scheduleRender(); });
    it.addEventListener('click',()=>schSetTool(stool==='place'&&splace===it.dataset.sym?'select':'place',it.dataset.sym));
  });
  $$('.libitem[data-sym]').forEach(x=>x.classList.toggle('active',stool==='place'&&x.dataset.sym===splace));
}
function schSetTool(t,sym){
  if(sdraft&&t!=='wire') finishDraft();
  stool=t; splace=sym||null; if(t!=='place') sghost=null;
  $$('.libitem[data-sym]').forEach(x=>x.classList.toggle('active',t==='place'&&x.dataset.sym===sym));
  $$('[data-stool]').forEach(x=>x.classList.toggle('active',x.dataset.stool===t));
  $('#st-tool').textContent= t==='place'?`Colocando: ${SYM[sym].name} — Esc para terminar`: t==='wire'?'Cable: clic en cada punto, doble clic / Esc para terminar':'';
  svg.style.cursor=t==='select'?'default':'crosshair'; scheduleRender();
}

/* ===================== eventos ===================== */
function placeSym(t,x,y){ const it=makeSym(t,x,y); if(t==='txt'){ it.x=x; } SS().items.push(it); ssel=new Set([it.id]); commit(); render(); schProps(); return it; }
function hitPin(p){ for(const it of SS().items) for(const q of pinsW(it)) if(peq(q,p)) return true; return false; }
function hitWire(p,skip){ for(const w of SS().wires){ if(w===skip)continue; for(let i=0;i<w.pts.length-1;i++) if(onSeg(p,w.pts[i],w.pts[i+1])||peq(p,w.pts[i])||peq(p,w.pts[i+1])) return w; } return null; }
function route(a,b,hfirst){ if(Math.abs(a[0]-b[0])<0.01||Math.abs(a[1]-b[1])<0.01) return [b]; return hfirst?[[b[0],a[1]],b]:[[a[0],b[1]],b]; }
function finishDraft(){
  if(sdraft&&sdraft.pts.length>=2){ const w={id:nextId(),pts:sdraft.pts}; cleanWire(w); if(w.pts.length>=2&&!(w.pts.length===2&&peq(w.pts[0],w.pts[1]))){ SS().wires.push(w); commit(); } }
  sdraft=null; render();
}
function schDown(e){
  if(e.button===1||spaceDown){ startPan(e); return; }
  if(e.button!==0) return;
  const m=clientToMm(e), p=[ssnap(m.x,e),ssnap(m.y,e)];
  if(stool==='place'){ placeSym(splace,p[0],p[1]); return; }
  if(stool==='wire'){
    if(!sdraft){ sdraft={pts:[p]}; render(); return; }
    const last=sdraft.pts[sdraft.pts.length-1]; if(peq(last,p)){ finishDraft(); return; }
    const dx=Math.abs(p[0]-last[0]), dy=Math.abs(p[1]-last[1]);
    route(last,p,dx>=dy).forEach(q=>sdraft.pts.push(q)); sdraft.prev=null;
    if(hitPin(p)||hitWire(p)) finishDraft(); else render();
    return;
  }
  const g=e.target.closest('.sy,.wr');
  if(g){ const id=g.dataset.id;
    if(e.shiftKey||e.ctrlKey){ if(ssel.has(id)){ ssel.delete(id); render(); schProps(); return; } ssel.add(id); } else if(!ssel.has(id)) ssel=new Set([id]);
    const items=[...ssel].map(sgetI).filter(Boolean), wires=[...ssel].map(sgetW).filter(Boolean);
    const links=[];
    items.forEach(it=>pinsW(it).forEach((pw,pi)=>SS().wires.forEach(w=>{ if(ssel.has(w.id))return;
      [0,w.pts.length-1].forEach(ei=>{ if(peq(w.pts[ei],pw)){ if(w.pts.length===2){ const a=w.pts[0],b=w.pts[1],mid=[(a[0]+b[0])/2,(a[1]+b[1])/2]; w.pts=[a,mid,[...mid],b]; }
        links.push({w,ei:ei===0?0:w.pts.length-1,it,pi}); } }); })));
    links.forEach(l=>l.orig=deep(l.w.pts));
    sdrag={start:m,items:items.map(it=>({it,x:it.x,y:it.y})),wires:wires.map(w=>({w,pts:deep(w.pts)})),links,moved:false,ref:items[0]?[items[0].x,items[0].y]:wires[0]?wires[0].pts[0]:[m.x,m.y]};
    svg.setPointerCapture(e.pointerId); render(); schProps(); return;
  }
  if(!(e.shiftKey||e.ctrlKey)) ssel.clear();
  smarq={x0:m.x,y0:m.y,x1:m.x,y1:m.y}; svg.setPointerCapture(e.pointerId); render(); schProps();
}
function schMove(e){
  if(pan){ doPan(e); return; }
  const m=clientToMm(e), p=[ssnap(m.x,e),ssnap(m.y,e)];
  $('#st-cursor').textContent=`X ${fmt(m.x,1)}  Y ${fmt(m.y,1)} mm`;
  if(stool==='place'){ sghost={t:splace,x:p[0],y:p[1]}; scheduleRender(); return; }
  if(stool==='wire'){ shover=(hitPin(p)||hitWire(p))?p:null;
    if(sdraft){ const last=sdraft.pts[sdraft.pts.length-1]; sdraft.prev=route(last,p,Math.abs(p[0]-last[0])>=Math.abs(p[1]-last[1])); } scheduleRender(); return; }
  if(sdrag){
    const dx=ssnap(sdrag.ref[0]+(m.x-sdrag.start.x),e)-sdrag.ref[0], dy=ssnap(sdrag.ref[1]+(m.y-sdrag.start.y),e)-sdrag.ref[1];
    if(!dx&&!dy&&!sdrag.moved) return; sdrag.moved=true;
    sdrag.items.forEach(o=>{ o.it.x=o.x+dx; o.it.y=o.y+dy; });
    sdrag.wires.forEach(o=>{ o.w.pts=o.pts.map(q=>[q[0]+dx,q[1]+dy]); });
    sdrag.links.forEach(l=>{ l.w.pts=deep(l.orig); });
    sdrag.links.forEach(l=>{ const np=pinW(l.it,l.pi), w=l.w, ei=l.ei, nb=ei===0?1:w.pts.length-2, old=l.orig[ei];
      if(nb>=0&&nb<w.pts.length&&nb!==ei){ const q=w.pts[nb]; if(Math.abs(q[0]-old[0])<0.01) q[0]=np[0]; else if(Math.abs(q[1]-old[1])<0.01) q[1]=np[1]; }
      w.pts[ei]=np; });
    scheduleRender(); return;
  }
  if(smarq){ smarq.x1=m.x; smarq.y1=m.y; scheduleRender(); }
}
function schUp(e){
  if(pan){ pan=null; return; }
  if(sdrag){ if(sdrag.moved){ SS().wires.forEach(cleanWire); commit(); } sdrag=null; render(); schProps(); }
  if(smarq){ const x=Math.min(smarq.x0,smarq.x1), y=Math.min(smarq.y0,smarq.y1), w=Math.abs(smarq.x1-smarq.x0), h=Math.abs(smarq.y1-smarq.y0);
    if(w>0.5||h>0.5){ const bx={x,y,w,h}; SS().items.forEach(i=>{ if(boxOverlap(bx,itemBox(i))) ssel.add(i.id); }); SS().wires.forEach(wr=>{ if(boxOverlap(bx,wireBox(wr))) ssel.add(wr.id); }); }
    smarq=null; render(); schProps(); }
}
function schKey(e){
  const k=e.key.toLowerCase(), ctrl=e.ctrlKey||e.metaKey;
  if(ctrl&&k==='c'){ sclip={items:[...ssel].map(sgetI).filter(Boolean).map(deep),wires:[...ssel].map(sgetW).filter(Boolean).map(deep)}; toast('Copiado'); return true; }
  if(ctrl&&(k==='v'||k==='d')){ e.preventDefault(); const src=k==='d'?{items:[...ssel].map(sgetI).filter(Boolean).map(deep),wires:[...ssel].map(sgetW).filter(Boolean).map(deep)}:sclip; if(!src)return true;
    const off=SS().grid*2, ids=[]; src.items.forEach(o=>{ const c=deep(o); c.id=nextId(); c.x+=off; c.y+=off; const d=SYM[c.t]; if(d.prefix&&d.cat!=='ct'&&d.cat!=='tmp') c.tag=schNextTag(d.prefix); SS().items.push(c); ids.push(c.id); });
    src.wires.forEach(o=>{ const c=deep(o); c.id=nextId(); c.pts=c.pts.map(p=>[p[0]+off,p[1]+off]); SS().wires.push(c); ids.push(c.id); });
    ssel=new Set(ids); commit(); render(); schProps(); return true; }
  if(ctrl&&k==='a'){ e.preventDefault(); ssel=new Set([...SS().items.map(i=>i.id),...SS().wires.map(w=>w.id)]); render(); schProps(); return true; }
  if(ctrl) return false;
  if(e.key==='Delete'||e.key==='Backspace'){ schDelete(); return true; }
  if(e.key==='Escape'){ if(sdraft) finishDraft(); else if(stool!=='select') schSetTool('select'); else { ssel.clear(); render(); schProps(); } return true; }
  if(e.key==='Enter'&&sdraft){ finishDraft(); return true; }
  if(e.key.startsWith('Arrow')&&ssel.size){ e.preventDefault(); const g=SS().grid*(e.shiftKey?2:1); const dx=e.key==='ArrowLeft'?-g:e.key==='ArrowRight'?g:0, dy=e.key==='ArrowUp'?-g:e.key==='ArrowDown'?g:0;
    ssel.forEach(id=>{ const it=sgetI(id); if(it){ it.x+=dx; it.y+=dy; } const w=sgetW(id); if(w) w.pts=w.pts.map(p=>[p[0]+dx,p[1]+dy]); }); commit(); render(); return true; }
  if(k==='w'){ schSetTool('wire'); return true; }
  if(k==='v'){ schSetTool('select'); return true; }
  if(k==='t'){ schSetTool('place','txt'); return true; }
  if(k==='r'&&ssel.size){ schRotate(90); return true; }
  if(k==='f'){ zoomFit(); return true; }
  return false;
}
function schDelete(){ if(!ssel.size)return; SS().items=SS().items.filter(i=>!ssel.has(i.id)); SS().wires=SS().wires.filter(w=>!ssel.has(w.id)); ssel.clear(); commit(); render(); schProps(); }
function schRotate(a){ ssel.forEach(id=>{ const it=sgetI(id); if(it) it.rot=((it.rot||0)+a)%360; }); commit(); render(); schProps(); }

/* ===================== capas / propiedades ===================== */
function schLayers(){
  const box=$('#layers'), L=SS().items.filter(i=>!SYM[i.t].nolabel); $('#layer-count').textContent=L.length;
  if(!L.length){ box.innerHTML='<div class="empty">Esquema vacío.<br>Arrastrá símbolos desde la biblioteca o cargá el ejemplo.</div>'; return; }
  box.innerHTML=L.slice().sort((a,b)=>String(a.tag).localeCompare(String(b.tag),'es',{numeric:true})).map(i=>`<div class="layer ${ssel.has(i.id)?'sel':''}" data-id="${i.id}"><span class="dot" style="background:${i.color?COLORS[i.color]:'#556'}"></span><span class="tg">${esc(i.tag||'')}</span><span class="nm">${esc((i.label?i.label.replace(/\n/g,' ')+' · ':'')+SYM[i.t].name)}</span><span class="x" data-del="${i.id}">✕</span></div>`).join('');
  box.querySelectorAll('.layer').forEach(l=>l.addEventListener('click',e=>{ if(e.target.dataset.del){ ssel=new Set([e.target.dataset.del]); schDelete(); return; } ssel=new Set([l.dataset.id]); render(); schProps(); }));
}
function schProps(){
  const box=$('#props'); const ids=[...ssel];
  if(!ids.length){ box.innerHTML=`<div class="empty">Nada seleccionado.</div><div class="infobox"><b>Esquema</b><br><kbd>W</kbd> cable · <kbd>V</kbd> seleccionar · <kbd>T</kbd> texto · <kbd>R</kbd> rotar<br>Los cables se dibujan ortogonales; terminan solos al llegar a un borne u otro cable. Al mover un símbolo, los cables lo siguen.<br>Misma designación = mismo aparato (la bobina K1 y sus contactos K1).</div>`; return; }
  if(ids.length>1){ box.innerHTML=`<div class="infobox"><b>${ids.length} elementos</b></div>${ids.some(sgetI)?Reemplazar.boton+F('Dónde están',`<select id="sp-loc">${Cam.ops([['x','Elegir…'],['','Automático'],...Object.entries(Interior.LOCS)],'x')}</select>`):''}<div class="row" style="gap:6px;margin-top:10px"><button class="btn sm" id="sp-rot">Rotar 90°</button><button class="btn sm danger" id="sp-del">Eliminar</button></div>`; $('#sp-rot').onclick=()=>schRotate(90); $('#sp-del').onclick=schDelete; if($('#sp-loc')) $('#sp-loc').onchange=e=>{ if(e.target.value==='x') return; Interior.ubicar(ids.map(sgetI).filter(Boolean),e.target.value); commit(); render(); schProps(); }; return; }
  const w=sgetW(ids[0]);
  if(w){ box.innerHTML=`<div class="infobox"><b>Cable</b> · ${w.pts.length} puntos</div><button class="btn sm danger" id="sp-del" style="width:100%;justify-content:center;margin-top:10px">Eliminar cable</button>`; $('#sp-del').onclick=schDelete; return; }
  const it=sgetI(ids[0]), d=SYM[it.t]; let h=`<div class="ptitle"><svg viewBox="${d.box[0]-2} ${d.box[1]-2} ${d.box[2]+4} ${d.box[3]+4}" style="background:#fff">${d.draw(it)}</svg><div><b>${esc(d.name)}</b><small>IEC 60617${d.mim?' · va al frente del tablero':''}</small></div></div>${it.t==='txt'?'':Reemplazar.boton}`;
  if(!d.nolabel){
    h+=F('Designación',`<input type="text" data-sp="tag" value="${esc(it.tag)}" style="width:90px">`);
    h+=`<div class="sub">Función / leyenda</div><textarea data-sp="label" rows="2" placeholder="Ej.: MARCHA BOMBA 1">${esc(it.label)}</textarea>`;
    if(it.terms&&it.terms.length) h+=F('Bornes',`<div class="two" style="flex:0 0 auto">${it.terms.map((t,i)=>`<input type="text" data-term="${i}" value="${esc(t)}" style="width:50px">`).join('')}</div>`);
  }
  if(Plc.eq(it)&&Plc.es(it.t)) h+=`<div class="infobox"><b>${esc(Plc.nom(Plc.eq(it)))}</b><br>${esc(Plc.eq(it).r)}</div>`;
  d.pdefs.forEach(pd=>{ const v=it.p[pd.k]??''; h+= pd.t==='sel'?F(pd.l,`<select data-spp="${pd.k}">${pd.o.map(([a,b])=>`<option value="${esc(a)}"${String(v)===String(a)?' selected':''}>${esc(b)}</option>`).join('')}</select>`):F(pd.l,`<input type="text" data-spp="${pd.k}" value="${esc(v)}">`); });
  if(d.colors) h+=`<div class="row"><label>Color (mímico)</label><div class="swatches">${d.colors.map(k=>`<span class="sw${it.color===k?' on':''}" data-scol="${k}" title="${COLOR_NAME[k]}" style="background:${COLORS[k]}"></span>`).join('')}</div></div>`;
  if(!d.nolabel&&it.t!=='term'){ const z=Interior.lugar(it,true); h+=F('Dónde está',`<select data-loc>${Cam.ops([['','Automático'+(z?': '+Interior.LOCS[z].toLowerCase():'')],...Object.entries(Interior.LOCS)],it.loc||(d.mim&&it.front===false?'campo':''))}</select>`)+(Interior.lugar(it)==='campo'?'<p class="hint" style="margin-top:0">Externo: se conecta por la bornera de campo.</p>':''); }
  h+=F('Rotación',`<div class="seg" style="width:170px">${[0,90,180,270].map(a=>`<button data-srot="${a}" class="${(it.rot||0)===a?'on':''}">${a}°</button>`).join('')}</div>`);
  if(it.tag&&!d.nolabel){ const same=SS().items.filter(o=>o!==it&&o.tag===it.tag);
    if(same.length) h+=`<div class="sub">Referencias cruzadas (${esc(it.tag)})</div><div class="infobox">${same.map(o=>`${esc(SYM[o.t].name)} ${o.terms&&o.terms.filter(Boolean).length?'('+o.terms.filter(Boolean).join('-')+')':''} — zona ${zoneOf_(o)}`).join('<br>')}</div>`; }
  h+=`<button class="btn sm danger" id="sp-del" style="width:100%;justify-content:center;margin-top:12px">Eliminar</button>`;
  box.innerHTML=h;
  box.querySelectorAll('[data-sp]').forEach(i=>i.addEventListener(i.type==='checkbox'?'change':'input',()=>{ it[i.dataset.sp]=i.type==='checkbox'?i.checked:i.value; render(); commit(); }));
  box.querySelectorAll('[data-term]').forEach(i=>i.addEventListener('input',()=>{ it.terms[+i.dataset.term]=i.value; render(); commit(); }));
  box.querySelectorAll('[data-spp]').forEach(i=>i.addEventListener(i.tagName==='SELECT'?'change':'input',()=>{ it.p[i.dataset.spp]=i.value; render(); commit(); }));
  box.querySelectorAll('[data-scol]').forEach(s=>s.addEventListener('click',()=>{ it.color=s.dataset.scol; commit(); render(); schProps(); }));
  box.querySelectorAll('[data-srot]').forEach(b=>b.addEventListener('click',()=>{ it.rot=+b.dataset.srot; commit(); render(); schProps(); }));
  const lo=box.querySelector('[data-loc]'); if(lo) lo.addEventListener('change',()=>{ Interior.ubicar([it],lo.value); commit(); render(); schProps(); });
  $('#sp-del').onclick=schDelete;
}
function zoneOf_(it){ const [W,H]=sheetWH(); const nc=Math.round((W-30)/50), nr=Math.round((H-30)/50); const c=Math.min(nc,Math.max(1,Math.floor((it.x-15)/((W-30)/nc))+1)), r=Math.min(nr-1,Math.max(0,Math.floor((it.y-15)/((H-30)/nr)))); return String.fromCharCode(65+r)+c; }

/* ===================== esquema → mímico ===================== */
function schToMimic(){
  const groups=new Map();
  SS().items.forEach(it=>{ const d=SYM[it.t]; if(!d.mim||!it.front) return; const key=it.tag||it.id; if(!groups.has(key)) groups.set(key,{it,map:d.mim(it),label:it.label}); else if(!groups.get(key).label&&it.label) groups.get(key).label=it.label; });
  // la designación compartida (p.ej. parada de emergencia NC + NA) genera un solo componente
  const list=[...groups.values()].sort((a,b)=>String(a.it.tag).localeCompare(String(b.it.tag),'es',{numeric:true}));
  if(!list.length){ alert('El esquema no tiene símbolos de frente de tablero (pulsadores, selectores, pilotos, emergencias, instrumentos).'); return; }
  const existing=new Set(S.elements.filter(e=>e.type==='comp').map(e=>e.tag));
  const todo=list.filter(g=>!existing.has(g.it.tag));
  if(!todo.length){ toast('El mímico ya tiene todos los componentes del esquema (por designación).'); return; }
  const rows={inst:[],lamp:[],op:[],em:[],hmi:[]};
  todo.forEach(g=>{ const c=LIB[g.map.kind].cat; (c==='inst'?rows.inst:c==='lamp'?rows.lamp:c==='em'?rows.em:c==='hmi'?rows.hmi:rows.op).push(g); });
  const empty=!S.elements.length; const mg=30;
  let y0= empty? mg : Math.max(...S.elements.map(e=>{ const b=elBBox(e); return b.y+b.h; }))+20;
  const placed=[]; let maxW=0;
  const doRow=(arr,pitch,hRow)=>{ if(!arr.length)return; let x=mg+pitch/2; const yc=y0+hRow/2;
    arr.forEach(g=>{ const el=makeComp(g.map.kind,x,yc,g.map.p||null); if(g.it.color&&LIB[g.map.kind].colors&&LIB[g.map.kind].colors.includes(g.it.color)) el.color=g.it.color;
      el.tag=g.it.tag||el.tag; el.label.text=(g.label||'').toUpperCase()||defaultLabel(el.kind,el.color,el.p); S.elements.push(el); placed.push(el); x+=pitch; });
    maxW=Math.max(maxW,x-pitch/2+mg); y0+=hRow; };
  rows.hmi.forEach(g=>{ const b=call(LIB[g.map.kind].body); doRow([g],b.w+30,b.h+30); });
  doRow(rows.inst,110,125); doRow(rows.lamp,45,55);
  const opRow=[...rows.op,...rows.em]; doRow(opRow,rows.em.length?55:45,rows.em.length?85:65);
  if(empty){ S.mimic.w=Math.max(200,Math.ceil(maxW/10)*10); S.mimic.h=Math.ceil((y0+mg-10)/10)*10; }
  else { S.mimic.w=Math.max(S.mimic.w,Math.ceil(maxW/10)*10); S.mimic.h=Math.max(S.mimic.h,Math.ceil((y0+20)/10)*10); }
  syncControls(); setModule('mimic'); setMode('layout'); sel=new Set(placed.map(e=>e.id)); commit(); render(); renderProps(); zoomFit();
  toast(`Mímico generado: ${placed.length} componentes${todo.length<list.length?` (${list.length-todo.length} ya existían)`:''}. Acomodalos y ajustá colores.`,5000);
}

/* ===================== calco (foto de fondo) ===================== */
function schLoadImage(file){
  const r=new FileReader(); r.onload=()=>{ const img=new Image(); img.onload=()=>{
    const mx=1800, k=Math.min(1,mx/Math.max(img.width,img.height)); const c=document.createElement('canvas'); c.width=Math.round(img.width*k); c.height=Math.round(img.height*k);
    c.getContext('2d').drawImage(img,0,0,c.width,c.height); const src=c.toDataURL('image/jpeg',0.72);
    const [W,H]=sheetWH(); const aw=W-30, ah=H-30; const s=Math.min(aw/c.width,ah/c.height);
    SS().img={src,x:15,y:15,w:c.width*s,h:c.height*s,op:0.4,on:true}; schSyncControls(); commit(); render(); toast('Foto cargada como calco. Dibujá encima y después ocultala.'); };
    img.src=r.result; }; r.readAsDataURL(file);
}

/* ===================== ejemplo (foto del usuario: comando de molinete) ===================== */
function schExample(){
  const sc=SS(); sc.items=[]; sc.wires=[]; sc.sheet='A3'; sc.title='ESQUEMA FUNCIONAL — COMANDO DE MOLINETE';
  const A=(t,x,y,rot,tag,label,o)=>{ const it=makeSym(t,x,y); it.rot=rot||0; it.tag=tag; it.label=label||''; Object.assign(it,o||{}); sc.items.push(it); return it; };
  const Wr=(...pts)=>sc.wires.push({id:nextId(),pts});
  A('txt',22,46,0,'','',{p:{s:'+',sz:'5',b:'si'}}); A('txt',22,154,0,'','',{p:{s:'−',sz:'5',b:'si'}});
  A('term',30,50,0,'X1','',{terms:['1']}); A('term',30,150,0,'X1','',{terms:['2']});
  // rama F/V (antes del ON/OFF)
  A('no',50,75,0,'F/V','',{}); A('coil',50,120,0,'K1','F/V');
  Wr([50,50],[50,65]); Wr([50,85],[50,110]); Wr([50,130],[50,150]);
  // ON/OFF y emergencia en la línea
  A('sel_no',80,50,270,'S1','ON/OFF',{p:{leg:'OFF|ON'},terms:['13','14']});
  A('estop',155,50,270,'S0','EMG STOP');
  A('lamp',105,100,0,'H1','ON',{color:'blanco'}); Wr([105,50],[105,90]); Wr([105,110],[105,150]);
  A('mush_no',130,75,0,'S0','EMG STOP'); A('lamp',130,115,0,'H2','EMG STOP',{color:'rojo'});
  Wr([130,50],[130,65]); Wr([130,85],[130,105]); Wr([130,125],[130,150]);
  // VIRA / LASCA / FRENA
  [[185,'QR','S2','VIRA','K2','verde'],[220,'LR','S3','LASCA','K3','verde'],[255,'LR','S4','FRENA','K4','rojo']].forEach(([x,ct,s,lb,k,col])=>{
    A('nc',x,70,0,ct,''); A('pb_no',x,95,0,s,lb,{color:col}); A('coil',x,125,0,k,lb);
    Wr([x,50],[x,60]); Wr([x,80],[x,85]); Wr([x,105],[x,115]); Wr([x,135],[x,150]); });
  // LIBERA con autorretención
  A('no',290,85,0,'LR','autorret.'); A('pb_no',310,85,0,'S5','LIBERA',{color:'azul'}); A('coil',300,125,0,'K5','LIBERA');
  Wr([300,50],[300,65]); Wr([290,65],[310,65]); Wr([290,65],[290,75]); Wr([310,65],[310,75]); Wr([290,95],[310,95]); Wr([300,95],[300,115]); Wr([300,135],[300,150]);
  // barras
  Wr([30,50],[70,50]); Wr([90,50],[145,50]); Wr([165,50],[340,50]); Wr([30,150],[340,150]);
  A('ref',340,50,0,'','',{p:{l:'A'}}); A('ref',340,150,0,'','',{p:{l:'B'}});
  // segunda sección (A–B): señalización de freno
  A('ref',30,185,180,'','',{p:{l:'A'}}); A('ref',30,245,180,'','',{p:{l:'B'}});
  Wr([30,185],[140,185]); Wr([30,245],[140,245]);
  [[60,'P1','','H3','FRENO ACT.','rojo'],[100,'P2','','H4','FRENO LIBERADO','verde'],[140,'QR','','H5','QUICK RELEASE','ambar']].forEach(([x,ct,cl,h,lb,col])=>{
    A('no',x,200,0,ct,cl); A('lamp',x,225,0,h,lb,{color:col}); Wr([x,185],[x,190]); Wr([x,210],[x,215]); Wr([x,235],[x,245]); });
  A('txt',165,200,0,'','',{p:{s:'Interpretado de la foto: verificar contactos QR / LR / P1 / P2',sz:'2.6',b:'no'}});
  ssel.clear(); commit(); render(); schProps(); zoomFit(); toast('Ejemplo cargado desde tu foto (verificá las interpretaciones marcadas)',5000);
}

/* ===================== exportación ===================== */
function schRows(){ return SS().items.filter(i=>!SYM[i.t].nolabel&&i.t!=='term').slice().sort((a,b)=>String(a.tag).localeCompare(String(b.tag),'es',{numeric:true})).map(i=>({tag:i.tag,sym:Plc.eq(i)&&Plc.es(i.t)?Plc.nom(Plc.eq(i)):SYM[i.t].name,label:String(i.label||'').replace(/\n/g,' '),terms:(i.terms||[]).filter(Boolean).join('-'),zona:zoneOf_(i),front:SYM[i.t].mim&&i.front?'Sí':''})); }
async function schPDF(){
  busy(true,'Generando PDF…');
  try{
    await new Promise(r=>setTimeout(r,30));
    const {jsPDF}=window.jspdf; const [W,H]=sheetWH();
    const doc=new jsPDF({unit:'mm',format:[W,H],orientation:'l',compress:true}); regFonts(doc);
    await placeSVG(doc,buildSchSVG({asPath:true}).svg,0,0,W,H);
    doc.addPage([210,297],'p'); let y=18; const M=12;
    doc.setFont('LS','bold'); doc.setFontSize(12); doc.text('LISTA DE COMPONENTES Y REFERENCIAS CRUZADAS',M,y); y+=4;
    doc.setFont('LS','normal'); doc.setFontSize(8); doc.setTextColor(90); doc.text(`${S.project.name||''} — ${SS().title||''} — Plano ${S.project.drawing||''} rev ${S.project.rev||''}`,M,y+3); y+=9; doc.setTextColor(0);
    const cols=[['Desig.',18],['Símbolo',62],['Función',52],['Bornes',22],['Zona',14],['Frente',14]];
    const head=()=>{ doc.setFillColor(235,238,242); doc.rect(M,y-3.6,186,5.2,'F'); doc.setFont('LS','bold'); doc.setFontSize(7.5); let x=M+1; cols.forEach(([t,w])=>{ doc.text(t,x,y); x+=w; }); y+=4.6; };
    head();
    schRows().forEach((r,i)=>{ if(y>280){ doc.addPage([210,297],'p'); y=18; head(); } if(i%2){ doc.setFillColor(248,249,250); doc.rect(M,y-3.4,186,4.6,'F'); }
      doc.setFont('LS','normal'); doc.setFontSize(7.5); let x=M+1; [r.tag,r.sym,r.label,r.terms,r.zona,r.front].forEach((v,j)=>{ doc.text(doc.splitTextToSize(String(v||''),cols[j][1]-2)[0]||'',x,y); x+=cols[j][1]; }); y+=4.6; });
    doc.save(fileBase()+'_esquema.pdf'); toast('PDF del esquema generado');
  }catch(err){ console.error(err); alert('Error al generar el PDF:\n'+err.message); } finally{ busy(false); }
}
function schExportModal(){
  openModal('Exportar esquema',`<div class="banner info">Hoja ${SS().sheet} a escala 1:1, texto convertido a curvas. El DXF lleva las capas ESQUEMA y MARCO.</div>`,
    [{label:'Cancelar'},{label:'SVG',fn:()=>download(fileBase()+'_esquema.svg',buildSchSVG({asPath:true}).svg,'image/svg+xml')},
     {label:'DXF',cls:'primary',fn:()=>{ const [W,H]=sheetWH(); download(fileBase()+'_esquema.dxf',svgToDXF(buildSchSVG({asPath:true}).svg,H,{ESQUEMA:{aci:7},MARCO:{aci:8}},[W,H]),'application/dxf'); }}]);
}
function schCSV(){
  const q=v=>`"${String(v??'').replace(/"/g,'""')}"`; let s='﻿'+['Designación','Símbolo','Función','Bornes','Zona','Frente de tablero'].map(q).join(';')+'\n';
  schRows().forEach(r=>s+=[r.tag,r.sym,r.label,r.terms,r.zona,r.front].map(q).join(';')+'\n');
  download(fileBase()+'_esquema_componentes.csv',s,'text/csv;charset=utf-8');
}

/* ===================== módulo / controles ===================== */
function setModule(m){
  S.view.module=m; document.body.classList.toggle('mod-sch',m==='sch'); document.body.classList.toggle('mod-int',m==='int'); Interior.limpiar();
  $$('#modules button').forEach(b=>b.classList.toggle('on',b.dataset.mod===m));
  $('#btn-laser').textContent=m==='sch'?'DXF / SVG':m==='int'?'DXF del interior':'Láser / CNC';
  ghost=null; sghost=null; renderLibrary(); if(m==='sch'){ schSyncControls(); schSetTool('select'); } else setTool('select'); Interior.sincro(); render(); renderProps(); requestAnimationFrame(zoomFit); persist();
}
function schSyncControls(){ const sc=SS(); $('#sch-sheet').value=sc.sheet; $('#sch-grid').value=String(sc.grid); $('#sch-showgrid').checked=sc.showGrid; $('#sch-title').value=sc.title||'';
  $('#sch-img-ctl').style.display=sc.img?'block':'none'; if(sc.img){ $('#sch-img-on').checked=sc.img.on!==false; $('#sch-img-op').value=sc.img.op; $('#sch-img-sc').value=Math.round(sc.img.w/(sheetWH()[0]-30)*100); } }
$$('#modules button').forEach(b=>b.addEventListener('click',()=>setModule(b.dataset.mod)));
$('#sch-sheet').addEventListener('change',e=>{ SS().sheet=e.target.value; commit(); render(); zoomFit(); });
$('#sch-grid').addEventListener('change',e=>{ SS().grid=+e.target.value; commit(); render(); });
$('#sch-showgrid').addEventListener('change',e=>{ SS().showGrid=e.target.checked; commit(); render(); });
$('#sch-title').addEventListener('input',e=>{ SS().title=e.target.value; commit(); render(); });
$('#sch-img-btn').addEventListener('click',()=>$('#sch-img-file').click());
$('#sch-img-file').addEventListener('change',e=>{ const f=e.target.files[0]; if(f) schLoadImage(f); e.target.value=''; });
$('#sch-img-on').addEventListener('change',e=>{ SS().img.on=e.target.checked; render(); commit(); });
$('#sch-img-op').addEventListener('input',e=>{ SS().img.op=+e.target.value; render(); });
$('#sch-img-sc').addEventListener('input',e=>{ const im=SS().img; const k=(+e.target.value/100)*(sheetWH()[0]-30)/im.w; im.w*=k; im.h*=k; render(); });
$('#sch-img-del').addEventListener('click',()=>{ SS().img=null; schSyncControls(); commit(); render(); });
$('#sch-example').addEventListener('click',()=>{ if((SS().items.length||SS().wires.length)&&!confirm('¿Reemplazar el esquema actual por el ejemplo?'))return; schExample(); });
$('#sch-clear').addEventListener('click',()=>{ if(!confirm('¿Borrar todo el esquema?'))return; SS().items=[]; SS().wires=[]; ssel.clear(); commit(); render(); schProps(); });
$('#sch-tomimic').addEventListener('click',schToMimic);
$$('[data-stool]').forEach(b=>b.addEventListener('click',()=>schSetTool(b.dataset.stool==='text'?'place':b.dataset.stool,b.dataset.stool==='text'?'txt':null)));

