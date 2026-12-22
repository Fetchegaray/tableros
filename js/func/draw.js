/* ===== draw.js ===== */
/* =====================================================================
   Dibujo en el mímico: rectángulos con esquinas/lados redondeados, recuadros
   con título, líneas rectas y curvas con flechas, polilíneas, curvas suaves,
   cuadros de texto, manijas de edición, agrupar y recuadrar.
   ===================================================================== */
const DASH={ solid:'', dash:'3 1.6', dot:'0.05 1.3', dashdot:'5 1.3 0.05 1.3' };
function dashAttr(el,mode){ const d=DASH[el.dash||'solid']; if(!d) return ''; return ` stroke-dasharray="${d}"${el.dash==='dot'||el.dash==='dashdot'?' stroke-linecap="round"':''}`; }
function rectRadii(el){
  const R0=el.rmode==='full'?Math.min(el.w,el.h)/2:Math.max(0,+el.r||0);
  const c=el.corners||[1,1,1,1]; return c.map(f=>f?Math.min(R0,el.w/2,el.h/2):0);
}
/* rectángulo con radio por esquina [sup-izq, sup-der, inf-der, inf-izq]; gap=[x1,x2] deja un hueco en el lado superior para el título */
function rr4(x,y,w,h,r,gap){
  const [a,b,c,d]=r;
  const tail=` H${n(x+w-b)}`+(b?` A${n(b)},${n(b)} 0 0 1 ${n(x+w)},${n(y+b)}`:'')+` V${n(y+h-c)}`+(c?` A${n(c)},${n(c)} 0 0 1 ${n(x+w-c)},${n(y+h)}`:'')
    +` H${n(x+d)}`+(d?` A${n(d)},${n(d)} 0 0 1 ${n(x)},${n(y+h-d)}`:'')+` V${n(y+a)}`+(a?` A${n(a)},${n(a)} 0 0 1 ${n(x+a)},${n(y)}`:'');
  if(gap) return `M${n(gap[1])},${n(y)}`+tail+` H${n(gap[0])}`;
  return `M${n(x+a)},${n(y)}`+tail+' Z';
}
function rectTitle(el){
  if(!el.title) return null;
  const size=(+el.titlePt||10)*MM_PER_PT, o={size,bold:el.titleBold!==false,fam:el.titleFam==='narrow'?'narrow':'sans'};
  const w=tw(el.title,o), r=rectRadii(el), lo=el.x+r[0]+2.5, hi=el.x+el.w-r[1]-2.5;
  let tx=el.titlePos==='tc'?el.x+el.w/2-w/2:el.titlePos==='tr'?hi-w-1.2:lo+1.2;
  const gap=[tx-1.2,tx+w+1.2]; const ok=gap[0]>=el.x+r[0]-0.01&&gap[1]<=el.x+el.w-r[1]+0.01&&w>0;
  return {o,w,tx,gap:ok?gap:null,size};
}
function quadCtrl(el){ const mx=(el.x1+el.x2)/2, my=(el.y1+el.y2)/2, dx=el.x2-el.x1, dy=el.y2-el.y1, L=Math.hypot(dx,dy)||1, b=+el.bend||0;
  return [mx-dy/L*2*b, my+dx/L*2*b]; }
function arrowHead(tip,from,sz,col){ const a=Math.atan2(tip[1]-from[1],tip[0]-from[0]), w=sz*0.42;
  const bx=tip[0]-sz*Math.cos(a), by=tip[1]-sz*Math.sin(a);
  return `<polygon points="${n(tip[0])},${n(tip[1])} ${n(bx-w*Math.sin(a))},${n(by+w*Math.cos(a))} ${n(bx+w*Math.sin(a))},${n(by-w*Math.cos(a))}" fill="${col}" stroke="none"/>`; }
