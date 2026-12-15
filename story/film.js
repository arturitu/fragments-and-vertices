// "Fragments and Vertices", cut by cut. Each cut has a set (built once) and an act (posed again every frame).
// People move on twos, 12 poses a second, like painted animation. The hand-held camera runs at 24.
import {stage,V} from './stage.js';import {cast} from './people.js';import {sets} from './sets.js';
let POSES=12;
const Q=Math.PI/2,ss=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u);},mx=(a,b,u)=>Array.isArray(a)?V.m(a,b,u):a+(b-a)*u,
  wob=(t,s)=>Math.sin(t*1.9+s)*.5+Math.sin(t*3.7+s*2.3)*.3+Math.sin(t*6.1+s*4.1)*.2,twos=t=>Math.floor(t*POSES+.001)/POSES,
  // 0 at rest, 1 at the peak, between four times
  bump=(t,a,b,c,d)=>ss(a,b,t)*(1-ss(c,d,t)),blink=(t,...at)=>Math.max(0,...at.map(a=>bump(t,a-.09,a,a+.04,a+.17)));
// an operator who breathes, drifts and corrects a little late
const hand=(c,t,k,s=0)=>({...c,eye:V.a(c.eye,[wob(t*.8,s)*.012*k,wob(t*.9,s+4)*.009*k,wob(t*.7,s+7)*.012*k]),at:V.a(c.at,[wob(t,s+1)*.018*k,wob(t*1.1,s+3)*.014*k,wob(t*.9,s+6)*.018*k]),tilt:(c.tilt||0)+wob(t*.6,s+9)*.012*k});
const DIN=t=>({key:[1.62,1.22,.82],shade:[.22,.19,.25],glowCol:V.k([1.9,1.0,.42],1+.10*wob(t*3.1,2))});
const room=o=>S=>{S.apartment(o);S.table(o);S.chair(-.72,0,Q);S.chair(.72,0,-Q);};
const him=o=>({at:[-.70,0],sit:1,yaw:Q,wear:'cord',...o}),her=o=>({at:[.70,0],sit:1,yaw:-Q,wear:'shirt',...o});
// Fork hand. u: plate to mouth; dip: one short push into the food before lifting, otherwise the hand rests.
// The fork lies in the palm under the first finger, and the wrist is worked out back from its tip, so they cannot part.
// lay: the fork is down on the cloth and the hand is busy elsewhere.
function forkArm(S,who,o,u,dip,load,lay){const M=S.mouthOf(who,o),d=V.n(mx([.34,-.60,-.56],[-.74,.30,-.56],u));let n=mx([-.15,-1,-.15],[-.25,-.80,-.50],u);n=V.n(V.s(n,V.k(d,V.d(n,d))));
  const t=V.k(V.x(n,d),-1),tip=mx([-.335+.012*dip,.800-.018*dip,.015-.008*dip],V.a(M,[.012,-.004,.008]),u);tip[0]+=.06*Math.sin(u*Math.PI);
  const at=(a,b,c)=>[0,1,2].map(k=>d[k]*a+t[k]*b+n[k]*c),w=V.s(tip,at(.275,.025,.036));
  const P=lay?S.fork([-.40,.753,.20],[1,0,-.12],[0,1,0]):S.fork(V.a(w,at(.140,.025,.036)),d,n);
  const b=load?P(.125,0):[0,-9,0];if(S.bite){if(load)S.bite(b);}else S.loft([[b[0],b[1]-.014,b[2]],[b[0],b[1]+.014,b[2]]].map(q=>S.round(q[0],q[1],q[2],.015,5)),'pasta');
  return {to:w,d,n,curl:[.24,1.35,1.5,1.55],spread:.02,thumb:.95};}
