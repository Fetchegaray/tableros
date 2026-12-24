/* ===== ui.js ===== */
/* =====================================================================
   Interfaz de usuario
   ===================================================================== */
const svg=$('#canvas'), stage=$('#stage'), fbZoom=$('#fb-zoom');
let tool='select', placeKind=null, placeP=null;
let sel=new Set(), ghost=null, drag=null, marquee=null, polyDraft=null, clipboard=null, dragPayload=null;
let spaceDown=false, pan=null, popup=null;

function toast(msg,ms=2200){ const t=$('#toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(toast._t); toast._t=setTimeout(()=>t.classList.remove('show'),ms); }
function getEl(id){ return S.elements.find(e=>e.id===id); }
function selEls(){ return S.elements.filter(e=>sel.has(e.id)); }
function snapv(v,e){ if(!S.grid.snap||(e&&e.altKey)) return Math.round(v*10)/10; const s=S.grid.step; return Math.round(v/s)*s; }
function clientToMm(evt){ const pt=svg.createSVGPoint(); pt.x=evt.clientX; pt.y=evt.clientY; const p=pt.matrixTransform(svg.getScreenCTM().inverse()); return {x:p.x,y:p.y}; }

/* ---------------- creación ---------------- */
function nextTag(prefix,reserved){
  if(!prefix) return '';
  let mx=0; const re=new RegExp('^'+prefix+'(\\d+)$');
  S.elements.forEach(e=>{ const m=(e.tag||'').match(re); if(m) mx=Math.max(mx,+m[1]); });
  (reserved||[]).forEach(t=>{ const m=(t||'').match(re); if(m) mx=Math.max(mx,+m[1]); });
  return prefix+(mx+1);
}
function makeComp(kind,x,y,pov,temp){
  const d=LIB[kind]; let color=d.colors?(d.color||d.colors[0]):null;
  if(pov&&pov._color){ color=pov._color; pov={...pov}; delete pov._color; }
  return { id:temp?'tmp':nextId(), type:'comp', kind, x, y, rot:0, color, p:{...deep(d.params),...(pov||{})},
    tag:temp?'':nextTag(d.prefix), name:d.name,
    label:{ text:defaultLabel(kind,color,{...d.params,...(pov||{})}), pos:kind==='plate'?'none':'below', pt:9, bold:false, fam:'sans', plate:false, plateFill:'#ffffff', color:'', gap:2 } };
}
function placeAt(kind,pov,x,y){
  const el=makeComp(kind,x,y,pov); S.elements.push(el); sel=new Set([el.id]); commit(); render(); renderProps();
  return el;
}

/* ---------------- render ---------------- */
let rq=0;
function scheduleRender(){ if(rq||App.modo!=='func')return; const w=(popup&&!popup.closed)?popup:window; rq=w.requestAnimationFrame(()=>{ rq=0; render(); }); }
function render(){
  if(S.view.module==='sch'){ schRender(); return; }
  if(S.view.module==='int'){ Interior.pintar(); return; }
  const r=buildSVG(S.view.mode,{ui:true});
  svg.setAttribute('viewBox',`${n(r.vb.x)} ${n(r.vb.y)} ${n(r.vb.w)} ${n(r.vb.h)}`);
  svg.setAttribute('width',n(r.vb.w*S.view.scale)); svg.setAttribute('height',n(r.vb.h*S.view.scale));
  svg.innerHTML=r.inner;
  updateStatus(); renderLayers(); renderDRC(); renderHoleTable();
}
function uiOverlay(mode,vb){
  const px=1/S.view.scale; let s='';
  if(mode!=='drill'){
    // reglas
    const sc=S.view.scale, major=[10,20,50,100,200,500].find(v=>v*sc>=34)||500, minor=major/(major*sc/10>=5?10:major*sc/5>=5?5:2), fs=9*px;
    const W=S.mimic.w, H=S.mimic.h;
    s+=R(vb.x,vb.y,vb.w,-vb.y-1.5,0,'#141920')+R(vb.x,vb.y,-vb.x-1.5,vb.h,0,'#141920');
    let t='';
    for(let x=0;x<=W+0.001;x+=minor){ const mj=Math.abs(x/major-Math.round(x/major))<1e-6; t+=Ln(x,-1.5,x,-1.5-(mj?5:2),'#6c7a88',px); if(mj) t+=txt(String(x),x+2*px,-1.5-5+fs*0.1,{size:fs,fill:'#95a3b1'}); }
    for(let y=0;y<=H+0.001;y+=minor){ const mj=Math.abs(y/major-Math.round(y/major))<1e-6; t+=Ln(-1.5,y,-1.5-(mj?5:2),y,'#6c7a88',px);
      if(mj){ const v=Math.round(uY(y)*10)/10; t+=`<g transform="translate(${n(-1.5-5+fs*0.15)},${n(y-2*px)}) rotate(-90)">${txt(String(v),0,0,{size:fs,fill:'#95a3b1'})}</g>`; } }
    s+=t;
  }
  // verificación
  const bad=new Set(); computeDRC().forEach(d=>{ if(d.lvl==='err') d.ids.forEach(i=>bad.add(i)); });
  bad.forEach(id=>{ const el=getEl(id); if(!el)return; const b=el.type==='comp'?(()=>{const g=compGeom(el);return {x:g.cx-g.zhw,y:g.cy-g.zhh,w:2*g.zhw,h:2*g.zhh};})():elBBox(el,true);
    s+=R(b.x,b.y,b.w,b.h,0.5,'rgba(248,81,73,0.12)','#f85149',1.4*px,` stroke-dasharray="${n(4*px)} ${n(3*px)}"`); });
  // selección
  selEls().forEach(el=>{ const b=elBBox(el); const p=2.5*px;
    s+=R(b.x-p,b.y-p,b.w+2*p,b.h+2*p,0,'none','#36c5f0',1.3*px,` stroke-dasharray="${n(5*px)} ${n(3*px)}"`);
    if(el.type==='comp'&&sel.size===1){ const c=8*px; s+=Ln(el.x-c,el.y,el.x+c,el.y,'#36c5f0',px)+Ln(el.x,el.y-c,el.x,el.y+c,'#36c5f0',px); }
  });
  if(ghost){ const g=makeComp(ghost.kind,ghost.x,ghost.y,ghost.p,true); s+=`<g opacity="0.55" pointer-events="none">${compMarkup(g,mode==='drill'?'drill':mode,{ui:true})}</g>`; }
  if(marquee){ const x=Math.min(marquee.x0,marquee.x1), y=Math.min(marquee.y0,marquee.y1);
    s+=R(x,y,Math.abs(marquee.x1-marquee.x0),Math.abs(marquee.y1-marquee.y0),0,'rgba(54,197,240,0.08)','#36c5f0',px,` stroke-dasharray="${n(4*px)} ${n(2*px)}"`); }
  if(polyDraft) polyDraft.points.forEach(p=>s+=CC(p.x,p.y,3*px,'#36c5f0'));
  return `<g pointer-events="none">${s}</g>`+handlesMarkup();
}

/* ---------------- eventos del lienzo ---------------- */
svg.addEventListener('pointerdown',e=>{
  if(S.view.module==='sch'){ schDown(e); return; }
  if(S.view.module==='int'){ Interior.abajo(e); return; }
  if(e.button===1||spaceDown){ startPan(e); return; }
  if(e.button!==0) return;
  const m=clientToMm(e);
  if(tool==='place'){ placeAt(placeKind,placeP,snapv(m.x,e),snapv(m.y,e)); ghost={kind:placeKind,p:placeP,x:snapv(m.x,e),y:snapv(m.y,e)}; return; }
  if(['polygon','polyline','curve'].includes(tool)){
    if(!polyDraft){ const el=makeShape('polygon',0,0,tool==='polygon'?null:tool); el.points=[{x:snapv(m.x,e),y:snapv(m.y,e)}]; S.elements.push(el); polyDraft=el; $('#poly-done').style.display='flex'; sel=new Set([el.id]); }
    else polyDraft.points.push({x:snapv(m.x,e),y:snapv(m.y,e)});
    render(); return;
  }
  if(['circle','rect','text','line','groupbox','textbox'].includes(tool)){
    const el=tool==='groupbox'?makeShape('rect',snapv(m.x,e),snapv(m.y,e),'group'):tool==='textbox'?makeShape('text',snapv(m.x,e),snapv(m.y,e),'box'):makeShape(tool,snapv(m.x,e),snapv(m.y,e)); S.elements.push(el); sel=new Set([el.id]); setTool('select'); commit(); render(); renderProps(); return;
  }
  const hd=e.target.closest('.hdl'); if(hd){ startHandle(hd.dataset.h,m,e); return; }
  const g=e.target.closest('.el');
  if(g){
    const id=g.dataset.id;
    if(e.shiftKey||e.ctrlKey||e.metaKey){ if(sel.has(id)){ sel.delete(id); render(); renderProps(); return; } sel.add(id); expandGroups(sel); }
    else if(!sel.has(id)) sel=expandGroups(new Set([id]));
    const prim=getEl(id), origs=new Map(); selEls().forEach(el=>origs.set(el.id,deep(el)));
    drag={id,start:m,ref:refPt(prim),origs,moved:false};
    svg.setPointerCapture(e.pointerId); render(); renderProps(); return;
  }
  if(!(e.shiftKey||e.ctrlKey)) sel.clear();
  marquee={x0:m.x,y0:m.y,x1:m.x,y1:m.y};
  svg.setPointerCapture(e.pointerId); render(); renderProps();
});
svg.addEventListener('pointermove',e=>{
  if(S.view.module==='sch'){ schMove(e); return; }
  if(S.view.module==='int'){ Interior.mover(e); return; }
  if(pan){ doPan(e); return; }
  const m=clientToMm(e);
  $('#st-cursor').textContent=`X ${fmt(m.x,1)}  Y ${fmt(uY(m.y),1)} mm`;
  if(hdrag){ moveHandle(m,e); return; }
  if(tool==='place'){ ghost={kind:placeKind,p:placeP,x:snapv(m.x,e),y:snapv(m.y,e)}; scheduleRender(); return; }
  if(drag){
    const dx=snapv(drag.ref.x+(m.x-drag.start.x),e)-drag.ref.x, dy=snapv(drag.ref.y+(m.y-drag.start.y),e)-drag.ref.y;
    if(Math.abs(m.x-drag.start.x)+Math.abs(m.y-drag.start.y)>0.3/ (S.view.scale/3)) drag.moved=true;
    if(!drag.moved) return;
    drag.origs.forEach((o,id)=>{ const el=getEl(id); if(el) moveTo(el,o,dx,dy); });
    scheduleRender(); syncPropsPos(); return;
  }
  if(marquee){ marquee.x1=m.x; marquee.y1=m.y; scheduleRender(); }
});
svg.addEventListener('pointerup',e=>{
  if(S.view.module==='sch'){ schUp(e); return; }
  if(S.view.module==='int'){ Interior.arriba(e); return; }
  if(pan){ pan=null; stage.classList.toggle('panning',spaceDown); return; }
  if(hdrag){ endHandle(); return; }
  if(drag){ if(drag.moved) commit(); drag=null; render(); renderProps(); }
  if(marquee){
    const x=Math.min(marquee.x0,marquee.x1), y=Math.min(marquee.y0,marquee.y1), w=Math.abs(marquee.x1-marquee.x0), h=Math.abs(marquee.y1-marquee.y0);
    if(w>0.5||h>0.5){ const box={x,y,w,h}; S.elements.forEach(el=>{ if(boxOverlap(box,elBBox(el))) sel.add(el.id); }); }
    marquee=null; render(); renderProps();
  }
});
svg.addEventListener('pointerleave',()=>{ if(ghost&&tool==='place'){ ghost=null; scheduleRender(); } });
svg.addEventListener('dblclick',e=>{ if(S.view.module==='int') return; if(S.view.module==='sch'){ if(sdraft) finishDraft(); return; } if(polyDraft){ finishPoly(); return; } const g=e.target.closest('.el'); if(!g)return; const el=getEl(g.dataset.id);
  const f=$('#props [data-p="label.text"]')||$('#props [data-p="text"]'); if(f){ f.focus(); f.select&&f.select(); } });
svg.addEventListener('contextmenu',e=>{ e.preventDefault(); if(S.view.module==='int'){ Interior.herr(null); return; } if(S.view.module==='sch'){ if(sdraft) finishDraft(); else schSetTool('select'); return; } if(tool!=='select') setTool('select'); });
$('#poly-done').addEventListener('click',()=>finishPoly());
function finishPoly(){ if(polyDraft){ polyDraft.points=polyDraft.points.filter((p,i,a)=>!i||Math.abs(p.x-a[i-1].x)+Math.abs(p.y-a[i-1].y)>0.01); if(polyDraft.points.length<(polyDraft.closed!==false?3:2)) S.elements=S.elements.filter(x=>x!==polyDraft); } polyDraft=null; $('#poly-done').style.display='none'; setTool('select'); commit(); render(); renderProps(); }

/* paneo */
function startPan(e){ e.preventDefault(); pan={x:e.clientX,y:e.clientY,sl:stage.scrollLeft,st:stage.scrollTop}; svg.setPointerCapture(e.pointerId); }
function doPan(e){ stage.scrollLeft=pan.sl-(e.clientX-pan.x); stage.scrollTop=pan.st-(e.clientY-pan.y); }

/* arrastrar desde la biblioteca */
stage.addEventListener('dragover',e=>{ if(!dragPayload)return; e.preventDefault(); e.dataTransfer.dropEffect='copy';
  if(dragPayload.int){ Interior.fantasma(Interior.ev(e)); return; }
  if(dragPayload.sym){ const m=clientToMm(e); sghost={t:dragPayload.sym,x:ssnap(m.x,e),y:ssnap(m.y,e)}; scheduleRender(); return; }
  const m=clientToMm(e); ghost={kind:dragPayload.kind,p:dragPayload.p,x:snapv(m.x,e),y:snapv(m.y,e)}; scheduleRender(); });
stage.addEventListener('dragleave',e=>{ if(e.target===stage){ if(S.view.module==='int'){ Interior.fantasma(null); return; } ghost=null; scheduleRender(); } });
stage.addEventListener('drop',e=>{ if(!dragPayload)return; e.preventDefault(); const m=clientToMm(e); ghost=null;
  if(dragPayload.int){ const k=dragPayload.int; Interior.fantasma(null); dragPayload=null; m.e=e; Interior.colocar(k,m); return; }
  if(dragPayload.sym){ sghost=null; placeSym(dragPayload.sym,ssnap(m.x,e),ssnap(m.y,e)); dragPayload=null; return; }
  placeAt(dragPayload.kind,dragPayload.p,snapv(m.x,e),snapv(m.y,e)); dragPayload=null; });

/* ---------------- herramientas ---------------- */
const HINTS={ select:'Clic para seleccionar, Shift+clic suma a la selección, arrastrá en vacío para seleccionar por área. Flechas: mover 1 mm (Shift 10, Alt 0,1). R: rotar 90°.',
  circle:'Clic en el mímico para colocar un círculo.', rect:'Clic para colocar un rectángulo.', text:'Clic para colocar un texto.',
  polygon:'Clic para marcar vértices. Doble clic, Enter o "Terminar" para cerrar la forma.', line:'Clic para colocar una línea. Arrastrá los extremos; la manija naranja del centro la curva.',
  polyline:'Clic en cada vértice. Doble clic o Enter para terminar.', curve:'Clic en cada punto de paso; la curva se suaviza sola. Doble clic o Enter para terminar.',
  groupbox:'Clic para colocar un recuadro con título. O seleccioná varios elementos y usá "Recuadrar".', textbox:'Clic para colocar un cuadro de texto con marco.' };
function setTool(t,kind,p){
  if(t!=='polygon'&&polyDraft) finishPoly();
  tool=t; placeKind=kind||null; placeP=p||null; if(t!=='place') ghost=null;
  $$('.tool').forEach(x=>x.classList.toggle('active',x.dataset.tool===t));
  $$('.libitem').forEach(x=>x.classList.toggle('active',t==='place'&&x.dataset.kind===kind&&(x.dataset.p||'')===(p?JSON.stringify(p):'')));
  $('#tool-hint').textContent=HINTS[t]||'';
  $('#st-tool').textContent=t==='place'?`Colocando: ${LIB[kind].name} — Esc para terminar`:t!=='select'?`Herramienta: ${t}`:'';
  svg.style.cursor=t==='select'?'default':'crosshair';
  scheduleRender();
}
$$('.tool').forEach(b=>b.addEventListener('click',()=>setTool(b.dataset.tool)));

/* ---------------- biblioteca ---------------- */
const libClosed=new Set(['hmi','ctrl','din','vent','misc','gen','man']);
function thumbSVG(kind,mode,pov){
  const el=makeComp(kind,0,0,pov,true); el.label.text='';
  RC.defs=new Map(); RC.asPath=false; RC.pfx='t'+(thumbSVG.k=(thumbSVG.k||0)+1);
  const inner=compMarkup(el,mode==='drill'?'drill':'layout',{thumb:true});
  const g=compGeom(el); const p=Math.max(g.zhw,g.zhh)*0.12+1.5;
  const vb=`${n(-g.zhw-p)} ${n(-g.zhh-p)} ${n(2*g.zhw+2*p)} ${n(2*g.zhh+2*p)}`;
  return `<svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet"><defs>${[...RC.defs.values()].join('')}</defs>${inner}</svg>`;
}
function renderLibrary(){
  if(S.view.module==='sch'){ schLibrary(); return; }
  if(S.view.module==='int'){ Interior.biblioteca(); return; }
  const q=($('#lib-search').value||'').toLowerCase().trim(), mode=S.view.mode;
  const box=$('#lib'); let h='';
  const item=(kind,name,pov,std)=>`<div class="libitem${std?' std':''}" draggable="true" data-kind="${kind}" data-p='${pov?esc(JSON.stringify(pov)):''}' title="${esc(LIB[kind].name)} — calado ${esc(cutText(call(LIB[kind].cut,{p:{...LIB[kind].params,...(pov||{})}})))}">${thumbSVG(kind,mode,pov)}<span>${esc(name)}</span></div>`;
  if(mode==='drill'&&!q){
    h+=`<div class="libcat${libClosed.has('std')?' closed':''}" data-cat="std"><div class="lh"><span class="ar">▼</span><b>Perforaciones normalizadas</b><span class="cnt">${STD_CUTS.length}</span></div><div class="lgrid">`;
    STD_CUTS.forEach(s=>h+=item(s.kind,s.lbl,null,true));
    h+='</div></div>';
  }
  CATS.forEach(([cat,cname])=>{
    const ks=Object.values(LIB).filter(d=>d.cat===cat&&(!q||(d.name+' '+cname+' '+d.key+' '+cutText(call(d.cut,{p:d.params}))).toLowerCase().includes(q)));
    if(!ks.length) return;
    const closed=!q&&libClosed.has(cat);
    h+=`<div class="libcat${closed?' closed':''}" data-cat="${cat}"><div class="lh"><span class="ar">▼</span><b>${cname}</b><span class="cnt">${ks.length}</span></div><div class="lgrid">`;
    ks.forEach(d=>{ if(d.variants&&mode!=='drill') d.variants.forEach(c=>h+=item(d.key,d.name.replace(/ 22 mm$/,'')+' '+COLOR_NAME[c].toLowerCase(),{_color:c},false)); else h+=item(d.key,d.name,null,mode==='drill'); });
    h+='</div></div>';
  });
  box.innerHTML=h||'<div class="empty">Sin resultados.</div>';
  box.querySelectorAll('.libcat>.lh').forEach(l=>l.addEventListener('click',()=>{ const c=l.parentElement; c.classList.toggle('closed'); const k=c.dataset.cat; c.classList.contains('closed')?libClosed.add(k):libClosed.delete(k); }));
  box.querySelectorAll('.libitem').forEach(it=>{
    const pov=it.dataset.p?JSON.parse(it.dataset.p):null;
    it.addEventListener('dragstart',e=>{ dragPayload={kind:it.dataset.kind,p:pov}; e.dataTransfer.setData('text/plain',it.dataset.kind); e.dataTransfer.effectAllowed='copy'; });
    it.addEventListener('dragend',()=>{ dragPayload=null; ghost=null; scheduleRender(); });
    it.addEventListener('click',()=>{ if(tool==='place'&&placeKind===it.dataset.kind) setTool('select'); else setTool('place',it.dataset.kind,pov); });
  });
}
$('#lib-search').addEventListener('input',renderLibrary);

/* ---------------- capas ---------------- */
function layerColor(el){ if(el.type==='comp') return el.color?elColor(el):'#888'; if(el.type==='text')return el.color; if(el.type==='line')return el.stroke; return el.filled?el.fill:el.stroke; }
function layerName(el){ if(el.type==='comp') return (el.label&&el.label.text?el.label.text.replace(/\n/g,' ')+' · ':'')+LIB[el.kind].name; return el.name||el.type; }
function renderLayers(){
  const box=$('#layers'); $('#layer-count').textContent=S.elements.length;
  if(!S.elements.length){ box.innerHTML='<div class="empty">Todavía no hay elementos.<br>Arrastrá componentes desde la biblioteca.</div>'; return; }
  let h=''; [...S.elements].reverse().forEach(el=>{
    h+=`<div class="layer ${sel.has(el.id)?'sel':''}" data-id="${el.id}"><span class="dot" style="background:${layerColor(el)}"></span><span class="tg">${esc(el.tag||'')}</span><span class="nm" title="${esc(layerName(el))}">${esc(layerName(el))}</span><span class="x" data-del="${el.id}" title="Eliminar">✕</span></div>`; });
  box.innerHTML=h;
  box.querySelectorAll('.layer').forEach(l=>l.addEventListener('click',e=>{
    if(e.target.dataset.del){ S.elements=S.elements.filter(x=>x.id!==e.target.dataset.del); sel.delete(e.target.dataset.del); commit(); render(); renderProps(); return; }
    const id=l.dataset.id; if(e.shiftKey||e.ctrlKey){ sel.has(id)?sel.delete(id):sel.add(id); } else sel=new Set([id]);
    render(); renderProps(); }));
}

/* ---------------- verificación y tabla ---------------- */
function renderDRC(){
  const list=computeDRC(), box=$('#drc'), b=$('#drc-badge');
  const errs=list.filter(d=>d.lvl==='err').length;
  b.textContent=list.length?list.length:'OK'; b.className='badge '+(errs?'err':list.length?'':'ok');
  if(!list.length){ box.innerHTML='<div class="banner ok">✓ Sin interferencias. Todos los componentes entran en la tapa.</div>'; return; }
  box.innerHTML=list.map((d,i)=>`<div class="drc ${d.lvl}" data-i="${i}">${d.lvl==='err'?'⛔':'⚠'} <span>${esc(d.msg)}</span></div>`).join('');
  box.querySelectorAll('.drc').forEach(x=>x.addEventListener('click',()=>{ sel=new Set(list[+x.dataset.i].ids); render(); renderProps(); }));
}
function renderHoleTable(){
  const it=drillItems(); $('#holes-badge').textContent=it.length;
  if(!it.length){ $('#holes').innerHTML='<div class="empty">Sin perforaciones.</div>'; return; }
  let h=`<table class="ht"><tr><th>Ref.</th><th>Medida</th><th class="r">X</th><th class="r">Y</th></tr>`;
  it.forEach(i=>h+=`<tr data-id="${i.el?i.el.id:''}"><td>${esc(i.tag)}</td><td>${esc(cutText(i.cut))}${i.rot?` ∠${i.rot}°`:''}</td><td class="r">${fmt(i.x,1)}</td><td class="r">${fmt(uY(i.y),1)}</td></tr>`);
  $('#holes').innerHTML=h+'</table><p class="hint">Cotas en mm desde el origen ('+(S.origin==='bl'?'inferior':'superior')+' izquierdo) a los centros.</p>';
  $('#holes').querySelectorAll('tr[data-id]').forEach(r=>r.addEventListener('click',()=>{ if(r.dataset.id){ sel=new Set([r.dataset.id]); render(); renderProps(); } }));
}

/* ---------------- propiedades ---------------- */
const F=(label,inner)=>`<div class="row"><label>${label}</label>${inner}</div>`;
const NUM=(p,v,step,unit,extra)=>`<input type="number" data-p="${p}" step="${step||0.5}" value="${n(+v)}"${extra||''}><span class="unit">${unit||'mm'}</span>`;
function getPath(o,p){ return p.split('.').reduce((a,k)=>a==null?a:a[k],o); }
function setPath(o,p,v){ const ks=p.split('.'); let a=o; for(let i=0;i<ks.length-1;i++){ if(a[ks[i]]==null)a[ks[i]]={}; a=a[ks[i]]; } a[ks[ks.length-1]]=v; }
const YP=new Set(['y','cy','y1','y2']);

function renderProps(){
  if(S.view.module==='sch'){ schProps(); return; }
  if(S.view.module==='int'){ Interior.props(); return; }
  const box=$('#props'), els=selEls();
  if(!els.length){
    box.innerHTML=`<div class="empty">Ningún elemento seleccionado.</div><div class="infobox"><b>Atajos</b><br><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> vistas · <kbd>V</kbd> seleccionar · <kbd>Ctrl+Z/Y</kbd> deshacer/rehacer<br><kbd>Ctrl+C/V</kbd> copiar/pegar · <kbd>Ctrl+D</kbd> duplicar · <kbd>Supr</kbd> borrar<br><kbd>R</kbd> rotar 90° · flechas mover · <kbd>Espacio</kbd>+arrastrar o botón central: desplazar · rueda: zoom</div>`;
    return;
  }
  if(els.length>1){ renderMultiProps(box,els); return; }
  const el=els[0]; let h='';
  if(el.type==='comp') h=compProps(el).replace('<div class="row">',Reemplazar.boton+'<div class="row">'); else h=shapeProps(el);
  h+=`<div class="divider"></div><div class="row" style="gap:6px;flex-wrap:wrap">
      <button class="btn sm" id="el-dup">Duplicar</button><button class="btn sm" id="el-rot">Rotar 90°</button>
      <button class="btn sm" id="el-front">Al frente</button><button class="btn sm" id="el-back">Al fondo</button></div>`;
  if(el.type==='comp') h+=`<div class="sub">Repetir en matriz</div><div class="row"><label>Columnas × filas</label><div class="two" style="flex:0 0 auto"><input type="number" id="ar-c" value="3" min="1" style="width:50px"><input type="number" id="ar-r" value="1" min="1" style="width:50px"></div></div>
      <div class="row"><label>Paso X / Y</label><div class="two" style="flex:0 0 auto"><input type="number" id="ar-dx" value="${n(Math.max(40,dimsOf(zoneOf(el))[0]+10))}" style="width:58px"><input type="number" id="ar-dy" value="${n(Math.max(40,dimsOf(zoneOf(el))[1]+15))}" style="width:58px"></div><span class="unit">mm</span></div>
      <button class="btn sm" id="ar-go" style="width:100%;justify-content:center">Crear matriz</button>`;
  h+=`<button class="btn sm danger" id="el-del" style="width:100%;justify-content:center;margin-top:10px">Eliminar</button>`;
  box.innerHTML=h;
  bindProps(box,el); if(el.type!=='comp') bindShapeExtras(box,el);
  $('#el-del').onclick=()=>delSel();
  $('#el-dup').onclick=()=>duplicateSel();
  $('#el-rot').onclick=()=>rotateSel(90);
  $('#el-front').onclick=()=>{ S.elements=S.elements.filter(x=>x!==el); S.elements.push(el); commit(); render(); };
  $('#el-back').onclick=()=>{ S.elements=S.elements.filter(x=>x!==el); S.elements.unshift(el); commit(); render(); };
  if($('#ar-go')) $('#ar-go').onclick=()=>makeArray(el,+$('#ar-c').value,+$('#ar-r').value,+$('#ar-dx').value,+$('#ar-dy').value);
}
function compProps(el){
  const d=LIB[el.kind], c=cutOf(el), b=bodyOf(el), holes=holesOf(el), mode=S.view.mode;
  RC.defs=new Map(); RC.pfx='p'; const tmp={...deep(el),label:{...el.label,text:''},tag:''};
  const inner=compMarkup(tmp,'layout',{}); const g=compGeom({...tmp,rot:0}); const p=2;
  let h=`<div class="ptitle"><svg viewBox="${n(-g.zhw-p)} ${n(-g.zhh-p)} ${n(2*g.zhw+2*p)} ${n(2*g.zhh+2*p)}"><defs>${[...RC.defs.values()].join('')}</defs><g transform="translate(${-el.x},${-el.y})">${inner}</g></svg><div><b>${esc(d.name)}</b><small>Calado ${cutText(c)}${holes.length?` + ${holes.length}×Ø${fmt(holes[0][2])}`:''} · frente ${cutText(b)}</small></div></div>`;
  // tipo asignado (misma perforación primero)
  const same=Object.values(LIB).filter(x=>sameCut(call(x.cut,{p:x.params}),c)&&x.key!==el.kind);
  let opts=`<option value="${el.kind}" selected>${esc(d.name)}</option>`;
  if(same.length) opts+=`<optgroup label="Misma perforación (${esc(cutText(c))})">`+same.map(x=>`<option value="${x.key}">${esc(x.name)}</option>`).join('')+'</optgroup>';
  CATS.forEach(([cat,cn])=>{ const ks=Object.values(LIB).filter(x=>x.cat===cat&&x.key!==el.kind&&!same.includes(x)); if(ks.length) opts+=`<optgroup label="${esc(cn)}">`+ks.map(x=>`<option value="${x.key}">${esc(x.name)}</option>`).join('')+'</optgroup>'; });
  h+=F(mode==='drill'?'Componente asignado':'Tipo',`<select data-p="kind" style="width:170px">${opts}</select>`);
  h+=F('Designación',`<input type="text" data-p="tag" value="${esc(el.tag)}" style="width:80px">`);
  if(d.colors){ h+=`<div class="row"><label>Color</label><div class="swatches">${d.colors.map(k=>`<span class="sw${el.color===k?' on':''}" data-color="${k}" title="${COLOR_NAME[k]}" style="background:${COLORS[k]}"></span>`).join('')}<input type="color" data-p="color" title="Color a elección" value="${COLORS[el.color]?COLORS[el.color]:el.color}" style="width:26px;height:22px;padding:1px"></div></div>`; }
  d.pdefs.forEach(pd=>{
    const v=el.p[pd.k]??'';
    if(pd.t==='sel') h+=F(pd.l,`<select data-p="p.${pd.k}">${pd.o.map(([val,lab])=>`<option value="${esc(val)}"${String(v)===String(val)?' selected':''}>${esc(lab)}</option>`).join('')}</select>`);
    else if(pd.t==='num') h+=F(pd.l,`<input type="number" data-p="p.${pd.k}" data-str="1" step="0.1" value="${esc(v)}">`);
    else h+=F(pd.l,`<input type="text" data-p="p.${pd.k}" value="${esc(v)}">`);
  });
  h+=`<div class="sub">Posición (centro)</div>`;
  h+=F('X',NUM('x',el.x,0.5))+F('Y',NUM('y',uY(el.y),0.5));
  h+=F('Rotación',`<div class="seg" style="width:170px">${[0,90,180,270].map(a=>`<button data-rot="${a}" class="${(el.rot||0)===a?'on':''}">${a}°</button>`).join('')}</div>`);
  const L=el.label;
  h+=`<div class="sub">Rótulo / leyenda</div>`;
  h+=`<textarea data-p="label.text" rows="2" placeholder="Texto (Enter = nueva línea)">${esc(L.text)}</textarea>`;
  h+=F('Ubicación',`<div class="seg" style="width:170px">${[['below','Abajo'],['above','Arriba'],['left','Izq.'],['right','Der.'],['none','—']].map(([k,l])=>`<button data-lpos="${k}" class="${L.pos===k?'on':''}">${l}</button>`).join('')}</div>`);
  h+=F('Tamaño / separación',`<div class="two" style="flex:0 0 auto"><input type="number" data-p="label.pt" step="0.5" min="3" value="${L.pt}" style="width:54px"><input type="number" data-p="label.gap" step="0.5" value="${L.gap??2}" style="width:54px"></div><span class="unit">pt/mm</span>`);
  h+=F('Fuente',`<select data-p="label.fam" style="width:110px"><option value="sans"${L.fam!=='narrow'?' selected':''}>Sans</option><option value="narrow"${L.fam==='narrow'?' selected':''}>Sans condensada</option></select>`);
  h+=`<label class="chk"><input type="checkbox" data-p="label.bold"${L.bold?' checked':''}> Negrita</label>`;
  h+=`<label class="chk"><input type="checkbox" data-p="label.plate"${L.plate?' checked':''}> Portaleyenda (recuadro)</label>`;
  h+=F('Color texto / recuadro',`<label class="chk" style="margin:0"><input type="checkbox" data-p="label.auto"${!L.color?' checked':''}>auto</label><input type="color" data-p="label.color" value="${L.color||inkOf()}"><input type="color" data-p="label.plateFill" value="${L.plateFill||'#ffffff'}">`);
  return h;
}
function bindProps(box,el){
  box.querySelectorAll('[data-p]').forEach(inp=>{
    const ev=(inp.type==='checkbox'||inp.tagName==='SELECT'||inp.type==='color')?'change':'input';
    inp.addEventListener(ev,()=>applyProp(el,inp));
    if(inp.type==='color') inp.addEventListener('input',()=>applyProp(el,inp,true));
  });
  box.querySelectorAll('[data-color]').forEach(s=>s.addEventListener('click',()=>{
    const old=el.color; el.color=s.dataset.color;
    if(el.label&&el.label.text===defaultLabel(el.kind,old,el.p)) el.label.text=defaultLabel(el.kind,el.color,el.p);
    commit(); render(); renderProps(); }));
  box.querySelectorAll('[data-rot]').forEach(b=>b.addEventListener('click',()=>{ el.rot=+b.dataset.rot; commit(); render(); renderProps(); }));
  box.querySelectorAll('[data-lpos]').forEach(b=>b.addEventListener('click',()=>{ el.label.pos=b.dataset.lpos; commit(); render(); renderProps(); }));
}
function applyProp(el,inp,live){
  const p=inp.dataset.p;
  if(p==='kind'){ changeKind(el,inp.value); commit(); render(); renderProps(); return; }
  if(p==='bg-on'){ el.bg=inp.checked?(el.bg||'#ffff88'):''; commit(); render(); renderProps(); return; }
  if(p==='label.auto'){ el.label.color=inp.checked?'':inkOf(); commit(); render(); renderProps(); return; }
  if(inp.type==='checkbox'){ setPath(el,p,inp.checked); commit(); render(); if(['showAxes','cut'].includes(p)) renderProps(); return; }
  let v=inp.value;
  if(inp.type==='number'&&!inp.dataset.str){ v=parseFloat(v); if(isNaN(v))return; if(YP.has(p)) v=iY(v); }
  if(p==='label.color'){ el.label.color=v; const a=$('#props [data-p="label.auto"]'); if(a)a.checked=false; }
  else { const before=el.type==='comp'?defaultLabel(el.kind,el.color,el.p):null; setPath(el,p,v);
    if(el.type==='comp'&&p.startsWith('p.')&&el.label.text===before){ el.label.text=defaultLabel(el.kind,el.color,el.p); const t=$('#props [data-p="label.text"]'); if(t)t.value=el.label.text; } }
  if(p==='text') el.name='Texto: '+String(el.text||'').slice(0,16);
  render(); if(!live) commit();
}
function changeKind(el,k){
  const od=LIB[el.kind], nd=LIB[k]; const oldDefLabel=defaultLabel(el.kind,el.color,el.p);
  el.kind=k; el.name=nd.name;
  const np=deep(nd.params); Object.keys(np).forEach(key=>{ if(el.p[key]!=null&&nd.pdefs.find(x=>x.k===key&&x.t!=='sel')) np[key]=el.p[key]; }); el.p=np;
  if(nd.colors){ if(!nd.colors.includes(el.color)) el.color=nd.color||nd.colors[0]; } else el.color=null;
  if(od.prefix!==nd.prefix&&(!el.tag||new RegExp('^'+od.prefix+'\\d+$').test(el.tag))) el.tag=nextTag(nd.prefix);
  if(el.label.text===oldDefLabel) el.label.text=defaultLabel(k,el.color,el.p);
}
function syncPropsPos(){
  const els=selEls(); if(els.length!==1)return; const el=els[0], box=$('#props');
  ['x','y','cx','cy','x1','y1','x2','y2'].forEach(k=>{ const f=box.querySelector(`[data-p="${k}"]`); if(f&&document.activeElement!==f&&el[k]!=null) f.value=n(YP.has(k)?uY(el[k]):el[k]); });
}
function renderMultiProps(box,els){
  const ic={L:'<path d="M4 3v18M8 7h10v4H8zM8 13h6v4H8z"/>',HC:'<path d="M12 3v18M6 7h12v4H6zM8 13h8v4H8z"/>',R:'<path d="M20 3v18M6 7h10v4H6zM10 13h6v4h-6z"/>',T:'<path d="M3 4h18M7 8v10h4V8zM13 8v6h4V8z"/>',VC:'<path d="M3 12h18M7 6v12h4V6zM13 8v8h4V8z"/>',B:'<path d="M3 20h18M7 6v10h4V6zM13 10v6h4v-6z"/>',DH:'<path d="M4 4v16M20 4v16M9 8h2v8H9zM13 8h2v8h-2z"/>',DV:'<path d="M4 4h16M4 20h16M8 9v2h8V9zM8 13v2h8v-2z"/>'};
  const b=(k,t)=>`<button class="btn" data-al="${k}" title="${t}"><svg viewBox="0 0 24 24">${ic[k]}</svg></button>`;
  box.innerHTML=`<div class="infobox"><b>${els.length} elementos seleccionados</b><br>Arrastrá cualquiera para mover el grupo.</div>${els.some(e=>e.type==='comp')?Reemplazar.boton:''}
   <div class="sub">Alinear</div><div class="aligns">${b('L','Izquierda')}${b('HC','Centros verticales (misma X)')}${b('R','Derecha')}${b('DH','Distribuir horizontal')}${b('T','Arriba')}${b('VC','Centros horizontales (misma Y)')}${b('B','Abajo')}${b('DV','Distribuir vertical')}</div>
   <div class="sub">Espaciado fijo</div><div class="row"><label>Paso entre centros</label><input type="number" id="sp-v" value="40" step="1"><span class="unit">mm</span></div>
   <div class="row" style="gap:6px"><button class="btn sm" id="sp-h">Horizontal</button><button class="btn sm" id="sp-vv">Vertical</button></div>
   <div class="sub">Rótulos</div><div class="row"><label>Tamaño de todos</label><input type="number" id="ml-pt" value="9" step="0.5"><span class="unit">pt</span></div>
   <div class="sub">Agrupar</div><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm" id="el-box" title="Dibuja un recuadro de esquinas redondeadas alrededor de la selección">▢ Recuadrar</button><button class="btn sm" id="el-boxt">▢ Recuadrar con título</button><button class="btn sm" id="el-grp" title="Ctrl+G">Agrupar</button><button class="btn sm" id="el-ugrp" title="Ctrl+Shift+G">Desagrupar</button></div>
   <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn sm" id="el-dup">Duplicar</button><button class="btn sm" id="el-rot">Rotar 90°</button><button class="btn sm" id="el-ren">Renumerar</button></div>
   <button class="btn sm danger" id="el-del" style="width:100%;justify-content:center;margin-top:10px">Eliminar ${els.length} elementos</button>`;
  box.querySelectorAll('[data-al]').forEach(x=>x.addEventListener('click',()=>align(x.dataset.al)));
  $('#sp-h').onclick=()=>spaceFixed('h',+$('#sp-v').value); $('#sp-vv').onclick=()=>spaceFixed('v',+$('#sp-v').value);
  $('#ml-pt').onchange=()=>{ const v=+$('#ml-pt').value; selEls().forEach(e=>{ if(e.label) e.label.pt=v; }); commit(); render(); };
  $('#el-dup').onclick=()=>duplicateSel(); $('#el-rot').onclick=()=>rotateSel(90); $('#el-del').onclick=()=>delSel();
  $('#el-ren').onclick=()=>renumber();
  $('#el-box').onclick=()=>boxAround(''); $('#el-boxt').onclick=()=>boxAround('GRUPO'); $('#el-grp').onclick=groupSel; $('#el-ugrp').onclick=ungroupSel;
}
function centerOf(el){ if(el.type==='comp') return {x:el.x,y:el.y}; const b=elBBox(el,true); return {x:b.x+b.w/2,y:b.y+b.h/2}; }
function shiftEl(el,dx,dy){ const o=deep(el); moveTo(el,o,dx,dy); }
function align(k){
  const els=selEls(); if(els.length<2)return;
  const bx=els.map(e=>elBBox(e,true)), cs=els.map(centerOf);
  if(k==='L'){ const v=Math.min(...bx.map(b=>b.x)); els.forEach((e,i)=>shiftEl(e,v-bx[i].x,0)); }
  if(k==='R'){ const v=Math.max(...bx.map(b=>b.x+b.w)); els.forEach((e,i)=>shiftEl(e,v-bx[i].x-bx[i].w,0)); }
  if(k==='T'){ const v=Math.min(...bx.map(b=>b.y)); els.forEach((e,i)=>shiftEl(e,0,v-bx[i].y)); }
  if(k==='B'){ const v=Math.max(...bx.map(b=>b.y+b.h)); els.forEach((e,i)=>shiftEl(e,0,v-bx[i].y-bx[i].h)); }
  if(k==='HC'){ const v=cs.reduce((a,c)=>a+c.x,0)/cs.length; const r=snapv(v); els.forEach((e,i)=>shiftEl(e,r-cs[i].x,0)); }
  if(k==='VC'){ const v=cs.reduce((a,c)=>a+c.y,0)/cs.length; const r=snapv(v); els.forEach((e,i)=>shiftEl(e,0,r-cs[i].y)); }
  if(k==='DH'||k==='DV'){ const ax=k==='DH'?'x':'y'; const idx=els.map((e,i)=>i).sort((a,b)=>cs[a][ax]-cs[b][ax]);
    const a=cs[idx[0]][ax], b=cs[idx[idx.length-1]][ax], st=(b-a)/(idx.length-1);
    idx.forEach((i,j)=>{ const t=a+st*j; ax==='x'?shiftEl(els[i],t-cs[i].x,0):shiftEl(els[i],0,t-cs[i].y); }); }
  commit(); render();
}
function spaceFixed(dir,step){
  const els=selEls(); if(els.length<2||!step)return; const cs=els.map(centerOf); const ax=dir==='h'?'x':'y';
  const idx=els.map((e,i)=>i).sort((a,b)=>cs[a][ax]-cs[b][ax]); const a=cs[idx[0]][ax];
  idx.forEach((i,j)=>{ const t=a+step*j; ax==='x'?shiftEl(els[i],t-cs[i].x,0):shiftEl(els[i],0,t-cs[i].y); });
  commit(); render();
}
function renumber(){
  const els=selEls().filter(e=>e.type==='comp').sort((a,b)=>Math.abs(a.y-b.y)>5?a.y-b.y:a.x-b.x);
  const used={}; els.forEach(e=>e.tag='');
  els.forEach(e=>{ const pf=LIB[e.kind].prefix; if(!pf)return; e.tag=nextTag(pf); });
  commit(); render(); renderProps(); toast('Designaciones renumeradas (de izquierda a derecha, de arriba hacia abajo)');
}
function makeArray(el,cols,rows,dx,dy){
  cols=Math.max(1,Math.round(cols)); rows=Math.max(1,Math.round(rows)); const ids=[el.id];
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){ if(!r&&!c)continue;
    const cp=deep(el); cp.id=nextId(); cp.x=el.x+c*dx; cp.y=el.y+r*dy; cp.tag=nextTag(LIB[el.kind].prefix); S.elements.push(cp); ids.push(cp.id); }
  sel=new Set(ids); commit(); render(); renderProps(); toast(`Matriz creada: ${cols}×${rows}`);
}
function duplicateSel(off=10){
  const els=selEls(); if(!els.length)return; const ids=[];
  const gmap={}; els.forEach(el=>{ const c=deep(el); c.id=nextId(); if(c.grp) c.grp=gmap[c.grp]||(gmap[c.grp]=nextId()); moveTo(c,deep(el),off,off); if(c.type==='comp') c.tag=nextTag(LIB[c.kind].prefix); S.elements.push(c); ids.push(c.id); });
  sel=new Set(ids); commit(); render(); renderProps();
}
function delSel(){ if(!sel.size)return; S.elements=S.elements.filter(x=>!sel.has(x.id)); sel.clear(); commit(); render(); renderProps(); }
function rotateSel(a){ selEls().forEach(el=>{ if(el.type==='line'){ const cx=(el.x1+el.x2)/2, cy=(el.y1+el.y2)/2; [el.x1,el.y1]=rotPt(el.x1,el.y1,cx,cy,a); [el.x2,el.y2]=rotPt(el.x2,el.y2,cx,cy,a); }
  else if(el.type!=='circle') el.rot=((el.rot||0)+a)%360; }); commit(); render(); renderProps(); }

/* ---------------- estado / zoom ---------------- */
function updateStatus(){
  $('#st-mimic').textContent=`${fmt(S.mimic.w,1)} × ${fmt(S.mimic.h,1)} mm`;
  const sh=effectiveSheet(); $('#st-sheet').textContent=`${S.sheet.name==='custom'?'Pers.':S.sheet.name} ${sh.w}×${sh.h}`;
  $('#st-zoom').textContent=Math.round(S.view.scale/PX_PER_MM*100)+'%'; fbZoom.textContent=$('#st-zoom').textContent;
  $('#st-count').textContent=S.elements.filter(e=>e.type==='comp').length;
  $$('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.mode===S.view.mode));
  updateFitStatus(); updUndo();
}
function effectiveSheet(){
  let w,h; if(S.sheet.name==='custom'){ w=S.sheet.w; h=S.sheet.h; } else [w,h]=SHEETS[S.sheet.name];
  const o=S.sheet.orient;
  if(o==='auto'){ const land=S.mimic.w>S.mimic.h; if(land&&w<h)[w,h]=[h,w]; if(!land&&w>h)[w,h]=[h,w]; }
  else if(o==='landscape'&&w<h)[w,h]=[h,w]; else if(o==='portrait'&&w>h)[w,h]=[h,w];
  return {w,h};
}
function fitFor(ext){ const sh=effectiveSheet(), m=S.sheet.margin||0; const pw=sh.w-2*m, ph=sh.h-2*m;
  return {sh,pw,ph,fits:ext.w<=pw+0.01&&ext.h<=ph+0.01}; }
function drillExtent(){ const M=MARG.drill; return {x:-M[0],y:-M[1],w:S.mimic.w+M[0]+M[2],h:S.mimic.h+M[1]+M[3]}; }
function updateFitStatus(){
  const a=fitFor({w:S.mimic.w,h:S.mimic.h}), b=fitFor(drillExtent()), box=$('#fit-status');
  if(a.fits&&b.fits) box.innerHTML=`<div class="banner ok">✓ El mímico y el esquema acotado entran a escala 1:1.</div>`;
  else if(a.fits) box.innerHTML=`<div class="banner warn">⚠ El mímico entra a 1:1, pero el esquema con cotas (${fmt(drillExtent().w,0)}×${fmt(drillExtent().h,0)}) no. Al exportar podés elegir hoja más grande, mosaico o escala.</div>`;
  else box.innerHTML=`<div class="banner warn">⚠ El mímico (${fmt(S.mimic.w,0)}×${fmt(S.mimic.h,0)}) no entra en el área útil (${fmt(a.pw,0)}×${fmt(a.ph,0)}). Al exportar vas a poder elegir hoja más grande, mosaico a 1:1 o reducir a escala.</div>`;
}
function setZoom(s){ S.view.scale=Math.max(0.3,Math.min(14,s)); render(); }
function zoomAt(ns,cx,cy){ ns=Math.max(0.3,Math.min(14,ns)); const before=clientToMm({clientX:cx,clientY:cy}); S.view.scale=ns; render();
  const ctm=svg.getScreenCTM(); stage.scrollLeft+=(ctm.a*before.x+ctm.e)-cx; stage.scrollTop+=(ctm.d*before.y+ctm.f)-cy; }
function zoomCenter(f){ const r=stage.getBoundingClientRect(); zoomAt(S.view.scale*f,r.left+r.width/2,r.top+r.height/2); }
function zoomFit(){ if(S.view.module==='sch'){ const [W,H]=sheetWH(); setZoom(Math.min((stage.clientWidth-60)/W,(stage.clientHeight-60)/H)); return; } if(S.view.module==='int'){ const b=Interior.vb(); setZoom(Math.min((stage.clientWidth-90)/b.w,(stage.clientHeight-90)/b.h)); return; } const M=MARG[S.view.mode]||MARG.layout; const W=S.mimic.w+M[0]+M[2], H=S.mimic.h+M[1]+M[3]; setZoom(Math.min((stage.clientWidth-90)/W,(stage.clientHeight-90)/H)); }
$('#zoom-in').onclick=()=>zoomCenter(1.2); $('#zoom-out').onclick=()=>zoomCenter(1/1.2);
$('#zoom-100').onclick=()=>setZoom(PX_PER_MM); $('#zoom-fit').onclick=zoomFit;
stage.addEventListener('wheel',e=>{ e.preventDefault(); zoomAt(S.view.scale*(e.deltaY<0?1.12:1/1.12),e.clientX,e.clientY); },{passive:false});
stage.addEventListener('pointerdown',e=>{ if(e.target!==stage&&e.target.id!=='stage-inner')return; if(e.button===1||spaceDown){ startPan(e); return; } if(e.button===0&&tool==='select'&&sel.size){ sel.clear(); render(); renderProps(); } });
stage.addEventListener('pointermove',e=>{ if(pan) doPan(e); });
stage.addEventListener('pointerup',()=>{ pan=null; });

function setMode(m){ S.view.mode=m; ghost=null; renderLibrary(); render(); renderProps(); persist(); }
$$('#tabs button').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));

