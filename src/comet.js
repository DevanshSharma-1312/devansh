import './comet.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const contact=document.querySelector('#contact');

// last scene: the portrait
contact.insertAdjacentHTML('afterend',`<section id="finale"><div class="word" aria-hidden="true">DEVANSH</div><div class="halo"></div><img src="${import.meta.env.BASE_URL}portrait.webp" alt="Illustrated portrait of Devansh Sharma wearing headphones" loading="lazy"><div class="sign">Thanks for scrolling.<br>Let’s work together.</div></section>`);
const finale=document.querySelector('#finale');

// contact details on one comet card
const card=document.createElement('div');card.append(...contact.querySelectorAll(':scope > p'));contact.append(card);

// comet card: tilt toward the pointer, drift with it, glare under it
function comet(el,rotate=17.5,move=20){
 el.classList.add('comet');
 if(calm)return;
 const to=(x,y,on)=>gsap.to(el,{rotationX:-y*rotate,rotationY:x*rotate,x:x*move,y:-y*move*.5,scale:on?1.04:1,z:on?40:0,transformPerspective:1000,duration:.6,ease:'power3.out',overwrite:'auto'});
 el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  el.style.setProperty('--gx',(x+.5)*100+'%');el.style.setProperty('--gy',(y+.5)*100+'%');el.style.setProperty('--g',1);to(x,y,true)});
 el.addEventListener('pointerleave',()=>{el.style.setProperty('--g',0);to(0,0,false)});
}
document.querySelectorAll('.track .row, main section:nth-of-type(3) .row').forEach(el=>comet(el));
comet(card,12,12);

if(!calm){
 // layers follow the mouse at different depths, so the portrait feels three-dimensional
 const layers=[['img',28,9],['.halo',-24,0],['.word',-60,0]].map(([q,d,r])=>{const el=finale.querySelector(q),o={duration:.9,ease:'power3.out'};
  return {d,r,x:gsap.quickTo(el,'x',o),y:gsap.quickTo(el,'y',o),ry:r&&gsap.quickTo(el,'rotationY',o),rx:r&&gsap.quickTo(el,'rotationX',o)}});
 const move=(x,y)=>layers.forEach(l=>{l.x(x*l.d);l.y(Math.max(0,y*l.d*.6));if(l.r){l.ry(x*l.r);l.rx(-y*l.r*.6)}});
 finale.addEventListener('pointermove',e=>{const r=finale.getBoundingClientRect();move((e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1)});
 finale.addEventListener('pointerleave',()=>move(0,0));
 gsap.from(finale.querySelectorAll('img,.sign'),{opacity:0,yPercent:25,duration:1.2,stagger:.3,ease:'power3.out',scrollTrigger:{trigger:finale,start:'top 60%',once:true}});
 ScrollTrigger.refresh();
}
