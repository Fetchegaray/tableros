/* ===== render.js ===== */
/* =====================================================================
   Render: un único generador SVG para las 4 vistas
   layout  = vista realista con componentes
   print   = mímico para imprimir (adhesivo): gráfica + contornos de calado
   drill   = esquema de perforaciones acotado
   laser   = capas vectoriales para grabado/corte (SVG y DXF)
   ===================================================================== */
const MARG={ layout:[14,14,4,4], print:[14,14,4,4], drill:[30,30,18,18] }; // izq, sup, der, inf (solo pantalla / PDF perforaciones)

function inkOf(){ return S.autocontrast?contrastInk(S.mimic.bg):'#1b1b1b'; }
function compInk(el){ return (el.label&&el.label.color)||inkOf(); }
function elColor(el){ return COLORS[el.color]||el.color||'#888888'; }

/* ---------- geometría ---------- */
function compGeom(el){
  const rot=el.rot||0, z=dimsOf(zoneOf(el)), b=dimsOf(bodyOf(el)), c=cutOf(el), cd=dimsOf(c);
  const [zhw,zhh]=rotHalf(z[0],z[1],rot), [bhw,bhh]=rotHalf(b[0],b[1],rot), [chw,chh]=rotHalf(cd[0],cd[1],rot);
  return {cx:el.x,cy:el.y,rot,zhw,zhh,bhw,bhh,cut:c,chw,chh};
}
function labelGeom(el){
  const L=el.label; if(!L||!L.text||L.pos==='none') return null;
  const lines=String(L.text).split('\n'); const size=(+L.pt||9)*MM_PER_PT;
  const o={size,fam:L.fam||'sans',bold:!!L.bold};
  const w=Math.max(...lines.map(t=>tw(t,o)),1), lh=size*1.18, h=(lines.length-1)*lh+size;
  const g=compGeom(el), gap=(L.gap!=null?+L.gap:2), pad=L.plate?1.4:0;
  let x=g.cx, yTop;
  if(L.pos==='above'){ yTop=g.cy-g.zhh-gap-pad-h; }
  else if(L.pos==='left'){ x=g.cx-g.zhw-gap-pad-w/2; yTop=g.cy-h/2; }
  else if(L.pos==='right'){ x=g.cx+g.zhw+gap+pad+w/2; yTop=g.cy-h/2; }
  else { yTop=g.cy+g.zhh+gap+pad; }
  x+=(+L.dx||0); yTop+=(+L.dy||0);
  return {x,yTop,w,h,lines,o,lh,pad,box:{x:x-w/2-pad,y:yTop-pad,w:w+2*pad,h:h+2*pad}};
}
function labelMarkup(el,mode){
  const g=labelGeom(el); if(!g) return '';
  const ink=compInk(el), L=el.label, laser=mode==='laser';
  let s='';
  if(L.plate) s+=R(g.box.x,g.box.y,g.box.w,g.box.h,0.8,laser?'none':(L.plateFill||'#ffffff'),laser?'#000':ink,laser?0.1:0.25);
  g.lines.forEach((t,i)=>{ s+=txt(t,g.x,g.yTop+i*g.lh,{...g.o,anchor:'middle',vb:'top',fill:ink,laser}); });
  return s;
}
function wrapLines(text,o,maxW){
  const out=[];
  String(text||'').split('\n').forEach(par=>{
    if(!maxW||maxW<=0){ out.push(par); return; }
    let line=''; par.split(' ').forEach(w=>{ const t=line?line+' '+w:w; if(tw(t,o)>maxW&&line){ out.push(line); line=w; } else line=t; });
    out.push(line);
  });
  return out.length?out:[''];
}
function textGeom(el){
  const o={size:el.pt*MM_PER_PT,fam:el.fam==='narrow'?'narrow':'sans',bold:/bold/.test(el.style||''),italic:/italic/.test(el.style||'')};
  const p=el.frame?Math.max(0,+(el.pad??2)):0, inner=el.boxW>0?Math.max(1,el.boxW-2*p):0;
  const lines=wrapLines(el.text,o,inner), lh=o.size*1.18, th=lines.length*lh;
  const iw=inner||Math.max(...lines.map(l=>tw(l,o)),1);
  return {o,lines,lh,p,iw,th,w:iw+2*p,h:th+2*p};
}
function polyCenter(el){ const xs=el.points.map(p=>p.x), ys=el.points.map(p=>p.y); return [(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2]; }

function elBBox(el,bodyOnly){
  if(el.type==='comp'){
    const g=compGeom(el); let b= bodyOnly?{x:g.cx-g.bhw,y:g.cy-g.bhh,w:2*g.bhw,h:2*g.bhh}:{x:g.cx-g.zhw,y:g.cy-g.zhh,w:2*g.zhw,h:2*g.zhh};
    if(!bodyOnly){ const lg=labelGeom(el); if(lg) b=boxUnion(b,lg.box); }
    return b;
  }
  if(el.type==='circle'){ const r=el.d/2; return {x:el.cx-r,y:el.cy-r,w:el.d,h:el.d}; }
  if(el.type==='rect'){ const [hw,hh]=rotHalf(el.w,el.h,el.rot||0); const t=el.title?(+el.titlePt||10)*MM_PER_PT*0.6:0; return {x:el.x+el.w/2-hw,y:el.y+el.h/2-hh-t,w:2*hw,h:2*hh+t}; }
  if(el.type==='line'){ const p=el.strokeW/2+0.5, c=+el.bend?quadCtrl(el):[el.x1,el.y1], mx=+el.bend?((el.x1+el.x2)/2+c[0])/2:el.x1, my=+el.bend?((el.y1+el.y2)/2+c[1])/2:el.y1; const xs=[el.x1,el.x2,mx], ys=[el.y1,el.y2,my]; return {x:Math.min(...xs)-p,y:Math.min(...ys)-p,w:Math.max(...xs)-Math.min(...xs)+2*p,h:Math.max(...ys)-Math.min(...ys)+2*p}; }
  if(el.type==='polygon'){ if(!el.points.length)return {x:el.x,y:el.y,w:0,h:0};
    const [pcx,pcy]=polyCenter(el); const pts=el.points.map(p=>rotPt(p.x,p.y,pcx,pcy,el.rot||0));
    const xs=pts.map(p=>p[0]), ys=pts.map(p=>p[1]); return {x:el.x+Math.min(...xs),y:el.y+Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)}; }
  if(el.type==='text'){ const t=textGeom(el); const pts=[[0,0],[t.w,0],[t.w,t.h],[0,t.h]].map(([x,y])=>rotPt(el.x+x,el.y+y,el.x,el.y,el.rot||0));
    const xs=pts.map(p=>p[0]), ys=pts.map(p=>p[1]); return {x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)}; }
  return {x:0,y:0,w:0,h:0};
}
/* punto de referencia para mover / imantar */
function refPt(el){ if(el.type==='circle')return {x:el.cx,y:el.cy}; if(el.type==='line')return {x:el.x1,y:el.y1}; return {x:el.x,y:el.y}; }
function moveTo(el,orig,dx,dy){
  if(el.type==='circle'){ el.cx=orig.cx+dx; el.cy=orig.cy+dy; }
  else if(el.type==='line'){ el.x1=orig.x1+dx; el.y1=orig.y1+dy; el.x2=orig.x2+dx; el.y2=orig.y2+dy; }
  else { el.x=orig.x+dx; el.y=orig.y+dy; }
}
function isCutShape(el){ return (el.type==='circle'||el.type==='rect')&&el.cut; }

