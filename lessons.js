// The skills on the tree, and the small moving demo each lesson plays.
const SKILLS=[
 {n:'Piano',c:'#ff9fbe',c3:['#f0c3cf','#e9a9bd','#f5dbe0','#8da35c'],bloom:.72,done:3,do:'piano',steps:['Find middle C','Five finger scale','Ode to Joy','First chords','Both hands together','Play for a friend']},
 {n:'Chess',c:'#8fe3a0',c3:['#5f8a34','#4c7a2c','#79a03e'],bloom:0,done:4,do:'chess',steps:['How the pieces move','Mate in one','Forks and pins','Castle early','The Italian Game','Win a rook endgame']},
 {n:'Drones',c:'#6fd9ee',c3:['#5c9a84','#79b3a0','#4a8672'],bloom:0,done:5,do:'drone',steps:['Hover in a box','Fly a figure eight','Orbit a subject','The slow reveal','Read the wind','One perfect take']},
 {n:'Trails',c:'#c3e86a',c3:['#86a83a','#a3b848','#6c9433'],bloom:0,done:5,do:'trail',steps:['Pack for a day hike','Read a contour map','Pace a long climb','Pick a camp spot','Hike at sunrise','Two nights out']},
 {n:'Reading',c:'#ffc163',c3:['#d99a35','#c97f2a','#e3b64c','#a88a35'],bloom:0,done:3,do:'read',steps:['Ten quiet minutes','Finish one book','Mark what moves you','Explain it to someone','Read the other side','Host a book night']},
 {n:'Stillness',c:'#cdb4ff',c3:['#e6dcf2','#d3c4ea','#f3eef7','#8fa46a'],bloom:.75,done:4,do:'breath',steps:['One slow minute','Follow the breath','Sit through noise','Write what came up','A walk, no phone','A silent morning']},
];
const SPARE=[{c:'#ffd0a6',c3:['#dfa37c','#e8bd98','#8f9d4d']},{c:'#a7f0dc',c3:['#7fae8e','#9cc7a4']},{c:'#ffb3a0',c3:['#cf7f62','#dfa080','#8c9a4a']}];
const ownSteps=n=>['Your first try','Ten tries in',`Learn one ${HOBBIES.some(h=>h.n=='Languages'&&h.l.includes(n))?n:n.split(' ').map(w=>/[A-Z0-9].*[A-Z]/.test(w)?w:w.toLowerCase()).join(' ')} basic well`,'Finish something small','Show a friend','Teach the basics'];

