// GLSL used by the scene and the final glass pass.
const NOISE=`
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}`;
const QUAD=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;

// Scanned oak bark (Poly Haven, CC0) packed for the tree. rgb colour, a height. Second target: normal and roughness.
const BARK=`varying vec2 vUv;uniform sampler2D c,d;void main(){vec3 q=texture2D(d,vUv).rgb;gl_FragColor=vec4(texture2D(c,vUv).rgb*mix(.35,1.,q.r),q.b);}`;
const BARKN=`varying vec2 vUv;uniform sampler2D t,d;void main(){gl_FragColor=vec4(texture2D(t,vUv).rgb,texture2D(d,vUv).g);}`;

const SKYV=`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=gl_Position.w*.99999;}`;
const SKYF=`varying vec3 vD;uniform vec3 uSunD;uniform float uNight,uTime;uniform sampler2D uSky;${NOISE}
void main(){vec3 d=normalize(vD);float y=d.y,s=max(dot(d,uSunD),0.);
 // scanned sunset, turned and lifted 8 degrees so its sun matches the shadows and clears the hills
 float el=asin(clamp(y,-1.,1.))*57.29578-8.;float az=atan(d.x,-d.z)/6.2831853+.6549;
 vec3 day=textureLod(uSky,vec2(fract(az),1.-(90.-max(el,-4.5))/95.),0.).rgb;day=day*day*day*16.;
 day*=.46/(1.+.62*dot(day,vec3(.3,.6,.1)));day=mix(vec3(dot(day,vec3(.3,.6,.1))),day,.86)*vec3(1.10,.90,1.02)+vec3(5.,2.9,1.3)*pow(s,2200.);
 vec3 nt=mix(vec3(.045,.11,.16),vec3(.008,.018,.05),smoothstep(0.,.55,y));
 nt+=vec3(.10,.17,.24)*pow(s,14.)+vec3(3.,3.3,3.6)*smoothstep(.9994,.9996,s);
 vec2 sp=d.xz/(abs(y)+.25)*90.;float st=hs(floor(sp));vec2 sf=fract(sp)-.5;
 nt+=step(.985,st)*smoothstep(.22,0.,length(sf))*(st-.98)*70.*smoothstep(.03,.3,y)*(.6+.4*sin(uTime*2.+st*900.));
 if(y>0.){vec2 p=d.xz/(y+.13)*1.15+uTime*.004;float c=smoothstep(.46,.86,fb(p*vec2(.8,1.5)))*smoothstep(0.,.16,y)*(1.-smoothstep(.5,.95,y)*.5);
  nt=mix(nt,vec3(.03,.055,.085),c*.7);}
 vec3 bg=mix(day,nt,uNight),acc=vec3(0.);float left=1.;
 if(y<.32){vec2 ring=normalize(d.xz+1e-5);
 for(int i=6;i>=0;i--){float k=float(i);if(y>.150-k*.040+.10)continue; // nearest first, stop once covered
  float h=.150-k*.040+(fb(ring*(2.1+k*.9)+k*19.3+7.)-.5)*(.19-k*.017);float h0=h;
  if(i>2&&abs(y-h)<.02)h+=(fb(ring*(70.+k*8.)+k)-.5)*(.004+.0032*(k-2.))+(vn(ring*(190.-k*10.)+k)-.5)*.0016*k;
  float m=smoothstep(h+.0016,h-.0016,y);if(m<=0.)continue;float mist=smoothstep(h0-.06-.01*k,h0+.004,y);
  vec3 far=mix(vec3(.34,.38,.50),vec3(.022,.042,.030),pow(k/6.,.8));
  far=mix(mix(mix(vec3(.42,.46,.58),vec3(1.0,.58,.34),pow(s,3.)),far,.40+.03*k),far,mist)+vec3(.9,.38,.11)*pow(s,8.)*max(.34-k*.055,0.);
  vec3 nf=mix(vec3(.05,.10,.14),vec3(.008,.018,.022),k/6.);
  acc+=left*m*mix(far,mix(nf*1.7,nf,mist),uNight);left*=1.-m;if(left<.004)break;}}
 gl_FragColor=vec4(acc+bg*left,1.);}`;

const DOWN=`varying vec2 vUv;uniform sampler2D t;uniform vec2 px;void main(){
 vec3 c=texture2D(t,vUv).rgb*4.;c+=texture2D(t,vUv+px).rgb+texture2D(t,vUv-px).rgb+texture2D(t,vUv+vec2(px.x,-px.y)).rgb+texture2D(t,vUv+vec2(-px.x,px.y)).rgb;
 gl_FragColor=vec4(min(c/8.,vec3(24.)),1.);}`;
