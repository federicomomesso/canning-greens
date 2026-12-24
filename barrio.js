// Canning Greens en 3D. Mientras te movés dibuja a la resolución que la placa sostiene fluida;
// cuando frenás, suma pasadas (sol y cielo con sombras reales, foco de lente) hasta quedar en 4K limpio.
import * as THREE from './vendor/three.module.min.js';
import { VERT, FRAG, LUZ, DIA, M, texturas, follaje, pantalla } from './luz.js';
import { casas, casaElegida, arbol, ESPECIES, ARBUSTO, auto, columna, poste, persona, portico, juegos, arcos, Obra } from './formas.js';
import { repartir, mapa, MAPA, manzanas, lotes, canteros, ELEGIDO, plaza, laguna, reserva, OESTE, NORTE, SUR, este, BULEVAR, VEREDA, T } from './plano.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), tr = (p, a, b) => clamp((p - a) / (b - a)), suave = t => t * t * (3 - 2 * t);
const EX = ELEGIDO.x, EZ = ELEGIDO.z, PX = (plaza.x0 + plaza.x1) / 2, PZ = plaza.z0;
// momento, cámara, hacia dónde mira, radio con sombra, apertura del lente
const RUTA = [
  [0, [-70, 1.35, 215], [-30, 4.6, 125], 70, .035], [.06, [-66, 3.4, 206], [-24, 3, 112], 90, .02], [.125, [-52, 170, 440], [-10, 0, 40], 430, 0],
  [.18, [-30, 700, 690], [-4, 0, 22], 480, 0], [.235, [-34, 690, 660], [-6, 0, 18], 480, 0], [.28, [-60, 400, 400], [-20, 0, 0], 470, 0], [.335, [-142, 62, 62], [EX + 4, 0, EZ - 10], 150, 0],
  [.39, [-104, 13, 20], [-190, 4, -8], 130, 0], [.44, [-140, 7, 14], [EX + 4, 2, -17], 80, .02], [.49, [EX - 13, 2.5, 7], [EX + .6, 2.5, -19.5], 46, .03],
  [.6, [EX + 9.5, 2.1, 3], [EX - .2, 2.35, -20], 46, .035], [.65, [-120, 24, 24], [-20, 2, -40], 160, 0], [.7, [PX - 16, 6.2, -15.5], [PX - 3, .9, PZ + 72], 90, .03],
  [.755, [PX - 9, 3.1, -21], [PX + .5, 1.5, PZ + 70], 80, .035], [.785, [-120, 11, 1], [-262, 4, -2], 150, 0], [.822, [-268, 1.75, .6], [-332, 4.1, -2.4], 90, .03],
  [.86, [-224, 2.6, 4.2], [-188, 2.6, -15], 60, .02], [.9, [EX - 11, 1.9, 1], [EX + .4, 2.4, -20], 46, .035], [.94, [EX - 6, 1.75, -4.5], [EX + 1.2, 2.2, -21], 40, .03], [1, [-176, 112, 176], [-88, 0, -10], 260, 0],
];

