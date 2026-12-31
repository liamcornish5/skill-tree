{
(async()=>{
const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const phone=()=>innerWidth<=760,low=Math.min(screen.width,screen.height)<800&&navigator.maxTouchPoints>0;
const lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const esc=s=>s.replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);

const rd=new T.WebGLRenderer({canvas:$('gl'),antialias:false,powerPreference:'high-performance'});
rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;rd.shadowMap.autoUpdate=false;rd.toneMapping=T.NoToneMapping;rd.autoClear=true;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.08,400);sc.fog=new T.FogExp2(0xffffff,.011);

// ---------- full screen passes
const qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qm=new T.Mesh(new T.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);
const pass=(f,u)=>new T.ShaderMaterial({vertexShader:QUAD,fragmentShader:f,uniforms:Object.fromEntries(Object.entries(u).map(([k,v])=>[k,{value:v}])),depthTest:false,depthWrite:false});
const run=(m,to)=>{qm.material=m;rd.setRenderTarget(to);rd.render(qs,qc)};
const rt=(w,h,o={})=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false,...o});
const v2=()=>new T.Vector2();

// scanned materials from Poly Haven (CC0)
const S={blades:BLADES},files={bc:['bark-color',1],bn:['bark-normal'],bd:['bark-data'],gc:['grass-color',1],gn:['grass-normal'],fc:['forest-color',1],fn:['forest-normal'],bl:['blades',1],sk:['sky'],lc:['leaf-color',1],lm:['leaf-mask']};let got=0;const all=Object.keys(files).length,tick=()=>{$('load').textContent=`Planting the tree, ${Math.round(++got/all*100)}%`};
await Promise.all([...Object.entries(files).map(async([k,[f,rgb]])=>{const t=S[k]=await new T.TextureLoader().loadAsync(`scans/${f}.jpg`);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=rgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=8;
 if(k=='sk'){t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.wrapT=T.ClampToEdgeWrapping}t.needsUpdate=true;tick()})]).catch(e=>{$('load').textContent='The tree could not load. Refresh to try again.';throw e});

// bark, packed once on the graphics chip
const bs=low?512:1024,rep={wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:8};
const b1=rt(bs,bs*2,rep),b2=rt(bs,bs*2,{...rep,type:T.UnsignedByteType});run(pass(BARK,{c:S.bc,d:S.bd}),b1);run(pass(BARKN,{t:S.bn,d:S.bd}),b2);

// ---------- the world
const tree=buildTree(low),tint=[...SKILLS,...SPARE].map(s=>({c:s.c3,bloom:s.bloom??.25}));tint[CROWN]={c:['#6f8f36','#87a443','#5b7f2e'],bloom:0};
// leaf shape per branch: 0 oak, 1 maple, 2 round
[2,0,2,0,1,2,1,2,1].forEach((v,i)=>tint[i].tile=v);tint[CROWN].tile=0;tint[4].keep=.65;
const tex=leafTex(S),fol=foliage(tree.leaves,tree.limbs,tint,tex.means);
[...SKILLS,...SPARE].forEach((s,i)=>U.uLimbC.value[i].set(s.c));U.uLimbC.value[CROWN].set('#7fe6c4');
function makeTree(grow,frac=1,shadow){const g=new T.Group();
 const bark=new T.Mesh(tree.bark,patch(new T.MeshStandardMaterial({map:b1.texture,normalMap:b2.texture,normalScale:v2().set(1.5,1.5),roughness:.93,metalness:0}),'bark',grow));
 const lf=new T.InstancedMesh(fol.geo,patch(new T.MeshPhysicalMaterial({map:tex,alphaTest:.42,side:T.DoubleSide,roughness:.58,specularIntensity:.45,envMapIntensity:1.25}),'leaf',grow),fol.n);
 lf.instanceMatrix=fol.mat;lf.instanceColor=fol.col;lf.count=fol.n*frac|0;bark.frustumCulled=lf.frustumCulled=false;
 if(shadow){bark.castShadow=bark.receiveShadow=lf.castShadow=lf.receiveShadow=true;
  bark.customDepthMaterial=patch(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),'bark',grow,1);
  lf.customDepthMaterial=patch(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tex,alphaTest:.42,side:T.DoubleSide}),'leaf',grow,1)}
 g.add(bark,lf);sc.add(g);return g}
const grow={value:new Array(LIMBS).fill(0)},me=makeTree(grow,1,true);
const gd=[...ground(low,S),...clumps(low,S.blades,S.bl)];gd.forEach(m=>sc.add(m));

// Three neighbours. Shapes of a life, not made up people.
const NB=[{t:'The specialist',x:-13.5,z:-6,r:1.1,g:[1.1,.1,.12,.1,0,.1,0,0,0,.8]},{t:'The beginner',x:12.5,z:-3,r:2.4,s:.5,g:[.5,0,.55,0,.5,0,0,0,0,.7]},{t:'The wanderer',x:3.5,z:-19,r:4,s:1.05,g:[.8,.85,.75,.8,.85,.8,.7,.75,.7,1.1]}];
NB.forEach(n=>{n.u={value:n.g.slice()};n.o=makeTree(n.u,low?.35:.6);n.o.position.set(n.x,hill(n.x,n.z)+.1,n.z);n.o.rotation.y=n.r;n.o.scale.setScalar(n.s||.9);n.o.visible=false});

const sunDay=V(-.329,.182,-.927).normalize(),sunNt=V(-.34,.40,-.85).normalize(),sunD=V();
const skyM=new T.ShaderMaterial({vertexShader:SKYV,fragmentShader:SKYF,side:T.BackSide,depthWrite:false,uniforms:{uSunD:{value:sunD},uNight:U.uNight,uTime:U.uTime,uSky:{value:S.sk}}});
const sky=new T.Mesh(new T.SphereGeometry(1,48,32),skyM);sky.frustumCulled=false;sky.renderOrder=5;sc.add(sky);
// the sky itself lights the scene
const pm=new T.PMREMGenerator(rd),es=new T.Scene();let env,envN=-1;function relight(){es.add(sky);const o=env;env=pm.fromScene(es,.02,.1,10);sc.add(sky);sc.environment=env.texture;o?.dispose();envN=U.uNight.value}
const sun=new T.DirectionalLight(0xffffff,1);sun.castShadow=true;sun.shadow.mapSize.setScalar(low?1024:2048);Object.assign(sun.shadow.camera,{left:-12,right:12,top:13,bottom:-9,near:1,far:70});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.radius=2.5;
const hemi=new T.HemisphereLight(0xffffff,0x444433,1),fill=new T.DirectionalLight(0xffffff,1);fill.position.set(5,4,9);sc.add(sun,sun.target,hemi,fill);

