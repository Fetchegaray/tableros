"use strict";
/* =====================================================================
   APP — proyecto abierto, documentos, modos y guardado.
   Un proyecto (obra o buque) tiene varios documentos: tableros funcionales
   (func), de distribución (dist), planos (plano) y racks (rack), que se
   relacionan entre sí por su id.
   ===================================================================== */
const APP_VERSION='1.5.0';
const uuid=()=>crypto.randomUUID?crypto.randomUUID():([1e7]+-1e3+-4e3+-8e3+-1e11).replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
const idc=p=>p+Array.from(crypto.getRandomValues(new Uint8Array(5)),b=>(b%36).toString(36)).join('')+Date.now().toString(36).slice(-3);
const TIPOS={
  func:{n:'Tablero funcional',c:'Funcional',pre:'TF',d:'Frente con pulsadores, ojos de buey e instrumentos, esquema de comando, interior del gabinete, perforaciones y láser.'},
  dist:{n:'Tablero de distribución',c:'Distribución',pre:'TD',d:'Térmicas, disyuntores, protectores, timers y borneras en caja de embutir o aplicar. Calcula y arma el unifilar.'},
  plano:{n:'Plano de planta',c:'Planta',pre:'PL',d:'La planta, desde un DXF o dibujando ambientes. La misma sirve para la instalación eléctrica y para datos y red.'},
  rack:{n:'Detalle de rack',c:'Rack',pre:'RK',d:'Patcheras, switches, servidores y telefonía, con cada conexión descripta y con su color.'}
};
/* los menús. «Plano planta instalación eléctrica» y «Plano datos y red» son dos vistas del mismo documento: comparten la planta */
const MENU={
  func:{tipo:'func',n:'Tablero funcional',d:TIPOS.func.d}, dist:{tipo:'dist',n:'Tablero de distribución',d:TIPOS.dist.d},
  plano:{tipo:'plano',n:'Plano planta instalación eléctrica',d:'Bocas, tomas, llaves y cañerías sobre un DXF o sobre ambientes dibujados. Arma los circuitos y el tablero.'},
  red:{tipo:'plano',n:'Plano datos y red',d:'Tendido de red, puestos, cámaras, teléfonos, antenas y cobertura Wi-Fi, sobre la misma planta de la instalación eléctrica.'},
  rack:{tipo:'rack',n:'Detalles Racks',d:TIPOS.rack.d}
};

/* ---------------- almacén en este equipo (IndexedDB) ---------------- */
const BD=(()=>{ let p=null;
  const abrir=()=>p||(p=new Promise((ok,mal)=>{ const r=indexedDB.open('tableros-sti',1);
    r.onupgradeneeded=()=>{ ['proyectos','fondos','componentes','borradores'].forEach(s=>r.result.createObjectStore(s,{keyPath:'id'})); };
    r.onsuccess=()=>ok(r.result); r.onerror=()=>mal(r.error); }));
  const op=async(s,modo,f)=>{ const d=await abrir(); return new Promise((ok,mal)=>{ const t=d.transaction(s,modo), q=f(t.objectStore(s)); t.oncomplete=()=>ok(q&&q.result); t.onerror=t.onabort=()=>mal(t.error); }); };
  return { leer:(s,id)=>op(s,'readonly',o=>o.get(id)), todos:s=>op(s,'readonly',o=>o.getAll()), poner:(s,v)=>op(s,'readwrite',o=>o.put(v)), sacar:(s,id)=>op(s,'readwrite',o=>o.delete(id)) };
})();
const AlmacenLocal={ remoto:false, nombre:'en este equipo',
  async listar(pap){ return (await BD.todos('proyectos')).filter(p=>!!p.borrado===!!pap).map(p=>({id:p.id,nombre:p.nombre,cliente:p.cliente,resumen:p.resumen,rev:p.rev,actualizado:p.actualizado,borrado:p.borrado})).sort((a,b)=>String(b.actualizado).localeCompare(a.actualizado)); },
  async leer(id){ const p=await BD.leer('proyectos',id); if(!p) throw new Error('El proyecto no está en este equipo.'); return p; },
  async guardar(p,rev){ await BD.poner('proyectos',{...p,rev:(rev||0)+1,actualizado:new Date().toISOString()}); return {ok:true,rev:(rev||0)+1}; },
  async borrar(id){ const p=await BD.leer('proyectos',id); if(!p)return; if(p.borrado) return BD.sacar('proyectos',id); return BD.poner('proyectos',{...p,borrado:new Date().toISOString()}); },
  async recuperar(id){ const p=await BD.leer('proyectos',id); delete p.borrado; return BD.poner('proyectos',p); },
  async fondoGuardar(proy,id,datos){ return BD.poner('fondos',{id,proy,datos}); },
  async fondoLeer(id){ const f=await BD.leer('fondos',id); return f&&f.datos; },
  componentes:()=>BD.todos('componentes'), componenteGuardar:c=>BD.poner('componentes',c), componenteBorrar:id=>BD.sacar('componentes',id)
};

