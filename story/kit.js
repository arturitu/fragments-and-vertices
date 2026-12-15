// Small mesh kit shared by the looks: polygons, ink ribbons and flat facets go to one draw call, then one print pass.
export const FR=[540,960];
export function gl2(canvas){const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:true});if(!gl)throw Error('WebGL 2 needed');return gl;}
export function program(gl,vs,fs){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h);}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};return {p,u:n=>u[n]??(u[n]=gl.getUniformLocation(p,n))};}
const area=P=>P.reduce((s,a,i)=>{const b=P[(i+1)%P.length];return s+a[0]*b[1]-b[0]*a[1];},0);
export function ears(P){ // ear clipping, enough for hand-drawn outlines
  const ix=P.map((_,i)=>i);if(area(P)<0)ix.reverse();const out=[];let guard=0;
  const cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  while(ix.length>3&&guard++<999){let cut=false;for(let i=0;i<ix.length;i++){const a=ix[(i+ix.length-1)%ix.length],b=ix[i],c=ix[(i+1)%ix.length];if(cr(P[a],P[b],P[c])<=0)continue;
      if(ix.some(k=>k!==a&&k!==b&&k!==c&&cr(P[a],P[b],P[k])>=0&&cr(P[b],P[c],P[k])>=0&&cr(P[c],P[a],P[k])>=0))continue;out.push(a,b,c);ix.splice(i,1);cut=true;break;}if(!cut)break;}
  if(ix.length===3)out.push(...ix);return out;}
export function smoothLine(P,n=8,closed=false){if(P.length<3)return P;const o=[],g=i=>closed?P[(i+P.length)%P.length]:P[Math.max(0,Math.min(P.length-1,i))];const m=closed?P.length:P.length-1;
  for(let i=0;i<m;i++)for(let k=0;k<n;k++){const t=k/n,a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)));}
  o.push(g(m));return o;}
// Print target with MSAA, resolved to a texture
export function target(gl,w,h,s=4){const f=gl.createFramebuffer(),r=gl.createRenderbuffer(),z=gl.createRenderbuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);
  gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,gl.RGBA8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,r);
  gl.bindRenderbuffer(gl.RENDERBUFFER,z);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,z);
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const g=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,g);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
  return {f,t,w,h,free(){gl.deleteFramebuffer(f);gl.deleteFramebuffer(g);gl.deleteRenderbuffer(r);gl.deleteRenderbuffer(z);gl.deleteTexture(t);},resolve(){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,g);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);}};}
export function mesh(gl,data,sizes){const a=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);const st=sizes.reduce((x,y)=>x+y,0);let o=0;sizes.forEach((s,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,st*4,o*4);o+=s;});return {a,b,n:data.length/st};}
export const SCREEN='void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}';
export const NOISE=`float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return n2(p)*.5+n2(p*2.1+7.)*.27+n2(p*4.3+3.)*.15+n2(p*8.7)*.08;}`;
export const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);
// Place local art: scale, mirror, translate
export const T=(s,x,y,m=1,r=0)=>p=>{const a=p[0]*s*m,b=p[1]*s,c=Math.cos(r),d=Math.sin(r);return [x+a*c-b*d,y+a*d+b*c];};
