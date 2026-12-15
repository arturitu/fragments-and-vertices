// One player for the three versions: <html data-film="story|ink|real"> says which film to open. Same cuts, same sound.
const V=[['story','./','Planes'],['ink','./ink.html','Ink'],['real','./real.html','Photo']];
document.querySelector('main').innerHTML=`<div id="f"><canvas id="v" width="720" height="1280" aria-label="Fragments and Vertices, a one-minute film without words"></canvas><div id="m" role="status">Loading</div>
<button id="g" aria-label="Play with sound" hidden></button>
<div id="c"><button id="p" aria-label="Play"></button><input id="s" type="range" min="0" step="0.01" value="0" aria-label="Position"><span id="t">0:00</span><button id="a" aria-label="Mute"></button><button id="x" aria-label="Full screen"><svg viewBox="0 0 24 24"><path d="M4 4h6v2H6v4H4zm10 0h6v6h-2V6h-4zM4 14h2v4h4v2H4zm14 0h2v6h-6v-2h4z"/></svg></button></div></div>`;
{const n=document.createElement('nav');n.setAttribute('aria-label','Versions');n.innerHTML=V.map(([k,u,t])=>`<a href="${u}"${k===document.documentElement.dataset.film?' aria-current="page"':''}>${t}</a>`).join('');document.getElementById('f').append(n);}
const $=i=>document.getElementById(i),I={play:'<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>',pause:'<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg>',loud:'<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 8.5a5 5 0 010 7M18.5 6a8.500 8.500 0 010 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',mute:'<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9.500l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'};
try{
 const {film,DURATION,FPS,STARTS,SHOTS}=await import(`./${document.documentElement.dataset.film}/film.js`),F=await film($('v'));
 // one small file of real recordings, already cut with the picture (tools/sound.mjs)
 const pcm=fetch('./story/sound.m4a').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
 // build every set and warm every cut before the first frame, so cuts land on time
 for(let i=0;i<F.cuts;i++){F.draw(STARTS[i]+.05);await new Promise(r=>setTimeout(r));}
 let T=0,on=false,last=0,shown=-1,idle=0,slow=0,size=720,clock=-1,moved=0;$('s').max=DURATION;
 // sound: one buffer, started at the film's own position
 let ac=null,amp=null,buf=null,src=null,s0=0,f0=0,quiet=false,wait=0;
 const hush=()=>{if(!src)return;const x=src;src=null;x.g.gain.setTargetAtTime(0,ac.currentTime,.008);x.stop(ac.currentTime+.05);};
 const sound=()=>{hush();if(!on||!buf||ac.state!=='running')return;src=ac.createBufferSource();src.buffer=buf;src.g=ac.createGain();src.g.gain.setValueAtTime(0,ac.currentTime);src.g.gain.linearRampToValueAtTime(1,ac.currentTime+.008);src.connect(src.g).connect(amp);s0=ac.currentTime;f0=T;src.start(0,T);};
 const heard=()=>f0+ac.currentTime-s0-(ac.outputLatency||ac.baseLatency||0);
 const wire=async()=>{if(!ac){ac=new AudioContext();amp=ac.createGain();amp.gain.value=quiet?0:1;amp.connect(ac.destination);const c=await pcm;if(c)buf=await ac.decodeAudioData(c);}if(ac.state!=='running'){ac.onstatechange=()=>{if(ac.state==='running'&&on&&!src)sound();};await Promise.race([ac.resume(),new Promise(r=>setTimeout(r,500))]);
  // a sound card takes a moment to wake: start only once its clock is really moving
  for(let i=0,c=ac.currentTime;i<40&&ac.state==='running'&&ac.currentTime<c+.15;i++)await new Promise(r=>setTimeout(r,20));}};
 const mute=v=>{quiet=v;$('a').innerHTML=v?I.mute:I.loud;$('a').setAttribute('aria-label',v?'Sound on':'Mute');if(amp)amp.gain.setTargetAtTime(v?0:1,ac.currentTime,.01);};
 const paint=()=>{const n=Math.floor(T*FPS+1e-4);if(n===shown)return;shown=n;const a=performance.now();F.draw(n/FPS);return performance.now()-a;};
 const label=()=>{$('s').value=T;const q=Math.floor(T);$('t').textContent=`${Math.floor(q/60)}:${String(q%60).padStart(2,'0')}`;};
 const wake=()=>{document.body.classList.remove('idle');clearTimeout(idle);if(on)idle=setTimeout(()=>document.body.classList.add('idle'),1800);};
 let busy=false;
 const set=async v=>{if(busy)return;if(v){busy=true;$('g').hidden=true;try{await wire();}catch(e){console.error(e);}busy=false;}on=v;moved=performance.now();sound();$('p').innerHTML=v?I.pause:I.play;$('p').setAttribute('aria-label',v?'Pause':'Play');last=0;wake();if(v)requestAnimationFrame(tick);};
 const tick=now=>{if(!on)return;const dt=last?(now-last)/1000:0;last=now;T+=Math.min(dt,.25);
  // picture follows sound
  // unless the sound card has stopped: then the picture goes on alone, and the sound rejoins it later
  if(src){const c=ac.currentTime;if(c!==clock){if(now-moved>600&&moved){moved=now;clock=c;sound();}moved=now;clock=c;}}
  if(src&&now-moved<600){const d=heard()-T;T+=Math.abs(d)>.12?d:d*.1;if(T<f0)T=f0;}
  // if the machine cannot keep up, give it fewer pixels rather than fewer frames
  if(dt>.06&&++slow>12&&size>432){size=size>540?540:432;slow=0;shown=-1;F.resize(size,size*16/9);}
  if(T>=DURATION){T=DURATION-.001;paint();label();set(false);T=0;$('g').hidden=false;return;}paint();label();requestAnimationFrame(tick);};
 const seek=t=>{T=Math.max(0,Math.min(DURATION-.01,t));shown=-1;hush();clearTimeout(wait);wait=setTimeout(sound,90);paint();label();wake();};
 $('p').onclick=$('v').onclick=$('g').onclick=()=>set(!on);$('a').onclick=()=>mute(!quiet);$('s').oninput=e=>seek(+e.target.value);$('x').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('f').requestFullscreen?.();
 addEventListener('pointermove',wake);addEventListener('keydown',e=>{const i=SHOTS.findLastIndex(x=>x<=T+1e-4);if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();set(!on);}if(e.key==='m')mute(!quiet);if(e.target.id==='s')return;if(e.key==='ArrowRight')seek(SHOTS[i+1]??T);if(e.key==='ArrowLeft')seek(T-SHOTS[i]>.6?SHOTS[i]:SHOTS[Math.max(0,i-1)]);wake();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&on)set(false);});
 $('m').textContent='';seek(1.8);T=0;label();$('g').innerHTML=I.play;$('g').hidden=false;$('p').innerHTML=I.play;mute(false);$('m').textContent='';globalThis.player={get T(){return T;},get size(){return size;},get drift(){return src?heard()-T:null;},get playing(){return !!src;}};
}catch(e){$('m').textContent='This film needs WebGL 2. Try a recent version of Chrome, Safari or Firefox.';console.error(e);document.title='ERR '+e.message;}