/* ---------- puntos de perforación (para cotas y tablas) ---------- */
function drillItems(){
  const items=[]; let k=0;
  S.elements.forEach(el=>{
    if(el.type==='comp'){
      const c=cutOf(el);
      if(c) items.push({el,tag:el.tag||'',x:el.x,y:el.y,cut:c,rot:el.rot||0,main:true,desc:LIB[el.kind].name});
      holesOf(el).forEach(([hx,hy,hd],i)=>{ const [x,y]=rotPt(el.x+hx,el.y+hy,el.x,el.y,el.rot||0); items.push({el,tag:(el.tag||'')+'.'+(i+1),x,y,cut:{s:'c',d:hd},rot:0,main:false,desc:'Agujero de fijación'}); });
    } else if(isCutShape(el)){
      k++; const tag=el.tag||('C'+k);
      if(el.type==='circle') items.push({el,tag,x:el.cx,y:el.cy,cut:{s:'c',d:el.d},rot:0,main:true,desc:el.name||'Calado circular'});
      else items.push({el,tag,x:el.x+el.w/2,y:el.y+el.h/2,cut:{s:'r',w:el.w,h:el.h,r:el.r||0},rot:el.rot||0,main:true,desc:el.name||'Calado rectangular'});
    }
  });
  if(S.mimic.fix&&S.mimic.fix.on){ const i=S.mimic.fix.inset, d=S.mimic.fix.d, W=S.mimic.w, H=S.mimic.h;
    [[i,i],[W-i,i],[W-i,H-i],[i,H-i]].forEach(([x,y],j)=>items.push({el:null,tag:'T'+(j+1),x,y,cut:{s:'c',d},rot:0,main:false,desc:'Fijación de tapa'})); }
  return items;
}

