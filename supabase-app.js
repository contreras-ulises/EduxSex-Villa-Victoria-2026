/* EducSex - autenticación, resultados y gestión de contenidos Supabase.
   La autorización se aplica en PostgreSQL mediante RLS; ocultar controles no es seguridad. */
(() => {
  'use strict';
  const cfg = window.EDUCSEX_SUPABASE || {};
  const ready = !!(window.supabase && cfg.url && cfg.anonKey &&
    /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(cfg.url) &&
    !cfg.url.includes('PEGA_AQUI') && !cfg.anonKey.includes('PEGA_AQUI'));
  const $ = id => document.getElementById(id);
  let client = null, currentUser = null, currentRole = 'user', modal = null;
  let adminRows = [], activeTable = 'educational_resources';

  const schemas = {
    educational_resources: {label:'Recursos educativos', fields:[
      ['title','Título','text',true],['category','Categoría','text',true],['summary','Resumen','textarea',true],['source_name','Nombre de la fuente','text',true],['source_url','URL de la fuente','url',true],['published_year','Año de publicación','number',false],['is_published','Publicado','checkbox',false]
    ], title:r=>r.title, status:r=>r.is_published?'Publicado':'Borrador'},
    myths: {label:'Mitos y realidades', fields:[
      ['statement','Afirmación / mito','textarea',true],['is_myth','¿Es un mito?','checkbox',false],['explanation','Explicación / realidad','textarea',true],['source_url','URL de la fuente','url',false],['is_published','Publicado','checkbox',false]
    ], title:r=>r.statement, status:r=>r.is_published?'Publicado':'Borrador'},
    health_centers: {label:'Centros de salud', fields:[
      ['name','Nombre del centro','text',true],['locality','Localidad','text',false],['address','Dirección','textarea',false],['phone','Teléfono público','tel',false],['latitude','Latitud','number',false],['longitude','Longitud','number',false],['services','Servicios (separados por coma)','text',false],['source_url','URL de verificación','url',false],['verified_at','Fecha de verificación','date',false],['is_published','Publicado','checkbox',false]
    ], title:r=>r.name, status:r=>r.is_published?'Publicado':'Pendiente de verificación'},
    app_statistics: {label:'Estadísticas', fields:[
      ['metric_key','Clave del indicador','text',true],['metric_value','Valor (JSON)','textarea',true],['source_name','Nombre de la fuente','text',false],['source_url','URL de la fuente','url',false],['reference_period','Periodo de referencia','text',false]
    ], title:r=>r.metric_key, status:r=>r.reference_period||'Sin periodo'}
  };

  function status(message, isError=false) {
    const el = $('authStatus');
    if (el) { el.textContent = message; el.className = 'small mt-3 ' + (isError ? 'text-danger' : 'text-success'); }
  }
  function adminStatus(message, isError=false) {
    const el=$('adminContentStatus'); if(el){el.textContent=message;el.className='small '+(isError?'text-danger':'text-success');}
  }
  function showPanel(user, role) {
    currentUser = user; currentRole = role || 'user';
    $('accountPanel')?.classList.remove('d-none');
    if ($('accountEmail')) $('accountEmail').textContent = user.email || '';
    if ($('accountHeading')) $('accountHeading').textContent = currentRole === 'admin' ? 'Panel de administrador' : 'Panel de usuario';
    $('adminTools')?.classList.toggle('d-none', currentRole !== 'admin');
    if ($('authButtonLabel')) $('authButtonLabel').textContent = 'Mi cuenta';
    loadAttempts();
    if (currentRole === 'admin') { loadAdminSummary(); initAdminManager(); }
  }
  async function loadRole(user) {
    const { data, error } = await client.from('profiles').select('role,display_name').eq('id', user.id).maybeSingle();
    if (error) { console.warn('No se pudo leer el perfil:', error.message); return 'user'; }
    return data?.role === 'admin' ? 'admin' : 'user';
  }
  async function loadAttempts() {
    if (!currentUser) return;
    const el = $('myQuizSummary');
    const { data, error } = await client.from('quiz_attempts').select('score,total_questions,created_at').eq('user_id', currentUser.id).order('created_at',{ascending:false}).limit(5);
    if (error) { if(el) el.textContent='No fue posible cargar tus resultados. Inténtalo más tarde.'; return; }
    if (!data?.length) { if(el) el.textContent='Aún no tienes evaluaciones guardadas. Completa el cuestionario para registrar tu resultado.'; return; }
    if(el) el.textContent=data.map((a,i)=>`Evaluación ${i+1}: ${a.score}/${a.total_questions} aciertos · ${new Date(a.created_at).toLocaleDateString('es-MX')}`).join(' | ');
  }
  async function loadAdminSummary() {
    const el=$('adminSummary'), body=$('adminUserList'); if(!el||!body)return;
    const {data,error,count}=await client.from('profiles').select('id,display_name,role,created_at',{count:'exact'}).order('created_at',{ascending:false}).limit(100);
    if(error){el.textContent='No fue posible consultar los usuarios. Revisa las políticas RLS.';return;}
    el.textContent=`Cuentas registradas: ${count??data?.length??0}. Se muestran hasta 100 perfiles.`; body.replaceChildren();
    (data||[]).forEach(profile=>{
      const tr=document.createElement('tr'), name=document.createElement('td'), roleCell=document.createElement('td'), action=document.createElement('td');
      name.className='small text-break'; name.textContent=profile.display_name||profile.id;
      const badge=document.createElement('span'); badge.className=profile.role==='admin'?'badge bg-success':'badge bg-secondary'; badge.textContent=profile.role; roleCell.append(badge);
      const select=document.createElement('select'); select.className='form-select form-select-sm'; select.setAttribute('aria-label','Cambiar rol');
      [['user','Usuario'],['admin','Administrador']].forEach(([v,l])=>{const o=document.createElement('option');o.value=v;o.textContent=l;o.selected=profile.role===v;select.append(o);});
      select.addEventListener('change',async()=>{select.disabled=true;const {error:updateError}=await client.from('profiles').update({role:select.value,updated_at:new Date().toISOString()}).eq('id',profile.id);select.disabled=false;if(updateError){select.value=profile.role;window.alert('No se pudo cambiar el rol. Comprueba que tu cuenta conserve el permiso de administrador.');}else{profile.role=select.value;await loadAdminSummary();}});
      action.append(select);tr.append(name,roleCell,action);body.append(tr);
    });
    if(!data?.length)body.innerHTML='<tr><td colspan="3" class="text-muted small">No hay perfiles registrados.</td></tr>';
  }
  function makeField(field, value) {
    const [name,label,type,required]=field, wrap=document.createElement('div'); wrap.className='col-md-6';
    const id='adminField_'+name, lab=document.createElement('label');lab.className='form-label small';lab.htmlFor=id;lab.textContent=label+(required?' *':'');
    let input;
    if(type==='textarea'){input=document.createElement('textarea');input.rows=2;input.className='form-control form-control-sm';}
    else if(type==='checkbox'){input=document.createElement('input');input.type='checkbox';input.className='form-check-input';input.checked=value===true;}
    else {input=document.createElement('input');input.type=type;input.className='form-control form-control-sm';if(type==='number')input.step='any';}
    input.id=id;input.name=name;input.required=!!required;
    if(type!=='checkbox'&&value!==undefined&&value!==null){input.value=type==='textarea'&&name==='metric_value'&&typeof value==='object'?JSON.stringify(value,null,2):Array.isArray(value)?value.join(', '):String(value);}
    if(type==='checkbox'){const line=document.createElement('div');line.className='form-check mt-4';lab.className='form-check-label small';line.append(input,lab);wrap.append(line);}else wrap.append(lab,input);
    return wrap;
  }
  function resetAdminForm(){ $('adminContentForm')?.reset(); $('adminRecordSelect').value=''; $('adminDeleteContent').disabled=true; adminStatus(''); }
  function renderAdminFields(row={}) {
    const holder=$('adminContentFields');if(!holder)return;holder.replaceChildren();
    schemas[activeTable].fields.forEach(f=>holder.append(makeField(f,row[f[0]])));
    $('adminDeleteContent').disabled=!row.id;
  }
  function recordPayload(){
    const schema=schemas[activeTable], out={};
    for(const [name,label,type,required] of schema.fields){const el=$('adminField_'+name);if(!el)continue;let v=type==='checkbox'?el.checked:el.value.trim();
      if(required&&(v===''||v===null||v===undefined)){throw new Error(`Completa el campo: ${label}.`);}
      if(type==='number'){v=v===''?null:Number(v);if(v!==null&&!Number.isFinite(v))throw new Error(`${label} no es válido.`);}
      if(name==='published_year'&&v!==null)v=Math.trunc(v);
      if(name==='services')v=v?v.split(',').map(x=>x.trim()).filter(Boolean):[];
      if(name==='metric_value'){try{v=typeof v==='string'?JSON.parse(v):v;}catch{throw new Error('El valor de estadísticas debe ser JSON válido. Ejemplo: {"valor": 12}.');}}
      if(name==='verified_at'&&v==='')v=null;
      if(type==='url'&&v&&!/^https:\/\//i.test(v))throw new Error(`${label} debe comenzar con https://.`);
      out[name]=v;
    }
    return out;
  }
  async function loadAdminRecords(){
    const schema=schemas[activeTable], select=$('adminRecordSelect'), list=$('adminContentList');if(!select||!list)return;
    select.replaceChildren();const fresh=document.createElement('option');fresh.value='';fresh.textContent='Nuevo registro';select.append(fresh);
    list.replaceChildren();const {data,error}=await client.from(activeTable).select('*').order('created_at',{ascending:false}).limit(200);
    if(error){adminStatus(`No se pudieron cargar ${schema.label.toLowerCase()}: ${error.message}`,true);return;}
    adminRows=data||[];
    adminRows.forEach(r=>{const o=document.createElement('option');o.value=r.id;o.textContent=String(schema.title(r)||r.id).slice(0,100);select.append(o);const tr=document.createElement('tr'),a=document.createElement('td'),b=document.createElement('td');a.className='small';a.textContent=schema.title(r)||r.id;b.className='small text-muted';b.textContent=schema.status(r);tr.append(a,b);list.append(tr);});
    if(!adminRows.length){const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=2;td.className='small text-muted';td.textContent='Todavía no hay registros en este módulo.';tr.append(td);list.append(tr);}
    adminStatus(`${adminRows.length} registro(s) cargados.`);
  }
  function initAdminManager(){
    if(!$('adminContentForm')||$('adminContentForm').dataset.ready)return;
    $('adminContentForm').dataset.ready='1';
    $('adminDataType').addEventListener('change',async()=>{activeTable=$('adminDataType').value;resetAdminForm();renderAdminFields();await loadAdminRecords();});
    $('adminRecordSelect').addEventListener('change',()=>{const row=adminRows.find(r=>r.id===$('adminRecordSelect').value);renderAdminFields(row||{});});
    $('adminResetContent').addEventListener('click',()=>{resetAdminForm();renderAdminFields();});
    $('adminContentForm').addEventListener('submit',async e=>{e.preventDefault();try{const payload=recordPayload(),id=$('adminRecordSelect').value;adminStatus('Guardando…');$('adminSaveContent').disabled=true;let result=id?await client.from(activeTable).update(payload).eq('id',id):await client.from(activeTable).insert(payload);$('adminSaveContent').disabled=false;if(result.error)throw result.error;adminStatus(id?'Registro actualizado correctamente.':'Registro creado correctamente.');resetAdminForm();renderAdminFields();await loadAdminRecords();}catch(err){$('adminSaveContent').disabled=false;adminStatus(err.message||'No fue posible guardar el registro.',true);}});
    $('adminDeleteContent').addEventListener('click',async()=>{const id=$('adminRecordSelect').value;if(!id)return;if(!window.confirm('¿Seguro que deseas eliminar este registro? Esta acción no se puede deshacer.'))return;const {error}=await client.from(activeTable).delete().eq('id',id);if(error){adminStatus(`No se pudo eliminar: ${error.message}`,true);return;}resetAdminForm();renderAdminFields();await loadAdminRecords();adminStatus('Registro eliminado.');});
    renderAdminFields();loadAdminRecords();
  }
  function makePublicCard(title, description, meta, extraClass='col-md-6 col-lg-4'){
    const col=document.createElement('div');col.className=extraClass;
    const card=document.createElement('article');card.className='card border-0 shadow-sm rounded-4 p-4 h-100';
    const h=document.createElement('h3');h.className='h6 fw-bold';h.textContent=title||'Información';
    const p=document.createElement('p');p.className='small text-muted mb-2';p.textContent=description||'';
    card.append(h,p);
    if(meta){const small=document.createElement('div');small.className='small text-success mt-auto';small.textContent=meta;card.append(small);}
    col.append(card);return col;
  }
  async function loadPublicContent(){
    if(!client)return;
    const [myths,resources,centers,stats]=await Promise.all([
      client.from('myths').select('id,statement,is_myth,explanation,source_url').eq('is_published',true).order('created_at',{ascending:false}).limit(100),
      client.from('educational_resources').select('id,title,category,summary,source_name,source_url,published_year').eq('is_published',true).order('created_at',{ascending:false}).limit(100),
      client.from('health_centers').select('id,name,locality,address,phone,services,source_url,verified_at').eq('is_published',true).order('created_at',{ascending:false}).limit(100),
      client.from('app_statistics').select('id,metric_key,metric_value,source_name,reference_period').order('updated_at',{ascending:false}).limit(100)
    ]);
    if(!myths.error){const host=$('supabaseMythsList');if(host){host.replaceChildren();(myths.data||[]).forEach((m,i)=>{const col=document.createElement('div');col.className='col-lg-4 col-md-6';const card=document.createElement('div');card.className='myth-card card h-100 border-0 shadow-sm rounded-4 p-4 cursor-pointer';const badge=document.createElement('span');badge.className='badge bg-danger-subtle text-danger border border-danger-subtle rounded-pill align-self-start mb-3';badge.textContent=m.is_myth?'MITO · SUPABASE':'REALIDAD · SUPABASE';const q=document.createElement('h5');q.className='fw-bold mb-3 fs-6 myth-question';q.textContent=m.statement;const answer=document.createElement('div');answer.className='myth-answer p-3 rounded-3 bg-success-subtle text-success-emphasis border border-success-subtle mt-auto d-none small';const strong=document.createElement('strong');strong.textContent='EXPLICACIÓN: ';answer.append(strong,document.createTextNode(m.explanation));card.append(badge,q,answer);card.addEventListener('click',()=>answer.classList.toggle('d-none'));col.append(card);host.append(col);});}}
    if(!resources.error){const host=$('supabaseResourcesList');if(host){host.replaceChildren();(resources.data||[]).forEach(r=>{const col=makePublicCard(r.title,r.summary,`${r.category} · ${r.source_name}${r.published_year?' · '+r.published_year:''}`,'col-md-6 col-lg-4');if(r.source_url){const link=document.createElement('a');link.href=r.source_url;link.target='_blank';link.rel='noopener noreferrer';link.className='small mt-2';link.textContent='Consultar fuente original';col.firstChild.append(link);}host.append(col);});}}
    if(!centers.error){const host=$('supabaseCentersList');if(host){host.replaceChildren();(centers.data||[]).forEach(c=>{const details=[c.locality,c.address,c.phone?`Tel. ${c.phone}`:'',Array.isArray(c.services)&&c.services.length?`Servicios: ${c.services.join(', ')}`:''].filter(Boolean).join(' · ');const col=makePublicCard(c.name,details,c.verified_at?`Verificado: ${c.verified_at}`:'Información publicada por el administrador','col-md-6 col-lg-4');host.append(col);});}}
    if(!stats.error){const host=$('supabaseStatsList');if(host){host.replaceChildren();(stats.data||[]).forEach(st=>{let value='';try{value=typeof st.metric_value==='string'?st.metric_value:JSON.stringify(st.metric_value,null,2);}catch{value=String(st.metric_value);}const col=makePublicCard(st.metric_key,value,`${st.source_name||'Fuente no indicada'}${st.reference_period?' · '+st.reference_period:''}`,'col-md-6 col-lg-4');host.append(col);});}}
    const errors=[myths,resources,centers,stats].filter(x=>x.error);
    if(errors.length)console.warn('Algunos contenidos públicos de Supabase no pudieron cargarse:',errors.map(x=>x.error.message));
  }

  async function refreshSession(session){
    if(!session?.user){currentUser=null;currentRole='user';$('accountPanel')?.classList.add('d-none');if($('authButtonLabel'))$('authButtonLabel').textContent='Acceder';return;}
    showPanel(session.user,await loadRole(session.user));
  }
  async function authAction(action){
    const email=$('authEmail')?.value.trim(),password=$('authPassword')?.value||'';
    if(!email||!password){status('Escribe tu correo y contraseña.',true);return;}if(password.length<8){status('La contraseña debe tener al menos 8 caracteres.',true);return;}
    status('Conectando…');let result;
    try{if(action==='register'){result=await client.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin}});if(!result.error&&!result.data.session){status('Cuenta creada. Revisa tu correo para confirmar el registro y después inicia sesión.');return;}}else result=await client.auth.signInWithPassword({email,password});}
    catch(err){status('No fue posible conectar. Revisa tu conexión e inténtalo nuevamente.',true);return;}
    if(result.error){status(result.error.message,true);return;}status(action==='register'?'Cuenta creada correctamente.':'Sesión iniciada.');await refreshSession(result.data.session);if(result.data.session&&modal)modal.hide();
  }
  async function saveQuiz(score,total){
    if(!client||!currentUser)return {saved:false,reason:'no-session'};
    const {error}=await client.from('quiz_attempts').insert({user_id:currentUser.id,score,total_questions:total,quiz_code:'salud-sexual-basico'});
    if(error){console.warn('No se pudo guardar la evaluación:',error.message);return {saved:false,reason:error.message};}await loadAttempts();return {saved:true};
  }
  document.addEventListener('DOMContentLoaded',async()=>{
    const modalEl=$('authModal');if(window.bootstrap&&modalEl)modal=new bootstrap.Modal(modalEl);
    $('btnAuthOpen')?.addEventListener('click',()=>{if(currentUser){$('accountPanel')?.scrollIntoView({behavior:'smooth'});return;}if(modal)modal.show();else status('La ventana de acceso no está disponible.',true);});
    $('btnLogin')?.addEventListener('click',()=>authAction('login'));$('btnRegister')?.addEventListener('click',()=>authAction('register'));
    $('btnSignOut')?.addEventListener('click',async()=>{if(!client)return;const {error}=await client.auth.signOut();if(error)status('No se pudo cerrar sesión: '+error.message,true);else{currentUser=null;currentRole='user';$('accountPanel')?.classList.add('d-none');if($('authButtonLabel'))$('authButtonLabel').textContent='Acceder';}});
    if(!ready){if($('authButtonLabel'))$('authButtonLabel').textContent='Acceder';$('btnAuthOpen')?.addEventListener('click',()=>{if(modal)modal.show();status('El acceso con cuenta no está disponible. Puedes seguir consultando los contenidos y usar CecyAyudando sin registrarte.',true);});window.EducSexAccount={saveQuiz:()=>Promise.resolve({saved:false}),configured:false};return;}
    client=window.supabase.createClient(cfg.url,cfg.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
    const {data:{session}}=await client.auth.getSession();await refreshSession(session);
    await loadPublicContent();
    client.auth.onAuthStateChange((_event,nextSession)=>{setTimeout(()=>refreshSession(nextSession),0);});
    window.EducSexAccount={saveQuiz,configured:true,refreshPublicContent:loadPublicContent};
  });
})();
