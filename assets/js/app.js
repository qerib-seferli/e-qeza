'use strict';
const $ = selector => document.querySelector(selector);
const view = $('#view');
const nav = $('#nav');
const imageArea='img, .brand, .auth-brand, .app-loading, .media-preview, .media-open, .media-stage, #splash';
document.addEventListener('contextmenu',event=>{
  if(event.target.closest?.(imageArea)) event.preventDefault();
});
document.addEventListener('dragstart',event=>{
  if(event.target.closest?.(imageArea)) event.preventDefault();
});
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
if (standalone) {
  document.documentElement.classList.add('standalone');
  document.querySelector('meta[name=viewport]').content+=',maximum-scale=1,user-scalable=no';
  document.addEventListener('gesturestart',event=>{if(!event.target.closest?.('.leaflet-container')) event.preventDefault();},{passive:false});
  document.addEventListener('touchmove',event=>{if(event.touches.length>1 && !event.target.closest?.('.leaflet-container')) event.preventDefault();},{passive:false});
}
if (standalone && !sessionStorage.getItem('eq-splash')) {
  $('#splash').hidden = false;
  sessionStorage.setItem('eq-splash', '1');
  setTimeout(() => { $('#splash').hidden = true; }, 1050);
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(console.warn);
const db = window.supabase?.createClient(EQ_CONFIG.url, EQ_CONFIG.key);
const roles = {citizen:'Vətəndaş',dispatcher:'Dispetçer',engineer:'Baş mühəndis',deputy:'Müavin',crew:'İcraçı / briqada',director:'Rayon müdiri',admin:'Mərkəzi administrator'};
const categories = {irrigation:'Suvarma',drinking:'İçməli su',restoration:'Su bərpa işləri'};
const kinds = {
  irrigation:['Suvarma kanalında sızma','Suvarma xəttində qəza','Kanalın tutulması','Kanalın daşması','Suvarma suyunun kəsilməsi','Su qapısının nasazlığı','Digər suvarma problemi'],
  drinking:['İçməli su xəttində qəza','Su sayğacı problemi','Su təchizatı problemi','Su təzyiqinin azalması','İçməli suyun rəng və ya qoxu problemi','Su birləşməsindən sızma'],
  restoration:['Nasos stansiyasında nasazlıq','Su xəttində bərpa işi','Bağlayıcı armaturun nasazlığı','Qazıntı yerinin bərpası','Su anbarında nasazlıq','Digər texniki iş'],
  well:['Subartezian quyusunda nasazlıq','Quyu nasosu işləmir','Quyudan su gəlmir','Quyuda su təzyiqi zəifdir','Quyu xəttində sızma','Quyunun elektrik avadanlığında nasazlıq']
};
function kindsForArea(name) {
  const label=name.trim().toLocaleLowerCase('az');
  const key=Object.keys(categories).find(key=>categories[key].toLocaleLowerCase('az')===label);
  if (key) return kinds[key];
  if (/artez|quyu/.test(label)) return kinds.well;
  return ['Su sızması','Su təchizatında fasilə','Avadanlıqda nasazlıq','Bərpa işi tələb olunur','Digər qəza'];
}
const statuses = {new:['Yeni müraciət','✦'],pending:['Gözləmədə','◷'],assigned:['Yönləndirilib','➜'],accepted:['Qəbul edilib','✓'],progress:['İcradadır','⚙'],completed:['İcra edilib','✓'],overdue:['Gecikib','!'],rejected:['Rədd edilib','×'],archived:['Arxivləşdirilib','▤']};
const paths = {
  home:'M3 10l9-7 9 7v10H3z M9 20v-6h6v6',
  list:'M5 3h14v18H5z M8 8h8 M8 12h8 M8 16h5',
  bell:'M5 18h14l-2-4V8a5 5 0 0 0-10 0v6z M10 21h4',
  user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 7 0 0 1 16 0',
  map:'M12 22s7-7 7-13a7 7 0 1 0-14 0c0 6 7 13 7 13z M12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  water:'M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13z M8 15a4 4 0 0 0 4 4',
  chart:'M4 3v17h17 M8 16v-4 M13 16V8 M18 16V5',
  admin:'M12 2l8 4v7c0 4-5 8-8 9-3-1-8-5-8-9V6z M9 12l2 2 4-5',
  sun:'M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2 M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z',
  moon:'M20 15a8.5 8.5 0 0 1-11-11 8.5 8.5 0 1 0 11 11z',
  eye:'M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  eyeoff:'m3 3 18 18 M10 6h2c6 0 10 6 10 6s-1 2-3 3 M6 7l-4 5s4 6 10 6l4-1',
  camera:'M3 7h4l2-3h6l2 3h4v13H3z M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  video:'M3 6h12v12H3z M15 10l6-4v12l-6-4',
  photo:'M3 4h18v16H3z M3 16l5-5 4 4 3-3 6 6 M16 8h1',
  whatsapp:'M12 2a9.8 9.8 0 0 0-8.5 14.7L2 22l5.5-1.4A9.8 9.8 0 1 0 12 2z M8.2 7.2c-.6.1-1.2 1-1.2 2 0 2.2 3.1 5.6 6 6.8 1.8.7 3.5.4 4-1 .2-.5.2-.9-.2-1.1l-2.5-1.2c-.4-.2-.6-.1-.9.2l-.7.9c-.2.2-.5.2-.8 0-1-.5-2.1-1.6-2.7-2.6-.2-.3-.2-.5 0-.7l.7-.8c.2-.2.2-.5.1-.8l-1-2c-.2-.4-.5-.5-.8-.4z',
  phone:'M7 3H4c-2 8 9 19 17 17v-4l-5-2-2 2a15 15 0 0 1-6-6l2-2z'
};
const icon = key => '<svg class="ic" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' + paths[key] + '"/></svg>';
const theme = localStorage.getItem('eq-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
const themeDrawer=$('.theme-drawer');
const themeHandle=$('#theme');
const themeChoices=$('#theme-choices');
function applyTheme(value) {
  document.documentElement.dataset.theme=value;
  themeHandle.innerHTML=icon(value==='dark'?'moon':'sun');
  themeChoices.querySelectorAll('button').forEach(button=>{
    button.setAttribute('aria-pressed',String(button.dataset.themeValue===value));
  });
}
function showThemeDrawer(open) {
  themeDrawer.classList.toggle('is-open',open);
  themeHandle.setAttribute('aria-expanded',String(open));
  themeChoices.inert=!open;
}
applyTheme(theme);
showThemeDrawer(false);
themeHandle.onclick=()=>showThemeDrawer(!themeDrawer.classList.contains('is-open'));
themeChoices.onclick=event=>{
  const button=event.target.closest('[data-theme-value]');
  if(!button) return;
  const value=button.dataset.themeValue;
  localStorage.setItem('eq-theme',value);
  applyTheme(value);
  showThemeDrawer(false);
  themeHandle.focus({preventScroll:true});
};
let themeStart;
let ignoreThemeClickUntil=0;
themeHandle.addEventListener('pointerdown',event=>{
  themeStart=event.clientX;
  themeHandle.setPointerCapture(event.pointerId);
});
themeHandle.addEventListener('pointerup',event=>{
  if(themeStart===undefined) return;
  const delta=event.clientX-themeStart;
  themeStart=undefined;
  if(Math.abs(delta)<18) return;
  ignoreThemeClickUntil=Date.now()+350;
  showThemeDrawer(delta<0);
});
themeHandle.addEventListener('pointercancel',()=>{themeStart=undefined;});
themeHandle.addEventListener('click',event=>{
  if(Date.now()<ignoreThemeClickUntil) event.stopImmediatePropagation();
},true);
document.addEventListener('pointerdown',event=>{
  if(!themeDrawer.contains(event.target)) showThemeDrawer(false);
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && themeDrawer.classList.contains('is-open')) {
    showThemeDrawer(false);
    themeHandle.focus({preventScroll:true});
  }
});
const loading = '<div class="app-loading" role="status"><img src="./assets/img/adsea-loading.webp" alt="Yüklənir…" width="144" height="144"></div>';
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let recovering = new URLSearchParams(location.hash.slice(1)).get('type')==='recovery';
db?.auth.onAuthStateChange(event=>{ if(event==='PASSWORD_RECOVERY') recovering=true; });
let session, profile, districts = [], leaflet, routeGeneration = 0, authMode = 'login', toastTimer, reportDraft;
const b = (label, href, key) => '<a class="button" href="#' + href + '">' + (key ? icon(key) : '') + label + '</a>';
const page = (title, extra = '') => '<div class="page-head"><h1>' + title + '</h1>' + extra + '</div>';
const options = (o, selected) => Object.entries(o).map(([id,name]) => '<option value="' + esc(id) + '"' + (String(id) === String(selected) ? ' selected' : '') + '>' + esc(name) + '</option>').join('');
const districtOptions = selected => districts.map(d=>'<option value="'+d.id+'"'+
  (String(selected)===String(d.id)?' selected':'')+'>'+esc(d.name+(d.area_kind && !d.name.endsWith('şəhəri') && d.area_kind!=='şəhər rayonu' ? ' · '+d.area_kind : ''))+'</option>').join('');
const district = id => districts.find(d => d.id === id);
const field = (label, name, type, attrs = '') => '<label>' + label + '<input name="' + name + '" type="' + type + '" ' + attrs + '></label>';
const passwordField = (title, autocomplete) => '<div class="password-wrap"><label>' + title +
  '<input name="password" type="password" required autocomplete="' + autocomplete + '"' +
  (autocomplete==='new-password'?' minlength="8"':'') + '></label>' +
  '<button type="button" class="password-toggle" aria-label="Şifrəni göstər" aria-pressed="false">' + icon('eye') + '</button></div>';
view.addEventListener('click',event=>{
  const toggle=event.target.closest('.password-toggle');
  if (!toggle) return;
  const input=toggle.previousElementSibling.querySelector('input');
  const show=input.type==='password';
  input.type=show?'text':'password';
  toggle.innerHTML=icon(show?'eyeoff':'eye');
  toggle.setAttribute('aria-pressed',show);
  toggle.setAttribute('aria-label',show?'Şifrəni gizlət':'Şifrəni göstər');
});
view.addEventListener('invalid',event=>{
  event.preventDefault();
  const field=event.target;
  const label=field.closest('label')?.firstChild?.textContent.trim() || 'Məlumat';
  const message=field.validity.valueMissing?'Bu sahəni doldurun.':
    field.validity.typeMismatch?'Düzgün e-poçt ünvanı daxil edin.':
    field.validity.tooShort?'Daha uzun dəyər daxil edin.':'Dəyərin formatını və həddini yoxlayın.';
  const form=field.form;
  if (!form?.querySelector(':invalid') || form.querySelector(':invalid')===field) {
    (field.classList.contains('select-native') ? field.nextElementSibling : field).focus();
    notify(label + ' · ' + message);
  }
},true);
const select = (label, name, choices) => '<label>' + label + '<select name="' + name + '" required>' + choices + '</select></label>';
const data = async promise => { const res = await promise; if (res.error) throw res.error; return res.data; };
const rpc = (name, args) => data(db.rpc('eq_' + name, args));
const manager = () => ['admin','director','dispatcher'].includes(profile.role);
const code = r => 'EQ-' + String(r.number).padStart(6,'0');
const terminal = r => ['completed','rejected','archived'].includes(r.status);
const overdue = r => ['assigned','accepted','progress'].includes(r.status) && r.deadline && new Date(r.deadline) < new Date();
function badge(status) {
  const [label, sign] = statuses[status];
  return '<span class="badge ' + status + '" style="--badge:var(--status-' + status + ')"><span aria-hidden="true">' + sign + '</span>' + label + '</span>';
}
const date = time => time ? new Intl.DateTimeFormat('az-AZ',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Baku'}).format(new Date(time)) : '—';
function notify(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 4800);
}
function onForm(id, callback) {
  const form = $(id);
  form.onsubmit = async event => {
    event.preventDefault();
    const submit = event.submitter;
    if (submit) submit.disabled = true;
    try { await callback(new FormData(form),form); }
    catch (error) { notify(error.message || String(error)); }
    finally { if (submit) submit.disabled = false; }
  };
}
const go = route => location.hash.slice(1) === route ? render() : (location.hash = route);
function navLinks(route) {
  const list = profile.role === 'citizen'
    ? [['home','Ana səhifə','home'],['reports','Müraciətlər','list'],['notifications','Bildirişlər','bell'],['profile','Profil','user']]
    : [['home',profile.role==='dispatcher'?'Qəbul paneli':manager()?'İcmal':'İş paneli','home'],['reports',manager()?'Müraciətlər':'Tapşırıqlar','list'],['map','Xəritə','map'], ...(manager() ? [['analytics','Hesabat','chart']] : []), ...(profile.role === 'admin' ? [['admin','İdarəetmə','admin']] : []), ...(profile.role==='director' ? [['staff','Əməkdaşlar','user']] : []), ...(['director','dispatcher'].includes(profile.role) ? [['groups','Məsul qruplar','list']] : []),['notifications','Bildirişlər','bell'],['profile','Profil','user']];
  nav.innerHTML = list.map(([path,label,key]) => '<a href="#' + path + '"' + (route === path ? ' aria-current="page"' : '') + '>' + icon(key) + '<span>' + label + '</span>' + (path === 'notifications' ? '<span class="count" id="unread" hidden></span>' : '') + '</a>').join('');
}
async function init() {
  if (!db) throw Error('Əlaqə modulu yüklənmədi. İnternet bağlantısını yoxlayın.');
  session = (await data(db.auth.getSession())).session;
  [districts,profile] = await Promise.all([
    data(db.from('eq_districts').select().order('name')),
    session ? data(db.from('eq_profiles').select().eq('id',session.user.id).maybeSingle()) : null
  ]);
  districts.sort((a,b)=>a.name.localeCompare(b.name,'az'));
  const seed=session?.user.user_metadata?.eq_signup;
  if (session && !profile && seed && !recovering && districts.some(d=>d.id===seed.district)) {
    await rpc('profile',{p_name:seed.name,p_phone:seed.phone,p_district:seed.district});
    profile=await data(db.from('eq_profiles').select().eq('id',session.user.id).maybeSingle());
  }
  if (!recovering) {
    const files={citizen:'vetendas.html',dispatcher:'dispetcer.html',engineer:'icraci.html',deputy:'icraci.html',crew:'icraci.html',director:'rehber.html',admin:'administrator.html'};
    const target=profile ? files[profile.role] : 'index.html';
    const current=location.pathname.split('/').pop() || 'index.html';
    if (target && current!==target) {
      location.replace('./'+target+(profile && current==='index.html' ? location.hash : ''));
      return;
    }
  }
  await render();
}
const previewUrls = new Set();
let renderedRoute;
history.scrollRestoration = 'manual';
async function render() {
  const generation = ++routeGeneration;
  for (const url of previewUrls) URL.revokeObjectURL(url);
  previewUrls.clear();
  if (leaflet) { leaflet.remove(); leaflet = null; }
  const route = location.hash.slice(1) || 'home';
  if (renderedRoute !== route) {
    renderedRoute=route;
    window.scrollTo(0,0);
  }
  $('#identity').innerHTML = profile ? '<span>'+esc(profile.role==='admin' ? roles.admin :
    (district(profile.district_id)?.name || '')+' · '+roles[profile.role])+'</span><strong>'+esc(profile.full_name)+'</strong>' : '';
  nav.hidden = !profile || recovering;
  if (recovering && session) return recoveryPage();
  if (!session) {
    if (recovering) {
      recovering=false;
      authMode='recover';
      notify('Bərpa keçidi etibarsızdır və ya vaxtı bitib. Yeni keçid istəyin.');
    }
    return auth();
  }
  if (!profile) return profilePage(true);
  view.oninput = null;
  navLinks(route.startsWith('report/') ? 'reports' : route);
  view.innerHTML = loading;
  try {
    if (route === 'home') return await home(generation);
    if (route === 'office' && profile.role==='citizen') return await officeMap(generation);
    if (route === 'new' && profile.role === 'citizen') return newReport();
    if (route === 'profile') return profilePage(false);
    if (route === 'reports' || route === 'map' || (route === 'analytics' && manager())) {
      const reports = await getReports();
      if (generation !== routeGeneration) return;
      if (route === 'reports') return reportsPage(reports);
      if (route === 'map') return mapPage(reports);
      return analytics(reports);
    }
    if (route.startsWith('report/')) return await reportDetail(route.slice(7), generation);
    if (route === 'notifications') return await notifications(generation);
    if (route === 'admin' && profile.role === 'admin') return await admin(generation);
    if (route === 'groups' && ['director','dispatcher'].includes(profile.role)) {
      const groups=await data(db.from('eq_groups').select('id,name').eq('active',true).eq('district_id',profile.district_id).order('name'));
      if (generation===routeGeneration) view.innerHTML=page('Məsul qruplar') +
        '<section class="panel"><h2>'+esc(district(profile.district_id)?.name)+'</h2>'+groupList(groups)+'</section>';
      return;
    }
    if (route === 'staff' && profile.role === 'director') {
      const staff=await rpc('staff_tree');
      if(generation===routeGeneration) view.innerHTML=page('İdarənin əməkdaşları')+staffTree(staff,[district(profile.district_id)]);
      return;
    }
    go('home');
  } catch (error) {
    if (generation === routeGeneration) errorView(error);
  } finally {
    if (generation === routeGeneration && route !== 'notifications') updateUnread(generation).catch(() => {});
  }
}
function errorView(error) {
  view.innerHTML = '<section class="panel"><h1>Məlumat açıla bilmədi</h1><p>' + esc(error.message) + '</p><button id="retry">Yenidən yoxla</button></section>';
  $('#retry').onclick = () => init().catch(errorView);
}
function normalizedPhone(value) {
  const digits=String(value || '').replace(/[^0-9]/g,'');
  const national=digits.length===12 && digits.startsWith('994') ? digits.slice(3) :
    digits.length===10 && digits.startsWith('0') ? digits.slice(1) : digits;
  if(!/^[0-9]{9}$/.test(national)) throw Error('Telefonu +994501234567 formatında yazın.');
  return '+994'+national;
}
function recoveryPage() {
  view.innerHTML=page('Yeni şifrə seç')+'<section class="panel auth"><form id="recover-update">'+
    passwordField('Yeni şifrə','new-password')+'<button>Şifrəni yenilə</button></form></section>';
  onForm('#recover-update',async values=>{
    await data(db.auth.updateUser({password:values.get('password')}));
    recovering=false;
    await data(db.auth.signOut());
    authMode='login';
    history.replaceState(null,'',new URL('./',location.href));
    notify('Şifrə yeniləndi. Yeni şifrə ilə daxil olun.');
    await init();
  });
}
function auth() {
  const signup=authMode==='signup';
  const recovery=authMode==='recover';
  const email=field('E-poçt','email','email','required autocomplete="email" autocapitalize="none"');
  view.innerHTML='<section class="panel auth"><h1 class="auth-brand"><img src="./assets/img/eqaza-badge.webp" alt="e-Qəza"></h1>'+
    '<div class="switch"><button id="login" class="'+(signup || recovery?'ghost':'')+'">Daxil ol</button><button id="signup" class="'+
    (signup?'':'ghost')+'">Qeydiyyat</button></div><form id="auth">'+
    (signup ? '<div class="coordinate-fields">'+field('Ad','first_name','text','required maxlength="59" autocomplete="given-name"')+
    field('Soyad','last_name','text','required maxlength="60" autocomplete="family-name"')+'</div>'+
    field('Telefon','phone','tel','required autocomplete="tel" placeholder="+994501234567"')+
    select('Yaşayış rayonu','district','<option value="">Rayon və ya şəhər seç</option>'+districtOptions()) : '')+
    email+(recovery?'':passwordField('Şifrə',signup?'new-password':'current-password'))+
    (signup?'<label class="check"><input name="consent" required type="checkbox">Müraciətin göndərilməsi üçün məlumatlarımın işlənməsinə razıyam.</label>':'')+
    '<button type="submit">'+(signup?'Qeydiyyatdan keç':recovery?'Bərpa keçidi göndər':'Daxil ol')+'</button></form>'+
    (!signup&&!recovery?'<button class="ghost" id="forgot" type="button">Şifrəni unutdum</button>':'')+
    '<p id="auth-info" class="muted" aria-live="polite"></p></section>';
  $('#signup').onclick=()=>{authMode='signup';auth();};
  $('#login').onclick=()=>{authMode='login';auth();};
  if($('#forgot')) $('#forgot').onclick=()=>{authMode='recover';auth();};
  onForm('#auth',async values=>{
    const email=String(values.get('email')).trim();
    const redirectTo=new URL('./',location.href).href;
    if(recovery) {
      await data(db.auth.resetPasswordForEmail(email,{redirectTo}));
      $('#auth-info').textContent='Hesab mövcuddursa, bərpa keçidi e-poçta göndəriləcək.';
      return;
    }
    const credentials={email,password:values.get('password')};
    const seed=signup?{name:(values.get('first_name').trim()+' '+values.get('last_name').trim()).trim(),
      phone:normalizedPhone(values.get('phone')),district:Number(values.get('district'))}:null;
    if(seed && (!values.get('first_name').trim() || !values.get('last_name').trim())) throw Error('Ad və soyadı doldurun.');
    const result=signup ? await data(db.auth.signUp({...credentials,options:{emailRedirectTo:redirectTo,data:{eq_signup:seed}}})) :
      await data(db.auth.signInWithPassword(credentials));
    if(result.session) { await init(); return; }
    $('#auth-info').textContent='E-poçt təsdiqi aktivdir. Qeydiyyatı bitirmək üçün göndərilən keçidi açın.';
  });
}
function profilePage(initial) {
  view.innerHTML = page(initial ? 'Profili tamamla' : 'Profil') +
    '<section class="panel"><form id="profile-form">' +
    '<div class="fields">' + field('Ad və soyad *','name','text','required maxlength="120" minlength="2" autocomplete="name" value="' + esc(profile?.full_name) + '"') +
    field('Telefon' + ((!profile || profile.role==='citizen')?' *':''),'phone','tel',((!profile || profile.role==='citizen')?'required ':'')+'placeholder="+994501234567" autocomplete="tel" value="' + esc(profile?.phone) + '"') +
    select('Yaşayış rayonu *','district','<option value="">Rayon seç</option>' + districtOptions(profile?.district_id)) + '</div><button type="submit">Yadda saxla</button></form></section>' +
    (!initial && profile?.role==='citizen' ?
      '<section class="panel citizen-rules"><h2>Müraciət qaydaları</h2><ul>'+
      '<li>Qəzanın baş verdiyi rayonu, ünvanı və xəritədə dəqiq nöqtəni göstərin.</li>'+
      '<li>Problemi qısa izah edin. Lazım gəlsə 3-dək şəkil və ya 30 saniyəyədək 1 video əlavə edin.</li>'+
      '<li>Foto və videoda başqalarının şəxsi məlumatlarının görünməməsinə diqqət edin.</li>'+
      '<li>Müraciətin vəziyyətini «Müraciətlər» bölməsindən izləyin.</li></ul></section>' : '') +
    (initial ? '' : '<section class="panel"><h2>Şifrəni dəyiş</h2><form id="password">' + passwordField('Yeni şifrə','new-password') + '<button>Şifrəni yenilə</button></form></section>') +
    '<div class="profile-actions"><button class="danger" id="sign-out">Hesabdan çıx</button></div>';
  if (profile && profile.role !== 'citizen') $('#profile-form select').disabled = true;
  onForm('#profile-form', async values => {
    await rpc('profile',{p_name:values.get('name'),p_phone:values.get('phone') ? normalizedPhone(values.get('phone')) : null,p_district:Number(values.get('district') || profile?.district_id)});
    notify('Profil yadda saxlanıldı.');
    if (initial) location.hash = 'home';
    await init();
  });
  if (!initial) onForm('#password', async (values,form) => {
    await data(db.auth.updateUser({password:values.get('password')}));
    form.reset();
    notify('Şifrə yeniləndi.');
  });
  $('#sign-out').onclick = async () => {
    try { await data(db.auth.signOut()); reportDraft = null; await init(); } catch (error) { notify(error.message); }
  };
}
const staffDistrictLocked=()=>!['admin','citizen'].includes(profile.role);
function reportDistrictFilter() {
  return staffDistrictLocked()
    ? field('Rayon','district','text','readonly value="'+esc(district(profile.district_id)?.name || '—')+'"')
    : select('Rayon','district','<option value="all">Bütün görünən rayonlar</option>'+districtOptions());
}
async function getReports() {
  const result = [];
  for (let offset=0; ; offset+=500) {
    let query=db.from('eq_reports').select('*').neq('status','draft');
    if(staffDistrictLocked()) query=query.eq('district_id',profile.district_id);
    const batch=await data(query.order('number',{ascending:false}).range(offset,offset+499));
    result.push(...batch);
    if (batch.length < 500) return result;
  }
}
function tile(label, path, key) { return '<a class="panel tile" href="#' + path + '">' + icon(key) + label + '</a>'; }
async function home(generation) {
  const [reports,latestDistricts]=await Promise.all([getReports(),
    profile.role==='citizen' ? data(db.from('eq_districts').select().order('name')) : null]);
  if (generation !== routeGeneration) return;
  if (latestDistricts) districts=latestDistricts.sort((a,b)=>a.name.localeCompare(b.name,'az'));
  if (profile.role !== 'citizen') {
    const role=profile.role;
    const inbox=role==='dispatcher' ? reports.filter(r=>['new','pending'].includes(r.status)) :
      ['engineer','deputy','crew'].includes(role) ? reports.filter(r=>!terminal(r)) : reports;
    const inboxTitle=role==='dispatcher'?'Qəbul və yönləndirmə növbəsi':manager()?'Son müraciətlər':'Aktiv tapşırıqlar';
    view.innerHTML = page(profile.role === 'admin' ? 'ADSEA · Ümumi icmal' : profile.role==='dispatcher' ? 'Müraciətlərin qəbul paneli' :
      profile.role==='director' ? 'Rayon rəhbərliyi' : 'Mənə təyin olunan işlər',
      '<p class="muted">' + roles[profile.role] + '</p>') + kpis(reports) +
      '<div class="grid">' + tile('Müraciətlər','reports','list') + tile('Qəza xəritəsi','map','map') +
      (manager() ? tile('İcra hesabatı','analytics','chart') : '') + (profile.role==='director'?tile('İdarənin əməkdaşları','staff','user'):'') + '</div>' +
      '<section class="panel"><h2>'+inboxTitle+'</h2>' + reportTable(inbox.slice(0,7)) + '</section>';
    return;
  }
  const d = district(profile.district_id);
  const office = district(d?.service_district_id) || d;
  const contact = (label,url,key) => '<a class="button office-action '+key+'"'+
    (url?' href="'+esc(url)+'"':' aria-disabled="true"')+'>'+icon(key)+label+'</a>';
  view.innerHTML = '<section class="hero citizen-hero"><div><p>' + esc(d?.name) + '</p><h1>Qəza bildir</h1><p>Su qəzasını aidiyyəti rayon idarəsinə göndər.</p></div>'+
    '<img class="crew-art" src="./assets/img/adsea-crew.webp" alt="">'+b('Yeni müraciət','new','water')+'</section>' +
    '<section class="panel"><h2>Rayon idarəsi ilə əlaqə</h2>'+(office?.office_name?'<p class="office-name">'+esc(office.office_name)+'</p>':'')+
    (office?.office_address?'<p class="muted">'+esc(office.office_address)+'</p>':'')+'<div class="office-actions">'+
    contact('Zəng et',office?.phone && 'tel:'+office.phone,'phone')+
    contact('WhatsApp',office?.whatsapp && 'https://wa.me/'+office.whatsapp.slice(1),'whatsapp')+
    contact('Konum',office?'#office':null,'map')+'</div></section>'+
    tile('Qəza xəritəsi','map','map')+
    '<section class="panel"><h2>Son müraciət</h2>' + reportTable(reports.slice(0,1)) + '</section>';
}
async function officeMap(generation) {
  const latest=await data(db.from('eq_districts').select().order('name'));
  if (generation!==routeGeneration) return;
  districts=latest.sort((a,b)=>a.name.localeCompare(b.name,'az'));
  const area=district(profile.district_id);
  const office=district(area?.service_district_id)||area;
  if (!office) return;
  view.innerHTML=page('Rayon idarəsinin konumu')+'<section class="panel"><h2>'+esc(office.office_name||office.name)+'</h2>'+
    (office.office_address?'<p class="muted">'+esc(office.office_address)+'</p>':'')+'<div id="office-location" class="map"></div>'+
    '<a class="button ghost office-map-launch" href="https://www.google.com/maps/search/?api=1&amp;query='+encodeURIComponent(office.lat+','+office.lng)+'" target="_blank" rel="noopener">Xəritə tətbiqində aç</a></section>';
  const point=[office.lat,office.lng];
  const map=createMap('office-location',point,16);
  if(map) L.marker(point).addTo(map).bindPopup(esc(office.office_name||office.name)).openPopup();
}
function reportTable(reports) {
  if (!reports.length) return '<p class="muted">Müraciət yoxdur.</p>';
  return '<div class="scroll"><table><thead><tr><th>№ / Müraciət</th><th>Rayon / Ünvan</th><th>Tarix</th><th>Status</th></tr></thead><tbody>' +
    reports.map(r => '<tr><td><a href="#report/' + r.id + '"><strong>' + code(r) + '</strong></a><br>' + esc(r.kind) + '</td><td>' +
    esc(district(r.incident_district_id)?.name) + '<br><small>' + esc(r.address) + '</small></td><td>' + date(r.created_at) + '</td><td>' +
    badge(r.status) + (overdue(r) ? ' ' + badge('overdue') : '') + '</td></tr>').join('') + '</tbody></table></div>';
}
function reportsPage(reports) {
  view.innerHTML = page(profile.role === 'citizen' ? 'Müraciətlərim' : 'Müraciətlər') +
    '<section class="panel"><div class="fields">' + field('Axtar','query','search','id="query" placeholder="Nömrə, növ və ya küçə"') +
    select('Status','status','<option value="all">Hamısı</option><option value="active">Aktiv</option><option value="closed">Tamamlanmış</option>' + options(Object.fromEntries(Object.entries(statuses).map(([k,v])=>[k,v[0]])))) +
    reportDistrictFilter() + '</div></section><section class="panel" id="report-results"></section>';
  const filter = () => {
    const q = $('#query').value.trim().toLocaleLowerCase('az');
    const status = $('select[name=status]').value;
    const d = staffDistrictLocked()?'all':$('[name=district]').value;
    $('#report-results').innerHTML = reportTable(reports.filter(r =>
      (d === 'all' || Number(d) === r.incident_district_id) &&
      (status === 'all' || (status === 'active' && !terminal(r)) || (status === 'closed' && terminal(r)) || status === r.status || (status === 'overdue' && overdue(r))) &&
      [code(r),r.kind,r.address].join(' ').toLocaleLowerCase('az').includes(q)));
  };
  view.oninput = event => { if (event.target.closest('.fields') && $('#report-results')) filter(); };
  filter();
}
function createMap(id, center, zoom) {
  const element = $('#' + id);
  if (!window.L || !element) {
    if (element) element.textContent = 'Xəritə xidməti yüklənmədi.';
    return null;
  }
  leaflet = L.map(element).setView(center,zoom);
  leaflet.attributionControl.setPrefix(false);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(leaflet);
  return leaflet;
}
function mapPage(reports) {
  const active = reports.filter(r => !terminal(r));
  const d = district(profile.district_id);
  view.innerHTML = page('Qəza xəritəsi','<p class="muted">Aktiv müraciətlərin küçə və qəza nöqtələri</p>') +
    '<section class="panel"><div id="map" class="map" aria-label="Aktiv qəza xəritəsi"></div></section><section class="panel">' + reportTable(active) + '</section>';
  const map = createMap('map',[d?.lat ?? 40.375,d?.lng ?? 47.126],13);
  if (!map) return;
  const markers = active.map(r => L.marker([r.lat,r.lng]).addTo(map).bindPopup(
    '<a href="#report/' + r.id + '">' + code(r) + '</a><br>' + esc(district(r.incident_district_id)?.name) + ' · ' + esc(r.address) + '<br>' + esc(statuses[r.status][0])));
  if (markers.length > 1) map.fitBounds(L.featureGroup(markers).getBounds(),{padding:[20,20],maxZoom:16});
  if (markers.length === 1) map.setView(markers[0].getLatLng(),16);
}
const allowed = EQMedia.extensions;
async function uploadFiles(id, stage, files) {
  const paths = [];
  try {
    for (const file of files) {
      const key = [id,stage,session.user.id,crypto.randomUUID() + '.' + allowed[file.type]].join('/');
      await data(db.storage.from('eq-media').upload(key,file,{contentType:file.type}));
      paths.push(key);
    }
  } catch (error) {
    if (paths.length) await db.storage.from('eq-media').remove(paths);
    throw error;
  }
  return paths;
}
function mediaPicker(imagesOnly=false) {
  const picker=(name,label,icons,accept,attrs='',accessibleLabel=label)=>
    '<label class="button ghost media-pick"><span class="picker-icons">'+icons.map(icon).join('')+'</span>'+label+
    '<input type="file" name="'+name+'" aria-label="'+accessibleLabel+'" accept="'+accept+'" '+attrs+'></label>';
  return '<div class="media-picker"><div class="actions">'+
    picker('gallery',imagesOnly?'Şəkil seç':'Seç',imagesOnly?['photo']:['photo','video'],
      imagesOnly?'image/*':'image/*,video/mp4,video/quicktime,video/webm','multiple',imagesOnly?'Şəkil seç':'Foto və ya video seç')+
    picker('camera','Foto çək',['camera'],'image/*','capture="environment"')+
    (imagesOnly?'':picker('video-camera','Video çək',['video'],'video/*','capture="environment"'))+
    '</div><small>Maksimum 3 şəkil'+(imagesOnly?' və ya daha az.':' və ya 30 saniyəlik 1 video.')+
    '</small><div class="media-selection" aria-live="polite"></div><p class="media-progress muted" aria-live="polite" hidden></p></div>';
}
function bindMedia(form,imagesOnly=false) {
  let files=[];
  let prepared;
  const picker=form.querySelector('.media-picker');
  const progress=picker.querySelector('.media-progress');
  const list=picker.querySelector('.media-selection');
  const isVideo=file=>file.type.startsWith('video/') || /\.(mov|mp4|webm)$/i.test(file.name);
  let urls=[];
  let revision=0;
  const decoded=new WeakMap();
  const decode=file=>{
    if (!decoded.has(file)) decoded.set(file,EQMedia.decodePhoto(file));
    return decoded.get(file);
  };
  const update=()=>{
    const current=++revision;
    for (const url of urls) {
      URL.revokeObjectURL(url);
      previewUrls.delete(url);
    }
    urls=[];
    list.replaceChildren(...files.map((file,index)=>{
      const card=document.createElement('figure');
      card.className='media-preview';
      const video=isVideo(file);
      const preview=document.createElement(video?'video':'img');
      const placeholder=document.createElement('span');
      placeholder.className='media-preview-state';
      placeholder.textContent='Hazırlanır…';
      if (video) {
        preview.controls=true;
        preview.playsInline=true;
        preview.preload='metadata';
      } else preview.alt=file.name;
      preview.hidden=true;
      (video?Promise.resolve(file):decode(file)).then(source=>{
        if(current!==revision || !form.isConnected) return;
        const url=URL.createObjectURL(source);
        urls.push(url);
        previewUrls.add(url);
        preview.src=url;
        preview.hidden=false;
        placeholder.hidden=true;
      }).catch(()=>{
        if(current===revision) placeholder.textContent='Şəkil açıla bilmədi';
      });
      const caption=document.createElement('figcaption');
      caption.textContent=file.name;
      caption.title=file.name;
      const button=document.createElement('button');
      button.type='button';
      button.className='media-remove';
      button.textContent='×';
      button.setAttribute('aria-label',file.name+' faylını sil');
      button.onclick=()=>{files.splice(index,1); prepared=null; update();};
      card.append(placeholder,preview,caption,button);
      return card;
    }));
  };
  for (const input of picker.querySelectorAll('input[type=file]')) input.onchange=()=>{
    const incoming=[...input.files];
    input.value='';
    if (!incoming.length) return;
    const next=[...files,...incoming];
    if (next.length>3 || (next.some(isVideo) && (imagesOnly || next.length!==1))) {
      notify('Maksimum 3 şəkil və ya 1 video seçin.');
      return;
    }
    files=next;
    prepared=null;
    update();
  };
  return async ()=>{
    if (prepared) return prepared;
    const selected=files.slice();
    picker.inert=true;
    progress.hidden=false;
    try {
      prepared=await EQMedia.prepare(await Promise.all(selected.map(file=>isVideo(file)?file:decode(file))),imagesOnly,message=>{progress.textContent=message;});
      if (!form.isConnected) throw Error('Əməliyyat dayandırıldı.');
      return prepared;
    } finally {picker.inert=false;progress.hidden=true;}
  };
}
function newReport() {
  const d = district(profile.district_id);
  view.innerHTML = page('Qəza bildir') + '<section class="panel"><form id="new-report"><div class="fields mobile-pairs">' +
    select('Sahə *','category','<option value="">Sahə seçin</option>') + select('Qəza növü *','kind','') +
    select('Qəza rayonu *','district',districtOptions(d?.id)) + field('Ünvan və küçə *','address','text','required minlength="3" maxlength="200"') + '</div>' +
    '<label>Açıqlama *<textarea name="description" required maxlength="100"></textarea><small id="characters">0 / 100</small></label>' +
    mediaPicker() +
    '<div><div class="actions"><button type="button" class="ghost" id="locate">' + icon('map') + 'Cari konumu götür</button><span class="muted">Xəritəyə toxunaraq nöqtəni seçə bilərsiniz.</span></div><div id="map" class="map"></div></div>' +
    '<div class="coordinate-fields">' + field('Enlik *','lat','number','required min="-90" max="90" step="any"') + field('Uzunluq *','lng','number','required min="-180" max="180" step="any"') + '</div><button>Göndər</button></form></section>';
  const map = createMap('map',[d?.lat ?? 40.375,d?.lng ?? 47.126],13);
  let mark;
  const pin = (lat,lng,center) => {
    if (!$('#new-report')) return;
    $('[name=lat]').value = Number(lat).toFixed(6);
    $('[name=lng]').value = Number(lng).toFixed(6);
    if (!map) return;
    if (mark) mark.setLatLng([lat,lng]); else mark = L.marker([lat,lng]).addTo(map);
    if (center) map.setView([lat,lng],16);
  };
  if (map) map.on('click', e => pin(e.latlng.lat,e.latlng.lng,false));
  $('select[name=district]').onchange = event => {
    const selected = district(Number(event.target.value));
    $('[name=lat]').value = ''; $('[name=lng]').value = '';
    if (mark) { mark.remove(); mark = null; }
    if (map && selected) map.setView([selected.lat,selected.lng],13);
    loadAreas().catch(error=>{if(reportForm.isConnected) notify(error.message);});
  };
  $('#locate').onclick = () => {
    const generation = routeGeneration;
    if (!navigator.geolocation) return notify('Bu cihazda GPS əlçatan deyil.');
    navigator.geolocation.getCurrentPosition(pos => {
      if (generation === routeGeneration) pin(pos.coords.latitude,pos.coords.longitude,true);
    }, () => notify('Konum alınmadı. Xəritədə nöqtəni seçin.'),{enableHighAccuracy:true,timeout:12000});
  };
  const reportForm=$('#new-report');
  const areaSelect=reportForm.elements.category;
  let areaRequest=0, areas=[];
  const updateKinds=()=>{
    const selected=areas.find(area=>String(area.id)===areaSelect.value);
    reportForm.elements.kind.innerHTML=selected ? kindsForArea(selected.name).map(kind=>'<option>'+esc(kind)+'</option>').join('') : '<option value="">Əvvəlcə sahə seçin</option>';
    EQControls.refresh();
  };
  async function loadAreas() {
    const request=++areaRequest;
    areaSelect.innerHTML='<option value="">Sahə seçin</option>';
    areaSelect.disabled=true;
    reportForm.classList.add('areas-loading');
    areas=[];
    updateKinds();
    const districtId=Number(reportForm.elements.district.value);
    try {
      const result=await rpc('report_areas',{p_district:districtId});
      if (!reportForm.isConnected || request!==areaRequest) return;
      areas=result;
      areaSelect.innerHTML=areas.length?'<option value="">Sahə seçin</option>'+options(Object.fromEntries(areas.map(area=>[area.id,area.name]))):
        '<option value="">Bu rayon üçün aktiv sahə yoxdur</option>';
    } catch (error) {
      if (!reportForm.isConnected || request!==areaRequest) return;
      areaSelect.innerHTML='<option value="">Sahələr yüklənmədi</option>';
      throw error;
    } finally {
      if(reportForm.isConnected && request===areaRequest) {
        areaSelect.disabled=false;
        reportForm.classList.remove('areas-loading');
        updateKinds();
      }
    }
  }
  areaSelect.onchange=updateKinds;
  loadAreas().catch(error=>notify(error.message));
  $('[name=description]').oninput = event => { $('#characters').textContent = event.target.value.length + ' / 100'; };
  const prepareMedia=bindMedia($('#new-report'));
  onForm('#new-report',async values => {
    if (!areas.some(area=>String(area.id)===values.get('category'))) throw Error('Aktiv sahə seçin.');
    const files=await prepareMedia();
    const args = {p_group:Number(values.get('category')),p_kind:values.get('kind'),p_district:Number(values.get('district')),
      p_address:values.get('address'),p_description:values.get('description'),p_lat:Number(values.get('lat')),p_lng:Number(values.get('lng'))};
    const signature = JSON.stringify(args);
    if (reportDraft?.signature !== signature) reportDraft = {signature,id:await rpc('draft_area',args)};
    const id = reportDraft.id;
    if (reportDraft.paths?.length) {
      await db.storage.from('eq-media').remove(reportDraft.paths);
    }
    reportDraft.paths = await uploadFiles(id,'initial',files);
    try { await rpc('action',{p_id:id,p_action:'submit',p_media:reportDraft.paths}); }
    catch (error) {
      const confirmed = await data(db.from('eq_reports').select('status').eq('id',id).maybeSingle());
      if (!confirmed || confirmed.status === 'draft') throw error;
    }
    reportDraft = null;
    notify('Müraciət rayon idarəsinə göndərildi.');
    go('report/' + id);
  });
}
async function reportDetail(id,generation) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw Error('Müraciət nömrəsi etibarsızdır.');
  let query=db.from('eq_reports').select('*').eq('id',id).neq('status','draft');
  if(staffDistrictLocked()) query=query.eq('district_id',profile.district_id);
  const r=await data(query.maybeSingle());
  if (!r) throw Error('Müraciət tapılmadı və ya giriş icazəniz yoxdur.');
  const executor = (['engineer','deputy'].includes(profile.role) && r.assignee_id === profile.id) || (profile.role === 'crew' && r.crew_id === profile.id);
  const active = !terminal(r);
  const canAssign = manager() && active;
  const canCrew = executor && profile.role !== 'crew' && ['assigned','accepted','progress'].includes(r.status);
  const [candidates,groups,events] = await Promise.all([
    canAssign || canCrew ? rpc('candidates') : [],
    canAssign ? data(db.from('eq_groups').select().eq('district_id',r.district_id).eq('active',true).order('name')) : [],
    data(db.from('eq_events').select().eq('report_id',id).order('id',{ascending:false}))
  ]);
  if (generation !== routeGeneration) return;
  const action = (name,label,style='ghost') => '<button class="' + style + '" data-action="' + name + '">' + label + '</button>';
  const people = candidates.filter(p => p.district_id === r.district_id && ['engineer','deputy','crew'].includes(p.role));
  const peopleOptions = (items,selected) => '<option value="">Seçin</option>' + options(Object.fromEntries(items.map(p=>[p.id,p.full_name + ' · ' + roles[p.role]])),selected);
  view.innerHTML = page(code(r) + ' · ' + esc(r.kind),badge(r.status) + (overdue(r) ? ' ' + badge('overdue') : '')) +
    '<section class="panel"><p><strong>' + esc(district(r.incident_district_id)?.name) + ' · ' + esc(r.address) + '</strong></p><p>' + esc(r.description) + '</p>' + (r.district_id !== r.incident_district_id ? '<p>Aidiyyəti idarə · ' + esc(district(r.district_id)?.name) + '</p>' : '') + '<p class="muted">' +
    esc(r.requested_group_name || categories[r.category]) + ' · ' + date(r.created_at) + (r.deadline ? ' · Son müddət ' + date(r.deadline) : '') + (r.priority ? ' · ' + ({normal:'Normal',high:'Yüksək',urgent:'Təcili'}[r.priority]) : '') + '</p>' +
    (profile.role !== 'citizen' ? '<p>Müraciət edən ' + esc(r.reporter_name) + ' · <a href="tel:' + esc(r.reporter_phone) + '">' + esc(r.reporter_phone) + '</a></p>' : '') +
    (r.note ? '<p><strong>İcra qeydi / səbəb</strong><br>' + esc(r.note) + '</p>' : '') +
    '<div id="attachments"></div><div id="map" class="map"></div><small>' + r.lat.toFixed(6) + ', ' + r.lng.toFixed(6) + '</small></section>' +
    (canAssign ? '<section class="panel"><h2>Məsul şəxsə yönləndir</h2><form id="assign"><div class="fields">' +
      select('Məsul qrup','group','<option value="">Seçin</option>' + options(Object.fromEntries(groups.map(g=>[g.id,g.name])),r.group_id || r.requested_group_id)) +
      select('İcraçı','target',peopleOptions(people,r.assignee_id)) + select('Prioritet','priority',options({normal:'Normal',high:'Yüksək',urgent:'Təcili'},r.priority)) +
      field('İcra müddəti','deadline','datetime-local','required') + '</div><button>Yönləndir</button></form></section>' : '') +
    (canCrew ? '<section class="panel"><h2>Briqada təyin et</h2><form id="crew">' +
      select('Briqada','target',peopleOptions(people.filter(p=>p.role==='crew'),r.crew_id)) + '<button>Təyin et</button></form></section>' : '') +
    (profile.role === 'admin' && active ? '<section class="panel"><h2>Başqa rayona yönləndir</h2><form id="route">' +
      select('Aidiyyəti rayon','district',districtOptions(r.district_id)) + '<button>Rayonu dəyiş</button></form></section>' : '') +
    '<section class="panel"><h2>İcra və tarixçə</h2><div class="actions">' +
    (manager() && r.status === 'new' ? action('pending','Gözləməyə al') : '') +
    (executor && r.status === 'assigned' ? action('accept','Qəbul et','') : '') +
    (executor && r.status === 'accepted' ? action('start','İşə başla','') : '') +
    (manager() && ['completed','rejected'].includes(r.status) ? action('archive','Arxivləşdir') : '') + '</div>' +
    (executor && r.status === 'progress' ? '<form id="complete"><label>Görülən işlər<textarea name="note" required maxlength="2000"></textarea></label>' +
      mediaPicker(true) + '<button>İcranı yekunlaşdır</button></form>' : '') +
    ((manager() || executor) && active ? '<details><summary>Rədd et</summary><form id="reject"><label>Rədd səbəbi<textarea name="note" required maxlength="2000"></textarea></label><button class="danger">Rədd et</button></form></details>' : '') +
    '<p class="muted"></p>' + events.map(e => '<p>' + badge(e.status) + ' <small>' + date(e.created_at) + '</small></p>').join('') + '</section>';
  const map = createMap('map',[r.lat,r.lng],16);
  if (map) L.marker([r.lat,r.lng]).addTo(map).bindPopup(esc(r.address));
  const act = async (name,args={}) => {
    await rpc('action',{p_id:id,p_action:name,...args});
    notify('Dəyişiklik yadda saxlanıldı.');
    if (generation === routeGeneration) {
      if (name === 'route') go('reports'); else await render();
    }
  };
  view.querySelectorAll('[data-action]').forEach(button => button.onclick = async () => {
    button.disabled = true;
    try { await act(button.dataset.action); } catch (error) { notify(error.message); }
    finally { button.disabled = false; }
  });
  if (canAssign) onForm('#assign',value => act('assign',{
    p_target:value.get('target'),p_group:Number(value.get('group')),p_priority:value.get('priority'),p_deadline:new Date(value.get('deadline') + ':00+04:00').toISOString()
  }));
  if (canCrew) onForm('#crew',value => act('crew',{p_target:value.get('target')}));
  if ($('#route')) onForm('#route',value => {
    const selected = Number(value.get('district'));
    if ((district(selected)?.service_district_id || selected) === r.district_id) throw Error('Başqa rayon seçin.');
    return act('route',{p_district:district(selected)?.service_district_id || selected});
  });
  if ($('#reject')) onForm('#reject',value => act('reject',{p_note:value.get('note')}));
  if ($('#complete')) {
    const prepareMedia=bindMedia($('#complete'),true);
    onForm('#complete',async value => {
    const files=await prepareMedia();
    const media = await uploadFiles(id,'result',files);
    try { await act('complete',{p_note:value.get('note'),p_media:media}); }
    catch (error) {
      if (media.length) await db.storage.from('eq-media').remove(media);
      throw error;
    }
    });
  }
  const items=[...r.media,...r.result_media];
  const deferred=outcome(r)==='completed';
  const videoPath=path=>/\.(mp4|webm|mov)$/i.test(path);
  const signedUrl=async path=>(await data(db.storage.from('eq-media').createSignedUrl(path,300))).signedUrl;
  const urls=deferred?[]:await Promise.all(items.map(path=>signedUrl(path).catch(()=>null)));
  if(generation!==routeGeneration) return;
  const mediaBlock=(heading,list,offset)=>list.length?'<h3>'+heading+'</h3><div class="media">'+list.map((path,index)=>{
    const itemIndex=offset+index;
    const video=videoPath(path);
    const url=urls[itemIndex];
    const preview=video?'<video muted playsinline preload="metadata" src="'+esc(url)+'"></video><span aria-hidden="true">▶</span>':
      '<img loading="lazy" src="'+esc(url)+'" alt="">';
    return '<button type="button" class="'+(url?'media-open':'ghost')+'" data-attachment="'+itemIndex+'" aria-label="'+
      (video?'Videoya bax':'Şəklə bax')+' '+(index+1)+'">'+
      (url?preview:icon(video?'video':'photo')+(video?'Videoya bax':'Şəklə bax')+' '+(index+1))+'</button>';
  }).join('')+'</div>':'';
  const attachments=$('#attachments');
  attachments.innerHTML=mediaBlock('Müraciətin mediası',r.media,0)+mediaBlock('İcra fotoları',r.result_media,r.media.length);
  attachments.onclick=event=>{
    const button=event.target.closest('[data-attachment]');
    if (!button || view.querySelector('.media-dialog[open]')) return;
    const path=items[Number(button.dataset.attachment)];
    openMedia(()=>signedUrl(path),videoPath(path));
  };
}
function openMedia(getUrl,video) {
  const dialog=document.createElement('dialog');
  dialog.className='media-dialog';
  dialog.setAttribute('aria-label',video?'Video':'Foto');
  dialog.innerHTML='<button type="button" class="media-close" aria-label="Bağla">×</button>'+
    '<div class="media-stage">'+loading+'<p class="media-error" hidden>Media açıla bilmədi.</p>'+
    (video?'<video controls autoplay playsinline hidden></video>':'<img class="media-full" alt="Müraciət fotosu" hidden>')+'</div>';
  const media=dialog.querySelector(video?'video':'.media-full');
  const status=dialog.querySelector('.app-loading');
  const fail=()=>{
    status.hidden=true;
    dialog.querySelector('.media-error').hidden=false;
  };
  media.addEventListener(video?'loadeddata':'load',()=>{
    status.hidden=true;
    media.hidden=false;
  },{once:true});
  media.addEventListener('error',fail,{once:true});
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onclick=event=>{if(event.target===dialog) dialog.close();};
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  view.append(dialog);
  dialog.showModal();
  getUrl().then(url=>{if(dialog.open) media.src=url;}).catch(()=>{if(dialog.open) fail();});
}
function kpis(reports) {
  return '<div class="grid kpi-grid">' + [
    ['Cəmi müraciət',reports.length],['Aktiv',reports.filter(r=>!terminal(r)).length],
    ['İcra edilib',reports.filter(r=>outcome(r)==='completed').length],['Gecikib',reports.filter(overdue).length],
    ['Rədd edilib',reports.filter(r=>outcome(r)==='rejected').length]
  ].map(([label,count])=>'<section class="panel"><small>' + label + '</small><strong class="kpi">' + count + '</strong></section>').join('') + '</div>';
}
const outcome = r => r.status === 'archived' ? r.archived_outcome : r.status;
const bakuFormat = new Intl.DateTimeFormat('az-AZ',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Asia/Baku'});
const bakuDay = value => {
  const parts = Object.fromEntries(bakuFormat.formatToParts(new Date(value)).map(({type,value})=>[type,value]));
  return [parts.year,parts.month,parts.day].join('-');
};
async function analytics(reports) {
  const generation = routeGeneration;
  const [people,groups] = await Promise.all([rpc('candidates'), readGroups()]);
  if (generation !== routeGeneration) return;
  const today = bakuDay(Date.now());
  view.innerHTML = page('İcra hesabatı') +
    '<section class="panel"><div class="fields mobile-pairs">' + field('Başlanğıc tarixi','from','date','value="' + today.slice(0,7) + '-01"') + field('Son tarix','to','date','value="' + today + '"') +
    reportDistrictFilter() +
    select('Tarix üzrə','basis',options({created:'Müraciət tarixi',assigned:'Təyinat tarixi'})) + '</div><p></p><button id="csv">CSV ixrac et</button></section><div id="stats"></div>';
  let csvRows = [];
  const filter = () => {
    const from = $('[name=from]').value;
    const to = $('[name=to]').value;
    const districtFilter=staffDistrictLocked()?String(profile.district_id):$('[name=district]').value;
    const basis = $('[name=basis]').value;
    const current = reports.filter(r => {
      const timestamp = basis === 'assigned' ? r.assigned_at : r.created_at;
      if (!timestamp) return false;
      const day = bakuDay(timestamp);
      return (!from || day>=from) && (!to || day<=to) && (districtFilter==='all' || Number(districtFilter)===r.district_id);
    });
    const heading = ['Rayon','İcraçı','Təyin edilib','İcra edilib','Rədd edilib','Gözləyir','İcradadır','İcra faizi'];
    const groupById=new Map(groups.map(group=>[group.id,group]));
    const areaKey=report=>{
      const assigned=groupById.get(report.group_id);
      if (assigned) return assigned.name;
      return report.requested_group_name || categories[report.category] || 'Digər';
    };
    const sectionsByName=new Set(groups.filter(g=>g.active && (districtFilter==='all' || g.district_id===Number(districtFilter))).map(g=>g.name));
    current.forEach(report=>sectionsByName.add(areaKey(report)));
    if (!sectionsByName.size) Object.values(categories).forEach(label=>sectionsByName.add(label));
    const sections=[...sectionsByName].sort((a,b)=>a.localeCompare(b,'az')).map(label=>{
      const byCategory=current.filter(r=>areaKey(r)===label);
      const visibleAreas=new Set(groups.filter(g=>g.active && g.name===label).map(g=>g.district_id));
      const rows = people.filter(p=>['engineer','deputy','crew'].includes(p.role) &&
        (districtFilter==='all' || p.district_id===Number(districtFilter)) &&
        (visibleAreas.has(p.district_id) || byCategory.some(r=>(r.crew_id || r.assignee_id)===p.id))).map(p => {
        const items = byCategory.filter(r=>(r.crew_id || r.assignee_id)===p.id);
        const summary = ['completed','rejected'].map(s=>items.filter(r=>outcome(r)===s).length);
        const waiting = items.filter(r=>['new','pending','assigned','accepted'].includes(r.status)).length;
        const progress = items.filter(r=>r.status==='progress').length;
        const percent = items.length ? Math.round(summary[0] / items.length * 100) : 0;
        return [district(p.district_id)?.name,p.full_name,items.length,...summary,waiting,progress,percent+'%'];
      });
      return {label,rows,reports:byCategory};
    });
    csvRows = [['Sahə',...heading],...sections.flatMap(section=>section.rows.map(row=>[section.label,...row]))];
    $('#stats').innerHTML = kpis(current) + sections.map(s => '<section class="panel"><h2>' + esc(s.label) + ' · ' + s.reports.length + '</h2><div class="scroll"><table><thead><tr>' +
      heading.map(name=>'<th>'+name+'</th>').join('') + '</tr></thead><tbody>' + s.rows.map(row=>'<tr>' + row.map((value,index)=>index===7
      ? '<td><strong>'+esc(value)+'</strong><div class="bar" aria-hidden="true"><i style="width:'+esc(value)+'"></i></div></td>'
      : '<td>'+esc(value)+'</td>').join('') + '</tr>').join('') + '</tbody></table></div></section>').join('');
  };
  view.oninput = () => { if ($('#stats')) filter(); };
  $('#csv').onclick = () => {
    const csv = '\uFEFFsep=;\r\n' + csvRows.map(row=>row.map(value=>{
      const s = String(value ?? '');
      return '"' + (/^[=+@\-\s]/.test(s) ? "'" : '') + s.replaceAll('"','""') + '"';
    }).join(';')).join('\r\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a'); link.href=url; link.download='e-qeza-icmal.csv'; link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  filter();
}
async function notificationData() {
  const events=await data(db.from('eq_events').select('id,report_id,status,created_at,eq_reports(number,kind)').order('id',{ascending:false}).limit(100));
  const ids=events.map(e=>e.id);
  const reads=ids.length ? await data(db.from('eq_reads').select('event_id').eq('user_id',profile.id).in('event_id',ids)) : [];
  const seen=new Set(reads.map(r=>r.event_id));
  return events.map(e=>({...e,seen:seen.has(e.id)}));
}
function unreadBadge(events) {
  const el=$('#unread');
  if (!el) return;
  const count=events.filter(e=>!e.seen).length;
  el.hidden=!count;
  el.textContent=count;
}
async function updateUnread(generation) {
  const events=await notificationData();
  if (generation===routeGeneration) unreadBadge(events);
}
async function notifications(generation) {
  const events=await notificationData();
  if (generation!==routeGeneration) return;
  unreadBadge(events);
  view.innerHTML=page('Bildirişlər') + '<section class="panel">' +
    (events.some(e=>!e.seen) ? '<button id="mark-all">Hamısını oxundu et</button><p></p>' : '') +
    (events.length ? events.map(e=>'<p>' + (e.seen?'':'<strong>• </strong>') + '<a href="#report/'+e.report_id+'">' +
      code(e.eq_reports) + ' · ' + esc(e.eq_reports.kind) + '</a> ' + badge(e.status) + ' <small>' + date(e.created_at) + '</small></p>').join('') : '<p class="muted">Bildiriş yoxdur.</p>') +
    '</section>';
  if ($('#mark-all')) $('#mark-all').onclick=async () => {
    try {
      await data(db.from('eq_reads').upsert(events.filter(e=>!e.seen).map(e=>({user_id:profile.id,event_id:e.id})),
        {onConflict:'user_id,event_id',ignoreDuplicates:true}));
      if (generation===routeGeneration) await render();
    } catch (error) { notify(error.message); }
  };
}
function staffTree(people, areas) {
  const staff=people.filter(p=>p.role!=='admin' && p.role!=='citizen');
  const branch=(person,team)=>'<li><strong>'+esc(person.full_name)+'</strong> <small>'+roles[person.role]+'</small>'+
    (team.some(p=>p.supervisor_id===person.id)?'<ul>'+team.filter(p=>p.supervisor_id===person.id).map(p=>branch(p,team)).join('')+'</ul>':'')+'</li>';
  return '<div id="staff-tree">'+areas.filter(Boolean).map(d=>{
    const team=staff.filter(p=>p.district_id===d.id);
    return '<section class="panel"><h2>'+esc(d.office_name || d.name)+'</h2>'+
      (team.length ? '<ul class="staff-tree">'+team.filter(p=>!p.supervisor_id || !team.some(x=>x.id===p.supervisor_id))
        .sort((a,b)=>Number(b.role==='director')-Number(a.role==='director')).map(p=>branch(p,team)).join('')+'</ul>'
        : '<p class="muted">Əməkdaş təyin edilməyib.</p>')+'</section>';
  }).join('')+'</div>';
}
function groupList(groups) {
  return groups.length ? '<ul class="group-list">'+groups.map(g=>'<li>'+esc(g.name)+'</li>').join('')+'</ul>' :
    '<p class="muted">Məsul qrup yoxdur.</p>';
}
async function adminUsers() {
  const users=[];
  for (let start=0; ; start+=500) {
    const batch=await data(db.rpc('eq_admin_users').range(start,start+499));
    users.push(...batch);
    if (batch.length<500) return users;
  }
}
async function readGroups() {
  const groups=[];
  for (let offset=0; ; offset+=500) {
    const batch=await data(db.from('eq_groups').select().order('id').range(offset,offset+499));
    groups.push(...batch);
    if(batch.length<500) return groups;
  }
}
async function admin(generation) {
  const [people,groups]=await Promise.all([adminUsers(),readGroups()]);
  if (generation!==routeGeneration) return;
  const phoneAttrs='pattern="[+][1-9][0-9]{7,14}" placeholder="+994501234567"';
  view.innerHTML=page('Mərkəzi idarəetmə') +
    '<section class="panel"><div class="district-head"><h2>Rayon idarələri</h2><button type="button" id="new-district">Yeni rayon əlavə et</button></div>' +
    '<form id="district" hidden><h3 id="district-title">Yeni rayon</h3><input type="hidden" name="id"><div class="fields">' +
    field('Rayon adı','name','text','required maxlength="100"') + field('İdarənin adı','office_name','text','maxlength="160"') +
    select('Xidmət göstərən digər idarə','service_area','<option value="">Öz idarəsi</option>'+districtOptions()) + field('Telefon','phone','tel',phoneAttrs) + field('WhatsApp','whatsapp','tel',phoneAttrs) +
    field('İdarənin ünvanı','office_address','text','maxlength="250" placeholder="Küçə və bina nömrəsi"') + '</div>' +
    '<div><button type="button" id="office-map-toggle" class="ghost" aria-expanded="false" aria-controls="office-map">'+icon('map')+' Xəritədə yer seç</button><div id="office-map" class="map" hidden></div></div>' +
    '<div class="district-coordinates"><div class="coordinate-fields">' +
    field('Xəritə mərkəzi · enlik','lat','number','required min="-90" max="90" step="any"') + field('Xəritə mərkəzi · uzunluq','lng','number','required min="-180" max="180" step="any"') +
    '</div><div class="actions"><button>Yadda saxla</button><button type="reset" class="ghost">Yeni rayon</button></div></div></form>' +
    '<details class="district-list"><summary>Rayon siyahısı · '+districts.length+'</summary><div class="scroll"><table><thead><tr><th>Rayon</th><th>İdarə</th><th>Ünvan</th><th>Telefon</th><th>WhatsApp</th><th>Məsul qruplar</th></tr></thead><tbody>' +
    districts.map(d=>'<tr><td><button class="ghost" type="button" data-district="'+d.id+'">'+esc(d.name)+'</button></td><td>'+esc(d.office_name || district(d.service_district_id)?.office_name || district(d.service_district_id)?.name || '—')+'</td><td>'+esc(d.office_address || '—')+'</td><td>'+esc(d.phone || '—')+'</td><td>'+esc(d.whatsapp || '—')+'</td><td>'+groups.filter(g=>g.district_id===d.id && g.active).length+'</td></tr>').join('') +
    '</tbody></table></div></details></section>' +
    '<section class="panel"><h2>Məsul qruplar</h2><form id="group"><div class="fields">' +
    select('Rayon','district',districtOptions(profile.district_id)) + select('Qrup','group','') + field('Qrup adı','name','text','required maxlength="100"') +
    '</div><div id="group-list"></div><div class="actions"><button id="group-save">Qrupu əlavə et</button><button type="button" class="ghost" id="group-toggle" hidden></button></div></form></section>' +
    '<section class="panel"><h2>İstifadəçilər və rollar</h2><p class="muted">İstifadəçi hesab yaradıb profilini tamamladıqdan sonra onu seçərək rol təyin edin.</p><form id="roles"><div class="fields">' +
    select('İstifadəçi','user','<option value="">Seçin</option>' + options(Object.fromEntries(people.filter(p=>p.role!=='admin').map(p=>[p.id,p.full_name])))) +
    select('Rol','role',options(Object.fromEntries(Object.entries(roles).filter(([key])=>key!=='admin')))) +
    select('Rayon','district',districtOptions()) + select('Birbaşa rəhbər','supervisor','') +
    '</div><button>Rolu təsdiqlə</button></form></section>'+
    '<section class="panel">'+select('İdarə ağacı üçün rayon','tree-area',districtOptions(profile.district_id))+'</section><div id="tree-result"></div>';
  const districtForm=$('#district');
  const userSelect=$('#roles select[name=user]');
  for (const option of userSelect.options) {
    const person=people.find(p=>p.id===option.value);
    if (!person) continue;
    option.dataset.details=[district(person.district_id)?.name || '—',person.full_name,person.phone || '—',
      person.email || '—',roles[person.role],person.id].join(' · ');
  }
  const mapContainer=$('#office-map');
  const mapToggle=$('#office-map-toggle');
  let officeMarker;
  const closeOfficeMap=()=>{
    if (leaflet) {leaflet.remove(); leaflet=null;}
    officeMarker=null;
    mapContainer.hidden=true;
    mapToggle.setAttribute('aria-expanded','false');
  };
  mapToggle.onclick=()=>{
    if (!mapContainer.hidden) {closeOfficeMap();return;}
    mapContainer.hidden=false;
    mapToggle.setAttribute('aria-expanded','true');
    const {lat,lng}=districtForm.elements;
    const hasPoint=lat.value!=='' && lng.value!=='' && lat.validity.valid && lng.validity.valid;
    const center=hasPoint ? [Number(lat.value),Number(lng.value)] : [40.35,47.8];
    const map=createMap('office-map',center,hasPoint?14:7);
    if (!map) return;
    const mark=(point)=>{
      lat.value=point.lat.toFixed(6);
      lng.value=point.lng.toFixed(6);
      if (officeMarker) officeMarker.setLatLng(point);
      else {
        officeMarker=L.marker(point,{draggable:true}).addTo(map);
        officeMarker.on('dragend',()=>mark(officeMarker.getLatLng()));
      }
    };
    if (hasPoint) mark(L.latLng(center));
    map.on('click',event=>mark(event.latlng));
  };
  $('#district select').required=false;
  $('#new-district').onclick=()=>{
    districtForm.hidden=false;
    districtForm.reset();
    districtForm.elements.name.focus();
  };
  view.querySelectorAll('[data-district]').forEach(btn=>btn.onclick=()=>{
    const d=district(Number(btn.dataset.district));
    districtForm.hidden=false;
    closeOfficeMap();
    for (const name of ['id','name','office_name','office_address','phone','whatsapp','lat','lng']) districtForm.elements[name].value=d[name] ?? '';
    districtForm.elements.service_area.value=d.service_district_id || '';
    EQControls.refresh();
    $('#district-title').textContent=d.name+' · redaktə';
    districtForm.elements.name.focus();
    districtForm.scrollIntoView({block:'start'});
  });
  districtForm.onreset=()=>{
    closeOfficeMap();
    $('#district-title').textContent='Yeni rayon';
  };
  onForm('#district',async value=>{
    const record={name:value.get('name').trim(),office_name:value.get('office_name').trim() || null,office_address:value.get('office_address').trim() || null,service_district_id:Number(value.get('service_area')) || null,phone:value.get('phone') || null,whatsapp:value.get('whatsapp') || null,
      lat:Number(value.get('lat')),lng:Number(value.get('lng'))};
    const id=value.get('id');
    const table=db.from('eq_districts');
    await data(id ? table.update(record).eq('id',Number(id)) : table.insert(record));
    notify('Rayon məlumatları saxlanıldı.');
    await init();
  });
  const form=$('#group');
  const updateGroup=()=>{
    const selection=form.elements.group.value;
    form.elements.name.value=groups.find(g=>g.id===Number(selection))?.name || '';
    $('#group-save').textContent=selection==='new'?'Qrupu əlavə et':'Dəyişikliyi saxla';
    const chosen=groups.find(g=>g.id===Number(selection));
    $('#group-toggle').hidden=!chosen;
    $('#group-toggle').textContent=chosen?.active?'Qeyri-aktiv et':'Aktiv et';
  };
  const groupOptions=()=>{
    const local=groups.filter(g=>g.district_id===Number(form.elements.district.value)).sort((a,b)=>a.name.localeCompare(b.name,'az'));
    form.elements.group.innerHTML='<option value="new">Yeni qrup</option>'+options(Object.fromEntries(local.map(g=>[g.id,g.name+(g.active?'':' · Qeyri-aktiv')])));
    $('#group-list').innerHTML=groupList(local.map(g=>({...g,name:g.name+(g.active?'':' · Qeyri-aktiv')})));
    updateGroup();
    EQControls.refresh();
  };
  form.elements.district.onchange=groupOptions;
  form.elements.group.onchange=updateGroup;
  groupOptions();
  onForm('#group',async value=>{
    const id=value.get('group');
    const area=Number(value.get('district'));
    const table=db.from('eq_groups');
    const name=value.get('name').trim();
    if (!name) throw Error('Qrupun adını yazın.');
    await data(id==='new' ? table.insert({district_id:area,name}) : table.update({name}).eq('id',Number(id)).eq('district_id',area));
    await reloadGroups(area);
    notify('Qrup yadda saxlanıldı.');
  });
  async function reloadGroups(area) {
    const updated=await data(db.from('eq_groups').select().eq('district_id',area).order('name'));
    groups.splice(0,groups.length,...groups.filter(g=>g.district_id!==area),...updated);
    if (!form.isConnected) return;
    const row=view.querySelector('[data-district="'+area+'"]')?.closest('tr');
    if (row) row.lastElementChild.textContent=updated.filter(g=>g.active).length;
    groupOptions();
  }
  $('#group-toggle').onclick=async event=>{
    const button=event.currentTarget;
    const chosen=groups.find(g=>g.id===Number(form.elements.group.value));
    if (!chosen) return;
    button.disabled=true;
    $('#group-save').disabled=true;
    try {
      await data(db.from('eq_groups').update({active:!chosen.active}).eq('id',chosen.id).eq('district_id',chosen.district_id));
      await reloadGroups(chosen.district_id);
      notify(chosen.active?'Qrup qeyri-aktiv edildi.':'Qrup aktiv edildi.');
    } catch(error) {notify(error.message);}
    finally {
      button.disabled=false;
      if(form.isConnected) $('#group-save').disabled=false;
    }
  };
  const roleForm=$('#roles');
  const updateSupervisors=selected=>{
    const role=roleForm.elements.role.value;
    const areaId=Number(roleForm.elements.district.value);
    const available=people.filter(p=>p.id!==roleForm.elements.user.value && p.district_id===areaId &&
      ((p.role==='director' && ['dispatcher','engineer','deputy','crew'].includes(role)) ||
       (['engineer','deputy'].includes(p.role) && role==='crew')));
    const control=roleForm.elements.supervisor;
    control.required=false;
    control.innerHTML='<option value="">Rəhbər seçilməyib</option>'+options(Object.fromEntries(available.map(p=>[p.id,p.full_name+' · '+roles[p.role]])),selected);
    EQControls.refresh();
  };
  roleForm.elements.role.onchange=()=>updateSupervisors();
  roleForm.elements.district.onchange=()=>updateSupervisors();
  updateSupervisors();
  const area=$('[name=tree-area]');
  const showTree=()=>{$('#tree-result').innerHTML=staffTree(people,[district(Number(area.value))]);};
  area.onchange=showTree;
  showTree();
  $('#roles select[name=user]').onchange=event=>{
    const p=people.find(person=>person.id===event.target.value);
    if (!p) return;
    $('#roles select[name=role]').value=p.role;
    $('#roles select[name=district]').value=p.district_id;
    updateSupervisors(p.supervisor_id);
  };
  onForm('#roles',async value=>{
    await rpc('staff_set',{p_user:value.get('user'),p_role:value.get('role'),p_district:Number(value.get('district')),p_supervisor:value.get('supervisor') || null});
    notify('Rol yeniləndi.');
    await render();
  });
}
addEventListener('hashchange', () => render().catch(errorView));
addEventListener('focus', () => {
  if (!profile || location.hash==='#new' || document.querySelector('dialog[open]')) return;
  if (location.hash==='#groups' || location.hash==='#analytics' ||
      (profile.role==='citizen' && ['', '#home', '#office'].includes(location.hash))) {
    init().catch(errorView);
  } else updateUnread(routeGeneration).catch(()=>{});
});
init().catch(errorView);
