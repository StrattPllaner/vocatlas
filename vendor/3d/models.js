// Modelos 3D completos de los símbolos: cada objeto armado con piezas reales (cajas redondeadas, cilindros,
// esferas, tornos, tubos y extrusiones) para que se vea bien desde cualquier ángulo.
// Coordenadas: x a la derecha, y arriba, z hacia la cámara. Tamaño aproximado 100.
import * as THREE from './three.module.min.js';
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js';
import {SVGLoader} from './SVGLoader.js';

export function kit(material,g){
  const M=(c,m)=>material(c,m||'plastic');
  const add=(geo,c,m,o)=>{o=o||{};const mesh=new THREE.Mesh(geo,M(c,m));
    if(o.p)mesh.position.set(...o.p);if(o.r)mesh.rotation.set(...o.r.map(a=>a*Math.PI/180));if(o.s)mesh.scale.set(...o.s);
    mesh.castShadow=mesh.receiveShadow=true;(o.parent||g).add(mesh);return mesh};
  const K={
    group(o){o=o||{};const q=new THREE.Group();if(o.p)q.position.set(...o.p);if(o.r)q.rotation.set(...o.r.map(a=>a*Math.PI/180));(o.parent||g).add(q);return q},
    box(w,h,d,c,o){o=o||{};const r=o.rad==null?Math.min(w,h,d)*0.18:o.rad;return add(new RoundedBoxGeometry(w,h,d,4,Math.max(0.01,Math.min(r,Math.min(w,h,d)/2-0.01))),c,o.m,o)},
    cyl(rt,rb,h,c,o){o=o||{};return add(new THREE.CylinderGeometry(rt,rb,h,o.seg||40,1,!!o.open),c,o.m,o)},
    sph(r,c,o){o=o||{};return add(new THREE.SphereGeometry(r,40,28),c,o.m,o)},
    tor(R,r,c,o){o=o||{};return add(new THREE.TorusGeometry(R,r,20,56,o.arc?o.arc*Math.PI/180:Math.PI*2),c,o.m,o)},
    cone(r,h,c,o){o=o||{};return add(new THREE.ConeGeometry(r,h,o.seg||32),c,o.m,o)},
    lathe(pts,c,o){o=o||{};return add(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),56),c,o.m,o)},
    tube(pts,r,c,o){o=o||{};const v=pts.map(p=>new THREE.Vector3(p[0],p[1],p[2]||0));const path=new THREE.CatmullRomCurve3(v,!!o.closed,'catmullrom',o.tension==null?0.5:o.tension);
      const m=add(new THREE.TubeGeometry(path,Math.max(24,v.length*12),r,18,!!o.closed),c,o.m,o);
      if(!o.closed&&!o.nocap)[v[0],v[v.length-1]].forEach(p=>add(new THREE.SphereGeometry(r,18,12),c,o.m,{p:[p.x,p.y,p.z],parent:o.parent}));return m},
    shape(outer,holes,depth,c,o){o=o||{};const sh=new THREE.Shape(outer.map(p=>new THREE.Vector2(p[0],p[1])));(holes||[]).forEach(h=>sh.holes.push(new THREE.Path(h.map(p=>new THREE.Vector2(p[0],p[1])))));
      const bv=o.bevel==null?Math.min(1.5,depth*0.25):o.bevel;const geo=new THREE.ExtrudeGeometry(sh,{depth:depth,bevelEnabled:bv>0,bevelThickness:bv,bevelSize:bv*0.8,bevelSegments:4,curveSegments:24});geo.translate(0,0,-depth/2);return add(geo,c,o.m,o)},
    cap(r,len,c,o){o=o||{};return add(new THREE.CapsuleGeometry(r,len,8,20),c,o.m,o)},
    // extrusión de un contorno 2D (en coordenadas con y hacia arriba), centrada en z
    ext(d,depth,c,o){o=o||{};const data=new SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg"><path transform="scale(1,-1)" d="'+d+'"/></svg>');const shapes=[];data.paths.forEach(p=>SVGLoader.createShapes(p).forEach(s=>shapes.push(s)));
      const bv=o.bevel==null?Math.min(2,depth*0.3):o.bevel;
      const geo=new THREE.ExtrudeGeometry(shapes,{depth:depth,bevelEnabled:bv>0,bevelThickness:bv,bevelSize:bv*0.8,bevelSegments:6,curveSegments:32});
      geo.translate(0,0,-depth/2);if(o.center){geo.computeBoundingBox();const b=geo.boundingBox;geo.translate(-(b.min.x+b.max.x)/2,-(b.min.y+b.max.y)/2,0)}
      return add(geo,c,o.m,o)},
  };
  return K;
}

const PU='#8E5BB5',TE='#2FA39A',OR='#F08A2E',PK='#F3A3B5',GL='#AEE0F2';const GY='#8C96A0',ST='#A9B6C2',BK='#3A4048',WH='#F3F1EA',RE='#DE4A3C',BL='#3F82C4',GR='#4FAE5B',YE='#F6CD3B',BR='#8A5A36',WO='#B9804B',GO='#E8B53C',NA='#2D4A6E',CR='#F0E2C2',SK='#E7A97C';

