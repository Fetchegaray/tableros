/* ===== core.js ===== */
"use strict";
/* =====================================================================
   MÍMICO·LAB  —  núcleo: utilidades, fuentes, texto, colores, estado
   ===================================================================== */
const MM_PER_PT = 0.352777778;
const PX_PER_MM = 96/25.4;
const SHEETS = { A4:[210,297], A3:[297,420], A2:[420,594], A1:[594,841], A0:[841,1189], oficio:[216,330], carta:[216,279] };
const $  = s=>document.querySelector(s);
const $$ = s=>[...document.querySelectorAll(s)];
const n  = v=>Math.round(v*1000)/1000;                 // número compacto para SVG
function fmt(v,dec=2){ const r=Math.round(v*Math.pow(10,dec))/Math.pow(10,dec); return String(r).replace('.',','); }
function esc(s){ return String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function clampNum(v,min,max){ v=parseFloat(v); if(isNaN(v))v=min; if(min!=null)v=Math.max(min,v); if(max!=null)v=Math.min(max,v); return v; }
const deep = o=>JSON.parse(JSON.stringify(o));

/* ---------------- Fuentes embebidas (Liberation Sans, licencia OFL) ---------------- */
const FONTS={};
function b64buf(b){ const bin=atob(b); const u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i); return u.buffer; }
function initFonts(){ for(const k in FONT_B64) FONTS[k]=opentype.parse(b64buf(FONT_B64[k])); }
function fontOf(fam,bold){ return FONTS[(fam==='narrow'?'narrow':'sans')+(bold?'B':'')]; }
const CSSFAM={ sans:'MLSans', narrow:'MLNarrow' };
function tw(str,o){ return fontOf(o.fam,o.bold).getAdvanceWidth(String(str??''),o.size); }

/* Contexto de render: asPath=true convierte TODO el texto a curvas (PDF / láser) */
const RC={ asPath:false, defs:new Map(), pfx:'x' };

function txt(str,x,y,o){
  str=String(str??''); if(!str) return '';
  const size=o.size, f=fontOf(o.fam,o.bold);
  const w=f.getAdvanceWidth(str,size);
  let x0=x; if(o.anchor==='middle')x0=x-w/2; else if(o.anchor==='end')x0=x-w;
  let yb=y; if(o.vb==='middle')yb=y+size*0.36; else if(o.vb==='top')yb=y+size*0.78;
  const sk=o.italic?` transform="translate(${n(x0)},${n(yb)}) skewX(-12) translate(${n(-x0)},${n(-yb)})"`:'';
  const fill=o.fill||'#000';
  if(RC.asPath){
    const d=f.getPath(str,x0,yb,size).toPathData(3);
    if(!d) return '';
    return o.laser ? `<path d="${d}" fill="#000000" stroke="none"${sk}/>` : `<path d="${d}" fill="${fill}"${sk}/>`;
  }
  return `<text x="${n(x0)}" y="${n(yb)}" font-family="${CSSFAM[o.fam==='narrow'?'narrow':'sans']}" font-size="${n(size)}" font-weight="${o.bold?700:400}" fill="${fill}" xml:space="preserve"${sk}>${esc(str)}</text>`;
}
/* Texto sobre arco (centro 0,0). top: lee en sentido horario arriba; bottom: lee izq→der abajo */
function arcTxt(str,r,o){
  const f=fontOf(o.fam,o.bold), size=o.size, chars=[...String(str||'')];
  const ws=chars.map(c=>f.getAdvanceWidth(c,size)); const tot=ws.reduce((a,b)=>a+b,0);
  let cum=0, out='';
  chars.forEach((ch,i)=>{
    const mid=cum+ws[i]/2; cum+=ws[i];
    if(!o.bottom){
      const a=(o.center||0)+(mid-tot/2)/r*180/Math.PI, rad=a*Math.PI/180;
      out+=`<g transform="translate(${n(r*Math.sin(rad))},${n(-r*Math.cos(rad))}) rotate(${n(a)})">${txt(ch,0,0,{...o,anchor:'middle'})}</g>`;
    } else {
      const a=180+(o.center||0)-(mid-tot/2)/r*180/Math.PI, rad=a*Math.PI/180;
      out+=`<g transform="translate(${n(r*Math.sin(rad))},${n(-r*Math.cos(rad))}) rotate(${n(a-180)})">${txt(ch,0,0,{...o,anchor:'middle',vb:'top'})}</g>`;
    }
  });
  return out;
}

