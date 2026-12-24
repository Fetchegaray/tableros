/* ===== export.js ===== */
/* =====================================================================
   Exportaciones: PDF (layout + mímico + perforaciones + tablas),
   DXF / SVG para láser y CNC, CSV, e importación de DXF.
   ===================================================================== */
function openModal(title,body,buttons){
  $('#modal-title').textContent=title; $('#modal-body').innerHTML=body;
  const f=$('#modal-foot'); f.innerHTML='';
  buttons.forEach(b=>{ const x=document.createElement('button'); x.className='btn '+(b.cls||'ghost'); x.textContent=b.label; x.onclick=()=>{ if(b.keep!==true) closeModal(); b.fn&&b.fn(); }; f.appendChild(x); });
  $('#modal-bg').classList.add('show');
}
function closeModal(){ $('#modal-bg').classList.remove('show'); }
$('#modal-bg').addEventListener('click',e=>{ if(e.target.id==='modal-bg') closeModal(); });
function optHtml(grp,val,t,d,cur){ return `<div class="opt ${cur===val?'sel':''}" data-grp="${grp}" data-val="${val}"><span class="rad"></span><div><div class="t">${t}</div><div class="d">${d}</div></div></div>`; }
function bindOpts(store){ $('#modal-body').querySelectorAll('.opt').forEach(o=>o.addEventListener('click',()=>{ store[o.dataset.grp]=o.dataset.val;
  $('#modal-body').querySelectorAll(`.opt[data-grp="${o.dataset.grp}"]`).forEach(x=>x.classList.toggle('sel',x===o)); })); }
function busy(on,msg){ $('#busy').textContent=msg||'Generando…'; $('#busy').classList.toggle('show',on); }

