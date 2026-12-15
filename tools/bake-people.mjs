// Bakes the three people of the photographic version out of MakeHuman's CC0 data.
// node tools/bake-people.mjs <makehuman/data> <system assets> <texture folder>   -> real/assets/*.bin, *.json, *.jpg
import {readFileSync as rd,writeFileSync as wr} from 'node:fs';import {execFileSync as ex} from 'node:child_process';
const [D,S,PH]=process.argv.slice(2),OUT=new URL('../real/assets/',import.meta.url).pathname;
const text=f=>rd(f,'utf8').split('\n');
const obj=f=>{const v=[],t=[],F=[];let g='';for(const l of text(f)){const p=l.trim().split(/\s+/);if(p[0]==='v')v.push(p.slice(1,4).map(Number));else if(p[0]==='vt')t.push(p.slice(1,3).map(Number));else if(p[0]==='g')g=p[1];else if(p[0]==='f')F.push({g,c:p.slice(1).map(q=>q.split('/').map(x=>x===''?NaN:+x-1))});}return {v,t,F};};
const base=obj(`${D}/3dobjs/base.obj`),NV=base.v.length;
const tg=f=>{const o=new Map();for(const l of text(`${D}/targets/${f}.target`)){if(!l||l[0]==='#')continue;const p=l.trim().split(/\s+/).map(Number);if(p.length===4)o.set(p[0],p.slice(1));}return o;};
const add=(V,f,k)=>{for(const [i,d] of tg(f))for(let a=0;a<3;a++)V[i][a]+=d[a]*k;};
// skeleton, folded down to the bones this film moves
const rig=JSON.parse(rd(`${D}/rigs/default.mhskel`)),wt=JSON.parse(rd(`${D}/rigs/default_weights.mhw`)).weights;
const KEEP=new Set(['root','spine05','spine04','spine03','spine02','spine01','neck01','neck02','neck03','head','jaw',...['L','R'].flatMap(s=>['eye','orbicularis03','orbicularis04','clavicle','shoulder01','upperarm01','upperarm02','lowerarm01','lowerarm02','wrist','pelvis','upperleg01','upperleg02','lowerleg01','lowerleg02','foot','toe1-1',...[1,2,3,4,5].flatMap(i=>[1,2,3].map(j=>`finger${i}-${j}`))].map(b=>`${b}.${s}`))]);
const up=b=>{while(!KEEP.has(b))b=rig.bones[b].parent;return b;},BONES=[];{const put=b=>{if(BONES.includes(b))return;const p=rig.bones[b].parent;if(p)put(up(p));BONES.push(b);};for(const b of KEEP)put(b);}
const par=b=>{let p=rig.bones[b].parent;return p?up(p):null;};
const W=Array.from({length:NV},()=>({}));for(const [b,L] of Object.entries(wt)){const i=BONES.indexOf(/^toe/.test(b)?'toe1-1'+b.slice(-2):up(b));for(const [v,w] of L)W[v][i]=(W[v][i]||0)+w;}
const mixW=L=>{const o={};for(const [w,k] of L)if(k>0)for(const b in w)o[b]=(o[b]||0)+w[b]*k;return o;};
// Catmull-Clark over arrays of numbers; corners keep their own uv
function subdivide(m){const n=m.P[0].length,nv=m.P.length,E=new Map(),fp=[],fv=Array.from({length:nv},()=>[]),ev=Array.from({length:nv},()=>[]),key=(a,b)=>a<b?a*1e6+b:b*1e6+a,avg=L=>{const o=new Array(n).fill(0);for(const p of L)for(let i=0;i<n;i++)o[i]+=p[i]/L.length;return o;};
  m.F.forEach((f,i)=>{fp.push(avg(f.v.map(v=>m.P[v])));f.v.forEach((v,j)=>{fv[v].push(i);const w=f.v[(j+1)%f.v.length],k=key(v,w);let e=E.get(k);if(!e){E.set(k,e={a:v,b:w,f:[]});ev[v].push(e);ev[w].push(e);}e.f.push(i);});});
  const P=m.P.map((p,v)=>{const b=ev[v].filter(e=>e.f.length<2);if(!fv[v].length)return p;if(b.length)return b.length===2?p.map((x,i)=>x*.75+b.reduce((s,e)=>s+m.P[e.a===v?e.b:e.a][i],0)*.125):p;const k=fv[v].length,F=avg(fv[v].map(i=>fp[i])),R=avg(ev[v].map(e=>m.P[e.a].map((x,i)=>(x+m.P[e.b][i])/2)));return p.map((x,i)=>(F[i]+2*R[i]+(k-3)*x)/k);});
  const W=m.W.slice(),fi=fp.map((p,i)=>{P.push(p);W.push(mixW(m.F[i].v.map(v=>[m.W[v],1/m.F[i].v.length])));return P.length-1;});for(const e of E.values()){const A=m.P[e.a],B=m.P[e.b];P.push(e.f.length<2?avg([A,B]):avg([A,B,fp[e.f[0]],fp[e.f[1]]]));W.push(mixW([[m.W[e.a],.5],[m.W[e.b],.5]]));e.i=P.length-1;}
  const T=m.T.slice(),tE=new Map(),F=[];m.F.forEach((f,i)=>{const k=f.v.length,tc=T.push([0,1].map(a=>f.t.reduce((s,t)=>s+m.T[t][a],0)/k))-1,te=f.t.map((t,j)=>{const u=f.t[(j+1)%k],q=key(t,u);if(!tE.has(q))tE.set(q,T.push([0,1].map(a=>(m.T[t][a]+m.T[u][a])/2))-1);return tE.get(q);}),e=f.v.map((v,j)=>E.get(key(v,f.v[(j+1)%k])).i);
    for(let j=0;j<k;j++){const h=(j+k-1)%k;F.push({...f,v:[f.v[j],e[j],fi[i],e[h]],t:[f.t[j],te[j],tc,te[h]]});}});return {P,W,T,F};}
