import * as THREE from 'three';
const STEP=1.35, MELT=.45, SHOT=2.6;
const BASE_URL=import.meta.env.BASE_URL;
export const OPEN=7*STEP;
// drawing index, detail to start on, sound word
const shots=[[0,.5,.38],[7,.63,.45],[2,.55,.3,'THUD!'],[6,.35,.65,'CLACK!'],[4,.5,.45,'ZAP!'],[3,.5,.55,'SHIP!'],[5,.31,.53]];
const vs='varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const quad=new THREE.PlaneGeometry(2,2), flatCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
const full=(uniforms,fragmentShader,extra={})=>{const s=new THREE.Scene();s.add(new THREE.Mesh(quad,new THREE.ShaderMaterial({uniforms,vertexShader:vs,fragmentShader,transparent:true,depthTest:false,...extra})));return s};

export async function createOpening(R,pics){
 const load=async n=>{const t=await new THREE.TextureLoader().loadAsync(n);R.initTexture(t);return t};
 const [clip,room,back]=await Promise.all(['type.jpg','room.png','back.png'].map(n=>load(`${BASE_URL}${n}`)));
 // one big page, 3 x 3
 const PW=3960,PH=2240,cv=document.createElement('canvas');cv.width=PW;cv.height=PH;
 const c=cv.getContext('2d');c.fillStyle='#1a0303';c.fillRect(0,0,PW,PH);
 const cell=i=>[40+(i%3)*1320,20+Math.floor(i/3)*740];
 shots.forEach(([p],i)=>c.drawImage(pics[p].image,...cell(i),1280,720));
 c.drawImage(pics[1].image,...cell(7),1280,720);
 const page=new THREE.CanvasTexture(cv);R.initTexture(page);
 const v=()=>({value:new THREE.Vector3()});
 const u={page:{value:page},clip:{value:clip},A:v(),Ap:v(),B:v(),Bp:v(),m:{value:0},gold:{value:0},last:{value:0},fr:{value:0},
  tc:{value:new THREE.Vector2(...cell(3))}};
 const melt=full(u,`varying vec2 v;uniform sampler2D page,clip;uniform vec3 A,Ap,B,Bp;uniform vec2 tc;uniform float m,gold,last,fr;
 vec3 tap(vec2 p){vec2 q=(p-tc)/vec2(1280.,720.);
  if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)return texture2D(clip,vec2((mod(fr,4.)+q.x)/4.,1.-(floor(fr/4.)+q.y)/2.)).rgb;
  return texture2D(page,vec2(p.x/${PW}.,1.-p.y/${PH}.)).rgb;}
 vec3 view(vec3 a,vec3 b){vec3 s=vec3(0);vec2 d=vec2(v.x-.5,.5-v.y)*vec2(1.6,1.);
  for(int i=0;i<10;i++){vec3 k=mix(a,b,float(i)/9.*1.6);s+=tap(k.xy+d*k.z);}return s/10.;}
 void main(){vec3 col=view(A,Ap);float glow=sin(3.14159*m);
  if(m>0.&&last<.5){vec3 n=view(B,Bp);float th=1.-m*1.35;col=mix(col,n,smoothstep(th,th+.35,dot(n,vec3(.3,.6,.1))));}
  col=mix(col,col*mix(vec3(.8,.2,.18),vec3(1.2,.98,.62),gold),.6);
  col+=vec3(1.,.72,.25)*glow*(.35+.5*exp(-3.*length(v-.5)));
  gl_FragColor=vec4(col,last>.5?1.-smoothstep(0.,1.,m):1.);}`);

 // monitor shot in layers
 const cam=new THREE.PerspectiveCamera(30,1.6,10,4000), DIST=450/Math.tan(Math.PI/12), mon=new THREE.Scene();
 const add=(map,z,order,color)=>{const f=(DIST-z)/DIST,m=new THREE.Mesh(new THREE.PlaneGeometry(1600*f,900*f),
  new THREE.ShaderMaterial({uniforms:{map:{value:map},o:{value:1}},vertexShader:vs,transparent:true,depthTest:false,
  fragmentShader:color?`uniform float o;void main(){gl_FragColor=vec4(${color},o);}`:'varying vec2 v;uniform sampler2D map;uniform float o;void main(){vec4 c=texture2D(map,v);gl_FragColor=vec4(c.rgb,c.a*o);}'}));
  m.position.z=z;m.renderOrder=order;mon.add(m);return m};
 const glass=add(null,-1,0,'1.,.95,.82');glass.scale.set(.7,.51,1);glass.position.y=100;
 add(room,0,1);const me=add(back,500,2);
 const lerp=THREE.MathUtils.lerp,ss=THREE.MathUtils.smoothstep;
 function moveMon(t){
  const p=Math.min(t/SHOT,1), r0=Math.log(1), r1=Math.log(.24), end=-.14*SHOT;
  // log-distance Hermite: leaves rest, arrives at the corridor's own speed
  const d=Math.exp((2*p**3-3*p*p+1)*r0+(-2*p**3+3*p*p)*r1+(p**3-p*p)*end)*DIST;
  const over=Math.sin(Math.PI*ss(p,.12,1)), g=ss(p,.3,1);
  cam.position.set(lerp(-25,0,ss(p,0,.3))+150*over,lerp(0,100,g)+170*over,d);
  glass.material.uniforms.o.value=1-ss(p,0,.45);
  me.material.uniforms.o.value=ss(d-500,20,420);
 }

 const fxu={t:{value:0},rays:{value:1}};
 const fx=full(fxu,`varying vec2 v;uniform float t,rays;void main(){vec2 d=v-vec2(.5,1.1);float a=atan(d.x,-d.y);
  float r=pow(.5+.5*sin(a*23.+t*.5)*sin(a*11.-t*.3),3.)*exp(-length(d)*1.3)*.22*rays;
  float n=fract(sin(dot(gl_FragCoord.xy+fract(t)*91.,vec2(12.9898,78.233)))*43758.5453);
  gl_FragColor=vec4(mix(vec3(n),vec3(1.,.82,.45),r/(r+.035)),r+.035);}`);

 const word=document.querySelector('#word');
 const view=(i,t,out)=>{const [,x,y]=shots[i],[cx,cy]=cell(i),p=Math.min(Math.max(t/1.15,0),1),e=1-(1-p)**3;
  out.set(cx+lerp(x,.5,e)*1280,cy+lerp(y,.5,e)*720,lerp(250,716,e)-8*Math.max(t-1.15,0))};
 function draw(T){
  if(T<OPEN+MELT){
   const i=Math.min(Math.floor(T/STEP),6), l=T-i*STEP;
   // during a melt the previous shot is A and the new one is B
   const inMelt=T>=OPEN||(i>0&&l<MELT), a=T>=OPEN?6:inMelt?i-1:i, ta=T-a*STEP;
   view(a,ta,u.A.value);view(a,ta-1/60,u.Ap.value);view(i,l,u.B.value);view(i,l-1/60,u.Bp.value);
   u.m.value=inMelt?(T>=OPEN?(T-OPEN):l)/MELT:0;u.last.value=T>=OPEN?1:0;
   u.gold.value=ss(T,1.5,OPEN*.7);u.fr.value=Math.floor(T*12)%8;
   const w=shots[i][3], on=w&&T<OPEN&&l>.55;
   word.textContent=on?w:'';word.style.transform=`rotate(-7deg) scale(${1+.8*Math.max(0,.72-l)*5})`;
  } else word.textContent='';
  const tt=T-OPEN;
  if(tt>=0&&tt<SHOT){moveMon(tt);R.clearDepth();R.render(mon,cam)}
  if(T<OPEN+MELT)R.render(melt,flatCam);
  fxu.t.value=T;fxu.rays.value=1-.6*ss(tt,2,8);R.render(fx,flatCam);
 }
 function warm(){moveMon(0);R.render(mon,cam);R.render(melt,flatCam);R.render(fx,flatCam)}
 return {draw,warm};
}