/* ========================== PDF ========================== */
const PDFO={ layout:true, print:true, drill:true, tables:true, content:'axes', fit:'tile', bigger:'A2' };
$('#btn-pdf').onclick=()=>{
  if(S.view.module==='sch'){ schPDF(); return; }
  if(S.view.module==='int'){ Interior.pdf(); return; }
  const a=fitFor({w:S.mimic.w,h:S.mimic.h}), b=fitFor(drillExtent());
  const pg=(k,t,d)=>`<label class="pagechk"><input type="checkbox" data-pg="${k}"${PDFO[k]?' checked':''}><span><b>${t}</b><small>${d}</small></span></label>`;
  let h=`<div class="mtitle" style="margin-top:0">Páginas a incluir (en un solo PDF)</div><div class="pages">`
    +pg('layout','Layout con componentes','Vista realista + rótulo del plano. A escala normalizada que entre en la hoja.')
    +pg('print','Mímico para imprimir 1:1','Para autoadhesivo / imprenta: gráfica, leyendas y contornos de calado.')
    +pg('drill','Esquema de perforaciones 1:1','Calados, ejes, cotas por coordenadas y designaciones.')
    +pg('tables','Tablas y lista de materiales','Coordenadas de cada perforación, BOM y notas (A4).')+'</div>';
  h+=`<div class="mtitle">Contenido del mímico para imprimir</div>`;
  h+=optHtml('content','clean','Solo gráfica y contornos','Para la impresión final del autoadhesivo.',PDFO.content);
  h+=optHtml('content','axes','Gráfica + ejes y centros de calado','Ayuda a posicionar la mecha / sacabocados.',PDFO.content);
  h+=optHtml('content','marks','Gráfica + ejes + marcas de corte','Suma marcas de refilado en las esquinas.',PDFO.content);
  if(!a.fits||!b.fits){
    h+=`<div class="banner warn">⚠ ${!a.fits?'El mímico':'El esquema acotado'} no entra a 1:1 en la hoja ${S.sheet.name==='custom'?'personalizada':S.sheet.name} (${fmt(a.pw,0)}×${fmt(a.ph,0)} útil). ¿Cómo resolverlo?</div>`;
    h+=optHtml('fit','tile','Partir en hojas (mosaico 1:1)','Varias páginas con 10 mm de solape y marcas para empalmar. Mantiene la escala real.',PDFO.fit);
    h+=optHtml('fit','bigger','Usar una hoja más grande','Escala 1:1 intacta en una sola hoja (plotter).',PDFO.fit)
      +`<div class="row" style="margin-left:28px"><label>Hoja</label><select id="pdf-bigger">${['A3','A2','A1','A0'].map(s=>`<option value="${s}"${PDFO.bigger===s?' selected':''}>${s} — ${SHEETS[s][0]}×${SHEETS[s][1]}</option>`).join('')}</select></div>`;
    h+=optHtml('fit','scale','Reducir a escala','Entra en la hoja, pero las medidas físicas ya no son reales. Solo para revisión.',PDFO.fit);
  } else h+=`<div class="banner ok">✓ Todo entra a escala 1:1 en la hoja ${S.sheet.name} (${effectiveSheet().w}×${effectiveSheet().h}).</div>`;
  const drc=computeDRC().filter(d=>d.lvl==='err');
  if(drc.length) h+=`<div class="banner warn">⚠ La verificación tiene ${drc.length} error(es) (interferencias o componentes fuera de la tapa). Revisalos antes de mandar a perforar.</div>`;
  h+=`<div class="banner info">Al imprimir, elegí <b>"Tamaño real" / "Escala 100 %"</b> (no "Ajustar a la página"). Cada hoja 1:1 trae una barra de control de 50 mm.</div>`;
  openModal('Generar PDF para imprenta y taller',h,[{label:'Cancelar'},{label:'Generar PDF',cls:'primary',fn:()=>{
    $$('[data-pg]').forEach(x=>PDFO[x.dataset.pg]=x.checked); const bs=$('#pdf-bigger'); if(bs)PDFO.bigger=bs.value; runPDF(); }}]);
  bindOpts(PDFO);
};
async function runPDF(){
  if(!(PDFO.layout||PDFO.print||PDFO.drill||PDFO.tables)){ toast('No elegiste ninguna página'); return; }
  busy(true,'Generando PDF…');
  try{ await new Promise(r=>setTimeout(r,30)); await exportPDF(); toast('PDF generado'); }
  catch(err){ console.error(err); alert('Error al generar el PDF:\n'+(err&&err.message||err)); }
  finally{ busy(false); }
}
function regFonts(doc){
  doc.addFileToVFS('LS-R.ttf',FONT_B64.sans); doc.addFont('LS-R.ttf','LS','normal');
  doc.addFileToVFS('LS-B.ttf',FONT_B64.sansB); doc.addFont('LS-B.ttf','LS','bold');
  doc.setFont('LS','normal');
}
async function placeSVG(doc,svgStr,x,y,w,h){
  const host=document.createElement('div'); host.style.cssText='position:absolute;left:-100000px;top:0;visibility:hidden';
  host.innerHTML=svgStr; document.body.appendChild(host);
  try{ await doc.svg(host.firstElementChild,{x,y,width:w,height:h}); } finally{ host.remove(); }
}
function scaleTxt(k){ if(Math.abs(k-1)<1e-6) return '1:1'; const r=1/k; return r>1?`1:${fmt(r,2)}`:`${fmt(k,2)}:1`; }
function footer(doc,sheet,text,yFree){
  const m=Math.max(S.sheet.margin||0,4);
  if(yFree<sheet.h-m-2.5) { doc.setFont('LS','normal'); doc.setFontSize(7); doc.setTextColor(90); doc.text(text,m+1,sheet.h-m-1); }
}
function scaleBar(doc,sheet,yFree){
  const m=Math.max(S.sheet.margin||0,4), y=sheet.h-m-2.2, x=sheet.w-m-58;
  if(yFree>y-3) return;
  doc.setDrawColor(0); doc.setLineWidth(0.25); doc.line(x,y,x+50,y);
  for(let i=0;i<=50;i+=10) doc.line(x+i,y-(i%50?1.2:2),x+i,y);
  doc.setFont('LS','normal'); doc.setFontSize(6.5); doc.setTextColor(0); doc.text('50 mm — control de escala',x+52,y,{baseline:'middle'});
}
function cropMarks(doc,x,y,w,h){
  doc.setDrawColor(0); doc.setLineWidth(0.2); const t=5,g=2;
  [[x,y,-1,-1],[x+w,y,1,-1],[x,y+h,-1,1],[x+w,y+h,1,1]].forEach(([cx,cy,sx,sy])=>{ doc.line(cx+sx*g,cy,cx+sx*(g+t),cy); doc.line(cx,cy+sy*g,cx,cy+sy*(g+t)); });
}
function titleBlock(doc,x,y,title,scale,sheetLbl){
  const P=S.project, w=180, h=28;
  doc.setDrawColor(0); doc.setLineWidth(0.5); doc.rect(x,y,w,h);
  doc.setLineWidth(0.2); doc.line(x+105,y,x+105,y+h); doc.line(x,y+12,x+105,y+12); doc.line(x,y+20,x+105,y+20);
  for(let i=1;i<4;i++) doc.line(x+105,y+i*7,x+w,y+i*7); doc.line(x+142,y,x+142,y+h);
  const lab=(t,xx,yy)=>{ doc.setFont('LS','normal'); doc.setFontSize(5.5); doc.setTextColor(110); doc.text(t,xx,yy); };
  const val=(t,xx,yy,sz,b)=>{ doc.setFont('LS',b?'bold':'normal'); doc.setFontSize(sz||8.5); doc.setTextColor(0); doc.text(String(t||'—'),xx,yy,{maxWidth:100}); };
  lab('PROYECTO / OBRA',x+1.5,y+2.8); val(P.name,x+1.5,y+9,12,true);
  lab('CLIENTE / BUQUE',x+1.5,y+14.5); val(P.client,x+1.5,y+18.5,8.5);
  lab('TABLERO',x+55,y+14.5); val(P.panel,x+55,y+18.5,8.5);
  lab('PLANO',x+1.5,y+22.5); val(title,x+1.5,y+26.4,9,true);
  const cells=[['N° PLANO',P.drawing],['REVISIÓN',P.rev],['FECHA',P.date],['ESCALA',scale]], cells2=[['DIBUJÓ',P.author],['EMPRESA',P.company],['HOJA',sheetLbl],['TAPA',`${fmt(S.mimic.w,1)}×${fmt(S.mimic.h,1)} mm`]];
  cells.forEach(([l,v],i)=>{ lab(l,x+106.5,y+i*7+2.6); val(v,x+106.5,y+i*7+6,8,true); });
  cells2.forEach(([l,v],i)=>{ lab(l,x+143.5,y+i*7+2.6); val(v,x+143.5,y+i*7+6,7.5); });
  doc.setFont('LS','normal'); doc.setFontSize(5); doc.setTextColor(140); doc.text('Generado con MÍMICO·LAB',x+w,y+h+2.5,{align:'right'});
}
async function exportPDF(){
  const {jsPDF}=window.jspdf; let doc=null, pages=0;
  const page=(w,h)=>{ const o=w>h?'l':'p'; if(!doc){ doc=new jsPDF({unit:'mm',format:[w,h],orientation:o,compress:true}); regFonts(doc); } else doc.addPage([w,h],o); pages++; };
  const base=effectiveSheet(), mg=S.sheet.margin||0, P=S.project;
  /* ---- 1. Layout ---- */
  if(PDFO.layout){
    const sh=base; page(sh.w,sh.h);
    const bm=Math.max(mg,5); doc.setDrawColor(0); doc.setLineWidth(0.35); doc.rect(bm,bm,sh.w-2*bm,sh.h-2*bm);
    const aw=sh.w-2*bm-10, ah=sh.h-2*bm-10-32;
    const need=Math.max(S.mimic.w/aw,S.mimic.h/ah);
    const k=need<=1?1:1/[1.5,2,2.5,3,4,5,6,8,10,15,20,25,50].find(s=>s>=need)||1/50;
    const W=S.mimic.w*k, H=S.mimic.h*k, x=bm+5+(aw-W)/2, y=bm+5+(ah-H)/2;
    await placeSVG(doc,buildSVG('layout',{asPath:true}).svg,x,y,W,H);
    doc.setFont('LS','normal'); doc.setFontSize(7); doc.setTextColor(80); doc.text(`Vista frontal — escala ${scaleTxt(k)}`,x,y+H+4);
    titleBlock(doc,sh.w-bm-180,sh.h-bm-28,'LAYOUT FRENTE DE TABLERO',scaleTxt(k),String(doc.getNumberOfPages()));
  }
  /* ---- 2/3. Hojas 1:1 ---- */
  async function onePage(mode,ext,svgOpts,title){
    const f=fitFor(ext); let sheet=f.sh, k=1, tile=false;
    if(!f.fits){
      if(PDFO.fit==='bigger'){ let [w,h]=SHEETS[PDFO.bigger]; if((ext.w>ext.h)!==(w>h))[w,h]=[h,w]; sheet={w,h}; const pw=w-2*mg, ph=h-2*mg; if(ext.w>pw||ext.h>ph) k=Math.min(pw/ext.w,ph/ext.h); }
      else if(PDFO.fit==='scale') k=Math.min(f.pw/ext.w,f.ph/ext.h);
      else tile=true;
    }
    const foot=`${title} — ${P.name||''} ${P.panel?'· '+P.panel:''} — Plano ${P.drawing||''} rev ${P.rev||''} — ${P.date||''} — Escala ${scaleTxt(k)}${S.view.mode&&mode==='drill'?' — Cotas a centros, origen '+(S.origin==='bl'?'inferior':'superior')+' izquierdo':''}`;
    if(!tile){
      page(sheet.w,sheet.h); const W=ext.w*k, H=ext.h*k, x=(sheet.w-W)/2, y=(sheet.h-H)/2;
      await placeSVG(doc,buildSVG(mode,{...svgOpts,asPath:true,region:ext}).svg,x,y,W,H);
      if(mode==='print'&&PDFO.content==='marks') cropMarks(doc,x,y,W,H);
      footer(doc,sheet,foot,y+H); if(k===1) scaleBar(doc,sheet,y+H);
      if(k!==1){ doc.setFont('LS','bold'); doc.setFontSize(8); doc.setTextColor(200,30,30); doc.text(`ATENCIÓN: impreso a escala ${scaleTxt(k)} — no usar para perforar`,sheet.w/2,Math.max(mg,4)+4,{align:'center'}); }
      return;
    }
    const mt=Math.max(mg,6), ov=10, pw=sheet.w-2*mt, ph=sheet.h-2*mt-6;
    const cols=Math.max(1,Math.ceil((ext.w-ov)/(pw-ov))), rows=Math.max(1,Math.ceil((ext.h-ov)/(ph-ov)));
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      const rx=ext.x+c*(pw-ov), ry=ext.y+r*(ph-ov), rw=Math.min(pw,ext.x+ext.w-rx), rh=Math.min(ph,ext.y+ext.h-ry);
      page(sheet.w,sheet.h);
      await placeSVG(doc,buildSVG(mode,{...svgOpts,asPath:true,region:{x:rx,y:ry,w:rw,h:rh},clip:true}).svg,mt,mt,rw,rh);
      doc.setDrawColor(120); doc.setLineWidth(0.15); doc.setLineDashPattern([2,2],0); doc.rect(mt,mt,rw,rh); doc.setLineDashPattern([],0);
      doc.setDrawColor(0); doc.setLineWidth(0.2);
      if(c>0){ doc.line(mt+ov,mt-3,mt+ov,mt); doc.line(mt+ov,mt+rh,mt+ov,mt+rh+3); }
      if(r>0){ doc.line(mt-3,mt+ov,mt,mt+ov); doc.line(mt+rw,mt+ov,mt+rw+3,mt+ov); }
      doc.setFont('LS','bold'); doc.setFontSize(8); doc.setTextColor(0);
      doc.text(`${title} — hoja ${r*cols+c+1}/${rows*cols} (fila ${r+1}, col. ${c+1}) — solape ${ov} mm: superponer hasta la marca`,mt,sheet.h-mt+1);
      if(r===rows-1&&c===0) scaleBar(doc,sheet,mt+rh);
    }
  }
  if(PDFO.print) await onePage('print',{x:0,y:0,w:S.mimic.w,h:S.mimic.h},{axes:PDFO.content!=='clean'},'MÍMICO PARA IMPRESIÓN');
  if(PDFO.drill) await onePage('drill',drillExtent(),{},'ESQUEMA DE PERFORACIONES');
  /* ---- 4. Tablas ---- */
  if(PDFO.tables) tablesPages(doc,page);
  if(!doc) return;
  doc.save(fileBase()+'.pdf');
}
function holeRows(){
  const it=drillItems();
  const nat=(a,b)=>String(a.tag).localeCompare(String(b.tag),'es',{numeric:true});
  return it.slice().sort(nat).map(i=>({tag:i.tag,desc:i.main?(i.el&&i.el.type==='comp'?bomDesc(i.el):i.desc):i.desc+(i.el&&i.el.tag?` (${i.el.tag})`:''),
    cut:cutText(i.cut),x:i.x,y:uY(i.y),rot:i.rot||0,label:i.main&&i.el&&i.el.label?String(i.el.label.text||'').replace(/\n/g,' '):''}));
}
function bomRows(){
  const g=new Map(); const order=Object.fromEntries(CATS.map(([c],i)=>[c,i]));
  S.elements.filter(e=>e.type==='comp').forEach(e=>{ const k=bomDesc(e); if(!g.has(k)) g.set(k,{desc:k,qty:0,tags:[],cat:LIB[e.kind].cat,cut:cutText(cutOf(e))}); const r=g.get(k); r.qty++; if(e.tag) r.tags.push(e.tag); });
  return [...g.values()].sort((a,b)=>order[a.cat]-order[b.cat]||a.desc.localeCompare(b.desc)).map(r=>({...r,tags:r.tags.sort((a,b)=>a.localeCompare(b,'es',{numeric:true}))}));
}
function tablesPages(doc,page){
  const W=210,H=297,M=12; let y=0, pn=0;
  const newPage=()=>{ page(W,H); pn++; y=M+4; doc.setFont('LS','bold'); doc.setFontSize(9); doc.setTextColor(0);
    doc.text(`${S.project.name||''}${S.project.panel?' — '+S.project.panel:''}`,M,y); doc.setFont('LS','normal'); doc.setFontSize(7.5); doc.setTextColor(90);
    doc.text(`Plano ${S.project.drawing||''} rev ${S.project.rev||''} — ${S.project.date||''}`,W-M,y,{align:'right'}); y+=3; doc.setDrawColor(0); doc.setLineWidth(0.3); doc.line(M,y,W-M,y); y+=7; };
  const need=hh=>{ if(y+hh>H-M-34) newPage(); };
  const table=(title,cols,rows)=>{
    need(18); doc.setFont('LS','bold'); doc.setFontSize(11); doc.setTextColor(0); doc.text(title,M,y); y+=5;
    const head=()=>{ doc.setFillColor(235,238,242); doc.rect(M,y-3.6,W-2*M,5.2,'F'); doc.setFont('LS','bold'); doc.setFontSize(7.5); doc.setTextColor(40);
      let x=M+1; cols.forEach(c=>{ doc.text(c.t,c.r?x+c.w-2:x,y,{align:c.r?'right':'left'}); x+=c.w; }); y+=4.5; };
    head();
    rows.forEach((r,i)=>{ if(y>H-M-34-4){ newPage(); head(); }
      if(i%2){ doc.setFillColor(248,249,250); doc.rect(M,y-3.4,W-2*M,4.6,'F'); }
      doc.setFont('LS','normal'); doc.setFontSize(7.5); doc.setTextColor(0);
      let x=M+1; cols.forEach(c=>{ let v=String(r[c.k]??''); v=doc.splitTextToSize(v,c.w-2)[0]||''; doc.text(v,c.r?x+c.w-2:x,y,{align:c.r?'right':'left'}); x+=c.w; }); y+=4.6; });
    y+=6;
  };
  newPage();
  const hr=holeRows().map(r=>({...r,xs:fmt(r.x,1),ys:fmt(r.y,1),rs:r.rot?r.rot+'°':''}));
  table(`TABLA DE PERFORACIONES — ${hr.length} agujeros (cotas a centros, mm, origen ${S.origin==='bl'?'inferior':'superior'} izquierdo)`,
    [{t:'Ref.',k:'tag',w:16},{t:'Componente',k:'desc',w:70},{t:'Leyenda',k:'label',w:34},{t:'Perforación',k:'cut',w:24},{t:'X',k:'xs',w:16,r:1},{t:'Y',k:'ys',w:16,r:1},{t:'Rot.',k:'rs',w:10,r:1}],hr);
  const br=bomRows().map(r=>({...r,tg:r.tags.join(', ')}));
  table(`LISTA DE MATERIALES — ${br.reduce((a,r)=>a+r.qty,0)} componentes`,
    [{t:'Cant.',k:'qty',w:12,r:1},{t:'Descripción',k:'desc',w:96},{t:'Calado',k:'cut',w:22},{t:'Designaciones',k:'tg',w:56}],br);
  need(30); doc.setFont('LS','bold'); doc.setFontSize(11); doc.text('NOTAS',M,y); y+=5;
  doc.setFont('LS','normal'); doc.setFontSize(8); doc.setTextColor(30);
  const notes=[...(S.project.notes?String(S.project.notes).split('\n'):[]),
    `Tapa ${fmt(S.mimic.w,1)} × ${fmt(S.mimic.h,1)} mm. Cotas en mm a centros de perforación.`,
    'Las medidas de calado corresponden a valores típicos de catálogo; verificar con la hoja de datos del fabricante antes de perforar.',
    'Desbarbar todas las perforaciones. Imprimir las hojas 1:1 al 100 % y verificar con la barra de control de 50 mm.'];
  notes.forEach(t=>{ doc.splitTextToSize('• '+t,W-2*M).forEach(l=>{ need(5); doc.text(l,M,y); y+=4.2; }); });
  titleBlock(doc,W-M-180,H-M-28,'TABLAS Y LISTA DE MATERIALES','—',String(doc.getNumberOfPages()));
}

