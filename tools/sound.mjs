// node tools/sound.mjs   mixes sounds/*.mp3 (real recordings, CC0) into story/sound.m4a, plus out/ambience.wav to listen to
// Places only: no voices. The one piece of music is the record on the turntable, and it stops when the record does.
// Each take is laid out whole, in take time, and then cut exactly where the picture is cut, so the missing seconds are missing here too.
import fs from 'node:fs';import {execFileSync} from 'node:child_process';import {STARTS,DURATION} from '../story/film.js';import {clarinet} from './clarinet.mjs';
// [shot, from, to] in take time, as in film.js, and dB for that piece: the level jumps with the picture
const KEEP=[[1,0,3,1],[1,4.7,6.6,-3],[1,8.7,11.8,1.5],[2,0,5,-1],[3,0,2.7,1],[3,4.1,6,-2.5],[3,7,10.4,1.5],[4,0,2.1,1],[4,3.5,6.4,-3],[5,0,3.6,.5],[5,5.1,8.7,-2.5],[5,9.9,13.7,1],[6,0,6,-1],[7,0,6,-2],[8,0,3.1,1],[8,5,7.5,-3],[8,8.4,13.8,0]];
const SR=48000,db=x=>10**(x/20),ss=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u);};let sd=5;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
const LIB={},clip=n=>LIB[n]||(LIB[n]=(()=>{const b=execFileSync('ffmpeg',['-v','fatal','-i',`sounds/${n}.mp3`,'-ac','2','-ar',''+SR,'-f','f32le','-'],{maxBuffer:1e9}),x=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),L=new Float32Array(x.length/2),R=new Float32Array(x.length/2);for(let i=0;i<L.length;i++){L[i]=x[2*i];R[i]=x[2*i+1];}return [L,R];})());
// the record: the piano, and a clarinet over it
{const [l,r]=clip('jazz'),c=clarinet(l.length/SR),rms=x=>{let e=0,n=0;for(const v of x)if(Math.abs(v)>1e-3){e+=v*v;n++;}return Math.sqrt(e/n);},g=1.1*rms(l)/rms(c);LIB.record=[l.map((v,i)=>v+g*(c[i]||0)),r.map((v,i)=>v+g*(c[i]||0))];}
// second-order Butterworth, so a street can be moved outside the window
const filt=(x,f,hp)=>{const w=2*Math.PI*f/SR,c=Math.cos(w),a=Math.sin(w)/Math.SQRT2,k=hp?(1+c)/2:(1-c)/2,a0=1+a,b0=k/a0,b1=(hp?-2*k:2*k)/a0,a1=-2*c/a0,a2=(1-a)/a0;let p=0,q=0,u=0,v=0;for(let i=0;i<x.length;i++){const y=b0*x[i]+b1*p+b0*q-a1*u-a2*v;q=p;p=x[i];v=u;u=y;x[i]=y;}return x;};
function desk(sec){const n=Math.ceil(sec*SR),L=new Float32Array(n),R=new Float32Array(n);
  const cut=(name,from,len,{hp=0,lp=0,mono=0,rate=1}={})=>{const s=clip(name),m=Math.round(len*SR),o=s.map(c=>{const y=new Float32Array(m);for(let i=0;i<m;i++){const p=from*SR+i*rate,j=Math.floor(p),f=p-j;y[i]=(c[j]||0)*(1-f)+(c[j+1]||0)*f;}if(hp)filt(y,hp,1);if(lp)filt(y,lp,0);return y;});if(mono)for(let i=0;i<m;i++)o[0][i]=o[1][i]=(o[0][i]+o[1][i])/2;return o;};
  const lay=(o,t,g,pan,fi,fo)=>{const i0=Math.round(t*SR),m=o[0].length,q=[Math.min(1,1-pan),Math.min(1,1+pan)];for(let i=0;i<m;i++){const k=i0+i;if(k<0||k>=n)continue;const e=g*Math.min(1,i/(fi*SR),(m-i)/(fo*SR));L[k]+=o[0][i]*e*q[0];R[k]+=o[1][i]*e*q[1];}};
  // a bed: level is loudness (rms, dB). A hit: level is its peak (dB)
  const bed=(name,from,level,o={})=>{const a=o.a||0,len=(o.b||sec)-a,c=cut(name,from,len,o);let e=0;for(let i=0;i<c[0].length;i++)e+=(c[0][i]**2+c[1][i]**2)/2;
    // even: single drops are held back so the rain stays one sound
    if(o.even){const k=Math.sqrt(e/c[0].length)*o.even;for(const x of c)for(let i=0;i<x.length;i++)x[i]=k*Math.tanh(x[i]/k);}
    lay(c,a,db(level)/Math.sqrt(e/c[0].length+1e-12),o.pan||0,o.fi||.005,o.fo||.005);};
  const hit=(name,from,len,t,level,o={})=>{const c=cut(name,from,len,o);let p=1e-6;for(const x of c)for(const v of x)p=Math.max(p,Math.abs(v));lay(c,t,db(level)/p,o.pan||0,o.fi||.004,o.fo||Math.min(.12,len*.4));};
  return {L,R,sec,bed,hit};}
