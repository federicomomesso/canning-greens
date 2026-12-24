// Luz, cielo y materiales. Todo se genera al abrir la página: no hay fotos ni texturas para descargar.
import * as THREE from './vendor/three.module.min.js';

// Capas de textura: lado en metros de cada mosaico
export const M = { cesped: 0, campo: 1, tosca: 2, revoque: 3, ladrillo: 4, teja: 5, madera: 6, hormigon: 7, baldosa: 8, corteza: 9, liso: 10 };
const TAM = [2.6, 5, 4, 2.4, 1.92, 2, 1.68, 3, 1.6, 1.2, 4];

const HORNEAR = `precision highp float;varying vec2 u;uniform int uK;uniform float uPx;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p){return vec2(h(p),h(p+57.3));}
float n(vec2 p,float r){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(mod(i,r)),h(mod(i+vec2(1,0),r)),f.x),mix(h(mod(i+vec2(0,1),r)),h(mod(i+1.,r)),f.x),f.y);}
float n2(vec2 p,vec2 r){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(mod(i,r)),h(mod(i+vec2(1,0),r)),f.x),mix(h(mod(i+vec2(0,1),r)),h(mod(i+1.,r)),f.x),f.y);}
float fb(vec2 u,float r){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n(u*r+float(i)*17.,r);r*=2.;a*=.5;}return s;}
vec4 hebras(vec2 u,float per,float ancho,float seco){float alto=0.,tono=.5;for(int L=0;L<5;L++){vec2 p=u*per+float(L)*vec2(.37,.61);vec2 c=floor(p);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 q=c+vec2(x,y),r=h2(mod(q,per)+float(L)*31.);float a=h(mod(q,per)+float(L)*71.)*6.283;vec2 d=p-q-r,e=vec2(cos(a),sin(a));float t=clamp(dot(d,e)/1.05,0.,1.);float k=1.-length(d-e*t*1.05)/(ancho*(1.-t*.8));if(k>0.){float z=(.35+.65*t)*(.5+.5*r.y)*min(1.,k*2.5);if(z>alto){alto=z;tono=r.x*.6+t*.4;}}}}
 float g=fb(u,4.);vec3 a=mix(vec3(.16,.17,.1),vec3(.62,.66,.44),alto)*(.7+.6*tono);a=mix(a,a*vec3(1.35,1.05,.6),smoothstep(.45,.8,g+(tono-.5)*seco)*seco);return vec4(a*(.8+.4*g),alto);}
vec4 capa(int k,vec2 u){vec4 r_=vec4(.5);float g=fb(u,4.),f=fb(u,32.);
 if(k==0)r_=hebras(u,34.,.16,.25);
 if(k==1)r_=hebras(u,22.,.13,1.);
 if(k==2){float p=0.,t=.5;for(int L=0;L<3;L++){float r=26.*pow(1.9,float(L));vec2 q=u*r,c=floor(q);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 i=c+vec2(x,y),o=h2(mod(i,r)+float(L)*9.);float s=.12+.3*h(mod(i,r)+3.+float(L));float d=1.-length(q-i-o)/s;if(d>0.&&h(mod(i,r)+8.)>.35){float z=sqrt(d)*s;if(z>p){p=z;t=h(mod(i,r)+5.);}}}}
  vec3 a=vec3(.5)*(.72+.38*g+.22*f);a=mix(a,mix(vec3(.38,.37,.36),vec3(.66,.63,.58),t),smoothstep(.02,.16,p)*.6);r_=vec4(a,g*.35+f*.12+p*1.1);}
 if(k==3){float m=n(u*150.,150.)*.5+n(u*70.,70.)*.5;r_=vec4(vec3(.5*(.93+.1*g+.05*m)),m*.09+g*.06);}
 if(k==4){vec2 p=u*vec2(8.,24.);float c=floor(p.y);p.x+=.5*mod(c,2.);vec2 i=vec2(mod(floor(p.x),8.),c),q=fract(p);float r=h(i),e=min(min(q.x,1.-q.x)*.24,min(q.y,1.-q.y)*.08);float b=smoothstep(.003,.0075,e+.002*(f-.5));vec3 a=mix(vec3(.5,.23,.13),vec3(.66,.36,.21),r)*(.62+.7*f)*(.86+.25*h(i+9.));a=mix(vec3(.5,.47,.42)*(.8+.35*f),a,b);r_=vec4(a,b*(.5+.12*r)+f*.14);}
 if(k==5){vec2 p=u*vec2(10.,6.);vec2 i=vec2(mod(floor(p.x),10.),mod(floor(p.y),6.)),q=fract(p);float s=sin(q.x*3.1416);float z=s*.55+(1.-q.y)*.4;float r=h(i);vec3 a=mix(vec3(.56,.25,.14),vec3(.74,.4,.24),r)*(.75+.45*f)*(.35+.65*smoothstep(0.,.35,s))*(.5+.5*smoothstep(0.,.1,q.y));a=mix(a,vec3(.36,.33,.26),smoothstep(.58,.8,g)*.4);r_=vec4(a,z);}
 if(k==6){float w=12.,c=floor(u.x*w),q=fract(u.x*w),r=h(vec2(c,4.));float v=n2(vec2(u.x*220.,u.y*9.+r*5.),vec2(220.,9.))*.6+n2(vec2(u.x*90.,u.y*4.),vec2(90.,4.))*.4;float j=smoothstep(0.,.05,min(q,1.-q));vec3 a=mix(vec3(.36,.2,.1),vec3(.68,.44,.26),v*.7+r*.4)*(.35+.65*j);r_=vec4(a,j*.35+v*.1);}
 if(k==7){float p=smoothstep(.74,.8,n(u*60.,60.));r_=vec4(vec3(.5)*(.78+.34*g+.12*f)*(1.-.25*p),g*.12+f*.05-p*.12);}
 if(k==8){vec2 p=u*vec2(4.,4.);vec2 i=mod(floor(p),4.),q=fract(p);float e=min(min(q.x,1.-q.x),min(q.y,1.-q.y));float b=smoothstep(.012,.03,e);vec3 a=vec3(.52,.5,.47)*(.8+.3*f)*(.88+.22*h(i));r_=vec4(mix(a*.45,a,b),b*.25+f*.06);}
 if(k==9){float v=n2(vec2(u.x*22.+2.*g,u.y*5.),vec2(22.,5.))*.6+n2(vec2(u.x*50.,u.y*14.),vec2(50.,14.))*.4;r_=vec4(mix(vec3(.2,.16,.12),vec3(.62,.53,.43),v),v);}
 if(k==10)r_=vec4(vec3(.5),0.);
 if(k==11)r_=vec4(fb(u,5.),fb(u+.37,9.),f,1.);return r_;}
void main(){gl_FragColor=capa(uK,u);}`;