/* ========================== CSV ========================== */
$('#btn-csv').onclick=()=>{
  if(S.view.module==='sch'){ schCSV(); return; }
  if(S.view.module==='int'){ Interior.csv(); return; }
  const q=v=>`"${String(v??'').replace(/"/g,'""')}"`;
  let s='﻿'+`${q('TABLA DE PERFORACIONES')};${q(S.project.name)};${q('Plano '+S.project.drawing+' rev '+S.project.rev)}\n`;
  s+=['Ref.','Componente','Leyenda','Perforación','X (mm)','Y (mm)','Rotación'].map(q).join(';')+'\n';
  holeRows().forEach(r=>s+=[r.tag,r.desc,r.label,r.cut,fmt(r.x,2),fmt(r.y,2),r.rot].map(q).join(';')+'\n');
  s+='\n'+q('LISTA DE MATERIALES')+'\n'+['Cantidad','Descripción','Calado','Designaciones'].map(q).join(';')+'\n';
  bomRows().forEach(r=>s+=[r.qty,r.desc,r.cut,r.tags.join(', ')].map(q).join(';')+'\n');
  download(fileBase()+'_perforaciones.csv',s,'text/csv;charset=utf-8'); toast('CSV exportado');
};

/* ========================== LÁSER / CNC ========================== */
const LZO={fmt:'dxf',CONTORNO:true,CORTE:true,GRABADO:true,MARCAS:false,mirror:false,split:false};
$('#btn-laser').onclick=()=>{
  if(S.view.module==='sch'){ schExportModal(); return; }
  if(S.view.module==='int'){ Interior.dxf(); return; }
  const ck=(k,t,d,col)=>`<label class="pagechk"><input type="checkbox" data-lz="${k}"${LZO[k]?' checked':''}><span><b><span style="display:inline-block;width:9px;height:9px;border-radius:2px;background:${col};margin-right:5px"></span>${t}</b><small>${d}</small></span></label>`;
  let h=`<div class="banner info">Archivo vectorial a escala 1:1 en milímetros, con una capa por operación. El texto sale convertido a curvas (no hace falta tener las fuentes instaladas).</div>`;
  h+=`<div class="mtitle">Formato</div>`;
  h+=optHtml('fmt','dxf','DXF (AutoCAD R12)','Para EzCad (láser fibra), RDWorks, LightBurn, CNC, plegadora/punzonadora y AutoCAD.',LZO.fmt);
  h+=optHtml('fmt','svg','SVG','Para LightBurn, Inkscape, Illustrator, CorelDRAW. Capas por color.',LZO.fmt);
  h+=optHtml('fmt','both','DXF + SVG','Descarga los dos archivos.',LZO.fmt);
  h+=`<div class="mtitle">Capas</div><div class="pages">`
    +ck('GRABADO','GRABADO','Leyendas, rótulos, marco, líneas y formas (relleno).','#000')
    +ck('CORTE','CORTE','Contornos de todas las perforaciones y calados.','#ff0000')
    +ck('CONTORNO','CONTORNO','Perímetro de la tapa (corte exterior).','#00a000')
    +ck('MARCAS','MARCAS','Cruz de 3 mm en cada centro (para granetear / punto de mecha).','#0000ff')+'</div>';
  h+=`<label class="chk" style="margin-top:10px"><input type="checkbox" id="lz-mirror"${LZO.mirror?' checked':''}> Espejar (grabado por el reverso de acrílico transparente)</label>`;
  h+=`<label class="chk"><input type="checkbox" id="lz-split"${LZO.split?' checked':''}> Un archivo por capa</label>`;
  openModal('Exportar para láser / CNC',h,[{label:'Cancelar'},{label:'Exportar',cls:'primary',fn:()=>{
    $$('[data-lz]').forEach(x=>LZO[x.dataset.lz]=x.checked); LZO.mirror=$('#lz-mirror').checked; LZO.split=$('#lz-split').checked; runLaser(); }}]);
  bindOpts(LZO);
};
function laserSVG(layers){
  return buildSVG('laser',{asPath:true,layers,mirror:LZO.mirror,region:{x:0,y:0,w:S.mimic.w,h:S.mimic.h}}).svg;
}
function runLaser(){
  const all=['CONTORNO','CORTE','GRABADO','MARCAS'].filter(k=>LZO[k]);
  if(!all.length){ toast('Elegí al menos una capa'); return; }
  busy(true,'Generando vectores…');
  setTimeout(()=>{ try{
    const sets=LZO.split?all.map(k=>[k]):[all];
    sets.forEach(ls=>{ const lay=Object.fromEntries(ls.map(k=>[k,true])); const sfx=LZO.split?'_'+ls[0]:'_laser';
      const s=laserSVG(lay);
      if(LZO.fmt!=='svg') download(fileBase()+sfx+'.dxf',svgToDXF(s),'application/dxf');
      if(LZO.fmt!=='dxf') download(fileBase()+sfx+'.svg',`<?xml version="1.0" encoding="UTF-8"?>\n`+s.replace('<svg ','<svg version="1.1" '),'image/svg+xml');
    });
    toast('Archivos para láser exportados');
  }catch(err){ console.error(err); alert('Error al exportar:\n'+err.message); } finally{ busy(false); } },30);
}