// blossoms mark finished steps, one bud marks the next
const petal=(c,o)=>{const m=new T.MeshPhysicalMaterial({color:new T.Color(c).lerp(new T.Color('#fff'),.2),emissive:c,emissiveIntensity:.1,roughness:.5,vertexColors:true,side:T.DoubleSide,sheen:.6,sheenRoughness:.5});return m};
const FO=flowerGeo(true),FB=flowerGeo(false),core=new T.IcosahedronGeometry(.085,3);
const stepB=i=>.8*stepT(i),gFor=d=>d>=6?1.12:stepB(d)+.115;
const live=[];let main=null,mine=false,seeds=[],szV=1;
const slot=k=>k<6?{c:SKILLS[k].c}:{c:SPARE[k-6].c},known={Hiking:3,Backpacking:3,Meditation:5};
const dayKey=()=>new Date().toDateString(),todayMin=s=>s.day?.[0]==dayKey()?s.day[1]:0;
const save=()=>{if(mine)try{localStorage.setItem('skilltree1',JSON.stringify({s:live.map(({n,k,done,min,how,day,pr})=>({n,k,done,min,how,day,pr})),m:main.n,seeds}))}catch{}};
// one bright label with its next step, the rest stay quiet
function label(){for(const s of live){const m=s==main;s.el.className='tag off'+(m?'':' rest');if(m)s.el.dataset.glass='';else delete s.el.dataset.glass;s.el.innerHTML=`<i></i><span>${esc(s.n)}</span>${m&&s.done<6?`<small>Next: ${esc(s.steps[s.done])}</small>`:''}`}
 {const p=live.some(s=>s.do=='piano');$('what').textContent=(mine?'Your tree. ':'Sample tree. ')+(p?'Only Piano has real lessons.':'Steps are samples.')};$('plant').textContent='Plant a branch';todayBtn();save()}
const player=()=>live.find(s=>s.do=='piano'),practiced=s=>s.pr.last==DP.day();
function todayBtn(){const s=player(),b=$('today');b.hidden=!s||practiced(s);if(!b.hidden)b.innerHTML=`<b>${s.pr.at?.[0]==DP.day()?'Finish today':'Today'}: ${esc(DP.song(s.pr,s.done).t)}</b><small>About 5 minutes of piano</small>`}
const size0=()=>mine?.5+.5*ss(0,6,Math.max(0,...live.map(s=>s.done+s.min/120))):1; // depth makes it tall, breadth makes it full
function newSkill(o,k){const i=SKILLS.findIndex(s=>s.n==o.n),j=i>=0?i:known[o.n]??-1,b=j>=0?SKILLS[j]:null;return{n:o.n,...slot(k),done:o.done||0,min:o.min||0,how:o.how||{},day:o.day,pr:o.pr,do:b?b.do:'seed',steps:b?b.steps:ownSteps(o.n)}}
// swap the sample for a tree made from someone's answers
function build(list,m,extra){for(const s of live){s.fl.forEach(g=>me.remove(g));if(s.im)me.remove(s.im);s.el.remove()}live.length=0;mine=true;const used=new Set(),put=[];
 list.forEach(o=>{if(o.k==null){const i=SKILLS.findIndex(s=>s.n==o.n),j=i>=0?i:known[o.n]??-1;if(j>=0&&!used.has(j))o.k=j}if(o.k!=null)used.add(o.k)});
 list.forEach(o=>{if(o.k==null){o.k=[0,5,4,7,1,2,3,6,8].find(k=>!used.has(k));used.add(o.k)}addSkill(newSkill(o,o.k),o.k)});
 main=live.find(s=>s.n==m)||live[0];seeds=extra||[];label();dirty=true}
// every finished practice leaves a small flower on the limb, for good
const DAYS=120,_o=new T.Object3D();
// pick a spot on the grown limb, away from the other flowers, and a camera angle that can really see it
function daySpot(s,top,d){const L=tree.limbs[s.k],b=s.pr.b,n=b.length,mid=at(L.p,(top+.2)/2),near=[],q=V(),g=tree.bark.attributes,G=k=>{const o=live.find(o=>o.k==k);return o?o.g:k==CROWN?1.12:0};
 for(const l of tree.leaves)if(l.p.distanceToSquared(mid)<16&&l.b<=G(l.limb))near.push(l.p.x,l.p.y,l.p.z,.09);
 for(let i=0;i<g.position.count;i+=2){q.fromBufferAttribute(g.position,i);if(q.distanceToSquared(mid)<16&&g.aB.getX(i)<=G(g.aB.getY(i)))near.push(q.x,q.y,q.z,.035)}
 let best=null;b.push(0);for(let t=.2;t<=top+.001;t+=.02){if([0,1,2,3,4,5].some(i=>Math.abs(t-stepT(i))<.034))continue;b[n]=t;const p=dayAt(s,n)[0],gap=Math.min(.12,...b.slice(0,n).map(x=>Math.abs(x-t)));
  for(const dy of[.3,0,.6,-.35,.95])for(const pt of[.2,.5]){const y=yawFor(s)+dy,v=V(Math.sin(y)*Math.cos(pt),Math.sin(pt),Math.cos(y)*Math.cos(pt));let hit=0;
   for(let i=0;i<near.length;i+=4){const x=near[i]-p.x,yy=near[i+1]-p.y,z=near[i+2]-p.z,a=x*v.x+yy*v.y+z*v.z;if(a<.16||a>d)continue;if(x*x+yy*yy+z*z-a*a<near[i+3])hit++}
   const c=hit+(.12-gap)*60+Math.abs(dy-.3)*.6+pt;if(!best||c<best.c)best={c,hit,t,y,p:pt}}}
 b.pop();return best}
// a practice reaches the limb a little further out, on top of its minutes
const REACH=.012,PROVES={buns:1,row:2,ode:3,blues:4,ode2:5};
function dayAt(s,i){const t=s.pr.b[i],L=tree.limbs[s.k],p=at(L.p,t),y=Math.PI/2-L.az+.3,d=V(Math.sin(y),0,Math.cos(y)).multiplyScalar(.35+.65*(i*.382%1)).add(V(0,.95-.75*(i*.382%1),0)).normalize();return[p.addScaledVector(d,L.rad(t)*1.05+.03),d]}
function dayFlowers(s,dt){const b=s.pr.b,o=Math.max(0,b.length-DAYS);s.im.count=b.length-o;for(let i=o;i<b.length;i++){s.bo[i]=lerp(s.bo[i]??0,1,still?1:1-Math.exp(-dt*1.6));const[p,d]=dayAt(s,i);_o.position.copy(p);_o.quaternion.setFromUnitVectors(V(0,1,0),d);_o.rotateY(i*2.4);_o.scale.setScalar(.17*s.bo[i]*ss(.8*b[i],.8*b[i]+.06,grow.value[s.k])+1e-5);_o.updateMatrix();s.im.setMatrixAt(i-o,_o.matrix)}s.im.instanceMatrix.needsUpdate=true}
function addSkill(s,k){s.k=k;s.min=s.min||0;s.hits=0;s.pr=Object.assign(DP.blank(),s.pr);s.g=Math.min(1.12,gFor(s.done)+s.min*.0011+s.pr.b.length*REACH);s.gv=mine?0:s.g;const L=tree.limbs[k];s.pts=s.steps.map((_,i)=>stepAt(L,i));
 const m=petal(s.c);s.mat=m;s.fl=s.pts.map((p,i)=>{const g=new T.Group();g.position.copy(p);g.rotation.set(.35*Math.sin(i*4+k),i*2.1+k,.35*Math.cos(i*3+k));const a=new T.Mesh(FO,m),b=new T.Mesh(FB,m),c=new T.Mesh(core,new T.MeshStandardMaterial({color:'#ffd873',emissive:'#ffb640',emissiveIntensity:.5,roughness:.6}));c.position.y=.05;g.add(a,b,c);g.a=a;g.b=b;g.c=c;g.o=i<s.done?1:0;me.add(g);return g});
 if(s.do=='piano'){s.im=new T.InstancedMesh(FO,m,DAYS);s.im.count=0;s.im.frustumCulled=false;s.bo=s.pr.b.map(()=>1);me.add(s.im)}
 const el=document.createElement('button');el.className='tag off';el.dataset.glass='';el.style.setProperty('--c',s.c);el.onclick=()=>openLimb(s);$('tags').append(el);s.el=el;live.push(s)}
