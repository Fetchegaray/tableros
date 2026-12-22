"use strict";
/* =====================================================================
   CATÁLOGO — listado maestro de componentes de tablero (genéricos).
   Medidas en mm. 1 módulo DIN = 18 mm. w = ancho, h = alto, f = profundidad.
   rol: prot (protege contra sobrecarga), dif, sec (secciona o maniobra en
   serie), der (derivado: se conecta en paralelo) y pas (sin conexión de potencia)
   ===================================================================== */
const Cat=(()=>{
  const IN=[2,4,6,10,16,20,25,32,40,50,63,80,100,125], INC=[63,80,100,125,160,200,250,320,400,630];
  const CATS=[['prot','Térmicas'],['dif','Disyuntores diferenciales'],['tens','Protectores'],['caja','Caja moldeada'],['mando','Maniobra'],['tiempo','Timers y automatismos'],['sen','Señalización y mando'],['med','Medición'],['fue','Fuentes y transformadores'],['bor','Borneras y barras'],['var','Varios'],['prop','Componentes propios']];
  const C={}; const M=18;
  const d=(k,o)=>{ C[k]={k,h:85,f:68,W:0,p:{},pd:[],pre:'Q',rol:'sec',sim:'caja',col:'#eef0ee',...o}; };
  const P=(k,l,o)=>({k,l,o});
  const pol=(...x)=>P('polos','Polos',x), pIn=(l)=>P('In','Corriente nominal (A)',l||IN), pCur=P('curva','Curva',['B','C','D']), pIcn=P('Icn','Poder de corte (kA)',['3','4.5','6','10','15','25']), pId=P('Id','Sensibilidad (mA)',[10,30,100,300,500]), pTd=P('td','Clase',[['AC','AC'],['A','A'],['F','F'],['B','B'],['S','S (selectivo)'],['SI','Superinmunizado']]);
  const np=p=>({'1P':1,'1P+N':2,'2P':2,'3P':3,'3P+N':4,'4P':4})[p]||1;
  d('mcb',{cat:'prot',n:'Interruptor termomagnético',rol:'prot',sim:'brk',w:p=>np(p.polos)*M,p:{polos:'2P',In:16,curva:'C',Icn:'4.5'},pd:[pol('1P','1P+N','2P','3P','4P'),pIn(),pCur,pIcn],t:p=>`${p.curva}${p.In}`,W:p=>np(p.polos)*(p.In<=16?1.8:p.In<=32?2.8:p.In<=63?4.5:7)});
  d('rcbo',{cat:'prot',n:'Térmica con diferencial incorporado',rol:'prot',dif:true,sim:'rcd',w:p=>np(p.polos)*M,p:{polos:'2P',In:16,curva:'C',Icn:'6',Id:30,td:'A'},pd:[pol('2P','4P'),pIn(IN.filter(x=>x<=63)),pCur,pIcn,pId,pTd],t:p=>`${p.curva}${p.In} ${p.Id}mA`,W:p=>np(p.polos)*3});
  d('gmot',{cat:'prot',n:'Guardamotor',rol:'prot',sim:'brk',w:45,h:98,f:88,p:{polos:'3P',In:6.3},pd:[P('In','Regulación máxima (A)',[1,1.6,2.5,4,6.3,10,14,18,25,32])],t:p=>`${fmt(p.In)}A`,W:7,motor:true});
  d('fus',{cat:'prot',n:'Base portafusible seccionable',rol:'prot',sim:'fuse',pre:'F',w:p=>np(p.polos)*M,p:{polos:'1P',In:10,tam:'10×38'},pd:[pol('1P','1P+N','3P','3P+N'),pIn([1,2,4,6,10,16,20,25,32,50]),P('tam','Tamaño',['8×32','10×38','14×51','22×58'])],t:p=>`${p.In}A gG`,W:3});
  d('rcd',{cat:'dif',n:'Interruptor diferencial',rol:'sec',dif:true,sim:'rcd',w:p=>np(p.polos)*M,p:{polos:'2P',In:40,Id:30,td:'AC'},pd:[pol('2P','4P'),pIn([25,40,63,80,100]),pId,pTd],t:p=>`${p.In}A ${p.Id}mA`,W:p=>np(p.polos)*1.8});
  d('dps',{cat:'tens',n:'Protector de sobretensiones transitorias (DPS)',rol:'der',sim:'dps',pre:'F',w:p=>np(p.polos)*M,p:{polos:'2P',tipo:'2',In:20},pd:[pol('1P','2P','3P','4P'),P('tipo','Tipo',['1','1+2','2','3']),P('In','In (kA)',[5,10,15,20,40])],t:p=>`T${p.tipo} ${p.In}kA`});
  d('vig1',{cat:'tens',n:'Protector de sobre y subtensión monofásico',rol:'sec',sim:'U<>',w:2*M,p:{polos:'2P',In:40},pd:[pIn([25,32,40,63])],t:p=>`${p.In}A U<>`,W:2});
  d('vig3',{cat:'tens',n:'Relé de tensión y secuencia trifásico',rol:'der',sim:'U<>',pre:'K',w:2*M,p:{polos:'3P'},t:()=>'3F U<>',W:2});
  d('aisl',{cat:'tens',n:'Vigilante de aislación (redes IT)',rol:'der',sim:'RΩ',pre:'P',w:4*M,p:{},t:()=>'IT',W:3});
  d('mccb',{cat:'caja',n:'Interruptor de caja moldeada',rol:'prot',sim:'brk',plac:true,w:p=>({160:90,250:105,400:140,630:140})[marco(p.In)]*(p.polos==='4P'?1.33:1),h:p=>marco(p.In)<=250?161:255,f:p=>marco(p.In)<=250?86:110,p:{polos:'3P',In:125,Icn:'25'},pd:[pol('3P','4P'),pIn(INC),P('Icn','Poder de corte (kA)',['16','25','36','50','70'])],t:p=>`${p.In}A`,W:p=>p.In*0.16,col:'#3b4148'});
  const marco=i=>i<=160?160:i<=250?250:i<=400?400:630;
  d('seccm',{cat:'caja',n:'Seccionador bajo carga',rol:'sec',sim:'disc',plac:true,w:p=>p.In<=125?105:p.In<=250?140:210,h:140,f:100,p:{polos:'3P',In:125},pd:[pol('3P','4P'),pIn(INC)],t:p=>`${p.In}A`,W:p=>p.In*0.08,col:'#3b4148'});
  d('sec',{cat:'mando',n:'Interruptor seccionador modular',rol:'sec',sim:'disc',w:p=>np(p.polos)*M,p:{polos:'2P',In:40},pd:[pol('1P','2P','3P','4P'),pIn([20,25,32,40,63,80,100,125])],t:p=>`${p.In}A`,W:p=>np(p.polos)*1.2});
  d('conm',{cat:'mando',n:'Conmutadora 1-0-2 (red / grupo)',rol:'sec',sim:'conm',w:p=>np(p.polos)*2*M,p:{polos:'2P',In:63},pd:[pol('2P','4P'),pIn([25,40,63,80,100,125])],t:p=>`1-0-2 ${p.In}A`,W:p=>np(p.polos)*2});
  d('ats',{cat:'mando',n:'Transferencia automática',rol:'sec',sim:'conm',w:p=>p.polos==='4P'?8*M:7*M,h:130,f:100,p:{polos:'4P',In:63},pd:[pol('2P','4P'),pIn([63,80,100,125])],t:p=>`ATS ${p.In}A`,W:8});
  d('cont',{cat:'mando',n:'Contactor modular',rol:'sec',sim:'kmain',pre:'KM',w:p=>(p.In<=25&&p.polos==='2P'?1:p.In<=25?2:3)*M,p:{polos:'2P',In:25,bob:'220 Vca'},pd:[pol('2P','4P'),pIn([20,25,40,63]),P('bob','Bobina',['24 Vcc','24 Vca','110 Vca','220 Vca'])],t:p=>`${p.In}A`,W:4});
  d('conti',{cat:'mando',n:'Contactor industrial',rol:'sec',sim:'kmain',pre:'KM',w:p=>p.In<=38?45:p.In<=65?55:85,h:p=>p.In<=38?85:p.In<=65?122:127,f:p=>p.In<=38?92:120,p:{polos:'3P',In:18,bob:'220 Vca'},pd:[pIn([9,12,18,25,32,38,40,50,65,80,95]),P('bob','Bobina',['24 Vcc','24 Vca','110 Vca','220 Vca','380 Vca'])],t:p=>`${p.In}A`,W:9,col:'#3b4148'});
  d('termi',{cat:'mando',n:'Relé térmico',rol:'prot',sim:'therm',pre:'F',w:45,h:70,f:80,p:{polos:'3P',In:18},pd:[P('In','Regulación máxima (A)',[1.6,2.5,4,6,8,10,13,18,25,32,38,50,65,80,93])],t:p=>`${fmt(p.In)}A`,W:6,motor:true,solosobre:true,col:'#3b4148'});
  d('rele',{cat:'mando',n:'Relé auxiliar con zócalo',rol:'pas',sim:'coil',pre:'K',w:M,h:80,f:72,p:{bob:'24 Vcc'},pd:[P('bob','Bobina',['12 Vcc','24 Vcc','24 Vca','110 Vca','220 Vca'])],t:p=>p.bob,W:1});
  d('impul',{cat:'mando',n:'Telerruptor (relé de impulso)',rol:'sec',sim:'coil_imp',pre:'K',w:M,p:{polos:'1P',In:16,bob:'220 Vca'},pd:[pol('1P','2P'),P('bob','Bobina',['12 Vca','24 Vca','220 Vca'])],t:()=>'16A',W:2});
  d('timh',{cat:'tiempo',n:'Timer horario analógico (24 h)',rol:'sec',sim:'reloj',pre:'KT',w:3*M,p:{polos:'1P',In:16},t:()=>'24 h',W:2});
  d('timd',{cat:'tiempo',n:'Timer digital semanal',rol:'sec',sim:'reloj',pre:'KT',w:2*M,p:{polos:'1P',In:16,can:'1'},pd:[P('can','Canales',['1','2'])],t:()=>'7 días',W:2});
  d('tima',{cat:'tiempo',n:'Timer astronómico',rol:'sec',sim:'reloj',pre:'KT',w:2*M,p:{polos:'1P',In:16},t:()=>'ASTRO',W:2});
  d('temp',{cat:'tiempo',n:'Temporizador multifunción',rol:'pas',sim:'coil_ton',pre:'KT',w:M,p:{rango:'0,1 s – 100 h'},t:()=>'t',W:1.5});
  d('esca',{cat:'tiempo',n:'Automático de escalera',rol:'sec',sim:'reloj',pre:'KT',w:M,p:{polos:'1P',In:16},t:()=>'min',W:1.5});
  d('foto',{cat:'tiempo',n:'Fotocontrol modular',rol:'sec',sim:'reloj',pre:'KT',w:M,p:{polos:'1P',In:16},t:()=>'LUX',W:2});
  d('plc',{cat:'tiempo',n:'Relé programable (PLC compacto)',rol:'pas',sim:'PLC',pre:'A',w:4*M,h:90,f:60,p:{tam:4},pd:[P('tam','Ancho (módulos)',[4,6,8])],t:()=>'PLC',W:6,wp:p=>p.tam*M});
  d('ojo',{cat:'sen',n:'Ojo de buey modular',rol:'der',sim:'lamp',pre:'H',w:M,p:{color:'verde'},pd:[P('color','Color',[['verde','Verde'],['rojo','Rojo'],['amarillo','Amarillo'],['azul','Azul'],['blanco','Blanco']])],t:()=>'',W:1});
  d('ojo3',{cat:'sen',n:'Ojo de buey triple (3 fases)',rol:'der',sim:'lamp',pre:'H',w:M,p:{},t:()=>'R S T',W:1.5});
  d('puls',{cat:'sen',n:'Pulsador modular',rol:'pas',sim:'pb_no',pre:'S',w:M,p:{color:'verde'},pd:[P('color','Color',[['verde','Verde'],['rojo','Rojo'],['negro','Negro']])],t:()=>''});
  d('selec',{cat:'sen',n:'Selectora modular MAN-0-AUT',rol:'pas',sim:'sel_no',pre:'S',w:M,p:{},t:()=>'M-0-A'});
  d('timb',{cat:'sen',n:'Zumbador / timbre modular',rol:'der',sim:'buzzer',pre:'H',w:M,p:{},t:()=>'',W:2});
  d('volt',{cat:'med',n:'Voltímetro y amperímetro digital modular',rol:'der',sim:'V/A',pre:'P',w:2*M,p:{},t:()=>'V A',W:1});
  d('med1',{cat:'med',n:'Medidor de energía monofásico',rol:'sec',sim:'kWh',pre:'P',w:2*M,p:{polos:'2P',In:63},pd:[pIn([40,63,80,100])],t:()=>'kWh',W:2});
  d('med3',{cat:'med',n:'Medidor de energía trifásico',rol:'sec',sim:'kWh',pre:'P',w:4*M,p:{polos:'4P',In:80},pd:[pIn([63,80,100])],t:()=>'kWh 3F',W:3});
  d('mult',{cat:'med',n:'Analizador de redes modular (con TI)',rol:'der',sim:'W',pre:'P',w:4*M,p:{ti:'100/5'},pd:[P('ti','Transformadores',['50/5','100/5','150/5','200/5','250/5','400/5','600/5'])],t:()=>'V A W Hz',W:3});
  d('fte',{cat:'fue',n:'Fuente conmutada',rol:'sec',sim:'fte',pre:'G',w:p=>({15:1,30:2,60:3,100:4,150:6})[p.va]*M,p:{va:60,Us:'24 Vcc',polos:'2P',In:16},pd:[P('va','Potencia (W)',[15,30,60,100,150]),P('Us','Salida',['5 Vcc','12 Vcc','24 Vcc','48 Vcc'])],t:p=>`${p.va}W ${p.Us}`,W:p=>p.va*0.12});
  d('trf',{cat:'fue',n:'Transformador de comando modular',rol:'sec',sim:'trafo',pre:'T',w:p=>p.va<=16?2*M:p.va<=40?4*M:5*M,p:{va:40,Us:'24 Vca',polos:'2P',In:16},pd:[P('va','Potencia (VA)',[8,16,25,40,63]),P('Us','Salida',['12 Vca','24 Vca','110 Vca'])],t:p=>`${p.va}VA`,W:p=>p.va*0.15});
  d('toma',{cat:'fue',n:'Tomacorriente modular',rol:'sec',sim:'toma',pre:'X',w:3*M,p:{polos:'2P',In:10},t:()=>'10A',W:0});
  const SB=[['2.5','2,5 mm²'],['4','4 mm²'],['6','6 mm²'],['10','10 mm²'],['16','16 mm²'],['35','35 mm²']], AB={'2.5':5.2,'4':6.2,'6':8.2,'10':10.2,'16':12.2,'35':16.2};
  const bn=(k,n1,c,o)=>d(k,{cat:'bor',n:n1,rol:'pas',sim:'term',pre:'X',w:p=>p.cant*AB[p.sec]+(k==='bfus'?0:2),h:60,f:48,p:{sec:'4',cant:10},pd:[P('sec','Sección',SB),P('cant','Cantidad de bornes',null)],t:p=>`${p.cant}×${String(p.sec).replace('.',',')}`,col:c,borne:true,...(o||{})});
  bn('bpaso','Bornera de paso','#b9bec3'); bn('btie','Bornera de tierra','#8fbf3f',{pe:true}); bn('bneu','Bornera de neutro','#4a86c5',{neu:true});
  d('rep',{cat:'bor',n:'Repartidor modular (peine de barras)',rol:'sec',sim:'rep',pre:'X',w:p=>p.sal<=7?5*M:p.sal<=11?7*M:9*M,p:{polos:'4P',In:125,sal:11},pd:[pol('2P','4P'),pIn([100,125,160]),P('sal','Salidas por polo',[7,11,15])],t:p=>`${p.In}A ${p.polos}`,W:6});
  d('barpe',{cat:'bor',n:'Barra de tierra con tornillos',rol:'pas',sim:'term',pre:'PE',w:p=>p.cant*9+12,h:20,f:20,plac:true,p:{cant:12},pd:[P('cant','Conexiones',[7,12,15,22])],t:()=>'PE',col:'#c79a3a',pe:true});
  d('barne',{cat:'bor',n:'Barra de neutro con tornillos',rol:'pas',sim:'term',pre:'N',w:p=>p.cant*9+12,h:20,f:20,plac:true,p:{cant:12},pd:[P('cant','Conexiones',[7,12,15,22])],t:()=>'N',col:'#c79a3a',neu:true});
  d('ciega',{cat:'var',n:'Tapa ciega / reserva',rol:'pas',sim:'',pre:'',w:p=>(+p.mod||1)*M,h:45,f:20,p:{mod:1},pd:[P('mod','Módulos',null)],t:()=>'',col:'#dfe3e6'});
  d('tope',{cat:'var',n:'Tope de riel',rol:'pas',sim:'',pre:'',w:9,h:45,f:40,p:{},t:()=>'',col:'#8a9096'});
  d('canal',{cat:'var',n:'Cablecanal ranurado',rol:'pas',sim:'',pre:'',plac:true,w:p=>+p.largo||200,h:p=>+p.alto||40,f:60,p:{largo:200,alto:40},pd:[P('largo','Largo (mm)',null),P('alto','Alto (mm)',null)],t:()=>'',col:'#c9ced3'});
  let prop=[];
  const def=k=>C[k]||{k,cat:'prop',n:'Componente no encontrado',w:18,h:85,f:68,W:0,p:{},pd:[],pre:'A',rol:'pas',sim:'caja',col:'#f3d6d3',t:()=>'?'};
  function propios(l){ prop.forEach(k=>delete C[k]); prop=[]; (l||[]).forEach(x=>{ const k='u_'+x.id; prop.push(k); C[k]=deUsuario(k,x); }); }
  /* también se copian al proyecto, para que otro equipo lo abra completo */
  const deUsuario=(k,x)=>{ const N=(v,a,b,c)=>Math.min(b,Math.max(a,+v||c)); return {k,cat:'prop',n:String(x.nombre||'Componente'),rol:['prot','dif','sec','der','pas'].includes(x.rol)?(x.rol==='dif'?'sec':x.rol):'pas',dif:x.rol==='dif',sim:x.rol==='prot'?'brk':x.rol==='dif'?'rcd':x.rol==='sec'?'disc':'caja',pre:String(x.pre||'A').slice(0,4),w:N(x.w,3,1200,18),h:N(x.h,10,900,85),f:N(x.f,5,400,68),W:N(x.W,0,2000,0)||0,plac:!!x.plac,col:/^#[0-9a-f]{6}$/i.test(x.col)?x.col:'#eef0ee',p:{polos:x.polos||'2P',In:+x.In||0,Id:+x.Id||0,curva:'C'},pd:[],t:()=>String(x.leyenda||''),usuario:x}; };
  const val=(it,c)=>typeof c==='function'?c(it.p||{}):c;
  const dim=it=>{ const c=def(it.k); return {w:c.wp?c.wp(it.p):val(it,c.w),h:val(it,c.h),f:val(it,c.f)}; };
  const disip=it=>val(it,def(it.k).W)||0;
  const desc=it=>{ const c=def(it.k), p=it.p||{}, x=[c.n]; if(p.polos&&c.rol!=='pas') x.push(p.polos); if(p.In&&!/^dps$/.test(it.k)) x.push(fmt(p.In)+' A'); if(it.k==='dps') x.push(`tipo ${p.tipo}, ${p.In} kA`); if(p.curva&&!c.usuario) x.push('curva '+p.curva); if(p.Icn) x.push(fmt(+p.Icn)+' kA'); if(p.Id) x.push(p.Id+' mA'); if(p.td) x.push('clase '+p.td); if(p.bob) x.push('bobina '+p.bob); if(p.va) x.push(`${p.va} ${it.k==='fte'?'W':'VA'} ${p.Us}`); if(p.sec) x.push(`${p.cant} bornes de ${String(p.sec).replace('.',',')} mm²`); else if(p.cant) x.push(p.cant+' conexiones'); if(p.sal) x.push(p.sal+' salidas'); if(p.color) x.push(p.color); if(p.ti) x.push('TI '+p.ti); if(p.tam&&it.k==='fus') x.push(p.tam); if(it.k==='ciega') x.push(p.mod+' mód.'); if(it.k==='canal') x.push(`${p.largo}×${p.alto} mm`); return x.join(', '); };

  /* ---------- dibujo frontal (origen arriba a la izquierda) ---------- */
  function dib(it,tapa){
    const c=def(it.k), {w,h}=dim(it), p=it.p||{}, np_=np(p.polos), y45=h/2-22.5; let s='';
    const palanca=(x,y,col)=>R(x,y,6,12,0.7,G('lin',col||'#2f3439'))+R(x+0.8,y+1,4.4,4,0.4,'#ffffff',null,0,' opacity=".25"');
    const cap=(t,x,y,z,o)=>txt(t,x,y,{size:z,anchor:'middle',vb:'middle',fill:'#222',bold:true,...(o||{})});
    const cuerpo=()=>R(0.2,0.2,w-0.4,h-0.4,0.8,c.col,'#8b9298',0.25)+(h>60&&!c.plac?R(0.2,y45,w-0.4,45,0.5,'#fafbfa','#a9b0b5',0.2):'');
    const torn=(m,y)=>{ let r=''; for(let i=0;i<m;i++) r+=CC((i+0.5)*w/m,y,2.6,'#c9ced2','#777',0.2)+Ln((i+0.5)*w/m-1.7,y,(i+0.5)*w/m+1.7,y,'#666',0.4); return r; };
    if(c.borne){ const a=AB[p.sec], m=+p.cant||1; for(let i=0;i<m;i++){ const x=1+i*a; s+=R(x,0.5,a-0.3,h-1,0.3,c.pe?(i%1?'#8fbf3f':'#9ccb4d'):c.col,'#666',0.15)+(c.pe?R(x+a*0.3,8,a*0.35,h-16,0,'#f2d21a'):'')+CC(x+a/2,10,Math.min(2.2,a*0.33),'#d9dde0','#555',0.15)+CC(x+a/2,h-10,Math.min(2.2,a*0.33),'#d9dde0','#555',0.15); if(m<=40) s+=txt(String(i+1),x+a/2,h/2,{size:Math.min(2.4,a*0.42),anchor:'middle',vb:'middle',fill:'#111'}); } return s; }
    if(it.k==='barpe'||it.k==='barne'){ s=R(0,4,w,12,1,G('lin','#d2a647'),'#7a5b17',0.25); for(let i=0;i<p.cant;i++) s+=CC(10.5+i*9,10,2.6,'#b98d2f','#5f4712',0.2)+Ln(8.9+i*9,10,12.1+i*9,10,'#5f4712',0.4); return s+CC(4,10,1.6,'#fff')+CC(w-4,10,1.6,'#fff'); }
    if(it.k==='canal'){ s=R(0,0,w,h,0.5,'#d5dade','#8b9298',0.3); for(let x=6;x<w-3;x+=8) s+=R(x,1,3,h*0.28,0,'#b4bbc1')+R(x,h*0.72-1,3,h*0.28,0,'#b4bbc1'); return s; }
    if(it.k==='tope') return R(0,0,w,h,0.8,'#8a9096','#555',0.2);
    if(it.k==='ciega'){ s=R(0.2,0.2,w-0.4,h-0.4,0.3,'#e6eaec','#a9b0b5',0.2); for(let i=1;i<(+p.mod||1);i++) s+=Ln(i*18,0,i*18,h,'#c5cbd0',0.25); return s; }
    s=cuerpo();
    if(it.k==='mccb'||it.k==='seccm'){ s+=R(w*0.12,h*0.3,w*0.76,h*0.4,1.5,'#23272c','#111',0.3)+R(w/2-7,h/2-12,14,24,1.5,'#111')+R(w/2-5,h/2-10,10,11,1,G('lin',it.k==='mccb'?'#d9dcdf':'#c22d22'))+cap(c.t(p),w/2,h*0.23,5,{fill:'#fff'})+torn(np_,h*0.09)+torn(np_,h*0.91); return s; }
    const t=c.t?c.t(p):'';
    if(['mcb','rcbo','sec','fus'].includes(it.k)||(c.usuario&&c.rol==='prot')){ const m=Math.max(1,Math.round(w/18)); s+=torn(m,7)+torn(m,h-7); for(let i=0;i<m;i++){ if(i) s+=Ln(i*w/m,0.4,i*w/m,h-0.4,'#a9b0b5',0.25); if(it.k==='fus') s+=R(i*18+3,y45+12,12,26,0.8,'#e3e6e8','#8b9298',0.2); else s+=palanca((i+0.5)*w/m-3,y45+19,it.k==='sec'?'#c22d22':'#2f3439'); } if(m>1&&it.k!=='fus') s+=R(w/m/2-1,y45+21,w-w/m+2,2.4,0.5,'#2f3439'); s+=cap(t.split(' ')[0],w/2,y45+7,Math.min(4.6,w*0.22)); if(it.k==='rcbo') s+=cap(p.Id+' mA',w/2,y45+13,3)+R(w-8,y45+32,5,6,0.8,'#f08a00')+cap('T',w-5.5,y45+35,3); else if(p.Icn) s+=cap(String(p.Icn).replace('.',',')+' kA',w/2,y45+13,Math.min(2.6,w*0.14),{bold:false}); }
    else if(it.k==='rcd'||(c.usuario&&c.dif)){ s+=torn(np_,7)+torn(np_,h-7)+palanca(w-12,y45+16,'#1f5fbf')+R(4,y45+27,8,8,0.8,'#f2c200','#8a6d00',0.2)+cap('T',8,y45+31,4)+cap(`${p.In} A`,w/2-3,y45+7,4.4)+cap(`IΔn ${p.Id} mA`,w/2-3,y45+13,3,{bold:false}); }
    else if(it.k==='dps'){ for(let i=0;i<np_;i++) s+=R(i*18+1.5,y45+3,15,36,0.8,'#d6dade','#8b9298',0.2)+R(i*18+6,y45+29,6,4,0.4,'#1f9a3a'); s+=cap(t.split(' ')[0],w/2,y45+12,4.6)+cap(t.split(' ')[1]||'',w/2,y45+19,3); }
    else if(c.sim==='reloj'){ if(it.k==='timh') s+=CC(w/2,h/2,18,'#fff','#555',0.4)+CC(w/2,h/2,13,'#dfe6ea','#888',0.3)+Array.from({length:24},(_,i)=>{ const a=polar(w/2,h/2,15,i*15), b=polar(w/2,h/2,17.6,i*15); return Ln(a[0],a[1],b[0],b[1],'#c22d22',0.6); }).join('')+cap('24 h',w/2,h/2,4); else s+=R(2.5,y45+5,w-5,14,0.8,'#aebfa6','#666',0.25)+cap(t,w/2,y45+12,Math.min(4,w*0.2))+[0,1,2].map(i=>CC(w*(i+0.7)/3.4,y45+30,1.7,'#c9ced2','#666',0.2)).join(''); }
    else if(it.k==='ojo'||it.k==='ojo3'){ const L=it.k==='ojo'?[[p.color,h/2]]:[['rojo',h/2-12],['amarillo',h/2],['verde',h/2+12]]; L.forEach(([q,y])=>s+=CC(w/2,y,it.k==='ojo'?5.5:4,G('glow',COLORS[q]||'#888'),'#555',0.3)); }
    else if(it.k==='puls') s+=CC(w/2,h/2,5.5,G('dome',COLORS[p.color]||'#888'),'#444',0.3);
    else if(it.k==='selec') s+=CC(w/2,h/2,6.5,'#2b3036')+R(w/2-1.4,h/2-6,2.8,12,0.6,'#e6e9eb')+cap('M 0 A',w/2,h/2-11,2.6);
    else if(it.k==='cont'||it.k==='conti'){ s+=torn(it.k==='conti'?3:Math.max(1,Math.round(w/18)),7)+torn(it.k==='conti'?3:Math.max(1,Math.round(w/18)),h-7)+R(w/2-5,h/2-4,10,8,0.6,it.k==='conti'?'#5a636c':'#d6dade','#444',0.2)+cap(t,w/2,h/2-12,4,{fill:it.k==='conti'?'#fff':'#222'}); }
    else if(['volt','med1','med3','mult','vig1','vig3','aisl','plc'].includes(it.k)){ s+=R(3,y45+5,w-6,16,0.8,'#20262d','#111',0.3)+cap(it.k==='volt'?'220V':t,w/2,y45+13,Math.min(5,w*0.14),{fill:'#7fe08f'})+cap(it.k==='plc'?'':t,w/2,y45+30,3,{bold:false}); if(it.k==='plc') s+=torn(8,7)+torn(6,h-7); }
    else if(it.k==='conm'||it.k==='ats'){ s+=torn(np_,7)+torn(np_,h-7)+R(w*0.25,h/2-14,w*0.5,28,1.5,'#d6dade','#777',0.3)+R(w/2-3,h/2-10,6,20,1,'#c22d22')+cap('1',w/2+12,h/2-9,4)+cap('0',w/2+12,h/2,4)+cap('2',w/2+12,h/2+9,4); }
    else if(it.k==='toma') s+=CC(w/2,h/2,17,'#fff','#888',0.4)+Ln(w/2-6,h/2-3,w/2-2.6,h/2-7,'#333',1.6)+Ln(w/2+6,h/2-3,w/2+2.6,h/2-7,'#333',1.6)+Ln(w/2,h/2+4,w/2,h/2+9,'#333',1.6);
    else if(it.k==='rep'){ ['#6b4a2c','#222','#c22d22','#4a86c5'].slice(4-np_).forEach((q,i)=>{ s+=R(3,10+i*(h-20)/np_,w-6,(h-24)/np_,0.6,q); for(let j=0;j<p.sal;j++) s+=CC(7+j*(w-14)/(p.sal-1),10+(i+0.45)*(h-20)/np_,1.6,'#d9dde0'); }); }
    else s+=cap(t,w/2,h/2,Math.min(4,Math.max(2,w*0.13)),{fill:luminance(c.col)>0.3?'#222':'#fff'})+(c.usuario?cap(Exp.ajus(c.n,w-3,2.4),w/2,h/2+7,2.4,{bold:false,fill:luminance(c.col)>0.3?'#222':'#fff'}):torn(Math.max(1,Math.round(w/18)),7)+torn(Math.max(1,Math.round(w/18)),h-7));
    return s;
  }
  function mini(k,p){ const it={k,p:{...def(k).p,...(p||{})}}, {w,h}=dim(it), W=Math.max(w,30); return Exp.svgDe([(w-W)/2-3,-3,W+6,h+6],()=>dib(it),{pfx:'m'+k}).replace(/ width="[^"]*" height="[^"]*"/,''); }
  return {CATS,C,IN,def,dim,desc,disip,dib,mini,propios,np,marco,deUsuario,M};
})();
