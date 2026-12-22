/* ===== lib.js ===== */
/* =====================================================================
   Biblioteca de componentes para frentes de tablero
   Coordenadas locales en mm, centro (0,0). Medidas de calado típicas
   (IEC 60947-5-1 / catálogos Schneider, Siemens, ABB, Rittal, etc.)
   ===================================================================== */
const CATS=[
  ['pb','Pulsadores'],['em','Parada de emergencia'],['sel','Selectores, llaves y joysticks'],['lamp','Señalización'],
  ['inst','Instrumentos'],['ctrl','Controladores y displays'],['man','Maniobra'],['din','Aparatos modulares'],
  ['vent','Ventilación'],['misc','Conexiones y varios'],['gen','Perforaciones genéricas']
];
const LIB={};
function def(k,o){ o.key=k; o.params=o.params||{}; o.pdefs=o.pdefs||[]; LIB[k]=o; }
const call=(v,el)=>typeof v==='function'?v(el):v;
function cutOf(el){ const d=LIB[el.kind]; return d?call(d.cut,el):null; }
function bodyOf(el){ const d=LIB[el.kind]; return d?call(d.body,el):{s:'c',d:10}; }
function zoneOf(el){ const d=LIB[el.kind]; return d&&d.zone?call(d.zone,el):bodyOf(el); }
function holesOf(el){ const d=LIB[el.kind]; return d&&d.holes?(call(d.holes,el)||[]):[]; }
const dimsOf=g=>g?(g.s==='c'?[g.d,g.d]:[g.w,g.h]):[0,0];
function cutText(c){ if(!c)return '—'; return c.s==='c'?`Ø${fmt(c.d)}`:`${fmt(c.w)}×${fmt(c.h)}`; }
function sameCut(a,b){ if(!a||!b)return !a&&!b; if(a.s!==b.s)return false;
  if(a.s==='c')return Math.abs(a.d-b.d)<0.05; return (Math.abs(a.w-b.w)<0.05&&Math.abs(a.h-b.h)<0.05); }

/* -------- parámetros comunes -------- */
const P_BISEL={k:'bisel',l:'Bisel',t:'sel',o:[['metal','Metálico (cromado)'],['negro','Plástico negro']]};
const P_SIM={k:'sim',l:'Símbolo',t:'sel',o:[['','—'],['I','I'],['O','O'],['0','0'],['►','►'],['■','■'],['R','R (reset)'],['?','? (test)']]};
const C_PB=['verde','rojo','negro','amarillo','azul','blanco','gris'];
const C_LAMP=['verde','rojo','amarillo','ambar','azul','blanco'];
const C_KNOB=['negro','rojo','azul','verde','blanco','amarillo','gris'];
const UNITS=['A','V','Hz','kW','kVAr','cos φ','%','rpm','bar','°C','mA'];

/* -------- helpers de dibujo -------- */
const pf=(mode,f)=>mode==='laser'?'none':f;
const ps=(mode,s)=>mode==='laser'?'#000000':s;
function bezel(r,type){
  if(type==='negro') return C(r,G('flat','#2b2b2b'),'#0d0d0d',0.25)+C(r*0.865,'#141414');
  return C(r,G('metal','#999'),'#4b5056',0.2)+C(r*0.865,'#1a1a1a');
}
function hl(rx,ry,dx,dy,op){ return `<ellipse cx="${n(dx)}" cy="${n(dy)}" rx="${n(rx)}" ry="${n(ry)}" fill="#ffffff" opacity="${op||0.22}"/>`; }
function sym(s,size,c){ return s?txt(s,0,0,{size,bold:true,anchor:'middle',vb:'middle',fill:contrastInk(c)}):''; }
/* leyendas de posición alrededor de selectores (se imprimen en el mímico) */
function posLegends(legs,angles,r,size,ink,mode){
  let s='';
  legs.forEach((t,i)=>{ const a=angles[i]; if(a==null)return; const rad=a*Math.PI/180;
    const x=r*Math.sin(rad), y=-r*Math.cos(rad);
    s+=txt(t,x,y,{size,bold:true,anchor:'middle',vb:'middle',fill:ink,laser:mode==='laser'});
    const r1=r-size*1.05, r2=r1-1.1;
    if(r2>0) s+=Ln(r1*Math.sin(rad),-r1*Math.cos(rad),r2*Math.sin(rad),-r2*Math.cos(rad),ps(mode,ink),mode==='laser'?0.1:0.35,' stroke-linecap="round"');
  });
  return s;
}
function spread(nPos,step){ const a=[]; const st=step||45; const a0=-st*(nPos-1)/2; for(let i=0;i<nPos;i++)a.push(a0+st*i); return a; }

/* ======================= PULSADORES ======================= */
const pbDefaults={bisel:'metal',sim:''};
def('pb_flush',{variants:['verde','rojo','negro','amarillo','azul','blanco'],cat:'pb',name:'Pulsador rasante 22 mm',prefix:'S',cut:{s:'c',d:22.3},body:{s:'c',d:30},
  colors:C_PB,color:'verde',params:{...pbDefaults},pdefs:[P_BISEL,P_SIM],
  draw:(el,c)=>bezel(15,el.p.bisel)+C(12,G('flat',c),shade(c,-0.45),0.3)+hl(6,3.4,-3,-4.5,0.2)+sym(el.p.sim,8,c)});
def('pb_ext',{cat:'pb',name:'Pulsador saliente 22 mm',prefix:'S',cut:{s:'c',d:22.3},body:{s:'c',d:30},
  colors:C_PB,color:'rojo',params:{...pbDefaults},pdefs:[P_BISEL,P_SIM],
  draw:(el,c)=>bezel(15,el.p.bisel)+C(12.3,shade(c,-0.5))+C(11,G('dome',c))+hl(5,2.8,-2.6,-4,0.25)+sym(el.p.sim,7.5,c)});
def('pb_lum',{cat:'pb',name:'Pulsador luminoso 22 mm',prefix:'S',cut:{s:'c',d:22.3},body:{s:'c',d:30},
  colors:C_LAMP,color:'verde',params:{...pbDefaults},pdefs:[P_BISEL,P_SIM],
  draw:(el,c)=>bezel(15,el.p.bisel)+C(12.3,'#202020')+C(11.6,G('glow',c),shade(c,-0.35),0.3)+C(8.2,'none','#ffffff',0.3,' opacity="0.35"')+sym(el.p.sim,7.5,c)});
def('pb_mush',{cat:'pb',name:'Pulsador hongo 22 mm',prefix:'S',cut:{s:'c',d:22.3},
  body:el=>({s:'c',d:+el.p.hongo||40}),colors:C_PB,color:'rojo',params:{bisel:'negro',hongo:'40'},
  pdefs:[P_BISEL,{k:'hongo',l:'Hongo Ø',t:'sel',o:[['40','Ø40 mm'],['60','Ø60 mm (golpe de puño)']]}],
  draw:(el,c)=>{const r=(+el.p.hongo||40)/2; return bezel(15,el.p.bisel)+C(r+0.4,shade(c,-0.55))+C(r,G('dome',c))+hl(r*0.45,r*0.25,-r*0.25,-r*0.4,0.25);}});
def('pb_double',{cat:'pb',name:'Pulsador doble con piloto',prefix:'S',cut:{s:'c',d:22.3},body:{s:'r',w:32,h:58,r:4},
  colors:C_LAMP,color:'blanco',params:{bisel:'negro'},pdefs:[P_BISEL],
  draw:(el,c)=>{ const met=el.p.bisel!=='negro';
    return R(-16,-29,32,58,4,met?G('metal'):G('lin','#2b2b2b'),'#111',0.25)+R(-13.5,-26.5,27,53,3,'#161616')
      +`<g transform="translate(0,-16)">${C(9,G('flat',COLORS.verde),'#0d4a1a',0.3)}${sym('I',6,COLORS.verde)}</g>`
      +`<g transform="translate(0,16)">${C(9,G('flat',COLORS.rojo),'#5a0f0a',0.3)}${sym('O',6,COLORS.rojo)}</g>`
      +C(4.4,G('glow',c),shade(c,-0.4),0.25);}});
