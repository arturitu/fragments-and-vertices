// The carving bench: flat facets, one hard key light, a candle, three tones. Scenes add triangles, then render once.
import {gl2,program,mesh,target,SCREEN,NOISE,hex} from './kit.js';
export const V={s:(a,b)=>a.map((x,i)=>x-b[i]),a:(a,b)=>a.map((x,i)=>x+b[i]),k:(a,k)=>a.map(x=>x*k),x:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],d:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],l:a=>Math.hypot(...a),n:a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l);},m:(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)};
const persp=(f,asp,n,r)=>[f/asp,0,0,0,0,f,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0];
const view=(e,a,r=0)=>{const z=V.n(V.s(e,a)),x0=V.n(V.x(Math.abs(z[1])>.98?[0,0,-1]:[0,1,0],z)),y0=V.x(z,x0),x=V.a(V.k(x0,Math.cos(r)),V.k(y0,Math.sin(r))),y=V.x(z,x);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.d(x,e),-V.d(y,e),-V.d(z,e),1];};
const mul=(a,b)=>{const o=[];for(let c=0;c<4;c++)for(let r=0;r<4;r++)o.push(a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3]);return o;};
export const C={skinH:'#cf9668',skinW:'#e6b18a',skinL:'#dda07a',rust:'#b0431c',hairH:'#5a5047',hairL:'#d8a144',hairL2:'#b57f30',red:'#a3161c',cord:'#8a6034',cord2:'#6b4725',trench:'#c6a575',trench2:'#a5855a',check:'#c3ab7c',trouser:'#5c4f3a',shoe:'#24150f',ink:'#15100e',white:'#efe3cb',lip:'#b8201c',lipH:'#a86a4c',lipL:'#b4624e',
 breton:'#f1ebdc',stripe:'#16151b',wall:'#8d5b37',brick:'#8a4128',brick2:'#75351f',brick3:'#9c5133',floor:'#6f3f23',floor2:'#5f341c',rug:'#7d1d17',wood:'#7c4924',wood2:'#a0623a',cloth:'#dcc59b',trim:'#c9a674',night:'#16233a',tower:'#0d1626',lampY:'#ffd27a',flame:'#fff0b8',glass:'#b9c7b8',wine:'#5a0812',bottle:'#22321f',gold:'#dba63e',pasta:'#e0b04e',leaf:'#4c5a2e',linen:'#8d9cab',linen2:'#7889a0',pinkw:'#b98f80',street:'#2a2d38',street2:'#23262f',stone:'#4d4650',cab:'#e0a61e',neon:'#ff4a3a',neon2:'#ffb84a',bulb:'#fff2c4',rain:'#a9b8cc',olive:'#59603a'};