const circ=(cx,cy,r,n,a0,a1)=>{a0=a0==null?0:a0;a1=a1==null?Math.PI*2:a1;const o=[];for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/(n-(Math.abs(a1-a0-Math.PI*2)<1e-6?0:1));o.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}return o};
export const MODELS={
  // v150: las seis carreras que salían con su inicial en vez de símbolo
  // Psicología: cerebro rosa con sus dos hemisferios, surcos, cerebelo y tallo
  'psicologia.a'(K){
    const P='#F4A7B5',PD='#E07E93',SD='#C9657C';
    const H=[[-12.5,4],[12.5,4]];
    H.forEach(([cx,cy])=>K.sph(24,P,{p:[cx,cy,0],s:[1,0.86,0.9]}));
    K.sph(11,PD,{p:[13,-17,-5],s:[1.1,0.75,0.9]});K.cyl(5,3.6,16,PD,{p:[4,-22,-6],r:[0,0,-18]});
    // surcos ondulados sobre la cara de enfrente de cada hemisferio (puntos calculados sobre la superficie)
    const surf=(cx,cy,x,y)=>{const u=(x-cx)/24,v=(y-cy)/(24*0.86),q=1-u*u-v*v;return q>0?24*0.9*Math.sqrt(q)+0.4:null};
    H.forEach(([cx,cy],h)=>{const sg=h?1:-1;
      [[-12,0.9],[0,1.1],[12,0.8]].forEach(([dy,a],j)=>{const pts=[];for(let i=0;i<=10;i++){const x=cx+sg*(-17+i*3.2)*0.95,y=cy+dy+Math.sin(i*1.3+j)*2.6*a;const z=surf(cx,cy,x,y);if(z!=null)pts.push([x,y,z])}
        if(pts.length>3)K.tube(pts,1.05,SD,{})});});
    K.tube([[0,24,10],[0.6,14,17],[-0.4,2,19],[0.4,-10,15]],1.2,SD,{});
  },
  // Psicología (segundo): dos piezas de rompecabezas que embonan (la mente que se arma)
  'psicologia.b'(K){
    const pc='M -16 -16 L -4 -16 C -4 -22 4 -22 4 -16 L 16 -16 L 16 -4 C 22 -4 22 4 16 4 L 16 16 L 4 16 C 4 10 -4 10 -4 16 L -16 16 L -16 4 C -10 4 -10 -4 -16 -4 Z';
    K.ext(pc,8,'#2FA39A',{bevel:2,p:[-15,4,0],r:[0,0,-8]});K.ext(pc,8,'#8E5BB5',{bevel:2,p:[17,-6,2],r:[0,0,14]});
  },
  // Odontología: muela blanca con raíces, encía de brillo y un destello
  'odontologia.a'(K){
    K.ext('M -28.8 -18.0 C -30.6 -30.6 -21.6 -37.8 -12.6 -36.0 C -7.2 -35.1 -3.6 -31.5 0.0 -31.5 C 3.6 -31.5 7.2 -35.1 12.6 -36.0 C 21.6 -37.8 30.6 -30.6 28.8 -18.0 C 27.9 -9.0 23.4 -3.6 21.6 1.8 C 20.7 10.8 19.8 19.8 16.2 30.6 C 14.4 36.0 9.0 37.8 7.2 32.4 C 5.4 25.2 4.5 16.2 0.0 12.6 C -4.5 16.2 -5.4 25.2 -7.2 32.4 C -9.0 37.8 -14.4 36.0 -16.2 30.6 C -19.8 19.8 -20.7 10.8 -21.6 1.8 C -23.4 -3.6 -27.9 -9.0 -28.8 -18.0 Z',16,'#FAF7F0',{bevel:5,r:[8,-14,0]});
    K.sph(3,'#FFFFFF',{p:[-14,22,11],s:[1.6,0.7,0.3],r:[0,0,25]});
    [[37,31],[43,23]].forEach(([x,y],i)=>K.box(i?2.4:2,i?10:7,1.2,'#7CC4E6',{p:[x,y,10],r:[0,0,i?-35:30],rad:0.5}));
  },
  // Fisioterapia: brazo flexionado con el bíceps marcado y una cinta de kinesiología azul
  'fisioterapia.a'(K){
    const SKN='#E7A97C',SKD='#D08A5E';
    K.cap(9,30,SKN,{r:[0,0,90],p:[-10,-14,0]});
    K.sph(13,SKN,{p:[-8,-6,1],s:[1.25,0.95,0.85]});
    K.cap(8,24,SKN,{p:[20,6,0],r:[0,0,-12]});
    K.sph(10.5,SKN,{p:[23,28,0],s:[1,1.05,0.95]});
    [[-3,1],[1,0],[5,-1]].forEach(([dx,r],i)=>K.cap(2.6,3,SKD,{p:[17+i*4.2,30.5,7.4],r:[90,0,0]}));
    K.tube([[-22,-5,10],[-12,1,12],[0,1,11.4],[8,-4,9]],1.6,'#3F82C4',{});
    K.tube([[-20,-11,10.8],[-10,-6,12.2],[2,-6,11.6]],1.6,'#3F82C4',{});
  },
  // Biomédica: corazón rojo con la línea del pulso en blanco por delante
  'biomedica.a'(K){
    K.ext('M 0.0 30.4 C 0.0 30.4 -30.4 11.2 -30.4 -9.6 C -30.4 -20.8 -22.4 -28.8 -12.8 -28.8 C -6.4 -28.8 -2.4 -24.8 0.0 -20.0 C 2.4 -24.8 6.4 -28.8 12.8 -28.8 C 22.4 -28.8 30.4 -20.8 30.4 -9.6 C 30.4 11.2 0.0 30.4 0.0 30.4 Z',14,'#DE4A3C',{bevel:4,p:[0,0,0],r:[6,-10,0]});
    K.tube([[-20,4,15],[-10,4,15.6],[-6,13,15.8],[-1,-9,15.8],[4,15,15.6],[8,4,15.2],[20,4,14.6]],1.6,'#FFFFFF',{tension:0});
  },
  // Trabajo social: mano abierta que sostiene un corazón
  'trabajosocial.a'(K){
    const SKN='#E7A97C',SKD='#D49066';
    // palma abierta vista un poco desde arriba: la palma es una losa inclinada, los cuatro dedos salen hacia atrás y arriba,
    // el pulgar abierto a la izquierda; el corazón descansa sobre la palma
    const G=K.group({r:[28,0,0],p:[0,-14,0]});
    K.box(36,8,30,SKN,{parent:G,rad:4});
    [[-13.5,-6],[-4.5,-2],[4.5,-2],[13.5,-6]].forEach(([x,dz])=>K.cap(3.8,15,SKN,{parent:G,p:[x,1.5,-22+dz],r:[90,0,0]}));
    K.cap(4,11,SKN,{parent:G,p:[-23,0.5,4],r:[90,0,-60]});
    K.box(30,1,1,SKD,{parent:G,p:[0,4.2,2],rad:0.4});
    K.ext('M 0.0 30.4 C 0.0 30.4 -30.4 11.2 -30.4 -9.6 C -30.4 -20.8 -22.4 -28.8 -12.8 -28.8 C -6.4 -28.8 -2.4 -24.8 0.0 -20.0 C 2.4 -24.8 6.4 -28.8 12.8 -28.8 C 22.4 -28.8 30.4 -20.8 30.4 -9.6 C 30.4 11.2 0.0 30.4 0.0 30.4 Z',10,'#DE4A3C',{bevel:3,p:[0,8,8],s:[0.6,0.6,0.6]});
  },
  // Animación: pelota que rebota, con su estela de rebotes y su sombra aplastada
  'animacion.a'(K){
    K.sph(15,'#DE4A3C',{p:[18,10,0]});K.tor(15.1,1.6,'#FFFFFF',{p:[18,10,0],r:[70,0,-20]});
    [[-30,-18,4],[-24,-2,4.6],[-16,8,5.2],[-6,12,5.8]].forEach(([x,y,r],i)=>K.sph(r,'#F4B4A8',{p:[x,y,-2],s:[1,1,0.6]}));
    K.sph(14,'#3A4048',{p:[18,-26,-6],s:[1,0.16,0.6]});
  },
  // Rumbo en 3D: brújula de bolsillo con grosor (aro de latón, carátula con su cara y reverso con marcas),
  // gorro de aviador con borrego, gafas, orejeras y flecha; guantes, piernas y botas. Mira hacia +z.
  'rumbo'(K){rumbo3d(K,{})},
  'rumbo-drive'(K){rumbo3d(K,{drive:true})},
  'avioneta-wheel'(K){wheel3d(K)},
  // avioneta de Rumbo, tipo Ryan STA: ala baja, cabina abierta, ruedas con carenado, timón y estabilizador. La nariz apunta a -x
  'avioneta'(K){
    const RD='#D9493B',YL='#F2C870',CRM='#F6EBD2',DK='#3A3026',MT='#B8C2CC';
    const prof=[[0,-44],[6,-43],[9.5,-40],[10.5,-34],[11,-24],[11,-12],[10.4,-2],[9,10],[7,20],[5,30],[3.2,38],[1.6,43],[0,44]];
    K.lathe(prof,RD,{r:[0,0,-90]});
    K.cyl(10.2,9.6,6,CRM,{r:[0,0,90],p:[-36,0,0],seg:48});
    K.cone(5,9,YL,{r:[0,0,90],p:[-48,0,0]});
    K.cyl(1.2,1.2,1,DK,{r:[0,0,90],p:[-44.5,0,0]});
    // franja crema a los lados
    [1,-1].forEach(s=>K.tube([[-30,3,10.9*s],[-12,3.2,11.2*s],[4,3,10.5*s],[20,2.4,7.4*s],[34,1.6,4.3*s]],0.9,CRM));
    // cabina abierta y parabrisas
    K.tor(5.4,1.1,DK,{r:[90,0,0],p:[-4,10.2,0]});
    K.cyl(5,5,1,DK,{p:[-4,9.6,0]});
    // ala baja
    const wing=[[-22,0],[0,0],[-3,56],[-17,56]];
    [1,-1].forEach(s=>K.shape(wing.map(p=>[p[0],p[1]*s]),[],3,YL,{r:[90,0,0],p:[-4,-7,0],bevel:1}));
    // estabilizador y timón
    const hs=[[0,0],[10,0],[9,19],[3,19]];
    [1,-1].forEach(s=>K.shape(hs.map(p=>[p[0],p[1]*s]),[],1.8,YL,{r:[90,0,0],p:[33,1,0],bevel:.6}));
    K.ext('M30 0 L44 0 L46 -17 L40 -19 Z',2,RD,{bevel:.6,p:[0,1,0]});
    // tren de aterrizaje con carenado
    [1,-1].forEach(s=>{K.cyl(1,1,15,MT,{p:[-14,-14,13*s],r:[s*-12,0,0]});K.cap(4.2,8,YL,{r:[0,0,90],p:[-14,-22,14.6*s]});K.cyl(3.4,3.4,2.6,DK,{r:[90,0,0],p:[-14,-24.5,14.6*s]})});
    K.cyl(.7,.7,6,MT,{p:[40,-4,0],r:[0,0,25]});K.sph(1.4,DK,{p:[41.5,-6.5,0]});
  },
  // Capitolio: escalinata, columnas, frontón, tambor y cúpula
  'politicas.a'(K){
    const WH='#EFE6D2';
    [[80,4,44,-38],[72,4,40,-34],[64,4,36,-30]].forEach(([w,h,d,y])=>K.box(w,h,d,'#C9BC9E',{p:[0,y,0],rad:0.6}));
    for(let i=0;i<6;i++)[12,-16].forEach(z=>K.cyl(2.6,2.8,26,WH,{p:[-25+i*10,-15,z]}));
    K.box(62,24,20,'#D9CDB4',{p:[0,-15,-2],rad:0.6});
    K.box(66,4,36,WH,{p:[0,0,-2],rad:0.6});
    K.ext('M-33 0 L33 0 L0 -12 Z',36,WH,{bevel:0.6,p:[0,2,-2]});
    K.cyl(16,16,12,WH,{p:[0,20,-4]});for(let i=0;i<12;i++){const a=i/12*Math.PI*2;K.cyl(1,1,11,'#D5DCE2',{p:[Math.cos(a)*16.4,20,Math.sin(a)*16.4-4]})}
    const d=K.sph(16,ST,{m:'metal',p:[0,26,-4]});d.geometry=new THREE.SphereGeometry(16,40,20,0,Math.PI*2,0,Math.PI/2);
    K.cyl(3,3,8,WH,{p:[0,46,-4]});K.cone(2.4,6,ST,{m:'metal',p:[0,53,-4]});
  },
  // Urna de votación con boleta entrando
  'politicas.b'(K){
    K.box(64,46,40,BL,{p:[0,-12,0],rad:4});K.box(66,6,42,'#2C5E91',{p:[0,13,0],rad:2});
    K.box(30,3,4,'#1A3A5C',{p:[0,16.5,0],rad:1});
    [20.4,-20.4].forEach(z=>{K.box(26,14,1,WH,{p:[0,-12,z],rad:1.4});K.box(16,2,1.4,'#7FA8D6',{p:[0,-12,z],rad:0.6})});
    const b=K.group({p:[0,30,0],r:[0,0,8]});K.box(26,30,1,WH,{parent:b,rad:0.6});
    [0.8,-0.8].forEach(z=>K.tube([[-6,2,z],[-1,-4,z],[8,8,z]],1.4,GR,{parent:b,tension:0}));
  },
  // Molécula de agua (H₂O): oxígeno y dos hidrógenos con su ángulo real
  'quimica.a'(K){
    // molécula de agua de verdad: oxígeno (rojo) y dos hidrógenos (blancos) a 104.5°, sin enlace entre los hidrógenos
    const O=[0,10,0],a=52.25*Math.PI/180,L=27;
    K.sph(15,RE,{p:O});
    [1,-1].forEach(s=>{const H=[O[0]+s*Math.sin(a)*L,O[1]-Math.cos(a)*L,s*3];K.sph(10.5,WH,{p:H});K.tube([O,H],3,'#8994A0',{nocap:true})});
  },
  // Matraz con tapón, líquido, marcas de medida y recuadro blanco (sin engrane)
  'quimicaing.a'(K){
    // matraz Erlenmeyer de vidrio con tapón de corcho, líquido verde con burbujas, marcas de medida impresas y su
    // recuadro blanco para rotular (como el de laboratorio); el engrane dorado del cuello se quitó: estorbaba
    K.lathe([[0.01,-30],[26,-30],[28.5,-27],[10,10],[10,26],[12,28],[12,30],[0.01,30]],'#DDF1FA',{m:'membrane'});
    K.lathe([[0.01,-29],[25.4,-29],[27.2,-27.2],[19.4,-10],[0.01,-10]],GR);
    K.lathe([[0.01,-10.4],[19.2,-10.4],[19.4,-9.2],[0.01,-9.2]],'#7FD08A');
    [[-9,-20,10],[4,-16,12],[-3,-13,14],[10,-24,8]].forEach(([x,y,z],i)=>K.sph(i%2?1.6:2.4,'#C8F3D0',{p:[x,y,z]}));
    K.lathe([[0.01,28],[9.6,28],[10.4,34],[11,40],[0.01,40]],WO);
    const rr=y=>28.5-(y+27)*(18.5/37),tl=Math.atan(18.5/37)*180/Math.PI;
    [-18,-8,2].forEach((y,i)=>{const ar=i==1?26:16;K.tor(rr(y)+0.3,0.32,'#7C8C99',{p:[0,y,0],r:[90,0,(70-ar/2)],arc:ar})});
    const y0=-16,r0=rr(y0),a=Math.asin(-10/r0);K.box(9,6,0.5,'#FFFFFF',{p:[Math.sin(a)*(r0+0.3),y0,Math.cos(a)*(r0+0.3)],r:[-tl,a*180/Math.PI,0],rad:0.6});
  },
  // Torre de destilación con platos, tuberías y válvulas
  'quimicaing.b'(K){
    K.cap(14,62,ST,{m:'metal'});
    for(let i=0;i<5;i++)K.tor(14.2,0.9,'#3A82C4',{p:[0,-24+i*12,0],r:[90,0,0]});
    K.tube([[-14,18,0],[-26,18,0],[-26,-10,0]],2.4,GY,{m:'metal',tension:0});K.cyl(4,4,3,RE,{p:[-26,-12,0]});
    K.tube([[14,-6,0],[28,-6,0],[28,-34,0]],2.4,GY,{m:'metal',tension:0});K.cyl(4,4,3,OR,{p:[28,-36,0]});
    K.cyl(18,18,4,'#5B6670',{p:[0,-46,0]});K.sph(4,OR,{p:[0,-26,13]});
  },
  // Globo de escritorio: esfera con continentes, eje inclinado, meridiano de latón y pie torneado
  'rrii.a'(K){
    // globo de escritorio: esfera con continentes, eje inclinado 23.5°, meridiano de latón y pie torneado
    const R=26,cy=10,tilt=-23.5,BRS='#C9A24A';
    const G=K.group({p:[0,cy,0],r:[0,0,tilt]});
    K.sph(R,'#4C8FCF',{parent:G});
    const k=Math.PI/180*R;
    const land=(poly)=>{const m=K.shape(poly.map(([lo,la])=>[lo*k,la*k]),[],0.6,GR,{bevel:0.2,parent:G});
      let g=m.geometry.toNonIndexed();const P=g.attributes.position.array,out=[];
      const sub=(A,B,C,d)=>{const e=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);const m1=Math.max(e(A,B),e(B,C),e(C,A));
        if(m1<1.4||d>7){out.push(...A,...B,...C);return}
        const mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2];const ab=mid(A,B),bc=mid(B,C),ca=mid(C,A);
        sub(A,ab,ca,d+1);sub(ab,B,bc,d+1);sub(ca,bc,C,d+1);sub(ab,bc,ca,d+1)};
      for(let i=0;i<P.length;i+=9)sub([P[i],P[i+1],P[i+2]],[P[i+3],P[i+4],P[i+5]],[P[i+6],P[i+7],P[i+8]],0);
      const v=new THREE.Vector3();for(let i=0;i<out.length;i+=3){const lo=out[i]/k,la=out[i+1]/k,r=R+0.12+out[i+2];
        v.setFromSphericalCoords(r,(90-la)*Math.PI/180,(lo+20)*Math.PI/180);out[i]=v.x;out[i+1]=v.y;out[i+2]=v.z}
      const ng=new THREE.BufferGeometry();ng.setAttribute('position',new THREE.Float32BufferAttribute(out,3));
      const nn=new Float32Array(out.length);for(let i=0;i<out.length;i+=3){const l=Math.hypot(out[i],out[i+1],out[i+2]);nn[i]=out[i]/l;nn[i+1]=out[i+1]/l;nn[i+2]=out[i+2]/l}ng.setAttribute('normal',new THREE.BufferAttribute(nn,3));m.geometry.dispose();m.geometry=ng;m.userData.ink=1};
    land([[-165,65],[-140,70],[-95,71],[-78,62],[-58,52],[-66,44],[-80,32],[-81,25],[-97,19],[-84,10],[-78,8],[-92,15],[-106,22],[-117,32],[-125,46],[-136,58],[-160,58]]);
    land([[-52,61],[-22,70],[-24,81],[-58,81],[-70,76]]);
    land([[-80,9],[-60,11],[-35,-5],[-40,-22],[-57,-37],[-68,-54],[-75,-46],[-71,-18],[-81,-4]]);
    land([[-17,15],[-10,36],[-9,44],[-2,48],[5,58],[22,70],[60,72],[100,76],[140,72],[170,66],[160,58],[140,50],[122,38],[120,22],[108,12],[100,2],[95,15],[80,8],[72,20],[58,25],[51,12],[43,12],[40,-15],[32,-30],[20,-35],[12,-18],[9,4],[-8,5]]);
    land([[114,-22],[130,-12],[142,-11],[153,-27],[146,-39],[132,-32],[115,-34]]);
    // meridiano: medio aro de latón que pasa por los polos, con los pernos del eje
    K.tor(R+3.2,1.3,BRS,{m:'metal',parent:G,r:[0,0,-90],arc:180});
    [1,-1].forEach(s=>{K.cyl(1.1,1.1,4.4,BRS,{m:'metal',parent:G,p:[0,s*(R+1.4),0]});K.sph(1.7,BRS,{m:'metal',parent:G,p:[0,s*(R+3.2),0]})});
    // pie: del extremo de abajo del meridiano baja un cuello curvo a la base torneada
    const a=(tilt)*Math.PI/180,bx=-Math.sin(a)*-(R+3.2)*-1,by=cy-Math.cos(a)*(R+3.2);
    K.tube([[bx,by,0],[bx*0.55,by-5,0],[0,-33,0]],1.6,BRS,{m:'metal'});
    K.lathe([[0.01,-44],[17,-44],[18,-42.5],[16.5,-40.5],[9,-39],[5,-36.5],[3.2,-33],[0.01,-32]],'#7A5434',{m:'wood'});
    K.tor(16.8,0.9,BRS,{m:'metal',r:[90,0,0],p:[0,-41.2,0]});
  },
  // Pasaporte con escudo dorado
  'rrii.b'(K){
    K.box(54,74,8,NA,{rad:3});K.box(52,72,6,'#F4F2EC',{p:[1.4,0,0],rad:2});K.box(54,74,7,NA,{p:[0,0,0.6],rad:3,s:[1,1,1]});
    [4.3,-4.3].forEach(z=>{K.tor(11,1.2,GO,{m:'gold',p:[0,8,z]});K.box(22,1.6,0.6,GO,{m:'gold',p:[0,8,z],rad:0.4});K.box(1.6,22,0.6,GO,{m:'gold',p:[0,8,z],rad:0.4});
      K.box(30,2,0.6,GO,{m:'gold',p:[0,-18,z],rad:0.5});K.box(20,1.6,0.6,GO,{m:'gold',p:[0,-24,z],rad:0.5})});
  },
  // Maleta de viaje con asa, cintas, broches, ruedas y etiqueta
  'turismo.a'(K){
    K.box(70,54,28,OR,{p:[0,-4,0],rad:6});
    K.tube([[-14,23,0],[-14,32,0],[14,32,0],[14,23,0]],2.6,'#5E3A20',{tension:0.2});
    [-18,18].forEach(x=>{K.box(5,55,29,'#8A4A16',{p:[x,-4,0],rad:1.4});[14.8,-14.8].forEach(z=>K.box(6,5,1.4,ST,{m:'metal',p:[x,14,z],rad:0.8}))});
    [[-28,-14],[28,-14],[-28,14],[28,14]].forEach(([x,z])=>K.sph(3.4,BK,{p:[x,-33,z]}));
    K.box(14,10,1,WH,{p:[2,-8,14.6],rad:1});K.box(8,1,1.2,'#9AA3AC',{p:[2,-8,15],rad:0.3});
    K.box(30,22,1,'#C9661E',{p:[0,-4,-14.4],rad:2});[-8,8].forEach(x=>K.box(2,18,1.4,'#8A4A16',{p:[x,-4,-14.8],rad:0.6}));
  },

  // Silla de madera con respaldo de travesaños
  'disindustrial.a'(K){
    K.box(46,5,42,WO,{m:'wood',p:[0,0,0],rad:1.6});
    [[-19,-17],[19,-17],[-19,17],[19,17]].forEach(([x,z])=>K.box(4,36,4,'#8F5E30',{m:'wood',p:[x,-20,z],rad:1}));
    [-19,19].forEach(x=>K.box(4,44,4,'#8F5E30',{m:'wood',p:[x,24,-17],rad:1}));
    [36,26,16].forEach(y=>K.box(38,5,3,WO,{m:'wood',p:[0,y,-17],rad:1}));
    // travesaños en H, como en una silla de madera real: uno a cada lado entre las patas y uno al centro que los une
    [-19,19].forEach(x=>K.box(2.6,2.6,32,'#8F5E30',{m:'wood',p:[x,-27,0],rad:0.8}));
    K.box(36,2.4,2.4,'#8F5E30',{m:'wood',p:[0,-25,0],rad:0.8});
  },
  // Lámpara de escritorio articulada
  'disindustrial.b'(K){
    K.cyl(18,20,5,'#2B3540',{p:[0,-40,0]});
    K.tube([[0,-38,0],[-12,0,0]],2,ST,{m:'metal'});K.sph(3.4,GY,{m:'metal',p:[-12,0,0]});
    K.tube([[-12,0,0],[14,22,0]],2,ST,{m:'metal'});K.sph(3.4,GY,{m:'metal',p:[14,22,0]});
    // la pantalla sale de la articulación (antes quedaba suelta) y el foco va atornillado al fondo de la pantalla
    const h=K.group({p:[16.3,20.1,0],r:[0,0,-130]});K.lathe([[0.01,0],[6,0],[8,4],[16,16],[17,18],[0.01,6]].reverse(),YE,{parent:h});
    K.cyl(3.4,3.4,4,GY,{m:'metal',p:[0,7,0],parent:h});K.sph(5.2,'#FFF6CC',{p:[0,12.6,0],parent:h});
  },
  // Gráfica en ascenso que sale de una pila de monedas
  'economia.a'(K){
    // pila de monedas y, saliendo de ella, la flecha que sube (antes la moneda flotaba aparte)
    [[-28,-40,0],[-27,-35.6,0.6],[-28.6,-31.2,-0.4],[-27.4,-26.8,0.3]].forEach(p=>{K.cyl(12,12,4.4,GO,{m:'gold',p:p});K.tor(12,0.7,'#C9961E',{m:'gold',p:[p[0],p[1],p[2]],r:[90,0,0]})});
    K.tube([[-27,-25,0],[-12,-4,0],[0,-14,0],[24,20,0]],4,GR,{tension:0});
    K.cone(9,16,GR,{p:[30,27,0],r:[0,0,-43]});
  },
  // Billete con marco, retrato y signo de pesos
  'economia.b'(K){
    K.box(88,46,3,'#8CC47A',{rad:2});
    [1.8,-1.8].forEach(z=>{const g=K.group({p:[0,0,z],r:[0,z<0?180:0,0]});
      K.box(80,38,0.5,'#6BA85A',{rad:2,parent:g});K.box(76,34,0.6,'#9FD38C',{rad:2,parent:g});
      K.cyl(12,12,0.8,'#BFE3B0',{r:[90,0,0],parent:g});
      K.tube([[4,6,0.6],[0,8,0.6],[-4,6,0.6],[-3,2,0.6],[3,-1,0.6],[4,-5,0.6],[0,-8,0.6],[-4,-6,0.6]],1,'#2F6A2E',{parent:g});K.tube([[0,11,0.6],[0,-11,0.6]],0.9,'#2F6A2E',{parent:g});
      [[-32,-14],[32,14]].forEach(([x,y])=>K.cyl(4,4,0.8,'#BFE3B0',{p:[x,y,0],r:[90,0,0],parent:g}))});
  },
  // Gorro de chef con pliegues y banda
  'gastronomia.a'(K){
    // gorro de chef: banda plisada y el copete inflado que sale directo de la banda (antes flotaba encima)
    K.cyl(21,19,24,WH,{p:[0,-22,0]});
    for(let i=0;i<18;i++){const a=i/18*Math.PI*2;K.box(1.4,22,1.4,'#E4E0D6',{p:[Math.cos(a)*20.4,-22,Math.sin(a)*20.4],rad:0.6})}
    K.tor(20.6,1.8,WH,{p:[0,-10,0],r:[90,0,0]});
    K.sph(25,WH,{p:[0,0,0],s:[1,0.62,1]});
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2+0.2;K.sph(11.5,WH,{p:[Math.cos(a)*17,-3,Math.sin(a)*17]})}
    K.sph(14,WH,{p:[0,10,0]});
  },
  // Sartén con huevo estrellado y mango
  'gastronomia.b'(K){
    const g=K.group({r:[55,0,0]});
    K.lathe([[0.01,-4],[28,-4],[33,4],[31,5],[26,-1],[0.01,-1]],'#2B3540',{parent:g});
    K.cyl(14,14,1.6,WH,{p:[-2,0,2],parent:g,s:[1,1,0.8]});K.sph(6,YE,{p:[0,1,2],s:[1,0.6,1],parent:g});
    K.cyl(3,3,36,BR,{m:'wood',p:[48,2,0],r:[0,0,90],parent:g});
    [16,10].forEach(r=>K.tor(r,0.8,'#3A4652',{p:[0,-4.4,0],r:[90,0,0],parent:g}));K.box(10,0.8,3,'#5B6670',{p:[0,-4.6,0],parent:g,rad:0.3});
  },
  // Pluma fuente: plumín con ranura, alimentador, sección, aro y cuerpo largo
  'grafico.a'(K){
    // pluma fuente completa: plumín dorado con su ranura y el orificio de respiración, alimentador negro por debajo,
    // sección para los dedos, aro dorado, cuerpo largo y remate
    const g=K.group({r:[0,0,-35]});
    const nib=[[0.01,0],[12,0],[11,10],[7,24],[3,34],[0.01,38]],rn=y=>{for(let i=1;i<nib.length;i++)if(y<=nib[i][1]){const[a0,b0]=nib[i-1],[a1,b1]=nib[i];return a0+(a1-a0)*(y-b0)/(b1-b0)}return 0};
    K.ext('M-12 2 L12 2 C12 -9 9.6 -24 0 -46 C-9.6 -24 -12 -9 -12 2 Z',1.4,GO,{m:'gold',bevel:0.6,p:[0,0,1.6],parent:g});
    K.lathe([[0.01,-2],[9,-2],[7,10],[4,22],[0.01,27]],'#1E242B',{s:[1,1,0.3],p:[0,0,-2.4],parent:g});
    K.tube([[0,15,2.95],[0,45.4,2.95]],0.34,'#5A4210',{parent:g,nocap:true});
    K.cyl(1.7,1.7,0.4,'#5A4210',{p:[0,14,2.9],r:[90,0,0],parent:g});
    K.tube([[-7,7,2.95],[0,10,2.95],[7,7,2.95]],0.26,'#B8861C',{parent:g,nocap:true});
    K.cyl(10.5,12.4,16,'#1E242B',{p:[0,-8,0],parent:g});
    K.cyl(12.8,12.8,3,GO,{m:'gold',p:[0,-17.5,0],parent:g});
    K.cyl(12.4,12.4,52,'#22303D',{p:[0,-45,0],parent:g});
    K.cyl(12.6,12.6,2,GO,{m:'gold',p:[0,-68,0],parent:g});K.sph(12.4,'#22303D',{p:[0,-71,0],s:[1,0.4,1],parent:g});
  },

  // Dos engranes trabados (gris y naranja)
  'industrial.a'(K){
    // dos engranes que de verdad engranan: mismo paso de diente y los dientes de uno caen en los huecos del otro
    const gear=(cx,cy,rp,n,ph,col,hub)=>{const pa=2*Math.PI/n,ra=rp+3.4,rr=rp-3.8;let d='';
      for(let i=0;i<n;i++){const a=ph+i*pa;[[a-pa*0.31,rr],[a-pa*0.16,ra],[a+pa*0.16,ra],[a+pa*0.31,rr]].forEach(([t,r],j)=>{d+=(i===0&&j===0?'M':'L')+(Math.cos(t)*r).toFixed(2)+' '+(Math.sin(t)*r).toFixed(2)+' '})}
      K.ext(d+'Z',10,col,{m:'metal',bevel:1.2,p:[cx,cy,0]});
      K.cyl(hub,hub,13,'#5B6670',{m:'metal',p:[cx,cy,0],r:[90,0,0]});K.cyl(hub*0.45,hub*0.45,14,'#3A4048',{p:[cx,cy,0],r:[90,0,0]})};
    const th=-35*Math.PI/180,A=[-12,6],r1=24,r2=14,d=r1+r2+0.6,B=[A[0]+Math.cos(th)*d,A[1]+Math.sin(th)*d];
    gear(A[0],A[1],r1,12,th,ST,8);
    gear(B[0],B[1],r2,7,th+Math.PI+Math.PI/7,OR,5);
  },
  // Fábrica con techo de sierra, chimenea y humo
  'industrial.b'(K){
    K.box(70,30,36,'#B5583F',{p:[0,-14,0],rad:1});
    for(let i=0;i<3;i++){K.ext('M0 0 L22 -14 L22 0 Z',36,'#9A4430',{bevel:0.6,p:[-35+i*22,1,0]});K.box(0.6,10,32,GL,{p:[-13+i*22,7,0]})}
    K.cyl(5,6,52,'#9A4430',{p:[28,8,-8]});[0,10].forEach(y=>K.cyl(6.2,6.2,3,WH,{p:[28,14+y,-8]}));
    [[30,40,6],[36,48,8],[44,54,6]].forEach(([x,y,r])=>K.sph(r,'#D5DCE2',{p:[x,y,-8]}));
    for(let i=0;i<3;i++)K.box(10,8,1,YE,{p:[-22+i*18,-12,18.3],rad:1});K.box(12,16,1,'#5E3A20',{p:[-2,-21,18.3],rad:1});
    for(let i=0;i<3;i++)K.box(10,8,1,YE,{p:[-22+i*18,-12,-18.3],rad:1});
  },
  // Letra pi en 3D
  'matematicas.a'(K){
    K.box(76,12,14,BL,{p:[0,30,0],rad:5});
    K.ext('M-22 -28 H-10 V22 C-10 30 -16 34 -26 32 V22 C-22 22 -22 20 -22 18 Z',14,BL,{bevel:3});
    K.ext('M10 -28 H22 V16 C22 22 26 24 32 22 V32 C20 38 10 32 10 20 Z',14,BL,{bevel:3});
  },
  // Pizarrón de operaciones: + − × =
  'matematicas.b'(K){
    K.box(70,70,10,'#2F5E45',{rad:10});
    [5.4,-5.4].forEach(z=>{const g=K.group({p:[0,0,z]});
      K.box(16,4,2,WH,{p:[-16,16,0],rad:1.6,parent:g});K.box(4,16,2,WH,{p:[-16,16,0],rad:1.6,parent:g});
      K.box(16,4,2,WH,{p:[16,16,0],rad:1.6,parent:g});
      K.box(16,4,2,WH,{p:[-16,-16,0],r:[0,0,45],rad:1.6,parent:g});K.box(16,4,2,WH,{p:[-16,-16,0],r:[0,0,-45],rad:1.6,parent:g});
      K.box(16,4,2,WH,{p:[16,-12,0],rad:1.6,parent:g});K.box(16,4,2,WH,{p:[16,-20,0],rad:1.6,parent:g})});
  },
  // Brazo robótico industrial
  'mecatronica.a'(K){
    K.cyl(22,24,6,'#5B6670',{p:[0,-42,0]});K.cyl(14,14,10,OR,{p:[0,-34,0]});
    K.sph(7,'#3A4048',{p:[0,-26,0]});
    K.tube([[0,-26,0],[-10,4,0]],6,OR,{});K.sph(6,'#3A4048',{p:[-10,4,0]});
    K.tube([[-10,4,0],[18,22,0]],5,OR,{});K.sph(5,'#3A4048',{p:[18,22,0]});
    K.cyl(4,4,8,ST,{m:'metal',p:[24,26,0],r:[0,0,-60]});
    [-1,1].forEach(sd=>K.box(3,12,4,ST,{m:'metal',p:[30,30+sd*5,0],r:[0,0,-60+sd*20],rad:0.8}));
  },
  // Engrane con circuito
  'mecatronica.b'(K){
    K.cyl(34,34,12,ST,{m:'metal',r:[90,0,0]});
    for(let i=0;i<10;i++){const a=i/10*Math.PI*2;K.box(11,11,12,ST,{m:'metal',p:[Math.cos(a)*37,Math.sin(a)*37,0],r:[0,0,a*180/Math.PI],rad:1.6})}
    [6.4,-6.4].forEach(z=>{K.box(36,36,1,GR,{p:[0,0,z],rad:3});
      [[-8,8,16,0],[8,-6,0,14],[-10,-8,0,10]].forEach(([x,y,w,h])=>K.box(w||1.6,h||1.6,0.6,GO,{m:'gold',p:[x,y,z*1.12],rad:0.3}));
      K.box(12,12,1.6,'#2B3540',{p:[4,4,z*1.15],rad:1})});
  },
  // Etiqueta de precio con hilo y signo de pesos
  'mercadotecnia.b'(K){
    K.shape([[-12,0],[10,-24],[46,-24],[46,24],[10,24]],[circ(2,0,4.5,24)],8,YE,{bevel:2});
    [5,-5].forEach(z=>{const g=K.group({p:[28,0,z],r:[0,z<0?180:0,0]});K.tube([[6,10,0],[0,12,0],[-6,9,0],[-6,3,0],[2,-1,0],[6,-6,0],[2,-11,0],[-6,-9,0]],1.4,'#8A5F12',{parent:g});K.tube([[0,16,0],[0,-16,0]],1.2,'#8A5F12',{parent:g})});
    K.tube([[-1,0,0],[-10,10,4],[-20,22,4],[-30,26,0]],0.7,GY,{nocap:true});
  },
  // Vestido en gancho
  'moda.a'(K){
    K.tube([[-30,30,0],[0,40,0],[30,30,0]],1.4,ST,{m:'metal',tension:0});K.tube([[-30,30,0],[30,30,0]],1.4,ST,{m:'metal'});
    K.tube([[0,40,0],[0,46,0],[5,50,0],[8,46,0]],1.4,ST,{m:'metal'});
    K.lathe([[0.01,30],[10,30],[12,18],[9,6],[13,0],[34,-44],[0.01,-44]].reverse(),RE,{s:[1,1,0.55]});
    K.tor(10,1.6,PK,{p:[0,6,0],r:[90,0,0],s:[1.05,1,0.6]});
    [-6,6].forEach(x=>K.tube([[x,30,0],[x*1.4,36,0],[x*3,30,0]],1,RE,{}));
  },
  // Tijeras de costura con ojos rojos
  'moda.b'(K){
    [[-1,ST],[1,'#C9D0D6']].forEach(([sd,c])=>{const g=K.group({r:[0,0,sd*-22],p:[0,0,sd*1.4]});
      K.ext('M-3 0 L3 0 L1 -54 Z',2.4,c,{m:'metal',bevel:0.8,parent:g});
      K.tube([[0,0,0],[0,-10,0],[sd*-2,-16,0]],2.4,RE,{parent:g});K.tor(9,2.6,RE,{p:[sd*-6,-26,0],parent:g})});
    K.cyl(2.6,2.6,6,GY,{m:'metal',r:[90,0,0]});
  },

  // Portafolio de piel con asa, cierres y esquineros
  'negocios.a'(K){
    K.box(80,52,26,BR,{p:[0,-6,0],rad:4});K.box(81,4,27,'#6E4426',{p:[0,6,0],rad:1});
    K.tube([[-14,20,0],[-14,30,0],[14,30,0],[14,20,0]],2.8,'#5E3A20',{tension:0.2});
    [13.4,-13.4].forEach(z=>{[-24,24].forEach(x=>K.box(8,6,1.4,GO,{m:'gold',p:[x,6,z],rad:1}));});
    [[-38,18],[38,18],[-38,-30],[38,-30]].forEach(([x,y])=>[13,-13].forEach(z=>K.box(6,6,2,GO,{m:'gold',p:[x,y,z],rad:1.4})));
  },
  // Pelota de tenis con líneas de movimiento
  'o_pelota2.a'(K){
    K.sph(28,'#D9E85A',{});
    const a=0.75,b=0.25,c=2*Math.sqrt(a*b),P=[];
    for(let i=0;i<=72;i++){const t=i/72*Math.PI*2;const v=new THREE.Vector3(a*Math.cos(t)+b*Math.cos(3*t),a*Math.sin(t)-b*Math.sin(3*t),c*Math.sin(2*t)).normalize().multiplyScalar(28.3);P.push([v.x,v.y,v.z])}
    K.tube(P,1.3,WH,{closed:true});
  },


  // Puente colgante: torres, cables, tirantes, tablero y agua
  'civil.b'(K){
    K.box(96,4,14,'#B23A2E',{p:[0,-6,0],rad:1});
    // las torres bajan hasta el agua y se apoyan en su base de concreto (antes quedaban colgando sobre el agua)
    [-26,26].forEach(x=>{K.box(6,66,4,RE,{p:[x,7,5]});K.box(6,66,4,RE,{p:[x,7,-5]});[30,14,-2].forEach(y=>K.box(6,3,10,RE,{p:[x,y,0]}));
      K.box(12,6,18,'#C9C2B4',{p:[x,-25,0],rad:1.2})});
    [5,-5].forEach(z=>{const c=[[-48,-4,z]];for(let i=0;i<=20;i++){const x=-26+i*2.6;c.push([x,38-28*Math.sin(Math.PI*i/20),z])}c.push([48,-4,z]);
      K.tube([[-48,-4,z],[-26,38,z]],0.8,'#7A2A22',{nocap:true});K.tube(c.slice(1,-1),0.8,'#7A2A22',{nocap:true});K.tube([[26,38,z],[48,-4,z]],0.8,'#7A2A22',{nocap:true});
      for(let i=1;i<20;i+=2){const x=-26+i*2.6,y=38-28*Math.sin(Math.PI*i/20);K.cyl(0.35,0.35,y+4,'#7A2A22',{p:[x,(y-4)/2,z]})}});
    // los extremos del tablero llegan a tierra firme en cada orilla
    [-1,1].forEach(s=>K.box(10,22,18,'#C9C2B4',{p:[s*47,-17,0],rad:1.4}));
    K.box(100,4,40,BL,{p:[0,-26,0],rad:2,m:'glass'});
  },
  // Barco carguero con contenedores de colores y puente de mando
  'comext.a'(K){
    K.ext('M-46 0 H46 L36 22 H-40 Z',30,RE,{bevel:2});
    K.box(92,2,31,WH,{p:[0,0.5,0],rad:0.6});K.box(92,2,31.4,WH,{p:[0,-8,0],rad:0.6});
    const C=[OR,BL,GR,YE,RE,BL];
    for(let i=0;i<4;i++)for(let j=0;j<2;j++)K.box(16,10,12,C[(i+j*3)%6],{p:[-30+i*17,7,-7+j*14],rad:1});
    for(let i=0;i<3;i++)K.box(16,10,12,C[(i+2)%6],{p:[-22+i*17,17.4,0],rad:1});
    K.box(12,24,20,WH,{p:[38,13,0],rad:2});K.box(12.4,4,20.4,GL,{p:[38,20,0],rad:1});
    K.box(120,2,60,'#5FB4E8',{p:[0,-24,0],rad:1});
  },

  // Contenedor de carga corrugado con puertas y cerrojos
  'comext.b'(K){
    K.box(84,40,36,OR,{rad:1.2});
    for(let i=0;i<14;i++)[18.4,-18.4].forEach(z=>K.box(2.4,36,1,'#C9661E',{p:[-36+i*5.6,0,z],rad:0.4}));
    K.box(1,36,32,'#C9661E',{p:[42.4,0,0],rad:0.4});
    [-6,6].forEach(z=>K.cyl(0.9,0.9,34,ST,{m:'metal',p:[43,0,z]}));
    [[42,20,18],[-42,20,18],[42,-20,18],[-42,-20,18],[42,20,-18],[-42,20,-18],[42,-20,-18],[-42,-20,-18]].forEach(p=>K.box(5,5,5,'#9A4A16',{p,rad:1}));
  },
  // Micrófono de estudio con rejilla, soporte y base
  'comunicacion.a'(K){
    K.cap(13,22,ST,{m:'metal',p:[0,16,0]});
    // rejilla solo en la parte recta de la cápsula (las de arriba quedaban flotando sobre la punta redonda)
    for(let i=0;i<6;i++)K.tor(13.1,0.5,'#6B7884',{m:'metal',p:[0,9+i*3.4,0],r:[90,0,0]});
    K.cyl(13.4,13.4,4,BK,{p:[0,6,0]});
    // horquilla que abraza la cápsula, con sus perillas a los lados
    K.tor(16,2,BK,{arc:180,r:[0,0,180],p:[0,5,0]});
    [-1,1].forEach(s=>K.cyl(2.8,2.8,5,BK,{p:[s*14.6,5,0],r:[0,0,90]}));
    K.cyl(2.4,2.4,30,BK,{p:[0,-26,0]});K.cyl(16,18,4,BK,{p:[0,-42,0]});
  },
  // Periódico doblado con titular, foto y columnas
  'comunicacion.b'(K){
    K.box(60,78,4,'#F4F2EC',{rad:1});K.box(58,76,1,'#E9E6DE',{p:[4,-2,-2.6],rad:1});
    [[2.2,0],[-3.4,4]].forEach(([z,dx])=>{const g=K.group({p:[dx,-2*(dx>0),z],r:[0,z<0?180:0,0]});
      K.box(50,5,0.6,'#2B3540',{p:[0,30,0],rad:0.4,parent:g});K.box(22,16,0.6,'#A9B6C2',{p:[-12,12,0],rad:0.4,parent:g});
      for(let i=0;i<4;i++)K.box(20,1.4,0.6,'#8A939C',{p:[14,18-i*4,0],rad:0.3,parent:g});
      for(let i=0;i<7;i++)K.box(50,1.4,0.6,'#8A939C',{p:[0,-4-i*4.6,0],rad:0.3,parent:g})});
  },
  // Calculadora: pantalla con números, teclado de 20 teclas
  'contaduria.a'(K){
    K.box(54,80,10,'#4A5560',{rad:5});K.box(44,18,1,'#BFD8B0',{p:[0,24,5.2],rad:1.4});
    const t=K.group({p:[6,24,5.9]});[[-10,'M'],[-2,'M'],[6,'M']].forEach(([x])=>{});
    [-12,-4,4].forEach((x,i)=>{K.box(5,9,0.4,'#2F4A2F',{p:[x+8,24,5.9],rad:0.3})});
    for(let r=0;r<5;r++)for(let c=0;c<4;c++)K.box(9,7,3,c==3?(r==4?OR:'#9AA3AC'):WH,{p:[-15+c*10,8-r*9.5,5.4],rad:1.6});
    K.box(30,20,1,'#3A4048',{p:[0,-10,-5.4],rad:2});[[-20,-34],[20,-34],[-20,34],[20,34]].forEach(([x,y])=>K.cyl(3,3,2,'#2B3540',{p:[x,y,-5.6],r:[90,0,0]}));
  },
  // Recibo con borde dentado y renglones
  'contaduria.b'(K){

    // v131: ticket con renglones bien marcados, encabezado, total en verde y un $ grande
    const g=K.group({r:[0,0,-6]});
    const zig=[];for(let i=0;i<=10;i++)zig.push([-26+i*5.2,i%2?-46:-42]);
    K.shape([[-26,46],[26,46],...zig.reverse()],null,2.4,WH,{bevel:0.6,parent:g});
    [2.3,-2.3].forEach(z=>{
      K.box(34,4,0.5,'#3A4048',{p:[0,36,z],rad:0.6,parent:g});
      [24,16,8,0].forEach((y,i)=>{K.box(i%2?22:28,2.4,0.5,'#6E7882',{p:[-7+(i%2?-3:0),y,z],rad:0.5,parent:g});K.box(8,2.4,0.5,'#6E7882',{p:[15,y,z],rad:0.5,parent:g})});
      K.box(40,1,0.5,'#B9C0C7',{p:[0,-7,z],rad:0.3,parent:g});
      K.box(16,4,0.5,'#3A4048',{p:[-11,-15,z],rad:0.6,parent:g});K.box(14,4,0.5,'#2E8B45',{p:[12,-15,z],rad:0.6,parent:g});
      K.box(30,2,0.5,'#9AA3AC',{p:[0,-28,z],rad:0.4,parent:g});
    });
  },
  // Lupa con huella digital en el lente
  'criminologia.a'(K){
    // lupa de detective: aro, vidrio con su brillo y mango con virola (la huella dentro del vidrio se veía como una mancha)
    K.tor(26,4.4,'#3A4048',{});K.cyl(26,26,2,GL,{m:'glass',r:[90,0,0]});
    K.tor(17,1.6,'#FFFFFF',{arc:70,r:[0,0,105],p:[0,0,1.6]});K.sph(2,'#FFFFFF',{p:[-17.5,-4,1.6]});
    K.tube([[18,-18,0],[24,-24,0]],4,ST,{m:'metal'});K.tube([[24,-24,0],[46,-46,0]],5,'#2B3540',{});
  },
  // Placa de policía: escudo con estrella dorada
  'criminologia.b'(K){
    K.ext('M0 -46 C10 -40 24 -40 34 -42 C36 -10 30 22 0 46 C-30 22 -36 -10 -34 -42 C-24 -40 -10 -40 0 -46 Z',10,ST,{m:'metal',bevel:2.4});
    // placa de policía: estrella dorada de cinco puntas grande en el centro (antes era una moneda redonda con una estrellita)
    const st=(R,r)=>{let d='';for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,q=i%2?r:R;d+=(i?'L':'M')+(Math.cos(a)*q).toFixed(2)+' '+(Math.sin(a)*q).toFixed(2)+' '}return d+'Z'};
    [6.6,-6.6].forEach(z=>{K.ext('M0 -34 C8 -30 16 -30 24 -32 C24 -8 20 14 0 32 C-20 14 -24 -8 -24 -32 C-16 -30 -8 -30 0 -34 Z',1,'#2C5E91',{bevel:0.6,p:[0,0,z]});
      K.ext(st(17,7.4),2.4,GO,{m:'gold',bevel:0.8,p:[0,-2,z*1.22]});K.cyl(4,4,1,'#B8861C',{m:'gold',p:[0,-2,z*1.43],r:[90,0,0]})});
  },
  // Gráfica de barras con lupa
  'datos.a'(K){
    [[-26,20,BL],[-8,36,TE],[10,26,OR]].forEach(([x,h,c])=>K.box(14,h,14,c,{p:[x,-30+h/2,0],rad:2}));
    K.box(60,2,22,'#D5DCE2',{p:[-8,-31,0],rad:0.8});
    // la lupa recargada en las barras, con el mango apoyado en la base (antes flotaba arriba)
    K.tor(13,3,'#2B3540',{p:[2,6,10]});K.cyl(13,13,1.6,GL,{m:'glass',p:[2,6,10],r:[90,0,0]});K.tube([[13.3,-5.3,10],[20,-27.4,10]],3.4,'#2B3540',{});
  },
  // Gráfica de pastel con una rebanada levantada
  'datos.b'(K){
    const g=K.group({r:[-30,0,0]});
    const sec=(a0,a1,r)=>{const o=[[0,0]];for(let i=0;i<=32;i++){const a=a0+(a1-a0)*i/32;o.push([Math.cos(a)*r,Math.sin(a)*r])}return o};
    K.shape(sec(Math.PI*0.5,Math.PI*1.6,36),null,12,BL,{bevel:1.4,parent:g});
    K.shape(sec(Math.PI*1.6,Math.PI*2.25,36),null,12,TE,{bevel:1.4,parent:g});
    const mid=Math.PI*0.25;K.shape(sec(0,Math.PI*0.5,36).map(p=>p),null,12,YE,{bevel:1.4,parent:g,p:[Math.cos(mid)*8,Math.sin(mid)*8,6]});
  },


  // Dado con puntos en las seis caras
  'actuaria.a'(K){
    K.box(56,56,56,WH,{rad:9});
    // dado de verdad: caras opuestas suman 7 (5-2, 3-4, 1-6) y solo el uno es rojo y más grande
    const pip=n=>({1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]})[n];
    const faces=[[5,[0,0,28.2],[90,0,0]],[2,[0,0,-28.2],[90,0,0]],[3,[28.2,0,0],[0,0,90]],[4,[-28.2,0,0],[0,0,90]],[1,[0,28.2,0],[0,0,0]],[6,[0,-28.2,0],[0,0,0]]];
    faces.forEach(([n,p,r])=>{const g=K.group({p,r});pip(n).forEach(([a,b])=>K.cyl(n===1?7.5:5,n===1?7.5:5,1,n===1?RE:BK,{p:[a*14,0,b*14],parent:g}))});
  },
  // Cohete con ventanilla, aletas, franja y llama
  'aeroespacial.a'(K){
    K.lathe([[0.01,-26],[13,-26],[15,-10],[15,14],[12,28],[6,38],[0.01,42]],WH);
    K.lathe([[0.01,28],[12,28],[6,38],[0.01,42]].reverse().map(p=>p),RE,{s:[1.02,1,1.02]});
    // franja pintada al ras del cuerpo (antes era un aro encimado)
    K.cyl(15.15,15.15,5,RE,{p:[0,1,0]});
    K.cyl(6,6,4,ST,{m:'metal',p:[0,14,13.4],r:[90,0,0]});K.cyl(4.6,4.6,4.4,GL,{m:'glass',p:[0,14,13.6],r:[90,0,0]});
    // aletas abajo, como en un cohete real: nacen del cuerpo y bajan más allá de la tobera
    for(let i=0;i<3;i++){const g=K.group({r:[0,i*120,0]});K.ext('M0 0 L14 -14 L14 -26 L0 -20 Z',3,RE,{bevel:1,p:[12,-10,0],r:[180,0,0],parent:g})}
    K.cyl(9,12,8,GY,{m:'metal',p:[0,-30,0]});
    K.lathe([[0.01,-34],[9,-34],[7,-44],[0.01,-58]],OR);K.lathe([[0.01,-34],[5,-34],[4,-42],[0.01,-50]],YE,{s:[1.05,1.02,1.05]});
  },
  // Avión de pasajeros: fuselaje, alas, turbinas, cola y ventanillas
  'aeroespacial.b'(K){
    K.cap(8,70,WH,{r:[0,0,90]});
    K.box(10,1.6,74,'#E6ECEF',{p:[2,-2,0],r:[0,-20,0],rad:0.8,s:[1.6,1,1]});
    [-18,18].forEach(z=>K.cyl(3.6,3.6,12,GY,{m:'metal',p:[4,-6,z],r:[0,0,90]}));
    K.ext('M0 0 L12 -24 L20 -24 L16 0 Z',2,BL,{bevel:0.8,p:[-38,6,0]});
    K.box(6,1.2,28,'#E6ECEF',{p:[-38,4,0],r:[0,-20,0],rad:0.5});
    for(let i=0;i<9;i++)[8.1,-8.1].forEach(z=>K.cyl(1.2,1.2,0.6,'#2B4A6E',{p:[-22+i*6,2,z],r:[90,0,0]}));
    K.box(8,4,10,'#2B4A6E',{p:[39,2,0],rad:2});
  },
  // Hoja con tallo y nervaduras, y gota de rocío en forma de domo
  'ambiental.a'(K){
    // hoja delgada con su tallo, nervadura central y nervaduras curvas, y una gota de rocío: domo transparente
    // apoyado sobre la hoja, con su brillo
    const g=K.group({r:[0,0,-30]});const VN='#3F8F45';
    K.ext('M0 -44 C25 -28 28 10 0 44 C-28 10 -25 -28 0 -44 Z',2.6,GR,{bevel:1.2,parent:g});
    K.tube([[0,-56,-0.4],[0,-44,1.4],[0,0,2.2],[0,38,1.6]],1.2,VN,{parent:g});
    K.tube([[0,-44,-1.6],[0,0,-2.2],[0,38,-1.6]],1,VN,{parent:g});
    [-26,-12,2,16].forEach(y=>[1,-1].forEach(sd=>K.tube([[0,y,2.1],[sd*8,y+6,2.1],[sd*15,y+14,1.6]],0.55,VN,{parent:g,nocap:true})));
    K.sph(8,'#BFE5F7',{p:[-7,-6,2.2],s:[1,0.95,0.58],parent:g});
    K.sph(2.2,'#FFFFFF',{p:[-9.6,-3,5.8],s:[1,0.75,0.5],parent:g});K.sph(1,'#FFFFFF',{p:[-3.6,-10,5.6],parent:g});
  },
  // Aerogenerador: torre, góndola, rotor y tres aspas
  'ambiental.b'(K){
    K.cyl(2.4,4.6,80,WH,{p:[0,-10,0]});K.box(12,7,7,WH,{p:[0,32,-2],rad:2.4});K.sph(3.6,ST,{m:'metal',p:[0,32,3]});
    for(let i=0;i<3;i++){const g=K.group({p:[0,32,4],r:[0,0,i*120+10]});K.ext('M0 -2 C4 -10 4 -30 0 -40 C-2 -30 -3 -10 -2 -2 Z',1.8,WH,{bevel:0.6,parent:g})}
    K.cyl(16,16,3,GR,{p:[0,-51,0]});
  },
  // Pantalla de animación: tableta con pelota rebotando y lápiz
  'animacion.b'(K){
    K.box(76,54,6,'#2B3540',{rad:5});K.box(68,46,0.6,'#F3F6F8',{p:[0,0,3.2],rad:2});
    [[-20,-10,'#F4B4A8'],[-4,8,'#EE8F80'],[14,14,RE]].forEach(([x,y,c])=>K.sph(5,c,{p:[x,y,4],s:[1,1,0.4]}));
    K.tube([[-28,-16,3.4],[-14,10,3.4],[0,16,3.4],[14,14,3.4]],0.5,'#9AA3AC',{nocap:true});
    // lápiz acostado sobre la pantalla, con la punta donde termina el trazo (antes flotaba fuera de la tableta)
    K.tube([[34,-22,5.6],[20,6,5.6]],2.2,'#5B6670',{});K.tube([[20,6,5.6],[17.6,10.8,4.6]],1.2,BK,{});
    K.tube([[30.4,-14.8,5.6],[31.6,-17.2,5.6]],2.5,'#8994A0',{nocap:true});
    K.cyl(3,3,1,'#5B6670',{p:[-28,18,-3.4],r:[90,0,0]});K.cyl(6,6,0.8,'#3A4652',{p:[0,0,-3.2],r:[90,0,0]});
  },
  // Casa con plano: casa sobre un plano enrollado
  'arquitectura.b'(K){
    K.box(80,2,46,BL,{p:[0,-26,0],rad:0.8});K.cyl(5,5,46,'#5B9BD8',{p:[-40,-22,0],r:[90,0,0]});
    [[-16,10],[-4,16]].forEach(([z,w])=>K.box(w*2,0.4,1,'#EAF4FB',{p:[-6,-24.6,z],rad:0.2}));
    K.box(40,30,30,CR,{p:[6,-9,0],rad:1});
    const A=Math.atan2(20,24)*180/Math.PI,L=Math.hypot(24,20);
    K.box(L,2.4,36,RE,{p:[-6,15,0],r:[0,0,A],rad:0.8});K.box(L,2.4,36,RE,{p:[18,15,0],r:[0,0,-A],rad:0.8});
    [15.2,-15.2].forEach(z=>K.ext('M-20 0 L20 0 L0 -20 Z',0.6,CR,{bevel:0,p:[6,6,z]}));
    K.box(10,16,1,'#8A5A36',{p:[12,-16,15.4],rad:0.4});K.box(10,8,1,GL,{p:[-4,-6,15.4],rad:0.4});
    K.box(10,8,1,GL,{p:[14,-6,-15.4],rad:0.4});K.box(10,8,1,GL,{p:[-4,-6,-15.4],rad:0.4});
  },
  // Microscopio: base, brazo, platina, lámpara, revólver con objetivos y perillas
  'biologia.a'(K){
    K.box(48,6,30,NA,{p:[0,-38,0],rad:2});
    K.tube([[14,-34,0],[18,-10,0],[14,14,0],[4,26,0]],5,NA,{});
    // platina unida al brazo, lámpara sobre la base, objetivos colgando del revólver y perillas pegadas al brazo
    K.box(36,3,24,'#2B3540',{p:[-4,-10,0],rad:1});
    K.cyl(5,6,8,'#2B3540',{p:[-6,-31,0]});K.cyl(4.2,4.2,1.4,'#FFF1B0',{p:[-6,-26.6,0]});
    const t=K.group({p:[-1,18,0],r:[0,0,28]});K.cyl(5,5,34,WH,{parent:t,p:[0,8,0]});K.cyl(4,3,10,BK,{parent:t,p:[0,28,0]});K.cyl(6,6,4,ST,{m:'metal',parent:t,p:[0,-10,0]});
    [[1.8,-1.5,9],[6.6,-0.4,7]].forEach(([x,y,h])=>K.cyl(1.9,1.4,h,ST,{m:'metal',p:[x,y+(9-h)/2+3,0]}));
    K.cyl(4,4,4,GY,{m:'metal',p:[18,-12,6.6],r:[90,0,0]});K.cyl(4,4,4,GY,{m:'metal',p:[18,-12,-6.6],r:[90,0,0]});
  },
  // Doble hélice de ADN con peldaños
  'biotec.a'(K){
    const A=[],B=[];for(let i=0;i<=40;i++){const t=i/40*Math.PI*3,y=-44+i*2.2;A.push([Math.cos(t)*16,y,Math.sin(t)*16]);B.push([-Math.cos(t)*16,y,-Math.sin(t)*16])}
    K.tube(A,3,BL,{});K.tube(B,3,RE,{});
    for(let i=2;i<40;i+=3)K.tube([A[i],B[i]],1.2,i%2?YE:GR,{nocap:true});
  },
  // Matraz con tierra y brote
  'biotec.b'(K){
    K.lathe([[0.01,-30],[28,-30],[30,-27],[10,14],[10,30],[12,32],[0.01,32]],'#DDF1FA',{m:'membrane'});
    K.cyl(23,27,9,'#8A5A36',{p:[0,-24.5,0]});
    K.tube([[0,-20,0],[0,-8,0],[2,0,0]],1.2,'#2F7F3E',{});
    K.ext('M0 0 C-6 -6 -14 -6 -18 0 C-14 4 -6 4 0 0 Z',1.4,GR,{bevel:0.6,p:[1,-4,0],r:[0,0,30]});K.ext('M0 0 C6 -6 14 -6 18 0 C14 4 6 4 0 0 Z',1.4,GR,{bevel:0.6,p:[2,0,0],r:[0,0,-30]});
    K.cyl(11,11,6,ST,{m:'metal',p:[0,35,0]});
  },
  // Escudo con candado
  'ciberseguridad.a'(K){
    K.ext('M0 -48 L36 -36 V-6 C36 22 20 38 0 48 C-20 38 -36 22 -36 -6 V-36 Z',14,BL,{bevel:3});
    [9.6,-9.6].forEach(z=>{K.box(26,22,5,GO,{m:'gold',p:[0,-6,z],rad:3});K.tube([[-8,4,z],[-8,12,z],[0,18,z],[8,12,z],[8,4,z]],2.2,ST,{m:'metal'});K.cyl(2.6,2.6,1,'#7A5A1A',{p:[0,-4,z+Math.sign(z)*2.6],r:[90,0,0]})});
  },
  // Claqueta con brazo de rayas y bisagra
  'cine.a'(K){
    K.box(70,48,6,'#2B3540',{p:[0,-10,0],rad:2});
    [[18,'#FFFFFF'],[6,'#FFFFFF'],[-6,'#FFFFFF']].forEach(([y,c])=>{});
    [3.2,-3.2].forEach(z=>{[-4,-14].forEach(y=>K.box(60,1.6,0.6,WH,{p:[0,y,z],rad:0.4}))});
    const arm=K.group({p:[-35,18,0],r:[0,0,14]});K.box(70,10,6,'#2B3540',{p:[35,0,0],rad:1.5,parent:arm});
    for(let i=0;i<5;i++)K.box(6,10.4,6.4,WH,{p:[8+i*14,0,0],r:[0,0,-30],rad:0.4,parent:arm});
    const b=K.group({p:[0,10,0]});for(let i=0;i<5;i++)K.box(6,8.4,6.4,WH,{p:[-27+i*14,4,0],r:[0,0,30],rad:0.4,parent:b});K.box(70,8,6,'#2B3540',{p:[0,4,0],rad:1.5,parent:b});
    K.cyl(3,3,7,ST,{m:'metal',p:[-35,18,0],r:[90,0,0]});
  },
  // Cámara de cine con dos rollos, cuerpo y lente
  'cine.b'(K){
    K.box(54,32,22,'#4A5560',{p:[-6,-10,0],rad:4});
    [[-20,22],[10,20]].forEach(([x,r])=>{K.cyl(r/1.4,r/1.4,8,BK,{p:[x,18,0],r:[90,0,0]});for(let i=0;i<5;i++)[4.2,-4.2].forEach(z=>K.box(1.4,r*1.2,0.6,'#5B6670',{p:[x,18,z],r:[0,0,i*36],rad:0.3}));K.cyl(2.4,2.4,9,ST,{m:'metal',p:[x,18,0],r:[90,0,0]})});
    K.cyl(8,12,16,BK,{p:[28,-10,0],r:[0,0,90]});K.cyl(9,9,1,'#7FC8F0',{m:'glass',p:[36.6,-10,0],r:[0,0,90]});
    K.box(10,6,1,RE,{p:[-18,-4,11.3],rad:1});K.box(24,8,16,BK,{p:[-6,-30,0],rad:2});
  },

  // Huella de pata: cojinete en domo con tres lóbulos y cuatro dedos ovalados en arco
  'veterinaria.a'(K){
    // v139: huella de pata limpia, como el ícono que todos reconocen: cojinete principal en domo con tres lóbulos abajo
    // (una sola pieza extruida, no esferas encimadas) y cuatro dedos ovalados en arco; ligeramente inclinada para verle el volumen
    const PAD='#5E3B28',HL='#86593F';
    const G=K.group({r:[10,0,0],p:[0,0,0]});
    K.ext('M -15 -7 C -8 -13 8 -13 15 -7 C 20 -2 23.5 6 23 12 C 22.5 20 16.5 25 11.5 21.5 C 9 19.6 7.6 12.5 5.6 12.5 C 3.6 12.5 3 23.5 0 23.5 C -3 23.5 -3.6 12.5 -5.6 12.5 C -7.6 12.5 -9 19.6 -11.5 21.5 C -16.5 25 -22.5 20 -23 12 C -23.5 6 -20 -2 -15 -7 Z',6,PAD,{parent:G,p:[0,-10,0],bevel:2.4});
    K.sph(4,HL,{parent:G,p:[-9,-2,5.2],s:[1.4,0.55,0.25],r:[0,0,20]});
    [[-23.5,13,28],[-9,24.5,9],[9,24.5,-9],[23.5,13,-28]].forEach(([x,y,r])=>{
      K.sph(7.2,PAD,{parent:G,p:[x,y,0],s:[0.86,1.12,0.55],r:[0,0,r]});
      K.sph(2.4,HL,{parent:G,p:[x-1.6,y+2.6,3.6],s:[1,0.7,0.25],r:[0,0,r]})});
  },
  // Cabeza de perro de frente: hocico blanco, nariz negra grande, lengua, ojos con brillo y orejas largas caídas
  'o_perro.a'(K){
    // v139: cabeza de perro de frente, estilo caricatura (como 🐶): cabeza color miel, franja blanca de la frente al hocico,
    // hocico blanco que sobresale, nariz negra grande y brillante, boca sonriente con la lengua de fuera, ojos con brillo,
    // cejas claras y orejas largas color café que caen a los lados
    const C='#D49A5C',WT='#FFF4E4',EAR='#7A4A28',NO='#231B18',INK='#3A2618';
    const A=21,B=20,Cz=19;
    const sz=(x,y)=>{const u=x/A,v=(y-3)/B,t=1-u*u-v*v;return t>0?Cz*Math.sqrt(t):0};
    K.sph(21,C,{p:[0,3,0],s:[1.000,0.952,0.905]});
    // franja blanca de la frente
    K.sph(10,WT,{p:[0,10,10.6],s:[0.460,1.000,0.800]});
    // hocico
    K.sph(12.5,WT,{p:[0,-8,12],s:[1.000,0.720,0.840]});
    // nariz
    K.sph(5.2,NO,{p:[0,-3,22],s:[1.000,0.692,0.654]});K.sph(1.3,'#FFFFFF',{p:[-2,-1.6,24.6],s:[1.4,0.8,0.5]});
    // boca y lengua
    K.tube([[0,-6.4,22],[0,-9.4,21.4]],0.55,INK,{});
    K.tube([[-6.6,-9.6,19.4],[-3.4,-11.6,21],[0,-9.4,21.6],[3.4,-11.6,21],[6.6,-9.6,19.4]],0.55,INK,{});
    K.sph(3.8,'#E8707E',{p:[1.4,-14,19.2],s:[0.789,1.000,0.421],r:[0,0,-8]});K.tube([[1.4,-11.8,20.6],[1.6,-16,20.4]],0.28,'#C4505E',{nocap:true});
    // ojos y cejas
    [-1,1].forEach(sd=>{const x=sd*8.2,y=6.5,z=sz(x,y)-1.2;K.sph(3.6,'#201610',{p:[x,y,z],s:[1,1.1,0.8]});K.sph(1.2,'#FFFFFF',{p:[x-1.2,y+1.4,z+2.6]});
      K.sph(3.2,'#F2D7AE',{p:[sd*8.8,12,sz(sd*8.8,12)-0.6],s:[1.000,0.437,0.500],r:[0,0,sd*-10]})});
    // orejas largas que caen a los lados
    [-1,1].forEach(sd=>{const e=K.group({p:[sd*17,15,-2],r:[0,sd*-10,sd*-14]});
      K.sph(16,EAR,{parent:e,p:[sd*3,-13,0],s:[0.450,1.000,0.287]})});
  },
  // Cabeza de gato naranja atigrado de frente: orejas con interior rosa, ojos grandes, hocico blanco, nariz rosa y bigotes
  'o_gato.a'(K){
    // v139: cabeza de gato de frente, estilo caricatura (como 🐱): gato naranja atigrado, cabeza ancha, orejas en punta con
    // interior rosa, ojos grandes verdes con pupila ovalada y brillo, hocico blanco de dos bolitas, nariz rosa en triángulo,
    // boca en «w», bigotes oscuros y tres rayas en la frente
    const C='#F0A04B',DK='#C86E22',WT='#FFF6EA',PK='#F28FA0',INK='#3A2618';
    const A=25,B=21,Cz=19;
    const sz=(x,y)=>{const u=x/A,v=(y-2)/B,t=1-u*u-v*v;return t>0?Cz*Math.sqrt(t):0};
    K.sph(25,C,{p:[0,2,0],s:[1.000,0.840,0.760]});
    [-1,1].forEach(sd=>K.sph(10,C,{p:[sd*15,-8,6],s:[1.1,0.8,0.9]}));
    // orejas
    [-1,1].forEach(sd=>{const e=K.group({p:[sd*15,17,-1],r:[-6,sd*-14,sd*-14]});
      K.ext('M-10 0 Q-6 -10 -1.2 -18.5 Q0 -20 1.2 -18.5 Q6 -10 10 0 Z',6,C,{parent:e,bevel:2});
      K.ext('M-6 -1 Q-3.5 -8 -0.8 -13 Q0 -14 0.8 -13 Q3.5 -8 6 -1 Z',1.2,PK,{parent:e,p:[0,0,4],bevel:0.6})});
    // rayas de la frente
    [[-6.5,17,14],[0,18.5,0],[6.5,17,-14]].forEach(([x,y,r])=>K.sph(2.2,DK,{p:[x,y,sz(x,y)-1.5],s:[0.75,2.1,0.75],r:[-35,0,r]}));
    [-1,1].forEach(sd=>[0,1].forEach(i=>{const x=sd*(21-i*1),y=6-i*6;K.tube([[x,y,sz(x,y)-0.5],[x-sd*4.5,y-1,sz(x-sd*4.5,y-1)-0.3]],0.85,DK,{})}));
    // ojos grandes
    [-1,1].forEach(sd=>{const x=sd*9,y=4,z=sz(x,y)-2.2;const o=K.group({p:[x,y,z],r:[0,sd*18,0]});
      K.sph(6.4,'#FFFFFF',{parent:o,s:[1,1.12,0.5]});K.sph(5.2,'#8BC34A',{parent:o,p:[0,-0.2,1.2],s:[1,1.1,0.5]});
      K.sph(3.2,'#1A1A1A',{parent:o,p:[0,-0.2,2.4],s:[0.62,1.15,0.45]});K.sph(1.4,'#FFFFFF',{parent:o,p:[-1.7,2,3.4]});K.sph(0.7,'#FFFFFF',{parent:o,p:[1.4,-2,3.3]})});
    // hocico: dos bolitas blancas y la barbilla
    [-1,1].forEach(sd=>K.sph(5.6,WT,{p:[sd*4.6,-8,15.4],s:[1,0.82,0.75]}));
    K.sph(4,WT,{p:[0,-13,13],s:[1.1,0.75,0.8]});
    // nariz y boca
    K.ext('M-3.2 0 Q0 0.8 3.2 0 Q1.2 -3 0 -3.4 Q-1.2 -3 -3.2 0 Z',2,PK,{p:[0,-3.4,19.2],bevel:0.8});
    K.tube([[0,-6.6,20.2],[0,-8,20.2]],0.3,'#B5705A',{});
    K.tube([[-3.6,-9.4,19.8],[-1.8,-9.9,20.4],[0,-8.3,20.5],[1.8,-9.9,20.4],[3.6,-9.4,19.8]],0.3,'#B5705A',{});
    // bigotes oscuros, tres por lado, saliendo del hocico
    [-1,1].forEach(sd=>[-1,1].forEach(i=>K.tube([[sd*9,-8.6+i*1.2,17.6],[sd*16,-8.2+i*2.2,16.8],[sd*23,-8.4+i*3.6,14.4]],0.32,'#FBF6EE',{nocap:true})));
  },
  // Collar plano con hebilla, agujeros, argolla y placa
  'o_collar.a'(K){
    // collar de perro: correa plana de nylon (no un aro redondo) un poco inclinada para verle la cara, hebilla de metal
    // con su pasador, agujeros, y la argolla con la placa colgando
    const G=K.group({r:[-60,0,0]});
    K.lathe([[26.6,-4.2],[27.2,-5],[29,-5],[29.6,-4.2],[29.6,4.2],[29,5],[27.2,5],[26.6,4.2],[26.6,-4.2]],RE,{parent:G});
    [-4.6,4.6].forEach(y=>K.tor(29.65,0.35,'#B23A2E',{p:[0,y,0],r:[90,0,0],parent:G}));
    const fr=K.group({p:[0,0,30.4],parent:G});
    K.box(15,2.2,1.6,ST,{m:'metal',p:[0,6.4,0],rad:0.6,parent:fr});K.box(15,2.2,1.6,ST,{m:'metal',p:[0,-6.4,0],rad:0.6,parent:fr});
    K.box(2.2,15,1.6,ST,{m:'metal',p:[-6.4,0,0],rad:0.6,parent:fr});K.box(2.2,15,1.6,ST,{m:'metal',p:[6.4,0,0],rad:0.6,parent:fr});
    K.box(10,1.3,1.3,'#C9D0D6',{m:'metal',p:[1.6,0,0.6],rad:0.5,parent:fr});
    [24,34,44,54].forEach(d=>{const a=d*Math.PI/180;K.sph(1.25,'#5A1C16',{p:[Math.sin(a)*29.2,0,Math.cos(a)*29.2],parent:G})});
    K.tor(4,1.1,ST,{m:'metal',p:[0,-27.6,-14],r:[0,0,0]});
    K.cyl(10,10,2.2,GO,{m:'gold',p:[0,-41,-14],r:[90,0,0]});K.tor(10,0.6,'#C99A2A',{m:'gold',p:[0,-41,-12.9]});
    K.ext('M-4 -2 L0 -6 L4 -2 L0 3 Z',0.6,'#B8861C',{m:'gold',bevel:0.3,p:[0,-41,-12.6]});
  },

  // Plato de acero para mascota con croquetas
  'o_platom.a'(K){
    // plato hondo de mascota con un montón de croquetas encima de la comida (antes flotaban sobre el plato vacío)
    K.lathe([[0.01,-12],[30,-12],[34,-10],[40,8],[40,11],[37,12],[33,2],[0.01,-2]],BL);
    K.tor(38.6,2.2,'#5E9BD6',{p:[0,10.6,0],r:[90,0,0]});
    K.sph(30,'#8A5530',{p:[0,-2,0],s:[1.05,0.3,1.05]});
    const surf=R=>-2+9*Math.sqrt(Math.max(0,1-(R/31.5)**2));
    let n=0;for(let ring=0;ring<4;ring++){const R=ring*8,cnt=ring?ring*7:1;for(let i=0;i<cnt;i++){const a=i/cnt*Math.PI*2+ring;n++;
      K.sph(3.6,n%3?'#9A6438':'#6E4426',{p:[Math.cos(a)*R,surf(R)+1.4,Math.sin(a)*R],s:[1,0.72,1],r:[n*20,n*35,0]})}}
  },
  // Monitor de signos vitales con onda, base y perillas
  'biomedica.b'(K){
    K.box(76,52,22,'#5B6670',{p:[0,8,0],rad:5});K.box(58,38,1,'#13283B',{p:[-6,10,11.2],rad:2});
    K.tube([[-32,8,12],[-20,8,12],[-16,18,12],[-11,-4,12],[-7,12,12],[-4,8,12],[18,8,12]],1,'#5BE07A',{tension:0});
    [16,4,-8].forEach(y=>K.cyl(3,3,3,'#3A4048',{p:[30,y,11],r:[90,0,0]}));
    K.box(30,6,26,GY,{p:[0,-21,0],rad:2});K.box(60,4,1,'#3A4048',{p:[0,28,-11.4],rad:1});
    for(let i=0;i<5;i++)K.box(40,2,1,'#3A4048',{p:[0,18-i*6,-11.3],rad:0.6});K.box(18,8,3,'#4A5560',{p:[0,-6,-12],rad:2});
  },
  // Marcapasos plano de titanio con cabezal, grabado y cable
  'o_marcapasos.a'(K){
    // marcapasos: carcasa plana de titanio con forma de D, cabezal transparente arriba con los conectores,
    // grabado láser y el cable delgado que sale enroscado
    K.ext('M-22 -10 L-22 8 C-22 22 -10 27 0 27 C10 27 22 22 22 8 L22 -10 C22 -14 18 -16 14 -16 L-14 -16 C-18 -16 -22 -14 -22 -10 Z',7,'#C3CBD3',{m:'metal',bevel:2});
    K.box(30,12,8,'#EEF4F6',{m:'glass',p:[0,-21.5,0],rad:3.4});
    [-7,5].forEach(x=>{K.cyl(2.2,2.2,9,'#9AA6B2',{m:'metal',p:[x,-21.5,0],r:[0,0,90]})});
    K.box(14,1,0.4,'#8E99A4',{p:[0,4,5.3],rad:0.2});K.box(20,1,0.4,'#8E99A4',{p:[0,8,5.3],rad:0.2});K.box(10,1,0.4,'#8E99A4',{p:[0,12,5.3],rad:0.2});
    K.tube([[15,-23,0],[26,-27,1],[33,-18,3],[32,2,4],[22,20,3],[4,30,1],[-14,32,-1],[-30,26,-2],[-36,12,-2]],1.1,'#4A5866',{});
    K.cyl(1.4,1.4,4,'#C9D0D6',{m:'metal',p:[-36.6,9.6,-2],r:[0,0,-15]});
  },
  // Silla de ruedas
  'o_silla.a'(K){
    [-1,1].forEach(sd=>{const z=sd*14;K.tor(24,1.6,BK,{p:[-4,-6,z]});K.tor(20,0.8,ST,{m:'metal',p:[-4,-6,z+sd*2]});
      for(let i=0;i<8;i++){const a=i/8*Math.PI*2;K.tube([[-4,-6,z],[-4+Math.cos(a)*23,-6+Math.sin(a)*23,z]],0.4,GY,{m:'metal',nocap:true})}
      K.cyl(4,4,3,BK,{p:[24,-26,z*0.9],r:[90,0,0]});K.tube([[18,0,z*0.9],[24,-22,z*0.9]],1.2,ST,{m:'metal'});
      K.tube([[-14,36,z],[-12,6,z],[18,0,z]],1.3,ST,{m:'metal',tension:0.1});K.tube([[-14,36,z],[-22,38,z]],1.6,BK,{})});
    K.box(30,4,28,BL,{p:[2,4,0],rad:2});K.box(4,26,28,BL,{p:[-13,20,0],r:[0,0,-6],rad:2});
  },
  // Grupo de tres personas
  'sociologia.a'(K){
    // tres personas paradas hombro con hombro (antes las de los lados flotaban detrás)
    [[0,6,4,BL,1],[-21,0,-2,OR,0.85],[21,0,-2,GR,0.85]].forEach(([x,y,z,c,k])=>{K.sph(11*k,c,{p:[x,y+24*k,z]});K.cap(15*k,10*k,c,{p:[x,y-6*k,z],s:[1,1,0.7]})});
  },
  // Dos burbujas de diálogo con líneas de texto
  'sociologia.b'(K){
    K.ext('M-34 -36 H10 C16 -36 18 -32 18 -26 V-6 C18 0 16 4 10 4 H-16 L-26 14 V4 H-34 C-40 4 -42 0 -42 -6 V-26 C-42 -32 -40 -36 -34 -36 Z',10,BL,{bevel:2,p:[0,0,-6]});
    K.ext('M-6 -2 H34 C40 -2 42 2 42 8 V28 C42 34 40 38 34 38 H28 V48 L18 38 H-6 C-12 38 -14 34 -14 28 V8 C-14 2 -12 -2 -6 -2 Z',10,OR,{bevel:2,p:[2,0,8]});
    [[-30,24,22],[-30,18,14]].forEach(([x,y,w])=>K.box(w,2.4,1,WH,{p:[x+w/2,y,1.4],rad:1}));
    [[-6,-12,30],[-6,-20,20]].forEach(([x,y,w])=>K.box(w,2.4,1,WH,{p:[x+w/2,y,15.6],rad:1}));
    [[-30,24,22],[-30,18,14]].forEach(([x,y,w])=>K.box(w,2.4,1,WH,{p:[x+w/2,y,-13.6],rad:1}));
    [[-6,-12,30],[-6,-20,20]].forEach(([x,y,w])=>K.box(w,2.4,1,WH,{p:[x+w/2,y,0.2],rad:1}));
  },
  // Chispa de cuatro puntas
  'o_chispa.a'(K){
    // una sola chispa de cuatro puntas, gruesa y redondeada (las dos chicas se atravesaban con la grande)
    const st='M0 -44 C3 -11 11 -3 44 0 C11 3 3 11 0 44 C-3 11 -11 3 -44 0 C-11 -3 -3 -11 0 -44 Z';
    K.ext(st,14,PU,{bevel:4});
  },
  // Robot: cabeza con visor, ojos, antena, orejas y rejilla
  'ia.a'(K){
    K.box(64,52,46,ST,{m:'metal',rad:12});K.box(50,24,4,'#2B3540',{p:[0,4,22],rad:8});
    [-12,12].forEach(x=>{K.sph(6,'#5BD3F5',{p:[x,4,24],s:[1,1,0.5]})});
    for(let i=0;i<5;i++)K.box(2,8,2,'#3A4048',{p:[-10+i*5,-16,23],rad:0.6});
    K.cyl(1.6,1.6,14,GY,{m:'metal',p:[0,32,0]});K.sph(5,RE,{p:[0,41,0]});
    [-1,1].forEach(sd=>K.cyl(8,8,8,GY,{m:'metal',p:[sd*35,0,0],r:[0,0,90]}));
    K.box(30,24,2,'#8994A0',{p:[0,2,-23.4],rad:3});for(let i=0;i<4;i++)K.box(22,1.6,1,'#5B6670',{p:[0,10-i*5,-24.6],rad:0.5});[-10,10].forEach(x=>K.cyl(1.6,1.6,1,'#5B6670',{p:[x,-14,-23.6],r:[90,0,0]}));
  },
  // Chip con patas en los cuatro lados
  'electronica.a'(K){
    K=Object.assign({},K);const G=K.group({r:[55,0,0]});const o=K;['box','cyl'].forEach(f=>{const fn=o[f];K[f]=(...a)=>{const op=a[a.length-1];op.parent=op.parent||G;return fn(...a)}});
    K.box(54,10,54,'#2B3540',{rad:3});K.cyl(3,3,1,'#5B6670',{p:[-18,5.2,-18]});
    for(let i=0;i<5;i++){const t=-18+i*9;[[t,0,31,0],[t,0,-31,0],[31,0,t,90],[-31,0,t,90]].forEach(([x,y,z,r])=>{K.box(4,2,10,'#C9D0D6',{m:'metal',p:[x,-1,z],r:[0,r,0],rad:0.5});K.box(4,6,2,'#C9D0D6',{m:'metal',p:[x+(r?Math.sign(x)*4:0),-4,z+(r?0:Math.sign(z)*4)],r:[0,r,0],rad:0.5})})}
  },
  // Placa de circuito con chip, componentes y pistas
  'electronica.b'(K){
    K=Object.assign({},K);const G=K.group({r:[55,0,0]});const o=K;['box','cyl'].forEach(f=>{const fn=o[f];K[f]=(...a)=>{const op=a[a.length-1];op.parent=op.parent||G;return fn(...a)}});
    K.box(80,4,62,'#2F8F4E',{rad:2});
    [[-20,-14,24,0],[-8,10,0,20],[10,-20,30,0],[30,-4,0,18]].forEach(([x,z,w,d])=>K.box(w||1.6,0.5,d||1.6,'#E3B54A',{m:'gold',p:[x,2.2,z],rad:0.2}));
    K.box(18,4,18,'#2B3540',{p:[0,4,0],rad:1});
    K.cyl(4,4,10,'#3A82C4',{p:[24,7,16]});K.cyl(3,3,8,'#1F1F1F',{p:[-26,6,16]});
    K.box(10,3,4,'#D9B48A',{p:[-22,3.6,-18],rad:1.4});
    [[-36,-27],[36,-27],[-36,27],[36,27]].forEach(([x,z])=>K.cyl(2.4,2.4,4.4,'#1F5E36',{p:[x,0,z]}));
    for(let i=0;i<24;i++)K.cyl(1.2,1.2,0.8,'#C9D0D6',{m:'metal',p:[-30+(i%8)*8.5,-2.4,-20+Math.floor(i/8)*20]});
  },
  // Rayo
  'electrica.a'(K){
    K.ext('M8 -46 L-24 6 L-2 6 L-12 46 L24 -8 L2 -8 L14 -46 Z',14,YE,{bevel:3});
  },
  // Clavija con patas, cuerpo estriado y cable
  'electrica.b'(K){
    K.box(40,34,24,WH,{rad:8});
    [-9,9].forEach(x=>{K.box(5,24,2,ST,{m:'metal',p:[x,28,0],rad:0.6});K.cyl(1.4,1.4,2.4,'#5B6670',{p:[x,32,0],r:[90,0,0]})});
    for(let i=0;i<4;i++)K.box(40.6,1,24.6,'#D9DCD6',{p:[0,-4-i*3.6,0],rad:0.5});
    K.cyl(7,5,10,'#2B3540',{p:[0,-22,0]});K.tube([[0,-26,0],[0,-36,0],[10,-44,6],[24,-42,10]],3,'#2B3540',{});
  },
  // Átomo: núcleo grande de protones y neutrones con tres órbitas
  'fisica.a'(K){
    // v139: átomo con el núcleo más grande y claro (protones rojos y neutrones gris azulado) y tres órbitas con su electrón
    [[0,0,0,RE],[7.6,2.4,2.4,'#7E93A8'],[-7.2,3,1.2,RE],[1.2,7.8,-2.4,'#7E93A8'],[0.8,-7.4,2.4,RE],[-2.4,-1.2,7.6,'#7E93A8'],[2.4,1.2,-7.6,RE],[-5,-5,-3,'#7E93A8'],[5,-4,4,RE]].forEach(([x,y,z,c])=>K.sph(7,c,{p:[x,y,z]}));
    [0,60,120].forEach((a,i)=>{const g=K.group({r:[0,0,a]});K.tor(38,1.6,BL,{parent:g,r:[90,0,0],s:[1,0.4,1]});
      K.sph(4,'#5BD3F5',{p:[38*Math.cos(i*2.1+0.6),0,15.2*Math.sin(i*2.1+0.6)],parent:g})});
  },
  // Imán de herradura con polos plateados y chispas
  'fisica.b'(K){
    K.tor(22,8,RE,{arc:180,r:[0,0,180],p:[0,0,0]});
    [-22,22].forEach(x=>{K.cyl(8,8,20,RE,{p:[x,10,0]});K.cyl(8.1,8.1,12,ST,{m:'metal',p:[x,26,0]})});
  },

  // Silbato metálico con cámara, boquilla, ranura, argolla y cordón
  'educfisica.a'(K){
    K.cyl(16,16,16,ST,{m:'metal',r:[90,0,0]});K.box(36,13,16,ST,{m:'metal',p:[20,9,0],rad:3});
    K.box(8,2,10,'#3A4048',{p:[8,15.8,0],rad:0.6});
    // argolla del silbato y el cordón que pasa por ella y cuelga (antes el cordón no tocaba la argolla)
    K.tor(5,1.3,ST,{m:'metal',p:[-18,13,0]});
    const T=[-18,16.4,0];K.tube([T,[-23,4,3],[-27,-14,4],[-23,-32,1]],1.4,RE,{});K.tube([T,[-13,4,-3],[-14,-14,-4],[-21,-32,-1]],1.4,RE,{});
    K.sph(2.8,'#B23A2E',{p:[-22,-33,0]});
  },
  // Balón de futbol: pentágonos negros repartidos en toda la esfera
  'educfisica.b'(K){
    K.sph(34,WH);
    // pentágonos negros al ras de la esfera (antes eran discos planos que se despegaban en las orillas)
    const phi=(1+Math.sqrt(5))/2;const V=[[0,1,phi],[0,-1,phi],[0,1,-phi],[0,-1,-phi],[1,phi,0],[-1,phi,0],[1,-phi,0],[-1,-phi,0],[phi,0,1],[-phi,0,1],[phi,0,-1],[-phi,0,-1]];
    const Y=new THREE.Vector3(0,1,0),th=Math.asin(11/34.6);
    V.forEach(v=>{const n=new THREE.Vector3(...v).normalize();const m=K.sph(1,'#2B3540',{});m.geometry.dispose();m.geometry=new THREE.SphereGeometry(34.7,5,3,0,Math.PI*2,0,th);m.userData.ink=1;m.quaternion.setFromUnitVectors(Y,n)});
  },
  // Cronómetro con corona, botón, carátula, manecillas y escala
  'o_cronometro.a'(K){
    K.cyl(32,32,12,'#5B6670',{m:'metal',r:[90,0,0],seg:64});K.cyl(27,27,12.6,WH,{r:[90,0,0],seg:64});
    K.cyl(5,5,8,ST,{m:'metal',p:[0,36,0]});K.cyl(7,7,4,'#3A4048',{p:[0,42,0]});
    K.cyl(3,3,7,ST,{m:'metal',p:[22,26,0],r:[0,0,-40]});
    [6.5,-6.5].forEach(z=>{for(let i=0;i<12;i++){const a=i/12*Math.PI*2;K.box(i%3?1:1.6,i%3?3:5,0.6,'#3A4048',{p:[Math.sin(a)*23,Math.cos(a)*23,z],r:[0,0,-a*180/Math.PI],rad:0.2})}
      K.box(2,18,0.8,'#2B3540',{p:[0,8,z*1.05],rad:0.5});K.box(2,13,0.8,'#2B3540',{p:[5,-3,z*1.05],r:[0,0,-50],rad:0.5});K.sph(2.4,RE,{p:[0,0,z]})});
  },
  // Trofeo: copa lisa, asas, cuello con nudo, pie y placa
  'o_trofeo.a'(K){
    // trofeo: copa lisa de una sola pieza con borde, dos asas, cuello con nudo, pie torneado y placa en la base de madera
    K.lathe([[0.01,4],[8,4],[16,10],[21,20],[23,30],[24.4,36],[22.8,36.6],[21.4,31],[19.4,21.4],[14.4,12.6],[0.01,9]],GO,{m:'gold'});
    [-1,1].forEach(sd=>K.tor(8.6,2,GO,{m:'gold',p:[sd*22.6,22,0],arc:200,r:[0,0,sd<0?80:-100]}));
    K.lathe([[0.01,-16],[11,-16],[11.4,-14],[6,-12],[3,-6],[3,-2],[5.4,0],[5.4,2],[4,4.4],[0.01,5]],GO,{m:'gold'});
    K.box(34,14,24,'#6B4A2A',{m:'wood',p:[0,-23,0],rad:2});K.box(20,6,1,'#F3CB5E',{m:'gold',p:[0,-23,12.4],rad:0.6});
  },
  // Tenis para correr con suela, entresuela, talonera, puntera, lengüeta y agujetas
  'o_tenis.a'(K){
    // tenis para correr de perfil, punta a la derecha: suela de hule oscura, entresuela blanca con la punta levantada,
    // empeine de malla, talonera y puntera de refuerzo, boca del talón, lengüeta y agujetas
    const fy=d=>d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g,(m,x,y)=>x+' '+(-y));
    K.ext(fy('M-41 -22 L38 -22 C46 -22 50 -16 47 -12 L-41 -14 C-46 -14 -46 -22 -41 -22 Z'),26,'#3A4048',{bevel:1.2});
    K.ext(fy('M-41 -15 L44 -13 C48 -12 48 -7 44 -5 L-41 -6 C-46 -6 -46 -15 -41 -15 Z'),26.6,'#F4F1EA',{bevel:1.2});
    K.ext(fy('M-41 -6 C-45 2 -44 10 -40 16 C-35 14 -28 12 -22 13 L-18 22 C-14 23 -10 20 -8 16 C2 10 18 4 34 1 C42 -1 46 -3 44 -5 Z'),20,'#D7DEE5',{bevel:3});
    K.ext(fy('M-41 -6 C-45 2 -44 10 -40 15.4 L-33 13 C-31 6 -29 0 -27 -6 Z'),21.4,'#4B5A69',{bevel:3});
    K.ext(fy('M28 -5 L44 -5 C46 -3 42 -0.6 34 1.4 C30 2 27 0 27 -2 Z'),21.4,'#4B5A69',{bevel:3});
    K.sph(7.6,'#2B3138',{p:[-31,13.6,0],s:[1.15,0.3,0.78]});
    const ly=x=>18-(x+10)*0.406;
    [-9,-3,3].forEach(x=>K.tube([[x,ly(x)+2.2,-9.6],[x+1.4,ly(x)+3.6,0],[x,ly(x)+2.2,9.6]],0.9,'#F4F1EA',{}));
    K.tube([[-12,ly(-12)+2.6,0],[-16,24,2],[-19,22,6]],0.8,'#F4F1EA',{});
    [-1,1].forEach(sd=>K.tube([[-24,2,sd*13.2],[-8,6,sd*13.2],[12,1,sd*13]],0.9,BL,{nocap:false}));
  },

  // Cono de entrenamiento con franjas y base cuadrada
  'o_cono.a'(K){
    K.box(56,4,56,OR,{p:[0,-30,0],rad:2});
    K.cyl(4,20,56,OR,{p:[0,0,0]});
    [[-6,15.6,10.6],[10,10.4,5.6]].forEach(([y,rb,rt])=>K.cyl(rt+0.3,rb+0.3,8,WH,{p:[0,y,0],open:true}));
  },
  // Receta médica: hoja con encabezado, ℞, indicaciones y firma en ambas caras
  'o_receta.a'(K){
    // hoja de receta: encabezado azul con datos, el símbolo ℞ (R con la pierna cruzada), renglones y firma
    const INK='#24416B';
    K.box(58,78,1.6,'#FBFAF6',{rad:0.8});
    K.box(58,15,1.9,BL,{p:[0,31.5,0],rad:0.8});
    [1,-1].forEach(sd=>{const g=K.group({p:[0,0,sd*1.0],r:[0,sd<0?180:0,0]});
      // cruz y datos del médico en el encabezado
      K.box(8.4,2.6,0.5,WH,{p:[19,31.5,0.15],rad:0.3,parent:g});K.box(2.6,8.4,0.5,WH,{p:[19,31.5,0.15],rad:0.3,parent:g});
      K.box(24,1.6,0.4,WH,{p:[-12,34,0.15],rad:0.3,parent:g});K.box(16,1.2,0.4,'#D7E6F6',{p:[-16,29.4,0.15],rad:0.3,parent:g});
      // ℞: asta, panza redonda, pierna diagonal larga y el trazo que la cruza
      const T=(pts,r)=>K.tube(pts.map(p=>[p[0],p[1],0.4]),r||1.25,INK,{parent:g,tension:0.5});
      T([[-18,-2],[-18,18]]);
      const bowl=[];for(let i=0;i<=12;i++){const t=-Math.PI/2+Math.PI*i/12;bowl.push([-12+Math.cos(t)*6.2,12+Math.sin(t)*5.6])}
      T([[-18,17.6],...bowl.slice(0).reverse().map(p=>p).reverse().reverse(),[-18,6.4]].filter((p,i,A)=>i==0||i==A.length-1||true),1.25);
      T([[-13.5,6.6],[-2,-6]]);T([[-8.8,-5.4],[-3.6,0.2],[1.6,5.6]].map(p=>[p[0]+1,p[1]-2]),1.1);
      // renglones de la indicación y firma
      [-14,-20,-26].forEach((y,i)=>K.box(i==2?24:40,1,0.4,'#A3ACB5',{p:[i==2?-8:0,y,0.2],rad:0.25,parent:g}));
      T([[8,-31],[11,-28],[13,-31.5],[15.5,-28],[18,-31],[21,-29]],0.55);
      K.box(18,0.5,0.4,'#A3ACB5',{p:[15,-33.4,0.2],rad:0.2,parent:g})});
  },
  // Bata de laboratorio larga con solapas, bolsas, botones, pluma y martingala
  'o_bata.a'(K){
    // bata de laboratorio larga (hasta la rodilla), un poco acampanada: solapas, botones, bolsas abajo y bolsa del pecho
    // con pluma, mangas largas con puño, y por detrás la costura y la martingala
    const fy=d=>d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g,(m,x,y)=>x+' '+(-y));
    K.ext(fy('M-20 40 C-24 40 -26 36 -26 32 L-30 -56 L30 -56 L26 32 C26 36 24 40 20 40 Z'),14,WH,{bevel:3});
    [-1,1].forEach(sd=>{K.cyl(7,8.6,64,WH,{p:[sd*31,4,0],r:[0,0,sd*9]});K.cyl(8.9,8.9,3.4,'#E6ECEF',{p:[sd*35.8,-25.6,0],r:[0,0,sd*9]});
      K.ext(fy(sd>0?'M2 40 L12 40 L14 30 L10 28 L12 22 L2 6 Z':'M-2 40 L-12 40 L-14 30 L-10 28 L-12 22 L-2 6 Z'),0.8,'#E6ECEF',{bevel:0.3,p:[0,0,10.2]});
      K.box(14,12,1,'#E8EDF1',{p:[sd*15,-30,10.2],rad:0.8});K.box(14,1,1.2,'#D3DAE0',{p:[sd*15,-24.4,10.4],rad:0.4})});
    K.box(24,8,8,WH,{p:[0,38,-3],rad:3});
    K.box(0.8,60,0.6,'#D3DAE0',{p:[2,-25,10.3],rad:0.2});
    [-2,-16,-30].forEach(y=>K.sph(1.5,'#B8C1C9',{p:[5,y,10.4]}));
    K.box(10,8,1,'#E8EDF1',{p:[-15,16,10.2],rad:0.8});K.cyl(1,1,11,BL,{p:[-13,19,10.9]});K.box(0.8,4,0.6,'#C9D0D6',{m:'metal',p:[-13,22,11.8],rad:0.2});
    K.box(1,52,0.6,'#D3DAE0',{p:[0,-30,-10.3],rad:0.2});K.box(28,5,2,'#E6ECEF',{p:[0,-12,-10.4],rad:1.4});[-11,11].forEach(x=>K.sph(1.3,'#B8C1C9',{p:[x,-12,-11.6]}));
  },
  // Plato con comida y cubiertos sobre un mantel
  'nutricion.b'(K){
    const g=K.group({r:[60,0,0]});
    // todo sobre un mantel: el plato y los cubiertos se apoyan en él (antes tenedor y cuchillo flotaban a los lados)
    K.box(104,1.6,70,'#E7C98F',{p:[0,-0.9,0],parent:g,rad:0.8});
    K.lathe([[0.01,0],[22,0],[30,3],[34,5],[33,6],[24,3.4],[0.01,2.6]],WH,{parent:g});
    K.sph(7,GR,{p:[-8,6,-4],s:[1,0.7,1],parent:g});K.sph(6,RE,{p:[8,5,4],s:[1,0.7,1],parent:g});K.sph(5,YE,{p:[4,5,-10],s:[1,0.6,1],parent:g});
    // tenedor: mango, cuello más ancho y cuatro dientes
    K.box(3.4,2,36,ST,{m:'metal',p:[-44,1,8],parent:g,rad:0.8});K.box(9,1.6,8,ST,{m:'metal',p:[-44,0.9,-12],parent:g,rad:1});
    for(let i=0;i<4;i++)K.box(1.5,1.4,11,ST,{m:'metal',p:[-47.6+i*2.4,0.8,-21],parent:g,rad:0.4});
    // cuchillo: mango y hoja
    K.box(3.4,2,32,ST,{m:'metal',p:[44,1,10],parent:g,rad:0.8});K.box(6,1.4,24,ST,{m:'metal',p:[44.6,0.8,-16],parent:g,rad:0.6});
    K.tor(16,1.2,'#E6E1D6',{p:[0,-0.6,0],r:[90,0,0],parent:g});
  },
  // Cinta métrica: caja con cinta saliendo, freno y gancho
  'o_cinta.a'(K){
    K.box(44,44,18,'#2B3540',{rad:8});K.cyl(17,17,19,YE,{r:[90,0,0]});K.cyl(6,6,20,ST,{m:'metal',r:[90,0,0]});
    K.box(10,6,8,RE,{p:[-8,23,0],rad:2});
    K.box(40,1.2,12,'#F2C230',{p:[38,-20,0],rad:0.3});
    for(let i=0;i<10;i++)K.box(0.6,0.4,i%2?3:6,'#3A3026',{p:[22+i*4,-19.2,-3+(i%2?1.5:0)]});
    K.box(2,8,12,ST,{m:'metal',p:[58,-17,0],rad:0.6});
  },
  // Zanahoria con hojas
  'o_zanahoria.a'(K){
    const g=K.group({r:[0,0,-30]});
    const pr=[[0.01,-40],[3,-34],[8,-10],[11,10],[10,18],[0.01,20]];
    K.lathe(pr,OR,{parent:g});
    // surcos al ras de la zanahoria (su radio sigue el contorno; antes uno quedaba hundido y otro suelto)
    const rAt=y=>{for(let i=0;i<pr.length-1;i++){const [r0,y0]=pr[i],[r1,y1]=pr[i+1];if(y>=y0&&y<=y1)return r0+(r1-r0)*(y-y0)/(y1-y0)}return 0};
    for(let i=0;i<6;i++){const y=6-i*7;K.tor(rAt(y)-0.05,0.4,'#C9661E',{p:[0,y,0],r:[90,0,i*13],arc:90,parent:g})}
    [[-20,0],[0,0],[20,0],[-10,90],[10,90]].forEach(([a,b])=>{const q=K.group({p:[0,20,0],r:[a,b,0],parent:g});K.cap(2.6,18,GR,{p:[0,12,0],parent:q})});
  },
  // Pieza de rompecabezas con pestañas y hendiduras
  'o_rompecabezas.a'(K){
    // pieza de rompecabezas: frente de un color con su bisel y reverso de cartón liso (sin lunares encimados)
    const shp='M-24 -24 H-8 C-8 -32 8 -32 8 -24 H24 V-8 C32 -8 32 8 24 8 V24 H8 C8 16 -8 16 -8 24 H-24 V8 C-16 8 -16 -8 -24 -8 Z';
    K.ext(shp,12,PU,{bevel:2.4});
    K.ext(shp,1,'#D9C6A8',{bevel:0,p:[0,0,-8.4]});
  },
  // Libreta de espiral con hojas y pluma
  'o_libreta.a'(K){
    K.box(54,70,8,'#F2C94C',{rad:2});K.box(48,64,1,WH,{p:[3,0,4.4],rad:1});
    for(let i=0;i<5;i++)K.box(36,1,0.5,'#9AA3AC',{p:[5,18-i*9,5],rad:0.3});
    for(let i=0;i<8;i++)K.tor(3.4,0.7,ST,{m:'metal',p:[-27,30-i*8.6,0],r:[0,90,0]});
    // pluma acostada sobre la hoja (antes flotaba encima)
    const p=K.group({p:[24,-4,7.3],r:[0,0,-25]});K.cyl(2.4,2.4,50,BL,{parent:p});K.cone(2.4,6,'#F2D3A0',{p:[0,-28,0],r:[180,0,0],parent:p});K.box(1.2,14,2,ST,{m:'metal',p:[2.6,16,0],parent:p});
    K.box(30,10,0.8,WH,{p:[0,14,-4.4],rad:1.4});K.box(22,1.4,1,'#9AA3AC',{p:[0,14,-4.8],rad:0.4});K.box(44,4,0.8,'#E0B23A',{p:[0,-26,-4.4],rad:1});
  },
  // Nube de pensamiento hecha de esferas con burbujas
  'o_pensamiento.a'(K){
    [[0,14,0,18],[-20,6,0,14],[20,6,0,14],[-10,-4,4,13],[10,-4,4,13],[-30,-4,0,10],[30,-4,0,10],[0,0,6,14]].forEach(([x,y,z,r])=>K.sph(r,WH,{p:[x,y,z],s:[1,1,0.8]}));
    // burbujitas en cadena, cada una tocando a la anterior
    K.sph(6,WH,{p:[-35,-17.5,0]});K.sph(3.8,WH,{p:[-41,-26.4,0]});
  },
  // Foco: bulbo de vidrio con filamento, rosca y contacto
  'o_foco.a'(K){
    K.lathe([[0.01,-6],[10,-6],[12,2],[22,16],[26,30],[24,42],[16,50],[0.01,53]],'#FFF3B8',{m:'glass'});
    // los alambres bajan hasta la rosca: el filamento queda sostenido
    K.cyl(2.6,4,10,'#FFF3B8',{m:'glass',p:[0,-1,0]});
    K.tube([[-4,-6.5,0],[-4,12,0],[-6,20,0]],0.6,'#8994A0',{});K.tube([[4,-6.5,0],[4,12,0],[6,20,0]],0.6,'#8994A0',{});
    K.tube([[-6,20,0],[-3,24,0],[0,20,0],[3,24,0],[6,20,0]],0.7,'#F2A21E',{});
    K.cyl(11,10,14,ST,{m:'metal',p:[0,-13,0]});for(let i=0;i<4;i++)K.tor(11,1,'#8994A0',{m:'metal',p:[0,-8-i*3.4,0],r:[90,0,0]});
    K.cyl(7,4,5,'#3A4048',{p:[0,-23,0]});
  },

  // Cofia de enfermera: copa redondeada con cruz roja, banda delantera doblada y franja azul
  'enfermeria.a'(K){
    // v139: cofia de enfermera reconocible: copa alta y redondeada atrás con la cruz roja, banda delantera doblada
    // (más baja que la copa, para que la cruz se vea), alas dobladas a los lados y una franja azul delgada (antes la copa
    // era una caja y la franja negra la hacía parecer un estuche)
    const W2='#FBFAF6',SH='#E6E3DA';
    const G=K.group({r:[-8,0,0],p:[0,-4,0]});
    K.ext('M-27 0 L27 0 C29 -14 22 -30 0 -32 C-22 -30 -29 -14 -27 0 Z',14,W2,{parent:G,p:[0,4,-6],bevel:2.6});
    K.ext('M-35 0 L35 0 L31 -15 Q0 -19 -31 -15 Z',3,W2,{parent:G,p:[0,-2,6],bevel:1});
    K.ext('M-31 0 L31 0 L30 -3.4 Q0 -6 -30 -3.4 Z',1.6,SH,{parent:G,p:[0,13.6,7.2],bevel:0.5});
    K.box(58,1.6,0.8,'#5FA8D9',{parent:G,p:[0,9.6,8.2],rad:0.4});
    [-1,1].forEach(sd=>K.ext('M0 0 L9 -3 L8 -14 L0 -16 Z',2.4,SH,{parent:G,bevel:0.7,p:[sd*34.4,-2,4],r:[0,sd*-58,0],s:[sd,1,1]}));
    const c=K.group({parent:G,p:[0,24,3.4]});K.box(12,4,1.6,RE,{rad:0.7,parent:c});K.box(4,12,1.6,RE,{rad:0.7,parent:c});
  },
  // Bolsa de suero transparente con líquido, etiqueta, escala, pestaña con ojal, cámara de goteo y manguera
  'o_suero.a'(K){
    // bolsa de suero de hospital: bolsa de plástico transparente con el líquido claro adentro (con su nivel), etiqueta
    // impresa, escala, pestaña con ojal para colgarla y abajo el puerto, la cámara de goteo con la gota, la manguera y la pinza
    const PL='#E8F4FA',LQ='#BFE2F4',TB='#D7E6EE';
    K.box(42,58,9,PL,{m:'glass',p:[0,8,0],rad:4.5});
    K.box(38,42,6.4,LQ,{m:'glass',p:[0,-1.5,0],rad:3});
    K.box(38,0.8,6.6,'#9FD0EA',{p:[0,19.6,0],rad:0.3});
    K.box(24,15,0.8,WH,{p:[-2,8,4.9],rad:1});K.box(14,2,1,'#3F82C4',{p:[-4,12.4,5.4],rad:0.5});K.box(16,1.2,1,'#9AA3AC',{p:[-3,8.6,5.4],rad:0.4});K.box(12,1.2,1,'#9AA3AC',{p:[-5,5.6,5.4],rad:0.4});
    for(let i=0;i<6;i++)K.box(i%2?3:5.5,0.8,0.8,'#5E7D96',{p:[16.5-(i%2?1.2:0),-16+i*5.6,4.9],rad:0.2});
    K.ext('M-8 0 L8 0 L6 -11 Q0 -13 -6 -11 Z M-2.6 -6 A2.6 2.6 0 1 0 2.6 -6 A2.6 2.6 0 1 0 -2.6 -6 Z',2,PL,{bevel:0.5,p:[0,36.6,0]});
    K.cyl(2.2,2.2,7,'#F2F2EE',{p:[-7,-24.5,0]});K.cyl(2.4,2.4,7,'#F2F2EE',{p:[6,-24.5,0]});K.cyl(2.8,2.8,2,'#5B8FC7',{p:[-7,-28.6,0]});
    K.cyl(4.2,4.2,13,PL,{m:'glass',p:[6,-34,0]});K.cyl(3.6,3.6,4.5,LQ,{p:[6,-38,0]});K.sph(1.3,'#7FC1E6',{p:[6,-32,0],s:[1,1.3,1]});
    K.tube([[6,-41,0],[6,-47,0],[3,-53,0],[-6,-56,0],[-16,-55,0]],1.1,TB,{});K.box(6,7,5,'#3F82C4',{p:[5.2,-48.5,0],rad:1.2});
  },
  // Curita con almohadilla y orificios, en relieve
  'o_curita.a'(K){
    const g=K.group({r:[0,0,-35]});
    K.box(84,24,3,'#E8B98C',{rad:1.4,parent:g});
    [-36,36].forEach(x=>K.cyl(12,12,3,'#E8B98C',{p:[x*0.9,0,0],r:[90,0,0],parent:g}));
    K.box(30,20,3.6,'#F6E2CC',{rad:1.2,parent:g});
    for(const x of [-28,-20,20,28])for(const y of [-5,5])[1.6,-1.6].forEach(z=>K.cyl(0.9,0.9,0.4,'#B8875C',{p:[x,y,z],r:[90,0,0],parent:g}));
  },
  // Cubrebocas quirúrgico curvo con tres pliegues, orillas cosidas, alambre de nariz y ligas hacia atrás
  'o_cubrebocas.a'(K){
    // cubrebocas quirúrgico: tres pliegues curvos (cada uno monta sobre el de abajo), orillas cosidas, alambre de la nariz
    // y ligas delgadas que van hacia atrás
    const R=52,BLU='#BCDDF2',EDG='#D9ECF8';
    const bent=(w,h,d,c,y,z)=>{const m=K.box(w,h,d,c,{rad:0});const g=new THREE.BoxGeometry(w,h,d,32,1,1);const P=g.attributes.position;
      for(let i=0;i<P.count;i++){const x=P.getX(i),zz=P.getZ(i)+z,a=x/R;P.setXYZ(i,(R+zz)*Math.sin(a),P.getY(i)+y,(R+zz)*Math.cos(a)-R)}
      g.computeVertexNormals();m.geometry.dispose();m.geometry=g;return m};
    bent(60,34,0.8,'#A9CDE6',0,-0.6);
    [[11,0.9],[0.5,0.5],[-10,0.1]].forEach(([y,z])=>{bent(60,11.6,1.1,BLU,y,z);bent(60,1.1,1.5,'#9CC6E4',y-5.6,z+0.3)});
    bent(61,3,1.8,EDG,15.6,0.9);bent(61,3,1.8,EDG,-15.6,0.4);
    bent(14,1,1,'#E8F2F9',15.8,1.9);
    [-1,1].forEach(sd=>{const a=sd*30.5/R,x=(R+1)*Math.sin(a),z=(R+1)*Math.cos(a)-R;K.box(3,34,2,EDG,{p:[x,0,z],r:[0,sd*30.5/R*180/Math.PI,0],rad:0.8});
      K.tube([[x,14,z],[x+sd*6,15,z-9],[x+sd*8,0,z-15],[x+sd*6,-15,z-9],[x,-14,z]],0.55,'#F4F7FA',{tension:0.5})});
  },
  // Sillón dental reclinado con lámpara
  'o_sillon.a'(K){
    K.cyl(16,18,3,ST,{m:'metal',p:[0,-34,0]});K.cyl(5,5,22,ST,{m:'metal',p:[0,-22,0]});
    K.box(36,6,22,TE,{p:[4,-8,0],rad:3});
    K.box(30,6,22,TE,{p:[-22,6,0],r:[0,0,-40],rad:3});
    // el reposapiés baja desde el frente del asiento (antes subía y no lo tocaba)
    K.box(26,6,18,TE,{p:[33,-15,0],r:[0,0,-22],rad:3});
    K.box(14,6,16,'#2B8A82',{p:[-34,20,0],r:[0,0,-55],rad:3});
    // descansabrazos sobre sus soportes
    [-11,11].forEach(z=>{K.box(20,3,4,'#2B8A82',{p:[4,0,z],rad:1.4});K.box(3,6,3,ST,{m:'metal',p:[4,-4,z],rad:0.8})});
    // brazo de la lámpara que sale de la base y llega a la lámpara
    K.tube([[-10,-32.5,-10],[-26,-20,-16],[-34,32,-16],[-22,42,-10],[-4,37.5,-1.5]],1.6,GY,{m:'metal'});
    K.cyl(7,5,5,ST,{m:'metal',p:[-4,34,0],r:[30,0,0]});K.cyl(5,5,0.6,'#FFF1B0',{p:[-4,31.6,1.4],r:[30,0,0]});
  },
  // Cepillo dental de perfil con mango, cuello, cabeza y penachos
  'odontologia.b'(K){
    // cepillo dental de perfil (como en las fotos): mango con agarre de hule, cuello delgado, cabeza y penachos
    // de cerdas hacia arriba
    const g=K.group({r:[0,0,28]});
    K.cap(4.2,44,BL,{r:[0,0,90],p:[-16,0,0],parent:g});
    K.box(16,9,9,'#7FC8F0',{p:[-26,0,0],rad:3.6,parent:g});
    K.cyl(3.4,2.2,20,BL,{r:[0,0,90],p:[18,0.4,0],parent:g});
    K.box(24,4.4,8.4,BL,{p:[38,0.8,0],rad:1.9,parent:g});
    for(let c=0;c<7;c++)for(let r=0;r<3;r++)K.cyl(1.15,1.15,9,(c==1||c==4)?'#7FC8F0':WH,{p:[29+c*3,7.4,-2.6+r*2.6],parent:g});
  },
  // Espejo dental: mango, cuello y espejo
  'o_espejo.a'(K){
    const g=K.group({r:[0,0,-35]});
    K.cyl(2.6,2.2,56,ST,{m:'metal',p:[0,-12,0],parent:g});
    for(let i=0;i<6;i++)K.tor(2.7,0.4,'#8994A0',{m:'metal',p:[0,-30+i*3,0],r:[90,0,0],parent:g});
    K.tube([[0,16,0],[0,26,0],[2,32,2]],1,ST,{m:'metal',parent:g});
    // el espejito nace del cuello (antes estaba separado de la punta)
    const m=K.group({p:[2,37.9,-2.9],r:[50,0,0],parent:g});K.cyl(8,8,2.4,'#8994A0',{m:'metal',parent:m});K.cyl(7,7,2.6,'#DDF1FA',{m:'glass',parent:m});
  },
  // Pasta de dientes: tubo con pliegue y tapa
  'o_pasta.a'(K){
    const g=K.group({r:[0,0,-15]});
    K.lathe([[0.01,-34],[10,-33],[12,-20],[12,24],[9,30],[5,32],[0.01,32]],WH,{s:[1,1,0.55],parent:g});
    K.box(26,4,5,'#D5DCE2',{p:[0,-36,0],rad:1,parent:g});
    for(let i=0;i<5;i++)K.box(26,0.6,5.6,'#A9B6C2',{p:[0,-37.5+i*0.8,0],rad:0.2,parent:g});
    K.cyl(6,6,10,BL,{p:[0,37,0],parent:g});
    for(let i=0;i<10;i++){const a=i/10*Math.PI*2;K.box(0.8,9,0.8,'#2C5E91',{p:[Math.cos(a)*6.1,37,Math.sin(a)*6.1],parent:g})}
    K.box(16,22,0.8,BL,{p:[0,0,6.7],rad:1,parent:g});K.box(16,22,0.8,BL,{p:[0,0,-6.7],rad:1,parent:g});
  },
  // Hilo dental: estuche con tapa abatible, ranura con cortador y el hilo saliendo
  'o_hilo.a'(K){
    // hilo dental: estuche redondeado blanco con tapa azul abatible, ranura arriba con su cortador de metal
    // y el hilo blanco saliendo de ella
    K.box(42,30,20,WH,{p:[0,-10,0],rad:8});
    K.box(42.6,15,20.6,'#5FB4D9',{p:[0,10,0],rad:7});
    K.box(42.8,1,20.8,'#3F8DB3',{p:[0,3,0],rad:0.4});
    K.box(10,1.6,3,'#2D5F78',{p:[0,17.3,8],rad:0.6});K.box(8,1,1.6,'#C5CCD3',{m:'metal',p:[0,17.8,9.6],rad:0.3});
    K.tube([[0,17.8,9.6],[2.4,20.4,10.6],[7,20,11.2],[10.4,15,11.4],[11.6,6,11.3],[12,-2,11.1]],0.42,'#FFFFFF',{});/* v139: el hilo sale y cae por un lado (antes casi no se veía) */
    K.box(26,11,1,'#E3F2F9',{p:[0,-10,10.2],rad:2});K.box(18,1.6,1.2,'#5FB4D9',{p:[0,-10,10.6],rad:0.6});
  },
  // Camilla con colchón, almohada, barandal y ruedas
  'o_camilla.a'(K){
    K.box(80,6,30,'#5FB4D9',{p:[0,6,0],rad:3});K.box(20,6,24,WH,{p:[-28,11,0],rad:3});
    K.box(84,2,30,ST,{m:'metal',p:[0,2,0],rad:0.8});
    [[-34,-12],[-34,12],[34,-12],[34,12]].forEach(([x,z])=>{K.cyl(1.4,1.4,26,ST,{m:'metal',p:[x,-12,z]});K.cyl(3.4,3.4,2.6,BK,{p:[x,-27,z],r:[90,0,0]})});
    K.cyl(1.2,1.2,70,ST,{m:'metal',p:[0,-20,12],r:[0,0,90]});K.cyl(1.2,1.2,70,ST,{m:'metal',p:[0,-20,-12],r:[0,0,90]});
    K.tube([[-30,2,16],[-30,14,16],[30,14,16],[30,2,16]],1,ST,{m:'metal',tension:0.1});
  },
  // Mancuerna hexagonal
  'fisioterapia.b'(K){
    K.cyl(4,4,40,ST,{m:'metal',r:[0,0,90]});
    for(let i=0;i<14;i++)K.tor(4.05,0.35,'#7C8792',{m:'metal',p:[-9+i*1.4,0,0],r:[0,90,0]});
    [-1,1].forEach(sd=>{K.cyl(14,14,18,BK,{p:[sd*28,0,0],r:[0,0,90],seg:6});K.cyl(5,5,18.4,ST,{m:'metal',p:[sd*28,0,0],r:[0,0,90]})});
  },
  // Muleta de antebrazo con abrazadera, agarradera y regatón
  'o_muleta.a'(K){
    K.cyl(2.6,2.6,70,ST,{m:'metal',p:[0,-6,0]});
    for(let i=0;i<6;i++)K.cyl(0.8,0.8,0.4,'#3A4048',{p:[0,-30+i*5,2.6],r:[90,0,0]});
    K.box(6,8,6,'#3A4048',{p:[0,30,0],rad:2});
    // abrazadera del antebrazo unida al tubo, abierta por detrás como las de verdad
    K.tube([[0,32,0],[0,40,0.6],[0,47,1]],2.4,ST,{m:'metal'});
    // la abrazadera es una banda (no una barra): tres aros pegados forman su altura
    [43.6,46.8,50].forEach(y=>{const cu=[];for(let a=-50;a<=230;a+=10){const t=a*Math.PI/180;cu.push([8*Math.cos(t),y,-7+8*Math.sin(t)])}K.tube(cu,1.75,'#3A4048',{})});
    K.box(22,7,8,'#2B3540',{p:[10,10,0],rad:3});
    K.cyl(3.8,3,8,'#2B3540',{p:[0,-44,0]});
  },
  // Cápsula de dos colores
  'qfb.a'(K){
    const g=K.group({r:[0,0,-50]});
    K.cap(12,26,RE,{p:[0,-9,0],parent:g});K.cap(12.4,24,WH,{p:[0,10,0],parent:g});
  },
  // Frasco de medicina con tapa estriada y etiqueta con cruz
  'qfb.b'(K){
    // frasco de plástico ámbar (opaco: antes era de vidrio y la etiqueta de atrás se veía encimada) con una sola etiqueta
    K.box(44,50,30,'#C9852F',{p:[0,-6,0],rad:8});
    K.cyl(12,12,6,'#B87524',{p:[0,21,0]});
    K.cyl(16,16,12,WH,{p:[0,28,0]});for(let i=0;i<24;i++){const a=i/24*Math.PI*2;K.box(0.8,11,0.8,'#D9DCD6',{p:[Math.cos(a)*16.1,28,Math.sin(a)*16.1]})}
    K.box(36,24,0.8,WH,{p:[0,-6,15.2],rad:1});K.box(12,4,1.4,RE,{p:[0,-6,15.2],rad:0.5});K.box(4,12,1.4,RE,{p:[0,-6,15.2],rad:0.5});
  },
  // Blíster de pastillas con burbujas
  'o_blister.a'(K){
    K.box(64,74,2,'#DCE2E8',{rad:3});
    for(let r=0;r<3;r++)for(let c=0;c<2;c++){const p=[-14+c*28,-22+r*22,1];K.sph(9,'#EEF6FA',{m:'glass',p,s:[1,0.8,0.5]});
      K.cap(5,6,r==0&&c==1?'#F2A94C':WH,{p:[p[0],p[1],2],r:[0,0,90]})}
    K.box(64,74,0.6,'#C9D0D6',{p:[0,0,-1.3],rad:3});
    for(let i=0;i<6;i++)K.box(i%2?40:52,1.6,0.4,'#8C96A0',{p:[0,26-i*10,-1.7],rad:0.3});
  },
  // Gotero con perilla de hule y vidrio
  'o_gotero.a'(K){
    const g=K.group({r:[0,0,-20]});
    K.cap(8,10,RE,{p:[0,32,0],parent:g});K.cyl(9,9,4,'#3A4048',{p:[0,22,0],parent:g});
    K.lathe([[0.01,-34],[1.2,-33],[3,-20],[5,-6],[5,20],[0.01,20]],'#E6F4FA',{m:'glass',parent:g});
    K.lathe([[0.01,-32],[1,-31],[2.6,-20],[4,-8],[4,2],[0.01,2]],'#8FC4E6',{parent:g});
    // la gota colgando de la punta, a punto de caer
    K.sph(2.6,'#8FC4E6',{p:[0,-36.4,0],s:[1,1.3,1],parent:g});
  },
  // Mortero con mano
  'o_mortero.a'(K){
    K.lathe([[0.01,-24],[16,-24],[17,-20],[26,-6],[30,10],[28,12],[24,0],[0.01,-8]],'#E9E3D6');
    K.cyl(25.5,25.5,1,'#B8AF9E',{p:[0,6,0]});
    // la mano del mortero recargada: su punta toca el fondo, no flota
    K.cap(4.5,40,'#D5CEC0',{p:[10.1,17.9,0],r:[0,0,-35]});
  },

  // Llave española: boca abierta inclinada 15° arriba, estrella cerrada abajo, mango con rebaje
  'mecanica.a'(K){
    const g=K.group({r:[0,0,-40]});
    K.box(10,50,5,ST,{m:'metal',rad:2.4,parent:g});
    [2.7,-2.7].forEach(z=>K.box(5,30,0.6,'#8994A0',{m:'metal',p:[0,0,z],rad:0.3,parent:g}));
    const R=13,w=6.2,a0=Math.acos(w/R);const outer=[];
    for(let i=0;i<=40;i++){const a=a0-i/40*(Math.PI*2-(Math.PI-2*a0));outer.push([Math.cos(a)*R,Math.sin(a)*R])}
    outer.push([-w,0]);for(let i=1;i<20;i++){const a=Math.PI+i/20*Math.PI;outer.push([Math.cos(a)*w,Math.sin(a)*w])}outer.push([w,0]);
    const h1=K.group({p:[0,32,0],r:[0,0,15],parent:g});K.shape(outer,null,5,ST,{m:'metal',bevel:1,parent:h1});
    K.box(9,10,5,ST,{m:'metal',p:[0,24,0],rad:2,parent:g});
    const star=[];for(let i=0;i<24;i++){const a=i/24*Math.PI*2;const r=i%2?5.4:6.6;star.push([Math.cos(a)*r,Math.sin(a)*r])}
    const h2=K.group({p:[0,-32,0],parent:g});K.shape(circ(0,0,11,48),[star],5,ST,{m:'metal',bevel:1,parent:h2});
    K.box(9,10,5,ST,{m:'metal',p:[0,-23,0],rad:2,parent:g});
  },
  // Tuerca hexagonal con chaflán y rosca interior
  'mecanica.b'(K){
    const hex=circ(0,0,30,6,Math.PI/6,Math.PI/6+Math.PI*2);
    K.shape(hex,[circ(0,0,12,48)],16,ST,{m:'metal',bevel:2.6});
    for(let i=0;i<6;i++)K.tor(12,0.9,'#7C8792',{m:'metal',p:[0,0,-7.5+i*3]});
  },
  // Vaso de vidrio con agua y popote
  'o_vaso.a'(K){
    K.lathe([[0.01,-30],[19,-30],[20,-29],[24,30],[22.6,30.6],[21.4,30],[17.6,-27],[0.01,-27]],'#EEF8FC',{m:'glass'});
    K.cyl(20.2,17.4,40,'#8FD0F2',{p:[0,-7,0]});
    K.tube([[6,-22,2],[14,20,-2],[18,44,-4]],1.8,'#E2683E',{});
  },
  // Diván de Freud: patas cortas, colchón con tapete rojo y cenefa, cabecera con cojines y manta a los pies
  'o_divan.a'(K){
    // diván de psicoanálisis (el de Freud): estructura de madera con patas cortas, colchón alto cubierto con un tapete
    // persa rojo con cenefa dorada, cabecera levantada con tres cojines, y la manta crema doblada a los pies
    const RUG='#A3362A',RUD='#7E2A22',GD='#D9AE55',WD='#5E3A22';
    [[-36,-11],[-36,11],[36,-11],[36,11]].forEach(([x,z])=>K.cyl(3,2.2,9,WD,{m:'wood',p:[x,-27,z]}));
    K.box(82,7,30,WD,{p:[0,-19.5,0],rad:1.6,m:'wood'});
    K.box(82,13,30,RUG,{p:[0,-9.5,0],rad:4.5});
    [-1,1].forEach(sd=>{K.box(80,2,0.6,GD,{p:[0,-9.5,sd*15.1],rad:0.4});K.box(80,1,0.6,'#2E4A6A',{p:[0,-12.6,sd*15.1],rad:0.3})});
    K.box(66,0.6,1.6,GD,{p:[6,-2.7,10],rad:0.2});K.box(66,0.6,1.6,GD,{p:[6,-2.7,-10],rad:0.2});
    const hd=K.group({p:[-33,-3,0],r:[0,0,40]});
    K.box(24,12,30,RUG,{parent:hd,p:[0,5,0],rad:4.5});K.box(22,0.6,1.6,GD,{parent:hd,p:[0,11.3,10],rad:0.2});
    K.box(15,13,8,'#B8433A',{p:[-27,9,-6],r:[0,0,32],rad:4.5});K.box(15,13,8,'#C79A55',{p:[-25,8,4],r:[0,0,26],rad:4.5});K.box(12,10,7,'#5C6B3A',{p:[-18,4,11],r:[0,0,18],rad:3.8});
    K.box(18,4,31,'#EFE6D2',{p:[28,-2.2,0],rad:1.8});K.box(18,12,1.4,'#EFE6D2',{p:[28,-8.6,15.4],rad:0.6});
  },
  // Pelota de terapia con costuras de gajos y válvula
  'o_pelota.a'(K){
    K.sph(32,'#5FC4B4');
    [0,45,90,135].forEach(a=>K.tor(32.05,0.45,'#BFEDE6',{r:[0,a,0]}));
    K.cyl(2.2,2.6,2.4,'#3E9E8E',{p:[0,32.6,0]});
  },
  // Rodillo de espuma con relieve y centro hueco
  'o_rodillo.a'(K){
    K.cyl(14,14,64,'#5B8DD6',{r:[0,0,90]});
    K.cyl(6,6,64.6,'#2E4E86',{r:[0,0,90]});
    for(let i=0;i<8;i++){for(let j=0;j<12;j++){const q=K.group({p:[-28+i*8,0,0],r:[j*30+(i%2)*15,0,0]});K.box(4.2,2.4,4.2,'#6E9FE4',{p:[0,14.4,0],rad:1,parent:q})}}
  },
  // Liga de resistencia con manijas de espuma y la liga en U
  'o_liga2.a'(K){
    // v139: liga de resistencia con dos manijas (fisioterapia): manijas de espuma negra arriba a los lados y la liga gruesa
    // de color colgando entre ellas en forma de U, con sus argollas de metal; antes parecía una manguera
    const BD='#3FB3A3',FO='#2B3540',MT='#9AA6B2';
    const L=[-24,22,0],R=[24,22,0];
    K.tube([[-24,12,0],[-27,-6,2],[-18,-24,4],[0,-30,5],[18,-24,4],[27,-6,2],[24,12,0]],3.4,BD,{});
    [L,R].forEach(([x,y],i)=>{const sd=i?1:-1;
      K.tor(4.2,1,MT,{m:'metal',p:[x,y-8,0],r:[0,90,0]});
      K.tube([[x-6,y,0],[x,y-6,0],[x+6,y,0]],0.9,MT,{m:'metal'});
      K.cap(4.2,12,FO,{p:[x,y+4,0],r:[0,0,90]});
      [-1,1].forEach(e=>K.cyl(4.8,4.8,1.6,'#4A5562',{p:[x+e*8.6,y+4,0],r:[0,0,90]}));
      for(let k=-2;k<=2;k++)K.tor(4.3,0.35,'#1E262E',{p:[x+k*2.6,y+4,0],r:[0,90,0]})});
  },
  // Tubo de ensayo de vidrio con líquido y burbujas
  'quimica.b'(K){

    // v131: tres tubos de ensayo con líquidos de colores en su gradilla de madera
    K.box(76,6,24,WO,{p:[0,-34,0],rad:1.6});
    K.box(76,4,24,WO,{p:[0,0,0],rad:1.4});
    [-30,30].forEach(x=>K.box(4,34,20,'#A06E3E',{p:[x,-17,0],rad:1}));
    [[-16,BL,10],[0,GR,-2],[16,PU,6]].forEach(([x,c,top],i)=>{
      const g=K.group({p:[x,0,0]});
      K.lathe([[0.01,-32],[4,-31],[6.4,-27],[7,-22],[7,30],[8.4,31],[8.4,32.4],[6.4,32],[6.2,-22],[5.6,-27],[3.4,-30],[0.01,-30.6]],'#E6F4FA',{m:'glass',parent:g});
      K.lathe([[0.01,-30.2],[3.2,-29.4],[5.3,-26.6],[5.9,-22],[5.9,top],[0.01,top+0.4]],c,{parent:g});
      K.sph(1.3,'#FFFFFF',{p:[2.4,top-6,6.6],parent:g});/* brillo sobre el vidrio, no dentro del líquido */
    });
  },
  // Célula: membrana transparente con núcleo, mitocondrias, retículo, Golgi, ribosomas y vesículas
  'biologia.b'(K){
    K.sph(36,'#B9E6A8',{m:'membrane',s:[1.1,0.9,0.85]});
    K.sph(13,PU,{p:[-6,3,0]});K.sph(5,'#5A2E7E',{p:[-9,6,9]});
    [[16,12,6,30],[18,-12,-4,-40],[-20,-16,4,70]].forEach(([x,y,z,a])=>{const m=K.group({p:[x,y,z],r:[20,30,a]});K.cap(3.4,9,'#F08A2E',{parent:m});K.tube([[0,-5,3],[1.5,-2,3.3],[-1.5,1,3.3],[1.5,4,3]],0.5,'#B85E1A',{parent:m,nocap:true})});
    K.tube([[6,16,-6],[12,20,-4],[8,24,2],[0,22,6],[-8,20,4]],1.6,'#E58AA0',{});
    K.tube([[-22,6,-4],[-24,-4,0],[-18,-8,6]],1.6,'#E58AA0',{});
    [0,1,2].forEach(i=>K.tor(9-i*1.6,1,YE,{p:[22,0,-8+i*3.4],arc:150,r:[0,0,100]}));
    for(let i=0;i<14;i++){const a=i*2.4,r=24;K.sph(0.9,'#3A4048',{p:[Math.cos(a)*r*0.9,Math.sin(a*1.3)*16,Math.sin(a)*14]})}
    [[-4,-22,8],[26,16,-2],[-26,14,-6]].forEach(p=>K.sph(3,'#9BD58A',{p}));
  },
  // Megáfono: campana con rejilla y aro, cuerpo, tapa trasera, mango y gatillo
  'mercadotecnia.a'(K){
    K.cyl(22,8,36,RE,{p:[14,0,0],r:[0,0,-90]});
    K.cyl(19.6,19.6,1,'#2B3540',{p:[32.3,0,0],r:[0,0,-90]});
    K.tor(21,2,'#F3F1EA',{p:[32,0,0],r:[0,90,0]});
    K.cyl(9,9,22,RE,{p:[-14,0,0],r:[0,0,90]});
    K.cyl(9.6,9.6,5,'#E6E6E6',{p:[-27,0,0],r:[0,0,90]});
    K.box(9,24,8,BK,{p:[-12,-17,0],r:[0,0,-14],rad:3});
    K.box(4,8,4,'#5B6670',{p:[-5,-11,0],rad:1.2});
  },
  // Pincel: mango de madera, virola metálica con pliegues y cerdas con pintura
  'grafico.b'(K){
    const g=K.group({r:[0,0,-35]});
    K.lathe([[0.01,52],[2.6,51],[3.4,46],[4.6,20],[5.2,8],[0.01,8]],'#C68A4E',{m:'wood',parent:g});
    K.cyl(5.2,5.6,14,ST,{m:'metal',p:[0,1,0],parent:g});
    [4,-2].forEach(y=>K.tor(5.5,0.5,'#8994A0',{m:'metal',p:[0,y,0],r:[90,0,0],parent:g}));
    K.lathe([[0.01,-6],[5.6,-6],[6.6,-14],[6.5,-18],[0.01,-18.5]],'#E8D3A6',{parent:g});
    K.lathe([[0.01,-17.5],[6.5,-18],[6,-24],[3.6,-32],[0.01,-38]],RE,{parent:g});
  },

  // Estetoscopio: olivas, tubos metálicos en Y, manguera y campana con diafragma
  'medicina.a'(K){
    K.sph(3.4,BK,{p:[-16,60,4]});K.sph(3.4,BK,{p:[16,60,4]});
    K.tube([[-16,58,3],[-15,46,1],[-9,34,0],[0,28,0]],1.5,ST,{m:'metal'});
    K.tube([[16,58,3],[15,46,1],[9,34,0],[0,28,0]],1.5,ST,{m:'metal'});
    K.tube([[-10,40,0],[10,40,0]],0.8,ST,{m:'metal'});
    K.tube([[0,28,0],[0,16,0],[-6,2,2],[-2,-12,6],[12,-14,6],[20,-6,4]],2.4,BK);
    const h=K.group({p:[24,-4,4],r:[90,0,0]});
    K.cyl(9,9,4,ST,{m:'metal',parent:h});K.cyl(7.6,7.6,4.4,'#E6EBEF',{parent:h,p:[0,0.4,0]});K.cyl(3,3,5,'#9AA3AC',{m:'metal',parent:h,p:[0,-2,0]});
  },
  // Maletín médico con asa, cierre y cruz en ambas caras
  'medicina.b'(K){
    K.box(72,46,30,RE,{p:[0,0,0],rad:6});
    K.box(73,4,31,'#B23A2E',{p:[0,14,0],rad:1.5});
    K.tube([[-14,23,0],[-14,32,0],[14,32,0],[14,23,0]],2.6,BK,{tension:0.2});
    [15.3,-15.3].forEach(z=>{K.box(20,6,1.2,WH,{p:[0,-3,z],rad:0.6});K.box(6,20,1.2,WH,{p:[0,-3,z],rad:0.6})});
    K.box(6,4,2,GO,{m:'gold',p:[0,14,15.6],rad:0.6});
  },
  // Termómetro clínico de vidrio con escala impresa por dentro, columna roja y bulbo
  'o_termometro.a'(K){
    // termómetro clínico de vidrio: tubo transparente con la escala impresa en una tira blanca adentro,
    // la columna roja delgada y el bulbo abajo, también dentro del vidrio
    K.cyl(6.2,6.2,70,'#EAF5FA',{m:'glass',p:[0,4,0]});K.sph(6.2,'#EAF5FA',{m:'glass',p:[0,39,0]});
    K.cap(6.2,6,'#EAF5FA',{m:'glass',p:[0,-34,0]});
    K.box(6.4,62,0.6,'#FBFAF5',{p:[0,6,-1.6],rad:0.2});
    K.cap(4.2,6,RE,{p:[0,-34,0.2]});K.cyl(1.3,1.3,40,RE,{p:[0,-12,0.4]});
    for(let i=0;i<=20;i++){const y=-26+i*2.8,big=i%5==0;K.box(big?3:1.8,0.32,0.3,'#3B4651',{p:[big?-1.6:-2.2,y,-1.1],rad:0.1});
      if(big&&i<20)K.box(1.6,1.3,0.3,'#3B4651',{p:[2.2,y,-1.1],rad:0.2})}
  },
  // Jeringa: barril con escala impresa, líquido, tapón, émbolo en cruz, aletas, pivote y aguja
  'enfermeria.b'(K){
    // jeringa: barril transparente con la escala impresa sobre él, líquido, tapón de hule negro, émbolo con vástago en cruz
    // y botón, aletas para los dedos, punta cónica, pivote de la aguja y aguja de metal
    const g=K.group({r:[0,0,-40]});
    K.cyl(7,7,46,'#E4F3FA',{m:'glass',parent:g});
    K.cyl(6.3,6.3,26,'#E9677A',{p:[0,-9.5,0],parent:g});
    K.cyl(6.4,6.4,3.2,'#2C2F33',{p:[0,5,0],parent:g});
    K.box(2,24,9,'#F2F2F0',{p:[0,18,0],rad:0.4,parent:g});K.box(9,24,2,'#F2F2F0',{p:[0,18,0],rad:0.4,parent:g});
    K.cyl(8,8,2,'#F2F2F0',{p:[0,31,0],parent:g});
    K.box(28,2.4,11,'#F2F2F0',{p:[0,23.6,0],rad:1.1,parent:g});
    K.cone(7,6,'#E4F3FA',{m:'glass',p:[0,-26,0],r:[180,0,0],parent:g});
    K.cyl(2.6,3.2,6,'#7FC7A2',{p:[0,-31,0],parent:g});
    K.cyl(0.55,0.55,22,'#C7CED6',{m:'metal',p:[0,-45,0],parent:g});
    for(let i=0;i<=8;i++){const y=-20+i*5,big=i%2==0,w=big?4.4:2.6,x=-w/2+1.2;K.box(w,0.45,0.4,'#4C5866',{p:[x-1,y,Math.sqrt(49-(x-1)*(x-1))+0.05],r:[0,Math.asin((x-1)/7)*180/Math.PI,0],rad:0.1,parent:g})}
  },
  // Manzana con hendidura, tallo y hoja
  'nutricion.a'(K){
    K.lathe([[0.01,-30],[8,-31],[18,-27],[27,-16],[31,-2],[30,12],[25,22],[16,27],[8,25],[2,20],[0.01,18]],RE);
    K.tube([[0,18,0],[1,28,0],[4,34,0]],1.6,BR);
    K.ext('M0 0 C6 -8 18 -8 22 -2 C16 4 6 4 0 0 Z',2,GR,{bevel:0.8,p:[3,32,0],r:[0,-30,20]});
    // brillo sobre la cáscara (antes quedaba hundido dentro de la manzana)
    {const m=K.sph(5,'#FF8A7A',{p:[-13.6,10,26.2],s:[1,1.6,0.4]});m.lookAt(-27.2,20,52.4)}
  },

  // Balanza de la justicia: base, columna, brazo y platillos colgando de cadenas
  'derecho.a'(K){
    K.cyl(16,20,5,GO,{m:'gold',p:[0,-40,0]});K.cyl(8,10,4,GO,{m:'gold',p:[0,-36,0]});
    K.cyl(2.4,2.4,70,GO,{m:'gold',p:[0,-2,0]});K.sph(5,GO,{m:'gold',p:[0,36,0]});
    K.cyl(1.8,1.8,72,GO,{m:'gold',p:[0,30,0],r:[0,0,90]});
    // tres cadenas por platillo que bajan hasta su borde (antes terminaban en el aire dentro del platillo)
    [-36,36].forEach(x=>{K.sph(2.4,GO,{m:'gold',p:[x,30,0]});
      [0,120,240].forEach(a=>{const t=a*Math.PI/180;K.tube([[x,30,0],[x+12.2*Math.cos(t),1,12.2*Math.sin(t)]],0.55,'#C9A23A',{m:'gold',nocap:true})});
      K.lathe([[0.01,-6],[9,-5],[12,-1],[12.5,0]],GO,{m:'gold',p:[x,1,0]})});
  },
  // Mazo a punto de golpear sobre la base, sin atravesarla
  'derecho.b'(K){
    // mazo de juez apoyado en la base de resonancia: la orilla de la cabeza (con aros dorados) toca la base
    // y el mango sale hacia un lado
    K.cyl(18,20,5,'#8F5E30',{m:'wood',p:[6,-30,0]});K.cyl(16,16,1,'#A36E3E',{m:'wood',p:[6,-27.2,0]});
    const g=K.group({p:[-6,-5.2,0],r:[0,0,70]});
    K.cyl(10,10,40,WO,{m:'wood',r:[0,0,90],parent:g});
    [-14,14].forEach(x=>K.cyl(10.6,10.6,3,GO,{m:'gold',p:[x,0,0],r:[0,0,90],parent:g}));
    K.cyl(3.4,3,48,'#A36E3E',{m:'wood',p:[0,-28,0],parent:g});K.sph(4,'#8F5E30',{m:'wood',p:[0,-52,0],parent:g});
  },
  // Monitor con código, marco, cuello y base; carcasa trasera con ventilación
  'computacion.a'(K){
    K.box(80,52,5,BK,{p:[0,14,0],rad:2});K.box(72,44,0.8,'#13283B',{p:[0,15,2.8],rad:0.4});
    const c=K.group({p:[0,15,3.4]});
    K.tube([[-14,9,0],[-24,0,0],[-14,-9,0]],1.8,'#5BE07A',{tension:0,parent:c});K.tube([[14,9,0],[24,0,0],[14,-9,0]],1.8,'#5BE07A',{tension:0,parent:c});K.tube([[5,11,0],[-5,-11,0]],1.8,YE,{parent:c});
    K.box(40,30,6,'#2E343B',{p:[0,14,-4.5],rad:3});
    for(let i=0;i<5;i++)K.box(24,1,1,'#22272D',{p:[0,6+i*4,-7.6],rad:0.3});
    K.box(8,16,5,GY,{m:'metal',p:[0,-17,-3],rad:1.5});K.box(36,3,20,GY,{m:'metal',p:[0,-25,-2],rad:1.4});
  },
  // Báscula de baño con pantalla y almohadillas antiderrapantes
  'o_bascula.a'(K){
    const g=K.group({r:[62,0,0]});
    K.box(70,10,70,'#EEF1F4',{rad:5,parent:g});K.box(64,1,64,'#DCE1E6',{p:[0,5.2,0],rad:3,parent:g});
    K.box(26,1.6,11,'#2B3540',{p:[0,5.8,-23],rad:1,parent:g});
    [-15,15].forEach(x=>K.box(16,1,30,'#D0D6DC',{p:[x,5.9,9],rad:3,parent:g}));
    [[-28,-28],[28,-28],[-28,28],[28,28]].forEach(([x,z])=>K.cyl(3,3,2,'#5B6670',{p:[x,-5.6,z],parent:g}));
    const t=K.group({p:[0,6.8,-23],r:[-90,0,0],parent:g});
    [-7,-2,4].forEach(x=>K.box(3,5,0.4,'#7CF2C8',{p:[x,0,0],rad:0.2,parent:t}));K.sph(0.6,'#7CF2C8',{p:[1,-2.4,0],parent:t});
  },

  // Alcancía de cerdito: cuerpo, hocico con fosas, orejas, patas, cola y moneda entrando
  'finanzas.b'(K){
    const P='#F2A7B8',PD='#E58AA0';
    K.sph(30,P,{s:[1.15,0.9,0.85]});
    const sn=K.group({p:[-34,0,0],r:[0,0,90]});K.cyl(9,10,8,P,{parent:sn});K.cyl(8,8,8.4,PD,{p:[0,0.4,0],parent:sn});
    [-3.5,3.5].forEach(z=>K.cyl(1.6,1.6,1,'#B9566E',{p:[-38.4,0,z],r:[0,0,90]}));
    [-10,10].forEach(z=>K.cone(5,10,PD,{p:[-18,26,z],r:[z<0?-20:20,0,-20]}));
    [[-16,-14],[-16,14],[16,-14],[16,14]].forEach(([x,z])=>K.cyl(5.4,5.4,12,PD,{p:[x,-28,z]}));
    // ojos sobre la superficie (antes quedaban hundidos dentro del cuerpo) y la moneda entrando por la ranura
    [-14,14].forEach(z=>{K.sph(2.6,BK,{p:[-30.2,8,z*0.6]})});
    K.tube([[34,4,0],[40,8,0],[42,2,3],[38,0,0],[42,-2,0]],1.4,PD);
    K.box(16,1,3,'#B9566E',{p:[2,27,0],rad:0.4});
    K.cyl(9,9,2.6,GO,{m:'gold',p:[2,32,0],r:[90,0,0]});
  },
  // Moneda gruesa con borde estriado y signo de pesos en ambas caras
  'finanzas.a'(K){
    K.cyl(40,40,8,GO,{m:'gold',r:[90,0,0],seg:72});
    for(let i=0;i<60;i++){const a=i/60*Math.PI*2;K.box(1,1.2,8.4,'#C9961E',{m:'gold',p:[Math.cos(a)*40,Math.sin(a)*40,0],r:[0,0,a*180/Math.PI],rad:0.2})}
    [4.2,-4.2].forEach(z=>{K.tor(32,1,'#C9961E',{m:'gold',p:[0,0,z]});
      const g=K.group({p:[0,0,z],r:[0,z<0?180:0,0]});
      K.tube([[9,13,0],[4,16,0],[-6,15,0],[-10,8,0],[-4,1,0],[6,-1,0],[11,-7,0],[7,-15,0],[-4,-16,0],[-10,-12,0]],2.4,'#B8861C',{m:'gold',parent:g});
      K.tube([[0,22,0],[0,-22,0]],2,'#B8861C',{m:'gold',parent:g})});
  },
  // Pizarrón verde con marco de madera, escritura en gis, bandeja con gis y borrador, caballete
  'educacion.a'(K){
    K.box(80,56,4,'#9A6A3A',{m:'wood',p:[0,14,0],rad:1.4});K.box(72,48,0.8,'#2F5E45',{p:[0,14,2.2],rad:0.3});
    K.box(72,48,0.8,'#2F5E45',{p:[0,14,-2.2],rad:0.3});
    const w=K.group({p:[0,14,2.8]});
    [[-12,12,22],[-8,4,30],[-14,-4,18]].forEach(([x,y,l])=>K.tube([[x-l/2+6,y,0],[x+l/2+6,y,0]],0.9,'#F3F1EA',{parent:w}));
    K.tube([[16,10,0],[28,-2,0]],1,'#F3F1EA',{parent:w});K.tube([[28,10,0],[16,-2,0]],1,'#F3F1EA',{parent:w});
    K.box(70,2,6,'#8A5A36',{m:'wood',p:[0,-15,3],rad:0.6});K.box(10,1.6,1.6,WH,{p:[-12,-13.2,4],rad:0.6});K.box(12,3,4,'#E9677A',{p:[14,-12.6,4],rad:0.8});
    [[-30,6],[30,6]].forEach(([x,z])=>K.cyl(1.6,1.6,30,'#8A5A36',{m:'wood',p:[x*1.1,-26,z],r:[-10,0,x<0?-6:6]}));K.cyl(1.6,1.6,34,'#8A5A36',{m:'wood',p:[0,-24,-10],r:[20,0,0]});
    const wb=K.group({p:[0,14,-2.8],r:[0,180,0]});
    [[-6,14,30],[-2,6,22],[-10,-2,26]].forEach(([x,y,l])=>K.tube([[x-l/2,y,0],[x+l/2,y,0]],0.9,'#F3F1EA',{parent:wb}));
    K.tube([[16,12,0],[22,4,0],[28,12,0]],1,'#F3F1EA',{parent:wb,tension:0});K.tube([[16,-2,0],[28,-2,0]],1,'#F3F1EA',{parent:wb});
  },
  // Birrete: tablero, gorro, botón y borla
  'educacion.b'(K){
    K.cyl(22,24,20,'#2B3540',{p:[0,-8,0]});
    const b=K.box(66,3,66,'#3A4652',{p:[0,4,0],r:[0,45,0],rad:0.8});
    K.cyl(3,3,2,GO,{m:'gold',p:[0,6.4,0]});
    K.tube([[0,6.6,0],[20,6,20],[30,4,30]],0.8,GO,{m:'gold',nocap:true});
    K.tube([[30,4,30],[30,-14,30]],0.9,GO,{m:'gold'});K.cyl(2.6,4,10,GO,{m:'gold',p:[30,-18,30]});
  },
  // Casco de obra con visera al frente
  'civil.a'(K){
    // casco de obra: domo con su cresta, ala corta alrededor y visera más larga al frente, y la calcomanía
    K.sph(30,YE,{s:[1,0.95,1.08]}).geometry=new THREE.SphereGeometry(30,48,24,0,Math.PI*2,0,Math.PI/2);
    K.cyl(31,31,3,YE,{p:[0,0.5,0],s:[1,1,1.08]});
    const br=[];for(let i=0;i<72;i++){const a=i/72*Math.PI*2,f=Math.max(0,Math.sin(a));br.push([Math.cos(a)*(34+f*f*9),Math.sin(a)*(35+f*f*11)])}
    K.shape(br,null,2.4,'#E3B526',{p:[0,-1,0],r:[90,0,0],bevel:0.8});
    K.tor(29,3.4,'#F8DA6A',{p:[0,0,0],r:[0,90,0],arc:180,s:[1,1,1.08]});
    const st=K.group({p:[0,13,29.4],r:[-26,0,0]});K.cyl(7,7,1,'#E2683E',{r:[90,0,0],parent:st});K.box(6,1.6,1.4,WH,{rad:0.5,parent:st});
  },

  // Llave perica con quijadas y tornillo sinfín




  // Candado dorado con arco de acero y ojo de cerradura
  'ciberseguridad.b'(K){
    K.box(56,46,18,GO,{m:'gold',p:[0,-10,0],rad:6});
    K.tube([[-17,12,0],[-17,30,0],[-12,40,0],[0,43,0],[12,40,0],[17,30,0],[17,12,0]],4,ST,{m:'metal'});
    [9.3,-9.3].forEach(z=>{K.cyl(5,5,1.2,'#7A5A1A',{p:[0,-6,z],r:[90,0,0]});K.box(4,12,1.2,'#7A5A1A',{p:[0,-14,z],rad:0.6})});
  },

  // Laptop: base con teclado y touchpad; pantalla inclinada con bisagra y código; tapa trasera con logo
  'computacion.b'(K){
    K.box(70,5,46,'#A9B6C2',{m:'metal',p:[0,0,0],rad:2});
    const kb=K.group({p:[0,2.6,-4]});
    for(let r=0;r<4;r++)for(let c=0;c<11;c++)K.box(4.6,1.2,4.2,'#3A4048',{p:[-27.5+c*5.5,0,-9+r*5.6],rad:0.6,parent:kb});
    K.box(30,1.4,4.2,'#3A4048',{p:[0,0,13.4],rad:0.6,parent:kb});
    K.box(20,0.6,10,'#8C96A0',{m:'metal',p:[0,2.6,17],rad:1});
    const lid=K.group({p:[0,1.5,-22],r:[-14,0,0]});
    K.cyl(2,2,56,'#8C96A0',{m:'metal',r:[0,0,90],parent:lid});
    K.box(70,46,3,'#3A4048',{p:[0,24,0],rad:1.4,parent:lid});
    K.box(62,38,0.6,'#13283B',{p:[0,25,1.5],rad:0.3,parent:lid});
    const code=K.group({p:[0,25,2.1],parent:lid});
    K.tube([[-12,7,0],[-20,0,0],[-12,-7,0]],1.3,'#5BE07A',{tension:0,parent:code});
    K.tube([[12,7,0],[20,0,0],[12,-7,0]],1.3,'#5BE07A',{tension:0,parent:code});
    K.tube([[4,9,0],[-4,-9,0]],1.3,YE,{parent:code});
    K.cyl(4,4,0.8,'#C9D0D6',{m:'metal',p:[0,24,-1.8],r:[90,0,0],parent:lid});
  },
  // Compás de dibujo sobre un plano enrollado a medias
  'arquitectura.a'(K){
    K.box(74,1.6,50,'#3F82C4',{p:[0,0,0],rad:0.6});
    [-14,-6,2,10].forEach((z,i)=>K.box(i%2?30:46,0.4,1.2,'#EAF4FB',{p:[-8,1,z],rad:0.2}));
    K.box(18,0.4,18,'#EAF4FB',{p:[22,1,10],rad:0.2});K.box(14,0.5,14,'#3F82C4',{p:[22,1.1,10],rad:0.2});
    K.cyl(5,5,50,'#5B9BD8',{p:[-37,5,0],r:[90,0,0]});K.cyl(2.2,2.2,50.4,'#2C6AA8',{p:[-37,5,0],r:[90,0,0]});
    const c=K.group({p:[6,1,0]});
    K.cyl(3.4,3.4,4,'#8C96A0',{m:'metal',p:[0,62,0],r:[90,0,0],parent:c});
    K.cyl(1.6,2,10,'#3A4048',{p:[0,70,0],parent:c});K.sph(2.4,'#3A4048',{p:[0,76,0],parent:c});
    K.tube([[0,60,0],[-16,2,6]],1.8,ST,{m:'metal',parent:c});
    K.cone(1.2,4,'#8C96A0',{m:'metal',p:[-16.6,0,6.2],r:[180,0,15],parent:c});
    K.tube([[0,60,0],[16,10,-4]],1.8,ST,{m:'metal',parent:c});
    K.cyl(2.2,2.2,8,'#F2D3A0',{p:[17.3,5.5,-5],r:[0,0,17],parent:c});
    K.cone(2.2,4,'#3A4048',{p:[18.6,0.8,-5],r:[180,0,17],parent:c});
    K.tube([[-6,38,1.5],[6,38,-1.5]],0.9,'#5B6670',{m:'metal',parent:c});
  },
  // Corbata con nudo, cuello de camisa y franjas en ambas caras
  'negocios.b'(K){

    // v131: corbata azul marino con rayas doradas, nudo y pisacorbata (sin el cuello blanco que se veía raro)
    const tie='M-9 -14 L9 -14 L15 50 L0 66 L-15 50 Z';
    K.ext(tie,6,NA,{bevel:1.6});
    K.ext('M-11 -30 L11 -30 L7.5 -12 L-7.5 -12 Z',9,'#1F3554',{bevel:2.2});
    [[0,4,13],[0,18,17],[0,32,21],[0,46,24]].forEach(([x,y,w])=>{[4.9,-4.9].forEach(z=>K.box(w,3.2,0.9,GO,{p:[x,-y,z],r:[0,0,-32],rad:0.3}))});
    K.box(22,3,9,GO,{m:'gold',p:[0,-26,0],rad:1});
  },
  // Campana de Gauss: superficie con volumen sobre una base con ejes y marcas de desviación
  'actuaria.b'(K){

    // v131: la campana de probabilidad pintada en un pizarrón parado, con ejes y marcas (antes parecía una carpa)
    K.box(86,64,5,WH,{p:[0,10,0],rad:3});
    K.box(80,58,1,'#EAF2F8',{p:[0,10,2.4],rad:2});
    const pts=[];for(let i=0;i<=40;i++){const x=-34+i*1.7;pts.push([x,40*Math.exp(-(x*x)/(2*10*10))])}
    const d='M-34 0 '+pts.map(q=>'L'+q[0].toFixed(2)+' '+(-q[1]).toFixed(2)).join(' ')+' L34 0 Z';
    K.ext(d,3,BL,{bevel:0.8,p:[0,-12,4]});
    K.box(72,1.6,2,'#3A4048',{p:[0,-12.6,4.6],rad:0.4});K.box(1.6,48,2,'#3A4048',{p:[-35,11,4.6],rad:0.4});
    [-20,-10,0,10,20].forEach(x=>K.box(1,3,2,'#3A4048',{p:[x,-14.6,4.6],rad:0.2}));
    K.box(1.2,40,1.4,'#F6CD3B',{p:[0,8,5.6],rad:0.3});
    K.box(60,4,10,'#8C96A0',{p:[0,-24,2],rad:1.2,m:'metal'});
  },
  // Palmera en isla: tronco curvo con anillos, hojas con folíolos en todas direcciones, cocos, arena y agua
  'turismo.b'(K){
    K.cyl(38,38,3,'#5FB4E8',{p:[0,-4,0],seg:56});
    K.sph(30,'#F3D98A',{p:[0,-4,0],s:[1,0.3,0.8]});
    const T=[[0,2,0],[3,20,0],[8,38,2],[14,56,3]];
    K.tube(T,4,'#9A6A3E',{});
    const curve=new THREE.CatmullRomCurve3(T.map(p=>new THREE.Vector3(...p)));
    for(let i=1;i<10;i++){const p=curve.getPoint(i/10);K.tor(4.2,0.9,'#7A4E26',{p:[p.x,p.y,p.z],r:[90,0,0]})}
    const top=[14,57,3];
    for(let k=0;k<7;k++){const a=k*360/7+10;const q=K.group({p:top,r:[0,a,0]});
      const sp=[[0,0,0],[12,3,0],[24,0,0],[34,-8,0],[40,-16,0]];
      K.tube(sp,0.9,'#2F7F3E',{parent:q,nocap:true});
      const crv=new THREE.CatmullRomCurve3(sp.map(v=>new THREE.Vector3(...v)));
      for(let j=1;j<14;j++){const t=j/14,pt=crv.getPoint(t),tg=crv.getTangent(t);const len=9*Math.sin(Math.PI*Math.min(1,t*1.1))+2;
        [1,-1].forEach(sd=>{const fz=sd*len;const tip=[pt.x+tg.x*4,pt.y-len*0.45,pt.z+fz];K.tube([[pt.x,pt.y,pt.z],[(pt.x+tip[0])/2,pt.y-len*0.15,pt.z+fz*0.55],tip],0.9,'#4FAE5B',{parent:q,nocap:true})})}}
    [[11,53,6],[17,52,7],[14,52,-1]].forEach(p=>K.sph(3.6,'#6B4423',{p}));
  },
  // Casa con techo de dos aguas, chimenea, puerta, ventanas en frente y costados, y corazón
  'trabajosocial.b'(K){
    K.box(50,36,40,CR,{p:[0,18,0],rad:1.2});
    const gable='M-25 0 L25 0 L0 -22 Z';
    [20.2,-20.2].forEach(z=>K.ext(gable,0.8,CR,{bevel:0,p:[0,36,z]}));
    const L=Math.hypot(30,24.5),A=Math.atan2(24.5,30)*180/Math.PI;
    K.box(L,2.6,48,RE,{p:[-15,46.3,0],r:[0,0,A],rad:0.8});
    K.box(L,2.6,48,RE,{p:[15,46.3,0],r:[0,0,-A],rad:0.8});
    K.cyl(2.2,2.2,49,'#C23B30',{p:[0,58.5,0],r:[90,0,0]});
    K.box(7,16,7,'#9A3A2E',{p:[14,55,-8],rad:0.8});
    K.box(14,22,1.6,'#8A5A36',{p:[9,11,20.4],rad:0.6});K.sph(1,GO,{m:'metal',p:[13,11,21.4]});
    K.box(13,11,1,'#AEE0F2',{p:[-12,25,20.3],rad:0.4});K.box(13,1,1.6,'#FFFFFF',{p:[-12,25,20.6],rad:0.3});K.box(1,11,1.6,'#FFFFFF',{p:[-12,25,20.6],rad:0.3});
    [25.3,-25.3].forEach(x=>{K.box(1,11,13,'#AEE0F2',{p:[x,24,0],rad:0.4});K.box(1.6,1,13,'#FFFFFF',{p:[x,24,0],rad:0.3});K.box(1.6,11,1,'#FFFFFF',{p:[x,24,0],rad:0.3})});
    K.box(13,11,1,'#AEE0F2',{p:[0,25,-20.3],rad:0.4});K.box(13,1,1.6,'#FFFFFF',{p:[0,25,-20.6],rad:0.3});K.box(1,11,1.6,'#FFFFFF',{p:[0,25,-20.6],rad:0.3});
    // corazón en la pared, bajo la ventana (antes la tapaba)
    K.ext('M0 6 C-8 0 -10 -4 -8 -7 C-6 -10 -2 -9 0 -6 C2 -9 6 -10 8 -7 C10 -4 8 0 0 6 Z',2,RE,{bevel:0.7,p:[-12,10.5,21],s:[0.68,0.68,1]});
  },
};