SKILLS.forEach(addSkill);main=live[0];label();
NB.forEach(n=>{const e=document.createElement('div');e.className='tag off';e.dataset.glass='';e.textContent=n.t;$('tags').append(e);n.el=e});

// drifting light: fireflies, plus one reusable stream for pollen and growth
const dots=(n,vs,u,size)=>{const g=new T.BufferGeometry(),p=new Float32Array(n*3),R=rng(n);for(let i=0;i<n*3;i++)p[i]=R();g.setAttribute('position',new T.BufferAttribute(p,3));
 const m=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uTime:U.uTime,uNight:U.uNight,px:{value:1},...u},vertexShader:`uniform float uTime,uNight,px;varying float a;varying vec3 vc;${vs}`,fragmentShader:`varying float a;varying vec3 vc;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vc*(smoothstep(1.,0.,d)*.5+smoothstep(.35,0.,d)*2.),a);}`}));m.frustumCulled=false;m.renderOrder=9;sc.add(m);return m};
const fly=dots(low?90:190,`void main(){vec3 q=position;float t=uTime*.12+q.x*40.;vec3 p=vec3((q.x-.5)*24.+sin(t*2.1+q.y*9.)*1.2,.1+q.y*q.y*8.+sin(t*1.7+q.z*20.)*.6,(q.z-.5)*22.+cos(t*1.3+q.x*30.)*1.2);
 vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(px*.075/-m.z,40.);a=(.25+.75*uNight)*pow(.5+.5*sin(uTime*1.4+q.y*60.),2.);vc=mix(vec3(1.6,1.1,.5),mix(vec3(.5,2.2,1.7),vec3(1.8,1.6,.6),step(.6,q.x)),uNight);}`,{});
const P={A:{value:V()},B:{value:V()},k:{value:2},c:{value:new T.Color()},sp:{value:1}};
const stream=dots(260,`uniform vec3 A,B,c;uniform float k,sp;void main(){vec3 q=position;float t=clamp(k*1.7-q.x*.7,0.,1.);float e=t*t*(3.-2.*t);vec3 p=mix(A+(q.yzx-.5)*sp,B+(q.zxy-.5)*sp*.12,e);p.y+=sin(e*3.1416)*sp*(.45+q.y*.5);p.x+=sin(t*9.+q.z*20.)*.08*sp;
 vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(px*(.03+.05*q.z)*min(1.,.35+sp*.25)/-m.z,60.);a=step(.001,t)*(1.-smoothstep(.9,1.,t))*smoothstep(0.,.12,t);vc=c*1.6+.3;}`,P);
function pour(a,b,c,sp){P.A.value.copy(a);P.B.value.copy(b);P.c.value.set(c);P.sp.value=sp;P.k.value=0}

// ---------- camera
const home=()=>({f:V(0,phone()?5.7:5.5,0),d:phone()?39:24.5,y:.06,p:.035,dof:.12});
const want={...home(),sx:0,sy:0},now={...home(),d:34,y:-.35,p:.12,dof:.1,sx:0,sy:0,f:V(0,4,0),zs:.42};let mode='tree',cur=null,li=0,age=1,ageV=still?1:.04,intro=!still,nightT=0,idle=0,dirty=true;
const world=p=>me.localToWorld(p.clone()),grown=p=>p.clone();
const toToday=()=>{intro=false;age=1;$('age').value=1000};
function setView(o){Object.assign(want,o);const t=6.2832;want.y=now.y+((((want.y-now.y)%t)+t*1.5)%t-t/2);idle=0}
function shift(){document.body.classList.toggle('deep',mode!='tree');const p=$('panel');if(p.hidden){want.sx=want.sy=0;return}if(phone()){want.sx=0;want.sy=.25}else{want.sx=(p.offsetWidth+20)/innerWidth/2;want.sy=0}}
const yawFor=s=>Math.PI/2-tree.limbs[s.k].az;
function goTree(){hush();if(cur)cur.undo=null;Sound.ev('home');mode='tree';cur=null;panel('');nav();NB.forEach(n=>n.o.visible&&(n.hide=1));setView(home());shift()}
const nav=()=>$('grove').textContent=mode=='tree'?'Grove':'My Skill Tree';
function openLimb(s){hush();Sound.ev('limb',s.k);mode='limb';cur=s;nav();NB.forEach(n=>n.o.visible&&(n.hide=1));const L=tree.limbs[s.k],m=grown(at(L.p,.5*Math.min(1,s.g)+.08));m.y+=.35;toToday();
 const left=s.steps.length-s.done;
 panel(`<div class="bar"><button data-a="back">Back to tree</button></div><h2>${esc(s.n)}</h2>${s!=main&&s.hits>2?`<div class="ask"><b>${esc(s.n)} keeps pulling you back.</b>Want to go deep? It would take the light from ${esc(main.n)}, which rests and keeps every bloom.<div class="row"><button data-a="main">Go deep</button><button data-a="notyet">Not yet</button></div></div>`:''}<p>${s==main?'Your main branch. ':'Resting. '}${left?`${s.done} of 6 steps in bloom. Next up: ${esc(s.steps[s.done])}.`:'All six steps in bloom. Teach someone.'}</p>${s.do!='piano'?'':practiced(s)?`<div class="ask"><b>Today is done.</b>Next time: ${esc(DP.song(s.pr,s.done).t)}.<div class="row"><button data-a="daily">Play today again</button></div></div>`:`<button class="go two" data-a="daily"><b>${s.pr.at?.[0]==DP.day()?'Finish today':"Today's practice"}</b><small>${esc(DP.song(s.pr,s.done).t)}, about 5 minutes</small></button>`}${left?'<button class="know" data-a="know">I already know this</button>':''}${s.undo?'<button class="quiet" data-a="undo">Undo that</button>':''}
 <h3>Time today${todayMin(s)?`: ${todayMin(s)} minute${todayMin(s)>1?'s':''}`:''}${s.min>todayMin(s)?`, ${s.min} in all`:''}</h3><div class="row">${[15,30,60].map(m=>`<button data-a="log" data-m="${m}">${m} min</button>`).join('')}</div>
 <h3>Steps</h3>${s.steps.map((t,i)=>i>s.done&&!s.all?'':`<button class="step ${i<s.done?'':i==s.done?'next':'later'}" style="--c:${s.c}" data-a="step" data-i="${i}"><i></i><span>${esc(t)}</span><small>${i<s.done?s.how?.[i]||'Bloomed':i==s.done?'Next':''}</small></button>`).join('')}${left>1&&!s.all?'<button class="quiet" data-a="path">Show the whole path</button>':''}${s!=main&&s.hits<3?'<button class="quiet" data-a="main">Make this my main branch</button>':''}`);
 setView({f:m,d:phone()?9.5:7.6,y:yawFor(s)+.42,p:-.02,dof:.32});shift()}
const knowBtn=(s,i)=>i>=s.done?'<button data-a="know">I already know this</button>':'';
// two ways to skip ahead: play a quick check, or just say so
function openKnow(s){hush();mode='limb';cur=s;nav();const quick=s.do=='piano'&&s.done<5;
 panel(`<div class="bar"><button data-a="limb">Back to ${esc(s.n)}</button></div><h2>Show what you know</h2>${quick?`<p>Play short rounds with no lights and no hints. Every step you pass blooms right away.</p><button class="go" data-a="check">Play a quick check</button><h3>Or take my word for it</h3><p class="tight">Tap the furthest step you can already do.</p>`:`<p>Tap the furthest step you can already do. Everything up to it blooms.</p>`}
 ${s.steps.map((t,i)=>i<s.done?'':`<button class="step" style="--c:${s.c}" data-a="claim" data-i="${i}"><i></i><span>${esc(t)}</span></button>`).join('')}`);shift()}