const chew=(t,k)=>k*(.05+.05*Math.sin(t*9));
// a wine glass that can be picked up: foot at p, leaning along a
function wine(S,p,a){if(S.wine)return S.wine(p,a);const F=S.frame(p,a[0],a[1],0),r=(y,b)=>Array.from({length:7},(_,i)=>{const t=(i+.5)/7*6.283;return F([Math.cos(t)*b,y,Math.sin(t)*b]);});S.loft([r(0,.036),r(.006,.036),r(.010,.005),r(.085,.005),r(.095,.014)],'glass');S.loft([r(.094,.013),r(.122,.037),r(.150,.041)],'wine');S.loft([r(.150,.042),r(.205,.035)],'glass',{open:1,skip:(q,i)=>i%2===0});return F;}
const REST={to:[-.36,.775,-.20],d:[1,0,.4],n:[0,-1,0],curl:.35,ring:1};
const HOLD_H={to:[-.135,.775,.05],d:[1,0,-.06],n:[0,-1,0],curl:.22,spread:.07,thumb:.2},HOLD_W={to:[.115,.835,.085],d:[-1,-.10,-.22],n:[0,-1,.05],curl:[.42,.48,.5,.5],spread:.05,thumb:.35,ring:1};
// walking: feet swing from the hip, one cycle every two steps
const step=(ph,w)=>{const L={};for(const m of [1,-1]){const a=ph+(m>0?0:Math.PI),s=Math.sin(a),l=Math.max(0,Math.cos(a)),z=.29*s;L[m]=[[m*w,.50+.03*l,z*.42+.015+.05*l],[m*w*.95,.06+.11*l,z-.05*l]];}return L;};
const talk=(t,s)=>Math.max(0,.18+.34*Math.sin(t*8.3+s)+.22*Math.sin(t*13.1+s*2))*(Math.sin(t*1.7+s)>-.55?1:.15);
function couple(S,t,z){const a=twos(t),ph=a*7.4,y=.895+.022*Math.abs(Math.cos(ph)),lean=.12;
  // hurrying home in the rain: side by side but each on their own. His hands in his pockets, one of hers at her collar
  const h={pelvis:[-.31,y,z-.06],yaw:.07+.06*Math.sin(ph),pitch:lean,roll:.025*Math.sin(ph),wear:'trench',sway:Math.sin(ph-.5),legs:step(ph,.10),head:{yaw:.50+.16*wob(a*.8,3)-.34*bump(a,5.6,6.0,6.9,7.3),mouth:talk(a,1),smile:.8,pitch:.10+.05*wob(a,5),lid:blink(a,1.1,3.0,6.2,9.1,11.8)}},H=S.body('him',h);
  h.arms={};for(const m of [1,-1])h.arms[m]={to:H([m*.205,.955,.115]),d:V.s(H([m*.13,.80,.10]),H([m*.205,.955,.115])),n:V.s(H([0,.95,.1]),H([m*.2,.95,.1])),curl:.5,pole:V.s(H([m*.6,.9,-.7]),H([0,.9,0]))};S.person('him',h);
  const pw=a*8.1+1.9,w={pelvis:[.31,.889+.022*Math.abs(Math.cos(pw)),z+.12+.05*wob(a*.5,6)],yaw:-.03+.06*Math.sin(pw),pitch:lean,roll:.025*Math.sin(pw),wear:'coat',legs:step(pw,.09),head:{yaw:-.56+.20*wob(a*.9,8)+.40*bump(a,2.2,2.6,3.4,3.8),mouth:talk(a,4.2),smile:1,pitch:.06+.07*wob(a*1.1,2),lid:blink(a,.5,2.2,5.5,8.0,10.6,12.9)}},W=S.body('her',w);
  const sw=.10*Math.sin(pw);w.arms={'-1':{to:W([-.265,.865+.25*Math.abs(sw),.05+sw]),d:V.s(W([-.265,.78,.10+sw*1.5]),W([-.265,.865,.05+sw])),n:V.s(W([0,.86,.05]),W([-.265,.86,.05])),curl:.7,thumb:.5,pole:V.s(W([-.5,1,-.7]),W([0,1,0]))},1:{to:W([.085,1.315,.175]),d:V.s(W([-.02,1.39,.155]),W([.085,1.315,.175])),n:V.s(W([0,1.33,.02]),W([.06,1.33,.17])),curl:1.25,thumb:.9,ring:1}};S.person('her',w);S.rain(t,z);}