const UP=`varying vec2 vUv;uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);
 c+=texture2D(t,vUv+vec2(-1.,-1.)*px).rgb+texture2D(t,vUv+vec2(1.,-1.)*px).rgb+texture2D(t,vUv+vec2(-1.,1.)*px).rgb+texture2D(t,vUv+vec2(1.,1.)*px).rgb;
 c+=2.*(texture2D(t,vUv+vec2(0.,-1.)*px).rgb+texture2D(t,vUv+vec2(0.,1.)*px).rgb+texture2D(t,vUv+vec2(-1.,0.)*px).rgb+texture2D(t,vUv+vec2(1.,0.)*px).rgb);
 c+=4.*texture2D(t,vUv).rgb;gl_FragColor=vec4(mix(texture2D(b,vUv).rgb,c/16.,k),1.);}`;
const RAYS=`varying vec2 vUv;uniform sampler2D t,z;uniform vec2 sun;uniform float on;void main(){vec2 d=(sun-vUv)/30.;vec2 p=vUv;
 float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);p+=d*j;vec3 s=vec3(0.);float w=1.;
 for(int i=0;i<30;i++){vec2 q=clamp(p,.002,.998);float sky=step(.9998,texture2D(z,q).r);vec3 c=texture2D(t,q).rgb;s+=sky*min(c*c,vec3(5.))*w*smoothstep(.55,.0,distance(p,sun));w*=.955;p+=d;}
 gl_FragColor=vec4(s/30.*on,1.);}`;

const AO=`varying vec2 vUv;uniform sampler2D z;uniform mat4 pi;uniform vec2 res;uniform float ps;
vec3 vp(vec2 u){vec4 c=pi*vec4(u*2.-1.,texture2D(z,u).r*2.-1.,1.);return c.xyz/c.w;}
void main(){float d0=texture2D(z,vUv).r;if(d0>.9998){gl_FragColor=vec4(1.);return;}vec3 p=vp(vUv);vec2 e=1./res;
 vec3 r=vp(vUv+vec2(e.x,0.))-p,l=p-vp(vUv-vec2(e.x,0.)),t=vp(vUv+vec2(0.,e.y))-p,b=p-vp(vUv-vec2(0.,e.y));
 vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
 float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,o=0.;
 for(int i=0;i<16;i++){float f=(float(i)+.5)/16.,rw=mix(.06,1.5,f*f);float g=a+float(i)*2.39996;vec2 q=vUv+vec2(cos(g),sin(g)*res.x/res.y)*rw*ps/-p.z;
  vec3 v=vp(q)-p;float L=length(v);o+=max(dot(n,v)/L-.10,0.)*smoothstep(rw*2.2+.1,rw*.6,L);}
 gl_FragColor=vec4(pow(clamp(1.-o/16.*2.3,0.,1.),1.35));}`;

