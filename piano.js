// The piano branch. Each step: a teacher's video, one short instruction, and notes to play.
// seq rows are [keys, beats, finger or spoken prompt]. 60 is middle C.
const PIANO=(()=>{
 const M=[[64,1,3],[64,1,3],[65,1,4],[67,1,5],[67,1,5],[65,1,4],[64,1,3],[62,1,2],[60,1,1],[60,1,1],[62,1,2],[64,1,3],[64,1.5,3],[62,.5,2],[62,2,2],
  [64,1,3],[64,1,3],[65,1,4],[67,1,5],[67,1,5],[65,1,4],[64,1,3],[62,1,2],[60,1,1],[60,1,1],[62,1,2],[64,1,3],[62,1.5,2],[60,.5,1],[60,2,1]];
 // one left hand note at the start of each bar
 let b=0;const both=M.map(([k,d,f],i)=>{const bass=b%4==0?(b/4%2?55:48):null;b+=d;if(i==M.length-1)return[[48,k],d,f];return[bass?[bass,k]:[k],d,f]}),one=M.map(([k,d,f])=>[[k],d,f]);
 return[
 {v:['xfevwENzgWg','How To Find Middle C','Dylan Laine','4:32'],say:'Look for the pairs of black keys. C is the white key just left of a pair.',lo:48,hi:67,blind:1,
  seq:[[[60],1,'Play middle C, the C on the right.'],[[48],1,'Now the lower C.'],[[60],1,'Back to middle C.'],[[62],1,'D, one white key up.'],[[64],1,'E, one more.'],[[60],1,'Home to middle C.']]},
 {v:['U4mU0uu-0Aw','Good Hand Placement Is A GAME CHANGER For Beginners','Piano From Scratch','15:25'],say:'Right thumb on middle C, one finger per key. The numbers are your fingers, thumb is 1.',lo:60,hi:76,
  seq:[60,62,64,65,67,65,64,62,60].map((k,i)=>[[k],i==8?2:1,[1,2,3,4,5,4,3,2,1][i]])},
 {v:['r2gFnDg-W40','Ode to Joy Piano Tutorial Part 1','Merriam School of Music','4:14'],say:'The same five fingers now play Beethoven.',lo:60,hi:76,seq:one},
 {v:['MLkFwlh7Zeo','Piano Chords: The Basics','PianoPig','5:26'],say:'Skip a key between each finger. Same shape, three places: C, F and G.',lo:60,hi:76,
  seq:[[[60,64,67],2,'C chord: C, E, G.'],[[65,69,72],2,'F chord: F, A, C.'],[[67,71,74],2,'G chord: G, B, D.'],[[60,64,67],4,'Home to C.']]},
 {v:['VXD0p_g_UTg','Play with 2 Hands on Piano','Learn Piano with Jazer Lee','9:49'],say:'Try the drills, then add one low note as each bar begins. It only ever swaps between C and G.',lo:48,hi:67,seq:both},
 {v:['gJHpuqmQ9SI','Nervous Before Your Piano Performance? Watch This','Learn Piano with Jazer Lee','3:32'],say:'The lights are off. Play Ode to Joy from memory, then play it for someone.',lo:48,hi:67,blind:1,dark:1,seq:both}]})();
// the quick check: one short round per step, no lights and no names. one slip is fine, a second ends it
const CHECK=(()=>{const E=[64,64,65,67,67,65,64,62],r=(ask,lo,hi,seq)=>({ask,lo,hi,blind:1,dark:1,slips:1,seq:seq.map(q=>Array.isArray(q[0])?q:[q,1,''])});
 return[r('',48,67,[[[60],1,'Play middle C, the C on the right.'],[[62],1,'Now D.'],[[48],1,'Now the lower C.'],[[64],1,'Now E, near middle C.']]),
 r('Play the scale from C up to G, then back down.',60,76,[60,62,64,65,67,65,64,62,60].map(k=>[k])),
 r('Play the first eight notes of Ode to Joy. Start on E.',60,67,E.map(k=>[k])),
 r('',60,76,[[[60,64,67],1,'Play a C chord. Start on the first C.'],[[65,69,72],1,'Now an F chord. Start on F.'],[[67,71,74],1,'Now a G chord. Start on G.']]),
 r('Ode to Joy again, first eight notes, both hands. Low C under the first note, low G under the fifth.',48,67,E.map((k,i)=>i%4?[k]:[i?55:48,k]))]})();