export function texturas(R, lado) {
  const n = 12, rt = new THREE.WebGLArrayRenderTarget(lado, lado, n, { depthBuffer: false, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
  rt.texture.wrapS = rt.texture.wrapT = THREE.RepeatWrapping; rt.texture.anisotropy = 4; rt.texture.generateMipmaps = false;
  const q = pantalla(new THREE.ShaderMaterial({ depthTest: false, uniforms: { uK: { value: 0 }, uPx: { value: 1 / lado } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: HORNEAR }));
  for (let k = 0; k < n; k++) { q.material.uniforms.uK.value = k; R.setRenderTarget(rt, k); q.dibujar(R); }
  R.setRenderTarget(null);
  const g = R.getContext(), t = R.properties.get(rt.texture).__webglTexture; R.state.bindTexture(g.TEXTURE_2D_ARRAY, t); g.generateMipmap(g.TEXTURE_2D_ARRAY);
  g.texParameteri(g.TEXTURE_2D_ARRAY, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); R.state.unbindTexture();
  return rt.texture;
}
const camQ = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
export function pantalla(material) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const m = new THREE.Mesh(g, material), s = new THREE.Scene(); m.frustumCulled = false; s.add(m); return { material, escena: s, dibujar: R => R.render(s, camQ) };
}

// Ramitas con hojas, dibujadas una vez: 4 variantes en una sola imagen
export function follaje(lado) {
  const c = document.createElement('canvas'); c.width = c.height = lado; const x = c.getContext('2d'), m = lado / 2; let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let v = 0; v < 4; v++) {
    x.save(); x.beginPath(); x.rect((v % 2) * m, (v >> 1) * m, m, m); x.clip(); x.translate((v % 2) * m + m / 2, (v >> 1) * m + m / 2); x.scale(m / 2, m / 2);
    const fina = v === 1, larga = v === 3;
    for (let i = 0; i < (fina ? 150 : 105); i++) {
      const a = r() * 6.283, d = Math.sqrt(r()) * .76, L = (fina ? .13 : larga ? .24 : .17) * (.75 + r() * .5), W = L * (fina ? .3 : larga ? .22 : .36), luz = 105 + r() * 110 * (.45 + i / 190);
      x.save(); x.translate(Math.cos(a) * d, Math.sin(a) * d); x.rotate(a + (r() - .5) * 2.4);
      const g = x.createLinearGradient(0, -W, 0, W); g.addColorStop(0, `rgb(${luz},${luz},${luz})`); g.addColorStop(.48, `rgb(${luz * .86},${luz * .86},${luz * .86})`); g.addColorStop(.52, `rgb(${luz * .6},${luz * .6},${luz * .6})`); g.addColorStop(1, `rgb(${luz * .76},${luz * .76},${luz * .76})`);
      x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(L * .45, -W * 1.25, L, 0); x.quadraticCurveTo(L * .45, W * 1.25, 0, 0); x.fill(); x.restore();
    }
    x.restore();
  }
  const t = new THREE.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; return t;
}

// ---------------------------------------------------------------- GLSL compartido
export const COMUN = `precision highp float;precision highp sampler2DArray;precision highp sampler2DShadow;
uniform float uP,uNoche,uQ,uTiempo,uNiebla,uBruma,uTex;uniform vec3 uSol,uSolC,uCenit,uHor,uGlow,uCieloE,uRebote,uL2,uCam,uLado,uFoco,uAuto;uniform vec4 uMapa;uniform vec2 uPaso;`;
export const VERT = COMUN + `
#ifdef USE_INSTANCING
attribute vec4 iD;attribute vec3 iC;
#endif
float sube(float t){float g=clamp((uP-t)/.045,0.,1.);return 1.-pow(1.-g,3.);}`;
export const LUZ = `
uniform sampler2DArray uT;uniform sampler2D uPlano;uniform sampler2DShadow uS1,uS2;uniform mat4 uM1,uM2;
const float TAM[11]=float[11](${TAM.map(v => v.toFixed(2)).join(',')});
vec4 tx(int k,vec2 p){return texture(uT,vec3(p/TAM[k],float(k)));}
vec3 horizonte(vec3 d){float m=max(dot(normalize(vec3(d.x,.02,d.z)),uSol),0.);return uHor+uGlow*(pow(m,5.)*.45+pow(m,28.)*.5);}
vec3 cielo(vec3 d){float h=max(d.y,0.),m=max(dot(d,uSol),0.);vec3 t=vec3(1.-exp(-h*6.)),c=mix(uHor,uCenit,t);c.g+=.42*t.x*(1.-t.x)*max(uHor.r-uHor.b,0.);c+=uGlow*(pow(m,5.)*.42*exp(-h*2.2)+pow(m,28.)*.5+pow(m,260.)*1.1);return c;}
vec3 nubes(vec3 c,vec3 d){if(d.y<.012)return c;vec2 p=d.xz/(d.y+.16)*.13+vec2(uP*.05,0.);vec3 a=texture(uT,vec3(p,11.)).rgb,b=texture(uT,vec3(p*2.7+.3,11.)).rgb;float n=a.r*.72+b.g*.3;float k=smoothstep(.53,.74,n)*smoothstep(.012,.14,d.y);
 float o=texture(uT,vec3(p+uSol.xz*.018,11.)).r*.72+b.g*.3;float l=clamp(.62+(n-o)*5.,.0,1.);float m=max(dot(d,uSol),0.);vec3 cl=mix(uHor*.62+uCenit*.25,uHor*.75+uSolC*.21*(1.+2.*pow(m,8.)),l);return mix(c,cl,k*.82*(1.-uNoche*.55));}
vec3 tono(vec3 v){v=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104)*max(v,0.);
 v=clamp((log2(max(v,1e-6))+12.47393)/16.5,0.,1.);vec3 x=v*v,y=x*x;v=15.5*y*x-40.14*y*v+31.96*y-6.868*x*v+.4298*x+.1191*v-.00232;
 float l=dot(v,vec3(.2126,.7152,.0722));v=pow(max(v,0.),vec3(1.3));v=l+(v-l)*1.0;l=dot(v,vec3(.2126,.7152,.0722));v=l+(v-l)*1.12;
 v=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116)*v;return clamp(v,0.,1.);}
float az(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float s1(vec3 W,vec3 N,float g){vec3 w=W+N*g*uPaso.x;vec4 c=uM1*vec4(w,1.);vec3 q=c.xyz;if(abs(q.x-.5)>.498||abs(q.y-.5)>.498)return 1.;q.z-=.0004;float r=uPaso.y;
 if(uQ>.5)return texture(uS1,q);return(texture(uS1,q+vec3(r,r*.4,0.))+texture(uS1,q+vec3(-r*.4,r,0.))+texture(uS1,q+vec3(-r,-r*.4,0.))+texture(uS1,q+vec3(r*.4,-r,0.)))*.25;}
float s2(vec3 W,vec3 N,float g){vec4 c=uM2*vec4(W+N*g*uPaso.x*1.5,1.);vec3 q=c.xyz;if(abs(q.x-.5)>.498||abs(q.y-.5)>.498)return 1.;q.z-=.0006;return texture(uS2,q);}
vec4 plano(vec2 w){return texture2D(uPlano,(w-uMapa.xy)/uMapa.zw);}
vec3 faroles(vec4 m,vec3 W,vec3 N){float h=exp(-max(W.y,0.)*.13);return uNoche*(vec3(1.,.8,.56)*m.r*m.r*1.5*h*(.45+.55*max(N.y,0.))+vec3(1.,.6,.27)*m.a*1.05*exp(-max(W.y,0.)*.3)*step(.55,uP));}
// Luz completa: sol con sombra, cielo (con oclusión real cuando la imagen está quieta), rebote y faroles
vec3 luz(vec3 A,vec3 N,vec3 W,float ao,float tr,float rug,float g){
 float nl=dot(N,uSol),s=s1(W,N,g);vec3 V=normalize(uCam-W);vec4 m=plano(W.xz);
 vec3 E=uSolC*s*(max(nl,0.)+tr*(max(-nl,0.)*.55+.1));
 vec3 sk;if(uQ>.5){float d=dot(N,uL2);sk=uCieloE*2.*(max(d,0.)+tr*.35*max(-d,0.))*s2(W,N,g)+uRebote*(.5-.5*N.y)*ao;}
 else sk=mix(uRebote,uCieloE*.86,N.y*.5+.5)*ao;
 E+=sk+faroles(m,W,N);
 vec3 H=normalize(V+uSol);float e=exp2(9.*(1.-rug)+1.);vec3 r=uSolC*s*max(nl,0.)*pow(max(dot(N,H),0.),e)*(e+8.)*.04*(.04+.96*pow(1.-max(dot(V,H),0.),5.));
 return A*E+r;}
vec3 aire(vec3 c,vec3 W){vec3 d=W-uCam;float l=length(d);d/=l;float k=1.-exp(-l*uNiebla);float b=uBruma*l*exp(-max(uCam.y,0.)*.22)*(abs(d.y)<.0015?1.:(1.-exp(-clamp(d.y*l*.22,-30.,30.)))/(d.y*l*.22));k=1.-(1.-k)*exp(-max(b,0.));return mix(c,horizonte(d),clamp(k,0.,1.));}
`;
export const FRAG = COMUN + LUZ + `
vec4 salida(vec3 c){c=tono(c);return vec4(c+(az(gl_FragCoord.xy+fract(uTiempo)*61.)-.5)/255.,1.);}
vec3 relieve(vec3 N,vec3 W,float h,float k){vec3 a=dFdx(W),b=dFdy(W);float x=dFdx(h),y=dFdy(h);vec3 r=cross(b,N),t=cross(N,a);float d=dot(a,r);vec3 g=sign(d)*(x*r+y*t);return normalize(abs(d)*N-g*k);}
`;

// ---------------------------------------------------------------- Momentos del día
// p, sol [x,y,z], color y fuerza, cenit, horizonte, resplandor, luz de cielo, niebla, bruma, noche
export const DIA = [
  [0, [.42, .12, -.9], [5, 2.5, 1.0], [.055, .17, .42], [.52, .43, .33], [1.7, .72, .2], [.24, .3, .44], .0006, .0045, 0],
  [.09, [.4, .24, -.88], [5, 3.2, 1.8], [.075, .19, .46], [.46, .46, .48], [1.0, .52, .22], [.3, .4, .58], .0004, .0018, 0],
  [.2, [-.45, .6, -.62], [4.9, 4.2, 3.3], [.06, .19, .5], [.42, .54, .68], [.3, .22, .12], [.38, .54, .8], .00016, 0, 0],
  [.36, [-.78, .55, -.2], [5, 4.1, 3.1], [.06, .19, .5], [.42, .54, .68], [.35, .25, .13], [.38, .53, .78], .00022, 0, 0],
  [.47, [-.6, .5, .55], [5, 4., 2.9], [.06, .19, .5], [.43, .54, .67], [.4, .27, .14], [.38, .52, .77], .0003, 0, 0],
  [.62, [-.68, .4, .52], [5.1, 3.8, 2.5], [.06, .185, .48], [.46, .54, .64], [.5, .32, .15], [.37, .5, .73], .00035, 0, 0],
  [.72, [-.78, .33, .42], [5.2, 3.6, 2.1], [.055, .18, .46], [.55, .54, .52], [.8, .43, .18], [.35, .46, .66], .0004, 0, 0],
  [.8, [-.965, .11, .02], [5, 2.1, .7], [.05, .15, .4], [.72, .45, .25], [1.6, .62, .15], [.27, .28, .37], .0007, .0014, .22],
  [.855, [-.97, .045, .02], [2.2, .75, .22], [.034, .092, .27], [.56, .29, .15], [1.1, .38, .1], [.16, .19, .31], .0009, .0013, .75],
  [.9, [-.5, .5, .5], [.05, .075, .13], [.018, .042, .125], [.16, .15, .22], [.02, .02, .03], [.07, .1, .19], .0009, 0, 1],
  [1, [-.5, .55, .5], [.05, .075, .14], [.009, .022, .07], [.07, .085, .15], [.01, .01, .02], [.036, .055, .12], .0008, 0, 1],
];