function smoothPath(P,closed){
  const N=P.length; if(N<3) return 'M'+P.map(p=>`${n(p.x)},${n(p.y)}`).join(' L');
  const g=i=>closed?P[(i+N)%N]:P[Math.max(0,Math.min(N-1,i))];
  let d=`M${n(P[0].x)},${n(P[0].y)}`; const last=closed?N:N-1;
  for(let i=0;i<last;i++){ const p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2);
    d+=` C${n(p1.x+(p2.x-p0.x)/6)},${n(p1.y+(p2.y-p0.y)/6)} ${n(p2.x-(p3.x-p1.x)/6)},${n(p2.y-(p3.y-p1.y)/6)} ${n(p2.x)},${n(p2.y)}`; }
  return d+(closed?' Z':'');
}
/* markup de formas libres en layout / print / laser */
function drawShape(el,mode,o){
  const L=mode==='laser', id=L?'':`class="el" data-id="${el.id}"`;
  const st=L?'#000000':el.stroke, fl=el.filled?(L?'#000000':el.fill):'none', sw=n(el.strokeW), da=dashAttr(el);
  const showAx=!L&&el.showAxes&&(o.ui||o.axes);
  if(el.type==='circle'){
    let s=`<g ${id}>`+`<circle cx="${n(el.cx)}" cy="${n(el.cy)}" r="${n(el.d/2)}" fill="${fl}" stroke="${st}" stroke-width="${sw}"${da}/>`;
    if(showAx) s+=axesLocal(el.d,el.d,el.axisColor||'#222',el.cx,el.cy);
    return s+'</g>';
  }
  if(el.type==='rect'){
    const r=rectRadii(el), T=rectTitle(el);
    let s=`<g ${id} transform="rotate(${el.rot||0},${n(el.x+el.w/2)},${n(el.y+el.h/2)})">`;
    if(el.filled) s+=`<path d="${rr4(el.x,el.y,el.w,el.h,r)}" fill="${fl}" stroke="none"/>`;
    if(+el.strokeW>0) s+=`<path d="${rr4(el.x,el.y,el.w,el.h,r,T&&T.gap?T.gap:null)}" fill="none" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"${da}/>`;
    if(T){ const tc=L?'#000':(el.titleColor||el.stroke);
      s+=txt(el.title,T.tx,el.y,{...T.o,vb:'middle',fill:tc,laser:L}); }
    if(showAx) s+=axesLocal(el.w,el.h,el.axisColor||'#222',el.x+el.w/2,el.y+el.h/2);
    return s+'</g>';
  }
  if(el.type==='text'){
    const t=textGeom(el); let s=`<g ${id} transform="translate(${n(el.x)},${n(el.y)}) rotate(${el.rot||0})">`;
    if(el.frame) s+=`<path d="${rr4(0,0,t.w,t.h,[0,0,0,0].map(()=>Math.min(+el.fr||0,t.w/2,t.h/2)))}" fill="${el.bg&&!L?el.bg:'none'}" stroke="${L?'#000':(el.frameColor||el.color)}" stroke-width="${n(+el.frameW||0.4)}"${dashAttr(el)}/>`;
    else if(el.bg&&!L) s+=R(-0.5,-0.5,t.w+1,t.h+1,0,el.bg);
    const ax=el.align==='center'?t.p+t.iw/2:el.align==='right'?t.p+t.iw:t.p, anchor=el.align==='center'?'middle':el.align==='right'?'end':'start';
    const y0=el.frame&&el.valign==='middle'?(t.h-t.th)/2:t.p;
    t.lines.forEach((ln,i)=>{ s+=txt(ln,ax,y0+i*t.lh,{...t.o,anchor,vb:'top',fill:el.color,laser:L}); });
    return s+'</g>';
  }
  if(el.type==='polygon'){
    if(!el.points.length) return '';
    const [pcx,pcy]=polyCenter(el), closed=el.closed!==false;
    const d=el.smooth?smoothPath(el.points,closed):'M'+el.points.map(p=>`${n(p.x)},${n(p.y)}`).join(' L')+(closed?' Z':'');
    let s=`<g ${id} transform="translate(${n(el.x)},${n(el.y)}) rotate(${el.rot||0},${n(pcx)},${n(pcy)})"><path d="${d}" fill="${closed?fl:'none'}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${da}/>`;
    if(!closed&&el.points.length>1&&el.arrow&&el.arrow!=='none'){ const P=el.points, sz=Math.max(2.2,el.strokeW*4);
      if(el.arrow==='end'||el.arrow==='both') s+=arrowHead([P[P.length-1].x,P[P.length-1].y],[P[P.length-2].x,P[P.length-2].y],sz,st);
      if(el.arrow==='start'||el.arrow==='both') s+=arrowHead([P[0].x,P[0].y],[P[1].x,P[1].y],sz,st); }
    return s+'</g>';
  }
  if(el.type==='line'){
    const bend=+el.bend||0, c=quadCtrl(el);
    const d=bend?`M${n(el.x1)},${n(el.y1)} Q${n(c[0])},${n(c[1])} ${n(el.x2)},${n(el.y2)}`:`M${n(el.x1)},${n(el.y1)} L${n(el.x2)},${n(el.y2)}`;
    let s=`<g ${id}><path d="${d}" fill="none" stroke="${st}" stroke-width="${sw}" stroke-linecap="round"${da}/>`;
    const sz=Math.max(2.2,el.strokeW*4), from2=bend?c:[el.x1,el.y1], from1=bend?c:[el.x2,el.y2];
    if(el.arrow==='end'||el.arrow==='both') s+=arrowHead([el.x2,el.y2],from2,sz,st);
    if(el.arrow==='start'||el.arrow==='both') s+=arrowHead([el.x1,el.y1],from1,sz,st);
    if(o.ui&&!L) s+=`<path d="${d}" fill="none" stroke="transparent" stroke-width="${n(Math.max(2,el.strokeW+1.5))}"/>`;
    return s+'</g>';
  }
  return '';
}

