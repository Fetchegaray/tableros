"use strict";
/* =====================================================================
   COMÚN — lienzo con zoom y desplazamiento, historial y campos de datos
   que usan los modos de distribución, plano y cableado.
   ===================================================================== */
class Lienzo{
  constructor(svgEl,h){ this.el=svgEl; this.h=h; this.x=0; this.y=0; this.k=1; this.pts=new Map(); this.mano=false; this.tocado=false;
    const s=svgEl;
    s.addEventListener('wheel',e=>{ e.preventDefault(); this.zoom(e.deltaY<0?1.13:1/1.13,e); },{passive:false});
    s.addEventListener('pointerdown',e=>{ this.pts.set(e.pointerId,[e.clientX,e.clientY]); this.captura(e);
      if(this.pts.size===2){ this.h.cancelar&&this.h.cancelar(); this.pinza=this.dist2(); this.pan=null; return; }
      if(e.button===1||(e.button===0&&(this.mano||(typeof spaceDown2!=='undefined'&&spaceDown2)))){ e.preventDefault(); this.pan=[e.clientX,e.clientY]; return; }
      if(e.button===0) this.h.abajo&&this.h.abajo(this.p(e),e); });
    s.addEventListener('pointermove',e=>{ if(this.pts.has(e.pointerId)) this.pts.set(e.pointerId,[e.clientX,e.clientY]);
      if(this.pinza&&this.pts.size===2){ const d=this.dist2(); this.mover(this.pinza.x-d.x,this.pinza.y-d.y); this.zoom(d.d/(this.pinza.d||1),{clientX:d.x,clientY:d.y}); this.pinza=d; return; }
      if(this.pan){ this.mover(this.pan[0]-e.clientX,this.pan[1]-e.clientY); this.pan=[e.clientX,e.clientY]; return; }
      this.h.mover&&this.h.mover(this.p(e),e); });
    const fin=e=>{ const era=this.pinza; this.pts.delete(e.pointerId); if(this.pts.size<2) this.pinza=null; if(this.pan){ this.pan=null; return; } if(!era) this.h.arriba&&this.h.arriba(this.p(e),e); };
    s.addEventListener('pointerup',fin); s.addEventListener('pointercancel',fin);
    s.addEventListener('dblclick',e=>this.h.doble&&this.h.doble(this.p(e),e));
    s.addEventListener('contextmenu',e=>{ e.preventDefault(); this.h.derecho&&this.h.derecho(this.p(e),e); });
    s.addEventListener('dragover',e=>{ if(!Lienzo.carga) return; e.preventDefault(); e.dataTransfer.dropEffect='copy'; this.h.sobre&&this.h.sobre(this.p(e),e); });
    s.addEventListener('drop',e=>{ if(!Lienzo.carga) return; e.preventDefault(); const c=Lienzo.carga; Lienzo.carga=null; this.h.soltar&&this.h.soltar(this.p(e),c,e); });
    new ResizeObserver(()=>{ if(this.el.clientWidth) { if(!this.tocado) this.ajustar(); else this.vb(); } }).observe(s);
  }
  captura(e){ try{ this.el.setPointerCapture(e.pointerId); }catch(_){} }
  dist2(){ const [a,b]=[...this.pts.values()]; return {d:Math.hypot(a[0]-b[0],a[1]-b[1]),x:(a[0]+b[0])/2,y:(a[1]+b[1])/2}; }
  p(e){ const r=this.el.getBoundingClientRect(); return {x:this.x+(e.clientX-r.left)/this.k,y:this.y+(e.clientY-r.top)/this.k}; }
  mover(dx,dy){ this.x+=dx/this.k; this.y+=dy/this.k; this.tocado=true; this.vb(); }
  zoom(f,e){ const r=this.el.getBoundingClientRect(), cx=e&&e.clientX!=null?e.clientX-r.left:r.width/2, cy=e&&e.clientY!=null?e.clientY-r.top:r.height/2; const k=Math.max(1e-4,Math.min(60,this.k*f)); this.x+=cx/this.k-cx/k; this.y+=cy/this.k-cy/k; this.k=k; this.tocado=true; this.vb(); this.h.zoom&&this.h.zoom(); }
  ajustar(b){ b=b||this.h.limites(); const w=this.el.clientWidth, h=this.el.clientHeight; if(!w||!h||!b) return; const m=24; this.k=Math.min((w-2*m)/Math.max(1e-6,b.w),(h-2*m)/Math.max(1e-6,b.h)); this.x=b.x-(w/this.k-b.w)/2; this.y=b.y-(h/this.k-b.h)/2; this.vb(); this.h.zoom&&this.h.zoom(); }
  vb(){ const w=this.el.clientWidth, h=this.el.clientHeight; if(w&&h) this.el.setAttribute('viewBox',`${this.x} ${this.y} ${w/this.k} ${h/this.k}`); }
  botones(caja){ caja.addEventListener('click',e=>{ const z=e.target.dataset.z; if(z==='+') this.zoom(1.25); if(z==='-') this.zoom(1/1.25); if(z==='f'){ this.tocado=false; this.ajustar(); } }); }
}
Lienzo.carga=null;

