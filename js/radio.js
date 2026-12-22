"use strict";
/* =====================================================================
   RADIO — cobertura Wi-Fi (espacio libre + pérdida por cada pared),
   distribución automática de puntos de acceso y enlaces entre antenas.
   Es una estimación para proyectar: se confirma midiendo en el lugar.
   ===================================================================== */
const Radio=(()=>{
  const BANDAS={'2.4':{f:2442,n:'2,4 GHz',i:0,can:[1,6,11]},'5':{f:5500,n:'5 GHz',i:1,can:[36,52,100,116,132,149]},'6':{f:6200,n:'6 GHz',i:2,can:[5,21,37,53,69,85]}};
  /* pérdida por pared en dB a 2,4 / 5 / 6 GHz: valores orientativos, editables por proyecto */
  const MAT={durlock:['Durlock / tabique liviano',[3,4,5],'#b9c4cc',100],madera:['Madera',[4,6,7],'#b58a5a',50],vidrio:['Vidrio',[3,6,8],'#7fb8d6',20],hueco:['Ladrillo hueco',[6,10,12],'#c98d6b',150],macizo:['Ladrillo macizo / muro de 30',[10,16,19],'#a65b3c',300],hormigon:['Hormigón',[16,25,30],'#7a8087',200],acero:['Mamparo de acero',[35,45,50],'#3d4a57',10]};
  const perd=(m,b)=>{ const u=App.P.perdidas&&App.P.perdidas[m]; const v=u&&u[BANDAS[b].i]; return v!=null&&isFinite(v)?+v:(MAT[m]||MAT.hueco)[1][BANDAS[b].i]; };
  /* modelos genéricos. p = potencia (dBm), g = ganancia (dBi), hz = ancho del haz en grados (360 = omni) */
  const MOD={
    ap_techo:{n:'AP interior de techo',t:'ap',hz:360,b:{'2.4':[17,3],'5':[19,4],'6':[19,4]},us:40,poe:13},
    ap_alta:{n:'AP interior de alta densidad',t:'ap',hz:360,b:{'2.4':[18,4],'5':[21,5],'6':[21,5]},us:80,poe:25},
    ap_pared:{n:'AP de pared',t:'ap',hz:160,b:{'2.4':[16,3],'5':[18,4]},us:25,poe:9},
    ap_ext:{n:'AP exterior omnidireccional',t:'ap',hz:360,b:{'2.4':[24,5],'5':[25,7]},us:60,poe:15},
    ap_sect:{n:'AP exterior sectorial 90°',t:'ap',hz:90,b:{'2.4':[24,10],'5':[25,14]},us:60,poe:15},
    ptp23:{n:'Antena punto a punto 23 dBi',t:'ptp',hz:9,b:{'5':[25,23]},us:1,poe:8},
    ptp30:{n:'Antena punto a punto parabólica 30 dBi',t:'ptp',hz:6,b:{'5':[25,30]},us:1,poe:10},
    ptmp_sec:{n:'Base multipunto sectorial 120°',t:'ptmp',hz:120,b:{'5':[25,17]},us:60,poe:12},
    ptmp_omni:{n:'Base multipunto omnidireccional',t:'ptmp',hz:360,b:{'5':[25,13]},us:60,poe:12},
    cpe:{n:'Cliente de punto multipunto (CPE) 19 dBi',t:'cpe',hz:20,b:{'5':[24,19]},us:1,poe:7} };
  const modelo=k=>MOD[k]||(App.P.radios||[]).find(m=>m.id===k)||MOD.ap_techo;
  const lista=t=>[...Object.entries(MOD),...(App.P.radios||[]).map(m=>[m.id,m])].filter(([,m])=>!t||m.t===t);
  const gan=(m,b,dif)=>{ const v=m.b[b]; if(!v) return -200; if(m.hz>=360) return v[0]+v[1]; const a=Math.abs(((dif+540)%360)-180); return v[0]+v[1]-Math.min(m.t==='ap'?20:30,12*Math.pow(a/m.hz,2)); };
  const cruza=(ax,ay,bx,by,s)=>{ const [cx,cy,dx,dy]=s; const r1=bx-ax,r2=by-ay,s1=dx-cx,s2=dy-cy,d=r1*s2-r2*s1; if(d>-1e-9&&d<1e-9) return -1; const t=((cx-ax)*s2-(cy-ay)*s1)/d; if(t<=0||t>=1) return -1; const u=((cx-ax)*r2-(cy-ay)*r1)/d; return u>=0&&u<=1?t:-1; };
  /* paredes: [x1,y1,x2,y2,dB]; las dos caras de un mismo muro cuentan una sola vez */
  function obst(ax,ay,bx,by,W){ const L=Math.hypot(bx-ax,by-ay); let c=null; const x0=Math.min(ax,bx),x1=Math.max(ax,bx),y0=Math.min(ay,by),y1=Math.max(ay,by); for(const s of W){ if(s[5]>x1||s[6]<x0||s[7]>y1||s[8]<y0) continue; const t=cruza(ax,ay,bx,by,s); if(t>=0) (c||(c=[])).push([t*L,s[4]]); } if(!c) return 0; if(c.length===1) return c[0][1]; c.sort((a,b)=>a[0]-b[0]); let tot=0,p=-1e9,m=0; for(const [d,v] of c){ if(d-p<330){ if(v>m){ tot+=v-m; m=v; } } else { tot+=v; m=v; p=d; } } return tot; }
  const caja=W=>W.map(s=>[...s.slice(0,5),Math.min(s[0],s[2]),Math.max(s[0],s[2]),Math.min(s[1],s[3]),Math.max(s[1],s[3])]);
  function rssi(ap,m,x,y,b,W,o){ const dx=x-ap.x, dy=y-ap.y, h=((ap.h??2.7)-1.1)*1000, d=Math.max(.5,Math.sqrt(dx*dx+dy*dy+h*h)/1000); const g=m.hz>=360?m.b[b]?m.b[b][0]+m.b[b][1]:-200:gan(m,b,Math.atan2(dy,dx)*180/Math.PI-(ap.rot||0)); return g-(20*Math.log10(BANDAS[b].f)-27.55+10*(o.n||2.2)*Math.log10(d))-obst(ap.x,ap.y,x,y,W); }
  const COL=[[-50,[20,140,60]],[-60,[120,190,40]],[-67,[235,205,40]],[-72,[240,140,30]],[-80,[215,60,45]]];
  function mapa(aps,b,W0,o,z,N=130){ const W=caja(W0), q=Math.max(z.w,z.h)/N, nx=Math.max(2,Math.ceil(z.w/q)), ny=Math.max(2,Math.ceil(z.h/q)), v=new Float32Array(nx*ny).fill(-120); const L=aps.map(a=>[a,modelo(a.modelo)]).filter(([,m])=>m.b[b]); for(let j=0;j<ny;j++) for(let i=0;i<nx;i++){ const x=z.x+(i+.5)*q,y=z.y+(j+.5)*q; let t=-120; for(const [a,m] of L){ const r=rssi(a,m,x,y,b,W,o); if(r>t) t=r; } v[j*nx+i]=t; } return {nx,ny,q,v,z}; }
  function imagen(M){ const c=document.createElement('canvas'); c.width=M.nx; c.height=M.ny; const g=c.getContext('2d'), I=g.createImageData(M.nx,M.ny); for(let k=0;k<M.v.length;k++){ const e=COL.find(x=>M.v[k]>=x[0]); if(e){ I.data[k*4]=e[1][0]; I.data[k*4+1]=e[1][1]; I.data[k*4+2]=e[1][2]; I.data[k*4+3]=118; } } g.putImageData(I,0,0); return c.toDataURL('image/png'); }
  /* borde de la zona cubierta, para el DXF */
  function contorno(M,u){ const S=[], a=(i,j)=>i<0||j<0||i>=M.nx||j>=M.ny?false:M.v[j*M.nx+i]>=u, X=i=>M.z.x+i*M.q, Y=j=>M.z.y+j*M.q; for(let j=0;j<=M.ny;j++){ let i0=-1; for(let i=0;i<=M.nx;i++){ const b=i<M.nx&&a(i,j)!==a(i,j-1); if(b&&i0<0) i0=i; if(!b&&i0>=0){ S.push([X(i0),Y(j),X(i),Y(j)]); i0=-1; } } } for(let i=0;i<=M.nx;i++){ let j0=-1; for(let j=0;j<=M.ny;j++){ const b=j<M.ny&&a(i,j)!==a(i-1,j); if(b&&j0<0) j0=j; if(!b&&j0>=0){ S.push([X(i),Y(j0),X(i),Y(j)]); j0=-1; } } } return S; }
  /* distribución automática: elige de a uno el lugar que más zona nueva cubre y después afina */
  function distribuir({zonas,modelo:mk,banda,umbral,objetivo,usuarios,W0,o,max=60}){
    const W=caja(W0), m=modelo(mk), A=suma(zonas,z=>z.w*z.h), pas=Math.max(600,Math.sqrt(A/700)), T=[], C=[]; const gr=(z,p,f)=>{ const nx=Math.max(1,Math.round(z.w/p)), ny=Math.max(1,Math.round(z.h/p)); for(let i=0;i<nx;i++) for(let j=0;j<ny;j++) f(z.x+(i+.5)*z.w/nx,z.y+(j+.5)*z.h/ny); };
    zonas.forEach(z=>gr(z,pas,(x,y)=>T.push([x,y]))); const pc=Math.max(1200,Math.sqrt(A/260)); zonas.forEach(z=>gr(z,pc,(x,y)=>C.push({x,y,h:o.h||2.7,rot:0}))); if(!T.length||!C.length) return {aps:[],cob:0};
    const Mx=C.map(c=>{ const r=new Float32Array(T.length); T.forEach((t,i)=>r[i]=rssi(c,m,t[0],t[1],banda,W,o)); return r; }); const mej=new Float32Array(T.length).fill(-120), el=[]; const nota=(r,base)=>{ let s=0; for(let i=0;i<T.length;i++){ const v=Math.max(r[i],base[i]); s+=(v>=umbral?1:0)+Math.max(0,Math.min(1,(v+90)/40))*.06; } return s; }; const cub=b=>{ let k=0; for(const x of b) if(x>=umbral) k++; return k/T.length; };
    const min=Math.max(1,Math.ceil((usuarios||0)/(m.us||40))); while(el.length<max){ if(cub(mej)>=objetivo&&el.length>=min) break; let best=-1,bs=nota(mej,mej)+1e-6; Mx.forEach((r,i)=>{ if(el.includes(i)) return; const s=nota(r,mej); if(s>bs){ bs=s; best=i; } }); if(best<0) break; const a=cub(mej); el.push(best); Mx[best].forEach((v,i)=>{ if(v>mej[i]) mej[i]=v; }); if(cub(mej)-a<.004&&el.length>min){ if(cub(mej)<objetivo&&cub(mej)>a) continue; el.pop(); break; } }
    for(let v=0;v<2;v++) el.forEach((c,k)=>{ const base=new Float32Array(T.length).fill(-120); el.forEach((d,j)=>{ if(j!==k) Mx[d].forEach((x,i)=>{ if(x>base[i]) base[i]=x; }); }); let b=c,s=nota(Mx[c],base); Mx.forEach((r,i)=>{ if(el.includes(i)) return; const q=nota(r,base); if(q>s+1e-6){ s=q; b=i; } }); el[k]=b; }); const fin=new Float32Array(T.length).fill(-120); el.forEach(d=>Mx[d].forEach((x,i)=>{ if(x>fin[i]) fin[i]=x; }));
    return {aps:el.map(i=>({...C[i]})),cob:cub(fin)}; }
  function canales(aps,W0,o){ const W=caja(W0); ['2.4','5','6'].forEach(b=>{ const con=[]; aps.filter(a=>modelo(a.modelo).b[b]).forEach(a=>{ const cs=BANDAS[b].can; let me=cs[0],mv=1e9; cs.forEach(c=>{ const v=suma(con.filter(x=>x.can[b]===c),x=>Math.pow(10,(rssi(x,modelo(x.modelo),a.x,a.y,b,W,o)+100)/10)); if(v<mv){ mv=v; me=c; } }); a.can={...(a.can||{}),[b]:me}; con.push(a); }); }); }
  /* enlace entre dos antenas: distancia, señal recibida y primera zona de Fresnel */
  function enlace(a,c,km,b='5'){ const ma=modelo(a.modelo), mc=modelo(c.modelo), d=km>0?km:Math.hypot(a.x-c.x,a.y-c.y)/1e6, ang=Math.atan2(c.y-a.y,c.x-a.x)*180/Math.PI; if(!ma.b[b]||!mc.b[b]) return null; const pl=20*Math.log10(BANDAS[b].f)+20*Math.log10(Math.max(d,.001))+32.44, ga=km>0?ma.b[b][0]+ma.b[b][1]:gan(ma,b,ang-(a.rot||0)), gc=(km>0?mc.b[b][0]+mc.b[b][1]:gan(mc,b,ang+180-(c.rot||0)))-mc.b[b][0]; const s=ga+gc-pl; return {d,s,az:(ang+450)%360,fr:8.656*Math.sqrt(d/(BANDAS[b].f/1000)),ok:s>=-65&&s<=-25,des:km>0?0:Math.max(ma.b[b][0]+ma.b[b][1]-ga,mc.b[b][1]-gc)}; }
  return {BANDAS,MAT,MOD,COL,modelo,lista,perd,rssi,mapa,imagen,contorno,distribuir,canales,enlace,caja};
})();