/* ---------------- creación ---------------- */
function makeShape(type,x,y,variant){
  const ink=inkOf();
  const base={id:nextId(),type,name:'',rot:0,fill:'#ffffff',stroke:ink,strokeW:0.5,filled:false,cut:false,showAxes:false,axisColor:luminance(ink)>0.5?'#222222':'#ffffff',dash:'solid'};
  if(type==='circle') return {...base,cx:x,cy:y,d:22,name:'Círculo'};
  if(type==='rect'){ const r={...base,x:x-30,y:y-20,w:60,h:40,r:3,rmode:'r',corners:[1,1,1,1],title:'',titlePt:10,titlePos:'tl',titleBold:true,titleColor:'',name:'Rectángulo'};
    if(variant==='group'){ r.title='GRUPO'; r.name='Recuadro con título'; r.strokeW=0.6; r.w=80; r.h=50; r.x=x-40; r.y=y-25; }
    return r; }
  if(type==='text'){ const t={...base,x,y,text:'TEXTO',fam:'sans',style:'bold',pt:14,color:ink,bg:'',boxW:0,align:'left',filled:false,name:'Texto: TEXTO',frame:false,frameColor:'',frameW:0.4,pad:2,fr:1.5,valign:'top'};
    if(variant==='box'){ Object.assign(t,{text:'Cuadro de texto',style:'normal',pt:10,boxW:50,frame:true,align:'center',name:'Cuadro de texto',x:x-25,y:y-6}); }
    return t; }
  if(type==='polygon'){ const p={...base,x:0,y:0,points:[],filled:false,fill:'#dddddd',name:'Forma libre',closed:true,smooth:false,arrow:'none'};
    if(variant==='polyline'){ p.closed=false; p.name='Polilínea'; } if(variant==='curve'){ p.closed=false; p.smooth=true; p.name='Curva'; }
    return p; }
  if(type==='line') return {...base,x1:x-20,y1:y,x2:x+20,y2:y,strokeW:0.8,name:'Línea',bend:0,arrow:'none'};
}