const NIGHT={key:[1.35,1.15,.95],shade:[.26,.27,.46],glow:[0,2.6,-1.0,1.7],glowCol:[2.0,.75,.35],lf:.95,far:14,sky:[.035,.04,.075],br:.7};
// a passer-by who walks through the picture, and a parked cab: both placed in lens space
const lens=(eye,at)=>{const f=V.n(V.s(at,eye)),r=V.n(V.x(f,[0,1,0]));return {r,P:(d,x,y)=>[eye[0]+f[0]*d+r[0]*x,y,eye[2]+f[2]*d+r[2]*x]};};
const passer=(S,p,hat)=>{if(S.passer)return S.passer(p,hat);S.loft([[0,.10],[1.18,.11],[1.36,.085],[1.42,.035]].map(([y,w])=>S.round(p[0],y,p[2],w,7)),'ink');S.loft([[1.42,.035],[1.50,.062],[1.62,.066],[1.70,.035]].map(([y,w])=>S.round(p[0],y,p[2],w,7)),'ink');if(hat)S.loft([[1.63,.13],[1.645,.13],[1.65,.072],[1.75,.062]].map(([y,w])=>S.round(p[0],y,p[2],w,8)),'shoe');};
const cab=(S,c,r)=>{const yw=Math.atan2(-r[2],r[0]);S.box(c,[1.1,.30,.5],'cab',yw);S.box([c[0],c[1]+.17,c[2]],[.22,.07,.10],'bulb',yw,.9);};

// One take, one camera set-up, and a second or two torn out of it: the actors and the lens simply jump ahead
const take=(n,set,act,...keep)=>keep.map(([a,b],i)=>({n,d:b-a,set,act:(S,t)=>act(S,a+t),first:!i}));
// somebody who should not be there, holding the camera badly
const wild=(c,t)=>{const j=Math.floor(t*24+.002)/24,k=(f,s)=>Math.sin(j*f+s)*.6+Math.sin(j*f*2.3+s*3)*.4;return {...c,eye:V.a(c.eye,[k(5.1,1)*.055,k(6.3,2)*.050,k(4.4,3)*.060]),at:V.a(c.at,[k(7.3,4)*.060,k(8.1,5)*.070,k(6.0,6)*.04]),tilt:(c.tilt||0)+k(4.7,7)*.075};};