/* ---------------- Colores ---------------- */
function hex2rgb(h){ let c=String(h||'#000').replace('#',''); if(c.length===3)c=c.split('').map(x=>x+x).join(''); return [parseInt(c.substr(0,2),16)||0,parseInt(c.substr(2,2),16)||0,parseInt(c.substr(4,2),16)||0]; }
function rgb2hex(r,g,b){ return '#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join(''); }
function shade(hex,amt){ const [r,g,b]=hex2rgb(hex); const t=amt>0?255:0, p=Math.abs(amt); return rgb2hex(r+(t-r)*p,g+(t-g)*p,b+(t-b)*p); }
function luminance(hex){ const f=x=>{x/=255;return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4);}; const [r,g,b]=hex2rgb(hex); return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b); }
function contrastInk(bg){ return luminance(bg)>0.42 ? '#1b1b1b' : '#f2f2f2'; }
const COLORS={ rojo:'#d42a20', verde:'#1f9a3a', amarillo:'#f2c200', ambar:'#f08a00', azul:'#1f5fbf', blanco:'#f2f2ee', negro:'#222222', gris:'#8a8f96', naranja:'#ef6c00' };
const COLOR_NAME={ rojo:'Rojo', verde:'Verde', amarillo:'Amarillo', ambar:'Ámbar', azul:'Azul', blanco:'Blanco', negro:'Negro', gris:'Gris', naranja:'Naranja' };

/* Degradés (se registran en RC.defs y se vuelcan al <defs> del SVG) */
function G(type,hex){
  hex=hex||'#888888';
  const id=RC.pfx+'_'+type+'_'+hex.replace('#','');
  if(!RC.defs.has(id)) RC.defs.set(id,gradDef(type,id,hex));
  return `url(#${id})`;
}
function gradDef(type,id,c){
  if(type==='dome')  return `<radialGradient id="${id}" cx="0.5" cy="0.5" r="0.5" fx="0.36" fy="0.3"><stop offset="0" stop-color="${shade(c,0.5)}"/><stop offset="0.5" stop-color="${c}"/><stop offset="1" stop-color="${shade(c,-0.4)}"/></radialGradient>`;
  if(type==='flat')  return `<radialGradient id="${id}" cx="0.5" cy="0.5" r="0.5" fx="0.4" fy="0.35"><stop offset="0" stop-color="${shade(c,0.22)}"/><stop offset="0.75" stop-color="${c}"/><stop offset="1" stop-color="${shade(c,-0.25)}"/></radialGradient>`;
  if(type==='glow')  return `<radialGradient id="${id}" cx="0.5" cy="0.5" r="0.5" fx="0.42" fy="0.38"><stop offset="0" stop-color="#ffffff"/><stop offset="0.22" stop-color="${shade(c,0.6)}"/><stop offset="0.7" stop-color="${c}"/><stop offset="1" stop-color="${shade(c,-0.35)}"/></radialGradient>`;
  if(type==='metal') return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6f7f8"/><stop offset="0.42" stop-color="#9ba1a8"/><stop offset="0.58" stop-color="#e9ebed"/><stop offset="1" stop-color="#666c73"/></linearGradient>`;
  if(type==='lin')   return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(c,0.22)}"/><stop offset="0.5" stop-color="${c}"/><stop offset="1" stop-color="${shade(c,-0.28)}"/></linearGradient>`;
  if(type==='screen')return `<linearGradient id="${id}" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="${shade(c,0.18)}"/><stop offset="1" stop-color="${shade(c,-0.35)}"/></linearGradient>`;
  return '';
}

/* Primitivas SVG en coordenadas locales (mm) */
function C(r,fill,stroke,sw,extra){ return `<circle cx="0" cy="0" r="${n(r)}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${n(sw||0.2)}"`:''}${extra||''}/>`; }
function CC(x,y,r,fill,stroke,sw,extra){ return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${n(sw||0.2)}"`:''}${extra||''}/>`; }
function R(x,y,w,h,r,fill,stroke,sw,extra){ return `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${r?` rx="${n(r)}" ry="${n(r)}"`:''} fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${n(sw||0.2)}"`:''}${extra||''}/>`; }
function Ln(x1,y1,x2,y2,stroke,sw,extra){ return `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${stroke}" stroke-width="${n(sw)}"${extra||''}/>`; }
/* Rectángulo redondeado como path (para láser/DXF y rotaciones) */
function rrPath(x,y,w,h,r){
  r=Math.max(0,Math.min(r||0,w/2,h/2));
  if(!r) return `M${n(x)},${n(y)} H${n(x+w)} V${n(y+h)} H${n(x)} Z`;
  return `M${n(x+r)},${n(y)} H${n(x+w-r)} A${n(r)},${n(r)} 0 0 1 ${n(x+w)},${n(y+r)} V${n(y+h-r)} A${n(r)},${n(r)} 0 0 1 ${n(x+w-r)},${n(y+h)} H${n(x+r)} A${n(r)},${n(r)} 0 0 1 ${n(x)},${n(y+h-r)} V${n(y+r)} A${n(r)},${n(r)} 0 0 1 ${n(x+r)},${n(y)} Z`;
}

