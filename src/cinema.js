import './cinema.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
const main=document.querySelector('main'), sections=[...main.querySelectorAll('section')];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

// closing scene: every number comes from the resume
const contact=document.querySelector('#contact');
contact.insertAdjacentHTML('beforebegin',`<section id="hire"><div class="stats">${[['8.82','CGPA, B.Tech CSE'],['25+','hackathons'],['31+','member team led'],['2','research internships at IIT Roorkee']].map(([n,l])=>`<div><b data-n="${n}">${n}</b>${l}</div>`).join('')}</div><p>I take a problem from raw sensor or API data to a working system, and I debug it until it runs. If your team needs that, let’s talk.</p><a href="mailto:devanshsharma1303@gmail.com">Hire Devansh</a></section>`);
const hire=document.querySelector('#hire');

// elegant background: drifting light beams and gold dust
const sky=document.createElement('canvas');sky.id='sky';sky.width=1440;sky.height=900;main.prepend(sky);
const c=sky.getContext('2d'), dust=Array.from({length:110},()=>[Math.random()*1440,Math.random()*900,Math.random()*2+.4,Math.random()*6]);
function paint(t){
 c.clearRect(0,0,1440,900);
 for(let i=0;i<4;i++){const x=200+i*360+Math.sin(t*.15+i*2)*140, g=c.createLinearGradient(0,0,0,900);
  g.addColorStop(0,i%2?'#ffcf6b1c':'#d4121a30');g.addColorStop(1,'#0000');c.fillStyle=g;
  c.beginPath();c.moveTo(x-30,0);c.lineTo(x+40,0);c.lineTo(x-130,900);c.lineTo(x-360,900);c.fill()}
 for(const [x,y,r,p] of dust){c.globalAlpha=.25+.55*Math.abs(Math.sin(t*.7+p));c.fillStyle='#ffd98a';c.beginPath();
  c.arc(x+Math.sin(t*.3+p)*24,(((y-t*r*9-scrollY*r*.12)%900)+900)%900,r,0,7);c.fill()}
 c.globalAlpha=1;
}
paint(0);

// pen-written line above each scene
const lines=[[sections[0],'The person behind the pipelines'],[sections[1],'Things I actually built'],[sections[2],'Where I’ve been learning'],[sections[3],'My toolbox'],[sections[4],'Under pressure, I deliver'],[hire,'Why you should hire me'],[contact,'Let’s build something']];
const pens=lines.map(([sec,text])=>{const d=document.createElement('div');d.className='pen';d.innerHTML='<span></span><i></i>';d.firstChild.textContent=text;
 sec.insertBefore(d,sec.querySelector('h2')||sec.firstChild);return [sec,d,text.length]});

if(!calm){
 gsap.ticker.add(t=>{const r=main.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)paint(t)});
 const write=([sec,d,len])=>{const [span,nib]=d.children, o={p:0};
  const draw=()=>{span.style.clipPath=`inset(-10px ${100-o.p*100}% -10px 0)`;nib.style.left=o.p*100+'%';nib.style.translate=`0 ${Math.sin(o.p*len*5)*7}px`;nib.style.opacity=o.p>0&&o.p<1?1:0};
  draw();gsap.to(o,{p:1,duration:len*.075,ease:'none',onUpdate:draw,scrollTrigger:{trigger:sec,start:'top 65%',once:true}})};
 pens.forEach(write);
 // typewriter: the untyped part stays hidden in place, so nothing jumps
 const type=(el,trigger,start='top 70%',delay=0)=>{const text=el.textContent, a=document.createElement('span'), b=document.createElement('span'), o={n:0};
  el.setAttribute('aria-label',text);b.style.visibility='hidden';b.textContent=text;el.replaceChildren(a,b);
  gsap.to(o,{n:text.length,duration:text.length*.022,delay,ease:'none',onUpdate(){const n=o.n|0;a.textContent=text.slice(0,n)+(n<text.length?'▌':'');b.textContent=text.slice(n+1)},scrollTrigger:{trigger,start,once:true}})};
 const [about,,exp]=sections;
 type(about.querySelector('p'),about.parentElement,'top -55%');
 exp.querySelectorAll('.row p').forEach((p,i)=>type(p,exp.parentElement,'top 40%',i*.8));
 type(hire.querySelector('p'),hire,'top 55%');
 hire.querySelectorAll('b').forEach(b=>{const end=b.dataset.n, num=parseFloat(end), o={v:0};
  gsap.to(o,{v:num,duration:1.8,ease:'power2.out',scrollTrigger:{trigger:hire,start:'top 70%',once:true},onUpdate:()=>b.textContent=o.v.toFixed(end.includes('.')?2:0)+(end.endsWith('+')?'+':'')})});
 gsap.from('.stats div',{y:80,opacity:0,stagger:.15,duration:1,ease:'power3.out',scrollTrigger:{trigger:hire,start:'top 70%'}});
 // widescreen bars close in while a scene is pinned
 document.body.insertAdjacentHTML('beforeend','<div class="bar2 t"></div><div class="bar2 b"></div><div id="progress"></div>');
 const on=new Set();
 sections.slice(0,3).forEach(sec=>ScrollTrigger.create({trigger:sec.parentElement,start:'top 10%',end:'bottom 90%',onToggle:s=>{s.isActive?on.add(sec):on.delete(sec);document.body.classList.toggle('film',on.size>0)}}));
 gsap.to('#progress',{scaleX:1,ease:'none',scrollTrigger:{trigger:main,start:'top bottom',end:'bottom bottom',scrub:.4}});
 ScrollTrigger.sort();ScrollTrigger.refresh();
}