/* ---------------- propiedades ---------------- */
const CORNER_PRESETS=[['Ninguna',[0,0,0,0],'r'],['Todas',[1,1,1,1],'r'],['Lado izq.',[1,0,0,1],'full'],['Lado der.',[0,1,1,0],'full'],['Arriba',[1,1,0,0],'full'],['Abajo',[0,0,1,1],'full'],['Cápsula',[1,1,1,1],'full']];
function lineStyleProps(el,withFill){
  let h=F('Color / grosor',`<input type="color" data-p="stroke" value="${el.stroke}"><input type="number" data-p="strokeW" step="0.1" min="0" value="${n(el.strokeW)}" style="width:58px"><span class="unit">mm</span>`);
  h+=F('Tipo de trazo',`<div class="seg" style="width:170px">${[['solid','───'],['dash','─ ─'],['dot','···'],['dashdot','─·─']].map(([k,l])=>`<button data-dash="${k}" class="${(el.dash||'solid')===k?'on':''}">${l}</button>`).join('')}</div>`);
  if(withFill) h+=`<label class="chk"><input type="checkbox" data-p="filled"${el.filled?' checked':''}> Relleno</label>`+(el.filled?F('Color de relleno',`<input type="color" data-p="fill" value="${el.fill}">`):'');
  return h;
}
function arrowProps(el){ return F('Flechas',`<div class="seg" style="width:170px">${[['none','—'],['start','◄─'],['end','─►'],['both','◄►']].map(([k,l])=>`<button data-arrow="${k}" class="${(el.arrow||'none')===k?'on':''}">${l}</button>`).join('')}</div>`); }
function shapeProps(el){
  let h=F('Nombre',`<input type="text" data-p="name" value="${esc(el.name)}">`);
  if(el.type==='rect'){
    h+=`<div class="sub">Medidas</div>`+F('Ancho × alto',`<div class="two" style="flex:0 0 auto"><input type="number" data-p="w" step="0.5" value="${n(el.w)}" style="width:62px"><input type="number" data-p="h" step="0.5" value="${n(el.h)}" style="width:62px"></div><span class="unit">mm</span>`)
      +F('X / Y (sup-izq)',`<div class="two" style="flex:0 0 auto"><input type="number" data-p="x" step="0.5" value="${n(el.x)}" style="width:62px"><input type="number" data-p="y" step="0.5" value="${n(uY(el.y))}" style="width:62px"></div><span class="unit">mm</span>`)
      +F('Rotación',NUM('rot',el.rot||0,1,'°'));
    const c=el.corners||[1,1,1,1];
    h+=`<div class="sub">Esquinas y lados redondeados</div><div class="row" style="flex-wrap:wrap;gap:4px">${CORNER_PRESETS.map((p,i)=>`<button class="btn sm" data-cpre="${i}">${p[0]}</button>`).join('')}</div>`;
    h+=`<div class="row" style="align-items:flex-start"><label>Esquinas</label><div class="cgrid">${['Sup. izq.','Sup. der.','Inf. izq.','Inf. der.'].map((l,i)=>{ const k=[0,1,3,2][i]; return `<label class="chk" style="margin:2px 0"><input type="checkbox" data-corner="${k}"${c[k]?' checked':''}>${l}</label>`; }).join('')}</div></div>`;
    h+=F('Radio',`<label class="chk" style="margin:0"><input type="checkbox" data-p="rfull"${el.rmode==='full'?' checked':''}>lado completo</label>${el.rmode==='full'?'':`<input type="number" data-p="r" step="0.5" min="0" value="${n(+el.r||0)}" style="width:58px"><span class="unit">mm</span>`}`);
    h+=`<div class="sub">Línea y relleno</div>`+lineStyleProps(el,true);
    h+=`<div class="sub">Título en el borde (agrupar)</div><input type="text" data-p="title" value="${esc(el.title||'')}" placeholder="Ej.: BOMBA 1 — sin título: vacío">`;
    if(el.title) h+=F('Posición',`<div class="seg" style="width:170px">${[['tl','Izq.'],['tc','Centro'],['tr','Der.']].map(([k,l])=>`<button data-tpos="${k}" class="${(el.titlePos||'tl')===k?'on':''}">${l}</button>`).join('')}</div>`)
      +F('Tamaño',`<input type="number" data-p="titlePt" step="0.5" min="4" value="${el.titlePt||10}"><span class="unit">pt</span>`)
      +`<label class="chk"><input type="checkbox" data-p="titleBold"${el.titleBold!==false?' checked':''}> Negrita</label>`;
  }
  if(el.type==='circle'){ h+=F('Diámetro Ø',NUM('d',el.d,0.5))+F('Centro X',NUM('cx',el.cx))+F('Centro Y',NUM('cy',uY(el.cy)))+`<div class="sub">Línea y relleno</div>`+lineStyleProps(el,true); }
  if(el.type==='line'){
    h+=F('X1 / Y1',`<div class="two" style="flex:0 0 auto"><input type="number" data-p="x1" step="0.5" value="${n(el.x1)}" style="width:62px"><input type="number" data-p="y1" step="0.5" value="${n(uY(el.y1))}" style="width:62px"></div>`)
      +F('X2 / Y2',`<div class="two" style="flex:0 0 auto"><input type="number" data-p="x2" step="0.5" value="${n(el.x2)}" style="width:62px"><input type="number" data-p="y2" step="0.5" value="${n(uY(el.y2))}" style="width:62px"></div>`)
      +F('Curvatura',NUM('bend',el.bend||0,0.5,'mm (0 = recta)'))+lineStyleProps(el,false)+arrowProps(el);
    h+=`<p class="hint">Arrastrá los extremos o la manija del centro para curvarla.</p>`;
  }
  if(el.type==='polygon'){
    h+=`<p class="hint">${el.points.length} vértices — arrastrá cada vértice con el mouse.</p>`
      +`<label class="chk"><input type="checkbox" data-p="closed"${el.closed!==false?' checked':''}> Cerrada</label><label class="chk"><input type="checkbox" data-p="smooth"${el.smooth?' checked':''}> Curva suave (pasa por los vértices)</label>`
      +F('Desplaz. X / Y',`<div class="two" style="flex:0 0 auto"><input type="number" data-p="x" step="0.5" value="${n(el.x)}" style="width:62px"><input type="number" data-p="y" step="0.5" value="${n(el.y)}" style="width:62px"></div>`)
      +F('Rotación',NUM('rot',el.rot||0,1,'°'))+lineStyleProps(el,el.closed!==false)+(el.closed===false?arrowProps(el):'');
  }
  if(el.type==='text'){
    h+=`<textarea data-p="text" rows="3">${esc(el.text)}</textarea>`;
    h+=F('Fuente',`<select data-p="fam"><option value="sans"${el.fam!=='narrow'?' selected':''}>Sans</option><option value="narrow"${el.fam==='narrow'?' selected':''}>Sans condensada</option></select>`);
    h+=F('Estilo',`<select data-p="style">${[['normal','Normal'],['bold','Negrita'],['italic','Itálica'],['bolditalic','Negrita itálica']].map(([v,l])=>`<option value="${v}"${el.style===v?' selected':''}>${l}</option>`).join('')}</select>`);
    h+=F('Tamaño',NUM('pt',el.pt,0.5,'pt'))+F('Alineación',`<div class="seg" style="width:170px">${[['left','Izq.'],['center','Centro'],['right','Der.']].map(([k,l])=>`<button data-align="${k}" class="${el.align===k?'on':''}">${l}</button>`).join('')}</div>`);
    h+=F('Ancho de caja',NUM('boxW',el.boxW,1,'mm (0=auto)'))+F('Color texto',`<input type="color" data-p="color" value="${el.color}">`);
    h+=`<div class="sub">Cuadro</div><label class="chk"><input type="checkbox" data-p="frame"${el.frame?' checked':''}> Marco alrededor del texto</label>`;
    if(el.frame) h+=F('Color / grosor marco',`<input type="color" data-p="frameColor" value="${el.frameColor||el.color}"><input type="number" data-p="frameW" step="0.1" min="0.1" value="${el.frameW||0.4}" style="width:58px"><span class="unit">mm</span>`)
      +F('Margen / radio',`<div class="two" style="flex:0 0 auto"><input type="number" data-p="pad" step="0.5" min="0" value="${el.pad??2}" style="width:58px"><input type="number" data-p="fr" step="0.5" min="0" value="${el.fr??1.5}" style="width:58px"></div><span class="unit">mm</span>`)
      +F('Tipo de trazo',`<div class="seg" style="width:170px">${[['solid','───'],['dash','─ ─'],['dot','···'],['dashdot','─·─']].map(([k,l])=>`<button data-dash="${k}" class="${(el.dash||'solid')===k?'on':''}">${l}</button>`).join('')}</div>`);
    h+=`<label class="chk"><input type="checkbox" data-p="bg-on"${el.bg?' checked':''}> Color de fondo</label>`; if(el.bg) h+=F('Fondo',`<input type="color" data-p="bg" value="${el.bg}">`);
    h+=F('X / Y',`<div class="two" style="flex:0 0 auto"><input type="number" data-p="x" step="0.5" value="${n(el.x)}" style="width:62px"><input type="number" data-p="y" step="0.5" value="${n(uY(el.y))}" style="width:62px"></div>`)+F('Rotación',NUM('rot',el.rot||0,1,'°'));
  }
  if(el.type==='circle'||el.type==='rect'){
    h+=`<div class="divider"></div><label class="chk"><input type="checkbox" data-p="cut"${el.cut?' checked':''}> <b>Es perforación / calado</b> (va al esquema y al corte)</label>`;
    h+=`<label class="chk"><input type="checkbox" data-p="showAxes"${el.showAxes?' checked':''}> Ejes y centro</label>`;
    if(el.showAxes) h+=F('Color ejes',`<input type="color" data-p="axisColor" value="${el.axisColor}">`);
  }
  if(el.grp) h+=`<div class="infobox" style="margin-top:8px">Forma parte de un grupo. <a href="#" id="ungrp" style="color:var(--accent2)">Desagrupar</a></div>`;
  return h;
}
function bindShapeExtras(box,el){
  const up=()=>{ commit(); render(); renderProps(); };
  box.querySelectorAll('[data-dash]').forEach(b=>b.onclick=()=>{ el.dash=b.dataset.dash; up(); });
  box.querySelectorAll('[data-arrow]').forEach(b=>b.onclick=()=>{ el.arrow=b.dataset.arrow; up(); });
  box.querySelectorAll('[data-tpos]').forEach(b=>b.onclick=()=>{ el.titlePos=b.dataset.tpos; up(); });
  box.querySelectorAll('[data-align]').forEach(b=>b.onclick=()=>{ el.align=b.dataset.align; up(); });
  box.querySelectorAll('[data-cpre]').forEach(b=>b.onclick=()=>{ const p=CORNER_PRESETS[+b.dataset.cpre]; el.corners=[...p[1]]; el.rmode=p[2]; if(p[2]==='r'&&!(+el.r)) el.r=3; up(); });
  box.querySelectorAll('[data-corner]').forEach(b=>b.onchange=()=>{ el.corners=el.corners||[1,1,1,1]; el.corners[+b.dataset.corner]=b.checked?1:0; up(); });
  const rf=box.querySelector('[data-p="rfull"]'); if(rf) rf.onchange=()=>{ el.rmode=rf.checked?'full':'r'; up(); };
  const ug=box.querySelector('#ungrp'); if(ug) ug.onclick=e=>{ e.preventDefault(); ungroupSel(); };
  ['frame','closed','smooth','title','filled'].forEach(k=>{ const i=box.querySelector(`[data-p="${k}"]`); if(i&&i.type==='checkbox') i.addEventListener('change',()=>renderProps()); });
  const ti=box.querySelector('[data-p="title"]'); if(ti) ti.addEventListener('change',()=>renderProps());
}