def('pb16',{cat:'pb',name:'Pulsador 16 mm',prefix:'S',cut:{s:'c',d:16.2},body:{s:'c',d:20},
  colors:C_PB,color:'verde',params:{...pbDefaults},pdefs:[P_BISEL,P_SIM],
  draw:(el,c)=>bezel(10,el.p.bisel)+C(7.8,G('flat',c),shade(c,-0.45),0.25)+hl(4,2.2,-2,-3,0.2)+sym(el.p.sim,5.5,c)});
def('pb30',{cat:'pb',name:'Pulsador 30 mm (serie pesada)',prefix:'S',cut:{s:'c',d:30.5},body:{s:'c',d:42},
  colors:C_PB,color:'verde',params:{...pbDefaults},pdefs:[P_BISEL,P_SIM],
  draw:(el,c)=>bezel(21,el.p.bisel)+C(16.5,G('flat',c),shade(c,-0.45),0.35)+hl(8,4.5,-4,-6,0.2)+sym(el.p.sim,11,c)});


/* ======================= PULSADORES PROTEGIDOS ======================= */
const TAPA={transparente:['#cfe8ff',0.35],amarilla:['#f2c200',0.92],roja:['#d42a20',0.9]};
def('pb_cover',{cat:'pb',name:'Pulsador con tapa protectora abatible',prefix:'S',cut:{s:'c',d:22.3},body:{s:'r',w:40,h:52,r:4},
  colors:C_PB,color:'rojo',params:{bisel:'negro',tapa:'transparente',precinto:'no'},
  pdefs:[P_BISEL,{k:'tapa',l:'Tapa',t:'sel',o:[['transparente','Transparente'],['amarilla','Amarilla'],['roja','Roja']]},{k:'precinto',l:'Precintable / candado',t:'sel',o:[['no','No'],['si','Sí']]}],
  draw:(el,c)=>{ const [tc,op]=TAPA[el.p.tapa]||TAPA.transparente;
    let o=R(-20,-26,40,52,4,G('lin','#2b2b2b'),'#0d0d0d',0.3)+R(-17,-8,34,6,1.5,'#111')
      +bezel(15,el.p.bisel)+C(11.6,G('flat',c),shade(c,-0.45),0.3)+hl(5.5,3,-3,-4,0.2);
    o+=`<g opacity="${op}">${R(-18,-22,36,44,5,G('lin',tc),shade(tc,-0.4),0.4)}</g>`+R(-18,-22,36,44,5,'none',shade(tc,-0.45),0.35);
    o+=R(-12,-25.5,24,4,1.2,G('metal'),'#555',0.2);
    if(el.p.precinto==='si') o+=R(-4,21,8,4.5,1,G('metal'),'#555',0.2)+CC(0,23.2,1.1,'#222');
    return o; }});
def('pb_guard',{cat:'pb',name:'Pulsador con collar protector',prefix:'S',cut:{s:'c',d:22.3},body:{s:'c',d:40},
  colors:C_PB,color:'verde',params:{bisel:'negro',collar:'amarillo',sim:''},
  pdefs:[P_BISEL,{k:'collar',l:'Collar',t:'sel',o:[['amarillo','Amarillo'],['negro','Negro'],['gris','Gris']]},P_SIM],
  draw:(el,c)=>{ const cc=COLORS[el.p.collar]||COLORS.amarillo;
    return C(20,G('flat',cc),shade(cc,-0.5),0.35)+C(16.2,shade(cc,-0.45))+C(15.4,'#141414')+bezel(14.6,el.p.bisel)+C(11.2,G('flat',c),shade(c,-0.45),0.3)+hl(5,2.8,-2.8,-4,0.2)+sym(el.p.sim,7.5,c); }});

/* ======================= EMERGENCIA ======================= */
def('estop',{cat:'em',name:'Parada de emergencia con placa',prefix:'S',cut:{s:'c',d:22.3},
  body:el=>({s:'c',d:Math.max(40,+el.p.placa||0)}),
  params:{placa:'60',t1:'PARADA DE',t2:'EMERGENCIA'},
  pdefs:[{k:'placa',l:'Placa Ø',t:'sel',o:[['60','Ø60 mm'],['75','Ø75 mm'],['90','Ø90 mm'],['0','Sin placa']]},
         {k:'t1',l:'Texto superior',t:'text'},{k:'t2',l:'Texto inferior',t:'text'}],
  print:(el,ink,mode)=>{ const D=+el.p.placa||0; if(!D)return ''; const R0=D/2; const sz=D<=60?3.4:D<=75?4.4:5.4;
    const band=R0-20; const rT=20+band*0.42, rB=20+band*0.32;
    return C(R0,pf(mode,'#f2c200'),ps(mode,'#7a6000'),mode==='laser'?0.1:0.3)
      +arcTxt(el.p.t1||'',rT,{size:sz,bold:true,fill:'#111111',laser:mode==='laser'})
      +arcTxt(el.p.t2||'',rB,{size:sz,bold:true,fill:'#111111',bottom:true,laser:mode==='laser'}); },
  draw:()=>bezel(15,'negro')+C(20.4,'#5e0b07')+C(20,G('dome',COLORS.rojo))+C(13.5,'none','#ffffff',0.25,' opacity="0.25"')+hl(9,5,-5,-8,0.25)});
def('estop_g',{cat:'em',name:'Parada de emergencia con protector',prefix:'S',cut:{s:'c',d:22.3},body:{s:'c',d:52},
  draw:()=>C(26,G('flat','#f2c200'),'#7a6000',0.3)+C(21.5,'#1b1b1b')+C(19.4,'#5e0b07')+C(19,G('dome',COLORS.rojo))+hl(8.5,4.8,-5,-7.5,0.25)
     +R(-3,-26.5,6,5,1,'#1b1b1b')+R(-3,21.5,6,5,1,'#1b1b1b')});
def('estop30',{cat:'em',name:'Parada de emergencia 30 mm',prefix:'S',cut:{s:'c',d:30.5},body:{s:'c',d:60},
  params:{t1:'PARADA DE',t2:'EMERGENCIA'},pdefs:[{k:'t1',l:'Texto superior',t:'text'},{k:'t2',l:'Texto inferior',t:'text'}],
  print:(el,ink,mode)=>C(40,pf(mode,'#f2c200'),ps(mode,'#7a6000'),mode==='laser'?0.1:0.3)
      +arcTxt(el.p.t1||'',33.5,{size:4.6,bold:true,fill:'#111',laser:mode==='laser'})+arcTxt(el.p.t2||'',32.6,{size:4.6,bold:true,fill:'#111',bottom:true,laser:mode==='laser'}),
  zone:{s:'c',d:80},
  draw:()=>bezel(21,'negro')+C(30.4,'#5e0b07')+C(30,G('dome',COLORS.rojo))+hl(13,7,-8,-12,0.25)});

/* ======================= SELECTORES ======================= */
function drawSelector(el,c){
  const p=el.p, nPos=+p.n||2, ang=nPos===3?0:-45;
  let s=bezel(15,p.bisel);
  if(p.manija==='llave'){
    s+=C(12.4,G('metal'))+C(8.6,G('metal'),'#555',0.25)
      +`<g transform="rotate(${ang})">${R(-1.6,-12.5,3.2,25,1.2,G('metal'),'#444',0.2)}${CC(0,-11,3.2,G('metal'),'#444',0.25)}${CC(0,-11,1.3,'#1a1a1a')}${R(-0.7,-4,1.4,8,0.3,'#222')}</g>`;
    return s;
  }
  const L=p.manija==='larga'?16:12.4, W=p.manija==='larga'?7:7.6;
  s+=C(12.4,G('flat',c),shade(c,-0.5),0.25)
    +`<g transform="rotate(${ang})">${R(-W/2,-L,W,2*L,W/2,G('lin',c),shade(c,-0.55),0.25)}${Ln(0,-L+2,0,-L+7,contrastInk(c),1.1,' stroke-linecap="round"')}</g>`;
  return s;
}
function selPrint(el,ink,mode){ const nPos=+el.p.n||2; const legs=String(el.p.leg||'').split('|');
  return posLegends(legs,nPos===3?[-45,0,45]:[-45,45],20.2,3.1,ink,mode); }