const App={
  modo:'inicio', P:null, rev:0, docId:null, ultimo:{}, almacen:AlmacenLocal, solo:false, propios:[], fondos:new Map(),
  _sello:'', _t:null, _guardando:null, _func:null,

  /* ---- documentos ---- */
  docs(t){ return this.P?this.P.docs.filter(d=>!t||d.tipo===t):[]; },
  doc(id){ return this.P&&this.P.docs.find(d=>d.id===(id||this.docId)); },
  /* módulos habilitados para el usuario (los define la empresa, dentro de lo que habilitó el superadministrador). Sin sesión, todos */
  mod(k){ const e=Sesion.emp; return !e||!Array.isArray(e.mods)||e.mods.includes(k); },
  tipoOk(t){ return Object.entries(MENU).some(([k,m])=>m.tipo===t&&this.mod(k)); },
  menus(){ return Object.entries(MENU).filter(([k])=>this.mod(k)); },
  sinMod(n){ toast(`«${n}» no está habilitado para tu usuario. Consultá con el administrador de tu empresa.`,5000); },
  /* en un proyecto nuevo (copia o archivo) quedan solo los documentos de los módulos habilitados */
  soloMios(){ const n=this.P.docs.length; this.P.docs.filter(d=>!this.tipoOk(d.tipo)).forEach(d=>this.borrarDoc(d.id)); return n-this.P.docs.length; },
  nombreDoc(id){ const d=this.doc(id); return d?d.nombre:'—'; },
  proyNuevo(nombre,cliente,norma){ return {v:1,id:uuid(),nombre:nombre||'Proyecto sin nombre',cliente:cliente||'',norma:norma||'terrestre',
    rotulo:{plano:'E-001',rev:'0',fecha:new Date().toISOString().slice(0,10),autor:(this.ctx&&this.ctx.full_name)||'',empresa:'',notas:''},docs:[]}; },
  datosNuevos(tipo){
    if(tipo==='func'){ const s=defaultState(); s.sch=schDefault(); s.project.name=this.P.nombre; s.project.client=this.P.cliente; s.project.author=this.P.rotulo.autor; s.project.company=this.P.rotulo.empresa; s.project.drawing=this.P.rotulo.plano; return s; }
    return ({dist:()=>Dist.nuevo(this.P.norma),plano:()=>Plano.nuevo(),rack:()=>Rack.nuevo()})[tipo]();
  },
  nuevoDoc(tipo,nombre,datos,extra){ const k=this.docs(tipo).length+1; const d={id:idc('d'),tipo,nombre:nombre||`${TIPOS[tipo].pre}${k}`,datos:datos||this.datosNuevos(tipo),...(extra||{})}; this.P.docs.push(d); this.cambio(); return d; },
  borrarDoc(id){ this.P.docs=this.P.docs.filter(d=>d.id!==id); this.P.docs.forEach(d=>{ if(d.tipo==='dist') Dist.soltarDoc(d,id); if(d.tipo==='plano') Plano.soltarDoc(d,id); if(d.tipo==='rack') Rack.soltarDoc(d,id); });
    if(this.docId===id) this.docId=null; Object.keys(this.ultimo).forEach(k=>{ if(this.ultimo[k]===id) delete this.ultimo[k]; }); this.cambio(); },

  /* ---- navegación entre modos ---- */
  ir(modo,docId){
    if(modo==='ayuda'){ Ayuda.abrir(); return; }
    if(MENU[modo]&&this.P&&!this.mod(modo)){ const o=this.menus().find(([,m])=>m.tipo===MENU[modo].tipo); if(!o){ this.sinMod(MENU[modo].n); return; } modo=o[0]; }
    if(this.modo==='func'&&typeof popup!=='undefined'&&popup&&!popup.closed&&modo!=='func') reattachStage();
    if(MENU[modo]){
      if(!this.P){ modo='inicio'; }
      else { const t=MENU[modo].tipo, pide=docId||this.ultimo[t], d=this.docs(t).find(x=>x.id===pide)||this.docs(t)[0];
        if(!d){ Inicio.crearDoc(modo); return; }
        this.docId=d.id; this.ultimo[t]=d.id; }
    }
    if(modo==='proyecto'&&!this.P) modo='inicio';
    this.modo=modo;
    $$('body>.modo').forEach(m=>{ m.hidden=m.id!=='m-'+(modo==='red'?'plano':modo); m.classList.remove('lat-i','lat-d'); });
    this.pintarBarra();
    if(modo==='func') this.abrirFunc();
    else if(modo==='dist') Dist.abrir(this.doc()); else if(modo==='plano'||modo==='red') Plano.abrir(this.doc(),modo==='red'?'red':'elec'); else if(modo==='rack') Rack.abrir(this.doc());
    else if(modo==='inicio') Inicio.pintar(); else if(modo==='proyecto') Inicio.pintarProyecto(); else if(modo==='cuenta') Cuenta.pintar();
    if(typeof V3D!=='undefined'&&V3D.cont&&V3D.cont.closest('.modo').hidden) V3D.parar();
  },
  pintarBarra(){
    const enP=!!this.P, tipo=MENU[this.modo]; $('#modos').hidden=!enP; $('#btnGuardar').hidden=!enP||this.solo;
    $$('#modos button').forEach(b=>{ b.classList.toggle('on',b.dataset.modo===this.modo); if(MENU[b.dataset.modo]) b.hidden=!this.mod(b.dataset.modo); });
    const s=$('#docSel'); s.hidden=!enP||!tipo; $('#docMas').hidden=s.hidden||this.solo;
    if(!s.hidden) s.innerHTML=this.docs(tipo.tipo).map(d=>`<option value="${esc(d.id)}"${d.id===this.docId?' selected':''}>${esc(d.nombre)}</option>`).join('');
    document.title=(enP?this.P.nombre+' · ':'')+'Stab';
  },

  /* ---- modo funcional: el estado S de la V6 es el contenido del documento ---- */
  abrirFunc(){
    const d=this.doc(); if(this._func===d.id&&S===d.datos){ requestAnimationFrame(zoomFit); return; }
    clearTimeout(htimer); htimer=null; this._func=null;
    const st=migrate({S:d.datos})||defaultState(); d.datos=S=st; uid=d.uid||this.maxUid(st)+1; sel.clear(); ssel.clear(); hist=[]; hidx=-1; ghost=null; clipboard=null;
    this._func=d.id; syncControls(); setModule(S.view.module||'mimic'); pushHist(); requestAnimationFrame(zoomFit);
  },
  maxUid(s){ let m=0; const v=x=>{ const r=/^e(\d+)$/.exec(x&&x.id||''); if(r) m=Math.max(m,+r[1]); }; (s.elements||[]).forEach(v); if(s.sch){ (s.sch.items||[]).forEach(v); (s.sch.wires||[]).forEach(v); } if(s.int) (s.int.items||[]).forEach(v); return m; },
  funcCambio(){ if(!this._func||!this.P) return; const d=this.doc(this._func); if(!d) return; d.datos=S; d.uid=uid; this.cambio(); if(this.ver3d) this.ver3d.refrescar(); },

  /* ---- guardado ---- */
  empaquetar(){ const p=this.P; return {id:p.id,nombre:p.nombre,cliente:p.cliente,version:APP_VERSION,datos:p,resumen:p.docs.map(d=>({t:d.tipo,n:d.nombre}))}; },
  sello(){ return JSON.stringify(this.P,(k,v)=>k==='view'?undefined:v); },
  cambio(){ if(!this.P) return; clearTimeout(this._t); if(this.solo){ this.estado('solo lectura',''); return; }
    this.estado('cambios sin guardar','pend'); this._t=setTimeout(()=>this.guardar(),this.almacen.remoto?3500:900); },
  estado(t,c){ const e=$('#estado'); e.textContent=t; e.className=c||''; },
  async guardar(forzar){
    clearTimeout(this._t); if(this._pausa) return false; if(!this.P||this.solo) return true; if(this._guardando){ await this._guardando; }
    const P=this.P, s=this.sello(); if(s===this._sello&&!forzar){ this.estado(this.almacen.remoto?'guardado':'guardado en este equipo','ok'); return true; }
    this.estado('guardando…','pend');
    const f=(async()=>{
      try{
        if(this.almacen.remoto) BD.poner('borradores',{id:P.id,emp:this.almacen.emp,rev:this.rev,datos:JSON.parse(s),fecha:new Date().toISOString()}).catch(()=>{});
        const r=await this.almacen.guardar(this.empaquetar(),this.rev,!!forzar);
        if(r.conflicto){ this.estado('otro usuario guardó cambios','err'); this.conflicto(r); return false; }
        if(this.P!==P) return true;
        this.rev=r.rev; this._sello=s; BD.sacar('borradores',P.id).catch(()=>{});
        if(this.sello()===s) this.estado(this.almacen.remoto?'guardado':'guardado en este equipo','ok'); else this.cambio();
        return true;
      }catch(e){ console.error(e); this.estado('no se pudo guardar: '+Sesion.errTxt(e),'err'); clearTimeout(this._t); this._t=setTimeout(()=>this.guardar(),20000); return false; }
    })();
    this._guardando=f; const r=await f; this._guardando=null; return r;
  },
  conflicto(r){
    if($('#modal-bg').classList.contains('show')) return;
    openModal('Otro usuario guardó este proyecto',`<p>${esc(r.autor||'Alguien de tu empresa')} guardó cambios ${r.actualizado?'el '+new Date(r.actualizado).toLocaleString('es-AR'):''} mientras lo tenías abierto. Nada se pisó todavía.</p>`,[
      {label:'Guardar lo mío como copia',cls:'primary',fn:async()=>{ this.P.id=uuid(); this.P.nombre+=' (copia)'; this.rev=0; if(this.soloMios()) toast('La copia lleva solo los documentos de tus módulos habilitados',6000); await this.copiarFondos(); await this.guardar(true); this.pintarBarra(); }},
      {label:'Abrir la versión del otro',fn:()=>this.abrir(this.P.id)},
      {label:'Reemplazar por la mía',cls:'danger',fn:()=>this.guardar(true)}]);
  },
  async copiarFondos(){ this._fondosPend=[...this.fondos.entries()]; const pend=this._fondosPend; if(!pend.length) return; await this.guardar(true);
    for(const [id,dat] of pend){ if(!JSON.stringify(this.P.docs).includes(id)) continue; const nid=uuid(); this.P.docs.forEach(d=>{ if(d.tipo==='plano'&&d.datos.fondo&&d.datos.fondo.id===id) d.datos.fondo.id=nid; }); this.fondos.set(nid,dat); await this.almacen.fondoGuardar(this.P.id,nid,dat); } },
  async abrir(id){
    if(this.P&&!await this.guardar()&&!confirm('Hay cambios que no se pudieron guardar. ¿Abrir otro proyecto igual?')) return;
    busy(true,'Abriendo…');
    try{ const r=await this.almacen.leer(id); let P=r.datos, rev=r.rev;
      if(this.almacen.remoto){ const b=await BD.leer('borradores',id).catch(()=>null);
        if(b&&b.emp===this.almacen.emp&&b.rev===r.rev&&!this.solo&&confirm(`Quedaron cambios sin subir de este proyecto (${new Date(b.fecha).toLocaleString('es-AR')}). ¿Recuperarlos?`)) P=b.datos; else if(b) BD.sacar('borradores',id).catch(()=>{}); }
      this.poner(P,rev); this.ir('proyecto');
    }catch(e){ console.error(e); alert('No se pudo abrir: '+Sesion.errTxt(e)); } finally{ busy(false); }
  },
  poner(P,rev){ P=this.revisar(P); this.P=P; this.rev=rev||0; this.docId=null; this.ultimo={}; this._func=null; this.fondos=new Map(); this._sello=rev?this.sello():''; this.estado(rev?(this.almacen.remoto?'guardado':'guardado en este equipo'):'',rev?'ok':''); },
  /* un archivo o una base con datos incompletos no tiene que romper la app */
  revisar(P){
    if(!P||typeof P!=='object'||!Array.isArray(P.docs)) throw new Error('El archivo no es un proyecto de Stab.');
    const b=this.proyNuevo(); P={...b,...P,rotulo:{...b.rotulo,...(P.rotulo||{})}}; if(!/^[0-9a-f-]{36}$/i.test(P.id)) P.id=uuid();
    P.docs=P.docs.filter(d=>d&&TIPOS[d.tipo]&&d.datos&&typeof d.datos==='object').map(d=>({...d,id:/^[\w-]{1,40}$/.test(d.id)?d.id:idc('d'),nombre:String(d.nombre||TIPOS[d.tipo].n)}));
    P.docs.forEach(d=>{ if(d.tipo==='func'){ if(d.prof&&!d.datos.gab) d.datos.gab={p:+d.prof}; gabRevisar(d.datos); } else if(d.tipo==='dist') d.datos=Dist.revisar(d.datos); else if(d.tipo==='plano') d.datos=Plano.revisar(d.datos); else if(d.tipo==='rack') d.datos=Rack.revisar(d.datos); });
    return P;
  },
  async crear(nombre,cliente,norma){ if(this.P) await this.guardar(); const P=this.proyNuevo(nombre,cliente,norma); this.poner(P,0); return P; },
  async cerrar(){ if(this.P&&!await this.guardar()&&!confirm('Hay cambios sin guardar. ¿Salir igual?')) return false; this.P=null; this._func=null; this.docId=null; this.estado(''); return true; },
  hayCambios(){ return !!this.P&&!this.solo&&this.sello()!==this._sello; },
  descartar(){ clearTimeout(this._t); const id=this.P&&this.P.id; this.P=null; this._func=null; this.docId=null; this.ultimo={}; this.estado(''); if(id) BD.sacar('borradores',id).catch(()=>{}); },
  /* cierra el proyecto. Si quedó algo sin guardar pregunta; mientras tanto el guardado automático espera */
  async cerrarProyecto(despues){
    if(!this.P) return; if(this._guardando) await this._guardando; const fin=()=>{ this.descartar(); this.ir('inicio'); despues&&despues(); };
    if(!this.hayCambios()){ fin(); return; }
    clearTimeout(this._t); this._pausa=true; const seguir=()=>{ this._pausa=false; }; let resuelto=false;
    openModal('Hay cambios sin guardar',`<p>El proyecto <b>${esc(this.P.nombre)}</b> tiene cambios que todavía no se guardaron. ¿Qué hacemos antes de cerrarlo?</p>`,[
      {label:'Cancelar',fn:()=>{}},
      {label:'Cerrar sin guardar',cls:'danger',fn:()=>{ resuelto=true; seguir(); fin(); }},
      {label:'Guardar y cerrar',cls:'primary',fn:async()=>{ resuelto=true; seguir(); if(await this.guardar()) fin(); else toast('No se pudo guardar: el proyecto sigue abierto',5000); }}]);
    const bg=$('#modal-bg'), mo=new MutationObserver(()=>{ if(bg.classList.contains('show')) return; mo.disconnect(); setTimeout(()=>{ if(!resuelto){ seguir(); this.cambio(); } },0); }); mo.observe(bg,{attributes:true,attributeFilter:['class']});
  },
  async fondo(id){ if(!id) return null; if(!this.fondos.has(id)){ const d=await this.almacen.fondoLeer(id); if(d) this.fondos.set(id,d); } return this.fondos.get(id)||null; },
  async exportarProyecto(){ const f={}; for(const d of this.docs('plano')) if(d.datos.fondo&&d.datos.fondo.id){ const x=await this.fondo(d.datos.fondo.id); if(x) f[d.datos.fondo.id]=x; }
    download(this.archivo(this.P.nombre)+'.tableros.json',JSON.stringify({app:'TABLEROS-STI',version:APP_VERSION,P:this.P,fondos:f}),'application/json'); toast('Proyecto descargado'); },
  archivo(s){ return String(s||'proyecto').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w\-.]+/g,'_').slice(0,80); },
  /* abre .tableros.json (proyecto) o .mimico.json (tablero de la versión de escritorio) */
  async importar(texto){
    const d=JSON.parse(texto);
    if(d.app==='TABLEROS-STI'){ const P=this.revisar(d.P); if(this.P) await this.guardar(); P.id=uuid(); const f=d.fondos||{}; this.poner(P,0); const q=this.soloMios();
      Object.entries(f).forEach(([k,v])=>this.fondos.set(k,v)); if(Object.keys(f).length) await this.copiarFondos(); this.cambio(); this.ir('proyecto'); toast(q?`Proyecto cargado. ${q} documento(s) quedaron afuera: son de módulos que no tenés habilitados.`:'Proyecto cargado',q?7000:undefined); return; }
    const st=migrate(d); if(!st||!Array.isArray(st.elements)) throw new Error('El archivo no es un proyecto de Stab ni un tablero .mimico.json.');
    if(!this.mod('func')){ this.sinMod(MENU.func.n); return; }
    const nom=(st.project&&st.project.name)||'Tablero funcional';
    if(!this.P){ await this.crear(st.project.client||nom,st.project.client||'','naval'); this.P.rotulo={...this.P.rotulo,plano:st.project.drawing||'E-001',rev:st.project.rev||'0',autor:st.project.author||'',empresa:st.project.company||''}; }
    const doc=this.nuevoDoc('func',nom,st,{uid:d.uid||this.maxUid(st)+1}); this.ir('func',doc.id); toast('Tablero cargado: '+nom);
  }
};