export function stage(canvas){
  const gl=gl2(canvas);let D=[],id=0;const rgb={},ink=c=>rgb[C[c]]||(rgb[C[c]]=hex(C[c]));
  const face=(P,col,glow=0)=>{const i=++id,c=ink(col),n=P.length;for(let k=1;k+1<n;k++)for(let j=0;j<3;j++){const p=P[j?k+j-1:0];D.push(p[0],p[1],p[2],c[0],c[1],c[2],glow,i);}};
  const loft=(R,col,o={})=>{for(let r=0;r+1<R.length;r++)for(let i=0;i<R[r].length;i++){const j=(i+1)%R[r].length;if(o.skip?.(r,i))continue;face([R[r][i],R[r][j],R[r+1][j],R[r+1][i]],o.col?.(r,i)||col,o.glow);}if(!o.open){face(R[0],o.col?.(0,0)||col,o.glow);face(R[R.length-1],o.col?.(R.length-2,0)||col,o.glow);}};
  const U=[[-1,-1],[1,-1],[1,1],[-1,1]];
  const box=(c,s,col,yaw=0,glow=0)=>{const q=(x,y,z)=>{const a=x*s[0]/2,b=z*s[2]/2;return [c[0]+a*Math.cos(yaw)+b*Math.sin(yaw),c[1]+y*s[1]/2,c[2]-a*Math.sin(yaw)+b*Math.cos(yaw)];};loft([U.map(([x,z])=>q(x,-1,z)),U.map(([x,z])=>q(x,1,z))],col,{glow});};
  const prism=(a,b,ra,rb,n,col,fl=1,glow=0)=>{const d=V.n(V.s(b,a)),u=V.n(V.x(d,Math.abs(d[1])>.9?[0,0,1]:[0,1,0])),v=V.x(d,u),g=(c,r)=>Array.from({length:n},(_,i)=>{const t=(i+.5)/n*Math.PI*2;return [0,1,2].map(k=>c[k]+u[k]*Math.cos(t)*r+v[k]*Math.sin(t)*r*fl);});loft([g(a,ra),g(b,rb)],col,{glow});};
  const round=(x,y,z,r,n=8,k=1)=>Array.from({length:n},(_,i)=>{const t=(i+.5)/n*Math.PI*2;return [x+Math.cos(t)*r,y,z+Math.sin(t)*r*k];});
  // a wall as its own small stage: u along, v up, w out of the wall
  const wall=(o,ux,n)=>{const P=(u,v,w)=>[0,1,2].map(k=>o[k]+u*ux[k]+(k===1?v:0)+w*n[k]);return {P,quad:(u,v,su,sv,w,col,glow=0)=>face([P(u-su/2,v-sv/2,w),P(u+su/2,v-sv/2,w),P(u+su/2,v+sv/2,w),P(u-su/2,v+sv/2,w)],col,glow),box:([u,v,w],[a,b,c],col,glow=0)=>loft([U.map(([x,z])=>P(u+x*a/2,v-b/2,w+z*c/2)),U.map(([x,z])=>P(u+x*a/2,v+b/2,w+z*c/2))],col,{glow})};};
  let sd=77;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
  // One buffer per set, filled once. One for the actors, refilled for each new pose.
  const open=base=>{D=[];id=base||0;sd=77;},close=()=>D;
    const vs=`layout(location=0) in vec3 p;layout(location=1) in vec3 c;layout(location=2) in vec2 g;uniform mat4 M;out vec3 w;flat out vec3 k;flat out vec2 e;void main(){w=p;k=c;e=g;gl_Position=M*vec4(p,1);}`;
    const Z=program(gl,vs,`in vec3 w;flat in vec3 k;flat in vec2 e;out vec4 o;void main(){if(e.x>0.)discard;o=vec4(1);}`);
    const P=program(gl,vs,`in vec3 w;flat in vec3 k;flat in vec2 e;uniform vec3 uEye,uL,uKey,uSh,uCc;uniform vec4 uC;uniform mat4 uLm;uniform highp sampler2DShadow s;uniform int uGobo;uniform float uBr;out vec4 o;${NOISE}
     vec3 lin(vec3 c){return pow(c,vec3(2.2));}
     void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w)));if(dot(n,uEye-w)<0.)n=-n;
      vec3 l=normalize(uL-w);float nl=dot(n,l);vec4 q=uLm*vec4(w+n*.006,1);vec3 u=q.xyz/q.w*.5+.5;float in_=step(0.,q.w)*step(max(abs(u.x-.5),abs(u.y-.5)),.5);
      float sh=texture(s,vec3(u.xy,u.z-.0006))*in_;
      if(uGobo==1){vec2 g=u.xy-.5;g.x-=g.y*.12;sh*=step(abs(g.x),.40)*step(abs(g.y),.44)*step(.010,abs(g.x+.27));}else sh*=step(length(u.xy-.5),.47);
      float id=h(vec2(e.y,7.)),a=nl+(id-.5)*.10,lit=sh*step(0.,nl),tone=lit*(a>.62?1.:a>.28?.74:.50);
      vec3 b=lin(k);float lum=dot(b,vec3(.3,.6,.1));
      vec3 shade=mix(b,vec3(lum),.25)*uSh+vec3(.006,.010,.020);shade*=.72+.34*step(0.,dot(n,normalize(vec3(-.5,.75,.45))))+.30*(id-.5);
      vec3 c=mix(shade,b*uKey,tone);
      // the candle (or the neon): two flat steps, no shadow of its own
      vec3 d=uC.xyz-w;float r=length(d),cl=uC.w*max(0.,dot(n,d/r)+.25)/(.25+r*r);cl=cl>.9?.62:cl>.42?.36:cl>.16?.15:0.;c+=b*uCc*cl*(1.-.75*tone);
      c*=.94+.12*id;if(e.x>0.)c=lin(k)*(e.x>.9?1.6:e.x);
      vec3 t=normalize(cross(n,vec3(.3,1.,.2)));vec2 uv=vec2(dot(w,t)*26.,dot(w,cross(n,t))*210.)*uBr+e.y*3.7;c*=1.+(fb(uv)-.5)*.22;
      o=vec4(pow(c,vec3(1./2.2)),1);}`);
    const N=program(gl,SCREEN,`uniform sampler2D t;uniform vec2 R;uniform float F;out vec4 o;${NOISE}void main(){vec2 px=gl_FragCoord.xy*540./R.x;vec2 w=vec2(fb(px*.06)-.5,fb(px*.06+40.)-.5)*1.6;vec3 c=texture(t,(gl_FragCoord.xy+w*R.x/540.)/R).rgb;float g=(sin(px.x*2.1)+sin(px.y*2.1))*.25+n2(px*1.3)-.5;c*=1.+.035*g;o=vec4(c*F,1);}`);
    const SZ=2048,sf=gl.createFramebuffer(),sm=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,sm);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SZ,SZ);for(const [a,b] of [[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);
    gl.bindFramebuffer(gl.FRAMEBUFFER,sf);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,sm,0);gl.drawBuffers([gl.NONE]);
    let W=canvas.width,H=canvas.height,t=target(gl,W,H);
    const upload=(data,old)=>{if(!old)return mesh(gl,data,[3,3,2]);gl.bindBuffer(gl.ARRAY_BUFFER,old.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);old.n=data.length/8;return old;};
  function resize(w,h){if(w===W&&h===H)return;canvas.width=W=w;canvas.height=H=h;t.free();t=target(gl,W,H);}
  function render(s,M){const all=()=>{for(const m of M){gl.bindVertexArray(m.a);gl.drawArrays(gl.TRIANGLES,0,m.n);}};
    const Vm=mul(persp(s.f,W/H,.06,60),view(s.eye,s.at,s.tilt)),Lm=mul(persp(s.lf||1.15,1,.15,s.far||9),view(s.light,s.la));
    gl.bindFramebuffer(gl.FRAMEBUFFER,sf);gl.enable(gl.DEPTH_TEST);gl.viewport(0,0,SZ,SZ);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(Z.p);gl.uniformMatrix4fv(Z.u('M'),false,Lm);all();
    gl.bindFramebuffer(gl.FRAMEBUFFER,t.f);gl.viewport(0,0,W,H);gl.clearColor(...(s.sky||[.05,.06,.10]),1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(P.p);gl.bindTexture(gl.TEXTURE_2D,sm);gl.uniformMatrix4fv(P.u('M'),false,Vm);gl.uniformMatrix4fv(P.u('uLm'),false,Lm);for(const [n,v] of [['uEye',s.eye],['uL',s.light],['uKey',s.key],['uSh',s.shade],['uCc',s.glowCol||[1.5,.85,.4]]])gl.uniform3fv(P.u(n),v);gl.uniform4fv(P.u('uC'),s.glow||[0,0,0,0]);gl.uniform1i(P.u('uGobo'),s.gobo?1:0);gl.uniform1f(P.u('uBr'),s.br||1);all();t.resolve();
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);gl.useProgram(N.p);gl.bindTexture(gl.TEXTURE_2D,t.t);gl.uniform2f(N.u('R'),W,H);gl.uniform1f(N.u('F'),s.fade??1);gl.drawArrays(gl.TRIANGLES,0,3);
  }
  return {face,loft,box,prism,round,wall,rnd,render,open,close,upload,resize,gl};
}