const normals=m=>{const N=m.P.map(()=>[0,0,0]);for(const f of m.F)for(let j=1;j+1<f.v.length;j++){const [a,b,c]=[f.v[0],f.v[j],f.v[j+1]].map(i=>m.P[i]),u=[0,1,2].map(i=>b[i]-a[i]),v=[0,1,2].map(i=>c[i]-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const i of [f.v[0],f.v[j],f.v[j+1]])for(let k=0;k<3;k++)N[i][k]+=n[k];}return N.map(n=>{const l=Math.hypot(...n)||1;return n.map(x=>x/l);});};
const pix=(f,w=256)=>ex('ffmpeg',['-v','error','-i',f,'-vf',`scale=${w}:${w}`,'-f','rawvideo','-pix_fmt','rgba','-'],{maxBuffer:1e9});
function person(name,o){
  const V=base.v.map(p=>p.slice()),g=o.sex,age=o.age>25?[['young',1-(o.age-25)/65],['old',(o.age-25)/65]]:[['young',1]];
  for(const [a,k] of age){add(V,`macrodetails/caucasian-${g}-${a}`,k);const mu=o.muscle,we=o.weight,M=mu<.5?[['min',1-mu*2],['average',mu*2]]:[['average',2-mu*2],['max',mu*2-1]],U=we<.5?[['min',1-we*2],['average',we*2]]:[['average',2-we*2],['max',we*2-1]];for(const [m,x] of M)for(const [w,y] of U)if(k*x*y>.001)add(V,`macrodetails/universal-${g}-${a}-${m}muscle-${w}weight`,k*x*y);}
  for(const [f,k] of Object.entries(o.shape||{}))for(const q of f.includes('|')?['l','r'].map(s=>f.replace('|',s)):[f])add(V,q,k);
  const body=base.F.filter(f=>f.g==='body'),used=new Set(body.flatMap(f=>f.c.map(c=>c[0])));let lo=1e9,hi=-1e9;for(const i of used){lo=Math.min(lo,V[i][1]);hi=Math.max(hi,V[i][1]);}const s=o.height/(hi-lo),fit=(p)=>[p[0]*s,(p[1]-lo)*s,p[2]*s];
  const morph=o.morphs.map(list=>{const M=new Map();for(const [f,k] of list)for(const [i,d] of tg(f)){const q=M.get(i)||[0,0,0];M.set(i,q.map((x,a)=>x+d[a]*k*s));}return M;}),zero=[0,0,0],full=i=>[...fit(V[i]),...morph.flatMap(M=>M.get(i)||zero)];
  const joint=n=>{const L=rig.joints[n],c=[0,0,0];for(const i of L)for(let a=0;a<3;a++)c[a]+=V[i][a]/L.length;return fit(c);};
  const bones=BONES.map(b=>({n:b,p:par(b)?BONES.indexOf(par(b)):-1,h:joint(rig.bones[b].head).map(x=>+x.toFixed(5)),t:joint(rig.bones[b].tail).map(x=>+x.toFixed(5))}));
  const meshes={},bytes=[];let off=0;const put=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength),p=(4-b.length%4)%4,r=off;bytes.push(b,Buffer.alloc(p));off+=b.length+p;return r;};
  const emit=(n,m,keep=()=>0)=>{const N=normals(m),idx=new Map(),vs=[],I={};for(const f of m.F){const k=keep(f);if(k<0)continue;const q=f.v.map((v,j)=>{const K=v*1e6+f.t[j];if(!idx.has(K)){idx.set(K,vs.length);vs.push([v,f.t[j],f.part||0]);}return idx.get(K);});for(let j=1;j+1<q.length;j++)(I[k]??=[]).push(q[0],q[j],q[j+1]);}
    const c=vs.length,pos=new Float32Array(c*3),nor=new Int8Array(c*4),uv=new Uint16Array(c*2),bi=new Uint8Array(c*4),bw=new Uint8Array(c*4),mo=new Int16Array(c*8);
    vs.forEach(([v,t,part],i)=>{const p=m.P[v];pos.set(p.slice(0,3),i*3);N[v].forEach((x,a)=>nor[i*4+a]=Math.round(x*127));nor[i*4+3]=part;const T=m.T[t]||[0,0];uv[i*2]=Math.max(0,Math.min(1,T[0]))*65535;uv[i*2+1]=Math.max(0,Math.min(1,1-T[1]))*65535;for(let a=0;a<3;a++){mo[i*8+a]=Math.round((p[3+a]||0)*2e5);mo[i*8+4+a]=Math.round((p[6+a]||0)*2e5);}
      let L=Object.entries(m.W[v]).sort((a,b)=>b[1]-a[1]).slice(0,4),z=L.reduce((s,x)=>s+x[1],0)||1,r=255;L.forEach(([b,w],j)=>{const q=j===L.length-1?r:Math.min(r,Math.round(w/z*255));bi[i*4+j]=+b;bw[i*4+j]=q;r-=q;});});
    const ix={};for(const k in I)ix[k]=[put(new Uint32Array(I[k])),I[k].length];meshes[n]={c,pos:put(pos),nor:put(nor),uv:put(uv),bi:put(bi),bw:put(bw),mo:put(mo),ix};console.log(name,n,'verts',c,'tris',Object.values(I).map(x=>x.length/3).join('+'));};
  // anything worn: each vertex rides on three vertices of the body
  const worn=f=>{const L=text(f+'.mhclo'),m=obj(f+'.obj'),sc=[1,1,1],P=[],Wc=[],del=new Set();let mode='';for(const l of L){const p=l.trim().split(/\s+/);if(p[0]==='#'||!p[0])continue;const a={x_scale:0,y_scale:1,z_scale:2}[p[0]];if(a!==undefined){sc[a]=Math.abs(V[+p[1]][a]-V[+p[2]][a])/+p[3];continue;}if(p[0]==='verts'){mode='v';continue;}if(p[0]==='delete_verts'){mode='d';continue;}if(isNaN(+p[0]))continue;
      if(mode==='v'){if(p.length===1){P.push(full(+p[0]));Wc.push(W[+p[0]]);}else{const i=p.slice(0,3).map(Number),w=p.slice(3,6).map(Number),d=p.slice(6,9).map(Number),A=i.map(full);P.push(A[0].map((_,k)=>w[0]*A[0][k]+w[1]*A[1][k]+w[2]*A[2][k]+(k<3?d[k]*sc[k]*s:0)));Wc.push(mixW(i.map((q,j)=>[W[q],w[j]])));}}
      else if(mode==='d'){const q=l.match(/\d+( - \d+)?/g)||[];for(const r of q){const [a,b]=r.split(' - ').map(Number);for(let i=a;i<=(b??a);i++)del.add(i);}}}
    return {m:{P,W:Wc,T:m.t,F:m.F.map(x=>({v:x.c.map(c=>c[0]),t:x.c.map(c=>isNaN(c[1])?0:c[1])}))},del};};
  const dels=[];for(const [n,w] of Object.entries(o.wear)){let {m,del}=worn(`${S}/clothes/${w.from}/${w.from}`);dels.push(del);const px=pix(`${S}/clothes/${w.from}/${w.from}_diffuse.png`,40);
    for(const f of m.F){const u=f.t.reduce((s,t)=>s+m.T[t][0],0)/f.t.length,v=1-f.t.reduce((s,t)=>s+m.T[t][1],0)/f.t.length,j=(Math.min(39,v*40|0)*40+Math.min(39,u*40|0))*4;f.part=w.part(u,v,px[j],px[j+1],px[j+2]);}
    if(w.puff){const N=normals(m);m.P=m.P.map((p,i)=>p.map((x,a)=>a<3?x+N[i][a]*w.puff:x));}m=subdivide(m);emit(n,m,f=>f.part<0?-1:f.part);}
  if(o.shoes){const {m,del}=worn(`${S}/clothes/${o.shoes}/${o.shoes}`);emit('shoes',m);if(dels.length)dels.push(del);}
  const vis=i=>dels.length&&!o.bare&&(o.shoes?dels.slice(0,-1).every(d=>d.has(i))||dels.at(-1).has(i):dels.every(d=>d.has(i)));let B={P:V.map((_,i)=>full(i)),W,T:base.t,F:body.map(f=>({v:f.c.map(c=>c[0]),t:f.c.map(c=>c[1]),k:f.c.every(c=>vis(c[0]))?-1:f.c.every(c=>dels.some(d=>d.has(c[0])))?1:0}))};
  emit('body',subdivide(B),f=>f.k);
  for(const [n,f] of Object.entries({eyes:'eyes/high-poly/high-poly',lash:'eyelashes/'+o.lash+'/'+o.lash,brow:'eyebrows/'+o.brow+'/'+o.brow,teeth:'teeth/teeth_base/teeth_base',tongue:'tongue/tongue01/tongue01',...(o.hair?{hair:`hair/${o.hair}/${o.hair}`}:{})}))emit(n,worn(`${S}/${f}`).m);
  wr(`${OUT}${name}.bin`,Buffer.concat(bytes));wr(`${OUT}${name}.json`,JSON.stringify({bones,meshes}));}
