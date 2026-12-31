// Grows the tree: trunk, limbs, twigs, foliage and the hill it stands on.
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z);
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const LIMBS=10,CROWN=9;
const hill=(x,z)=>{const r=Math.hypot(x,z);return 1.5*Math.exp(-r*r/110)-1.5+.16*Math.sin(x*.42+1)*Math.cos(z*.37)+.07*Math.sin(x*1.1+z*.9)-Math.max(0,r-20)**1.5*.045};

const U={uTime:{value:0},uNight:{value:0},uSunV:{value:V(0,0,1)},uSunC:{value:new T.Color()},
 uLimbC:{value:Array.from({length:LIMBS},()=>new T.Color('#9fe0c0'))}};

function patch(mat,kind,grow,depth){
 mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{uGrow:grow});
  const isB=kind=='bark',isL=kind=='leaf',isG=kind=='grass';
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
   uniform float uTime,uGrow[${LIMBS}];varying float vLimb,vH;varying vec3 vWN,vWP;
   ${isB?'attribute vec3 aC;attribute vec2 aB;':isL?'attribute vec4 aL;attribute vec3 aN;':''}`)
  .replace('#include <begin_vertex>',isB?`float g=uGrow[int(aB.y+.5)];float k=smoothstep(aB.x,aB.x+.11,g)*mix(.42,1.,clamp(g,0.,1.));
    vec3 transformed=mix(aC,position,k);vLimb=aB.y;vH=0.;vWP=position;`
   :isL?`float g=uGrow[int(aL.y+.5)];vec3 transformed=position*smoothstep(aL.x,aL.x+.08,g);vec3 ip=instanceMatrix[3].xyz;
    float w=sin(uTime*1.25+ip.x*.6+ip.y*.4)*.6+sin(uTime*3.1+ip.z*2.3+ip.x*3.)*.25;transformed.x+=w*.07*position.y;transformed.z+=w*.10*position.y;vLimb=aL.y;vH=aL.w;vWP=ip;`
   :`vec3 transformed=position;vec3 ip=instanceMatrix[3].xyz;float w=sin(uTime*1.4+ip.x*.55+ip.z*.3)+.5*sin(uTime*2.7+ip.x*1.7);
    transformed.x+=w*.16*position.y*position.y;vLimb=0.;vH=position.y;vWP=ip;`)
  .replace('#include <uv_vertex>',`#include <uv_vertex>
   ${isL?'vMapUv=vec2(uv.x+mod(aL.z,2.),uv.y+1.-floor(aL.z*.5+.01))*.5;':''}`)
  .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
   vWN=${isB?'objectNormal':isL?'aN':'vec3(0.,1.,0.)'};`)
  .replace('#include <defaultnormal_vertex>',isB?'#include <defaultnormal_vertex>':`vec3 transformedNormal=normalize(normalMatrix*${isL?'aN':'vec3(0.,1.,0.)'});`);
  if(depth)return;
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
   uniform float uTime,uNight;uniform vec3 uSunV,uSunC,uLimbC[${LIMBS}];varying float vLimb,vH;varying vec3 vWN,vWP;
   vec3 limbC(){int k=int(vLimb+.5);for(int i=0;i<${LIMBS};i++)if(i==k)return uLimbC[i];return vec3(1.);}
   ${isB?NOISE:''}`);
  if(isB)s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`vec4 bk=texture2D(map,vMapUv);diffuseColor.rgb*=bk.rgb*1.9;
    float ms=fb(vWP.xz*2.3+vWP.y*.9);float up=normalize(vWN).y;float low=smoothstep(2.6,-.5,vWP.y);
    float mo=smoothstep(.36,.66,ms*.62+up*.30+low*.30)*(.35+.65*bk.a);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.105,.026)*(.5+1.1*ms)*(.5+.9*bk.a),mo*.62);`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(texture2D(normalMap,vNormalMapUv).a*1.05,.3,1.);')
   .replace('#include <opaque_fragment>',`float cr=smoothstep(.34,.10,bk.a);float pl=.55+.45*sin(vWP.y*1.6-uTime*1.3+vWP.x);
    outgoingLight+=limbC()*cr*pl*uNight*.85;
    outgoingLight+=bk.rgb*uSunC*pow(1.-abs(dot(normalize(vViewPosition),normal)),3.)*.35*max(dot(-normalize(vViewPosition),uSunV)+.4,0.);
    #include <opaque_fragment>`);
  else{
   if(!s.fragmentShader.includes('shadowmask_pars_fragment'))s.fragmentShader=s.fragmentShader.replace('#include <shadowmap_pars_fragment>','#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>');
   s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`vec3 normal=normalize(vNormal);
    {vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),fn=normalize(cross(dx,dy));if(dot(fn,normal)<0.)fn=-fn;normal=normalize(mix(normal,fn,${isL?'.42':'.22'}));
    ${isL?'float hh=texture2D(map,vMapUv).g*.012;vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2));':''}}
    vec3 nonPerturbedNormal=normal;`)
   .replace('#include <opaque_fragment>',`float sh=getShadowMask();float bk=pow(max(dot(-normalize(vViewPosition),uSunV),0.),3.);
    ${isL?`outgoingLight+=diffuseColor.rgb*diffuseColor.rgb*uSunC*(.05+1.25*bk)*(.10+.90*sh);outgoingLight*=mix(.20,1.15,vH*vH*.5+vH*.5);
     outgoingLight+=limbC()*diffuseColor.g*uNight*(.20+.42*vH)*(.75+.25*sin(uTime*.9+vWP.x*1.3+vWP.y));`
    :`outgoingLight*=mix(.35,1.25,clamp(vH*2.2,0.,1.));outgoingLight+=diffuseColor.rgb*uSunC*bk*sh*.55*clamp(vH*2.4,0.,1.);
     outgoingLight+=vec3(.05,.30,.26)*uNight*smoothstep(.2,.55,vH)*.18*exp(-dot(vWP.xz,vWP.xz)*.012);`}
    #include <opaque_fragment>`);
  }
 };
 mat.customProgramCacheKey=()=>kind+(depth?'d':'');return mat;
}

