// The drawing table. Same carving tools as story/stage.js, but what comes out is a pen drawing:
// contours found between parts, hatching that sticks to things, flat washes printed a little off the line, nib strokes for faces.
import {gl2,program,SCREEN,NOISE,hex} from '../story/kit.js';import {V} from '../story/stage.js';
const persp=(f,asp,n,r)=>[f/asp,0,0,0,0,f,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0];
const view=(e,a,r=0)=>{const z=V.n(V.s(e,a)),x0=V.n(V.x(Math.abs(z[1])>.98?[0,0,-1]:[0,1,0],z)),y0=V.x(z,x0),x=V.a(V.k(x0,Math.cos(r)),V.k(y0,Math.sin(r))),y=V.x(z,x);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.d(x,e),-V.d(y,e),-V.d(z,e),1];};
const mul=(a,b)=>{const o=[];for(let c=0;c<4;c++)for(let r=0;r<4;r++)o.push(a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3]);return o;};
const RED='#c4352a',OCH='#d9a441',PALE='#e2c78e',BLUE='#9db0bd';
// material: wash colour, its strength, hatching 0..1 (2 = solid black), hatch angle, line weight
export const MAT={def:[null,0,0,.8,1],skinH:[null,0,-1,.7,1],skinW:[null,0,-1,.7,1],skinL:[null,0,-1,.7,1],hairW:[RED,.92,0,.2,1],lip:[RED,1,0,0,0],wine:[RED,1,0,0,.8],red:[RED,.85,0,0,.8],coat:[RED,.92,0,0,1],neon:[RED,.9,0,0,.6],rug:[RED,.40,0,.0,.5],rust:[RED,.8,0,0,.5],
 hairB:[OCH,.95,0,.2,1],flame:[OCH,1,0,0,.8],lampY:[OCH,.45,0,0,.6],gold:[OCH,.85,0,0,.7],cab:[OCH,.95,0,0,1],bulb:[null,0,0,0,.5],neon2:[OCH,.9,0,0,.35],pasta:[OCH,.8,0,0,.45],trench:[PALE,.85,0,.9,1],trench2:[PALE,1,.35,.5,.9],check:[null,0,0,0,.9],
 cord:[null,0,.62,.95,1],cordB:[null,0,.62,-.95,1],cord2:[null,0,.85,-.5,1],trouser:[null,0,.55,1.45,1],olive:[null,0,.5,1.2,.8],leaf:[null,0,.75,.6,.7],shoe:[null,0,2,0,.7],ink:[null,0,2,0,1],stripe:[null,0,2,0,0],breton:[null,0,0,.5,0],bottle:[null,0,.95,1.3,1],glass:[null,0,0,0,.8],
 night:[null,0,1.35,.75,.7],tower:[null,0,2,0,.5],street:[null,0,.28,0,.2],street2:[null,0,.5,0,.1],stone:[null,0,.3,.7,.6],brick:[null,0,0,.2,.30],brick2:[null,0,.16,.2,.30],brick3:[null,0,0,.2,.30],floor:[null,0,0,0,.25],floor2:[null,0,.2,.1,.25],wall:[null,0,0,.8,.5],pinkw:[null,0,0,.8,.5],wood:[null,0,.42,.1,.8],wood2:[null,0,0,.1,.8],trim:[null,0,0,.8,.8],cloth:[null,0,0,.5,.9],white:[null,0,0,.5,.8],linen:[BLUE,.42,0,.6,.5],linen2:[BLUE,.50,0,.9,.5],rain:[null,0,2,0,0],paper:[null,0,0,0,1],paper0:[null,0,0,.5,0],hairH:[null,0,0,0,.7],hairL:[OCH,.95,0,.2,.8],hairL2:[OCH,.95,.3,.4,.6],lipH:[null,0,0,0,0],lipL:[RED,.5,0,0,0]};
