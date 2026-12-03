/* ================= Familia: compartir el avance con papás o tutores =================
   El alumno decide: genera un código de 6 letras (dura 24 h) y su tutor lo escribe en el panel aparte
   (familia/index.html). Desde ese momento, cada vez que la app guarda, se sube un RESUMEN (no el estado completo)
   a Firestore y el panel lo ve en vivo. El alumno ve quién está ligado y puede quitarlo cuando quiera.
   Sin librerías: Firebase por REST (sesión anónima + Firestore), para no sumarle peso a la app.
   Reglas de seguridad en familia/firestore.rules. Configuración: FAM_CFG (vacía = la función aparece como «pronto»). */
var FAM_CFG={apiKey:"",projectId:""};
var FAM=(function(){
 var K="vocatlas_familia",F={};
 try{F=JSON.parse(localStorage.getItem(K)||"{}")||{}}catch(e){F={}}
 F.opt=F.opt||{cal:true};
 function keep(){try{localStorage.setItem(K,JSON.stringify(F))}catch(e){}}
 function on(){return !!(FAM_CFG.apiKey&&FAM_CFG.projectId)}
 var DB=function(){return "https://firestore.googleapis.com/v1/projects/"+FAM_CFG.projectId+"/databases/(default)/documents/"};

 /* ---- sesión anónima (Identity Toolkit) ---- */
 function token(){
  if(F.tok&&F.exp>Date.now()+60000)return Promise.resolve(F.tok);
  var u=F.ref?"https://securetoken.googleapis.com/v1/token?key="+FAM_CFG.apiKey:"https://identitytoolkit.googleapis.com/v1/accounts:signUp?key="+FAM_CFG.apiKey;
  var body=F.ref?"grant_type=refresh_token&refresh_token="+encodeURIComponent(F.ref):JSON.stringify({returnSecureToken:true});
  return fetch(u,{method:"POST",headers:{"Content-Type":F.ref?"application/x-www-form-urlencoded":"application/json"},body:body}).then(function(r){return r.json()}).then(function(j){
   var t=j.idToken||j.id_token;if(!t)throw new Error("sesion");
   F.tok=t;F.ref=j.refreshToken||j.refresh_token;F.uid=j.localId||j.user_id;F.exp=Date.now()+(+(j.expiresIn||j.expires_in)||3600)*1000;keep();return t})}
 function req(method,path,body,ka){return token().then(function(t){
  return fetch(DB()+path,{method:method,keepalive:!!ka,headers:{"Authorization":"Bearer "+t,"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined}).then(function(r){
   if(r.status===404&&method==="GET")return null;
   return r.text().then(function(x){var j=x?JSON.parse(x):{};if(!r.ok)throw Object.assign(new Error("fs "+r.status),{status:r.status,j:j});return j})})})}

 /* ---- el resumen que ve el tutor: solo lo necesario ---- */
 function hoy(){var d=new Date();return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
 function resumen(){
  var cal=F.opt.cal!==false,y=typeof yoMeta==="function"?yoMeta():null;
  var cs=MC().map(function(c){var p=progOf(c.id),s=cal&&typeof CLAR!=="undefined"?CLAR.score(c.id):null;
   return {id:c.id,n:c.name,a:c.area,co:c.color,d:p.done,t:p.total,r:cal&&S.rate[c.id]!=null?S.rate[c.id]:null,i:s==null?null:Math.round(s*10)/10}});
  var ip=null,L=(S.ip||[])[(S.ip||[]).length-1];
  if(cal&&L&&L.s){ip={t:L.t,s:L.s}}
  var act=F.act||{},A=[];for(var i=13;i>=0;i--){var d=new Date();d.setDate(d.getDate()-i);var k=d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);A.push(act[k]?1:0)}
  return {v:1,nick:S.nick||"",grado:S.grado?gradoName(S.grado):"",edo:edoName(),skin:skinName(S.skin||""),
   cl:clarity(),sellos:earnedStamps().length,rumbos:skinsWon().length,
   meta:y?{t:String(y.meta||"").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim().slice(0,160),p:Math.round((y.pr||0)*100)}:null,
   car:cs,ip:ip,act:A,cal:cal,last:Date.now()}}

 /* ---- subir: tras cada guardado (con espera corta) y al salir de la app ---- */
 var tm=0,busy=false,again=false;
 function push(ka){
  if(!on()||!F.share)return;
  if(busy){again=true;return}busy=true;
  var r=JSON.stringify(resumen());
  if(r===F.lastR&&!ka){busy=false;return}
  req("PATCH","alumnos/"+F.uid+"?updateMask.fieldPaths=r&updateMask.fieldPaths=t",{fields:{r:{stringValue:r},t:{timestampValue:new Date().toISOString()}}},ka)
   .then(function(){F.lastR=r;keep()}).catch(function(){})
   .then(function(){busy=false;if(again){again=false;push()}})}
 function touched(){
  F.act=F.act||{};var k=hoy();if(!F.act[k]){F.act[k]=1;var ks=Object.keys(F.act).sort();while(ks.length>20)delete F.act[ks.shift()];keep()}
  if(!F.share)return;clearTimeout(tm);tm=setTimeout(push,3000)}
 document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden"&&F.share){clearTimeout(tm);push(true)}});

 /* ---- código para el tutor ---- */
 var AB="ABCDEFGHJKMNPQRSTUVWXYZ23456789";
 function nuevoCodigo(n){n=n||0;var c="";var b=new Uint8Array(6);crypto.getRandomValues(b);for(var i=0;i<6;i++)c+=AB[b[i]%AB.length];
  return token().then(function(){return req("POST","codigos?documentId="+c,{fields:{a:{stringValue:F.uid},exp:{integerValue:String(Date.now()+864e5)}}})})
   .then(function(){F.share=1;F.code={c:c,exp:Date.now()+864e5};keep();F.lastR=null;push();return c})
   .catch(function(e){if(e.status===409&&n<4)return nuevoCodigo(n+1);throw e})}
 function tutores(){if(!F.uid)return Promise.resolve([]);return req("GET","alumnos/"+F.uid+"/tutores").then(function(j){
  return ((j&&j.documents)||[]).map(function(d){var f=d.fields||{};return {id:d.name.split("/").pop(),n:(f.n&&f.n.stringValue)||"Tutor",t:f.t&&f.t.timestampValue}})})}
 function quitar(id){return req("DELETE","alumnos/"+F.uid+"/tutores/"+id)}
 function dejar(){return tutores().then(function(L){return Promise.all(L.map(function(t){return quitar(t.id)}))})
  .then(function(){return F.code?req("DELETE","codigos/"+F.code.c).catch(function(){}):null})
  .then(function(){return req("DELETE","alumnos/"+F.uid)}).then(function(){F.share=0;F.code=null;F.lastR=null;keep()})}

 /* ---- pantalla (hoja) dentro de Yo ---- */
 function sub(){return !on()?"Muy pronto":F.share?"Compartiendo tu avance":"Nadie lo ve todavía"}
 function open(){
  var el=document.createElement("div");el.className="ui-sheet fm-sheet";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-labelledby","fmT");
  var close=uiLayer(el,true,function(){if(curView==="yo")renderYo(true)});
  function paint(L,msg){
   var c=F.code&&F.code.exp>Date.now()?F.code:null,h='<div class="grab"></div><h3 id="fmT">Tu familia</h3>';
   if(!on()){el.innerHTML=h+'<p>Pronto podrás compartir tu avance con tu mamá, papá o tutor. Ellos lo verán desde su propio celular.</p><button type="button" class="ui-btn is-block is-sec" data-a="x">Entendido</button>';return wire()}
   h+='<p>Tu tutor ve las carreras que exploras, tu avance y tu meta. Tú decides quién y cuándo.</p>';
   if(c)h+='<div class="fm-code" aria-label="Tu código: '+c.c.split("").join(" ")+'"><b class="num">'+c.c.slice(0,3)+'<i></i>'+c.c.slice(3)+'</b><span>Dile que entre a <u>'+esc(fmPanelUrl().replace(/^https?:\/\//,""))+'</u> y lo escriba. Vence en '+Math.max(1,Math.round((c.exp-Date.now())/36e5))+' h.</span></div>';
   if(L&&L.length)h+='<div class="fm-list"><div class="at-eb">Lo ven</div>'+L.map(function(t){return '<div class="fm-tut"><span class="pf-row-ic">'+ico("user")+'</span><b>'+esc(t.n)+'</b><button type="button" class="ui-btn is-sec fm-q" data-q="'+esc(t.id)+'">Quitar</button></div>'}).join("")+'</div>';
   if(F.share)h+='<div class="ui-row fm-opt"><div><b id="fmCalL">Compartir lo que calificas</b><span>Cuánto te late cada carrera y tu test de intereses</span></div><button type="button" class="ui-switch" role="switch" id="fmCal" aria-labelledby="fmCalL" aria-checked="'+(F.opt.cal!==false)+'"></button></div>';
   h+='<div class="fm-acts"><button type="button" class="ui-btn is-block" data-a="code">'+(c?"Otro código":"Crear código")+'</button>'+(F.share?'<button type="button" class="ui-btn is-block is-ghost" data-a="stop">Dejar de compartir</button>':'')+'</div>';
   if(msg)h+='<p class="fm-msg" role="status">'+esc(msg)+'</p>';
   el.innerHTML=h;wire()}
  function wire(){[].forEach.call(el.querySelectorAll("[data-a],[data-q]"),function(b){b.onclick=function(){var a=b.getAttribute("data-a"),q=b.getAttribute("data-q");b.disabled=true;
   if(a==="x")return close();
   if(a==="code")return nuevoCodigo().then(function(){load()},function(){paint(null,"No hay conexión. Intenta de nuevo.")});
   if(a==="stop")return dejar().then(function(){load("Ya nadie ve tu avance.")},function(){paint(null,"No hay conexión. Intenta de nuevo.")});
   if(q)return quitar(q).then(function(){load()},function(){b.disabled=false})}});
   var cb=el.querySelector("#fmCal");if(cb)cb.onclick=function(){var v=cb.getAttribute("aria-checked")!=="true";cb.setAttribute("aria-checked",v);F.opt.cal=v;keep();F.lastR=null;push()}}
  function load(msg){paint(null,msg);if(on()&&F.share)tutores().then(function(L){paint(L,msg)},function(){})}
  load()}
 function fmPanelUrl(){return location.origin+location.pathname.replace(/[^/]*$/,"")+"familia/"}
 return {touched:touched,push:push,open:open,sub:sub,on:on,_resumen:resumen}})();
/* cada guardado de la app avisa a Familia (sin tocar la función original) */
(function(){var s0=save;save=function(){s0.apply(this,arguments);try{FAM.touched()}catch(e){}}})();