const P_SEL=[{k:'n',l:'Posiciones',t:'sel',o:[['2','2 posiciones'],['3','3 posiciones']]},
  {k:'manija',l:'Accionamiento',t:'sel',o:[['corta','Manija corta'],['larga','Manija larga'],['llave','Llave']]},
  {k:'leg',l:'Leyendas (sep. |)',t:'text'},{k:'ret',l:'Retorno',t:'sel',o:[['','Fijo'],['resorte','Con retorno a resorte']]},P_BISEL];
const selBase={cat:'sel',prefix:'S',cut:{s:'c',d:22.3},body:{s:'c',d:30},zone:{s:'c',d:47},colors:C_KNOB,color:'negro',pdefs:P_SEL,draw:drawSelector,print:selPrint};
def('sel2',{...selBase,name:'Selector 2 posiciones',params:{n:'2',manija:'corta',leg:'0|I',ret:'',bisel:'metal'}});
def('sel3',{...selBase,name:'Selector 3 posiciones',params:{n:'3',manija:'corta',leg:'I|0|II',ret:'',bisel:'metal'}});
def('sel3ma',{...selBase,name:'Selector MAN-0-AUT',params:{n:'3',manija:'larga',leg:'MAN|0|AUT',ret:'',bisel:'metal'}});
def('key2',{...selBase,name:'Selector a llave 2 pos.',colors:null,params:{n:'2',manija:'llave',leg:'0|I',ret:'',bisel:'metal'}});
def('key3',{...selBase,name:'Selector a llave 3 pos.',colors:null,params:{n:'3',manija:'llave',leg:'I|0|II',ret:'',bisel:'metal'}});

/* ======================= SEÑALIZACIÓN ======================= */
def('pl22',{variants:C_LAMP,cat:'lamp',name:'Ojo de buey / piloto 22 mm',prefix:'H',cut:{s:'c',d:22.3},body:{s:'c',d:30},
  colors:C_LAMP,color:'verde',params:{bisel:'metal'},pdefs:[P_BISEL],
  draw:(el,c)=>bezel(15,el.p.bisel)+C(12.5,'#1d1d1d')+C(11.8,G('glow',c),shade(c,-0.4),0.3)+C(7.6,'none','#ffffff',0.3,' opacity="0.3"')+hl(4.6,2.6,-3.4,-4.6,0.35)});
def('pl16',{cat:'lamp',name:'Piloto 16 mm',prefix:'H',cut:{s:'c',d:16.2},body:{s:'c',d:20},
  colors:C_LAMP,color:'rojo',params:{bisel:'metal'},pdefs:[P_BISEL],
  draw:(el,c)=>bezel(10,el.p.bisel)+C(7.8,G('glow',c),shade(c,-0.4),0.25)+hl(3,1.7,-2.2,-3,0.35)});
def('led8',{cat:'lamp',name:'Piloto LED 8 mm',prefix:'H',cut:{s:'c',d:8},body:{s:'c',d:11},
  colors:C_LAMP,color:'verde',draw:(el,c)=>C(5.5,G('metal'),'#555',0.15)+C(4,G('glow',c),shade(c,-0.4),0.2)+hl(1.5,0.9,-1.1,-1.5,0.5)});
def('buzzer',{cat:'lamp',name:'Zumbador / buzzer 22 mm',prefix:'H',cut:{s:'c',d:22.3},body:{s:'c',d:30},params:{bisel:'negro'},pdefs:[P_BISEL],
  draw:el=>{ let s=bezel(15,el.p.bisel)+C(12.4,G('flat','#2a2a2a'));
    [[0,1],[3.2,6],[6.4,12],[9.4,16]].forEach(([r,k])=>{ for(let i=0;i<k;i++){const a=i/k*Math.PI*2; s+=CC(r*Math.cos(a),r*Math.sin(a),0.75,'#050505');} }); return s; }});

/* ======================= INSTRUMENTOS ======================= */
function drawMeter(el,s){
  const p=el.p, k=s/96, h=s/2;
  let o=R(-h,-h,s,s,1.6*k+0.6,G('lin','#2a2a2a'),'#0a0a0a',0.3)+R(-h+s*0.055,-h+s*0.055,s*0.89,s*0.89,0.8,'#fbfbf6');
  const py=s*0.30, Rr=s*0.56, a0=-48, a1=48;
  const pt=(a,r)=>[r*Math.sin(a*Math.PI/180), py-r*Math.cos(a*Math.PI/180)];
  const [sx,sy]=pt(a0,Rr), [ex,ey]=pt(a1,Rr);
  o+=`<path d="M${n(sx)},${n(sy)} A${n(Rr)},${n(Rr)} 0 0 1 ${n(ex)},${n(ey)}" fill="none" stroke="#111" stroke-width="${n(0.5*k+0.15)}"/>`;
  for(let i=0;i<=20;i++){ const a=a0+(a1-a0)*i/20, L=i%2?0.045:0.085; const [x1,y1]=pt(a,Rr), [x2,y2]=pt(a,Rr*(1-L)); o+=Ln(x1,y1,x2,y2,'#111',(i%2?0.35:0.6)*k+0.1); }
  const mn=parseFloat(String(p.rmin).replace(',','.')), mx=parseFloat(String(p.rmax).replace(',','.'));
  const lab=[p.rmin, (!isNaN(mn)&&!isNaN(mx))?String(Math.round((mn+mx)/2*100)/100).replace('.',','):'', p.rmax];
  [a0,0,a1].forEach((a,i)=>{ const [x,y]=pt(a,Rr*0.8); o+=txt(lab[i],x,y,{size:s*0.07,anchor:'middle',vb:'middle',fill:'#111'}); });
  o+=txt(p.unit||'',0,s*0.12,{size:s*0.13,bold:true,anchor:'middle',vb:'middle',fill:'#111'});
  const na=-18; const [nx,ny]=pt(na,Rr*1.02);
  o+=Ln(0,py,nx,ny,'#c4161c',0.55*k+0.15,' stroke-linecap="round"')+CC(0,py,s*0.04,'#151515');
  o+=txt('1,5',-h+s*0.12,h-s*0.1,{size:s*0.045,fill:'#444'});
  return o;
}
const P_METER=[{k:'unit',l:'Unidad',t:'sel',o:UNITS.map(u=>[u,u])},{k:'rmin',l:'Escala mín.',t:'text'},{k:'rmax',l:'Escala máx.',t:'text'},{k:'tr',l:'Relación TI/TV',t:'text'}];
def('meter48',{cat:'inst',name:'Instrumento analógico 48×48',prefix:'P',cut:{s:'r',w:45,h:45,r:0},body:{s:'r',w:48,h:48,r:1},
  params:{unit:'A',rmin:'0',rmax:'100',tr:''},pdefs:P_METER,draw:el=>drawMeter(el,48)});
def('meter72',{cat:'inst',name:'Instrumento analógico 72×72',prefix:'P',cut:{s:'r',w:68,h:68,r:0},body:{s:'r',w:72,h:72,r:1},
  params:{unit:'V',rmin:'0',rmax:'500',tr:''},pdefs:P_METER,draw:el=>drawMeter(el,72)});