const NAMES=Object.keys(MAT),IX=Object.fromEntries(NAMES.map((n,i)=>[n,i]));
// closed or open Catmull-Rom, k points per span
const curve=(P,k,closed)=>{const n=P.length,m=closed?n:n-1,g=i=>closed?P[(i+n)%n]:P[Math.max(0,Math.min(n-1,i))],o=[];for(let i=0;i<m;i++)for(let q=0;q<k;q++){const t=q/k,a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);o.push(b.map((_,j)=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)));}if(!closed)o.push(g(m));return o;};
export function stage(canvas){
  const gl=gl2(canvas);if(!gl.getExtension('EXT_color_buffer_float'))throw Error('Float targets needed');
  let D=[],K=[],id=0,grp=0,T12=0;
  const part=()=>grp||++id;
  const tri=(a,b,c,na,nb,nc,m,p,bias)=>{for(const [v,n] of [[a,na],[b,nb],[c,nc]])D.push(v[0],v[1],v[2],n[0],n[1],n[2],m,p,bias);};
  const face=(P,col,glow=0,o={})=>{const n=V.n(V.x(V.s(P[1],P[0]),V.s(P[P.length-1],P[0]))),m=IX[col]??0,p=part();for(let k=1;k+1<P.length;k++)tri(P[0],P[k],P[k+1],n,n,n,m,p,o.bias??1);};
  // a surface from rows of points. Round things are smoothed until no facet is left; boxes keep their corners
  const surf=(R,col,o={})=>{const n=R[0].length,cl=!o.sheet,round=o.smooth??(n>4),ku=round&&n<16?3:1,kv=round&&R.length>2?(o.kv??3):1,p=part();
    let G=round?R.map(r=>curve(r,ku,cl)):R.map(r=>cl?r:r);if(kv>1){const cols=G[0].map((_,i)=>curve(G.map(r=>r[i]),kv,false));G=cols[0].map((_,j)=>cols.map(c=>c[j]));}
    const w=G[0].length,h=G.length,at=(j,i)=>cl?G[j][(i+w)%w]:G[j][Math.max(0,Math.min(w-1,i))];
    const N=(j,i)=>{const a=V.s(at(j,i+1),at(j,i-1)),b=V.s(at(Math.min(h-1,j+1),i),at(Math.max(0,j-1),i));return V.n(V.x(a,b));};
    const M=round?G.map((r,j)=>r.map((_,i)=>N(j,i))):null;
    for(let j=0;j+1<h;j++)for(let i=0;i<(cl?w:w-1);i++){const r0=Math.floor(j/kv),i0=Math.floor(i/ku);if(o.skip?.(r0,i0))continue;const i2=(i+1)%w,m=IX[o.col?.(r0,i0)||col]??0,a=G[j][i],b=G[j][i2],c=G[j+1][i2],d=G[j+1][i];if(round){tri(a,b,c,M[j][i],M[j][i2],M[j+1][i2],m,p,0);tri(a,c,d,M[j][i],M[j+1][i2],M[j+1][i],m,p,0);}else{const n=V.n(V.x(V.s(c,a),V.s(d,b)));tri(a,b,c,n,n,n,m,p,0);tri(a,c,d,n,n,n,m,p,0);}}
    if(cl&&!o.open)for(const [r,e,s] of [[0,0,-1],[h-1,R.length-2,1]]){const P=G[r],m=IX[o.col?.(Math.max(0,e),0)||col]??0;let n=V.n(V.x(V.s(P[Math.floor(w/3)],P[0]),V.s(P[Math.floor(2*w/3)],P[0])));if(round&&o.dome){const c=P.reduce((x,q)=>V.a(x,V.k(q,1/w)),[0,0,0]);for(let i=0;i<w;i++)tri(c,P[i],P[(i+1)%w],M[r][i],M[r][i],M[r][(i+1)%w],m,p,0);}else for(let k=1;k+1<w;k++)tri(P[0],P[k],P[k+1],n,n,n,m,p,0);}};
  const loft=(R,col,o={})=>surf(R,col,o);
  const U=[[-1,-1],[1,-1],[1,1],[-1,1]];
  const box=(c,s,col,yaw=0)=>{const q=(x,y,z)=>{const a=x*s[0]/2,b=z*s[2]/2;return [c[0]+a*Math.cos(yaw)+b*Math.sin(yaw),c[1]+y*s[1]/2,c[2]-a*Math.sin(yaw)+b*Math.cos(yaw)];};surf([U.map(([x,z])=>q(x,-1,z)),U.map(([x,z])=>q(x,1,z))],col);};
  const prism=(a,b,ra,rb,n,col,fl=1)=>{const d=V.n(V.s(b,a)),u=V.n(V.x(d,Math.abs(d[1])>.9?[0,0,1]:[0,1,0])),v=V.x(d,u),m=n>4?5:n,g=(c,r)=>Array.from({length:m},(_,i)=>{const t=(i+.5)/m*Math.PI*2;return [0,1,2].map(k=>c[k]+u[k]*Math.cos(t)*r+v[k]*Math.sin(t)*r*fl);});surf([g(a,ra),g(b,rb)],col);};
  const round=(x,y,z,r,n=8,k=1)=>Array.from({length:n},(_,i)=>{const t=(i+.5)/n*Math.PI*2;return [x+Math.cos(t)*r,y,z+Math.sin(t)*r*k];});
  const wall=(o,ux,n)=>{const P=(u,v,w)=>[0,1,2].map(k=>o[k]+u*ux[k]+(k===1?v:0)+w*n[k]);return {P,quad:(u,v,su,sv,w,col)=>face([P(u-su/2,v-sv/2,w),P(u+su/2,v-sv/2,w),P(u+su/2,v+sv/2,w),P(u-su/2,v+sv/2,w)],col,0,{bias:0}),box:([u,v,w],[a,b,c],col)=>surf([U.map(([x,z])=>P(u+x*a/2,v-b/2,w+z*c/2)),U.map(([x,z])=>P(u+x*a/2,v+b/2,w+z*c/2))],col)};};
  // a nib stroke through space. w is its width in metres; it never gets thinner than a hair nor fatter than the nib
  const stroke=(P,w=.004,o={})=>{const Q=o.straight?P:curve(P,o.k||5,o.closed);if(o.closed)Q.push(Q[0]);let l=0;const s=(++id*.618)%1;const L=[0];for(let i=1;i<Q.length;i++)L.push(l+=V.l(V.s(Q[i],Q[i-1])));const tot=l||1;
    const at=(i,sd)=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],u=L[i]/tot,pr=o.even?1:(.45+.75*Math.sin(Math.PI*Math.min(1,u*1.08+.04))**.8)*(.85+.25*Math.sin(L[i]*60+s*40));K.push(Q[i][0],Q[i][1],Q[i][2],a[0],a[1],a[2],b[0],b[1],b[2],sd,w*pr,L[i]*100+s*90,o.bias??1);};
    for(let i=0;i+1<Q.length;i++){at(i,1);at(i,-1);at(i+1,1);at(i+1,1);at(i,-1);at(i+1,-1);}};
  const group=(f,own)=>{if(grp&&!own)return f();const old=grp;grp=++id;f();grp=old;};
  let sd=77;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const open=base=>{D=[];K=[];id=base||0;sd=77;grp=0;},close=()=>({D,K});
  const buf=(data,sizes,old)=>{const st=sizes.reduce((x,y)=>x+y,0);if(old){gl.bindBuffer(gl.ARRAY_BUFFER,old.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);old.n=data.length/st;return old;}const a=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);let o=0;sizes.forEach((s,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,st*4,o*4);o+=s;});return {a,b,n:data.length/st};};
  const upload=(d,old)=>({t:buf(d.D,[3,3,3],old?.t),k:buf(d.K,[3,3,3,4],old?.k)});

  // ---- programs
  const VS=`layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 a;uniform mat4 M;out vec3 w;out vec3 nn;flat out vec2 e;void main(){w=p;nn=n;e=a.xy;gl_Position=M*vec4(p,1);gl_Position.z-=a.z*.0035*gl_Position.w*min(1.,1./gl_Position.w);}`;
  const Z=program(gl,VS,`out vec4 o;void main(){o=vec4(1);}`);
  const G=program(gl,VS,`in vec3 w;in vec3 nn;flat in vec2 e;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec4 o2;
   uniform vec3 uEye,uL;uniform vec4 uMat[${NAMES.length}];uniform mat4 uLm;uniform highp sampler2DShadow s;uniform int uGobo;uniform float uS,uT,uFoc;${NOISE}
   // one set of pen lines across a surface, spaced for the page rather than for the object
   float lines(float ang,float gap,vec3 n,float wid,float sd){vec3 a=abs(n);vec2 q=a.y>.7?w.xz:a.x>a.z?w.zy:w.xy;float u=q.x*sin(ang)+q.y*cos(ang),v=q.x*cos(ang)-q.y*sin(ang);float d=max(length(uEye-w),.2),sp=exp2(floor(log2(gap*d/uFoc)*2.+.5)*.5);
     u+=sp*.35*(n2(vec2(v/sp*.12,floor(u/sp)+sd))-.5);float f=u/sp,k=floor(f),g=abs(fract(f)-.5),fw=fwidth(u)/sp+1e-4;float len=n2(vec2(v/sp*.16+k*3.7,k*1.3+sd));float wd=wid*(.75+.5*n2(vec2(v/sp*.3,k)))*step(.16,len);return 1.-smoothstep(wd-fw*.7,wd+fw*.7,g)*1.;}
   void main(){vec3 n=normalize(nn),f=normalize(cross(dFdx(w),dFdy(w)));if(dot(f,uEye-w)<0.)f=-f;if(dot(n,f)<0.)n=-n;
    vec4 m=uMat[int(e.x+.5)];vec3 l=normalize(uL-w);vec4 q=uLm*vec4(w+f*.008,1);vec3 u=q.xyz/q.w*.5+.5;float in_=step(0.,q.w)*step(max(abs(u.x-.5),abs(u.y-.5)),.495);
    float sh=mix(1.,texture(s,vec3(u.xy,u.z-.0009)),in_);if(uGobo==1){vec2 g=u.xy-.5;g.x-=g.y*.12;sh*=mix(0.,step(abs(g.x),.40)*step(abs(g.y),.44)*step(.010,abs(g.x+.27)),in_);}
    float nl=dot(n,l),dark=1.-sh*smoothstep(-.10,.22,nl);
    float h=0.;if(m.y>1.9)h=1.;else{float g=.0085/uS;if(m.y>.02)h=max(h,lines(m.z,mix(.016,.0062,min(m.y,1.))/uS*1.0,n,.055+.09*m.y,e.y));if(m.y>1.)h=max(h,lines(m.z+1.5,.0062/uS,n,.16,e.y+9.));
     // shadow is a second direction of the pen, never a grey
     if(m.y<-.5){if(nl<-.12)h=lines(-.75,g*1.05,n,.06,e.y+4.);}else if(dark>.5&&m.y<1.)h=max(h,lines(m.z>0.?-.75:.75,g,n,.085,e.y+4.)*(m.w<.5?.55:.9));}
    o0=vec4(e.x/255.,fract(e.y*.6180339),fract(e.y*.7548776),m.w);o1=vec4(n,length(uEye-w));o2=vec4(0,h,0,1);}`);
  const S=program(gl,`layout(location=0) in vec3 p;layout(location=1) in vec3 a;layout(location=2) in vec3 b;layout(location=3) in vec4 k;uniform mat4 M;uniform vec2 R;uniform float uPx,uT;out vec2 q;${NOISE}
   void main(){vec4 c=M*vec4(p,1),A=M*vec4(a,1),B=M*vec4(b,1);vec2 d=(B.xy/B.w-A.xy/A.w)*R;d=length(d)>1e-5?normalize(d):vec2(1,0);vec2 n=vec2(-d.y,d.x);float w=clamp(k.y*uPx/c.w,.75,4.6)*R.x/540.;float wb=(n2(vec2(k.z*.35,uT*7.))-.5)*1.5*R.x/540.;
    c.xy+=(n*(k.x*(w*.5+1.)+wb))*2./R*c.w;c.z-=k.w*.0075*c.w*min(1.,1./c.w);q=vec2(k.x*(w*.5+1.),w*.5);gl_Position=c;}`,
   `in vec2 q;layout(location=2) out vec4 o;void main(){o=vec4(clamp(q.y+.5-abs(q.x),0.,1.),0,0,1);}`);
  const F=program(gl,SCREEN,`uniform sampler2D t0,t1,t2;uniform vec2 R;uniform float uT,uFade,uFocus;uniform vec4 uCol[${NAMES.length}];out vec4 o;${NOISE}
   const vec2 D[12]=vec2[12](vec2(1,0),vec2(.866,.5),vec2(.5,.866),vec2(0,1),vec2(-.5,.866),vec2(-.866,.5),vec2(-1,0),vec2(-.866,-.5),vec2(-.5,-.866),vec2(0,-1),vec2(.5,-.866),vec2(.866,-.5));
   void main(){vec2 px=gl_FragCoord.xy;float s=R.x/540.;vec2 P=px/s;
    // the hand is never quite steady, and it draws the line again eight times a second
    vec2 wb=(vec2(n2(P*.045+uT*13.),n2(P*.045+50.+uT*17.))-.5)*2.6+(vec2(n2(P*.014+uT),n2(P*.014+9.+uT))-.5)*2.4;vec2 c=px+wb*s;
    vec4 a0=texture(t0,c/R),a1=texture(t1,c/R);float sum=0.,near=a1.w;float pr=.62+.85*n2(P*.021+uT*3.+30.);float r=s*1.28*pr;
    for(int i=0;i<12;i++){vec2 q=(c+D[i]*r)/R;vec4 b0=texture(t0,q),b1=texture(t1,q);bool pd=abs(a0.y-b0.y)>.003||abs(a0.z-b0.z)>.003;float dm=min(a1.w,b1.w),dd=abs(a1.w-b1.w)/dm;near=min(near,b1.w);float wt=a1.w<b1.w-.004?a0.w:b1.w<a1.w-.004?b0.w:max(a0.w,b0.w);float e=0.;if(pd)e=1.;else if(dd>.030)e=1.;else if(dot(a1.xyz,b1.xyz)<.45)e=.8;
      float far=mix(1.,.50,smoothstep(uFocus*1.15,uFocus*2.0,dm));sum+=e*wt*far;}
    float edge=smoothstep(.10,.40,sum/12.*mix(1.,.9,0.));float maxw=clamp(sum/6.,0.,1.);edge*=mix(.55,1.,smoothstep(.2,.8,maxw));
    float back=smoothstep(uFocus*1.15,uFocus*2.0,a1.w);
    vec4 k=texture(t2,(px+wb*s*.6)/R);float hat=k.g*mix(.92,.55,back);
    // paper, then the wash, shifted as if the second plate had slipped
    vec3 paper=vec3(.945,.915,.845);float f=fb(P*vec2(.35,.5))-.5,g=n2(P*1.9)-.5;vec3 col=paper;
    vec2 off=vec2(-4.5,3.2)*s+(vec2(n2(P*.01),n2(P*.01+7.))-.5)*3.*s;vec4 w0=texture(t0,(px+off)/R),w1=texture(t1,(px+off)/R);vec4 w=uCol[int(w0.x*255.+.5)];float wf=smoothstep(uFocus*1.15,uFocus*2.0,w1.w);float al=w.a*(.80+.22*fb(P*.05+3.)-.16*smoothstep(.60,.8,fb(P*.5+5.)))*mix(1.,.62,wf);col=mix(col,w.rgb,clamp(al,0.,1.));
    float ink=max(max(edge,hat),k.r);ink*=1.-.30*smoothstep(.70,.95,n2(P*vec2(1.3,1.1)+uT));ink=clamp(ink,0.,1.);col=mix(col,vec3(.102,.09,.098),ink);
    col=mix(paper,col,uFade);col*=1.+.035*f+.03*g;vec2 d=px/R-.5;col*=1.-.10*dot(d,d);o=vec4(col,1);}`);
  const SZ=2048,sf=gl.createFramebuffer(),sm=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,sm);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SZ,SZ);for(const [a,b] of [[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.bindFramebuffer(gl.FRAMEBUFFER,sf);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,sm,0);gl.drawBuffers([gl.NONE]);
  // three plates: what it is, how it lies, what the pen has already put there
  let W=canvas.width,H=canvas.height,B=null;const plates=()=>{const w=Math.round(W*1.5),h=Math.round(H*1.5),f=gl.createFramebuffer(),t=[gl.RGBA8,gl.RGBA16F,gl.RGBA8].map((F,i)=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texStorage2D(gl.TEXTURE_2D,1,F,w,h);const m=i===2?gl.LINEAR:gl.NEAREST;for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,m],[gl.TEXTURE_MAG_FILTER,m],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return x;}),z=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,z);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,f);t.forEach((x,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,x,0));gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,z);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('plates');B={w,h,f,t,z};};plates();
  function resize(w,h){if(w===W&&h===H)return;canvas.width=W=w;canvas.height=H=h;gl.deleteFramebuffer(B.f);gl.deleteRenderbuffer(B.z);B.t.forEach(t=>gl.deleteTexture(t));plates();}
  const mats=NAMES.map(n=>[0,MAT[n][2],MAT[n][3],MAT[n][4]]).flat(),cols=NAMES.map(n=>MAT[n][0]?[...hex(MAT[n][0]),MAT[n][1]]:[0,0,0,0]).flat();
  let frames=0;
  function render(s,M){const A=[gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1,gl.COLOR_ATTACHMENT2],all=()=>{for(const m of M){gl.bindVertexArray(m.t.a);gl.drawArrays(gl.TRIANGLES,0,m.t.n);}},boil=Math.floor((s.time??0)*8)%6*.37;
    const Vm=mul(persp(s.f,W/H,.06,60),view(s.eye,s.at,s.tilt)),Lm=mul(persp(s.lf||1.15,1,.15,s.far||9),view(s.light,s.la)),px=s.f*480;
    gl.disable(gl.BLEND);gl.depthMask(true);gl.bindFramebuffer(gl.FRAMEBUFFER,sf);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.viewport(0,0,SZ,SZ);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(Z.p);gl.uniformMatrix4fv(Z.u('M'),false,Lm);all();
    gl.bindFramebuffer(gl.FRAMEBUFFER,B.f);gl.drawBuffers(A);gl.viewport(0,0,B.w,B.h);gl.clearBufferfv(gl.COLOR,0,[0,0,0,0]);gl.clearBufferfv(gl.COLOR,1,[0,0,1,60]);gl.clearBufferfv(gl.COLOR,2,[0,0,0,1]);gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(G.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,sm);gl.uniformMatrix4fv(G.u('M'),false,Vm);gl.uniformMatrix4fv(G.u('uLm'),false,Lm);gl.uniform3fv(G.u('uEye'),s.eye);gl.uniform3fv(G.u('uL'),s.light);gl.uniform4fv(G.u('uMat'),mats.map((v,i)=>v));gl.uniform1i(G.u('uGobo'),s.gobo?1:0);gl.uniform1f(G.u('uS'),1);gl.uniform1f(G.u('uFoc'),s.f*.5);all();
    gl.drawBuffers([gl.NONE,gl.NONE,gl.COLOR_ATTACHMENT2]);gl.depthMask(false);gl.enable(gl.BLEND);gl.blendEquation(gl.MAX);gl.useProgram(S.p);gl.uniformMatrix4fv(S.u('M'),false,Vm);gl.uniform2f(S.u('R'),B.w,B.h);gl.uniform1f(S.u('uPx'),px);gl.uniform1f(S.u('uT'),boil);for(const m of M)if(m.k.n){gl.bindVertexArray(m.k.a);gl.drawArrays(gl.TRIANGLES,0,m.k.n);}gl.blendEquation(gl.FUNC_ADD);gl.disable(gl.BLEND);gl.depthMask(true);gl.drawBuffers(A);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);gl.viewport(0,0,W,H);gl.useProgram(F.p);B.t.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(F.u('t'+i),i);});gl.activeTexture(gl.TEXTURE0);gl.uniform2f(F.u('R'),W,H);gl.uniform1f(F.u('uT'),boil);gl.uniform1f(F.u('uFade'),s.fade??1);gl.uniform1f(F.u('uFocus'),V.l(V.s(s.eye,s.at)));gl.uniform4fv(F.u('uCol'),cols);gl.drawArrays(gl.TRIANGLES,0,3);}
  return {face,loft,surf,box,prism,round,wall,stroke,group,rnd,render,open,close,upload,resize,gl,ink:true};
}