const loudest=(name,win=.15)=>{const c=clip(name)[0],h=Math.round(win*SR);let b=0,at=0;for(let i=0;i+h<c.length;i+=h/3|0){let e=0;for(let j=0;j<h;j+=4)e+=c[i+j]**2;if(e>b){b=e;at=i+h/2;}}return at/SR;};
const PASS=loudest('car');
// ---- props, named by what is heard. Numbers are places in the recordings
const FORKS=[1.70,3.04,3.66,4.50,6.19,7.63,10.87,12.45,13.94,15.37],fork=(D,i,t,l,pan=-.15)=>D.hit('fork',FORKS[i]-.02,.75,t-.02,l,{pan,hp:160});
const GLASSES=[.91,2.67,4.27,7.40],glass=(D,i,t,l,pan=.35)=>D.hit('glass',GLASSES[i]-.02,1.5,t-.02,l,{pan});
const pass=(D,t,l,pan,far)=>D.hit('car',Math.max(0,PASS-2.6),5.1,t-Math.min(PASS,2.6),l,{pan,lp:far?900:0,hp:far?60:40,fi:.6,fo:.8});
const horn=(D,t,l,pan)=>D.hit('horn-far',1.60,1.9,t,l,{pan,hp:180,fi:.03,fo:.5});
// the flat: night outside, the record inside. The song goes on between the scenes; its last bars belong to the last one
const SONG={1:0,2:12.5,4:18,6:25,7:31.3,8:37.35},END=8.55;
const flat=(D,s,k=0)=>{D.bed('night',s*3.5,-43+k,{hp:50});D.bed('crackle',s*4,-52+k,{mono:1,pan:.25,hp:500,...(s===8?{b:END}:{})});D.bed('record',SONG[s],-37+k,{mono:1,pan:.2,hp:170,lp:4200,...(s===8?{b:END,fo:.3}:{})});};
const TAKES={
1:D=>{flat(D,1);fork(D,0,.62,-21);fork(D,4,.80,-27);fork(D,1,2.84,-23);pass(D,3.1,-20,-.3,1);glass(D,0,2.92,-25);
  glass(D,1,5.1,-30);horn(D,6.15,-24,-.4);glass(D,2,6.46,-24);},
2:D=>{flat(D,2,-1.5);fork(D,5,.18,-33,-.4);},
3:D=>{D.bed('night',20,-42,{hp:60,lp:2500});const T=Math.PI*2/8.6,B=[5.90,6.46,7.01,7.56,10.77];
  // only the push of the mattress, once per movement. No squeak: it sounded false
  for(let i=0,t=-.09;t<D.sec;i++,t+=T)D.hit('bed',B[i*3%5]-.12,.5,t-.12,-13-rnd()*2.5,{hp:70,lp:650,fi:.02,fo:.22});
  horn(D,2.25,-17,.5);pass(D,6.05,-16,.4,1);},
4:D=>{flat(D,4);fork(D,2,.45,-26);fork(D,6,1.3,-28);pass(D,2.2,-19,-.3,1);fork(D,3,2.0,-21);},
5:D=>{// out in the open: rain on the pavement all around, wet traffic going by
  D.bed('rain',4,-29,{hp:110,even:3.2});D.bed('rain-cars',6,-33,{hp:60});pass(D,1.2,-16,.4);pass(D,3.65,-13,.4);pass(D,8.75,-12,-.4);pass(D,12.2,-19,.4);D.hit('horn',.34,.9,3.0,-16,{pan:.4,lp:3000,fi:.01,fo:.1});D.hit('horn',4.54,.9,7.0,-24,{pan:-.5,lp:1600});
  // steps fall when the feet do: his 7.4, hers 8.1 radians a second
  const HIS=[.72,1.31,2.47,3.15,3.71,4.37,5.02,5.64,6.90,7.52],HERS=[.59,1.48,2.19,2.78,3.37,3.97,4.57,5.19,5.78,6.41,6.97];
  for(let k=0;;k++){const t=(Math.PI/2+k*Math.PI)/7.4+.05;if(t>D.sec)break;D.hit('shoes',HIS[k*7%10]-.03,.36,t-.03,-19-rnd()*3,{pan:-.2,hp:70,lp:6000});}
  for(let k=1;;k++){const t=(Math.PI/2+k*Math.PI-1.9)/8.1+.05;if(t>D.sec)break;D.hit('heels',HERS[k*5%11]-.02,.28,t-.02,-21-rnd()*3,{pan:.2,hp:120,lp:6500});}},
6:D=>{flat(D,6,-1.5);},
// nobody hears two hands touch: only the room and the record
7:D=>{flat(D,7,-3);D.bed('candle',3,-47,{hp:100,pan:.1});},
8:D=>{flat(D,8,1);pass(D,3.2,-17,.3,1);glass(D,3,2.95,-24);fork(D,7,5.14,-23,-.35);fork(D,8,7.1,-26,-.35);horn(D,7.05,-22,-.4);glass(D,0,7.38,-24);glass(D,1,9.18,-31);
  // the record has run out: the needle knocks, once a turn
  D.bed('crackle',36,-50,{a:END,mono:1,pan:.25,hp:400});for(let t=END+.25;t<D.sec;t+=Math.PI*2/3.49)D.hit('runout',3.92,.5,t,-25,{mono:1,pan:.2,hp:40});}
};
const N=Math.round(DURATION*SR),L=new Float32Array(N),R=new Float32Array(N),made={};let at=0;const mine=[];
for(const [n,a,b,g] of KEEP){if(!made[n]){made[n]=desk(Math.max(...KEEP.filter(k=>k[0]===n).map(k=>k[2]))+.05);TAKES[n](made[n]);}mine.push(at);
  // straight cuts, no crossfade: one thousandth of a second, only so they do not click
  const D=made[n],o=Math.round(at*SR),i0=Math.round(a*SR),m=Math.min(N-o,Math.round((b-a)*SR)),f=SR/1000,v=db(g+5);for(let i=0;i<m;i++){const e=Math.min(1,i/f,(m-i)/f)*v;L[o+i]=D.L[i0+i]*e;R[o+i]=D.R[i0+i]*e;}at+=b-a;}