/* cara de Rumbo pintada en un lienzo: crema, marcas, ojos grandes con brillo, sonrisa, chapas y pecas */
export function faceTex(o){o=o||{};const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),R=256;
  /* espalda: tapa de latón cerrada, como un reloj de bolsillo real: anillos grabados, rosa de los vientos al centro
     (por su nombre, Rumbo), rayado radial fino y bisagra arriba */
  if(o.back){const gr=g.createRadialGradient(R-60,R-70,20,R,R,256);gr.addColorStop(0,'#E8BE62');gr.addColorStop(.6,'#D19C40');gr.addColorStop(1,'#A8752A');g.fillStyle=gr;g.fillRect(0,0,512,512);
    g.strokeStyle='rgba(122,74,22,.25)';g.lineWidth=2;for(let a=0;a<360;a+=4){const t=a*Math.PI/180;g.beginPath();g.moveTo(R+Math.cos(t)*120,R+Math.sin(t)*120);g.lineTo(R+Math.cos(t)*200,R+Math.sin(t)*200);g.stroke()}
    [[236,10,'#9C6A22'],[212,5,'#FFE6A8'],[200,4,'#9C6A22'],[120,6,'#9C6A22'],[108,3,'#FFE6A8']].forEach(q=>{g.strokeStyle=q[2];g.lineWidth=q[1];g.beginPath();g.arc(R,R,q[0],0,7);g.stroke()});
    /* rosa de los vientos: cuatro puntas largas y cuatro cortas, en dos tonos */
    const star=(r1,r2,rot,c1,c2)=>{for(let k=0;k<4;k++){const t=rot+k*Math.PI/2,l=t-Math.PI/4,rr=t+Math.PI/4;
      g.fillStyle=c1;g.beginPath();g.moveTo(R,R);g.lineTo(R+Math.cos(t)*r1,R+Math.sin(t)*r1);g.lineTo(R+Math.cos(rr)*r2,R+Math.sin(rr)*r2);g.fill();
      g.fillStyle=c2;g.beginPath();g.moveTo(R,R);g.lineTo(R+Math.cos(t)*r1,R+Math.sin(t)*r1);g.lineTo(R+Math.cos(l)*r2,R+Math.sin(l)*r2);g.fill()}};
    star(70,22,Math.PI/4,'#C98E2E','#F6D27E');star(100,28,-Math.PI/2,'#9C6A22','#FBE3A6');
    g.fillStyle='#D9534F';g.beginPath();g.moveTo(R,R-100);g.lineTo(R+14,R-30);g.lineTo(R-14,R-30);g.fill();
    g.fillStyle='#7A4A16';g.beginPath();g.arc(R,R,14,0,7);g.fill();g.fillStyle='#F6D27E';g.beginPath();g.arc(R-3,R-3,6,0,7);g.fill();
    g.fillStyle='#9C6A22';g.fillRect(R-34,18,68,18);g.fillStyle='#F6D27E';g.fillRect(R-30,21,60,5);
    return c}
  g.fillStyle='#FBF0DA';g.fillRect(0,0,512,512);
  g.strokeStyle='#C9B48C';g.lineCap='round';
  for(let a=0;a<360;a+=30){if(a===270)continue;const t=a*Math.PI/180,r0=a%90===0?196:208;g.lineWidth=a%90===0?9:7;g.beginPath();g.moveTo(R+Math.cos(t)*r0,R+Math.sin(t)*r0);g.lineTo(R+Math.cos(t)*232,R+Math.sin(t)*232);g.stroke()}
  // chapas y pecas
  g.fillStyle='rgba(244,160,150,.7)';[[R-120,R+92],[R+120,R+92]].forEach(p=>{g.beginPath();g.ellipse(p[0],p[1],34,22,0,0,7);g.fill()});
  g.fillStyle='rgba(150,90,50,.55)';[[-126,70],[-110,84],[-134,88],[126,70],[110,84],[134,88]].forEach(p=>{g.beginPath();g.arc(R+p[0],R+p[1],4.5,0,7);g.fill()});
  // ojos
  [-1,1].forEach(sd=>{const x=R+sd*64,y=R+18;g.fillStyle='#3A2213';g.beginPath();
    if(o.closed){g.lineWidth=12;g.strokeStyle='#3A2213';g.beginPath();g.arc(x,y+10,30,Math.PI*1.1,Math.PI*1.9);g.stroke()}
    else{g.ellipse(x,y,33,56,0,0,7);g.fill();g.fillStyle='#FFFFFF';g.beginPath();g.ellipse(x-10,y-22,11,16,-.3,0,7);g.fill();g.beginPath();g.arc(x+11,y+22,6,0,7);g.fill()}});
  // sonrisa
  g.strokeStyle='#3A2213';g.lineWidth=12;g.lineCap='round';g.beginPath();g.arc(R,R+78,34,Math.PI*.18,Math.PI*.82);g.stroke();
  return c}
