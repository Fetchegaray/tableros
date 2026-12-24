"use strict";
/* =====================================================================
   CATÁLOGO DE PLC, MÓDULOS, FUENTES Y HMI
   Medidas en mm. ma: consumo en 24 Vcc, en mA (valor típico, para estimar
   la fuente). v:1 = medida leída en la documentación del fabricante; sin v,
   valor habitual a confirmar con la hoja técnica antes de cortar o comprar.
   na: certificación naval. 'si' solo si la publica el fabricante o su ficha;
   'conf' hay indicios pero falta confirmarla; 'sin' no se encontró que la publique.
   Relevado en diciembre de 2026.
   ===================================================================== */
const PLCD=(()=>{
  const MARCAS={sie:'Siemens',sch:'Schneider Electric',ab:'Allen-Bradley',del:'Delta',wag:'WAGO',omr:'Omron',mit:'Mitsubishi Electric',pan:'Panasonic'};
  /* familia: marca, nombre, gama (1 básica, 2 compacta, 3 media, 4 alta), forma de nombrar los bornes, certificación */
  const FAM={
    logo:{m:'sie',n:'LOGO! 8',g:1,tope:[24,20,8,8],dir:'logo',na:['conf','','Las generaciones anteriores figuran con ABS, BV, DNV, GL, LR y NK. Confirmar para la actual.']},
    s712:{m:'sie',n:'S7-1200',g:2,dir:'s712',na:['si','ABS, BV, DNV, LR','Siemens publica aprobaciones navales para S7-1200.']},
    s715:{m:'sie',n:'S7-1500',g:4,obs:'Va en su perfil soporte propio, no en riel DIN 35. Los módulos llevan conector frontal, que se pide aparte.',dir:'byte',na:['si','ABS, BV, DNV, LR','Manual del sistema S7-1500 / ET 200MP.']},
    e2sp:{m:'sie',n:'ET 200SP',g:3,obs:'Cada módulo va sobre una BaseUnit, que se pide aparte.',dir:'byte',na:['conf','','Siemens la ofrece para aplicaciones navales; falta confirmar el certificado de cada módulo.']},
    m221:{m:'sch',n:'Modicon M221',g:2,dir:'sch',na:['si','DNV, ABS, LR','Hoja de datos TM221.']},
    m241:{m:'sch',n:'Modicon M241',g:3,dir:'iec',na:['si','DNV, ABS, LR','Certificado DNV para TM241C, TM251M, TM3 y TM4.']},
    m251:{m:'sch',n:'Modicon M251',g:3,dir:'iec',na:['si','DNV, ABS, LR','Hoja de datos TM251 y certificado DNV.']},
    tm3:{m:'sch',n:'Modicon TM3',g:2,dir:'sch',na:['si','DNV','Certificado DNV para TM241C, TM251M, TM3 y TM4.']},
    m800:{m:'ab',n:'Micro800',g:2,dir:'abm',na:['conf','','Rockwell publica las certificaciones por número de catálogo: consultarlas en su sitio.']},
    c538:{m:'ab',n:'CompactLogix 5380',g:4,dir:'ab',na:['conf','','Rockwell publica las certificaciones por número de catálogo: consultarlas en su sitio.']},
    dvp:{m:'del',n:'DVP-S',g:1,dir:'oct',na:['sin','','No se encontró certificación naval publicada.']},
    as:{m:'del',n:'AS',g:3,dir:'as',na:['sin','','No se encontró certificación naval publicada.']},
    w750:{m:'wag',n:'750 / PFC',g:3,obs:'La fila cierra con el módulo final 750-600, que se pide aparte.',dir:'ch',na:['si','DNV, ABS, BV, LR, KR, RINA','Certificado DNV TAA0000194.']},
    nx1:{m:'omr',n:'NX1P2',g:3,dir:'nx',na:['si','LR (ENV2, ENV3), NK','Lista de Omron de modelos con LR.']},
    cp2:{m:'omr',n:'CP2E',g:1,dir:'cio',na:['conf','','Omron lista CP1/CP2 como serie en LR. Confirmar el modelo exacto.']},
    fx5j:{m:'mit',n:'iQ-F FX5UJ',g:2,dir:'oct',na:['si','LR, ABS, BV, DNV, KR, NK, RINA','Boletín FAM-A-0004 de Mitsubishi. Tiene condiciones de montaje: ferritas, filtro y gabinete conductor.']},
    fx5u:{m:'mit',n:'iQ-F FX5U',g:3,dir:'oct',na:['si','LR, ABS, BV, DNV, KR, NK, RINA','Boletín FAM-A-0004 de Mitsubishi. Tiene condiciones de montaje: ferritas, filtro y gabinete conductor.']},
    fx5m:{m:'mit',n:'iQ-F, expansión FX5',g:2,dir:'oct',na:['si','LR, ABS, BV, DNV, KR, NK, RINA','Boletín FAM-A-0004 de Mitsubishi.']},
    fp0r:{m:'pan',n:'FP0R',g:1,dir:'hex',na:['conf','','Panasonic indica NK, salvo algunos modelos. Confirmar el modelo exacto.']},
    fpx0:{m:'pan',n:'FP-X0',g:2,dir:'hex',na:['sin','','No se encontró certificación naval publicada.']},
    fte:{n:'Fuentes de 24 Vcc'},hmi:{n:'Paneles HMI'}
  };
  /* de qué familia toma los módulos cada CPU */
  const EXP={logo:'logo',s712:'s712',s715:'s715',e2sp:'e2sp',m221:'tm3',m241:'tm3',m251:'tm3',m800:'m800',c538:'c538',dvp:'dvp',as:'as',w750:'w750',nx1:'nx1',cp2:'cp2',fx5j:'fx5m',fx5u:'fx5m',fp0r:'fp0r'};
  const P={}; const id=n=>n.toLowerCase().replace(/[^a-z0-9]+/g,'');
  /* c: CPU [ref, nombre, w,h,f, DI,DQ,AI,AQ, salida, alimentación, mA, módulos máx, eth, v] */
  const c=(fam,L)=>L.forEach(([r,n,w,h,f,di,dq,ai,aq,sal,al,ma,exp,eth,v])=>P[id(r)]={id:id(r),t:'cpu',fam,m:FAM[fam].m,r,n,w,h,f,di,dq,ai,aq,sal,al,ma,exp,eth,v:v||0});
  /* m: módulo [ref, nombre, w,h,f, DI,DQ,AI,AQ, salida, mA, v] */
  const m=(fam,L)=>L.forEach(([r,n,w,h,f,di,dq,ai,aq,sal,ma,v])=>P[id(r)]={id:id(r),t:'mod',fam,m:FAM[fam].m,r,n,w,h,f,di,dq,ai,aq,sal,ma,v:v||0});
  const NX=(a,b,q)=>[a,b||'',q||''];
  /* f: fuente [ref, nombre, A, w,h,f, na] */
  const f=(mk,L)=>L.forEach(([r,n,A,w,h,f0,na])=>P[id(r)]={id:id(r),t:'fte',fam:'fte',m:mk,r,n,A,w,h,f:f0,ma:0,na:na||NX('conf','','Confirmar la certificación naval con el fabricante.'),v:0});
  /* h: HMI [ref, nombre, pulgadas, frente w,h, calado w,h, prof, mA, na, v] */
  const h=(mk,L)=>L.forEach(([r,n,pu,w,hh,cw,ch,f0,ma,na,v])=>P[id(r)]={id:id(r),t:'hmi',fam:'hmi',m:mk,r,n,pu,w,h:hh,cw,ch,f:f0,ma,na,v:v||0});

  /* ---------- Siemens ---------- */
  c('logo',[['6ED1052-1MD08-0BA2','LOGO! 8 12/24RCE',71.5,90,60,8,4,0,0,'R','24',90,4,1],['6ED1052-1FB08-0BA2','LOGO! 8 230RCE',71.5,90,60,8,4,0,0,'R','220',0,4,1]]);
  m('logo',[['6ED1055-1MB00-0BA2','LOGO! DM8 12/24R',36,90,53,4,4,0,0,'R',50,1],['6ED1055-1NB10-0BA2','LOGO! DM16 24R',72,90,53,8,8,0,0,'R',110],['6ED1055-1MA00-0BA2','LOGO! AM2',36,90,53,0,0,2,0,'',30],['6ED1055-1MM00-0BA2','LOGO! AM2 AQ',36,90,53,0,0,0,2,'',50]]);
  c('s712',[['6ES7211-1AE40-0XB0','CPU 1211C DC/DC/DC',90,100,75,6,4,2,0,'T','24',300,0,1],['6ES7212-1AE40-0XB0','CPU 1212C DC/DC/DC',90,100,75,8,6,2,0,'T','24',400,2,1],['6ES7212-1HE40-0XB0','CPU 1212C DC/DC/Relé',90,100,75,8,6,2,0,'R','24',400,2,1],['6ES7214-1AG40-0XB0','CPU 1214C DC/DC/DC',110,100,75,14,10,2,0,'T','24',500,8,1],['6ES7214-1HG40-0XB0','CPU 1214C DC/DC/Relé',110,100,75,14,10,2,0,'R','24',500,8,1],['6ES7214-1BG40-0XB0','CPU 1214C AC/DC/Relé',110,100,75,14,10,2,0,'R','220',0,8,1],['6ES7215-1AG40-0XB0','CPU 1215C DC/DC/DC',130,100,75,14,10,2,2,'T','24',500,8,2],['6ES7215-1HG40-0XB0','CPU 1215C DC/DC/Relé',130,100,75,14,10,2,2,'R','24',500,8,2]]);
  m('s712',[['6ES7221-1BF32-0XB0','SM 1221 DI 8',45,100,75,8,0,0,0,'',30],['6ES7221-1BH32-0XB0','SM 1221 DI 16',45,100,75,16,0,0,0,'',60],['6ES7222-1BF32-0XB0','SM 1222 DQ 8 transistor',45,100,75,0,8,0,0,'T',50],['6ES7222-1BH32-0XB0','SM 1222 DQ 16 transistor',45,100,75,0,16,0,0,'T',90],['6ES7222-1HF32-0XB0','SM 1222 DQ 8 relé',45,100,75,0,8,0,0,'R',90],['6ES7222-1HH32-0XB0','SM 1222 DQ 16 relé',45,100,75,0,16,0,0,'R',180],['6ES7223-1BH32-0XB0','SM 1223 DI 8 / DQ 8 transistor',45,100,75,8,8,0,0,'T',70],['6ES7223-1PH32-0XB0','SM 1223 DI 8 / DQ 8 relé',45,100,75,8,8,0,0,'R',120],['6ES7223-1BL32-0XB0','SM 1223 DI 16 / DQ 16 transistor',70,100,75,16,16,0,0,'T',130],['6ES7223-1PL32-0XB0','SM 1223 DI 16 / DQ 16 relé',70,100,75,16,16,0,0,'R',240],['6ES7231-4HD32-0XB0','SM 1231 AI 4',45,100,75,0,0,4,0,'',45],['6ES7231-4HF32-0XB0','SM 1231 AI 8',45,100,75,0,0,8,0,'',45],['6ES7231-5PD32-0XB0','SM 1231 AI 4 RTD',45,100,75,0,0,4,0,'',40],['6ES7232-4HB32-0XB0','SM 1232 AQ 2',45,100,75,0,0,0,2,'',45],['6ES7234-4HE32-0XB0','SM 1234 AI 4 / AQ 2',45,100,75,0,0,4,2,'',60]]);
  c('s715',[['6ES7511-1AL03-0AB0','CPU 1511-1 PN',35,147,129,0,0,0,0,'','24',700,31,2],['6ES7513-1AM03-0AB0','CPU 1513-1 PN',35,147,129,0,0,0,0,'','24',700,31,2]]);
  m('s715',[['6ES7521-1BH10-0AA0','DI 16×24 Vcc BA',25,147,129,16,0,0,0,'',60],['6ES7521-1BL00-0AB0','DI 32×24 Vcc HF',35,147,129,32,0,0,0,'',90],['6ES7522-1BH10-0AA0','DQ 16×24 Vcc/0,5 A BA',25,147,129,0,16,0,0,'T',60],['6ES7522-1BL01-0AB0','DQ 32×24 Vcc/0,5 A HF',35,147,129,0,32,0,0,'T',100],['6ES7522-5HF00-0AB0','DQ 8×230 Vca/5 A relé',35,147,129,0,8,0,0,'R',120],['6ES7531-7KF00-0AB0','AI 8×U/I/RTD/TC ST',35,147,129,0,0,8,0,'',190],['6ES7532-5HD00-0AB0','AQ 4×U/I ST',35,147,129,0,0,0,4,'',190]]);
  c('e2sp',[['6ES7510-1DK03-0AB0','CPU 1510SP-1 PN',100,117,75,0,0,0,0,'','24',600,64,3],['6ES7512-1DM03-0AB0','CPU 1512SP-1 PN',100,117,75,0,0,0,0,'','24',600,64,3]]);
  m('e2sp',[['6ES7131-6BF01-0BA0','DI 8×24 Vcc ST',15,117,58,8,0,0,0,'',35],['6ES7131-6BH01-0BA0','DI 16×24 Vcc ST',15,117,58,16,0,0,0,'',50],['6ES7132-6BF01-0BA0','DQ 8×24 Vcc/0,5 A ST',15,117,58,0,8,0,0,'T',40],['6ES7132-6BH01-0BA0','DQ 16×24 Vcc/0,5 A ST',15,117,58,0,16,0,0,'T',60],['6ES7132-6HD01-0BB1','RQ 4×24 Vcc/230 Vca relé',20,117,58,0,4,0,0,'R',50],['6ES7134-6HD01-0BA1','AI 4×U/I 2 hilos ST',15,117,58,0,0,4,0,'',40],['6ES7135-6HD00-0BA1','AQ 4×U/I ST',15,117,58,0,0,0,4,'',150]]);
  f('sie',[['6EP3331-6SB00-0AY0','LOGO!Power 24 V / 1,3 A',1.3,36,90,53],['6EP3332-6SB00-0AY0','LOGO!Power 24 V / 2,5 A',2.5,54,90,53],['6EP3333-6SB00-0AY0','LOGO!Power 24 V / 4 A',4,72,90,53],['6EP3333-7SB00-0AX0','SITOP PSU6200 24 V / 5 A',5,35,135,125],['6EP3334-7SB00-3AX0','SITOP PSU6200 24 V / 10 A',10,45,135,125]]);
  const B3=NX('si','DNV (GL), ABS, BV','Hoja de datos del panel.'), B2=NX('si','DNV (GL), ABS','Hoja de datos del panel.');
  h('sie',[['6AV2123-2DB03-0AX0','KTP400 Basic',4.3,141,116,123,99,33,125,B3,1],['6AV2123-2GB03-0AX0','KTP700 Basic',7,214,158,197,141,39,230,B3,1],['6AV2123-2JB03-0AX0','KTP900 Basic',9,267,182,250,165,39,230,NX('conf','','La ficha de la serie Basic la indica; confirmar para el 9".')],['6AV2123-2MB03-0AX0','KTP1200 Basic',12,330,245,310,221,55,550,NX('si','DNV (GL)','Hoja de datos del panel.'),1],['6AV2124-0GC01-0AX0','TP700 Comfort',7,214,158,197,141,63,500,B2,1],['6AV2124-0JC01-0AX0','TP900 Comfort',9,274,190,251,166,63,750,B2],['6AV2124-0MC01-0AX0','TP1200 Comfort',12.1,330,241,310,221,65,850,B2]]);

  /* ---------- Schneider ---------- */
  c('m221',[['TM221CE16R','M221 16 E/S relé, Ethernet',95,90,70,9,7,2,0,'R','220',0,7,1,1],['TM221CE24R','M221 24 E/S relé, Ethernet',110,90,70,14,10,2,0,'R','220',0,7,1,1],['TM221CE40R','M221 40 E/S relé, Ethernet',160,90,70,24,16,2,0,'R','220',0,7,1,1],['TM221CE16T','M221 16 E/S transistor, Ethernet',95,90,70,9,7,2,0,'T','24',160,7,1],['TM221CE24T','M221 24 E/S transistor, Ethernet',110,90,70,14,10,2,0,'T','24',200,7,1],['TM221CE40T','M221 40 E/S transistor, Ethernet',160,90,70,24,16,2,0,'T','24',260,7,1]]);
  c('m241',[['TM241CE24T','M241 24 E/S transistor, Ethernet',150,90,95,14,10,0,0,'T','24',350,7,1],['TM241CE24R','M241 24 E/S relé, Ethernet',150,90,95,14,10,0,0,'R','220',0,7,1],['TM241CE40T','M241 40 E/S transistor, Ethernet',190,90,95,24,16,0,0,'T','24',400,7,1],['TM241CE40R','M241 40 E/S relé, Ethernet',190,90,95,24,16,0,0,'R','220',0,7,1]]);
  c('m251',[['TM251MESE','M251, 2 redes Ethernet',54,90,95,0,0,0,0,'','24',300,7,2]]);
  m('tm3',[['TM3DI8','TM3 DI 8',27.4,90,84.6,8,0,0,0,'',25],['TM3DI16','TM3 DI 16',27.4,90,84.6,16,0,0,0,'',40],['TM3DQ8T','TM3 DQ 8 transistor',27.4,90,84.6,0,8,0,0,'T',25],['TM3DQ16T','TM3 DQ 16 transistor',27.4,90,84.6,0,16,0,0,'T',40],['TM3DQ8R','TM3 DQ 8 relé',27.4,90,84.6,0,8,0,0,'R',45],['TM3DQ16R','TM3 DQ 16 relé',27.4,90,84.6,0,16,0,0,'R',80],['TM3DM8R','TM3 DI 4 / DQ 4 relé',27.4,90,84.6,4,4,0,0,'R',35],['TM3DM24R','TM3 DI 16 / DQ 8 relé',42.9,90,84.6,16,8,0,0,'R',70],['TM3AI4','TM3 AI 4',23.6,90,70,0,0,4,0,'',40],['TM3AI8','TM3 AI 8',23.6,90,70,0,0,8,0,'',45],['TM3AQ2','TM3 AQ 2',23.6,90,70,0,0,0,2,'',60],['TM3AQ4','TM3 AQ 4',23.6,90,70,0,0,0,4,'',90],['TM3AM6','TM3 AI 4 / AQ 2',23.6,90,70,0,0,4,2,'',80]]);
  f('sch',[['ABLM1A24012','Modicon ABLM 24 V / 1,2 A',1.2,54,91,56],['ABLM1A24025','Modicon ABLM 24 V / 2,5 A',2.5,72,91,56],['ABLS1A24050','Modicon ABLS 24 V / 5 A',5,40,125,120],['ABLS1A24100','Modicon ABLS 24 V / 10 A',10,60,125,120]]);
  const SV=NX('si','DNV','Certificado DNV TAA00000CD.');
  h('sch',[['HMIST6200','Harmony ST6 4"',4.3,129,103,118.5,92.5,42,300,SV],['HMIST6400','Harmony ST6 7"',7,204,148,190,135,43,420,SV],['HMIST6500','Harmony ST6 10"',10.1,268,198,255,185,44,500,SV],['HMIGTO2310','Harmony GTO 5,7"',5.7,169.5,137,156,123.5,59,280,NX('conf','','Confirmar la certificación naval con el fabricante.')]]);

  /* ---------- Allen-Bradley ---------- */
  c('m800',[['2080-LC20-20QBB','Micro820 20 E/S transistor',104,90,75,12,7,0,1,'T','24',250,0,1],['2080-LC20-20QWB','Micro820 20 E/S relé',104,90,75,12,7,0,1,'R','24',250,0,1],['2080-L50E-24QBB','Micro850 24 E/S transistor',158,90,80,14,10,0,0,'T','24',400,4,1],['2080-L50E-24QWB','Micro850 24 E/S relé',158,90,80,14,10,0,0,'R','24',400,4,1],['2080-L50E-48QBB','Micro850 48 E/S transistor',238,90,80,28,20,0,0,'T','24',500,4,1],['2080-L50E-48QWB','Micro850 48 E/S relé',238,90,80,28,20,0,0,'R','24',500,4,1]]);
  m('m800',[['2085-IQ16','DI 16',44.5,90,87,16,0,0,0,'',60],['2085-IQ32T','DI 32',44.5,90,87,32,0,0,0,'',90],['2085-OB16','DQ 16 transistor',44.5,90,87,0,16,0,0,'T',70],['2085-OW8','DQ 8 relé',28,90,87,0,8,0,0,'R',80],['2085-OW16','DQ 16 relé',44.5,90,87,0,16,0,0,'R',150],['2085-IF4','AI 4',28,90,87,0,0,4,0,'',50],['2085-IF8','AI 8',44.5,90,87,0,0,8,0,'',70],['2085-OF4','AQ 4',28,90,87,0,0,0,4,'',120]]);
  c('c538',[['5069-L306ER','CompactLogix 5380, 8 módulos',98,144,137,0,0,0,0,'','24',450,8,2],['5069-L320ER','CompactLogix 5380, 16 módulos',98,144,137,0,0,0,0,'','24',450,16,2]]);
  m('c538',[['5069-IB16','DI 16',22,144.6,105.4,16,0,0,0,'',60],['5069-OB16','DQ 16 transistor',22,144.6,105.4,0,16,0,0,'T',70],['5069-OW4I','DQ 4 relé',22,144.6,105.4,0,4,0,0,'R',60],['5069-IF8','AI 8',22,144.6,105.4,0,0,8,0,'',90],['5069-OF8','AQ 8',22,144.6,105.4,0,0,0,8,'',150]]);
  f('ab',[['1606-XLP60E','1606-XLP 24 V / 2,5 A',2.5,45,75,91],['1606-XLE120E','1606-XLE 24 V / 5 A',5,32,124,102],['1606-XLE240E','1606-XLE 24 V / 10 A',10,60,124,117]]);
  const AB=NX('conf','','Rockwell publica las certificaciones por número de catálogo: consultarlas en su sitio.');
  h('ab',[['2711R-T4T','PanelView 800 4"',4.3,139,116,119,99,43,300,AB],['2711R-T7T','PanelView 800 7"',7,197,144,179,125,54,400,AB],['2711R-T10T','PanelView 800 10"',10.4,287,225,269,206,55,600,AB]]);

  /* ---------- Delta ---------- */
  c('dvp',[['DVP14SS211T','DVP14SS2 transistor',25.2,90,60,8,6,0,0,'T','24',80,8,0],['DVP14SS211R','DVP14SS2 relé',25.2,90,60,8,6,0,0,'R','24',100,8,0],['DVP12SE11T','DVP12SE transistor, Ethernet',70,90,60,8,4,0,0,'T','24',150,8,1],['DVP28SV11T2','DVP28SV2 transistor',70,90,60,16,12,0,0,'T','24',220,8,0]]);
  m('dvp',[['DVP08SM11N','DI 8',25.2,90,60,8,0,0,0,'',25],['DVP16SM11N','DI 16',25.2,90,60,16,0,0,0,'',40],['DVP08SN11T','DQ 8 transistor',25.2,90,60,0,8,0,0,'T',40],['DVP08SN11R','DQ 8 relé',25.2,90,60,0,8,0,0,'R',70],['DVP16SP11T','DI 8 / DQ 8 transistor',25.2,90,60,8,8,0,0,'T',50],['DVP16SP11R','DI 8 / DQ 8 relé',25.2,90,60,8,8,0,0,'R',85],['DVP04AD-S','AI 4',25.2,90,60,0,0,4,0,'',85],['DVP04DA-S','AQ 4',25.2,90,60,0,0,0,4,'',130],['DVP06XA-S','AI 4 / AQ 2',25.2,90,60,0,0,4,2,'',85]]);
  c('as',[['AS228T-A','AS228 transistor',80,98,95,16,12,0,0,'T','24',260,32,1],['AS332T-A','AS332 transistor',80,98,95,16,16,0,0,'T','24',280,32,1]]);
  m('as',[['AS16AM10N-A','DI 16',35,98,95,16,0,0,0,'',60],['AS16AN01T-A','DQ 16 transistor',35,98,95,0,16,0,0,'T',60],['AS16AN01R-A','DQ 16 relé',35,98,95,0,16,0,0,'R',120],['AS16AP11T-A','DI 8 / DQ 8 transistor',35,98,95,8,8,0,0,'T',60],['AS04AD-A','AI 4',35,98,95,0,0,4,0,'',60],['AS04DA-A','AQ 4',35,98,95,0,0,0,4,'',120]]);
  const DT=NX('si','DNV','Certificado DNV TAA000014E para la serie DRM-24V…W1PN.');
  f('del',[['DRM-24V80W1PN','CliQ M 24 V / 3,3 A',3.3,32,124,117,DT],['DRM-24V120W1PN','CliQ M 24 V / 5 A',5,40,124,117,DT],['DRM-24V240W1PN','CliQ M 24 V / 10 A',10,60,124,117,DT],['DRM-24V480W1PN','CliQ M 24 V / 20 A',20,85,124,128,DT]]);
  const SN=NX('sin','','No se encontró certificación naval publicada.');
  h('del',[['DOP-103BQ','DOP-103BQ 4,3"',4.3,129,103,118.8,92.8,40,150,SN],['DOP-107BV','DOP-107BV 7"',7,215,161,196.9,142.9,50,320,SN],['DOP-110CS','DOP-110CS 10,1"',10.1,272,200,261.3,189.3,61,450,SN]]);

  /* ---------- WAGO ---------- */
  c('w750',[['750-8100','PFC100, 2 Ethernet',61.5,100,71.9,0,0,0,0,'','24',300,64,2],['750-8212','PFC200 G2, 2 Ethernet, serie',78.6,100,71.9,0,0,0,0,'','24',550,64,2]]);
  m('w750',[['750-402','DI 4',12,100,69.8,4,0,0,0,'',10,1],['750-430','DI 8',12,100,69.8,8,0,0,0,'',20,1],['750-1405','DI 16',12,100,69.8,16,0,0,0,'',35,1],['750-504','DQ 4 / 0,5 A',12,100,69.8,0,4,0,0,'T',15,1],['750-530','DQ 8 / 0,5 A',12,100,69.8,0,8,0,0,'T',20,1],['750-1504','DQ 16 / 0,5 A',12,100,69.8,0,16,0,0,'T',35,1],['750-455','AI 4 4-20 mA',12,100,69.8,0,0,4,0,'',40,1],['750-459','AI 4 0-10 V',12,100,69.8,0,0,4,0,'',35,1],['750-461','AI 2 Pt100',12,100,69.8,0,0,2,0,'',40,1],['750-555','AQ 4 4-20 mA',12,100,69.8,0,0,0,4,'',90,1],['750-559','AQ 4 0-10 V',12,100,69.8,0,0,0,4,'',40,1]]);
  f('wag',[['787-1606','Classic 24 V / 2 A',2,54,89,59],['787-1622','Classic 24 V / 5 A',5,57,136,92],['787-1632','Classic 24 V / 10 A',10,97,136,92]]);
  h('wag',[['762-4201/8000-001','TP600 4,3"',4.3,143,106,130,93,45,350,NX('conf','','El certificado DNV de la serie 750 no incluye los paneles 762.')],['762-4203/8000-001','TP600 7"',7,205,146,192,133,45,500,NX('conf','','El certificado DNV de la serie 750 no incluye los paneles 762.')],['762-4204/8000-001','TP600 10,1"',10.1,281,201,268,188,46,700,NX('conf','','El certificado DNV de la serie 750 no incluye los paneles 762.')]]);

  /* ---------- Omron ---------- */
  c('nx1',[['NX1P2-9024DT1','NX1P2 24 E/S PNP',130,100,71,14,10,0,0,'T','24',300,8,1,1],['NX1P2-1040DT1','NX1P2 40 E/S PNP',154,100,71,24,16,0,0,'T','24',330,8,1,1]]);
  m('nx1',[['NX-ID4442','DI 8 PNP',12,100,71,8,0,0,0,'',30,1],['NX-ID5442','DI 16 PNP',12,100,71,16,0,0,0,'',45,1],['NX-OD4256','DQ 8 PNP',12,100,71,0,8,0,0,'T',30],['NX-OD5256','DQ 16 PNP',12,100,71,0,16,0,0,'T',40],['NX-OC2633','DQ 2 relé',12,100,71,0,2,0,0,'R',35],['NX-AD3203','AI 4 4-20 mA',12,100,71,0,0,4,0,'',45],['NX-DA3203','AQ 4 4-20 mA',12,100,71,0,0,0,4,'',90]]);
  c('cp2',[['CP2E-N20DT1-D','CP2E 20 E/S PNP',86,90,80,12,8,0,0,'T','24',200,3,1],['CP2E-N30DT1-D','CP2E 30 E/S PNP',130,90,80,18,12,0,0,'T','24',250,3,2],['CP2E-N40DT1-D','CP2E 40 E/S PNP',150,90,80,24,16,0,0,'T','24',280,3,2],['CP2E-N30DR-A','CP2E 30 E/S relé',130,90,80,18,12,0,0,'R','220',0,3,2]]);
  m('cp2',[['CP1W-8ED','DI 8',66,90,50,8,0,0,0,'',30],['CP1W-16ER','DQ 16 relé',86,90,50,0,16,0,0,'R',120],['CP1W-20EDT1','DI 12 / DQ 8 PNP',86,90,50,12,8,0,0,'T',70],['CP1W-20EDR1','DI 12 / DQ 8 relé',86,90,50,12,8,0,0,'R',100],['CP1W-MAD42','AI 4 / AQ 2',86,90,50,0,0,4,2,'',120]]);
  f('omr',[['S8VK-S06024','S8VK-S 24 V / 2,5 A',2.5,32,90,90],['S8VK-S12024','S8VK-S 24 V / 5 A',5,40,125,113],['S8VK-S24024','S8VK-S 24 V / 10 A',10,60,125,140]]);
  const NB=NX('sin','','No figura en la lista de Omron de modelos con LR.'), NA=NX('si','LR (ENV1, ENV2, ENV3)','Lista de Omron de modelos con LR.');
  h('omr',[['NB5Q-TW01B','NB5Q 5,6"',5.6,184,142,172.4,131,46,420,NB],['NB7W-TW01B','NB7W 7"',7,202,148,191,137,46,460,NB],['NB10W-TW01B','NB10W 10,1"',10.1,268.8,210.8,258,200,54,580,NB],['NA5-7W001B-V1','NA5 7"',7,236,165,224.4,153.8,69,1000,NA],['NA5-9W001B-V1','NA5 9"',9,291,190,278.6,177.6,69,1100,NA],['NA5-12W101B-V1','NA5 12"',12.1,340,244,327.6,231.8,69,1300,NA]]);

  /* ---------- Mitsubishi ---------- */
  c('fx5j',[['FX5UJ-24MT/ESS','FX5UJ 24 E/S transistor',95,90,83,14,10,0,0,'T','220',0,5,1],['FX5UJ-24MR/ES','FX5UJ 24 E/S relé',95,90,83,14,10,0,0,'R','220',0,5,1],['FX5UJ-24MT/DSS','FX5UJ 24 E/S transistor, 24 Vcc',95,90,83,14,10,0,0,'T','24',300,5,1],['FX5UJ-40MT/DSS','FX5UJ 40 E/S transistor, 24 Vcc',130,90,83,24,16,0,0,'T','24',360,5,1],['FX5UJ-40MR/ES','FX5UJ 40 E/S relé',130,90,83,24,16,0,0,'R','220',0,5,1],['FX5UJ-60MT/DSS','FX5UJ 60 E/S transistor, 24 Vcc',175,90,83,36,24,0,0,'T','24',420,5,1]]);
  c('fx5u',[['FX5U-32MT/ESS','FX5U 32 E/S transistor',150,90,83,16,16,2,1,'T','220',0,16,1],['FX5U-32MR/ES','FX5U 32 E/S relé',150,90,83,16,16,2,1,'R','220',0,16,1],['FX5U-32MT/DSS','FX5U 32 E/S transistor, 24 Vcc',150,90,83,16,16,2,1,'T','24',400,16,1],['FX5U-32MR/DS','FX5U 32 E/S relé, 24 Vcc',150,90,83,16,16,2,1,'R','24',450,16,1],['FX5U-64MT/DSS','FX5U 64 E/S transistor, 24 Vcc',220,90,83,32,32,2,1,'T','24',550,16,1],['FX5U-80MT/DSS','FX5U 80 E/S transistor, 24 Vcc',285,90,83,40,40,2,1,'T','24',650,16,1]]);
  m('fx5m',[['FX5-8EX/ES','DI 8',40,90,83,8,0,0,0,'',50],['FX5-16EX/ES','DI 16',40,90,83,16,0,0,0,'',85],['FX5-8EYT/ESS','DQ 8 transistor',40,90,83,0,8,0,0,'T',75],['FX5-16EYT/ESS','DQ 16 transistor',40,90,83,0,16,0,0,'T',125],['FX5-8EYR/ES','DQ 8 relé',40,90,83,0,8,0,0,'R',75],['FX5-16EYR/ES','DQ 16 relé',40,90,83,0,16,0,0,'R',125],['FX5-16ET/ESS','DI 8 / DQ 8 transistor',40,90,83,8,8,0,0,'T',90],['FX5-16ER/ES','DI 8 / DQ 8 relé',40,90,83,8,8,0,0,'R',100],['FX5-4AD','AI 4',40,90,103,0,0,4,0,'',100],['FX5-8AD','AI 8',50,90,103,0,0,8,0,'',140],['FX5-4DA','AQ 4',40,90,103,0,0,0,4,'',150]]);
  const GT=NX('si','ABS, BV, DNV, LR, NK','Publicado por Mitsubishi para la serie GOT2000.');
  h('mit',[['GT2104-RTBD','GOT2000 4,3"',4.3,128,102,118,92,32,170,GT],['GT2107-WTBD','GOT2000 7"',7,189,142,180.5,133.5,48,270,GT],['GT2308-VTBD','GOT2000 8,4"',8.4,241,194,227,176,52,500,GT],['GT2310-VTBD','GOT2000 10,4"',10.4,303,218,289,200,56,600,GT,1],['GS2107-WTBD','GOT Simple 7"',7,206,155,191,137,50,270,NX('sin','','La certificación publicada es de GOT2000, no de GOT Simple.'),1]]);

  /* ---------- Panasonic ---------- */
  c('fp0r',[['AFP0RC16P','FP0R-C16 PNP',25,90,60,8,8,0,0,'T','24',90,3,0],['AFP0RC32CP','FP0R-C32 PNP',30,90,60,16,16,0,0,'T','24',110,3,0],['AFP0RC14RS','FP0R-C14 relé',25,90,60,8,6,0,0,'R','24',100,3,0,1]]);
  m('fp0r',[['AFP0RE8X','DI 8',25,90,60,8,0,0,0,'',10],['AFP0RE16X','DI 16',25,90,60,16,0,0,0,'',20],['AFP0RE16P','DI 8 / DQ 8 PNP',25,90,60,8,8,0,0,'T',30],['AFP0RE32P','DI 16 / DQ 16 PNP',30,90,60,16,16,0,0,'T',45],['AFP0RE16RS','DI 8 / DQ 8 relé',25,90,60,8,8,0,0,'R',100],['AFP0RA21','AI 2 / AQ 1',25,90,60,0,0,2,1,'',100],['AFP0RAD8','AI 8',25,90,60,0,0,8,0,'',80],['AFP0RDA4','AQ 4',25,90,60,0,0,0,4,'',130]]);
  c('fpx0',[['AFPX0L40R','FP-X0 L40 relé',130,90,79,24,16,0,0,'R','220',0,0,0],['AFPX0L60R','FP-X0 L60 relé',185,90,79,32,28,0,0,'R','220',0,0,0]]);
  f('pan',[['FP-PSA4','FP 24 V / 0,7 A',.7,30,90,60]]);
  h('pan',[['AIG02GQ22D','GT02',3.8,112,75,105,67,27,80,SN],['AIG05GQ02D','GT05',3.5,110,92.2,99.2,85.2,34,110,SN],['AIG12GQ02D','GT12',4.6,146,74,139,67,30,120,SN]]);

  /* ---------- memoria y protocolos de cada CPU ----------
     mem: [cantidad, unidad, KB de datos aparte, 1 si programa y datos comparten]. Unidades: KB, pasos o bloques.
     pro: protocolos que trae la CPU de fábrica. opc: los que se agregan con módulo, placa o adaptador del fabricante.
     Sale de las hojas de datos de cada fabricante. eip: EtherNet/IP adaptador (esclavo); eips: escáner (maestro). */
  const PROT={pn:'PROFINET',mbtcp:'Modbus TCP',mbrtu:'Modbus RTU',eip:'EtherNet/IP adaptador',eips:'EtherNet/IP escáner',ecat:'EtherCAT',canopen:'CANopen',profibus:'PROFIBUS',opcua:'OPC UA',mqtt:'MQTT',s7:'S7',cclb:'CC-Link IE Field Basic',slmp:'SLMP',cips:'CIP serie',fins:'FINS',hlink:'Host Link',mewt:'MEWTOCOL',dnet:'DeviceNet'};
  const l=t=>t?t.split(' '):[], COM={
    logo:{mem:[400,'bloques'],pro:'mbtcp s7 mqtt',opc:''},
    s712:{mem:[150,'KB',0,1],pro:'pn mbtcp opcua s7',opc:'mbrtu profibus canopen',nota:'Memoria con firmware 4.6 o posterior.'},
    s715:{mem:[300,'KB',1500],pro:'pn mbtcp opcua s7',opc:'mbrtu profibus'},
    e2sp:{mem:[200,'KB',1000],pro:'pn mbtcp opcua s7',opc:'mbrtu profibus'},
    m221:{mem:[256,'KB',0,1],pro:'mbtcp mbrtu eip',opc:''},
    m241:{mem:[8000,'KB'],pro:'mbtcp mbrtu eip eips opcua',opc:'profibus'},
    m251:{mem:[8000,'KB'],pro:'mbtcp mbrtu eip eips opcua',opc:'profibus'},
    m800:{mem:[10000,'pasos',20],pro:'mbtcp mbrtu eips cips',opc:''},
    c538:{mem:[600,'KB',0,1],pro:'eip eips',opc:''},
    dvp:{mem:[8000,'pasos',10],pro:'mbrtu',opc:''},
    as:{mem:[64000,'pasos',120],pro:'mbtcp mbrtu eip eips canopen',opc:''},
    w750:{mem:[10000,'KB',0,1],pro:'mbtcp eip mqtt',opc:''},
    nx1:{mem:[1500,'KB',2000],pro:'ecat eip eips',opc:'mbrtu hlink'},
    cp2:{mem:[10000,'pasos',32],pro:'fins',opc:'mbrtu hlink'},
    fx5j:{mem:[48000,'pasos'],pro:'mbtcp cclb slmp',opc:'mbrtu'},
    fx5u:{mem:[64000,'pasos'],pro:'mbtcp mbrtu cclb slmp',opc:'eips',nota:'Admite 128.000 pasos por configuración, con más tiempo de ejecución.'},
    fp0r:{mem:[16000,'pasos',24],pro:'mewt',opc:''},
    fpx0:{mem:[8000,'pasos',16],pro:'mewt',opc:'mbrtu'}};
  const CPUM={ '6ES7211-1AE40-0XB0':{mem:[75,'KB',0,1]},'6ES7212-1AE40-0XB0':{mem:[100,'KB',0,1]},'6ES7212-1HE40-0XB0':{mem:[100,'KB',0,1]},'6ES7215-1AG40-0XB0':{mem:[200,'KB',0,1]},'6ES7215-1HG40-0XB0':{mem:[200,'KB',0,1]},
    '6ES7513-1AM03-0AB0':{mem:[600,'KB',2500]},'6ES7512-1DM03-0AB0':{mem:[400,'KB',2000]},'5069-L320ER':{mem:[2000,'KB',0,1]},
    'DVP12SE11T':{mem:[16000,'pasos',24],pro:'mbtcp mbrtu eip'},'DVP28SV11T2':{mem:[30000,'pasos'],opc:'mbtcp canopen profibus dnet'},'AS332T-A':{mem:[128000,'pasos',120],pro:'mbtcp mbrtu eip eips',opc:'canopen'},
    '750-8212':{mem:[32000,'KB',128000],pro:'mbtcp mbrtu eip eips opcua mqtt',opc:'ecat'},'AFP0RC32CP':{mem:[32000,'pasos',64],pro:'mewt mbrtu'} };
  Object.keys(CPUM).forEach(r=>{ if(!P[id(r)]) throw new Error('CPU sin ficha: '+r); });
  Object.values(P).forEach(p=>{ if(p.t!=='cpu') return; const q={...COM[p.fam],...(CPUM[p.r]||{})}; p.mem={v:q.mem[0],u:q.mem[1],d:q.mem[2]||0,comp:!!q.mem[3]}; p.pro=l(q.pro); p.opc=l(q.opc); p.nmem=q.nota||''; });

  const na=p=>{ const x=p.na||(FAM[p.fam]||{}).na||['sin','','']; return {st:x[0],soc:x[1],nota:x[2]}; };
  return {MARCAS,FAM,EXP,P,PROT,na,L:Object.values(P)};
})();
