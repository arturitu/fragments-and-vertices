// The clarinet on the record: a line written over sounds/jazz.mp3, played with single notes of a real clarinet (sounds/clarinet, named by MIDI note)
import fs from 'node:fs';import {execFileSync} from 'node:child_process';
const SR=48000,read=f=>{const b=execFileSync('ffmpeg',['-v','fatal','-i',f,'-ac','1','-ar',''+SR,'-f','f32le','-'],{maxBuffer:1e9});return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));};
// [second in the song, length, MIDI note, loudness]
export const LINE=[
[.35,.55,64,.7],[.9,.35,68,.75],[1.25,.95,71,.9],[2.25,.3,73,.8],[2.55,.35,71,.75],[2.9,1.4,66,.7],
[4.95,.35,69,.7],[5.3,1.1,73,1],[6.4,.6,71,.8],[7.0,.3,68,.6],[7.3,1.0,75,.95],[8.3,.4,71,.75],[8.9,.45,63,.6],[9.35,.35,67,.65],[9.7,1.7,71,.75],
[12.7,.4,71,.7],[13.1,.45,75,.85],[13.55,1.3,78,.9],[14.85,.35,75,.75],[15.2,.5,73,.7],[15.7,.7,71,.7],[16.4,1.0,68,.65],
[18.2,.4,75,.8],[18.6,.35,76,.85],[18.95,.4,75,.75],[19.35,1.2,71,.75],[21.05,.4,72,.7],[21.45,.4,75,.8],[21.85,1.0,77,.95],[22.85,.4,75,.75],[23.25,.5,72,.7],[23.75,.45,69,.65],[24.2,.9,66,.65],
[25.3,.4,75,.75],[25.7,.35,71,.7],[26.05,.9,66,.65],[27.1,.4,69,.75],[27.5,.5,73,.9],[28.0,1.0,72,.85],[29.0,.3,70,.7],[29.3,.35,68,.65],[29.65,1.3,66,.65],
[31.6,.45,68,.65],[32.05,.65,72,.8],[32.7,.45,70,.7],[33.3,.4,73,.8],[33.7,.95,76,.95],[34.65,.35,73,.75],[35.0,1.4,71,.8],[36.4,.45,68,.65],
[37.5,.45,64,.65],[37.95,.5,68,.75],[38.45,.75,73,.85],[39.3,.45,70,.75],[39.75,.45,67,.7],[40.2,.7,63,.65],[41.0,.3,66,.7],[41.3,.3,73,.8],[41.6,.85,72,.95],[42.45,.55,68,.7],[43.0,.5,75,.85],[43.5,.5,72,.75],[44.0,1.8,68,.7]];
export function clarinet(sec){const out=new Float32Array(Math.ceil(sec*SR)),S=fs.readdirSync('sounds/clarinet').filter(f=>f.endsWith('.mp3')).map(f=>{const x=read('sounds/clarinet/'+f);let e=0;for(let i=SR;i<2*SR;i++)e+=x[i]**2;return {m:parseInt(f),x,g:.1/Math.sqrt(e/SR)};});
  LINE.forEach(([t,d,m,v],k)=>{const s=S.reduce((a,b)=>Math.abs(b.m-m)<Math.abs(a.m-m)?b:a),q=LINE[k-1],n=LINE[k+1],slur=q&&t-q[0]-q[1]<.06,tied=n&&n[0]-t-d<.06;
    // slurred notes skip the tongue; the first of a phrase is breathed and leans up into the pitch
    let p=(slur?.22:.0)*SR;const fi=slur?.04:.05,fo=tied?.045:Math.min(.3,d*.35),N=Math.round((d+(tied?.04:0))*SR),i0=Math.round(t*SR);
    for(let i=0;i<N;i++){const u=i/SR,r=u/d,bend=(slur?-18:-55)*Math.exp(-u/(slur?.025:.06)),vib=d>.8?13*Math.min(1,Math.max(0,(u-.35)/.4))*Math.sin(2*Math.PI*5.1*u):0;p+=2**((m-s.m+(bend+vib)/100)/12);const j=Math.floor(p),f=p-j,y=(s.x[j]||0)*(1-f)+(s.x[j+1]||0)*f;
      const e=Math.sin(Math.PI/2*Math.min(1,u/fi))*Math.sin(Math.PI/2*Math.min(1,(N-i)/SR/fo)),swell=.82+.18*Math.sin(Math.PI*Math.min(1,r*1.1));if(i0+i<out.length)out[i0+i]+=y*s.g*v*e*swell;}});
  // a small room, so it stands near the piano
  const wet=new Float32Array(out.length);for(const [ms,g] of [[29.7,.76],[37.1,.74],[41.1,.72],[43.7,.70]]){const D=Math.round(ms*SR/1000),b=new Float32Array(out.length);let lp=0;for(let i=0;i<b.length;i++){const z=i>=D?b[i-D]:0;lp+=(z-lp)*.35;b[i]=out[i]+g*lp;wet[i]+=(b[i]-out[i])*.25;}}
  for(const ms of [5,1.7]){const D=Math.round(ms*SR/1000),b=wet.slice();for(let i=D;i<b.length;i++){b[i]=-.7*wet[i]+wet[i-D]+.7*b[i-D];}wet.set(b);}
  for(let i=0;i<out.length;i++)out[i]+=.3*wet[i];return out;}