function path(R,start,dir,len,n,gn,up){const p=[start.clone()],d=dir.clone().normalize(),k=V(R()-.5,R()-.5,R()-.5);
 for(let i=1;i<=n;i++){k.add(V(R()-.5,R()-.5,R()-.5).multiplyScalar(.9)).multiplyScalar(.72);
  d.addScaledVector(k,gn).add(V(0,up/n*(.4+1.4*i/n),0)).normalize();p.push(p[i-1].clone().addScaledVector(d,len/n));}return p}
const at=(p,t)=>{const f=Math.min(t,.9999)*(p.length-1),i=f|0;return p[i].clone().lerp(p[i+1],f-i)};
const dirAt=(p,t)=>{const i=Math.min(t*(p.length-1)|0,p.length-2);return p[i+1].clone().sub(p[i]).normalize()};

const stepT=i=>.40+.10*i,stepAt=(L,i)=>at(L.p,stepT(i)).add(V(0,L.rad(stepT(i))*1.08+.05,0));
function buildTree(low){
 const R=rng(41),P=[],N=[],UVs=[],C=[],B=[],I=[],leaves=[],limbs=[];
 function tube(p,rad,seg,limb,b0,b1,bump){
  const base=P.length/3,n=p.length;let nx=V(1,0,0);let vv=0;
  for(let i=0;i<n;i++){const t=(i<n-1?p[i+1]:p[i]).clone().sub(i?p[i-1]:p[i]).normalize();
   nx.addScaledVector(t,-nx.dot(t));if(nx.lengthSq()<1e-4)nx.set(0,0,1);nx.normalize();const bi=t.clone().cross(nx);
   if(i)vv+=p[i].distanceTo(p[i-1]);const r=rad(i/(n-1)),rep=Math.max(1,Math.round(rad(.25)*(rad(.25)>.6?4.6:5.5)));
   for(let j=0;j<=seg;j++){const a=j/seg*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a);
    const q=nx.clone().multiplyScalar(ca).addScaledVector(bi,sa),rr=r*(bump?bump(a,p[i].y,q):1+.10*Math.sin(a*3+i*.35)+.06*Math.sin(a*5-i*.6));
    P.push(p[i].x+q.x*rr,p[i].y+q.y*rr,p[i].z+q.z*rr);N.push(q.x,q.y,q.z);UVs.push(j/seg*rep,vv*.40);
    C.push(p[i].x,p[i].y,p[i].z);B.push(b0+(b1-b0)*i/(n-1),limb);}}
  for(let i=0;i<n-1;i++)for(let j=0;j<seg;j++){const a=base+i*(seg+1)+j,b=a+seg+1;I.push(a,a+1,b,b,a+1,b+1)}
  return [base,n,seg];
 }
 function leaf(p,limb,b,c,size){leaves.push({p,limb,b,c,s:size*(.7+R()*.6)})}
 function twigs(par,limb,b0,b1,cnt,len,r,c){for(let i=0;i<cnt;i++){const t=.22+.78*(i+R()*.6)/cnt,s=at(par,Math.min(t,1)),d=dirAt(par,Math.min(t,.99));
   d.add(V(R()-.5,R()*.7-.12,R()-.5).multiplyScalar(2.1)).normalize();const l=len*(.6+R()*.7),b=b0+(b1-b0)*t;
   const p=path(R,s,d,l,4,.3,.25);tube(p,k=>r*(1-k*.8),4,limb,b,b+.09);
   const m=low?10:25;for(let q=0;q<m;q++)leaf(at(p,.15+.85*R()).add(V(R()-.5,R()-.5,R()-.5).multiplyScalar(.62)),limb,b+.03+.06*R(),c,.40);}}
 // trunk
 const tp=[];for(let i=0;i<=54;i++){const t=i/54;tp.push(V(.42*Math.sin(t*2.6)-.1,-.75+t*6.6,.30*Math.sin(t*3.4+1)-.25))}
 const flare=y=>Math.exp(-Math.max(y+.45,0)*1.35);
 const tr=t=>.98*(1-t*.62)+.95*flare(-.75+t*6.6);
 const [tb,tn,ts]=tube(tp,tr,low?56:96,CROWN,-1,-1,(a,y)=>{const tw=a+y*.42;return 1+(.09+.36*flare(y))*Math.sin(tw*5+Math.sin(tw*2)*1.1)+(.05+.10*flare(y))*Math.sin(tw*9+1.3)+.035*Math.sin(tw*17+y*3)});
 // roots
 for(let i=0;i<9;i++){const a=i/9*6.283+R()*.4,s=V(Math.cos(a)*1.0-.1,.02,Math.sin(a)*1.0-.05),p=[s];let d=V(Math.cos(a),-.3,Math.sin(a));
  const w=(R()-.5)*.9,ln=.10+R()*.12;for(let k=1;k<=22;k++){const e=a+w*Math.sin(k*.33)+.35*Math.sin(k*.9+i);d.set(Math.cos(e),0,Math.sin(e));const q=p[k-1].clone().addScaledVector(d,ln);q.y=hill(q.x,q.z)+.24*(1-k/15)+.05*Math.sin(k*1.1+i);p.push(q)}
  tube(p,t=>.40*(1-t)**.75+.03,12,CROWN,-1,-1)}
 // limbs: [azimuth, start on trunk, length, rise]
 const spec=[[3.05,.60,7.0,.62],[.62,.72,6.2,.95],[2.25,.80,6.4,1.15],[-.12,.56,7.2,.60],[4.15,.70,6.2,.9],[5.35,.76,6.2,1.0],[1.45,.64,5.6,.8],[3.6,.86,5.2,1.3],[.15,.90,5.0,1.5],[1.3,.95,3.5,1.7]];
 spec.forEach(([a,t0,len,up],k)=>{const s=at(tp,t0),d=V(Math.cos(a),k==9?1.1:.42,Math.sin(a)),p=path(R,s,d,len,30,.17,up*.62),r0=k==9?.42:.40-.02*(k%3);
  const rad=t=>r0*(1-t)**.75*(1+.9*Math.exp(-t*16))+.022,col=p.reduce((q,v)=>q.add(v),V(0,0,0)).multiplyScalar(1/p.length);
  tube(p,rad,low?10:16,k,0,.8);
  const ns=low?10:13;for(let i=0;i<ns;i++){const t=.2+.8*(i+.4*R())/ns,sp=at(p,t),dd=dirAt(p,t),side=V(0,1,0).cross(dd).normalize().multiplyScalar(i%2?1:-1);
   dd.multiplyScalar(.75).addScaledVector(side,.95).add(V(0,.25+R()*.55,0)).normalize();const l=len*(k==9?.62:.46-.18*t)*(.75+R()*.5),b=.8*t+.02;
   const q=path(R,sp,dd,l,9,.25,.35);tube(q,x=>(rad(t)*.50*(1-x)**.8+.012)*(.03+.97*Math.min(1,x*5.5)),7,k,b,b+.14);twigs(q,k,b,b+.14,low?4:6,l*.42+.25,.022,col);}
  limbs.push({p,rad,az:a,len,mid:at(p,.55),col});
 });
 const g=new T.BufferGeometry();const f=(a,n)=>new T.Float32BufferAttribute(a,n);
 g.setAttribute('position',f(P,3));g.setAttribute('normal',f(N,3));g.setAttribute('uv',f(UVs,2));g.setAttribute('aC',f(C,3));g.setAttribute('aB',f(B,2));g.setIndex(I);
 // true normals from the lumpy surface, welded at the seam
 const keep=g.attributes.normal.clone();g.computeVertexNormals();const nn=g.attributes.normal;
 for(let i=0;i<tn;i++){const a=tb+i*(ts+1),b=a+ts,v=V(nn.getX(a)+nn.getX(b),nn.getY(a)+nn.getY(b),nn.getZ(a)+nn.getZ(b)).normalize();nn.setXYZ(a,v.x,v.y,v.z);nn.setXYZ(b,v.x,v.y,v.z)}
 for(let i=tb+tn*(ts+1);i<nn.count;i++)nn.setXYZ(i,keep.getX(i),keep.getY(i),keep.getZ(i));
 // keep a clear line of sight to every step
 const open=limbs.slice(0,9).flatMap(L=>[0,1,2,3,4,5].map(i=>{const y=Math.PI/2-L.az+.3;return [stepAt(L,i),V(Math.sin(y),.2,Math.cos(y)).normalize()]}));
 const seen=leaves.filter(l=>!open.some(([o,d])=>{const v=l.p.clone().sub(o),t=Math.min(2.6,Math.max(0,v.dot(d)));return v.addScaledVector(d,-t).lengthSq()<(.42+.10*t)**2}));
 return {bark:g,leaves:seen,limbs,R};
}