const setDone=(s,n,how)=>{s.how||={};for(let j=s.done;j<n;j++)s.how[j]=how;s.done=n;s.g=Math.max(s.g,gFor(n));label()};
function openCheck(s,from=s.done){hush();const i=s.done;if(i>=5)return checkEnd(s,from,1);mode='lesson';cur=s;li=i;nav();toToday();
 panel(`<div class="bar"><button data-a="limb">Stop the check</button><span>Step ${i+1} of 5</span></div><h2>${esc(s.steps[i])}</h2><canvas id="film" class="keys" aria-label="Piano keyboard. Tap the keys, or use the letter keys on a computer."></canvas><p id="pm" class="ask2" aria-live="polite"></p>`,'lesson');
 const L=lesson=makeLesson($('film'),CHECK[i],s.c,{msg:m=>$('pm').textContent=(Sound.on?'':'Sound is off. ')+m,
  done(){$('pm').textContent=`Yes. Step ${i+1} is in bloom.`;setDone(s,i+1,'Proven');const p=world(s.pts[i]);pour(p.clone().add(V(0,-.3,0)),p,s.c,1.1);setTimeout(()=>{if(lesson==L)openCheck(s,from)},still?900:2000)},
  fail(){$('pm').textContent='That is where the check ends.';setTimeout(()=>{if(lesson==L)checkEnd(s,from)},900)}});
 setView({f:grown(s.pts[i]).add(V(0,.1,0)),d:phone()?2.9:2.5,y:yawFor(s)+.3,p:.17,dof:.85});shift()}
function checkEnd(s,from,all){hush();mode='limb';const n=s.done-from,w=['No','One','Two','Three','Four','Five'][n];
 panel(`<div class="bar"><button data-a="limb">Back to ${esc(s.n)}</button></div><h2>${n?`${w} step${n>1?'s':''} proven`:'Here is your starting point'}</h2><p>${all?`Only one is left, and it needs a real person listening.`:`${n?(n>1?'They are':'It is')+' in bloom on your tree. ':''}Your next step is ${esc(s.steps[s.done])}.`}</p><button class="go" data-a="step" data-i="${s.done}">${all?'Go to the last step':'Start there'}</button>${all?'':'<div class="row"><button data-a="check">Try it again</button><button data-a="know">Take my word for it</button></div>'}`);
 setView({f:grown(at(tree.limbs[s.k].p,.5*Math.min(1,s.g)+.08)).add(V(0,.35,0)),d:phone()?9.5:7.6,y:yawFor(s)+.42,p:-.02,dof:.32});shift()}
function openStep(s,i){mode='lesson';cur=s;li=i;nav();const p=grown(s.pts[Math.min(i,s.done,5)]);toToday();t0=T0;Sound.ev('lesson');
 if(s.do=='piano')pianoStep(s,i);else panel(`<div class="bar"><button data-a="limb">Back to ${esc(s.n)}</button>${knowBtn(s,i)}</div><h2>${esc(s.steps[i])}</h2><canvas id="film" width="1040" height="585" aria-label="Demo animation for this lesson"></canvas>
 <p>Demo animation. In the app, a creator's own video plays here.</p>${i<s.done?'<button class="go" data-a="limb">Already in bloom</button>':i==s.done?'<button class="go" data-a="done">I did it. Bloom this step</button>':'<button class="go" data-a="skip">Start here instead</button>'}`,'lesson');
 setView({f:p.add(V(0,.1,0)),d:phone()?2.9:2.5,y:yawFor(s)+.3,p:.17,dof:.85});shift()}
function openGrove(){Sound.ev('grove');mode='grove';cur=null;nav();NB.forEach(n=>{n.o.visible=true;n.hide=0});
 panel(`<div class="bar"><button data-a="back">Back to tree</button></div><h2>Grow together</h2><p>No ranks and no hours on show. Every tree has its own shape.</p>
 <ul><li><b>Pollen</b>Finish a step and your bloom can start that skill on a friend's tree.</li><li><b>One shared season</b>The whole grove works to bring spring. Each person's goal is set by their own usual week.</li><li><b>Race your past self</b>On your own tree, drag the slider from seed to today.</li></ul><button class="go" data-a="pollen">Send pollen to the beginner</button>`);
 setView({f:V(0,3.6,-5),d:phone()?74:56,y:.02,p:.085,dof:.05});shift()}
function openPlant(){mode='plant';cur=null;nav();const full=live.length>=9;panel(`<div class="bar"><button data-a="back">Back to tree</button></div><h2>Plant a branch</h2>${full?'<p>Nine branches fit on this tree, and yours are all growing.</p>':`<p>It rests beside ${esc(main.n)} until you give it the light.</p><form id="pf"><input id="pn" type="text" maxlength="24" placeholder="Search or type your own" aria-label="Skill name" autocomplete="off"><div class="sug" id="sg"></div><button class="go">Plant it</button></form>`}<button class="quiet" data-a="quiz">${mine?'Change my answers':'Take the welcome quiz'}</button>`);
 shift();if(full)return;const has=n=>live.some(s=>s.n.toLowerCase()==n.toLowerCase());
 const plant=n=>{n=n.trim();if(!n)return $('pn').focus();const x=live.find(s=>s.n.toLowerCase()==n.toLowerCase());if(x)return openLimb(x);const k=[6,7,8,0,1,2,3,4,5].find(k=>!live.some(s=>s.k==k)),sd=seeds.find(o=>o.n==n);seeds=seeds.filter(o=>o.n!=n);const s=newSkill(sd||{n},k);Sound.ev('plant');addSkill(s,k);s.gv=0;label();age=1;$('age').value=1000;openLimb(s);burst(s);toast(`${n} is growing`)};
 const sug=()=>{const v=$('pn').value.trim().toLowerCase(),l=v?HOBBIES.flatMap(h=>h.l).filter(n=>n.toLowerCase().includes(v)):seeds.map(o=>o.n);$('sg').innerHTML=l.filter(n=>!has(n)).slice(0,6).map(n=>`<button type="button" class="chip">${esc(n)}</button>`).join('')};
 $('pn').oninput=sug;sug();$('sg').onclick=e=>{const b=e.target.closest('button');if(b)plant(b.textContent)};
 $('pf').onsubmit=e=>{e.preventDefault();const v=$('pn').value;plant(v&&v[0].toUpperCase()+v.slice(1))};if(!phone())$('pn').focus()}
