import './page.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { G } from './glyphs.js';
gsap.registerPlugin(ScrollTrigger);
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const [about,work,exp,skills,awards,contact]=all('main section');

// headings in the same hand-drawn block lettering and metal as the intro
document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute"><linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#8d929b"/><stop offset=".55" stop-color="#eef0f4"/><stop offset="1" stop-color="#777c85"/></linearGradient></svg>');
const title=(sec,text)=>{let x=0,d='';for(const c of text){if(c===' '){x+=6;continue}
 for(const ring of G[c])d+='M'+ring.split(' ').map(p=>{const [a,b]=p.split(',').map(Number);return `${x+a},${14-b}`}).join('L')+'Z';x+=11.5}
 const h=sec.querySelector('h2');h.setAttribute('aria-label',text);
 h.innerHTML=`<svg viewBox="0 0 ${x} 14" width="${x*76/14}"><path d="${d}" fill="url(#metal)" fill-rule="evenodd"/></svg>`};
[[about,'ABOUT'],[work,'WORK'],[exp,'EXPERIENCE'],[skills,'SKILLS'],[awards,'AWARDS'],[contact,'CONTACT']].forEach(a=>title(...a));

gsap.matchMedia().add('(prefers-reduced-motion: no-preference)',()=>{
 document.body.classList.add('anim');
 const lenis=new Lenis({lerp:.09,anchors:true,prevent:n=>n.id==='chat'||n.parentElement?.id==='chat'});
 lenis.on('scroll',ScrollTrigger.update);
 gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);
 const pin=(el,len,extra={})=>{el.classList.add('pin');return gsap.timeline({scrollTrigger:{trigger:el,pin:true,scrub:.6,start:'top top',end:'+='+len,...extra}})};

 // 1. picture opens up from a small window
 about.insertAdjacentHTML('afterbegin',`<img src="${import.meta.env.BASE_URL}1.jpg" alt="">`);
 pin(about,1600)
  .fromTo(about.querySelector('img'),{clipPath:'inset(28% 38%)',filter:'blur(8px)'},{clipPath:'inset(0% 0%)',filter:'blur(0px)',duration:2})
  .to(about.querySelector('h2'),{y:-330,scale:.8,duration:2},0)
  .from(about.querySelector('p'),{y:80,opacity:0});

 // 2. projects turn on a wheel
 const cards=all('.grid article'), pos={i:0};
 const turn=()=>cards.forEach((c,k)=>{const d=k-pos.i;gsap.set(c,{y:Math.sin(d*.8)*520,z:(Math.cos(d*.8)-1)*600,rotationX:-d*42,opacity:Math.max(0,1-Math.abs(d)*.7)})});
 turn();
 pin(work,2400).to(pos,{i:cards.length-1,ease:'none',onUpdate:turn});

 // 3. experience travels sideways
 const track=document.createElement('div');track.className='track';track.append(...exp.querySelectorAll('.row'));exp.append(track);
 pin(exp,2000).to(track,{x:()=>1200-track.scrollWidth,ease:'none'});

 // 4. the rest swings open like the intro letters
 [skills,awards,contact].forEach(sec=>gsap.from(sec.querySelectorAll('h2,.row,p'),{rotationY:-80,transformOrigin:'left center',transformPerspective:900,opacity:0,stagger:.08,duration:.7,ease:'power3.out',scrollTrigger:{trigger:sec,start:'top 75%'}}));
});

// chatbot: answers come only from the resume text below, no server or API key

const A=[
 ['why hire should strength best','Because I finish things. Sensor to database to dashboard, I build the whole path and debug it myself. 25+ hackathons taught me to do it fast. 🚀'],
 ['backend api server database node express','Backend is where I like to live. 🔧\n• REST APIs I build and consume, including OpenWeather and Twilio\n• Hardware to server communication over HTTP and JSON\n• SQLite schemas and database connectivity for real-time monitoring\n• Node.js and Express.js\n• End-to-end debugging of sensor and backend integration'],
 ['ml machine learning ai model','I point ML at real problems. 🧠\n• ML models for pattern detection in landfill growth and thermal hotspots\n• Multi-temporal environmental and remote-sensing data\n• Predictive frameworks for infrastructure risk at IIT Roorkee\n• Cleaning and validating datasets before any model sees them\n• AI Engineer at TechyGuide: Python development through deployment-level problem solving'],
 ['data analyst analysis analytics cleaning etl pipeline','Messy data in, clear answers out. 📊\n• Cleaning, transforming and validating structured datasets\n• Full extract, transform, load workflows from sensors and APIs\n• Multi-source data integration into SQL databases\n• Documented, evidence-based reporting\n• Data analyst intern at HCL Tech and Infotech'],
 ['full stack fullstack frontend web','One person, the whole journey: hardware or API in, Python or Node.js in the middle, JavaScript dashboard out. ⚡'],
 ['skill tech stack language python sql tool know','Here’s my toolkit 🛠️\n• Languages: Python, JavaScript, C, C++\n• Backend: Node.js, Express.js, REST APIs, JSON, HTTP\n• ML: Python model building, pattern detection, geospatial and signal data\n• Data: ETL-style pipelines, cleaning, transformation, validation, SQL, SQLite\n• Also: Git, GitHub, Linux, DSA, OOP, DBMS'],
 ['project built build made work portfolio','Four builds, zero toy apps: a landfill hotspot detector 🛰️, VaultTrek IoT monitoring 📡, a seed-funded aeroponics system 🌱 and EEG-driven sound therapy 🧠. Pick one and ask me!'],
 ['landfill hotspot thermal geospatial','Can data catch a landfill heating up? 🔥 I built the pipeline, the SQLite backend and the ML models to flag possible hotspots.'],
 ['vaulttrek iot twilio weather','VaultTrek makes hardware talk. 📡 Live readings become JSON, hit a web dashboard and fire Twilio alerts.'],
 ['aeroponics farming esp32','Plants, no soil, real funding. 🌱 I led a seed-funded prototype that senses its environment and controls climate and nutrients in a closed loop.'],
 ['eeg brain mental sound therapy','What if sound could answer your stress? 🎧 My low-cost EEG rig filters signals in real time and triggers sound therapy.'],
 ['experience job company intern role current techyguide infotech hcl','Three roles right now: AI Engineer at TechyGuide, Data Analyst and ML Intern at Infotech, and Data Analyst Intern at HCL Tech. Busy? Happily.'],
 ['research iit roorkee','Two research internships at IIT Roorkee 🔬: earthquake-department geospatial ML, and hydro and renewable energy data analysis.'],
 ['education study college university cgpa degree graduate','B.Tech in Computer Science at COER University, CGPA 8.82, graduating 2027. 🎓'],
 ['award achievement prize hackathon win won','🏆 1st at the Tula’s Institute Symposium (250+ competitors), 2nd at Eureka 2026, IIT Bombay, and 2nd at Qhackathon.'],
 ['lead leadership president team club','I lead too: President of a 31+ member Tinkering Lab committee, and of a 20+ member E-Cell team for NEC 2026.'],
 ['contact email mail reach hire linkedin phone number','Let’s talk! ✉️ devanshsharma1303@gmail.com or linkedin.com/in/devansh-sharma.'],
 ['where location city live based from','Haridwar, Uttarakhand, India. 🏔️'],
 ['who about yourself introduce hi hello devansh','Hey! 👋 I’m Devansh: backend, ML and full-stack engineer in the making, and happiest when something I built is running live.']];