/* historial por documento */
class Historial{
  constructor(leer,poner){ this.leer=leer; this.poner=poner; this.h=[]; this.i=-1; }
  iniciar(){ clearTimeout(this.t); this.t=null; this.h=[JSON.stringify(this.leer())]; this.i=0; }
  marcar(){ clearTimeout(this.t); this.t=setTimeout(()=>this.cerrar(),250); }
  cerrar(){ clearTimeout(this.t); this.t=null; const s=JSON.stringify(this.leer()); if(this.h[this.i]===s) return; this.h=this.h.slice(0,this.i+1); this.h.push(s); if(this.h.length>80) this.h.shift(); this.i=this.h.length-1; }
  ir(d){ if(this.t) this.cerrar(); const j=this.i+d; if(j<0||j>=this.h.length) return; this.i=j; this.poner(JSON.parse(this.h[j])); }
}

/* ---- campos: cada control lleva data-k="ruta.del.dato" ---- */
const Cam={
  num:(k,l,v,u,at)=>`<div class="row"><label>${l}</label><input type="number" data-k="${k}" value="${v==null||v===''?'':esc(+v)}" step="any" ${at||''}>${u!=null?`<span class="unit">${u}</span>`:''}</div>`,
  txt:(k,l,v,at)=>`<div class="row"><label>${l}</label><input type="text" data-k="${k}" value="${esc(v)}" ${at||''}></div>`,
  sel:(k,l,v,o,at)=>`<div class="row"><label>${l}</label><select data-k="${k}" ${at||''}>${Cam.ops(o,v)}</select></div>`,
  ops:(o,v)=>o.map(x=>{ const [a,b]=Array.isArray(x)?x:[x,x]; return `<option value="${esc(a)}"${String(a)===String(v??'')?' selected':''}>${esc(b)}</option>`; }).join(''),
  chk:(k,l,v)=>`<label class="chk"><input type="checkbox" data-k="${k}"${v?' checked':''}> ${l}</label>`,
  sec:(t,h,c)=>`<section class="sec${c?' collapsed':''}" data-sec2="${esc(t)}"><h3>${t} <span class="chev">▾</span></h3><div class="body">${h}</div></section>`,
  valor(e){ const t=e.target; return t.type==='checkbox'?t.checked:t.type==='number'?(t.value===''?null:+t.value):t.value; },
  poner(o,k,v){ const ks=k.split('.'); for(const x of ks) if(x==='__proto__'||x==='constructor'||x==='prototype') return; let a=o; ks.slice(0,-1).forEach(x=>{ if(a[x]==null||typeof a[x]!=='object') a[x]={}; a=a[x]; }); a[ks[ks.length-1]]=v; }
};
const Cerradas=new Set();
document.addEventListener('click',e=>{
  const h=e.target.closest('[data-sec2]>h3'); if(h){ const s=h.parentElement; s.classList.toggle('collapsed'); const c=s.dataset.sec2; s.classList.contains('collapsed')?Cerradas.add(c):Cerradas.delete(c); }
  const l=e.target.closest('[data-lat]'); if(l){ const m=l.closest('.modo'), c='lat-'+l.dataset.lat, o='lat-'+(l.dataset.lat==='i'?'d':'i'); m.classList.remove(o); m.classList.toggle(c); }
});
/* redibuja un panel conservando qué secciones estaban cerradas, el foco y el desplazamiento */
function panel(box,html){ const a=document.activeElement, k=a&&box.contains(a)&&a.dataset.k, st=box.scrollTop; box.innerHTML=html; box.querySelectorAll('[data-sec2]').forEach(s=>{ if(Cerradas.has(s.dataset.sec2)) s.classList.add('collapsed'); });
  box.scrollTop=st; if(k){ const n2=[...box.querySelectorAll('[data-k]')].find(x=>x.dataset.k===k); if(n2) n2.focus({preventScroll:true}); } }
/* biblioteca: clic para armar y clic en el lienzo para colocar, o arrastrar */
function itemsArrastrables(box,sel,datos,alElegir){
  box.addEventListener('dragstart',e=>{ const i=e.target.closest&&e.target.closest(sel); if(!i) return; Lienzo.carga=datos(i); e.dataTransfer.setData('text/plain','x'); e.dataTransfer.effectAllowed='copy'; });
  box.addEventListener('dragend',()=>{ Lienzo.carga=null; });
  box.addEventListener('click',e=>{ if(e.target.closest('button')&&!e.target.closest(sel+' button.elegir')) return; const i=e.target.closest(sel); if(i) alElegir(datos(i),i); });
}
let spaceDown2=false;
document.addEventListener('keydown',e=>{ if(e.key===' '&&!/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName||'')){ spaceDown2=true; if(['dist','plano','red','rack'].includes(App.modo)) e.preventDefault(); } });
document.addEventListener('keyup',e=>{ if(e.key===' ') spaceDown2=false; });
const suma=(a,f)=>a.reduce((s,x)=>s+(f?f(x):x),0);
const nat=(a,b)=>String(a).localeCompare(String(b),'es',{numeric:true});
const PAL=['#1f6fb5','#d1495b','#2e8b57','#c77d0a','#7b4fb5','#0f8b8d','#b5306e','#6b7a1c','#a0522d','#3a5a98','#d2691e','#4b8b3b'];
function polar(cx,cy,r,a){ const t=a*Math.PI/180; return [cx+r*Math.cos(t),cy+r*Math.sin(t)]; }