const NAMES=['C','C sharp','D','E flat','E','F','F sharp','G','A flat','A','B flat','B'],nameOf=m=>NAMES[m%12],isBlack=m=>[1,3,6,8,10].includes(m%12);
const PCKEYS={z:48,x:50,c:52,v:53,b:55,n:57,m:59,a:60,w:61,s:62,e:63,d:64,f:65,t:66,g:67,y:68,h:69,u:70,j:71,k:72,o:73,l:74,p:75,';':76,"'":77,']':78,'\\':79};
function makeLesson(cv,step,color,{msg,done,fail}){
 const x=cv.getContext('2d'),whites=[];for(let m=step.lo;m<=step.hi;m++)if(!isBlack(m))whites.push(m);
 let at=0;const seq=step.seq.map(([k,d,f])=>{const r={k,d,f,b:at};at+=d;return r}),total=at,down=new Map(),lit=new Map(),pts=new Map();
 let slips=0,i=0,hit=new Set(),missed=new Set(),pos=-.6,demo=false,di=0,over=false,shown=new Set(),W=0,H=0,dpr=1,kw=0,top=0;
 const fit=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w)return;dpr=Math.min(2,devicePixelRatio||1);if(W!=w||H!=h||cv.width!=Math.round(w*dpr)){W=w;H=h;cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);kw=W/whites.length;top=H-Math.min(H*.5,kw*4.4)}};
 const wx=m=>whites.indexOf(m)*kw,kx=m=>isBlack(m)?[whites.indexOf(m-1)*kw+kw*.71,kw*.58]:[wx(m),kw];
 const ask=pre=>{const g=seq[i];if(!g)return;const p=step.slips!=null?step.ask||g.f:typeof g.f=='string'?g.f:step.dark?`Note ${i+1} of ${seq.length}`:g.k.length>1?`Left hand ${nameOf(g.k[0])}, right hand ${nameOf(g.k[1])}`:`${nameOf(g.k[0])}, finger ${g.f}`;msg((pre?pre+' ':'')+p)};
 function press(m){if(m<step.lo||m>step.hi)return;Sound.key(m,.6,0,.22,1);down.set(m,1);if(demo||over)return;const g=seq[i];
  if(g.k.includes(m)){hit.add(m);lit.set(m,1);if(g.k.every(k=>hit.has(k))){i++;hit.clear();if(i==seq.length){over=true;const c=seq.length-missed.size;setTimeout(()=>{Sound.ev('finish')},650);done(c,seq.length);return}ask()}else ask()}
  else if(step.slips!=null){lit.set(m,-1);if(++slips>step.slips){over=true;fail()}else ask('Not that one. One more slip ends the check.')}
  else{lit.set(m,-1);missed.add(i);shown.add(m);const w=g.k.filter(k=>!hit.has(k));ask(step.dark?`That was ${nameOf(m)}, the next one is ${nameOf(w[0])}.`:`That was ${nameOf(m)}.`)}}
 const find=e=>{const r=cv.getBoundingClientRect(),px=(e.clientX-r.left)*W/r.width,py=(e.clientY-r.top)*H/r.height;if(py<top)return null;if(py<top+(H-top)*.6)for(let m=step.lo;m<=step.hi;m++)if(isBlack(m)){const[a,w]=kx(m);if(px>=a&&px<=a+w)return m}return whites[Math.max(0,Math.min(whites.length-1,px/kw|0))]};
 cv.onpointerdown=e=>{e.preventDefault();const m=find(e);if(m==null)return;try{cv.setPointerCapture(e.pointerId)}catch{}pts.set(e.pointerId,m);press(m)};
 cv.onpointerup=cv.onpointercancel=e=>{const m=pts.get(e.pointerId);pts.delete(e.pointerId);if(m!=null&&![...pts.values()].includes(m))down.delete(m)};
 const restart=()=>{i=0;hit.clear();missed.clear();demo=over=false;pos=-.6;down.clear();shown.clear();ask()};
 function draw(dt,still){fit();if(!W)return;
  if(demo){pos+=dt/.52;while(di<seq.length&&seq[di].b<=pos){const g=seq[di++];g.k.forEach((k,n)=>{Sound.key(k,n&&g.k.length==3?.42:.5,0,.3,1);lit.set(k,1)});down.clear();g.k.forEach(k=>down.set(k,1))}if(pos>total+.6){restart()}}
  else{const t=over?total+1:seq[i].b;pos=still?t:pos+(t-pos)*(1-Math.exp(-dt*9))}
  for(const[k,v]of lit){const n=v>0?v-dt*2.6:v+dt*2;Math.sign(n)==Math.sign(v)?lit.set(k,n):lit.delete(k)}
  x.setTransform(dpr,0,0,dpr,0,0);const bg=x.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#17111a');bg.addColorStop(1,'#33202c');x.fillStyle=bg;x.fillRect(0,0,W,H);
  const want=!demo&&!over&&!step.blind?seq[i].k.filter(k=>!hit.has(k)):[],ppb=Math.max(26,top/4.6);
  if(!step.dark&&!(step.blind&&!demo)){x.save();x.beginPath();x.rect(0,0,W,top);x.clip();for(let n=0;n<seq.length;n++){const g=seq[n],y=top-(g.b-pos)*ppb,h=g.d*ppb-5;if(y<0||y-h>top||(!demo&&n<i))continue;for(const k of g.k){if(!demo&&n==i&&hit.has(k))continue;const[a,w]=kx(k),left=k<60;x.fillStyle=left?'#a9d8ff':n==i||demo?color:color+'b0';x.beginPath();x.roundRect(a+w*.14,y-h,w*.72,h,Math.min(8,w*.2));x.fill();
    if(typeof g.f=='number'&&!left&&h>16){x.fillStyle='#3a1626';x.font='700 14px "Hanken Grotesk",sans-serif';x.textAlign='center';x.fillText(g.f,a+w/2,y-7)}}}x.restore()}
  else{x.fillStyle='#fff';x.textAlign='center';x.font=`700 ${Math.min(26,W*.06)}px "Hanken Grotesk",sans-serif`;x.fillText(over?(i<seq.length?'':'Beautiful'):step.dark?`${i} of ${seq.length}`:`${i} of ${seq.length} found`,W/2,top*.56)}
  const keyc=(m,base,on,bad)=>bad?'#8f7f86':on?(m<60&&step.lo<60?'#a9d8ff':color):base;
  for(const m of whites){const X=wx(m),d=down.has(m)||(lit.get(m)||0)>.4,w=want.includes(m),l=lit.get(m)||0;x.fillStyle=keyc(m,w?(m<60&&step.lo<60?'#dcefff':'#ffe3ec'):'#f7f4ef',d||l>0,l<0);x.beginPath();x.roundRect(X+1,top,kw-2,H-top-(d?1:5),[0,0,6,6]);x.fill();
   if(w){x.fillStyle=m<60&&step.lo<60?'#4a9fdc':color;x.beginPath();x.arc(X+kw/2,H-(H-top)*.32,kw*.2,0,7);x.fill()}
   if(!step.blind||shown.has(m)||demo){x.fillStyle='#4a3a42';x.font='600 14px "Hanken Grotesk",sans-serif';x.textAlign='center';x.fillText(nameOf(m),X+kw/2,H-13)}}
  for(let m=step.lo;m<=step.hi;m++)if(isBlack(m)){const[a,w]=kx(m),l=lit.get(m)||0;x.fillStyle=keyc(m,'#15101a',down.has(m)||l>0,l<0);x.beginPath();x.roundRect(a,top,w,(H-top)*.6,[0,0,5,5]);x.fill()}}
 ask();
 return{draw,restart,press,release:m=>down.delete(m),listen(){restart();demo=true;di=0;pos=-1;msg('Listen first.')},get i(){return i},get demo(){return demo},seq,stop(){cv.onpointerdown=cv.onpointerup=cv.onpointercancel=null}}}