function panel(h,c=''){const p=$('panel');p.className=c;p.hidden=!h;p.innerHTML=h;p.scrollTop=0;p.style.animation='none';p.offsetWidth;p.style.animation='';$('dock').className=h?'off':'';if(!h)hush()}
let tt;function toast(m){const t=$('toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,2600)}
function burst(s){const p=world(s.pts[Math.min(s.done,5)]);pour(p.clone().add(V(0,-1,0)),p,s.c,3.2)}
$('panel').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,s=cur;
 if(a=='back')goTree();if(a=='limb')openLimb(s);if(a=='step')openStep(s,+b.dataset.i);
 if(a=='main'){main=s;s.hits=0;label();openLimb(s);burst(s);toast(`${s.n} has the light`)}if(a=='notyet'){s.hits=0;openLimb(s)}if(a=='path'){s.all=1;openLimb(s)}
 if(a=='quiz')quiz.open([...live.map(s=>[s.n,s.done]),...seeds.map(o=>[o.n,o.done])],main.n);
 if(a=='log'){const m=+b.dataset.m;Sound.ev('time',m);s.undo=null;s.day=[dayKey(),todayMin(s)+m];s.min+=m;s.hits++;s.g=Math.min(1.12,s.g+m*.0011);label();openLimb(s);burst(s);toast(`${m} minutes. New leaves on ${s.n}`)}
 if(a=='skip'){s.undo=null;setDone(s,li,'Known');openStep(s,li);burst(s);toast('Earlier steps counted as known')}
 if(a=='done'){Sound.ev('bloom');s.undo=null;s.done++;s.g=Math.max(s.g,gFor(s.done));label();hush();const p=world(s.pts[li]);pour(p.clone().add(V(0,-.3,0)),p,s.c,1.1);mode='limb';toast(`${s.steps[li]} is in bloom`);clearTimeout(next);next=setTimeout(()=>{if(cur==s&&mode=='limb')openLimb(s)},still?0:1900);panel('')}
 if(a=='daily')openDaily(s);if(a=='skippart')prac.next();if(a=='lights')prac.lights();if(a=='enough')endDaily(prac);if(a=='know')openKnow(s);if(a=='check')openCheck(s);
 if(a=='claim'){const n=+b.dataset.i+1,u={done:s.done,g:s.g,how:{...s.how}};setDone(s,n,'Known');s.undo=u;Sound.ev('bloom');openLimb(s);burst(s);toast(n-u.done>1?`${n-u.done} steps in bloom`:`${s.steps[n-1]} is in bloom`)}
 if(a=='undo'){Object.assign(s,s.undo);s.undo=null;label();openLimb(s);toast('Undone')}
 if(a=='hear')lesson?.listen();if(a=='again'){lesson?.restart();$('pgo').hidden=true}
 if(a=='pollen'){Sound.ev('pollen');const n=NB[1];pour(V(0,6,0),n.o.position.clone().add(V(0,3.4,0)),'#ff9fbe',5);setTimeout(()=>{n.g[0]=Math.min(1.1,n.g[0]+.35);toast('A piano branch took on the beginner’s tree')},still?0:2300)}};
let next;
$('night').onclick=()=>{nightT=1-nightT;Sound.ev('night',nightT);$('night').setAttribute('aria-pressed',!!nightT);$('night').textContent=nightT?'Day':'Night'};
$('grove').onclick=()=>mode=='tree'?openGrove():goTree();$('plant').onclick=openPlant;$('today').onclick=()=>openDaily(player());
$('age').oninput=e=>{intro=false;slid=performance.now();age=e.target.value/1000};
addEventListener('keydown',e=>{if(e.key=='Escape'&&!quiz.on)mode=='lesson'?openLimb(cur):goTree()});

// sound and lessons
let lesson=null,t0=0,T0=0,slid=0;function hush(){lesson?.stop();lesson=null}
const wake=()=>{Sound.opened?Sound.wake():Sound.open()};for(const e of['pointerdown','pointerup','keydown','click'])addEventListener(e,wake,true);
addEventListener('click',e=>{const b=e.target.closest('button,summary,a');if(!b)return;if(b.dataset.h)Sound.ev(b.getAttribute('aria-pressed')=='true'?'drop':'pick',document.querySelectorAll('#qt button').length);else Sound.ev(b.dataset.x?'drop':'tap')},true);
addEventListener('keydown',e=>{const m=PCKEYS[e.key.toLowerCase()];if(lesson&&mode=='lesson'&&m&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey){lesson.press(m)}});
addEventListener('keyup',e=>{const m=PCKEYS[e.key.toLowerCase()];if(lesson&&m)lesson.release(m)});
const muteUI=()=>{const m=$('mute');m.setAttribute('aria-pressed',!Sound.on);m.setAttribute('aria-label',Sound.on?'Turn sound off':'Turn sound on');m.classList.toggle('no',!Sound.on)};$('mute').onclick=()=>{Sound.toggle();muteUI()};muteUI();
function pianoStep(s,i){const p=PIANO[i],[id,t,by,len]=p.v,now=i==s.done;
 panel(`<div class="bar"><button data-a="limb">Back to ${esc(s.n)}</button>${knowBtn(s,i)}</div><h2>${esc(s.steps[i])}</h2>
 <a class="vid" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg><span><b>${esc(t)}</b>${esc(by)}, ${len}. Opens YouTube.</span></a>
 <p>${esc(p.say)}</p><canvas id="film" class="keys" aria-label="Piano keyboard. Tap the keys, or use the letter keys on a computer."></canvas><p id="pm" aria-live="polite"></p>
 <div class="row"><button data-a="hear">Hear it</button><button data-a="again">Start over</button></div>
 <button class="go" id="pgo" data-a="${now?'done':'limb'}" hidden>${now?'Bloom this step':'Back to Piano'}</button>${now?'<button class="quiet" id="preal" data-a="done">I played it on a real piano</button>':i>s.done?'<button class="quiet" data-a="skip">Start here instead</button>':''}`,'lesson');
 lesson=makeLesson($('film'),p,s.c,{msg:m=>$('pm').textContent=(Sound.on?'':'Sound is off. ')+m,done:(c,n)=>{$('pm').textContent=c==n?`All ${n} on the first try.`:`Finished. ${c} of ${n} on the first try.`;$('pgo').hidden=false;$('preal')?.remove();$('pgo').scrollIntoView({block:'nearest',behavior:still?'auto':'smooth'})}})}

// ---------- today's practice: remember, learn, play
let prac=null;
function openDaily(s){hush();clearTimeout(next);mode='lesson';cur=s;li=Math.min(s.done,5);nav();toToday();Sound.ev('lesson');
 const now=DP.day(),song=practiced(s)&&DAILY.find(x=>x.id==s.pr.song)||DP.song(s.pr,s.done),old=DP.recall(s.pr,song.id),from=s.pr.at?.[0]==now?s.pr.at[1]:0,warm=old||(s.done>=3?DAILY.find(x=>x.id=='ode'):null);
 const parts=[warm?{h:'Remember',t:warm.t,say:`Just the first line, from memory. Start on ${nameOf(warm.song[0][0].at(-1))}.`,st:{lo:warm.lo,hi:warm.hi,dark:1,blind:1,seq:warm.song.slice(0,warm.line)},rounds:1,old:warm}:{h:'Warm up',t:'Find your place',say:PIANO[0].say,st:{...PIANO[0]},rounds:1},
  {h:'Learn',t:song.learn,say:song.say,st:{lo:song.lo,hi:song.hi,seq:song.drill},rounds:3,hear:1},{h:'Play',t:song.t,say:'',st:{lo:song.lo,hi:song.hi,seq:song.song},rounds:song.beats>50?3:song.beats>40?4:5,hear:1,song:1}];
 const p=prac={s,song,parts,i:from,round:0,ms:s.pr.at?.[0]==now?s.pr.at[2]:0,seen:0,plays:0,best:0,
  tick(){const t=performance.now();if(p.seen)p.ms+=Math.min(20000,t-p.seen);p.seen=t},
  lights(){const q=p.parts[p.i];q.lit=1;q.st.dark=q.st.blind=0;lesson.restart();$('plit')?.remove()},
  next(){p.i++;p.round=0;s.pr.at=[now,p.i,Math.round(p.ms)];save();show()}};
 function show(){hush();const q=p.parts[p.i];p.seen=0;
  panel(`<div class="bar"><button data-a="limb">Stop here</button><span>Practice ${s.pr.b.length+1}</span></div><div class="prog" role="img" aria-label="Part ${p.i+1} of 3">${p.parts.map((x,j)=>`<i class="${j<p.i?'full':''}"><b></b></i>`).join('')}</div>
  <h2><small>${q.h}</small>${esc(q.t)}</h2>${q.say?`<p>${esc(q.say)}</p>`:''}<canvas id="film" class="keys" aria-label="Piano keyboard. Tap the keys, or use the letter keys on a computer."></canvas><p id="pm" aria-live="polite"></p>
  <div class="row">${q.hear?'<button data-a="hear">Hear it</button>':''}${q.old?'<button id="plit" data-a="lights">Turn the lights on</button>':''}${q.song?'<button id="penough" data-a="enough" hidden>That is enough today</button>':'<button data-a="skippart">Skip this part</button>'}</div>`,'lesson');
  const L=lesson=makeLesson($('film'),q.st,s.c,{msg:m=>{if(lesson&&lesson!=L)return;p.tick();$('pm').textContent=(Sound.on?'':'Sound is off. ')+m},done(c,n){p.tick();p.round++;bar();let m=c==n?`All ${n} on the first try.`:`${c} of ${n} on the first try.`;
   if(!q.old&&!p.i)s.pr.found=1;
   if(q.old&&!q.lit){const o=s.pr.d[q.old.id];if(o){if(o.r)m+=o.r[0]<c?` Last time it was ${o.r[0]}.`:o.r[0]==c?' Same as last time.':'';o.r=[c,n]}}
   if(q.song){p.plays++;p.best=Math.max(p.best,c/n);$('penough').hidden=false}
   const more=p.round<q.rounds;$('pm').textContent=m+(more?p.round==q.rounds-1?' Last time through.':` ${q.rounds-p.round} to go.`:'');
   setTimeout(()=>{if(lesson!=L)return;if(more)L.restart();else if(q.song)endDaily(p);else p.next()},still?1400:2400)}});
  bar();if(q.hear)setTimeout(()=>{if(lesson==L&&!L.i&&!L.demo)L.listen()},1100);shift()}
 const bar=()=>{const q=p.parts[p.i],b=document.querySelectorAll('.prog b')[p.i];if(b)b.style.width=p.round/q.rounds*100+'%'};
 show();setView({f:grown(s.pts[li]).add(V(0,.1,0)),d:phone()?2.9:2.5,y:yawFor(s)+.3,p:.17,dof:.85});shift()}
function endDaily(p){const s=p.s,now=DP.day(),first=!practiced(s),m=Math.max(1,Math.round(p.ms/60000)),u=p.song;let spot=null;hush();mode='limb';s.undo=null;
 s.pr.d[u.id]={...s.pr.d[u.id],t:now};const w=p.parts[0].old;if(w&&s.pr.d[w.id])s.pr.d[w.id].t=now;s.pr.at=null;s.day=[dayKey(),todayMin(s)+m];s.min+=m;s.g=Math.min(1.12,s.g+m*.0011+(first?REACH:0));
 const was=s.done,pv=PROVES[u.id]||0;if(pv>was&&(u.id!='buns'||s.pr.found))setDone(s,pv,'Played');
 if(first){s.pr.last=now;s.pr.song=u.id;const top=Math.min(.94,s.g/.8-.1);spot=daySpot(s,top,phone()?2.7:2.3);s.pr.b.push(+spot.t.toFixed(3))}label();const nx=DP.song(s.pr,s.done),n=s.pr.b.length,left=s.done<6;
 panel(`<div class="bar"><button data-a="limb">Back to ${esc(s.n)}</button></div><h2>${first?'A new flower opened':'Good. Twice in one day'}</h2><p>You played ${esc(u.t)} and spent ${m} minute${m>1?'s':''} at the keys.</p>${s.done>was?`<p><b>${s.done-was>1?`${s.done-was} steps are`:'This step is'} in bloom too: ${esc(s.steps.slice(was,s.done).join(', '))}.</b></p>`:''}
 ${mine?`<p>${n==1?'That is your first practice. Its flower stays on your tree, even if you take a week off.':`${n} practices, ${n} small flowers. They stay, even if you take a week off.`}</p>`:'<p>This is the sample tree, so today is not saved. Grow your own and it will be.</p>'}
 <div class="ask"><b>Next time: ${esc(nx.t)}</b>${esc(nx.learn)}.</div>${mine?'<button class="go" data-a="back">See the whole tree</button>':'<button class="go" data-a="quiz">Grow my own tree</button>'}${left?`<button class="quiet" data-a="step" data-i="${s.done}">Keep going: ${esc(s.steps[s.done])}</button>`:''}`);
 Sound.ev('bloom');const q=grown(dayAt(s,n-1)[0]);pour(world(q).add(V(0,-.5,0)),world(q),s.c,1);setView({f:q.clone().add(V(0,.05,0)),d:phone()?2.7:2.3,y:spot?.y??yawFor(s)+.3,p:spot?.p??.2,dof:.7});shift()}

// ---------- touch: drag to look, wheel or pinch to travel between levels
{const pt=new Map(),c=$('gl');let pd=0,moved=0,lock=0;
 const step=f=>{const t=performance.now();if(t<lock)return;idle=0;want.d*=f;
  if(mode=='tree'){if(want.d<16.5){lock=t+900;let b=null,bd=1e9;for(const s of live){const q=world(at(tree.limbs[s.k].p,.6)).project(cam),d=Math.hypot(q.x-mx,q.y-my);if(q.z<1&&d<bd){bd=d;b=s}}openLimb(b)}want.d=Math.min(want.d,phone()?48:38)}
  else if(mode=='limb'){if(want.d>13){lock=t+900;goTree()}else if(want.d<4){lock=t+900;openStep(cur,Math.min(cur.done,5))}}
  else if(mode=='lesson'){want.d=Math.max(want.d,1.3);if(want.d>4.6){lock=t+900;openLimb(cur)}}
  else if(mode=='grove'){want.d=cl(want.d,24,80)}else want.d=cl(want.d,14,34)};
 let mx=0,my=0;const m=e=>{mx=e.clientX/innerWidth*2-1;my=1-e.clientY/innerHeight*2};
 c.addEventListener('wheel',e=>{e.preventDefault();m(e);step(Math.exp(cl(e.deltaY,-60,60)*(e.ctrlKey?.009:.0028)))},{passive:false});
 c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);pt.set(e.pointerId,e);moved=0;pd=0;m(e)});
 c.addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o)return;if(pt.size==1){const dx=e.clientX-o.clientX,dy=e.clientY-o.clientY;moved+=Math.abs(dx)+Math.abs(dy);want.y-=dx*.0045;want.p=cl(want.p+dy*.003,-.32,.75);idle=0}pt.set(e.pointerId,e);
  if(pt.size==2){const[a,b]=[...pt.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);mx=(a.clientX+b.clientX)/innerWidth-1;my=1-(a.clientY+b.clientY)/innerHeight;if(pd)step((pd/d)**1.25);pd=d;moved=99}});
 const up=e=>{if(!pt.delete(e.pointerId))return;pd=0;if(moved<7&&e.type=='pointerup'){m(e);let b=null,bd=34;for(const s of live)s.pts.forEach((p,i)=>{if(i>s.done||mode=='tree'||s!=cur)return;const q=world(p).project(cam),d=Math.hypot((q.x-mx)*innerWidth/2,(q.y-my)*innerHeight/2);if(d<bd){bd=d;b=i}});if(b!=null)openStep(cur,b);
   else if(mode=='tree'){let z=null;bd=110;for(const s of live){const q=world(at(tree.limbs[s.k].p,.65)).project(cam),d=Math.hypot((q.x-mx)*innerWidth/2,(q.y-my)*innerHeight/2);if(d<bd){bd=d;z=s}}if(z)openLimb(z)}}};
 c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up)}

