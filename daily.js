// Daily piano practice: remember an old line, learn one small thing, play one song. About five minutes.
// Every tune here is traditional or long out of copyright. Notes are written as letter, beats, finger.
// E*2:3 is E for two beats with finger 3. A comma after a letter drops an octave, a quote lifts one. C,+E is both hands.
const DAILY=(()=>{
 const P={C:60,D:62,E:64,F:65,G:67,A:69,B:71},FIN={60:1,62:2,64:3,65:4,67:5};
 const key=t=>P[t[0]]+(t.includes("'")?12:0)-(t.includes(',')?12:0);
 const seq=s=>s.trim().split(/\s+/).map(t=>{const[,n,d,f]=t.match(/^([^*:]+)(?:\*([\d.]+))?(?::(\d))?$/),k=n.split('+').map(key),r=k[k.length-1];
  return[k,+(d||1),k.length==1&&r<60?`Left hand ${n[0]}.`:+f||FIN[r]||'']});
 const sum=x=>(x.beats=x.song.reduce((a,q)=>a+q[1],0),x);
 const CH={C:[60,64,67],F:[65,69,72],G:[67,71,74]},chords=s=>s.split(' ').map(c=>[CH[c],4,`${c} chord: ${{C:'C, E, G',F:'F, A, C',G:'G, B, D'}[c]}.`]);
 const S=(id,t,line,learn,say,drill,song,o={})=>sum({id,t,line,learn,say,lo:60,hi:72,...o,drill:typeof drill=='string'?seq(drill):drill,song:typeof song=='string'?seq(song):song});
 const TW="C:1 C:1 G:4 G:4 A:5 A:5 G*2:4 F:4 F:4 E:3 E:3 D:2 D:2 C*2:1",AC='C C C D E*2 D*2 C E D D C*4',L1='G E E*2 F D D*2';
 return[
 S('buns','Hot Cross Buns',6,'Three notes down','Fingers 3, 2, 1. Let each key come all the way up.','E D C*2 E D C*2 C D E*2 E D C*2','E D C*2 E D C*2 C*.5 C*.5 C*.5 C*.5 D*.5 D*.5 D*.5 D*.5 E D C*2'),
 S('mary','Mary Had a Little Lamb',7,'Same note, same weight','Repeat a note without rushing it. Count one, two, three and hold.','E E E*2 D D D*2 E E E*2 C C C*2','E D C D E E E*2 D D D*2 E G G*2 E D C D E E E E D D E D C*4'),
 S('clair','Au Clair de la Lune',6,'A small skip','Jump over D, from finger 1 to finger 3. Your hand stays still.','C E C E D D C*2 C E D D C*4',AC+' '+AC),
 S('row','Lightly Row',6,'All five fingers','Finger 5 is the weak one. Give it a little more arm.','C D E F G*2 G*2 G F E D C*4',`${L1} C D E F G G G*2 ${L1} C E G G C*4 D D D D D E F*2 E E E E E F G*2 ${L1} C E G G C*4`),
 S('ode','Ode to Joy',15,'Long, then short','Hold the first note a little longer, then let the next one fall quickly.','E*1.5 D*.5 D*2 E*1.5 D*.5 D*2 D*1.5 C*.5 C*2 D*1.5 C*.5 C*2',PIANO[2].seq),
 S('twinkle','Twinkle Twinkle',7,'Open your hand','Thumb stays on C while your hand opens until finger 5 reaches A.','C:1 G:4 A:5 G:4 C:1 G:4 A:5 G:4 F:4 E:3 D:2 C:1',`${TW} G:5 G:5 F:4 F:4 E:3 E:3 D*2:2 G:5 G:5 F:4 F:4 E:3 E:3 D*2:2 ${TW}`),
 S('saints','When the Saints Go Marching In',8,'Start before the beat','Three quick steps lead you in. The long G is where the bar begins.','C E F G*5 C E F G*5','C E F G*5 C E F G*5 C E F G*2 E*2 C*2 E*2 D*5 E E D C*3 C E*2 G G F*4 E*2 F*2 G*2 E*2 C*2 D*2 C*4'),
 S('blues','Twelve Bar Blues',4,'Move the whole shape','Lift the hand, keep its shape, and set it down on the next chord.',chords('C F C G C'),chords('C C C C F F C C G F C C'),{hi:76}),
 S('jingle','Jingle Bells',11,'Jump and land','From E to G, then all the way down to C. Look at C before you jump.','E G C*1.5 D*.5 E*4 E G C*1.5 D*.5 E*4','E E E*2 E E E*2 E G C*1.5 D*.5 E*4 F F F*1.5 F*.5 F E E E*.5 E*.5 E D D E D*2 G*2 E E E*2 E E E*2 E G C*1.5 D*.5 E*4 F F F*1.5 F*.5 F E E E*.5 E*.5 G G F D C*4'),
 S('mary2','Mary Had a Little Lamb, both hands',7,'Two hands land together','One low note as each bar begins. Drop both hands at the same moment.','C,+E*2 C,+E*2 G,+D*2 G,+D*2 C,+E*2 G,+D*2 C,+C*4','C,+E D C D C,+E E E*2 G,+D D D*2 C,+E G G*2 C,+E D C D C,+E E E E G,+D D E D C,+C*4',{lo:48,hi:67}),
 S('largo','Largo, from the New World Symphony',6,'Let it breathe','Slow is harder than fast. Wait for the long notes to finish.','C,+E*1.5 G*.5 G*2 C,+E*1.5 D*.5 C*2 G,+D*4','C,+E*1.5 G*.5 G*2 C,+E*1.5 D*.5 C*2 G,+D E G E G,+D*4 C,+E*1.5 G*.5 G*2 C,+E*1.5 D*.5 C*2 G,+D E D C C,+C*4',{lo:48,hi:67}),
 S('grace','Amazing Grace',9,'Count in three','One, two, three. Lean on the one. Your thumb starts higher up, on G.',"G:1 C'*2:3 E':5 C'*2:3 A:2 G*3:1 C'*3:3","G:1 C'*2:3 E'*.5:5 C'*.5:3 E'*2:5 D':4 C'*2:3 A:2 G*2:1 G:1 C'*2:3 E'*.5:5 C'*.5:3 E'*2:5 D':4 G'*5:5 E':3 G'*2:5 E'*.5:3 C'*.5:1 E'*2:5 D':4 C'*2:3 A:2 G*2:1 G:1 C'*2:3 E'*.5:5 C'*.5:3 E'*2:5 D':4 C'*3:3",{lo:65,hi:79}),
 S('saints2','When the Saints, both hands',8,'Three low notes','C, F and G are all the left hand needs. Find them without looking.','C,*2 F,*2 C,*2 G,*2 C,*2 F,*2 G,*2 C,*2','C E F C,+G*5 C E F C,+G*5 C E F C,+G*2 E*2 C,+C*2 E*2 G,+D*5 E E D C,+C*3 C C,+E*2 G G F,+F*4 E*2 F*2 C,+G*2 E*2 G,+C*2 D*2 C,+C*4',{lo:48,hi:67}),
 S('ode2','Ode to Joy, both hands',15,'End like you mean it','Slow down into the last bar and let the final notes ring.','G,+E*1.5 D*.5 D*2 G,+D*1.5 C*.5 C,+C*2 G,+D*1.5 C*.5 C,+C*4',PIANO[4].seq,{lo:48,hi:67})]})();

// what today holds, from what this person has already played
const DP={
 day:()=>{const d=new Date();return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)},
 blank:()=>({b:[],d:{},last:0,at:null}),
 from:done=>[0,0,0,5,8,9,9][done],
 song(pr,done){const f=DP.from(done),n=DAILY.findIndex((x,i)=>i>=f&&!pr.d[x.id]);if(n>=0)return DAILY[n];
  return DAILY.find(x=>!pr.d[x.id])||[...DAILY].sort((a,b)=>pr.d[a.id].t-pr.d[b.id].t)[0]},
 // the old line that most needs another look: shaky first, then longest ago
 recall(pr,skip,now=DP.day()){const s=x=>{const o=pr.d[x.id];return now-o.t+(o.r?6*(1-o.r[0]/o.r[1]):2)};return DAILY.filter(x=>pr.d[x.id]&&x.id!=skip).sort((a,b)=>s(b)-s(a))[0]||null}};