/* ---------------- Estado ---------------- */
const STORE_KEY='mimicolab2';
/* gabinete e interior. Sin medidas propias, el gabinete es del tamaño de la tapa */
const gabDefault=()=>({tipo:'gabinete',igual:true,w:400,h:500,p:160,mx:20,my:20,color:'#d5dade',cw:300,ch:300,cauto:true});
const intDefault=()=>({items:[],bob:{},cfg:{bor:'ambas',res:20,sec:'2.5',tens:'24 Vcc',tierra:true}});
/* completa lo que falte y descarta lo que no sirva: vale para tableros viejos y para archivos importados */
function gabRevisar(st){
  const N=(v,a,b,c)=>{ v=+v; return isFinite(v)?Math.min(b,Math.max(a,v)):c; }, o=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{}, g={...gabDefault(),...o(st.gab)}, i=o(st.int), b=intDefault();
  st.gab={tipo:g.tipo==='frente'?'frente':'gabinete',igual:g.igual!==false,w:N(g.w,50,5000,400),h:N(g.h,50,5000,500),p:N(g.p,40,1500,160),mx:N(g.mx,0,300,20),my:N(g.my,0,300,20),color:/^#[0-9a-f]{6}$/i.test(g.color)?g.color:'#d5dade',cw:N(g.cw,60,5000,300),ch:N(g.ch,60,5000,300),cauto:g.cauto!==false};
  st.int={items:(Array.isArray(i.items)?i.items:[]).filter(x=>x&&typeof x.k==='string').map((x,j)=>{ const p={...o(x.p)}; ['_w','_h','_f','largo'].forEach(k=>{ if(p[k]!=null) p[k]=N(p[k],1,5000,100); }); if(p.lista!=null||/^bor/.test(x.k)) p.lista=(Array.isArray(p.lista)&&p.lista.length?p.lista:[{}]).slice(0,200).map(q=>({n:String(o(q).n??''),d:String(o(q).d??''),i:String(o(q).i??'')}));
    return {id:/^[\w-]{1,40}$/.test(x.id)?x.id:'i'+j,k:x.k,x:N(x.x,-1e4,1e4,0),y:N(x.y,-1e4,1e4,0),rot:x.rot===90?90:0,tag:String(x.tag??''),nombre:String(x.nombre??''),p}; }),
    bob:{...o(i.bob)},cfg:{...b.cfg,...o(i.cfg)}};
  if(st.plc) st.plc=Plc.revisar(st.plc);
  return st;
}
function defaultState(){
  return {
    v:2,
    project:{ name:'Tablero', client:'', panel:'', drawing:'MIM-001', rev:'0', date:new Date().toISOString().slice(0,10), author:'', company:'', notes:'' },
    mimic:{ w:400, h:300, bg:'#f4f1e8', r:0, fix:{on:false, d:5, inset:10} },
    autocontrast:true,
    frame:{ on:true, color:'#222222', w:1.5, inset:6 },
    grid:{ on:true, snap:true, step:5, color:'#b9c2cc' },
    origin:'bl',
    sheet:{ name:'A3', w:297, h:420, orient:'auto', margin:0 },
    elements:[],
    sch:{sheet:'A3',grid:5,showGrid:true,items:[],wires:[],img:null,title:'ESQUEMA FUNCIONAL DE COMANDO'},
    gab:gabDefault(), int:intDefault(),
    view:{ scale:2, mode:'layout', module:'mimic' }
  };
}
let S=defaultState();
let uid=1;
const nextId=()=>'e'+(uid++);
/* Y mostrado al usuario según el origen elegido */
const uY = y => S.origin==='bl' ? S.mimic.h - y : y;
const iY = v => S.origin==='bl' ? S.mimic.h - v : v;

/* ---------------- Matemática ---------------- */
function rotPt(px,py,cx,cy,deg){ const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a); const dx=px-cx,dy=py-cy; return [cx+dx*c-dy*s, cy+dx*s+dy*c]; }
function rotHalf(w,h,deg){ const a=deg*Math.PI/180, c=Math.abs(Math.cos(a)), s=Math.abs(Math.sin(a)); return [(c*w+s*h)/2,(s*w+c*h)/2]; }
function boxUnion(a,b){ if(!a)return b; if(!b)return a; const x=Math.min(a.x,b.x), y=Math.min(a.y,b.y); return {x,y,w:Math.max(a.x+a.w,b.x+b.w)-x,h:Math.max(a.y+a.h,b.y+b.h)-y}; }
function boxOverlap(a,b,tol=0){ return a.x+tol < b.x+b.w && b.x+tol < a.x+a.w && a.y+tol < b.y+b.h && b.y+tol < a.y+a.h; }

