// A photographic stage: real fabrics and skin, one soft key with its shadow, a candle, a fast lens, film.
import {program,SCREEN,NOISE,hex} from '../story/kit.js';import {V} from '../story/stage.js';
const persp=(f,asp,n,r)=>[f/asp,0,0,0,0,f,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0];
const view=(e,a,r=0)=>{const z=V.n(V.s(e,a)),x0=V.n(V.x(Math.abs(z[1])>.98?[0,0,-1]:[0,1,0],z)),y0=V.x(z,x0),x=V.a(V.k(x0,Math.cos(r)),V.k(y0,Math.sin(r))),y=V.x(z,x);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.d(x,e),-V.d(y,e),-V.d(z,e),1];};
export const mul=(a,b)=>{const o=[];for(let c=0;c<4;c++)for(let r=0;r<4;r++)o.push(a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3]);return o;};
export const ID=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
// Texture layers: 0 walnut 1 asphalt 2 leather 3 pavement 4 jersey 5 parquet 6 carpet 7 plaster 8 herringbone 9 brick 10 corduroy 11 linen 12 plaid
// name: tint, layer (-1 none), metres per tile, roughness (0 takes it from the texture), metal, keep the texture's own colour, sheen
const M0={wall:['#8d7a60',7,1.6,.85],brick:['#ffffff',9,1.15,.9,0,1],floor:['#8d8d8d',5,1.5,.38,0,1],rug:['#42130f',6,.9,.95,0,0,.12],wood:['#5a3a22',0,1.1,.42],wood2:['#7a5230',0,.8,.38],dark:['#1d130d',0,.8,.5],cloth:['#cfc4ac',11,.34,.85,0,0,.25],linen:['#b9b4aa',11,.5,.88,0,0,.3],pinkw:['#b9a08e',7,1.7,.85],plain:['#ffffff',-1,1,.6],paper:['#ffffff',11,.20,.82],cover:['#ffffff',2,.22,.5],gloss:['#ffffff',-1,1,.16],china:['#ddd6c8',-1,1,.12],silver:['#f4eee2',-1,1,.30,1],gold:['#c9963c',-1,1,.22,1],iron:['#1a1817',-1,1,.35,.6],wax:['#d9ceb0',-1,1,.5],bottle:['#0b140b',-1,1,.06],wine:['#2a0206',-1,1,.05],glass:['#dfe8e4',-1,1,.03],water:['#aab4c4',-1,1,.1],leaf:['#25351a',2,.1,.5],petal:['#ffffff',-1,1,.7,0,0,.6],pasta:['#c99a3c',-1,1,.35],sauce:['#7a1208',-1,1,.28],skin:['#c08a68',-1,1,.5],street:['#8c8c90',1,2.4,.6],pave:['#8c8880',3,1.9,.6],black:['#0b0a0a',8,.3,.9],acetate:['#0b0807',-1,1,.12],carpaint:['#ffffff',-1,1,.28],glow:['#ffffff',-1,1,1]};
export const MAT={};Object.keys(M0).forEach((k,i)=>{const [t,l=-1,s=1,r=.6,m=0,keep=0,sh=0]=M0[k];MAT[k]={i,t:hex(t).map(x=>x**2.2),l,s,r,m,keep,sh};});
// names the script itself uses
const ALIAS={ink:['black'],shoe:['black'],cab:['carpaint','#8a5c0a'],street2:['carpaint','#14161b'],bulb:['glow','#fff0c8',3]};
const LIGHT=`uniform vec3 uEye,uL,uKey,uAt,uAb,uCc,uRd,uRc,uFog;uniform vec4 uC;uniform float uFd,uTime;uniform mat4 uLm;uniform highp sampler2DShadow s;uniform int uGobo;
const float PI=3.14159;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float shade(vec3 w,vec3 n){vec4 q=uLm*vec4(w+n*.012,1);vec3 u=q.xyz/q.w*.5+.5;if(q.w<0.||max(abs(u.x-.5),abs(u.y-.5))>.5)return 0.;float a=ign(gl_FragCoord.xy)*6.283,t=0.;for(int i=0;i<14;i++){float r=sqrt((float(i)+.5)/14.)*.0062,b=a+float(i)*2.4;t+=texture(s,vec3(u.xy+vec2(cos(b),sin(b))*r,u.z-.0009));}t/=14.;
 if(uGobo==1){vec2 g=u.xy-.5;g.x-=g.y*.12;float e=.02;t*=smoothstep(.41,.41-e,abs(g.x))*smoothstep(.46,.46-e,abs(g.y))*smoothstep(.008,.02,abs(g.x+.27));}else t*=smoothstep(.5,.30,length(u.xy-.5));return t;}
// a room as a reflection sees it: warm above, dark below, the key as a soft window
vec3 env(vec3 r,float ro,vec3 w){float k=mix(140.,3.,sqrt(ro)),g=mix(1.,.16,sqrt(ro));vec3 c=mix(uAb,uAt,smoothstep(-.6,.8,r.y));c+=uKey*.8*g*exp(k*(dot(r,normalize(uL-w))-1.));c+=uRc*.5*g*exp(k*.4*(dot(r,uRd)-1.));vec3 d=uC.xyz-w;c+=uCc*uC.w*1.5*g*exp(k*1.6*(dot(r,normalize(d))-1.));return c;}
struct Sf{vec3 b,n,ng;float r,m,sh,ss,ao;};
float D(float nh,float a){float q=nh*nh*(a*a-1.)+1.;return a*a/(PI*q*q);}
vec3 spec(Sf q,vec3 v,vec3 l,vec3 f0,float nl){vec3 h=normalize(v+l);float a=q.r*q.r,nh=max(dot(q.n,h),0.),nv=max(dot(q.n,v),.02),k=a*.5+.01,vh=max(dot(v,h),0.);float G=.25/((nl*(1.-k)+k)*(nv*(1.-k)+k));float d=D(nh,a);if(q.ss>0.)d=mix(d,D(nh,a*.42),.22);return (f0+(1.-f0)*pow(1.-vh,5.))*d*G*nl;}
vec3 diff(Sf q,vec3 l,float sh){float nl=dot(q.n,l);if(q.ss<=0.)return vec3(max(nl,0.)*sh);
 // light bleeds red through skin, past the terminator and past the shadow's edge
 float ng=dot(q.ng,l);vec3 w=vec3(.42,.16,.10)*q.ss,x=mix(vec3(nl),vec3(ng),vec3(.75,.35,.15));vec3 t=clamp((x+w)/(1.+w),0.,1.);return t*t*(1.+.35*w)*pow(vec3(max(sh,.0001)),vec3(.62,.92,1.));}
vec3 lit(Sf q,vec3 w){vec3 v=normalize(uEye-w),f0=mix(vec3(q.ss>0.?.028:.04),q.b,q.m),kd=q.b*(1.-q.m),c=vec3(0);
 vec3 l=normalize(uL-w);float nl=max(dot(q.n,l),0.),sh=shade(w,q.ng);c+=uKey*(kd*diff(q,l,sh)+spec(q,v,l,f0,nl)*sh);
 vec3 d=uC.xyz-w;float r=length(d),at=uC.w/(.06+r*r);l=d/r;c+=uCc*at*(kd*diff(q,l,1.)*.9+spec(q,v,l,f0,max(dot(q.n,l),0.)));
 l=uRd;nl=max(dot(q.n,l),0.);c+=uRc*(kd*diff(q,l,1.)+spec(q,v,l,f0,nl))*smoothstep(-.2,.6,dot(q.ng,l))*q.ao;
 c+=kd*mix(uAb,uAt,q.n.y*.5+.5)*q.ao*(q.ss>0.?vec3(1.08,.98,.94):vec3(1));
 float nv=max(dot(q.n,v),0.);vec4 t=q.r*vec4(-1,-.0275,-.572,.022)+vec4(1,.0425,1.04,-.04);float a4=min(t.x*t.x,exp2(-9.28*nv))*t.x+t.y;vec2 ab=vec2(-1.04,1.04)*a4+t.zw;c+=env(reflect(-v,q.n),q.r,w)*(f0*ab.x+ab.y)*q.ao*smoothstep(-.9,.1,dot(reflect(-v,q.n),q.ng)+.2);
 c+=kd*q.sh*pow(1.-nv,3.)*(uKey*.25*sh+uAt);return c;}
vec3 fog(vec3 c,vec3 w){return mix(uFog,c,exp(-uFd*length(uEye-w)));}
`;
export function stage(canvas,{pics}){
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});if(!gl)throw Error('WebGL 2 needed');if(!gl.getExtension('EXT_color_buffer_float'))throw Error('float targets needed');const af=gl.getExtension('EXT_texture_filter_anisotropic');gl.getExtension('OES_texture_float_linear');
  let D=[],G=[],id=0,sd=77;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,cols={},rgb=c=>typeof c!=='string'?c:cols[c]||(cols[c]=hex(c).map(x=>x**2.2));
  // [material, colour, glow]; a plain string is a material in its own colour
  const mat=m=>{const [k,c,g=0]=Array.isArray(m)?m:ALIAS[m]||[m],q=MAT[k]||MAT.plain;return {o:k==='glass'||k==='water'?G:D,c:c?rgb(c):q.t,i:q.i,g};};
  const pv=(q,p,n)=>q.o.push(p[0],p[1],p[2],n[0],n[1],n[2],q.c[0],q.c[1],q.c[2],q.g,q.i);
  const nrm=(a,b,c)=>V.n(V.x(V.s(b,a),V.s(c,a)));
  const face=(P,m,g)=>{const q=mat(m),n=nrm(P[0],P[1],P[2]);if(g)q.g=g;for(let k=1;k+1<P.length;k++)for(const p of [P[0],P[k],P[k+1]])pv(q,p,n);};
  // grid of rings with smooth normals; o.flat keeps the facets, o.open leaves the ends off, o.seam: the rings are strips
  const loft=(R,m,o={})=>{const q=mat(m),n=R[0].length,N=R.map((r,i)=>r.map((p,j)=>{const a=R[Math.max(0,i-1)][j],b=R[Math.min(R.length-1,i+1)][j],c=r[o.seam?Math.max(0,j-1):(j+n-1)%n],d=r[o.seam?Math.min(n-1,j+1):(j+1)%n];return V.n(V.x(V.s(d,c),V.s(b,a)));}));
    for(let i=0;i+1<R.length;i++)for(let j=0;j<(o.seam?n-1:n);j++){const k=(j+1)%n,I=[[i,j],[i,k],[i+1,k],[i,j],[i+1,k],[i+1,j]];const f=o.flat&&nrm(R[i][j],R[i][k],R[i+1][k]);for(const [a,b] of I)pv(q,R[a][b],f||N[a][b]);}
    if(!o.open&&!o.seam)for(const r of [R[0],R[R.length-1]])face(r,m);};
  // boxes lose their edges, as real ones do
  const bx=(P,s,m,g=0,bv)=>{const q=mat(m);if(g)q.g=g;const b=Math.min(bv??.006,Math.min(...s)*.3),h=s.map(x=>x/2);for(let a=0;a<3;a++)for(const e of [-1,1]){const u=(a+1)%3,v=(a+2)%3,at=(x,y,z)=>{const c=[0,0,0];c[a]=e*(h[a]-z);c[u]=x;c[v]=y;return P(c);},n0=V.n(V.s(at(0,0,0),at(0,0,1))),U=V.n(V.s(at(1,0,0),at(0,0,0))),W=V.n(V.s(at(0,1,0),at(0,0,0)));
      const A=[-h[u],-h[u]+b,h[u]-b,h[u]],B=[-h[v],-h[v]+b,h[v]-b,h[v]];const c=[[A[1],B[1]],[A[2],B[1]],[A[2],B[2]],[A[1],B[2]]].map(([x,y])=>at(x,y,0));for(const i of [0,1,2,0,2,3])pv(q,c[i],n0);
      if(b>.0012)for(const [x0,y0,x1,y1,d] of [[A[1],B[1],A[2],B[1],V.k(W,-1)],[A[2],B[1],A[2],B[2],U],[A[2],B[2],A[1],B[2],W],[A[1],B[2],A[1],B[1],V.k(U,-1)]]){const p=at(x0,y0,0),r=at(x1,y1,0),k=V.k(V.s(V.k(d,1),n0),b*.5),n1=V.n(V.a(n0,d)),p1=V.a(p,k),r1=V.a(r,k);for(const [z,nn] of [[p,n0],[r,n0],[r1,n1],[p,n0],[r1,n1],[p1,n1]])pv(q,z,nn);}}};
  const box=(c,s,m,yaw=0,g=0,bv)=>{const C=Math.cos(yaw),S=Math.sin(yaw);bx(([x,y,z])=>[c[0]+x*C+z*S,c[1]+y,c[2]-x*S+z*C],s,m,g,bv);};
  const circ=(c,d,r,n)=>{d=V.n(d);const u=V.n(V.x(d,Math.abs(d[1])>.9?[0,0,1]:[0,1,0])),v=V.x(d,u);return Array.from({length:n},(_,i)=>{const t=i/n*Math.PI*2;return [0,1,2].map(k=>c[k]+(u[k]*Math.cos(t)+v[k]*Math.sin(t))*r);});};
  const prism=(a,b,ra,rb,n,m)=>{if(m==='skinW')return;const d=V.s(b,a);loft([circ(a,d,ra,n),circ(b,d,rb,n)],m);};
  const tube=(P,r,n,m)=>loft(P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)];return circ(p,V.s(b,a),typeof r==='function'?r(i/(P.length-1)):r,n);}),m);
  const round=(x,y,z,r,n=28,k=1)=>Array.from({length:n},(_,i)=>{const t=i/n*Math.PI*2;return [x+Math.cos(t)*r,y,z-Math.sin(t)*r*k];});
  const lathe=(x,z,L,m,n=32)=>loft(L.map(([y,r])=>round(x,y,z,Math.max(r,.0003),n)),m,{open:1});
  const wall=(o,ux,n)=>{const P=(u,v,w)=>[0,1,2].map(k=>o[k]+u*ux[k]+(k===1?v:0)+w*n[k]);return {P,quad:(u,v,su,sv,w,m,g=0)=>face([P(u-su/2,v-sv/2,w),P(u+su/2,v-sv/2,w),P(u+su/2,v+sv/2,w),P(u-su/2,v+sv/2,w)],m,g),box:([u,v,w],s,m,g=0,bv)=>bx(([x,y,z])=>P(u+x,v+y,w+z),s,m,g,bv)};};
  // ---- textures
  const tex=(img,srgb,wrap)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,srgb?gl.SRGB8_ALPHA8:gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(af)gl.texParameterf(gl.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,8);if(!wrap)for(const w of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);return t;};
  const arr=(L,srgb)=>{const t=gl.createTexture(),n=L[0].width;gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,Math.log2(n)+1,srgb?gl.SRGB8_ALPHA8:gl.RGBA8,n,n,L.length);L.forEach((p,i)=>gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,n,n,1,gl.RGBA,gl.UNSIGNED_BYTE,p));gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(af)gl.texParameterf(gl.TEXTURE_2D_ARRAY,af.TEXTURE_MAX_ANISOTROPY_EXT,8);return t;};
  const TD=arr(pics.t,true),TN=arr(pics.n,false),T={};for(const k in pics)if(k!=='t'&&k!=='n')T[k]=tex(pics[k],!/jacket|knit/.test(k),false);
  // ---- programs
  const pvs=`layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 c;layout(location=3) in vec2 g;uniform mat4 M,O;out vec3 w,k,vn,lp;out float gw;flat out int mi;void main(){vec4 q=O*vec4(p,1);w=q.xyz;lp=p;vn=mat3(O)*n;k=c;gw=g.x;mi=int(g.y+.5);gl_Position=M*q;}`;
  const n0=Object.keys(MAT).length,ARR='precision highp sampler2DArray;uniform sampler2DArray TD,TN;';
  const ZP=program(gl,pvs,`in vec3 w;in float gw;out vec4 o;void main(){if(gw>0.)discard;o=vec4(1);}`);
  const P=program(gl,pvs,`${ARR}in vec3 w,k,vn,lp;in float gw;flat in int mi;uniform vec4 uA[${n0}],uB[${n0}];uniform int uWet,uClip;uniform sampler2D uMir;uniform vec2 uR;out vec4 o;${NOISE}${LIGHT}
   void main(){if(uClip==1&&w.y<.02)discard;vec3 v=normalize(uEye-w),ng=normalize(vn);if(dot(ng,v)<0.)ng=-ng;vec4 A=uA[mi],B=uB[mi];float L=A.x;Sf q;q.b=k;q.n=ng;q.ng=ng;q.r=A.z;q.m=A.w;q.sh=B.y;q.ss=0.;q.ao=1.;
    if(gw>0.){o=vec4(fog(k*gw,w),1);return;}
    if(L>=0.){vec3 a=abs(ng),x=(uWet==2?lp:w)/A.y;vec2 uv=a.y>a.x&&a.y>a.z?x.xz:a.x>a.z?x.zy:x.xy;vec3 tx=a.y>a.x&&a.y>a.z?vec3(1,0,0):a.x>a.z?vec3(0,0,1):vec3(1,0,0),ty=a.y>a.x&&a.y>a.z?vec3(0,0,1):vec3(0,1,0);
     if(L==0.||L==5.){if(a.y<.6)uv=uv.yx,tx=ty;}
     vec3 t=texture(TD,vec3(uv,L)).rgb,av=textureLod(TD,vec3(.5,.5,L),9.).rgb;q.b=B.x>.5?t*k:k*t/max(av,vec3(.02));vec3 d=texture(TN,vec3(uv,L)).rgb;vec2 e=(d.xy-.5)*2.;q.n=normalize(ng+(tx*e.x+normalize(cross(ng,tx))*e.y*-1.)*.8);q.r=mix(A.z,clamp(A.z+(d.z-.5)*.5,.08,1.),.8);
     // years of use: patches darker and patches shinier
     float y=fb(w.xy*1.7+w.zx*1.3);q.b*=.80+.4*y;}
    if(uWet==1&&w.y<.03&&ng.y>.9){float pd=smoothstep(.40,.62,fb(w.xz*vec2(.8,.55)+3.)),rp=sin(0.);vec2 j=q.n.xz*mix(.05,.006,pd);q.b*=mix(.42,.22,pd);q.r=mix(.34,.05,pd);q.n=normalize(mix(q.n,ng,pd*.95));vec3 c=lit(q,w);vec2 s=gl_FragCoord.xy/uR;s.x+=j.x*2.;vec3 m=vec3(0);float lo=mix(3.2,.6,pd);for(int i=0;i<5;i++)m+=textureLod(uMir,vec2(s.x,s.y+j.y*3.+(float(i)-2.)*mix(.018,.002,pd)),lo).rgb*.2;float f=.04+.96*pow(1.-max(dot(ng,v),0.),5.);c+=m*mix(f*.75+.06,f+.10,pd);o=vec4(fog(c,w),1);return;}
    o=vec4(fog(lit(q,w),w),1);}`);
  const GP=program(gl,pvs,`in vec3 w,k,vn,lp;in float gw;flat in int mi;uniform int uWater;out vec4 o;${LIGHT}void main(){vec3 v=normalize(uEye-w),n=normalize(vn);if(mi==uWater){o=vec4(k*(uAt*2.+uKey*.35+uRc*.2)*gw,0.);return;}if(dot(n,v)<0.)n=-n;Sf q;q.b=vec3(0);q.n=n;q.ng=n;q.r=.045;q.m=0.;q.sh=0.;q.ss=0.;q.ao=1.;float nv=dot(n,v),f=.04+.96*pow(1.-nv,4.);vec3 c=env(reflect(-v,n),.03,w)*f*1.2+lit(q,w)*.6;float a=mix(.05,.42,pow(1.-nv,2.5));o=vec4(c,a);}`);
  const bones=80;
  const svs=`layout(location=0) in vec3 p;layout(location=1) in vec4 n;layout(location=2) in vec2 t;layout(location=3) in uvec4 bi;layout(location=4) in vec4 bw;layout(location=5) in vec3 m0;layout(location=6) in vec3 m1;uniform mat4 M;uniform vec4 uBn[${bones*3}];uniform vec2 uMo;uniform vec4 uArm[2];uniform float uPuff;uniform vec3 uWaist;out vec3 w,vn,rp,tg;out vec2 uv;flat out int part;out float along;
   vec3 X(vec4 q){vec3 r=vec3(0);for(int i=0;i<4;i++){int b=int(bi[i])*3;r+=bw[i]*vec3(dot(uBn[b],q),dot(uBn[b+1],q),dot(uBn[b+2],q));}return r;}
   void main(){part=int(n.w*127.+.5);vec3 q=p+(m0*uMo.x+m1*uMo.y)*.16383+n.xyz*uPuff;q.xz=mix(q.xz,vec2(0.,uWaist.z),uWaist.y*exp(-pow((p.y-uWaist.x)/.085,2.))*step(abs(p.x),.26));rp=p;uv=t;w=X(vec4(q,1));vn=X(vec4(n.xyz,0));vec3 dn=vec3(0,-1,0)-n.xyz*-n.y;tg=X(vec4(dn+vec3(0,0,.0001),0));int s=p.x>0.?0:1;along=part==1?dot(p-vec3(uArm[0].xyz)*vec3(s==0?1.:-1.,1.,1.),uArm[1].xyz*vec3(s==0?1.:-1.,1.,1.)):p.y;gl_Position=M*vec4(w,1);}`;
  const ZS=program(gl,svs,`in vec2 uv;in vec3 rp;flat in int part;in float along;uniform float uSleeve;uniform sampler2D t0;uniform int uKind,uHide;uniform vec2 uCut;out vec4 o;void main(){if(!(part==2&&(uHide&8)!=0)&&(rp.y<uCut.x||rp.y>uCut.y)||(uHide>>part&1)==1||(part==1&&uSleeve>0.&&along>uSleeve))discard;if(uKind==3||uKind==5)if(texture(t0,uv).a<.5)discard;o=vec4(1);}`);
  // kinds: 0 skin 1 cloth 2 eye 3 hair cards 4 mouth 5 brows, lashes 6 coat skirt 7 shoes
  const B=program(gl,svs,`${ARR}in vec3 w,vn,rp,tg;in vec2 uv;flat in int part;in float along;uniform sampler2D t0;uniform int uKind,uHide,uBreton,uSheet;uniform vec2 uCut;uniform vec4 uTint[3],uFab[3];uniform vec3 uHair,uHead,uBald,uMouth;uniform float uAge,uFlat,uSleeve;out vec4 o;${NOISE}${LIGHT}
   vec3 bump(vec3 n,float h,float k){vec3 a=dFdx(w),b=dFdy(w);vec3 r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);return normalize(abs(d)*n-k*sign(d)*(dFdx(h)*r1+dFdy(h)*r2));}
   vec3 tn(vec3 n,vec2 u,vec2 e){vec3 a=dFdx(w),b=dFdy(w);vec2 c=dFdx(u),d=dFdy(u);vec3 p2=cross(b,n),p1=cross(n,a);vec3 T=p2*c.x+p1*d.x,S=p2*c.y+p1*d.y;float m=inversesqrt(max(max(dot(T,T),dot(S,S)),1e-12));return normalize(n+(T*e.x+S*e.y)*m);}
   vec3 fabric(inout Sf q,vec4 tint,vec4 fb_,vec2 u){float L=tint.w;vec2 x=u*fb_.x;vec3 t=texture(TD,vec3(x,L)).rgb,av=textureLod(TD,vec3(.5,.5,L),9.).rgb,d=texture(TN,vec3(x,L)).rgb;q.n=tn(q.n,x,(d.xy-.5)*vec2(1.5,-1.5));q.r=fb_.y;q.sh=fb_.w;return L==12.?t*tint.rgb:tint.rgb*t/max(av,vec3(.02));}
   void main(){if(!(part==2&&(uHide&8)!=0)&&(rp.y<uCut.x||rp.y>uCut.y)||(uHide>>part&1)==1||(part==1&&uSleeve>0.&&along>uSleeve))discard;vec3 v=normalize(uEye-w),n=normalize(vn);bool back=dot(n,v)<0.;Sf q;q.r=.5;q.m=0.;q.sh=0.;q.ss=0.;q.ao=1.;float al=1.;
    if(uKind==0){if(back&&dot(n,v)<-.3)discard;vec3 t=texture(t0,uv).rgb;float h=dot(t,vec3(.3,.6,.1));q.ng=n;
      vec3 r=rp-uHead;float crown=step(.5,uBald.x)*step(uBald.x,1.5)*smoothstep(.030,.062,r.y+r.z*-.05)*step(r.y,.3);crown*=smoothstep(.13,.03,r.z)*1.;vec3 bare=vec3(.62,.36,.245)*(.93+.14*fb(rp.xz*60.));t=mix(t,bare,crown);h=mix(h,.4+.02*n2(rp.xz*900.),crown);
      q.r=.5;
      if(uBald.x>2.5){float sc=max(smoothstep(.052,.068,r.y)*step(-.05,r.z),smoothstep(-.070,-.085,r.z)*smoothstep(-.05,-.03,r.y));t=mix(t,vec3(.30,.18,.07),sc*.8);}
      else if(uBald.x>1.5){float sc=max(smoothstep(.050,.062,r.y)*step(-.06,r.z),smoothstep(-.075,-.095,r.z)*smoothstep(-.06,-.04,r.y)*smoothstep(.105,.085,abs(r.x)));t=mix(t,vec3(.055,.016,.008),sc);
        // lipstick, where the lips already are
        vec2 l=(rp-uMouth).xy/vec2(.027,.0115);float li=smoothstep(1.15,.75,length(l))*smoothstep(.16,.27,t.r-t.g);t=mix(t,vec3(.40,.035,.030)*(.5+.9*h),li*.85);t=mix(t,t*vec3(1.08,.86,.84),.35*exp(-pow(length((abs(rp.xy-vec2(0,uMouth.y+.034))-vec2(.044,0.))/vec2(.016,.014)),2.)));}
      h+=.07*n2(uv*1500.)+.05*n2(uv*700.);q.n=bump(n,h,.0011*uAge);float red=smoothstep(.05,.22,t.r-t.g);q.b=t*vec3(1.,.94,.90)*.98;q.r=mix(.50,.40,smoothstep(.1,.05,abs(r.y-.0)+abs(r.x)));q.ss=1.;
      if(uSheet==0&&rp.y<.34){q.ss=0.;q.b=vec3(.012);q.r=.85;}
      if(uSheet==1&&rp.y<uBald.z&&abs(rp.x)<.24&&rp.y>.8){q.ss=0.;q.b=vec3(.42,.40,.36);q.r=.9;}
    }else if(uKind==1||uKind==6){q.ng=back?-n:n;q.n=q.ng;int i=uKind==6?0:part;vec3 m=uKind==6?vec3(.5,.5,uFab[0].z):texture(t0,uv).rgb;if(uKind==1)q.n=tn(q.n,uv,(m.rg-.5)*vec2(2.2,-2.2)*uFlat);vec2 u=uKind==6?vec2(uv.x*1.1,rp.y):uv;vec3 c=fabric(q,uTint[i],uFab[i],u);q.b=c*clamp(mix(1.,m.b/uFab[i].z,uFlat),.25,1.6);q.ao=clamp(mix(1.,m.b/uFab[i].z,uFlat),.4,1.);
      if(uSheet==1)q.n=tn(q.n,uv,vec2(fb(rp.xy*vec2(40.,9.))-.5,fb(rp.xy*vec2(30.,12.)+9.)-.5)*1.6);
      if(uBreton==1&&i<2){float y=i==1?along+.030:uBald.y-along,yo=i==1?.10:.085,z=(y-yo)/.041;z+=(fb(uv*300.)-.5)*.05;float a=fwidth(z),s=smoothstep(a,-a,abs(fract(z)-.5)-.21)*step(yo,y);q.b=mix(q.b,vec3(.006,.006,.009),s);q.sh*=1.-s;}
      if(back)q.b*=.5;
    }else if(uKind==2){vec4 t=texture(t0,uv);if(t.a<.5)discard;q.ng=n;q.n=n;q.b=mix(vec3(dot(t.rgb,vec3(.33))),t.rgb,.45)*.50;q.r=.05;q.ao=.8;q.ss=.4;}
    else if(uKind==4){q.ng=n;q.n=n;q.b=texture(t0,uv).rgb*vec3(.42,.35,.28);q.r=.22;q.ao=.35;q.ss=.3;}
    else if(uKind==7){q.ng=back?-n:n;q.n=q.ng;q.b=vec3(.012,.009,.008);q.r=.3;}
    else{vec4 t=texture(t0,uv);al=t.a;if(al<.04)discard;q.ng=back?-n:n;q.n=q.ng;
      if(uKind==5){q.b=uHair*.5;q.r=.7;vec3 c=lit(q,w);o=vec4(fog(c,w),al);return;}
      // hair: two highlights along the strand, not across it
      float lu=dot(t.rgb,vec3(.33));vec3 T=normalize(tg+q.ng*(fb(uv*vec2(160.,6.))-.5)*.35),a=uHair*(.35+1.5*lu/uHead.z*0.+1.1*smoothstep(.0,.6,lu));vec3 l=normalize(uL-w);float sh=shade(w,q.ng);q.b=a;q.r=.9;vec3 c=vec3(0);
      for(int i=0;i<3;i++){vec3 L=i==0?l:i==1?uRd:normalize(uC.xyz-w),C=i==0?uKey*sh:i==1?uRc:uCc*uC.w/(.06+dot(uC.xyz-w,uC.xyz-w));vec3 H=normalize(L+v);float th=dot(T,H),s1=pow(sqrt(max(0.,1.-(th-.09)*(th-.09))),190.),s2=pow(sqrt(max(0.,1.-(th+.12)*(th+.12))),38.),wr=clamp(dot(q.ng,L)*.65+.35,0.,1.),tl=sqrt(max(0.,1.-dot(T,L)*dot(T,L)));c+=C*wr*(a*tl*.55+vec3(.10)*s1+a*1.6*s2);}
      c+=a*mix(uAb,uAt,q.ng.y*.5+.5);al=smoothstep(.15,.75,al);o=vec4(fog(c,w),al);return;}
    vec3 c=lit(q,w);
    if(uKind==2){vec3 l=normalize(uL-w);c*=.55+.45*smoothstep(-.6,.5,n.y*-1.+.6);vec3 r=reflect(-v,n);c+=uKey*.9*smoothstep(.985,.995,dot(r,l))+uCc*uC.w*1.2*smoothstep(.990,.998,dot(r,normalize(uC.xyz-w)));}
    o=vec4(fog(c,w),al);}`);
  // strands: ribbons that always face the lens
  const hvs=z=>`layout(location=0) in vec3 p;layout(location=1) in vec4 n;layout(location=2) in vec2 t;layout(location=3) in uvec4 bi;layout(location=4) in vec4 bw;layout(location=5) in vec3 m0;uniform mat4 M;uniform vec4 uBn[${bones*3}];uniform vec2 uMo,uW;uniform vec3 uEye;uniform float uPx;out vec3 w,T;out float u,cv,sd;
   vec3 X(vec4 q){vec3 r=vec3(0);for(int i=0;i<4;i++){int b=int(bi[i])*3;r+=bw[i]*vec3(dot(uBn[b],q),dot(uBn[b+1],q),dot(uBn[b+2],q));}return r;}
   void main(){w=X(vec4(p+m0*uMo.x*.16383,1));T=normalize(X(vec4(n.xyz,0)));vec3 v=uEye-w;float d=length(v),r=uW.x*(1.-t.y*t.y*.8),mn=uPx*d;cv=min(1.,r/mn);r=max(r,mn);w+=normalize(cross(T,v))*n.w*r;u=t.y;sd=t.x;gl_Position=M*vec4(w,1);}`;
  const ZH=program(gl,hvs(),`out vec4 o;void main(){o=vec4(1);}`);
  const HP=program(gl,hvs(),`in vec3 w,T;in float u,cv,sd;uniform vec3 uHair;out vec4 o;${LIGHT}void main(){vec3 v=normalize(uEye-w),t=normalize(T),a=uHair*(.55+.9*sd),c=vec3(0);vec3 nn=normalize(v-t*dot(v,t));for(int i=0;i<3;i++){vec3 L=i==0?normalize(uL-w):i==1?uRd:normalize(uC.xyz-w),C=i==0?uKey*shade(w,nn):i==1?uRc:uCc*uC.w/(.06+dot(uC.xyz-w,uC.xyz-w));vec3 H=normalize(L+v);float th=dot(t,H),s1=pow(sqrt(max(0.,1.-(th-.08)*(th-.08))),120.),s2=pow(sqrt(max(0.,1.-(th+.12)*(th+.12))),24.),tl=sqrt(max(0.,1.-dot(t,L)*dot(t,L)));c+=C*(a*tl*.5+vec3(.06)*s1+a*.9*s2)*(.70+.30*u);}c+=a*uAt*(.6+.4*u);float z=fract(sin(dot(floor(gl_FragCoord.xy)+sd*913.,vec2(12.9898,78.233)))*43758.5453);o=vec4(fog(c,w),step(z,cv*1.25*(1.-u*u*u*.35)));}`);
  // ---- targets
  const SZ=2048,sf=gl.createFramebuffer(),sm=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,sm);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SZ,SZ);for(const [a,b] of [[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);
  gl.bindFramebuffer(gl.FRAMEBUFFER,sf);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,sm,0);gl.drawBuffers([gl.NONE]);
  let W,H,ms,hdr,mir,ao,ao2,cmp,dof,bl,old=[];
  const tgt=(w,h,f,o={})=>{w=Math.max(1,Math.round(w));h=Math.max(1,Math.round(h));const t=gl.createTexture(),b=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,o.mip||1,f,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,o.mip?gl.LINEAR_MIPMAP_LINEAR:o.near?gl.NEAREST:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,o.near?gl.NEAREST:gl.LINEAR);for(const q of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);let z=null;if(o.z){z=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,z);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,z,0);old.push(()=>gl.deleteTexture(z));}old.push(()=>{gl.deleteTexture(t);gl.deleteFramebuffer(b);});return {t,b,w,h,z};};
  function alloc(w,h){for(const f of old)f();old=[];canvas.width=W=w;canvas.height=H=h;const b=gl.createFramebuffer(),r=gl.createRenderbuffer(),z=gl.createRenderbuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,4,gl.RGBA16F,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,r);gl.bindRenderbuffer(gl.RENDERBUFFER,z);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,4,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,z);ms=b;old.push(()=>{gl.deleteFramebuffer(b);gl.deleteRenderbuffer(r);gl.deleteRenderbuffer(z);});
    hdr=tgt(w,h,gl.RGBA16F,{z:1,near:1});mir=tgt(w/2,h/2,gl.RGBA16F,{z:1,mip:6});ao=tgt(w/2,h/2,gl.RGBA16F,{near:1});ao2=tgt(w/2,h/2,gl.RGBA16F);cmp=tgt(w,h,gl.RGBA16F);dof=tgt(w/2,h/2,gl.RGBA16F);bl=[4,8,16,32].map(k=>tgt(w/k,h/k,gl.RGBA16F));}
  alloc(canvas.width,canvas.height);
  const LIN='uniform vec2 uNF;float lz(float d){return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-(d*2.-1.)*(uNF.y-uNF.x));}';
  const AO=program(gl,SCREEN,`uniform highp sampler2D d;uniform vec2 R,uP;${LIN}out vec4 o;float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
   vec3 at(vec2 u){float z=lz(texture(d,u).r);return vec3((u*2.-1.)/uP*z,z);}
   void main(){vec2 u=gl_FragCoord.xy/R,e=.5/R;vec3 p=at(u),a=at(u+vec2(e.x,0))-p,a2=p-at(u-vec2(e.x,0)),b=at(u+vec2(0,e.y))-p,b2=p-at(u-vec2(0,e.y));a=abs(a.z)<abs(a2.z)?a:a2;b=abs(b.z)<abs(b2.z)?b:b2;vec3 n=normalize(cross(a,b));if(n.z>0.)n=-n;float j=ign(gl_FragCoord.xy),s=0.,rad=.16;vec2 k=uP*rad/p.z*.5;k=min(k,vec2(.12));for(int i=0;i<12;i++){float r=(float(i)+j)/12.,t=float(i)*2.4+j*6.283;vec3 q=at(u+vec2(cos(t),sin(t))*r*k)-p;float l=length(q);s+=max(0.,dot(q,n)/l-.10)*smoothstep(rad*1.6,rad*.2,l);}o=vec4(clamp(1.-s/12.*2.1,0.,1.),p.z,0,1);}`);
  const AB=program(gl,SCREEN,`uniform sampler2D t;uniform vec2 R;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/R;vec2 c=texture(t,u).xy;float s=0.,w=0.;for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec2 q=texelFetch(t,ivec2(gl_FragCoord.xy)+ivec2(x,y),0).xy;float k=exp(-abs(q.y-c.y)*30./c.y);s+=q.x*k;w+=k;}o=vec4(w>0.?s/w:c.x,c.y,0,1);}`);
  const CM=program(gl,SCREEN,`uniform sampler2D t,a;uniform highp sampler2D d;uniform vec2 R;uniform vec3 uF;${LIN}out vec4 o;void main(){vec2 u=gl_FragCoord.xy/R;vec3 c=min(texture(t,u).rgb,vec3(24));float z=lz(texture(d,u).r),k=texture(a,u).r,l=dot(c,vec3(.3,.6,.1));k=mix(k,1.,smoothstep(.8,2.5,l));c*=mix(vec3(k),vec3(1),vec3(.22,.10,.06)*(1.-k));float q=uF.x*(1./uF.y-1./z);o=vec4(max(c,0.),clamp(q,-1.,1.));}`);
  // lens blur, half size: every sample lands where its own disc reaches
  const DF=program(gl,SCREEN,`uniform sampler2D t;uniform vec2 R;uniform float uM;out vec4 o;float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}void main(){vec2 u=gl_FragCoord.xy/R;vec4 c=texture(t,u);float cc=abs(c.a)*uM,j=ign(gl_FragCoord.xy)*6.283;vec3 s=c.rgb;float w=1.,far=0.;for(int i=0;i<60;i++){float r=sqrt((float(i)+.5)/60.)*uM,a=float(i)*2.39996+j;vec4 q=textureLod(t,u+vec2(cos(a),sin(a)*R.x/R.y)*r/R.x,0.);float qc=abs(q.a)*uM;if(q.a>c.a)qc=min(qc,max(cc*2.,0.));float k=smoothstep(r-1.,r+1.,qc);s+=q.rgb*k;w+=k;if(q.a<-.03)far+=k;}o=vec4(s/w,clamp(max(cc/1.5-.4,far/12.),0.,1.));}`);
  const BD=program(gl,SCREEN,`uniform sampler2D t;uniform vec2 R;uniform float th;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/R,e=.5/R;vec3 c=vec3(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)c+=min(texture(t,u+vec2(x,y)*e).rgb,vec3(12))/9.;float l=dot(c,vec3(.33));o=vec4(c*mix(1.,smoothstep(.5,2.2,l),th),1);}`);
  const BU=program(gl,SCREEN,`uniform sampler2D t;uniform vec2 R,S;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/R,e=1./S;vec3 c=vec3(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)c+=texture(t,u+vec2(x,y)*e).rgb*float((2-abs(x))*(2-abs(y)))/16.;o=vec4(c,1);}`);
  const FN=program(gl,SCREEN,`uniform sampler2D t,f,b;uniform vec2 R;uniform float F,uT,uX;uniform vec3 uG;out vec4 o;${NOISE}
   vec3 tm(vec3 x){x*=.72;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
   void main(){vec2 u=gl_FragCoord.xy/R,q=u-.5;vec2 ca=q*dot(q,q)*.0035;vec4 c=texture(t,u);c.r=texture(t,u+ca).r;c.b=texture(t,u-ca).b;vec2 e=1.1/R;vec4 d=.25*(texture(f,u+e)+texture(f,u-e)+texture(f,u+vec2(e.x,-e.y))+texture(f,u+vec2(-e.x,e.y)));vec3 x=mix(c.rgb,d.rgb,smoothstep(0.,1.,d.a));vec3 g=texture(b,u).rgb;x+=g*vec3(.10,.065,.045);
    x*=uX*uG;x*=1.-.55*smoothstep(.25,.85,length(q*vec2(.78,1.)));vec3 y=tm(x);
    // a warm stock: shadows go brown, highlights go cream, blue fades first
    float l=dot(y,vec3(.3,.59,.11));y=mix(vec3(l),y,.80);y=mix(y,y*vec3(1.03,.985,.90)+vec3(.012,.007,.004),.9);y=pow(y,vec3(1./2.2));
    vec2 p=gl_FragCoord.xy*720./R.x;float k=floor(uT*24.);vec2 s=vec2(h(vec2(k,1.)),h(vec2(k,2.)))*310.;vec3 n=vec3(n2(p*.62+s),n2(p*.62+s+51.),n2(p*.62+s+97.))-.5;n=mix(vec3(n.g),n,.35);y+=n*.085*(1.-abs(l*1.6-.5)*.6);o=vec4(y*F,1);}`);
  // ---- geometry buffers
  const vb=(d)=>{const a=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.DYNAMIC_DRAW);[[3,0],[3,12],[3,24],[2,36]].forEach(([n,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,44,o);});return {a,b,n:d.length/11};};
  const fill=(d,m)=>{if(!m)return vb(d);gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.DYNAMIC_DRAW);m.n=d.length/11;return m;};
  const people=[],loose=[],state={};
  const open=b=>{D=[];G=[];sd=77;people.length=0;loose.length=0;},close=()=>({D,G}),upload=(q,o)=>({d:fill(q.D,o?.d),g:fill(q.G,o?.g)});
  const uA=[],uB=[];for(const k in MAT){const m=MAT[k];uA.push(m.l,m.s,m.r,m.m);uB.push(m.keep,m.sh,0,0);}
  const bind=(u,k,t,n)=>{gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(k,t);gl.uniform1i(u,n);};
  const light=(p,s,Lm,eye)=>{for(const [n,v] of [['uEye',eye||s.eye],['uL',s.light],['uKey',s.key],['uAt',s.up],['uAb',s.down],['uCc',s.cc],['uRd',V.n(s.rim)],['uRc',s.rimc],['uFog',s.fog||[0,0,0]]])gl.uniform3fv(p.u(n),v);gl.uniform4fv(p.u('uC'),s.glow||[0,0,0,0]);gl.uniform1f(p.u('uFd'),s.fd||0);gl.uniformMatrix4fv(p.u('uLm'),false,Lm);gl.uniform1i(p.u('uGobo'),s.gobo?1:0);bind(p.u('s'),gl.TEXTURE_2D,sm,0);};
  const body=(p,Vm,depth,hair,px,eye)=>{for(const q of people)for(const m of q.draw){if(!!m.strand!==hair)continue;if(!depth||m.kind!==2&&m.kind!==4){gl.uniform4fv(p.u('uBn'),q.bones);gl.uniform2fv(p.u('uMo'),q.morph);if(m.strand){gl.uniform2f(p.u('uW'),m.width,0);gl.uniform1f(p.u('uPx'),px);gl.uniform3fv(p.u('uEye'),eye);if(!depth)gl.uniform3fv(p.u('uHair'),m.hair);gl.bindVertexArray(m.a);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0);continue;}
      gl.uniform1i(p.u('uKind'),m.kind);gl.uniform1i(p.u('uHide'),m.hide||0);gl.uniform2fv(p.u('uCut'),m.cut||[-9,9]);gl.uniform1f(p.u('uPuff'),m.puff||0);gl.uniform1f(p.u('uSleeve'),m.sleeve||0);gl.uniform3fv(p.u('uWaist'),m.waist||[0,0,0]);gl.uniform4fv(p.u('uArm'),q.arm);if(m.tex)bind(p.u('t0'),gl.TEXTURE_2D,T[m.tex],1);
      if(!depth){gl.uniform1i(p.u('uBreton'),m.breton?1:0);gl.uniform1i(p.u('uSheet'),m.sheet?1:0);if(m.tint){gl.uniform4fv(p.u('uTint'),m.tint);gl.uniform4fv(p.u('uFab'),m.fab);}gl.uniform3fv(p.u('uHair'),m.hair||[0,0,0]);gl.uniform3fv(p.u('uHead'),q.headRest);gl.uniform3fv(p.u('uBald'),[q.bald||0,m.yoke||0,m.bust||0]);gl.uniform1f(p.u('uAge'),q.age||1);gl.uniform1f(p.u('uFlat'),m.flatten??1);gl.uniform3fv(p.u('uMouth'),q.mouth);if(m.kind===3||m.kind===5)gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);}
      gl.bindVertexArray(m.a);for(const [o,n] of m.ix)gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,o);if(!depth)gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);}}};
  const quad=(p,t,w,h)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,t);gl.viewport(0,0,w,h);gl.useProgram(p.p);};const tri=()=>gl.drawArrays(gl.TRIANGLES,0,3);
  function world(s,M,Vm,Lm,eye,mirror){gl.useProgram(P.p);light(P,s,Lm,eye);gl.uniformMatrix4fv(P.u('M'),false,Vm);gl.uniform4fv(P.u('uA'),uA);gl.uniform4fv(P.u('uB'),uB);bind(P.u('TD'),gl.TEXTURE_2D_ARRAY,TD,2);bind(P.u('TN'),gl.TEXTURE_2D_ARRAY,TN,3);gl.uniform1i(P.u('uClip'),mirror?1:0);bind(P.u('uMir'),gl.TEXTURE_2D,mirror?T.teeth:mir.t,4);gl.uniform2f(P.u('uR'),W,H);gl.uniform1i(P.u('uWet'),s.wet&&!mirror?1:0);gl.uniformMatrix4fv(P.u('O'),false,ID);for(const m of M){gl.bindVertexArray(m.d.a);gl.drawArrays(gl.TRIANGLES,0,m.d.n);}
    gl.uniform1i(P.u('uWet'),2);for(const l of loose){gl.uniformMatrix4fv(P.u('O'),false,l.m);gl.bindVertexArray(l.d.a);gl.drawArrays(gl.TRIANGLES,0,l.d.n);}
    gl.useProgram(B.p);light(B,s,Lm,eye);gl.uniformMatrix4fv(B.u('M'),false,Vm);bind(B.u('TD'),gl.TEXTURE_2D_ARRAY,TD,2);bind(B.u('TN'),gl.TEXTURE_2D_ARRAY,TN,3);body(B,Vm,false,false);
    gl.useProgram(HP.p);light(HP,s,Lm,eye);gl.uniformMatrix4fv(HP.u('M'),false,Vm);gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);body(HP,Vm,false,true,.75/(s.f*H*.5),eye);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    gl.useProgram(GP.p);light(GP,s,Lm,eye);gl.uniformMatrix4fv(GP.u('M'),false,Vm);gl.uniform1i(GP.u('uWater'),MAT.water.i);gl.uniformMatrix4fv(GP.u('O'),false,ID);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);for(const m of M)if(m.g.n){gl.bindVertexArray(m.g.a);gl.drawArrays(gl.TRIANGLES,0,m.g.n);}for(const l of loose)if(l.g?.n){gl.uniformMatrix4fv(GP.u('O'),false,l.m);gl.bindVertexArray(l.g.a);gl.drawArrays(gl.TRIANGLES,0,l.g.n);}gl.depthMask(true);gl.disable(gl.BLEND);}
  function render(s,M){const N=.06,FA=60,Pm=persp(s.f,W/H,N,FA),Vm=mul(Pm,view(s.eye,s.at,s.tilt)),Lm=mul(persp(s.lf||1.15,1,.25,s.far||9),view(s.light,s.la));
    gl.enable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,sf);gl.viewport(0,0,SZ,SZ);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);
    gl.useProgram(ZP.p);gl.uniformMatrix4fv(ZP.u('M'),false,Lm);gl.uniformMatrix4fv(ZP.u('O'),false,ID);for(const m of M){gl.bindVertexArray(m.d.a);gl.drawArrays(gl.TRIANGLES,0,m.d.n);}for(const l of loose){gl.uniformMatrix4fv(ZP.u('O'),false,l.m);gl.bindVertexArray(l.d.a);gl.drawArrays(gl.TRIANGLES,0,l.d.n);}
    gl.useProgram(ZS.p);gl.uniformMatrix4fv(ZS.u('M'),false,Lm);body(ZS,Lm,true,false);gl.useProgram(ZH.p);gl.uniformMatrix4fv(ZH.u('M'),false,Lm);body(ZH,Lm,true,true,.0004,s.light);gl.disable(gl.POLYGON_OFFSET_FILL);
    const sky=s.sky||[0,0,0];gl.clearColor(...sky,1);
    if(s.wet){const e=[s.eye[0],-s.eye[1],s.eye[2]],F=[1,0,0,0,0,-1,0,0,0,0,1,0,0,0,0,1];gl.bindFramebuffer(gl.FRAMEBUFFER,mir.b);gl.viewport(0,0,mir.w,mir.h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);world(s,M,mul(Vm,F),Lm,e,true);gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,mir.t);gl.generateMipmap(gl.TEXTURE_2D);}
    gl.bindFramebuffer(gl.FRAMEBUFFER,ms);gl.viewport(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);world(s,M,Vm,Lm,s.eye,false);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,hdr.b);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);
    gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(null);
    quad(AO,ao.b,ao.w,ao.h);bind(AO.u('d'),gl.TEXTURE_2D,hdr.z,0);gl.uniform2f(AO.u('R'),ao.w,ao.h);gl.uniform2f(AO.u('uP'),s.f*H/W,s.f);gl.uniform2f(AO.u('uNF'),N,FA);tri();
    quad(AB,ao2.b,ao2.w,ao2.h);bind(AB.u('t'),gl.TEXTURE_2D,ao.t,0);gl.uniform2f(AB.u('R'),ao2.w,ao2.h);tri();
    const zf=s.focus||V.l(V.s(s.at,s.eye)),mx=.036*W/2,ap=(s.ap||.03)*s.f*H/4/mx;quad(CM,cmp.b,W,H);bind(CM.u('t'),gl.TEXTURE_2D,hdr.t,0);bind(CM.u('a'),gl.TEXTURE_2D,ao2.t,1);bind(CM.u('d'),gl.TEXTURE_2D,hdr.z,2);gl.uniform2f(CM.u('R'),W,H);gl.uniform3f(CM.u('uF'),ap,zf,0);gl.uniform2f(CM.u('uNF'),N,FA);tri();
    quad(DF,dof.b,dof.w,dof.h);bind(DF.u('t'),gl.TEXTURE_2D,cmp.t,0);gl.uniform2f(DF.u('R'),dof.w,dof.h);gl.uniform1f(DF.u('uM'),mx);tri();
    let src=cmp;bl.forEach((b,i)=>{quad(BD,b.b,b.w,b.h);bind(BD.u('t'),gl.TEXTURE_2D,src.t,0);gl.uniform2f(BD.u('R'),b.w,b.h);gl.uniform1f(BD.u('th'),i?0:1);tri();src=b;});
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=bl.length-1;i>0;i--){const b=bl[i-1];quad(BU,b.b,b.w,b.h);bind(BU.u('t'),gl.TEXTURE_2D,bl[i].t,0);gl.uniform2f(BU.u('R'),b.w,b.h);gl.uniform2f(BU.u('S'),bl[i].w,bl[i].h);tri();}gl.disable(gl.BLEND);
    quad(FN,null,W,H);bind(FN.u('t'),gl.TEXTURE_2D,cmp.t,0);bind(FN.u('f'),gl.TEXTURE_2D,dof.t,1);bind(FN.u('b'),gl.TEXTURE_2D,bl[0].t,2);gl.uniform2f(FN.u('R'),W,H);gl.uniform1f(FN.u('F'),s.fade??1);gl.uniform1f(FN.u('uT'),s.time||0);gl.uniform1f(FN.u('uX'),s.ex||1);gl.uniform3fv(FN.u('uG'),s.grade||[1,1,1]);tri();}
  return {face,loft,box,bx,prism,tube,circ,round,lathe,wall,rnd,render,open,close,upload,people,loose,resize:(w,h)=>{if(w!==W||h!==H)alloc(w,h);},gl,reach:.05};
}