def('meter96',{cat:'inst',name:'Instrumento analógico 96×96',prefix:'P',cut:{s:'r',w:92,h:92,r:0},body:{s:'r',w:96,h:96,r:1},
  params:{unit:'A',rmin:'0',rmax:'400',tr:'400/5'},pdefs:P_METER,draw:el=>drawMeter(el,96)});
def('sync96',{cat:'inst',name:'Sincronoscopio 96×96',prefix:'P',cut:{s:'r',w:92,h:92,r:0},body:{s:'r',w:96,h:96,r:1},
  draw:()=>{ let o=R(-48,-48,96,96,1.6,G('lin','#2a2a2a'),'#0a0a0a',0.3)+C(42,'#fbfbf6','#111',0.4);
    for(let i=0;i<24;i++){const a=i/24*Math.PI*2, L=i%6?2.5:4.5; o+=Ln(39*Math.sin(a),-39*Math.cos(a),(39-L)*Math.sin(a),-(39-L)*Math.cos(a),'#111',i%6?0.35:0.7);}
    o+=R(-2.5,-39,5,8,0.5,'#1f9a3a')+txt('◄ LENTO',-18,12,{size:3.6,bold:true,anchor:'middle',fill:'#111'})+txt('RÁPIDO ►',18,12,{size:3.6,bold:true,anchor:'middle',fill:'#111'})
      +txt('SINCRONOSCOPIO',0,24,{size:3.4,anchor:'middle',fill:'#444'})+Ln(0,0,0,-33,'#111',1.4,' stroke-linecap="round"')+C(3,'#151515');
    return o; }});
function drawMulti(el,s){
  const h=s/2, rows=String(el.p.lineas||'').split('|').slice(0,3);
  let o=R(-h,-h,s,s,1.5,G('lin','#2a2a2a'),'#0a0a0a',0.3)+R(-s*0.4,-s*0.41,s*0.8,s*0.56,1,'#0c1a10')+R(-s*0.38,-s*0.39,s*0.76,s*0.52,0.6,G('screen','#bcd7b0'));
  rows.forEach((r,i)=>{ const [v,...u]=r.trim().split(' '); const y=-s*0.25+i*s*0.165;
    o+=txt(v||'',s*0.2,y,{size:s*0.115,fam:'narrow',bold:true,anchor:'end',vb:'middle',fill:'#13220f'})
      +txt(u.join(' '),s*0.23,y,{size:s*0.065,bold:true,vb:'middle',fill:'#13220f'}); });
  for(let i=0;i<4;i++) o+=R(-s*0.36+i*s*0.19,s*0.24,s*0.14,s*0.08,0.8,G('lin','#5a5f66'),'#111',0.2);
  return o;
}
def('multi96',{cat:'inst',name:'Multimedidor / analizador 96×96',prefix:'P',cut:{s:'r',w:92,h:92,r:0},body:{s:'r',w:96,h:96,r:1},
  params:{lineas:'230.4 V|125.0 A|50.00 Hz'},pdefs:[{k:'lineas',l:'Lecturas (sep. |)',t:'text'}],draw:el=>drawMulti(el,96)});
def('multi72',{cat:'inst',name:'Multimedidor digital 72×72',prefix:'P',cut:{s:'r',w:68,h:68,r:0},body:{s:'r',w:72,h:72,r:1},
  params:{lineas:'398 V|62.4 A|0.92 cos'},pdefs:[{k:'lineas',l:'Lecturas (sep. |)',t:'text'}],draw:el=>drawMulti(el,72)});
function drawHoro(w,h){
  let o=R(-w/2,-h/2,w,h,1,G('lin','#2a2a2a'),'#0a0a0a',0.3)+R(-w/2+2,-h/2+2,w-4,h-4,0.5,'#f4f4f0');
  const cw=Math.min(3.9,(w-10)/7), bh=Math.min(9,h*0.38), y0=h>30?-bh/2-3:-bh/2-1.6, x0=-cw*3.5;
  o+=R(x0-0.6,y0-0.6,cw*7+1.2,bh+1.2,0.4,'#111');
  for(let i=0;i<7;i++){ const red=i===6; o+=R(x0+i*cw+0.2,y0,cw-0.4,bh,0.2,red?'#c4161c':'#1a1a1a')+txt('0',x0+i*cw+cw/2,y0+bh/2,{size:bh*0.72,fam:'narrow',bold:true,anchor:'middle',vb:'middle',fill:'#ffffff'}); }
  o+=txt('h',x0+cw*7+2,y0+bh/2,{size:bh*0.6,bold:true,vb:'middle',fill:'#111'});
  if(h>30) o+=txt('HORÓMETRO',0,h/2-7,{size:3,anchor:'middle',fill:'#444'});
  return o;
}
def('horo48',{cat:'inst',name:'Horómetro 48×48',prefix:'P',cut:{s:'r',w:45,h:45,r:0},body:{s:'r',w:48,h:48,r:1},draw:()=>drawHoro(48,48)});
def('horo2448',{cat:'inst',name:'Horómetro 48×24',prefix:'P',cut:{s:'r',w:45,h:22.5,r:0},body:{s:'r',w:48,h:24,r:1},draw:()=>drawHoro(48,24)});
def('pot',{cat:'inst',name:'Potenciómetro con dial',prefix:'R',cut:{s:'c',d:10},body:{s:'c',d:28},zone:{s:'c',d:46},
  params:{esc:'0|10'},pdefs:[{k:'esc',l:'Escala (mín|máx)',t:'text'}],
  print:(el,ink,mode)=>{ let o=''; const [a,b]=String(el.p.esc||'0|10').split('|'); const mn=parseFloat(a)||0, mx=parseFloat(b); const num=!isNaN(mx);
    for(let i=0;i<=10;i++){ const ang=(-135+27*i)*Math.PI/180, L=i%5?1.3:2.2; o+=Ln(16*Math.sin(ang),-16*Math.cos(ang),(16+L)*Math.sin(ang),-(16+L)*Math.cos(ang),ps(mode,ink),mode==='laser'?0.1:0.35);
      if(i%2===0){ const v=num?Math.round((mn+(mx-mn)*i/10)*10)/10:''; o+=txt(String(v).replace('.',','),20.6*Math.sin(ang),-20.6*Math.cos(ang),{size:2.4,anchor:'middle',vb:'middle',fill:ink,laser:mode==='laser'}); } }
    return o; },
  draw:()=>C(14,G('flat','#2a2a2a'),'#000',0.25)+C(11.4,G('lin','#3a3a3a'))+`<g transform="rotate(-135)">${Ln(0,-12.6,0,-6,'#ffffff',1.1,' stroke-linecap="round"')}</g>`});

