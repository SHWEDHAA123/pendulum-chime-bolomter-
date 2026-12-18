const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const W=800,H=600,RY=548,RMIN=60,RMAX=700,BW=75,HOT=.35,TAU=Math.PI*2;
const LV=[
 {n:2,wt:0,lose:99,tt:100,amp:0,aA:0,aP:8,pings:20,title:'Level 1: Two-node introduction'},
 {n:4,wt:5,lose:4,tt:110,amp:.1,aA:.25,aP:8,pings:99,title:'Level 2: Multi-node, weights force moves'},
 {n:5,wt:5,lose:4,tt:95,amp:.1,aA:.3,aP:7,pings:99,title:'Level 3: Five hot spots'},
 {n:6,wt:6,lose:4,tt:85,amp:.14,aA:.35,aP:6,pings:99,title:'Level 4: Crowded attic'},
 {n:7,wt:6,lose:4,tt:75,amp:.18,aA:.4,aP:5,pings:99,title:'Level 5: The final chamber'}
];
