// Everything the photographic version needs from disk: three people, their textures, and the materials of the rooms.
const at=f=>new URL('./assets/'+f,import.meta.url),get=async(f,k)=>{const r=await fetch(at(f));if(!r.ok)throw Error('missing '+f);return r[k]();};
const pic=async f=>createImageBitmap(await get(f,'blob'),{premultiplyAlpha:'none',colorSpaceConversion:'none'});
const OWN={him:['skin.jpg','brow.webp','lash.webp','eye.webp'],her:['skin.jpg','brow.webp','lash.webp','eye.webp'],lover:['skin.jpg','brow.webp','lash.webp','eye.webp']};
export async function load(){const pics={},people={},jobs=[];
  for(const n in OWN){jobs.push(Promise.all([get(n+'.json','json'),get(n+'.bin','arrayBuffer')]).then(([j,b])=>people[n]={...j,b}));for(const f of OWN[n])jobs.push(pic(`${n}-${f}`).then(p=>pics[`${n}-${f.split('.')[0]}`]=p));}
  for(const f of ['jacket.jpg','knit.jpg','teeth.webp','tongue.webp'])jobs.push(pic(f).then(p=>pics[f.split('.')[0]]=p));
  pics.t=[];pics.n=[];for(let i=0;i<13;i++)for(const k of ['t','n'])jobs.push(pic(`${k}${i}.jpg`).then(p=>pics[k][i]=p));
  await Promise.all(jobs);return {pics,people};}