const blue=(r,g,b)=>b>r+12&&b>g+2;
const jacket=(u,v,r,g,b)=>blue(r,g,b)?2:r>g*1.12?1:0;
const smile=[['expression/units/caucasian/mouth-corner-puller',.75],['cheek/l-cheek-volume-incr',.25],['cheek/r-cheek-volume-incr',.25],['eyes/l-eye-bag-incr',.3],['eyes/r-eye-bag-incr',.3]],purse=[['expression/units/caucasian/mouth-protusion',.7],['expression/units/caucasian/mouth-pursing',.5]];
person('him',{sex:'male',age:60,muscle:.36,weight:.42,height:1.74,lash:'eyelashes01',brow:'eyebrow009',shoes:'shoes03',morphs:[smile,purse],
  shape:{'nose/nose-scale-vert-incr':.35,'nose/nose-scale-depth-incr':.45,'nose/nose-point-down':.35,'nose/nose-hump-incr':.45,'nose/nose-scale-horiz-incr':.25,'head/head-oval':.5,'head/head-scale-horiz-decr':.25,'forehead/forehead-scale-vert-incr':.3,'ears/|-ear-scale-incr':.5,'ears/|-ear-wing-incr':.35,'eyebrows/eyebrows-angle-up':.5,'eyes/|-eye-bag-incr':.5,'chin/chin-width-decr':.3,'mouth/mouth-upperlip-height-decr':.3,'mouth/mouth-laugh-lines-in':.4,'cheek/|-cheek-volume-decr':.35},
  wear:{jacket:{from:'male_casualsuit05',part:jacket,puff:.006}}});
