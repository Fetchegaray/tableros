"use strict";
/* =====================================================================
   REEMPLAZAR — cambia un componente ya colocado por otro, igual en todos
   los menús: botón «Reemplazar» en los datos, o la tecla X.
   Cada módulo dice qué hay elegido y por qué se puede cambiar (reem()):
   {t: título, n: elegidos, ig: cuántos iguales hay sin elegir, renum: si
   puede cambiar la designación, grupos:[{t, ops:[{id,n,svg,act}]}],
   hacer(id,{todos,renum}) → aviso}. Conserva id, designación, texto,
   lugar, giro y todo lo que lo nombra; por eso las dependencias siguen.
   ===================================================================== */
const Reemplazar=(()=>{
  const PROV={func:()=>S.view.module==='sch'?esquema():S.view.module==='int'?Interior.reem():mimico(),dist:()=>Dist.reem(),plano:()=>Plano.reem(),red:()=>Plano.reem(),rack:()=>Rack.reem()};
  const una=(k,o)=>o.filter(x=>x!=null).length?{t:k,ops:o.filter(x=>x!=null)}:null;
  /* parámetros que los dos comparten y que el nuevo admite */
  function comparte(viejo,base,pd){ const p=deep(base); Object.keys(p).forEach(k=>{ if(viejo[k]==null) return; const q=pd.find(x=>x.k===k); if(!q) return; if(q.o){ const l=q.o.map(z=>Array.isArray(z)?z[0]:z), v=l.find(z=>String(z)===String(viejo[k])); if(v!==undefined) p[k]=v; else if(!isNaN(+viejo[k])&&l.every(z=>!isNaN(+z))) p[k]=l.find(z=>+z>=+viejo[k])??l[l.length-1]; } else p[k]=viejo[k]; }); return p; }

  /* ---------- frente del tablero funcional ---------- */
  function mimico(){
    const E=selEls().filter(e=>e.type==='comp'&&LIB[e.kind]); if(!E.length) return null; const a=E[0], d=LIB[a.kind], cut=call(d.cut,{p:d.params}), igual=e=>e.type==='comp'&&e.kind===a.kind&&e.color===a.color;
    const op=(k,c)=>({id:k+'|'+(c||''),n:LIB[k].name.replace(/ 22 mm$/,'')+(c?' '+COLOR_NAME[c].toLowerCase():''),svg:thumbSVG(k,'layout',c?{_color:c}:null),act:E.every(e=>e.kind===k&&(!c||e.color===c))}), de=k=>LIB[k].variants||null;
    const G=[]; if(d.colors) G.push(una('El mismo, de otro color',d.colors.map(c=>op(a.kind,c)))); const resto=Object.values(LIB).filter(x=>x.key!==a.kind), mis=resto.filter(x=>sameCut(call(x.cut,{p:x.params}),cut)); const ops=x=>de(x.key)?de(x.key).map(c=>op(x.key,c)):[op(x.key,x.colors&&x.colors.includes(a.color)?a.color:null)];
    G.push(una('Entran en el mismo calado, sin perforar de nuevo',mis.flatMap(ops))); CATS.forEach(([c,n1])=>G.push(una(n1+' · cambia el calado',resto.filter(x=>x.cat===c&&!mis.includes(x)).flatMap(ops))));
    return {t:(a.tag?a.tag+' · ':'')+d.name,n:E.length,ig:S.elements.filter(e=>igual(e)&&!E.includes(e)).length,renum:true,grupos:G,hacer(id,o){ const [k,c]=id.split('|'), L=o.todos?S.elements.filter(e=>igual(e)||E.includes(e)):E; let otro=0; const nuevo=LIB[k];
      L.forEach(e=>{ const od=LIB[e.kind], ant=e.kind; if(ant!==k){ e.p=comparte(e.p,nuevo.params,nuevo.pdefs); e.kind=k; e.name=nuevo.name; } if(c) e.color=c; else if(!nuevo.colors) e.color=null; else if(!nuevo.colors.includes(e.color)) e.color=nuevo.color||nuevo.colors[0]; if(o.renum&&od.prefix!==nuevo.prefix) e.tag=nextTag(nuevo.prefix);
        if(k.startsWith('hmi_')) SS().items.forEach(i=>{ if(i.t==='phmi'&&i.tag===e.tag) i.p.ref=k.slice(4); });
        /* el color también está en el símbolo del esquema que lo representa */
        if(e.tag) SS().items.forEach(i=>{ const s=SYM[i.t]; if(i.tag===e.tag&&s&&s.mim&&s.colors&&s.colors.includes(e.color)&&LIB[s.mim(i).kind].cat===nuevo.cat&&i.color!==e.color){ i.color=e.color; otro++; } }); });
      commit(); render(); renderProps(); const mal=computeDRC().filter(x=>x.lvl==='err'&&x.ids.some(i=>L.some(e=>e.id===i))).length; return (otro?'También cambió el color en el esquema. ':'')+(mal?'Ahora se superpone con algo: mirá la Verificación.':''); }}; }

  /* ---------- esquema de comando ---------- */
  function esquema(){
    const E=[...ssel].map(sgetI).filter(i=>i&&SYM[i.t]&&i.t!=='txt'); if(!E.length) return null; const a=E[0], d=SYM[a.t]; if(Plc.es(a.t)) return Plc.eq(a)?Plc.reem(a.tag,Plc.eq(a)):null; const igual=i=>i.t===a.t, np=d.pins.length;
    const op=x=>({id:x.key,n:x.name,svg:schThumb(x.key),act:E.every(i=>i.t===x.key)}), L=Object.values(SYM).filter(x=>x.key!=='txt'&&x.cat!=='plc'&&x.pins.length), G=SCH_CATS.slice().sort((p,q)=>(q[0]===d.cat)-(p[0]===d.cat)).map(([c,n1])=>una(n1,L.filter(x=>x.cat===c&&x.pins.length===np).map(op))); if(d.colors) G.unshift(una('El mismo, de otro color en el frente',d.colors.map(c=>({id:'c|'+c,n:COLOR_NAME[c],svg:`<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="7" fill="${COLORS[c]}" stroke="#555" stroke-width=".6"/></svg>`,act:E.every(i=>i.color===c)})))); G.push(una('Con otra cantidad de bornes',L.filter(x=>x.pins.length!==np).map(op)));
    return {t:(a.tag?a.tag+' · ':'')+d.name,n:E.length,ig:SS().items.filter(i=>igual(i)&&!E.includes(i)).length,renum:true,grupos:G,hacer(id,o){ const X=o.todos?SS().items.filter(i=>igual(i)||E.includes(i)):E, col=id.startsWith('c|')?id.slice(2):null; let suelto=0, frente=0;
      const enFrente=(i,f)=>{ if(i.tag) S.elements.forEach(e=>{ if(e.type==='comp'&&e.tag===i.tag) f(e); }); };
      X.forEach(i=>{ const od=SYM[i.t]; if(col){ if(od.colors&&od.colors.includes(col)){ i.color=col; if(od.mim) enFrente(i,e=>{ if(e.kind===od.mim(i).kind&&(LIB[e.kind].colors||[]).includes(col)&&e.color!==col){ e.color=col; frente++; } }); } return; }
        const nd=SYM[id]; if(i.t===id) return; const viejos=pinsW(i), km=od.mim&&od.mim(i).kind; const prop=JSON.stringify(i.terms)!==JSON.stringify(od.terms); i.t=id; i.p=comparte(i.p||{},nd.params,nd.pdefs.map(q=>({k:q.k,o:q.o})));
        if(!prop||(i.terms||[]).length!==nd.terms.length) i.terms=[...nd.terms]; i.color=nd.colors?(nd.colors.includes(i.color)?i.color:nd.color):null; i.front=od.mim?i.front!==false&&!!nd.mim:!!nd.mim&&(!i.loc||i.loc==='puerta'); if(o.renum&&od.prefix!==nd.prefix) i.tag=schNextTag(nd.prefix);
        /* los cables siguen a su borne: si el borne nuevo está en otro punto, se alargan hasta ahí */
        const nv=pinsW(i), us=new Set(), par=viejos.map(()=>null); if(nv.length===1&&!nd.pins[0][0]&&!nd.pins[0][1]) par.fill(0); else viejos.map((q,j)=>nv.map((r,k)=>[Math.hypot(q[0]-r[0],q[1]-r[1]),j,k])).flat().sort((x,y)=>x[0]-y[0]||y[2]-x[2]).forEach(([,j,k])=>{ if(par[j]==null&&!us.has(k)){ par[j]=k; us.add(k); } });
        viejos.forEach((q,j)=>{ const toca=w=>[0,w.pts.length-1].filter(z=>peq(w.pts[z],q)); const ws=SS().wires.filter(w=>toca(w).length); if(par[j]==null){ if(ws.length) suelto++; return; } const r=nv[par[j]]; if(peq(q,r)) return; ws.forEach(w=>toca(w).slice(0,1).forEach(z=>{ const tr=route(q,r,Math.abs(q[0]-r[0])>=Math.abs(q[1]-r[1])); if(z) w.pts.push(...tr); else w.pts.unshift(...tr.reverse()); cleanWire(w); })); });
        /* si en el frente está el componente que le correspondía, cambia con él */
        if(km&&nd.mim){ const nk=nd.mim(i).kind; if(nk!==km) enFrente(i,e=>{ if(e.kind!==km) return; const N=LIB[nk]; e.p=comparte(e.p,N.params,N.pdefs); e.kind=nk; e.name=N.name; if(N.colors){ if(!N.colors.includes(e.color)) e.color=N.color||N.colors[0]; } else e.color=null; frente++; }); }
        if(S.int&&(od.key==='coil'||nd.key==='coil'||nd.key==='valve')) delete S.int.bob[i.tag||'·'+i.id]; });
      commit(); render(); schProps(); const ad=S.int&&S.int.items.length&&!col; return (frente?'También cambió en el frente. ':'')+(suelto?`Quedaron ${suelto} borne(s) con el cable suelto: el símbolo nuevo tiene menos bornes. `:'')+(ad&&Interior.control().some(x=>/falta en el interior|equipo de afuera|el esquema usa/.test(x.msg))?'Mirá la Verificación del Interior.':''); }}; }

  /* ---------- ventana ---------- */
  function abrir(){
    if(App.solo){ toast('Tu rol es de solo lectura'); return; } const f=PROV[App.modo], r=f&&App.P?f():null; if(!r){ toast('Elegí primero lo que querés reemplazar'); return; }
    const G=r.grupos.filter(Boolean); openModal('Reemplazar '+(r.n>1?`${r.n} elegidos`:r.t),`<p class="hint" style="margin-top:0">Tocá el nuevo. Conserva la designación, el texto, el lugar y las conexiones.</p><div class="search" style="margin:0 0 6px"><input type="text" id="reQ" placeholder="Buscar" style="padding-left:9px" autocomplete="off"></div>${r.ig?`<label class="chk"><input type="checkbox" id="reT"> Cambiar también los otros ${r.ig} iguales</label>`:''}${r.renum?'<label class="chk"><input type="checkbox" id="reR"> Darle la designación que sigue según el tipo nuevo</label>':''}<div id="reL">${G.map((g,i)=>`<div data-rg="${i}"><div class="mtitle">${esc(g.t)}</div><div class="lgrid reg">${g.ops.map(o=>`<button type="button" class="libitem std${o.act?' active':''}" data-ro="${esc(o.id)}" data-rb="${esc((o.n+' '+g.t).toLowerCase())}"${o.act?' disabled':''}>${o.svg||''}<span>${esc(o.n)}</span></button>`).join('')}</div></div>`).join('')}</div>`,[{label:'Cancelar'}]);
    const M=$('#modal-body'); $('.modal').classList.add('ancho'); const cierra=()=>{ const f=document.activeElement; if(f&&f.blur) f.blur(); closeModal(); $('.modal').classList.remove('ancho'); };
    const usar=b=>{ const o={todos:!!($('#reT')||{}).checked,renum:!!($('#reR')||{}).checked}; cierra(); const av=r.hacer(b.dataset.ro,o); if(av===false) return; toast(`Reemplazado. ${av||''}`.trim()+' Ctrl+Z vuelve atrás.',av?7000:2600); };
    $('#reL').onclick=e=>{ const b=e.target.closest('[data-ro]'); if(b&&!b.disabled) usar(b); };
    const nq=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(), q=$('#reQ'); q.oninput=()=>{ const v=nq(q.value.trim()).split(/\s+/); M.querySelectorAll('[data-ro]').forEach(b=>b.hidden=!v.every(x=>nq(b.dataset.rb).includes(x))); M.querySelectorAll('[data-rg]').forEach(g=>g.hidden=!g.querySelector('[data-ro]:not([hidden])')); };
    q.onkeydown=e=>{ if(e.key==='Enter'){ const b=M.querySelector('[data-ro]:not([hidden]):not(:disabled)'); if(b&&q.value.trim()) usar(b); } if(e.key==='Escape'){ e.stopPropagation(); cierra(); } }; setTimeout(()=>q.focus(),30); }
  document.addEventListener('click',e=>{ if(e.target.closest&&e.target.closest('[data-reem]')) abrir(); });
  const tecla=e=>{ if(e.key.toLowerCase()!=='x'||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test((e.target&&e.target.tagName)||'')||!PROV[App.modo]||!App.P||$('#modal-bg').classList.contains('show')||!$('#login').hidden) return; if(PROV[App.modo]()){ e.preventDefault(); abrir(); } };
  document.addEventListener('keydown',tecla);
  return {abrir,una,comparte,boton:'<button class="btn sm" data-reem style="width:100%;justify-content:center;margin:4px 0 8px">⇄ Reemplazar… <small style="color:var(--ink3)">X</small></button>'};
})();
