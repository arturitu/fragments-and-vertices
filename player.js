// Three looks of one film, side by side and in step: one clock, one soundtrack, three pictures.
const LOOKS=[['story','Planes'],['ink','Ink'],['real','Slop']];
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`,I={play:svg('<path d="M7 4l13 8-13 8z"/>'),pause:svg('<path d="M6 4h4v16H6zm8 0h4v16h-4z"/>'),
  loud:svg('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 8.5a5 5 0 010 7M18.5 6a8.500 8.500 0 010 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'),mute:svg('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9.500l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>')};
const $=i=>document.getElementById(i),rest=ms=>new Promise(r=>setTimeout(r,ms));
$('looks').innerHTML=LOOKS.map(([,t])=>`<figure><div class="pic"><canvas width="720" height="1280" role="img" aria-label="Fragments and Vertices, ${t}"></canvas><span class="note" role="status">Loading</span></div><figcaption>${t}</figcaption></figure>`).join('');
$('bar').innerHTML=`<button id="p" aria-label="Play" disabled>${I.play}</button><input id="s" type="range" min="0" step="0.01" value="0" aria-label="Position" disabled><span id="t">0:00</span><button id="a" aria-label="Mute">${I.loud}</button>`;
const V=[...document.querySelectorAll('figure')].map((el,i)=>({el,key:LOOKS[i][0],name:LOOKS[i][1],note:el.querySelector('.note'),canvas:el.querySelector('canvas'),film:null,shown:-1,size:720,seen:true}));
// one small file of real recordings, already cut with the picture (tools/sound.mjs)
const pcm=fetch('./story/sound.m4a').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
let DURATION=60,FPS=24,STARTS=[],SHOTS=[0],T=0,on=false,last=0,slow=0,keep=1,clock=-1,moved=0,busy=false;
// ---- picture
// each look is drawn at the size it is shown, and not at all while it is out of sight (slid away on a phone)
const fit=()=>{for(const v of V){if(!v.film)continue;const w=Math.round(Math.max(320,Math.min(720,v.canvas.clientWidth*devicePixelRatio)*keep)/18)*18;if(w!==v.size){v.size=w;v.film.resize(w,w*16/9);v.shown=-1;}}};
const paint=v=>{if(!v.film||!v.seen)return;const n=Math.floor(T*FPS+1e-4);if(n===v.shown)return;v.shown=n;v.film.draw(n/FPS);};
const all=()=>{for(const v of V)paint(v);};
let later=0;const soon=()=>{cancelAnimationFrame(later);later=requestAnimationFrame(all);};
const label=()=>{$('s').value=T;const q=Math.floor(T),c=`${Math.floor(q/60)}:${String(q%60).padStart(2,'0')}`;$('t').textContent=c;$('s').setAttribute('aria-valuetext',c);};
const dress=()=>{$('p').innerHTML=on?I.pause:I.play;$('p').setAttribute('aria-label',on?'Pause':'Play');};
// ---- sound: one buffer, started at the film's own position
let ac=null,amp=null,buf=null,src=null,s0=0,f0=0,quiet=false,wait=0;
const hush=()=>{if(!src)return;const x=src;src=null;x.g.gain.setTargetAtTime(0,ac.currentTime,.008);x.stop(ac.currentTime+.05);};
const sound=()=>{hush();if(!on||!buf||ac.state!=='running')return;src=ac.createBufferSource();src.buffer=buf;src.g=ac.createGain();src.g.gain.setValueAtTime(0,ac.currentTime);src.g.gain.linearRampToValueAtTime(1,ac.currentTime+.008);src.connect(src.g).connect(amp);s0=ac.currentTime;f0=T;src.start(0,T);};
const heard=()=>f0+ac.currentTime-s0-(ac.outputLatency||ac.baseLatency||0);
const wire=async()=>{if(!ac){ac=new AudioContext();amp=ac.createGain();amp.gain.value=quiet?0:1;amp.connect(ac.destination);const c=await pcm;if(c)buf=await ac.decodeAudioData(c);}
  if(ac.state!=='running'){ac.onstatechange=()=>{if(ac.state==='running'&&on&&!src)sound();};await Promise.race([ac.resume(),rest(500)]);
    // a sound card takes a moment to wake: start only once its clock is really moving
    for(let i=0,c=ac.currentTime;i<40&&ac.state==='running'&&ac.currentTime<c+.15;i++)await rest(20);}};
const mute=v=>{quiet=v;$('a').innerHTML=v?I.mute:I.loud;$('a').setAttribute('aria-label',v?'Sound on':'Mute');if(amp)amp.gain.setTargetAtTime(v?0:1,ac.currentTime,.01);};
// ---- playing
const set=async v=>{if(busy||!V.some(v=>v.film))return;if(v){busy=true;try{await wire();}catch(e){console.error(e);}busy=false;if(T>=DURATION-.05)T=0;}on=v;moved=performance.now();last=slow=0;sound();dress();if(v)requestAnimationFrame(tick);else soon();};
const tick=t=>{if(!on)return;const dt=last?(t-last)/1000:0;last=t;T+=Math.min(dt,.25);
  // picture follows sound, unless the sound card has stopped: then the picture goes on alone and the sound rejoins it later
  if(src){const c=ac.currentTime;if(c!==clock){if(t-moved>600&&moved){moved=t;clock=c;sound();}moved=t;clock=c;}}
  if(src&&t-moved<600){const d=heard()-T;T+=Math.abs(d)>.12?d:d*.1;if(T<f0)T=f0;}
  // if the machine cannot keep up, give it fewer pixels rather than fewer frames
  if(dt>.06&&++slow>12&&keep>.5){keep*=.8;slow=0;fit();}
  if(T>=DURATION){T=DURATION-.001;all();label();set(false);return;}
  all();label();requestAnimationFrame(tick);};
const seek=t=>{T=Math.max(0,Math.min(DURATION-.01,t));last=0;hush();clearTimeout(wait);wait=setTimeout(sound,90);soon();label();};
// a click on the pictures does the same as the one play button
$('looks').onclick=()=>set(!on);
const settle=()=>{fit();soon();};addEventListener('resize',settle);
{const o=new IntersectionObserver(E=>{for(const e of E)V.find(v=>v.el===e.target).seen=e.isIntersecting;soon();});for(const v of V)o.observe(v.el);}
$('p').onclick=()=>set(!on);$('a').onclick=()=>mute(!quiet);$('s').oninput=e=>seek(+e.target.value);
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const i=SHOTS.findLastIndex(x=>x<=T+1e-4);if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();set(!on);}if(e.key==='m')mute(!quiet);
  if(e.target.id==='s')return;if(e.key==='ArrowRight')seek(SHOTS[i+1]??T);if(e.key==='ArrowLeft')seek(T-SHOTS[i]>.6?SHOTS[i]:SHOTS[Math.max(0,i-1)]);});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&on)set(false);});
// ---- opening: one look after another, every set built and every cut warmed, so nothing stutters later
const POSTER=1.8;dress();
for(const v of V){try{await rest(30);const m=await import(`./${v.key}/film.js`);({DURATION,FPS,STARTS,SHOTS}=m);const F=await m.film(v.canvas);for(let i=0;i<F.cuts;i++){F.draw(STARTS[i]+.05);await rest(0);}F.draw(POSTER);v.film=F;v.note.remove();}
  catch(e){console.error(e);v.note.textContent='This look needs WebGL 2. Try a recent version of Chrome, Safari or Firefox.';}}
if(V.some(v=>v.film)){T=POSTER;fit();all();T=0;$('s').max=DURATION;$('s').disabled=$('p').disabled=false;}
label();dress();
globalThis.player={V,seek,set,get T(){return T;},get on(){return on;},get src(){return src;},get keep(){return keep;}};