//  ['skill tech stack language python sql tool know','Python, C, C++ and JavaScript; SQL and SQLite; REST APIs and JSON; ETL-style pipelines, data cleaning and validation; Git, Linux, Node.js and Express.js.'],
//  ['project built build made work portfolio','Four main projects: landfill and thermal hotspot detection, VaultTrek IoT monitoring, a seed-funded aeroponics system, and EEG-based mental state detection with sound therapy.'],
//  ['landfill hotspot thermal geospatial','I built the data pipeline and backend, storing environmental and remote-sensing data in SQLite and using ML to study landfill growth and flag possible hotspots.'],
//  ['vaulttrek iot twilio weather','VaultTrek sends live sensor data as JSON to a web dashboard, with weather and location APIs and Twilio alerts.'],
//  ['aeroponics farming esp32','I led a seed-funded aeroponics prototype with real-time sensing and closed-loop climate and nutrient control.'],
//  ['eeg brain mental sound therapy','A low-cost EEG setup that filters signals in real time and triggers sound therapy from stress indicators.'],
//  ['experience job company intern role current techyguide infotech hcl','Now: AI Engineer at TechyGuide, Data Analyst and ML Intern at Infotech, and Data Analyst Intern at HCL Tech.'],
//  ['research iit roorkee','Research intern at IIT Roorkee: Earthquake Department (April 2026 to now) and Hydro and Renewable Energy (May to July 2025).'],
//  ['education study college university cgpa degree graduate','B.Tech in Computer Science and Engineering at COER University, CGPA 8.82, expected 2027.'],
//  ['award achievement prize hackathon win won','1st at the Tula’s Institute Technical Symposium, 2nd at Eureka 2026 (IIT Bombay) and Qhackathon, and 25+ hackathons.'],
//  ['lead leadership president team club','President of the Tinkering Lab Student Committee (2024 to 2026, 31+ members) and of the E-Cell NEC 2026 team (20+ members).'],
//  ['contact email mail reach hire linkedin phone number','Email devanshsharma1303@gmail.com or visit linkedin.com/in/devansh-sharma.'],
//  ['where location city live based from','Haridwar, Uttarakhand, India.'],
//  ['who about yourself introduce hi hello devansh','I’m Devansh Sharma, a B.Tech computer science student who builds data pipelines, AI and IoT projects.']];
const add=(text,cls)=>{const d=document.createElement('div');d.textContent=text;if(cls)d.className=cls;$('#log').append(d);$('#log').scrollTop=1e6};
function ask(q){
 add(q,'me');
 const words=q.toLowerCase().match(/[a-z0-9]+/g)||[];
 let best,top=0;
 for(const [keys,answer] of A){const k=keys.split(' ');
  // rarer, longer matches count for more than general words
  const score=words.reduce((n,w)=>n+(k.some(x=>w===x||w===x+'s')?w.length:0),0);
  if(score>top){top=score;best=answer}}
 add(best||'My resume doesn’t cover that. Try skills, projects, experience or education, or email devanshsharma1303@gmail.com.');
}
add('Hi, I’m a resume bot for Devansh. What would you like to know?');
for(const t of ['Skills','Projects','Experience','Contact']){const b=document.createElement('button');b.textContent=t;b.onclick=()=>ask(t);$('#chips').append(b)}
$('#ask').onclick=()=>{$('#chat').hidden=!$('#chat').hidden;$('#q').focus()};
$('#q').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&e.target.value.trim()){ask(e.target.value.trim());e.target.value=''}});
