/* ================= pasaporte =================
   Arriba, la página de datos de un pasaporte de verdad que se llena sola mientras contestas: cada dato se escribe
   letra por letra, abajo va la línea de máquina (P<MEX<ANA<<<) y cae un sello al completar cada cosa.
   Abajo, las preguntas en tarjetas numeradas. La página de datos tiene colores fijos (es un documento);
   las preguntas usan los colores del tema, así que se leen igual de día y de noche. */
var PAS=(function(){
 var GRID=[["sec3","3.º","secu"],["p1","1.º","prepa"],["p2","2.º","prepa"],["p3","3.º","prepa"],["fin","Egresé","de prepa"],["uni","Ya en","la uni"],["otro","Otro","grado"]];
 var MES=["ENE","FEB","MAR","ABR","MAY","JUN","JUL","AGO","SEP","OCT","NOV","DIC"];
 var shown={},tw={},t0=0;
 function plain(v){return String(v||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase().replace(/[^A-Z0-9 ]/g,"").trim()}
 function num(){var s=plain(S.nick)||"VOCATLAS",h=7;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%9973;return "VA"+String(1000+h).slice(-4)}
 function fecha(){var d=new Date();return ("0"+d.getDate()).slice(-2)+" "+MES[d.getMonth()]+" "+d.getFullYear()}
 function vals(){
  var g="";for(var i=0;i<GRID.length;i++)if(GRID[i][0]===S.grado)g=(GRID[i][1]+" "+GRID[i][2]).replace("Otro grado","Otro");
  var e=typeof edoName==="function"&&edoName()?edoName():(S.edo&&S.edo!==null&&S.edo===EDO_NONE?"Otro estado":"");
  var a=typeof S.edad==="number"?S.edad+" años":S.edad==="no"?"Sin decir":"";
  return {pcN:(S.nick||"").trim(),pcG:g,pcE:e,pcA:a};
 }
 function mrz(){
  var n=plain(S.nick).replace(/ +/g,"<");if(!n)n="";
  var l1=("P<MEX"+n+"<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<").slice(0,30);
  var g=(S.grado||"").toUpperCase().slice(0,4),a=typeof S.edad==="number"?("0"+S.edad).slice(-2):"<<";
  var l2=(num()+"<"+(g+"<<<<").slice(0,4)+a+"MEX"+(S.edo&&S.edo!==EDO_NONE?S.edo:"<<<")+"<<<<<<<<<<<<<<<<<<<<").slice(0,30);
  return l1+"\n"+l2;
 }
 function card(){
  var v=vals();
  function row(id,lab,cls){return '<div class="pc-f'+(cls?' '+cls:'')+'"><span>'+lab+'</span><b id="'+id+'" class="'+(v[id]?'':'pc-e')+'">'+(v[id]?esc(v[id]):'')+'</b></div>'}
  Object.keys(v).forEach(function(k){shown[k]=v[k]});t0=Date.now();
  setTimeout(function(){var c=document.getElementById("pcCard");if(c)c.classList.remove("pc-quiet")},700);
  return '<div class="pc pc-quiet" id="pcCard" aria-hidden="true">'+
   '<div class="pc-hd"><span class="pc-em">'+(typeof logo==="function"?logo():'')+'</span><span class="pc-tt"><b>Pasaporte</b><small>Estados Unidos Mexicanos · Vocatlas</small></span><span class="pc-no" id="pcNo">'+num()+'</span></div>'+
   '<div class="pc-body">'+
    '<div class="pc-ph"><i class="pc-ph-bg"></i>'+(typeof rumboEl==="function"?rumboEl("idle"):'')+'<span class="pc-ph-t">Explorador</span></div>'+
    '<div class="pc-fs">'+row("pcN","Nombre","pc-wide")+row("pcG","Grado")+row("pcE","Estado")+row("pcA","Edad")+
     '<div class="pc-f pc-sm"><span>Expedición</span><b>'+fecha()+'</b></div></div>'+
   '</div>'+
   '<pre class="pc-mrz" id="pcMrz">'+esc(mrz())+'</pre>'+
   '<i class="pc-holo"></i>'+
   '<span class="pc-st pc-st1" id="stN"><b>Nombre</b><small>registrado</small></span>'+
   '<span class="pc-st pc-st2" id="stG"><b>Grado</b><small>verificado</small></span>'+
   '<span class="pc-st pc-st3" id="stE"><b>MX</b><small>estado</small></span>'+
   '<span class="pc-st pc-big" id="stOK"><b>Listo para zarpar</b></span>'+
  '</div>';
 }
 /* escribe el texto letra por letra (solo lo que cambió) */
 function type(id,txt){
  var el=document.getElementById(id);if(!el)return;clearTimeout(tw[id]);
  var rm=typeof RM==="function"&&RM(),old=el.textContent;
  el.classList.toggle("pc-e",!txt);
  if(rm||!txt){el.textContent=txt;return}
  (function step(cur){
   /* primero borra lo que ya no coincide; luego escribe lo que falta */
   if(txt.indexOf(cur)!==0){cur=cur.slice(0,-1);el.textContent=cur;tw[id]=setTimeout(function(){step(cur)},14);return}
   if(cur.length<txt.length){cur=txt.slice(0,cur.length+1);el.textContent=cur;el.classList.remove("pc-tick");void el.offsetWidth;el.classList.add("pc-tick");tw[id]=setTimeout(function(){step(cur)},38);return}
  })(old);
 }
 function upd(){
  var v=vals();Object.keys(v).forEach(function(k){if(shown[k]!==v[k]){shown[k]=v[k];type(k,v[k])}});
  var m=document.getElementById("pcMrz");if(m)m.textContent=mrz();
  var no=document.getElementById("pcNo");if(no)no.textContent=num();
  [["pqN",!!v.pcN&&nickOk(S.nick)],["pqG",!!S.grado],["pqE",!!S.edo],["pqA",S.edad!=null]].forEach(function(q){var e=document.getElementById(q[0]);if(e)e.classList.toggle("done",q[1])});
 }
 function grados(){
  return '<div class="pg" role="radiogroup" aria-labelledby="lGr">'+GRID.map(function(t){
   return radioCard("grado",t[0],'<b>'+t[1]+'</b>'+t[2],S.grado===t[0],{cls:"pg-o",viz:" "});
  }).join("")+'</div>';
 }
 /* cuando cae el sello grande, la página de datos da un golpecito */
 function thump(){if(Date.now()-t0<600)return false;/* al abrir con datos ya puestos, los sellos aparecen sin golpe ni sonido */
  var c=document.getElementById("pcCard");if(typeof sfx==="function")try{sfx("ok")}catch(_){}
  if(!c||(typeof RM==="function"&&RM()))return true;c.classList.remove("pc-thump");void c.offsetWidth;c.classList.add("pc-thump");return true}
 return {card:card,upd:upd,grados:grados,thump:thump};
})();
