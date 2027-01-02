const $=s=>document.querySelector(s),H=[['Red','#d62f3a'],['Blue','#1f5fd0'],['Green','#1d8a4c'],['Yellow','#c99700']],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function scroll(){const t=$('#tour'),p=Math.min(1,Math.max(0,-t.getBoundingClientRect().top/(t.offsetHeight-innerHeight)))*3,i=Math.round(p),[n,c]=H[i];
document.documentElement.style.setProperty('--h',c);$('.hn').textContent=n+' house';$('.quote').textContent=['“Great is the art of beginning, but greater is the art of ending.”\n— Henry Wadsworth Longfellow','“The pain of parting is nothing to the joy of meeting again.”\n— Charles Dickens','“We’ll honour yet the School we knew, till the last bell call.”\n— Henry Newbolt'][Math.min(2,Math.floor(p))];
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
o.replaceChildren(...tags.map(t=>t.e));$('#names').hidden=true;$('#orbnote').textContent=n?'CLASSMATES in : '+n+' ▼':'Sign in with Google to see who’s coming';for(const[k,v]of[['role','button'],['tabindex',0],['aria-expanded',false]])n?$('#orbnote').setAttribute(k,v):$('#orbnote').removeAttribute(k);$('#orbnote').style.cursor=n?'pointer':'';place();
if(!calm&&!spinning){spinning=true;requestAnimationFrame(spin)}}
$('#orbnote').onclick=()=>{const l=$('#names'),o=$('#orbnote');if(!tags.length)return;l.hidden=!l.hidden;
o.textContent='CLASSMATES in : '+tags.length+(l.hidden?' ▼':' ▲');o.setAttribute('aria-expanded',!l.hidden);
l.replaceChildren(...tags.map(t=>{const d=document.createElement('div');d.textContent=t.e.textContent;return d}))};
$('#orbnote').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('#orbnote').click()}};
function place(){const o=$('#orb'),R=Math.min(o.clientWidth*.36,o.clientHeight*.42);
for(const t of tags){const x1=t.x*Math.cos(ay)+t.z*Math.sin(ay),z1=t.z*Math.cos(ay)-t.x*Math.sin(ay),y2=t.y*Math.cos(ax)-z1*Math.sin(ax),z2=t.y*Math.sin(ax)+z1*Math.cos(ax),d=(z2+1)/2;
t.e.style.transform=`translate(-50%,-50%) translate(${x1*R}px,${y2*R}px) scale(${.6+d*.6})`;t.e.style.opacity=.25+d*.75;t.e.style.zIndex=Math.round(d*100)}}
function spin(){if(!drag)ay+=.004;place();requestAnimationFrame(spin)}
const orb=$('#orb');orb.onpointerdown=e=>drag=[e.clientX,e.clientY];
addEventListener('pointerup',()=>drag=null);addEventListener('pointercancel',()=>drag=null);
orb.onpointermove=e=>{if(!drag)return;ay+=(e.clientX-drag[0])*.008;ax+=(e.clientY-drag[1])*.008;drag=[e.clientX,e.clientY];place()};
{const card=$('#card'),swing=document.createElement('div'),grip=document.createElement('div');
const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');svg.id='slack';
const make=(tag,at={})=>{const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);return e};
let parts=null;
const MAX=82.5*Math.PI/180;swing.id='swing';grip.id='grip';card.replaceWith(svg,swing);swing.append(card,grip);
let th=0,vt=0,ex=0,ve=0,held=null,raf=0,prev=0,L=600;
function apply(){swing.style.transform=`rotate(${-th}rad) translateY(${ex}px)`;
const len=swing.offsetTop,w=swing.parentNode.clientWidth,loose=ex<-4,st=len?Math.max(0,ex)/len:0;
swing.style.setProperty('--sy',1+st);swing.style.setProperty('--sx',1-Math.min(.35,st*1.6));
swing.classList.toggle('slack',loose);svg.style.display=loose?'block':'none';
if(loose)drape(len,w)}
function build(){const strap=card.querySelector('.strap'),base=make('path',{id:'sl'}),sheen=make('path',{class:'sheen'});svg.replaceChildren(base,sheen);
const items=[...strap.children].map(c=>{const d=strap.offsetHeight-c.offsetTop-c.offsetHeight/2,logo=c.tagName==='I',g=make(logo?'g':'text',logo?{}:{dy:'.35em'});
if(logo){const q=strap.offsetWidth;g.append(make('rect',{x:-q/2,y:-q/2,width:q,height:q,fill:'#f7f8f3'}),make('image',{href:getComputedStyle(c).backgroundImage.slice(5,-2),x:-q*.4,y:-q*.4,width:q*.8,height:q*.8}))}
else{const t=make('textPath',{href:'#sl','text-anchor':'middle'});t.textContent=c.textContent;g.style.fontSize=getComputedStyle(c).fontSize;g.append(t)}
svg.append(g);return{g,d,logo}});parts={base,sheen,items,q:strap.offsetWidth}}
function drape(len,w){if(!parts)build();const r=Math.max(len*.3,len+ex),ux=Math.sin(th),uy=Math.cos(th),
A=Math.min(w*.16,2*r/(3*Math.PI)*Math.sqrt(Math.max(0,len-r)/r)*1.6);let d='';
for(let i=0;i<=60;i++){const u=i/60,o=A*Math.sin(u*3*Math.PI)*Math.min(1,(1-u)*4),px=w/2+ux*r*u+uy*o,py=uy*(r+6)*u-ux*o;d+=(i?'L':'M')+px.toFixed(1)+' '+py.toFixed(1)}
const{base,sheen,items,q}=parts;base.setAttribute('d',d);sheen.setAttribute('d',d);base.style.strokeWidth=q+'px';sheen.style.strokeWidth=q*.3+'px';
const total=base.getTotalLength();
for(const it of items){const at=total-it.d;
if(it.logo){const p=base.getPointAtLength(at),n=base.getPointAtLength(at+2),m=base.getPointAtLength(at-2);it.g.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${Math.atan2(n.y-m.y,n.x-m.x)*180/Math.PI-90})`)}
else it.g.firstChild.setAttribute('startOffset',at)}}
addEventListener('resize',()=>parts=null);
function step(t){const dt=Math.min(.033,(t-prev)/1000||.016);prev=t;
if(!held){vt+=(-2600/L*Math.sin(th)-1.1*vt)*dt;th+=vt*dt;
if(Math.abs(th)>MAX){th=Math.sign(th)*MAX;vt*=-.3}
ve+=(ex<0?2600*Math.cos(th)-1.5*ve:-160*ex-9*ve)*dt;ex+=ve*dt;if(Math.abs(ex)<1.5&&Math.abs(ve)<40)ex=ve=0}
apply();
if(held||Math.abs(th)+Math.abs(vt)>.002||Math.abs(ex)+Math.abs(ve)>.5)raf=requestAnimationFrame(step);else{th=ex=vt=ve=0;apply();raf=0}}
const polar=e=>{const b=swing.parentNode.getBoundingClientRect(),dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top;return[Math.atan2(dx,dy),Math.hypot(dx,dy)]};
grip.onpointerdown=e=>{L=swing.offsetTop+swing.offsetHeight;swing.style.transformOrigin=`50% ${-swing.offsetTop}px`;
const[a,r]=polar(e);held={a:a-th,r:r-ex,t:performance.now()};vt=ve=0;grip.setPointerCapture(e.pointerId);if(!raf){prev=performance.now();raf=requestAnimationFrame(step)}};
grip.onpointermove=e=>{if(!held)return;const[a,r]=polar(e),now=performance.now(),dt=Math.max(.008,(now-held.t)/1000);held.t=now;
const nt=Math.max(-MAX,Math.min(MAX,Math.atan2(Math.sin(a-held.a),Math.cos(a-held.a)))),ne=Math.max(-L*.6,Math.min(L*.15,r-held.r));
vt=Math.max(-8,Math.min(8,(nt-th)/dt));ve=Math.max(-900,Math.min(900,(ne-ex)/dt));th=nt;ex=ne};
grip.onpointerup=grip.onpointercancel=()=>{if(held&&performance.now()-held.t>100)vt=ve=0;held=null}}