/* ======================= CONTROLADORES / DISPLAYS ======================= */
function drawCtrl(w,h,p){
  let o=R(-w/2,-h/2,w,h,1.2,G('lin','#2a2a2a'),'#0a0a0a',0.3);
  const vert=h>w*1.4, big=w>=90;
  const dx=-w*0.42, dw=w*0.84, dy=-h/2+h*0.07, dh=vert?h*0.55:h*0.6;
  o+=R(dx,dy,dw,dh,0.6,'#0a0a0a');
  const fs=Math.min(dw*0.26,dh*(p.sv?0.36:0.6));
  const pvY=p.sv?dy+dh*0.3:dy+dh/2, svY=dy+dh*0.76;
  o+=txt(p.pv,dx+dw*0.94,pvY,{size:fs,fam:'narrow',bold:true,anchor:'end',vb:'middle',fill:p.pc||'#ff3b30'});
  if(p.sv) o+=txt(p.sv,dx+dw*0.94,svY,{size:fs*0.75,fam:'narrow',bold:true,anchor:'end',vb:'middle',fill:'#45d13a'});
  if(p.sv){ o+=txt('PV',dx+dw*0.05,pvY,{size:fs*0.3,vb:'middle',fill:'#bbb'})+txt('SV',dx+dw*0.05,svY,{size:fs*0.3,vb:'middle',fill:'#bbb'}); }
  const by=dy+dh+(h/2-dy-dh)*0.45, bw=w*0.17, labs=['SET','◄','▼','▲'];
  for(let i=0;i<4;i++){ const bx=-w*0.38+i*w*0.21; o+=R(bx,by-h*0.045,bw,h*0.09,0.6,G('lin','#5a5f66'),'#111',0.2)+txt(labs[i],bx+bw/2,by,{size:Math.min(h*0.05,w*0.06),bold:true,anchor:'middle',vb:'middle',fill:'#eee'}); }
  if(big||vert) o+=CC(w*0.36,-h/2+h*0.04,0.9,'#ff3b30')+CC(w*0.3,-h/2+h*0.04,0.9,'#45d13a');
  return o;
}
const P_CTRL=[{k:'pv',l:'Valor (PV)',t:'text'},{k:'sv',l:'Consigna (SV)',t:'text'}];
def('tc48',{cat:'ctrl',name:'Controlador temperatura 48×48',prefix:'K',cut:{s:'r',w:45,h:45,r:0},body:{s:'r',w:48,h:48,r:1},params:{pv:'85.0',sv:'80.0'},pdefs:P_CTRL,draw:el=>drawCtrl(48,48,el.p)});
def('tc4896',{cat:'ctrl',name:'Controlador 48×96 (vertical)',prefix:'K',cut:{s:'r',w:45,h:92,r:0},body:{s:'r',w:48,h:96,r:1},params:{pv:'85.0',sv:'80.0'},pdefs:P_CTRL,draw:el=>drawCtrl(48,96,el.p)});
def('tc96',{cat:'ctrl',name:'Controlador 96×96',prefix:'K',cut:{s:'r',w:92,h:92,r:0},body:{s:'r',w:96,h:96,r:1},params:{pv:'85.0',sv:'80.0'},pdefs:P_CTRL,draw:el=>drawCtrl(96,96,el.p)});
def('timer48',{cat:'ctrl',name:'Temporizador / contador 48×48',prefix:'K',cut:{s:'r',w:45,h:45,r:0},body:{s:'r',w:48,h:48,r:1},params:{pv:'00:00',sv:''},pdefs:P_CTRL,draw:el=>drawCtrl(48,48,{...el.p,pc:'#ffb000'})});
function drawHMI(bw,bh,cw,ch){
  let o=R(-bw/2,-bh/2,bw,bh,3,G('lin','#33383e'),'#111',0.35)+R(-cw/2+2,-ch/2+1,cw-4,ch-6,1,'#0b0d10');
  const sx=-cw/2+4, sy=-ch/2+3, sw=cw-8, sh=ch-10;
  o+=R(sx,sy,sw,sh,0.5,G('screen','#24476e'))+R(sx,sy,sw,sh*0.11,0,'#2f6db5');
  o+=txt('MAIN',sx+sw*0.03,sy+sh*0.055,{size:sh*0.06,bold:true,vb:'middle',fill:'#ffffff'});
  for(let i=0;i<3;i++) o+=R(sx+sw*0.05,sy+sh*(0.2+i*0.18),sw*0.28,sh*0.13,1,'#e8eef5',null,0,' opacity="0.92"');
  let pl=''; for(let i=0;i<=20;i++){ pl+=`${n(sx+sw*0.42+sw*0.53*i/20)},${n(sy+sh*0.7-Math.sin(i/3)*sh*0.12-i*sh*0.008)} `; }
  o+=R(sx+sw*0.4,sy+sh*0.2,sw*0.57,sh*0.7,0.8,'#0f2238')+`<polyline points="${pl}" fill="none" stroke="#45d13a" stroke-width="${n(sh*0.012+0.2)}"/>`;
  o+=CC(bw/2-5,bh/2-3.5,0.9,'#45d13a');
  return o;
}
def('hmi4',{cat:'ctrl',name:'Panel HMI 4"',prefix:'A',cut:{s:'r',w:123,h:99,r:0},body:{s:'r',w:140,h:116,r:3},draw:()=>drawHMI(140,116,123,99)});
def('hmi7',{cat:'ctrl',name:'Panel HMI 7"',prefix:'A',cut:{s:'r',w:197,h:141,r:0},body:{s:'r',w:214,h:158,r:3},draw:()=>drawHMI(214,158,197,141)});
def('hmi9',{cat:'ctrl',name:'Panel HMI 9"',prefix:'A',cut:{s:'r',w:251,h:166,r:0},body:{s:'r',w:267,h:182,r:3},draw:()=>drawHMI(267,182,251,166)});
def('hmi12',{cat:'ctrl',name:'Panel HMI 12"',prefix:'A',cut:{s:'r',w:310,h:221,r:0},body:{s:'r',w:330,h:241,r:3},draw:()=>drawHMI(330,241,310,221)});

/* ======================= MANIOBRA ======================= */
function drawCam(el,s,c){
  const k=s/48, p=el.p, legs=String(p.leg||'').split('|'), nP=legs.length;
  const plate=p.placa==='gris'?'#c9ccd0':'#262626', ink=contrastInk(plate);
  const angs=spread(nP,nP<=3?45:Math.min(60,240/(nP-1)));
  let o=R(-s/2,-s/2,s,s,2*k,G('lin',plate),'#0a0a0a',0.3);
  legs.forEach((t,i)=>{ const a=angs[i]*Math.PI/180, r=s*0.37; o+=txt(t,r*Math.sin(a),-r*Math.cos(a),{size:s*0.075,bold:true,anchor:'middle',vb:'middle',fill:ink});
     o+=Ln(s*0.27*Math.sin(a),-s*0.27*Math.cos(a),s*0.3*Math.sin(a),-s*0.3*Math.cos(a),ink,0.4*k); });
  const L=s*0.3, W=s*0.17;
  o+=C(s*0.2,G('flat',c),'#000',0.25)+`<g transform="rotate(${angs[0]||0})">${R(-W/2,-L,W,2*L,W/2,G('lin',c),'#000',0.25)}${Ln(0,-L+1.5*k,0,-L+6*k,contrastInk(c),0.9*k,' stroke-linecap="round"')}</g>`;
  return o;
}
const P_CAM=[{k:'leg',l:'Posiciones (sep. |)',t:'text'},{k:'placa',l:'Placa frontal',t:'sel',o:[['negro','Negra'],['gris','Gris']]}];
def('cam48v',{cat:'man',name:'Llave voltimétrica 48×48',prefix:'S',cut:{s:'c',d:22.3},body:{s:'r',w:48,h:48,r:2},colors:['negro','rojo','gris'],color:'negro',
  params:{leg:'0|R-S|S-T|T-R',placa:'negro'},pdefs:P_CAM,draw:(el,c)=>drawCam(el,48,c)});
def('cam48a',{cat:'man',name:'Llave amperimétrica 48×48',prefix:'S',cut:{s:'c',d:22.3},body:{s:'r',w:48,h:48,r:2},colors:['negro','rojo','gris'],color:'negro',
  params:{leg:'0|R|S|T',placa:'negro'},pdefs:P_CAM,draw:(el,c)=>drawCam(el,48,c)});
def('cam64',{cat:'man',name:'Conmutador rotativo 64×64',prefix:'S',cut:{s:'c',d:22.3},body:{s:'r',w:64,h:64,r:2},colors:['negro','rojo','gris'],color:'negro',
  params:{leg:'I|0|II',placa:'negro'},pdefs:P_CAM,draw:(el,c)=>drawCam(el,64,c)});
