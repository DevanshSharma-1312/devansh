import { G } from './glyphs.js';
import * as THREE from 'three';
import { createOpening, OPEN } from './opening.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const U=.2,V=.25,D=2,GAP=.25,DUR=12;
const BASE_URL=import.meta.env.BASE_URL;

const R=new THREE.WebGLRenderer({antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(1440,900);
document.querySelector('#stage').prepend(R.domElement);
const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(40,1.6,.02,200);
scene.background=new THREE.Color(0);
const pm=new THREE.PMREMGenerator(R);
scene.environment=pm.fromScene(new RoomEnvironment()).texture;

const pics=await Promise.all([...Array(8).keys()].map(i=>new THREE.TextureLoader().loadAsync(`${BASE_URL}${i}.jpg`)));
pics.forEach(t=>R.initTexture(t));

// layout
const word=(s,x)=>[...s].map(c=>{if(c===' '){x+=1;return null}const o={c,x};x+=10*U+GAP;return o}).filter(Boolean);
const name=word('DEVANSH SHARMA',0), nameEnd=name.at(-1).x+10*U;
const port=word('PORTFOLIO',nameEnd+1.6), W=port.at(-1).x+10*U;
[...name,...port].forEach(l=>l.x-=W/2);
const pts=(s,x)=>s.split(' ').map(p=>{const [gx,gy]=p.split(',').map(Number);return Object.assign(new THREE.Vector2(x+gx*U,(gy-7)*V),{gy})});

// brushed metal with a passing light
const cv=document.createElement('canvas');cv.width=cv.height=512;const c=cv.getContext('2d');
for(let y=0;y<512;y++){const v=90+Math.random()*100;c.fillStyle=`rgb(${v},${v},${v})`;c.fillRect(0,y,512,1)}
const rough=new THREE.CanvasTexture(cv);rough.wrapS=rough.wrapT=1000;rough.repeat.set(.15,.6);
const sweep={value:-99};
const metal=new THREE.MeshStandardMaterial({color:0xb9bec6,metalness:1,roughness:.65,roughnessMap:rough,envMapIntensity:.8});
metal.onBeforeCompile=s=>{s.uniforms.sweep=sweep;
 s.vertexShader='varying float wx;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwx=(modelMatrix*vec4(position,1.)).x+position.y*.6;');
 s.fragmentShader='varying float wx;uniform float sweep;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.9,.7)*exp(-pow((wx-sweep)/1.3,2.))*.6;');};

const nameG=new THREE.Group();scene.add(nameG);
const flat=(shape,mat,y)=>{const m=new THREE.Mesh(new THREE.ShapeGeometry(shape),mat);m.rotation.x=-Math.PI/2;m.position.y=y;nameG.add(m);return m};
const plate=new THREE.Shape(), x0=-W/2-.8, x1=-W/2+30.8, pz=2.4;
plate.setFromPoints([[x0,-pz],[x1,-pz],[x1,pz],[x0,pz]].map(p=>new THREE.Vector2(...p)));

const time={value:0},gold={value:1},lift={value:0};
const vs=`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const fs=`varying vec2 v;uniform sampler2D A,B;uniform float p,time,gold,lift,asp,far,side,sa,sb;
vec2 st(float s){vec2 k=asp<1.78?vec2(asp/1.78,1.):vec2(1.,1.78/asp);
 return (v-.5)*k*.88+.5+vec2(sin(time*.23+s*2.1),cos(time*.19+s))*.04;}
vec3 soft(sampler2D t,vec2 q,float b){vec3 c=vec3(0);
 for(int i=0;i<8;i++){float a=float(i)*.785;c+=textureLod(t,q+vec2(cos(a),sin(a))*b*.008,b).rgb;}return c/8.;}