/* ---------- verificación (DRC) ---------- */
function computeDRC(){
  const out=[], W=S.mimic.w, H=S.mimic.h;
  const comps=S.elements.filter(e=>e.type==='comp'||isCutShape(e));
  const zb=comps.map(e=>{ if(e.type!=='comp') return elBBox(e,true); const g=compGeom(e); return {x:g.cx-g.zhw,y:g.cy-g.zhh,w:2*g.zhw,h:2*g.zhh}; });
  const nm=e=>e.tag||e.name||'elemento';
  comps.forEach((e,i)=>{
    const b=e.type==='comp'?elBBox(e,true):zb[i];
    if(b.x<-0.01||b.y<-0.01||b.x+b.w>W+0.01||b.y+b.h>H+0.01) out.push({lvl:'err',msg:`${nm(e)} sobresale de la tapa`,ids:[e.id]});
    else { const m=Math.min(b.x,b.y,W-b.x-b.w,H-b.y-b.h); if(m<3) out.push({lvl:'warn',msg:`${nm(e)} a ${fmt(m,1)} mm del borde (recomendado ≥ 3 mm)`,ids:[e.id]}); }
    for(let j=i+1;j<comps.length;j++) if(boxOverlap(zb[i],zb[j],0.05)){
      const a=e, c=comps[j]; const both=a.type==='comp'&&c.type==='comp';
      if(both&&(boxCircleExact(a,c))) continue;
      out.push({lvl:'err',msg:`Interferencia entre ${nm(a)} y ${nm(c)}`,ids:[a.id,c.id]});
    }
  });
  // designaciones repetidas
  const seen={}; S.elements.forEach(e=>{ if(e.type==='comp'&&e.tag){ (seen[e.tag]=seen[e.tag]||[]).push(e.id); } });
  Object.entries(seen).forEach(([t,ids])=>{ if(ids.length>1) out.push({lvl:'warn',msg:`Designación repetida: ${t} (${ids.length}×)`,ids}); });
  return out;
}
/* dos zonas circulares: chequeo exacto por distancia entre centros (evita falsos positivos de cajas) */
function boxCircleExact(a,b){
  const za=zoneOf(a), zb=zoneOf(b); if(za.s!=='c'||zb.s!=='c') return false;
  const d=Math.hypot(a.x-b.x,a.y-b.y); return d>=(za.d+zb.d)/2-0.05;
}