/* ---------------- manijas de edición ---------------- */
let hdrag=null;
function handlesMarkup(){
  if(tool!=='select'||sel.size!==1||drag||S.view.mode==='drill') return '';
  const el=selEls()[0]; if(!el||el.type==='comp') return '';
  const px=1/S.view.scale, hs=4*px; const H=[];
  if(el.type==='rect'&&!(el.rot%360)){ const x0=el.x,y0=el.y,x1=el.x+el.w,y1=el.y+el.h,xm=(x0+x1)/2,ym=(y0+y1)/2;
    [['nw',x0,y0],['n',xm,y0],['ne',x1,y0],['e',x1,ym],['se',x1,y1],['s',xm,y1],['sw',x0,y1],['w',x0,ym]].forEach(h=>H.push(h)); }
  if(el.type==='circle') H.push(['r',el.cx+el.d/2,el.cy]);
  if(el.type==='line'){ H.push(['p1',el.x1,el.y1],['p2',el.x2,el.y2]); const c=quadCtrl(el); H.push(['bend',((el.x1+el.x2)/2+c[0])/2,((el.y1+el.y2)/2+c[1])/2,1]); }
  if(el.type==='polygon'&&!(el.rot%360)) el.points.forEach((p,i)=>H.push(['v'+i,el.x+p.x,el.y+p.y,2]));
  if(el.type==='text'&&!(el.rot%360)){ const t=textGeom(el); H.push(['tw',el.x+t.w,el.y+t.h/2]); }
  return '<g>'+H.map(([k,x,y,shape])=> shape===1||shape===2
    ? `<circle class="hdl" data-h="${k}" cx="${n(x)}" cy="${n(y)}" r="${n(hs*0.9)}" fill="${shape===1?'#ff7a18':'#ffffff'}" stroke="#1a9bd0" stroke-width="${n(1.2*px)}" style="cursor:move"/>`
    : `<rect class="hdl" data-h="${k}" x="${n(x-hs)}" y="${n(y-hs)}" width="${n(2*hs)}" height="${n(2*hs)}" fill="#ffffff" stroke="#1a9bd0" stroke-width="${n(1.2*px)}" style="cursor:${({n:'ns',s:'ns',e:'ew',w:'ew',ne:'nesw',sw:'nesw',nw:'nwse',se:'nwse',tw:'ew',r:'ew'})[k]||'move'}-resize"/>`).join('')+'</g>';
}
function startHandle(h,m,e){ const el=selEls()[0]; hdrag={h,el,o:deep(el)}; svg.setPointerCapture(e.pointerId); }
function moveHandle(m,e){
  const el=hdrag.el, o=hdrag.o, h=hdrag.h, x=snapv(m.x,e), y=snapv(m.y,e);
  if(el.type==='rect'){ let x0=o.x,y0=o.y,x1=o.x+o.w,y1=o.y+o.h;
    if(/w/.test(h)) x0=Math.min(x,x1-1); if(/e/.test(h)) x1=Math.max(x,x0+1); if(/n/.test(h)) y0=Math.min(y,y1-1); if(/s/.test(h)) y1=Math.max(y,y0+1);
    el.x=x0; el.y=y0; el.w=n(x1-x0); el.h=n(y1-y0); }
  else if(el.type==='circle') el.d=Math.max(1,n(2*Math.hypot(x-el.cx,y-el.cy)));
  else if(el.type==='line'){ if(h==='p1'){ el.x1=x; el.y1=y; } else if(h==='p2'){ el.x2=x; el.y2=y; }
    else { const dx=el.x2-el.x1, dy=el.y2-el.y1, L=Math.hypot(dx,dy)||1; el.bend=Math.round(((m.x-(el.x1+el.x2)/2)*(-dy/L)+(m.y-(el.y1+el.y2)/2)*(dx/L))*2)/2; } }
  else if(el.type==='polygon'&&h[0]==='v') el.points[+h.slice(1)]={x:x-el.x,y:y-el.y};
  else if(el.type==='text'&&h==='tw') el.boxW=Math.max(5,n(x-el.x));
  scheduleRender();
}
function endHandle(){ hdrag=null; commit(); render(); renderProps(); }