// ---------- targets
let ao,A,D=[],E=[],ray,W,H,dpr,q=Math.min(devicePixelRatio||1,low?1.6:1.75);
const dn=pass(DOWN,{t:null,px:v2()}),upM=pass(UP,{t:null,b:null,px:v2(),k:.6}),am=pass(AO,{z:null,pi:new T.Matrix4(),res:v2(),ps:1}),rm=pass(RAYS,{t:null,z:null,sun:v2(),on:1});
const fm=pass(FINAL,{t:null,d1:null,d2:null,d3:null,bl:null,ry:null,z:null,ao:null,res:v2(),near:cam.near,far:cam.far,foc:20,dof:.1,uTime:0,uNight:0,dpr:1,R:Array.from({length:GLASSN},()=>new T.Vector4()),Q:Array.from({length:GLASSN},()=>V()),n:0});
function size(){dpr=q;W=Math.max(2,innerWidth*dpr|0);H=Math.max(2,innerHeight*dpr|0);rd.setPixelRatio(1);rd.setSize(W,H,false);[A,ao,ray,...D,...E].forEach(t=>t&&(t.depthTexture?.dispose(),t.dispose()));
 A=rt(W,H,{depthBuffer:true,samples:low?2:4});A.depthTexture=new T.DepthTexture(W,H,T.UnsignedIntType);D=[];E=[];let w=W,h=H;for(let i=0;i<6;i++){w=Math.max(1,w>>1);h=Math.max(1,h>>1);D.push(rt(w,h));E.push(rt(w,h))}ray=rt(W>>2,H>>2);ao=rt(W>>1,H>>1,{type:T.UnsignedByteType});
 cam.aspect=W/H;cam.updateProjectionMatrix();shift();if(mode=='tree')Object.assign(want,{d:home().d})}