/* ---------- formas básicas ---------- */
function axesLocal(w,h,ac,cx,cy){
  const cm=Math.min(Math.min(w,h),8)/6+0.6;
  return `<g stroke="${ac}" stroke-width="0.2"><line x1="${n(cx-w/2)}" y1="${n(cy)}" x2="${n(cx+w/2)}" y2="${n(cy)}"/><line x1="${n(cx)}" y1="${n(cy-h/2)}" x2="${n(cx)}" y2="${n(cy+h/2)}"/></g>`
   +`<g stroke="${ac}" stroke-width="0.4"><line x1="${n(cx-cm)}" y1="${n(cy)}" x2="${n(cx+cm)}" y2="${n(cy)}"/><line x1="${n(cx)}" y1="${n(cy-cm)}" x2="${n(cx)}" y2="${n(cy+cm)}"/></g>`
   +`<circle cx="${n(cx)}" cy="${n(cy)}" r="0.45" fill="${ac}"/>`;
}
function shapeMarkup(el,mode,o){
  const fillAttr=el.filled?el.fill:'none', id=`class="el" data-id="${el.id}"`;
  const showAx=el.showAxes&&(o.ui||o.axes);
  if(mode==='drill'){
    if(isCutShape(el)){
      if(el.type==='circle') return `<g ${id}>${CC(el.cx,el.cy,el.d/2,'#ffffff','#000',0.35)}${centerLines(el.cx,el.cy,el.d/2,el.d/2)}${txt('Ø'+fmt(el.d),el.cx,el.cy+el.d/2+1.2,{size:2.2,anchor:'middle',vb:'top',fill:'#222'})}</g>`;
      { const [hw,hh]=rotHalf(el.w,el.h,el.rot||0);
      return `<g ${id}><g transform="rotate(${el.rot||0},${n(el.x+el.w/2)},${n(el.y+el.h/2)})"><path d="${rrPath(el.x,el.y,el.w,el.h,el.r||0)}" fill="#ffffff" stroke="#000" stroke-width="0.35"/>${centerLines(el.x+el.w/2,el.y+el.h/2,el.w/2,el.h/2)}</g>${txt(fmt(el.w)+'×'+fmt(el.h),el.x+el.w/2,el.y+el.h/2+hh+1.2,{size:2.2,anchor:'middle',vb:'top',fill:'#222'})}</g>`; }
    }
    return `<g ${id} opacity="0.22">${shapeMarkup(el,'print',{})}</g>`;
  }
  return drawShape(el,mode,o);
}
function centerLines(cx,cy,hw,hh){
  const e=3;
  return `<g stroke="#0050a0" stroke-width="0.18" stroke-dasharray="4 1 0.8 1">${Ln(cx-hw-e,cy,cx+hw+e,cy,'#0050a0',0.18)}${Ln(cx,cy-hh-e,cx,cy+hh+e,'#0050a0',0.18)}</g>${CC(cx,cy,0.35,'#0050a0')}`;
}
function cutLocal(c,attrs){
  if(!c) return '';
  if(c.s==='c') return `<circle cx="0" cy="0" r="${n(c.d/2)}" ${attrs}/>`;
  return `<path d="${rrPath(-c.w/2,-c.h/2,c.w,c.h,c.r||0)}" ${attrs}/>`;
}

