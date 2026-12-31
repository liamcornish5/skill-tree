// A soft felt piano in a big room, made in code. Everything the app plays stays in C, so it always sounds like one piece.
const Sound=(()=>{
 let ac,out,wet,dry,on=true,opened=false,gap=0,lastPluck=0;try{on=localStorage.getItem('skilltree-sound')!='off'}catch{}
 const RATE=32000,ROOTS=[36,41,46,51,56,61,66,71,76,81,86],buf=new Map();
 // each string is struck once in a worker, so drawing never waits for it
 const render=`onmessage=e=>{const{RATE,ROOTS}=e.data;for(const m of ROOTS){const f=440*2**((m-69)/12),len=RATE*Math.min(6,2.2+(90-m)*.085)|0,L=new Float32Array(len),R=new Float32Array(len),B=.00012*2**((m-60)/12);
  for(let n=1;n<=14;n++){const fn=n*f*Math.sqrt(1+B*n*n);if(fn>RATE*.42)break;const amp=Math.exp(-(n-1)*(.42+(m-36)*.012))*(n==1?1:.85)*(1-.55*Math.abs(Math.cos(n*Math.PI/8))**6),tau=(3.1-(m-36)*.036)/(1+.42*(n-1));
   for(const[d,l,r]of[[-.09,.64,.36],[.11,.36,.64]]){const w=2*Math.PI*(fn+d*(.5+m/120))/RATE,k=2*Math.cos(w);let a=0,b=Math.sin(-w);const dc=Math.exp(-1/(tau*RATE)),dc2=Math.exp(-1/(tau*.22*RATE));let g=amp*.55,g2=amp*.45;b=-Math.sin(w);
    for(let i=0;i<len;i++){const s=k*a-b;b=a;a=s;if(i==0){a=Math.sin(w);b=0}const v=a*(g+g2);L[i]+=v*l;R[i]+=v*r;g*=dc;g2*=dc2}}}
  let lp=0,mx=0;for(let i=0;i<RATE*.05;i++){lp+=.12*((Math.random()*2-1)-lp);const v=lp*.5*Math.exp(-i/(RATE*.011));L[i]+=v;R[i]+=v}
  const at=RATE*.006,fd=RATE*.35;for(let i=0;i<len;i++){const e=Math.min(1,i/at)*Math.min(1,(len-i)/fd);L[i]*=e;R[i]*=e;mx=Math.max(mx,Math.abs(L[i]),Math.abs(R[i]))}
  for(let i=0;i<len;i++){L[i]*=.8/mx;R[i]*=.8/mx}postMessage({m,L,R},[L.buffer,R.buffer])}}`;
 const pending=[];let W;
 try{W=new Worker(URL.createObjectURL(new Blob([render],{type:'text/javascript'})));W.onmessage=e=>{const{m,L,R}=e.data;ac?store(m,L,R):pending.push([m,L,R])};W.postMessage({RATE,ROOTS})}catch{}
 function store(m,L,R){const b=ac.createBuffer(2,L.length,RATE);b.copyToChannel(L,0);b.copyToChannel(R,1);buf.set(m,b)}
 function start(){if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;ac=new C();
   out=ac.createGain();out.gain.value=.9;const co=ac.createDynamicsCompressor();co.threshold.value=-14;co.ratio.value=4;co.attack.value=.004;out.connect(co).connect(ac.destination);
   dry=ac.createGain();dry.gain.value=.75;dry.connect(out);wet=ac.createGain();wet.gain.value=1;const cv=ac.createConvolver(),n=ac.sampleRate*4.2|0,ir=ac.createBuffer(2,n,ac.sampleRate);
   for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<n;i++){const t=i/n;lp+=(.42*(1-t)**2+.03)*((Math.random()*2-1)-lp);d[i]=lp*(1-t)**3.2*Math.min(1,i/(ac.sampleRate*.03))}}
   cv.buffer=ir;const wg=ac.createGain();wg.gain.value=.9;wet.connect(cv).connect(wg).connect(out);pending.splice(0).forEach(p=>store(...p))}
  if(ac.state!='running')ac.resume();return true}
 // one key. when is seconds from now, v is touch 0 to 1, room is how much echo
 function key(m,v=.5,when=0,room=.6,bright=0){if(!on||!start())return;let r=null;for(const k of buf.keys())if(r==null||Math.abs(k-m)<Math.abs(r-m))r=k;if(r==null)return;
  const t=ac.currentTime+when+.005,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),w=ac.createGain();s.buffer=buf.get(r);s.playbackRate.value=2**((m-r)/12);f.type='lowpass';f.frequency.value=500+v*v*5200+bright*2500+Math.max(0,m-60)*28;g.gain.value=v*.62;w.gain.value=room;
  s.connect(f).connect(g);g.connect(dry);g.connect(w).connect(wet);s.start(t);s.onended=()=>{g.disconnect();w.disconnect()}}
 // a held breath of strings under the big moments
 function swell(ms,len=6,v=.05){if(!on||!start())return;const t=ac.currentTime;for(const m of ms)for(const d of[-4,5]){const o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';o.frequency.value=440*2**((m-69)/12);o.detune.value=d;f.type='lowpass';f.frequency.setValueAtTime(180,t);f.frequency.linearRampToValueAtTime(760,t+len*.45);f.frequency.linearRampToValueAtTime(200,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v/ms.length,t+len*.45);g.gain.linearRampToValueAtTime(0,t+len);o.connect(f).connect(g);g.connect(dry);g.connect(wet);o.start(t);o.stop(t+len+.1);o.onended=()=>g.disconnect()}}
 const roll=(ms,v=.4,step=.09,room=.8,at=0)=>ms.forEach((m,i)=>key(m,v*(.85+.15*Math.sin(i*2.1+1)),at+i*step,room));
 const PEN=[60,62,64,67,69,72,74,76,79,81,84,86,88],CH={C:[36,48,55,64,71,74],A:[45,52,60,64,71],F:[41,48,57,64,67],G:[43,50,59,62,69],E:[40,52,59,67,71]},LIMB=['C','A','F','G','E','A','F','C','G'];
 // the tree growing: four chords climbing, one note at a time, driven by the growth itself
 const SCORE=[36,55,64,67, 41,60,64,69, 45,64,67,72, 43,62,67,74, 48,67,72,76, 79,84];let gi=0,gl=0;
 // several things can happen on one tap. only the biggest one is heard
 const PRI={tap:1,pick:2,drop:2,home:3,limb:4,lesson:5,night:6,grove:6,time:7,plant:8,pollen:8,finish:8,bloom:9,grown:9};let best=null;
 function ev(n,a){if(!opened||!on)return;if(!best)setTimeout(()=>{const b=best;best=null;api[b[0]](b[1])},0);if(!best||PRI[n]>PRI[best[0]])best=[n,a]}
 const api={ev,finish(){roll([48,55,64,72,79],.34,.12,1)},wake(){if(ac&&ac.state!='running')ac.resume()},
  key,get on(){return on},get ready(){return buf.size==ROOTS.length},get state(){return ac?ac.state:'none'},get ac(){return ac},get out(){return out},get opened(){return opened},
  toggle(){on=!on;try{localStorage.setItem('skilltree-sound',on?'on':'off')}catch{}if(ac)out.gain.setTargetAtTime(on?.9:0,ac.currentTime,.08);if(on){start();roll([60,67,72],.3,.1)}return on},
  open(){if(opened)return;opened=true;if(on&&start())api.chord(0)},
  chord(n){if(!api.ready&&n<40)return setTimeout(()=>api.chord(n+1),100);swell([48,55,64],7,.09);roll(CH.C,.46,.16,1);key(79,.24,1.5,1);key(83,.18,2.1,1);key(86,.15,2.8,1)},
  // called every frame with how grown the tree is
  grow(a,live){const i=Math.floor(a*SCORE.length);if(i>gi&&live&&opened){const t=performance.now();if(t-gl>75){gl=t;const m=SCORE[Math.min(i,SCORE.length)-1];key(m,m<50?.5:.26+.16*a,0,1);if(m<50)key(m+12,.24,.04,1)}}gi=i},
  grown(){swell([48,55,60,67],8,.1);roll([36,48,55,64,67,74,79],.5,.13,1);key(88,.2,1.5,1)},
  tap(){const t=performance.now();if(t-lastPluck<60)return;lastPluck=t;gap=(gap+2+(t|0)%3)%8;key(PEN[gap+3],.2,0,.9)},
  pick(n){key(PEN[n%PEN.length],.32,0,.8)},drop(){key(57,.22,0,.8);key(52,.16,.08,.8)},
  limb(k){roll(CH[LIMB[k%9]].slice(1),.32,.1,.9)},lesson(){roll([60,67,74],.24,.12,.9)},home(){roll([48,55,64,72],.28,.12,.9)},
  grove(){swell([41,48,57],7,.07);roll([41,53,60,64,69,76],.36,.17,1)},night(n){n?roll([33,45,52,60,64,71],.36,.18,1):roll([36,48,55,64,72,79],.36,.13,1)},
  time(m){const n=m>30?7:m>15?5:3;for(let i=0;i<n;i++)key(PEN[2+i],.24+.02*i,i*.11,.9)},
  bloom(){swell([48,55,64,72],6,.09);roll([48,55,60,64,67,72,76,79,84],.42,.085,1);key(36,.42,.8,1);key(91,.2,1.1,1)},plant(){key(36,.45,0,1);roll([55,60,64,67],.28,.2,1,.25)},pollen(){for(let i=0;i<9;i++)key(PEN[12-i],.2,i*.19,1)}};
 return api})();
