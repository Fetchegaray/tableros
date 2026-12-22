"use strict";
/* =====================================================================
   EXPORTAR — hojas con marco y rótulo, PDF, DXF con textos reales y CSV.
   Todo lo que se dibuja lleva data-layer: ese nombre es la capa del DXF.
   ===================================================================== */
const Exp=(()=>{
  const ISO=[['A4',297,210],['A3',420,297],['A2',594,420],['A1',841,594],['A0',1189,841]];
  const CAPAS={MARCO:8,ROTULO:7,TEXTO:7,TABLA:8,GABINETE:7,RIEL:8,COMPONENTES:5,UNIFILAR:7,DATOS:3,COTAS:1,MUROS:7,ABERTURAS:4,AMBIENTES:8,FONDO:9,BOCAS:5,CANALIZACION:1,RED:3,ANTENAS:6,COBERTURA:2,RACK:7,EQUIPOS:5,PATCH:1,ETIQUETAS:3};
  const g=(capa,s)=>s?`<g data-layer="${capa}">${s}</g>`:'';
  const T=(s,x,y,sz,o)=>txt(s,x,y,{size:sz,fill:'#111',...(o||{})});
  /* ejecuta f con el contexto de texto y degradés listo y devuelve un svg completo */
  function svgDe(vb,f,o={}){ const da=RC.defs, ap=RC.asPath, px=RC.pfx; RC.defs=new Map(); RC.asPath=!!o.curvas; RC.pfx=o.pfx||'e'; let s;
    try{ s=f(); s=(RC.defs.size?`<defs>${[...RC.defs.values()].join('')}</defs>`:'')+s; } finally{ RC.defs=da; RC.asPath=ap; RC.pfx=px; }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${n(vb[2])}mm" height="${n(vb[3])}mm" viewBox="${vb.map(n).join(' ')}">${s}</svg>`; }
  function rotulo(W,H,titulo,escala,hoja,doc){
    const r=App.P.rotulo, w=180, h=26, x=W-7-w, y=H-7-h; let s=R(x,y,w,h,0,'#fff','#000',0.5)+Ln(x+104,y,x+104,y+h,'#000',0.2)+Ln(x,y+11,x+104,y+11,'#000',0.2)+Ln(x,y+18.5,x+104,y+18.5,'#000',0.2)+Ln(x+142,y,x+142,y+h,'#000',0.2);
    for(let i=1;i<4;i++) s+=Ln(x+104,y+i*6.5,x+w,y+i*6.5,'#000',0.2);
    const l=(t,a,b)=>T(t,a,b,1.9,{fill:'#666'}), cort=(t,m,z,b)=>{ t=String(t||'—'); while(t.length>1&&tw(t,{size:z,bold:b})>m) t=t.slice(0,-1); return t; };
    s+=l('PROYECTO / OBRA',x+1.5,y+2.8)+T(cort(App.P.nombre,100,4,true),x+1.5,y+8.4,4,{bold:true})+l('CLIENTE / BUQUE',x+1.5,y+13.4)+T(cort(App.P.cliente,100,2.9),x+1.5,y+17,2.9)+l('PLANO',x+1.5,y+20.8)+T(cort(titulo,100,3.1,true),x+1.5,y+24.7,3.1,{bold:true});
    [['N° PLANO',r.plano+(hoja?'-'+hoja:'')],['REVISIÓN',r.rev],['FECHA',r.fecha],['ESCALA',escala]].forEach(([a,b],i)=>s+=l(a,x+105.5,y+i*6.5+2.4)+T(cort(b,35,2.8,true),x+105.5,y+i*6.5+5.6,2.8,{bold:true}));
    [['DIBUJÓ',r.autor],['EMPRESA',r.empresa],['NORMA',App.P.norma==='naval'?'IEC 60092 (a bordo)':'AEA 90364 (terrestre)'],['DOCUMENTO',doc||'']].forEach(([a,b],i)=>s+=l(a,x+143.5,y+i*6.5+2.4)+T(cort(b,35,2.5),x+143.5,y+i*6.5+5.6,2.5));
    return g('ROTULO',s);
  }
  /* hoja: dibuja `contenido` (caja b, en mm) dentro de la hoja más chica posible */
  const ESC=[1,1.5,2,2.5,4,5,7.5,10,15,20,25,50,75,100,125,150,200,250,300,400,500,750,1000,2000,5000,10000,20000];
  function hoja({titulo,doc,b,dib,escalas,min,forzar,num,nota}){
    let el=null; const cand=forzar?ISO.filter(x=>x[0]===forzar):ISO.slice(min?ISO.findIndex(x=>x[0]===min):0);
    const util=(W,H)=>[W-14-8,H-14-8-30];
    if(escalas==='1:1'){ for(const [N,W,H] of cand){ const [w,h]=util(W,H); if(b.w<=w&&b.h<=h){ el=[N,W,H,1]; break; } } if(!el){ const [N,W,H]=cand[cand.length-1], [w,h]=util(W,H), q=Math.max(b.w/w,b.h/h); el=[N,W,H,ESC.find(s=>s>=q)||q]; } }
    else { const [N,W,H]=cand[0], [w,h]=util(W,H), q=Math.max(b.w/w,b.h/h); el=[N,W,H,ESC.find(s=>s>=q)||q]; }
    const [N,W,H,E]=el, [uw,uh]=util(W,H), k=1/E, x=11+(uw-b.w*k)/2-b.x*k, y=11+(uh-b.h*k)/2-b.y*k, et=E===1?'1:1':'1:'+fmt(E,2);
    const f=()=>R(0,0,W,H,0,'#fff')+g('MARCO',R(7,7,W-14,H-14,0,'none','#000',0.5))+`<g transform="translate(${n(x)},${n(y)}) scale(${k})">${dib(E)}</g>`+(nota?g('TEXTO',String(nota).split('\n').map((t,i)=>T(t,11,H-29+i*3.6,2.4,{fill:'#333'})).join('')):'')+rotulo(W,H,titulo,et,num,doc);
    return {N,W,H,E,titulo,f};
  }
  /* tabla paginada en hojas A4 apaisadas o A3 */
  function tablas(titulo,doc,bloques,o={}){
    const W=o.W||297,H=o.H||210, hojas=[]; let s='', y=16, k=1; const fin=()=>{ const c=s; const num=o.num?`${o.num}.${k++}`:k++; hojas.push({N:'A4',W,H,E:1,titulo,f:()=>R(0,0,W,H,0,'#fff')+g('MARCO',R(7,7,W-14,H-14,0,'none','#000',0.5))+c()+rotulo(W,H,titulo,'—',num,doc)}); };
    let partes=[]; const add=f=>partes.push(f), corte=()=>{ const p=partes; s=()=>p.map(f=>f()).join(''); fin(); partes=[]; y=16; }, max=H-7-26-5;
    bloques.forEach(B=>{ if(B.nota){ String(B.nota).split('\n').forEach(t=>{ partir(t,W-26,2.6).forEach(l=>{ if(y>max) corte(); const yy=y; add(()=>g('TEXTO',T(l,12,yy,2.6))); y+=3.9; }); }); y+=3; return; }
      if(y+16>max) corte(); if(B.t){ const yy=y; add(()=>g('TEXTO',T(B.t,12,yy+1,3.6,{bold:true}))); y+=6; }
      const tot=suma(B.cols,c=>c.w), esc_=(W-24)/tot, cw=B.cols.map(c=>c.w*esc_), alto=4.6;
      const cab=()=>{ const yy=y; add(()=>{ let x=12, r=R(12,yy-3.2,W-24,4.8,0,'#e6ebf0'); B.cols.forEach((c,i)=>{ r+=T(ajus(c.t,cw[i]-1.6,2.3,true),c.r?x+cw[i]-0.8:x+0.8,yy,2.3,{bold:true,anchor:c.r?'end':'start'}); x+=cw[i]; }); return g('TABLA',r); }); y+=alto+0.2; };
      cab(); B.filas.forEach((f,fi)=>{ if(y>max){ corte(); cab(); } const yy=y; add(()=>{ let x=12, r=fi%2?R(12,yy-3.2,W-24,alto,0,'#f6f8fa'):''; B.cols.forEach((c,i)=>{ const v=f[c.k]; if(c.color&&f[c.color]) r+=R(x+0.6,yy-2.4,3,3,0.4,f[c.color],'#555',0.15); r+=T(ajus(v??'',cw[i]-1.6-(c.color?4:0),2.4),c.r?x+cw[i]-0.8:x+0.8+(c.color?4:0),yy,2.4,{anchor:c.r?'end':'start',fill:f._mal===c.k?'#c0261b':'#111',bold:!!f._neg}); x+=cw[i]; }); return g('TABLA',r); }); y+=alto; });
      y+=5; });
    if(partes.length) corte(); return hojas;
  }
  const ajus=(t,m,z,b)=>{ t=String(t); if(tw(t,{size:z,bold:b})<=m) return t; while(t.length>1&&tw(t+'…',{size:z,bold:b})>m) t=t.slice(0,-1); return t+'…'; };
  const partir=(t,m,z)=>{ const o=[]; let l=''; String(t).split(' ').forEach(p=>{ if(l&&tw(l+' '+p,{size:z})>m){ o.push(l); l=p; } else l=l?l+' '+p:p; }); o.push(l); return o; };
  async function pdf(nombre,hojas){
    if(!hojas.length){ toast('No hay nada para exportar'); return; } busy(true,'Generando PDF…');
    try{ await new Promise(r=>setTimeout(r,30)); const {jsPDF}=window.jspdf; let d=null;
      for(const h of hojas){ const o=h.W>h.H?'l':'p'; if(!d){ d=new jsPDF({unit:'mm',format:[h.W,h.H],orientation:o,compress:true}); regFonts(d); } else d.addPage([h.W,h.H],o);
        if(h.img){ d.addImage(h.img.data,'JPEG',h.img.x,h.img.y,h.img.w,h.img.h); }
        await placeSVG(d,svgDe([0,0,h.W,h.H],h.f,{curvas:true}),0,0,h.W,h.H);
        if(h.despues) await h.despues(d); }
      const b=d.output('blob'); Exp.ultimo={nombre:nombre+'.pdf',blob:b}; download(nombre+'.pdf',b); toast('PDF generado: '+hojas.length+' hoja(s)'); }
    catch(e){ console.error(e); alert('No se pudo generar el PDF: '+(e.message||e)); } finally{ busy(false); }
  }
  /* ---- SVG → entidades DXF. El texto sale como TEXT, editable en AutoCAD ---- */
  function entidades(svgStr,H,dx=0,dy=0){
    const host=document.createElement('div'); host.style.cssText='position:absolute;left:-100000px;top:0;visibility:hidden'; host.innerHTML=svgStr; document.body.appendChild(host); const root=host.firstElementChild, vb=root.viewBox.baseVal, E=[];
    root.setAttribute('width',vb.width); root.setAttribute('height',vb.height);
    try{ root.querySelectorAll('circle,ellipse,path,line,polygon,polyline,rect,text').forEach(el=>{ const lg=el.closest('[data-layer]'); if(!lg||el.closest('[data-nodxf]')||el.closest('defs')) return; const capa=lg.dataset.layer, m=el.getCTM(), tg=el.tagName.toLowerCase();
        const P=(x,y)=>[m.a*x+m.c*y+m.e+vb.x+dx,H-(m.b*x+m.d*y+m.f+vb.y)+dy], sc=Math.sqrt(Math.abs(m.a*m.d-m.b*m.c)), at=a=>+el.getAttribute(a)||0, pl=(pts,c)=>pts.length>1&&E.push({t:'P',capa,c,pts:pts.map(p=>P(p[0],p[1]))});
        const de=el.closest('[stroke-dasharray]'), pat=de&&de.getAttribute('stroke-dasharray').split(/[\s,]+/).map(Number).filter(v=>v>0), cort=(pts,c)=>{ if(pat&&pat.length&&tg!=='rect'){ let L=0; pts.forEach((p,i)=>{ if(i) L+=Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]); }); if(L/pat[0]<400){ dashPoly(c?[...pts,pts[0]]:pts,pat.length%2?[...pat,...pat]:pat).forEach(s=>pl(s,false)); return; } } pl(pts,c); };
        if(tg==='text'){ const s=el.textContent; if(!s.trim()) return; const p=P(at('x'),at('y')); E.push({t:'T',capa,x:p[0],y:p[1],h:at('font-size')*sc*0.72,a:-Math.atan2(m.b,m.a)*180/Math.PI,s}); }
        else if(tg==='circle'){ const p=P(at('cx'),at('cy')); E.push({t:'C',capa,x:p[0],y:p[1],r:at('r')*sc}); }
        else if(tg==='ellipse'){ const q=[]; for(let i=0;i<36;i++){ const a=i/18*Math.PI; q.push([at('cx')+at('rx')*Math.cos(a),at('cy')+at('ry')*Math.sin(a)]); } pl(q,true); }
        else if(tg==='line') cort([[at('x1'),at('y1')],[at('x2'),at('y2')]],false);
        else if(tg==='rect'){ if(el.getAttribute('fill')==='none'&&!el.getAttribute('stroke')) return; parsePathD(rrPath(at('x'),at('y'),at('width'),at('height'),at('rx'))).forEach(s=>pl(s.pts,true)); }
        else if(tg==='path') parsePathD(el.getAttribute('d')||'').forEach(s=>cort(s.pts,s.closed));
        else { const v=(el.getAttribute('points')||'').trim().split(/[\s,]+/).map(Number), q=[]; for(let i=0;i+1<v.length;i+=2) q.push([v[i],v[i+1]]); cort(q,tg==='polygon'); } }); }
    finally{ host.remove(); } return E;
  }
  const ascii=s=>String(s).replace(/[\r\n]+/g,' ').replace(/[^\x20-\x7e]/g,c=>/[\u00a1-\u00ff]/.test(c)&&!/[Ø°±]/.test(c)?c:c==='Ø'?'%%c':c==='°'?'%%d':c==='±'?'%%p':'\\U+'+c.codePointAt(0).toString(16).toUpperCase().padStart(4,'0'));
  function dxfTexto(E,unidad=4){
    const L=[], p=(c,v)=>{ L.push(String(c)); L.push(typeof v==='number'?String(Math.round(v*1e4)/1e4):String(v)); }, cap=[...new Set(E.map(e=>e.capa))]; let a=1e12,b=1e12,c=-1e12,d=-1e12; const ex=(x,y)=>{ a=Math.min(a,x); b=Math.min(b,y); c=Math.max(c,x); d=Math.max(d,y); };
    E.forEach(e=>{ if(e.pts) e.pts.forEach(q=>ex(q[0],q[1])); else if(e.v) e.v.forEach(q=>ex(q[0],q[1])); else { ex(e.x-(e.r||0),e.y-(e.r||0)); ex(e.x+(e.r||0),e.y+(e.r||0)); } }); if(a>c) a=b=0,c=d=100;
    p(0,'SECTION');p(2,'HEADER');p(9,'$ACADVER');p(1,'AC1009');p(9,'$DWGCODEPAGE');p(3,'ANSI_1252');p(9,'$INSUNITS');p(70,unidad);p(9,'$MEASUREMENT');p(70,1);p(9,'$EXTMIN');p(10,a);p(20,b);p(30,0);p(9,'$EXTMAX');p(10,c);p(20,d);p(30,0);p(0,'ENDSEC');
    p(0,'SECTION');p(2,'TABLES');p(0,'TABLE');p(2,'LTYPE');p(70,1);p(0,'LTYPE');p(2,'CONTINUOUS');p(70,0);p(3,'Solid line');p(72,65);p(73,0);p(40,0);p(0,'ENDTAB');
    p(0,'TABLE');p(2,'LAYER');p(70,cap.length+1);[['0',7],...cap.map(x=>[x,CAPAS[x]||7])].forEach(([l,k])=>{p(0,'LAYER');p(2,l);p(70,0);p(62,k);p(6,'CONTINUOUS');});p(0,'ENDTAB');
    p(0,'TABLE');p(2,'STYLE');p(70,1);p(0,'STYLE');p(2,'STANDARD');p(70,0);p(40,0);p(41,1);p(50,0);p(71,0);p(42,2.5);p(3,'arial.ttf');p(4,'');p(0,'ENDTAB');p(0,'ENDSEC');
    p(0,'SECTION');p(2,'ENTITIES');
    E.forEach(e=>{ if(e.t==='C'){p(0,'CIRCLE');p(8,e.capa);p(10,e.x);p(20,e.y);p(30,0);p(40,e.r);}
      else if(e.t==='T'){p(0,'TEXT');p(8,e.capa);p(10,e.x);p(20,e.y);p(30,0);p(40,Math.max(0.01,e.h));p(1,ascii(e.s));if(Math.abs(e.a)>0.01)p(50,e.a);p(41,0.95);p(7,'STANDARD');}
      else if(e.t==='F'){p(0,'3DFACE');p(8,e.capa);if(e.aci)p(62,e.aci);const v=e.v.length===3?[...e.v,e.v[2]]:e.v;v.forEach((q,i)=>{p(10+i,q[0]);p(20+i,q[1]);p(30+i,q[2]);});}
      else {p(0,'POLYLINE');p(8,e.capa);p(66,1);p(70,e.c?1:0);p(10,0);p(20,0);p(30,0);e.pts.forEach(q=>{p(0,'VERTEX');p(8,e.capa);p(10,q[0]);p(20,q[1]);p(30,0);});p(0,'SEQEND');p(8,e.capa);} });
    p(0,'ENDSEC');p(0,'EOF'); return L.join('\r\n')+'\r\n';
  }
  /* varias hojas en un mismo DXF, una al lado de la otra */
  function dxfHojas(nombre,hojas){ busy(true,'Generando DXF…'); setTimeout(()=>{ try{ let x=0, E=[]; hojas.forEach(h=>{ E=E.concat(entidades(svgDe([0,0,h.W,h.H],h.f),h.H,x,0)); x+=h.W+20; }); bajar(nombre,E); }catch(e){ console.error(e); alert('No se pudo generar el DXF: '+e.message); }finally{ busy(false); } },30); }
  function bajar(nombre,E,u){ const s=dxfTexto(E,u); Exp.ultimo={nombre:nombre+'.dxf',texto:s}; download(nombre+'.dxf',new Blob([Uint8Array.from(s,c=>c.charCodeAt(0)&255)],{type:'application/dxf'})); toast('DXF generado: '+E.length+' entidades'); }
  function csv(nombre,bloques){ const q=v=>{ v=String(v??''); if(/^[=+\-@\t]/.test(v)&&!/^-?[\d.,]+$/.test(v)) v="'"+v; return '"'+v.replace(/"/g,'""')+'"'; }; let s='\ufeff'; bloques.forEach(B=>{ if(B.nota) return; if(B.t) s+=q(B.t)+'\n'; s+=B.cols.map(c=>q(c.t)).join(';')+'\n'; B.filas.forEach(f=>s+=B.cols.map(c=>q(f[c.k])).join(';')+'\n'); s+='\n'; }); Exp.ultimo={nombre:nombre+'.csv',texto:s}; download(nombre+'.csv',s,'text/csv;charset=utf-8'); toast('Tabla exportada'); }
  return {ISO,CAPAS,g,T,svgDe,rotulo,hoja,tablas,ajus,partir,pdf,entidades,dxfTexto,dxfHojas,bajar,csv,ultimo:null};
})();
