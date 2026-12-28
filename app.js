const $=s=>document.querySelector(s),H=[['Red','#d62f3a'],['Blue','#1f5fd0'],['Green','#1d8a4c'],['Yellow','#c99700']],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function scroll(){const t=$('#tour'),p=Math.min(1,Math.max(0,-t.getBoundingClientRect().top/(t.offsetHeight-innerHeight)))*3,i=Math.round(p),[n,c]=H[i];
document.documentElement.style.setProperty('--h',c);$('.hn').textContent=n+' house';
$('#card').style.transform=calm?'none':`rotateX(6deg) rotateY(${p*360}deg)`;
$('#b2').style.opacity=t.getBoundingClientRect().top<innerHeight*.5?1:0}
addEventListener('scroll',scroll,{passive:true});scroll();
const cv=$('canvas'),x=cv.getContext('2d'),G=12,R=54;let w,h,cols,rows,heat,seed,last=null,busy=false;
function size(){const k=devicePixelRatio||1;w=innerWidth;h=innerHeight;cv.width=w*k;cv.height=h*k;x.setTransform(k,0,0,k,0,0);
cols=Math.ceil(w/G)+1;rows=Math.ceil(h/G)+1;heat=new Float32Array(cols*rows);seed=Float32Array.from({length:cols*rows},Math.random)}
addEventListener('resize',size);size();
function stamp(px,py){const n=Math.ceil(R/G);for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const c=Math.round(px/G)+i,r=Math.round(py/G)+j;
if(c<0||r<0||c>=cols||r>=rows)continue;const v=Math.min(1,(1-Math.hypot(c*G-px,r*G-py)/R)*1.45),k=r*cols+c;if(v>heat[k])heat[k]=v}}
function move(px,py){if(last&&Math.hypot(px-last[0],py-last[1])<6)return;if(last){const s=Math.ceil(Math.hypot(px-last[0],py-last[1])/(R/3))||1;for(let i=1;i<=s;i++)stamp(last[0]+(px-last[0])*i/s,last[1]+(py-last[1])*i/s)}else stamp(px,py);
last=[px,py];if(!busy){busy=true;requestAnimationFrame(draw)}}
function draw(){x.clearRect(0,0,w,h);let alive=false;
for(let k=0;k<heat.length;k++){const v=heat[k];if(v<.04){heat[k]=0;continue}alive=true;heat[k]=v*.955;
const px=k%cols*G,py=(k/cols|0)*G;x.beginPath();
if(v>.45+seed[k]*.3){x.strokeStyle=x.fillStyle=v>.72?'#ff9a9a':'#ffeb99';x.lineWidth=1.3;x.arc(px,py,3.2,0,7);x.stroke();
if(seed[k]>.8){x.beginPath();x.arc(px,py,1.2,0,7);x.fill()}}
else{x.fillStyle=seed[k]<v*.6?'#ff9a9a':'#ffeb99';x.globalAlpha=Math.min(1,v*2);x.arc(px,py,.6+v*1.6,0,7);x.fill();x.globalAlpha=1}}
if(alive)requestAnimationFrame(draw);else busy=false}
if(!calm){addEventListener('pointermove',e=>move(e.clientX,e.clientY));addEventListener('pointerdown',e=>{last=null;move(e.clientX,e.clientY)});
addEventListener('touchmove',e=>move(e.touches[0].clientX,e.touches[0].clientY),{passive:true});addEventListener('touchend',()=>last=null)}

let tags=[],ay=0,ax=-.25,drag=null,spinning=false;
function showSphere(names){const o=$('#orb'),n=names.length,c=$('#crowd');
tags=names.map((t,i)=>{const e=document.createElement('span');e.textContent=t;const y=n>1?1-2*(i+.5)/n:0,r=Math.sqrt(1-y*y),a=i*2.39996;return{e,x:Math.cos(a)*r,y,z:Math.sin(a)*r}});
o.replaceChildren(...tags.map(t=>t.e));$('#orbnote').textContent='CLASSMATES in : '+n;place();
if(!calm&&!spinning){spinning=true;requestAnimationFrame(spin)}}
function place(){const o=$('#orb'),R=Math.min(o.clientWidth*.36,o.clientHeight*.42);
for(const t of tags){const x1=t.x*Math.cos(ay)+t.z*Math.sin(ay),z1=t.z*Math.cos(ay)-t.x*Math.sin(ay),y2=t.y*Math.cos(ax)-z1*Math.sin(ax),z2=t.y*Math.sin(ax)+z1*Math.cos(ax),d=(z2+1)/2;
t.e.style.transform=`translate(-50%,-50%) translate(${x1*R}px,${y2*R}px) scale(${.6+d*.6})`;t.e.style.opacity=.25+d*.75;t.e.style.zIndex=Math.round(d*100)}}
function spin(){if(!drag)ay+=.004;place();requestAnimationFrame(spin)}
const orb=$('#orb');orb.onpointerdown=e=>drag=[e.clientX,e.clientY];
addEventListener('pointerup',()=>drag=null);addEventListener('pointercancel',()=>drag=null);
orb.onpointermove=e=>{if(!drag)return;ay+=(e.clientX-drag[0])*.008;ax+=(e.clientY-drag[1])*.008;drag=[e.clientX,e.clientY];place()};
{const card=$('#card'),swing=document.createElement('div'),grip=document.createElement('div');
swing.id='swing';grip.id='grip';card.replaceWith(swing);swing.append(card,grip);
let th=0,vt=0,ex=0,ve=0,held=null,raf=0,prev=0,L=600;
const apply=()=>swing.style.transform=`rotate(${-th}rad) translateY(${ex}px)`;
function step(t){const dt=Math.min(.033,(t-prev)/1000||.016);prev=t;
if(!held){vt+=(-2600/L*Math.sin(th)-1.1*vt)*dt;th+=vt*dt;ve+=(-120*ex-7*ve)*dt;ex+=ve*dt}
apply();
if(held||Math.abs(th)+Math.abs(vt)>.002||Math.abs(ex)+Math.abs(ve)>.5)raf=requestAnimationFrame(step);else{th=ex=vt=ve=0;apply();raf=0}}
const polar=e=>{const b=swing.parentNode.getBoundingClientRect(),dx=e.clientX-b.left-b.width/2,dy=Math.max(40,e.clientY-b.top);return[Math.atan2(dx,dy),Math.hypot(dx,dy)]};
grip.onpointerdown=e=>{L=swing.offsetTop+swing.offsetHeight;swing.style.transformOrigin=`50% ${-swing.offsetTop}px`;
const[a,r]=polar(e);held={a:a-th,r:r-ex,t:performance.now()};vt=ve=0;grip.setPointerCapture(e.pointerId);if(!raf){prev=performance.now();raf=requestAnimationFrame(step)}};
grip.onpointermove=e=>{if(!held)return;const[a,r]=polar(e),now=performance.now(),dt=Math.max(.008,(now-held.t)/1000);held.t=now;
const nt=Math.max(-1.2,Math.min(1.2,a-held.a)),ne=Math.max(-L*.4,Math.min(L*.15,r-held.r));
vt=Math.max(-8,Math.min(8,(nt-th)/dt));ve=Math.max(-900,Math.min(900,(ne-ex)/dt));th=nt;ex=ne};
grip.onpointerup=grip.onpointercancel=()=>{if(held&&performance.now()-held.t>100)vt=ve=0;held=null}}