// Final pass: depth of field, light shafts, bloom, film curve, then real lens refraction under every glass element.
const GLASSN=16;
const FINAL=`varying vec2 vUv;uniform sampler2D t,d1,d2,d3,bl,ry,z,ao;uniform vec2 res;uniform float near,far,foc,dof,uTime,uNight,dpr;
uniform vec4 R[${GLASSN}];uniform vec3 Q[${GLASSN}];uniform int n;
float lin(float d){return near*far/(far-d*(far-near));}
vec3 tent(sampler2D s,vec2 u,vec2 p){return (texture2D(s,u).rgb*4.+2.*(texture2D(s,u+vec2(p.x,0.)).rgb+texture2D(s,u-vec2(p.x,0.)).rgb+texture2D(s,u+vec2(0.,p.y)).rgb+texture2D(s,u-vec2(0.,p.y)).rgb)
 +texture2D(s,u+p).rgb+texture2D(s,u-p).rgb+texture2D(s,u+vec2(p.x,-p.y)).rgb+texture2D(s,u+vec2(-p.x,p.y)).rgb)/16.;}
// AgX film curve: bright colour rolls off to white the way a camera does
vec3 agx(vec3 v){v=mat3(.842479,.0423283,.0423757,.0784336,.878469,.0784336,.0792237,.0791661,.879143)*max(v,1e-6);
 v=clamp((log2(v)+12.47393)/16.5,0.,1.);vec3 a=v*v,b=a*a;v=15.5*b*a-40.14*b*v+31.96*b-6.868*a*v+.4298*a+.1191*v-.00232;
 float l=dot(v,vec3(.2126,.7152,.0722));v=pow(max(v,0.),vec3(1.26));v=l+(v-l)*1.5;
 v=mat3(1.19688,-.0528969,-.0529716,-.0980209,1.1519,-.0980434,-.0990297,-.0989612,1.15107)*v;return clamp(v,0.,1.);}
float occ(vec2 u){float z0=lin(texture2D(z,u).r),s=0.,w=0.;vec2 e=2./res;for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){vec2 q=u+(vec2(x,y)-.5)*e;float k=exp(-abs(lin(texture2D(z,q).r)-z0)*3.);s+=texture2D(ao,q).r*k;w+=k;}return s/max(w,1e-4);}
vec3 grade(vec3 c,vec2 u){c=mix(c,texture2D(bl,u).rgb,.05+.095*uNight)+texture2D(ry,u).rgb*vec3(.13,.08,.042)*(1.-.6*uNight);
 vec2 v=u-.5;c*=1.-dot(v,v)*.62;c=agx(c*mix(1.5,1.35,uNight));return mix(c,c*c*(3.-2.*c),mix(.42,.12,uNight));}
vec3 view(vec2 u){float d=lin(texture2D(z,u).r);float c=clamp(abs(d-foc)/d*dof,0.,1.);vec3 a=texture2D(t,u).rgb*mix(1.,occ(u),exp(-d*.012));if(c<.03)return a;
 vec3 b1=tent(d1,u,2./res),b2=tent(d2,u,4./res),b3=tent(d3,u,8./res);
 return c<.33?mix(a,b1,c*3.):c<.66?mix(b1,b2,c*3.-1.):mix(b2,b3,c*3.-2.);}
float box(vec2 p,vec4 r,float q){vec2 a=abs(p-r.xy)-r.zw+q;return min(max(a.x,a.y),0.)+length(max(a,0.))-q;}
vec2 field(vec2 p){float d=1e5,big=0.,al=0.;for(int i=0;i<${GLASSN};i++){if(i>=n)break;float e=box(p,R[i],Q[i].x);
 if(e<d+14.*dpr){float k=14.*dpr;float h=clamp(.5+.5*(d-e)/k,0.,1.);d=mix(d,e,h)-k*h*(1.-h)*.6;}else d=min(d,e);}return vec2(d,0.);}
void main(){vec2 p=vUv*res;vec3 col=grade(view(vUv),vUv);
 float d=field(p).x;
 if(d<26.*dpr&&n>0){
  float al=0.,big=0.;float m=1e5;for(int i=0;i<${GLASSN};i++){if(i>=n)break;float e=box(p,R[i],Q[i].x);if(e<m){m=e;al=Q[i].y;big=Q[i].z;}}
  col*=1.-.24*al*smoothstep(26.*dpr,0.,d)*step(0.,d);
  if(d<1.){float e=1.5;vec2 g=vec2(field(p+vec2(e,0.)).x-field(p-vec2(e,0.)).x,field(p+vec2(0.,e)).x-field(p-vec2(0.,e)).x);g/=max(length(g),1e-4);
   float bev=mix(17.,30.,big)*dpr,k=clamp(-d/bev,0.,1.),hh=sqrt(max(1.-(1.-k)*(1.-k),0.)),sl=(1.-k)/max(hh,.22);
   vec2 off=-g*sl*mix(13.,26.,big)*dpr/res;vec2 u=vUv+off,ca=-g*sl*2.6*dpr/res;
   vec3 s;vec2 q3=9./res,q2=5./res;float fr=mix(.62,1.,big);
   #define TAP(U) mix(mix(texture2D(t,U).rgb,tent(d2,U,q2),.75),tent(d3,U,q3),fr)
   s=vec3(TAP(u-ca).r,TAP(u).g,TAP(u+ca).b);
   s=grade(s,u);float lum=dot(s,vec3(.3,.6,.1));
   s=mix(vec3(lum),s,1.22);s=mix(s,s*vec3(.36,.40,.40)+vec3(.02,.026,.026),mix(.72,.98,big));
   float rim=smoothstep(2.4*dpr,0.,abs(d+1.4*dpr)),lt=dot(g,normalize(vec2(-.55,.83)));
   s+=vec3(1.,.97,.92)*(rim*(.16+.62*pow(abs(lt),2.4))+pow(1.-k,3.)*(.05+.17*max(lt,0.)));
   col=mix(col,s,al*smoothstep(.8,-.8,d));}
 }
 col+=(fract(sin(dot(gl_FragCoord.xy+fract(uTime)*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.022;
 gl_FragColor=vec4(col,1.);}`;