person('her',{sex:'female',age:38,muscle:.42,weight:.40,height:1.67,lash:'eyelashes02',brow:'eyebrow001',shoes:'shoes03',bare:1,morphs:[smile,purse],
  shape:{'eyes/|-eye-scale-incr':.35,'nose/nose-scale-horiz-decr':.35,'nose/nose-scale-vert-decr':.15,'chin/chin-height-decr':.25,'head/head-oval':.5,'cheek/|-cheek-bones-incr':.5,'cheek/|-cheek-volume-decr':.25,'nose/nose-point-width-decr':.4,'head/head-fat-decr':.35,'mouth/mouth-scale-horiz-incr':.1,'neck/neck-scale-vert-incr':.3,'chin/chin-width-decr':.2},
  wear:{knit:{from:'male_casualsuit02',part:(u,v,r,g,b)=>v<.425?(u>.74?1:0):u>.77?1:2,puff:.006},coat:{from:'male_casualsuit05',part:jacket,puff:.002}}});
person('lover',{sex:'male',age:31,muscle:.62,weight:.45,height:1.82,lash:'eyelashes01',brow:'eyebrow008',morphs:[smile,purse],shape:{'head/head-rectangular':.4,'chin/chin-width-incr':.3,'cheek/|-cheek-bones-incr':.3},
  wear:{knit:{from:'male_casualsuit02',part:(u,v)=>v<.425?(u>.74?1:0):u>.77?1:2}}});