function foliage(leaves,limbs,tint,means){
 const pg=new T.PlaneGeometry(1,1,2,2);pg.translate(0,.42,0);const pp=pg.attributes.position;
 for(let i=0;i<pp.count;i++)pp.setZ(i,-.22*(pp.getX(i)**2*2+(pp.getY(i)-.4)**2));
 const n=leaves.length,R=rng(7),ord=leaves.map((_,i)=>i).sort(()=>R()-.5),mat=new Float32Array(n*16),col=new Float32Array(n*3),aL=new Float32Array(n*4),aN=new Float32Array(n*3);
 const o=new T.Object3D(),c=new T.Color(),mid=V(0,5.4,0);
 ord.forEach((id,i)=>{const l=leaves[id],out=l.p.clone().sub(l.c).multiplyScalar(.6).add(l.p.clone().sub(mid).multiplyScalar(.4));const dep=Math.min(1,out.length()/2.6);
  out.normalize();o.position.copy(l.p);o.lookAt(l.p.clone().add(out).add(V(R()-.5,R()-.5,R()-.5).multiplyScalar(1.9)));o.rotateZ(R()*6.28);o.scale.setScalar(l.s);o.updateMatrix();o.matrix.toArray(mat,i*16);
  const t=tint[l.limb],fl=R()<t.bloom;c.set(t.bloom?fl?t.c[R()*(t.c.length-1)|0]:t.c[t.c.length-1]:t.c[R()*t.c.length|0]);const tl=fl?3:t.tile,mn=means[tl],keep=fl?0:t.keep||0,v=.8+R()*.45;['r','g','b'].forEach((k,q)=>{c[k]=((1-keep)*Math.min(c[k]/mn[q],3.2)+keep*1.15)*v});c.toArray(col,i*3);
  aL.set([l.b,l.limb,tl,Math.min(1,dep*.8+.2*Math.max(0,out.y)+.12)],i*4);out.add(V(0,.35,0)).normalize().toArray(aN,i*3)});
 pg.setAttribute('aL',new T.InstancedBufferAttribute(aL,4));pg.setAttribute('aN',new T.InstancedBufferAttribute(aN,3));
 return {geo:pg,mat:new T.InstancedBufferAttribute(mat,16),col:new T.InstancedBufferAttribute(col,3),n};
}

