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
 var D=Math.PI/180,cur=null;
 function mount(host,code){
  if(!host||host.__g)return;var cv=host.querySelector("canvas"),pin=host.querySelector(".glb-pin");if(!cv||!cv.getContext)return;
  var g={host:host,cv:cv,x:cv.getContext("2d"),pin:pin,lon:-60,lat:-34,z:1,tLon:null,anim:null,raf:0,vis:true,last:0,place:null};host.__g=g;cur=g;
  function size(){var r=host.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);g.W=r.width;g.H=r.height;cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);g.x.setTransform(dpr,0,0,dpr,0,0);
   g.R0=Math.max(g.W*.82,g.H*1.4);geo(g);draw(g)}
  g.size=size;size();
  if(window.ResizeObserver)new ResizeObserver(function(){size();placePin(g)}).observe(host);
  if(window.IntersectionObserver)new IntersectionObserver(function(es){g.vis=es[0].isIntersecting;loop(g)}).observe(host);
  if(code&&PLACES[code]){var p=PLACES[code];g.z=1.8;geo(g);g.lon=p.lon;g.lat=p.lat-off(g,1.8);g.place=p;draw(g);placePin(g,true)}else loop(g);
  return g}
 /* con zoom el globo crece pero su orilla de arriba se queda en el mismo lugar */
 function geo(g){g.R=g.R0*g.z;g.cx=g.W/2;g.cy=g.H*.42+g.R}
 /* qué tan al sur del lugar va el centro de la vista para que el lugar quede a ~60 % del alto */
 function off(g,z){var s=1-.2*g.H/(g.R0*z);return Math.asin(Math.max(.3,Math.min(.995,s)))/D}
 function proj(g,lon,lat){var l0=g.lon*D,p0=g.lat*D,l=lon*D,p=lat*D,cz=Math.cos(p),dl=l-l0;
  var x=cz*Math.sin(dl),y=Math.cos(p0)*Math.sin(p)-Math.sin(p0)*cz*Math.cos(dl),z=Math.sin(p0)*Math.sin(p)+Math.cos(p0)*cz*Math.cos(dl);
  if(z<0){var h=Math.hypot(x,y)||1;x/=h;y/=h}return [g.cx+g.R*x,g.cy-g.R*y,z]}
 function draw(g){var x=g.x,W=g.W,H=g.H,R=g.R,cx=g.cx,cy=g.cy;x.clearRect(0,0,W,H);
  /* resplandor de la atmósfera */
  var at=x.createRadialGradient(cx,cy,R*.98,cx,cy,R*1.09);at.addColorStop(0,"rgba(160,220,255,.75)");at.addColorStop(1,"rgba(160,220,255,0)");x.fillStyle=at;x.beginPath();x.arc(cx,cy,R*1.09,0,7);x.fill();
  /* mar */
  var sea=x.createRadialGradient(cx-R*.25,cy-R*.9,R*.1,cx,cy,R);sea.addColorStop(0,"#5EC2EE");sea.addColorStop(.55,"#3497D3");sea.addColorStop(1,"#1F6FAE");x.fillStyle=sea;x.beginPath();x.arc(cx,cy,R,0,7);x.fill();
  x.save();x.beginPath();x.arc(cx,cy,R,0,7);x.clip();
  /* paralelos y meridianos tenues */
  x.strokeStyle="rgba(255,255,255,.14)";x.lineWidth=1;
  for(var la=-60;la<=60;la+=30){x.beginPath();var pen=false;for(var lo=-180;lo<=180;lo+=6){var q=proj(g,lo,la);if(q[2]>0){pen?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]);pen=true}else pen=false}x.stroke()}
  for(var lo2=-180;lo2<180;lo2+=30){x.beginPath();var pen2=false;for(var la2=-80;la2<=80;la2+=5){var q2=proj(g,lo2,la2);if(q2[2]>0){pen2?x.lineTo(q2[0],q2[1]):x.moveTo(q2[0],q2[1]);pen2=true}else pen2=false}x.stroke()}
  /* tierra: sombra, relleno y orilla */
  LAND.forEach(function(poly){var vis=0,pts=poly.map(function(p){var q=proj(g,p[0],p[1]);if(q[2]>0)vis++;return q});if(!vis)return;
   x.beginPath();pts.forEach(function(q,i){i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])});x.closePath();
   x.fillStyle="#8FCB7A";x.fill();x.lineWidth=2;x.strokeStyle="#5E9E57";x.stroke()});
  /* México resaltado cuando ya elegiste */
  if(g.place){var m=proj(g,g.place.lon,g.place.lat);if(m[2]>0){var gl=x.createRadialGradient(m[0],m[1],0,m[0],m[1],R*.09);gl.addColorStop(0,"rgba(255,230,140,.9)");gl.addColorStop(1,"rgba(255,230,140,0)");x.fillStyle=gl;x.beginPath();x.arc(m[0],m[1],R*.09,0,7);x.fill()}}
  /* luz de arriba y sombra de la orilla para que se vea redonda */
  var sh=x.createRadialGradient(cx-R*.2,cy-R*1.05,R*.2,cx,cy,R*1.02);sh.addColorStop(0,"rgba(255,255,255,.22)");sh.addColorStop(.6,"rgba(255,255,255,0)");sh.addColorStop(1,"rgba(10,40,80,.35)");x.fillStyle=sh;x.fillRect(0,0,W,H);
  x.restore()}
 function placePin(g,instant){var pin=g.pin;if(!pin||!g.place)return;var q=proj(g,g.place.lon,g.place.lat);
  pin.querySelector("b").textContent=g.place.n;pin.querySelector("small").textContent=g.place.sub;
  pin.style.left=q[0].toFixed(1)+"px";pin.style.top=q[1].toFixed(1)+"px";pin.hidden=false;
  if(!instant){pin.classList.remove("drop");void pin.offsetWidth;pin.classList.add("drop")}else pin.classList.add("on")}
 function loop(g){if(g.raf||!g.vis||!g.host.isConnected)return;
  var rm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  g.raf=requestAnimationFrame(function f(now){g.raf=0;if(!g.vis||!g.host.isConnected)return;
   var dt=g.last?Math.min(.1,(now-g.last)/1000):0;
   if(g.anim){var a=g.anim,k=Math.min(1,(now-a.t0)/a.ms),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;g.lon=a.l0+(a.l1-a.l0)*e;g.lat=a.p0+(a.p1-a.p0)*e;g.z=a.z0+(a.z1-a.z0)*e*e;geo(g);draw(g);g.last=now;
    if(k>=1){g.anim=null;g.last=0;placePin(g);if(typeof sfx==="function")try{sfx("pop")}catch(_){}return}
    g.raf=requestAnimationFrame(f);return}
   if(g.place||rm)return;
   /* giro libre a 30 cuadros por segundo */
   if(g.last&&now-g.last<32){g.raf=requestAnimationFrame(f);return}
   g.lon+=dt*9;if(g.lon>180)g.lon-=360;g.last=now;draw(g);g.raf=requestAnimationFrame(f)})}
 function go(code){var g=cur;if(!g||!g.host.isConnected)return;var p=PLACES[code]||PLACES.MX;
  if(g.place===p)return;g.place=p;if(g.pin){g.pin.classList.remove("drop","on");g.pin.hidden=true}
  var l1=p.lon,d=((l1-g.lon)%360+540)%360-180;/* camino corto, pero al menos media vuelta para que se note el giro */
  if(Math.abs(d)<120)d+=d<0?-360:360;
  g.anim={t0:performance.now(),ms:1600,l0:g.lon,l1:g.lon+d,p0:g.lat,p1:p.lat-off(g,1.8),z0:g.z,z1:1.8};g.last=0;cancelAnimationFrame(g.raf);g.raf=0;loop(g)}
 function html(){return '<div class="glb" aria-hidden="true"><i class="glb-st"></i><canvas></canvas><div class="glb-pin" hidden><span class="glb-lab"><b></b><small></small></span><svg class="glb-dr" viewBox="0 0 30 40"><path d="M15 39C15 39 2 23.5 2 14a13 13 0 0 1 26 0c0 9.5-13 25-13 25Z" fill="#E8603C" stroke="#9C3A1F" stroke-width="1.6"/><circle cx="15" cy="14" r="5.4" fill="#FFF8EC"/></svg><i class="glb-sh"></i><i class="glb-rp"></i></div></div>'}
 return {mount:mount,go:go,html:html,PLACES:PLACES}})();