def('handle65',{cat:'man',name:'Manija de seccionador rotativo',prefix:'Q',cut:{s:'c',d:22.3},body:{s:'r',w:65,h:65,r:3},
  holes:[[-18,-18,4.3],[18,-18,4.3],[-18,18,4.3],[18,18,4.3]],
  params:{tipo:'emerg'},pdefs:[{k:'tipo',l:'Versión',t:'sel',o:[['emerg','Roja / amarilla (corte de emergencia)'],['normal','Negra / gris']]}],
  draw:el=>{ const em=el.p.tipo==='emerg'; const pl=em?'#f2c200':'#c9ccd0', hc=em?COLORS.rojo:'#232323';
    let o=R(-32.5,-32.5,65,65,3,G('lin',pl),'#333',0.3);
    [[-18,-18],[18,-18],[-18,18],[18,18]].forEach(([x,y])=>o+=CC(x,y,2.4,G('metal'),'#555',0.2));
    o+=txt('0',-25,0,{size:6,bold:true,anchor:'middle',vb:'middle',fill:'#111'})+txt('I',0,-25,{size:6,bold:true,anchor:'middle',vb:'middle',fill:'#111'});
    o+=C(14,G('flat',hc),'#000',0.3)+`<g transform="rotate(-90)">${R(-6,-25,12,36,6,G('lin',hc),'#000',0.3)}${Ln(0,-22,0,-15,'#fff',1.2,' stroke-linecap="round"')}</g>`;
    return o; }});

/* ======================= APARATOS MODULARES DIN ======================= */
def('din_win',{cat:'din',name:'Calado para aparatos modulares (DIN 45 mm)',prefix:'Q',
  cut:el=>({s:'r',w:(+el.p.mod||6)*18+1,h:46,r:0}),body:el=>({s:'r',w:(+el.p.mod||6)*18+9,h:56,r:1}),
  params:{mod:'6'},pdefs:[{k:'mod',l:'Módulos (18 mm)',t:'num'}],
  draw:el=>{ const m=Math.max(1,Math.round(+el.p.mod||6)), w=m*18+1;
    let o=R(-w/2-4,-28,w+8,56,1,'none','#777',0.3,' stroke-dasharray="1.5 1"')+R(-w/2,-23,w,46,0,'#2a2a2a');
    for(let i=0;i<m;i++){ const x=-w/2+0.5+i*18; o+=R(x+0.2,-22.5,17.6,45,0.6,G('lin','#efefeb'),'#9a9a9a',0.2)+R(x+5.8,-9,6.4,12,0.8,G('lin','#2f2f2f'))+R(x+3,-19,12,4,0.3,'#e3e3de','#bbb',0.15)+txt('C16',x+9,-17,{size:2.2,bold:true,anchor:'middle',vb:'middle',fill:'#333'}); }
    return o; }});

/* ======================= VENTILACIÓN ======================= */
function drawFan(cut,body){
  let o=R(-body/2,-body/2,body,body,3,G('lin','#c9ccd0'),'#7d8187',0.3)+R(-cut*0.46,-cut*0.46,cut*0.92,cut*0.92,1.5,'#8e9399');
  const step=Math.max(3,cut/26);
  for(let y=-cut*0.43;y<cut*0.43;y+=step) o+=R(-cut*0.43,y,cut*0.86,step*0.55,step*0.27,G('lin','#d9dcdf'));
  return o;
}
[[92,116.5],[125,148.5],[177,204],[223,255],[291,323]].forEach(([c,b])=>{
  def('fan'+c,{cat:'vent',name:`Ventilador / rejilla c/filtro ${c}×${c}`,prefix:'E',cut:{s:'r',w:c,h:c,r:0},body:{s:'r',w:b,h:b,r:3},
    params:{tipo:'ventilador'},pdefs:[{k:'tipo',l:'Tipo',t:'sel',o:[['ventilador','Ventilador con filtro'],['rejilla','Rejilla de salida con filtro']]}],draw:()=>drawFan(c,b)});
});

/* ======================= CONEXIONES Y VARIOS ======================= */
def('port22',{cat:'misc',name:'Pasamuro USB / RJ45 22 mm',prefix:'X',cut:{s:'c',d:22.3},body:{s:'c',d:30},
  params:{tipo:'USB-A'},pdefs:[{k:'tipo',l:'Conector',t:'sel',o:[['USB-A','USB-A'],['RJ45','RJ45'],['USB-C','USB-C']]}],
  draw:el=>{ let o=bezel(15,'negro')+C(12.4,'#1b1b1b');
    if(el.p.tipo==='RJ45') o+=R(-5.6,-4.8,11.2,9.6,0.6,'#0a0a0a','#444',0.2)+R(-4.6,-3.8,9.2,3,0.3,G('metal'));
    else if(el.p.tipo==='USB-C') o+=R(-4.4,-1.6,8.8,3.2,1.6,G('metal'),'#444',0.2)+R(-3.2,-0.6,6.4,1.2,0.6,'#222');
    else o+=R(-6.2,-2.5,12.4,5,0.4,G('metal'),'#444',0.2)+R(-5.2,-1.6,10.4,1.6,0.2,'#1a1a1a');
    return o; }});
def('fuse',{cat:'misc',name:'Portafusible de panel 5×20',prefix:'F',cut:{s:'c',d:12.5},body:{s:'c',d:16},
  draw:()=>{ let o=C(8,G('flat','#2a2a2a'),'#000',0.25); for(let i=0;i<20;i++){const a=i/20*Math.PI*2; o+=Ln(7.2*Math.cos(a),7.2*Math.sin(a),8*Math.cos(a),8*Math.sin(a),'#000',0.3);} return o+C(5.5,G('lin','#333'))+R(-3.8,-0.6,7.6,1.2,0.4,'#050505'); }});
def('socket',{cat:'misc',name:'Tomacorriente de panel 2P+T',prefix:'X',cut:{s:'r',w:46,h:46,r:0},body:{s:'r',w:56,h:56,r:4},
  holes:[[-23.5,-23.5,3.5],[23.5,23.5,3.5]],
  draw:()=>R(-28,-28,56,56,4,G('lin','#e9e9e6'),'#888',0.3)+C(19,G('flat','#e0e0dc'),'#999',0.25)+C(16,'#d2d2ce')+CC(-5,0,2.2,'#222')+CC(5,0,2.2,'#222')+R(-1.2,-15.6,2.4,4,0.3,G('metal'))+R(-1.2,11.6,2.4,4,0.3,G('metal'))+CC(-23.5,-23.5,1.6,'#999')+CC(23.5,23.5,1.6,'#999')});
def('plate',{cat:'misc',name:'Placa de identificación',prefix:'',cut:null,body:el=>({s:'r',w:+el.p.w||50,h:+el.p.h||15,r:1}),
  colors:['blanco','negro','amarillo','rojo','azul','gris','verde'],color:'blanco',
  holes:el=>el.p.tornillos==='si'?[[-(+el.p.w||50)/2+4,0,3.2],[(+el.p.w||50)/2-4,0,3.2]]:[],
  params:{w:'50',h:'15',texto:'TABLERO',pt:'14',tornillos:'no'},
  pdefs:[{k:'texto',l:'Texto',t:'text'},{k:'pt',l:'Tamaño (pt)',t:'num'},{k:'w',l:'Ancho (mm)',t:'num'},{k:'h',l:'Alto (mm)',t:'num'},{k:'tornillos',l:'Tornillos',t:'sel',o:[['no','Sin agujeros'],['si','2 × Ø3,2']]}],
  print:(el,ink,mode)=>{ const w=+el.p.w||50,h=+el.p.h||15, c=COLORS[el.color]||'#fff';
    return R(-w/2,-h/2,w,h,1,pf(mode,c),ps(mode,shade(c,-0.5)),mode==='laser'?0.1:0.3)+txt(el.p.texto,0,0,{size:(+el.p.pt||12)*MM_PER_PT,bold:true,anchor:'middle',vb:'middle',fill:contrastInk(c),laser:mode==='laser'}); },
  draw:()=>''});

