/* ================= globo del pasaporte =================
   Franja de cielo con la Tierra asomando por abajo (solo se ve su curvatura) que gira sola. Al elegir dónde vives,
   gira hasta ese lugar y cae un pin tipo mapa con el nombre. Se dibuja en un <canvas> (proyección ortográfica):
   mientras gira, a 30 cuadros por segundo y solo si se ve; ya con el pin, se queda quieto y no gasta nada.
   Los continentes son contornos simplificados a mano (estilo de la app, no un mapa exacto). */
var GLOBO=(function(){
 var LAND=[
  /* Norteamérica (con Baja California y Centroamérica) */
  [[-168,66],[-162,70],[-140,70],[-120,72],[-95,72],[-80,73],[-62,66],[-55,52],[-66,45],[-70,42],[-76,35],[-81,31],[-80,25],[-83,29],[-90,30],[-97,27],[-97,22],[-94,18.5],[-91,18.5],[-88,21.5],[-87,18],[-88,15.8],[-84,15],[-83,10],[-79,9],[-77.5,8],[-80,7.5],[-83,8.5],[-86,12],[-92,14.5],[-96,15.7],[-105,20],[-106,23],[-110,24],[-112,29],[-115,31],[-114.7,30],[-112,26],[-110,23],[-109.5,23],[-112,27.5],[-115,30],[-117,32.5],[-121,35],[-124,40],[-124,48],[-130,54],[-140,60],[-152,58],[-165,60]],
  [[-77,8],[-72,12],[-62,10.5],[-52,5],[-50,0],[-44,-2],[-35,-5],[-35,-9],[-39,-15],[-41,-22],[-48,-26],[-53,-34],[-58,-38],[-62,-41],[-65,-47],[-68,-52],[-72,-54],[-75,-50],[-73,-40],[-71,-30],[-70,-18],[-76,-14],[-81,-5],[-80,0]],
  [[-10,36],[-9,43],[-2,43.5],[-5,48],[3,51],[8,54],[10,57.5],[5,62],[15,69],[28,71],[40,67],[60,69],[80,73],[105,78],[140,72],[170,70],[180,66],[160,60],[142,53],[135,43],[127,38],[122,31],[120,23],[109,21],[105,10],[100,13],[98,8],[100,3],[104,1.3],[98,16],[94,16],[90,22],[80,15],[77,8],[73,18],[67,25],[57,25],[56,27],[50,30],[48,29],[52,24],[56,26],[58,23],[52,16],[43,13],[39,21],[35,28],[34,31],[35,36],[27,36.5],[26,40],[23,36.5],[20,40],[16,38],[12,44],[13,45.5],[9,44],[3,43],[-2,37]],
  [[-17,21],[-16,12],[-12,7],[-5,5],[3,6],[9,4],[10,-3],[12,-6],[13,-12],[12,-18],[15,-27],[18,-34],[22,-34],[26,-34],[32,-28],[35,-24],[40,-15],[40,-10],[42,-2],[51,11],[44,11],[43,12],[37,20],[32,30],[25,32],[20,31],[10,33],[10,37],[3,37],[-6,36],[-10,30]],
  [[114,-22],[122,-18],[130,-12],[137,-12],[142,-11],[146,-19],[153,-26],[150,-37],[141,-38],[135,-35],[130,-32],[115,-35]],
  [[-50,60],[-43,60],[-22,70],[-20,80],[-50,82],[-70,78],[-55,70]],
  [[-6,50],[2,51],[1,53],[-3,58.5],[-6,57],[-5,54]],[[130,31],[135,34],[141,40],[142,45],[140,36],[133,33]],[[44,-25],[50,-15],[49,-12],[44,-17]]
 ];
 /* cada tramo se parte en pedazos de 3° como máximo: así la orilla se curva con el globo y no salen rectas raras */
 LAND=LAND.map(function(P){var o=[];P.forEach(function(p,i){var q=P[(i+1)%P.length],n=Math.max(1,Math.ceil(Math.max(Math.abs(q[0]-p[0]),Math.abs(q[1]-p[1]))/3));for(var k=0;k<n;k++)o.push([p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n])});return o});
 var PLACES={MOR:{n:"Morelos",lat:18.75,lon:-99.07,sub:"México"},CMX:{n:"Ciudad de México",lat:19.43,lon:-99.13,sub:"México"},MX:{n:"México",lat:23.6,lon:-102.5,sub:"Tu estado"}};
 /* decoración fija sobre el globo (lon, lat): manchas de pasto, árboles, montañas y olitas en el mar */
 var PATCH=[[-100,45,7],[-88,38,5],[-115,60,6],[-60,-8,8],[-52,-20,5],[-66,-35,4],[20,5,7],[25,-15,6],[10,20,5],[30,55,7],[60,60,8],[95,45,9],[110,30,6],[80,22,5],[135,-25,6],[-40,74,5]];
 var TREES=[[-100,19],[-92,17],[-103,24],[-96,30],[-85,40],[-78,44],[-120,55],[-100,52],[-62,-4],[-56,-8],[-68,-10],[-50,-14],[-58,-25],[15,2],[22,-4],[28,-10],[20,8],[12,50],[25,56],[40,58],[70,58],[100,55],[115,28],[105,18],[78,20],[145,-30],[120,-25],[-46,66]];
 var MTS=[[-112,42],[-108,48],[-118,52],[-70,-20],[-71,-32],[-74,-8],[80,32],[88,30],[96,34],[40,-5],[60,45],[-102,26]];
 var WAVES=[];(function(){for(var la=-60;la<=70;la+=14)for(var lo=-180;lo<180;lo+=22)WAVES.push([lo+(la%28?11:0),la])})();
 var D=Math.PI/180,cur=null;
 function mount(host,code){
  if(!host||host.__g)return;var cv=host.querySelector("canvas"),pin=host.querySelector(".glb-pin");if(!cv||!cv.getContext)return;
  var g={host:host,cv:cv,x:cv.getContext("2d"),pin:pin,lon:-60,lat:-34,z:1,tLon:null,anim:null,raf:0,vis:true,last:0,place:null};host.__g=g;cur=g;
  function size(){var r=host.getBoundingClientRect();if(r.width<10||r.height<10)return;var dpr=Math.min(2,window.devicePixelRatio||1);g.W=r.width;g.H=r.height;cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);g.x.setTransform(dpr,0,0,dpr,0,0);
   g.R0=Math.max(g.W*.82,g.H*1.4);geo(g);draw(g)}
  g.size=size;size();
  if(window.ResizeObserver)new ResizeObserver(function(){size();placePin(g,true)}).observe(host);
  if(window.IntersectionObserver)new IntersectionObserver(function(es){g.vis=es[0].isIntersecting;loop(g)}).observe(host);
  if(code&&PLACES[code]){var p=PLACES[code];g.z=1.8;geo(g);g.lon=p.lon;g.lat=p.lat-off(g,1.8);g.place=p;draw(g);placePin(g,true)}else loop(g);
  return g}
 /* con zoom el globo crece pero su orilla de arriba se queda en el mismo lugar */
 function geo(g){g.R=g.R0*g.z;g.cx=g.W/2;g.cy=g.H*.34+g.R}
 /* qué tan al sur del lugar va el centro de la vista para que el lugar quede a ~60 % del alto */
 function off(g,z){var s=1-.32*g.H/(g.R0*z);return Math.asin(Math.max(.3,Math.min(.995,s)))/D}
 function proj(g,lon,lat){var l0=g.lon*D,p0=g.lat*D,l=lon*D,p=lat*D,cz=Math.cos(p),dl=l-l0;
  var x=cz*Math.sin(dl),y=Math.cos(p0)*Math.sin(p)-Math.sin(p0)*cz*Math.cos(dl),z=Math.sin(p0)*Math.sin(p)+Math.cos(p0)*cz*Math.cos(dl);
  /* lo que queda detrás se empuja un poco fuera del borde: así las orillas no dibujan una raya sobre el horizonte */
  if(z<0){var h=Math.hypot(x,y)||1;x=x/h*1.08;y=y/h*1.08}return [g.cx+g.R*x,g.cy-g.R*y,z]}
 function path(x,pts,dy){x.beginPath();pts.forEach(function(q,i){i?x.lineTo(q[0],q[1]+dy):x.moveTo(q[0],q[1]+dy)});x.closePath()}
 function draw(g){var x=g.x,W=g.W,H=g.H,R=g.R,cx=g.cx,cy=g.cy,u=Math.min(1.7,Math.max(1,R/300));x.clearRect(0,0,W,H);
  /* halo claro alrededor (cielo de día, no espacio) */
  var at=x.createRadialGradient(cx,cy,R*.99,cx,cy,R*1.06);at.addColorStop(0,"rgba(255,255,255,.85)");at.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=at;x.beginPath();x.arc(cx,cy,R*1.06,0,7);x.fill();
  /* mar, del mismo azul que el de las islas */
  var sea=x.createLinearGradient(0,cy-R,0,H);sea.addColorStop(0,"#9BE0F7");sea.addColorStop(1,"#4FB2E3");x.fillStyle=sea;x.beginPath();x.arc(cx,cy,R,0,7);x.fill();
  x.save();x.beginPath();x.arc(cx,cy,R,0,7);x.clip();
  /* olitas */
  x.strokeStyle="rgba(255,255,255,.55)";x.lineCap="round";x.lineWidth=1.6*u;
  WAVES.forEach(function(w){var q=proj(g,w[0],w[1]);if(q[2]<.15)return;var s=5*u*q[2];x.globalAlpha=Math.min(1,q[2]*1.4);x.beginPath();x.moveTo(q[0]-s,q[1]);x.quadraticCurveTo(q[0]-s/2,q[1]-s*.5,q[0],q[1]);x.quadraticCurveTo(q[0]+s/2,q[1]+s*.5,q[0]+s,q[1]);x.stroke()});x.globalAlpha=1;
  var P=[];LAND.forEach(function(poly){var vis=0,pts=poly.map(function(p){var q=proj(g,p[0],p[1]);if(q[2]>0)vis++;return q});if(vis)P.push(pts)});
  x.lineJoin="round";
  /* agua bajita turquesa alrededor de la costa */
  x.strokeStyle="rgba(190,246,240,.85)";x.lineWidth=12*u;P.forEach(function(p){path(x,p,0);x.stroke()});
  /* grosor de la isla (como las islas del mapa): la tierra corrida hacia abajo en café arena */
  x.fillStyle="#C99A5E";x.strokeStyle="#C99A5E";x.lineWidth=8*u;P.forEach(function(p){path(x,p,4*u);x.fill();x.stroke()});
  /* arena */
  x.fillStyle="#F6E2AE";x.strokeStyle="#F6E2AE";x.lineWidth=8*u;P.forEach(function(p){path(x,p,0);x.fill();x.stroke()});
  /* pasto */
  x.fillStyle="#A6DC86";P.forEach(function(p){path(x,p,0);x.fill()});
  /* textura: manchas de pasto más oscuro, montañas y árboles (solo en lo que mira hacia ti) */
  x.fillStyle="#92CF75";
  PATCH.forEach(function(m){var q=proj(g,m[0],m[1]);if(q[2]<.1)return;var r=R*Math.sin(m[2]*D)*.55;x.beginPath();x.ellipse(q[0],q[1],r,r*Math.max(.25,q[2]),0,0,7);x.fill()});
  var deco=[];MTS.forEach(function(m){var q=proj(g,m[0],m[1]);if(q[2]>.12)deco.push([q,0])});TREES.forEach(function(t){var q=proj(g,t[0],t[1]);if(q[2]>.12)deco.push([q,1])});
  deco.sort(function(a,b){return a[0][1]-b[0][1]});
  deco.forEach(function(d){var q=d[0],k=Math.min(1,q[2]*1.3),s=u*k;x.globalAlpha=Math.min(1,q[2]*2);
   if(d[1]){/* árbol: tronco y copa redonda con brillo */
    x.fillStyle="rgba(40,80,40,.25)";x.beginPath();x.ellipse(q[0],q[1]+1*s,4.2*s,1.6*s,0,0,7);x.fill();
    x.fillStyle="#8A5A33";x.fillRect(q[0]-.9*s,q[1]-5*s,1.8*s,5*s);
    x.fillStyle="#4E9A4A";x.beginPath();x.arc(q[0],q[1]-7*s,4.4*s,0,7);x.fill();
    x.fillStyle="#6DB85C";x.beginPath();x.arc(q[0]-1.2*s,q[1]-8.2*s,2.4*s,0,7);x.fill()}
   else{/* montaña con nieve */
    var h=12*s,w=9*s;x.fillStyle="#9C7B58";x.beginPath();x.moveTo(q[0]-w,q[1]);x.lineTo(q[0],q[1]-h);x.lineTo(q[0]+w,q[1]);x.closePath();x.fill();
    x.fillStyle="#86664A";x.beginPath();x.moveTo(q[0],q[1]-h);x.lineTo(q[0]+w,q[1]);x.lineTo(q[0]+w*.2,q[1]);x.closePath();x.fill();
    x.fillStyle="#FFFFFF";x.beginPath();x.moveTo(q[0]-w*.36,q[1]-h*.62);x.lineTo(q[0],q[1]-h);x.lineTo(q[0]+w*.36,q[1]-h*.62);x.lineTo(q[0]+w*.12,q[1]-h*.68);x.lineTo(q[0]-w*.05,q[1]-h*.58);x.closePath();x.fill()}});
  x.globalAlpha=1;
  /* donde vives: halo dorado bajo el pin */
  if(g.place&&!g.anim){var m=proj(g,g.place.lon,g.place.lat);if(m[2]>0){var gl=x.createRadialGradient(m[0],m[1],0,m[0],m[1],26*u);gl.addColorStop(0,"rgba(255,226,120,.85)");gl.addColorStop(1,"rgba(255,226,120,0)");x.fillStyle=gl;x.beginPath();x.ellipse(m[0],m[1],26*u,15*u,0,0,7);x.fill()}}
  /* luz del sol arriba a la izquierda y sombra suave en la orilla para que se vea redonda */
  var sh=x.createRadialGradient(cx-R*.35,cy-R*1.02,R*.1,cx,cy,R*1.01);sh.addColorStop(0,"rgba(255,250,225,.3)");sh.addColorStop(.7,"rgba(255,255,255,0)");sh.addColorStop(1,"rgba(20,70,110,.1)");x.fillStyle=sh;x.fillRect(0,0,W,H);
  x.restore();
  /* borde de luz en el horizonte */
  x.strokeStyle="rgba(255,255,255,.7)";x.lineWidth=2;x.beginPath();x.arc(cx,cy,R-1,Math.PI*1.05,Math.PI*1.95);x.stroke()}
 function placePin(g,instant){var pin=g.pin;if(!pin||!g.place)return;var q=proj(g,g.place.lon,g.place.lat);
  pin.querySelector("b").textContent=g.place.n;pin.querySelector("small").textContent=g.place.sub;
  pin.style.left=q[0].toFixed(1)+"px";pin.style.top=q[1].toFixed(1)+"px";pin.hidden=false;
  pin.classList.remove("up");if(!instant){pin.classList.remove("drop");void pin.offsetWidth;pin.classList.add("drop");setTimeout(function(){try{if(navigator.vibrate&&!(typeof RM==="function"&&RM()))navigator.vibrate([15,30,10])}catch(e){}},500)}else if(!pin.classList.contains("drop"))pin.classList.add("on")}
 function loop(g){if(g.raf||!g.vis||!g.host.isConnected)return;
  var rm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  g.raf=requestAnimationFrame(function f(now){g.raf=0;if(!g.vis||!g.host.isConnected)return;
   var dt=g.last?Math.min(.1,(now-g.last)/1000):0;
   if(g.anim){var a=g.anim,k=Math.min(1,(now-a.t0)/a.ms),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;g.lon=a.l0+(a.l1-a.l0)*e;g.lat=a.p0+(a.p1-a.p0)*e;g.z=a.z0+(a.z1-a.z0)*e*e-(a.dip||0)*Math.sin(Math.PI*k);geo(g);draw(g);g.last=now;
    if(k>=1){g.anim=null;g.last=0;placePin(g);if(typeof sfx==="function")try{sfx("pop")}catch(_){}return}
    g.raf=requestAnimationFrame(f);return}
   if(g.place||rm)return;
   /* giro libre a 30 cuadros por segundo */
   if(g.last&&now-g.last<32){g.raf=requestAnimationFrame(f);return}
   g.lon+=dt*9;if(g.lon>180)g.lon-=360;g.last=now;draw(g);g.raf=requestAnimationFrame(f)})}
 function go(code){var g=cur;if(!g||!g.host.isConnected)return;var p=PLACES[code]||PLACES.MX;
  if(g.place===p)return;var had=!!g.place;g.place=p;if(g.pin){g.pin.classList.add("up");setTimeout(function(){if(g.anim){g.pin.classList.remove("drop","on","up");g.pin.hidden=true}},had?220:0)}
  var l1=p.lon,d=((l1-g.lon)%360+540)%360-180;
  /* la primera vez da al menos media vuelta para que se note el giro; si ya había lugar, salta: se aleja un poco y vuelve a acercarse */
  if(!had&&Math.abs(d)<120)d+=d<0?-360:360;
  g.anim={t0:performance.now(),ms:had?1100:1900,l0:g.lon,l1:g.lon+d,p0:g.lat,p1:p.lat-off(g,1.8),z0:g.z,z1:1.8,dip:had?.55:.25};g.last=0;cancelAnimationFrame(g.raf);g.raf=0;loop(g)}
 function html(){return '<div class="glb" aria-hidden="true"><i class="glb-sun"></i><i class="glb-cl glb-c1"></i><i class="glb-cl glb-c2"></i><canvas></canvas><i class="glb-cl glb-c3"></i>'+
  '<div class="glb-pin" hidden><i class="glb-rp"></i><i class="glb-rp r2"></i><i class="glb-sh"></i>'+
  '<span class="glb-sp">'+[0,1,2,3,4,5,6,7].map(function(i){return '<i style="--a:'+(i*45+22)+'deg"></i>'}).join("")+'</span>'+
  '<span class="glb-drw"><svg class="glb-dr" viewBox="0 0 44 58"><defs><linearGradient id="glbPg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF8A5C"/><stop offset="1" stop-color="#D4432A"/></linearGradient></defs>'+
  '<path d="M22 56C22 56 3 35 3 21a19 19 0 0 1 38 0c0 14-19 35-19 35Z" fill="url(#glbPg)" stroke="#A3341F" stroke-width="2"/>'+
  '<path d="M10 15a13 13 0 0 1 9-9" fill="none" stroke="#FFD2BE" stroke-width="3" stroke-linecap="round" opacity=".8"/>'+
  '<circle cx="22" cy="21" r="10.5" fill="#FFF8EC"/><path d="M16.5 22.5 22 17.5l5.5 5v5.2h-11Z" fill="#D4432A"/><rect x="20.4" y="24" width="3.2" height="3.7" rx=".6" fill="#FFF8EC"/></svg></span>'+
  '<span class="glb-lab"><b></b><small></small></span></div></div>'}
 return {mount:mount,go:go,html:html,PLACES:PLACES}})();