/* ---------- componente ---------- */
function compMarkup(el,mode,o){
  const d=LIB[el.kind]; if(!d) return '';
  const tr=`translate(${n(el.x)},${n(el.y)})${el.rot?` rotate(${n(el.rot)})`:''}`;
  const ink=compInk(el), c=cutOf(el), holes=holesOf(el);
  let s=`<g class="el" data-id="${el.id}">`;
  if(mode==='layout'){
    s+=`<g transform="${tr}">${d.print?d.print(el,ink,'layout'):''}${d.draw(el,elColor(el))}</g>`+labelMarkup(el,mode);
  } else if(mode==='print'){
    let inner=d.print?d.print(el,ink,'print'):'';
    inner+=cutLocal(c,`fill="none" stroke="${ink}" stroke-width="0.25"`);
    holes.forEach(([x,y,hd])=>inner+=CC(x,y,hd/2,'none',ink,0.2));
    if(o.axes&&c){ const [w,h]=dimsOf(c); inner+=axesLocal(w,h,ink,0,0); holes.forEach(([x,y,hd])=>inner+=axesLocal(hd,hd,ink,x,y)); }
    if(o.ui&&!c&&!d.print) inner+=cutLocal(bodyOf(el),`fill="none" stroke="${ink}" stroke-width="0.2" stroke-dasharray="1 1"`);
    s+=`<g transform="${tr}">${inner}</g>`+labelMarkup(el,mode);
  } else if(mode==='drill'){
    const b=bodyOf(el);
    let inner=cutLocal(b,`fill="none" stroke="#8a96a3" stroke-width="0.2" stroke-dasharray="1.6 1"`);
    if(c){ const [w,h]=dimsOf(c); inner+=cutLocal(c,`fill="#ffffff" stroke="#000" stroke-width="0.35"`)+centerLines(0,0,w/2,h/2); }
    holes.forEach(([x,y,hd])=>inner+=CC(x,y,hd/2,'#ffffff','#000',0.3)+centerLines(x,y,hd/2,hd/2));
    s+=`<g transform="${tr}">${inner}</g>`;
    const g=compGeom(el);
    if(!o.thumb&&el.tag) s+=txt(el.tag,g.cx+(c?g.chw:g.bhw)+0.8,g.cy-(c?g.chh:g.bhh)-0.8,{size:2.6,bold:true,fill:'#0050a0'});
    let ct=c?cutText(c):''; if(holes.length) ct+=(ct?' + ':'')+`${holes.length}×Ø${fmt(holes[0][2])}`;
    if(ct&&!o.thumb) s+=txt(ct,g.cx,g.cy+(c?g.chh:g.bhh)+1.2,{size:2.2,anchor:'middle',vb:'top',fill:'#222'});
    if(!o.thumb&&el.label&&el.label.text) s+=`<g opacity="0.3">${labelMarkup(el,'print')}</g>`;
  }
  return s+'</g>';
}

/* ---------- cotas en vista de perforaciones ---------- */
function drillDims(){
  const W=S.mimic.w, H=S.mimic.h, it=drillItems(); let s='';
  const col='#333', fs=2.3;
  // ordenadas X (arriba)
  const xs=[...new Set(it.map(i=>Math.round(i.x*10)/10))].sort((a,b)=>a-b);
  let last=-1e9; s+=`<g>`;
  xs.forEach(x=>{ const tx=Math.max(x,last+fs*1.15); last=tx;
    s+=`<polyline points="${n(x)},-1.5 ${n(x)},-4 ${n(tx)},-6.5 ${n(tx)},-8" fill="none" stroke="${col}" stroke-width="0.15"/>`;
    s+=`<g transform="translate(${n(tx)},-8.8) rotate(-90)">${txt(fmt(x,1),0,0,{size:fs,vb:'middle',fill:col})}</g>`; });
  // ordenadas Y (izquierda)
  const ys=[...new Set(it.map(i=>Math.round(i.y*10)/10))].sort((a,b)=>a-b);
  last=-1e9;
  ys.forEach(y=>{ const ty=Math.max(y,last+fs*1.15); last=ty;
    s+=`<polyline points="-1.5,${n(y)} -4,${n(y)} -6.5,${n(ty)} -8,${n(ty)}" fill="none" stroke="${col}" stroke-width="0.15"/>`;
    s+=txt(fmt(uY(y),1),-8.8,ty,{size:fs,anchor:'end',vb:'middle',fill:col}); });
  // origen
  const oy=S.origin==='bl'?H:0;
  s+=`<g stroke="#c4161c" stroke-width="0.35">${Ln(-3,oy,6,oy,'#c4161c',0.35)}${Ln(0,oy-6*(S.origin==='bl'?1:-1),0,oy+3*(S.origin==='bl'?1:-1),'#c4161c',0.35)}</g>`+CC(0,oy,0.9,'#c4161c');
  s+=txt('0,0',1.5,oy+(S.origin==='bl'?3.6:-1.4),{size:2.4,bold:true,fill:'#c4161c'});
  // cotas totales
  const arrow=(x1,y1,x2,y2)=>{ const a=Math.atan2(y2-y1,x2-x1), L=2, wv=0.6;
    const p=(x,y,dir)=>{ const ca=Math.cos(a)*dir, sa=Math.sin(a)*dir; return `<polygon points="${n(x)},${n(y)} ${n(x-L*ca+wv*sa)},${n(y-L*sa-wv*ca)} ${n(x-L*ca-wv*sa)},${n(y-L*sa+wv*ca)}" fill="${col}"/>`; };
    return Ln(x1,y1,x2,y2,col,0.18)+p(x2,y2,1)+p(x1,y1,-1); };
  s+=Ln(0,H+1,0,H+10,col,0.15)+Ln(W,H+1,W,H+10,col,0.15)+arrow(0,H+8,W,H+8)+txt(fmt(W,1),W/2,H+7.2,{size:3,bold:true,anchor:'middle',fill:col});
  s+=Ln(W+1,0,W+10,0,col,0.15)+Ln(W+1,H,W+10,H,col,0.15)+arrow(W+8,0,W+8,H)+`<g transform="translate(${n(W+7.2)},${n(H/2)}) rotate(-90)">${txt(fmt(H,1),0,0,{size:3,bold:true,anchor:'middle',fill:col})}</g>`;
  return s+'</g>';
}