/* ---- SVG → DXF (geometría real, con transformaciones del DOM) ---- */
function parsePathD(d){
  const toks=d.match(/[MLHVQCZAmlhvqcza]|-?\d*\.?\d+(?:e[-+]?\d+)?/g)||[]; const subs=[]; let cur=null, i=0, cmd=null, x=0, y=0, sx=0, sy=0;
  const num=()=>parseFloat(toks[i++]);
  const seg=(px,py)=>{ cur.pts.push([px,py]); };
  while(i<toks.length){
    if(/[A-Za-z]/.test(toks[i])) cmd=toks[i++];
    switch(cmd){
      case 'M': x=num(); y=num(); cur={pts:[[x,y]],closed:false}; subs.push(cur); sx=x; sy=y; cmd='L'; break;
      case 'L': x=num(); y=num(); seg(x,y); break;
      case 'H': x=num(); seg(x,y); break;
      case 'V': y=num(); seg(x,y); break;
      case 'Q': { const x1=num(),y1=num(),x2=num(),y2=num(); for(let t=1;t<=8;t++){ const u=t/8,a=(1-u)*(1-u),b=2*(1-u)*u,c=u*u; seg(a*x+b*x1+c*x2,a*y+b*y1+c*y2); } x=x2; y=y2; break; }
      case 'C': { const x1=num(),y1=num(),x2=num(),y2=num(),x3=num(),y3=num(); for(let t=1;t<=12;t++){ const u=t/12,a=(1-u)**3,b=3*(1-u)**2*u,c=3*(1-u)*u*u,e=u**3; seg(a*x+b*x1+c*x2+e*x3,a*y+b*y1+c*y2+e*y3); } x=x3; y=y3; break; }
      case 'A': { const rx=num(),ry=num(); num(); const la=num(), sw=num(), x2=num(), y2=num(); arcPts(x,y,rx,ry,la,sw,x2,y2).forEach(p=>seg(p[0],p[1])); x=x2; y=y2; break; }
      case 'Z': case 'z': if(cur){ cur.closed=true; } x=sx; y=sy; cmd=null; break;
      default: i++;
    }
  }
  subs.forEach(s=>{ if(s.closed&&s.pts.length>1){ const a=s.pts[0], b=s.pts[s.pts.length-1]; if(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-6) s.pts.pop(); } });
  return subs.filter(s=>s.pts.length>1);
}
function arcPts(x1,y1,r,_ry,la,sw,x2,y2){
  const dx=(x1-x2)/2, dy=(y1-y2)/2, d2=dx*dx+dy*dy; if(!r||d2<1e-12) return [[x2,y2]];
  r=Math.max(r,Math.sqrt(d2)); const h=Math.sqrt(Math.max(0,r*r/d2-1))*((la===sw)?-1:1);
  const cx=(x1+x2)/2+h*dy, cy=(y1+y2)/2-h*dx; let a1=Math.atan2(y1-cy,x1-cx), a2=Math.atan2(y2-cy,x2-cx), da=a2-a1;
  if(sw&&da<0)da+=2*Math.PI; if(!sw&&da>0)da-=2*Math.PI; const nn=Math.max(4,Math.ceil(Math.abs(da)/(Math.PI/24)));
  const out=[]; for(let i=1;i<=nn;i++){ const a=a1+da*i/nn; out.push([cx+r*Math.cos(a),cy+r*Math.sin(a)]); } return out;
}
function svgToDXF(svgStr,Hh,layersDef,ext){
  const host=document.createElement('div'); host.style.cssText='position:absolute;left:-100000px;top:0;visibility:hidden'; host.innerHTML=svgStr; document.body.appendChild(host);
  const root=host.firstElementChild, vb=root.viewBox.baseVal; root.setAttribute('width',vb.width); root.setAttribute('height',vb.height);
  const H=Hh||S.mimic.h, ents=[];
  try{
    root.querySelectorAll('circle,path,line,polygon,polyline,rect').forEach(el=>{
      const lg=el.closest('[data-layer]'); if(!lg) return; const layer=lg.dataset.layer;
      const m=el.getCTM(); const T=(x,y)=>[m.a*x+m.c*y+m.e+vb.x, H-(m.b*x+m.d*y+m.f+vb.y)];
      const sc=Math.sqrt(Math.abs(m.a*m.d-m.b*m.c));
      const tag=el.tagName.toLowerCase();
      const dEl=el.closest('[stroke-dasharray]'); const dpat=dEl?dEl.getAttribute('stroke-dasharray').split(/[\s,]+/).map(Number).filter(v=>v>=0):null;
      if(dpat&&dpat.length&&dpat.some(v=>v>0)){ let polys=[];
        if(tag==='circle'){ const cx=+el.getAttribute('cx'),cy=+el.getAttribute('cy'),r=+el.getAttribute('r'); const pts=[]; for(let i=0;i<=96;i++){ const a=i/96*2*Math.PI; pts.push([cx+r*Math.cos(a),cy+r*Math.sin(a)]); } polys=[{pts,closed:false}]; }
        else if(tag==='path') polys=parsePathD(el.getAttribute('d')||'');
        else if(tag==='line') polys=[{pts:[[+el.getAttribute('x1'),+el.getAttribute('y1')],[+el.getAttribute('x2'),+el.getAttribute('y2')]],closed:false}];
        polys.forEach(pl=>dashPoly(pl.closed?[...pl.pts,pl.pts[0]]:pl.pts,dpat).forEach(seg=>ents.push({t:'P',layer,closed:false,pts:seg.map(p=>T(p[0],p[1]))})));
        return; }
      if(tag==='circle'){ const [x,y]=T(+el.getAttribute('cx')||0,+el.getAttribute('cy')||0); ents.push({t:'C',layer,x,y,r:(+el.getAttribute('r'))*sc}); }
      else if(tag==='line'){ ents.push({t:'P',layer,closed:false,pts:[T(+el.getAttribute('x1'),+el.getAttribute('y1')),T(+el.getAttribute('x2'),+el.getAttribute('y2'))]}); }
      else if(tag==='polygon'||tag==='polyline'){ const v=(el.getAttribute('points')||'').trim().split(/[\s,]+/).map(Number); const pts=[]; for(let i=0;i+1<v.length;i+=2) pts.push(T(v[i],v[i+1])); ents.push({t:'P',layer,closed:tag==='polygon',pts}); }
      else if(tag==='rect'){ const x=+el.getAttribute('x'),y=+el.getAttribute('y'),w=+el.getAttribute('width'),h=+el.getAttribute('height'),r=+el.getAttribute('rx')||0;
        parsePathD(rrPath(x,y,w,h,r)).forEach(s=>ents.push({t:'P',layer,closed:true,pts:s.pts.map(p=>T(p[0],p[1]))})); }
      else if(tag==='path'){ parsePathD(el.getAttribute('d')||'').forEach(s=>ents.push({t:'P',layer,closed:s.closed,pts:s.pts.map(p=>T(p[0],p[1]))})); }
    });
  } finally{ host.remove(); }
  return writeDXF(ents,layersDef,ext);
}
function dashPoly(pts,pat){
  const out=[]; let pi=0, left=pat[0]||0.1, on=true, cur=on?[pts[0]]:null;
  for(let i=1;i<pts.length;i++){ let a=pts[i-1]; const b=pts[i]; let seg=Math.hypot(b[0]-a[0],b[1]-a[1]);
    while(seg>1e-9){ const step=Math.min(seg,left); const t=step/seg; const p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
      if(on) cur.push(p); seg-=step; left-=step; a=p;
      if(left<=1e-9){ if(on){ if(cur.length>1) out.push(cur.length===2&&Math.hypot(cur[1][0]-cur[0][0],cur[1][1]-cur[0][1])<0.06?[cur[0],[cur[0][0]+0.05,cur[0][1]]]:cur); cur=null; }
        pi=(pi+1)%pat.length; left=pat[pi]||0.05; on=!on; if(on) cur=[p]; } } }
  if(on&&cur&&cur.length>1) out.push(cur); return out;
}
function writeDXF(ents,layersDef,ext){
  const LD=layersDef||LASER_LAYERS;
  const L=[]; const p=(c,v)=>{ L.push(String(c)); L.push(typeof v==='number'?(Math.round(v*10000)/10000).toString():String(v)); };
  const layers=Object.keys(LD);
  let mnx=0,mny=0,mxx=ext?ext[0]:S.mimic.w,mxy=ext?ext[1]:S.mimic.h;
  p(0,'SECTION');p(2,'HEADER');p(9,'$ACADVER');p(1,'AC1009');p(9,'$INSUNITS');p(70,4);p(9,'$MEASUREMENT');p(70,1);
  p(9,'$EXTMIN');p(10,mnx);p(20,mny);p(30,0);p(9,'$EXTMAX');p(10,mxx);p(20,mxy);p(30,0);p(0,'ENDSEC');
  p(0,'SECTION');p(2,'TABLES');
  p(0,'TABLE');p(2,'LTYPE');p(70,1);p(0,'LTYPE');p(2,'CONTINUOUS');p(70,0);p(3,'Solid line');p(72,65);p(73,0);p(40,0);p(0,'ENDTAB');
  p(0,'TABLE');p(2,'LAYER');p(70,layers.length);
  layers.forEach(l=>{p(0,'LAYER');p(2,l);p(70,0);p(62,LD[l].aci);p(6,'CONTINUOUS');});
  p(0,'ENDTAB');p(0,'ENDSEC');
  p(0,'SECTION');p(2,'ENTITIES');
  ents.forEach(e=>{
    if(e.t==='C'){ p(0,'CIRCLE');p(8,e.layer);p(10,e.x);p(20,e.y);p(30,0);p(40,e.r); }
    else { if(e.pts.length<2)return; p(0,'POLYLINE');p(8,e.layer);p(66,1);p(70,e.closed?1:0);p(10,0);p(20,0);p(30,0);
      e.pts.forEach(([x,y])=>{p(0,'VERTEX');p(8,e.layer);p(10,x);p(20,y);p(30,0);}); p(0,'SEQEND');p(8,e.layer); }
  });
  p(0,'ENDSEC');p(0,'EOF');
  return L.join('\r\n')+'\r\n';
}