const CUTS=[
// 1 · Him, at dinner. One mouthful, then time goes missing
...take(1,room({glass:[.055,.747,-.095],candle:[-.06,-.34]}),(S,T)=>{const a=twos(T),u=bump(a,.9,1.7,2.1,2.9),sit=bump(a,3.2,3.9,6.6,7.4),up=ss(10.0,10.6,a);
  const o=him({pitch:.14-.03*u-.13*sit+.03*ss(8,8.5,a)-.07*up,yaw:Q-.10*sit,head:{pitch:.30-.14*u-.20*sit-.26*up,yaw:-.34*sit+.12*bump(a,5.4,5.8,9,9.1),lid:Math.min(1,.5-.2*sit-.42*up+.1*u+blink(a,5.2,11.2)),mouth:.02+bump(a,1.3,1.6,1.9,2.05)*.34+chew(a,ss(2.1,2.3,a)*(1-ss(6.2,6.5,a))),smile:.2+.3*up}});
  o.arms={'-1':forkArm(S,'him',o,u,bump(a,.25,.6,.7,1.0),a>.6&&a<2.0),1:{...REST,to:mx(REST.to,[-.43,.775,-.27],ss(3.2,4,a)),curl:.35+.5*sit}};S.person('him',o);
  S.person('her',her({pelvis:[.62,.5,0],arms:{1:{to:[.60,.80,.3]},'-1':{to:[.165,.825,-.05],d:[-.8,0,-.6],n:[-.5,0,.8],curl:[.9+.25*Math.max(0,Math.sin(a*5))*ss(4,4.2,a)*(1-ss(6,6.2,a)),1,1,1],thumb:.8}}}));
  const r=ss(3.2,4.4,T),q=ss(6.8,8.2,T);return hand({...DIN(T),eye:[.80-.05*r,1.36,.62],at:[-.60-.02*r,1.07+.03*r,-.20+.07*r-.04*q],f:1.95+.16*r+.20*q,light:[.55,2.15,1.35],la:[-.6,1.0,-.1],lf:1.3,glow:[-.06,1.12,-.34,.34]},T,1.5,1);},[0,3.0],[4.7,6.6],[8.7,11.8]),
// 2 · Her. She looks up. Too close to see what she is wearing
{n:2,d:5,first:true,set:room({}),act(S,t){const a=twos(t),u=ss(.7,1.7,a);S.person('her',her({head:{pitch:.42*(1-u),smile:.15+.45*ss(2.4,3.4,a),lid:Math.min(1,.10+.65*(1-ss(.9,1.7,a))+blink(a,3.7)),yaw:.10-.05*(1-u)}}));
  return hand({...DIN(t),eye:[-.16,1.22,.36],at:[.66,1.308-.004*u,.005],f:3.95,light:[-.55,1.95,1.15],la:[.7,1.15,0],lf:1.4,glow:[0,1.12,-.10,.45]},t,.38,5);}},
// 3 · Another bed. She never looks at us
...take(3,S=>S.lovers(),(S,T)=>{const a=twos(T),p=a*8.6,w=Math.sin(p),v=Math.sin(p-.8);
  S.person('lover',{pelvis:[0,.72,-.32],yaw:Math.PI,pitch:-Q,wear:'shirt',legs:false,head:{pitch:-Q-.60-.09*v,yaw:.22-.46*ss(2.0,4.2,a)+.5*ss(5.5,7.2,a),lid:1,mouth:.26+.16*w},arms:{1:{to:[-.235,.97,-.25+.016*w],d:[.35,.35,-.85],n:[.95,0,.3],curl:.55,spread:.12,pole:[-1,-.1,.1]},'-1':{to:[.235,.97,-.25+.016*w],d:[-.35,.35,-.85],n:[-.95,0,.3],curl:.55,spread:.12,pole:[1,-.1,.1]}}});
  // leaning back on her arms, spine bowed, head fallen back, eyes shut
  S.person('her',{pelvis:[0,.962+.008*v,-.45+.024*w],yaw:.05*v,pitch:-.50-.05*w,roll:.04+.02*v,arch:.115+.03*w,wear:'sheet',legs:false,head:{pitch:-.80-.09*v,yaw:-.16+.30*ss(3,4.5,a)-.20*ss(6,7.4,a),roll:-.06+.14*ss(3,4.5,a),mouth:.30+.16*w,lid:1,earring:false},arms:{1:{to:[.325,.915,-.77],d:[.30,-.06,-.95],n:[0,-1,0],curl:.20+.14*w,spread:.12,pole:[.8,.1,-.5]},'-1':{to:[-.325,.915,-.77],d:[-.55,-.06,-.80],n:[0,-1,0],curl:.20+.14*v,spread:.12,ring:1,pole:[-.8,.1,-.5]}}});
  // a little of her legs: knees either side of him, out of the sheet
  for(const m of [1,-1]){const h=[m*.15,.865+.006*v,-.42+.02*w],k=[m*.425,.725+.004*v,-.07+.006*w],f=[m*.50,.575,-.43];S.prism(h,V.m(h,k,.55),.088,.076,7,'skinW');S.prism(V.m(h,k,.55),k,.076,.056,7,'skinW');S.prism(V.a(k,[0,.004,.012]),V.m(k,f,.4),.054,.053,7,'skinW');S.prism(V.m(k,f,.4),f,.053,.044,7,'skinW');}
  // lurches: down to the shirt and his face, up to her, back
  const lo=bump(T,1.0,1.18,2.0,2.2)+bump(T,8.6,8.8,9.5,9.7),hi=bump(T,4.4,4.58,5.1,5.3)+bump(T,7.2,7.35,8.1,8.3);
  return wild({key:[1.42,1.22,1.02],shade:[.28,.28,.42],eye:[-.98+.24*ss(3.4,3.7,T)-.20*ss(6.5,7,T),1.68,1.50],at:[-.11,1.08-.16*lo+.22*hi,-.10+.12*lo-.15*hi],f:2.15+.70*lo+.80*hi,tilt:.07-.20*ss(3.4,3.7,T)+.18*ss(6.5,7,T),light:[-2.1,2.7,1.9],la:[0,1.0,-.2],lf:1.9,gobo:1,sky:[.6,.5,.45]},T);},[0,2.7],[4.1,6.0],[7.0,10.4]),
// 4 · Him again. He looks at her, and smiles
...take(4,room({}),(S,T)=>{const a=twos(T),u=ss(1.2,1.8,a),o=him({pitch:.10-.04*u-.04*ss(2.6,3.2,a),head:{pitch:.24-.22*u,yaw:-.14*ss(2.4,3.2,a)+.14*ss(4.4,5.0,a),smile:.15+.5*ss(3.6,4.9,a),lid:Math.min(1,.5-.42*u+blink(a,1.15,5.4)),mouth:chew(a,1-ss(3.4,3.8,a))}});
  o.arms={'-1':forkArm(S,'him',o,0,0,false),1:REST};S.person('him',o);const r=ss(1.8,2.4,T);
  return hand({...DIN(T),eye:[.36,1.24,.50],at:mx([-.64,1.11,.02],[-.66,1.17,-.01],r),f:2.6+.25*r,light:[.55,2.05,1.25],la:[-.7,1.1,0],lf:1.6,glow:[0,1.12,-.10,.34]},T,1.3,8);},[0,2.1],[3.5,6.4]),
// 5 · What he remembers: followed along Broadway in the rain, one long take with holes in it
...take(5,S=>{S.street();for(const [z,c] of [[2.9,'cab'],[5.2,'street2'],[7.7,'cab'],[10.2,'rug']]){if(S.parked){S.parked(z,c);continue;}S.box([-1.45,.62,z],[.62,.62,1.7],c);S.box([-1.45,1.0,z+.05],[.54,.22,.95],c);if(c==='cab')S.box([-1.45,1.16,z+.05],[.18,.08,.24],'bulb',0,.9);}},(S,T)=>{
  const v=.50,z=-1.0+v*T,lag=-1.0+v*Math.max(0,T-.35)+.07*wob(T*1.3,2);couple(S,T,z);const eye=[-2.5,1.50,4.5+.44*T],at=[.04,1.22,lag],L=lens(eye,[.04,1.3,z]);
  passer(S,L.P(1.15,-.62+.50*(T-.2),0));passer(S,L.P(1.5,.55-.75*(T-6.0),0),1);passer(S,L.P(1.2,-.5+.6*(T-10.4),0));
  const g=bump(T,5.2,5.5,8.2,8.8);return hand({...NIGHT,eye,at:V.a(at,[0,.07*g,0]),f:4.15+.75*g+.3*ss(10.6,11,T),tilt:.07-.12*g,glow:[0,2.6,-1+.8*v*T,1.7],light:[-2.6,2.6,3.4+v*T],la:[0,1.2,.2+v*T]},T,4.2,2);},[0,3.6],[5.1,8.7],[9.9,13.7]),
// 6 · Her, only her face. She leans in: the hand itself belongs to the next shot
{n:6,d:6,first:true,set:room({candle:[.02,.36]}),act(S,t){const a=twos(t),u=ss(1.0,2.2,a),v=ss(4.5,5.9,a);
  S.person('her',her({pelvis:[.62,.5,0],pitch:.08+.04*u,head:{pitch:.04-.04*u+.05*v,smile:.30+.55*ss(.8,2.6,a),lid:Math.min(1,.22-.12*u+.22*v+blink(a,.8,3.6)),yaw:-.04}}));
  const r=ss(1.1,2.4,t);return hand({...DIN(t),eye:[-.28,1.17,-.10],at:[.62,1.318-.004*r,0],f:3.6+.12*r,light:[-.55,1.95,1.15],la:[.5,1.1,0],lf:1.1,glow:[.02,1.12,.36,.3]},t,.35,13);}},
// 7 · Two hands
{n:7,d:6,first:true,set:room({candle:[.03,-.17]}),act(S,t){const a=twos(t),u=ss(.2,1.5,a),s=Math.sin(a*2.6)*ss(1.6,2.2,a),g=ss(3.4,4.4,a);
  S.person('him',him({pelvis:[-.64,.5,0],arms:{'-1':{...HOLD_H,curl:.22+.18*g,thumb:.2+.35*g,to:[-.135+.012*g+(S.reach||0)*.5,.775+.006*g,.05]}}}));
  S.person('her',her({pelvis:[.62-(S.reach||0)*.6,.5,0],yaw:-Q+.5,pitch:.12+(S.reach||0)*4,arms:{'-1':{...HOLD_W,to:mx([.36,.88,.14],[.115+.010*s-(S.reach||0),.835-(S.reach||0)*.35,.085+.004*s],u),curl:[.42,.48,.5,.5].map((c,i)=>c*mx(.5,1,u)+.07*s*(i%2?1:.6)),thumb:.35+.30*s}}}));
  return hand({...DIN(t),eye:[.05,1.36,.70],at:mx([.03,.80,.02],[-.005,.795,.005],ss(1,2,t)),f:3.7+.35*ss(1.2,5,t),light:[-.75,1.75,.85],la:[0,.78,0],lf:1.4,glow:[.03,1.12,-.17,.30]},t,.55,17);}},
// 8 · The table, both of them, and the shirt. Dinner goes on
...take(8,S=>{room({candle:[0,-.17],glass:null})(S);},(S,t)=>{const a=twos(t);S.platter(a*3.49);const part=ss(2.6,3.5,a),u=bump(a,5.2,6.0,6.4,7.1),glance=bump(a,9.3,9.6,10.5,10.9),sip=bump(a,4.9,5.9,6.8,7.8),grab=ss(3.5,4.5,a)*(1-ss(8.4,9.2,a));
  const o=him({pelvis:[-.66,.5,0],yaw:Q-.30,pitch:.06,head:{yaw:.26,smile:.7-.35*glance,pitch:.04+.24*bump(a,3.6,4.2,5.0,5.5)+.13*glance+.24*ss(11.1,11.7,a)-.02*u,lid:Math.min(1,.1+.35*bump(a,3.6,4.2,5.0,5.5)+.22*glance+.35*ss(11.1,11.7,a)+blink(a,2.0,9.1,12.2)),mouth:bump(a,5.6,5.9,6.2,6.4)*.34+chew(a,ss(6.4,6.6,a)*(1-ss(7.8,8,a)))}});
  const fk=forkArm(S,'him',o,u,bump(a,4.6,5.0,5.15,5.45),a>5&&a<6.3,a<4),H=k=>mx(HOLD_H[k],fk[k],part);o.arms={'-1':{...HOLD_H,to:H('to'),d:H('d'),n:H('n'),curl:mx(.22,1.1,part),thumb:mx(.2,.9,part)},1:{to:[-.36,.775,-.16],d:[1,0,.2]}};S.person('him',o);
  const w=her({pelvis:[.66,.5,0],yaw:-Q+.24,pitch:.08-.04*sip+(S.reach||0)*4*(1-part),head:{yaw:-.14,smile:.8*(1-sip),pitch:.02-.10*sip+.14*bump(a,3.3,3.9,4.6,5.1),lid:Math.min(1,.08+.5*sip+.2*bump(a,3.3,3.9,4.6,5.1)+blink(a,2.4,8.8,11.6)),mouth:.10*sip}}),M=S.mouthOf('her',w);
  const base=[.17,.747,-.15],dir=V.n([M[0]-base[0],0,M[2]-base[2]]),ty=Math.atan2(dir[0],dir[2]),tl=1.0*sip,foot=V.a(M,[-dir[0]*(.205*Math.sin(tl)+.035*Math.cos(tl)),-.205*Math.cos(tl)+.02,-dir[2]*(.205*Math.sin(tl)+.035*Math.cos(tl))]),G=wine(S,mx(base,foot,sip),[ty,tl]);
  const stem=G([0,.075,0]),gw=V.a(stem,[.075,.005,.055]),open=mx([.20,.80,.02],gw,grab),to=mx(HOLD_W.to,open,part);
  w.arms={'-1':{...HOLD_W,to,d:mx(HOLD_W.d,mx([-1,-.1,-.2],[-.75,0,-.60],grab),part),n:mx(HOLD_W.n,mx([0,-1,0],[-.5,-.1,.8],grab),part),curl:mx(.48,mx(.3,1.0,grab),part),thumb:mx(.35,.8,part*grab)},1:{to:[.40,.775,.235],d:[-1,0,-.35],n:[0,-1,0],curl:.3+.08*Math.max(0,Math.sin(a*4))*ss(6.5,7,a),spread:.08,thumb:.3}};S.person('her',w);
  // straight there, no discovering. The camera only leans a little closer
  const z=ss(0,14,t);return hand({...DIN(t),eye:[.62-.10*z,1.44,4.15-.40*z],at:[.03,1.08,-.1],f:2.3,tilt:-.012,light:[.25,2.55,2.5],la:[0,.95,0],lf:1.45,br:.7,glow:[0,1.12,-.17,.34],fade:1-ss(13.0,13.7,t)},t,.8,19);},[0,3.1],[5.0,7.5],[8.4,13.8]),
];
let at=0;for(const c of CUTS){c.t=at;at+=c.d;}
export const DURATION=at,FPS=24,STARTS=CUTS.map(c=>c.t),SHOTS=CUTS.filter(c=>c.first).map(c=>c.t),cutAt=T=>{let i=CUTS.length-1;while(i&&CUTS[i].t>T+1e-6)i--;return i;};
// The look is a set of tools: the film itself does not know who is drawing it
export function film(canvas,look={}){const A=(look.stage||stage)(canvas),S={...A,...(look.sets||sets)(A),...(look.cast||cast)(A)},built=[];let actors=null;POSES=look.poses||12;
  const prepare=i=>{if(!built[i]){A.open(0);const twin=CUTS.findIndex(c=>c.n===CUTS[i].n);if(twin>=0&&twin<i&&built[twin])return built[i]=built[twin];CUTS[i].set(S);built[i]=A.upload(A.close());}return built[i];};
  const draw=T=>{T=Math.max(0,Math.min(DURATION-.001,T));const i=cutAt(T),set=prepare(i);A.open(60000);A.now=T;A.shot=CUTS[i].n;const cam=CUTS[i].act(S,T-CUTS[i].t);actors=A.upload(A.close(),actors);cam.time=T;cam.shot=CUTS[i].n;A.render(cam,[set,actors]);return i;};
  return {draw,prepare,resize:A.resize,gl:A.gl,cuts:CUTS.length};}