/* ---------- escena completa ---------- */
function buildSVG(mode,o={}){
  RC.defs=new Map(); RC.asPath=!!o.asPath; RC.pfx=o.ui?'c':'x';
  const W=S.mimic.w, H=S.mimic.h, mr=S.mimic.r||0;
  let vb=o.region;
  if(!vb){ const m=o.ui?MARG[mode]||MARG.layout:(mode==='drill'?MARG.drill:[0,0,0,0]); vb={x:-m[0],y:-m[1],w:W+m[0]+m[2],h:H+m[1]+m[3]}; }
  let out='';
  if(mode==='laser'){ out=laserContent(o); if(o.mirror) out=`<g transform="translate(${n(W)},0) scale(-1,1)">${out}</g>`; }
  else {
    if(mode==='drill'){
      out+=R(vb.x,vb.y,vb.w,vb.h,0,'#ffffff');
      out+=`<path d="${rrPath(0,0,W,H,mr)}" fill="#ffffff" stroke="#000" stroke-width="0.5"/>`;
      if(S.frame.on){ const i=S.frame.inset; out+=R(i,i,Math.max(0,W-2*i),Math.max(0,H-2*i),0,'none','#9aa4ae',0.2,' stroke-dasharray="3 2"'); }
      if(o.ui&&S.grid.on) out+=gridMarkup(W,H,'#dde3e9');
    } else {
      out+=`<path d="${rrPath(0,0,W,H,mr)}" fill="${S.mimic.bg}"/>`;
      if(o.ui&&S.grid.on) out+=gridMarkup(W,H,S.grid.color);
      if(S.frame.on){ const i=S.frame.inset; out+=R(i,i,Math.max(0,W-2*i),Math.max(0,H-2*i),0,'none',S.frame.color,S.frame.w); }
    }
    S.elements.forEach(el=>{ out+= el.type==='comp'?compMarkup(el,mode,o):shapeMarkup(el,mode,o); });
    if(S.mimic.fix&&S.mimic.fix.on){ const i=S.mimic.fix.inset, d=S.mimic.fix.d;
      [[i,i],[W-i,i],[W-i,H-i],[i,H-i]].forEach(([x,y])=>{ out+= mode==='drill'?CC(x,y,d/2,'#fff','#000',0.3)+centerLines(x,y,d/2,d/2): mode==='layout'?CC(x,y,d/2+1.2,G('metal'),'#555',0.2)+CC(x,y,d/2*0.55,'#333'):CC(x,y,d/2,'none',inkOf(),0.25); }); }
    if(mode==='drill') out+=drillDims();
    if(mode!=='drill') out+=`<path d="${rrPath(0,0,W,H,mr)}" fill="none" stroke="${o.ui?'#888':'none'}" stroke-width="0.2"/>`;
    if(o.ui) out+=uiOverlay(mode,vb);
  }
  if(o.clip) out=`<clipPath id="vbclip"><rect x="${n(vb.x)}" y="${n(vb.y)}" width="${n(vb.w)}" height="${n(vb.h)}"/></clipPath><g clip-path="url(#vbclip)">${out}</g>`;
  const defs=RC.defs.size?`<defs>${[...RC.defs.values()].join('')}</defs>`:'';
  RC.asPath=false;
  const size=o.ui?`width="${n(vb.w*S.view.scale)}" height="${n(vb.h*S.view.scale)}"`:`width="${n(vb.w)}mm" height="${n(vb.h)}mm"`;
  return {vb, svg:`<svg xmlns="http://www.w3.org/2000/svg" ${size} viewBox="${n(vb.x)} ${n(vb.y)} ${n(vb.w)} ${n(vb.h)}">${defs}${out}</svg>`, inner:defs+out};
}
function gridMarkup(W,H,col){
  const st=S.grid.step; let g='';
  for(let x=0;x<=W+0.001;x+=st) g+=`<line x1="${n(x)}" y1="0" x2="${n(x)}" y2="${H}"/>`;
  for(let y=0;y<=H+0.001;y+=st) g+=`<line x1="0" y1="${n(y)}" x2="${W}" y2="${n(y)}"/>`;
  return `<g stroke="${col}" stroke-width="0.1" opacity="0.65">${g}</g><g stroke="${col}" stroke-width="0.3" opacity="0.9" stroke-dasharray="2 1.5"><line x1="${W/2}" y1="0" x2="${W/2}" y2="${H}"/><line x1="0" y1="${H/2}" x2="${W}" y2="${H/2}"/></g>`;
}

