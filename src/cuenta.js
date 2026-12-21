/* ================= Cuenta: inicio de sesión, Premium por correo y avance en la nube =================
   - Se entra con correo y contraseña (REST de Identity Toolkit) o con Google (SDK de Firebase, se descarga solo al tocarlo).
     Firebase impide dos cuentas con el mismo correo. Se puede usar en cualquier dispositivo.
   - Premium es por CORREO: cada pago activa un correo en premium/{correo} (lo escribe solo el administrador:
     admin/premium.py o, más adelante, el cobro). La app solo lo lee, y las reglas exigen correo verificado,
     para que nadie se registre con el correo de quien pagó.
   - Cualquier otro correo puede entrar, pero en la versión gratis (CUENTA.LIBRES lecciones por carrera).
   - El estado completo (S) se respalda en cuentas/{uid}/datos/estado, así el avance sigue al alumno a otro dispositivo.
   - Sin conexión: si ya entró antes, la app abre normal (con el último Premium conocido) y sincroniza al volver la red.
   Configuración: CTA_CFG (la llena build.py desde familia/config.json; vacía = la app abre sin pedir cuenta). */
var CTA_CFG={apiKey:"",projectId:"",authDomain:"",appId:""};
var CUENTA=(function(){
 var K="vocatlas_cuenta",A={},SDKV="10.12.2",LIBRES=3;
 try{A=JSON.parse(localStorage.getItem(K)||"{}")||{}}catch(e){A={}}
 function keep(){try{localStorage.setItem(K,JSON.stringify(A))}catch(e){}}
 function on(){return !!(CTA_CFG.apiKey&&CTA_CFG.projectId)}
 function logged(){return !!(A.uid&&A.ref)}
 var DB=function(){return "https://firestore.googleapis.com/v1/projects/"+CTA_CFG.projectId+"/databases/(default)/documents/"};
 var IT="https://identitytoolkit.googleapis.com/v1/accounts:";

 /* ---- sesión ---- */
 function setSession(j){A.tok=j.idToken||j.id_token;A.ref=j.refreshToken||j.refresh_token||A.ref;A.uid=j.localId||j.user_id||A.uid;
  if(j.email)A.email=j.email;A.exp=Date.now()+(+(j.expiresIn||j.expires_in)||3600)*1000;keep()}
 function refresh(){
  return fetch("https://securetoken.googleapis.com/v1/token?key="+CTA_CFG.apiKey,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:"grant_type=refresh_token&refresh_token="+encodeURIComponent(A.ref)})
   .then(function(r){return r.json().then(function(j){if(!r.ok){var m=j.error&&j.error.message||"";if(/TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN/.test(m))expired();throw new Error(m||"token")}setSession(j);return A.tok})})}
 function token(force){
  if(!logged())return Promise.reject(Object.assign(new Error("sin sesión"),{code:"NO_SESSION"}));
  if(!force&&A.tok&&A.exp>Date.now()+60000)return Promise.resolve(A.tok);
  return refresh()}
 function auth(op,body){return fetch(IT+op+"?key="+CTA_CFG.apiKey,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)})
  .then(function(r){return r.json().then(function(j){if(!r.ok)throw Object.assign(new Error("auth"),{code:(j.error&&j.error.message)||"ERROR"});return j})})}
 /* Firestore por REST */
 function fs(method,path,body,ka){return token().then(function(t){
  return fetch(DB()+path,{method:method,keepalive:!!ka,headers:{"Authorization":"Bearer "+t,"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined}).then(function(r){
   if(r.status===404&&method==="GET")return null;
   return r.text().then(function(x){var j=x?JSON.parse(x):{};if(!r.ok)throw Object.assign(new Error("fs "+r.status),{status:r.status,j:j});return j})})})}
 function val(f){if(!f)return null;if("stringValue" in f)return f.stringValue;if("integerValue" in f)return +f.integerValue;if("timestampValue" in f)return Date.parse(f.timestampValue);if("booleanValue" in f)return f.booleanValue;return null}

 /* ---- Premium por correo ---- */
 /* premium/{correo en minúsculas}: {hasta: fecha} (sin «hasta» = sin vencimiento). Solo lo lee el dueño del correo verificado. */
 function premium(){return !on()||(!!A.prem&&(!A.prem.hasta||A.prem.hasta>Date.now()))}
 function cargaPremium(){
  if(!A.email)return Promise.resolve();
  /* el token nuevo trae «email_verified» actualizado */
  return token(true).then(function(){return auth("lookup",{idToken:A.tok})}).then(function(j){var u=j.users&&j.users[0];A.verif=!!(u&&u.emailVerified);keep();
   if(!A.verif){A.prem=null;keep();return}
   return fs("GET","premium/"+encodeURIComponent(A.email.toLowerCase())).then(function(d){
    A.prem=d?{hasta:d.fields&&d.fields.hasta?val(d.fields.hasta):null,num:d.fields&&d.fields.num?val(d.fields.num):null}:null;keep()},function(e){if(e&&e.status===403){A.prem=null;keep()}})})
   .then(function(){fire()},function(){})}
 var subs=[];function fire(){subs.forEach(function(f){try{f()}catch(e){}})}
 function verificar(){return token().then(function(t){return auth("sendOobCode",{requestType:"VERIFY_EMAIL",idToken:t})})}

 /* aviso de Premium: lo que no está en la versión gratis */
 function paywall(que){
  var el=document.createElement("div");el.className="ui-sheet ct-pay";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-labelledby","ctPT");
  var close=uiLayer(el,true);
  function paint(m){
   var nv=A.email&&!A.verif;
   el.innerHTML='<div class="grab"></div><div class="ct-pay-rb">'+rumboEl()+'</div><h3 id="ctPT">'+esc(que||"Esto es de Premium")+'</h3>'+
    '<p class="ct-price"><b class="num">$149</b><span>pago único</span></p><p>Todas las lecciones de todas las carreras y el panel para tu familia. Es para un correo.</p>'+
    (nv?'<p class="ct-note">Si ya pagaste con <b>'+esc(A.email)+'</b>, primero verifica tu correo.</p><button type="button" class="ui-btn is-block" data-a="ver">Mandar correo de verificación</button><button type="button" class="ui-btn is-block is-sec" data-a="re">Ya lo verifiqué</button>':
     '<p class="ct-note">Tu cuenta: <b>'+esc(A.email||"")+'</b></p><button type="button" class="ui-btn is-block is-sec" data-a="re">Ya pagué: revisar de nuevo</button>')+
    '<button type="button" class="ui-btn is-block is-ghost" data-a="x">Ahora no</button>'+(m?'<p class="ct-err is-ok" role="status">'+esc(m)+'</p>':'');
   el.querySelector(".rb").setAttribute("data-mood","wink");
   [].forEach.call(el.querySelectorAll("[data-a]"),function(b){b.onclick=function(){var a=b.getAttribute("data-a");b.disabled=true;
    if(a==="x")return close();
    if(a==="ver")return verificar().then(function(){paint("Te lo mandamos. Ábrelo y luego toca «Ya lo verifiqué».")},function(e){paint(msg(e))});
    if(a==="re")return cargaPremium().then(function(){if(premium()){close();if(typeof sfx==="function")sfx("premium");uiToast("¡Premium activo!","love")}else paint(A.email&&!A.verif?"Tu correo todavía no está verificado.":"Este correo todavía no tiene Premium.")})}})}
  paint()}

 /* ---- respaldo del avance ---- */
 var tm=0,busy=false,again=false,lastS="";
 function push(ka){
  if(!on()||!logged())return;
  if(busy){again=true;return}
  var s;try{s=JSON.stringify(S)}catch(e){return}
  if(s===lastS&&!ka)return;busy=true;
  fs("PATCH","cuentas/"+A.uid+"/datos/estado",{fields:{s:{stringValue:s},t:{timestampValue:new Date().toISOString()}}},ka)
   .then(function(){lastS=s},function(){})
   .then(function(){busy=false;if(again){again=false;push()}})}
 function touched(){if(!logged())return;clearTimeout(tm);tm=setTimeout(push,5000)}
 document.addEventListener("visibilitychange",function(){if(!logged())return;if(document.visibilityState==="hidden"){clearTimeout(tm);push(true)}else pull()});
 function hasProgress(o){return !!(o&&((o.pick&&o.pick.length)||(o.interests&&o.interests.length)||o.nick||(o.les&&Object.keys(o.les).length)))}
 function getRemote(){return fs("GET","cuentas/"+A.uid+"/datos/estado").then(function(d){var f=d&&d.fields;return f?{s:val(f.s),t:val(f.t)}:null})}
 /* al entrar: si la cuenta ya tiene avance guardado, ese manda; si no, se sube el de este dispositivo */
 function restore(){
  return getRemote().then(function(R){
   var remote=null;try{remote=R&&R.s?JSON.parse(R.s):null}catch(e){}
   if(hasProgress(remote)){var loc=null;try{loc=localStorage.getItem(KEY)}catch(e){}
    A.rt=R.t;keep();
    if(loc!==R.s){try{localStorage.setItem(KEY,R.s)}catch(e){}return "reload"}
    lastS=R.s;return "ok"}
   push();return "ok"})}
 /* al volver a la app: si otro dispositivo guardó algo más nuevo, se trae (solo si aquí no hay cambios sin subir) */
 var lastPull=0;
 function pull(){
  if(Date.now()-lastPull<30000||busy)return;lastPull=Date.now();
  var cur;try{cur=JSON.stringify(S)}catch(e){return}
  if(lastS&&cur!==lastS)return;
  getRemote().then(function(R){if(R&&R.s&&R.t>(A.rt||0)&&R.s!==cur){A.rt=R.t;keep();try{localStorage.setItem(KEY,R.s)}catch(e){}uiToast("Trayendo tu avance de otro dispositivo");setTimeout(function(){location.reload()},900)}},function(){})}

 /* ---- pantalla de entrada ---- */
 var ERR={EMAIL_EXISTS:"Ese correo ya tiene cuenta. Entra con él.",EMAIL_NOT_FOUND:"No hay cuenta con ese correo.",INVALID_PASSWORD:"Contraseña incorrecta.",INVALID_LOGIN_CREDENTIALS:"Correo o contraseña incorrectos.",INVALID_EMAIL:"Revisa el correo.",WEAK_PASSWORD:"La contraseña necesita al menos 6 caracteres.",USER_DISABLED:"Esta cuenta está desactivada.",TOO_MANY_ATTEMPTS_TRY_LATER:"Demasiados intentos. Espera unos minutos.",MISSING_PASSWORD:"Escribe tu contraseña.",
  "auth/popup-closed-by-user":"Se cerró la ventana de Google.","auth/cancelled-popup-request":"Se cerró la ventana de Google.","auth/popup-blocked":"El navegador bloqueó la ventana de Google.","auth/network-request-failed":"No hay conexión.","auth/account-exists-with-different-credential":"Ese correo ya entra con contraseña. Úsala abajo."};
 function msg(e){var c=e&&e.code||"";c=String(c).split(" ")[0].split(":")[0];return ERR[c]||ERR[e&&e.code]||(/network|Failed to fetch/i.test(e&&e.message)?"No hay conexión.":"Algo falló. Intenta de nuevo.")}
 var scr=null,mode="in",after=null;
 function screen(then){
  after=then;if(scr){scr.classList.add("on");return}
  scr=document.createElement("section");scr.id="cuenta";scr.className="on";scr.setAttribute("aria-labelledby","ctT");
  document.body.appendChild(scr);paint()}
 function paint(m,err){
  if(m)mode=m;var up=mode==="up",fg=mode==="fg";
  scr.innerHTML='<div class="ct-in"><div class="ct-rb">'+rumboEl()+'</div>'+
   '<h1 id="ctT">'+(fg?"Recupera tu cuenta":up?"Crea tu cuenta":"Entra a Vocatlas")+'</h1>'+
   (fg?'<p class="ct-p">Te mandamos un correo para cambiar tu contraseña.</p>':'')+
   (fg?'':'<button type="button" class="ui-btn is-block is-sec ct-g" id="ctG"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.8 3.6-4.9 6.7-4.9z"/></svg>Continuar con Google</button><div class="ct-or"><span>o con tu correo</span></div>')+
   '<form id="ctF" novalidate><div class="ui-field"><label for="ctE">Correo</label><input class="ui-input" id="ctE" type="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" required value="'+esc(A.lastEmail||"")+'"></div>'+
   (fg?'':'<div class="ui-field"><label for="ctP">Contraseña</label><input class="ui-input" id="ctP" type="password" autocomplete="'+(up?"new-password":"current-password")+'" minlength="6" required></div>')+
   '<p class="ct-err" id="ctX" role="alert">'+(err?esc(err):"")+'</p>'+
   '<button class="ui-btn is-block" id="ctGo">'+(fg?"Enviar correo":up?"Crear cuenta":"Entrar")+'</button></form>'+
   '<div class="ct-alt">'+(fg?'<button type="button" class="ui-btn is-ghost" data-m="in">Regresar</button>':
    (up?'<span>¿Ya tienes cuenta?</span><button type="button" class="ui-btn is-ghost" data-m="in">Entrar</button>':
     '<button type="button" class="ui-btn is-ghost" data-m="fg">Olvidé mi contraseña</button><button type="button" class="ui-btn is-ghost" data-m="up">Crear cuenta</button>'))+'</div></div>';
  var rb=scr.querySelector(".rb");if(rb)rb.setAttribute("data-mood",err?"meh":"happy");
  [].forEach.call(scr.querySelectorAll("[data-m]"),function(b){b.onclick=function(){paint(b.getAttribute("data-m"))}});
  var g=scr.querySelector("#ctG");if(g)g.onclick=function(){busy1(true);google().then(done,function(e){busy1(false);fail(e)})};
  scr.querySelector("#ctF").onsubmit=function(ev){ev.preventDefault();
   var em=scr.querySelector("#ctE").value.trim(),pw=scr.querySelector("#ctP");pw=pw?pw.value:"";A.lastEmail=em;keep();
   if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))return fail({code:"INVALID_EMAIL"});
   busy1(true);
   if(fg)return auth("sendOobCode",{requestType:"PASSWORD_RESET",email:em}).then(function(){busy1(false);paint("in");note("Listo. Revisa tu correo (y la carpeta de spam).")},function(e){busy1(false);fail(e)});
   auth(up?"signUp":"signInWithPassword",{email:em,password:pw,returnSecureToken:true}).then(function(j){setSession(j);if(up)verificar().catch(function(){});return done()},function(e){busy1(false);fail(e)})};
  setTimeout(function(){var f=scr&&scr.querySelector(A.lastEmail&&!fg?"#ctP":"#ctE");if(f&&matchMedia("(pointer:fine)").matches)f.focus({preventScroll:true})},60)}
 function busy1(b){if(!scr)return;[].forEach.call(scr.querySelectorAll("button,input"),function(x){x.disabled=b})}
 function fail(e){if(!scr)return;var x=scr.querySelector("#ctX");x.classList.remove("is-ok");x.textContent=msg(e);var rb=scr.querySelector(".rb");if(rb)rb.setAttribute("data-mood","meh");
  var c=e&&e.code||"",ip=/EMAIL|PASSWORD|CREDENTIALS/.test(c)?scr.querySelector(/PASSWORD/.test(c)?"#ctP":"#ctE"):null;if(ip){ip.setAttribute("aria-invalid","true");ip.oninput=function(){ip.removeAttribute("aria-invalid")}}}
 function note(t){var x=scr.querySelector("#ctX");x.textContent=t;x.classList.add("is-ok")}
 /* Google: el SDK se descarga solo aquí */
 var sdk=null;
 function loadSdk(){if(sdk)return sdk;var u="https://www.gstatic.com/firebasejs/"+SDKV+"/";
  sdk=Promise.all([import(u+"firebase-app.js"),import(u+"firebase-auth.js")]).then(function(m){var app=m[0].initializeApp({apiKey:CTA_CFG.apiKey,authDomain:CTA_CFG.authDomain,projectId:CTA_CFG.projectId,appId:CTA_CFG.appId},"vt");return {a:m[1],auth:m[1].getAuth(app)}});
  sdk.catch(function(){sdk=null});return sdk}
 function google(){return loadSdk().then(function(F){var p=new F.a.GoogleAuthProvider();p.setCustomParameters({prompt:"select_account"});
  return F.a.signInWithPopup(F.auth,p).then(function(r){var u=r.user;return u.getIdTokenResult().then(function(t){
   setSession({idToken:t.token,refreshToken:u.refreshToken,localId:u.uid,email:u.email,expiresIn:Math.max(60,Math.round((Date.parse(t.expirationTime)-Date.now())/1000))});F.a.signOut(F.auth).catch(function(){})})})})}
 /* ya con sesión: recupera el avance, revisa Premium y sigue */
 function done(){
  return restore().then(function(r){
    if(r==="reload"){location.reload();return}
    cargaPremium();
    busy1(false);scr.classList.remove("on");scr.classList.add("out");var s=scr;setTimeout(function(){s.remove()},400);scr=null;
    if(after){var f=after;after=null;f()}})
   .catch(function(e){busy1(false);fail(e)})}

 function expired(){A={lastEmail:A.lastEmail};keep();location.reload()}
 function logout(){
  var go=function(){
   ["vocatlas_v1","vocatlas_familia"].forEach(function(k){try{localStorage.removeItem(k)}catch(e){}});
   try{localStorage.setItem(K,JSON.stringify({lastEmail:A.email||A.lastEmail}))}catch(e){}
   location.reload()};
  /* antes de salir, sube lo último */
  clearTimeout(tm);var s="";try{s=JSON.stringify(S)}catch(e){}
  if(s&&s!==lastS)fs("PATCH","cuentas/"+A.uid+"/datos/estado",{fields:{s:{stringValue:s},t:{timestampValue:new Date().toISOString()}}}).then(go,go);else go()}

 function confirmOut(){
  var el=document.createElement("div");el.className="ui-modal";el.setAttribute("role","alertdialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-labelledby","ctOT");
  el.innerHTML=rumboEl()+'<h3 id="ctOT">¿Cerrar sesión?</h3><p>Tu avance queda guardado en tu cuenta. En este dispositivo se borra hasta que vuelvas a entrar.</p><div class="ct-acts"><button type="button" class="ui-btn is-block" data-a="out">Cerrar sesión</button><button type="button" class="ui-btn is-block is-ghost" data-a="x">Cancelar</button></div>';
  el.querySelector(".rb").setAttribute("data-mood","sad");
  var close=uiLayer(el,true);
  el.querySelector("[data-a=x]").onclick=close;
  el.querySelector("[data-a=out]").onclick=function(){this.disabled=true;logout()}}

 /* ---- la app pide cuenta antes de abrir ---- */
 function gate(then){
  if(!on())return then();
  if(logged()){then();if(navigator.onLine!==false)setTimeout(function(){cargaPremium();pull()},1500);return}
  screen(then)}
 return {on:on,logged:logged,gate:gate,token:token,uid:function(){return A.uid},email:function(){return A.email||""},verif:function(){return !!A.verif},
  premium:premium,num:function(){return on()&&premium()&&A.prem&&A.prem.num?A.prem.num:null},paywall:paywall,onChange:function(f){subs.push(f)},LIBRES:LIBRES,fs:fs,val:val,touched:touched,logout:logout,confirmOut:confirmOut}})();
/* cada guardado respalda el avance; y la app no abre sin cuenta */
(function(){var s0=save;save=function(){s0.apply(this,arguments);try{CUENTA.touched()}catch(e){}}})();
CUENTA.onChange(function(){if(curView==="yo")renderYo(true)});
(function(){var st=startApp;startApp=function(){var a=arguments,t=this;CUENTA.gate(function(){st.apply(t,a)})}})();