// Four sprays from photo scans (ambientCG and Poly Haven, CC0): oak, maple, round leaf, blossom. Colour and cutout join here, and each spray's average colour is measured so branches can be tinted true.
function leafTex(S){const w=2048,rd=im=>{const c=document.createElement('canvas');c.width=c.height=w;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,w);return x.getImageData(0,0,w,w).data};
 const a=rd(S.lc.image),b=rd(S.lm.image),px=new Uint8Array(w*w*4),lin=v=>(v/255)**2.2,sum=[0,1,2,3].map(()=>[0,0,0,0]);
 for(let y=0;y<w;y++)for(let i=0;i<w;i++){const f=(y*w+i)*4,t=((w-1-y)*w+i)*4;px[t]=a[f];px[t+1]=a[f+1];px[t+2]=a[f+2];px[t+3]=b[f+1];if(!(y&7)&&!(i&7)&&b[f+1]>200){const m=sum[(y>=w/2?2:0)+(i>=w/2?1:0)];m[0]+=lin(a[f]);m[1]+=lin(a[f+1]);m[2]+=lin(a[f+2]);m[3]++}}
 const t=new T.DataTexture(px,w,w);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=8;t.needsUpdate=true;
 t.means=sum.map(m=>m.slice(0,3).map(v=>v/m[3]));return t}

