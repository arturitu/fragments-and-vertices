// The painted film was framed on big cut-out heads. Here the same set-ups are lit and aimed for people of the usual size.
import {V} from '../story/stage.js';
const DIN={key:[3.0,2.25,1.50],up:[.060,.046,.038],down:[.040,.026,.018],cc:[.62,.30,.11],rim:[-.55,.55,-.75],rimc:[.16,.17,.21],fog:[.02,.014,.010],fd:.012,ex:1};
const SHOT={1:{f:1.10,w:.35,ap:.030},2:{f:1.62,w:1,who:'her',ap:.018,up:.043},3:{},4:{f:1.28,w:1,who:'him',ap:.026,up:-.012},5:{},6:{f:1.62,w:1,who:'her',ap:.018,up:.043},7:{ap:.016},8:{ap:.022,ex:1.9}};
export function shoot(c,S){const s={...c},o=SHOT[c.shot]||{};
  if(c.shot===3)Object.assign(s,{key:[2.5,2.25,1.95],up:[.17,.165,.18],down:[.09,.07,.065],cc:[0,0,0],glow:[0,9,0,0],rim:[.7,.35,-.6],rimc:[.16,.17,.22],fog:[.16,.14,.13],fd:.015,ap:.016,sky:[.3,.25,.22]});
  else if(c.shot===5)Object.assign(s,{key:[1.25,1.05,.85],up:[.035,.042,.066],down:[.050,.034,.026],cc:[1.1,.62,.30],rim:[.15,.65,-.75],rimc:[1.5,.85,.45],fog:[.030,.028,.038],fd:.022,wet:1,ap:.040,ex:1.3,sky:[.012,.014,.024]});
  else Object.assign(s,DIN);
  if(o.ap)s.ap=o.ap;if(o.ex)s.ex=o.ex;if(o.f)s.f*=o.f;
  // follow the face itself, not the place where the cut-out had it
  const p=o.who&&S.where?.[o.who];if(p)s.at=V.a(V.m(s.at,p,o.w),[0,o.up||0,0]);if(p)s.focus=V.l(V.s(p,s.eye))-.06;
  return s;}