/* ---------------- controles globales ---------------- */
function on(id,ev,fn){ $(id).addEventListener(ev,fn); }
const upd=()=>{ render(); commit(); };
on('#mw','input',e=>{ S.mimic.w=clampNum(e.target.value,10,5000); Interior.sincro(); upd(); });
on('#mh','input',e=>{ S.mimic.h=clampNum(e.target.value,10,5000); Interior.sincro(); upd(); });
on('#mr','input',e=>{ S.mimic.r=clampNum(e.target.value,0,100); upd(); });
on('#mbg','input',e=>{ S.mimic.bg=e.target.value; render(); }); on('#mbg','change',()=>commit());
on('#autocontrast','change',e=>{ S.autocontrast=e.target.checked; upd(); });
on('#fix-on','change',e=>{ S.mimic.fix.on=e.target.checked; upd(); });
on('#fix-d','input',e=>{ S.mimic.fix.d=clampNum(e.target.value,1,30); upd(); });
on('#fix-i','input',e=>{ S.mimic.fix.inset=clampNum(e.target.value,1,200); upd(); });
on('#frame-on','change',e=>{ S.frame.on=e.target.checked; upd(); });
on('#frame-color','input',e=>{ S.frame.color=e.target.value; render(); }); on('#frame-color','change',()=>commit());
on('#frame-w','input',e=>{ S.frame.w=clampNum(e.target.value,0.1,20); upd(); });
on('#frame-inset','input',e=>{ S.frame.inset=clampNum(e.target.value,0,300); upd(); });
on('#grid-on','change',e=>{ S.grid.on=e.target.checked; upd(); });
on('#snap-on','change',e=>{ S.grid.snap=e.target.checked; commit(); });
on('#grid-step','input',e=>{ S.grid.step=clampNum(e.target.value,0.5,200); upd(); });
on('#grid-color','input',e=>{ S.grid.color=e.target.value; render(); }); on('#grid-color','change',()=>commit());
on('#origin','change',e=>{ S.origin=e.target.value; upd(); renderProps(); });
on('#sheet','change',e=>{ S.sheet.name=e.target.value; $('#custom-sheet').style.display=e.target.value==='custom'?'flex':'none'; if(e.target.value!=='custom')[S.sheet.w,S.sheet.h]=SHEETS[e.target.value]; upd(); });
on('#sheet-w','input',e=>{ S.sheet.w=clampNum(e.target.value,50,5000); upd(); });
on('#sheet-h','input',e=>{ S.sheet.h=clampNum(e.target.value,50,5000); upd(); });
on('#sheet-orient','change',e=>{ S.sheet.orient=e.target.value; upd(); });
on('#sheet-margin','input',e=>{ S.sheet.margin=clampNum(e.target.value,0,100); upd(); });
$$('[data-proj]').forEach(i=>i.addEventListener('input',()=>{ S.project[i.dataset.proj]=i.value; commit(); }));
$$('[data-sec]>h3').forEach(h=>h.addEventListener('click',()=>h.parentElement.classList.toggle('collapsed')));