function texMat(K,canvas){const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
/* Rumbo 3D fiel al dibujo de siempre (modelo U): mismas medidas (coordenadas del dibujo de 100, y hacia arriba,
   centro de la caja en 0), mismos colores y mismas piezas. La carátula lleva la cara real del dibujo (lienzo en vivo). */
export function rumbo3d(K,o){o=o||{};
  const SRING='#E9B44C',SRINGS='#C68E2E',SDIAL='#FBF3E2',CAP='#9A5B33',CAPS='#7A4426',CAPL='#B27245',FUR='#F6E8CF',STR='#4E2E19',GOLD='#E3A845',LENS='#8FB7D6',BOOT='#3F78C8',SOLE='#D9B98A';
  /* articulaciones iguales a las del dibujo: cada grupo gira y se mueve alrededor del mismo pivote que su pieza plana
     (rk-root, rk-body, rk-hat, rk-gog, rk-arrow, rk-legL/R, rk-kneeL/R, rk-ftL/R, rk-handL/R); dentro de cada grupo
     las piezas usan coordenadas absolutas (x = X−50, y = 57.6−Y del dibujo de 100) */
  const top=K.group({p:[0,0,0]}),J={};
  const pg=(parent,X,Y,name)=>{const x=X-50,y=57.6-Y,out=K.group({parent,p:[x,y,0]}),inn=K.group({parent:out,p:[-x,-y,0]});out.name=name;out.userData.pv=[x,y];J[name]=out;return inn};
  const root=pg(top,50,97,'root'),body=pg(root,50,82,'body');
  /* caja: aro de latón de radio 24.4 con grosor; la carátula de radio 19.8 al frente, hundida un poco */
  K.cyl(24.4,24.4,13,SRING,{r:[90,0,0],parent:body,seg:72});
  K.tor(22.2,2.3,SRING,{p:[0,0,6.4],parent:body});K.tor(22.2,2.3,SRINGS,{p:[0,0,-6.4],parent:body});
  const ft=o.faceCanvas?new THREE.CanvasTexture(o.faceCanvas):texMat(K,faceTex({}));ft.colorSpace=THREE.SRGBColorSpace;
  const fm=new THREE.Mesh(new THREE.CircleGeometry(19.8,72),new THREE.MeshBasicMaterial({map:ft}));fm.position.z=6.6;fm.userData.ink=1;body.add(fm);body.userData.face=fm;body.userData.faceTex=ft;
  const bm=new THREE.Mesh(new THREE.CircleGeometry(19.8,72),new THREE.MeshBasicMaterial({map:texMat(K,faceTex({back:true}))}));bm.position.z=-6.6;bm.rotation.y=Math.PI;bm.userData.ink=1;body.add(bm);
  /* espalda: mochila de aviador de cuero (lo que lleva un piloto para el paracaídas o el mapa), con tapa, hebilla de latón,
     bolsillo, costuras, dos correas que suben por los hombros hasta el gorro */
  {const LE='#8A5530',LE2='#A8693C',LE3='#6E4022';
   K.box(24,21,6.8,LE,{parent:body,p:[0,-4,-9.6],rad:3.6});
   K.box(24.8,9,7.6,LE2,{parent:body,p:[0,2.6,-9.8],rad:3.2});
   K.box(3,8,.8,LE3,{parent:body,p:[0,-1.2,-13.7],rad:.3});
   K.box(4.6,3.4,1,GOLD,{parent:body,p:[0,-4.4,-13.9],rad:.5,m:'metal'});K.box(2.6,1.4,1.2,LE3,{parent:body,p:[0,-4.4,-14.1],rad:.3});
   K.box(15,7,2.6,LE2,{parent:body,p:[0,-10.6,-13.4],rad:1.6});K.box(15.4,1.6,3,LE3,{parent:body,p:[0,-7.6,-13.4],rad:.5});
   [-1,1].forEach(sd=>{K.tube([[sd*6.6,6,-9],[sd*7.4,13,-8.6],[sd*7.6,19.5,-6.2],[sd*7.4,24,-2]],1,LE3,{parent:body});
     K.box(2.4,14,4.8,LE3,{parent:body,p:[sd*12.4,-4,-9.8],rad:.8})});
}
  /* gorro de aviador como uno real: una sola pieza de cuero (casquete y orejeras cortados juntos) que envuelve la caja,
     paneles cosidos de adelante hacia atrás, borde de borrego continuo y esponjado por toda la orilla (frente y orejeras),
     correa con hebilla en la orejera izquierda y botón arriba */
  const hat=pg(body,50,42,'hat');const HY=9.4,HR=26,HZ=.48,ARC=Math.PI*HR/2;
  /* hasta dónde baja la orilla según el ángulo alrededor de la cabeza (0 = derecha, 90° = frente) */
  const sm=(e0,e1,x)=>{const t=Math.min(1,Math.max(0,(x-e0)/(e1-e0)));return t*t*(3-2*t)};
  const edge=f=>{const c=Math.abs(Math.cos(f)),fr=Math.max(0,Math.sin(f)),bk=Math.max(0,-Math.sin(f));
    const flap=27*Math.sqrt(sm(.8,.985,c));return ARC*(.8-.02*fr*fr)+ARC*.1*bk+(1-fr*.5)*ARC*.06*c+flap};
  /* punto de la superficie: arco de esfera hasta el ecuador y luego cae recto (como cae el cuero sobre las orejas) */
  const pt=(f,u,o)=>{o=o||0;let r,y;if(u<=ARC){const t=u/HR;r=(HR+o)*Math.sin(t);y=HY+(HR+o)*Math.cos(t)}else{r=HR+o;y=HY-(u-ARC)};
    return new THREE.Vector3(r*Math.cos(f),y,r*Math.sin(f)*HZ+(o?o*.4*Math.sin(f):0))};
  const surf=(f0,f1,nf,nu,c,o,cut)=>{const P=[],I=[];for(let j=0;j<=nu;j++)for(let i=0;i<=nf;i++){const f=f0+(f1-f0)*i/nf,U=cut?Math.min(edge(f),cut):edge(f),v=pt(f,U*j/nu,o);P.push(v.x,v.y,v.z)}
    for(let j=0;j<nu;j++)for(let i=0;i<nf;i++){const A=j*(nf+1)+i,B=A+1,C=A+nf+1,D=C+1;I.push(A,B,C,B,D,C)}
    const gm=new THREE.BufferGeometry();gm.setAttribute('position',new THREE.Float32BufferAttribute(P,3));gm.setIndex(I);gm.computeVertexNormals();
    const m=K.sph(1,c,{parent:hat});m.geometry=gm;return m};
  surf(0,Math.PI*2,128,40,CAP,0);
  /* panel claro del centro (de la frente a la nuca) y la correa oscura donde van las gafas */
  surf(Math.PI*.5-.3,Math.PI*.5+.3,16,24,CAPL,.25);surf(-Math.PI*.5-.3,-Math.PI*.5+.3,16,24,CAPL,.25,ARC*.92);
  /* costuras: líneas finas a cada lado de los paneles */
  [.5-.115,.5+.115,-.5-.115,-.5+.115,.2,.8,-.2,-.8].forEach(k=>{const f=Math.PI*k,L=[];for(let j=1;j<=10;j++)L.push(pt(f,Math.min(edge(f),ARC*.98)*j/10.6,.45).toArray());K.tube(L,.42,CAPS,{parent:hat})});
  K.sph(2.8,CAPS,{parent:hat,p:[0,HY+HR-.2,0],s:[1,.55,1]});
  /* borde de borrego: un rollo continuo por toda la orilla, con bultos irregulares como lana */
  {const L=[];for(let i=0;i<120;i++){const f=i/120*Math.PI*2;L.push(pt(f,edge(f)-.6,1.4))}
   const crv=new THREE.CatmullRomCurve3(L,true),TS=360,RS=20;const gm=new THREE.TubeGeometry(crv,TS,3.6,RS,true);const P=gm.attributes.position,v=new THREE.Vector3(),c=new THREE.Vector3();
   /* más grueso al frente, más delgado en las orejeras; bultos grandes y suaves como lana de borrego */
   for(let s=0;s<=TS;s++){c.set(0,0,0);for(let r=0;r<=RS;r++)c.add(v.fromBufferAttribute(P,s*(RS+1)+r));c.multiplyScalar(1/(RS+1));
    const fr=Math.max(0,c.z)/(HR*HZ),up=sm(HY-6,HY+5,c.y),th=(.34+.66*up)*(.8+.2*Math.min(1,fr*1.3));
    for(let r=0;r<=RS;r++){const i=s*(RS+1)+r;v.fromBufferAttribute(P,i);const d=v.clone().sub(c);
     const k=1+.22*Math.sin(v.x*.55+v.y*.45+1)*Math.sin(v.z*.7-v.y*.5)+.12*Math.sin(v.x*1.2-v.z+v.y*.9);
     d.multiplyScalar(th*k);P.setXYZ(i,c.x+d.x,c.y+d.y,c.z+d.z)}}
   gm.computeVertexNormals();const m=K.sph(1,FUR,{parent:hat});m.geometry=gm}
  /* correa con hebilla dorada en la orejera izquierda */
  {const f=Math.PI,e=edge(f);const a1=pt(f,e-3,1.6),a2=pt(f,e+3.5,1.2);a2.x+=1.5;a2.z+=3;const a3=a2.clone().add(new THREE.Vector3(3.2,-5,3.4));
   K.tube([a1.toArray(),a2.toArray(),a3.toArray()],.9,STR,{parent:hat});K.box(3,2.6,1,GOLD,{parent:hat,p:[a2.x+.6,a2.y-1.2,a2.z+.9],rad:.4})}
  /* gafas sobre el gorro: aros dorados con cristal azul, su brillo y el puente */
  const gog=pg(hat,50,32.6,'gog');[-1,1].forEach(sd=>{const g=K.group({parent:gog,p:[sd*8.9,25.2,10.6],r:[-26,sd*-16,0]});K.tor(5.6,1.45,GOLD,{parent:g});K.cyl(4.5,4.5,1,LENS,{parent:g,r:[90,0,0]});K.sph(1.2,'#C4DDF0',{parent:g,p:[-1.7,1.7,.7],s:[1,1,.3]})});
  K.box(5,2.6,1.6,GOLD,{parent:gog,p:[0,25.8,11.6],r:[-26,0,0],rad:.6});
  /* flecha dorada inclinada sobre el botón */
  const ar=K.group({parent:pg(hat,50,24.4,'arrow'),p:[0,HY+HR*1.02-1,0],r:[0,0,16]});K.cyl(.75,.75,15,GOLD,{parent:ar,p:[0,7.5,0]});K.ext('M-4.6 0 L0 -8 L4.6 0 Z',1.8,GOLD,{parent:ar,p:[0,14.6,0],bevel:.4});
  /* piernas con cadera, rodilla y tobillo: muslo azul oscuro (casi todo detrás de la caja), espinilla con botón dorado y bota */
  [-1,1].forEach(sd=>{const n=sd<0?'L':'R',hx=50+sd*8.5,x=sd*8.5;const leg=pg(root,hx,74.8,'leg'+n);K.cyl(4.4,4.4,14.6,'#2F5FA8',{parent:leg,p:[x,-20.1,-1]});
    const kn=pg(leg,hx,81,'knee'+n);K.cyl(5.3,5.3,13.4,BOOT,{parent:kn,p:[x,-25.7,0]});K.sph(1.2,GOLD,{parent:kn,p:[x-sd*2.7,-25.8,5]});
    const ft=pg(kn,hx,88.4,'ft'+n);K.box(15,6,11,BOOT,{parent:ft,p:[x+sd*3,-34.4,1.2],rad:2.8});K.box(15.6,1.8,11.6,SOLE,{parent:ft,p:[x+sd*3,-37.6,1.2],rad:.8})});
  if(o.drive){const w=wheel3d(K,root);w.position.set(0,-19,17);top.userData.wheel=w;top.userData.gl=[glove3d(K,w,[-9,0,1.6]),glove3d(K,w,[9,0,1.6])];top.userData.gl[0].rotation.z=-1.2;top.userData.gl[1].rotation.z=1.2}
  else{const hL=pg(root,15,70,'handL'),a=glove3d(K,hL,[-35,-12.4,2]),b=glove3d(K,pg(root,86,60,'handR'),[36,-2.4,2]);a.rotation.z=Math.PI+.35;b.rotation.z=Math.PI-.35;
   /* mano para pensar: puño con el índice estirado, apoyada en la barbilla */
   const t=gloveThink3d(K,hL,[-35,-12.4,2]);t.visible=false;
   /* cejas de pensar: una levantada y otra fruncida, al frente de la carátula (solo se ven pensando) */
   const bw=K.group({parent:body,p:[0,0,7.2]});bw.visible=false;bw.scale.setScalar(0);
   K.cap(.8,4.4,'#4A2A16',{parent:bw,p:[-7.2,12.2,.4],r:[0,0,68]});K.cap(.8,4.4,'#4A2A16',{parent:bw,p:[7,10.4,.4],r:[0,0,-74]});
   top.userData.hands={L:a,Lt:t,brows:bw}}
  top.userData.face=body.userData.face;top.userData.faceTex=body.userData.faceTex;top.userData.J=J;
  return top}
export function glove3d(K,parent,p){const h=K.group({p:p,parent:parent});K.sph(4,'#FFFFFF',{parent:h,s:[1.05,1,.75]});[-2.4,-.8,.8,2.4].forEach((x,i)=>K.cap(.95,3.2-Math.abs(i-1.5)*.5,'#FFFFFF',{parent:h,p:[x,4.6,0]}));K.cap(1,2.4,'#FFFFFF',{parent:h,p:[-4.2,.6,.6],r:[0,0,50]});K.cyl(3.6,3.9,2.4,'#FFFFFF',{parent:h,p:[0,-4.4,0]});return h}
export function gloveThink3d(K,parent,p){const h=K.group({p:p,parent:parent});
 K.sph(4,'#FFFFFF',{parent:h,s:[1.05,1,.85]});
 /* tres dedos doblados (nudillos al frente) */
 [-.6,1.2,2.9].forEach((x,i)=>K.sph(1.45,'#FFFFFF',{parent:h,p:[x,2.6-i*.2,2.3],s:[1,1,1]}));
 /* índice estirado hacia arriba y el pulgar debajo */
 K.cap(1.05,5.2,'#FFFFFF',{parent:h,p:[-2.6,6.4,1.2],r:[0,0,6]});K.cap(1.05,2.4,'#FFFFFF',{parent:h,p:[-3.2,-.4,2.4],r:[0,0,-70]});
 K.cyl(3.6,3.9,2.4,'#FFFFFF',{parent:h,p:[0,-4.4,0]});return h}
export function wheel3d(K,parent){const w=K.group({parent:parent});K.tor(9,1.5,'#5B4A3A',{parent:w});K.box(18,1.6,1.6,'#5B4A3A',{parent:w,rad:.6});K.box(1.6,9,1.6,'#5B4A3A',{parent:w,p:[0,-4.5,0],rad:.6});K.cyl(2.4,2.4,2,'#E3A845',{parent:w,r:[90,0,0]});K.cyl(1.4,1.4,14,'#5B4A3A',{parent:w,p:[0,-8,-5],r:[50,0,0]});return w}