void main(){
 float out_=smoothstep(0.,.45,p), sharp=smoothstep(.45,1.,p);
 vec3 a=soft(A,st(sa),out_*6.), b=soft(B,st(sb),(1.-sharp)*6.);
 a*=1.+out_*.35;b*=1.+(1.-sharp)*.35;
 float l=dot(b,vec3(.3,.6,.1)), th=1.-smoothstep(.2,.8,p)*1.25;
 vec3 c=mix(a,b,smoothstep(th,th+.25,l));
 c*=mix(mix(.14,.95,lift),1.,1.-side);
 c*=.45+.55*smoothstep(0.,.5,v.y);
 vec3 g=mix(vec3(1.,.62,.2),vec3(1.,.95,.75),exp(-6.*length(v-.5)))*1.1;
 gl_FragColor=vec4(mix(c,g,gold*far),1.);}`;

const walls=[];
function wall(a,b){
 const len=a.distanceTo(b), geo=new THREE.PlaneGeometry(len,D);
 const i=walls.length, far=a.gy===14&&b.gy===14;
 const mat=new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:fs,side:THREE.DoubleSide,uniforms:{
  A:{value:pics[0]},B:{value:pics[0]},p:{value:0},sa:{value:0},sb:{value:0},time,gold,lift,
  asp:{value:len/D},far:{value:far?1:0},side:{value:Math.abs(a.y-b.y)>.01?1:0}}});
 const m=new THREE.Mesh(geo,mat);
 m.position.set((a.x+b.x)/2,-D/2,-(a.y+b.y)/2);m.rotation.y=Math.atan2(b.y-a.y,b.x-a.x);
 const mirror=m.clone();mirror.position.y=-1.5*D;mirror.scale.y=-1;
 nameG.add(m,mirror);walls.push({mat,i});
}
const floorMat=new THREE.MeshBasicMaterial({color:0x050303,transparent:true,opacity:.75});
for(const {c,x} of name){
 const [outer,inner]=G[c].map(s=>pts(s,x));
 plate.holes.push(new THREE.Path(outer));
 const fl=new THREE.Shape(outer);
 for(const ring of [outer,inner].filter(Boolean)) ring.forEach((a,i)=>wall(a,ring[(i+1)%ring.length]));
 if(inner){fl.holes.push(new THREE.Path(inner));flat(new THREE.Shape(inner),metal,0)}
 flat(fl,floorMat,-D);
}
flat(plate,metal,0);
for(const [w,d,x,z] of [[x1-x0,0,(x0+x1)/2,pz],[x1-x0,0,(x0+x1)/2,-pz],[2*pz,1,x0,0],[2*pz,1,x1,0]]){
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,2*D),metal);m.material.side=THREE.DoubleSide;
 m.position.set(x,-D,z);m.rotation.y=d*Math.PI/2;nameG.add(m);
}
const solid=new THREE.MeshStandardMaterial().copy(metal);solid.onBeforeCompile=metal.onBeforeCompile;solid.color.set(0xe4e7ec);
function letter(c,x){
 const [outer,inner]=G[c].map(s=>pts(s,0)), sh=new THREE.Shape(outer);
 if(inner)sh.holes.push(new THREE.Path(inner));
 const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.5,bevelSize:.04,bevelThickness:.05,bevelOffset:-.04}),solid);
 m.rotation.x=-Math.PI/2;m.position.y=.05;
 const g=new THREE.Group();g.position.x=x;g.add(m);scene.add(g);return g;
}
const folio=port.map((l,i)=>({g:letter(l.c,l.x),from:l.x,to:-25.9+i*3.375,at:null}));
const job=[];
['FULL STACK DEVELOPER,','AI ENGINEER'].forEach((line,row)=>{let x=-25.9;for(const c of line){
 if(c===' '){x+=.6;continue}
 const g=letter(c,x);g.position.z=row?4.8:2.2;g.scale.setScalar(.55);g.visible=false;job.push({g,at:null});x+=c===','?.8:1.24;}});

// ONE uniform cubic B-spline for position + target (C2: no velocity jumps)
const hx=name.find(l=>l.c==='H').x+1.5*U;
const keys=[
 [hx,-1.45,1.6, hx,-1.35,-1.75],
 [hx,-1.45,.9,  hx,-1.3,-1.75],
 [hx,-1.35,.15, hx,-1.2,-1.75],
 [hx,-.7,-.2,   hx,-1.2,-1.75],
 [hx,1.2,.5,    hx,-1.5,-1],
 [hx*.9,7,4,    hx*.85,-1,-.5],
 [hx*.45,25,11, hx*.4,0,0],
 [0,47,17,      0,0,0]];
const P=[keys[0].map((v,i)=>2*v-keys[1][i]),...keys,keys.at(-1),keys.at(-1)];
function spline(t){
 const n=P.length-3, s=Math.min(t/DUR,1)*n, i=Math.min(Math.floor(s),n-1), u=s-i;
 const w=[(1-u)**3,3*u**3-6*u*u+4,-3*u**3+3*u*u+3*u+1,u**3];
 return P[0].map((_,k)=>w.reduce((a,b,j)=>a+b*P[i+j][k],0)/6);
}

// the walk: colour | matte in one video, moved along the saved path
const path=await (await fetch(`${BASE_URL}path.json`)).json();
const video=Object.assign(document.createElement('video'),{muted:true,playsInline:true,preload:'auto'});
video.src=URL.createObjectURL(await (await fetch(`${BASE_URL}me.mp4`)).blob());
await new Promise(r=>video.onloadeddata=r);
const vt=new THREE.VideoTexture(video);
const stage=new THREE.PerspectiveCamera(30,1.6,10,4000), DIST=450/Math.tan(Math.PI/12);stage.position.z=DIST;
const K=1440/1280, aw=path.w*K, ah=path.h*K;
const sheet=(frag,z)=>{const f=(DIST-z)/DIST, sc=new THREE.Scene();
 const m=new THREE.Mesh(new THREE.PlaneGeometry(aw*f,ah*f),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{map:{value:vt}},vertexShader:vs,
 fragmentShader:'varying vec2 v;uniform sampler2D map;float matte(vec2 q){if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 0.;return texture2D(map,vec2(.5+q.x*.5,q.y)).r;}void main(){'+frag+'}'}));
 m.position.z=z;sc.add(m);return {sc,m,f}};
const me=sheet('gl_FragColor=vec4(texture2D(map,vec2(v.x*.5,v.y)).rgb,smoothstep(.08,.92,matte(v)));',0);
const shade=sheet('float a=0.;for(int i=-3;i<=3;i++)for(int j=-3;j<=3;j++)a+=matte(v+vec2(i,j)*.012);gl_FragColor=vec4(0.,0.,0.,a/49.*.42);',-150);
function place(t){
 const x=path.x[Math.min(Math.round(t*60),path.x.length-1)]*K-720, y=-450+ah/2;
 me.m.position.set(x,y,0);shade.m.position.set((x+45)*shade.f,(y-18)*shade.f,-150);
}

const red=new THREE.Color('#D4121A'),black=new THREE.Color(0),bg=new THREE.Color(),ss=THREE.MathUtils.smoothstep,{lerp,clamp}=THREE.MathUtils;
scene.background=null;R.autoClear=false;
const card=document.querySelector('#card'), T0=11.6, ease=p=>p*p*(3-2*p);
let start,liftAt=null,walking=false,mouse=[720,450],done=false;
addEventListener('pointermove',e=>{const r=R.domElement.getBoundingClientRect();mouse=[e.clientX-r.left,e.clientY-r.top]});
const prog=(o,t,dur)=>o===null?0:clamp((t-o)/dur,0,1);
function frame(t){
 const s=spline(t);cam.position.set(s[0],s[1],s[2]);cam.lookAt(s[3],s[4],s[5]);
 time.value=t;gold.value=1-ss(t,.8,4.8);lift.value=ss(s[1],-1.2,4);
 bg.lerpColors(black,red,ss(t,7.5,10.5));R.setClearColor(bg);
 const sx=me.m.position.x+720;
 if(walking){
  if(sx>120)liftAt??=t;
  folio.forEach((l,i)=>{if(sx>180+i*83+(i?0:40))l.at??=t});
  if(sx>860||video.ended)job.forEach((l,i)=>l.at??=t+i*.05);
 }
 // name plate lifts off and becomes the logo
 const n=ease(prog(liftAt,t,1.6)), k=lerp(1,.38,n), c=-W/2+15;
 nameG.scale.setScalar(k);
 nameG.position.set(lerp(c,-21.5,n)-k*c,Math.sin(Math.PI*n)*4,lerp(0,-16.2,n));
 for(const l of folio){
  const p=prog(l.at,t,1.2), m=ease(clamp(p/.6,0,1));
  l.g.position.set(lerp(l.from,l.to,m),Math.sin(Math.PI*m)*1.5,lerp(0,-3.9,m));
  l.g.scale.setScalar(lerp(1,1.5,m));
  l.g.rotation.z=1.4*(p<.4?ease(p/.4):1-ease((p-.4)/.6));
 }
 for(const l of job){const p=prog(l.at,t,.8);l.g.visible=p>0;l.g.rotation.z=1.55*(1-ease(p));}
 if(done){
  sweep.value+=((mouse[0]-720)/24.7-sweep.value)*.08;
  scene.environmentRotation.y+=((mouse[0]/1440-.5)*1.6-scene.environmentRotation.y)*.08;
  scene.environmentRotation.x+=((mouse[1]/900-.5)*.6-scene.environmentRotation.x)*.08;
 } else sweep.value=lerp(-W,W,ss(t,9,12));
 for(const {mat,i} of walls){
  const q=(t+i*1.37)/5, j=Math.floor(q), u=mat.uniforms, a=(j+i*3)%8, b=(a+1)%8;
  u.A.value=pics[a];u.B.value=pics[b];u.sa.value=a+i;u.sb.value=b+i;
  u.p.value=clamp((q-j-.7)/.3,0,1);
 }
 R.clear();
 if(walking)R.render(shade.sc,stage);
 R.clearDepth();R.render(scene,cam);
 if(walking){R.clearDepth();R.render(me.sc,stage)}
}

const opening=await createOpening(R,pics);
// warm-up: compile, upload and draw every part before the film starts
[scene,me.sc,shade.sc].forEach(o=>o.traverse(m=>m.frustumCulled=false));
R.domElement.style.visibility='hidden';
await video.play();video.pause();video.currentTime=0;
job.forEach(l=>l.g.visible=true);
await R.compileAsync(scene,cam);
walking=true;place(0);frame(DUR);R.render(scene,cam);walking=false;
job.forEach(l=>l.g.visible=false);sweep.value=-99;
opening.warm();
R.domElement.style.visibility='';
const tick=(_,info)=>{place(info.mediaTime);video.requestVideoFrameCallback(tick)};
video.requestVideoFrameCallback(tick);
video.onended=()=>{done=true;card.classList.add('on')};
const $=q=>document.querySelector(q), skipBtn=$('#skip');
let skipped=false;
function skip(){
 skipped=true;liftAt=-99;[...folio,...job].forEach(l=>l.at=-99);walking=done=true;
 video.pause();video.currentTime=video.duration-.02;place(10);
 card.classList.add('on');$('#stage').classList.add('open');skipBtn.hidden=true;$('#word').textContent='';
}
skipBtn.onclick=skip;
if(matchMedia('(prefers-reduced-motion: reduce)').matches)skip();
R.setAnimationLoop(now=>{
 start??=now;const T=(now-start)/1000, t=T-OPEN;
 if(done&&scrollY>900)return;
 if(skipped){frame(30);return}
 if(t>T0&&!walking){walking=true;place(0);video.play()}
 if(t>=0)frame(t);else{R.setClearColor(black);R.clear()}
 opening.draw(T);
 $('#stage').classList.toggle('open',t>8);
 if(done)skipBtn.hidden=true;
});
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='r'&&!e.ctrlKey&&!e.metaKey){history.scrollRestoration='manual';scrollTo(0,0);location.href=location.pathname;}});