export async function crearBarrio(canvas) {
  const chico = innerWidth < 700 || matchMedia('(pointer: coarse)').matches;
  const R = new THREE.WebGLRenderer({ canvas, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  R.toneMapping = THREE.NoToneMapping; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.autoClear = false; R.sortObjects = false; R.info.autoReset = false; R.debug.checkShaderErrors = location.hostname === '127.0.0.1';
  const S = new THREE.Scene(), Sm = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 1, .4, 6000); S.matrixWorldAutoUpdate = false;
  const D = repartir(chico);
  const [px, mA, mB] = mapa(D, chico ? 1536 : 2048), tm = new THREE.DataTexture(px, mA, mB); tm.generateMipmaps = true; tm.minFilter = THREE.LinearMipmapLinearFilter; tm.magFilter = THREE.LinearFilter; tm.anisotropy = 4; tm.needsUpdate = true;
  const c3 = () => ({ value: new THREE.Vector3() }), n1 = (v = 0) => ({ value: v }), RES = chico ? 2048 : 3072;
  const hondo = r => { const t = new THREE.WebGLRenderTarget(r, r, { colorSpace: '', generateMipmaps: false }); t.depthTexture = new THREE.DepthTexture(r, r, THREE.UnsignedIntType); t.depthTexture.compareFunction = THREE.LessEqualCompare; t.depthTexture.minFilter = t.depthTexture.magFilter = THREE.LinearFilter; return t; };
  const h1 = hondo(RES), h2 = hondo(chico ? 1536 : 2048);
  const U = { uP: n1(), uNoche: n1(), uQ: n1(), uTiempo: n1(), uNiebla: n1(), uBruma: n1(), uTex: n1(), uSol: c3(), uSolC: c3(), uCenit: c3(), uHor: c3(), uGlow: c3(), uCieloE: c3(), uRebote: c3(), uL2: c3(), uCam: c3(), uLado: c3(), uFoco: c3(), uMapa: { value: new THREE.Vector4(MAPA.x, MAPA.z, MAPA.w, MAPA.h) }, uPaso: { value: new THREE.Vector2() },
    uT: { value: texturas(R, chico ? 512 : 1024) }, uPlano: { value: tm }, uS1: { value: h1.depthTexture }, uS2: { value: h2.depthTexture }, uM1: { value: new THREE.Matrix4() }, uM2: { value: new THREE.Matrix4() }, uMS: { value: new THREE.Matrix4() }, uHojas: { value: follaje(chico ? 512 : 1024) }, uIPV: { value: new THREE.Matrix4() }, uTile: { value: new THREE.Vector4() }, uLam: { value: [0, 1, 2].map(() => new THREE.Vector3()) }, uAltoPx: n1(1), uAuto: c3() };
  [[EX - .9 - 0, 2.05, EZ - 13], [EX + 2.3, 2.35, EZ - 8.7], [EX + 2.4, 2.9, EZ - 4.4]].forEach((v, i) => U.uLam.value[i].set(...v));

  // ------------------------------------------------------------ materiales
  const INST = `
  #ifdef USE_INSTANCING
   float g=sube(iD.x);vS=iD.y;vI=iC;
   if(iD.z<.5){p.y=min(p.y,9.*g)-.6*(1.-step(.002,g));}else p*=g;
   mat4 mm=modelMatrix*instanceMatrix;
  #else
   mat4 mm=modelMatrix;vS=.3;vI=vec3(1.);
   #ifdef PIEZAS
    float g=clamp((uP-aD.w)/.03,0.,1.);g=1.-pow(1.-g,4.);p+=aD.xyz*(1.-g);if(g<=0.)p=vec3(0.,-40.,0.);
   #endif
  #endif`;
  const vObra = `attribute vec3 aC,aX;attribute vec2 aA;
  #ifdef PIEZAS
  attribute vec4 aD;
  #endif
  varying vec3 vW,vN,vC,vX,vI;varying vec2 vU;varying float vS;flat varying ivec2 vA;uniform mat4 uMS;
  void main(){vec3 p=position;${INST}
   vA=ivec2(aA+.5);vU=uv;vC=aC;vX=aX;
   #ifdef PIEZAS
   #ifdef VIDRIO
    if(vA.y!=6)p=vec3(0.,-40.,0.);
   #else
    if(vA.y==6)p=vec3(0.,-40.,0.);
   #endif
   #endif
   vec4 w=mm*vec4(p,1.);vW=w.xyz;vN=mat3(mm)*normal;
   #ifdef SOMBRA
    gl_Position=uMS*w;
   #else
    gl_Position=projectionMatrix*viewMatrix*w;
   #endif
  }`;
  const fObra = `varying vec3 vW,vN,vC,vX,vI;varying vec2 vU;varying float vS;flat varying ivec2 vA;uniform vec3 uLam[3];
  vec3 espejo(vec3 r){vec3 c=cielo(r);c=nubes(c,r);float b=smoothstep(.16,.05,r.y+.03*sin(r.x*31.)+.025*sin(r.z*47.));return mix(c,uHor*.16+uCieloE*.07*vec3(.6,.9,.4),b*(1.-.4*uNoche));}
  vec3 ambiente(vec3 d,vec3 N,vec3 n0){vec3 Tn=normalize(cross(vec3(0.,1.,0.),n0));vec3 rd=vec3(dot(d,Tn),d.y,-dot(d,n0));vec3 ro=vec3(vU.xy,0.);float w=vX.x,h=vX.y,s=fract(vX.z*7.31+vS*3.7),q=fract(vX.z*3.17+vS*9.1);
   float y0=h<1.6?-1.:0.,y1=max(h+.3,y0+2.6),x0=-1.3-q,x1=w+1.2+s,zf=3.6+q*1.6;vec3 iv=1./rd;float tx1=max((x0-ro.x)*iv.x,(x1-ro.x)*iv.x),ty=max((y0-ro.y)*iv.y,(y1-ro.y)*iv.y),tz=zf*iv.z;float t=min(tx1,min(ty,tz));vec3 h1=ro+rd*t;
   vec3 c;vec3 nn;if(t==tz){c=mix(vec3(.72,.67,.58),vec3(.5,.36,.25),step(.62,q));nn=vec3(0.,0.,-1.);float yy=h1.y-y0;float m=step(yy,.82)*step(abs(h1.x-w*.5),1.15);c=mix(c,mix(vec3(.22,.24,.27),vec3(.46,.3,.2),s),m);vec2 k=abs(vec2(h1.x-w*.5-.4,yy-1.6));c=mix(c,mix(vec3(.75,.42,.22),vec3(.2,.33,.36),q),step(k.x,.55)*step(k.y,.36));}
   else if(t==ty){c=rd.y<0.?vec3(.4,.27,.17):vec3(.82,.79,.74);nn=vec3(0.,-sign(rd.y),0.);}else{c=vec3(.7,.65,.57);nn=vec3(-sign(rd.x),0.,0.);}
   vec3 L=vec3(w*.5,y1-.6,zf*.55)-h1;float l2=dot(L,L);float lam=max(dot(normalize(L),nn),0.)*1.5/(l2+.35)+.16;float on=uNoche*step(.24,fract(s*5.3+q));
   vec3 E=vec3(1.,.63,.31)*lam*on*2.6+uCieloE*(.05+.22*exp(-h1.z*.8))*(1.-uNoche*.5);vec3 o=c*E;
   vec3 cr=normalize(vec3(w*.5,y1-.75,zf*.55)-ro);float bola=smoothstep(.9985,.9992,dot(normalize(rd),cr));o+=vec3(1.,.75,.45)*bola*on*4.;
   float cor=step(.45,s)*(1.-step(w*.2+.12,min(vU.x,q>.5?w-vU.x:99.)));if(cor>.5){float pl=.75+.25*sin(vU.x*62.);o=vec3(.8,.76,.68)*pl*(uCieloE*.3+vec3(1.,.66,.36)*on*.7);}
   return o;}
  void main(){vec3 n0=normalize(vN),V=normalize(uCam-vW),N=n0;int k=vA.x,t=vA.y;float dist=length(uCam-vW);
   vec4 x=k==10?vec4(.5):tx(k,vU);vec3 A=vC*x.rgb*2.;if(k==3||t==2||t==8)A*=vI;if(k==10&&t==0)A=vC;
   float rug=k==5||k==4?.75:k==6?.6:.82;if(k!=10&&dist<120.)N=relieve(n0,vW,x.a*(k==5?.07:k==4?.02:.012),1.);
   float ao=mix(.62,1.,smoothstep(0.,1.6,vW.y-.1));vec3 c;
   if(t==1||t==6){vec3 r=reflect(-V,n0);float f=.05+.95*pow(1.-max(dot(V,n0),0.),5.);
    #ifdef VIDRIO
     vec3 e=espejo(r)*f*(.95-.8*uNoche);float s=s1(vW,n0,2.);e+=uSolC*pow(max(dot(r,uSol),0.),900.)*8.*s;e=mix(e,horizonte(-V)*f,1.-exp(-dist*uNiebla));gl_FragColor=vec4(tono(e+.0001),1.);return;
    #else
     vec3 o=t==1?ambiente(-V,n0,n0):vec3(.012);c=o*(1.-f)*.92+espejo(r)*f*(t==1?1.25:1.7);c+=uSolC*pow(max(dot(r,uSol),0.),500.)*6.*s1(vW,n0,2.);
    #endif
   }else if(t==2){float f=.07+.93*pow(1.-max(dot(V,n0),0.),5.);c=luz(A,n0,vW,ao,0.,.35,2.)*.85+espejo(reflect(-V,n0))*f;c+=uSolC*pow(max(dot(reflect(-V,n0),uSol),0.),240.)*2.*s1(vW,n0,2.);}
   else if(t==3)c=vC*(.55+uNoche*5.);
   else if(t==7)c=vC*(.3+smoothstep(.1,.6,uNoche)*5.);
   else if(t==4){vec2 q=vW.xz*2.2+uTiempo*.12;float a=texture(uT,vec3(q*.11,11.)).b,b=texture(uT,vec3(q*.11+.013,11.)).b;N=normalize(vec3((a-b)*1.1,1.,(texture(uT,vec3(q*.11+vec2(0.,.013),11.)).b-a)*1.1));float f=.03+.97*pow(1.-max(dot(V,N),0.),5.);c=vC*(uCieloE+uSolC*max(uSol.y,0.)*s1(vW,N,2.)*.8)*(.65+.7*a)+vec3(.1,.75,.8)*uNoche*.55;c=mix(c,espejo(reflect(-V,N)),f);}
   else if(t==5){c=luz(A,N,vW,.42,0.,rug,2.)*(1.-.88*uNoche);float n=max(uNoche,.16);for(int i=0;i<2;i++){vec3 L=uLam[i]-vW;float l=dot(L,L);c+=A*vec3(1.,.56,.24)*(max(dot(N,L)/sqrt(l),0.)*.85+.15)*2.9/(l+.9)*n;}c+=A*vec3(1.,.55,.25)*.13*n;}
   else c=luz(A,N,vW,ao,0.,rug,2.);
   #ifdef PIEZAS
   if(t!=5&&uNoche>.01){vec3 L=uLam[2]-vW;float l=dot(L,L);c+=A*vec3(1.,.66,.36)*max(dot(N,L)/sqrt(l),0.)*2.4/(l+1.)*uNoche;}
   #endif
   gl_FragColor=salida(aire(c,vW));}`;
  const vHoja = `${LUZ}attribute vec3 aC;varying vec3 vL,vF;varying vec2 vU;uniform mat4 uMS;
  void main(){vec3 vW,vN,vC,vI;float vS;vec3 p=position;${INST}
   vU=uv;vC=aC;vec4 w=mm*vec4(p,1.);float v=sin(uTiempo*1.3+w.x*.21+w.z*.17)*.6+sin(uTiempo*2.9+w.x*.9+p.y*1.7)*.4;w.xz+=v*.014*p.y*vec2(1.,.6)*g;vW=w.xyz;vN=normalize(mat3(mm)*normal);
   #ifdef SOMBRA
    gl_Position=uMS*w;
   #else
    vec3 A=mix(vI,vI*vec3(1.28,1.15,.7),vC.y*vC.y*.4+fract(vS*7.)*.15)*(.55+.75*vC.x);vL=luz(A,vN,vW,vC.x*vC.x*(.62+.38*vC.z),.62,.62,3.);
    vec3 a0=aire(vec3(0.),vW),a1=aire(vec3(1.),vW);vF=a0;vL*=a1-a0;
    gl_Position=projectionMatrix*viewMatrix*w;
   #endif
  }`;
  const fHoja = `varying vec3 vL,vF;varying vec2 vU;uniform sampler2D uHojas;
  void main(){vec4 h=texture2D(uHojas,vU);vec2 dx=dFdx(vU)*1024.,dy=dFdy(vU)*1024.;float lod=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))));float a=h.a*(1.+lod*.28);if(uQ>.5){if(a<.45)discard;a=1.;}else{a=clamp((a-.42)/max(fwidth(a),.001)+.5,0.,1.);if(a<.05)discard;}
   vec4 o=salida(vL*(h.rgb/max(h.a,.3))*1.15+vF);gl_FragColor=vec4(o.rgb,a);}`;
  // Suelo: campo que se vuelve calles y jardines, desde el acceso hacia el fondo
  const OLA = `float ola(float x){return smoothstep(0.,.018,uP-${T.calles[0].toFixed(3)}-(x+334.)/680.*${(T.calles[1] - T.calles[0]).toFixed(3)});}`;
  const vSuelo = `attribute vec4 aE;attribute float aB;varying vec3 vW,vN;varying vec4 vE;varying float vB;${OLA}
  void main(){vec4 w=modelMatrix*vec4(position,1.);if(aB>0.)w.y-=.2*(1.-ola(w.x));vW=w.xyz;vN=normal;vE=aE;vB=aB;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const fSuelo = `varying vec3 vW,vN;varying vec4 vE;varying float vB;${OLA}
  float hz(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}
  void main(){vec2 w=vW.xz;float d=length(uCam-vW),ol=ola(w.x);vec3 g1=texture(uT,vec3(w/61.,11.)).rgb,g2=texture(uT,vec3(w/390.+.2,11.)).rgb;float lej=smoothstep(30.,220.,d);
   vec4 ca=tx(1,w),cb=tx(1,w*.31+7.);vec3 campo=mix(ca.rgb,cb.rgb,.35+.4*lej)*2.;float seco=smoothstep(.36,.62,g1.r*.55+g2.g*.5);campo*=mix(vec3(.105,.15,.045),vec3(.27,.215,.095),seco)*(.8+.45*g1.b);
   bool adentro=w.x>${OESTE.toFixed(1)}&&w.y>${NORTE.toFixed(1)}&&w.y<${SUR.toFixed(1)}&&w.x<372.-(w.y+268.)*.27+smoothstep(-20.,-18.,w.y)*0.;
   float ex=w.y<-15.6?333.-(w.y+268.)*.254:259.-max(w.y-11.5,0.)*.019;adentro=adentro&&w.x<ex;
   if(!adentro){vec2 q=(w+vec2(140.,60.))/vec2(276.,222.);vec2 id=floor(q),f=abs(fract(q)-.5);float r=hz(id);vec3 pc=r<.3?vec3(.13,.2,.05):r<.55?vec3(.34,.27,.12):r<.75?vec3(.2,.21,.075):vec3(.19,.13,.08);float sur=.9+.1*sin((r>.5?w.x:w.y)*1.4)*(1.-smoothstep(120.,420.,d));float b=smoothstep(.0,.1,max(abs(w.x-10.)-345.,abs(w.y)-275.)/300.);campo=mix(campo,pc*(ca.g*.5+cb.g*.5+.35)*(.75+.5*g1.r)*sur,b*.85);
    float cal=smoothstep(4.6,3.9,abs(w.x+341.5));cal=max(cal,smoothstep(4.2,3.6,abs(w.y-300.)));campo=mix(campo,vec3(.4,.33,.25)*tx(2,w).rgb*2.,cal);}
   vec3 A=campo;vec3 N=vec3(0.,1.,0.);float h=ca.a*.05,rug=.95,ao=.92;vec3 emi=vec3(0.);
   if(vB>0.){vec4 a=tx(0,w),b=tx(0,w*.37+3.);vec3 c=mix(a.rgb,b.rgb,.3+.35*lej)*2.*vec3(.112,.165,.048)*(.62+.76*g1.r);c=mix(c,c*vec3(1.6,1.2,.8),smoothstep(.36,.7,g2.b*.6+g1.g*.4)*.6);
    vec2 q=abs(vE.xy)-vE.zw+3.;float e=length(max(q,0.))+min(max(q.x,q.y),0.)-3.;h=a.a*.035;float fw=fwidth(e);
    if(vB>1.5&&vB<2.5){vec2 l=vec2(vE.x,w.y-(${PZ.toFixed(2)}));float r=length((l-vec2(0.,77.))*vec2(1.,1.05))+1.2*(g1.g-.5);float ar=smoothstep(12.6,12.3,r);vec3 are=vec3(.6,.47,.31)*tx(3,w).rgb*2.*(.8+.4*g1.b);
      float s=min(abs(length((l-vec2(0.,77.))/vec2(1.,1.))-14.6),abs(abs(l.x)-21.8+.9*sin(l.y*.12))+step(60.,l.y)*step(l.y,112.)*0.);s=min(s,max(abs(l.y-62.5),abs(l.x)-21.));s=min(s,max(abs(l.x+.8*sin(l.y*.2)),91.-l.y));float se=smoothstep(1.,.85,s);
      vec2 cn=abs(l-vec2(0.,31.));if(cn.x<17.&&cn.y<25.){c=mix(c,vec3(.1,.2,.045)*a.rgb*2.4,.8)*(.86+.28*step(.5,fract(l.y/7.)));float li=1e3;vec2 z=cn;li=min(li,abs(max(z.x-15.,z.y-23.)));li=min(li,max(abs(z.y),z.x-15.));li=min(li,abs(length(z)-4.5));li=min(li,abs(max(z.x-8.,17.-z.y)-0.)+step(23.,z.y)*9.);c=mix(c,vec3(.78),smoothstep(.09+fw,.05,li)*.85);}
      c=mix(c,vec3(.52,.42,.31)*tx(2,w).rgb*2.,se);c=mix(c,are,ar);if(se+ar>.5)h=tx(2,w).a*.03;}
    if(vB>2.5&&vB<3.5){vec2 l=vE.xy/vec2(15.5,36.);float r=length(l)+.12*(g1.r-.5);if(r<1.){vec3 V=normalize(uCam-vW);vec2 k=w*.13+uTiempo*.02;float z=texture(uT,vec3(k,11.)).b;N=normalize(vec3((z-texture(uT,vec3(k+vec2(.012,0.),11.)).b)*.7,1.,(z-texture(uT,vec3(k+vec2(0.,.012),11.)).b)*.7));vec3 rr=reflect(-V,N);float f=.03+.97*pow(1.-max(dot(V,N),0.),5.);vec3 o=mix(vec3(.035,.06,.045)*(uCieloE+uSolC*uSol.y),nubes(cielo(rr),rr)*.9,max(f,.12));o=mix(o,uHor*.12,smoothstep(.2,.05,rr.y)*.6);gl_FragColor=salida(aire(o,vW));return;}c=mix(c*.5,c,smoothstep(1.,1.18,r));}
    float cor=smoothstep(-.2-fw,-.2,e);if(N.y>.5&&vN.y>.5)c=mix(c,vec3(.5,.48,.44)*tx(7,w).rgb*2.,cor);h=mix(h,tx(7,w).a*.004,smoothstep(-.32,-.2,e));if(vN.y<.5){c=vec3(.42,.4,.37);N=vN;}
    A=mix(campo,c,ol);emi=vec3(1.,.86,.42)*exp(-abs(e+.3)/max(1.1,fw*1.6))*ol*(1.-smoothstep(.0,.055,uP-${T.calles[0].toFixed(3)}-(w.x+334.)/680.*${(T.calles[1] - T.calles[0]).toFixed(3)}-.012))*1.6;
   }else if(adentro||(abs(w.y+1.2)<11.&&w.x>-346.&&w.x<-330.)){vec4 a=tx(2,w),b=tx(2,w*.23+5.);float c5=0.;vec3 c=mix(a.rgb,b.rgb,.35+.3*lej)*2.*vec3(.47,.385,.29)*(.8+.42*g1.r);c*=1.-.16*smoothstep(.45,.62,texture(uT,vec3(w/vec2(17.,23.),11.)).g);A=mix(campo,c,ol);h=mix(h,a.a*.011,ol);{float y=abs(w.y+1.23);float hu=smoothstep(.5,.0,abs(abs(y-6.2)-.78))*step(abs(w.x+45.),285.);A*=1.-.13*hu*ol*(.5+g1.g);}
    float f=exp(-abs(uP-${T.calles[0].toFixed(3)}-(w.x+334.)/680.*${(T.calles[1] - T.calles[0]).toFixed(3)}-.004)*900.);emi=vec3(1.,.82,.36)*f*2.2*step(${T.calles[0].toFixed(3)},uP);}
   vec4 m=plano(w);float cre=smoothstep(.0,.04,uP-.52);ao*=1.-.62*m.g*max(cre,step(.44,uP)*.6)*(1.-uQ*.75);
   if(vN.y>.5&&d<90.)N=relieve(N,vW,h,1.2*(1.-smoothstep(40.,90.,d)));
   float tl=.0;vec3 c=luz(A,N,vW,ao,tl,rug,1.);vec3 V=normalize(uCam-vW);c+=A*uSolC*.5*pow(max(dot(-V,uSol),0.),6.)*(1.-ol)*s1(vW,vec3(0.,1.,0.),1.)*smoothstep(0.,.1,uSol.y+.08);
   {vec2 q=w-uAutoP().xz;float x=q.x,z=abs(q.y);float k=step(2.2,x)*exp(-x*.09)*smoothstep(1.2+x*.32,.3,abs(z-.5));c+=A*vec3(1.,.9,.7)*k*3.*smoothstep(.15,.6,uNoche);}
   gl_FragColor=salida(aire(c+emi,vW));}`.replace('uAutoP()', 'uAuto');
  const vPasto = `${LUZ}attribute vec4 aO;uniform vec4 uTile;varying vec3 vL;${OLA}
  void main(){vec3 vW,vN,vC;vec2 q=mod(aO.xy*uTile.w-uTile.xy,uTile.w)-uTile.w*.5+uTile.xy;vec4 m=texture2D(uPlano,(q-uMapa.xy)/uMapa.zw);bool in1=q.x>${OESTE.toFixed(1)}&&q.x<250.&&abs(q.y)<266.;float ol=in1?ola(q.x):0.;
   float man=fract(sin(dot(floor(q*.45),vec2(12.9,78.2)))*43758.5);float alto=mix(.22+.6*aO.z*(.35+man),.045+.05*aO.z,ol)*mix(1.,step(.9,m.b),ol);float dd=length(q-uCam.xz);alto*=smoothstep(uTile.w*.5,uTile.w*.36,length(q-uTile.xy));
   float ancho=mix(.0042,.0055,ol)*(1.+dd*.13);float a=aO.w*6.283;vec2 e=vec2(cos(a),sin(a));float t=position.y;vec3 p=vec3(q.x,ol*.12,q.y);p.xz+=e*position.x*ancho*(1.-t*t);
   float v=sin(uTiempo*1.6+q.x*.35+q.y*.22)*.5+.5;vec2 cae=vec2(-e.y,e.x)*(.35+.4*aO.z)+vec2(.25,.1)*v;p.xz+=cae*alto*t*t*.8;p.y+=alto*t*(1.-.18*t);
   vW=p;vN=normalize(vec3(-e.y*.35,1.,e.x*.35));vec3 sec=mix(vec3(.1,.13,.04),vec3(.36,.28,.13),clamp(man*.8+aO.z*.4-.1,0.,1.));vC=mix(sec,vec3(.112,.17,.046)*(.7+.6*aO.z)*mix(vec3(1.),vec3(1.4,1.12,.8),man*.5),ol)*mix(.12,1.2,t);{vec3 V=normalize(uCam-p);vec3 c=luz(vC,vN,vW,.35+.5*t,.7*t,.6,1.);c+=vC*uSolC*.8*t*pow(max(dot(-V,uSol),0.),5.);vL=aire(c,vW);}gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);if(alto<.02)gl_Position=vec4(2.,2.,2.,1.);}`;
  const fPasto = `varying vec3 vL;void main(){gl_FragColor=salida(vL);}`;
  // Cintas: trazos de lotes y cables, con ancho mínimo en pantalla
  const vCinta = `attribute vec3 aR;attribute vec4 aG;varying float vF;varying vec3 vK;varying vec3 vW;
  void main(){float t=aG.x,k=aG.y,s=aG.z;vec3 p=position;vec3 V=uCam-p;float l=length(V);float b=k<.5?.09:k<1.5?.012:k<2.5?.16:.5;float a=max(b,l*(k<.5?.0011:k<1.5?.00042:.0024));vec3 o=normalize(cross(aR,k==1.?V:vec3(0.,1.,0.)));p+=o*a*aG.w;float av=(uP-t)/.03;vF=k>2.5?step(s,av*2.)*(1.-smoothstep(.34,.4,uP)):k<.5?step(s,av)*(1.-smoothstep(${(T.casas[0] - .02).toFixed(3)},${(T.casas[0] + .02).toFixed(3)},uP))*mix(1.,.35,smoothstep(.4,.46,uP)):k<1.5?step(0.,av)*b/a*(1.-smoothstep(250.,420.,l)):step(s,av*1.4)*(1.-smoothstep(${(T.casa[0]).toFixed(3)},${(T.casa[0] + .03).toFixed(3)},uP));vK=k<.5?vec3(.97,.98,.9):k<1.5?vec3(.05,.05,.055):vec3(1.,.83,.36);vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
  const fCinta = `varying float vF;varying vec3 vK,vW;void main(){if(vF<.004)discard;gl_FragColor=vec4(vK,vF);}`;
  const vHalo = `attribute float aK;varying float vK;uniform float uAltoPx;void main(){vec4 m=viewMatrix*vec4(position,1.);if(aK>.5)m=viewMatrix*vec4(position+uAuto,1.);float l=-m.z;vK=aK;gl_PointSize=min((aK>.5?2.6:3.)*uAltoPx*1.6/l,uAltoPx*.16);if(gl_PointSize<3.)gl_PointSize=3.;m.z+=.25;gl_Position=projectionMatrix*m;if(uNoche<.02)gl_Position=vec4(2.,2.,2.,1.);}`;
  const fHalo = `varying float vK;void main(){float d=length(gl_PointCoord-.5)*2.;float a=max(1.-d,0.);a=a*a*a*.5+smoothstep(.13,.03,d)*.8;gl_FragColor=vec4((vK>1.5?vec3(1.,.16,.08):vec3(1.,.85,.62))*a*uNoche,1.);}`;
  const defs = o => ({ ...o });
  const mk = (v, f, o = {}, d = {}) => new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT + v, fragmentShader: FRAG + f, side: THREE.DoubleSide, defines: defs(d), ...o });
  const ms = (v, hoja, d = {}) => new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT + v, side: THREE.DoubleSide, defines: { SOMBRA: 1, ...d }, fragmentShader: hoja ? 'precision highp float;varying vec2 vU;uniform sampler2D uHojas;void main(){if(texture2D(uHojas,vU).a<.4)discard;gl_FragColor=vec4(1.);}' : 'void main(){gl_FragColor=vec4(1.);}' });
  const mObra = mk(vObra, fObra), mObraS = ms(vObra), mHoja = mk(vHoja, fHoja, { alphaToCoverage: true }), mHojaS = ms(vHoja, true);
  const mCasa = mk(vObra, fObra, {}, { PIEZAS: 1 }), mCasaS = ms(vObra, false, { PIEZAS: 1 }), mVidrio = mk(vObra, fObra, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcColorFactor }, { PIEZAS: 1, VIDRIO: 1 });

  // ------------------------------------------------------------ grupos con nivel de detalle y descarte por cámara
  const grupos = [], O = new THREE.Object3D(), esf = new THREE.Sphere(), fr = new THREE.Frustum(), PV = new THREE.Matrix4();
  function grupo(items, niveles, { modo = 1, radio = 6, max = 1e9, sombra = true }) {   // niveles: [[hasta, [[geo, mat, matSombra]...]]...]
    for (const i of items) { O.position.set(i.x, i.y, i.z); O.rotation.set(0, i.r, 0); O.scale.set(i.e * (i.esp || 1), i.e, i.e); O.updateMatrix(); i.m = new Float32Array(O.matrix.elements); i.s = (i.x * 12.9898 + i.z * 78.233) % 1; i.s = Math.abs(i.s); i.c ||= [1, 1, 1]; }
    const hacer = (n, som) => { const im = new THREE.InstancedBufferAttribute(new Float32Array(n * 16), 16), d = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), c = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); for (const a of [im, d, c]) a.setUsage(THREE.DynamicDrawUsage); return { im, d, c, n: 0, ms: [], som }; };
    const g = { items, modo, radio, max, niv: niveles.map(([hasta, partes]) => { const l = { hasta, v: hacer(items.length, false), s: sombra && hacer(items.length, true) };
      for (const [geo, mat, mats] of partes) for (const q of [l.v, l.s]) { if (!q || (q.som && !mats)) continue; const b = new THREE.BufferGeometry(); for (const k in geo.attributes) b.setAttribute(k, geo.attributes[k]); b.setAttribute('iD', q.d); b.setAttribute('iC', q.c); const me = new THREE.InstancedMesh(b, q.som ? mats : mat, 1); me.instanceMatrix = q.im; me.frustumCulled = false; me.count = 0; (q.som ? Sm : S).add(me); q.ms.push(me); }
      return l; }) };
    grupos.push(g); return g;
  }
  const mete = (q, i, modo) => { const n = q.n++; q.im.array.set(i.m, n * 16); q.d.array[n * 4] = i.t; q.d.array[n * 4 + 1] = i.s; q.d.array[n * 4 + 2] = modo; q.c.array.set(i.c, n * 3); };
  function repartirNiveles(foco, rs) {
    vez++;
    fr.setFromProjectionMatrix(PV.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const p = U.uP.value, C = cam.position, zoom = 34 / cam.fov * (chico ? .62 : 1);
    for (const g of grupos) { for (const l of g.niv) { l.v.n = 0; if (l.s) l.s.n = 0; }
      for (const i of g.items) i.d = i.t >= p ? 1e9 : Math.hypot(i.x - C.x, i.y - C.y, i.z - C.z); if (g.items.length > 1 && !(vez % 8)) g.items.sort((a, b) => a.d - b.d);
      for (const i of g.items) { if (i.t >= p) continue; const r = g.radio * i.e, d = Math.hypot(i.x - C.x, i.y + r * .5 - C.y, i.z - C.z) / zoom; if (d > g.max) continue; let k = 0; while (k < g.niv.length - 1 && d > g.niv[k].hasta) k++;
        esf.center.set(i.x, i.y + r * .7, i.z); esf.radius = r; if (fr.intersectsSphere(esf)) mete(g.niv[k].v, i, g.modo);
        if (g.niv[k].s && Math.hypot(i.x - foco.x, i.z - foco.z) < rs + r + 14) mete(g.niv[Math.min(k + (d > 60 ? 1 : 0), g.niv.length - 1)].s, i, g.modo); }
      for (const l of g.niv) for (const q of [l.v, l.s]) if (q) { for (const m of q.ms) { m.count = q.n; m.visible = q.n > 0; } if (q.n) for (const [a, k] of [[q.im, 16], [q.d, 4], [q.c, 3]]) { a.clearUpdateRanges(); a.addUpdateRange(0, q.n * k); a.needsUpdate = true; } } }
  }
  let vez = 0;
  const VERDES = [[.074, .128, .034], [.06, .104, .038], [.112, .155, .048]];
  const verdes = () => { ESPECIES.forEach((e, k) => { for (const a of D.arb[k]) { const v = .8 + .45 * ((a.x * 7.31 + a.z * 3.17) % 1 + 1) % 1; a.c = VERDES[k].map((c, j) => c * v * (j ? 1 : .9 + .3 * v)); }
    const n = [[chico ? 700 : 1500, 1], [chico ? 190 : 330, 1.95], [80, 3.4], [30, 5.2]].map(([c, t]) => arbol(e, c, t)), par = ([a, b]) => [[a, mObra, mObraS], [b, mHoja, mHojaS]]; grupo(D.arb[k], [[42, par(n[0])], [150, par(n[1])], [420, [[n[2][1], mHoja, mHojaS]]], [1e9, [[n[3][1], mHoja, null]]]], { radio: e.alto * .62 }); });
    const m = [chico ? 110 : 240, 46].map((c, i) => arbol(ARBUSTO, c, i ? 2 : 1)); grupo(D.matas, [[34, [[m[0][1], mHoja, mHojaS]]], [150, [[m[1][1], mHoja, null]]]], { radio: .8, max: 150 }); };
  D.casas.forEach((l, k) => grupo(l, [[chico ? 70 : 110, [[casas[k][0], mObra, mObraS]]], [1e9, [[casas[k][1], mObra, mObraS]]]], { modo: 0, radio: 17 }));
  const movil = { x: 0, y: .02, z: BULEVAR + 6.2, r: Math.PI / 2, e: 1, t: .78, c: [.62, .64, .66] }; D.autos.push(movil);
  grupo(D.autos, [[1e9, [[auto(), mObra, mObraS]]]], { modo: 1, radio: 2.6, max: 420 }); grupo(D.postes, [[1e9, [[columna(), mObra, mObraS]]]], { modo: 0, radio: 9 });
  grupo(D.cerco, [[1e9, [[poste(), mObra, mObraS]]]], { radio: 2, max: 190 }); grupo(D.gente, [[1e9, [[persona(), mObra, mObraS]]]], { radio: 2, max: 200 });
  const suelto = (geo, x, y, z, t, modo = 1, r = 0) => grupo([{ x, y, z, r, e: 1, t }], [[1e9, [[geo, mObra, mObraS]]]], { modo, radio: 30 });
  suelto(portico(), OESTE + 1.5, 0, BULEVAR, T.postes[0], 0); suelto(juegos().fin(), PX, .12, PZ + 77, T.postes[0] + .03); suelto(arcos(), PX, .12, PZ + 31, T.postes[0] + .03);
  const fija = (g, m, sc = S) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; sc.add(o); return o; };
  const gc = casaElegida(T.casa), casa = fija(gc, mCasa), casaS = fija(gc, mCasaS, Sm); for (const o of [casa, casaS]) { o.position.set(EX, .12, EZ); o.updateMatrixWorld(); }

  // Suelo y manzanas
  { const P = [], N = [], E = [], B = [], tri = (a, n, e, b) => { P.push(...a); N.push(...n); E.push(...e); B.push(b); };
    const L = 5200, q = [[-L, -L], [-L, L], [L, L], [-L, -L], [L, L], [L, -L]]; for (const [x, z] of q) tri([x, 0, z], [0, 1, 0], [0, 0, 0, 0], 0);
    const placa = (x0, x1, z0, z1, k) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, a = (x1 - x0) / 2, b = (z1 - z0) / 2, r = Math.min(3, b * .98), pt = []; for (const [sx, sz, g0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= 5; i++) { const g = (g0 + i / 5) * Math.PI / 2; pt.push([sx * (a - r) + Math.cos(g) * r, sz * (b - r) + Math.sin(g) * r]); }
      const paso = 24; pt.forEach((p, i) => { const s = pt[(i + 1) % pt.length], n = Math.max(1, Math.ceil(Math.hypot(s[0] - p[0], s[1] - p[1]) / paso)); for (let j = 0; j < n; j++) { const u = [p[0] + (s[0] - p[0]) * j / n, p[1] + (s[1] - p[1]) * j / n], v = [p[0] + (s[0] - p[0]) * (j + 1) / n, p[1] + (s[1] - p[1]) * (j + 1) / n], e = w => [w[0], w[1], a, b], l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, no = [(v[1] - u[1]) / l, 0, -(v[0] - u[0]) / l];
        for (const w of [[0, 0], v, u]) tri([cx + w[0], .12, cz + w[1]], [0, 1, 0], e(w), k); for (const [w, y] of [[u, 0], [u, 1], [v, 1], [u, 0], [v, 1], [v, 0]]) tri([cx + w[0], y * .12 - .02, cz + w[1]], no, e(w), k); } }); };
    for (const m of manzanas) placa(m.x0 - VEREDA, m.x1 + VEREDA, m.z0 - VEREDA, m.z1 + VEREDA, m.tipo === 'plaza' ? 2 : m.tipo === 'laguna' ? 3 : 1); for (const c of canteros) placa(c.x0, c.x1, c.z0, c.z1, 1);
    const g = new THREE.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); f('position', P, 3); f('normal', N, 3); f('aE', E, 4); f('aB', B, 1); fija(g, mk(vSuelo, fSuelo)); }
  verdes();
  // Pasto cercano
  const pastoG = new THREE.InstancedBufferGeometry(); pastoG.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -.8, .5, 0, .8, .5, 0, 0, 1, 0], 3)); pastoG.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
  const NP = chico ? 30000 : 90000, ao = new Float32Array(NP * 4); for (let i = 0; i < ao.length; i++) ao[i] = Math.random(); pastoG.setAttribute('aO', new THREE.InstancedBufferAttribute(ao, 4)); pastoG.instanceCount = NP; const pasto = fija(pastoG, mk(vPasto, fPasto));
  // Cielo, después de todo lo opaco
  const cielo = pantalla(mk('uniform mat4 uIPV;varying vec3 vD;void main(){vec4 h=uIPV*vec4(position.xy,1.,1.);vD=h.xyz/h.w-uCam;gl_Position=vec4(position.xy,1.,1.);}', `varying vec3 vD;float hs(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
   void main(){vec3 d=normalize(vD);vec3 c=cielo(d);float m=dot(d,uSol);if(uNoche>.3){vec2 q=vec2(atan(d.z,d.x)*130.,d.y*170.);vec2 g=floor(q);float r=hs(g);vec2 o=fract(q)-vec2(hs(g+3.),hs(g+7.))*.8-.1;c+=vec3(.8,.88,1.)*step(.975,r)*smoothstep(.085,.0,length(o))*hs(g+1.)*1.1*smoothstep(.02,.25,d.y)*smoothstep(.5,1.,uNoche);}
   c+=uSolC*smoothstep(.99993,.99998,m)*1.7*(1.-uNoche);c=nubes(c,d);float b=1.-exp(-uBruma*60.*exp(-max(d.y,0.)*26.));c=mix(c,horizonte(d),b);gl_FragColor=salida(c);}`, { depthWrite: false }));
  cielo.escena.children[0].material.depthFunc = THREE.LessEqualDepth;
  // Cintas
  { const P = [], Q = [], G = [], ci = (a, b, t, k, tramos = 1, comba = 0) => { const at = s => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s - comba * 4 * s * (1 - s), a[2] + (b[2] - a[2]) * s], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      for (let i = 0; i < tramos; i++) { const u = i / tramos, v = (i + 1) / tramos, p = at(u), q = at(v); for (const [w, s, l] of [[p, u, -1], [q, v, -1], [q, v, 1], [p, u, -1], [q, v, 1], [p, u, 1]]) { P.push(...w); Q.push(...d); G.push(t, k, s, l); } } };
    for (const l of lotes) { const c = Math.cos(l.ang), s = Math.sin(l.ang), g = (u, v) => [l.x + u * c + v * s, .2, l.z - u * s + v * c], t = T.lotes[0] + (l.x + 334) / 680 * (T.lotes[1] - T.lotes[0]), a = g(-l.w / 2, 0), b = g(l.w / 2, 0), d = g(l.w / 2, -l.d), e = g(-l.w / 2, -l.d);
      ci(a, b, t, 0, 3); ci(b, d, t, 0, 4); ci(e, d, t + .004, 0, 3); ci(a, e, t, 0, 4); if (l === ELEGIDO) { const tt = .318; for (const [m, n, o] of [[a, b, 0], [b, d, .008], [d, e, .016], [e, a, .024]]) ci(m.map((q, i) => i === 1 ? .26 : q), n.map((q, i) => i === 1 ? .26 : q), tt + o, 2, 10); } }
    { const e1 = este(NORTE), e2 = este(-15.6), e3 = este(-14), e4 = este(SUR), c = [[OESTE, SUR], [OESTE, NORTE], [e1, NORTE], [e2, -15.6], [e3, -14], [e4, SUR], [OESTE, SUR]]; let a = .1; for (let i = 0; i < 6; i++) { const L = Math.hypot(c[i + 1][0] - c[i][0], c[i + 1][1] - c[i][1]), n = Math.max(1, Math.round(L / 60)); for (let j = 0; j < n; j++) { const q = u => [c[i][0] + (c[i + 1][0] - c[i][0]) * u, .4, c[i][1] + (c[i + 1][1] - c[i][1]) * u]; ci(q(j / n), q((j + 1) / n), a, 3, 2); a += L / n / 2600 * .07; } } }
    for (const f of D.lineas) for (let i = 0; i < f.length - 1; i++) { const [x0, z0] = f[i], [x1, z1] = f[i + 1], h = Math.abs(x1 - x0) > Math.abs(z1 - z0); for (const o of [-.65, -.25, .25, .65]) ci([x0 + (h ? 0 : 0), 8.45, z0 + o], [x1, 8.45, z1 + o], T.postes[1] - .005, 1, 7, .42); }
    for (const [x0, z0, x1, z1] of D.alambre) for (const y of [.35, .75, 1.15, 1.55]) ci([x0, y, z0], [x1, y, z1], T.postes[0] + .02, 1, 40);
    const g = new THREE.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); f('position', P, 3); f('aR', Q, 3); f('aG', G, 4); fija(g, mk(vCinta, fCinta, { transparent: true, depthWrite: false })).renderOrder = 5; }
  const vidrio = fija(gc, mVidrio); vidrio.position.copy(casa.position); vidrio.updateMatrixWorld();
  { const P = [...D.faroles.flat()], K = D.faroles.map(() => 0); for (const z of [-.62, .62]) { P.push(2.2, .74, z); K.push(1); P.push(-2.2, .82, z); K.push(2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 1)); const o = new THREE.Points(g, mk(vHalo, fHalo, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcColorFactor })); o.frustumCulled = false; S.add(o); }
  for (const o of S.children) o.updateMatrixWorld();

  // ------------------------------------------------------------ cámara, momentos y cuadros
  const NV = RUTA[0].flat().length - 3, filas = RUTA.map(r => [...r[1], ...r[2], r[3], r[4]]), tg = filas.map((f, i) => f.map((v, k) => { const a = Math.max(0, i - 1), b = Math.min(filas.length - 1, i + 1); if (i === 0 || i === filas.length - 1) return 0; const s0 = (v - filas[a][k]) / (RUTA[i][0] - RUTA[a][0]), s1 = (filas[b][k] - v) / (RUTA[b][0] - RUTA[i][0]); return s0 * s1 <= 0 ? 0 : 2 * s0 * s1 / (s0 + s1); }));
  const est = new Array(8);
  function pose(p) { let i = 0; while (i < RUTA.length - 2 && p > RUTA[i + 1][0]) i++; const h = RUTA[i + 1][0] - RUTA[i][0], t = tr(p, RUTA[i][0], RUTA[i + 1][0]), t2 = t * t, t3 = t2 * t; for (let k = 0; k < 8; k++) est[k] = (2 * t3 - 3 * t2 + 1) * filas[i][k] + (t3 - 2 * t2 + t) * h * tg[i][k] + (-2 * t3 + 3 * t2) * filas[i + 1][k] + (t3 - t2) * h * tg[i + 1][k]; return est; }
  const sc = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1400), BI = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1), foco = new THREE.Vector3(), Tg = new THREE.Vector3(), solB = new THREE.Vector3(), der = new THREE.Vector3(), arr = new THREE.Vector3();
  let W = 2, H = 2, cal = 1, tope = 1, meta = 0, p = 0, vivo = false, antes = 0, vert = false, len = 0, med = 0, n = 0, rt, previa, suma, listo = false, sombraR = -1, reloj = 0;
  const cur = { x: 0, y: 0 }, mi = { x: 0, y: 0 }, PASADAS = chico ? 24 : 40;
  const esc = new THREE.Vector2(1, 1), UNO = new THREE.Vector2(1, 1);
  const copiar = pantalla(new THREE.ShaderMaterial({ uniforms: { a: { value: null }, k: n1(1), s: { value: UNO } }, depthTest: false, depthWrite: false, transparent: true, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D a;uniform float k;uniform vec2 s;void main(){gl_FragColor=vec4(texture2D(a,u*s).rgb,k);}' }));
  const final = pantalla(new THREE.ShaderMaterial({ uniforms: { a: { value: null }, b: { value: null }, k: n1(), e: n1(1), t: { value: new THREE.Vector2() }, s: { value: UNO }, z: n1() }, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `precision highp float;varying vec2 u;uniform sampler2D a,b;uniform float k,e,z;uniform vec2 t,s;vec3 S(vec2 q){return texture2D(a,clamp(q,t*.5,1.-t*.5)*s).rgb;}
    void main(){vec3 c=S(u);if(e<.97){vec2 d=t;vec3 m=(S(u+vec2(d.x,0.))+S(u-vec2(d.x,0.))+S(u+vec2(0.,d.y))+S(u-vec2(0.,d.y)))*.25;c=clamp(c+(c-m)*.35,0.,1.);}if(k>0.)c=mix(c,texture2D(b,u).rgb,k);vec2 v=u-.5;c*=1.-dot(v,v)*.34;float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);gl_FragColor=vec4(c+(g-.5)*.012,1.);}` }));
  function medir() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; vert = w < h; const r = Math.min(chico ? Math.min(devicePixelRatio, 2) : Math.max(devicePixelRatio, 2), 3840 / w), nW = Math.round(w * r), nH = Math.round(h * r); if (nW === W && nH === H) return; W = nW; H = nH;
    R.setPixelRatio(1); R.setSize(W, H, false); for (const q of [rt, previa, suma]) q?.dispose(); const o = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false };
    rt = new THREE.WebGLRenderTarget(W, H, o); hacerMov(); previa = new THREE.WebGLRenderTarget(W, H, { ...o, depthBuffer: false }); suma = new THREE.WebGLRenderTarget(W, H, { ...o, depthBuffer: false, type: THREE.HalfFloatType }); cam.aspect = w / h; cam.fov = vert ? 50 : 34; sombraR = -1; despertar();
  }
  // En movimiento se dibuja en una esquina de un destino fijo: cambiar la resolución no cuesta memoria ni tirones
  let rtM = null, calM = 0, techo = 1; 
  function hacerMov() { rtM?.dispose(); techo = Math.min(1, canvas.clientWidth * devicePixelRatio * (chico ? .8 : 1.4) / W); rtM = new THREE.WebGLRenderTarget(Math.round(W * techo), Math.round(H * techo), { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, samples: 4 }); rtM.scissorTest = true; cal = Math.min(cal, techo); ajustarMov(); }
  function ajustarMov() { calM = cal = Math.min(cal, techo); const a = Math.max(2, Math.round(W * cal)), b = Math.max(2, Math.round(H * cal)); rtM.viewport.set(0, 0, a, b); rtM.scissor.set(0, 0, a, b); esc.set(Math.min(1, a / rtM.width), Math.min(1, b / rtM.height)); }
  function ambientar() {
    let i = 0; while (i < DIA.length - 2 && p > DIA[i + 1][0]) i++; const a = DIA[i], b = DIA[i + 1], k = suave(tr(p, a[0], b[0])), mz = j => a[j] + (b[j] - a[j]) * k, m3 = (j, o) => o.value.set(...a[j].map((v, q) => v + (b[j][q] - v) * k));
    m3(1, U.uSol); solB.copy(U.uSol.value.normalize()); m3(2, U.uSolC); m3(3, U.uCenit); m3(4, U.uHor); m3(5, U.uGlow); m3(6, U.uCieloE); U.uNiebla.value = mz(7); U.uBruma.value = mz(8); U.uNoche.value = mz(9); U.uP.value = p;
    const s = U.uSolC.value, c = U.uCieloE.value, y = Math.max(solB.y, 0) * .8 + .1; U.uRebote.value.set((s.x * y + c.x) * .17, (s.y * y + c.y) * .16, (s.z * y + c.z) * .09);
  }
  function camara(jx = 0, jy = 0, lx = 0, ly = 0) {
    const e = pose(p); cam.position.set(e[0], e[1], e[2]); Tg.set(e[3], e[4], e[5]); if (vert) { const d = tr(p, .1, .15) * (1 - tr(p, .28, .33)); cam.position.sub(Tg).multiplyScalar(1 + .92 * d + .12 * tr(p, .97, 1)).add(Tg); }
    const L = cam.position.distanceTo(Tg); cam.position.x += mi.x * Math.min(L, 60) * .03; cam.position.y = Math.max(.7, cam.position.y - mi.y * Math.min(L, 60) * .014); cam.lookAt(Tg); cam.updateMatrixWorld();
    if (lx || ly) { der.setFromMatrixColumn(cam.matrixWorld, 0); arr.setFromMatrixColumn(cam.matrixWorld, 1); cam.position.addScaledVector(der, lx * e[7]).addScaledVector(arr, ly * e[7]); cam.lookAt(Tg); cam.updateMatrixWorld(); }
    cam.near = clamp(e[1] * .12, .25, 20); cam.far = 7000; cam.updateProjectionMatrix(); const q = cam.projectionMatrix.elements, cor = vert ? 0 : -.25 * (1 - tr(p, .955, 1) * .3) * (1 + .3 * tr(p, .13, .17) * (1 - tr(p, .29, .33))), baja = vert ? (p < .09 ? .1 : -.2 * tr(p, .1, .14)) : 0; q[8] += cor + jx * 2 / W; q[9] += baja + jy * 2 / H; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    U.uCam.value.copy(cam.position); U.uIPV.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); arr.set(Tg.x - cam.position.x, 0, Tg.z - cam.position.z).normalize();
    const tile = 20 + 18 * (1 - tr(p, .1, .3)); U.uTile.value.set(cam.position.x + arr.x * tile * .44, cam.position.z + arr.z * tile * .44, 0, tile); pasto.visible = cam.position.y < 9;
    foco.copy(Tg).setY(0); if (e[6] < 200) foco.set(cam.position.x + arr.x * e[6] * .62, 0, cam.position.z + arr.z * e[6] * .62); return e;
  }
  function sombra(rtS, dir, r, M, res) {
    const paso = 2 * r / res; sc.left = sc.bottom = -r; sc.right = sc.top = r; sc.updateProjectionMatrix(); sc.position.copy(foco).addScaledVector(dir, 700); sc.up.set(0, 1, 0); if (Math.abs(dir.y) > .98) sc.up.set(0, 0, 1); sc.lookAt(foco); sc.updateMatrixWorld();
    if (!U.uQ.value) { const v = new THREE.Vector3(0, 0, 0).applyMatrix4(sc.matrixWorldInverse), dx = v.x % paso, dy = v.y % paso; sc.position.addScaledVector(der.setFromMatrixColumn(sc.matrixWorld, 0), dx).addScaledVector(arr.setFromMatrixColumn(sc.matrixWorld, 1), dy); sc.updateMatrixWorld(); }
    U.uMS.value.multiplyMatrices(sc.projectionMatrix, sc.matrixWorldInverse); M.value.multiplyMatrices(BI, U.uMS.value); R.setRenderTarget(rtS); R.clear(true, true, false); R.render(Sm, sc);
  }
  const hal = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  function dibujar(d) { U.uAltoPx.value = d === rtM ? d.viewport.w : d.height; R.setRenderTarget(d); R.clear(true, true, false); R.render(S, cam); R.render(cielo.escena, cam); }
  function mostrar(k) { const u = final.material.uniforms, m = n === 0 ? rtM : previa; u.a.value = m.texture; u.b.value = suma.texture; u.k.value = k; u.e.value = n || W > 3000 ? 1 : calM; u.s.value = n === 0 ? esc : UNO; u.t.value.set(1 / (m.width * u.s.value.x), 1 / (m.height * u.s.value.y)); R.setRenderTarget(null); R.setViewport(0, 0, W, H); final.dibujar(R); }
  function mover() { const x = -348 + 208 * tr(p, .8, .885); movil.x = x; O.position.set(x, .02, movil.z); O.rotation.set(0, Math.PI / 2, 0); O.scale.setScalar(1); O.updateMatrix(); movil.m.set(O.matrix.elements); U.uAuto.value.set(x, 0, movil.z); }
  function enMovimiento() {
    R.info.reset();
    U.uQ.value = 0; ambientar(); mover(); const e = camara(), r = e[6]; repartirNiveles(foco, r); U.uPaso.value.set(2 * r / RES, 1 / RES); if (Math.abs(r - sombraR) > r * .02 || vez % 2 || n) { sombra(h1, solB, r, U.uM1, RES); sombraR = r; } if (cal !== calM) ajustarMov(); dibujar(rtM); n = 0; mostrar(0);
  }
  const V = new THREE.Vector3(), t1 = new THREE.Vector3(), t2 = new THREE.Vector3();
  function pasada() {                      // una muestra más: borde, lente, disco solar y un punto del cielo
    if (n === 0) { copiar.material.uniforms.a.value = rtM.texture; copiar.material.uniforms.k.value = 1; copiar.material.uniforms.s.value = esc; R.setRenderTarget(previa); copiar.dibujar(R); copiar.material.uniforms.s.value = UNO; U.uQ.value = 1; }
    const i = n + 1, a = hal(i, 2), b = hal(i, 3), g = hal(i, 5) * 6.283, ra = Math.sqrt(hal(i, 7)); const e = camara(a - .5, b - .5, Math.cos(g) * ra, Math.sin(g) * ra), r = e[6];
    U.uPaso.value.set(2 * r / RES, 1 / RES); t1.set(-solB.z, 0, solB.x).normalize(); t2.crossVectors(solB, t1); const sr = .011 * Math.sqrt(hal(i, 11)), sg = hal(i, 13) * 6.283; V.copy(solB).addScaledVector(t1, Math.cos(sg) * sr).addScaledVector(t2, Math.sin(sg) * sr).normalize(); sombra(h1, V, r, U.uM1, RES);
    const y = .06 + .94 * hal(i, 3), f = hal(i, 2) * 6.283, q = Math.sqrt(1 - y * y); U.uL2.value.set(Math.cos(f) * q, y, Math.sin(f) * q); sombra(h2, U.uL2.value, r, U.uM2, h2.width);
    U.uSol.value.copy(solB); camara(a - .5, b - .5, Math.cos(g) * ra, Math.sin(g) * ra); dibujar(rt); n++; copiar.material.uniforms.a.value = rt.texture; copiar.material.uniforms.k.value = 1 / n; R.setRenderTarget(suma); copiar.dibujar(R); mostrar(suave(tr(n, 6, 24)));
  }
  let quietos = 0, bien = 0;
  function cuadro(t) {
    const dt = Math.min(.05, (t - antes) / 1000 || .016); antes = t; if (document.hidden || !listo) { vivo = false; return; }
    const f = 1 - Math.exp(-dt * 6.5); p += (meta - p) * f; mi.x += (cur.x - mi.x) * f * .5; mi.y += (cur.y - mi.y) * f * .5; const q = Math.abs(meta - p) < .00012 && Math.abs(cur.x - mi.x) + Math.abs(cur.y - mi.y) < .004;
    if (!q) { quietos = 0; if (n > 0) { n = 0; med = len = 0; antes = 0; } else if (antes && listo) { med++; if (dt > .0215) len++; if (len >= 2 && med >= 4) { cal = Math.max(Math.min(.42, techo), cal * (len > 3 ? .84 : .9)); med = len = 0; bien = 0; } else if (med >= 20) { bien = len ? 0 : bien + 1; if (bien >= 3 && cal < tope) { cal = Math.min(tope, cal * 1.05); bien = 0; } med = len = 0; } } reloj += dt; U.uTiempo.value = reloj; enMovimiento(); antes = t; }
    else { if (p !== meta && n === 0) { p = meta; } if (++quietos < 5) { enMovimiento(); } else if (n < PASADAS) pasada(); else { vivo = false; return; } }
    requestAnimationFrame(cuadro);
  }
  function despertar() { quietos = 0; if (n) n = 0; if (!vivo && listo) { vivo = true; antes = performance.now(); requestAnimationFrame(cuadro); } }
  medir(); p = meta = 0; ambientar(); mover(); camara(); repartirNiveles(foco, 400); for (const s of [S, Sm]) s.traverse(o => { if (o.isInstancedMesh && !o.count) { o.count = 1; o.visible = true; } });
  const esperar = [[S, cam, rtM], [cielo.escena, cam, rtM], [Sm, sc, h1]].map(([s, c, r]) => { R.setRenderTarget(r); return R.compileAsync(s, c); }); await Promise.all(esperar);
  // Mide la placa con una escena pesada y elige la resolución de movimiento
  const uno = new Uint8Array(4), fin = () => R.readRenderTargetPixels(rtM, 0, 0, 1, 1, uno), prueba = q => { p = meta = q; enMovimiento(); fin(); const a = performance.now(); for (let i = 0; i < 3; i++) { enMovimiento(); fin(); } return (performance.now() - a) / 3; };
  const c0 = techo * .5; cal = c0; prueba(.83); const a = prueba(.83); cal = techo; const b = prueba(.83), por = Math.max(.1, (b - a) / (techo * techo - c0 * c0)), base = Math.max(0, a - por * c0 * c0); cal = clamp(Math.sqrt(Math.max(.02, (12 - base) / por)), Math.min(.42, techo), techo); tope = Math.min(techo, cal * 1.3);
  p = meta = 0; listo = true; enMovimiento(); new ResizeObserver(medir).observe(canvas); document.addEventListener('visibilitychange', despertar);
  return { avance(v, ya) { if (v === meta && !ya) return; meta = v; if (ya) p = v; despertar(); }, apuntar(x, y) { if (Math.abs(x - cur.x) + Math.abs(y - cur.y) < .012) return; cur.x = x; cur.y = y; despertar(); }, get tamano() { return [W, H, +cal.toFixed(2), n]; }, medida: [+a.toFixed(1), +b.toFixed(1)], lotes: lotes.length,
    foto(v, k = PASADAS, c = 1, seg) { if (seg !== undefined) U.uTiempo.value = seg; listo = false; vivo = true; p = meta = v; cal = c; enMovimiento(); for (let i = 0; i < k; i++) pasada(); R.setRenderTarget(null); mostrar(k ? 1 : 0); n = 0; } };
}