addEventListener('resize',size);size();
const px=t=>v2().set(1/t.width,1/t.height);

const fogD=new T.Color(.46,.42,.46),fogN=new T.Color(.035,.075,.105),c1=new T.Color();
const elsG=()=>[...document.querySelectorAll('[data-glass]')].filter(e=>!e.hidden);
const lowest=()=>$('today').hidden?90:156;
function tagAt(el,p,show,taken){const s=p.clone().project(cam),off=!show||s.z>1||Math.abs(s.x)>1.05||Math.abs(s.y)>1.05;if(off){el.classList.add('off');return}const w=el.offsetWidth,h=el.offsetHeight;
 let x=cl((s.x*.5+.5)*innerWidth-w/2,10,(!phone()&&!$('panel').hidden?$('panel').offsetLeft:innerWidth)-w-10),y=cl((.5-s.y*.5)*innerHeight-h/2,phone()?70:78,innerHeight-h-lowest());
 const y0=y,hit=()=>taken.some(b=>x<b[0]+b[2]+4&&x+w+4>b[0]&&y<b[1]+b[3]&&y+h>b[1]),lo=phone()?70:78;let k=0;for(;k<9;k++){y=y0+(k%2?-1:1)*Math.ceil(k/2)*24;if(y>=lo&&y<=innerHeight-h-lowest()&&!hit())break}if(k==9){el.classList.add('off');return}
 el.classList.remove('off');taken.push([x,y,w,h]);const o=el._p||[x,y];el._p=[lerp(o[0],x,.35),lerp(o[1],y,.35)];el.style.transform=`translate(${el._p[0]}px,${el._p[1]}px)`}

let tune=1,cost=0,last=0,frames=0,shT=0;
// time real drawing, not the screen's refresh, and pick a resolution that stays smooth
function fit(){const g=rd.getContext(),b=new Uint8Array(4),n=4;g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,b);const t=performance.now();for(let i=0;i<n;i++){rd.setRenderTarget(null);frame(last+1,1);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,b)}
 cost=(performance.now()-t)/n;if(cost>12.5&&q>.75){q=Math.max(.75,q*Math.sqrt(11.5/cost));size()}}
