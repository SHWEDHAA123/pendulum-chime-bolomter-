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
