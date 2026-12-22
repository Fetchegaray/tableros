"use strict";
/* =====================================================================
   SESIÓN — mismo proyecto de Supabase, usuario, contraseña y segundo
   factor que Previsión meteorológica. El permiso sale del módulo «tableros»
   de meteo; quien no está en meteo se da de alta desde Cuenta.
   A la base se entra solo por las funciones public.tableros_* (016_tableros.sql).
   ===================================================================== */
const Sesion=(()=>{
  const URL_='https://hhyiekkwjxtomrpmrdeb.supabase.co', KEY='sb_publishable_YLVLTaq4YZasMmQT0dtcuQ_bDxzpStm', REMK='tableros-recordar', EMPK='tableros-empresa', SES='tableros-sesion';
  let rem=false, factor=null, idle=null; try{ rem=localStorage.getItem(REMK)==='1'; }catch(e){}
  const st={ getItem:k=>{ try{ return sessionStorage.getItem(k)??localStorage.getItem(k); }catch(e){ return null; } },
    setItem:(k,v)=>{ try{ if(rem){ localStorage.setItem(k,v); sessionStorage.removeItem(k); } else { sessionStorage.setItem(k,v); localStorage.removeItem(k); } }catch(e){} },
    removeItem:k=>{ try{ sessionStorage.removeItem(k); localStorage.removeItem(k); }catch(e){} } };
  const X={ c:null, ctx:null, emp:null, sinBase:false };
  try{ X.c=window.supabase.createClient(URL_,KEY,{auth:{storage:st,storageKey:SES,persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}}); }catch(e){ console.error(e); }
  X.errTxt=e=>{ const m=String((e&&e.message)||e||'error desconocido');
    if(/fetch|network|Failed to|Load failed/i.test(m)) return 'no hay conexión con la base';
    if(/JWT|aal2|segundo factor/i.test(m)) return 'la sesión venció, volvé a ingresar';
    if(/could not find the function|schema cache|PGRST202/i.test(m)) return 'falta ejecutar 016_tableros.sql en Supabase'; return m; };
  X.rpc=async(fn,a)=>{ const {data,error}=await X.c.rpc(fn,a||{}); if(error) throw error; return data; };
  const almacen=emp=>({ remoto:true, emp:emp.id, nombre:emp.nombre,
    listar:p=>X.rpc('tableros_proyectos',{p_emp:emp.id,p_papelera:!!p}), leer:id=>X.rpc('tableros_proyecto_leer',{p_emp:emp.id,p_id:id}),
    guardar:(p,rev,f)=>X.rpc('tableros_proyecto_guardar',{p_emp:emp.id,p,p_rev:rev||0,p_forzar:!!f}),
    borrar:id=>X.rpc('tableros_proyecto_borrar',{p_emp:emp.id,p_id:id}), recuperar:id=>X.rpc('tableros_proyecto_recuperar',{p_emp:emp.id,p_id:id}),
    fondoGuardar:(proy,id,d)=>X.rpc('tableros_fondo_guardar',{p_emp:emp.id,p_proy:proy,p_id:id,p:d}), fondoLeer:id=>X.rpc('tableros_fondo_leer',{p_emp:emp.id,p_id:id}),
    componentes:()=>X.rpc('tableros_componentes',{p_emp:emp.id}), componenteGuardar:c=>X.rpc('tableros_componente_guardar',{p_emp:emp.id,p:c}), componenteBorrar:id=>X.rpc('tableros_componente_borrar',{p_emp:emp.id,p_id:id}) });
  X.puedeEscribir=()=>!X.emp||['owner','admin','planner'].includes(X.emp.rol)||!!(X.ctx&&X.ctx.platform_admin);
  X.puedeAdmin=()=>!!X.emp&&(['owner','admin'].includes(X.emp.rol)||!!X.ctx.platform_admin);
  const msg=t=>{ $('#auMsg').textContent=t||''; };
  const ver=w=>{ ['auCred','auEnroll','auMfa','auNewPw'].forEach(i=>$('#'+i).hidden=i!==w); $('#auBack').hidden=w==='auCred'; msg(''); setTimeout(()=>{ const f=$('#'+w+' input'); if(f) f.focus(); },50); };
  const auErr=e=>{ const m=String((e&&e.message)||e||'');
    if(/Invalid login credentials/i.test(m)) return 'Correo o contraseña incorrectos.'; if(/banned/i.test(m)) return 'Tu usuario está dado de baja. Consultá con el administrador de tu empresa.';
    if(/Email not confirmed/i.test(m)) return 'El correo no está confirmado. Consultá con el administrador.'; if(/Invalid TOTP|invalid.*code|expired/i.test(m)) return 'El código no es válido o venció: probá con el siguiente que muestre la app.';
    if(/rate limit|too many/i.test(m)) return 'Demasiados intentos: esperá unos minutos.'; if(/fetch|network/i.test(m)) return 'No hay conexión con el servidor.'; return m; };
  X.abrir=t=>{ if(!X.c){ toast('Sin conexión con la base: se guarda en este equipo'); return; } $('#login').hidden=false; $('#auRem').checked=rem; ver('auCred'); if(t) msg(t); };
  async function seguir(){
    const {data:a,error}=await X.c.auth.mfa.getAuthenticatorAssuranceLevel(); if(error) throw error; if(a.currentLevel==='aal2') return entrar();
    const {data:f,error:e2}=await X.c.auth.mfa.listFactors(); if(e2) throw e2; const t=(f.totp||[]).find(x=>x.status==='verified'); if(t){ factor=t.id; ver('auMfa'); return; }
    for(const x of (f.all||[]).filter(x=>x.status!=='verified')) await X.c.auth.mfa.unenroll({factorId:x.id});
    const {data:en,error:e3}=await X.c.auth.mfa.enroll({factorType:'totp',issuer:'STI Tableros y Prevision',friendlyName:'Celular '+new Date().toISOString().slice(0,10)}); if(e3) throw e3;
    factor=en.id; ver('auEnroll'); $('#auQr').src=en.totp.qr_code; $('#auSecret').textContent=en.totp.secret;
  }
  $('#auCred').addEventListener('submit',async e=>{ e.preventDefault(); const b=$('#auGo'); b.disabled=true; msg('Verificando…'); rem=$('#auRem').checked; try{ rem?localStorage.setItem(REMK,'1'):localStorage.removeItem(REMK); }catch(_){}
    try{ const {error}=await X.c.auth.signInWithPassword({email:$('#auEmail').value.trim(),password:$('#auPw').value}); if(error) throw error; $('#auPw').value=''; await seguir(); }catch(err){ msg(auErr(err)); } b.disabled=false; });
  const verif=async inp=>{ const c=inp.value.replace(/\D/g,''); if(c.length!==6){ msg('El código tiene 6 números.'); return; } msg('Verificando…');
    try{ const {error}=await X.c.auth.mfa.challengeAndVerify({factorId:factor,code:c}); if(error) throw error; inp.value=''; await entrar(); }catch(err){ msg(auErr(err)); } };
  $('#auEnroll').addEventListener('submit',e=>{ e.preventDefault(); verif($('#auCode1')); }); $('#auMfa').addEventListener('submit',e=>{ e.preventDefault(); verif($('#auCode')); });
  X.cambiarClave=async(a,b,m)=>{ if(a!==b){ m('Las dos contraseñas no coinciden.'); return false; } if(!a||a.length<10||!/[A-Za-z]/.test(a)||!/[0-9]/.test(a)){ m('Tiene que tener al menos 10 caracteres, con letras y números.'); return false; } m('Guardando…');
    try{ const {error}=await X.c.auth.updateUser({password:a}); if(error) throw error; const d=await X.rpc('confirmar_cambio_clave'); if(d&&d.ok===false){ m(d.msg||'No se pudo confirmar el cambio.'); return false; } return true; }
    catch(err){ const t=auErr(err); m(/same|different from the old/i.test(t)?'La contraseña nueva tiene que ser distinta de la anterior.':'No se pudo cambiar: '+t); return false; } };
  $('#auNewPw').addEventListener('submit',async e=>{ e.preventDefault(); if(await X.cambiarClave($('#auNp1').value,$('#auNp2').value,msg)){ $('#auNp1').value=$('#auNp2').value=''; try{ await entrar(); }catch(err){ msg(auErr(err)); } } });
  $('#auBack').addEventListener('click',async()=>{ try{ await X.c.auth.signOut({scope:'local'}); }catch(e){} ver('auCred'); });
  $('#auSkip').addEventListener('click',()=>{ $('#login').hidden=true; X.local(); });
  async function entrar(){
    let c; try{ c=await X.rpc('tableros_entrar'); }catch(err){ if(/PGRST202|42883|Could not find the function/i.test((err.code||'')+' '+err.message)){ X.sinBase=true; $('#login').hidden=true; await X.local(); toast('La base de Tableros todavía no está instalada: por ahora se guarda en este equipo',6000); return; } throw err; }
    if(!c) throw new Error('la sesión no tiene el segundo factor verificado');
    if(c.must_change_pw){ $('#login').hidden=false; ver('auNewPw'); return; }
    if(!c.empresas.length){ $('#login').hidden=false; ver('auCred'); msg(c.inactivas?'Tu empresa está dada de baja en Tableros. Consultá con el administrador de la plataforma.':c.meteo?'Tu usuario no tiene habilitada esta herramienta. Pedile al administrador de tu empresa que active el módulo «tableros» en Previsión meteorológica → Cuenta.':'Tu usuario todavía no tiene empresa en Tableros. Pedile al administrador que te dé de alta.'); try{ await X.c.auth.signOut({scope:'local'}); }catch(e){} return; }
    X.ctx=App.ctx=c; let pr=null; try{ pr=localStorage.getItem(EMPK); }catch(e){}
    $('#login').hidden=true; await X.usar(c.empresas.find(x=>x.id===pr)||c.empresas[0]);
  }
  X.usar=async emp=>{ if(App.P&&!App.almacen.remoto) { await App.guardar(); } X.emp=emp; try{ localStorage.setItem(EMPK,emp.id); }catch(e){}
    App.P=null; App._func=null; App.almacen=almacen(emp); App.solo=!X.puedeEscribir(); await cargarPropios(); reloj(); App.ir('inicio'); };
  X.local=async()=>{ X.ctx=App.ctx=null; X.emp=null; App.P=null; App._func=null; App.almacen=AlmacenLocal; App.solo=false; await cargarPropios(); App.ir('inicio'); };
  async function cargarPropios(){ try{ App.propios=await App.almacen.componentes()||[]; }catch(e){ App.propios=[]; console.error(e); } Cat.propios(App.propios); }
  X.salir=async()=>{ if(!await App.cerrar()) return; try{ await X.c.auth.signOut({scope:'local'}); }catch(e){} try{ localStorage.removeItem(REMK); }catch(e){} location.reload(); };
  // cierre por inactividad: 8 horas (igual que las otras herramientas)
  const reloj=()=>{ clearTimeout(idle); if(App.almacen.remoto) idle=setTimeout(X.salir,8*36e5); };
  ['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,reloj,{passive:true}));
  X.iniciar=async()=>{ if(!X.c) return X.local();
    try{ const {data}=await X.c.auth.getSession(); if(data&&data.session){ $('#login').hidden=false; await seguir(); return; } }catch(e){ console.error(e); }
    await X.local(); X.abrir(); };
  return X;
})();

/* ---------------- Cuenta: sesión, usuarios de la empresa y empresas ---------------- */
const Cuenta=(()=>{
  const ROL={owner:'Titular',admin:'Administrador',planner:'Proyectista',viewer:'Lectura'};
  const genPw=()=>{ const a='abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ',d='23456789',r=crypto.getRandomValues(new Uint32Array(12)); return [...r].map((x,i)=>i===0?a[x%a.length]:i===1?d[x%8]:(a+d)[x%(a.length+8)]).join(''); };
  const opR=(v)=>Object.entries(ROL).map(([k,t])=>`<option value="${k}"${k===v?' selected':''}>${t}</option>`).join('');
  let us=[], es=[];
  async function hacer(fn,args,despues){ busy(true,'Un momento…'); try{ const r=await Sesion.rpc(fn,args); toast((r&&r.msg)||'Listo',5000); await (despues||pintar)(); return r; }catch(e){ alert(Sesion.errTxt(e)); }finally{ busy(false); } }
  async function pintar(){
    const box=$('#pagCuenta'), c=Sesion.ctx, e=Sesion.emp;
    if(!e){ box.innerHTML=`<h1>Cuenta</h1><p class="lead">${Sesion.sinBase?'La base de Tableros todavía no está instalada en Supabase (016_tableros.sql). Mientras tanto, todo se guarda en este navegador.':'Estás usando Tableros sin iniciar sesión: los proyectos quedan solo en este navegador. Ingresá para guardarlos en la base y compartirlos con tu empresa.'}</p>${Sesion.sinBase?'':'<button class="btn primary" data-c="in">Ingresar</button>'}`; return; }
    box.innerHTML=`<h1>Cuenta</h1><p class="lead">${esc(c.email)}${c.full_name?' · '+esc(c.full_name):''} · ${esc(ROL[e.rol]||'Administrador de la plataforma')}${e.meteo?' · empresa vinculada a Previsión meteorológica':''}</p>
      <div class="cols2" style="max-width:820px;gap:18px"><div class="caja"><h3>Empresa</h3>${c.empresas.length>1?`<select data-c="emp">${c.empresas.map(x=>`<option value="${esc(x.id)}"${x.id===e.id?' selected':''}>${esc(x.nombre)}</option>`).join('')}</select>`:`<b>${esc(e.nombre)}</b>`}
        <p class="hint">Todos los proyectos los ve el equipo de la empresa.</p><div class="bt"><button class="btn" data-c="subir">Subir proyectos de este navegador</button><button class="btn" data-c="out">Salir</button></div></div>
      <form class="caja" id="cuPw"><h3>Cambiar contraseña</h3><p class="hint" style="margin-top:0">Vale para todas las herramientas.</p><input type="password" autocomplete="new-password" placeholder="Nueva" id="cu1" style="width:100%;margin:4px 0"><input type="password" autocomplete="new-password" placeholder="Repetir" id="cu2" style="width:100%;margin:4px 0"><button class="btn">Cambiar</button> <span class="hint" id="cuM"></span></form></div>
      <div id="cuUs"></div><div id="cuEm"></div>`;
    if(Sesion.puedeAdmin()) pintarUs(); if(c.platform_admin) pintarEm();
  }
  async function pintarUs(){ const b=$('#cuUs'); try{ us=await Sesion.rpc('tableros_adm_usuarios',{p_emp:Sesion.emp.id}); }catch(e){ b.innerHTML=`<p class="banner warn">${esc(Sesion.errTxt(e))}</p>`; return; }
    b.innerHTML=`<h2>Usuarios de ${esc(Sesion.emp.nombre)}</h2><p class="hint">Quien entra por Previsión meteorológica se habilita allá, en Cuenta → usuarios, con la casilla «tableros». El resto se da de alta acá.</p>
      <div class="tscroll"><table class="dt"><thead><tr><th>Usuario</th><th>Rol</th><th>Acceso</th><th>Seguridad</th><th>Último ingreso</th><th></th></tr></thead><tbody>${us.map((u,i)=>`<tr><td><b>${esc(u.nombre||u.email)}</b><br><small style="color:var(--ink2)">${esc(u.email)}</small></td><td><select data-rol="${i}">${opR(u.rol)}</select></td>
        <td>${u.por_meteo?`<span class="chip ${u.habilitado?'ok':'mal'}">${u.habilitado?'por Meteo':'sin módulo en Meteo'}</span>`:'<span class="chip">propio de Tableros</span>'}</td><td>${u.mfa?'<span class="chip ok">2.º factor activo</span>':'<span class="chip avi">sin 2.º factor</span>'}${u.must_change_pw?' <span class="chip avi">contraseña inicial</span>':''}</td>
        <td>${u.ultimo_ingreso?new Date(u.ultimo_ingreso).toLocaleDateString('es-AR'):'—'}</td><td style="white-space:nowrap"><button class="btn sm" data-clave="${i}">Contraseña</button> <button class="btn sm danger" data-baja="${i}">Dar de baja</button></td></tr>`).join('')}</tbody></table></div>
      <form class="caja" id="uAlta" style="margin-top:12px;max-width:820px"><h3>Dar de alta un usuario</h3><div class="cols2"><label class="campo">Correo<input type="email" id="uE" required></label><label class="campo">Nombre<input type="text" id="uN"></label><label class="campo">Rol<select id="uR">${opR('planner')}</select></label><label class="campo">Contraseña inicial<input type="text" id="uP" value="${genPw()}" required></label></div><button class="btn primary">Dar de alta</button><p class="hint">Si el correo no existe, se crea la cuenta. Al primer ingreso cambia la contraseña y activa el segundo factor.</p></form>`; }
  async function pintarEm(){ const b=$('#cuEm'); try{ es=await Sesion.rpc('tableros_adm_empresas'); }catch(e){ return; }
    b.innerHTML=`<h2>Empresas de Tableros</h2><div class="tscroll"><table class="dt"><thead><tr><th>Empresa</th><th>Titular</th><th class="r">Usuarios</th><th class="r">Proyectos</th><th>Estado</th><th></th></tr></thead><tbody>${es.map((x,i)=>`<tr><td><b>${esc(x.nombre)}</b>${x.meteo?' <span class="chip">Meteo</span>':''}</td><td>${esc(x.titulares||'—')}</td><td class="r">${+x.usuarios} de ${+x.limite_usuarios}</td><td class="r">${+x.proyectos}</td><td><span class="chip ${x.activa?'ok':'mal'}">${x.activa?'activa':'de baja'}</span></td><td style="white-space:nowrap"><button class="btn sm" data-eedit="${i}">Editar</button>${x.activa?'':` <button class="btn sm danger" data-eborrar="${i}">Borrar</button>`}</td></tr>`).join('')}</tbody></table></div>
      <form class="caja" id="eAlta" style="margin-top:12px;max-width:820px"><h3>Nueva empresa</h3><div class="cols2"><label class="campo">Empresa<input type="text" id="eN" required></label><label class="campo">Correo del titular<input type="email" id="eE" required></label><label class="campo">Nombre del titular<input type="text" id="eT"></label><label class="campo">Contraseña inicial<input type="text" id="eP" value="${genPw()}" required></label></div><button class="btn primary">Crear empresa</button></form>`; }
  const box=$('#pagCuenta');
  box.addEventListener('submit',async e=>{ e.preventDefault(); const f=e.target.id, v=i=>$('#'+i).value.trim();
    if(f==='cuPw'){ const m=t=>{ $('#cuM').textContent=t; }; if(await Sesion.cambiarClave($('#cu1').value,$('#cu2').value,m)){ m('Contraseña cambiada.'); $('#cu1').value=$('#cu2').value=''; } }
    if(f==='uAlta'){ const p=v('uP'), m=v('uE'), r=await hacer('tableros_adm_usuario_alta',{p_emp:Sesion.emp.id,p_email:m,p_nombre:v('uN'),p_rol:v('uR'),p_pw:p}); if(r&&r.created) alert(`Pasale estos datos por un medio seguro:\n\nUsuario: ${m}\nContraseña inicial: ${p}`); }
    if(f==='eAlta'){ const p=v('eP'), m=v('eE'), r=await hacer('tableros_adm_empresa_alta',{p_nombre:v('eN'),p_email:m,p_titular:v('eT'),p_pw:p}); if(r&&r.created) alert(`Pasale estos datos al titular por un medio seguro:\n\nUsuario: ${m}\nContraseña inicial: ${p}`); } });
  box.addEventListener('change',e=>{ const d=e.target.dataset; if(d.c==='emp') (async()=>{ if(await App.cerrar()) Sesion.usar(Sesion.ctx.empresas.find(x=>x.id===e.target.value)); })();
    if(d.rol!=null){ const u=us[+d.rol]; hacer('tableros_adm_usuario_editar',{p_emp:Sesion.emp.id,p_user:u.user_id,p_nombre:u.nombre,p_rol:e.target.value}); } });
  box.addEventListener('click',async e=>{ const b=e.target.closest('button'); if(!b) return; const d=b.dataset;
    if(d.c==='in') Sesion.abrir(); if(d.c==='out') Sesion.salir(); if(d.c==='subir') subir();
    if(d.baja!=null){ const u=us[+d.baja]; if(confirm(`¿Dar de baja a ${u.email} de ${Sesion.emp.nombre}?`)) hacer('tableros_adm_usuario_baja',{p_emp:Sesion.emp.id,p_user:u.user_id}); }
    if(d.clave!=null){ const u=us[+d.clave], p=genPw(); openModal('Nueva contraseña inicial',`<p>Para <b>${esc(u.email)}</b>. Se cierran sus sesiones y al entrar la tiene que cambiar.</p><label class="campo">Contraseña inicial<input type="text" id="npw" value="${p}"></label><label class="chk"><input type="checkbox" id="nmfa"> Reiniciar también el segundo factor (perdió el celular)</label>`,[{label:'Cancelar'},{label:'Cargar',cls:'primary',fn:()=>hacer('tableros_adm_usuario_clave',{p_emp:Sesion.emp.id,p_user:u.user_id,p_pw:$('#npw').value,p_reset_mfa:$('#nmfa').checked})}]); }
    if(d.eedit!=null){ const x=es[+d.eedit]; openModal('Editar empresa',`<label class="campo">Nombre<input type="text" id="een" value="${esc(x.nombre)}"></label><label class="campo">Límite de usuarios<input type="number" id="eel" min="1" max="1000" value="${+x.limite_usuarios}"></label><label class="campo">Notas<textarea id="eeo">${esc(x.notas||'')}</textarea></label><label class="chk"><input type="checkbox" id="eea"${x.activa?' checked':''}> Activa</label>`,[{label:'Cancelar'},{label:'Guardar',cls:'primary',fn:()=>hacer('tableros_adm_empresa_editar',{p_emp:x.id,p_nombre:$('#een').value,p_activa:$('#eea').checked,p_notas:$('#eeo').value,p_limite:+$('#eel').value||25})}]); }
    if(d.eborrar!=null){ const x=es[+d.eborrar], n=prompt(`Se borran la empresa y todos sus proyectos, sin vuelta atrás.\nPara confirmar escribí el nombre exacto: ${x.nombre}`); if(n) hacer('tableros_adm_empresa_borrar',{p_emp:x.id,p_confirmar:n}); } });
  async function subir(){ const l=await AlmacenLocal.listar(); if(!l.length){ toast('No hay proyectos guardados en este navegador'); return; } if(!Sesion.puedeEscribir()){ toast('Tu rol es de solo lectura'); return; }
    if(!confirm(`¿Subir ${l.length} proyecto(s) de este navegador a ${Sesion.emp.nombre}? Acá quedan como copia.`)) return; busy(true,'Subiendo…'); let k=0;
    try{ const ya=new Set((await App.almacen.listar()).map(p=>p.id)); for(const x of l){ if(ya.has(x.id)) continue; const p=await AlmacenLocal.leer(x.id); await App.almacen.guardar({id:p.id,nombre:p.nombre,cliente:p.cliente,resumen:p.resumen,version:p.version,datos:p.datos},0);
        for(const f of (await BD.todos('fondos')).filter(f=>f.proy===p.id)) await App.almacen.fondoGuardar(p.id,f.id,f.datos); k++; } toast(`${k} proyecto(s) subidos`,5000); }catch(e){ alert('Se subieron '+k+'. Después falló: '+Sesion.errTxt(e)); } finally{ busy(false); } }
  return {pintar,subir};
})();
