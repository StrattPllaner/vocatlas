/* ================= Rumbo: modelos =================
   v1 = el actual (rumboSVG). Modelos nuevos, de estilo plano: formas grandes y redondas, un solo tono de sombra,
   brillo mínimo, ojos grandes con párpados y cejas simples.
   A: globo terráqueo · B: brújula · C: globo dentro de un aro de brújula.
   Todos usan las mismas clases (rb-b, rb-head, rb-n, rb-face, rb-gaze, rb-eyes, rb-hat, rb-legL/R, rb-armL/R)
   y coordenadas de 0 a 100 con pivotes propios (clase rbx en el svg). */
var RUMBO=(function(){
 var N=0;
 var INK="#1B2340",LEG="#3E68A0",LEGS="#2C4F80",SOLE="#223E66",CAP="#9A5A32",CAPS="#764224",CAPH="#B97A4C",LIN="#EED3AB",STRAP="#5E3420",BR="#E6AA4D",BRS="#C68A31",BRH="#F8D88F",LENS="#A9D8DE",GOLD="#F2B13C",GOLDS="#D88E25",CHK="#F4A08E";
 /* proyección de un disco plano a una esfera: lo del borde se aprieta */
 function sph(pts,cx,cy,r){return pts.map(function(q){var d=Math.hypot(q[0],q[1])||1e-6,t=Math.min(1,d)*Math.PI/2,k=Math.sin(t)/d;return [cx+q[0]*k*r,cy+q[1]*k*r]})}
 function sm(q){var n=q.length,d="M"+q[0][0].toFixed(2)+" "+q[0][1].toFixed(2);for(var i=0;i<n;i++){var p0=q[(i-1+n)%n],p1=q[i],p2=q[(i+1)%n],p3=q[(i+2)%n];d+="C"+(p1[0]+(p2[0]-p0[0])/6).toFixed(2)+" "+(p1[1]+(p2[1]-p0[1])/6).toFixed(2)+" "+(p2[0]-(p3[0]-p1[0])/6).toFixed(2)+" "+(p2[1]-(p3[1]-p1[1])/6).toFixed(2)+" "+p2[0].toFixed(2)+" "+p2[1].toFixed(2)}return d+"Z"}
 /* sombra plana: media luna abajo a la derecha (círculo menos círculo desplazado) */
 function crescent(cx,cy,r,dx,dy,fill,op){return '<path d="M'+(cx-r)+' '+cy+'A'+r+' '+r+' 0 1 0 '+(cx+r)+' '+cy+'A'+r+' '+r+' 0 1 0 '+(cx-r)+' '+cy+'ZM'+(cx-r+dx)+' '+(cy+dy)+'A'+r+' '+r+' 0 1 1 '+(cx+r+dx)+' '+(cy+dy)+'A'+r+' '+r+' 0 1 1 '+(cx-r+dx)+' '+(cy+dy)+'Z" fill="'+fill+'" fill-rule="evenodd"'+(op!=null?' opacity="'+op+'"':'')+'/>'}

 /* ---------- cuerpos ---------- */
 var CX=50,CY=55;
 var LANDS=[[[-.62,.44],[-.38,.48],[-.18,.62],[-.22,.8],[-.44,.86],[-.68,.72]],[[.2,.64],[.4,.52],[.64,.54],[.72,.72],[.5,.84],[.26,.82]],[[-.8,-.12],[-.62,-.22],[-.5,-.06],[-.6,.12],[-.78,.08]],[[.56,-.14],[.74,-.2],[.82,0],[.66,.08]]];
 function globe(id,r){var s='<clipPath id="'+id+'g"><circle cx="'+CX+'" cy="'+CY+'" r="'+r+'"/></clipPath>';
  s+='<circle class="rk-core" cx="'+CX+'" cy="'+CY+'" r="'+r+'" fill="#F7E0BD"/>';
  s+='<g clip-path="url(#'+id+'g)"><g fill="#7FA2B3">'+LANDS.map(function(L){return '<path d="'+sm(sph(L,CX,CY,r))+'"/>'}).join("")+'</g>'+
   /* un solo tono de sombra encima de mar y tierra */
   crescent(CX,CY,r,-3.4,-3.8,"#6E4A26",.16)+'</g>';
  s+='<path d="M'+(CX-r*.86).toFixed(1)+' '+(CY+r*.1).toFixed(1)+'A'+r+' '+r+' 0 0 1 '+(CX-r*.66).toFixed(1)+' '+(CY-r*.48).toFixed(1)+'" stroke="#FFFFFF" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>';
  return s}
 function compass(id,withGlobe){var s="",R=27;
  /* caja: aro grueso de latón con su sombra y un brillo */
  s+='<circle class="rk-core" cx="'+CX+'" cy="'+CY+'" r="'+R+'" fill="'+BR+'"/>'+crescent(CX,CY,R,-3.4,-3.8,BRS)+
   '<path d="M'+(CX-R*.86).toFixed(1)+' '+(CY-R*.2).toFixed(1)+'A'+R+' '+R+' 0 0 1 '+(CX-R*.42).toFixed(1)+' '+(CY-R*.82).toFixed(1)+'" stroke="'+BRH+'" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
  var r=withGlobe?23.4:21.6;
  if(withGlobe){s+=globe(id,r)}
  else{s+='<circle cx="'+CX+'" cy="'+CY+'" r="'+r+'" fill="#FBF0DA"/><path d="M'+(CX-r)+' '+CY+'A'+r+' '+r+' 0 0 1 '+(CX+r*.2).toFixed(1)+' '+(CY-r*.98).toFixed(1)+'" stroke="#E7D1A8" stroke-width="2" fill="none"/>'}
  /* marcas cardinales muy simples: este, sur y oeste (el norte queda bajo el gorro; la flecha hace de aguja) */
  var mk=withGlobe?"#FBF0DA":"#C9B48C",L=withGlobe?3:2.6;
  [[1,0],[0,1],[-1,0]].forEach(function(v){var x0=CX+v[0]*(R-.6),y0=CY+v[1]*(R-.6),x1=CX+v[0]*(R-.6-L*1.6),y1=CY+v[1]*(R-.6-L*1.6);
   if(withGlobe)s+='<path d="M'+(x0-v[1]*1.8).toFixed(1)+' '+(y0-v[0]*1.8).toFixed(1)+'L'+x1.toFixed(1)+' '+y1.toFixed(1)+'L'+(x0+v[1]*1.8).toFixed(1)+' '+(y0+v[0]*1.8).toFixed(1)+'Z" fill="'+BRS+'"/>';
   else s+='<path class="rk-tick" d="M'+(CX+v[0]*(r-1.4)).toFixed(1)+' '+(CY+v[1]*(r-1.4)).toFixed(1)+'L'+(CX+v[0]*(r-4.6)).toFixed(1)+' '+(CY+v[1]*(r-4.6)).toFixed(1)+'" stroke="'+mk+'" stroke-width="2.2" stroke-linecap="round"/>'});
  if(!withGlobe)[[.71,.71],[-.71,.71]].forEach(function(v){s+='<circle class="rk-tick" cx="'+(CX+v[0]*(r-2.4)).toFixed(1)+'" cy="'+(CY+v[1]*(r-2.4)).toFixed(1)+'" r="1" fill="'+mk+'"/>'});
  return s}

 /* ---------- cara ----------
    Ojos paramétricos: el motor mueve párpados, pupilas y cejas en cada cuadro (no se cambian dibujos).
    Cada ojo: blanco ovalado un poco más alto que ancho; pupila grande con brillo grande arriba a la izquierda
    y uno chico abajo a la derecha (se mueven con la pupila, siempre del mismo lado); todo recortado al blanco.
    Párpado de arriba y de abajo del color de la cara, con su línea; el párpado de arriba lleva la pestaña.
    Bocas y zetas siguen con data-p (fundido corto). */
 /* estilos de ojos (se elige en #rumbo y se guarda en el dispositivo).
    Todos comparten párpados del color de la cara, línea solo al cerrar, y la mirada mueve el ojo entero. */
 var STAR="M0 -1.3L.32 -.32L1.3 0L.32 .32L0 1.3L-.32 .32L-1.3 0L-.32 -.32Z";
 var EYES={
  boton:{n:"Botón",d:"Puntos redondos y pequeños con un brillo. Lo más sencillo y tierno.",c:[[42.2,58.4],[57.8,58.4]],rx:3.1,ry:3.3},
  frijol:{n:"Frijol",d:"Cápsulas altas y delgadas, un brillo arriba. Moderno y limpio.",c:[[43,57.6],[57,57.6]],rx:2.3,ry:4.4},
  brillo:{n:"Brillo estelar",d:"Óvalos con brillo redondo y un destello de rosa de los vientos.",c:[[41.4,57.4],[58.6,57.4]],rx:3.7,ry:4.7},
  blanco:{n:"Con blanco",d:"Blanco suave sin contorno y pupila grande que mira a todos lados.",c:[[40.8,57],[59.2,57]],rx:5,ry:5.5},
  aguja:{n:"Aguja",d:"Puntos redondos con un brillo en forma de aguja de brújula.",c:[[41.8,58],[58.2,58]],rx:3.5,ry:3.7},
  sonrisa:{n:"Siempre sonriente",d:"En reposo los ojos son arcos felices; se abren para sorprenderse o pensar.",c:[[41.6,58],[58.4,58]],rx:3.5,ry:4,idle:"joy"},
  grandes:{n:"Grandes brillantes",d:"Óvalos grandes con dos brillos, muy expresivos.",c:[[40.8,57.4],[59.2,57.4]],rx:4.4,ry:5.4},
  medialuna:{n:"Media luna",d:"Puntos con el párpado de abajo un poco arriba: sonríe con la mirada.",c:[[41.6,58],[58.4,58]],rx:3.5,ry:4,idle:"happy"},
  ambar:{n:"Ámbar",d:"Iris color latón, como la brújula, con pupila y brillo.",c:[[41,57.4],[59,57.4]],rx:4,ry:4.6},
  cielo:{n:"Cielo",d:"Iris azul cielo, como las gafas, con pupila y brillo.",c:[[41,57.4],[59,57.4]],rx:4,ry:4.6},
  clasico:{n:"Clásico",d:"Óvalos altos con una cuña de brillo, como en las caricaturas antiguas.",c:[[43,57.2],[57,57.2]],rx:2.7,ry:4.8},
  sinbrillo:{n:"Sin brillo",d:"Puntos limpios, sin brillo. Lo más mínimo.",c:[[42.2,58.4],[57.8,58.4]],rx:3,ry:3.2},
  horizontal:{n:"Horizontales",d:"Óvalos más anchos que altos: mirada tranquila y dulce.",c:[[41.4,58.4],[58.6,58.4]],rx:3.8,ry:2.9},
  separados:{n:"Separados",d:"Botones más abajo y más separados: cara de bebé.",c:[[39.4,59.4],[60.6,59.4]],rx:3,ry:3.2},
  pestanas:{n:"Pestañitas",d:"Puntos con dos pestañitas hacia afuera.",c:[[41.8,58.2],[58.2,58.2]],rx:3.2,ry:3.5},
  retro:{n:"Retro",d:"Ojos negros en forma de huevo, inclinados, con un brillo ovalado grande adentro, arriba.",c:[[43,57.4],[57,57.4]],rx:4.1,ry:6.2},
  story:{n:"Libro",d:"Ojos grandes café con dos brillos.",c:[[43.6,57.8],[56.4,57.8]],rx:4.5,ry:5.2},
  orig3:{n:"Original",d:"Ojos de la imagen de referencia, un poco más grandes.",c:[[41.5,53.6],[58.7,53.6]],rx:3.7,ry:4.3},
  orig2:{n:"Original",d:"Ojos del Rumbo original, brillo arriba a la derecha.",c:[[43.2,52.1],[59.36,52.1]],rx:3.32,ry:3.7},
  original:{n:"Original",d:"Los ojos del Rumbo original.",c:[[43.2,54.6],[56.8,54.6]],rx:3.3,ry:3.8},
  destellos:{n:"Dos destellos",d:"Óvalos con dos estrellitas de brújula como brillo.",c:[[41.4,57.6],[58.6,57.6]],rx:3.7,ry:4.5},
  enormes:{n:"Enormes",d:"Ojos grandes con blanco y pupilas grandes que casi se tocan. Mucha expresión.",c:[[40.4,57],[59.6,57]],rx:6.2,ry:6.8},
  anime:{n:"Animé",d:"Óvalos grandes con iris en degradado ámbar y varios brillos.",c:[[41,57.2],[59,57.2]],rx:4.6,ry:5.8},
  gafas:{n:"Tras las gafas",d:"Las gafas bajan a los ojos: ojos grandes detrás de los lentes.",c:[[40.6,56.4],[59.4,56.4]],rx:4.4,ry:4.8,lid:"#D3EEF1"},
  antifaz:{n:"Antifaz de aviador",d:"Un antifaz café detrás de ojos blancos con pupila: aventurero.",c:[[41,57.4],[59,57.4]],rx:4.2,ry:4.6,lid:"#6E4226"},
  gotas:{n:"Gotitas",d:"Ojos en forma de gota, redondos abajo, con brillo.",c:[[41.8,57.6],[58.2,57.6]],rx:3.4,ry:4.6},
  cuadritos:{n:"Cuadraditos",d:"Cuadrados con esquinas muy redondas: geométrico y tierno.",c:[[41.6,57.8],[58.4,57.8]],rx:3.4,ry:3.8},
  iris:{n:"Iris verde agua",d:"Blanco, iris verde agua grande y pupila: mirada cálida.",c:[[40.8,57],[59.2,57]],rx:5.2,ry:5.6},
  cejas:{n:"Cejas protagonistas",d:"Puntos mínimos y cejas grandes que hacen casi toda la expresión.",c:[[42.4,58.6],[57.6,58.6]],rx:2.4,ry:2.6,brow:1.6}};
 var EYEK=["enormes","anime","gafas","antifaz","gotas","cuadritos","iris","cejas","boton","frijol","brillo","blanco","aguja","sonrisa","grandes","medialuna","ambar","cielo","clasico","sinbrillo","horizontal","separados","pestanas","destellos"];
 var eyeCur=null;try{eyeCur=localStorage.getItem("vocatlas_ojos")}catch(e){}
 function eyePick(k){if(k){eyeCur=k;try{localStorage.setItem("vocatlas_ojos",k)}catch(e){}}return EYES[eyeCur]?eyeCur:"boton"}
 function eyeM(id,i,skin,ek){var E0=EYES[ek];skin=E0.lid||skin;var c=E0.c[i],cx=c[0],cy=c[1],rx=E0.rx,ry=E0.ry,cid=id+"e"+i,g="";
  if(ek==="enormes"||ek==="iris"||ek==="gafas"||ek==="antifaz"){
   var pr=ek==="enormes"?3.9:ek==="iris"?2.2:ek==="gafas"?3:2.8;
   g=(ek==="enormes"||ek==="iris"?'<ellipse cx="'+cx+'" cy="'+(cy+.6)+'" rx="'+rx+'" ry="'+ry+'" fill="#E9D6B0"/>':'')+'<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="#FFFFFF"/>'+
    '<clipPath id="'+cid+'w"><ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'"/></clipPath><g clip-path="url(#'+cid+'w)"><g class="rk-iris">'+
    (ek==="iris"?'<circle cx="'+cx+'" cy="'+(cy+.4)+'" r="4" fill="#2E9C8F"/><circle cx="'+cx+'" cy="'+(cy+.4)+'" r="4" fill="none" stroke="#1F6E66" stroke-width=".8"/>':'')+
    '<circle cx="'+cx+'" cy="'+(cy+.5)+'" r="'+pr+'" fill="'+INK+'"/><circle cx="'+(cx-pr*.36)+'" cy="'+(cy-pr*.3)+'" r="'+(pr*.36)+'" fill="#FFFFFF"/><circle cx="'+(cx+pr*.38)+'" cy="'+(cy+pr*.55)+'" r="'+(pr*.16)+'" fill="#FFFFFF"/></g></g>'}
  else if(ek==="anime"){var gid=cid+"g";
   g='<defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="'+INK+'"/><stop offset="1" stop-color="#C98A2E"/></linearGradient></defs><ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="url(#'+gid+')"/>'+
    '<ellipse cx="'+(cx-1.4)+'" cy="'+(cy-2.4)+'" rx="1.7" ry="2" fill="#FFFFFF"/><circle cx="'+(cx+1.6)+'" cy="'+(cy+2.2)+'" r=".8" fill="#FFFFFF"/><circle cx="'+(cx+2)+'" cy="'+(cy-2.6)+'" r=".45" fill="#FFFFFF"/>'}
  else if(ek==="gotas")g='<path d="M'+cx+' '+(cy-ry)+'C'+(cx+rx*.6)+' '+(cy-ry*.45)+' '+(cx+rx)+' '+(cy+ry*.05)+' '+(cx+rx)+' '+(cy+ry*.4)+'C'+(cx+rx)+' '+(cy+ry*1.05)+' '+(cx-rx)+' '+(cy+ry*1.05)+' '+(cx-rx)+' '+(cy+ry*.4)+'C'+(cx-rx)+' '+(cy+ry*.05)+' '+(cx-rx*.6)+' '+(cy-ry*.45)+' '+cx+' '+(cy-ry)+'Z" fill="'+INK+'"/><circle cx="'+(cx-1)+'" cy="'+(cy+.2)+'" r="1.15" fill="#FFFFFF"/>';
  else if(ek==="cuadritos")g='<rect x="'+(cx-rx)+'" y="'+(cy-ry)+'" width="'+(2*rx)+'" height="'+(2*ry)+'" rx="2.2" fill="'+INK+'"/><rect x="'+(cx-2.1)+'" y="'+(cy-2.5)+'" width="1.9" height="1.9" rx=".7" fill="#FFFFFF"/>';
  else if(ek==="blanco"){
   g='<ellipse cx="'+cx+'" cy="'+(cy+.5)+'" rx="'+rx+'" ry="'+ry+'" fill="#E9D6B0"/><ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="#FFFFFF"/>'+
    '<clipPath id="'+cid+'w"><ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'"/></clipPath><g clip-path="url(#'+cid+'w)"><g class="rk-iris">'+
    '<circle cx="'+cx+'" cy="'+(cy+.6)+'" r="3.5" fill="'+INK+'"/><circle cx="'+(cx-1.1)+'" cy="'+(cy-.6)+'" r="1.25" fill="#FFFFFF"/><circle cx="'+(cx+1.2)+'" cy="'+(cy+1.9)+'" r=".55" fill="#FFFFFF"/></g></g>'}
  else{g='<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+INK+'"/>';
   if(ek==="boton")g+='<circle cx="'+(cx-1)+'" cy="'+(cy-1.2)+'" r="1.05" fill="#FFFFFF"/>';
   else if(ek==="frijol")g+='<ellipse cx="'+(cx-.6)+'" cy="'+(cy-2.2)+'" rx=".9" ry="1.2" fill="#FFFFFF"/>';
   else if(ek==="brillo")g+='<circle cx="'+(cx-1.15)+'" cy="'+(cy-1.75)+'" r="1.35" fill="#FFFFFF"/><path d="'+STAR+'" transform="translate('+(cx+1.3)+' '+(cy+1.55)+') scale(.78)" fill="#FFFFFF"/>';
   else if(ek==="aguja")g+='<path d="M'+(cx-2.2)+' '+(cy-.2)+'L'+(cx-.9)+' '+(cy-2.6)+'L'+(cx+.1)+' '+(cy-1.6)+'Z" fill="#FFFFFF"/><circle cx="'+(cx+1.3)+'" cy="'+(cy+1.4)+'" r=".55" fill="#FFFFFF"/>';
   else if(ek==="grandes")g+='<circle cx="'+(cx-1.4)+'" cy="'+(cy-2.1)+'" r="1.75" fill="#FFFFFF"/><circle cx="'+(cx+1.6)+'" cy="'+(cy+2)+'" r=".9" fill="#FFFFFF"/>';
   else if(ek==="ambar"||ek==="cielo"){var IR=ek==="ambar"?"#C98A2E":"#4FA3C7";g+='<ellipse cx="'+cx+'" cy="'+(cy+.3)+'" rx="'+(rx*.74)+'" ry="'+(ry*.74)+'" fill="'+IR+'"/><ellipse cx="'+cx+'" cy="'+(cy+.5)+'" rx="'+(rx*.4)+'" ry="'+(ry*.42)+'" fill="'+INK+'"/><circle cx="'+(cx-1.2)+'" cy="'+(cy-1.4)+'" r="1.2" fill="#FFFFFF"/><circle cx="'+(cx+1.2)+'" cy="'+(cy+1.6)+'" r=".5" fill="#FFFFFF"/>'}
   else if(ek==="clasico")g+='<clipPath id="'+cid+'p"><ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'"/></clipPath><path clip-path="url(#'+cid+'p)" d="M'+(cx+.1)+' '+(cy-1.2)+'L'+(cx+.6)+' '+(cy-6)+'L'+(cx+3.4)+' '+(cy-3.2)+'Z" fill="#FFFFFF"/>';
   else if(ek==="sinbrillo"){}
   else if(ek==="retro"){/* forma de huevo (más ancha abajo), los dos inclinados hacia el mismo lado; brillo ovalado grande adentro, arriba, con borde negro alrededor */
    var e=function(a,b){return (cx+a*rx).toFixed(2)+' '+(cy+b*ry).toFixed(2)};
    g='<g transform="rotate(9 '+cx+' '+cy+')"><path d="M'+e(0,-1)+'C'+e(.62,-1)+' '+e(1,-.45)+' '+e(1,.15)+'C'+e(1,.72)+' '+e(.56,1)+' '+e(0,1)+'C'+e(-.56,1)+' '+e(-1,.72)+' '+e(-1,.15)+'C'+e(-1,-.45)+' '+e(-.62,-1)+' '+e(0,-1)+'Z" fill="#111111"/>'+
    '<ellipse cx="'+(cx+rx*.2).toFixed(2)+'" cy="'+(cy-ry*.33).toFixed(2)+'" rx="'+(rx*.56).toFixed(2)+'" ry="'+(ry*.42).toFixed(2)+'" fill="#FFFFFF" transform="rotate(12 '+(cx+rx*.2).toFixed(2)+' '+(cy-ry*.33).toFixed(2)+')"/></g>'}
   else if(ek==="story")g='<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="#3A2213"/><ellipse cx="'+cx+'" cy="'+(cy+1.6)+'" rx="'+(rx*.7)+'" ry="'+(ry*.5)+'" fill="#5C3A20"/><circle cx="'+(cx+1.4)+'" cy="'+(cy-1.8)+'" r="1.7" fill="#FFFFFF"/><circle cx="'+(cx-1.6)+'" cy="'+(cy+1.9)+'" r=".7" fill="#FFFFFF"/>';
   else if(ek==="orig3")g='<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="#10204A"/><circle cx="'+(cx+1.15)+'" cy="'+(cy-1.3)+'" r="1.18" fill="#FFFFFF"/>';
   else if(ek==="orig2")g='<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="#10204A"/><circle cx="'+(cx+.98)+'" cy="'+(cy-1.56)+'" r="1.07" fill="#FFFFFF"/>';
   else if(ek==="pestanas"){var sd=i?1:-1;g+='<circle cx="'+(cx-1)+'" cy="'+(cy-1.2)+'" r="1.05" fill="#FFFFFF"/><path d="M'+(cx+sd*2.4)+' '+(cy-2.3)+'L'+(cx+sd*4.4)+' '+(cy-3.9)+'M'+(cx+sd*3)+' '+(cy-1.1)+'L'+(cx+sd*5.1)+' '+(cy-2)+'" stroke="'+INK+'" stroke-width="1.1" stroke-linecap="round"/>'}
   else if(ek==="destellos")g+='<path d="'+STAR+'" transform="translate('+(cx-1.1)+' '+(cy-1.7)+') scale(1.35)" fill="#FFFFFF"/><path d="'+STAR+'" transform="translate('+(cx+1.3)+' '+(cy+1.6)+') scale(.75)" fill="#FFFFFF"/>';
   else g+='<circle cx="'+(cx-1)+'" cy="'+(cy-1.4)+'" r="1.15" fill="#FFFFFF"/>'}
  return '<g class="rk-eye" data-i="'+i+'" data-cx="'+cx+'" data-cy="'+cy+'" data-rx="'+rx+'" data-ry="'+ry+'"><g class="rk-esq"><g class="rk-pup">'+g+'</g>'+
   '<clipPath id="'+cid+'k"><ellipse cx="'+cx+'" cy="'+cy+'" rx="'+(rx+1.4)+'" ry="'+(ry+1.4)+'"/></clipPath><g clip-path="url(#'+cid+'k)">'+
   '<path class="rk-lo" fill="'+skin+'"/><path class="rk-lol" fill="none" stroke="none"/>'+
   '<path class="rk-up" fill="'+skin+'"/><path class="rk-lash" fill="none" stroke="'+INK+'" stroke-width="1.9" stroke-linecap="round" stroke-opacity="0"/>'+
   '</g></g></g>'}
 function face(skin,id,ek){
  var s='';
  /* mejillas planas */
  var E0=EYES[ek];
  if(ek==="antifaz")s+='<path d="M30.6 57.4Q30.6 50.6 41 50.6Q46 50.6 50 52.6Q54 50.6 59 50.6Q69.4 50.6 69.4 57.4Q69.4 64.4 59 64.4Q54 64.4 50 61.4Q46 64.4 41 64.4Q30.6 64.4 30.6 57.4Z" fill="#6E4226"/><path d="M32.4 55Q33.6 51.8 39 51.6" stroke="#8E5A36" stroke-width="1.2" fill="none" stroke-linecap="round"/>';
  if(ek==="gafas")E0.c.forEach(function(c){s+='<circle cx="'+(c[0]+.5)+'" cy="'+(c[1]+.6)+'" r="7.6" fill="'+BRS+'"/><circle cx="'+c[0]+'" cy="'+c[1]+'" r="7.6" fill="'+BR+'"/><circle cx="'+c[0]+'" cy="'+c[1]+'" r="6" fill="#D3EEF1"/>'});
  s+=eyeM(id,0,skin,ek)+eyeM(id,1,skin,ek);
  if(ek==="gafas")s+='<rect x="47.4" y="55" width="5.2" height="2.6" rx="1.3" fill="'+BRS+'"/>'+E0.c.map(function(c){return '<path d="M'+(c[0]-4.4)+' '+(c[1]-1.6)+'Q'+(c[0]-3.6)+' '+(c[1]-4.4)+' '+(c[0]-.6)+' '+(c[1]-5)+'" stroke="#FFFFFF" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".8"/>'}).join("");
  s+='<ellipse cx="34.2" cy="64.6" rx="3.4" ry="2.2" fill="'+CHK+'" opacity=".8"/><ellipse cx="65.8" cy="64.6" rx="3.4" ry="2.2" fill="'+CHK+'" opacity=".8"/>';
  /* bocas */
  s+='<path data-p="idle" d="M45.6 66.2Q50 70.2 54.4 66.2" stroke="'+INK+'" stroke-width="1.9" fill="none" stroke-linecap="round"/>';
  s+='<g data-p="happy wink"><path d="M44.8 65.4Q50 72.6 55.2 65.4Z" fill="'+INK+'" stroke="'+INK+'" stroke-width="1.2" stroke-linejoin="round"/><path d="M47 69.2Q50 71 53 69.2Q51.6 68 50 68Q48.4 68 47 69.2Z" fill="#E86A6A"/></g>';
  s+='<g data-p="joy"><path d="M43.8 64.6Q50 75 56.2 64.6Z" fill="'+INK+'" stroke="'+INK+'" stroke-width="1.2" stroke-linejoin="round"/><path d="M46.4 70.4Q50 72.8 53.6 70.4Q51.8 68.6 50 68.6Q48.2 68.6 46.4 70.4Z" fill="#E86A6A"/></g>';
  s+='<ellipse data-p="wow" cx="50" cy="68.4" rx="2.6" ry="3.2" fill="'+INK+'"/>';
  s+='<ellipse data-p="curious" cx="52.2" cy="67.8" rx="1.7" ry="1.9" fill="'+INK+'"/>';
  s+='<path data-p="think" d="M47 67.8Q50.4 66.8 53.4 68.2" stroke="'+INK+'" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
  s+='<path data-p="sadhope" d="M46.4 67.6Q50 69.6 53.6 67.6" stroke="'+INK+'" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
  s+='<path data-p="sad no" d="M46 68.8Q50 65.8 54 68.8" stroke="'+INK+'" stroke-width="1.9" fill="none" stroke-linecap="round"/>';
  s+='<path data-p="meh" d="M46.4 67.6H53.6" stroke="'+INK+'" stroke-width="1.9" stroke-linecap="round"/>';
  s+='<ellipse data-p="talk" class="rk-mouth" cx="50" cy="67.8" rx="3.2" ry="2.6" fill="'+INK+'"/>';
  s+='<ellipse data-p="sleep" cx="50" cy="68.2" rx="1.6" ry="1.3" fill="'+INK+'" opacity=".8"/>';
  s+='<g data-p="yawn"><ellipse cx="50" cy="68.6" rx="3" ry="3.9" fill="'+INK+'"/><ellipse cx="50" cy="71" rx="1.9" ry="1.1" fill="#E86A6A"/></g>';
  s+='<g data-p="sleep"><g class="rk-zz"><text x="66" y="40" font-size="7" font-weight="900" fill="'+INK+'" opacity=".55">z</text><text x="71" y="33" font-size="5" font-weight="900" fill="'+INK+'" opacity=".4">z</text></g></g>';
  /* cejas: gruesas, redondeadas y un poco arqueadas; el motor las mueve con cada emoción */
  var br=[0,1].map(function(i){return '<g class="rk-brow" data-i="'+i+'"><path d="M-2.9 .7Q0 -1.1 2.9 .7" stroke="'+INK+'" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>'}).join("");
  return [s,br]}

 /* ---------- gorro, solapas, gafas y anillo de la flecha ---------- */
 /* ---------- gorro: casquete, orejeras, gafas y flecha como hijos (cada uno con su pivote) ---------- */
 var CAPD="M22 51Q22 25.6 50 24Q78 25.6 78 51Q66 44 50 44Q34 44 22 51Z";
 function capParts(id){
  var s='<clipPath id="'+id+'c"><path d="'+CAPD+'"/></clipPath>';
  s+='<path class="rk-capj" d="'+CAPD+'" fill="'+CAP+'"/><g clip-path="url(#'+id+'c)"><path d="M54 20L84 20L84 55L60 55Q64 40 54 20Z" fill="'+CAPS+'"/><path class="rk-caphl" d="M28 42Q29 31 40 27.4" stroke="'+CAPH+'" stroke-width="2" fill="none" stroke-linecap="round"/></g>';
  /* borde con grosor: baja un poco sobre la cabeza para que nunca aparezca un hueco */
  s+='<path class="rk-capj" d="M22 51Q34 44 50 44Q66 44 78 51L78 53.6Q66 46.6 50 46.6Q34 46.6 22 53.6Z" fill="'+CAPS+'"/>';
  s+='<path class="rk-strap" d="M23.2 41.4Q50 31.6 76.8 41.4L76.4 44.4Q50 34.8 23.6 44.4Z" fill="'+STRAP+'"/>';
  s+='<ellipse cx="50" cy="25.6" rx="4.6" ry="1.7" fill="'+BRS+'"/><ellipse cx="50" cy="24.8" rx="4.6" ry="1.7" fill="'+BR+'"/>';
  return s}
 /* orejeras: nacen dentro del borde del gorro (traslape) */
 function flapL(){return '<path d="M23.6 45Q17.4 47 17 56Q16.8 63.6 21.6 64.4Q25.6 65 26.2 60.2L26.4 46.4Z" fill="'+CAP+'"/><path d="M17.2 58.6Q17.8 63.8 21.6 64.4Q25.6 65 26.2 60.2" stroke="'+LIN+'" stroke-width="2.2" fill="none" stroke-linecap="round"/>'}
 function flapR(){return '<path d="M76.4 45Q82.6 47 83 56Q83.2 63.6 78.4 64.4Q74.4 65 73.8 60.2L73.6 46.4Z" fill="'+CAPS+'"/><path d="M82.8 58.6Q82.2 63.8 78.4 64.4Q74.4 65 73.8 60.2" stroke="#D2B48A" stroke-width="2.2" fill="none" stroke-linecap="round"/>'}
 function goggles(){var s="";[[40.6,37.4],[59.4,37.4]].forEach(function(c){s+='<circle cx="'+(c[0]+.7)+'" cy="'+(c[1]+.8)+'" r="7" fill="'+BRS+'"/><circle cx="'+c[0]+'" cy="'+c[1]+'" r="7" fill="'+BR+'"/><circle cx="'+c[0]+'" cy="'+c[1]+'" r="4.8" fill="'+LENS+'"/><path d="M'+(c[0]-3)+' '+(c[1]-.6)+'Q'+(c[0]-2.4)+' '+(c[1]-3)+' '+(c[0]+.2)+' '+(c[1]-3.4)+'" stroke="#FFFFFF" stroke-width="1.5" fill="none" stroke-linecap="round"/>'});return s+'<rect x="47.2" y="36" width="5.6" height="2.8" rx="1.4" fill="'+BRS+'"/>'}
 /* flecha: el asta entra en el gorro (se dibuja antes que el casquete) */
 function arrow(){return '<rect x="48.6" y="9" width="2.8" height="19" rx="1" fill="'+GOLD+'"/><rect x="50" y="9" width="1.4" height="19" fill="'+GOLDS+'"/><path d="M50 1.6Q51.2 1.6 52 2.7L57.4 10.4Q58.3 12 56.5 12H43.5Q41.7 12 42.6 10.4L48 2.7Q48.8 1.6 50 1.6Z" fill="'+GOLD+'"/><path d="M50 1.6Q51.2 1.6 52 2.7L57.4 10.4Q58.3 12 56.5 12H50Z" fill="'+GOLDS+'"/>'}
 /* piernas: la parte alta entra por debajo del cuerpo */
 /* piernas cortas y botitas de aviador: puntera redonda hacia afuera, borde de borrego como el forro del gorro,
    ojales, suela oscura y brillo en la punta. La parte alta del pantalón entra bajo el cuerpo. */
 var BOOT="#8A5230",BOOTS="#6E3F22",BSOLE="#3E2618";
 function leg(m){var X=function(x){return (m<0?x:100-x).toFixed(2)},s="";
  var P=function(d){return d.replace(/X\(([-\d.]+)\)/g,function(_,x){return X(+x)})};
  s+='<path d="'+P("MX(41.6) 69.6LX(47.2) 69.6LX(47.2) 82.4LX(41.6) 82.4Z")+'" fill="'+LEG+'"/><path d="'+(m<0?P("MX(44.8) 69.6LX(47.2) 69.6LX(47.2) 82.4LX(44.8) 82.4Z"):"M55.8 69.6L58.4 69.6L58.4 82.4L55.8 82.4Z")+'" fill="'+LEGS+'"/>';
  /* bota */
  s+='<path d="'+P("MX(40.4) 82.2QX(40.4) 80.8 X(41.8) 80.8LX(46.8) 80.8QX(48.2) 80.8 X(48.2) 82.2LX(48.2) 88.8QX(48.2) 92 X(45) 92LX(38.4) 92QX(34.4) 92 X(34.4) 89.2QX(34.4) 86.2 X(37.8) 85.8QX(40.4) 85.5 X(40.4) 83.6Z")+'" fill="'+BOOT+'"/>';
  if(m<0)s+='<path d="'+P("MX(45.6) 80.8LX(46.8) 80.8QX(48.2) 80.8 X(48.2) 82.2LX(48.2) 88.8QX(48.2) 92 X(45) 92LX(43.6) 92QX(45.6) 91 X(45.6) 88.4Z")+'" fill="'+BOOTS+'"/>';
  s+='<path d="'+P("MX(34.5) 89.6QX(34.8) 92 X(38.4) 92LX(45) 92QX(48.2) 92 X(48.2) 89LX(48.2) 90.6QX(48) 93.4 X(45) 93.4LX(38.4) 93.4QX(34.2) 93.4 X(34.5) 89.6Z")+'" fill="'+BSOLE+'"/>';
  s+='<ellipse cx="'+X(37.4)+'" cy="87.7" rx="1.7" ry=".9" fill="#B07A50"/>';
  s+='<circle class="rk-lace" cx="'+X(43.4)+'" cy="84.6" r=".55" fill="'+LIN+'"/><circle class="rk-lace" cx="'+X(43.4)+'" cy="87" r=".55" fill="'+LIN+'"/>';
  /* borde de borrego */
  s+='<rect x="'+(m<0?39.8:100-49)+'" y="80.4" width="9.2" height="3.1" rx="1.55" fill="'+LIN+'"/><rect x="'+(m<0?45.4:56.6)+'" y="80.4" width="3.6" height="3.1" rx="1.55" fill="#D9BC92"/>';
  return s}
 function legL(){return leg(-1)}
 function legR(){return leg(1)}
 /* brazos: hombro redondo centrado en el pivote (dentro del cuerpo), así la unión se ve igual en cualquier ángulo;
    manga con su sombra del lado de afuera y puño un poco más oscuro */
 var SHL=[27.8,62.4],SHR=[72.2,62.4];
 function arm(sh,hx,hy,side){var x=sh[0],y=sh[1];
  return '<path d="M'+x+' '+y+'L'+hx+' '+hy+'" stroke="'+LEG+'" stroke-width="6" stroke-linecap="round"/>'+
   '<path d="M'+(x+side*1.6)+' '+(y+.4)+'L'+(hx+side*1.6)+' '+(hy+.2)+'" stroke="'+LEGS+'" stroke-width="2.4" stroke-linecap="round"/>'+
   '<circle cx="'+hx+'" cy="'+hy+'" r="3" fill="'+LEGS+'"/><circle cx="'+(hx-side*.6)+'" cy="'+(hy-.7)+'" r="1.9" fill="'+LEG+'"/>'+
   '<circle cx="'+x+'" cy="'+y+'" r="3" fill="'+LEG+'"/>'}
 function armL(){return arm(SHL,21.4,71.6,-1)}
 function armR(){return arm(SHR,78.6,71.6,1)}

 /* esqueleto: raíz › (sombra, piernas, cuerpo › (brazos, cuerpo, cara, gorro › (flecha, orejeras, casquete, gafas), cejas)).
    Cada grupo lleva data-px/data-py con su pivote; el motor escribe su transform completo en cada cuadro. */
 function grp(cls,px,py,inner){return '<g class="'+cls+'" data-px="'+px+'" data-py="'+py+'">'+inner+'</g>'}
 /* acabados: liso (el actual), tinta a mano, papel recortado y mínimo. Los tres nuevos llevan asimetría intencional:
    gorro ladeado, orejera derecha levantada y flecha un poco chueca. */
 var FIN={liso:{n:"Liso",d:"El acabado actual: formas planas y simétricas."},
  tinta:{n:"Tinta a mano",d:"Contorno de tinta con trazo irregular, como dibujado con plumón. Gorro ladeado y una orejera arriba."},
  papel:{n:"Papel recortado",d:"Capas de papel con sombra entre ellas y textura de papel. Gorro ladeado y una orejera arriba."},
  minimo:{n:"Mínimo",d:"Muy pocas piezas, como un logotipo: sin gafas, sin correa, sin marcas. Gorro ladeado."}};
 var FINK=["liso","tinta","papel","minimo"];
 var finCur=null;try{finCur=localStorage.getItem("vocatlas_acabado")}catch(e){}
 function finPick(k){if(k){finCur=k;try{localStorage.setItem("vocatlas_acabado",k)}catch(e){}}return FIN[finCur]?finCur:"liso"}
 function build(model,ek,fx,sk){if(model==="R")return buildR();if(model==="O")return buildO();if(model==="P")return buildP();if(model==="S")return buildS();if(model==="T")return buildS("ref");if(model==="U"){var sk2=sk===undefined?skinCur:sk;if(sk2==="clasico")return build("C",ek,fx);return buildS("ref",true,sk2)}ek=EYES[ek]?ek:eyePick();fx=FIN[fx]?fx:finPick();
  var id="rbm"+(++N),body,skin;
  if(model==="A"){body=globe(id,27);skin="#F7E0BD"}
  else if(model==="B"){body=compass(id,false);skin="#FBF0DA"}
  else{body=compass(id,true);skin="#F7E0BD"}
  var fc=face(skin,id,ek);
  var hat=grp("rk-hat",50,42,grp("rk-arrow",50,26,arrow())+grp("rk-flapL",24,47,flapL())+grp("rk-flapR",76,47,flapR())+capParts(id)+grp("rk-gog",50,38,goggles()));
  var flt="",fa="",ha="";
  if(fx==="tinta"){flt='<filter id="'+id+'f" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="1" result="d0"/><feTurbulence type="fractalNoise" baseFrequency=".28" numOctaves="1" seed="4" result="n"/><feDisplacementMap in="d0" in2="n" scale="1.6" xChannelSelector="R" yChannelSelector="G" result="d"/><feFlood flood-color="#2B1D16"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';fa=' filter="url(#'+id+'f)"'}
  if(fx==="papel"){flt='<filter id="'+id+'f" x="-10%" y="-10%" width="125%" height="125%"><feTurbulence type="fractalNoise" baseFrequency="2.2" numOctaves="1" seed="7" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .3 0 0 0 0 .2 0 0 0 0 .1 0 0 0 .16 0" result="g"/><feComposite in="g" in2="SourceAlpha" operator="in" result="gt"/><feDropShadow in="SourceGraphic" dx=".8" dy="1.2" stdDeviation=".3" flood-color="#4A2E18" flood-opacity=".45" result="ds"/><feMerge><feMergeNode in="ds"/><feMergeNode in="gt"/></feMerge></filter>'+
   '<filter id="'+id+'h" x="-10%" y="-10%" width="125%" height="130%"><feDropShadow dx=".5" dy="1.1" stdDeviation=".35" flood-color="#3A2414" flood-opacity=".5"/></filter>';fa=' filter="url(#'+id+'f)"';ha=' filter="url(#'+id+'h)"'}
  if(ha)hat='<g'+ha+'>'+hat+'</g>';
  return '<svg class="rbx rbx-'+model+'" data-acabado="'+fx+'"'+(fx!=="liso"?' data-asim="1"':'')+' data-ojos="'+ek+'"'+(ek==="gafas"?' data-sin-gafas="1"':'')+(EYES[ek].idle?' data-ojos-idle="'+EYES[ek].idle+'"':'')+' viewBox="0 0 100 100" aria-hidden="true">'+
   grp("rk-root",50,92,
    '<g class="rk-shadow"><ellipse class="rk-sh" cx="50" cy="92" rx="21" ry="2.8" fill="var(--rb-sh,#13213F)" opacity=".2"/><ellipse cx="42" cy="92" rx="6.4" ry="1.3" fill="#13213F" opacity=".22"/><ellipse cx="58" cy="92" rx="6.4" ry="1.3" fill="#13213F" opacity=".22"/></g>'+
    flt+'<g class="rk-char"'+fa+'>'+grp("rk-legL",44,72,legL())+grp("rk-legR",56,72,legR())+
    grp("rk-body",50,82,
     body+'<g class="rk-face">'+fc[0]+'</g>'+hat)+'</g>'
   )+'</svg>';
 }

 /* ================= motor de animación: un solo bucle para todos los Rumbo visibles ================= */
 /* ================= modelo R: el del boceto =================
    Brújula con cara: cuerpo y cabeza son una sola pieza. Contorno café oscuro del mismo grosor en todo,
    con uniones y puntas redondeadas. Ojos enormes, bajos y juntitos; gorro de aviador ladeado a la derecha
    con orejeras desiguales; flecha que escapa por arriba; manitas con guante que flotan; piernas cortas con botitas. */
 var RO="#3A2418",RW=1.6,RRING="#F5B935",RRINGS="#D9922A",RRINGH="#FFE08A",RDIAL="#FFF6E5",RTICK="#E3C99A",
  RHAT="#8E5B3A",RHATS="#734528",RHATH="#AD7550",RFUR="#F6E6CA",RFURS="#E3CDA6",RGOG="#C98A3A",RLENS="#7CC0EA",RSTRAP="#6A3E22",
  RLEG="#3E68A0",RLEGS="#2C4F80",RGLV="#7A4A2E",RGLVS="#5E3620",RARW="#F07C2E",RARWS="#CF5F1A",RPUP="#2B1B14";
 var RE=[[41.8,63.6],[58.2,63.6]],RERX=5.6,RERY=6.5;
 function ln(o){return ' stroke="'+RO+'" stroke-width="'+(o||RW)+'" stroke-linejoin="round" stroke-linecap="round"'}
 function eyeR(id,i){var c=RE[i],cx=c[0],cy=c[1],rx=RERX,ry=RERY,cid=id+"r"+i;
  return '<g class="rk-eye" data-i="'+i+'" data-cx="'+cx+'" data-cy="'+cy+'" data-rx="'+rx+'" data-ry="'+ry+'"><g class="rk-esq"><g class="rk-pup">'+
   '<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+RPUP+'"/>'+
   '<clipPath id="'+cid+'w"><ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'"/></clipPath><g clip-path="url(#'+cid+'w)"><g class="rk-iris">'+
   '<circle cx="'+(cx-1.5)+'" cy="'+(cy-2)+'" r="2.3" fill="#FFFFFF"/><circle cx="'+(cx+1.9)+'" cy="'+(cy+2.4)+'" r="1" fill="#FFFFFF"/></g></g></g>'+
   '<clipPath id="'+cid+'k"><ellipse cx="'+cx+'" cy="'+cy+'" rx="'+(rx+1.3)+'" ry="'+(ry+1.3)+'"/></clipPath><g clip-path="url(#'+cid+'k)">'+
   '<path class="rk-lo" fill="'+RDIAL+'"/><path class="rk-lol" fill="none" stroke="none"/>'+
   '<path class="rk-up" fill="'+RDIAL+'"/><path class="rk-lash" fill="none" stroke="'+RO+'" stroke-width="1.6" stroke-linecap="round" stroke-opacity="0"/>'+
   '</g></g></g>'}
 function faceR(id){var s="";
  s+='<ellipse cx="35" cy="71.6" rx="2.9" ry="1.9" fill="#F7A1A1" opacity=".8"/><ellipse cx="65" cy="71.6" rx="2.9" ry="1.9" fill="#F7A1A1" opacity=".8"/>';
  s+=eyeR(id,0)+eyeR(id,1);
  var MO="#5A2A26",TG="#F28A8A",L=function(d,w){return '<path d="'+d+'" fill="none"'+ln(w||1.4)+'/>'};
  s+='<g data-p="idle">'+L("M48.1 74.3Q50 76.5 51.9 74.3")+'</g>';
  s+='<g data-p="happy wink"><path d="M47.4 73.9Q50 77.8 52.6 73.9Z" fill="'+MO+'"'+ln(1.2)+'/><path d="M48.7 75.8Q50 77 51.3 75.8Q50 75.1 48.7 75.8Z" fill="'+TG+'"/></g>';
  s+='<g data-p="joy"><path d="M46.8 73.5Q50 79.2 53.2 73.5Z" fill="'+MO+'"'+ln(1.2)+'/><path d="M48.2 76.4Q50 78.2 51.8 76.4Q50 75.4 48.2 76.4Z" fill="'+TG+'"/></g>';
  s+='<ellipse data-p="wow" cx="50" cy="75.5" rx="1.5" ry="1.9" fill="'+MO+'"'+ln(1.1)+'/>';
  s+='<ellipse data-p="curious" cx="51.2" cy="75.2" rx="1" ry="1.2" fill="'+MO+'"'+ln(1)+'/>';
  s+='<g data-p="think">'+L("M48.3 75.3Q50 74.6 51.8 75.5")+'</g>';
  s+='<g data-p="sadhope">'+L("M48 75Q50 76.3 52 75")+'</g>';
  s+='<g data-p="sad no">'+L("M47.9 76.1Q50 74.3 52.1 76.1")+'</g>';
  s+='<g data-p="meh">'+L("M48.3 75.3H51.7")+'</g>';
  s+='<ellipse data-p="talk" class="rk-mouth" cx="50" cy="75.3" rx="1.8" ry="1.5" fill="'+MO+'"'+ln(1.1)+'/>';
  s+='<ellipse data-p="sleep" cx="50" cy="75.5" rx=".9" ry=".7" fill="'+MO+'"/>';
  s+='<ellipse data-p="yawn" cx="50" cy="75.8" rx="1.9" ry="2.5" fill="'+MO+'"'+ln(1.1)+'/>';
  s+='<g data-p="sleep"><g class="rk-zz"><text x="70" y="44" font-size="7" font-weight="900" fill="'+RO+'" opacity=".55">z</text><text x="75" y="37" font-size="5" font-weight="900" fill="'+RO+'" opacity=".4">z</text></g></g>';
  var br=[0,1].map(function(i){return '<g class="rk-brow" data-i="'+i+'" transform="translate('+RE[i][0]+' '+(RE[i][1]-RERY-3.4)+')"><path d="M-2.6 .5Q0 -.9 2.6 .5" fill="none"'+ln(1.5)+'/></g>'}).join("");
  return [s,br]}
 function gloveR(x,y,side){/* manita café con puño crema; el pulgar va hacia el cuerpo */
  var t=-side,s='<ellipse cx="'+(x+t*3.4)+'" cy="'+(y-.6)+'" rx="2.1" ry="1.6" transform="rotate('+(t*-30)+' '+(x+t*3.4)+' '+(y-.6)+')" fill="'+RGLV+'"'+ln(1.3)+'/>';
  s+='<path d="M'+(x-3.4)+' '+(y+1.6)+'C'+(x-4)+' '+(y-1.8)+' '+(x-2.6)+' '+(y-4.6)+' '+(x+.2)+' '+(y-4.6)+'C'+(x+3)+' '+(y-4.6)+' '+(x+4)+' '+(y-2)+' '+(x+3.6)+' '+(y+1.2)+'C'+(x+3.3)+' '+(y+3)+' '+(x+1.6)+' '+(y+3.6)+' '+x+' '+(y+3.6)+'C'+(x-1.8)+' '+(y+3.6)+' '+(x-3.1)+' '+(y+3)+' '+(x-3.4)+' '+(y+1.6)+'Z" fill="'+RGLV+'"'+ln(1.3)+'/>';
  s+='<rect x="'+(x-3.3)+'" y="'+(y+2.6)+'" width="6.6" height="2.6" rx="1.3" fill="'+RFUR+'"'+ln(1.2)+'/>';
  s+='<path d="M'+(x-1.9)+' '+(y-2.6)+'Q'+(x-1)+' '+(y-3.6)+' '+(x+.4)+' '+(y-3.6)+'" stroke="'+RHATH+'" stroke-width="1" fill="none" stroke-linecap="round"/>';
  return s}
 function legRm(side){var X=function(x){return (side<0?x:100-x).toFixed(2)},s="";
  s+='<path d="M'+X(42)+' 81.6L'+X(45)+' 81.6L'+X(45)+' 91L'+X(42)+' 91Z" fill="'+RLEG+'"'+ln(1.3)+'/>';
  s+='<path d="M'+X(46)+' 91.6C'+X(46.6)+' 95.8 '+X(45)+' 97.4 '+X(41.4)+' 97.4L'+X(37)+' 97.4C'+X(34.1)+' 97.4 '+X(33.7)+' 94.5 '+X(36.4)+' 93.5C'+X(38.2)+' 92.8 '+X(40)+' 92.6 '+X(41)+' 91.4Z" fill="'+RGLV+'"'+ln(1.3)+'/>';
  s+='<rect x="'+(side<0?40.2:100-46.8)+'" y="89.6" width="6.6" height="2.8" rx="1.4" fill="'+RFUR+'"'+ln(1.2)+'/>';
  s+='<ellipse cx="'+X(37.8)+'" cy="94.6" rx="1.3" ry=".6" fill="'+RHATH+'"/>';
  return s}
 function buildR(){
  var id="rbm"+(++N),fc=faceR(id);
  /* cuerpo: aro dorado con grosor, carátula crema con marcas cortas y suaves */
  var body='<circle class="rk-core" cx="50" cy="60" r="27" fill="'+RRING+'"/>'+crescent(50,60,26.4,-3.2,-3.6,RRINGS)+
   '<path d="M25.6 66A25 25 0 0 1 27.6 49" stroke="'+RRINGH+'" stroke-width="2" fill="none" stroke-linecap="round"/>'+
   '<circle cx="50" cy="60" r="27" fill="none"'+ln()+'/>'+
   '<circle cx="50" cy="60" r="20.8" fill="'+RDIAL+'"'+ln(1.3)+'/>'+crescent(50,60,20.1,-2.2,-2.6,"#F6E7CC");
  [0,90,180,270].forEach(function(a){var t=a*Math.PI/180,c=Math.cos(t),n=Math.sin(t);body+='<path class="rk-tick" d="M'+(50+c*18.4).toFixed(2)+' '+(60+n*18.4).toFixed(2)+'L'+(50+c*20.3).toFixed(2)+' '+(60+n*20.3).toFixed(2)+'" stroke="'+RTICK+'" stroke-width="1.5" stroke-linecap="round"/>'});
  [].forEach(function(a){var t=a*Math.PI/180;body+='<circle class="rk-tick" cx="'+(50+Math.cos(t)*19.6).toFixed(2)+'" cy="'+(60+Math.sin(t)*19.6).toFixed(2)+'" r=".75" fill="'+RTICK+'"/>'});
  /* gorro: flecha detrás, orejeras, casquete con costura, correa, borde de piel y gafas */
  var DOME="M22.6 42.6C21.8 27 33.6 15.4 50 15.4C66.4 15.4 78.2 27 77.4 42.6Q50 25.6 22.6 42.6Z";
  var arrow='<path d="M49.25 18L49.25 8.2Q49.25 7.3 50 7.3Q50.75 7.3 50.75 8.2L50.75 18Z" fill="'+RARW+'"'+ln(1.2)+'/>'+
   '<path d="M50 2.4Q50.85 2.4 51.4 3.2L54.4 7.9Q55 9 53.8 9L46.2 9Q45 9 45.6 7.9L48.6 3.2Q49.15 2.4 50 2.4Z" fill="'+RARW+'"'+ln(1.3)+'/>'+
   '<path d="M50.4 3.8L53.2 8" stroke="'+RARWS+'" stroke-width="1.1" stroke-linecap="round"/>';
  var flapL='<path d="M22 42.4C19 49.6 18.6 57.6 19.8 63.6C20.4 67 18.6 68.8 16 69.4C13.6 70 13.4 73.2 16.2 73.4C21 73.6 24.8 70.2 25.4 65C26 58.2 26.4 50.2 26.6 43.4Z" fill="'+RHAT+'"'+ln()+'/>'+
   '<path d="M17 71.6C20.4 71.8 23 69.6 23.8 65.2" stroke="'+RFUR+'" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
  var flapR='<path d="M78 42.4C80.8 49.6 81.4 57.6 80.2 63.6C79.6 67 81.4 68.8 84 69.4C86.4 70 86.6 73.2 83.8 73.4C79 73.6 75.2 70.2 74.6 65C74 58.2 73.6 50.2 73.4 43.4Z" fill="'+RHATS+'"'+ln()+'/>'+
   '<path d="M83 71.6C79.6 71.8 77 69.6 76.2 65.2" stroke="'+RFURS+'" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
  var cap='<clipPath id="'+id+'d"><path d="'+DOME+'"/></clipPath><path class="rk-capj" d="'+DOME+'" fill="'+RHAT+'"/>'+
   '<g clip-path="url(#'+id+'d)"><path d="M57 14C71 18 83 30 81 50L92 50L92 14Z" fill="'+RHATS+'"/>'+
   '<path d="M22.6 35.6C34 24.6 66 24.6 77.4 35.6" stroke="'+RSTRAP+'" stroke-width="2.8" fill="none"/>'+
   '<path d="M50 15.6C51.8 22 51.8 28 50.6 33.6" stroke="'+RHATS+'" stroke-width="1.2" fill="none" stroke-dasharray="1.6 1.4" stroke-linecap="round"/></g>'+
   '<path d="M27.6 34Q29.4 24.2 39.6 19.6" stroke="'+RHATH+'" stroke-width="1.8" fill="none" stroke-linecap="round"/>'+
   '<path d="'+DOME+'" fill="none"'+ln()+'/>'+
   '<path class="rk-capj" d="M21.4 41.6Q50 23.4 78.6 41.6C80.4 43 80.2 46 77.6 46.4Q50 29.6 22.4 46.4C19.8 46 19.6 43 21.4 41.6Z" fill="'+RFUR+'"'+ln()+'/>'+
   '<path d="M25 44.2Q50 30.4 75 44.2" stroke="'+RFURS+'" stroke-width="1.3" fill="none" stroke-linecap="round"/>';
  var gog='<rect x="45" y="26" width="10" height="2.4" rx="1.2" fill="'+RGOG+'"'+ln(1.1)+'/>';
  [[40.8,27.2],[59.2,27.2]].forEach(function(c){gog+='<circle cx="'+c[0]+'" cy="'+c[1]+'" r="4.5" fill="'+RGOG+'"'+ln(1.3)+'/><circle cx="'+c[0]+'" cy="'+c[1]+'" r="2.9" fill="'+RLENS+'"/><path d="M'+(c[0]-1.9)+' '+(c[1]-.3)+'Q'+(c[0]-1.5)+' '+(c[1]-2)+' '+(c[0]+.3)+' '+(c[1]-2.2)+'" stroke="#FFFFFF" stroke-width="1" fill="none" stroke-linecap="round"/>'});
  var hat=grp("rk-hat",50,44,grp("rk-arrow",50,17,arrow)+grp("rk-flapL",24.4,43.4,flapL)+grp("rk-flapR",76.2,43,flapR)+cap+grp("rk-gog",50,27,gog));
  return '<svg class="rbx rbx-R" data-ojos="R" data-hatr="4" data-arr="-10" data-eyefix="1" data-brow-auto="1" viewBox="0 0 100 100" aria-hidden="true">'+
   grp("rk-root",50,97.6,
    '<g class="rk-shadow"><ellipse class="rk-sh" cx="50" cy="97.8" rx="20" ry="2.2" fill="var(--rb-sh,#13213F)" opacity=".18"/><ellipse cx="40.4" cy="97.7" rx="5.6" ry="1.1" fill="#13213F" opacity=".25"/><ellipse cx="59.6" cy="97.7" rx="5.6" ry="1.1" fill="#13213F" opacity=".25"/></g>'+
    grp("rk-legL",43.4,83,legRm(-1))+grp("rk-legR",56.6,83,legRm(1))+
    grp("rk-body",50,86,body+'<g class="rk-face">'+fc[0]+'</g>'+'<g class="rk-brows" style="opacity:0">'+fc[1]+'</g>'+hat)+
    grp("rk-handL",11,57,gloveR(11,57,-1))+grp("rk-handR",89,57,gloveR(89,57,1))
   )+'</svg>'}

 /* ================= modelo O: el original, mejorado =================
    Mismo personaje del principio (globo con cara, gorro de aviador con la lengüeta de la correa a la izquierda,
    contorno oscuro) con tres mejoras: el globo es un planeta (océano, continentes, nubes, atmósfera y lado de noche),
    el gorro es un casquete limpio con costura, gafas y orejeras con forro, y las patas llevan botitas. */
 var OOL="#412D19",OGL="#1E1A1C",OSEA="#4BA3DB",OSEAD="#3A8CC6",OLAND="#7CC36A",OLANDD="#5FA552",OCAP="#93522E",OCAPL="#B06A3E",OCAPD="#6F3B1F",
  OLIN="#F1D9B0",OSTR="#C8823C",OSTRL="#E2A866",OBR="#E2A24E",OBRD="#B07A36",OLENS="#A8D4E0",OLEG="#3B6296",OLEGD="#2F5079",OBOOT="#8A5230",OBOOTD="#6E3F22",OGLD="#F1A43E";
 var OC=[50,57],ORR=23.5;
 function lo(w){return ' stroke="'+OOL+'" stroke-width="'+(w||1.4)+'" stroke-linejoin="round" stroke-linecap="round"'}
 function planetO(id){var cx=OC[0],cy=OC[1],r=ORR,s="";
  var LANDS=[[[-1.05,.02],[-.72,-.04],[-.52,.1],[-.44,.36],[-.22,.5],[-.14,.76],[-.42,1.05],[-1.05,1]],
   [[.5,-.64],[.76,-.72],[1.05,-.5],[1.05,.5],[.86,.62],[.62,.5],[.55,.28],[.7,.08],[.6,-.22]],[[.2,.76],[.42,.72],[.52,.88],[.3,.96]]];
  s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(r+1.8)+'" fill="#BFE6FA" opacity=".55"/>';
  s+='<clipPath id="'+id+'p"><circle cx="'+cx+'" cy="'+cy+'" r="'+r+'"/></clipPath>';
  s+='<circle class="rk-core" cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+OSEA+'"/>';
  s+='<g clip-path="url(#'+id+'p)">';
  /* los puntos se dan en su posición final sobre la cara; se convierten al disco antes de proyectar a la esfera */
  function inv(L){return L.map(function(q){var df=Math.hypot(q[0],q[1])||1e-6,d=(2/Math.PI)*Math.asin(Math.min(1,df));return [q[0]/df*d,q[1]/df*d]})}
  LANDS.forEach(function(L){var d=sm(sph(inv(L),cx,cy,r));s+='<path d="'+d+'" fill="'+OLAND+'"/><path d="'+d+'" fill="none" stroke="'+OLANDD+'" stroke-width=".8"/>'});
  /* nubes */
  s+='<path d="M'+(cx-20)+' '+(cy-7)+'q2.4 -2.2 5 -.6q2 -1.6 4 .2" stroke="#FFFFFF" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".85"/>';
  s+='<path d="M'+(cx+11)+' '+(cy+15)+'q2.2 -1.8 4.4 -.4q1.8 -1.4 3.6 .2" stroke="#FFFFFF" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".8"/>';
  /* lado de noche y brillo de la atmósfera */
  s+=crescent(cx,cy,r+.4,-4.2,-4.6,"#173E70",.32);
  s+='</g>';
  s+='<path d="M'+(cx-r*.84).toFixed(2)+' '+(cy+r*.2).toFixed(2)+'A'+r+' '+r+' 0 0 1 '+(cx-r*.5).toFixed(2)+' '+(cy-r*.76).toFixed(2)+'" stroke="#FFFFFF" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".7"/>';
  s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="'+OGL+'" stroke-width="1.4"/>';
  return s}
 function faceO(id){var s="";
  s+='<ellipse cx="38.6" cy="61.6" rx="3.4" ry="2.2" fill="#F49A9A" opacity=".75"/><ellipse cx="61.4" cy="61.6" rx="3.4" ry="2.2" fill="#F49A9A" opacity=".75"/>';
  s+=eyeM(id,0,OSEA,"original")+eyeM(id,1,OSEA,"original");
  var I='stroke="'+INK+'" fill="none" stroke-linecap="round"';
  s+='<path data-p="idle" d="M45.6 61.4Q50 65.6 54.4 61.4" '+I+' stroke-width="1.9"/>';
  s+='<g data-p="happy wink"><path d="M45 60.8Q50 67.6 55 60.8Z" fill="'+INK+'" stroke="'+INK+'" stroke-width="1.2" stroke-linejoin="round"/><path d="M47.2 64.4Q50 66 52.8 64.4Q51.4 63.2 50 63.2Q48.6 63.2 47.2 64.4Z" fill="#E86A6A"/></g>';
  s+='<g data-p="joy"><path d="M44.2 60.2Q50 70 55.8 60.2Z" fill="'+INK+'" stroke="'+INK+'" stroke-width="1.2" stroke-linejoin="round"/><path d="M46.8 65.6Q50 68 53.2 65.6Q51.6 64 50 64Q48.4 64 46.8 65.6Z" fill="#E86A6A"/></g>';
  s+='<ellipse data-p="wow" cx="50" cy="63" rx="2.4" ry="2.9" fill="'+INK+'"/>';
  s+='<ellipse data-p="curious" cx="51.6" cy="62.6" rx="1.6" ry="1.8" fill="'+INK+'"/>';
  s+='<path data-p="think" d="M47.4 62.6Q50.4 61.6 53.2 63" '+I+' stroke-width="1.8"/>';
  s+='<path data-p="sadhope" d="M46.6 62.4Q50 64.4 53.4 62.4" '+I+' stroke-width="1.8"/>';
  s+='<path data-p="sad no" d="M46.2 63.8Q50 60.8 53.8 63.8" '+I+' stroke-width="1.9"/>';
  s+='<path data-p="meh" d="M46.6 62.6H53.4" '+I+' stroke-width="1.9"/>';
  s+='<ellipse data-p="talk" class="rk-mouth" cx="50" cy="62.6" rx="3" ry="2.4" fill="'+INK+'"/>';
  s+='<ellipse data-p="sleep" cx="50" cy="62.8" rx="1.5" ry="1.2" fill="'+INK+'"/>';
  s+='<ellipse data-p="yawn" cx="50" cy="63" rx="2.8" ry="3.6" fill="'+INK+'"/>';
  s+='<g data-p="sleep"><g class="rk-zz"><text x="70" y="40" font-size="7" font-weight="900" fill="'+INK+'" opacity=".55">z</text><text x="75" y="33" font-size="5" font-weight="900" fill="'+INK+'" opacity=".4">z</text></g></g>';
  return s}
 function legO(side){var X=function(x){return (side<0?x:100-x).toFixed(2)},s="";
  s+='<path d="M'+X(42.2)+' 70.6L'+X(47.4)+' 70.6L'+X(47.4)+' 87.4L'+X(42.2)+' 87.4Z" fill="'+OLEG+'"'+lo()+'/>';
  s+='<path d="M'+X(45.2)+' 71.4L'+X(47.4)+' 71.4L'+X(47.4)+' 87L'+X(45.2)+' 87Z" fill="'+OLEGD+'"/>';
  s+='<path d="M'+X(48.4)+' 87.4C'+X(49)+' 91.6 '+X(47.4)+' 93.2 '+X(43.8)+' 93.2L'+X(38.6)+' 93.2C'+X(35.4)+' 93.2 '+X(35)+' 90.2 '+X(37.8)+' 89.1C'+X(39.6)+' 88.5 '+X(41.4)+' 88.3 '+X(42.2)+' 87.2Z" fill="'+OBOOT+'"'+lo()+'/>';
  s+='<path d="M'+X(36)+' 91.8C'+X(36.8)+' 92.8 '+X(38.4)+' 92.7 '+X(40.6)+' 92.7" stroke="'+OBOOTD+'" stroke-width="1.1" fill="none" stroke-linecap="round"/>';
  s+='<ellipse cx="'+X(39.4)+'" cy="90.4" rx="1.4" ry=".6" fill="#B07A50"/>';
  s+='<rect x="'+(side<0?41.4:100-48.4)+'" y="85.6" width="7" height="2.8" rx="1.4" fill="'+OLIN+'"'+lo(1.1)+'/>';
  return s}
 function buildO(){
  var id="rbm"+(++N),body=planetO(id),face=faceO(id);
  var DOME="M28.4 44.4C27.4 30.4 37 22.2 50 22.2C63 22.2 72.6 30.4 71.6 44.4Q50 34.4 28.4 44.4Z";
  var arrow='<rect x="49" y="12" width="2" height="12" rx="1" fill="#F2C88A"'+lo(1.1)+'/><path d="M50 4.4Q51 4.4 51.6 5.4L55.2 11.2Q55.8 12.4 54.4 12.4L45.6 12.4Q44.2 12.4 44.8 11.2L48.4 5.4Q49 4.4 50 4.4Z" fill="'+OGLD+'"'+lo(1.2)+'/><path d="M50.4 5.8L53.8 11" stroke="#D9862A" stroke-width="1.1" stroke-linecap="round"/>';
  var flapL='<path d="M28.4 42.6C24.4 49.4 23.4 57.4 24.6 63.4C25.4 66.6 29.2 66.8 30.2 63.8C31.2 58.8 31.4 50.6 31.8 43.4Z" fill="'+OCAP+'"'+lo()+'/><path d="M26 62.2C26.4 64.4 28.4 64.8 29.2 62.8" stroke="'+OLIN+'" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
  var flapR='<path d="M71.6 42.6C75 48.6 75.8 55.2 74.6 60.2C73.8 63.2 70.2 63.2 69.4 60.6C68.4 55.8 68 49.4 67.8 43.4Z" fill="'+OCAPD+'"'+lo()+'/><path d="M73.4 59.4C73 61.4 71.2 61.8 70.6 60" stroke="#D9BC92" stroke-width="1.4" fill="none" stroke-linecap="round"/>';
  var cap='<clipPath id="'+id+'d"><path d="'+DOME+'"/></clipPath><path class="rk-capj" d="'+DOME+'" fill="'+OCAP+'"/>'+
   '<g clip-path="url(#'+id+'d)"><path d="M58 18C72 22 82 34 78 52L90 52L90 18Z" fill="'+OCAPD+'" opacity=".8"/><path d="M28.6 35.6Q50 23.4 71.4 35.6" stroke="#5E331A" stroke-width="2.2" fill="none"/>'+
   '<path d="M50 22.4C51.6 28 51.6 33 50.6 38.6" stroke="'+OCAPD+'" stroke-width="1.1" fill="none" stroke-dasharray="1.6 1.4" stroke-linecap="round"/></g>'+
   '<path d="M31.8 34Q33.2 26.4 41.4 23.4" stroke="'+OCAPL+'" stroke-width="1.8" fill="none" stroke-linecap="round"/>'+
   '<path d="'+DOME+'" fill="none"'+lo()+'/>'+
   /* correa: cruza la frente y sale a la izquierda como lengüeta, con hebilla */
   '<path class="rk-capj" d="M27.2 42.4Q50 32.4 72.8 42.4L73.2 45.8Q50 35.8 26.8 45.8Z" fill="'+OSTR+'"'+lo()+'/>'+
   '<path d="M28.2 43.6L19.2 45.6Q16.6 46.2 17 48.4Q17.6 50.4 20 49.8L28 47.4Z" fill="'+OSTR+'"'+lo()+'/>'+
   '<path d="M29.4 42.8Q50 34.6 70.6 42.8" stroke="'+OSTRL+'" stroke-width=".9" fill="none" stroke-linecap="round"/>'+
   '<rect x="23.2" y="44.8" width="3.2" height="4" rx=".8" fill="none" stroke="'+OBR+'" stroke-width="1.1" transform="rotate(-14 24.8 46.8)"/>';
  var gog='<rect x="45.6" y="29" width="8.8" height="2.6" rx="1.3" fill="'+OBRD+'"'+lo(1.1)+'/>';
  [[42.2,30.4],[57.8,30.4]].forEach(function(c){gog+='<circle cx="'+(c[0]+.5)+'" cy="'+(c[1]+.6)+'" r="5.4" fill="'+OBRD+'"/><circle cx="'+c[0]+'" cy="'+c[1]+'" r="5.4" fill="'+OBR+'"'+lo(1.2)+'/><circle cx="'+c[0]+'" cy="'+c[1]+'" r="3.5" fill="'+OLENS+'"'+lo(.9)+'/><path d="M'+(c[0]-2)+' '+(c[1]-.4)+'Q'+(c[0]-1.6)+' '+(c[1]-2.2)+' '+(c[0]+.3)+' '+(c[1]-2.4)+'" stroke="#FFFFFF" stroke-width="1.1" fill="none" stroke-linecap="round"/>'});
  var hat=grp("rk-hat",50,46,grp("rk-arrow",50,23.4,arrow)+grp("rk-flapL",30,43.6,flapL)+grp("rk-flapR",70,43.6,flapR)+cap+grp("rk-gog",50,30.4,gog));
  return '<svg class="rbx rbx-O" data-ojos="original" data-hatr="-4" data-arr="4" viewBox="0 0 100 100" aria-hidden="true">'+
   grp("rk-root",50,93.2,
    '<g class="rk-shadow"><ellipse class="rk-sh" cx="50" cy="93.4" rx="21" ry="2.6" fill="var(--rb-sh,#13213F)" opacity=".18"/><ellipse cx="41.6" cy="93.3" rx="6" ry="1.2" fill="#13213F" opacity=".24"/><ellipse cx="58.4" cy="93.3" rx="6" ry="1.2" fill="#13213F" opacity=".24"/></g>'+
    grp("rk-legL",44.8,74,legO(-1))+grp("rk-legR",55.2,74,legO(1))+
    grp("rk-body",50,80,body+'<g class="rk-face" data-px="50" data-py="62">'+face+'</g>'+hat))+'</svg>'}

 /* ================= modelo P: el de la imagen de referencia, con el centro de brújula =================
    Medido sobre la imagen (928×998 px): MQ lleva esas coordenadas al cuadro de 0 a 100.
    Capucha y orejeras detrás de la bola (las orejeras se abren con resorte, como en el video); correa con lengüeta
    y gafas delante. La correa tapa el borde de arriba de la bola. */
 var MQ='<g transform="matrix(.112 0 0 .112 -7.344 -6.64)">',QE='</g>';
 function qx(px){return +(.112*px-7.344).toFixed(2)}function qy(py){return +(.112*py-6.64).toFixed(2)}
 var QOL="#4B2A13",QHOOD="#B26B35",QHOODD="#8C4E22",QSTR="#C07A3E",QSTRL="#DB9758",QRIM="#F1DFC2",QLENS="#7AB6E2",QLENSH="#ABD6F3",
  QBALL="#F7E6C8",QBRASS="#D9A24E",QTICK="#CDA772",QLEG="#3D6CB1",QLEGD="#2F5996",QNAVY="#10204A",QCHK="#F0A090",QGLD="#F5A93A",QGLDD="#E38F28",QSTEM="#F4D2A0";
 function buildP(){
  var id="rbm"+(++N),O=function(w){return ' stroke="'+QOL+'" stroke-width="'+(w||9)+'" stroke-linejoin="round" stroke-linecap="round"'};
  /* flecha (detrás de la capucha) */
  var arrow=MQ+'<rect x="461" y="186" width="30" height="120" rx="15" fill="'+QSTEM+'"'+O(8)+'/>'+
   '<path d="M478 92C493 92 540 158 540 182C540 205 514 212 478 212C442 212 416 205 416 182C416 158 463 92 478 92Z" fill="'+QGLD+'"'+O(8)+'/>'+
   '<path d="M478 100C492 108 532 162 532 182C532 199 510 205 482 206Z" fill="'+QGLDD+'" opacity=".6"/>'+
   '<path d="M450 160Q462 128 476 112" stroke="#FFD08A" stroke-width="8" fill="none" stroke-linecap="round"/>'+QE;
  /* capucha y orejeras (detrás de la bola) */
  var HD="M252 528C238 420 318 296 470 266C602 248 708 300 732 428C738 470 610 426 512 426C420 426 300 476 252 528Z";
  var hood=MQ+'<clipPath id="'+id+'h"><path d="'+HD+'"/></clipPath><path class="rk-capj" d="'+HD+'" fill="'+QHOOD+'"/>'+
   '<g clip-path="url(#'+id+'h)"><path d="M560 230C680 250 760 330 760 470L800 470L800 230Z" fill="'+QHOODD+'" opacity=".55"/>'+
   '<path d="M300 340Q360 296 430 286" stroke="#C98048" stroke-width="10" fill="none" stroke-linecap="round" opacity=".8"/></g>'+
   '<path d="'+HD+'" fill="none"'+O()+'/>'+QE;
  var flapL=MQ+'<path d="M266 462C234 536 232 640 266 692C284 716 322 712 326 690L404 640L404 470Z" fill="'+QHOOD+'"'+O()+'/>'+
   '<path d="M300 520C286 590 288 650 304 690" stroke="'+QHOODD+'" stroke-width="12" fill="none" stroke-linecap="round" opacity=".7"/>'+QE;
  var flapR=MQ+'<path d="M698 410C732 446 746 522 728 572C718 596 690 594 686 570L630 540L620 430Z" fill="#A15E2D"'+O()+'/>'+
   '<path d="M712 460C722 500 722 536 714 566" stroke="'+QHOODD+'" stroke-width="10" fill="none" stroke-linecap="round" opacity=".7"/>'+QE;
  var hatb=grp("rk-hatb",50,40,grp("rk-arrow",qx(476),qy(285),arrow)+grp("rk-flapL",qx(300),qy(500),flapL)+grp("rk-flapR",qx(700),qy(440),flapR)+hood);
  /* bola: brújula con aro de latón fino, aro interior, triángulos cardinales (norte en rojo), puntitos y N */
  var body=MQ+'<circle class="rk-core" cx="512" cy="583" r="222" fill="'+QBALL+'"/>'+
   '<circle cx="512" cy="583" r="207" fill="none" stroke="'+QBRASS+'" stroke-width="12"/>'+
   '<circle cx="512" cy="583" r="193" fill="none" stroke="#E6CC9E" stroke-width="4"/>';
  [[0,-1,"#D9534F"],[1,0,QTICK],[0,1,QTICK],[-1,0,QTICK]].forEach(function(q){var ux=q[0],uy=q[1],px=-uy,py=ux,tip=158,base=186,w=14;
   body+='<path d="M'+(512+ux*tip)+' '+(583+uy*tip)+'L'+(512+ux*base+px*w)+' '+(583+uy*base+py*w)+'L'+(512+ux*base-px*w)+' '+(583+uy*base-py*w)+'Z" fill="'+q[2]+'" stroke="'+q[2]+'" stroke-width="5" stroke-linejoin="round"/>'});
  [45,135,225,315].forEach(function(a){var t=a*Math.PI/180;body+='<circle cx="'+(512+Math.cos(t)*172).toFixed(1)+'" cy="'+(583+Math.sin(t)*172).toFixed(1)+'" r="8" fill="'+QTICK+'"/>'});
  body+='<text x="512" y="474" text-anchor="middle" font-size="44" font-weight="900" fill="#D9534F" font-family="Nunito,Arial,sans-serif">N</text>';
  /* volumen: media luna de sombra abajo a la derecha y sombra de la correa sobre la carátula */
  body+='<clipPath id="'+id+'q"><circle cx="512" cy="583" r="222"/></clipPath><g clip-path="url(#'+id+'q)">'+crescent(512,583,226,-34,-40,"#7A4A1E",.16)+
   '<path d="M260 520Q395 400 520 396Q640 392 740 452L740 476Q640 418 520 424Q400 430 270 548Z" fill="#5A3416" opacity=".14"/></g>';
  body+='<circle cx="512" cy="583" r="222" fill="none"'+O()+'/>'+QE;
  /* cara */
  var face=eyeM(id,0,QBALL,"orig3")+eyeM(id,1,QBALL,"orig3");
  var I='stroke="'+QNAVY+'" fill="none" stroke-linecap="round"';
  face+='<path data-p="idle" d="M44.4 61.9Q50.4 68.2 56.5 61.9" '+I+' stroke-width="1.7"/>';
  face+='<g data-p="happy wink"><path d="M44.2 61.4Q50.4 70 56.7 61.4Z" fill="'+QNAVY+'" stroke="'+QNAVY+'" stroke-width="1.2" stroke-linejoin="round"/><path d="M47.2 65.8Q50.4 67.8 53.6 65.8Q52 64.4 50.4 64.4Q48.8 64.4 47.2 65.8Z" fill="#E86A6A"/></g>';
  face+='<g data-p="joy"><path d="M43.6 60.8Q50.4 71.4 57.2 60.8Z" fill="'+QNAVY+'" stroke="'+QNAVY+'" stroke-width="1.2" stroke-linejoin="round"/><path d="M46.6 66.8Q50.4 69.6 54.2 66.8Q52.3 65.2 50.4 65.2Q48.5 65.2 46.6 66.8Z" fill="#E86A6A"/></g>';
  face+='<ellipse data-p="wow" cx="50.4" cy="64.6" rx="2.3" ry="2.9" fill="'+QNAVY+'"/>';
  face+='<ellipse data-p="curious" cx="51.8" cy="64" rx="1.6" ry="1.8" fill="'+QNAVY+'"/>';
  face+='<circle data-p="think" cx="51.8" cy="64" r="1.8" fill="'+QNAVY+'"/>';
  face+='<path data-p="sadhope" d="M46.8 63.6Q50.4 65.6 54 63.6" '+I+' stroke-width="1.7"/>';
  face+='<path data-p="sad no" d="M46.2 65.4Q50.4 61.8 54.6 65.4" '+I+' stroke-width="1.7"/>';
  face+='<path data-p="meh" d="M46.6 63.8H54.2" '+I+' stroke-width="1.7"/>';
  face+='<ellipse data-p="talk" class="rk-mouth" cx="50.4" cy="63.8" rx="3.1" ry="2.6" fill="'+QNAVY+'"/>';
  face+='<ellipse data-p="sleep" cx="50.4" cy="64.2" rx="1.4" ry="1.1" fill="'+QNAVY+'"/>';
  face+='<ellipse data-p="yawn" cx="50.4" cy="64.6" rx="2.7" ry="3.5" fill="'+QNAVY+'"/>';
  face+='<g data-p="sleep"><g class="rk-zz"><text x="72" y="40" font-size="7" font-weight="900" fill="'+QNAVY+'" opacity=".55">z</text><text x="77" y="33" font-size="5" font-weight="900" fill="'+QNAVY+'" opacity=".4">z</text></g></g>';
  /* delante: correa con lengüeta (tapa el borde de arriba de la bola) y gafas */
  var front=MQ+'<path class="rk-capj" d="M285 452Q395 352 520 342Q640 338 712 398Q722 418 708 432Q640 392 520 382Q410 388 310 500L222 504Q186 502 188 478Q192 456 222 456Z" fill="'+QSTR+'"'+O()+'/>'+
   '<path d="M212 472Q250 468 292 468Q392 372 520 360Q628 358 690 400" stroke="'+QSTRL+'" stroke-width="8" fill="none" stroke-linecap="round" opacity=".85"/>'+
   '<path d="M226 496Q270 494 306 492Q410 380 520 374Q630 372 700 420" stroke="#9A5726" stroke-width="9" fill="none" stroke-linecap="round" opacity=".6"/>'+QE;
  var lens=function(cx,cy,rx,ry,rot){return '<g transform="rotate('+rot+' '+cx+' '+cy+')"><ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+QRIM+'"'+O()+'/>'+
   '<ellipse cx="'+cx+'" cy="'+(cy+3)+'" rx="'+(rx*.72)+'" ry="'+(ry*.64)+'" fill="'+QLENS+'"'+O(6)+'/>'+
   '<path d="M'+(cx-rx*.62)+' '+(cy-2)+'Q'+(cx-rx*.5)+' '+(cy-ry*.5)+' '+cx+' '+(cy-ry*.52)+'Q'+(cx+rx*.5)+' '+(cy-ry*.5)+' '+(cx+rx*.62)+' '+(cy-4)+'Q'+(cx+rx*.3)+' '+(cy-ry*.24)+' '+cx+' '+(cy-ry*.24)+'Q'+(cx-rx*.3)+' '+(cy-ry*.24)+' '+(cx-rx*.62)+' '+(cy-2)+'Z" fill="'+QLENSH+'"/>'+
   '<path d="M'+(cx+rx*.25)+' '+(cy+ry*.28)+'Q'+(cx+rx*.42)+' '+(cy+ry*.2)+' '+(cx+rx*.5)+' '+(cy+ry*.02)+'" stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/></g>'};
  var gog=MQ+'<rect x="466" y="306" width="30" height="22" rx="8" fill="'+QHOODD+'"'+O(7)+'/>'+lens(568,318,80,54,10)+lens(393,330,86,56,-12)+QE;
  var hat=grp("rk-hat",50,40,front+grp("rk-gog",qx(480),qy(322),gog));
  var leg=function(x0,x1){var m=(x0+x1)/2;return MQ+'<path d="M'+(x0+8)+' 610L'+(x1-8)+' 610L'+(x1-8)+' 864Q'+(x1-8)+' 908 '+m+' 908Q'+(x0+8)+' 908 '+(x0+8)+' 864Z" fill="'+QLEG+'"/>'+
   QE};
  return '<svg class="rbx rbx-P" data-ojos="orig3" viewBox="0 0 100 100" aria-hidden="true">'+
   grp("rk-root",50,95.4,
    '<g class="rk-shadow"><ellipse class="rk-sh" cx="50" cy="95.6" rx="25" ry="3" fill="var(--rb-sh,#13213F)" opacity=".26"/><ellipse cx="'+qx(395)+'" cy="95.5" rx="7.4" ry="1.4" fill="#13213F" opacity=".3"/><ellipse cx="'+qx(578)+'" cy="95.5" rx="7.4" ry="1.4" fill="#13213F" opacity=".3"/></g>'+
    grp("rk-legL",qx(395),qy(760),leg(332,458))+grp("rk-legR",qx(578),qy(760),leg(515,641))+
    grp("rk-body",50,qy(805),hatb+body+'<g class="rk-face" data-px="50" data-py="62">'+face+'</g>'+hat))+'</svg>'}

 /* ================= modelo S: el de la ilustración de libro, simplificado al estilo plano de la app =================
    Brújula dorada con carátula crema, ojos grandes café con brillos, gorro de cuero ladeado con gafas y orejera con broche,
    flecha dorada, guantes blancos flotantes y botas azules con botón dorado. Contorno café suave del mismo grosor en todo. */
 var SO="#4B2A13",SRING="#E9B44C",SRINGS="#C68E2E",SRINGH="#FCE3A0",SDIAL="#FBF3E2",STK="#8A6A4A",SCAP="#9A5B33",SCAPS="#7A4426",SCAPH="#B97A4E",
  SGOLD="#E3A845",SLENS="#8FB7D6",SLENSH="#C4DDF0",SGLV="#FFFFFF",SGLVS="#E4E2DE",SBOOT="#3F78C8",SBOOTS="#2E5FA6",SSOLE="#D9B98A",SEYE="#3A2213";
 function sl(w){return ' stroke="'+SO+'" stroke-width="'+(w||1.4)+'" stroke-linejoin="round" stroke-linecap="round"'}
 /* mismas reglas que el mapa isométrico (iso-lib.js): sin contorno café universal; cada pieza se delinea con el tono
    oscuro de su propio color, mezclado hacia el azul frío de las sombras del mundo (#1D2C55), y las sombras internas
    usan la misma mezcla, para que Rumbo y los edificios parezcan pintados por la misma mano */
 function rbHx(h){h=h.replace("#","");return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
 function rbMix(a,b,k){var A=rbHx(a),B=rbHx(b);return "#"+A.map(function(v,i){v=Math.max(0,Math.min(255,Math.round(v+(B[i]-v)*k)));return (v<16?"0":"")+v.toString(16)}).join("").toUpperCase()}
 function rbShade(c,k){return rbMix(c,"#1D2C55",k)}
 function rbLine(c){return rbShade(c,.56)}
 SRINGS=rbShade(SRING,.24);SCAPS=rbShade(SCAP,.24);SBOOTS=rbShade(SBOOT,.24);
 /* cada contorno toma el color de la última pieza rellena que delinea */
 function isoInk(svg){var last=SCAP;
  return svg.replace(/<(path|circle|ellipse|rect|polygon)\b[^>]*>/g,function(t){
   var f=/ fill="(#[0-9A-Fa-f]{6})"/.exec(t);
   if(f&&f[1].toUpperCase()==="#4B2A13")return t.replace(/ fill="#4B2A13"/i,' fill="'+rbLine(FUR_INK)+'"');
   if(f)last=f[1];
   if(t.indexOf('stroke="'+SO+'"')<0)return t;
   return t.replace('stroke="'+SO+'"','stroke="'+rbLine(f?f[1]:last)+'"')
  }).replace(/flood-color="#4B2A13"/g,'flood-color="'+rbLine("#E4E8F0")+'"')}
 var FUR_INK="#F6E8CF";
 function gloveS(x,y,side){/* guante de caricatura de una sola silueta: pulgar hacia el cuerpo, tres dedos y meñique; puño abajo */
  var G="M-3.4 3.6L-3.6 .6C-5.6 .4 -6.8 -1.4 -5.8 -2.8C-5 -3.8 -3.8 -3.4 -3.3 -2.4L-3.2 -5.4C-3.2 -7.4 -.8 -7.4 -.8 -5.4L-.8 -6.6C-.8 -8.8 1.8 -8.8 1.8 -6.6L1.8 -5.8C1.8 -7.8 4.4 -7.8 4.4 -5.8L4.4 -3.2C4.8 -4.6 6.8 -4.2 6.4 -2.6L5.2 1.6C4.8 3 4.2 3.6 3.6 3.6Z";
  return '<g transform="translate('+x+' '+y+') scale('+(side<0?-1:1)+' 1)"><path d="'+G+'" fill="'+SGLV+'"'+sl(1.1)+'/>'+
   '<path d="M-.8 -4.8V-2.4M1.8 -4.4V-2.2M4.4 -2.6V-1" stroke="'+SGLVS+'" stroke-width=".9" stroke-linecap="round"/>'+
   '<rect x="-3.8" y="3" width="8" height="2.6" rx="1.3" fill="'+SGLVS+'"'+sl(1)+'/></g>'}
 function bootS(side){var X=function(x){return (side<0?x:100-x).toFixed(2)},s="";
  s+='<path d="M'+X(36)+' 72L'+X(47)+' 72L'+X(47.4)+' 89.6C'+X(47.6)+' 93.6 '+X(46)+' 95.4 '+X(42)+' 95.4L'+X(33.6)+' 95.4C'+X(29.8)+' 95.4 '+X(28.8)+' 92.2 '+X(31.6)+' 90.4C'+X(33.6)+' 89.2 '+X(35.4)+' 88.4 '+X(36)+' 86Z" fill="'+SBOOT+'"'+sl()+'/>';
  s+='<path d="M'+X(44.4)+' 76L'+X(47)+' 76L'+X(47.4)+' 89.6C'+X(47.6)+' 92.6 '+X(46.6)+' 94 '+X(44.6)+' 94.4C'+X(45.6)+' 92 '+X(45.2)+' 88 '+X(44.4)+' 76Z" fill="'+SBOOTS+'"/>';
  s+='<path d="M'+X(29.4)+' 93.2C'+X(30)+' 95.2 '+X(31.4)+' 95.6 '+X(33.6)+' 95.6L'+X(42)+' 95.6C'+X(45.4)+' 95.6 '+X(47.2)+' 94.6 '+X(47.6)+' 92.6L'+X(47.6)+' 94.4C'+X(47.2)+' 96.6 '+X(45.2)+' 97.2 '+X(42)+' 97.2L'+X(33.6)+' 97.2C'+X(30.6)+' 97.2 '+X(29.2)+' 96 '+X(29.4)+' 93.2Z" fill="'+SSOLE+'"'+sl(1.2)+'/>';
  s+='<circle cx="'+X(44.4)+'" cy="85.4" r="1.2" fill="'+SGOLD+'"'+sl(.9)+'/>';
  return s}
 /* pierna con articulaciones: muslo (cadera), espinilla (rodilla) y pie (tobillo). Cápsulas que se traslapan en cada
    articulación, así al doblar nunca se abre un hueco. Los pivotes van en el centro de los extremos redondos. */
 function legS(side,cls){var X=function(x){return (side<0?x:100-x).toFixed(2)},L=side<0?"L":"R",hx=+X(41.5),s="";
  var thigh='<rect x="'+(hx-4.4).toFixed(2)+'" y="70.4" width="8.8" height="14.6" rx="4.4" fill="'+SBOOTS+'"'+sl()+'/>';
  /* caña: un poco más angosta en el tobillo, con borde de borrego arriba (como el forro del gorro) */
  var c=hx,F=function(v){return (c+v).toFixed(2)},Q=function(v){return (c+(side<0?v:-v)).toFixed(2)};
  var shin='<path d="M'+F(-5.4)+' 81.8C'+F(-5.4)+' 78.4 '+F(-3.4)+' 76.6 '+F(0)+' 76.6C'+F(3.4)+' 76.6 '+F(5.4)+' 78.4 '+F(5.4)+' 81.8L'+F(4.8)+' 89.4L'+F(-4.8)+' 89.4Z" fill="'+SBOOT+'"'+sl()+'/>'+
   '<path d="M'+Q(3.2)+' 80.6L'+Q(4.6)+' 81.4L'+Q(4.1)+' 88.6L'+Q(2.9)+' 89Z" fill="'+SBOOTS+'"/>'+
   '<path d="M'+F(-6.1)+' 83.3C'+F(-6.6)+' 81.6 '+F(-5.4)+' 80.4 '+F(-4.1)+' 80.9C'+F(-3.4)+' 79.6 '+F(-1.2)+' 79.4 '+F(0)+' 80.4C'+F(1.2)+' 79.4 '+F(3.4)+' 79.6 '+F(4.1)+' 80.9C'+F(5.4)+' 80.4 '+F(6.6)+' 81.6 '+F(6.1)+' 83.3C'+F(5.8)+' 84.7 '+F(4.2)+' 84.8 '+F(3.4)+' 84.2C'+F(2.2)+' 85.2 '+F(.9)+' 85.0 '+F(0)+' 84.4C'+F(-.9)+' 85.0 '+F(-2.2)+' 85.2 '+F(-3.4)+' 84.2C'+F(-4.2)+' 84.8 '+F(-5.8)+' 84.7 '+F(-6.1)+' 83.3Z" fill="'+FUR_INK+'"'+sl(1.1)+'/>'+
   '<path d="M'+F(-4.4)+' 83.6Q'+F(-3.4)+' 82.8 '+F(-2.4)+' 83.5M'+F(.9)+' 83.7Q'+F(2)+' 82.9 '+F(3)+' 83.5" stroke="#DCC49C" stroke-width=".8" fill="none" stroke-linecap="round"/>';
  /* bota vista de frente: puntera redonda y abombada que se abre un poco hacia afuera (caricatura), agujetas cruzadas,
     brillo en la puntera y suela clara con tacón. Q(v): v negativo es hacia afuera de cada pie */
  var foot='<path d="M'+Q(-9.6)+' 94.2C'+Q(-10.4)+' 96.4 '+Q(-9.2)+' 97.9 '+Q(-6.6)+' 98.5L'+Q(4)+' 98.5C'+Q(5.9)+' 98.5 '+Q(6.7)+' 97.6 '+Q(6.6)+' 95.4L'+Q(6.4)+' 94.2Z" fill="'+SSOLE+'"'+sl(1.2)+'/>'+
   '<path d="M'+Q(-2.6)+' 98.4V97.2M'+Q(1.4)+' 98.4V97.2" stroke="'+rbShade(SSOLE,.3)+'" stroke-width=".7" stroke-linecap="round"/>'+
   '<path d="M'+Q(4.7)+' 86.2L'+Q(5.6)+' 90.4C'+Q(6.2)+' 92.6 '+Q(6.4)+' 94.4 '+Q(5.6)+' 95.6C'+Q(5)+' 96.4 '+Q(4.2)+' 96.5 '+Q(3.4)+' 96.5L'+Q(-6.4)+' 96.5C'+Q(-10.2)+' 96.5 '+Q(-11.2)+' 92.8 '+Q(-8.6)+' 90.6C'+Q(-7.2)+' 89.4 '+Q(-5.6)+' 88.8 '+Q(-4.9)+' 86.2Z" fill="'+SBOOT+'"'+sl()+'/>'+
   '<path d="M'+Q(4.2)+' 89.6C'+Q(5.4)+' 92.2 '+Q(5.4)+' 94.8 '+Q(3.8)+' 95.6C'+Q(4.6)+' 93.6 '+Q(4.2)+' 91.4 '+Q(3)+' 89.8Z" fill="'+SBOOTS+'"/>'+
   '<ellipse cx="'+Q(-5.6)+'" cy="92.4" rx="2.9" ry="1.5" transform="rotate('+(side<0?-14:14)+' '+Q(-5.6)+' 92.4)" fill="#fff" opacity=".26"/>'+
   '<path d="M'+Q(-2.1)+' 87.2L'+Q(1.5)+' 89.4M'+Q(1.5)+' 87.2L'+Q(-2.1)+' 89.4M'+Q(-2.4)+' 89.6L'+Q(1.2)+' 91.6M'+Q(1.2)+' 89.6L'+Q(-2.4)+' 91.6" stroke="'+FUR_INK+'" stroke-width=".9" stroke-linecap="round"/>';
  /* v129: sin piernas ni borde de algodón: solo la bota, un poco más arriba, metida bajo el cuerpo (como las manos sueltas) */
  /* v135: la suela, para cuando se sienta con las piernas hacia ti: se ve la planta del tenis (punta ancha arriba, tacón abajo),
     con el borde del color de la bota, el dibujo de la suela y el tacón separado. Escondida hasta que .rb.sit la muestra. */
  var sx=+Q(-1.6),sk=side<0?-1:1,T=function(x,y){return (sx+x*sk).toFixed(2)+' '+y.toFixed(2)},SS=rbShade(SSOLE,.28);
  var sole='<g class="rk-sole" transform="rotate('+(side<0?-16:16)+' '+sx.toFixed(2)+' 93)">'+
   '<path d="M'+T(-6.6,88.4)+'C'+T(-7.4,82.6)+' '+T(6.4,81.8)+' '+T(6.4,87.6)+'C'+T(6.4,91.4)+' '+T(4.6,94.4)+' '+T(4.4,97.4)+'C'+T(4.2,101.8)+' '+T(-4.8,101.8)+' '+T(-5,97.6)+'C'+T(-5.2,94.4)+' '+T(-6.2,91.6)+' '+T(-6.6,88.4)+'Z" fill="'+SBOOT+'"'+sl(1.2)+'/>'+
   '<path d="M'+T(-5.2,88.6)+'C'+T(-5.8,84.2)+' '+T(5,83.6)+' '+T(5,88)+'C'+T(5,91.2)+' '+T(3.4,93.6)+' '+T(3.2,95.4)+'L'+T(-3.8,95.4)+'C'+T(-4,93.6)+' '+T(-4.8,91.4)+' '+T(-5.2,88.6)+'Z" fill="'+SSOLE+'"/>'+
   '<path d="M'+T(-3.6,96.6)+'L'+T(3,96.6)+'C'+T(3,100)+' '+T(-3.6,100)+' '+T(-3.6,96.6)+'Z" fill="'+SSOLE+'"/>'+
   '<path d="M'+T(-3.6,86.2)+'L'+T(3.4,86.2)+'M'+T(-4.4,88.4)+'L'+T(4.2,88.4)+'M'+T(-4.2,90.6)+'L'+T(3.6,90.6)+'M'+T(-3.6,92.8)+'L'+T(2.8,92.8)+'M'+T(-2.2,98.2)+'L'+T(1.6,98.2)+'" stroke="'+SS+'" stroke-width=".85" stroke-linecap="round"/>'+
   '<path d="M'+T(-4.6,87)+'Q'+T(-4.4,84.6)+' '+T(-1.8,84.2)+'" stroke="#fff" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".55"/></g>';
  return grp(cls,hx,74.8,grp("rk-knee"+L,hx,81,grp("rk-ft"+L,hx,88.4,'<g class="rk-foot" transform="translate(0 -3.4)">'+foot+'</g>'+sole)))}
 /* cara de Rumbo (modelo T): la referencia cara-rumbo.svg usada tal cual (CARA, la inyecta build.py).
    Sus subtrazos se reparten en piezas sin cambiar su forma: el ojo izquierdo y la sonrisa vienen unidos en el dibujo,
    así que se separan con dos recortes complementarios. Cada pieza tiene su pivote en su centro (coordenadas de la referencia). */
 var FK=.168,FTX=31.59,FTY=41.77;
 function caraPieces(){var P={fr:[],fl:[]};
  CARA.sub.forEach(function(d){var n=d.match(/-?\d+\.?\d*/g).map(Number),x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(var k=0;k<n.length;k+=2){x0=Math.min(x0,n[k]);x1=Math.max(x1,n[k]);y0=Math.min(y0,n[k+1]);y1=Math.max(y1,n[k+1])}
   var w=x1-x0,h=y1-y0;
   if(w>100)P.big=d;else if(x0>130&&h>60)P.er=d;else if(y0>150)P.chin=d;else if(w<10&&h<10)(x0<100?P.fl:P.fr).push(d);else P.nose=d});
  return P}
 /* cejas de la cara de la referencia: van encima del gorro (como en las caricaturas), con la misma posición que la cara */
 /* cejas de la cara (como en la hoja de expresiones): finas, justo sobre los ojos y siempre visibles; el motor cambia su altura,
    giro y curva. Después, los detalles de alrededor de la cabeza en coordenadas del dibujo (vapor, chispas, rayitas, «?», carcajada). */
 function faceBrows(col){var B=function(c,d){return '<g class="'+c+'"><path class="rk-fbp" d="'+d+'" fill="none" stroke="currentColor" stroke-width="6.6" stroke-linecap="round"/></g>'};
  var X=function(n,ax,ay,b){return '<g class="rk-x" data-x="'+n+'" data-ax="'+ax+'" data-ay="'+ay+'" opacity="0"><g class="rk-xi">'+b+'</g></g>'},
   ST='fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
  return '<g transform="translate('+FTX+' '+FTY+') scale('+FK+')" style="color:'+col+'">'+B("rk-fbL","M61 30Q79 21 97 29")+B("rk-fbR","M141 29Q159 21 177 30")+'</g><g style="color:#4A2814">'+
   X("steam",75,19,'<path d="M70.6 21.4a2.6 2.6 0 0 1 2.4-3.6a3.2 3.2 0 0 1 5.8-.6a2.5 2.5 0 0 1 1.4 4.6Z" fill="#FFFDF8" stroke="currentColor" stroke-linejoin="round" stroke-width=".9"/><path d="M68.6 25.6l2.2-2M66.6 23.6l2.4-1.4" '+ST+' stroke-width=".9"/>')+
   X("lines",73,20,'<path d="M70.4 19.6l1.6-4.6M74 21.6l3.8-3M75 25.4l4.6-.6" '+ST+' stroke-width="1.2"/>')+
   X("spark",73,20,'<path d="M72 14.6Q72.5 18 75.6 18.6Q72.5 19.2 72 22.6Q71.5 19.2 68.4 18.6Q71.5 18 72 14.6Z" fill="none" stroke="currentColor" stroke-width=".9" stroke-linejoin="round"/><path d="M77.6 23.4V27M75.8 25.2H79.4" '+ST+' stroke-width=".9"/><path d="M27 21.6l1.2 2.4M24.6 25.4l2.6.6" '+ST+' stroke-width=".9"/>')+
   X("laugh",74,20,'<path d="M70.6 15.6l3 3M73.6 15.6l-3 3M75.6 20.4l2.4 2.4M78 20.4l-2.4 2.4M69.4 21.6l4.2-1.2" '+ST+' stroke-width="1.1"/>')+
   X("q",75,20,'<text x="72.4" y="25" font-size="12" font-weight="900" font-family="system-ui,sans-serif" fill="currentColor">?</text>')+CAUSE()+'</g>'}
 /* la razón de cada cara: una burbuja de pensamiento con su ícono (se le ocurre algo, se acuerda de un chiste, algo le gusta…)
    o una mariposa que pasa y que Rumbo sigue con la mirada. El motor la enseña medio segundo antes del gesto. */
 function CAUSE(){var C=[[76,16,5.2],[81.6,12.4,5.6],[87.2,16,5],[81.6,19.4,5.2],[70.4,25.6,1.7],[67.4,29.8,1.15]],o="",w="";
  C.forEach(function(c){o+='<circle cx="'+c[0]+'" cy="'+c[1]+'" r="'+(c[2]+.9)+'" fill="currentColor"/>';w+='<circle cx="'+c[0]+'" cy="'+c[1]+'" r="'+c[2]+'" fill="#FFFDF8"/>'});
  var S='stroke="currentColor" stroke-width=".7" stroke-linejoin="round"',I=function(n,b){return '<g class="rk-czi" data-i="'+n+'" opacity="0">'+b+'</g>'};
  return '<g class="rk-cz" data-ax="72" data-ay="26" opacity="0"><g class="rk-czf">'+o+w+
   I("bulb",'<path d="M78.9 17.4A3.4 3.4 0 1 1 84.3 17.4L83.6 18.6H79.6Z" fill="#F7D35B" '+S+'/><rect x="79.7" y="18.6" width="3.8" height="1.9" rx=".6" fill="#A7B3BF" '+S+'/><path d="M81.6 8.6V7.6M77.4 10.4l-.7-.7M85.8 10.4l.7-.7" stroke="currentColor" stroke-width=".7" stroke-linecap="round"/>')+
   I("heart",'<path d="M81.6 19.6C76.6 16.4 77.2 11.8 79.8 11.9C80.9 12 81.6 13 81.6 13.7C81.6 13 82.3 12 83.4 11.9C86 11.8 86.6 16.4 81.6 19.6Z" fill="#F07C84" '+S+'/>')+
   I("star",'<path d="M81.6 10.6L83 13.8L86.4 14.1L83.8 16.4L84.6 19.7L81.6 17.9L78.6 19.7L79.4 16.4L76.8 14.1L80.2 13.8Z" fill="#F6C343" '+S+'/>')+
   I("ja",'<text x="76.6" y="17.6" font-size="4.6" font-weight="900" font-family="system-ui,sans-serif" fill="currentColor">ja ja</text>')+
   I("dots",'<circle cx="78.4" cy="15.8" r="1" fill="currentColor"/><circle cx="81.6" cy="15.8" r="1" fill="currentColor"/><circle cx="84.8" cy="15.8" r="1" fill="currentColor"/>')+
   I("cake",'<path d="M77.6 18.8L85.6 18.8L85.6 15.6L77.6 13.6Z" fill="#F6E1B8" '+S+'/><path d="M77.6 13.6L85.6 15.6L85.6 16.8L77.6 15Z" fill="#F07C84"/><circle cx="82" cy="13.2" r="1.2" fill="#E2434B" '+S+'/>')+
   I("note",'<path d="M80 18.4A1.5 1.2 0 1 1 80 18.3ZM81.4 18.2V11.2L85.6 10.2V16.8" fill="currentColor" stroke="currentColor" stroke-width=".8" stroke-linejoin="round"/><path d="M84.2 16.9A1.5 1.2 0 1 1 84.2 16.8Z" fill="currentColor" stroke="currentColor" stroke-width=".8"/>')+
   '</g></g><g class="rk-bug" opacity="0"><g class="rk-bugw"><path d="M0 0C-2.6 -3.4 -4.6 -1.6 -3.6 .2C-4.4 1.8 -2 2.6 0 .6Z" fill="#F6B53D" '+S+'/><path d="M0 0C2.6 -3.4 4.6 -1.6 3.6 .2C4.4 1.8 2 2.6 0 .6Z" fill="#F08A5D" '+S+'/></g><path d="M0 -1.2V1.6" stroke="currentColor" stroke-width=".9" stroke-linecap="round"/></g>'}
 function faceRef(id,col){var P=caraPieces(),s='<g transform="translate('+FTX+' '+FTY+') scale('+FK+')" style="color:'+col+'">';
  var F=function(d,c){return '<path d="'+d+'" fill="currentColor" fill-rule="evenodd"'+(c?' clip-path="url(#'+c+')"':'')+'/>'};
  var A=function(cls,d,w){return '<path class="'+cls+'" d="'+d+'" fill="none" stroke="currentColor" stroke-width="'+w+'" stroke-linecap="round" opacity="0"/>'};
  s+='<clipPath id="'+id+'fe"><path d="M40 0H110V125H64L62.6 111.4L60 108H40Z"/></clipPath><clipPath id="'+id+'fs"><path d="M0 108H60L62.6 111.4L64 125H110V0H240V200H0Z"/></clipPath>';
  /* párpado: tapa del color de la carátula con su línea; el motor lo baja y lo inclina (enojo, tristeza, cansancio, presumido).
     Va dentro del ojo, así se mueve y escala con él. «rk-lidt» es la sombra del párpado pesado (cansado). */
  var lid='<g class="rk-lid" opacity="0"><path class="rk-lidc" d="M-36 -120H36V0H-36Z" fill="'+SDIAL+'"/><path class="rk-lidt" d="M-18 -11Q0 -17 18 -11" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" opacity="0"/><path class="rk-lidl" d="M-20 0H20" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/></g>';
  var eye=function(cls,d,cx,clip){return '<g class="'+cls+'">'+grp("rk-fo",cx,73,F(d,clip)+lid)+
   '<path class="rk-fsq" d="'+(cx<110?"M64 54L95 73L64 92":"M174 54L143 73L174 92")+'" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>'+
   A("rk-fup","M"+(cx-21)+" 84Q"+cx+" 50 "+(cx+21)+" 84",9)+A("rk-fdn","M"+(cx-21)+" 70Q"+cx+" 94 "+(cx+21)+" 70",8)+A("rk-fln","M"+(cx-19)+" 76Q"+cx+" 84 "+(cx+19)+" 76",7)+'</g>'};
  s+=eye("rk-feL",P.big,79,id+"fe")+eye("rk-feR",P.er,159,null);
  s+=grp("rk-fn",112,112,F(P.nose));
  s+='<g class="rk-fbl" opacity="0"><ellipse cx="62" cy="116" rx="14" ry="7.4" fill="#F08A84" opacity=".5"/><ellipse cx="168" cy="112" rx="12" ry="7" fill="#F08A84" opacity=".5"/></g>';
  var FL=P.fl.map(function(d){return F(d)}).join("");s+='<g class="rk-ff">'+FL+'<g transform="matrix(-1 0 0 1 238 0)">'+FL+'</g></g>';
  /* LA boca: una sola, que el motor dibuja en cada cuadro a partir de ancho, curva de comisuras, apertura, lado y ondas.
     Abierta muestra dientes arriba y lengua abajo (recortados a su forma, como en las hojas de referencia); cerrada es una línea.
     Al hablar se abre y se cierra esta misma boca. Hoyuelos en las comisuras cuando sonríe cerrada; lengua de fuera para «travieso». */
  s+='<clipPath id="'+id+'mc"><path class="rk-mcp" d="M100 140H128"/></clipPath>'+
   '<g class="rk-m1"><path class="rk-mfill" d="M100 140H128" fill="currentColor"/>'+
   '<g clip-path="url(#'+id+'mc)"><path class="rk-mteeth" d="" fill="#FFFDF8"/><ellipse class="rk-mtongue" cx="114" cy="150" rx="0" ry="0" fill="#E86A6A"/></g>'+
   '<path class="rk-mline" d="M100 140H128" fill="none" stroke="currentColor" stroke-width="6.4" stroke-linejoin="round" stroke-linecap="round"/>'+
   '<path class="rk-mdim" d="" fill="none" stroke="currentColor" stroke-width="4.2" stroke-linecap="round" opacity="0"/>'+
   '<g class="rk-mtout" opacity="0"><path d="M-7 0Q-7.6 15 0.4 15.6Q8.6 15.4 7.6 0Z" fill="#E86A6A" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M.2 3.6V10" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" opacity=".55"/></g></g>';
  /* gotas: lágrima bajo el ojo izquierdo, sudor en las sienes */
  var DROP=function(cls,x,y,k){return '<g class="rk-x" data-x="'+cls+'" data-ax="'+x+'" data-ay="'+y+'" opacity="0"><g class="rk-xi"><path d="M'+x+' '+(y-14*k)+'Q'+(x-8.6*k)+' '+(y-1*k)+' '+(x-7.4*k)+' '+(y+4.4*k)+'A'+(7.6*k)+' '+(7.6*k)+' 0 0 0 '+(x+7.4*k)+' '+(y+4.4*k)+'Q'+(x+8.6*k)+' '+(y-1*k)+' '+x+' '+(y-14*k)+'Z" fill="#8FD3F4" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"/><path d="M'+(x-3.4*k)+' '+(y+2*k)+'Q'+(x-3.6*k)+' '+(y+5*k)+' '+(x-1.2*k)+' '+(y+6*k)+'" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></g></g>'};
  s+=DROP("tear",58,112,1)+DROP("sweatR",184,46,.9)+DROP("sweatL",40,50,.8);
  s+='</g>';
  s+='<g data-p="sleep"><g class="rk-zz"><text x="70" y="36" font-size="7" font-weight="900" fill="'+col+'" opacity=".55">z</text><text x="75" y="29" font-size="5" font-weight="900" fill="'+col+'" opacity=".4">z</text></g></g>';
  return s}
 /* ================= manos con articulaciones (modelo U) =================
    Guante de caricatura: palma acolchada, pulgar y tres dedos de dos segmentos cada uno (cápsulas que se traslapan en el nudillo),
    puño enrollado y tres costuras en el dorso. Todo se dibuja sin contorno y la silueta completa recibe un solo contorno
    con un filtro (dilatar el alfa), así no aparecen costuras internas al doblar los dedos.
    Coordenadas locales: muñeca en (0,0), dedos hacia arriba; el pulgar queda del lado −x. */
 var HW="#FFFDF8",HS="#D6DCE8",HSD="#BCC5D6",HST="#C2CAD8";
 var HF=[{n:"t",x:-2.9,y:-3.2,a:-58,l1:3.4,l2:2.6},{n:"i",x:-2.15,y:-6.1,a:-11,l1:4.6,l2:3.1},{n:"m",x:0,y:-6.8,a:-1,l1:5,l2:3.3},{n:"r",x:2.15,y:-6.2,a:10,l1:4.4,l2:2.9}];
 /* contorno interior (más delgado que el de la silueta): cada dedo lleva el suyo, así se separan aunque se encimen o se doblen */
 var HO="#4B2A13",HOW=.62;
 /* palma: w = doblez de la muñeca (grados), cup = cuánto se ahueca (1 palma cerrada, 0 normal, <0 estirada al abrir los dedos).
    Si la pose no lo dice, sale de los dedos: entre más doblados, más ahuecada; entre más abiertos, más estirada */
 function cupOf(Q){if(Q.cup!=null)return Q.cup;var m=(Q.c[1]+Q.c[2]+Q.c[3])/3;return m*.62-Math.max(0,(Q.s||1)-1.15)*.7}
 /* transformación de la palma desde la muñeca: gira, se angosta al ahuecarse (y se acorta un poco), se ensancha al estirarse */
 function palmTf(w,cu){var r=function(n){return Math.round(n*100)/100};return "translate(0 -.5) rotate("+r(w)+") scale("+r(1-.13*cu)+" "+r(1-.05*cu)+") translate(0 .5)"}
 /* cápsula con su extremo de abajo centrado en el pivote (0,0): el nudillo es una articulación de bola,
    la base de cada segmento coincide con el extremo redondo del anterior y nunca se abre un hueco */
 var HR=1.42;
 function capsule(L){var r=HR;return 'M'+(-r)+' 0V'+(-L+r)+'A'+r+' '+r+' 0 0 1 '+r+' '+(-L+r)+'V0A'+r+' '+r+' 0 0 1 '+(-r)+' 0Z'}
 function seg(L){return '<path class="hk-seg" d="'+capsule(L)+'" fill="'+HW+'" stroke="'+HO+'" stroke-width="'+HOW+'" paint-order="stroke"/><path d="M.5 0V'+(-L+1.4)+'Q1.5 '+(-L+1.7)+' 1.5 '+(-L+2.3)+'V0Z" fill="'+HS+'" opacity=".85"/>'}
 /* bola del nudillo: tapa la orilla de abajo del segmento de la punta para que la articulación no dibuje una raya */
 function knuckle(y){return '<circle cx="0" cy="'+y+'" r="'+(HR-.05)+'" fill="'+HW+'"/><path d="M.5 '+y+'A'+(HR-.05)+' '+(HR-.05)+' 0 0 1 '+(HR-.05)+' '+y+'Z" fill="'+HS+'" opacity=".85"/>'}
 function dbg(x,y){return '<circle class="hk-dbg" cx="'+x+'" cy="'+y+'" r=".45" fill="#E2434B"/>'}
 function handRig(id,side){var s='<filter id="'+id+'" x="-30%" y="-30%" width="160%" height="160%"><feMorphology in="SourceAlpha" operator="dilate" radius=".42" result="d"/><feFlood flood-color="#4B2A13"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
  var f='';
  HF.forEach(function(q){f+='<g class="hk-'+q.n+'1 hk-p" data-px="'+q.x+'" data-py="'+q.y+'" data-a="'+q.a+'" data-l="'+q.l1+'" transform="rotate('+q.a+' '+q.x+' '+q.y+')"><g transform="translate('+q.x+' '+q.y+')">'+seg(q.l1)+
   '<g class="hk-'+q.n+'2 hk-d" data-px="0" data-py="'+(-q.l1+HR)+'"><g transform="translate(0 '+(-q.l1+HR)+')">'+seg(q.l2+HR)+dbg(0,0)+'</g></g>'+knuckle(-q.l1+HR)+dbg(0,0)+'</g></g>'});
  var palm='<path class="hk-palm" d="M-4.1 -3C-4.4 -6.5 -2.6 -7.9 0 -7.9C2.6 -7.9 4.4 -6.5 4.1 -3C3.8 -.8 2.3 .4 0 .4C-2.3 .4 -3.8 -.8 -4.1 -3Z" fill="'+HW+'" stroke="'+HO+'" stroke-width="'+HOW+'" paint-order="stroke"/>'+
   '<path d="M3.3 -6C4.2 -4.1 4 -1.3 1.9 -.1C3.1 -1.8 3.5 -3.9 3.3 -6Z" fill="'+HS+'"/>'+
   /* v131: el dorso y la palma ya se distinguen de verdad. Dorso: las tres costuras clásicas del guante bien marcadas, la línea
      de los nudillos y un poco de sombra abajo. Palma: un cojín sombreado al centro y el pliegue. Antes las costuras eran casi
      del color del guante y la mano parecía siempre vista de frente. */
   '<g class="hk-stitch" opacity="0"><path d="M-3.3 -6.5Q0 -7.6 3.3 -6.5" stroke="'+HSD+'" stroke-width=".55" fill="none" stroke-linecap="round"/>'+
    '<path d="M-1.8 -5.7V-2.9M0 -5.95V-3.1M1.8 -5.7V-2.9" stroke="#8C96AA" stroke-width=".62" stroke-linecap="round"/>'+
    '<path d="M-3.9 -2.2Q0 .9 3.9 -2.2Q2.6 .3 0 .3Q-2.6 .3 -3.9 -2.2Z" fill="'+HS+'" opacity=".75"/></g>'+
   '<g class="hk-crease" opacity=".7"><ellipse cx=".2" cy="-3.7" rx="2.5" ry="2.1" fill="'+HS+'" opacity=".55"/><path d="M-1.6 -1.6Q0 -1 1.6 -1.6" stroke="'+HSD+'" stroke-width=".5" fill="none" stroke-linecap="round"/></g>';
  /* el pulgar va detrás de la palma, los dedos encima */
  var thumb=f.slice(0,f.indexOf('<g class="hk-i1'));var rest=f.slice(f.indexOf('<g class="hk-i1'));
  var cuff='<path d="M-3.2 -.6H3.2L4.3 2.3Q4.4 3.1 3.6 3.1H-3.6Q-4.4 3.1 -4.3 2.3Z" fill="'+HW+'" stroke="'+HO+'" stroke-width="'+HOW+'" paint-order="stroke" stroke-linejoin="round"/><path d="M-4.1 1.8H4.1L4.3 2.3Q4.4 3.1 3.6 3.1H-3.6Q-4.4 3.1 -4.3 2.3Z" fill="'+HS+'"/><path d="M-3.1 .8H3.1" stroke="'+HSD+'" stroke-width=".42" stroke-linecap="round" opacity=".8"/>';
  s+='<g class="hk-flip" filter="url(#'+id+')"><g class="hk-pg" data-px="0" data-py="-.5">'+thumb+palm+rest+'</g>'+cuff+'</g>'+dbg(0,0);
  return s}
 function handAt(id,x,y,side){return '<g transform="translate('+x+' '+y+') scale('+(side<0?-.86:.86)+' .86)">'+handRig(id,side)+'</g>'}
 /* gorro de aviador del modelo U: casquete redondo con panel central y costuras, borde de borrego esponjoso,
    gafas grandes con su correa, orejeras con forro de borrego y una correa con hebilla, botón y flecha arriba */
 function hatU(id){var CAP="#9A5B33",CAPS=rbShade(CAP,.24),CAPL="#B27245",FUR="#F6E8CF",FURS="#E3CDA8",STR="#4E2E19",o=sl;
  var DOME="M26.8 45.6C25.6 31.4 36.2 22.6 50 22.6C63.8 22.6 74.4 31.4 73.2 45.6Q50 36 26.8 45.6Z";
  var arrow='<path d="M49.3 25.8L49.3 10.6L50.7 10.6L50.7 25.8Z" fill="'+SGOLD+'"'+o(1.1)+'/><path d="M50 3.6L54.6 10.4Q55 11.4 54 11.2L50 10.2L46 11.2Q45 11.4 45.4 10.4Z" fill="'+SGOLD+'"'+o(1.2)+'/>';
  var flap=function(m){var X=function(x){return (m<0?x:100-x).toFixed(2)};return '<path d="M'+X(27.6)+' 41.6L'+X(28.4)+' 42.8C'+X(24.2)+' 47.8 '+X(23)+' 54.6 '+X(24)+' 60.4C'+X(24.8)+' 64.8 '+X(29.6)+' 65.6 '+X(31.2)+' 61.8C'+X(32.4)+' 57.4 '+X(33.6)+' 50 '+X(34)+' 46.4L'+X(34)+' 41.6Z" fill="'+(m<0?CAP:CAPS)+'"'+o()+'/>'+
   '<path d="M'+X(25.2)+' 58.6C'+X(25.6)+' 62.4 '+X(28.6)+' 63.6 '+X(30)+' 61" stroke="'+FUR+'" stroke-width="1.8" fill="none" stroke-linecap="round"/>'+
   (m<0?'<path d="M29.6 61.2L28.6 68.4" stroke="'+STR+'" stroke-width="1.6" stroke-linecap="round"/><rect x="27.2" y="66.6" width="3" height="2.6" rx=".6" fill="none" stroke="'+SGOLD+'" stroke-width=".9"/>':'')};
  var cap='<clipPath id="'+id+'u"><path d="'+DOME+'"/></clipPath><path class="rk-capj" d="'+DOME+'" fill="'+CAP+'"/>'+
   '<g clip-path="url(#'+id+'u)"><path d="M59 18C71 22 80 33 77 48L90 48L90 18Z" fill="'+CAPS+'"/>'+
   '<path d="M44.6 22Q42.6 32 43.6 42L56.4 42Q57.4 32 55.4 22Z" fill="'+CAPL+'" opacity=".55"/>'+
   '<path d="M44.6 23Q42.8 32 43.8 41M55.4 23Q57.2 32 56.2 41" stroke="'+CAPS+'" stroke-width=".9" fill="none" stroke-dasharray="1.3 1.1" stroke-linecap="round"/>'+
   '<path d="M24 37.4Q50 23 76 37.4" stroke="'+STR+'" stroke-width="2.6" fill="none"/></g>'+
   '<path d="M30.6 36Q32 28.6 39.6 24.8" stroke="#C48A5C" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".8"/>'+
   '<path d="'+DOME+'" fill="none"'+o()+'/><ellipse cx="50" cy="23" rx="2.2" ry="1.3" fill="'+CAPS+'"'+o(1)+'/>';
  /* borde de borrego: círculos encimados a lo largo de la curva, primero el contorno y luego el relleno */
  var fo="",ff="",fs="";for(var i=0;i<=14;i++){var t=i/14,x=(1-t)*(1-t)*26.4+2*(1-t)*t*50+t*t*73.6,y=(1-t)*(1-t)*45.8+2*(1-t)*t*35.4+t*t*45.8,r=i%2?2.15:2.45;
   fo+='<circle class="rk-capj" cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" r="'+(r+.75)+'" fill="'+SO+'"/>';ff+='<circle cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" r="'+r+'" fill="'+FUR+'"/>';
   }
  fs='<path d="M28.4 47.6Q50 38.6 71.6 47.6" stroke="'+FURS+'" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".9"/>';
  var gog='<rect x="47.4" y="31" width="5.2" height="2.6" rx="1.2" fill="'+SGOLD+'"'+o(1)+'/>';
  [[41.2,32.6],[58.8,32.6]].forEach(function(c){gog+='<circle cx="'+(c[0]+.5)+'" cy="'+(c[1]+.6)+'" r="6" fill="#B07A2A"/><circle cx="'+c[0]+'" cy="'+c[1]+'" r="6" fill="'+SGOLD+'"'+o(1.2)+'/><circle cx="'+c[0]+'" cy="'+c[1]+'" r="4.2" fill="'+SLENS+'"'+o(1)+'/>'+
   '<path d="M'+(c[0]-2.6)+' '+(c[1]+.2)+'Q'+(c[0]-2.2)+' '+(c[1]-2.6)+' '+(c[0]+.4)+' '+(c[1]-2.9)+'" stroke="#FFFFFF" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".9"/>'});
  return grp("rk-hat",50,42,grp("rk-arrow",50,24.4,arrow)+grp("rk-flapL",30.6,45,flap(-1))+grp("rk-flapR",69.4,45,flap(1))+cap+fo+ff+fs+grp("rk-gog",50,32.6,gog))}
/* v183: el MISMO gorro de hatU, girado a tres cuartos (para cuando está sentado en ángulo). Lleva exactamente las mismas piezas y
    colores: flecha, botón, gajo claro con dos costuras punteadas, correa, brillo, una banda de borrego, gafas y dos orejeras con
    su forro abajo y una hebilla. Lo único propio es la perspectiva y un degradado suave. Si cambia hatU, cambiar también aquí.
    Dibujado mirando a la izquierda (el espejo lo voltea); ya trae el giro: el motor no lo corre ni lo aprieta. */
 function hat34(id){var CAP="#9A5B33",CAPS=rbShade(CAP,.24),CAPL="#B27245",FUR="#F6E8CF",FURS="#E3CDA8",STR="#4E2E19",
   L=function(c,w){return ' stroke="'+c+'" stroke-width="'+(w||1.5)+'" stroke-linejoin="round" stroke-linecap="round"'},K="#5A444A",KF="#7F8291",KG="#75644C",KL="#4F6C93";
  var DOME="M26 47.6C24.6 32.6 34.4 22.4 50.6 22.4C68.4 22.4 80.4 33.4 80 51.6C64 40.4 40 34.6 26 47.6Z";
  var defs='<defs><radialGradient id="'+id+'c" gradientUnits="userSpaceOnUse" cx="40" cy="30" r="46"><stop offset="0" stop-color="#A9683D"/><stop offset=".45" stop-color="'+CAP+'"/><stop offset="1" stop-color="'+CAPS+'"/></radialGradient><clipPath id="'+id+'u"><path d="'+DOME+'"/></clipPath></defs>';
  var arrow='<path d="M49.3 25.8L49.3 10.6L50.7 10.6L50.7 25.8Z" fill="'+SGOLD+'"'+L(KG,1.1)+'/><path d="M50 3.6L54.6 10.4Q55 11.4 54 11.2L50 10.2L46 11.2Q45 11.4 45.4 10.4Z" fill="'+SGOLD+'"'+L(KG,1.2)+'/>';
  var lejos='<path d="M26 45C23.4 50 23 55 24 59.4C25 62.6 28.2 62.2 29 59C29.8 55 30.6 50.4 31 45Z" fill="'+CAPS+'"'+L(K)+'/><path d="M25.2 57.4C25.6 60.2 27.4 60.4 28 58" stroke="'+FUR+'" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
  var cerca='<path d="M61.6 42C61.8 50 62.6 57.6 64.2 62.4C66 67.4 72.4 67.6 74.2 62.6C75.8 57.4 76 51.6 74.6 45Z" fill="'+CAP+'"'+L(K)+'/>'+
   '<path d="M66 60.8C67.2 64.8 71.2 65 72.6 61" stroke="'+FUR+'" stroke-width="1.9" fill="none" stroke-linecap="round"/>'+
   '<path d="M67.4 62.6L67.8 70.4" stroke="'+STR+'" stroke-width="1.7" stroke-linecap="round"/><rect x="66.2" y="68.6" width="3.2" height="2.9" rx=".6" fill="none" stroke="'+SGOLD+'" stroke-width="1"/>';
  var cap='<path class="rk-capj" d="'+DOME+'" fill="url(#'+id+'c)"/><g clip-path="url(#'+id+'u)">'+
   '<path d="M46.6 21.6Q37.6 30 35.8 43L50 43Q52.4 31 54.4 21.6Z" fill="'+CAPL+'" opacity=".55"/>'+
   '<path d="M46.8 22.8Q38 30 36.2 42M54.2 22.8Q52.6 31 50.4 41" stroke="'+CAPS+'" stroke-width=".9" fill="none" stroke-dasharray="1.3 1.1" stroke-linecap="round"/>'+
   '<path d="M23 39.6Q42 27.6 60 31.4Q73 34.4 84 44.4" stroke="'+STR+'" stroke-width="2.6" fill="none"/></g>'+
   '<path d="M28.6 37.4Q29.6 31.4 34.4 27.4" stroke="#C48A5C" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".8"/>'+
   '<path d="'+DOME+'" fill="none"'+L(K)+'/><ellipse cx="50" cy="22.8" rx="2.3" ry="1.4" fill="'+CAPS+'"'+L(K,1)+'/>';
  /* la misma banda de borrego, que da la vuelta hasta el borde de atrás */
  var fo="",ff="",P=[[26.2,48.2],[36,36],[60,37],[79.8,52.4]];for(var i=0;i<=16;i++){var t=i/16,u=1-t,b=[u*u*u,3*u*u*t,3*u*t*t,t*t*t],x=0,y=0;P.forEach(function(q,k){x+=b[k]*q[0];y+=b[k]*q[1]});var r=(i%2?2.2:2.5)*(.9+.14*t),e='<circle class="rk-capj" cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" r="';
   fo+=e+(r+.75).toFixed(2)+'" fill="'+KF+'"/>';ff+=e.replace(' class="rk-capj"',"")+r.toFixed(2)+'" fill="'+FUR+'"/>'}
  var fs='<path d="M28 49.2C37.4 38.6 59.6 39.4 77.8 53.2" stroke="'+FURS+'" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".9"/>';
  var gog='<path d="M41 31.2L46.4 30.6L46.4 33.2L41.2 33.8Z" fill="'+SGOLD+'"'+L(KG,1)+'/>';
  [[36.8,32.8,.8],[50.6,31.7,.95]].forEach(function(c){var X=c[0],Y=c[1],k=c[2],e=function(x,y,r,f,o){return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+(r*k).toFixed(2)+'" ry="'+r+'" fill="'+f+'"'+(o||"")+'/>'};
   gog+=e(X+1.1,Y+.7,6,"#B07A2A",L(KG,1.2))+e(X,Y,6,SGOLD,L(KG,1.2))+e(X,Y,4.2,SLENS,L(KL,1))+
    '<path d="M'+(X-2.6*k).toFixed(2)+' '+(Y+.2)+'Q'+(X-2.2*k).toFixed(2)+' '+(Y-2.6)+' '+(X+.4)+' '+(Y-2.9)+'" stroke="#FFFFFF" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".9"/>'});
  /* v179: más chico y pegado a la cabeza */
  return grp("rk-hat",50,42,defs+'<g transform="translate(46 46) scale(.93 .9) translate(-46 -46)">'+grp("rk-arrow",50,24.4,arrow)+grp("rk-flapL",28,46,lejos)+grp("rk-flapR",68.4,46,cerca)+cap+fo+ff+fs+grp("rk-gog",45,32,gog)+'</g>')}
/*@skins*/
 function buildS(fk,nh,sk){
  var id="rbm"+(++N),C=[50,57.6],R=24.4,SK=sk&&SKINS[sk]||null,b0=SBOOT,b1=SBOOTS;
  if(SK){SBOOT=SK.boot;SBOOTS=rbShade(SK.boot,.24)}
  var bL=legS(-1,"rk-legL"),bR=legS(1,"rk-legR");SBOOT=b0;SBOOTS=b1;
  /* cuerpo: caja dorada con grosor, carátula crema, marcas cortas y triángulo rojo del norte */
  /* aro y carátula: círculos concéntricos perfectos; la luz y la sombra son arcos sobre el mismo círculo, no formas desplazadas */
  var arc=function(r,a0,a1,col,w){var p0=[50+r*Math.cos(a0*Math.PI/180),57.6+r*Math.sin(a0*Math.PI/180)],p1=[50+r*Math.cos(a1*Math.PI/180),57.6+r*Math.sin(a1*Math.PI/180)];
   return '<path d="M'+p0[0].toFixed(2)+' '+p0[1].toFixed(2)+'A'+r+' '+r+' 0 0 1 '+p1[0].toFixed(2)+' '+p1[1].toFixed(2)+'" stroke="'+col+'" stroke-width="'+w+'" fill="none" stroke-linecap="round"/>'};
  /* v136: canto de la brújula (va detrás; al girar se asoma de lado y le da grosor) */
  var body='<circle class="rk-rim" cx="50" cy="57.6" r="'+R+'" fill="'+SRINGS+'"'+sl()+'/><circle class="rk-core" cx="50" cy="57.6" r="'+R+'" fill="'+SRING+'"/>'+arc(R-2.3,-10,170,SRINGS,3.4)+arc(R-2.3,195,245,SRINGH,1.6)+
   '<circle cx="50" cy="57.6" r="'+R+'" fill="none"'+sl()+'/>'+
   '<circle cx="50" cy="57.6" r="19.8" fill="'+SDIAL+'"'+sl(1.2)+'/>'+arc(18.6,0,160,"#F0E3C8",2);
  for(var a=0;a<360;a+=30){if(a===270)continue;var t=a*Math.PI/180,c=Math.cos(t),n=Math.sin(t),r0=a%90===0?15.2:16.2;
   body+='<path d="M'+(50+c*r0).toFixed(2)+' '+(57.6+n*r0).toFixed(2)+'L'+(50+c*17.8).toFixed(2)+' '+(57.6+n*17.8).toFixed(2)+'" stroke="'+STK+'" stroke-width="1.2" stroke-linecap="round"/>'}
  body+='<path d="M50 40.6L51.6 44.4L48.4 44.4Z" fill="#D9534F" stroke="#D9534F" stroke-width=".6" stroke-linejoin="round"/>';
  /* tapa de atrás (solo se ve a media vuelta): latón liso con un grabado y cuatro tornillos */
  body+='<g class="rk-back" style="opacity:0"><circle cx="50" cy="57.6" r="19.8" fill="'+SRING+'"'+sl(1.2)+'/><circle cx="50" cy="57.6" r="12.5" fill="none" stroke="'+SRINGS+'" stroke-width="1.3"/>'+
   '<path d="M50 49.6L52 57.6L50 65.6L48 57.6Z" fill="'+SRINGS+'"/><path d="M42 57.6L50 55.8L58 57.6L50 59.4Z" fill="'+SRINGS+'" opacity=".7"/>'+
   [[50,40.8],[66.8,57.6],[50,74.4],[33.2,57.6]].map(function(q){return '<circle cx="'+q[0]+'" cy="'+q[1]+'" r="1.2" fill="'+SRINGH+'" stroke="'+SRINGS+'" stroke-width=".6"/>'}).join("")+'</g>';
  /* cara */
  var face;if(fk==="ref")face=faceRef(id,SO);else{face='<ellipse cx="38.4" cy="65.6" rx="2.6" ry="1.8" fill="#F4A3A0" opacity=".7"/><ellipse cx="61.6" cy="65.6" rx="2.6" ry="1.8" fill="#F4A3A0" opacity=".7"/>'+
   eyeM(id,0,SDIAL,"retro")+eyeM(id,1,SDIAL,"retro");
  var I='stroke="'+SEYE+'" fill="none" stroke-linecap="round"';
  face+='<path data-p="idle" d="M47.6 65.6Q50 67.9 52.4 65.6" '+I+' stroke-width="1.4"/>';
  face+='<g data-p="happy wink"><path d="M47.2 65.2Q50 69.4 52.8 65.2Z" fill="'+SEYE+'" stroke="'+SEYE+'" stroke-width="1" stroke-linejoin="round"/><path d="M48.5 67.3Q50 68.4 51.5 67.3Q50.7 66.6 50 66.6Q49.3 66.6 48.5 67.3Z" fill="#E86A6A"/></g>';
  face+='<g data-p="joy"><path d="M46.6 64.8Q50 70.6 53.4 64.8Z" fill="'+SEYE+'" stroke="'+SEYE+'" stroke-width="1" stroke-linejoin="round"/><path d="M48.2 67.9Q50 69.4 51.8 67.9Q50.9 67 50 67Q49.1 67 48.2 67.9Z" fill="#E86A6A"/></g>';
  face+='<ellipse data-p="wow" cx="50" cy="66.6" rx="1.6" ry="2" fill="'+SEYE+'"/>';
  face+='<ellipse data-p="curious" cx="51" cy="66.2" rx="1.1" ry="1.3" fill="'+SEYE+'"/>';
  face+='<path data-p="think" d="M48.2 66.3Q50 65.6 51.8 66.4" '+I+' stroke-width="1.3"/>';
  face+='<path data-p="sadhope" d="M48 66Q50 67.3 52 66" '+I+' stroke-width="1.3"/>';
  face+='<path data-p="sad no" d="M47.8 67Q50 65.2 52.2 67" '+I+' stroke-width="1.4"/>';
  face+='<path data-p="meh" d="M48.2 66.2H51.8" '+I+' stroke-width="1.4"/>';
  face+='<ellipse data-p="talk" class="rk-mouth" cx="50" cy="66.2" rx="1.9" ry="1.6" fill="'+SEYE+'"/>';
  face+='<ellipse data-p="sleep" cx="50" cy="66.4" rx=".9" ry=".7" fill="'+SEYE+'"/>';
  face+='<ellipse data-p="yawn" cx="50" cy="66.6" rx="1.8" ry="2.4" fill="'+SEYE+'"/>';
  face+='<g data-p="sleep"><g class="rk-zz"><text x="70" y="36" font-size="7" font-weight="900" fill="'+SEYE+'" opacity=".55">z</text><text x="75" y="29" font-size="5" font-weight="900" fill="'+SEYE+'" opacity=".4">z</text></g></g>';}
  /* gorro de cuero: casquete con borde grueso, costuras, orejeras (la izquierda con broche) y gafas */
  var DOME="M26.2 47.4C25 31 36 20.6 50.6 20.6C65 20.6 75.6 30.4 74.6 46C66 39.6 58 37.4 50 37.6C41.6 37.8 33.4 41.4 26.2 47.4Z";
  var arrow='<path d="M49.3 22L49.3 10.6L50.7 10.6L50.7 22Z" fill="'+SGOLD+'"'+sl(1.1)+'/>'+
   '<path d="M50 3.6L54.6 10.4Q55 11.4 54 11.2L50 10.2L46 11.2Q45 11.4 45.4 10.4Z" fill="'+SGOLD+'"'+sl(1.2)+'/>';
  var flapL='<path d="M27.6 44.6C23.8 49.6 22.6 56 23.4 61.6C24 65.6 27.4 66.4 29.6 64.2C31 62.4 31.6 56.6 32 46.6Z" fill="'+SCAP+'"'+sl()+'/>'+
   '<circle cx="26.8" cy="59" r="1.7" fill="'+SGOLD+'"'+sl(1)+'/>';
  var flapR='<path d="M72.2 43.4C75.4 47 76.4 51.6 75.4 55.4C74.8 57.8 72 58 71.2 55.8C70.4 53 69.8 48.8 69.4 44.4Z" fill="'+SCAPS+'"'+sl()+'/>';
  var cap='<clipPath id="'+id+'d"><path d="'+DOME+'"/></clipPath><path class="rk-capj" d="'+DOME+'" fill="'+SCAP+'"/>'+
   '<g clip-path="url(#'+id+'d)"><path d="M58 16C72 20 82 32 78 50L90 50L90 16Z" fill="'+SCAPS+'"/>'+
   '<path d="M50.6 20.8C52.4 26.4 52.6 31.6 51.6 37.4" stroke="'+SCAPS+'" stroke-width="1" fill="none" stroke-dasharray="1.4 1.2" stroke-linecap="round"/>'+
   '<path d="M26 37.4C36 29 64 28.6 75 36" stroke="#5E3A22" stroke-width="2.6" fill="none"/></g>'+
   '<path d="M31.4 34.4Q32.8 26.8 41 22.8" stroke="'+SCAPH+'" stroke-width="1.6" fill="none" stroke-linecap="round"/>'+
   '<path d="'+DOME+'" fill="none"'+sl()+'/>'+
   '<path class="rk-capj" d="M25.4 45.6C33 39.6 41.6 36 50 35.8C58.4 35.6 67 38 75.4 44.6L74.6 48C66.6 41.6 58.2 39.4 50 39.6C41.8 39.8 33.6 43.2 26.4 49.2Z" fill="'+SCAPS+'"'+sl()+'/>';
  var gog='<rect x="45.6" y="30.6" width="8.4" height="2.4" rx="1.2" fill="'+SGOLD+'"'+sl(1)+'/>';
  [[40.8,32.2],[59,31.6]].forEach(function(c){gog+='<circle cx="'+c[0]+'" cy="'+c[1]+'" r="5" fill="'+SGOLD+'"'+sl(1.2)+'/><circle cx="'+c[0]+'" cy="'+c[1]+'" r="3.4" fill="'+SLENS+'"'+sl(.9)+'/><path d="M'+(c[0]-2)+' '+(c[1]+.4)+'L'+(c[0]+.6)+' '+(c[1]-2.2)+'" stroke="'+SLENSH+'" stroke-width="1.2" stroke-linecap="round"/>'});
  var hat=SK?skinHat(SK,id):nh?hatU(id):grp("rk-hat",50,42,grp("rk-arrow",50,22,arrow)+grp("rk-flapL",30,46,flapL)+grp("rk-flapR",71,45,flapR)+cap+grp("rk-gog",50,31.6,gog));
  return isoInk('<svg class="rbx rbx-S'+(fk==="ref"?' rbx-T'+(nh?' rbx-U':'')+'" data-face="ref':'')+(SK?'" data-skin="'+sk+(SK.prop?'" data-pose-l="puño':''):'')+'" data-ojos="retro" data-hatr="'+(SK?0:-7)+'" data-arr="'+(SK?0:-16)+'" data-eyefix="1" viewBox="0 0 100 100" aria-hidden="true">'+
   grp("rk-root",50,97,
    '<g class="rk-shadow"><ellipse class="rk-sh" cx="55" cy="97.6" rx="25" ry="3" fill="var(--rb-sh,#1D2C55)" opacity=".13"/><ellipse cx="38.6" cy="97.1" rx="9" ry="1.2" fill="#13213F" opacity=".22"/><ellipse cx="61.4" cy="97.1" rx="9" ry="1.2" fill="#13213F" opacity=".22"/></g>'+
    bL+bR+
    grp("rk-body",50,82,body+(SK&&SK.bib?SK.bib(id):'')+'<g class="rk-face" data-px="50" data-py="62">'+face+'</g>'+hat+(fk==="ref"?'<g class="rk-brows" data-px="50" data-py="62">'+faceBrows(SO)+'</g>':''))+
    (nh?grp("rk-handL",15,70,(SK&&SK.prop?'<g class="rk-prop" transform="translate(15 66.6)">'+SK.prop()+'</g>':'')+handAt(id+"hL",15,70,-1))+grp("rk-handR",86,60,handAt(id+"hR",86,60,1)):grp("rk-handL",16,70,gloveS(16,70,-1))+grp("rk-handR",85,58,gloveS(85,58,1))))+'</svg>')}

 var MOT=(function(){
  if(typeof window==="undefined")return null;
  var ST=new WeakMap(),VIS=new WeakMap(),list=document.getElementsByClassName("rbx"),raf=0,last=0,io=null;
  function f(n){return Math.round(n*100)/100}
  function rnd(a,b){return a+Math.random()*(b-a)}
  function cl(x,a,b){return Math.max(a,Math.min(b,x))}
  function RMq(){try{return window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){return false}}
  if(window.IntersectionObserver)io=new IntersectionObserver(function(es){es.forEach(function(e){VIS.set(e.target,e.isIntersecting)});go()});
  /* transform completo con pivote explícito: traslado, y luego giro y escala alrededor del pivote */
  function T(el,o){if(!el)return;var px=+el.getAttribute("data-px")||0,py=+el.getAttribute("data-py")||0;
   var v="translate("+f((o.x||0)+px)+" "+f((o.y||0)+py)+") rotate("+f(o.r||0)+") scale("+f(o.sx==null?1:o.sx)+" "+f(o.sy==null?1:o.sy)+") translate("+(-px)+" "+(-py)+")";
   /* solo se escribe si cambió: cada escritura obliga al navegador a recalcular y repintar esa pieza */
   if(el.__tf!==v){el.__tf=v;el.setAttribute("transform",v)}}
  function spring(sp,target,dt,k,c,lim){var a=-k*(sp.x-target)-c*sp.v;sp.v+=a*dt;sp.x+=sp.v*dt;if(sp.x>lim){sp.x=lim;sp.v*=-.2}if(sp.x<-lim){sp.x=-lim;sp.v*=-.2}return sp.x}
  /* ---------- ojos: parámetros por expresión (ojo izquierdo, ojo derecho) ----------
     u párpado de arriba (0 abierto, 1 cerrado) · b curva de su borde (+ cuelga, − arco) · t caída hacia afuera
     l párpado de abajo (0 abajo, 1 arriba) · c curva de su borde (+ el centro sube) · s tamaño del ojo · p tamaño de pupila */
  var D0={u:-.05,b:0,t:0,l:0,c:0,s:1,p:1};
  function E(o){var r={};for(var k in D0)r[k]=o&&o[k]!=null?o[k]:D0[k];return r}
  var ARC={u:.58,b:-3.4,l:.42,c:3.4},HAP={u:.04,l:.3,c:2.2};
  var EP={idle:[E(),E()],talk:[E(),E()],happy:[E(HAP),E(HAP)],joy:[E(ARC),E(ARC)],wink:[E(HAP),E(ARC)],
   curious:[E({u:.24,s:.97}),E({u:0,s:1.08})],think:[E({u:.22}),E({u:.22})],wow:[E({u:0,s:1.18}),E({u:0,s:1.18})],
   sad:[E({u:.36,t:2.4}),E({u:.36,t:2.4})],sadhope:[E({u:.3,t:2}),E({u:.3,t:2})],
   meh:[E({u:.42,b:0}),E({u:.42,b:0})],no:[E({u:.48,b:0,l:.22,c:-.4}),E({u:.48,b:0,l:.22,c:-.4})],
   sleep:[E({u:.5,b:2.6,l:.5,c:-2.6}),E({u:.5,b:2.6,l:.5,c:-2.6})],yawn:[E({u:.46,l:.3,c:1}),E({u:.46,l:.3,c:1})]};
  /* cejas: [subir(−)/bajar(+), giro] por ojo */
  var BRW={idle:[[0,0],[0,0]],talk:[[-.4,0],[-.4,0]],happy:[[-.8,0],[-.8,0]],joy:[[-1.6,0],[-1.6,0]],wink:[[-1,0],[.6,7]],curious:[[.4,5],[-2.6,-8]],
   think:[[-1.6,-8],[.6,4]],wow:[[-3,0],[-3,0]],sad:[[.8,-14],[.8,14]],sadhope:[[-.2,-10],[-.2,10]],meh:[[.8,0],[.8,0]],no:[[1.2,12],[1.2,-12]],sleep:[[1,0],[1,0]],yawn:[[-1.4,0],[-1.4,0]]};
  /* ajustes del modelo R: ojos enormes, así que feliz y triste se hacen con menos párpado */
  var EPR={happy:[E(),E()],wink:[E(),E(ARC)],sad:[E({u:.26,t:2}),E({u:.26,t:2})],sadhope:[E({u:.2,t:1.6}),E({u:.2,t:1.6})],meh:[E({u:.34}),E({u:.34})],no:[E({u:.4,l:.16,c:-.4}),E({u:.4,l:.16,c:-.4})],think:[E({u:.12}),E({u:.12})],curious:[E({u:.14,s:.97}),E({u:-.05,s:1.06})]};
  var GZ={think:[-1.8,-2.2],curious:[1.6,-1],sadhope:[0,1.2],sad:[0,1.6],sleep:[0,1]};
  /* dedo o cursor: los ojos lo siguen un rato después de cada movimiento */
  var PTR={x:0,y:0,t:-1e9};
  function onPtr(e){PTR.x=e.clientX;PTR.y=e.clientY;PTR.t=performance.now()}
  window.addEventListener("pointermove",onPtr,{passive:true});window.addEventListener("pointerdown",onPtr,{passive:true});
  function init(svg){
   var q=function(c){return svg.querySelector("."+c)};
   var st={t:0,g:{root:q("rk-root"),body:q("rk-body"),face:q("rk-face"),brows:q("rk-brows"),legL:q("rk-legL"),legR:q("rk-legR"),kneeL:q("rk-kneeL"),kneeR:q("rk-kneeR"),ftL:q("rk-ftL"),ftR:q("rk-ftR"),hat:q("rk-hat"),hatb:q("rk-hatb"),arrow:q("rk-arrow"),flapL:q("rk-flapL"),flapR:q("rk-flapR"),gog:q("rk-gog"),armL:q("rk-armL"),handL:q("rk-handL"),handR:q("rk-handR"),armR:q("rk-armR"),shadow:q("rk-shadow"),mouth:q("rk-mouth"),zz:q("rk-zz"),rim:q("rk-rim"),back:q("rk-back")},
    hk:(function(){var hs=["rk-handL","rk-handR"].map(function(c){var h=svg.querySelector("."+c);if(!h||!h.querySelector(".hk-flip"))return null;var sp=function(){return {x:0,v:0}};return {flip:h.querySelector(".hk-flip"),pg:h.querySelector(".hk-pg"),pw:sp(),pc:sp(),st:h.querySelector(".hk-stitch"),cr:h.querySelector(".hk-crease"),f:["t","i","m","r"].map(function(n){var p=h.querySelector(".hk-"+n+"1");return {p:p,d:h.querySelector(".hk-"+n+"2"),a0:+p.getAttribute("data-a"),l:+p.getAttribute("data-l")}}),c:[sp(),sp(),sp(),sp()],s:sp(),ta:{x:-62,v:0},hv:{x:1,v:0},lag:sp(),pr:0,mi:-1,mt:0,mn:2,last:{}}});return hs[0]?hs:null})(),
    fp:(function(){var g=function(c){return svg.querySelector("."+c)},e=function(c){var r=g(c);return r?{o:r.querySelector(".rk-fo"),up:r.querySelector(".rk-fup"),dn:r.querySelector(".rk-fdn"),ln:r.querySelector(".rk-fln"),sq:r.querySelector(".rk-fsq"),
      lid:r.querySelector(".rk-lid"),lidl:r.querySelector(".rk-lidl"),lidt:r.querySelector(".rk-lidt"),cx:c==="rk-feL"?79:159,c:{sx:1,sy:1,op:1,up:0,dn:0,dx:0,dy:0,sq:0,la:0,lr:0,lt:0},last:{}}:null};var L=e("rk-feL");return L?{eL:L,eR:e("rk-feR"),s:g("rk-fs"),c:g("rk-fc"),n:g("rk-fn"),O:g("rk-fO"),ff:g("rk-ff"),m:{ssx:1,ssy:1,sop:1,O:0,ch:1,Os:1},last:{},smT:-9,bL:g("rk-fbL"),bR:g("rk-fbR"),bl:g("rk-fbl"),bc:[[0,0,1,1],[0,0,1,1]],blc:0,
     cz:svg.querySelector(".rk-cz"),czf:svg.querySelector(".rk-czf"),czi:[].slice.call(svg.querySelectorAll(".rk-czi")),bug:svg.querySelector(".rk-bug"),bugw:svg.querySelector(".rk-bugw"),
     M1:(function(){var q2=function(c){return svg.querySelector("."+c)};return q2("rk-m1")?{fill:q2("rk-mfill"),cp:q2("rk-mcp"),teeth:q2("rk-mteeth"),tongue:q2("rk-mtongue"),line:q2("rk-mline"),dim:q2("rk-mdim"),tout:q2("rk-mtout"),p:null,last:{}}:null})(),
     xs:[].slice.call(svg.querySelectorAll(".rk-x")).map(function(e){return {e:e,i:e.querySelector(".rk-xi"),n:e.getAttribute("data-x"),ax:+e.getAttribute("data-ax"),ay:+e.getAttribute("data-ay"),o:0,last:{}}})}:null})(),
    eyes:Array.prototype.slice.call(svg.querySelectorAll(".rk-eye")).map(function(e,i){return {sq:e.querySelector(".rk-esq"),pup:e.querySelector(".rk-pup"),up:e.querySelector(".rk-up"),lash:e.querySelector(".rk-lash"),lo:e.querySelector(".rk-lo"),lol:e.querySelector(".rk-lol"),iris:e.querySelector(".rk-iris"),cx:+e.getAttribute("data-cx"),cy:+e.getAttribute("data-cy"),rx:+e.getAttribute("data-rx"),ry:+e.getAttribute("data-ry"),cur:E(),last:{}}}),
    brw:Array.prototype.slice.call(svg.querySelectorAll(".rk-brow")).map(function(e){return {e:e,dy:0,a:0}}),
    dp:Array.prototype.slice.call(svg.querySelectorAll("[data-p]")).map(function(e){return {e:e,w:e.getAttribute("data-p").split(" "),o:-1}}),
    w:{idle:1,walk:0,cheer:0},pose:{wave:0,point:0},act:null,ov:null,idleIn:rnd(3,6),lastIdle:"",
    blinkIn:rnd(1,4),blinkT:-1,blinkD:.15,twice:false,mood:null,
    gz:[0,0],gzT:[0,0],gzIn:rnd(2.5,5),gzHold:0,mic:[0,0],micIn:.5,rc:null,rcT:0,lk:null,lkT:0,
    wph:0,sp:{knL:{x:0,v:0},knR:{x:0,v:0},steer:{x:0,v:0},arrow:{x:0,v:0},flapL:{x:0,v:0},flapR:{x:0,v:0},gog:{x:0,v:0},hat:{x:0,v:0},hatR:{x:0,v:0},face:{x:0,v:0},faceX:{x:0,v:0},lean:{x:0,v:0},armL:{x:0,v:0},armR:{x:0,v:0},hLx:{x:0,v:0},hLy:{x:0,v:0},hLr:{x:0,v:0},hRx:{x:0,v:0},hRy:{x:0,v:0},hRr:{x:0,v:0}},
    py:0,vy:0,px:0,vx:0,pr:0,vr:0,idleEye:svg.getAttribute("data-ojos-idle"),asH:svg.getAttribute("data-hatr")?+svg.getAttribute("data-hatr"):svg.getAttribute("data-asim")?-6:0,asA:svg.getAttribute("data-arr")?+svg.getAttribute("data-arr"):svg.getAttribute("data-asim")?5:0,eyefix:!!svg.getAttribute("data-eyefix"),isR:svg.classList.contains("rbx-R")||svg.classList.contains("rbx-P")||svg.classList.contains("rbx-S"),browAuto:!!svg.getAttribute("data-brow-auto"),browO:-1,spin:0,asF:svg.getAttribute("data-asim")?-24:0,bk:(EYES[svg.getAttribute("data-ojos")]||{}).brow||1};
   ST.set(svg,st);if(io)io.observe(svg);else VIS.set(svg,true);return st}
  var wk=false,wkT=-1e9;
  function frame(now){
   raf=0;if(now-wkT>300){wkT=now;wk=!!document.querySelector(".rb.walk")}if(last&&now-last<28&&!wk){raf=requestAnimationFrame(frame);return}
   var dt=Math.min(.05,Math.max(0,(now-(last||now))/1000))*(window.__rbSlow||1);last=now;
   if(document.hidden)return;
   var any=false,rm=RMq();
   for(var i=0;i<list.length;i++){var svg=list[i],st=ST.get(svg)||init(svg);if(!VIS.get(svg))continue;if(window.__shown&&!window.__shown(svg))continue;any=true;
    /* v148: Rumbo ya no se congela mientras mueves o acercas un mapa (antes se quedaba en su pose y se veía trabado);
       medido con el procesador 4 veces más lento, seguir animándolo no hace más lentos los cuadros del mapa */
    /* el Rumbo de la avioneta en 3D no copia el dibujo plano: no hace falta moverlo */
    if(st.p3==null){var pr=svg.parentNode;st.p3=!!(pr&&pr.closest&&pr.closest('.tw-pilot'))}if(st.p3&&svg.parentNode.classList.contains('is-3d'))continue;
    /* v135: si un Rumbo falla en un cuadro, los demás siguen y el ciclo no se rompe (antes un error paraba la animación
       de todos hasta el siguiente arranque, cada 600 ms: se veía trabado) */
    try{step(svg,st,dt,rm,now)}catch(err){if(!st.errd){st.errd=1;try{console.warn("rumbo",err)}catch(x){}}}}
   if(any)raf=requestAnimationFrame(frame);
  }
  function go(){if(!raf&&!document.hidden){last=0;raf=requestAnimationFrame(frame)}}
  document.addEventListener("visibilitychange",go);
  /* registra los Rumbo que aparecen después */
  /* v135: y se revisa a mano si un Rumbo marcado «no se ve» ya se ve: el IntersectionObserver a veces no avisa cuando el mapa
     vuelve de estar oculto (content-visibility) y el Rumbo del mapa se quedaba congelado segundos o hasta que lo movías */
  setInterval(function(){var W=innerWidth,H=innerHeight;for(var i=0;i<list.length;i++){var s=list[i];if(!ST.get(s))init(s);
    if(VIS.get(s)===false){var r=s.getBoundingClientRect();if(r.width>0&&r.bottom>0&&r.right>0&&r.top<H&&r.left<W)VIS.set(s,true)}}go()},600);
  /* biblioteca de poses de mano: c curvatura de [pulgar, índice, medio, anular] (0 recto, 1 doblado), s apertura, t ángulo del pulgar, v vista (1 palma, −1 dorso) */
  var HPOSE={relajada:{c:[.14,.22,.3,.4],s:.98,t:-62,v:-1},saludo:{c:[0,0,0,0],s:1.25,t:-74,v:1,w:-6},"señalar":{c:[.7,0,1,1],s:.9,t:-20,v:-1},pulgar:{c:[0,1,1,1],s:.8,t:-92,v:-1,r:82},
   "puño":{c:[.6,1,1,1],s:.8,t:-24,v:-1},paz:{c:[.7,0,0,1],s:1.7,t:-22,v:-1},uno:{c:[.7,0,1,1],s:.9,t:-20,v:-1},dos:{c:[.7,0,0,1],s:1.1,t:-20,v:-1},tres:{c:[.7,0,0,0],s:1.1,t:-20,v:-1},
   celebrando:{c:[0,0,0,0],s:1.55,t:-86,v:-1},mejillas:{c:[0,.06,.08,.14],s:1.12,t:-70,v:-1,w:-10,cup:.2},sosteniendo:{c:[.35,.55,.6,.65],s:.95,t:-36,v:-1},aplaudiendo:{c:[.05,.04,.04,.06],s:.9,t:-50,v:-1,cup:.18},pensando:{c:[.45,.35,.6,.7],s:.9,t:-40,v:-1},explica:{c:[.08,.1,.16,.24],s:1.08,t:-58,v:1,w:-6,cup:.12}};
  var DUR={jump:.72,tilt:.6,shake:.45,look:1.1,wave:1.7,yes:1.05,oops:1.7,cheer:1.9,adjust:1.5,sway:2.4,yawn:1.9,tap:1.7,bounce:1.05,compass:1.8,stretch:2.2,shuffle:2.1,turn:1.1,peek:1.9,nod:1.1};
  function act(st,k){st.act={k:k,t:0,d:DUR[k]}}
  function ease(x){x=cl(x,0,1);return x*x*(3-2*x)}
  /* envolvente: entra en a segundos, sale en b segundos antes del final */
  function env(A,a,b){return Math.min(ease(A.t/a),ease((A.d-A.t)/b))}
  function blink(st){if(st.blinkT<0){st.blinkT=0;st.blinkD=rnd(.12,.18);st.twice=Math.random()<.18}}
  function setA(el,k,v,cache,key){if(cache[key]!==v){cache[key]=v;el.setAttribute(k,v)}}
  /* salto con anticipación, estiramiento, aterrizaje y asentamiento */
  function hop(p,H){H=H||16;var o={y:0,sy:1,up:0};if(p<.16){var k=ease(p/.16);o.y=1.6*k;o.sy=1-.075*k}else if(p<.72){var k2=(p-.16)/.56;o.y=-H*Math.sin(Math.PI*k2);o.sy=1+.06*Math.max(0,1-k2*2.6);o.up=1}else{var k3=(p-.72)/.28,sq=Math.sin(Math.PI*k3)*(1-k3*.4);o.sy=1-.07*sq;o.y=1.2*sq;o.up=1-ease(k3)}return o}
  function step(svg,st,dt,rm,now){
   var wr=svg.parentNode,cls=wr&&wr.classList,g=st.g;st.t+=dt;var t=st.t;
   if(!cls)return;
   var dm=(wr.getAttribute("data-mood"))||"idle";
   /* acciones de un solo tiro que pide la app con clases a-* */
   for(var k in DUR)if(cls.contains("a-"+k)){cls.remove("a-"+k);act(st,k)}
   var loop=cls.contains("walk")?"walk":(cls.contains("cheer")||cls.contains("dance"))?"cheer":"idle";
   /* variaciones en reposo cada 10 a 15 s para que nunca se vea en bucle */
   if(loop==="idle"&&!st.act&&!cls.contains("p-wave")&&!cls.contains("p-point")&&(dm==="idle"||dm==="happy")&&!rm){st.idleIn-=dt;if(st.idleIn<=0){var opts=["look","adjust","sway","yawn","tap","bounce","compass","stretch","shuffle","peek","nod","look"],okI=wr.getAttribute("data-idle");if(okI)opts=okI.split(",");opts=opts.filter(function(o){return o!==st.lastIdle||opts.length<2});st.lastIdle=opts[Math.floor(Math.random()*opts.length)];act(st,st.lastIdle);st.idleIn=rnd(5.5,9.5)}}
   /* expresión efectiva: las coreografías pueden poner una por un momento */
   var A=st.act,ovm=null;
   if(A){var pa=A.t/A.d;ovm=A.k==="yes"||A.k==="cheer"?"joy":A.k==="wave"?"happy":A.k==="oops"?(pa<.45?"sad":"sadhope"):A.k==="yawn"?(pa>.12&&pa<.8?"yawn":null):A.k==="look"||A.k==="compass"?"curious":A.k==="stretch"?(pa>.15&&pa<.7?"yawn":"happy"):A.k==="bounce"||A.k==="tap"||A.k==="shuffle"||A.k==="turn"||A.k==="nod"?"happy":A.k==="peek"?"curious":null;if(ovm)st.ov={m:ovm,until:t+.35}}
   /* gestos espontáneos: en reposo (o contento) y callado, cada 3 a 6 s pone otra cara un momento
      (sonrisa, risa, curiosidad, guiño, sorpresa, duda) y a veces la acompaña con un movimiento; nunca repite la anterior */
   if((dm==="idle"||dm==="happy")&&!wr.__talk&&!wr.hasAttribute("data-noexpr")&&!(st.ov&&t<st.ov.until)){st.exIn=(st.exIn==null?rnd(2,4):st.exIn)-dt;
    if(st.exIn<=0){var XO=["happy","wink","joy","happy","excited","wink","laugh","proud","wow","happy"],xm;do{xm=XO[Math.floor(Math.random()*XO.length)]}while(xm===st.exLast&&XO.length>1);
     st.exLast=xm;var czd=rnd(1.6,3);st.ov={m:xm,until:t+czd};st.exIn=rnd(3,6);
     /* la razón: llega primero (burbuja o mariposa) y la cara cambia medio segundo después */
     /* la nubecita de pensamiento sale poco (se veía repetida): casi siempre la cara cambia sola */
     if(st.fp&&st.fp.cz&&Math.random()<.1){var cm=CZM[xm];if(cm&&rm&&cm[0]==="bug")cm=["b",xm==="curious"?"dots":"star"];if(cm){st.cz={k:cm[0],i:cm[1],t0:t,end:t+.5+czd+(cm[0]==="bug"?.6:0)};st.ov={m:xm,from:t+.5,until:t+.5+czd}}}
     if(!A&&!rm&&Math.random()<.3){var XA={joy:"nod",wow:"tilt",curious:"tilt",think:"look",wink:"nod",happy:"nod",excited:"bounce",laugh:"bounce",amazed:"tilt",proud:"nod",sly:"tilt",shy:"tilt"}[xm];if(XA&&DUR[XA]&&loop==="idle")act(st,XA)}}}
   var mood=st.ov&&t<st.ov.until&&t>=(st.ov.from||0)?st.ov.m:dm;if(!EP[mood]&&!(st.fp&&FX[mood]))mood=EP[dm]||(st.fp&&FX[dm])?dm:"idle";
   /* hablando: va encima del ánimo. La boca sigue el horario del texto (o la forma que mande VOZ) y ojos y cejas siguen el ánimo */
   var TK=wr.__talk,tk=0,tko=0,tkw=1;if(TK){var tel=(now-TK.t0)/1000;if(tel<0){TK=null}else if(tel>=TK.d+.12){wr.__talk=null;TK=null;cls.remove("talking")}
    else{tk=Math.min(1,tel/.12,(TK.d+.12-tel)/.16);while(TK.i<TK.s.length-1&&TK.s[TK.i+1].t<=tel)TK.i++;var sg=TK.s[TK.i];if(sg&&tel>=sg.t){tko=sg.o;tkw=sg.w}if(tel>TK.d)tko=0}}
   var talking=!!TK||mood==="talk"||!!wr.__vis;
   /* data-grin: callado sonríe con la boca abierta (la misma D con lengua, a media altura), como en el ojo de buey */
   /* v129: Rumbo siempre emocionado: callado sonríe con la boca abierta salvo que se pida lo contrario (data-nogrin) */
   var grin=!talking&&((!wr.hasAttribute("data-nogrin")&&/^(idle|happy|joy|wow|excited|proud|amazed)$/.test(mood))||(mood==="joy"&&!!st.fp));
   /* v136: la boca también se cierra. Antes, callado, sonreía SIEMPRE con la boca abierta. Ahora la sonrisa abierta sale
      con los gestos de alegría o sorpresa (duran un par de segundos) y, en reposo, alterna: casi siempre sonrisa cerrada
      (2.5 a 5.5 s) y de vez en cuando abierta (1.4 a 2.8 s). Con movimiento reducido se queda cerrada. */
   if(grin){var ovOn=st.ov&&t<st.ov.until&&t>=(st.ov.from||0)&&/^(joy|wow|excited|amazed|proud)$/.test(st.ov.m);
    if(rm)grin=false;else if(!ovOn){if(st.grT==null){st.grO=false;st.grT=rnd(1.5,3.5)}st.grT-=dt;if(st.grT<=0){st.grO=!st.grO;st.grT=st.grO?rnd(1.4,2.8):rnd(2.6,5.5)}grin=!!st.grO}}
   /* boca cerrada por el ciclo (también para los dibujos cuya cara de alegría trae la boca abierta) */
   st.grC=!talking&&!grin&&/^(idle|happy|joy|excited|proud|amazed)$/.test(mood)&&!(st.ov&&t<st.ov.until&&t>=(st.ov.from||0));
   if(st.mood!==mood){if(st.mood!==null&&mood!=="sleep"&&mood!=="joy")blink(st);if(st.mood!==null&&!rm)st.popV=(st.popV||0)+(/^(wow|joy)$/.test(mood)?3.6:/^(sad|no)$/.test(mood)?-2.4:2);st.mood=mood}
   /* «toma»: la cara se estira o se aplasta un instante con cada gesto nuevo y regresa con rebote */
   st.pop=st.pop||0;st.popV=st.popV||0;if(!rm){st.popV+=(-260*st.pop-15*st.popV)*dt;st.pop+=st.popV*dt;st.pop=cl(st.pop,-.16,.16)}else st.pop=0;
   /* mezcla suave entre estados (≈200 ms) */
   var a=1-Math.exp(-dt/.07);["idle","walk","cheer"].forEach(function(k){st.w[k]+=((k===loop?1:0)-st.w[k])*a});
   st.pose.wave+=((cls.contains("p-wave")?1:0)-st.pose.wave)*a;st.pose.point+=((cls.contains("p-point")?1:0)-st.pose.point)*a;
   st.kna=null;st.turn=1;st.turnA=null;st.nod=0;var W=st.w,B={x:0,y:0,r:0,sy:1},lift=0,legL=0,legR=0,lyL=0,lyR=0,lxL=0,lxR=0,ksL=1,ksR=1,aL=0,aR=0,sway=0,lean=0,gogY=0,look=null;
   if(!rm){
    /* reposo: respiración sutil y flecha que busca el norte */
    var br=Math.sin(t*2*Math.PI/3.4),slp=mood==="sleep"?1.8:1,bw=cls.contains("float")?1:.4;
    B.y+=W.idle*-.45*br*slp*bw;sway+=W.idle*4*Math.sin(t*2*Math.PI/2.8);
    /* reposo vivo: inhala estirándose un poco y exhala asentándose; además pasa el peso de un pie al otro
       despacio (cadera de lado, cuerpo que se ladea apenas y la rodilla libre que se afloja) */
    var inh=.5-.5*Math.cos(t*2*Math.PI/3.4);B.sy+=W.idle*(.012+.008*(slp-1))*(inh*2-1);B.y+=W.idle*-.7*inh*slp;
    var ws=Math.sin(t*2*Math.PI/5.6),wsk=ws*ws*ws;B.x+=W.idle*.9*wsk;B.r+=W.idle*1.3*wsk;
    lxL+=W.idle*.5*wsk;lxR+=W.idle*.5*wsk;st.kni=[W.idle*7*Math.max(0,-wsk),W.idle*7*Math.max(0,wsk)];
    /* caminar: cada pie se levanta por turnos desde la cadera; el cuerpo sube con la pierna recta y baja al apoyar */
    /* el ritmo de los pasos va con la velocidad real (wr.__wv: 0 a 1.3) para que los pies no se resbalen */
    var wv=wr.__wv==null?1:cl(wr.__wv,.25,1.3);st.wph+=dt*2*Math.PI/(.56/(.55+.45*wv));
    var ph=st.wph,s1=Math.sin(ph),c2=Math.cos(2*ph),amp=.65+.35*Math.min(1,wv);
    /* marcha vista de frente: Rumbo mira a quien lo ve, así que el pie que avanza SUBE hacia nosotros (se levanta,
       la caña se acorta por la perspectiva y la bota se ve un poco más grande) y baja plano; nada de patadas de lado.
       El peso pasa a la pierna de apoyo: la cadera y el cuerpo se corren y se ladean hacia ella. El cuerpo está más
       alto con la pierna de apoyo recta (pie del otro lado arriba) y cae y se aplasta justo cuando apoya el pie. */
    var cph=Math.cos(ph),swL=Math.max(0,cph),swR=Math.max(0,-cph);
    var eL=Math.pow(swL,1.25),eR=Math.pow(swR,1.25),ac=Math.abs(cph);
    lyL+=W.walk*-5.2*eL*amp;lyR+=W.walk*-5.2*eR*amp;
    lxL+=W.walk*.7*eL;lxR+=W.walk*-.7*eR;
    st.wf=[W.walk*eL*amp,W.walk*eR*amp];
    st.kn=[0,0,0,0];
    var land=Math.pow(Math.max(0,1-ac/.32),2);
    B.y+=W.walk*amp*(-3.2*Math.pow(ac,1.3)+1.4*land);B.sy+=W.walk*amp*(.03*Math.pow(ac,1.3)-.055*land);
    var wsh=Math.cos(ph-.35);B.x+=W.walk*amp*1.8*wsh;B.r+=W.walk*amp*3.4*wsh;
    aL+=W.walk*22*cph;aR+=W.walk*22*cph;
    st.back=null;
    if(W.cheer>.001){var hp=hop((t%.9)/.9);lift+=W.cheer*Math.min(0,hp.y);B.y+=W.cheer*Math.max(0,hp.y);B.sy+=W.cheer*(hp.sy-1);aL+=W.cheer*hp.up*112;aR-=W.cheer*hp.up*112}
    if(cls.contains("drive")){lift=Math.max(lift,-3);B.y=Math.min(B.y,2)}
    /* poses */
    B.r+=(g.handR?0:st.pose.wave*5*Math.sin(t*2*Math.PI/.6));lean+=st.pose.point*(g.handR?2:5)+(mood==="curious"?-7:0);
    /* coreografías */
    if(A){A.t+=dt;var p=Math.min(1,A.t/A.d),e;
     if(A.k==="jump"){var hj=hop(p);lift+=Math.min(0,hj.y);B.y+=Math.max(0,hj.y);B.sy+=hj.sy-1;aL+=hj.up*100;aR-=hj.up*100}
     else if(A.k==="yes"){var hy2=hop(cl(p/.85,0,1),11);lift+=Math.min(0,hy2.y);B.y+=Math.max(0,hy2.y);B.sy+=hy2.sy-1;aL+=hy2.up*120;aR-=hy2.up*120}
     else if(A.k==="cheer"){var q2=cl(p/.92,0,1),hc=hop((q2*2)%1,15);if(q2>=1)hc={y:0,sy:1,up:0};lift+=Math.min(0,hc.y);B.y+=Math.max(0,hc.y);B.sy+=hc.sy-1;e=env(A,.12,.35);aL+=e*135;aR-=e*135;B.r+=e*3*Math.sin(A.t*2*Math.PI/.45)}
     else if(A.k==="wave"){e=env(A,.22,.35);B.r+=e*6*Math.sin((A.t-.1)*2*Math.PI/.55);B.y+=-1.2*e*Math.abs(Math.sin((A.t-.1)*2*Math.PI/.55));look=[1.2,-.4]}
     else if(A.k==="oops"){var e1=ease(A.t/.32),e2=ease((A.t-.75)/.5);B.y+=1.8*e1*(1-e2);B.sy+=-.04*e1*(1-e2);B.r+=(-4*e1*(1-e2))+3*Math.sin(cl((A.t-.95)/.6,0,1)*Math.PI*2)*(1-ease((A.t-.95)/.6))*e2;aL+=-12*e1*(1-e2);aR+=12*e1*(1-e2);look=A.t<.9?[-.6,1.6]:null}
     else if(A.k==="adjust"){e=env(A,.32,.4);aL+=e*146;gogY=A.t>.45&&A.t<.95?-1.2*Math.sin((A.t-.45)/.5*Math.PI):0;look=[0,-1.8]}
     else if(A.k==="sway"){e=env(A,.4,.5);B.r+=3*Math.sin(A.t*2*Math.PI/1.2)*e}
     else if(A.k==="yawn"){e=env(A,.4,.6);B.sy+=.045*e;aL+=40*e;aR-=40*e}
     else if(A.k==="tilt")B.r+=p<.3?-9*Math.sin(p/.3*Math.PI/2):p<.65?-9+15*((p-.3)/.35):6*(1-(p-.65)/.35);
     else if(A.k==="shake")B.x+=2.6*Math.sin(p*Math.PI*8)*(1-p);
     else if(A.k==="tap"){/* zapateo: el pie de adelante golpea tres veces el piso siguiendo un ritmo */e=env(A,.2,.3);var tp=Math.pow(Math.max(0,Math.sin(A.t*2*Math.PI/.42)),1.5);st.kna=[0,46*tp*e,0,-22*tp*e];lyR+=-2.4*tp*e;legR+=-8*tp*e;B.r+=1.2*e+.8*tp*e;B.y+=.5*(1-tp)*e;look=[1.4,1.4]}
     else if(A.k==="bounce"){/* dos rebotes chiquitos en su lugar, con aplastado al caer */var hb=hop(cl(p*2,0,1.999)%1,11);lift+=Math.min(0,hb.y);B.y+=Math.max(0,hb.y);B.sy+=hb.sy-1;aL+=hb.up*30;aR-=hb.up*30}
     else if(A.k==="compass"){/* busca el norte: mira hacia arriba mientras la flecha da vueltas y se asienta */e=env(A,.25,.4);look=[.6,-2];B.r+=-2*e;B.y+=-.6*e}
     else if(A.k==="stretch"){/* se estira: manos arriba, cuerpo alto y delgado; luego se sacude */var es=env(A,.45,.55);B.sy+=.07*es;B.y+=-1.6*es;var sh2=A.t>1.6?Math.sin((A.t-1.6)*2*Math.PI/.2)*(1-cl((A.t-1.6)/.6,0,1)):0;B.r+=2.2*sh2;aL+=140*es;aR-=140*es}
     else if(A.k==="shuffle"){/* bailecito: pasitos de un pie al otro con la cadera de lado a lado */e=env(A,.25,.35);var sp3=A.t*2*Math.PI/.52;st.wf=[e*Math.pow(Math.max(0,Math.sin(sp3)),1.3)*.8,e*Math.pow(Math.max(0,-Math.sin(sp3)),1.3)*.8];lyL+=-4*st.wf[0];lyR+=-4*st.wf[1];B.x+=2.2*e*Math.sin(sp3+1.2);B.r+=4*e*Math.sin(sp3+1.2);B.y+=-1.2*e*Math.abs(Math.cos(sp3));aL+=40*e;aR-=40*e}
     else if(A.k==="turn"){/* da una vuelta completa en su lugar con un saltito; v136: con volumen si el dibujo tiene canto */st.turnA=2*Math.PI*ease(p);if(!g.rim)st.turn=Math.cos(st.turnA);var ht=hop(p,6);lift+=Math.min(0,ht.y);B.y+=Math.max(0,ht.y);B.sy+=ht.sy-1}
     else if(A.k==="peek"){/* se asoma de lado como buscando algo, se queda un momento y regresa */e=env(A,.35,.45);B.r+=-9*e;B.x+=-2.4*e;B.y+=-.8*e;look=[-2.2,-.3];lyR+=-1.4*e}
     else if(A.k==="nod"){/* asiente dos veces */e=env(A,.1,.2);st.nod=2.2*e*Math.max(0,Math.sin(A.t*2*Math.PI/.5));look=[0,.8]}
     else if(A.k==="look"){B.r+=(p>.22&&p<.58)?-6:p>.78?2*(1-p)/.22:0;look=p<.22?[0,0]:p<.58?[-2,-.4]:p<.85?[2,-.4]:[0,0]}
     if(p>=1)st.act=null}
    /* en el aire recoge las piernas: rodillas dobladas y pies colgando hacia atrás (en cualquier salto) */
    if(lift<-.8){var tk=cl(-lift/9,0,1),kq=st.kna||[0,0,0,0];st.kna=[kq[0]+34*tk,kq[1]+34*tk,kq[2]-20*tk,kq[3]-20*tk];lyL+=-1.2*tk;lyR+=-1.2*tk}
    B.sy=cl(B.sy,.9,1.1);
   }
   /* inclinación con resorte: al detenerse se pasa un poco y se asienta */
   if(TK&&!rm){B.r+=tk*(1.1*Math.sin(t*2.1)+.45*Math.sin(t*3.7+1));st.nod+=tk*.85*(st.mv?st.mv[1]:0);B.y+=-.25*tk*Math.sin(t*4.3)}
   B.r+=rm?0:spring(st.sp.lean,lean,dt,70,7,8);
   if(cls.contains("dangle")){B.y=cl((B.y+lift)*.3,-2.4,2);lift=0}/* v185: sentado: los brincos movían el dibujo entero (sofá, manos y tenis); ahora esos se quedan quietos y solo el cuerpo rebota poquito, sin despegarse del cojín */
   /* aplastar y estirar conservando el volumen */
   B.sx=1/B.sy;
   /* de lado (tres cuartos, mirando a la izquierda): el cuerpo se angosta, cara, gafas y gorro se corren al frente y la orejera de atrás se esconde */
   var sdT=cls.contains("side")?1:(+wr.getAttribute("data-side")||0);st.sd=(st.sd||0)+(sdT-(st.sd||0))*a;var SD=st.sd;B.sx*=1-.16*SD;
   /* v136: vuelta en 3D. La brújula es un disco con grosor: se angosta hasta su canto (nunca a cero, y el canto se asoma
      del lado que corresponde), la cara pintada se va con el disco y a media vuelta se ve la tapa de atrás; el gorro es
      un domo y se angosta menos, con las gafas corriéndose por su frente; manos y botas giran alrededor del cuerpo y la
      que queda atrás se esconde detrás de él. */
   var yw=wr&&wr.getAttribute("data-yaw"),TA=rm?(yw?+yw:null):st.turnA!=null?st.turnA:yw?+yw:null,tc=1,ts=0,bw=1;if(TA!=null&&g.rim){tc=Math.cos(TA);ts=Math.sin(TA);bw=.2+.8*Math.abs(tc);B.sx*=bw}st.tc=tc;st.ts=ts;st.bw=bw;
   if(g.rim){var rx=f(7*ts/bw+(cls.contains("dangle")?4*SD:0));/* sentado en ángulo: se asoma el canto de atrás */if(st.rimX!==rx){st.rimX=rx;T(g.rim,{x:+rx})}var fo=f(cl(tc*5,0,1));if(st.faceO!==fo){st.faceO=fo;if(g.face)g.face.style.opacity=fo;if(g.brows&&!st.browAuto)g.brows.style.opacity=fo;if(g.back)g.back.style.opacity=f(cl(-tc*5,0,1))}}
   /* brazos con resorte (pequeño rebote al llegar) */
   /* brazos (modelos con brazo): en reposo un poco abiertos y con el codo suelto; respiran con el cuerpo, cada uno a su ritmo */
   if(!g.handR||g.armL){var bp2=t*2*Math.PI/3.4;aL+=W.idle*(13+2.6*(.5-.5*Math.cos(bp2-.6)));aR-=W.idle*(11+2*(.5-.5*Math.cos(bp2-1.8)))}
   aL=rm?13:spring(st.sp.armL,aL,dt,170,14,150);aR=rm?-11:spring(st.sp.armR,aR,dt,170,14,150);
   /* velocidades del cuerpo para el escalonamiento: cara, luego gorro y gafas, al final orejeras y flecha */
   var yy=B.y+lift,vy=(yy-st.py)/(dt||.016);st.py=yy;st.vy+=(vy-st.vy)*.5;
   var vx=(B.x-st.px)/(dt||.016);st.px=B.x;st.vx+=(vx-st.vx)*.5;var vr=(B.r-st.pr)/(dt||.016);st.pr=B.r;st.vr+=(vr-st.vr)*.5;
   var fy=spring(st.sp.face,cl(st.vy*.012,-.8,.8),dt,190,17,.9),fx=spring(st.sp.faceX,cl(-st.vx*.012-st.vr*.01,-.8,.8),dt,190,17,.9);
   var hy=spring(st.sp.hat,cl(st.vy*.045,-2,2),dt,120,11,2),hatr=spring(st.sp.hatR,cl(-st.vr*.05,-6,6),dt,110,9,6);
   var gy=spring(st.sp.gog,cl(st.vy*.03,-1.2,1.2)+gogY,dt,95,9,1.6);
   var ar=spring(st.sp.arrow,sway+B.r*.8+cl(-st.vy*.22-st.vx*.15,-14,14)+(mood==="sad"?-10:0),dt,70,6,18);
   var fl=spring(st.sp.flapL,cl(st.vy*.45+st.vr*.3,-22,22),dt,55,5,22),fr=spring(st.sp.flapR,cl(-st.vy*.45+st.vr*.3,-22,22),dt,55,5,22);
   if(rm){ar=0;fl=0;fr=0;gy=0;hy=0;hatr=0;fx=0;fy=0}
   var flip=cls.contains("left")?-1:1;
   /* el salto mueve todo el personaje; la sombra se queda en el suelo y se encoge */
   var tsx=rm?1:st.turn;if(Math.abs(tsx)<.06)tsx=tsx<0?-.06:.06;T(g.root,{sx:flip*tsx,y:lift});
   var hgt=Math.max(0,-lift);T(g.shadow,{y:-lift,sx:1-hgt/36,sy:1-hgt/36});
   if(!rm&&W.idle>.9&&!A&&!cls.contains("drive")){st.toeIn=(st.toeIn==null?rnd(4,9):st.toeIn)-dt;if(st.toeIn<=0){st.toeIn=rnd(6,12);st.toeT=0;st.toeS=Math.random()<.5?0:1;st.toeN=Math.random()<.4?2:1}}
   var toe=[0,0];if(st.toeT!=null&&st.toeT>=0){st.toeT+=dt;var tq=st.toeT/(.36*st.toeN);if(tq>=1)st.toeT=-1;else toe[st.toeS]=-16*Math.abs(Math.sin(tq*Math.PI*st.toeN))}
   var KN=(st.kn||[0,0,0,0]).slice();KN[2]+=toe[0];KN[3]+=toe[1];if(st.kni){KN[0]+=st.kni[0];KN[1]+=st.kni[1];KN[2]-=st.kni[0]*.6;KN[3]-=st.kni[1]*.6}if(st.kna)for(var kq=0;kq<4;kq++)KN[kq]+=st.kna[kq];if(rm)KN=[0,0,0,0];
   /* sentado (manejando): muslos hacia adelante (se ven cortos) y rodillas dobladas */
   if(cls.contains("drive")){legL=0;legR=0;lxL=lxR=0;lyL=lyR=-5;KN=[-6,6,0,0]}
   /* pie que sube hacia nosotros: la caña se acorta (la rodilla viene al frente) y la bota crece un poco */
   var WF=rm||!st.wf?[0,0]:st.wf;if(cls.contains("drive"))WF=[0,0];
   T(g.kneeL,{r:spring(st.sp.knL,KN[0],dt,260,16,80),y:-2.6*WF[0]});T(g.kneeR,{r:-spring(st.sp.knR,KN[1],dt,260,16,80),y:-2.6*WF[1]});T(g.ftL,{r:KN[2],sx:1+.13*WF[0],sy:1+.1*WF[0]});T(g.ftR,{r:-KN[3],sx:1+.13*WF[1],sy:1+.1*WF[1]});
   if(st.tc!==1){lxL+=11.4*(1-st.tc);lxR-=11.4*(1-st.tc)}T(g.body,B);T(g.legL,{x:lxL,r:legL,y:lyL+Math.max(0,B.y*.15),sx:ksL,sy:ksL});T(g.legR,{x:lxR,r:legR,y:lyR+Math.max(0,B.y*.15),sx:ksR,sy:ksR});
   /* el pie que avanza va detrás del apoyado: se cambia el orden de las piernas solo cuando hace falta */
   if(st.back!==st.lastBack&&g.legL&&g.legR&&g.legL.parentNode===g.legR.parentNode){var P=g.legL.parentNode;if(st.back==="L"&&g.legL.nextSibling!==g.legR&&g.legL.compareDocumentPosition(g.legR)&Node.DOCUMENT_POSITION_PRECEDING)P.insertBefore(g.legL,g.legR);else if(st.back==="R"&&g.legR.compareDocumentPosition(g.legL)&Node.DOCUMENT_POSITION_PRECEDING)P.insertBefore(g.legR,g.legL);st.lastBack=st.back}
   T(g.armL,{r:aL});T(g.armR,{r:aR});
   /* manitas flotantes: posición y giro con resorte (pequeño rebote); siguen al cuerpo con un leve retraso */
   if(g.handR){var hl={x:0,y:0,r:0},hr={x:0,y:0,r:0},fl2=Math.sin(t*2*Math.PI/2.4),fl3=Math.sin(t*2*Math.PI/2.4+1.7);
    /* reposo: las manos respiran con el cuerpo (mismo ciclo de 3.4 s), cada una con su retraso y su amplitud, nunca iguales */
    var bph=t*2*Math.PI/3.4,bL=.5-.5*Math.cos(bph-.7),bR=.5-.5*Math.cos(bph-1.9);
    hl.y+=W.idle*(1.5*bL-.5);hr.y+=W.idle*(1.1*bR-.4);hl.r+=W.idle*3.5*Math.sin(bph-.7);hr.r+=W.idle*(-2.6*Math.sin(bph-1.9)+1.2*Math.sin(t*2*Math.PI/7.3));
    hl.x+=W.idle*.45*Math.sin(t*2*Math.PI/6.1);hr.x+=W.idle*.35*Math.sin(t*2*Math.PI/5.3+1);
    /* al caminar, cada mano va al revés de su pierna y describe un arco: sube en los extremos del vaivén */
    var fL=st.wf?st.wf[0]:0,fR=st.wf?st.wf[1]:0;hl.y+=W.walk*-1*amp-3.4*fR;hr.y+=W.walk*-1*amp-3.4*fL;hl.x+=1.6*fR-.6*fL;hr.x+=-1.6*fL+.6*fR;
    var up=W.cheer;if(A&&(A.k==="cheer"||A.k==="yes"||A.k==="jump"))up=Math.max(up,env(A,.15,.3));
    hl.x+=up*4;hl.y+=up*-22;hr.x-=up*4;hr.y+=up*-22;hl.r+=up*(-18+12*Math.sin(t*2*Math.PI/.5));hr.r+=up*(18-12*Math.sin(t*2*Math.PI/.5));
    var wv=st.pose.wave;if(A&&A.k==="wave")wv=Math.max(wv,env(A,.22,.35));
    hr.x+=wv*-1.5;hr.y+=wv*-15;hr.r+=wv*(10+24*Math.sin(t*2*Math.PI/.5));
    var pt=st.pose.point;hr.x+=pt*3;hr.y+=pt*-7;hr.r+=pt*-80;
    if(A&&A.k==="oops"){var eo=env(A,.3,.5);hl.x+=eo*3;hr.x-=eo*3;hl.y+=eo*2;hr.y+=eo*2}
    if(A&&A.k==="adjust"){var ea2=env(A,.32,.4);hl.x+=ea2*24;hl.y+=ea2*-27;hl.r+=ea2*20}
    if(A&&A.k==="yawn"){var ey2=env(A,.4,.6);hl.x+=ey2*16;hl.y+=ey2*-6}
    /* v137: estirarse = las dos manos juntas arriba de la cabeza, en puño, y luego se sacude (antes subían abiertas a los
       lados, como «me rindo») */
    var stz=A&&A.k==="stretch"?env(A,.45,.55):0;if(stz>0){hl.x+=stz*22;hl.y+=stz*-50;hr.x-=stz*23;hr.y+=stz*-40;hl.r+=stz*14;hr.r-=stz*14}
    /* manos con articulaciones: pose de cada mano (las dos nunca iguales) y su lugar */
    var PL="relajada",PR="relajada";
    if(st.hk){if(up>.5)PL=PR="celebrando";if(A&&A.k==="yes"){PL="celebrando";PR="pulgar"}if(wv>.3)PR="saludo";if(pt>.3)PR="señalar";if(mood==="think")PL="pensando";if(mood==="scared")PL=PR="mejillas";if(A&&A.k==="oops")PL=PR="sosteniendo";if(stz>.3)PL=PR="puño";
     /* explicando: la derecha abierta, palma hacia arriba y un poco hacia ti */
     if(PR==="relajada"&&(mood==="talk"||(TK&&TK.n>34))&&!cls.contains("drive"))PR="explica";
     var xl=wr.getAttribute("data-pose-l")||svg.getAttribute("data-pose-l"),xr=wr.getAttribute("data-pose-r");if(xl)PL=xl;if(xr)PR=xr;st.PL=PL;st.PR=PR;svg.__PL=PL;svg.__PR=PR;if(svg.__rqH){var okA=!A||/^(nod|sway|compass|tilt|look|peek|bounce|turn|tap)$/.test(A.k);svg.__rqH(PL==="relajada"&&(okA||A.k==="wave")&&up<.05,PR==="relajada"&&okA&&up<.05&&wv<.02&&pt<.02)}
     if(PL==="aplaudiendo"||PR==="aplaudiendo"){var cl3=Math.abs(Math.sin(t*2*Math.PI/.7));hl.x+=29-cl3*2.4;hl.y+=7;hl.r+=70;hr.x-=31-cl3*2.4;hr.y+=17;hr.r-=70}
     if(PL==="pensando"){hl.x+=29;hl.y+=6;hl.r-=24}
     /* explicando: la mano a media altura, junto al cuerpo, con los dedos hacia afuera (no junto a la cabeza) */
     if(PR==="explica"){hr.x+=1;hr.y+=15;hr.r+=58}
     /* susto: las dos manos a los cachetes */
     if(PL==="mejillas"){hl.x+=23;hl.y+=-1;hl.r-=150}if(PR==="mejillas"){hr.x-=22;hr.y+=6;hr.r+=150}
     if(pt>.3)hr.r+=pt*160;
     /* en reposo las manos cuelgan: dedos hacia abajo, inclinadas hacia el cuerpo; al caminar se balancean como péndulo */
     var hgL=PL==="relajada"?1:0,hgR=PR==="relajada"?1:0,sw=12*((st.wf?st.wf[1]:0)-(st.wf?st.wf[0]:0));
     /* reposo relajado: manos junto a la cadera, dedos sueltos hacia el muslo y un poco asimétricas (no cuelgan rectas) */var HP0=[154,2,8,163,10.5,-7];hl.r+=hgL*(HP0[0]+sw);hl.y+=hgL*HP0[1];hl.x+=hgL*HP0[2];hr.r-=hgR*(HP0[3]-sw);hr.y+=hgR*HP0[4];hr.x+=hgR*HP0[5];
     var QL=HPOSE[PL]||{},QR=HPOSE[PR]||{},hvw=wr.getAttribute("data-hview"),vf=function(Q){return hvw==="dorso"?-1:hvw==="palma"?1:(Q.v||1)};hl.r-=(QL.r||0)*vf(QL);hr.r+=(QR.r||0)*vf(QR)}
    /* v136: al explicar algo largo, la mano derecha sube abierta a la altura del pecho, se queda ahí mientras habla (solo
       marca las sílabas fuertes, abajo) y baja al terminar. Antes se mecía con senos todo el rato y la otra mano también:
       se veía como si las manos se movieran sin razón. */
    var tgT=(mood==="talk"||(TK&&TK.n>34))&&!cls.contains("drive")&&!rm?1:0;st.tg3=(st.tg3||0)+(tgT-(st.tg3||0))*(1-Math.exp(-dt/(tgT?.16:.28)));var tg3=st.tg3;
    if(tg3>.01){hr.x+=-2.4*tg3;hr.y+=-8.5*tg3;hr.r+=-26*tg3}
    if(cls.contains("drive")&&!rm){var stg=spring(st.sp.steer,(cls.contains("fast")?20:12)*Math.sin(t*2*Math.PI/1.9)+4*Math.sin(t*2*Math.PI/.73),dt,90,9,40),ra=stg*Math.PI/180,WX=50,WY=77,WR=9.4;
     /* agarre: izquierda a las 9 y derecha a las 3 del volante, giradas con él; puños hacia adentro */
     var gl=[WX-WR*Math.cos(ra),WY-WR*Math.sin(ra)],gr=[WX+WR*Math.cos(ra),WY+WR*Math.sin(ra)];
     /* manejando puede soltar el volante: la derecha para saludar o señalar, las dos para festejar */
     var oR=cl(Math.max(wv,pt,up),0,1),oL=cl(up,0,1),wl={x:gl[0]-15,y:gl[1]-70+4,r:70+stg},wr2={x:gr[0]-86,y:gr[1]-60+4,r:-70+stg};
     hl={x:wl.x+(hl.x-wl.x)*oL,y:wl.y+(hl.y-wl.y)*oL,r:wl.r+(hl.r-wl.r)*oL};hr={x:wr2.x+(hr.x-wr2.x)*oR,y:wr2.y+(hr.y-wr2.y)*oR,r:wr2.r+(hr.r-wr2.r)*oR};B.r+=stg*.35*(1-oR*.6);
     st.g.wheel=st.g.wheel||svg.querySelector(".rk-wheel");if(st.g.wheel)st.g.wheel.setAttribute("transform","rotate("+f(stg)+" "+WX+" "+WY+")")}
    /* inercia: cuando el cuerpo sube o baja de golpe, las manos se quedan un instante atrás y luego lo alcanzan */
    if(!rm){var dvy=cl(-st.vy*.028,-3.2,3.2),dvx=cl(-st.vx*.03,-2.4,2.4);hl.y+=dvy;hr.y+=dvy*.85;hl.x+=dvx;hr.x+=dvx;hl.r+=dvx*3;hr.r+=dvx*3}
    /* al hablar, la mano marca las sílabas fuertes (sube con cada vocal abierta) */
    if(TK&&!rm&&!cls.contains("drive")){var bt=Math.max(0,tko-.55)*tk;hr.y+=-4.5*bt;hr.r+=-9*bt;hl.y+=-1.6*bt}
    /* v186: desde fuera se le puede pedir que ponga una mano en un punto del dibujo (0–100) con RUMBO.reach: la mano va
       con su resorte de siempre, así que llega con inercia y sigue el rebote del cuerpo (lo usa el premio para cargar estrellas) */
    var RC=svg.__reach||{},kq=rm?1:1-Math.exp(-dt/.09);st.rwl=(st.rwl||0)+((RC.l?1:0)-(st.rwl||0))*kq;st.rwr=(st.rwr||0)+((RC.r?1:0)-(st.rwr||0))*kq;if(RC.l)st.rtl=RC.l;if(RC.r)st.rtr=RC.r;
    if(st.rwl>.002&&st.rtl){var bL=st.hbL||(st.hbL=[+g.handL.getAttribute("data-px")||16,+g.handL.getAttribute("data-py")||70]);hl.x+=(st.rtl[0]-bL[0]-hl.x)*st.rwl;hl.y+=(st.rtl[1]-bL[1]-hl.y)*st.rwl;hl.r+=((st.rtl[2]||0)-hl.r)*st.rwl}
    if(st.rwr>.002&&st.rtr){var bR=st.hbR||(st.hbR=[+g.handR.getAttribute("data-px")||85,+g.handR.getAttribute("data-py")||58]);hr.x+=(st.rtr[0]-bR[0]-hr.x)*st.rwr;hr.y+=(st.rtr[1]-bR[1]-hr.y)*st.rwr;hr.r+=((st.rtr[2]||0)-hr.r)*st.rwr}
    var by=B.y+lift;hl.y+=by;hr.y+=by;
    var sx2=rm?0:1,HK=150,HC=12;
    var dHL=34*(1-st.tc),dHR=-35*(1-st.tc);
    T(g.handL,{x:spring(st.sp.hLx,hl.x,dt,HK,HC,40)*sx2+dHL,y:spring(st.sp.hLy,hl.y,dt,HK,HC,40)*sx2,r:spring(st.sp.hLr,hl.r,dt,120,11,260)*sx2});
    T(g.handR,{x:spring(st.sp.hRx,hr.x,dt,HK,HC,40)*sx2+dHR,y:spring(st.sp.hRy,hr.y,dt,HK,HC,40)*sx2,r:spring(st.sp.hRr,hr.r,dt,120,11,260)*sx2});
    /* la mano que queda detrás del cuerpo durante la vuelta se esconde (está tapada por él) */
    var hb=24.4*st.bw+4,oL=-st.ts>=0?1:cl((Math.abs(34*st.tc)-hb)/8,0,1),oR=st.ts>=0?1:cl((Math.abs(35*st.tc)-hb)/8,0,1),ho=f(oL)+"|"+f(oR);
    if(st.hO!==ho){st.hO=ho;g.handL.style.opacity=oL<1?f(oL):"";g.handR.style.opacity=oR<1?f(oR):""}}

   /* ---------- dedos: cada uno con su resorte (rigidez distinta, así se doblan uno tras otro con rebote) ---------- */
   if(st.hk&&!rm){var HP=HPOSE,ts=["relajada","relajada"];
    /* Rumbo chico (mapa, tarjetas): los dedos miden un par de pixeles, no se animan (ahorra ~16 escrituras por cuadro) */
    if(!st.wpxT||t-st.wpxT>1){st.wpxT=t;st.wpx=svg.getBoundingClientRect().width}
    var small=st.wpx>0&&st.wpx<110;if(small&&st.hkOk){}else{st.hkOk=small;
    st.hk.forEach(function(h,i){var nm=i?st.PR:st.PL,Q=HP[nm]||HP.relajada,vw=wr.getAttribute("data-hview");
     var view=vw==="dorso"?-1:vw==="palma"?1:Q.v;
     /* micro movimientos: de vez en cuando un dedo se dobla un poco y se estira */
     h.mt-=dt;if(h.mt<=0){h.mi=Math.floor(Math.random()*4);h.mn=rnd(.25,.6);h.mt=rnd(2,4)}var mic=h.mn>0?(h.mn-=dt,.07*Math.sin(Math.PI*Math.max(0,h.mn)/.6)):0;
     var dif=i?.02:0,sp2=Q.s*(i?.93:1);
     /* velocidad de la muñeca: los dedos se quedan atrás al cambiar de dirección */
     var rr=i?st.sp.hRr.x:st.sp.hLr.x,wvv=(rr-h.pr)/(dt||.016);h.pr=rr;var lg=spring(h.lag,cl(-wvv*.045,-26,26),dt,120,9,26);
     /* v137: la mano se voltea rápido (≈ 0.12 s) y nunca se aplana: al cruzar el canto salta de un lado al otro
        (antes pasaba despacio por cero y se veía como una rayita) */
     var hvs=dt/.035;h.hv.x+=cl(view-h.hv.x,-hvs,hvs);var hv=h.hv.x;setA(h.flip,"transform","scale("+f((hv<0?-1:1)*Math.max(.42,Math.abs(hv)))+" 1)",h.last,"fl");
     setA(h.st,"opacity",f(cl(-hv*2,0,1)),h.last,"st");setA(h.cr,"opacity",f(cl(hv*2,0,1)),h.last,"cr");
     var K=[290,260,235,210];
     /* palma viva: la muñeca se queda atrás cuando el brazo cambia de dirección (y luego se pasa tantito), respira un poco,
        y se ahueca o se estira según la pose; los dedos la siguen */
     var pw=spring(h.pw,(Q.w||0)+lg*.55+1.8*Math.sin(t*1.6+i*2.1),dt,150,11,45),pc=spring(h.pc,cupOf(Q)+.05*Math.sin(t*1.1+i),dt,170,12,1.2);
     if(h.pg){var tf=palmTf(pw,pc);if(h.pg.__tf!==tf){h.pg.__tf=tf;h.pg.setAttribute("transform",tf)}}
     h.f.forEach(function(fi,k){var tgt=cl(Q.c[k]+(k?dif:0)+(h.mi===k?mic:0)+.03*Math.sin(t*(1.25+.41*k)+i*1.7+k*2),0,1),c=spring(h.c[k],tgt,dt,K[k],14,1.15);
      var sg=k===3?-1:1,base=k===0?spring(h.ta,Q.t+(i?6:0),dt,200,15,180):fi.a0*sp2;
      var q=function(v,n){return Math.round(v*n)/n};
      T(fi.p,{r:q(base+c*sg*(k?6:30)+lg*(.3+.22*k)-pc*[0,4,0,-4][k],2),y:k?q(c*fi.l*.45,20):0,sy:k?q(1-c*.3,50):1});T(fi.d,{r:q(lg*(.45+.28*k)+(k?c*[0,6,0,-6][k]:c*40),2),sy:k?q(Math.max(.08,1-c*.92),50):1})})})}
   }
   /* la flecha gira de alegría en el acierto y la celebración */
   var spin=0;if(A&&(A.k==="yes"||A.k==="cheer")&&!rm){var sp2=cl(A.t/(A.d*.7),0,1);spin=360*(1-Math.pow(1-sp2,3))}
   /* brújula: dos vueltas que frenan, se pasa un poco del norte y regresa */
   if(A&&A.k==="compass"&&!rm){var cp=cl((A.t-.2)/1.3,0,1);spin=720*(1-Math.pow(1-cp,3))+14*Math.sin(cl((A.t-1.2)/.55,0,1)*Math.PI*2)*(1-cl((A.t-1.2)/.55,0,1))}
   var nd=rm?0:st.nod;var pp=g.face&&g.face.hasAttribute("data-py")?st.pop:0;T(g.face,{x:fx-6*SD,y:fy+nd-pp*6,sx:(1-.2*SD)*(1-pp*.55),sy:1+pp});T(g.brows,{x:fx-6*SD,y:fy+nd,sx:1-.2*SD});
   var hw=.8+.2*Math.abs(st.tc),hsx=st.tc===1?1:hw/st.bw;/* sentado en ángulo: hN = gorro dibujado ya de tres cuartos; hS = traje, cuyo gorro se corre hacia atrás para tapar el canto */var dgl=cls.contains("dangle"),hN=dgl&&svg.hasAttribute("data-h34"),hS=dgl&&!hN,SH=hN?0:SD;T(g.hat,{x:hS?1.6*SD:-2.2*SH,y:hy,r:hatr+(hN?0:st.asH),sx:hsx*(hS?1:1-.13*SH)});if(g.hatb)T(g.hatb,{x:(g.rim?-.4:-2.2)*SD,y:hy,r:hatr+st.asH,sx:g.rim?hsx*(1-.1*SD):1});T(g.arrow,{r:ar+st.asA+spin+(+wr.getAttribute("data-spin")||0)});/* orejeras: a los lados del domo, giran con él (la de atrás queda tapada por el gorro) */var fdx=st.tc===1?0:(1-st.tc)/hw;T(g.flapL,{x:-1.5*SH+20*fdx,r:hN?fl*.4:fl});T(g.flapR,{x:-21*fdx,r:fr+(hN?0:st.asF),sx:dgl?1:1-.9*SD});if(g.rim&&g.flapL&&g.flapR){var hh=24*hw-2,fL=(-st.ts>=0?1:cl((Math.abs(20*st.tc)-hh)/5,0,1))*(hS?1-cl(SD*1.6,0,1):1),fR=(st.ts>=0?1:cl((Math.abs(21*st.tc)-hh)/5,0,1))*(dgl?1:1-cl(SD*1.6,0,1)),fk=f(fL)+"|"+f(fR);if(st.fO!==fk){st.fO=fk;g.flapL.style.opacity=fL<1?f(fL):"";g.flapR.style.opacity=fR<1?f(fR):""}}T(g.gog,{x:-5*SH-(st.tc===1?0:17*st.ts/hw),y:gy,sx:(1-.22*SH)*(st.tc===1?1:Math.max(.05,Math.abs(st.tc)))});if(g.rim){var go2=f(cl(st.tc*5,0,1));if(st.gogO!==go2){st.gogO=go2;g.gog.style.opacity=go2<1?go2:""}}
   /* ---------- parpadeo: baja rápido (40 %) y sube más lento (60 %); a veces doble ---------- */
   if(cls.contains("blink")||cls.contains("a-blink")){cls.remove("blink");cls.remove("a-blink");blink(st)}
   var bl=0;if(mood!=="sleep"&&!rm){st.blinkIn-=dt;if(st.blinkIn<=0)blink(st);
    if(st.blinkT>=0){st.blinkT+=dt;var bp=st.blinkT/st.blinkD;bl=bp<.4?1-Math.pow(1-bp/.4,2):bp<1?1-ease((bp-.4)/.6):0;
     if(bp>=1){if(st.twice){st.twice=false;st.blinkT=-1;st.blinkIn=.08}else{st.blinkT=-1;st.blinkIn=rnd(2,6)}}}}
   /* ---------- mirada ---------- */
   var tg=null;
   if(cls.contains("g-l"))tg=[-2.2,.2];else if(cls.contains("g-r"))tg=[2.2,.2];else if(cls.contains("g-u"))tg=[.8,-1.8];
   else if(look)tg=look;
   else if(st.czLook)tg=st.czLook;
   else if(now-PTR.t<2500){if(!st.rc||t-st.rcT>.3){st.rc=svg.getBoundingClientRect();st.rcT=t}var rc=st.rc;if(rc.width){var dx=PTR.x-(rc.left+rc.width/2),dy=PTR.y-(rc.top+rc.height*.56);tg=[2.1*cl(dx/180,-1,1)*flip,1.8*cl(dy/180,-1,1)]}}
   if(!tg){var lsel=wr.getAttribute("data-look");if(lsel){if(!st.lk||t-st.lkT>.5){var le=document.querySelector(lsel);st.lk=le?le.getBoundingClientRect():null;st.lkT=t;st.rc=svg.getBoundingClientRect()}if(st.lk&&st.rc){var dx2=st.lk.left+st.lk.width/2-(st.rc.left+st.rc.width/2),dy2=st.lk.top+st.lk.height/2-(st.rc.top+st.rc.height*.56);tg=[2.1*cl(dx2/180,-1,1)*flip,1.8*cl(dy2/180,-1,1)]}}}
   if(!tg&&cls.contains("side"))tg=[-2.2,.2];
   if(!tg)tg=loop==="walk"?[.8,.2]:cls.contains("p-point")?[2.2,0]:GZ[mood]||null;
   if(!tg){st.gzIn-=dt;if(st.gzIn<=0){st.gzT=[[-1.9,0],[1.9,0],[.9,-1.2],[-.9,.8],[0,0]][Math.floor(Math.random()*5)];st.gzHold=rnd(.7,1.5);st.gzIn=rnd(2.5,6)}if(st.gzHold>0){st.gzHold-=dt;if(st.gzHold<=0)st.gzT=[0,0]}tg=st.gzT}
   /* micro movimientos al sostener la mirada */
   st.micIn-=dt;if(st.micIn<=0){st.mic=[rnd(-.28,.28),rnd(-.22,.22)];st.micIn=rnd(.35,.9)}
   var tx=tg[0]+st.mic[0]+(rm?0:cl(st.vr*.035,-1.2,1.2)),ty=tg[1]+st.mic[1]+(rm?0:cl(st.vy*.01,-.6,.6));
   /* sacádico: si el punto cambia mucho, a veces parpadea antes */
   if(Math.hypot(tg[0]-(st.lt||[0,0])[0],tg[1]-(st.lt||[0,0])[1])>1.4&&Math.random()<.45)blink(st);st.lt=tg;
   var ga=rm?1:1-Math.exp(-dt/.028);st.gz[0]+=(tx-st.gz[0])*ga;st.gz[1]+=(ty-st.gz[1])*ga;
   /* ---------- párpados, pupilas y cejas ---------- */
   var ea=rm?1:1-Math.exp(-dt/.055),tgE=st.isR&&EPR[mood]?EPR[mood]:st.idleEye&&(mood==="idle"||mood==="talk"||(mood==="happy"&&st.idleEye==="joy"))?EP[st.idleEye]:EP[mood],tgB=BRW[mood]||BRW.idle;
   st.eyes.forEach(function(ey,i){var c=ey.cur,T0=tgE[i];for(var k in c)c[k]+=(T0[k]-c[k])*ea;
    var cx=ey.cx,cy=ey.cy,rx=ey.rx,ry=ey.ry,closed=c.u+c.l>.95,b=closed?0:bl;
    var l=c.l+(Math.max(c.l,.4)-c.l)*b,u=c.u+((1-l)-c.u)*b,bb=c.b+(1.4-c.b)*b,cc=c.c+(-1.4-c.c)*b;
    var side=i===0?-1:1,x0=cx-rx-1.2,x1=cx+rx+1.2,yu=cy-ry+u*2*ry,yo=yu+c.t,yi=yu-c.t*.25;
    var yuL=side<0?yo:yi,yuR=side<0?yi:yo,qu=2*(yu+bb)-(yuL+yuR)/2;
    var yl=cy+ry-l*2*ry,ql=2*(yl-cc)-yl;
    var up="M"+f(x0)+" "+f(cy-ry-1.5)+"H"+f(x1)+"V"+f(yuR)+"Q"+f(cx)+" "+f(qu)+" "+f(x0)+" "+f(yuL)+"Z";
    var la0=cx-rx-.3,la1=cx+rx+.3,lash="M"+f(la0)+" "+f(yuL)+"Q"+f(cx)+" "+f(qu)+" "+f(la1)+" "+f(yuR);
    var lo="M"+f(x0)+" "+f(cy+ry+1.5)+"H"+f(x1)+"V"+f(yl)+"Q"+f(cx)+" "+f(ql)+" "+f(x0)+" "+f(yl)+"Z";
    var lol="M"+f(la0)+" "+f(yl)+"Q"+f(cx)+" "+f(ql)+" "+f(la1)+" "+f(yl);
    var shut=cl((u+l-.7)/.3,0,1);
    setA(ey.up,"d",up,ey.last,"u");setA(ey.lash,"d",lash,ey.last,"a");setA(ey.lo,"d",lo,ey.last,"o");setA(ey.lol,"d",lol,ey.last,"ol");
    setA(ey.lash,"stroke-opacity",f(shut),ey.last,"aw");
    var ssx=c.s*(1+.04*bl),ssy=c.s*(1-.1*bl);
    /* la mirada mueve el ojo entero (con sus párpados) sobre la cara */
    setA(ey.sq,"transform","translate("+f((st.eyefix?0:st.gz[0]*.7)+cx)+" "+f((st.eyefix?0:st.gz[1]*.7)+cy)+") scale("+f(ssx)+" "+f(ssy)+") translate("+(-cx)+" "+(-cy)+")",ey.last,"s");
    setA(ey.pup,"transform","translate(0 "+f(.5*bl)+")",ey.last,"p");
    if(ey.iris)setA(ey.iris,"transform","translate("+f(st.gz[0]*(st.eyefix?.75:.7))+" "+f(st.gz[1]*(st.eyefix?.75:.7))+")",ey.last,"i")});
   /* cejas casi invisibles en reposo: aparecen solo en expresiones fuertes */
   if(st.browAuto&&g.brows){var bo=/^(wow|sad|sadhope|curious|think|no)$/.test(mood)?1:0;st.browO=st.browO<0?bo:st.browO+(bo-st.browO)*ea;var bv=f(st.browO);if(bv!==st.browL){g.brows.style.opacity=bv;st.browL=bv}}

   /* ---------- cara de la referencia (modelo T): piezas de cara-rumbo.svg ---------- */
   if(st.fp){var FP=st.fp,ED={sx:1,sy:1,op:1,up:0,dn:0,dx:0,dy:0,sq:0,la:0,lr:0,lt:0},Em=function(o){var r={};for(var q in ED)r[q]=o&&o[q]!=null?o[q]:ED[q];return r};
    /* ===== expresiones (hojas de referencia): ojos, párpados [cuánto baja, giro, sombra], cejas [altura, giro, curva], boca y detalles ===== */
    var X=FX[mood]||FX.idle,ex=function(k,i){var v=X[k]||FX.idle[k];return v&&v.length===2&&typeof v[0]==="object"?v[i]:v};
    var gx=st.gz[0]*3,gy=st.gz[1]*3,EB=.86,EDY=5;
    [FP.eL,FP.eR].forEach(function(E2,i){if(!E2)return;var c=E2.c,T0=Em(ex("e",i)),Ld=ex("l",i)||[0,0,0];T0.la=Ld[0];T0.lr=Ld[1];T0.lt=Ld[2]||0;for(var q in c)c[q]+=(T0[q]-c[q])*ea;
     var shut=c.op>.5?bl*(1-c.la*1.6>0?1:0):0,px=E2.cx,py=73;
     setA(E2.o,"transform","translate("+f(gx+c.dx)+" "+f(gy+c.dy+EDY)+") translate("+px+" "+py+") scale("+f(EB*c.sx*(1+.03*(st.mo||0)))+" "+f(Math.max(.04,EB*c.sy*(1-.1*(st.mo||0))*(1-.92*shut)))+") translate("+(-px)+" "+(-py)+")",E2.last,"o");
     setA(E2.o,"opacity",f(c.op*(shut>.85?0:1)),E2.last,"oo");
     /* párpado: línea a la altura del ojo con su ancho real en ese punto (el ojo es un óvalo de 42 × 90) */
     if(E2.lid){var Ly=28+c.la*90,hw=21*Math.sqrt(Math.max(0,1-Math.pow((Ly-73)/45,2)))+1.5;
      setA(E2.lid,"opacity",f(Math.min(1,c.la*9)*c.op),E2.last,"lo");
      setA(E2.lid,"transform","translate("+px+" "+f(Ly)+") rotate("+f(c.lr)+")",E2.last,"lt");
      setA(E2.lidl,"d","M"+f(-hw)+" 0H"+f(hw),E2.last,"ld");setA(E2.lidt,"opacity",f(c.lt*.7),E2.last,"ltt");if(c.lt>.01)setA(E2.lidt,"d","M"+f(-hw*.8)+" -12Q0 -18 "+f(hw*.8)+" -12",E2.last,"ltd")}
     var tr="translate("+f(gx*.5)+" "+f(gy*.5+EDY)+") translate("+px+" 73) scale("+EB+") translate("+(-px)+" -73)";setA(E2.up,"transform",tr,E2.last,"ut");setA(E2.dn,"transform",tr,E2.last,"dt");setA(E2.ln,"transform",tr,E2.last,"lt2");
     if(E2.sq){setA(E2.sq,"transform",tr,E2.last,"qt");setA(E2.sq,"opacity",f(c.sq),E2.last,"qo")}
     setA(E2.up,"opacity",f(c.up),E2.last,"u");setA(E2.dn,"opacity",f(c.dn),E2.last,"d");setA(E2.ln,"opacity",f(c.op*(shut>.5?(shut-.5)*2:0)),E2.last,"l")});
    /* ===== LA boca =====
       [w medio ancho, c comisuras (+ sonrisa, − enojo), o apertura 0–1, sk de lado (+ sube la derecha), wv ondas, tg lengua de fuera] */
    if(FP.M1){var MB=X.mo||FX.idle.mo,Mt={w:MB[0]*1.42,c:MB[1],o:MB[2]||0,sk:MB[3]||0,wv:MB[4]||0,tg:MB[5]||0,th:0},speak=talking||grin;if(st.grC&&!speak){Mt.o=0;Mt.c=Math.max(Mt.c,.95);Mt.tg=0}
     if(speak){var to=0,tw=1,vk="D";
      if(wr.__vis){tw=wr.__vis[0];to=wr.__vis[1]}
      else if(TK){var sg3=TK.s[TK.i];vk=tk<.25||!sg3?"M":sg3.v||"D";to=tko*tk;tw=tkw;if(vk==="D"&&to<.1)vk="M"}
      else if(grin){to=mood==="joy"?.62+.06*Math.sin(t*9):.42+.05*Math.sin(t*2.1);tw=1.04}
      else{st.syT=(st.syT||0)-dt;if(st.syT<=0){var cz=Math.random()<.22;st.sy=[.82+Math.random()*.36,cz?0:.25+Math.random()*.7];st.syT=cz?rnd(.05,.09):rnd(.08,.17)}tw=st.sy[0];to=st.sy[1]}
      var cB=Mt.c;Mt.wv=0;Mt.tg=0;Mt.sk*=.4;
      if(vk==="M"){Mt.o=0;Mt.w=Math.min(Mt.w,27)*.95;Mt.c=cB*.7}
      else if(vk==="O"){Mt.w=Math.max(12,Math.min(Mt.w,28)*.55*tw);Mt.o=.32+.6*to;Mt.c=-.55}
      else if(vk==="F"){Mt.o=.24;Mt.w=Math.min(Mt.w,28)*.95;Mt.c=cB*.5;Mt.th=1}
      else{Mt.w=Math.max(19,Math.min(Mt.w,33))*(.9+.18*tw);Mt.o=Math.max(Mt.o*.5,.2+.9*to);Mt.c=cB*.6}}
     var mp=FP.M1.p||(FP.M1.p={w:Mt.w,c:Mt.c,o:Mt.o,sk:Mt.sk,wv:Mt.wv,tg:Mt.tg,th:0}),mq=rm?1:Math.min(1,dt*(speak?30:9));
     for(var mk3 in Mt)mp[mk3]+=(Mt[mk3]-mp[mk3])*mq;
     st.mo=speak?mp.o:0;
     /* temblor de la boca ondulada (susto, asco): las ondas se mueven un poco */
     var wvp=rm?0:t*9,X0=114,Y0=136,H=speak?29:36,N=8,TP=[],BT2=[];
     var topY=function(u){return Y0+mp.c*3-mp.c*9*u*u-mp.sk*7*(u+1)/2+mp.wv*2.4*Math.sin((u+1)*Math.PI*2.5+wvp*.0+Math.sin(wvp)*.35)*(1-.3*u*u)};
     for(var ii=0;ii<=N;ii++){var u=-1+2*ii/N;TP.push([X0+u*mp.w,topY(u)])}
     for(var jj=N-1;jj>=1;jj--){var u2=-1+2*jj/N;BT2.push([X0+u2*mp.w,topY(u2)+Math.max(0,mp.o)*H*Math.pow(Math.max(0,1-u2*u2),.7)])}
     /* Catmull-Rom cerrado → curvas suaves */
     var PT=TP.concat(BT2),nP=PT.length,cr=function(P){var d="M"+f(P[0][0])+" "+f(P[0][1]);for(var k=0;k<P.length;k++){var p0=P[(k-1+P.length)%P.length],p1=P[k],p2=P[(k+1)%P.length],p3=P[(k+2)%P.length];
      d+="C"+f(p1[0]+(p2[0]-p0[0])/6)+" "+f(p1[1]+(p2[1]-p0[1])/6)+" "+f(p2[0]-(p3[0]-p1[0])/6)+" "+f(p2[1]-(p3[1]-p1[1])/6)+" "+f(p2[0])+" "+f(p2[1])}return d+"Z"};
     var md=cr(PT),ML=FP.M1;setA(ML.fill,"d",md,ML.last,"f");setA(ML.cp,"d",md,ML.last,"c");setA(ML.line,"d",md,ML.last,"l");
     /* dientes: franja bajo el labio de arriba, más gruesa con «f» y con dientes apretados */
     var tb=Math.min(1,mp.o*3.2)*(6.2+5*mp.th+(mp.wv>.9&&mp.o<.4?6:0)),tt="M"+f(TP[0][0])+" "+f(TP[0][1]-3);for(var a2=1;a2<TP.length;a2++)tt+="L"+f(TP[a2][0])+" "+f(TP[a2][1]-3);
     for(var b2=TP.length-1;b2>=0;b2--)tt+="L"+f(TP[b2][0])+" "+f(TP[b2][1]+tb);setA(ML.teeth,"d",tt+"Z",ML.last,"t");
     setA(ML.tongue,"cx",f(X0+mp.sk*3),ML.last,"gx");setA(ML.tongue,"cy",f(topY(0)+mp.o*H*.96),ML.last,"gy");setA(ML.tongue,"rx",f(mp.w*.52),ML.last,"grx");setA(ML.tongue,"ry",f(Math.max(0,mp.o*H*.42)),ML.last,"gry");
     /* hoyuelos: sonrisa cerrada marcada */
     var dm2=Math.max(0,Math.min(1,(mp.c-.75)*3))*Math.max(0,1-mp.o*4);setA(ML.dim,"opacity",f(dm2),ML.last,"do");
     if(dm2>.01){var L2=TP[0],R2=TP[N];setA(ML.dim,"d","M"+f(L2[0]+1)+" "+f(L2[1]-5)+"Q"+f(L2[0]-4)+" "+f(L2[1])+" "+f(L2[0]+1)+" "+f(L2[1]+5)+"M"+f(R2[0]-1)+" "+f(R2[1]-5)+"Q"+f(R2[0]+4)+" "+f(R2[1])+" "+f(R2[0]-1)+" "+f(R2[1]+5),ML.last,"dd")}
     setA(ML.tout,"opacity",f(Math.min(1,mp.tg*1.4)),ML.last,"to");
     if(mp.tg>.01)setA(ML.tout,"transform","translate("+f(X0+5)+" "+f(topY(.1)+2)+") scale("+f(.6+.4*mp.tg)+")",ML.last,"tt")}
    /* cejas: [altura, giro, curva, opacidad] por ceja; la curva cambia el trazo (plana al enojarse, muy arqueada de sorpresa) */
    [FP.bL,FP.bR].forEach(function(b,i){if(!b)return;var c=FP.bc[i],T0=ex("b",i);T0=[T0[0],T0[1],T0[2]==null?1:T0[2],T0[3]==null?1:T0[3]];for(var q=0;q<4;q++)c[q]+=(T0[q]-c[q])*ea;var cx=i?159:79;
     setA(b,"transform","translate("+f(gx*.4)+" "+f(c[0]+gy*.3-(st.mo||0)*2.4)+") rotate("+f(c[1])+" "+cx+" 29.5)",FP.last,"bt"+i);setA(b,"opacity",f(c[3]),FP.last,"bo"+i);
     b.__p=b.__p||b.querySelector(".rk-fbp");if(b.__p)setA(b.__p,"d",i?"M141 29Q159 "+f(29.5-9*c[2])+" 177 30":"M61 30Q79 "+f(29.5-9*c[2])+" 97 29",FP.last,"bd"+i)});
    /* detalles: aparecen con un saltito y se mueven en bucle (con movimiento reducido quedan quietos) */
    var XS=X.x||[];
    FP.xs.forEach(function(D){var on=XS.indexOf(D.n)>-1?1:0;D.o+=(on-D.o)*(rm?1:Math.min(1,dt*(on?9:12)));if(on&&!D.on0)D.t0=t;D.on0=on;
     setA(D.e,"opacity",f(D.o),D.last,"o");if(D.o<.01||!D.i)return;var u=rm?0:t-(D.t0||0),pop=rm?1:Math.min(1.15,1-Math.pow(1-Math.min(1,u/.22),3)*-.15*0+Math.min(1,u/.22)),tf="";
     var A2=D.ax,B2=D.ay;
     if(D.n==="steam"){var z=(u%1.3)/1.3;tf="translate("+f(z*1.6)+" "+f(-z*2.2)+") translate("+A2+" "+B2+") scale("+f(pop*(.9+z*.25))+") translate("+(-A2)+" "+(-B2)+")";setA(D.i,"opacity",f(rm?1:Math.min(1,(1-z)*4)),D.last,"io")}
     else if(D.n==="tear"){var z2=(u%2.2)/2.2;tf="translate(0 "+f(rm?6:z2*26)+")";setA(D.i,"opacity",f(rm?1:Math.min(1,(1-z2)*3)),D.last,"io")}
     else if(D.n==="sweatR"||D.n==="sweatL"){var z3=(u%1.6)/1.6;tf="translate(0 "+f(rm?3:z3*9)+")";setA(D.i,"opacity",f(rm?1:Math.min(1,(1-z3)*3)),D.last,"io")}
     else{var k3=D.n==="spark"?.8+.3*Math.abs(Math.sin(u*4)):D.n==="lines"?1+.14*Math.sin(u*9):D.n==="laugh"?1+.1*Math.sin(u*14):1,ro=D.n==="laugh"?8*Math.sin(u*14):D.n==="q"?6*Math.sin(u*2.6):0,yb=D.n==="q"?-1.2*Math.abs(Math.sin(u*2.6)):0;
      if(rm){k3=1;ro=0;yb=0}tf="translate(0 "+f(yb)+") translate("+A2+" "+B2+") rotate("+f(ro)+") scale("+f(pop*k3)+") translate("+(-A2)+" "+(-B2)+")"}
     setA(D.i,"transform",tf,D.last,"it")});
    /* ---------- la razón del gesto ---------- */
    if(FP.cz){var CZ=st.cz,small=FP.wpx>0&&FP.wpx<70;if(CZ&&(t>CZ.end+.35||talking))CZ=st.cz=null;st.czLook=null;
     var bo2=0,bugO=0;
     if(CZ&&!small){var u3=t-CZ.t0,inO=Math.min(1,u3/.22),outO=Math.max(0,Math.min(1,(CZ.end-t)/.3+1));
      if(CZ.k==="b"){bo2=Math.min(inO,outO);var fl=rm?0:Math.sin(u3*2.4)*.8,pk=rm?1:Math.min(1.12,inO*1.12)-(inO>=1?.12*Math.min(1,(u3-.22)/.15):0);
       setA(FP.cz,"transform","translate(0 "+f(fl)+") translate(72 26) scale("+f(pk)+") translate(-72 -26)",FP.last,"czt");
       FP.czi.forEach(function(e){var on=e.getAttribute("data-i")===CZ.i?1:0;if(e.__o!==on){e.__o=on;e.setAttribute("opacity",on)}});
       st.czLook=u3<1.4?[1.6,-1.6]:null}
      else if(CZ.k==="bug"){var Tq=CZ.i===2?1.3:CZ.i===1?3.2:2.8,pq=Math.min(1,u3/Tq),bx,by;
       if(CZ.i===1){/* asombrado: llega, revolotea cerca y se va */var a3=Math.min(1,u3/1),l3=Math.max(0,(u3-2.2)/1);bx=98-26*a3+3*Math.sin(u3*3)+30*l3;by=12+10*a3+2.4*Math.sin(u3*5)-22*l3}
       else if(CZ.i===2){bx=96-92*pq;by=40-6*Math.sin(pq*Math.PI)}
       else{bx=97-94*pq;by=24+7*Math.sin(pq*Math.PI*2.6)}
       bugO=pq>=1&&CZ.i!==1?0:Math.min(inO,outO);
       setA(FP.bug,"transform","translate("+f(bx)+" "+f(by)+") rotate("+f(-12+8*Math.sin(u3*7))+") scale(1.8)",FP.last,"bgt");
       if(FP.bugw)setA(FP.bugw,"transform","scale("+f(rm?1:.35+.65*Math.abs(Math.sin(u3*18)))+" 1)",FP.last,"bgw");
       st.czLook=[cl((bx-50)/14,-2.2,2.2),cl((by-46)/12,-1.8,1.8)]}
      else if(CZ.k==="you"){st.czLook=[0,0]}}
     setA(FP.cz,"opacity",f(bo2),FP.last,"czo");if(FP.bug)setA(FP.bug,"opacity",f(bugO),FP.last,"bgo")}
    var BLs=X.bl!=null?X.bl:(talking?.35:0);FP.blc+=(BLs-FP.blc)*ea;if(FP.bl)setA(FP.bl,"opacity",f(FP.blc),FP.last,"bl");
    /* pecas: se ocultan cuando Rumbo se ve muy chico */
    if(t-FP.smT>1){FP.smT=t;var wpx=svg.getBoundingClientRect().width;FP.wpx=wpx;FP.ff.style.display=wpx>0&&wpx<60?"none":""}
   }
   var bwt=TK&&!rm?-.7*tk*(st.mv?st.mv[1]:0):0;
   st.brw.forEach(function(bw2,i){var tb=tgB[i];bw2.dy+=(tb[0]+bwt-bw2.dy)*ea;bw2.a+=(tb[1]-bw2.a)*ea;var e2=st.eyes[i],lift2=bl*.5;
    bw2.e.setAttribute("transform","translate("+f(e2.cx+st.gz[0]*.15)+" "+f(e2.cy-e2.ry-3.4*st.bk+bw2.dy*st.bk+lift2)+") rotate("+f(bw2.a*(st.bk>1?1.3:1))+") scale("+st.bk+")")});
   /* bocas con fundido corto */
   var fa=rm?1:1-Math.exp(-dt/.05);
   var mk=talking||grin?"talk":mood;
   st.dp.forEach(function(d){var tgt=d.w.indexOf(mk)>-1?1:0;if(d.o<0)d.o=tgt;else d.o+=(tgt-d.o)*fa;var v=Math.round(d.o*100)/100;if(v!==d.last){d.e.style.opacity=v;d.last=v}});
   /* al hablar: si VOZ manda forma de boca (wr.__vis = [ancho, alto]) se usa; si no, abre y cierra con un ritmo */
   /* boca hablando: forma de VOZ (wr.__vis = [ancho, alto]) si la hay; si no, el horario del texto (RUMBO.talk);
      y si solo hay ánimo «talk» sin texto, sílabas al azar con ritmo variable (nunca un metrónomo) */
   if(g.mouth&&(talking||grin)){var V=wr.__vis,mx=+(g.mouth.getAttribute("cx")||50),my=+g.mouth.getAttribute("cy");st.mv=st.mv||[1,.3];var tg2;
    if(grin&&mood==="joy")tg2=rm?[1.15,.95]:[1.16+.04*Math.sin(t*9),.9+.1*Math.sin(t*9)];else if(grin)tg2=rm?[1,.5]:[1.02+.05*Math.sin(t*1.3),.46+.07*Math.sin(t*2*Math.PI/3.4)+(mood==="wow"?.3:0)];else if(V)tg2=V;else if(TK){var sgv=TK.s[TK.i],vt0=tk<.25||!sgv?"M":sgv.v||"D";
     /* consonantes sueltas con la boca casi cerrada se ven mejor como labios juntos que como una rendija */
     if(vt0==="D"&&tko<.2&&tk>=.25)vt0="M";st.vt=vt0;
     var VT={D:[tkw,.18+.82*tko*tk],O:[tkw,.42+.58*tko*tk],M:[tkw*.94,1],F:[1,1]},vz=st.vz||{D:1,O:0,M:0,F:0};tg2=[0,0];
     for(var vk in VT){tg2[0]+=VT[vk][0]*vz[vk];tg2[1]+=VT[vk][1]*vz[vk]}}else{st.syT=(st.syT||0)-dt;if(st.syT<=0){var cz=Math.random()<.22;st.sy=[.82+Math.random()*.36,cz?.14:.3+Math.random()*.7];st.syT=cz?rnd(.05,.09):rnd(.08,.17)}tg2=st.sy}
    if(!TK)st.vt="D";
    /* fundido entre visemas (rápido: ~40 ms) */
    if(!st.vzE)st.vzE=Array.prototype.slice.call(g.mouth.querySelectorAll("[data-v]"));
    if(st.vzE.length){st.vz=st.vz||{D:1,O:0,M:0,F:0};var vf=Math.min(1,dt*26);for(var vk2 in st.vz)st.vz[vk2]+=((vk2===st.vt?1:0)-st.vz[vk2])*vf;
     st.vzE.forEach(function(e){var o=Math.round(st.vz[e.getAttribute("data-v")]*100)/100;if(e.__o!==o){e.__o=o;e.setAttribute("opacity",o)}})}
    var mk2=rm?1:Math.min(1,dt*30);st.mv[0]+=(tg2[0]-st.mv[0])*mk2;st.mv[1]+=(tg2[1]-st.mv[1])*mk2;
    if(TK&&TK.i!==st.mvI){st.mvI=TK.i;st.mxT=tko>.3?rnd(-2.2,2.2):(st.mxT||0)*.4}if(!TK)st.mxT=0;st.mx=(st.mx||0)+((st.mxT||0)-(st.mx||0))*Math.min(1,dt*14);
    var mrt=TK?(st.mx*.9):0;
    /* hablando, la boca abre más grande para que se note que lee el globo */
    var mb=TK&&!grin?1.18:1;setA(g.mouth,"transform","translate("+f(mx+st.mx)+" "+my+") rotate("+f(mrt)+") scale("+f(st.mv[0]*mb)+" "+f(st.mv[1]*mb)+") translate("+(-mx)+" "+(-my)+")",st,"__mt")}
   if(!st.fp||!st.fp.M1)st.mo=talking||grin?(st.mv?st.mv[1]:0):0;
   if(g.zz){var z=(t%2.4)/2.4;g.zz.setAttribute("transform","translate("+f(z*2)+" "+f(2-z*6)+")");g.zz.style.opacity=mood==="sleep"||mood==="tired"?f(Math.sin(Math.PI*z)):0}
  }
  return {go:go};
 })();
 /* ================= expresiones de la cara (modelo U) =================
    Siguen las hojas de referencia de Rumbo: cejas finas siempre a la vista, párpados que cortan el ojo en diagonal,
    bocas con dientes y lengua y detalles alrededor de la cabeza. Por gesto:
    e  ojos (sx, sy, dx, dy, op = abierto, up = ^ cerrado feliz, dn = ‿ dormido, sq = >< apretados)
    l  párpados [cuánto bajan 0–1, giro en grados (+ baja hacia la derecha), sombra de cansancio 0–1]
    b  cejas [altura (− sube), giro (+ baja hacia la derecha), curva (1 normal, 0 recta), opacidad]
    m  parámetros de la sonrisa del dibujo; g boca nueva [nombre, escala]; x detalles; bl chapitas */
 function MIR(a){return [a[0],-a[1],a[2],a[3]]}
 function BB(L,R2){return [L,R2||MIR(L)]}
 function LL(L,R2){return [L,R2||[L[0],-L[1],L[2]]]}
 var FX={
  idle:{mo:[19,1],e:{},b:[0,0,1]},
  talk:{mo:[18,.6],e:{},b:[-1,0,1.1]},
  happy:{mo:[21,1.2],e:{sy:1.02},b:[-1.5,0,1.15],bl:.5},
  joy:{mo:[21,1,.6],e:{},b:[-2.5,0,1.25],bl:.55},
  excited:{mo:[22,1.05,.8],e:{sx:1.07,sy:1.08},b:[-3.5,0,1.35],x:["spark"],bl:1},
  laugh:{mo:[23,1,1],e:{op:0,sq:1},b:[-2.5,0,1.2],x:["laugh"],bl:.7},
  amazed:{mo:[17,.8,.55],e:{sx:1.06,sy:1.06},b:[-3.5,0,1.4],x:["spark"],bl:1},
  wow:{mo:[9,-.7,.8],e:{sx:.94,sy:1.1,dy:1},b:[-3.5,0,1.45],x:["lines"],bl:.25},
  wink:{mo:[19,1.15,0,.25],e:[{},{op:0,up:1}],b:BB([-2,0,1.2],[1.5,5,.9]),bl:.85},
  curious:{mo:[12,.5,0,.3],e:[{sy:.94},{sx:1.06,sy:1.04}],b:BB([1,4,.8],[-3,-4,1.3])},
  think:{mo:[12,-.3,0,.75],e:{dx:-3},l:[[.2,12],[0,0]],b:BB([3,10,.5],[-3.5,-5,1.3]),x:["q"]},
  confused:{mo:[13,0,0,0,1],e:{dx:2},l:[[.18,10],[0,0]],b:BB([2.5,10,.5],[-3.5,-6,1.3]),x:["q"]},
  sad:{mo:[12,-1.1],e:{dy:2},l:LL([.2,-14]),b:BB([0,-14,.7]),x:["tear"]},
  sadhope:{mo:[13,.5],e:{dy:1},l:LL([.12,-10]),b:BB([-1,-9,.9])},
  worried:{mo:[15,-.6,.45,0,.7],e:{dy:1},l:LL([.12,-12]),b:BB([-1,-16,.75]),x:["sweatR"]},
  scared:{mo:[21,-.5,1,0,.9],e:{sx:.96,sy:1.06},b:BB([-3,-17,.9]),x:["sweatR","sweatL"]},
  angry:{mo:[11,-1],e:{dy:2},l:LL([.3,20]),b:BB([4,18,.25]),x:["steam"]},
  disgust:{mo:[17,-.4,.3,0,1.1],e:{dy:2},l:LL([.28,16]),b:BB([3.5,16,.35]),x:["steam"]},
  determined:{mo:[10,-.6],e:{dy:2},l:LL([.26,18]),b:BB([4,16,.2]),x:["lines"]},
  no:{mo:[12,-.9],e:{dy:2},l:LL([.18,12]),b:BB([2,10,.6])},
  shy:{mo:[13,.95],e:{dy:3},l:LL([.12,-8]),b:BB([0,-10,.8]),bl:1},
  proud:{mo:[14,.6,0,.9],e:{dx:2},l:LL([.34,-4]),b:BB([2,0,.6],[-3.5,-4,1.3])},
  sly:{mo:[17,1,0,0,0,1],e:[{dx:3},{dx:3}],l:[[.36,6],[.3,-8]],b:BB([1,4,.7],[-3.5,-6,1.3])},
  tired:{mo:[8,-.5,.42],e:{dy:2},l:LL([.5,-4,1]),b:BB([3,-5,.5])},
  bored:{mo:[12,0],e:{dy:2},l:LL([.46,0]),b:BB([3,0,.1])},
  meh:{mo:[12,.25],e:{},l:LL([.3,0]),b:[2,0,.5]},
  sleep:{mo:[10,.6],e:{op:0,dn:1},b:[2.5,0,.7]},
  yawn:{mo:[12,-.4,1.1],e:{op:0,dn:1},b:[-2,0,1.2]}
 };
 /* razón de cada gesto espontáneo: b = burbuja con ícono, bug = mariposa (0 pasa, 1 revolotea cerca, 2 pasa rápido y cerca), you = te mira */
 var CZM={excited:["b","bulb"],laugh:["b","ja"],shy:["b","heart"],proud:["b","star"],think:["b","dots"],sly:["b","cake"],happy:["b","note"],joy:["b","note"],
  curious:["bug",0],amazed:["bug",1],wow:["bug",2],wink:["you"]};
 /* ---------- hablar: horario de boca a partir del texto ----------
    Vocales abren distinto (a > o > e > i > u; la o y la u más angostas), las consonantes casi cierran, m, b y p cierran,
    y comas y puntos son pausas con la boca cerrada. Duración ≈ tiempo de lectura (entre 0.9 y 7 s). */
 /* v131: lee más despacio (10 letras por segundo en vez de 15) para que se alcance a seguir */
 function plan(text,cps){var per=1/(cps||10),s=[],t=0,src=String(text||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(),r=0;
  function seed(){r=(r*9301+49297)%233280;return r/233280}
  r=src.length*7;
  for(var i=0;i<src.length;i++){var c=src[i],o=.25,w=1,d=per;
   var v="D";if(c===" "||c==="\n"){o=.22;d=per*.55}else if(/[,;:]/.test(c)){o=0;d=.2;v="M"}else if(/[.!?…]/.test(c)){o=0;d=.36;v="M"}
   else if(c==="a"){o=.95;w=1.06}else if(c==="e"){o=.7;w=1.14}else if(c==="i"||c==="y"&&!/[aeiou]/.test(src[i+1]||"")){o=.48;w=1.2}else if(c==="o"){o=.84;w=.9;v="O"}else if(c==="u"){o=.52;w=.74;v="O"}
   else if(/[mbp]/.test(c)){o=0;w=.96;v="M"}else if(/[fv]/.test(c)){o=.14;w=1.06;v="F"}else if(/[a-zñ0-9]/.test(c)){o=.34+.16*seed()}else{o=.1;d=per*.4}
   if(o>.3)o*=.86+.28*seed();
   s.push({t:t,o:o,w:w,v:v});t+=d}
  var D=t;if(D>10){var k=10/D;s.forEach(function(x){x.t*=k});D=10}if(D<.9){D=.9}
  s.push({t:D,o:0,w:1,v:"M"});return {s:s,d:D,i:0}}
 function rbOf(el){if(!el)return null;if(el.classList&&el.classList.contains("rb"))return el;return el.querySelector?el.querySelector(".rb"):null}
 function talk(el,text,o){var rb=rbOf(el);if(!rb)return 0;o=o||{};var P=plan(text,o.cps);if(o.d)(function(){var k=o.d/P.d;P.s.forEach(function(x){x.t*=k});P.d=o.d})();
  P.t0=performance.now()+(o.delay||0);P.n=String(text||"").length;rb.__talk=P;rb.classList.add("talking");if(MOT)MOT.go();return P.d}
 function stopTalk(el){var rb=rbOf(el);if(rb&&rb.__talk){rb.__talk.d=Math.min(rb.__talk.d,(performance.now()-rb.__talk.t0)/1000)}}
 /* ---------- manos sueltas (las mismas manos con articulaciones del modelo U) para usarlas fuera del personaje,
    p. ej. agarradas del ojo de buey del pasaporte. hand(pose) da el SVG; handTo(el,pose,ms) mueve los dedos a la pose
    con un resorte (cada dedo a su ritmo, el pulgar primero), igual que en el personaje. ---------- */
 var HPS={relajada:{c:[.14,.22,.3,.4],s:.98,t:-62,v:-1},saludo:{c:[0,0,0,0],s:1.25,t:-74,v:1,w:-6},"señalar":{c:[.7,0,1,1],s:.9,t:-20,v:-1},pulgar:{c:[0,1,1,1],s:.8,t:-92,v:1},
  "puño":{c:[.6,1,1,1],s:.8,t:-24,v:-1},uno:{c:[.7,0,1,1],s:.9,t:-20,v:1},abierta:{c:[.05,.04,.06,.1],s:1.45,t:-80,v:1},
  agarre:{c:[.3,.38,.44,.5],s:.92,t:-40,v:-1},apoyada:{c:[.18,.5,.58,.66],s:.96,t:-48,v:-1},colgada:{c:[.1,.3,.36,.42],s:1.02,t:-56,v:-1,w:-10},
  /* tamborileo: los dedos se levantan poquito y nunca el de en medio solo */
  tambor0:{c:[.3,.3,.58,.64],s:.94,t:-44,v:-1},tambor1:{c:[.3,.5,.4,.4],s:.94,t:-44,v:-1},tambor2:{c:[.3,.55,.6,.3],s:.94,t:-44,v:-1},tambor3:{c:[.3,.55,.6,.66],s:.94,t:-44,v:-1},apretar:{c:[.45,.55,.6,.66],s:.88,t:-34,v:-1},
  dos:{c:[.7,0,0,1],s:1.1,t:-20,v:1},tres:{c:[.7,0,0,0],s:1.1,t:-20,v:1},cuatro:{c:[1,0,0,0],s:1.15,t:-10,v:1},
  pensar:{c:[.35,.12,.55,.7],s:.9,t:-44,v:-1,w:10},pensar2:{c:[.35,.42,.55,.7],s:.9,t:-44,v:-1},visera:{c:[.12,0,0,.02],s:.62,t:-24,v:-1,w:8,cup:.25},
  celebra:{c:[0,0,0,0],s:1.5,t:-86,v:1}};
 var HN=0;
 function hand(pose,mirror){var id="rbhs"+(++HN);return '<svg class="rbh" viewBox="-10 -17 20 21" aria-hidden="true" data-pose="'+(pose||"relajada")+'"><g transform="scale('+(mirror?-1:1)+' 1)">'+handRig(id,mirror?-1:1)+'</g></svg>'}
 function hset(el,c,t,s,v,w,cu){if(!el)return;var Q=function(q){return el.querySelector("."+q)},f2=function(n){return Math.round(n*100)/100};w=(w||0)+(el.__lag||0);cu=cu||0;
  var pg=Q("hk-pg");if(pg)pg.setAttribute("transform",palmTf(w,cu));
  var fl=Q("hk-flip");if(fl)fl.setAttribute("transform","scale("+f2((v<0?-1:1)*Math.max(.42,Math.abs(v)))+" 1)");
  var st=Q("hk-stitch"),cr=Q("hk-crease");if(st)st.setAttribute("opacity",f2(Math.max(0,Math.min(1,-v*2))));if(cr)cr.setAttribute("opacity",f2(Math.max(0,Math.min(1,v*2))));
  ["t","i","m","r"].forEach(function(n,k){var p=Q("hk-"+n+"1"),d=Q("hk-"+n+"2");if(!p)return;var px=+p.getAttribute("data-px"),py=+p.getAttribute("data-py"),a0=+p.getAttribute("data-a"),L=+p.getAttribute("data-l");
   var cc=c[k],sg=k===3?-1:1,base=k===0?t:a0*s,r=base+cc*sg*(k?6:30),y=k?cc*L*.45:0,sy=k?1-cc*.3:1;
   r-=cu*[0,4,0,-4][k];
   p.setAttribute("transform","translate("+f2(px)+" "+f2(py+y)+") rotate("+f2(r)+") scale(1 "+f2(sy)+") translate("+(-px)+" "+(-py)+")");
   if(d){var dpy=+d.getAttribute("data-py"),dr=k?cc*[0,6,0,-6][k]:cc*40,dsy=k?Math.max(.08,1-cc*.92):1;d.setAttribute("transform","translate(0 "+f2(dpy)+") rotate("+f2(dr)+") scale(1 "+f2(dsy)+") translate(0 "+(-dpy)+")")}})}
 function handTo(svg,pose,ms){if(!svg)return;var Q=typeof pose==="string"?HPS[pose]||HPS.relajada:pose,QW=Q.w||0,QC=cupOf(Q),cur=svg.__h||{c:Q.c.slice(),t:Q.t,s:Q.s,v:Q.v,w:QW,cu:QC};
  if(svg.__raf)cancelAnimationFrame(svg.__raf);var from={c:cur.c.slice(),t:cur.t,s:cur.s,v:cur.v,w:cur.w||0,cu:cur.cu||0},t0=performance.now(),D=ms==null?320:ms;
  var rmq=false;try{rmq=matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}
  /* resorte con un poco de rebote; cada dedo arranca un poquito después del anterior */
  var sp=function(x){x=Math.max(0,Math.min(1,x));return 1-Math.exp(-6*x)*Math.cos(8.5*x)*(1-x)-(x>=1?0:0)};
  function fr(now){var e=(now-t0)/(D||1),c=[0,1,2,3].map(function(k){var q=rmq||!D?1:sp(e-k*.07);return from.c[k]+(Q.c[k]-from.c[k])*q}),q0=rmq||!D?1:sp(e);
   /* la palma llega un poco después que el pulgar y se pasa tantito (el resorte la regresa) */
   var qp=rmq||!D?1:sp(e-.05);
   cur={c:c,t:from.t+(Q.t-from.t)*q0,s:from.s+(Q.s-from.s)*q0,v:from.v+(Q.v-from.v)*Math.min(1,(rmq||!D?1:Math.min(1,(now-t0)/90))),w:from.w+(QW-from.w)*qp,cu:from.cu+(QC-from.cu)*qp};svg.__h=cur;hset(svg,cur.c,cur.t,cur.s,cur.v,cur.w,cur.cu);
   if(e<1.3&&!rmq&&D)svg.__raf=requestAnimationFrame(fr);else{svg.__raf=0;cur={c:Q.c.slice(),t:Q.t,s:Q.s,v:Q.v,w:QW,cu:QC};svg.__h=cur;hset(svg,cur.c,cur.t,cur.s,cur.v,cur.w,cur.cu)}}
  fr(t0+(rmq||!D?1e9:0))}
 var NAMES={U:"U · Manos con articulaciones",T:"T · Cara de la referencia",S:"S · Libro simplificado",P:"P · Original con brújula",O:"O · Original mejorado",R:"R · Boceto",v1:"Actual (v1)",A:"A · Globo",B:"B · Brújula",C:"C · Híbrido"};
 var cur=null;try{cur=localStorage.getItem("vocatlas_rumbo");
  /* noviembre: Rumbo final (modelo U) en toda la app; se reinicia una vez la elección guardada antes */
  if(!localStorage.getItem("vocatlas_rumbo_m2")){cur=null;localStorage.removeItem("vocatlas_rumbo");localStorage.setItem("vocatlas_rumbo_m2","1")}
  /* v160: la v158 guardó la plática de la pestaña Rumbo en esta misma llave y Rumbo se dibujaba con un modelo viejo.
     La plática se pasa a su llave (vocatlas_rumbo_chat) y aquí solo vale un nombre de modelo */
  if(cur&&!/^(v1|[A-Z])$/.test(cur)){if(cur.charAt(0)==="["&&!localStorage.getItem("vocatlas_rumbo_chat"))localStorage.setItem("vocatlas_rumbo_chat",cur);localStorage.removeItem("vocatlas_rumbo");cur=null}}catch(e){cur=null}
 function pick(m){if(m){cur=m;try{localStorage.setItem("vocatlas_rumbo",m)}catch(e){}}return cur||"U"}
 function svg(m,ek,fx,sk){m=m||pick();return m==="v1"?rumboSVG():build(m,ek,fx,sk)}
 function skin(k){if(k!==undefined)skinCur=SKINS[k]||k==="clasico"?k:null;return skinCur}
 return {reach:function(el,o){var sv=el&&(el.querySelector&&el.querySelector("svg.rbx")||el);if(sv)sv.__reach=o||null},hand:hand,handTo:handTo,HPS:HPS,palmTf:palmTf,talk:talk,stopTalk:stopTalk,talkPlan:plan,skin:skin,SKINS:SKINS,svg:svg,build:build,hat34:hat34,pick:pick,EYES:EYES,EYEK:EYEK,eyePick:eyePick,FIN:FIN,FINK:FINK,finPick:finPick,NAMES:NAMES,models:["U","T","S","P","O","R","v1","A","B","C"]};
})();
/* para revisar poses desde la consola (y las pruebas): window.__RUMBO */
if(typeof window!=="undefined")window.__RUMBO=RUMBO;
/* Rumbo en 3D en toda la app (vendor/3d/rumbo3d.js). Si el navegador no tiene WebGL, se queda el dibujo plano. */
/* diciembre: apagado. En teléfono trababa la app (cada Rumbo se calculaba dos veces y se copiaba de WebGL a un lienzo en
   cada cuadro) y al caminar volteaba de lado. Para volver a prenderlo basta con R3D_ON=true. */
var R3D_ON=false;
(function(){if(!R3D_ON||typeof window==="undefined"||!window.WebGLRenderingContext)return;
 function go(){import("./vendor/3d/rumbo3d.js?v=__V3D__").then(function(m){m.auto()}).catch(function(){})}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else setTimeout(go,0)})();