// pictures
const ff=(...a)=>ex('ffmpeg',['-v','error','-y',...a]);
ff('-i',`${S}/skins/old_caucasian_male/old_lightskinned_male_diffuse.png`,'-i',`${S}/skins/middleage_caucasian_male/middleage_lightskinned_male_diffuse.png`,'-filter_complex','[0][1]blend=all_expr=A*.5+B*.5,format=yuvj444p','-q:v','4',`${OUT}him-skin.jpg`);
ff('-i',`${S}/skins/middleage_caucasian_female/middleage_lightskinned_female_diffuse.png`,'-pix_fmt','yuvj444p','-q:v','4',`${OUT}her-skin.jpg`);
ff('-i',`${S}/skins/young_caucasian_male/young_lightskinned_male_diffuse.png`,'-pix_fmt','yuvj444p','-q:v','4',`${OUT}lover-skin.jpg`);
for(const [n,f] of [['jacket','male_casualsuit05'],['knit','male_casualsuit02']])ff('-i',`${S}/clothes/${f}/${f}_normal.png`,'-i',`${S}/clothes/${f}/${f}_ao.png`,'-i',`${S}/clothes/${f}/${f}_diffuse.png`,'-filter_complex',"[0]scale=1024:1024,format=gbrp[n];[1]scale=1024:1024,format=gray[a];[2]scale=1024:1024,format=gray[d];[n]extractplanes=r+g[r][g];[a][d]blend=all_expr=A[b];[g][b][r]mergeplanes=0x001020:gbrp,format=yuvj444p",'-q:v','3',`${OUT}${n}.jpg`);
for(const [n,f] of [['him-brow','eyebrows/eyebrow009/eyebrow009'],['her-brow','eyebrows/eyebrow001/eyebrow001'],['lover-brow','eyebrows/eyebrow008/eyebrow008'],['him-lash','eyelashes/eyelashes01/eyelashes01'],['her-lash','eyelashes/eyelashes02/eyelashes02'],['lover-lash','eyelashes/eyelashes01/eyelashes01'],['him-eye','eyes/materials/brownlight_eye'],['her-eye','eyes/materials/bluegreen_eye'],['lover-eye','eyes/materials/lightblue_eye'],['teeth','teeth/teeth_base/teeth'],['tongue','tongue/tongue01/tongue01_diffuse']])ff('-i',`${S}/${f}.png`,'-vf',`scale=${/hair/.test(n)?1024:512}:-1`,'-c:v','libwebp','-quality','86',`${OUT}${n}.webp`);
const L=['american_walnut_veneer','asphalt_02','brown_leather','concrete_pavement','cotton_jersey','diagonal_parquet','dirty_carpet','plastered_wall_04','poly_wool_herringbone','red_brick_03','ribbed_corduroy','rough_linen','wool_boucle'];
L.forEach((n,i)=>{ff('-i',`${PH}/${n}_d.jpg`,'-vf','scale=1024:1024','-q:v','5',`${OUT}t${i}.jpg`);ff('-i',`${PH}/${n}_n.jpg`,'-i',`${PH}/${n}_r.jpg`,'-filter_complex','[0]scale=512:512,format=gbrp,setsar=1,extractplanes=r+g[r][g];[1]scale=512:512,format=gray,setsar=1[b];[g][b][r]mergeplanes=0x001020:gbrp,format=yuvj444p','-q:v','3',`${OUT}n${i}.jpg`);});