function syncControls(){
  $('#mw').value=S.mimic.w; $('#mh').value=S.mimic.h; $('#mr').value=S.mimic.r||0; $('#mbg').value=S.mimic.bg;
  $('#autocontrast').checked=S.autocontrast; $('#fix-on').checked=S.mimic.fix.on; $('#fix-d').value=S.mimic.fix.d; $('#fix-i').value=S.mimic.fix.inset;
  $('#frame-on').checked=S.frame.on; $('#frame-color').value=S.frame.color; $('#frame-w').value=S.frame.w; $('#frame-inset').value=S.frame.inset;
  $('#grid-on').checked=S.grid.on; $('#snap-on').checked=S.grid.snap; $('#grid-step').value=S.grid.step; $('#grid-color').value=S.grid.color;
  $('#origin').value=S.origin;
  $('#sheet').value=S.sheet.name; $('#custom-sheet').style.display=S.sheet.name==='custom'?'flex':'none';
  $('#sheet-w').value=S.sheet.w; $('#sheet-h').value=S.sheet.h; $('#sheet-orient').value=S.sheet.orient; $('#sheet-margin').value=S.sheet.margin;
  $$('[data-proj]').forEach(i=>i.value=S.project[i.dataset.proj]||'');
  if(S.view.module==='sch') schSyncControls();
  Interior.sincro();
}

