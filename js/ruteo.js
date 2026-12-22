"use strict";
/* =====================================================================
   RUTEO — recorrido ordenado de los patch cords del rack.
   Cada cable sale del puerto hacia el canal que hay entre equipos, corre por
   un carril propio y, si tiene que saltear equipos, sube o baja por un
   lateral. El orden de los carriles se elige para que haya la menor cantidad
   de cruces. Es solo geometría: no cambia ninguna conexión.
   ===================================================================== */
const Ruteo=(()=>{
  const PASO=3.6, LIBRES=new Set(['org','cie1','cie2']);          // lo que no tiene puertos y deja pasar cables por delante
  let memoK='', memo=null;
  /* orden de menor cruce. costo(a,b) = cruces si a va antes que b */
  function ordenar(S,costo){
    const N=S.length; if(N<2) return S; const C=S.map((a,i)=>S.map((b,j)=>i===j?0:costo(a,b))); let o=S.map((_,i)=>i); const pun=o.map(i=>o.reduce((s,j)=>s+C[i][j]-C[j][i],0));
    o.sort((a,b)=>pun[a]-pun[b]||S[a].x1-S[b].x1);
    for(let v=0,m=true;v<8&&m;v++){ m=false; for(let p=0;p<N;p++){ const e=o[p]; let mej=0, don=p, ac=0; for(let q=p-1;q>=0;q--){ ac+=C[e][o[q]]-C[o[q]][e]; if(ac<mej){ mej=ac; don=q; } } ac=0; for(let q=p+1;q<N;q++){ ac+=C[o[q]][e]-C[e][o[q]]; if(ac<mej){ mej=ac; don=q; } } if(don!==p){ o.splice(p,1); o.splice(don,0,e); m=true; } } }
    return o.map(i=>S[i]);
  }
  /* reparte en carriles respetando el orden: dos tramos que no se tocan comparten carril */
  function carriles(S){ let max=0; S.forEach((s,k)=>{ let l=0; for(let j=0;j<k;j++){ const q=S[j]; if(q.x1<s.x2+5&&s.x1<q.x2+5) l=Math.max(l,q.l+1); } s.l=l; max=Math.max(max,l+1); }); return max; }
  function calc(DD,K,separar){
    const key=JSON.stringify([separar,DD.cfg.U,DD.items.map(i=>[i.id,i.k,i.u,i.p.u,i.p.pt]),DD.con.map(c=>[c.id,c.a,c.b])]); if(key===memoK) return memo;
    const {U,AN,alto,posP,yDe,puertos}=K, piso=DD.cfg.U*U+60, F=DD.items.filter(i=>!LIBRES.has(i.k)).map(i=>({i,y0:yDe(i,DD),y1:yDe(i,DD)+alto(i)*U})).sort((a,b)=>a.y0-b.y0), ix=new Map(F.map((f,k)=>[f.i.id,k])), N=F.length;
    const pos=new Map(), info=(f,p)=>{ const id=f.i.id+'|'+p; if(pos.has(id)) return pos.get(id); if(!f.ps) f.ps=puertos(f.i).map(q=>posP(f.i,q)); const [x,y]=posP(f.i,p); let paso=17, ar=false, ab=false; f.ps.forEach(([a,b])=>{ const dx=Math.abs(a-x), dy=b-y; if(Math.abs(dy)<4&&dx>.5) paso=Math.min(paso,dx); if(dx<5&&dy>4) ab=true; if(dx<5&&dy<-4) ar=true; }); const r={x,y:y+f.y0,paso,ar,ab}; pos.set(id,r); return r; };
    /* salida hacia arriba (s=-1) o abajo (s=1). Si hay otro puerto en el camino, pasa por el hueco entre columnas */
    const sale=(f,p,s)=>{ const q=info(f,p), tapa=s>0?q.ab:q.ar; return {x:q.x,y:q.y,jx:tapa?q.x+q.paso/2+(s>0?.7:-.7):q.x}; };
    const canal=Array.from({length:N+1},()=>[]), lados={i:[],d:[]}, R_=[];
    DD.con.forEach(c=>{ let a=c.a,b=c.b; if(!ix.has(a.i)||!ix.has(b.i)) return; if(ix.get(a.i)>ix.get(b.i)) [a,b]=[b,a]; const ia=ix.get(a.i), ib=ix.get(b.i), A=sale(F[ia],a.p,1), B=sale(F[ib],b.p,ia===ib?1:-1), r={id:c.id,A,B}; R_.push(r);
      if(ib-ia<2){ r.dir={x1:Math.min(A.jx,B.jx),x2:Math.max(A.jx,B.jx),arr:ia===ib?[A.jx,B.jx]:[A.jx],aba:ia===ib?[]:[B.jx]}; canal[ia+1].push(r.dir); }
      else { r.lado=(A.x+B.x)/2<AN/2?'i':'d'; const t=x=>r.lado==='i'?{x1:-1e3,x2:x}:{x1:x,x2:1e3}; r.sa={...t(A.jx),arr:[A.jx],aba:[]}; r.sb={...t(B.jx),arr:[],aba:[B.jx]}; canal[ia+1].push(r.sa); canal[ib].push(r.sb); lados[r.lado].push(r); } });
    const den=(x,s)=>x>s.x1+.5&&x<s.x2-.5, cruza=(u,l)=>{ let k=0; l.arr.forEach(x=>{ if(den(x,u)) k++; }); u.aba.forEach(x=>{ if(den(x,l)) k++; l.arr.forEach(y=>{ if(Math.abs(x-y)<3) k+=2; }); }); return k; };
    const extra=[0], oy=[]; let tot=0;
    canal.forEach((S,k)=>{ const y1=k?F[k-1].y1:60, y2=k<N?F[k].y0:piso, hueco=y2-y1, o=ordenar(S,cruza), m=carriles(o), pide=m?(m-1)*PASO+16:0; if(k) extra[k]=separar&&m?Math.max(0,pide-hueco):0; const antes=tot; tot+=extra[k]||0; if(k<N) oy[k]=tot;
      const alt=hueco+(extra[k]||0); let p=PASO, y0; if(alt>=pide) y0=y1+antes+(m?Math.min(22,(alt-(m-1)*PASO)/2):0); else { const b=Math.max(12,alt-6); p=m>1?Math.min(PASO,b/(m-1)):0; y0=y1+antes+alt/2-p*(m-1)/2; } o.forEach(s=>{ s.y=y0+s.l*p; }); });
    /* laterales: el carril de adentro es el más cercano a los equipos */
    const ancho={i:0,d:0}; ['i','d'].forEach(w=>{ const S=lados[w].map(r=>({r,x1:Math.min(r.sa.y,r.sb.y),x2:Math.max(r.sa.y,r.sb.y)})), o=ordenar(S,(a,b)=>(den(b.x1,a)?1:0)+(den(b.x2,a)?1:0)), m=carriles(o), p=separar?PASO:Math.min(PASO,17/Math.max(1,m-1)); o.forEach(s=>{ s.r.vx=w==='i'?-25-s.l*p:AN+13+s.l*p; }); ancho[w]=m?(m-1)*p+(w==='i'?33:21):0; });
    const desp=y=>{ let d=0; for(let k=0;k<N;k++){ if(F[k].y0<=y+.01) d=oy[k]; else break; } return d; }, inv=Y=>{ for(let k=N-1;k>=0;k--) if(Y>=F[k].y0+oy[k]) return Math.min(Y-oy[k],k<N-1?F[k+1].y0-.02:piso); return Y; };
    const rutas=new Map(); R_.forEach(r=>{ const {A,B}=r, a=A.y+desp(A.y), b=B.y+desp(B.y), P=[[A.x,a]]; if(A.jx!==A.x) P.push([A.jx,a]); if(r.dir) P.push([A.jx,r.dir.y],[B.jx,r.dir.y]); else P.push([A.jx,r.sa.y],[r.vx,r.sa.y],[r.vx,r.sb.y],[B.jx,r.sb.y]); if(B.jx!==B.x) P.push([B.jx,b]); P.push([B.x,b]); rutas.set(r.id,P.filter((q,i)=>!i||Math.abs(q[0]-P[i-1][0])+Math.abs(q[1]-P[i-1][1])>.05)); });
    memoK=key; return memo={rutas,desp,inv,total:tot,ml:Math.max(46,ancho.i+8),mr:Math.max(46,ancho.d+8)};
  }
  /* esquinas redondeadas */
  function trazo(P,r=4){ let d=`M${n(P[0][0])},${n(P[0][1])}`; for(let i=1;i<P.length-1;i++){ const [a,b,c]=[P[i-1],P[i],P[i+1]], l1=Math.hypot(b[0]-a[0],b[1]-a[1]), l2=Math.hypot(c[0]-b[0],c[1]-b[1]), q=Math.min(r,l1/2,l2/2); d+=` L${n(b[0]-(b[0]-a[0])/l1*q)},${n(b[1]-(b[1]-a[1])/l1*q)} Q${n(b[0])},${n(b[1])} ${n(b[0]+(c[0]-b[0])/l2*q)},${n(b[1]+(c[1]-b[1])/l2*q)}`; } const u=P[P.length-1]; return d+` L${n(u[0])},${n(u[1])}`; }
  /* cantidad de cruces entre recorridos: la usan las pruebas */
  function cruces(rutas){ const T=[]; [...rutas].forEach(([id,P])=>{ for(let i=1;i<P.length;i++) T.push([id,P[i-1],P[i]]); }); let k=0; const V=T.filter(t=>Math.abs(t[1][0]-t[2][0])<.01), H=T.filter(t=>Math.abs(t[1][1]-t[2][1])<.01); V.forEach(v=>H.forEach(h=>{ if(v[0]===h[0]) return; const x=v[1][0], y=h[1][1]; if(x>Math.min(h[1][0],h[2][0])+.2&&x<Math.max(h[1][0],h[2][0])-.2&&y>Math.min(v[1][1],v[2][1])+.2&&y<Math.max(v[1][1],v[2][1])-.2) k++; })); return k; }
  return {calc,trazo,cruces,PASO};
})();