// scanned grass clumps: colour photo on real blade shapes, black cut away
function clumps(low,data,tex){const R=rng(77),o=new T.Object3D(),c=new T.Color();return data.map((m,k)=>{const g=new T.BufferGeometry(),n=m.p.length/3;
  g.setAttribute('position',new T.Float32BufferAttribute(m.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(m.u.map((v,i)=>i%2?1-v:v),2));g.setAttribute('normal',new T.Float32BufferAttribute(new Float32Array(n*3).map((_,i)=>i%3==1?1:0),3));g.setIndex(m.i);
  const mat=patch(new T.MeshPhysicalMaterial({map:tex,side:T.DoubleSide,roughness:.8,specularIntensity:.25}),'grass',{value:new Array(LIMBS).fill(1)}),was=mat.onBeforeCompile;
  mat.onBeforeCompile=s=>{was(s);s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','vec4 bl=texture2D(map,vMapUv);float bm=max(bl.r,max(bl.g,bl.b));if(bm<.014)discard;diffuseColor.rgb*=bl.rgb;')};mat.customProgramCacheKey=()=>'clump';
  const cnt=(k==3?700:1900)*(low?.45:1)|0,im=new T.InstancedMesh(g,mat,cnt);
  for(let i=0;i<cnt;i++){const a=R()*6.28,r=1.2+21*R()**.8,x=Math.cos(a)*r,z=Math.sin(a)*r,s=(1.5+R()*1.0)*(k==3?1.5:1);o.position.set(x,hill(x,z)-.03,z);o.rotation.set((R()-.5)*.25,R()*6.28,(R()-.5)*.25);o.scale.set(s*1.25,s,s*1.25);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.setScalar(1.1+R()*1.0))}
  im.receiveShadow=true;im.frustumCulled=false;return im})}

function ground(low,S){const g=new T.CircleGeometry(75,96,0,6.2832);
 const rg=new T.RingGeometry(.01,75,96,90),p=rg.attributes.position,c=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getY(i);const r=Math.hypot(x,z),q=(r/75)**1.9*75/Math.max(r,1e-5);x*=q;z*=q;p.setXYZ(i,x,hill(x,z),-z);
  p.setY(i,hill(x,-z));const k=.8+.4*Math.sin(x*.9)*Math.cos(z*.7);c.set([.050*k,.070*k,.020*k],i*3)}
 rg.setAttribute('color',new T.BufferAttribute(c,3));rg.computeVertexNormals();
 const gm=new T.MeshStandardMaterial({roughness:.95,map:S.gc,normalMap:S.gn});
 gm.onBeforeCompile=s=>{s.uniforms.fc={value:S.fc};s.uniforms.fn2={value:S.fn};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vG;').replace('#include <begin_vertex>','#include <begin_vertex>\nvG=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vG;uniform sampler2D fc,fn2;float gk;'+NOISE)
  .replace('#include <map_fragment>',`vec2 gu=vG.xz*.42,gv=mat2(.8,.6,-.6,.8)*vG.xz*.27+.3;gk=smoothstep(.38,.62,fb(vG.xz*.35));gk=max(gk*.8,smoothstep(3.6,1.4,length(vG.xz)));
   vec3 ga=mix(texture2D(map,gu).rgb,texture2D(map,gv).rgb,.45),gb=mix(texture2D(fc,gu).rgb,texture2D(fc,gv).rgb,.35);diffuseColor.rgb=mix(ga,gb,gk)*vec3(.42,.44,.36);`)
  .replace('#include <normal_fragment_maps>','vec3 mapN=mix(texture2D(normalMap,gu),texture2D(fn2,gu),gk).xyz*2.-1.;normal=normalize(tbn*mapN);')};
 const m=new T.Mesh(rg,gm);m.receiveShadow=true;g.dispose();
 // grass tufts
 const pos=[],idx=[],R=rng(12);for(let b=0;b<6;b++){const a=R()*6.28,x=(R()-.5)*.34,z=(R()-.5)*.34,h=.16+R()*.34,w=.007+R()*.007,lx=(R()-.5)*.28,lz=(R()-.5)*.28,o=pos.length/3,cx=Math.cos(a)*w,cz=Math.sin(a)*w;
  pos.push(x-cx,0,z-cz,x+cx,0,z+cz,x-cx*.8+lx*.35,h*.55,z-cz*.8+lz*.35,x+cx*.8+lx*.35,h*.55,z+cz*.8+lz*.35,x+lx,h,z+lz);idx.push(o,o+1,o+2,o+2,o+1,o+3,o+2,o+3,o+4)}
 const tg=new T.BufferGeometry();tg.setAttribute('position',new T.Float32BufferAttribute(pos,3));tg.setAttribute('normal',new T.Float32BufferAttribute(pos.map((_,i)=>i%3==1?1:0),3));tg.setIndex(idx);
 const n=low?10000:30000,im=new T.InstancedMesh(tg,patch(new T.MeshPhysicalMaterial({side:T.DoubleSide,roughness:.9,specularIntensity:.18,envMapIntensity:1.0}),'grass',{value:new Array(LIMBS).fill(1)}),n),o=new T.Object3D(),col=new T.Color();
 for(let i=0;i<n;i++){const a=R()*6.28,r=.25+27*R()**.72,x=Math.cos(a)*r,z=Math.sin(a)*r;o.position.set(x,hill(x,z)-.02,z);o.rotation.y=R()*6.28;const s=(.8+R()*.8)*(1+r*.035);o.scale.set(s*1.2,s*(.38+.77*Math.min(1,r/6)),s*1.2);o.updateMatrix();im.setMatrixAt(i,o.matrix);
  const gv=.55+.45*Math.sin(x*.55+1.3*Math.sin(z*.4))*Math.cos(z*.47);col.setRGB((.040+R()*.045)*(.6+gv),(.085+R()*.055)*(.6+gv*.8),.014+R()*.012);if(R()<.07)col.setRGB(.19,.15,.06);im.setColorAt(i,col)}
 im.receiveShadow=true;im.frustumCulled=false;return [m,im]}

function flowerGeo(open){const g=[],ix=[],cl=[];const layers=open?[[7,1.15,1],[6,.62,.72]]:[[5,.16,.8],[5,.10,.62]];
 for(const [n,tilt,len] of layers)for(let k=0;k<n;k++){const a=k/n*6.283+tilt*3,o=g.length/3;
  for(let i=0;i<=6;i++)for(let j=-2;j<=2;j++){const t=i/6,w=.30*len*Math.sin(Math.PI*Math.min(1,t*.86+.09))**.75*(j/2),th=tilt*(.45+.75*t),r=len*t*Math.sin(th)+(open?.02:.10*Math.sin(t*3)),y=len*t*Math.cos(th)-Math.abs(j)*-.035*len;
   g.push(Math.cos(a)*r-Math.sin(a)*w,y,Math.sin(a)*r+Math.cos(a)*w);const q=.5+.5*t-.12*Math.abs(j)*(1-t);cl.push(1.25-q*.45,1.15-q*.35,1.2-q*.40)}
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){const q=o+i*5+j;ix.push(q,q+1,q+5,q+5,q+1,q+6)}}
 const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(g,3));b.setAttribute('color',new T.Float32BufferAttribute(cl,3));b.setIndex(ix);b.computeVertexNormals();return b}