/* ---------------- teclado ---------------- */
function onKeyDown(e){
  if(App.modo!=='func') return;
  const inField=['INPUT','TEXTAREA','SELECT'].includes((e.target&&e.target.tagName)||'');
  const ctrl=e.ctrlKey||e.metaKey;
  if(ctrl&&e.key.toLowerCase()==='s') return;
  if(ctrl&&e.key.toLowerCase()==='p'){ e.preventDefault(); $('#btn-pdf').click(); return; }
  if(e.key==='Escape') $$('.dd.open').forEach(d=>d.classList.remove('open'));
  if(inField) return;
  if(S.view.module==='sch'){ if(ctrl&&(e.key.toLowerCase()==='z'||e.key.toLowerCase()==='y')){} else if(e.key===' '){} else { if(schKey(e)) return; if(['1','2','3','r','v','t','l'].includes(e.key.toLowerCase())) return; } }
  if(S.view.module==='int'){ if(Interior.tecla(e)) return; }
  if(ctrl&&e.key.toLowerCase()==='z'&&!e.shiftKey){ e.preventDefault(); undo(); return; }
  if(ctrl&&(e.key.toLowerCase()==='y'||(e.key.toLowerCase()==='z'&&e.shiftKey))){ e.preventDefault(); redo(); return; }
  if(ctrl&&e.key.toLowerCase()==='c'){ clipboard=selEls().map(deep); if(clipboard.length) toast(`${clipboard.length} copiado(s)`); return; }
  if(ctrl&&e.key.toLowerCase()==='v'){ if(!clipboard||!clipboard.length)return; const ids=[];
    clipboard.forEach(o=>{ const c=deep(o); c.id=nextId(); moveTo(c,deep(o),10,10); if(c.type==='comp') c.tag=nextTag(LIB[c.kind].prefix); S.elements.push(c); ids.push(c.id); });
    clipboard=clipboard.map(o=>{ const c=deep(o); moveTo(c,deep(o),10,10); return c; }); sel=new Set(ids); commit(); render(); renderProps(); return; }
  if(ctrl&&e.key.toLowerCase()==='d'){ e.preventDefault(); duplicateSel(); return; }
  if(ctrl&&e.key.toLowerCase()==='g'){ e.preventDefault(); if(e.shiftKey) ungroupSel(); else groupSel(); return; }
  if(ctrl&&e.key.toLowerCase()==='a'){ e.preventDefault(); sel=new Set(S.elements.map(x=>x.id)); render(); renderProps(); return; }
  if(e.key==='Delete'||e.key==='Backspace'){ delSel(); return; }
  if(e.key==='Escape'){ if(polyDraft) finishPoly(); else if(tool!=='select') setTool('select'); else { sel.clear(); render(); renderProps(); } return; }
  if(e.key==='Enter'&&polyDraft){ finishPoly(); return; }
  if(e.key===' '){ spaceDown=true; stage.classList.add('panning'); e.preventDefault(); return; }
  if(e.key.startsWith('Arrow')&&sel.size){ e.preventDefault(); const st=e.shiftKey?10:e.altKey?0.1:1;
    const dx=e.key==='ArrowLeft'?-st:e.key==='ArrowRight'?st:0, dy=e.key==='ArrowUp'?-st:e.key==='ArrowDown'?st:0;
    selEls().forEach(el=>shiftEl(el,dx,dy)); commit(); render(); syncPropsPos(); return; }
  const k=e.key.toLowerCase();
  if(k==='1')setMode('layout'); else if(k==='2')setMode('print'); else if(k==='3')setMode('drill');
  else if(k==='v')setTool('select'); else if(k==='t')setTool('text'); else if(k==='l')setTool('line');
  else if(k==='r'&&sel.size) rotateSel(90);
  else if(k==='f') zoomFit();
}
function onKeyUp(e){ if(e.key===' '){ spaceDown=false; stage.classList.remove('panning'); } }
window.addEventListener('keydown',onKeyDown); window.addEventListener('keyup',onKeyUp);