/* ========================== IMPORTAR DXF ========================== */
$('#btn-dxfin').onclick=()=>$('#file-dxf').click();
$('#file-dxf').addEventListener('change',e=>{ const f=e.target.files[0]; if(!f)return; const r=new FileReader();
  r.onload=()=>{ try{ importDXF(String(r.result)); }catch(err){ console.error(err); alert('No se pudo leer el DXF:\n'+err.message); } }; r.readAsText(f); e.target.value=''; });
function parseDXF(text){
  const ln=text.split(/\r?\n/); const pr=[]; for(let i=0;i+1<ln.length;i+=2) pr.push([parseInt(ln[i].trim(),10),ln[i+1].trim()]);
  let units=4, sec=null, cur=null; const ents=[];
  for(let i=0;i<pr.length;i++){ const [c,v]=pr[i];
    if(c===0&&v==='SECTION'){ sec=pr[i+1]&&pr[i+1][1]; cur=null; continue; }
    if(c===0&&v==='ENDSEC'){ sec=null; cur=null; continue; }
    if(sec==='HEADER'&&c===9&&v==='$INSUNITS'&&pr[i+1]) units=parseInt(pr[i+1][1],10);
    if(sec!=='ENTITIES') continue;
    if(c===0){ cur={type:v,g:[]}; ents.push(cur); } else if(cur) cur.g.push([c,v]);
  }
  const k=units===1?25.4:units===5?10:units===6?1000:1;
  const circles=[], polys=[], lines=[]; let inserts=0;
  const gv=(g,c)=>{ const x=g.find(q=>q[0]===c); return x?parseFloat(x[1]):0; };
  for(let i=0;i<ents.length;i++){ const e=ents[i];
    if(e.type==='CIRCLE') circles.push({x:gv(e.g,10)*k,y:gv(e.g,20)*k,d:gv(e.g,40)*2*k});
    else if(e.type==='LWPOLYLINE'){ const pts=[]; let cx=null; e.g.forEach(([c,v])=>{ if(c===10)cx=parseFloat(v); if(c===20&&cx!=null){ pts.push([cx*k,parseFloat(v)*k]); cx=null; } }); polys.push({pts,closed:(gv(e.g,70)&1)===1}); }
    else if(e.type==='POLYLINE'){ const pts=[]; const closed=(gv(e.g,70)&1)===1; let j=i+1; while(j<ents.length&&ents[j].type==='VERTEX'){ pts.push([gv(ents[j].g,10)*k,gv(ents[j].g,20)*k]); j++; } i=j; polys.push({pts,closed}); }
    else if(e.type==='LINE') lines.push([gv(e.g,10)*k,gv(e.g,20)*k,gv(e.g,11)*k,gv(e.g,21)*k]);
    else if(e.type==='INSERT') inserts++;
  }
  return {circles,polys,lines,inserts};
}
function polyRect(pl){
  const pts=pl.pts.slice(); if(pts.length>1&&Math.hypot(pts[0][0]-pts[pts.length-1][0],pts[0][1]-pts[pts.length-1][1])<1e-6) pts.pop();
  if(pts.length<4) return null;
  const xs=pts.map(p=>p[0]), ys=pts.map(p=>p[1]); const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  let a=0; for(let i=0;i<pts.length;i++){ const [ax,ay]=pts[i],[bx,by]=pts[(i+1)%pts.length]; a+=ax*by-bx*ay; } a=Math.abs(a)/2;
  const ba=(x1-x0)*(y1-y0); if(ba<=0||a/ba<0.9) return null;
  return {x0,y0,x1,y1,w:x1-x0,h:y1-y0,cx:(x0+x1)/2,cy:(y0+y1)/2};
}
function matchCut(c){
  if(c.s==='c'){ for(const s of STD_CUTS){ const d=LIB[s.kind]; const k=call(d.cut,{p:d.params}); if(k&&k.s==='c'&&Math.abs(k.d-c.d)<0.35&&s.kind!=='hole_c') return {kind:s.kind,p:null,rot:0}; }
    return {kind:'hole_c',p:{d:String(Math.round(c.d*100)/100)},rot:0}; }
  if(Math.abs(c.h-46)<1.6&&Math.abs(((c.w-1)/18)-Math.round((c.w-1)/18))<0.12&&c.w>17) return {kind:'din_win',p:{mod:String(Math.round((c.w-1)/18))},rot:0};
  if(Math.abs(c.w-46)<1.6&&Math.abs(((c.h-1)/18)-Math.round((c.h-1)/18))<0.12&&c.h>17) return {kind:'din_win',p:{mod:String(Math.round((c.h-1)/18))},rot:90};
  for(const s of STD_CUTS){ const d=LIB[s.kind]; const k=call(d.cut,{p:d.params}); if(!k||k.s!=='r'||s.kind==='hole_r'||s.kind==='din_win')continue;
    if(Math.abs(k.w-c.w)<0.7&&Math.abs(k.h-c.h)<0.7) return {kind:s.kind,p:null,rot:0};
    if(Math.abs(k.w-c.h)<0.7&&Math.abs(k.h-c.w)<0.7) return {kind:s.kind,p:null,rot:90}; }
  return {kind:'hole_r',p:{w:String(Math.round(c.w*100)/100),h:String(Math.round(c.h*100)/100),r:'0'},rot:0};
}
function importDXF(text){
  const d=parseDXF(text);
  const rects=d.polys.filter(p=>p.closed||p.pts.length>=5).map(polyRect).filter(Boolean);
  if(!d.circles.length&&!rects.length){ alert('No se encontraron círculos ni rectángulos cerrados en el DXF.'+(d.inserts?`\nHay ${d.inserts} bloques (INSERT): explotalos en el CAD antes de exportar.`:'')); return; }
  // contorno de la tapa: el rectángulo más grande que contiene a todo, o rectángulo formado por líneas
  let outline=null; const all=[...d.circles.map(c=>({x0:c.x-c.d/2,y0:c.y-c.d/2,x1:c.x+c.d/2,y1:c.y+c.d/2})),...rects];
  const bb=all.reduce((a,b)=>({x0:Math.min(a.x0,b.x0),y0:Math.min(a.y0,b.y0),x1:Math.max(a.x1,b.x1),y1:Math.max(a.y1,b.y1)}),{x0:1e9,y0:1e9,x1:-1e9,y1:-1e9});
  const big=rects.slice().sort((a,b)=>b.w*b.h-a.w*a.h)[0];
  if(big&&big.x0<=bb.x0+0.01&&big.y0<=bb.y0+0.01&&big.x1>=bb.x1-0.01&&big.y1>=bb.y1-0.01&&rects.length+d.circles.length>1) outline=big;
  if(!outline&&d.lines.length>=4){ const xs=d.lines.flatMap(l=>[l[0],l[2]]), ys=d.lines.flatMap(l=>[l[1],l[3]]); const o={x0:Math.min(...xs),y0:Math.min(...ys),x1:Math.max(...xs),y1:Math.max(...ys)};
    if(o.x0<=bb.x0&&o.y0<=bb.y0&&o.x1>=bb.x1&&o.y1>=bb.y1) outline={...o,w:o.x1-o.x0,h:o.y1-o.y0}; }
  let note='';
  if(!outline){ const mgn=20; outline={x0:bb.x0-mgn,y0:bb.y0-mgn,x1:bb.x1+mgn,y1:bb.y1+mgn}; outline.w=outline.x1-outline.x0; outline.h=outline.y1-outline.y0; note=' No se encontró el contorno de la tapa: se tomó el conjunto + 20 mm de margen.'; }
  const cutRects=rects.filter(r=>r!==outline);
  if(!confirm(`DXF leído: ${d.circles.length} círculos y ${cutRects.length} calados rectangulares.\nTapa: ${fmt(outline.w,1)} × ${fmt(outline.h,1)} mm.${note}\n\n¿Reemplazar el diseño actual por el importado?`)) return;
  S.elements=[]; sel.clear();
  S.mimic.w=Math.round(outline.w*100)/100; S.mimic.h=Math.round(outline.h*100)/100;
  const X=x=>x-outline.x0, Y=y=>outline.y1-y; let known=0;
  const add=(cut,cx,cy)=>{ const mm=matchCut(cut); const el=makeComp(mm.kind,Math.round(X(cx)*100)/100,Math.round(Y(cy)*100)/100,mm.p); el.rot=mm.rot; S.elements.push(el); if(!mm.kind.startsWith('hole_'))known++; };
  cutRects.forEach(r=>add({s:'r',w:r.w,h:r.h},r.cx,r.cy));
  d.circles.slice().sort((a,b)=>b.d-a.d).forEach(c=>add({s:'c',d:c.d},c.x,c.y));
  syncControls(); renderLibrary(); setMode('layout'); commit(); zoomFit();
  toast(`Importadas ${S.elements.length} perforaciones · ${known} asignadas a componentes. Cambialas desde "Tipo" si hace falta.`,5000);
}