/* ---------------- agrupar / recuadrar ---------------- */
function expandGroups(set){ const g=new Set(); S.elements.forEach(e=>{ if(set.has(e.id)&&e.grp) g.add(e.grp); }); if(g.size) S.elements.forEach(e=>{ if(e.grp&&g.has(e.grp)) set.add(e.id); }); return set; }
function groupSel(){ const els=selEls(); if(els.length<2){ toast('Seleccioná al menos 2 elementos'); return; } const g=nextId(); els.forEach(e=>e.grp=g); commit(); render(); renderProps(); toast(`Agrupados ${els.length} elementos (se mueven juntos)`); }
function ungroupSel(){ selEls().forEach(e=>delete e.grp); commit(); render(); renderProps(); toast('Grupo deshecho'); }
function boxAround(title){
  const els=selEls(); if(!els.length) return; const b=els.map(e=>elBBox(e)).reduce(boxUnion,null), m=4;
  const r=makeShape('rect',0,0); Object.assign(r,{x:snapv(b.x-m),y:snapv(b.y-m-(title?2:0)),r:3,title:title||'',strokeW:0.5,name:'Recuadro'});
  r.w=n(snapv(b.x+b.w+m)-r.x); r.h=n(snapv(b.y+b.h+m)-r.y);
  if(!title) r.title=''; S.elements.unshift(r);
  const g=els.find(e=>e.grp)?.grp||nextId(); els.forEach(e=>e.grp=g); r.grp=g;
  sel=new Set([r.id]); commit(); render(); renderProps(); toast('Recuadro creado y agrupado con la selección. Editá el título y las esquinas en Propiedades.',4000);
}