/* ---------------- historial ---------------- */
let hist=[], hidx=-1, htimer=null;
function snapshot(){ const {view,...rest}=S; return JSON.stringify({S:rest,uid}); }
function commit(){ persist(); clearTimeout(htimer); htimer=setTimeout(pushHist,300); }
function pushHist(){ htimer=null; const s=snapshot(); if(hist[hidx]===s)return; hist=hist.slice(0,hidx+1); hist.push(s); if(hist.length>200)hist.shift(); hidx=hist.length-1; updUndo(); }
function flushHist(){ if(htimer){ clearTimeout(htimer); pushHist(); } }
function loadSnap(s){ const d=JSON.parse(s); const view=S.view; S=d.S; S.view=view; uid=d.uid; sel=new Set([...sel].filter(id=>getEl(id))); ssel=new Set([...ssel].filter(id=>S.sch&&(sgetI(id)||sgetW(id)))); syncControls(); render(); renderProps(); persist(); }
function undo(){ flushHist(); if(hidx>0){ hidx--; loadSnap(hist[hidx]); } }
function redo(){ flushHist(); if(hidx<hist.length-1){ hidx++; loadSnap(hist[hidx]); } }
function updUndo(){ $('#btn-undo').disabled=hidx<=0; $('#btn-redo').disabled=hidx>=hist.length-1; }
$('#btn-undo').onclick=undo; $('#btn-redo').onclick=redo;