/* ---------- contenido láser (capas) ---------- */
const LASER_LAYERS={ CONTORNO:{c:'#00a000',aci:3}, CORTE:{c:'#ff0000',aci:1}, GRABADO:{c:'#000000',aci:7}, MARCAS:{c:'#0000ff',aci:5} };
function laserContent(o){
  const L=o.layers||{CONTORNO:true,CORTE:true,GRABADO:true,MARCAS:false}, W=S.mimic.w, H=S.mimic.h, sw=0.1;
  let s='';
  if(L.CONTORNO) s+=`<g id="CONTORNO" data-layer="CONTORNO" fill="none" stroke="#00a000" stroke-width="${sw}"><path d="${rrPath(0,0,W,H,S.mimic.r||0)}"/></g>`;
  if(L.GRABADO){
    let g='';
    if(S.frame.on){ const i=S.frame.inset, fw=S.frame.w, a=i-fw/2, b=i+fw/2;
      g+=`<path fill-rule="evenodd" fill="#000000" stroke="none" d="${rrPath(a,a,W-2*a,H-2*a,0)} ${rrPath(b,b,W-2*b,H-2*b,0)}"/>`; }
    S.elements.forEach(el=>{
      if(el.type==='comp'){ const d=LIB[el.kind];
        const tr=`translate(${n(el.x)},${n(el.y)})${el.rot?` rotate(${n(el.rot)})`:''}`;
        if(d.print) g+=`<g transform="${tr}">${d.print(el,'#000','laser')}</g>`;
        g+=labelMarkup(el,'laser');
      } else if(!isCutShape(el)) g+=drawShape(el,'laser',{});
    });
    s+=`<g id="GRABADO" data-layer="GRABADO">${g}</g>`;
  }
  const it=drillItems();
  if(L.CORTE){
    let g='';
    it.forEach(i=>{ g+=`<g transform="translate(${n(i.x)},${n(i.y)})${i.rot?` rotate(${n(i.rot)})`:''}">${cutLocal(i.cut,`fill="none" stroke="#ff0000" stroke-width="${sw}"`)}</g>`; });
    s+=`<g id="CORTE" data-layer="CORTE">${g}</g>`;
  }
  if(L.MARCAS){
    let g=''; it.forEach(i=>{ g+=Ln(i.x-1.5,i.y,i.x+1.5,i.y,'#0000ff',sw)+Ln(i.x,i.y-1.5,i.x,i.y+1.5,'#0000ff',sw); });
    s+=`<g id="MARCAS" data-layer="MARCAS">${g}</g>`;
  }
  return s;
}

