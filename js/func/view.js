/* ===== view.js ===== */
/* ===== Vista: menús, pantalla completa, ventana aparte, paneles ===== */
const wrapEl=$('#stage-wrap'); const FB={}; ['left','right','zin','zout','fit','full','win'].forEach(k=>FB[k]=$('#fb-'+k));
$$('[data-dd]').forEach(b=>b.addEventListener('click',e=>{ e.stopPropagation(); const d=b.parentElement, was=d.classList.contains('open'); $$('.dd.open').forEach(x=>x.classList.remove('open')); if(!was) d.classList.add('open'); }));
document.addEventListener('click',e=>{ if(!e.target.closest('.dd')) $$('.dd.open').forEach(x=>x.classList.remove('open')); });
$$('.menu button').forEach(b=>b.addEventListener('click',()=>$$('.dd.open').forEach(x=>x.classList.remove('open'))));
$('#btn-pdf2').addEventListener('click',()=>$('#btn-pdf').click());

FB.zin.onclick=()=>zoomCenter(1.25); FB.zout.onclick=()=>zoomCenter(1/1.25); FB.fit.onclick=()=>zoomFit();
function togglePanel(side){ document.body.classList.toggle('hide-'+side); FB[side].classList.toggle('on',document.body.classList.contains('hide-'+side)); setTimeout(zoomFit,30); }
FB.left.onclick=()=>togglePanel('left'); FB.right.onclick=()=>togglePanel('right');

/* pantalla completa del área de trabajo */
function toggleFull(){ const d=wrapEl.ownerDocument; if(d.fullscreenElement) d.exitFullscreen(); else if(wrapEl.requestFullscreen) wrapEl.requestFullscreen().catch(()=>toast('El navegador no permitió la pantalla completa')); }
FB.full.onclick=toggleFull;
function onFsChange(){ const d=wrapEl.ownerDocument; FB.full.classList.toggle('on',!!d.fullscreenElement); setTimeout(zoomFit,80); }
document.addEventListener('fullscreenchange',onFsChange);

/* área de trabajo en otra ventana (segundo monitor) */
function detachStage(){
  if(popup&&!popup.closed){ popup.focus(); return; }
  const w=window.open('','mimicolab_area','width=1500,height=950');
  if(!w){ alert('El navegador bloqueó la ventana nueva.\nPermití las ventanas emergentes para este archivo y volvé a intentar.'); return; }
  popup=w;
  w.document.open(); w.document.write('<!DOCTYPE html><html lang="es-AR"><head><meta charset="utf-8"><title>MÍMICO·LAB — Área de trabajo</title></head><body></body></html>'); w.document.close();
  document.querySelectorAll('style,link[rel=stylesheet]').forEach(st=>w.document.head.appendChild(w.document.importNode(st,true)));
  const ex=w.document.createElement('style'); ex.textContent='html,body{height:100%;margin:0;overflow:hidden} body{display:flex} #stage-wrap{flex:1;height:100%}'; w.document.head.appendChild(ex);
  w.document.body.appendChild(w.document.adoptNode(wrapEl));
  document.body.classList.add('detached'); FB.win.classList.add('on'); FB.win.title='Devolver el área de trabajo a la ventana principal';
  w.addEventListener('keydown',onKeyDown); w.addEventListener('keyup',onKeyUp);
  w.document.addEventListener('fullscreenchange',onFsChange);
  w.addEventListener('resize',()=>{ clearTimeout(detachStage.t); detachStage.t=setTimeout(()=>scheduleRender(),60); });
  w.addEventListener('pagehide',reattachStage);
  setTimeout(()=>{ zoomFit(); w.focus(); },120);
}
function reattachStage(){
  if(!popup) return; const w=popup; popup=null;
  try{ if(wrapEl.ownerDocument!==document){ $('#m-func main').insertBefore(document.adoptNode(wrapEl),$('#detached-ph')); } }catch(err){ console.error(err); }
  document.body.classList.remove('detached'); FB.win.classList.remove('on'); FB.win.title='Abrir el área de trabajo en otra ventana (segundo monitor)';
  try{ if(!w.closed) w.close(); }catch(_){}
  setTimeout(zoomFit,60);
}
FB.win.onclick=()=>{ if(popup&&!popup.closed) reattachStage(); else detachStage(); };
$('#btn-reattach').onclick=reattachStage;
window.addEventListener('beforeunload',()=>{ if(popup&&!popup.closed) popup.close(); });

