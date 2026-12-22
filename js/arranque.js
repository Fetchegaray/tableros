"use strict";
/* =====================================================================
   ARRANQUE — barra superior, atajos comunes y primera carga.
   ===================================================================== */
initFonts(); S=defaultState(); S.sch=schDefault();
const MODOS={dist:Dist,plano:Plano,red:Plano,rack:Rack};
$('#irInicio').onclick=async()=>{ if(App.modo!=='inicio'&&App.P) await App.guardar(); App.ir('inicio'); };
$('#btnAyuda').onclick=()=>Ayuda.alternar(); $('#btnCuenta').onclick=()=>App.ir('cuenta');
$$('#modos button').forEach(b=>b.onclick=()=>App.ir(b.dataset.modo));
$('#docSel').onchange=e=>App.ir(App.modo,e.target.value); $('#docMas').onclick=()=>Inicio.crearDoc(App.modo); $('#btnGuardar').onclick=()=>App.guardar();
Object.entries(MODOS).filter(([k])=>k!=='red').forEach(([k,M])=>{ $$(`#${k}-tabs button`).forEach(b=>b.onclick=()=>M.verVista(b.dataset.v)); const h=$(`#m-${k}>header`); h.addEventListener('click',e=>{ const x=e.target.closest('[data-exp]'); if(x) M.exportar(x.dataset.exp); const a=e.target.closest('[data-ac]'); if(a) M.hist.ir(a.dataset.ac==='undo'?-1:1); }); });
/* vista 3D del tablero funcional */
(()=>{ const t=document.createElement('button'); t.type='button'; t.innerHTML='<span>3D</span>'; t.title='Vista 3D del tablero'; $('#tabs').appendChild(t); const v=document.createElement('div'); v.id='func-3d'; v.hidden=true; $('#stage-wrap').appendChild(v); const cerrar=()=>{ if(v.hidden) return; v.hidden=true; $('#floatbar').hidden=false; t.classList.remove('on'); V3D.parar(); }; t.onclick=()=>{ if(!v.hidden){ cerrar(); return; } v.hidden=false; $('#floatbar').hidden=true; $$('#tabs button').forEach(b=>b.classList.remove('on')); t.classList.add('on'); V3D.mostrar(v,App.doc()); };
  $$('#tabs button[data-mode],#modules button').forEach(b=>b.addEventListener('click',cerrar)); ['#modos','#docSel','#irInicio','#btnCuenta'].forEach(s=>$(s).addEventListener(s==='#docSel'?'change':'click',cerrar,true)); const m=$('#btn-csv').parentElement, b=document.createElement('button'); b.textContent='DXF del modelo 3D'; b.onclick=()=>V3D.dxf(App.doc(),App.archivo(fileBase())+'_3D'); m.appendChild(b); const o=$('#m-func>header .spacer'); o.insertAdjacentHTML('beforebegin','<button class="btn sm btn-lat" data-lat="i">☰ Biblioteca</button><button class="btn sm btn-lat" data-lat="d">Datos ☰</button>'); })();
document.addEventListener('keydown',e=>{ const c=e.ctrlKey||e.metaKey, k=e.key.toLowerCase(); if(e.key==='F1'){ e.preventDefault(); Ayuda.alternar(); return; } if(c&&k==='s'){ e.preventDefault(); if(App.P) App.guardar(); return; } const M=MODOS[App.modo]; if(!M||$('#modal-bg').classList.contains('show')||!$('#login').hidden||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||'')) return; if(c&&k==='z'){ e.preventDefault(); M.hist.ir(e.shiftKey?1:-1); return; } if(c&&k==='y'){ e.preventDefault(); M.hist.ir(1); return; } if(M.tecla(e)) e.preventDefault(); });
$('#modal-bg').addEventListener('click',()=>{ if(!$('#modal-bg').classList.contains('show')) $('.modal').classList.remove('ancho'); });
$('#fProy').addEventListener('change',async e=>{ const f=e.target.files[0]; e.target.value=''; if(!f) return; try{ await App.importar(await f.text()); }catch(err){ console.error(err); alert('No se pudo abrir el archivo: '+(err.message||err)); } });
window.addEventListener('beforeunload',e=>{ if(App.P&&!App.solo&&App.sello()!==App._sello){ App.guardar(); e.preventDefault(); e.returnValue=''; } });
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&App.P) App.guardar(); });
window.addEventListener('online',()=>{ if(App.P&&App.sello()!==App._sello) App.guardar(); });
App.pintarBarra(); Sesion.iniciar();