/* ======================= GENÉRICAS ======================= */
def('hole_c',{cat:'gen',name:'Perforación circular',prefix:'X',cut:el=>({s:'c',d:+el.p.d||22.3}),body:el=>({s:'c',d:+el.p.d||22.3}),
  params:{d:'22.3'},pdefs:[{k:'d',l:'Diámetro (mm)',t:'num'}],
  draw:el=>{const r=(+el.p.d||22.3)/2; return C(r,G('flat','#33383d'),'#0b0b0b',0.25)+C(r*0.8,'none','#000',0.2,' opacity="0.4"');}});
def('hole_r',{cat:'gen',name:'Calado rectangular',prefix:'X',cut:el=>({s:'r',w:+el.p.w||45,h:+el.p.h||45,r:+el.p.r||0}),body:el=>({s:'r',w:+el.p.w||45,h:+el.p.h||45,r:+el.p.r||0}),
  params:{w:'45',h:'45',r:'0'},pdefs:[{k:'w',l:'Ancho (mm)',t:'num'},{k:'h',l:'Alto (mm)',t:'num'},{k:'r',l:'Radio esquinas',t:'num'}],
  draw:el=>{const w=+el.p.w||45,h=+el.p.h||45; return R(-w/2,-h/2,w,h,+el.p.r||0,G('lin','#33383d'),'#0b0b0b',0.25);}});


/* ======================= JOYSTICKS 22 mm (tipo Harmony XD5PA22 / XD5PA24) ======================= */
function drawJoy(el,c){
  const four=el.p.dir==='4';
  let s=C(23.5,G('flat','#2b2b2b'),'#0d0d0d',0.3)+C(20.6,'#161616')+C(19.6,'none','#3a3a3a',0.3);
  s+=R(-2.4,-16.5,4.8,33,2.4,'#050505'); if(four) s+=R(-16.5,-2.4,33,4.8,2.4,'#050505');
  s+=C(12.5,G('flat','#3c3c3c'),'#000',0.25)+C(9.5,'none','#000',0.25,' opacity="0.5"');
  s+=R(-1.6,-1.6,3.2,3.2,0.8,G('metal'))+C(7.8,shade(c,-0.55))+C(7.3,G('dome',c))+hl(3,1.8,-2.2,-3,0.35);
  return s;
}
function joyPrint(el,ink,mode){ const four=el.p.dir==='4'; const legs=String(el.p.leg||'').split('|');
  return posLegends(legs,four?[0,90,180,270]:[0,180],28.4,3.4,ink,mode); }
const P_JOY=[{k:'dir',l:'Direcciones',t:'sel',o:[['2','2 direcciones'],['4','4 direcciones']]},
  {k:'ret',l:'Accionamiento',t:'sel',o:[['resorte','Retorno a cero (autorretorno)'],['fijo','Enclavado (posición mantenida)']]},
  {k:'leg',l:'Leyendas (sep. |)',t:'text'}];
const joyBase={cat:'sel',prefix:'S',cut:{s:'c',d:22.3},body:{s:'c',d:47},zone:{s:'c',d:66},colors:['negro','rojo','amarillo','verde','azul'],color:'negro',pdefs:P_JOY,draw:drawJoy,print:joyPrint};
def('joy2',{...joyBase,name:'Joystick 2 posiciones 22 mm',params:{dir:'2',ret:'resorte',leg:'▲|▼'}});
def('joy4',{...joyBase,name:'Joystick 4 posiciones 22 mm',params:{dir:'4',ret:'resorte',leg:'▲|►|▼|◄'}});

/* ======================= MÁS SEÑALIZACIÓN E INSTRUMENTOS ======================= */
def('pl30',{cat:'lamp',name:'Piloto 30 mm (serie pesada)',prefix:'H',cut:{s:'c',d:30.5},body:{s:'c',d:42},
  colors:C_LAMP,color:'verde',params:{bisel:'metal'},pdefs:[P_BISEL],
  draw:(el,c)=>bezel(21,el.p.bisel)+C(17.2,'#1d1d1d')+C(16.4,G('glow',c),shade(c,-0.4),0.35)+C(10.5,'none','#ffffff',0.35,' opacity="0.3"')+hl(6.4,3.6,-4.6,-6.4,0.35)});
def('meter144',{cat:'inst',name:'Instrumento analógico 144×144',prefix:'P',cut:{s:'r',w:138,h:138,r:0},body:{s:'r',w:144,h:144,r:1.5},
  params:{unit:'kW',rmin:'0',rmax:'500',tr:''},pdefs:P_METER,draw:el=>drawMeter(el,144)});
const LEDC=['rojo','verde','azul','amarillo','blanco'];
def('dv22',{cat:'inst',name:'Indicador digital 22 mm (V/A/Hz/°C)',prefix:'P',cut:{s:'c',d:22.3},body:{s:'c',d:29},colors:LEDC,color:'rojo',
  params:{tipo:'V',val:'220'},pdefs:[{k:'tipo',l:'Magnitud',t:'sel',o:[['V','Voltímetro'],['A','Amperímetro'],['Hz','Frecuencímetro'],['°C','Termómetro']]},{k:'val',l:'Lectura de muestra',t:'text'}],
  draw:(el,c)=>{ const lc=shade(c,0.25);
    return C(14.5,G('flat','#2b2b2b'),'#000',0.25)+C(12.7,'#0b0b0b')+R(-9,-5,18,8.6,0.8,'#140707')
      +txt(el.p.val,5.8,-0.7,{size:6.4,fam:'narrow',bold:true,anchor:'end',vb:'middle',fill:lc})+txt(el.p.tipo,6.6,-0.7,{size:2.8,bold:true,vb:'middle',fill:lc}); }});
function drawDPM(w,h,el,c){ const lc=shade(c,0.2);
  let o=R(-w/2,-h/2,w,h,1,G('lin','#2a2a2a'),'#0a0a0a',0.3)+R(-w*0.42,-h*0.36,w*0.84,h*0.58,0.6,'#120606');
  o+=txt(el.p.val,w*0.3,-h*0.07,{size:h*0.42,fam:'narrow',bold:true,anchor:'end',vb:'middle',fill:lc})+txt(el.p.unit,w*0.33,-h*0.07,{size:h*0.17,bold:true,vb:'middle',fill:lc});
  if(h>=40) for(let i=0;i<4;i++) o+=R(-w*0.36+i*w*0.2,h*0.3,w*0.12,h*0.1,0.5,G('lin','#5a5f66'));
  return o; }
const P_DPM=[{k:'val',l:'Lectura de muestra',t:'text'},{k:'unit',l:'Unidad',t:'text'}];
def('dpm9648',{cat:'inst',name:'Indicador digital de panel 96×48',prefix:'P',cut:{s:'r',w:92,h:45,r:0},body:{s:'r',w:96,h:48,r:1},colors:LEDC,color:'rojo',
  params:{val:'1450',unit:'rpm'},pdefs:P_DPM,draw:(el,c)=>drawDPM(96,48,el,c)});
def('dpm4824',{cat:'inst',name:'Indicador digital de panel 48×24',prefix:'P',cut:{s:'r',w:45,h:22.2,r:0},body:{s:'r',w:48,h:24,r:1},colors:LEDC,color:'rojo',
  params:{val:'24.1',unit:'V'},pdefs:P_DPM,draw:(el,c)=>drawDPM(48,24,el,c)});