/* ---------------- persistencia y archivos ---------------- */
function persist(){ App.funcCambio(); }
function migrate(d){
  let st=d.S; if(!st) return null;
  if(!st.v){ // proyecto de la versión anterior
    const n0=defaultState();
    st={...n0,...st,v:2,project:n0.project,origin:'tl',mimic:{...n0.mimic,...st.mimic},view:{...n0.view,...(st.view||{})}};
    st.elements=(st.elements||[]).map(e=>{
      if(e.type==='circle'||e.type==='rect') return {...e,cut:true};
      if(e.type==='text') return {...e,fam:'sans'};
      return e; });
    delete st.sel;
  }
  st.mimic.fix=st.mimic.fix||{on:false,d:5,inset:10};
  st.project=st.project||defaultState().project;
  st.view=st.view||{scale:2,mode:'layout'}; st.view.module=st.view.module||'mimic';
  st.sch=st.sch||schDefault();
  return gabRevisar(st);
}
function restore(){
  try{ let raw=localStorage.getItem(STORE_KEY)||localStorage.getItem('mimicolab'); if(!raw)return false;
    const d=JSON.parse(raw), st=migrate(d); if(st){ S=st; uid=d.uid||1; return true; } }catch(_){}
  return false;
}
function download(name,data,type){ const blob=data instanceof Blob?data:new Blob([data],{type}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); }
function fileBase(){ return (S.project.drawing||'mimico').replace(/[^\w\-.]+/g,'_')+(S.project.rev?`_rev${S.project.rev}`:''); }
function saveJSON(){ const {view,...rest}=S; download(fileBase()+'.mimico.json',JSON.stringify({app:'MIMICO-LAB',S:{...rest,view},uid},null,1),'application/json'); toast('Tablero descargado'); }
$('#btn-save').onclick=saveJSON;
$('#btn-load').onclick=()=>$('#file-load').click();
$('#file-load').addEventListener('change',e=>{ const f=e.target.files[0]; if(!f)return; const r=new FileReader();
  r.onload=()=>{ try{ const d=JSON.parse(r.result); const st=migrate(d); if(!st) throw 0; S=st; uid=d.uid||1; sel.clear(); ssel.clear(); setModule(S.view.module||'mimic'); syncControls(); renderLibrary(); render(); renderProps(); commit(); zoomFit(); toast('Tablero cargado en este documento'); }catch(err){ alert('Archivo inválido'); } };
  r.readAsText(f); e.target.value=''; });
$('#btn-new').onclick=()=>{ if(!confirm('¿Vaciar este tablero y empezar de cero? Podés volver atrás con Deshacer.'))return;
  const mod=S.view.module; S=defaultState(); Interior.limpiar(); S.view.module=mod; uid=1; sel.clear(); ssel.clear(); syncControls(); if(mod==='sch') schSetTool('select'); else setTool('select'); renderLibrary(); render(); renderProps(); commit(); zoomFit(); };

