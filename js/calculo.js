"use strict";
/* =====================================================================
   CÁLCULO — corriente, sección, caída de tensión, cortocircuito y
   coordinación. Terrestre: IEC 60364-5-52 (la misma base que AEA 90364, con
   40 °C de ambiente). A bordo: IEC 60092-352, anexo B.
   Es una ayuda para proyectar: la verificación final es del profesional.
   ===================================================================== */
const Calc=(()=>{
  const S=[1.5,2.5,4,6,10,16,25,35,50,70,95,120,150,185,240];
  const T={ // corriente admisible, cobre, 30 °C (70 °C PVC / 90 °C XLPE), 2 y 3 conductores cargados
    PVC:{B1:[[17.5,24,32,41,57,76,101,125,151,192,232,269,300,341,400],[15.5,21,28,36,50,68,89,110,134,171,207,239,262,296,346]],
      B2:[[16.5,23,30,38,52,69,90,111,133,168,201,232,258,294,344],[15,20,27,34,46,62,80,99,118,149,179,206,225,255,297]],
      C:[[19.5,27,36,46,63,85,112,138,168,213,258,299,344,392,461],[17.5,24,32,41,57,76,96,119,144,184,223,259,299,341,403]],
      D1:[[22,29,37,46,60,78,99,119,140,173,204,231,261,292,336],[18,24,30,38,50,64,82,98,116,143,169,192,217,243,278]]},
    XLPE:{B1:[[23,31,42,54,75,100,133,164,198,253,306,354,393,449,528],[20,28,37,48,66,88,117,144,175,222,269,312,342,384,450]],
      C:[[24,33,45,58,80,107,138,171,209,269,328,382,441,506,599],[22,30,40,52,71,96,119,147,179,229,278,322,371,424,500]],
      D1:[[25,33,43,53,71,91,116,139,164,203,239,271,306,343,395],[21,28,36,44,58,75,96,115,135,167,197,223,251,281,324]]}};
  T.XLPE.B2=T.PVC.B2.map(r=>r.map(x=>Math.round(x*1.28)));   // aproximado: 1,28 × PVC
  const MET={B1:'Unipolares en cañería (B1)',B2:'Cable multipolar en cañería (B2)',C:'Cable sobre pared o bandeja (C)',D1:'Enterrado en caño (D1)',NAV:'A bordo, bandeja portacables (IEC 60092-352)'};
  const GR=[1,1,.8,.7,.65,.6,.57,.54,.52,.5,.48,.46,.45]; const grp=k=>k<=12?GR[Math.max(1,k)]:k<=16?.41:.38;
  const ft=(ais,met,Ta)=>{ const Tc=ais==='XLPE'?90:70, T0=met==='D1'?20:met==='NAV'?45:30; if(Ta>=Tc) return 0; return Math.sqrt((Tc-Ta)/(Tc-T0)); };
  function Iz(c,polos,naval){ // polos cargados 2 o 3
    const s=+c.S, i=S.indexOf(s); if(i<0) return 0;
    if(c.met==='NAV'){ const a=c.ais==='XLPE'?(s<2.5?18:17):(s<2.5?11.5:12); return a*Math.pow(s,.625)*(polos>=3?.7:.85)*ft(c.ais,'NAV',c.amb)*((c.agr||1)>6?.85:1); }
    const t=T[c.ais]&&T[c.ais][c.met]||T.PVC.B1; return t[polos>=3?1:0][i]*ft(c.ais,c.met,c.amb)*grp(+c.agr||1);
  }
  const RHO=.0225, LAM=.00008;   // Ω·mm²/m con el cobre caliente, Ω/m
  /* criterios editables por proyecto. Los de circuitos salen del uso habitual de AEA 90364-7-771: verificarlos contra la edición vigente */
  const CRIT={ terrestre:{
      IUG:{n:'Iluminación uso general (IUG)',Smin:1.5,Inmax:16,bocas:15,dv:3,va:60,cos:1,k:'luz'},
      TUG:{n:'Tomas uso general (TUG)',Smin:2.5,Inmax:20,bocas:15,dv:3,va:220,cos:.95,k:'toma'},
      IUE:{n:'Iluminación uso especial (IUE)',Smin:2.5,Inmax:32,bocas:12,dv:3,va:500,cos:1,k:'luz'},
      TUE:{n:'Tomas uso especial (TUE)',Smin:2.5,Inmax:32,bocas:12,dv:3,va:3300,cos:.95,k:'toma'},
      ACU:{n:'Carga única (ACU)',Smin:2.5,Inmax:0,bocas:1,dv:3,va:0,cos:.95,k:'uso'},
      AA:{n:'Aire acondicionado',Smin:2.5,Inmax:0,bocas:1,dv:3,va:2200,cos:.9,k:'uso'},
      MOT:{n:'Motor (APM)',Smin:2.5,Inmax:0,bocas:15,dv:5,va:1500,cos:.8,k:'motor'},
      EME:{n:'Iluminación de emergencia',Smin:1.5,Inmax:16,bocas:15,dv:3,va:20,cos:1,k:'luz'},
      DAT:{n:'Red, telefonía y seguridad',Smin:2.5,Inmax:20,bocas:15,dv:3,va:300,cos:.95,k:'red'},
      SEC:{n:'Alimentación de otro tablero',Smin:4,Inmax:0,bocas:1,dv:1,va:0,cos:.9,k:'tab'} },
    naval:{} };
  Object.entries(CRIT.terrestre).forEach(([k,c])=>CRIT.naval[k]={...c,dv:6,Smin:k==='SEC'?2.5:1.5,Inmax:0});
  CRIT.naval.SEC.dv=2;
  const crit=t=>{ const b=CRIT[App.P&&App.P.norma==='naval'?'naval':'terrestre'], u=App.P&&App.P.criterios||{}; return {...(b[t]||b.ACU),...(u[t]||{})}; };
  const SIS={'1F':['1F + N','Monofásico'],'2L':['2 fases aisladas','Bifásico IT (a bordo)'],'3FN':['3F + N','Trifásico con neutro'],'3F':['3F sin neutro','Trifásico sin neutro'],'CC':['CC','Corriente continua']};
  const FASES={'1F':[['L','Fase']],'2L':[['L','Entre fases']],CC:[['L','+ / −']],'3FN':[['R','R'],['S','S'],['T','T'],['RST','Trifásico']],'3F':[['RS','R-S'],['ST','S-T'],['TR','T-R'],['RST','Trifásico']]};
  const tri=f=>f==='RST', V3=Math.sqrt(3);
  const Uc=(s,f)=>tri(f)?s.U3:(s.tipo==='3F'?s.U3:s.U1);     // tensión de la carga
  const corr=(s,f,VA)=>VA/(tri(f)?V3*s.U3:Uc(s,f)||1);
  const caida=(s,f,I,c,cos)=>{ const L=+c.L||0, sen=s.tipo==='CC'?0:Math.sqrt(Math.max(0,1-cos*cos)), z=RHO*(s.tipo==='CC'?1:cos)/(+c.S||1)+LAM*sen; return (tri(f)?V3:2)*L*I*z; };
  const PCUR={B:5,C:10,D:20};

  /* ---- árbol del tablero ---- */
  const hijos=(D,id)=>D.items.filter(i=>(i.padre||null)===id&&i.id!==id);
  const enSerie=i=>{ const r=Cat.def(i.k).rol; return r==='prot'||r==='sec'; };
  function arriba(D,it){ const o=[]; let p=it&&it.padre, k=0; while(p&&k++<60){ const x=D.items.find(i=>i.id===p); if(!x) break; o.push(x); p=x.padre; } return o; }
  const esFinal=(D,i)=>enSerie(i)&&!!i.circ&&!hijos(D,i.id).some(enSerie);
  /* carga de un ítem: {P,Q,I:{r,s,t},va} */
  const cero=()=>({P:0,Q:0,I:[0,0,0]});
  const mas=(a,b,k=1)=>{ a.P+=b.P*k; a.Q+=b.Q*k; b.I.forEach((x,j)=>a.I[j]+=x*k); return a; };
  const IDX={R:[0],S:[1],T:[2],RS:[0,1],ST:[1,2],TR:[2,0],RST:[0,1,2],L:[0]};
  function cargaCirc(D,it,vis){
    const c=it.circ, s=D.sis, f=it.fase||'L', o=cero();
    if(c.dest){ const d=App.doc(c.dest); if(d&&d.tipo==='dist'&&!vis.has(d.id)){ const t=total(d.datos,new Set([...vis,d.id])); const va=Math.hypot(t.P,t.Q); o.P=t.P; o.Q=t.Q; const I=corr(s,f,va); IDX[f].forEach(j=>o.I[j]=tri(f)&&t.I3?t.I3[j]:I); return o; }
      if(d&&d.tipo==='func'){ const P=+d.carga||+c.P||0; o.P=P; } else if(d&&d.tipo==='rack'){ o.P=Rack.consumo(d.datos)||+c.P||0; } else o.P=+c.P||0; }
    else o.P=+c.P||0;
    const cos=s.tipo==='CC'?1:Math.min(1,Math.max(.1,+c.cos||crit(c.tipo).cos)); const va=o.P/cos; o.Q=Math.sqrt(Math.max(0,va*va-o.P*o.P)); const I=corr(s,f,va); (IDX[f]||[0]).forEach(j=>o.I[j]=I); return o;
  }
  function carga(D,it,vis=new Set(),prof=0){ if(prof>40) return cero(); if(esFinal(D,it)) return cargaCirc(D,it,vis); const o=cero(); hijos(D,it.id).filter(enSerie).forEach(h=>mas(o,carga(D,h,vis,prof+1))); const fs=it.p&&it.p.fs>0?+it.p.fs:1; return fs===1?o:mas(cero(),o,fs); }
  function total(D,vis=new Set()){ const o=cero(); D.items.filter(i=>!i.padre&&enSerie(i)).forEach(i=>mas(o,carga(D,i,vis))); const fs=+D.sis.fs>0?+D.sis.fs:1, r=fs===1?o:mas(cero(),o,fs); if(/^3/.test(D.sis.tipo)) r.I3=r.I.slice(); r.U=D.sis.U3; return r; }
  /* alimentación: circuito de otro tablero que termina en este */
  function alimentador(docId){ for(const d of App.docs('dist')){ const it=d.datos.items.find(i=>i.circ&&i.circ.dest===docId&&esFinal(d.datos,i)); if(it) return {doc:d,it}; } return null; }
  function icc(D,docId,prof=0){ // kA en barras
    const a=docId&&prof<8?alimentador(docId):null; if(!a) return {I:+D.sis.Icc||0,de:null,dv:0};
    const up=icc(a.doc.datos,a.doc.id,prof+1), s=a.doc.datos.sis, c=a.it.circ, L=+c.L||0, U0=s.tipo==='3FN'?s.U3/V3:Uc(s,a.it.fase), dos=tri(a.it.fase)?1:2, z0=up.I>0?U0/(up.I*1000):0, r=RHO*.8*L*dos/(+c.S||1); // cable frío
    const I=up.I>0?U0/Math.hypot(z0,r)/1000:0; const q=circuito(a.doc.datos,a.it,a.doc.id,prof+1); return {I,de:a,dv:q.dvT}; }
  function circuito(D,it,docId,prof=0){
    const s=D.sis, c=it.circ, cr=crit(c.tipo), f=it.fase||'L', o=carga(D,it,new Set(docId?[docId]:[])), Ib=Math.max(...o.I), va=Math.hypot(o.P,o.Q), cos=va?o.P/va:1, up=[it,...arriba(D,it)];
    const pr=up.find(x=>Cat.def(x.k).rol==='prot'&&!Cat.def(x.k).solosobre)||null, In=pr?+pr.p.In:0, iz=Iz(c,tri(f)?3:2), U=Uc(s,f), dv=U?100*caida(s,f,Ib,c,cos)/U:0, K=icc(D,docId,prof), dvT=dv+(K.dv||0), dif=up.find(x=>Cat.def(x.k).dif), av=[];
    const E=(n1,t)=>av.push({n:n1,t,id:it.id}), nom=(it.tag||'')+(c.nombre?' '+c.nombre:'');
    if(!pr) E('mal',`${nom}: no tiene protección contra sobrecarga aguas arriba.`);
    else { if(Ib>In+.01) E('mal',`${nom}: consume ${fmt(Ib,1)} A y la protección es de ${fmt(In)} A.`); if(iz&&In>iz+.01) E('mal',`${nom}: la protección de ${fmt(In)} A supera lo que admite el cable de ${fmt(+c.S)} mm² (${fmt(iz,1)} A).`);
      if(cr.Inmax&&In>cr.Inmax) E('mal',`${nom}: para ${cr.n} la protección no debería pasar de ${cr.Inmax} A.`); }
    if(+c.S<cr.Smin) E('mal',`${nom}: la sección mínima para ${cr.n} es ${fmt(cr.Smin)} mm².`);
    const lim=+c.dv||(s.tipo==='CC'&&s.U1<=50?Math.max(cr.dv,10):cr.dv); if(dvT>lim+.005) E('mal',`${nom}: caída de tensión ${fmt(dvT,2)} % (máximo ${fmt(lim)} %).`);
    if(cr.bocas>1&&+c.bocas>cr.bocas) E('avi',`${nom}: ${c.bocas} bocas, el máximo es ${cr.bocas}.`);
    if(pr&&K.I&&+pr.p.Icn&&+pr.p.Icn<K.I) E('mal',`${pr.tag}: poder de corte ${fmt(+pr.p.Icn)} kA, menor que el cortocircuito en barras (${fmt(K.I,1)} kA).`);
    // corriente mínima al final de la línea: tiene que alcanzar el disparo magnético
    let Im=0; if(+c.L>0){ Im=.8*U/((tri(f)?V3*RHO:2*RHO)*c.L/(+c.S||1)); if(pr&&pr.p.curva&&PCUR[pr.p.curva]*In>Im) E('avi',`${nom}: un corto al final de la línea (${fmt(Im,0)} A) puede no disparar la magnética (${PCUR[pr.p.curva]*In} A). Acortá, subí la sección o usá otra curva.`); }
    if(App.P.norma!=='naval'&&['luz','toma'].includes(cr.k)&&s.tipo!=='CC'&&!up.some(x=>Cat.def(x.k).dif&&+x.p.Id<=30)) E('mal',`${nom}: falta un diferencial de 30 mA o menos.`);
    const po=Cat.np(it.p.polos), nec=tri(f)?3:(s.tipo==='1F'||s.tipo==='3FN'?1:2); if(it.p.polos&&Cat.def(it.k).rol==='prot'&&po<nec) E('mal',`${nom}: ${it.p.polos} no corta todos los polos activos.`);
    else if(App.P.norma!=='naval'&&it.p.polos==='1P'&&s.tipo!=='CC'&&Cat.def(it.k).rol==='prot') E('avi',`${nom}: una térmica unipolar no corta el neutro. En circuitos terminales se usa bipolar.`);
    return {Ib,In,Iz:iz,dv,dvT,lim,P:o.P,va,cos,Im,pr,dif,av,cr};
  }
  function tablero(doc){
    const D=doc.datos, s=D.sis, av=[], K=icc(D,doc.id), T_=total(D,new Set([doc.id])), fin=D.items.filter(i=>esFinal(D,i)), cs=new Map(); fin.forEach(i=>{ const r=circuito(D,i,doc.id); cs.set(i.id,r); av.push(...r.av); });
    D.items.filter(enSerie).forEach(i=>{ if(esFinal(D,i)) return; const hs=hijos(D,i.id).filter(enSerie); if(!hs.length) { av.push({n:'avi',t:`${i.tag||Cat.def(i.k).n}: no alimenta ningún circuito.`,id:i.id}); return; } const I=Math.max(...carga(D,i,new Set([doc.id])).I), In=+i.p.In||0; if(In&&I>In+.01) av.push({n:'mal',t:`${i.tag}: pasan ${fmt(I,1)} A y es de ${fmt(In)} A.`,id:i.id});
      if(Cat.def(i.k).rol==='prot'&&+i.p.Icn&&K.I&&+i.p.Icn<K.I) av.push({n:'mal',t:`${i.tag}: poder de corte ${fmt(+i.p.Icn)} kA, menor que el cortocircuito en barras (${fmt(K.I,1)} kA).`,id:i.id});
      if(i.k==='rcd'){ const u=arriba(D,i).find(x=>Cat.def(x.k).rol==='prot'), abajo=suma(hs.filter(x=>Cat.def(x.k).rol==='prot'),x=>+x.p.In||0); if(In&&!(u&&+u.p.In<=In)&&abajo>In) av.push({n:'avi',t:`${i.tag}: el diferencial de ${fmt(In)} A no queda protegido contra sobrecarga (térmica aguas arriba mayor y ${fmt(abajo)} A sumados aguas abajo).`,id:i.id}); }
      if(Cat.def(i.k).rol==='prot') { const bajo=[]; const rec=x=>hijos(D,x.id).filter(enSerie).forEach(h=>{ if(Cat.def(h.k).rol==='prot') bajo.push(h); else rec(h); }); rec(i); const m=bajo.filter(h=>In<1.6*(+h.p.In||0)); if(m.length) av.push({n:'avi',t:`${i.tag} (${fmt(In)} A) no asegura selectividad con ${m.map(h=>`${h.tag} (${fmt(+h.p.In)} A)`).join(', ')}.`,id:i.id}); } });
    if(/^3/.test(s.tipo)&&T_.I.some(x=>x>0)){ const m=Math.max(...T_.I), q=suma(T_.I)/3; T_.des=q?100*(m-q)/q:0; if(T_.des>20) av.push({n:'avi',t:`Fases desequilibradas ${fmt(T_.des,0)} %: usá «Equilibrar fases».`}); }
    if(App.P.norma!=='naval'&&!D.items.some(i=>Cat.def(i.k).pe)) av.push({n:'avi',t:'Falta la bornera o barra de tierra.'});
    const tags={}; D.items.forEach(i=>{ if(i.tag&&Cat.def(i.k).rol!=='pas'){ if(tags[i.tag]) av.push({n:'avi',t:`La designación ${i.tag} está repetida.`,id:i.id}); tags[i.tag]=1; } });
    return {K,T:T_,cs,av,Imax:Math.max(...T_.I),va:Math.hypot(T_.P,T_.Q),fin};
  }
  /* elige protección y sección para que cumpla todo */
  function dimensionar(doc,it){
    const D=doc.datos, c=it.circ, cr=crit(c.tipo), d=Cat.def(it.k); if(!c) return false;
    const o=carga(D,it,new Set([doc.id])), Ib=Math.max(...o.I,0); const pr=[it,...arriba(D,it)].find(x=>Cat.def(x.k).rol==='prot'&&!Cat.def(x.k).solosobre);
    const lista=(pr&&(Cat.def(pr.k).pd.find(x=>x.k==='In')||{}).o||Cat.IN).map(Number); if(!pr) return false;
    if(pr!==it&&hijos(D,pr.id).filter(enSerie).length>1) return false;
    const base=Math.max(Ib,cr.k==='luz'?6:cr.k==='toma'?10:0), pref=cr.k==='luz'?10:cr.k==='toma'?16:0; let In=lista.find(x=>x>=Math.max(base,pref))||lista.find(x=>x>=base); if(!In) return false; if(cr.Inmax&&In>cr.Inmax) In=lista.filter(x=>x<=cr.Inmax).pop()||In; pr.p.In=In;
    for(const s of S){ c.S=s; const r=circuito(D,it,doc.id); if(s>=cr.Smin&&r.Iz>=In&&r.dvT<=r.lim&&(!pr.p.curva||!r.Im||r.Im>=PCUR[pr.p.curva]*In)) return true; } return false;
  }
  function equilibrar(D){ if(!/^3/.test(D.sis.tipo)) return 0; const F=D.sis.tipo==='3FN'?['R','S','T']:['RS','ST','TR'], a=[0,0,0]; const mono=D.items.filter(i=>esFinal(D,i)); mono.filter(i=>tri(i.fase)).forEach(i=>carga(D,i).I.forEach((x,j)=>a[j]+=x)); let k=0;
    mono.filter(i=>!tri(i.fase)).map(i=>({i,I:Math.max(...carga(D,i).I)})).sort((x,y)=>y.I-x.I).forEach(({i,I})=>{ const f=F.slice().sort((x,y)=>Math.max(...IDX[x].map(j=>a[j]))-Math.max(...IDX[y].map(j=>a[j])))[0]; if(i.fase!==f){ i.fase=f; k++; } IDX[f].forEach(j=>a[j]+=I); }); return k; }
  return {S,MET,CRIT,crit,SIS,FASES,Iz,hijos,enSerie,arriba,esFinal,carga,total,alimentador,icc,circuito,tablero,dimensionar,equilibrar,tri,corr,Uc};
})();