const F={};
{const bg=(x,w,h,a,b)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,w,h)};
 const MV=[['e2','e4'],['e7','e5'],['g1','f3'],['b8','c6'],['f1','c4'],['f8','c5']],SQ=s=>[s.charCodeAt(0)-97,8-+s[1]];
 F.chess=(x,w,h,t)=>{bg(x,w,h,'#1b211a','#2b3626');const s=h*.92/8,ox=w*.06,oy=h*.04,ph=t%11,k=Math.min(6,ph/1.4|0),f=Math.min(1,(ph/1.4-k)*2.2);
  const b=['rnbqkbnr','pppppppp',,,,,'PPPPPPPP','RNBQKBNR'].map?Array.from({length:8},(_,y)=>[...({0:'rnbqkbnr',1:'pppppppp',6:'PPPPPPPP',7:'RNBQKBNR'}[y]||'        ')]):0;
  for(let i=0;i<k&&i<6;i++){const[a,c]=SQ(MV[i][0]),[d,e]=SQ(MV[i][1]);b[e][d]=b[c][a];b[c][a]=' '}
  for(let y=0;y<8;y++)for(let i=0;i<8;i++){x.fillStyle=(i+y)%2?'#5f8050':'#e6e4cf';x.fillRect(ox+i*s,oy+y*s,s,s)}
  const G={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};x.textAlign='center';x.textBaseline='middle';x.font=`${s*.86}px "Apple Symbols","Segoe UI Symbol",serif`;
  const pc=(c,px,py)=>{x.fillStyle=c<'a'?'#fffdf4':'#20241d';x.strokeStyle=c<'a'?'#3a4032':'#20241d';x.lineWidth=2;const g=G[c.toLowerCase()]+'\uFE0E';x.strokeText(g,ox+px*s+s/2,oy+py*s+s*.54);x.fillText(g,ox+px*s+s/2,oy+py*s+s*.54)};
  const mv=k<6?MV[k].map(SQ):0;if(mv){x.fillStyle='#f5d76a99';for(const[a,c]of mv)x.fillRect(ox+a*s,oy+c*s,s,s)}
  for(let y=0;y<8;y++)for(let i=0;i<8;i++)if(b[y][i]!=' '&&!(mv&&mv[0][0]==i&&mv[0][1]==y))pc(b[y][i],i,y);
  if(mv){const e=f*f*(3-2*f);pc(b[mv[0][1]][mv[0][0]],mv[0][0]+(mv[1][0]-mv[0][0])*e,mv[0][1]+(mv[1][1]-mv[0][1])*e)}
  x.textAlign='left';x.textBaseline='alphabetic';const tx=ox+s*8+w*.05;x.fillStyle='#fff';x.font=`700 ${h*.075}px "Hanken Grotesk",sans-serif`;x.fillText('Italian Game',tx,h*.15);x.font=`500 ${h*.065}px "Hanken Grotesk",sans-serif`;
  ['1.  e4   e5','2.  Nf3  Nc6','3.  Bc4  Bc5'].forEach((l,i)=>{x.globalAlpha=k>=i*2?1:.35;x.fillText(l,tx,h*(.3+i*.12))});x.globalAlpha=1};
 F.drone=(x,w,h,t)=>{const roll=Math.sin(t*.5)*.10;x.save();x.translate(w/2,h/2);x.rotate(roll);x.scale(1.15,1.15);x.translate(-w/2,-h/2);bg(x,w,h,'#5c86a8','#f1bd8e');
  const hz=h*.42;x.fillStyle='#fff3cf';x.beginPath();x.arc(w*.68,hz-h*.07,h*.05,0,7);x.fill();
  for(let l=0;l<9;l++){const z=1-((l/9+t*.05)%1);const q=[];q.push([z,l]);const y0=hz+h*.62*(1-z)**2.1;x.fillStyle=`rgb(${150*z+22},${128*z+58},${112*z+52})`;x.globalAlpha=Math.min(1,z<.12?z*8:(1-z)*7);x.beginPath();x.moveTo(-50,h*1.2);
   const id=Math.floor(l/9+t*.05)*9+l;for(let i=-1;i<=26;i++){const a=i/25,nn=Math.sin(a*7+id*2.3+t*.1)+.5*Math.sin(a*17+id*5.1);x.lineTo(a*w,y0-nn*h*.05*(1.4-z))}x.lineTo(w+50,h*1.2);x.fill()}
  x.globalAlpha=1;x.restore();x.strokeStyle='#fff';x.lineWidth=2;const c=h*.07;x.beginPath();for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const X=w/2+a*w*.36,Y=h/2+b*h*.34;x.moveTo(X-a*c,Y);x.lineTo(X,Y);x.lineTo(X,Y-b*c)}x.moveTo(w/2-10,h/2);x.lineTo(w/2+10,h/2);x.moveTo(w/2,h/2-10);x.lineTo(w/2,h/2+10);x.stroke()};
 F.trail=(x,w,h,t)=>{bg(x,w,h,'#e9e3c9','#d6d9b4');const P=[[.3,.42,1],[.72,.6,.85]];for(let r=13;r>0;r--)for(const[a,b,s]of P){x.beginPath();for(let i=0;i<=60;i++){const q=i/60*6.283,R=r*h*.052*s*(1+.18*Math.sin(q*3+a*9+r*.15)+.08*Math.sin(q*5+b*7));const X=a*w+Math.cos(q)*R*1.35,Y=b*h+Math.sin(q)*R;i?x.lineTo(X,Y):x.moveTo(X,Y)}x.strokeStyle=r%4?'#8f7b4a66':'#8f7b4acc';x.lineWidth=r%4?1.2:2.2;x.stroke()}
  const p=u=>[w*(.06+.84*u),h*(.86-.52*u+.10*Math.sin(u*9)+.04*Math.sin(u*23))],e=Math.min(1,(t*.11)%1.2);x.lineCap='round';x.lineWidth=h*.016;x.strokeStyle='#fff';for(const st of['#fffc','#d2452d']){x.strokeStyle=st;x.lineWidth=st=='#fffc'?h*.03:h*.015;x.beginPath();for(let i=0;i<=80*e;i++){const q=p(i/80);i?x.lineTo(...q):x.moveTo(...q)}x.stroke()}
  const q=p(e);x.fillStyle='#fff';x.beginPath();x.arc(...q,h*.034,0,7);x.fill();x.fillStyle='#d2452d';x.beginPath();x.arc(...q,h*.022,0,7);x.fill()};
 F.read=(x,w,h,t)=>{bg(x,w,h,'#3a2a18','#1f160d');const R=[.95,.9,.97,.6,.93,.98,.88,.94,.45];x.fillStyle='#f4ead6';x.beginPath();x.roundRect(w*.09,h*.08,w*.405,h*.9,6);x.roundRect(w*.505,h*.08,w*.405,h*.9,6);x.fill();
  const g=x.createLinearGradient(w*.4,0,w*.6,0);g.addColorStop(0,'#0000');g.addColorStop(.5,'#5a401f77');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(w*.4,h*.08,w*.2,h*.9);
  const cur=t*1.1%18;for(let i=0;i<18;i++){const X=w*(i<9?.125:.545),Y=h*(.17+i%9*.083),W2=w*.33*R[(i*7)%9];if(i<=cur&&i%6==4||i==Math.floor(cur)){x.fillStyle=i%6==4?'#ffcf6acc':'#ffcf6a55';x.fillRect(X-4,Y-h*.022,(i==Math.floor(cur)?cur%1:1)*W2+8,h*.052)}x.fillStyle='#4d3c2799';x.fillRect(X,Y,W2,h*.014)}};
 F.breath=(x,w,h,t)=>{bg(x,w,h,'#1c1833','#4b3a63');const c=t%10,inn=c<4,u=inn?c/4:1-(c-4)/6,e=u*u*(3-2*u),r=h*(.13+.20*e);for(let i=6;i>=0;i--){x.fillStyle=`rgba(205,180,255,${.07+.02*(6-i)})`;x.beginPath();x.arc(w/2,h/2,r*(1+i*.16*e),0,7);x.fill()}
  x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font=`600 ${h*.075}px "Hanken Grotesk",sans-serif`;x.fillText(inn?'Breathe in':'Breathe out',w/2,h/2);x.textBaseline='alphabetic'};
 F.seed=(x,w,h,t)=>{bg(x,w,h,'#5b3d28','#24170f');const n=1+t*1.2%14;for(let i=Math.ceil(n);i>0;i--){x.beginPath();for(let k=0;k<=70;k++){const a=k/70*6.283,r=Math.min(i,n)*h*.034*(1+.05*Math.sin(a*3+i*.2)+.03*Math.sin(a*7));k?x.lineTo(w/2+Math.cos(a)*r*1.1,h/2+Math.sin(a)*r):x.moveTo(w/2+Math.cos(a)*r*1.1,h/2+Math.sin(a)*r)}x.fillStyle=i%2?'#d9ae78':'#b98652';x.fill()}};
}