/* ======================= CONTROLADORES DE GRUPO ELECTRÓGENO ======================= */
function drawGen(bw,bh,big){
  let o=R(-bw/2,-bh/2,bw,bh,3,G('lin','#3a3f45'),'#111',0.35)+R(-bw/2+3,-bh/2+3,bw-6,bh-6,2,'#2a2e33');
  const sw=bw*(big?0.42:0.5), sh=bh*(big?0.36:0.4), sx=big?-bw*0.45:-sw/2, sy=-bh*0.4;
  o+=R(sx-1,sy-1,sw+2,sh+2,1,'#0b0d10')+R(sx,sy,sw,sh,0.5,G('screen','#9fc5d8'));
  ['400 V  50.0 Hz','125 A   87 kW','1500 rpm'].forEach((t,i)=>o+=txt(t,sx+sw*0.06,sy+sh*(0.25+i*0.27),{size:sh*0.14,fam:'narrow',bold:true,vb:'middle',fill:'#0d2330'}));
  const by=bh*(big?0.27:0.3), nb=big?8:5, bwid=bw*0.8/nb, cols=['#c4161c','#777','#777','#1f9a3a','#777','#777','#777','#777'];
  for(let i=0;i<nb;i++){ const x=-bw*0.4+i*bwid; o+=R(x+bwid*0.12,by-bwid*0.38,bwid*0.76,bwid*0.76,2,G('lin','#e6e7e8'),'#666',0.25)+C(0,'none')+CC(x+bwid*0.5,by,bwid*0.18,cols[i]); }
  if(big){ for(let r=0;r<4;r++)for(let c2=0;c2<2;c2++) o+=CC(bw*0.04+c2*bw*0.1,-bh*0.36+r*bh*0.09,1.4,r===0&&c2===0?'#45d13a':'#5b2121');
    for(let r=0;r<3;r++)for(let c2=0;c2<3;c2++) o+=R(bw*0.22+c2*bw*0.07,-bh*0.12+r*bh*0.1-3,bw*0.055,6,1.2,G('lin','#d7d9db'),'#777',0.2); }
  o+=txt('GEN-SET CONTROL',bw/2-6,bh/2-6,{size:Math.max(2.6,bh*0.035),bold:true,anchor:'end',fill:'#c9cdd2'});
  return o;
}
def('dse7320',{cat:'ctrl',name:'Controlador de grupo electrógeno (tipo DSE7320 MKII)',prefix:'A',cut:{s:'r',w:220,h:160,r:0},body:{s:'r',w:245,h:184,r:3},draw:()=>drawGen(245,184,true)});
def('dse4520',{cat:'ctrl',name:'Controlador de grupo electrógeno (tipo DSE4520 MKII)',prefix:'A',cut:{s:'r',w:118,h:92,r:0},body:{s:'r',w:140,h:113,r:3},draw:()=>drawGen(140,113,false)});

/* Perforaciones normalizadas (vista de perforaciones e importación DXF) */
const STD_CUTS=[
  {lbl:'Ø8',kind:'led8'},{lbl:'Ø10',kind:'pot'},{lbl:'Ø12,5',kind:'fuse'},{lbl:'Ø16,2',kind:'pb16'},{lbl:'Ø22,3',kind:'pb_flush'},{lbl:'Ø30,5',kind:'pb30'},
  {lbl:'45×22,5',kind:'horo2448'},{lbl:'45×45',kind:'meter48'},{lbl:'68×68',kind:'meter72'},{lbl:'92×92',kind:'multi96'},{lbl:'45×92',kind:'tc4896'},{lbl:'92×45',kind:'dpm9648'},{lbl:'138×138',kind:'meter144'},{lbl:'118×92',kind:'dse4520'},{lbl:'220×160',kind:'dse7320'},
  {lbl:'46×46',kind:'socket'},{lbl:'125×125',kind:'fan125'},{lbl:'177×177',kind:'fan177'},{lbl:'223×223',kind:'fan223'},
  {lbl:'123×99',kind:'hmi4'},{lbl:'197×141',kind:'hmi7'},{lbl:'251×166',kind:'hmi9'},{lbl:'310×221',kind:'hmi12'},
  {lbl:'DIN 6 mód.',kind:'din_win'},{lbl:'Ø libre',kind:'hole_c'},{lbl:'Rect. libre',kind:'hole_r'}
];

/* Rótulo por defecto según tipo/color */
function defaultLabel(kind,color,p){
  const d=LIB[kind]; if(!d) return ''; p=p||d.params;
  if(d.cat==='pb'){ if(kind==='pb_double')return 'MARCHA / PARADA'; return color==='verde'?'MARCHA':color==='rojo'?'PARADA':color==='azul'?'REPOSICIÓN':color==='amarillo'?'RESET ALARMA':color==='negro'?'ARRANQUE':'PULSADOR'; }
  if(d.cat==='lamp'){ if(kind==='buzzer')return 'ALARMA'; return color==='verde'?'EN MARCHA':color==='rojo'?'FALLA':color==='amarillo'||color==='ambar'?'ALARMA':color==='blanco'?'TENSIÓN':color==='azul'?'MANTENIMIENTO':'SEÑAL'; }
  if(kind.startsWith('joy')) return 'MANIOBRA';
  if(d.cat==='sel') return kind==='sel3ma'?'MODO':'SELECTOR';
  if(d.cat==='em') return '';
  if(kind.startsWith('meter')){ const u=p.unit; return ({A:'AMPERÍMETRO',mA:'AMPERÍMETRO',V:'VOLTÍMETRO',Hz:'FRECUENCÍMETRO',kW:'POTENCIA ACTIVA',kVAr:'POTENCIA REACTIVA','cos φ':'FACTOR DE POTENCIA',rpm:'VELOCIDAD',bar:'PRESIÓN','°C':'TEMPERATURA','%':'CARGA'})[u]||'INSTRUMENTO'; }
  if(kind==='sync96') return 'SINCRONISMO';
  if(kind.startsWith('multi')) return 'MULTIMEDIDOR';
  if(kind.startsWith('horo')) return 'HORAS DE MARCHA';
  if(kind==='pot') return 'VELOCIDAD';
  if(kind==='cam48v') return 'VOLTÍMETRO';
  if(kind==='cam48a') return 'AMPERÍMETRO';
  if(kind==='handle65') return 'INTERRUPTOR GENERAL';
  if(kind.startsWith('dse')) return 'GRUPO ELECTRÓGENO';
  if(d.cat==='ctrl') return kind.startsWith('hmi')?'':'TEMPERATURA';
  if(kind.startsWith('joy')) return 'MANIOBRA';
  if(kind==='dv22'){ const t=p.tipo; return t==='A'?'CORRIENTE':t==='Hz'?'FRECUENCIA':t==='°C'?'TEMPERATURA':'TENSIÓN'; }
  if(kind.startsWith('dpm')) return 'INDICADOR';
  if(kind.startsWith('dse')) return 'GRUPO ELECTRÓGENO';
  if(kind==='fuse') return 'FUSIBLE';
  if(kind==='port22') return 'PUERTO';
  if(kind==='socket') return 'TOMA 220 V';
  return '';
}
function bomDesc(el){
  const d=LIB[el.kind]; let s=d.name; const p=el.p||{};
  if(d.colors&&el.color) s+=' — '+(COLOR_NAME[el.color]||('color '+el.color));
  if(el.kind==='pb_cover') s+=` — tapa ${p.tapa}${p.precinto==='si'?', precintable':''}`;
  if(el.kind==='pb_guard') s+=` — collar ${p.collar}`;
  if(p.unit) s+=` — ${p.unit} ${p.rmin}–${p.rmax}${p.tr?` (${p.tr})`:''}`;
  if(p.leg) s+=` — ${p.leg.replace(/\|/g,'-')}`;
  if(p.dir) s+=` — ${p.ret==='fijo'?'enclavado':'autorretorno'}`;
  if(el.kind==='dv22') s+=` — ${p.tipo}`;
  if(p.manija&&d.cat==='sel') s+=p.ret==='resorte'?' — retorno a resorte':'';
  if(p.tipo&&(el.kind==='port22'||el.kind.startsWith('fan'))) s+=' — '+p.tipo;
  if(el.kind==='estop'&&p.placa!=='0') s+=` — placa Ø${p.placa}`;
  if(el.kind==='pb_mush') s+=` — hongo Ø${p.hongo}`;
  if(el.kind==='din_win') s+=` — ${p.mod} módulos`;
  if(el.kind==='plate') s+=` — ${p.w}×${p.h} "${p.texto}"`;
  return s;
}