function frame(ms,manual){if(!manual)requestAnimationFrame(frame);const rawDt=Math.max(0,(ms-last)/1000)||.016,dt=Math.min(.05,rawDt);
 if(!manual&&(frames==12||(tune&&ageV==1&&mode=='tree'))){if(frames>12)tune=0;fit()}
 last=ms;frames++;T0+=dt;idle+=dt;U.uTime.value=still?0:T0;const e=still?1:1-Math.exp(-dt*3.1);
 // growth
 if(intro){age=1;ageV=Math.min(1,ageV+Math.min(.3,rawDt)/6.5);if(ageV>=1){intro=false;Sound.ev('grown')}}else ageV=still?age:lerp(ageV,age,1-Math.exp(-dt*7));if(Math.abs(ageV-age)<.0005&&!intro)ageV=age;Sound.grow(ageV,intro||performance.now()-slid<1500);
 {const z=size0();if(Math.abs(szV-z)>.0005){szV=lerp(szV,z,still?1:1-Math.exp(-dt*1.2));dirty=true}else szV=z}const sc0=(.10+.90*ss(0,.92,ageV))*szV;me.scale.setScalar(sc0);me.position.y=0;
 for(let k=0;k<LIMBS;k++){const s=live.find(s=>s.k==k),g=s?(s.gv=lerp(s.gv,s.g,still?1:1-Math.exp(-dt*1.5))):k==CROWN?lerp(.62,1.12,szV*2-1):0,st=k==CROWN?.06:.12+(k*5%7)*.055;const v=g*ss(st,Math.min(1,st+.6),ageV);if(Math.abs(v-grow.value[k])>1e-4)dirty=true;grow.value[k]=v}
 for(const s of live){s.mat.emissiveIntensity=.07+U.uNight.value*1.3;if(s.im)dayFlowers(s,dt);s.fl.forEach((f,i)=>{const on=i<s.done?1:0;f.o=lerp(f.o,on,still?1:1-Math.exp(-dt*2.4));const vis=ss(stepB(i)+.04,stepB(i)+.11,grow.value[s.k]);const isN=i==s.done;f.visible=vis>.01&&(on||(isN&&(s==main||s==cur))||f.o>.02);const z=.33*vis;f.a.visible=f.o>.03;f.a.scale.setScalar(z*f.o*(.9+.1*Math.sin(T0*1.1+i)));f.b.visible=f.o<.97;f.b.scale.setScalar(z*(1-f.o)*(1.05+.12*Math.sin(T0*2.6)));f.c.scale.setScalar(z*2.6*(.25+.75*f.o))})}
 for(const n of NB)n.u.value.forEach((v,i)=>n.u.value[i]=lerp(v,n.g[i],1-Math.exp(-dt*1.2)));
 if(P.k.value<1.02)P.k.value+=dt/(P.sp.value>4?3.2:2.1);stream.visible=P.k.value<1.02&&!still;
 // light
 const N=U.uNight.value=Math.abs(U.uNight.value-nightT)<.002?nightT:lerp(U.uNight.value,nightT,still?1:1-Math.exp(-dt*1.8));sunD.copy(sunDay).lerp(sunNt,N).normalize();if(N!=nightT)dirty=true;
 sun.position.copy(sunD).multiplyScalar(34).add(V(0,3,0));sun.target.position.set(0,3,0);sun.color.setRGB(lerp(1,.50,N),lerp(.70,.72,N),lerp(.40,1,N));sun.intensity=lerp(9.5,1.15,N);U.uSunC.value.copy(sun.color).multiplyScalar(lerp(3.3,.35,N));
 hemi.color.setRGB(lerp(.72,.16,N),lerp(.80,.34,N),lerp(1,.62,N));hemi.groundColor.setRGB(lerp(.42,.05,N),lerp(.33,.14,N),lerp(.20,.14,N));hemi.intensity=lerp(.10,.40,N);fill.color.setRGB(lerp(1,.35,N),lerp(.80,.65,N),lerp(.62,.9,N));fill.intensity=lerp(.85,.14,N);
 sc.fog.color.copy(fogD).lerp(fogN,N);if(Math.abs(envN-N)>.12||(N==nightT&&envN!=N))relight();
 // camera
 if(mode=='tree'&&idle>5&&!still)want.y+=dt*.028;
 const ce=still?1:1-Math.exp(-dt*2.5),zt=mode=='grove'?1:szV*(mode=='tree'||mode=='plant'?lerp(.42,1,ss(0,.8,ageV)):1),zs=now.zs=lerp(now.zs,zt,intro?1:ce);now.f.lerp(want.f,ce);now.d=Math.exp(lerp(Math.log(now.d),Math.log(want.d),ce));for(const k of['y','p','dof','sx','sy'])now[k]=lerp(now[k],want[k],ce);
 const fx=now.f.x*zs,fy=now.f.y*zs,fz=now.f.z*zs,d=now.d*zs,cp=Math.cos(now.p);cam.position.set(fx+Math.sin(now.y)*cp*d,fy+Math.sin(now.p)*d,fz+Math.cos(now.y)*cp*d);cam.position.y=Math.max(cam.position.y,hill(cam.position.x,cam.position.z)+.75);cam.lookAt(fx,fy,fz);
 cam.setViewOffset(W,H,now.sx*W,now.sy*H,W,H);cam.updateMatrixWorld();U.uSunV.value.copy(sunD).transformDirection(cam.matrixWorldInverse);
 for(const n of NB){if(n.hide&&now.d<26){n.o.visible=false;n.hide=0}}
 fly.material.uniforms.px.value=stream.material.uniforms.px.value=H*1.6;
 // labels
 const taken=[];me.updateMatrixWorld();for(const s of [main,...live.filter(s=>s!=main)]){const L=tree.limbs[s.k];tagAt(s.el,world(at(L.p,cl(s.gv*1.2,.35,.98)).add(V(0,.5,0))),(mode=='tree')&&ageV>.72&&now.d>12,taken)}
 for(const n of NB)tagAt(n.el,n.o.position.clone().add(V(0,(n.s||.9)*10.6,0)),mode=='grove'&&now.d>30,taken);
 // lesson film
 const fc=$('film');if(lesson)lesson.draw(rawDt>.5?.05:rawDt,still);else if(fc&&mode=='lesson'){const x=fc.getContext('2d');F[cur.do](x,fc.width,fc.height,still?3:T0-t0)}
 // draw
 shT+=dt;if(dirty&&shT>.05){rd.shadowMap.needsUpdate=true;shT=0;dirty=false}
 rd.setRenderTarget(A);rd.render(sc,cam);let src=A;for(let i=0;i<6;i++){dn.uniforms.t.value=src.texture;dn.uniforms.px.value=px(src);run(dn,D[i]);src=D[i]}
 am.uniforms.z.value=A.depthTexture;am.uniforms.pi.value.copy(cam.projectionMatrixInverse);am.uniforms.res.value.set(W>>1,H>>1);am.uniforms.ps.value=.5*H/W/Math.tan(cam.fov*Math.PI/360);run(am,ao);
 let u=D[5];for(let i=4;i>=0;i--){upM.uniforms.t.value=u.texture;upM.uniforms.b.value=D[i].texture;upM.uniforms.px.value=px(u);upM.uniforms.k.value=.62;run(upM,E[i]);u=E[i]}
 const sp=cam.position.clone().addScaledVector(sunD,100).project(cam),vis=sp.z<1?1:0;rm.uniforms.t.value=D[1].texture;rm.uniforms.z.value=A.depthTexture;rm.uniforms.sun.value.set(sp.x*.5+.5,sp.y*.5+.5);rm.uniforms.on.value=vis*ss(1.9,.9,Math.max(Math.abs(sp.x),Math.abs(sp.y)));run(rm,ray);
 const f=fm.uniforms;f.t.value=A.texture;f.d1.value=D[0].texture;f.d2.value=D[1].texture;f.d3.value=D[2].texture;f.bl.value=E[0].texture;f.ry.value=ray.texture;f.ao.value=ao.texture;f.z.value=A.depthTexture;f.res.value.set(W,H);f.foc.value=now.d*zs;f.dof.value=now.dof;f.uTime.value=still?0:T0;f.uNight.value=N;f.dpr.value=dpr;
 let n=0;for(const el of elsG()){if(n>=GLASSN)break;const r=el.getBoundingClientRect();if(!r.width)continue;const cs=getComputedStyle(el);if(cs.visibility=='hidden')continue;const op=+cs.opacity*(el.parentElement.id=='dock'?+getComputedStyle(el.parentElement).opacity:1);if(op<.02)continue;const big=el.dataset.glass=='panel';
  f.R.value[n].set((r.left+r.width/2)*dpr,H-(r.top+r.height/2)*dpr,r.width/2*dpr,r.height/2*dpr);f.Q.value[n].set(Math.min(parseFloat(cs.borderTopLeftRadius)*(r.width/el.offsetWidth),r.height/2)*dpr,op,big?1:0);n++}
 f.n.value=n;run(fm,null);
 if(frames==2)$('load').hidden=true
}
window.__st={sc,sky,frame,want,now,live,openLimb,openStep,openGrove,goTree,get q(){return q},get cost(){return cost},get lesson(){return lesson},get prac(){return prac},daySpot,fit,rd,set(a,b){age=ageV=a;intro=false;if(b!=null){nightT=b;U.uNight.value=b}},run(s){for(let i=0;i<s*30;i++)frame(last+33,1)}};
const quiz=makeQuiz($('quiz'),{onSkip(){goTree()},onDone(list,m){const old=new Map(mine?live.map(s=>[s.n,s]):[]);list.sort((a,b)=>(b.n==m)-(a.n==m));
 const full=list.map(o=>({...o,min:old.get(o.n)?.min||0,how:old.get(o.n)?.how,day:old.get(o.n)?.day,pr:old.get(o.n)?.pr,done:old.has(o.n)&&Math.abs(old.get(o.n).done-o.done)<2?old.get(o.n).done:o.done}));
 build(full.slice(0,9),m,full.slice(9).map(({n,done})=>({n,done})));goTree();want.y=yawFor(main)+.42;if(still)ageV=age=1;else{ageV=.04;age=1;intro=true}$('age').value=1000;toast(`${main.n} leads your tree`)}});
__st.build=build;__st.quiz=quiz;
{let d=null;try{d=JSON.parse(localStorage.getItem('skilltree1'))}catch{}if(d?.s?.length){build(d.s,d.m,d.seeds);szV=size0();want.y=yawFor(main)+.42}else quiz.open()}
requestAnimationFrame(frame);
})()}