const soft=x=>Math.abs(x)<.6?x:Math.sign(x)*(.6+.3*Math.tanh((Math.abs(x)-.6)/.3));for(let i=0;i<N;i++){const t=i/SR,e=Math.min(1,t/.2)*(1-ss(DURATION-.35,DURATION,t));L[i]=soft(L[i]*e);R[i]=soft(R[i]*e);}
const b=Buffer.alloc(44+N*4);b.write('RIFF',0);b.writeUInt32LE(36+N*4,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(2,22);b.writeUInt32LE(SR,24);b.writeUInt32LE(SR*4,28);b.writeUInt16LE(4,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(N*4,40);let bad=0;for(let i=0;i<N;i++){if(!Number.isFinite(L[i]+R[i]))bad++;b.writeInt16LE(Math.round(L[i]*32767),44+i*4);b.writeInt16LE(Math.round(R[i]*32767),46+i*4);}
fs.mkdirSync('out',{recursive:true});fs.writeFileSync('out/ambience.wav',b);execFileSync('ffmpeg',['-v','error','-y','-i','out/ambience.wav','-c:a','aac','-b:a','160k','-movflags','+faststart','story/sound.m4a']);
// the cuts must be the film's cuts, and they must be heard
console.log('bad samples',bad,'| same cuts as the film:',mine.length===STARTS.length&&mine.every((v,i)=>Math.abs(v-STARTS[i])<1e-6));
const lev=(a,z,f=200)=>{let lp=0,e=0;const k=1-Math.exp(-2*Math.PI*f/SR),i0=Math.round(a*SR),i1=Math.min(N,Math.round(z*SR));for(let i=i0;i<i1;i++){const v=(L[i]+R[i])/2;lp+=(v-lp)*k;e+=(v-lp)**2;}return 10*Math.log10(e/(i1-i0)+1e-12);};
console.log('cut: level of the piece, jump across the cut (dB)\n'+STARTS.map((t,i)=>`shot ${KEEP[i][0]} ${t.toFixed(1)}s ${lev(t,STARTS[i+1]||DURATION).toFixed(0)}  ${i?(lev(t+.01,t+.2)-lev(t-.2,t)).toFixed(0):''}`).join('\n'));
