const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const W=800,H=600,RY=548,RMIN=60,RMAX=700,BW=75,HOT=.35,TAU=Math.PI*2;
const LV=[
 {n:2,wt:0,lose:99,tt:100,amp:0,aA:0,aP:8,pings:20,title:'Level 1: Two-node introduction'},
 {n:4,wt:5,lose:4,tt:110,amp:.1,aA:.25,aP:8,pings:99,title:'Level 2: Multi-node, weights force moves'},
 {n:5,wt:5,lose:4,tt:95,amp:.1,aA:.3,aP:7,pings:99,title:'Level 3: Five hot spots'},
 {n:6,wt:6,lose:4,tt:85,amp:.14,aA:.35,aP:6,pings:99,title:'Level 4: Crowded attic'},
 {n:7,wt:6,lose:4,tt:75,amp:.18,aA:.4,aP:5,pings:99,title:'Level 5: The final chamber'}
];
let s,keys={l:0,r:0},touched=false,muted=false,AC=null,seenIntro=false;
function tone(f,d,type,v,when){
 if(muted||!touched)return;
 try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
  const t=AC.currentTime+(when||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.value=f;
  g.gain.setValueAtTime(v||.07,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d)}catch(e){}
}
const sfx={
 chime:()=>tone(1320,.5,'sine',.03),
 ping:()=>tone(520,.18,'triangle',.08),
 map:()=>{[523,659,784,1046].forEach((f,i)=>tone(f,.35,'sine',.08,i*.09))},
 ghost:()=>{tone(150,.35,'sawtooth',.06);tone(110,.35,'sawtooth',.06,.1)},
 thud:()=>tone(70,.4,'square',.1),
 win:()=>{[523,659,784,1046,1318].forEach((f,i)=>tone(f,.4,'sine',.09,i*.12))},
 lose:()=>{[330,262,196,147].forEach((f,i)=>tone(f,.45,'sawtooth',.07,i*.18))}
};
const sway=t=>s.L.amp*Math.sin(TAU*t/2.2);
const amb=t=>s.L.aA*Math.sin(TAU*t/s.L.aP);
function init(lv){
 const L=LV[lv],src=[];
 let tries=0;while(src.length<L.n){tries++;
  const p={x:90+Math.random()*590,y:130+Math.random()*310,k:.85+Math.random()*.15,m:false};
  if(src.every(o=>Math.hypot(o.x-p.x,o.y-p.y)>(tries>400?90:150)))src.push(p);
 }
 const w=[];for(let i=0;i<L.wt;i++)w.push({x:L.wt>1?110+i*(580/(L.wt-1)):400,p:0,b:(1/L.tt)*(.75+Math.random()*.5),f:.8+Math.random()*1.2,ph:Math.random()*TAU});
 s={lv,L,src,w,rx:400,px:400,py:200,t:0,lines:[],ghosts:[],status:'play',msg:'Move the mouse. When the gauge says HOT, click to ping. Then move the rig and ping again.',msgT:7,flash:0,ring:0,prevSw:0,id:0};
}
function aimTh(){
 const dx=s.px-s.rx,dy=Math.min(s.py-RY,-8);
 return Math.max(-Math.PI+.12,Math.min(-.12,Math.atan2(dy,dx)));
}
function netAt(rx,th){
 let best=0;const dx=Math.cos(th),dy=Math.sin(th);
 for(const q of s.src){
  const vx=q.x-rx,vy=q.y-RY,al=vx*dx+vy*dy;if(al<30)continue;
  const perp=Math.abs(vx*dy-vy*dx),c=Math.max(0,1-perp/BW);best=Math.max(best,q.k*c);
 }
 return best;
}
function say(m,t){s.msg=m;s.msgT=t||3}
function ping(){
 if(s.status!=='play')return;
 touched=true;
 const th=aimTh()+sway(s.t),net=netAt(s.rx,th),hot=net>=HOT;
 const ln={id:s.id++,x:s.rx,y:RY,th,hot,pairs:new Set()};
 sfx.ping();
 if(s.lines.length>14)s.lines.shift();
 s.lines.push(ln);
 if(!hot){say('Cold line: no heat on that beam.',2);if(s.id>=s.L.pings){s.status='lost';s.why='Out of pings before every heat source was mapped.';sfx.lose()}return}
 for(const o of s.lines){
  if(o===ln||!o.hot||o.pairs.has(ln.id))continue;
  if(Math.abs(o.x-ln.x)<50){continue}
  const d=Math.abs(Math.sin(o.th-ln.th));if(d<Math.sin(.5)){say('Hot beams too parallel. Move the rig further and ping again.',3);continue}
  const c1=Math.cos(o.th),s1=Math.sin(o.th),c2=Math.cos(ln.th),s2=Math.sin(ln.th),den=c1*s2-s1*c2;
  const t1=((ln.x-o.x)*s2-(ln.y-o.y)*c2)/den,t2=((ln.x-o.x)*s1-(ln.y-o.y)*c1)/den;
  if(t1<0||t2<0)continue;
  o.pairs.add(ln.id);ln.pairs.add(o.id);
  const ix=o.x+c1*t1,iy=o.y+s1*t1;
  let near=null,nd=100;for(const q of s.src){const dd=Math.hypot(q.x-ix,q.y-iy);if(dd<nd){nd=dd;near=q}}
  if(near){if(!near.m){near.m=true;sfx.map();say('Heat source mapped.',2.5)}}
  else{s.ghosts.push({x:ix,y:iy,t:2.5});for(const w of s.w)if(w.p<1)w.p=Math.min(.999,w.p+.06);s.flash=.4;sfx.ghost();say('Ghost crossing: no source there. Weights dropped.',3)}
 }
 if(s.src.every(q=>q.m)){s.status=s.lv===LV.length-1?'won':'clear';sfx.win()}
 else if(s.id>=s.L.pings){s.status='lost';s.why='Out of pings before every heat source was mapped.';sfx.lose()}
}
function step(dt){
 if(s.status!=='play')return;
 s.t+=dt;if(s.msgT>0)s.msgT-=dt;if(s.flash>0)s.flash-=dt;if(s.ring>0)s.ring-=dt;
 const mv=(keys.r-keys.l)*230*dt;
 if(mv){let nx=Math.max(RMIN,Math.min(RMAX,s.rx+mv));
  for(const w of s.w)if(w.p>=1){if(s.rx<=w.x-22&&nx>w.x-22)nx=w.x-22;else if(s.rx>=w.x+22&&nx<w.x+22)nx=w.x+22}
  s.rx=nx}
 const sw=sway(s.t);if(s.prevSw*sw<0){s.ring=.4;sfx.chime()}s.prevSw=sw;
 for(const g of s.ghosts)g.t-=dt;s.ghosts=s.ghosts.filter(g=>g.t>0);
 let blocked=0;
 for(const w of s.w){
  if(w.p<1){w.p+=w.b*(1+.5*Math.sin(s.t*w.f+w.ph))*dt;
   if(w.p>=1){w.p=1;sfx.thud();if(Math.abs(s.rx-w.x)<22)s.rx=s.rx<w.x?w.x-22:w.x+22}}
  if(w.p>.8&&w.p<1&&Math.abs(s.rx-w.x)<45)say('A weight is dropping here. Move the rig!',1);
  if(w.p>=1)blocked++;
 }
 if(blocked>=s.L.lose){s.status='lost';s.why='Cuckoo weights blocked the route before every heat source was mapped.';sfx.lose()}
}
function draw(){
 const L=s.L;
 ctx.fillStyle='#0c0907';ctx.fillRect(0,0,W,H);
 ctx.strokeStyle='rgba(90,60,30,.35)';ctx.lineWidth=6;
 for(let x=0;x<W;x+=100){ctx.beginPath();ctx.moveTo(x,56);ctx.lineTo(x+40,520);ctx.stroke()}
 ctx.strokeStyle='rgba(90,60,30,.5)';ctx.lineWidth=10;ctx.beginPath();ctx.moveTo(0,300);ctx.lineTo(720,260);ctx.stroke();
 // beam
 const th=aimTh()+sway(s.t);
 ctx.save();ctx.translate(s.rx,RY);ctx.rotate(th);
 const g=ctx.createLinearGradient(0,0,620,0);g.addColorStop(0,'rgba(255,200,120,.22)');g.addColorStop(1,'rgba(255,200,120,0)');
 ctx.fillStyle=g;ctx.fillRect(0,-BW,620,BW*2);ctx.strokeStyle='rgba(255,220,160,.5)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(620,0);ctx.stroke();ctx.restore();
 // saved lines
 for(const o of s.lines){ctx.strokeStyle=o.hot?'rgba(255,170,60,.6)':'rgba(120,170,200,.35)';ctx.lineWidth=o.hot?2:1.2;ctx.beginPath();ctx.moveTo(o.x,o.y);ctx.lineTo(o.x+Math.cos(o.th)*700,o.y+Math.sin(o.th)*700);ctx.stroke()}
 // mapped sources
 s.src.forEach((q,i)=>{if(!q.m)return;ctx.save();ctx.shadowColor='#ff8a2a';ctx.shadowBlur=22;ctx.fillStyle='#ffb347';ctx.beginPath();ctx.arc(q.x,q.y,13,0,TAU);ctx.fill();ctx.restore();ctx.fillStyle='#fff';ctx.font='12px Georgia';ctx.textAlign='center';ctx.fillText('Unit '+(i+1),q.x,q.y-20)});
 for(const q of s.ghosts){ctx.strokeStyle='#e04a3a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(q.x-9,q.y-9);ctx.lineTo(q.x+9,q.y+9);ctx.moveTo(q.x+9,q.y-9);ctx.lineTo(q.x-9,q.y+9);ctx.stroke()}
 // rail
 ctx.fillStyle='#4a3522';ctx.fillRect(30,RY+14,700,10);
 // weights
 for(const w of s.w){
  const y=100+w.p*410,bl=w.p>=1;
  ctx.strokeStyle='#8a6a40';ctx.lineWidth=2;ctx.setLineDash([4,3]);ctx.beginPath();ctx.moveTo(w.x,60);ctx.lineTo(w.x,y-24);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle=bl?'#6b2a1a':'#a08040';ctx.strokeStyle=bl?'#ff6a4a':'#e8c880';ctx.lineWidth=3;
  ctx.beginPath();ctx.ellipse(w.x,y,17,24,0,0,TAU);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(w.x-8,y-8);ctx.lineTo(w.x+8,y+8);ctx.moveTo(w.x+8,y-8);ctx.lineTo(w.x-8,y+8);ctx.stroke();
 }
 // rig + pendulum
 ctx.fillStyle='#c9a24a';ctx.fillRect(s.rx-20,RY-4,40,18);
 const sw=sway(s.t),bx=s.rx+Math.sin(sw*2)*34,by=RY-4-Math.cos(sw*2)*34+8;
 ctx.strokeStyle='#e8d8a8';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(s.rx,RY-4);ctx.lineTo(bx,by);ctx.stroke();
 ctx.fillStyle=s.ring>0?'#fff':'#e8b84a';ctx.beginPath();ctx.arc(bx,by,s.ring>0?9:7,0,TAU);ctx.fill();
 ctx.strokeStyle='#ffdd88';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(s.rx,RY-8);ctx.lineTo(s.rx+Math.cos(th)*36,RY-8+Math.sin(th)*36);ctx.stroke();
 // gauge
 const a=amb(s.t),raw=netAt(s.rx,th)+a,y0=120,h=300,gy=v=>y0+h*(1-(v+.4)/1.8);
 ctx.fillStyle='rgba(255,255,255,.08)';ctx.fillRect(742,y0,36,h);
 ctx.fillStyle='#d9822b';const top=gy(Math.max(-.4,Math.min(1.4,raw)));ctx.fillRect(742,top,36,y0+h-top);
 ctx.strokeStyle='#8fd0ff';ctx.lineWidth=2;ctx.setLineDash([5,3]);ctx.beginPath();ctx.moveTo(732,gy(a));ctx.lineTo(788,gy(a));ctx.stroke();ctx.setLineDash([]);
 ctx.strokeStyle='#e8dcc0';ctx.lineWidth=1;ctx.strokeRect(742,y0,36,h);
 ctx.fillStyle='#e8dcc0';ctx.font='12px Georgia';ctx.textAlign='center';ctx.fillText('Reading',760,y0-8);
 {const hn=raw-a>=HOT;ctx.fillStyle=hn?'#ffb347':'#8a7a60';ctx.font='bold 15px Georgia';ctx.fillText(hn?'HOT!':'cold',760,y0-26);ctx.font='12px Georgia'}ctx.fillStyle='#8fd0ff';ctx.fillText('baseline',760,y0+h+16);
 ctx.fillStyle='#e8dcc0';ctx.fillText(a>.05?'expanding ▲':a<-.05?'contracting ▼':'steady',760,y0+h+32);
 // HUD
 ctx.fillStyle='rgba(20,12,6,.85)';ctx.fillRect(0,0,W,50);ctx.fillStyle='#fff';ctx.textAlign='left';ctx.font='bold 16px Georgia';ctx.fillText(L.title,14,22);
 const mapped=s.src.filter(q=>q.m).length;ctx.font='14px Georgia';ctx.fillText('Heat sources mapped: '+mapped+' / '+L.n,14,42);
 const bl=s.w.filter(w=>w.p>=1).length;ctx.textAlign='right';ctx.fillText(L.wt?'Weights down: '+bl+' / '+L.lose+' (blocked = lost)':'No cuckoo weights in this level',786,22);ctx.fillText(L.pings<99?'Pings left: '+(L.pings-s.id):'Pings: '+s.id,786,42);
 let hint=s.msgT>0?s.msg:'';
 if(!hint&&s.lv===0&&s.status==='play'){const hl=s.lines.filter(o=>o.hot),live=raw-a>=HOT;
  if(!hl.length)hint=live?'HOT! Click now (or press Ping).':'Step 1: Move the mouse around the dark room until the gauge says HOT.';
  else if(hl.every(o=>Math.abs(o.x-s.rx)<50))hint='Step 2: Slide the rig left or right (A/D or buttons), then find HOT again.';
  else hint=live?'HOT! Ping now so the two lines cross.':'Step 3: Aim at the same heat spot again until HOT, then ping.'}
 if(hint){ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(60,56,640,26);ctx.fillStyle='#ffe8b0';ctx.textAlign='center';ctx.font='14px Georgia';ctx.fillText(hint,380,74)}
 if(s.flash>0&&s.status==='play'){ctx.fillStyle='rgba(220,40,40,'+Math.min(.3,s.flash)+')';ctx.fillRect(0,50,W,H-50)}
 if(s.status==='intro'){
  ctx.fillStyle='rgba(10,6,3,.92)';ctx.fillRect(0,0,W,H);ctx.fillStyle='#ffd36b';ctx.textAlign='center';ctx.font='bold 30px Georgia';ctx.fillText('How to play',400,110);
  ctx.fillStyle='#fff';ctx.font='17px Georgia';
  ['Goal: find the hidden heat sources in the dark room.','1. Move the mouse. The sensor beam follows it.','2. Watch the gauge on the right. HOT! means a heat source is on the beam.','3. Click to ping. A line stays on the screen.','4. Slide the rig (A/D or buttons) and ping the same source from a new spot.','5. Where two orange lines cross, the heat source appears!'].forEach((t,i)=>ctx.fillText(t,400,170+i*38));
  ctx.fillStyle='#ffd36b';ctx.font='bold 18px Georgia';ctx.fillText('Tap or press Enter to start',400,440);
 }else if(s.status!=='play'){
  ctx.fillStyle='rgba(10,6,3,.8)';ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff';ctx.textAlign='center';
  ctx.font='bold 34px Georgia';ctx.fillText({lost:'The route is blocked',clear:'Level complete',won:'Every heat source mapped!'}[s.status],400,260);
  ctx.font='16px Georgia';ctx.fillText(s.status==='lost'?s.why:s.status==='clear'?'The next level has more heat sources, faster weights and a bigger temperature swing.':'You finished all 5 levels.',400,300);
  ctx.fillStyle='#ffd36b';ctx.font='bold 18px Georgia';ctx.fillText(s.status==='lost'?'Tap or press Enter to retry':s.status==='clear'?'Tap or press Enter for the next level':'Tap or press Enter to play again',400,350);
 }
}
function advance(){if(s.status==='intro'){seenIntro=true;s.status='play';return}if(s.status==='lost')init(s.lv);else if(s.status==='clear')init(s.lv+1);else if(s.status==='won')init(0)}
function setMute(m){muted=m;document.getElementById('bs').textContent='Sound: '+(m?'off':'on')}
addEventListener('keydown',e=>{
 touched=true;const k=e.key.toLowerCase();
 if(k==='a'||k==='arrowleft'){keys.l=1;e.preventDefault()}
 if(k==='d'||k==='arrowright'){keys.r=1;e.preventDefault()}
 if(k==='r')init(s.lv);if(k==='m')setMute(!muted);
 if(k==='enter'||k===' '){e.preventDefault();if(s.status!=='play')advance();else if(!e.repeat)ping()}
});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k==='a'||k==='arrowleft')keys.l=0;if(k==='d'||k==='arrowright')keys.r=0});
function pt(e){const r=cv.getBoundingClientRect();s.px=(e.clientX-r.left)*W/r.width;s.py=(e.clientY-r.top)*H/r.height}
cv.addEventListener('pointermove',pt);
cv.addEventListener('pointerdown',e=>{touched=true;pt(e);if(s.status!=='play')advance()});
cv.addEventListener('pointerup',e=>{pt(e);if(s.status==='play')ping()});
function hold(id,key){const b=document.getElementById(id);b.addEventListener('pointerdown',e=>{touched=true;keys[key]=1;b.setPointerCapture(e.pointerId)});const up=()=>{keys[key]=0};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up)}
hold('bl','l');hold('br','r');
document.getElementById('bp').addEventListener('click',()=>{touched=true;ping()});
document.getElementById('bs').addEventListener('click',()=>{touched=true;setMute(!muted)});
document.getElementById('rs').addEventListener('click',()=>{touched=true;init(s.lv)});
let prev=performance.now();
function loop(t){const dt=Math.min(.05,(t-prev)/1000);prev=t;step(dt);draw();requestAnimationFrame(loop)}
init(0);requestAnimationFrame(loop);
