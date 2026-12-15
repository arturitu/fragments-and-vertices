// Three places: the apartment, the bed, the street outside the cinema.
import {V} from './stage.js';
const GL={S:'01111 10000 10000 01110 00001 00001 11110',T:'11111 00100 00100 00100 00100 00100 00100',A:'01110 10001 10001 11111 10001 10001 10001',B:'11110 10001 10001 11110 10001 10001 11110',L:'10000 10000 10000 10000 10000 10000 11111',E:'11111 10000 10000 11110 10000 10000 11111',F:'11111 10000 10000 11110 10000 10000 10000',O:'01110 10001 10001 10001 10001 10001 01110',R:'11110 10001 10001 11110 10100 10010 10001',W:'10001 10001 10001 10101 10101 11011 10001',C:'01111 10000 10000 10000 10000 10000 01111',I:'11111 00100 00100 00100 00100 00100 11111',N:'10001 11001 10101 10101 10011 10001 10001',M:'10001 11011 10101 10101 10001 10001 10001',D:'11110 10001 10001 10001 10001 10001 11110',Y:'10001 10001 01010 00100 00100 00100 00100'};
export function sets(S){const {face,loft,box,prism,round,wall,rnd}=S;
  const write=(W,txt,u,v,px,w,col,glow,vert)=>{const n=txt.length;[...txt].forEach((ch,i)=>{if(ch===' ')return;const g=GL[ch].split(' '),ox=vert?u-2.5*px:u+(i-n/2)*6*px+.5*px,oy=vert?v-i*8.4*px:v;g.forEach((row,r)=>{let a=-1;for(let c=0;c<=5;c++){if(row[c]==='1'){if(a<0)a=c;}else if(a>=0){W.quad(ox+(a+c)/2*px,oy+(3-r)*px,(c-a)*px*1.0,px*1.0,w,col,glow);a=-1;}}});});};
  function win(W,u,v,w,h,kind){W.quad(u,v,w,h,.012,'night',.75);const lit=(x,y,bw,bh,p=.5)=>{const n=Math.max(1,Math.floor(bw/.030)),m=Math.floor(bh/.045);for(let i=0;i<n;i++)for(let j=0;j<m;j++)if(rnd()<p)W.quad(x-bw/2+(i+.5)*bw/n,y+(j+.6)*bh/m,bw/n*.5,.020,.022,'lampY',.6+.25*rnd());},L=u-w/2,B=v-h/2;
    const bl=(x,bw,bh,p)=>{const a=Math.max(L,x-bw/2),b=Math.min(L+w,x+bw/2);if(b-a<.02)return;W.quad((a+b)/2,B+bh/2,b-a,bh,.017,'tower',.9);lit((a+b)/2,B,b-a,bh,p);};
    if(kind==='towers'){bl(u+.02,.12,h*.80,.55);bl(u+.18,.12,h*.76,.55);W.quad(u+.02,B+h*.80+.05,.008,.10,.018,'tower',.9);}
    else{const x=u-.06;for(const [a,b] of [[.24,.50],[.17,.62],[.11,.72],[.05,.79]])W.quad(x,B+h*b/2,a,h*b,.017,'tower',.9);W.quad(x,B+h*.84,.012,h*.12,.017,'tower',.9);lit(x,B,.2,h*.58,.6);for(const b of [.64,.68])W.quad(x,B+h*b,.09,.02,.022,'lampY',.9);}
    for(let x=L+.02;x<L+w;x+=.10+rnd()*.05)bl(x+.04,.10+rnd()*.06,h*(.16+rnd()*.26),.4);
    for(const s of [-1,1]){W.box([u+s*(w/2+.03),v,.04],[.07,h+.16,.09],'trim');W.box([u,v+s*(h/2+.04),.04],[w+.13,.08,.09],'trim');}W.box([u,v+.06,.04],[w,.045,.05],'trim');W.box([u,v,.03],[.03,h,.04],'trim');W.box([u,B-.09,.10],[w+.2,.035,.20],'trim');}
  const books=(W,u0,u1,v,d,tall=.2)=>{let u=u0;while(u<u1-.03){const w=.026+rnd()*.045,h=tall*(.68+rnd()*.4);if(rnd()>.08)W.box([u+w/2,v+h/2,d/2+rnd()*.02],[w*.94,h,d*.8],['red','olive','trim','wood2','cord','gold','cord2','rug','check','brick3'][Math.floor(rnd()*10)]);u+=w;}};
  const shelf=(W,u,v,w,n,step,d=.24)=>{W.box([u,v+n*step/2,.01],[w,n*step,.02],'shoe');for(let i=0;i<=n;i++)W.box([u,v+i*step,d/2],[w,.03,d],'wood');for(const s of [-1,1])W.box([u+s*w/2,v+n*step/2,d/2],[.035,n*step+.03,d],'wood');for(let i=0;i<n;i++)books(W,u-w/2+.03,u+w/2-.03,v+i*step+.015,d,step*.74);};
  const lps=(W,u0,u1,v,d)=>{let u=u0+.008;while(u<u1-.018){const w=.012+rnd()*.014,h=.315+rnd()*.012;if(rnd()>.05)W.box([u+w/2,v+h/2,d/2+rnd()*.015],[w*.88,h,d*.86],['ink','check','red','cord2','gold','olive','trim','rug','white','brick3'][Math.floor(rnd()*10)]);u+=w;}};
  const bookcase=(W,u,v,w,n,step,rec)=>{const d=.28;W.box([u,v+n*step/2,.01],[w,n*step,.02],'shoe');for(let i=0;i<=n;i++)W.box([u,v+i*step,d/2],[w,.03,d],'wood');for(const s of [-1,1])W.box([u+s*w/2,v+n*step/2,d/2],[.035,n*step+.03,d],'wood');
    for(let i=0;i<n;i++){const a=u-w/2+.03,b=u+w/2-.03,y=v+i*step+.015;if(rec.includes(i))lps(W,a,b,y,d);else{const m=a+(b-a)*(.35+.4*rnd());books(W,a,m,y,d,step*.76);/* a leaning pile between two runs */let z=y;for(let k=0;k<3+Math.floor(rnd()*3);k++){const h=.03+rnd()*.03;W.box([m+.13,z+h/2,d*.5],[.20+rnd()*.04,h,d*.7],['trim','red','olive','cord','check'][Math.floor(rnd()*5)]);z+=h;}books(W,m+.26,b,y,d,step*.76);}}};
  const plant=(x,y,z,s=1)=>{const r=(a,b)=>round(x,y+a*s,z,b*s,6);loft([r(0,.09),r(.2,.13)],'brick3');for(let i=0;i<15;i++){const a=i*2.4,l=(.28+.28*rnd())*s,h=(.34+.5*rnd())*s,c=Math.cos(a),d=Math.sin(a),p0=[x,y+.2*s,z],p1=[x+c*l*.55,y+h,z+d*l*.55],p2=[x+c*l*1.1,y+h*.86,z+d*l*1.1],o=[-d*.05*s,0,c*.05*s];face([p0,V.a(p1,o),p2],'leaf');face([p0,V.s(p1,o),p2],'olive');}};
  function apartment(o={}){
    for(let i=0;i<16;i++){const a=-2.4+i*.30;face([[a,0,4],[a+.30,0,4],[a+.30,0,-1.9],[a,0,-1.9]],i&1?'floor':'floor2');}
    const B=wall([0,0,-1.9],[1,0,0],[0,0,1]),L=wall([-2.4,0,0],[0,0,-1],[1,0,0]),R=wall([2.4,0,0],[0,0,1],[-1,0,0]);
    B.quad(0,1.5,4.8,3,0,'wall');R.quad(1,1.5,5.8,3,0,'wall');face([[-2.4,3,-1.9],[2.4,3,-1.9],[2.4,3,4],[-2.4,3,4]],'cord2');
    // one brick wall, the way those apartments came
    L.quad(-1,1.5,6,3,0,'brick2');for(let r=0;r<34;r++)for(let i=0;i<22;i++){const u=-2.6+i*.215+(r&1?.107:0),v=.045+r*.088;if(u>2||rnd()<.10)continue;L.quad(u,v,.200,.074,.006+rnd()*.006,rnd()>.75?'brick3':'brick');}
    win(L,.86,1.52,.92,1.36,'empire');
    // turntable, records and a lamp under the brick
    L.box([-.42,.30,.24],[1.0,.06,.42],'wood2');L.box([-.42,.62,.24],[1.0,.05,.44],'wood2');for(const s of [-.5,.5])L.box([-.42+s,.31,.24],[.04,.62,.42],'wood2');for(let u=-.88,i=0;u<.02;u+=.022+rnd()*.016,i++)L.box([u,.475,.24],[.015,.27+rnd()*.02,.30],['red','check','cord2','gold','olive','trim','rug','ink'][Math.floor(rnd()*8)]);
    L.box([-.55,.69,.24],[.44,.09,.36],'cord2');{const c=L.P(-.58,.742,.24);loft([round(c[0],.738,c[2],.145,12),round(c[0],.752,c[2],.145,12)],'ink');face(round(c[0],.754,c[2],.05,8),'red');}
    for(const [u,v,w,h,a,b] of [[-.30,1.50,.46,.64,'check','rug'],[-.86,1.36,.32,.42,'trim','cord2']]){L.box([u,v,.02],[w+.05,h+.05,.03],'ink');L.quad(u,v,w,h,.038,a);face([L.P(u-w*.36,v-h*.3,.042),L.P(u+w*.3,v-h*.36,.042),L.P(u+w*.1,v+h*.36,.042)],b);L.quad(u+w*.12,v-h*.06,w*.3,h*.24,.045,'gold');}
    plant(-2.05,0,-1.5,1.35);
    // the far wall: books to the ceiling, and the records in the middle of them
    bookcase(B,-1.62,0,1.42,7,.40,[0,4]);bookcase(B,1.62,0,1.42,7,.40,[1,5]);
    B.box([0,.43,.02],[1.76,.86,.03],'shoe');for(const y of [.03,.44,.86])B.box([0,y,.23],[1.80,.04,.46],'wood2');for(const u of [-.89,-.30,.30,.89])B.box([u,.44,.23],[.035,.86,.46],'wood2');
    for(const y of [.05,.46])for(const [a,b] of [[-.87,-.32],[-.28,.28],[.32,.87]])lps(B,a,b,y,.33);
    for(let i=0;i<4;i++)B.box([0,1.50+i*.40,.13],[1.80,.03,.26],'wood');for(const u of [-.89,.89])B.box([u,1.85,.13],[.035,1.95,.26],'wood');B.quad(0,2.1,1.78,1.3,.004,'shoe');
    books(B,-.86,-.10,1.515,.25,.30);lps(B,.46,.86,1.515,.33);books(B,-.30,.40,1.915,.25,.30);lps(B,-.86,-.36,1.915,.33);books(B,-.86,.30,2.315,.25,.30);lps(B,.36,.86,2.315,.33);
    // sleeves turned to face the room
    const sleeve=(u,v,a,b,c)=>{B.box([u,v,.20],[.31,.31,.012],a);B.quad(u,v+.03,.17,.17,.209,b);face([B.P(u-.12,v-.12,.212),B.P(u+.13,v-.07,.212),B.P(u+.02,v+.12,.212)],c);};
    sleeve(.16,1.675,'check','rug','ink');sleeve(.62,2.075,'red','gold','ink');sleeve(-.66,1.02,'gold','ink','check');
    // turntable with its lid up, amplifier, two speakers
    B.box([-.16,.91,.25],[.50,.07,.38],'cord2');B.box([-.16,1.06,.05],[.50,.30,.012],'glass');{const c=B.P(-.20,.95,.25);loft([round(c[0],.945,c[2],.158,16),round(c[0],.958,c[2],.158,16)],'ink');const p=B.P(.05,.98,.12),q=B.P(-.09,.972,.30);prism(p,q,.007,.006,5,'white');loft([round(p[0],.945,p[2],.026,6),round(p[0],.99,p[2],.022,6)],'glass');}
    B.box([.36,.945,.22],[.42,.13,.34],'shoe');B.quad(.27,.955,.15,.05,.395,'lampY',.85);B.quad(.45,.955,.15,.05,.395,'lampY',.85);for(const u of [.20,.30,.40,.50])B.box([u,.905,.40],[.022,.022,.02],'gold');
    for(const u of [-.80,.76]){if(u<0)continue;B.box([u,1.10,.18],[.24,.44,.30],'cord2');const f=(v,r)=>{const P=Array.from({length:9},(_,i)=>B.P(u+Math.cos(i*.698)*r,v+Math.sin(i*.698)*r,.336));face(P,'ink');};f(1.02,.085);f(1.22,.04);}
    // and what no longer fits
    for(const [x,z,n] of [[-1.28,-1.28,7],[1.30,-1.24,9],[-1.62,-1.22,4]]){let y=.0;for(let i=0;i<n;i++){const h=.025+rnd()*.035;box([x+(rnd()-.5)*.04,y+h/2,z+(rnd()-.5)*.04],[.22+rnd()*.06,h,.16+rnd()*.04],['red','olive','trim','cord','gold','rug','check'][Math.floor(rnd()*7)],(rnd()-.5)*.5);y+=h;}}
    for(let i=0;i<5;i++){const x=1.62+i*.035;loft([[[x,0,-1.45],[x+.012,0,-1.45],[x+.012,0,-1.14],[x,0,-1.14]],[[x+.07,.31,-1.45],[x+.082,.31,-1.45],[x+.082,.31,-1.14],[x+.07,.31,-1.14]]],['red','check','ink','gold','olive'][i]);}
    shelf(R,-.35,0,1.9,7,.38);{const c=R.P(1.05,0,.3);prism(c,V.a(c,[0,1.42,0]),.014,.014,5,'ink');loft([round(c[0],1.36,c[2],.20,7),round(c[0],1.62,c[2],.10,7)],'lampY',{open:1,glow:.8});}
    face([[-1.5,.006,1.3],[1.5,.006,1.3],[1.5,.006,-1.2],[-1.5,.006,-1.2]],'rug');for(const s of [1.18,-1.08])face([[-1.4,.010,s],[1.4,.010,s],[1.4,.010,s-.05],[-1.4,.010,s-.05]],'gold');
    // pendant, small
    prism([0,2.35,0],[0,3,0],.006,.006,3,'ink');loft([round(0,2.16,0,.20,7),round(0,2.36,0,.05,7)],'brick3',{open:1});face(round(0,2.17,0,.18,7),'lampY',1);
  }
  function hallway(){const g=.10;box([-.86,1.5,2.75],[1.2,3,.12],'trim',0,g*.7);box([-.235,1.5,2.75],[.05,3,.20],'trim',0,g*1.6);box([1.27,1.5,2.75],[1.2,3,.12],'trim',0,g*.7);box([.650,1.5,2.75],[.05,3,.20],'trim',0,g*1.6);box([.18,2.62,2.75],[.9,.76,.12],'trim',0,g*.7);box([.18,2.24,2.75],[.9,.05,.20],'trim',0,g*1.6);
    // his raincoat on the hook, still the one from that night
    const r=(y,a,b,x=-.285)=>Array.from({length:9},(_,i)=>{const t=i/9*6.283,k=i%2?1:.80;return [x+Math.cos(t)*a*k,y,2.93+Math.sin(t)*b*k];});const L=[r(1.80,.03,.03),r(1.70,.085,.05),r(1.50,.125,.065),r(1.05,.135,.075),r(.55,.165,.09)];for(let k=0;k+1<L.length;k++)for(let i=0;i<9;i++){const j=(i+1)%9;face([L[k][i],L[k][j],L[k+1][j],L[k+1][i]],i%2?'trench':'trench2',i%3===0?.20:i%3===1?.28:.15);}}
  const platter=a=>{const x=-.20,z=-1.65,y=.9595,n=8;for(let i=0;i<n;i++){const t=a+i/n*6.283,u=a+(i+1)/n*6.283;face([[x,y,z],[x+Math.cos(t)*.056,y,z+Math.sin(t)*.056],[x+Math.cos(u)*.056,y,z+Math.sin(u)*.056]],i<4?'red':'gold');}for(const k of [0,2.1,4.2])face([[x+Math.cos(a+k)*.07,y,z+Math.sin(a+k)*.07],[x+Math.cos(a+k)*.15,y,z+Math.sin(a+k)*.15],[x+Math.cos(a+k+.13)*.15,y,z+Math.sin(a+k+.13)*.15]],'glass');};
  const glass=(x,y,z,w=1)=>{const r=(a,b)=>round(x,y+a,z,b,7);loft([r(0,.036),r(.006,.036),r(.010,.005),r(.085,.005),r(.095,.014)],'glass');if(w)loft([r(.094,.013),r(.122,.037),r(.150,.041)],'wine');loft([r(w?.150:.094,w?.042:.015),r(.205,.035)],'glass',{open:1,skip:(a,i)=>i%2===0});};
  const fork=(p,d,n)=>{d=V.n(d);const t=V.n(V.x(d,n)),P=(a,b,c=0)=>[0,1,2].map(k=>p[k]+d[k]*a+t[k]*b+n[k]*c);prism(P(-.09,0),P(.07,0),.005,.004,4,'glass');face([P(.07,-.010),P(.07,.010),P(.095,.013),P(.095,-.013)],'glass');for(const b of [-.010,-.0035,.0035,.010])prism(P(.093,b),P(.135,b),.0022,.0016,4,'glass');return P;};
  const plate=(x,z,food=1)=>{loft([round(x,.752,z,.075,12),round(x,.772,z,.125,12)],'white',{open:1});face(round(x,.757,z,.085,12),'white');if(food){for(let i=0;i<22;i++){const a=rnd()*6.28,r=rnd()*.058,b=a+1+rnd()*1.6,q=rnd()*.058,h=.764+(.06-r)*.5;prism([x+Math.cos(a)*r,h,z+Math.sin(a)*r],[x+Math.cos(b)*q,h+.010,z+Math.sin(b)*q],.0055,.0055,4,'pasta');}loft([round(x,.784,z,.030,6),round(x,.803,z,.012,6)],'red');}};
  // supermarket flowers in a jar: dense, dark leaves, a few heads of colour
  const flowers=(x,z,k=1,up=0,n=30)=>{const r=(y,b)=>S.round(x,y,z,b,7);loft([r(.747,.034),r(.80,.040),r(.845,.030),r(.86,.034)],'bottle');const H=[];
    for(let i=0;i<n;i++){const a=i*2.4,q=Math.sqrt((i+.5)/n),R=.135*k*q,y=.935+up+.085*k*(1-q*q)+(rnd()-.5)*.03;H.push([x+Math.cos(a)*R,y,z+Math.sin(a)*R]);}
    for(const [i,c] of H.entries()){const a=i*2.4,u=[Math.cos(a),0,Math.sin(a)],v=[-u[2],0,u[0]],P=(p,q,h)=>[c[0]+u[0]*p+v[0]*q,c[1]+h,c[2]+u[2]*p+v[2]*q];prism([x,.85,z],c,.005,.004,4,'olive');
      for(const t of [-1,0,1])face([P(-.02,t*.03,-.035),P(.035,t*.055-.02,-.012+.01*t),P(.060,t*.06,-.045),P(.035,t*.055+.02,-.05)],i%2?'leaf':'olive');face([P(-.03,-.035,-.03),P(-.03,.035,-.03),P(.02,.02,-.07),P(.02,-.02,-.07)],'leaf');
      if(i%3!==1){const col=['red','gold','rust'][i%3===0?(i%2?0:2):1],w=.026+.008*rnd();for(let j=0;j<6;j++){const b=j/6*6.283,d=(j+1)/6*6.283;face([P(0,0,.030),P(Math.cos(b)*w,Math.sin(b)*w,.008),P(Math.cos(d)*w,Math.sin(d)*w,.008)],col);face([P(Math.cos(b)*w,Math.sin(b)*w,.008),P(Math.cos(d)*w,Math.sin(d)*w,.008),P(0,0,-.018)],col);}}}};
  function table(o={}){loft([round(0,.70,0,.53,12),round(0,.745,0,.53,12)],'cloth');const a=round(0,.745,0,.53,12);for(let i=0;i<12;i++){const p=a[i],q=a[(i+1)%12],d=.16+(i%2)*.09;face([p,q,[q[0]*1.02,.745-d,q[2]*1.02],[p[0]*1.03,.745-.25+d*.4,p[2]*1.03]],'cloth');}prism([0,.1,0],[0,.70,0],.06,.05,6,'wood');for(let i=0;i<4;i++){const t=i*Math.PI/2+.6;prism([0,.16,0],[Math.cos(t)*.36,.02,Math.sin(t)*.36],.034,.022,4,'wood');}
    plate(-.31,0);plate(.31,0);glass(-.15,.747,-.23);if(o.glass!==null)glass(...(o.glass||[.17,.747,-.23]));
    if(o.flowers!==null)flowers(...(o.flowers||[.13,-.37,.72]));
    // candle in an old bottle, wax down the neck
    const cx=o.candle?.[0]??0,cz=o.candle?.[1]??-.12,r=(y,b)=>round(cx,.747+y,cz,b,7);if(o.candle!==null){loft([r(0,.040),r(.11,.042),r(.155,.016),r(.20,.015)],'bottle');loft([r(.185,.019),r(.205,.018),r(.30,.011)],'white');prism([cx+.016,.95,cz+.006],[cx+.020,.90,cz+.008],.007,.004,4,'white');prism([cx-.012,.95,cz+.014],[cx-.015,.87,cz+.02],.006,.004,4,'white');loft([r(.306,.004),r(.325,.013),r(.365,.001)],'flame',{glow:1});}}
  const chair=(x,z,yaw)=>{const c=Math.cos(yaw),s=Math.sin(yaw),P=(a,y,b)=>[x+a*c+b*s,y,z-a*s+b*c];loft([[P(-.2,.42,-.2),P(.2,.42,-.2),P(.2,.42,.2),P(-.2,.42,.2)],[P(-.2,.455,-.2),P(.2,.455,-.2),P(.2,.455,.2),P(-.2,.455,.2)]],'wood2');for(const a of [-.17,.17]){prism(P(a,0,.17),P(a,.42,.17),.018,.022,5,'wood');prism(P(a,0,-.20),P(a,.95,-.24),.020,.018,5,'wood');}for(const y of [.66,.80,.93])prism(P(-.18,y,-.23),P(.18,y,-.23),.022,.022,4,'wood');};
  function lovers(){const B=wall([0,0,-1.5],[1,0,0],[0,0,1]);B.quad(0,1.6,7,3.6,0,'pinkw');B.box([.46,2.02,.01],[.30,.22,.02],'white');B.quad(.46,2.03,.25,.10,.024,'check');
    box([0,.33,0],[1.9,.5,2.8],'linen2');
    // creased mattress sheet
    const nx=14,nz=16,g=[],one=S.group||(f=>f());for(let j=0;j<=nz;j++){g.push([]);for(let i=0;i<=nx;i++)g[j].push([-.97+i*1.94/nx+(rnd()-.5)*.06,.585+rnd()*.045,-1.35+j*2.7/nz+(rnd()-.5)*.08]);}one(()=>{for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){face([g[j][i],g[j][i+1],g[j+1][i+1]],'linen');face([g[j][i],g[j+1][i+1],g[j+1][i]],'linen');}});
    const pl=(y,a,b)=>[[-a,y,.46-b],[a,y,.46-b],[a*1.06,y,.46],[a,y,.46+b],[-a,y,.46+b],[-a*1.06,y,.46]];loft([pl(.56,.36,.20),pl(.60,.40,.23),pl(.625,.30,.15)],'white');
    // the top sheet, gathered at her waist
    const n=18,R=(y,rx,rz,z,q)=>Array.from({length:n},(_,i)=>{const t=i/n*Math.PI*2,k=1+(i%2?q:-q);return [Math.cos(t)*rx*k,y+(i%3-1)*q*.14,z+Math.sin(t)*rz*k];});loft([R(1.09,.150,.115,-.46,.03),R(1.00,.215,.165,-.49,.05),R(.86,.36,.24,-.56,.07),R(.72,.50,.33,-.64,.09),R(.60,.74,.46,-.74,.12)],'linen',{open:1,col:(r,i)=>(i+r)%3?'linen':'linen2'});
    // his bent knees under the sheet behind her: what she leans her hands on
    for(const m of [-1,1]){const K=(y,rx,rz,z,q)=>Array.from({length:12},(_,i)=>{const t=i/12*Math.PI*2,k=1+(i%2?q:-q);return [m*.33+Math.cos(t)*rx*k,y,z+Math.sin(t)*rz*k];});loft([K(.58,.40,.46,-.86,.08),K(.72,.29,.34,-.86,.07),K(.84,.20,.24,-.86,.05),K(.885,.13,.16,-.86,.02)],'linen',{col:(r,i)=>(i+r)%4?'linen':'linen2'});}}
  function bedroom(){const B=wall([0,0,-1.0],[1,0,0],[0,0,1]);B.quad(0,1.5,6,3.4,0,'pinkw');
    // bare wall, one postcard, an iron headboard
    for(const s of [-1,1])prism([s*.88,0,-.92],[s*.88,1.42,-.92],.026,.026,6,'ink');prism([-.88,1.38,-.92],[.88,1.38,-.92],.022,.022,6,'ink');prism([-.88,1.0,-.92],[.88,1.0,-.92],.014,.014,5,'ink');for(let i=-5;i<6;i++)prism([i*.146,.5,-.92],[i*.146,1.38,-.92],.010,.010,5,'ink');
    B.box([.50,1.94,.01],[.30,.22,.02],'white');B.quad(.50,1.97,.25,.10,.024,'check');B.quad(.50,1.89,.25,.06,.024,'olive');
    box([0,.33,.3],[1.9,.5,2.4],'linen2');
    for(const [x,r] of [[-.42,.10],[.42,-.08]]){const P=(a,y,b,k)=>[x+a*k*.40,y,-.74+b];loft([[P(-1,.62,-.10,1),P(1,.62,-.10,1),P(1,.60,.10,1),P(-1,.60,.10,1)],[P(-1.06,.80,-.14,1),P(1.06,.82+r*.3,-.14,1),P(1.04,.78,.06,1),P(-1.04,.76,.06,1)],[P(-.86,1.06,-.12,1),P(.88,1.04,-.12,1),P(.8,1.02,-.02,1),P(-.8,1.03,-.02,1)]],'linen');}
    // blanket: a folded landscape over four legs
    const nx=15,nz=12,g=[];for(let j=0;j<=nz;j++){g.push([]);for(let i=0;i<=nx;i++){const x=-1.04+i*2.08/nx,z=-.34+j*1.9/nz;let y=.60;for(const [c,h] of [[-.40,.17],[-.18,.19],[.15,.23],[.38,.21]])y+=h*Math.exp(-((x-c-(z*.06))**2)/.010)*(1-.25*j/nz)*(.8+.4*Math.exp(-((z-.35)**2)/.12));y+=(rnd()-.5)*.045+(j===0?.07:0);if(Math.abs(x)>.95)y-=.22;g[j].push([x+(rnd()-.5)*.05,y,z+(rnd()-.5)*.05]);}}
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const c=j<2?'linen2':'linen';face([g[j][i],g[j][i+1],g[j+1][i+1]],c);face([g[j][i],g[j+1][i+1],g[j+1][i]],c);}}
  function street(){
    face([[-8,0,16],[10,0,16],[10,0,-3.2],[-8,0,-3.2]],'street');for(let i=0;i<34;i++){const x=-3.2+rnd()*6.4,z=-3+rnd()*7.2,w=.3+rnd()*.5;face([[x-w,.004,z],[x+w,.004,z+.05],[x+w*.7,.004,z+.5],[x-w*.8,.004,z+.42]],'street2');}
    const B=wall([0,0,-3.2],[1,0,0],[0,0,1]);B.quad(0,4,16,8,0,'brick2');for(const u of [-3.1,3.1])for(let r=0;r<4;r++)B.quad(u,3.3+r*1.0,.5,.62,.02,rnd()>.5?'lampY':'night',.5);
    // the rest of the block: lit shop fronts, an awning, dark doors
    for(const [u,w,c,g] of [[3.35,1.2,'lampY',.45],[4.9,1.3,'night',.9],[6.5,1.4,'lampY',.35]]){B.quad(u,1.25,w,1.7,.03,c,g);B.box([u,2.2,.10],[w+.16,.28,.2],u>4&&u<6?'olive':'red');for(const k of [-.5,0,.5])B.box([u+k*w,1.25,.06],[.05,1.7,.08],'shoe');B.box([u,.25,.06],[w+.1,.5,.1],'shoe');}
    // doors, posters, foyer light
    B.quad(0,1.15,2.5,2.2,.02,'lampY',.62);for(const u of [-1.25,-.62,0,.62,1.25])B.box([u,1.12,.05],[.06,2.24,.08],'red');B.box([0,2.25,.06],[2.6,.1,.1],'red');for(const s of [-1,1]){B.box([s*1.72,1.25,.04],[.62,1.0,.06],'gold');B.quad(s*1.72,1.25,.52,.90,.075,s>0?'rug':'night',.45);face([B.P(s*1.72-.2,.95,.08),B.P(s*1.72+.2,.9,.08),B.P(s*1.72+.05,1.6,.08)],'gold',.5);}
    // marquee: a lit box over the pavement
    const M=wall([0,0,-2.0],[1,0,0],[0,0,1]);box([0,3.22,-2.6],[3.0,.95,1.15],'red');M.quad(0,3.22,2.80,.74,.0,'bulb',.80);write(M,'CASABLANCA',.10,3.045,.042,.02,'ink',.5);
    for(let i=0;i<25;i++)for(const v of [2.77,3.67])M.quad(-1.44+i*.12,v,.055,.055,.02,'neon2',1);for(let i=0;i<24;i++)for(let j=0;j<5;j++)if((i+j)%2)box([-1.4+i*.12,2.74,-2.1-j*.2],[.06,.02,.06],'neon2',0,1);
    // the blade sign
    box([0,4.55,-2.5],[.34,1.70,.35],'rug');const N=wall([0,0,-2.32],[1,0,0],[0,0,1]);write(N,'CINEMA',0,5.16,.030,.02,'neon',1,true);for(let i=0;i<15;i++)for(const s of [-1,1])N.quad(s*.145,3.78+i*.111,.034,.034,.02,'neon2',1);
    // what the wet ground keeps of the light
    const col=['neon2','neon','bulb'];for(let i=0;i<40;i++){const x=-1.7+rnd()*3.4,z=-2+rnd()*5.2,l=.2+rnd()*.8,w=.012+rnd()*.035,k=.10+.16*rnd();face([[x-w,.008,z],[x+w,.008,z],[x+w*.6,.008,z+l],[x-w*.6,.008,z+l]],col[Math.floor(rnd()*3)],k);}
    // a cab going the other way
    const c=(x,y,z,a,b,d,k,g)=>box([x-2.0,y,z-1.1],[a,b,d],k,0,g);c(0,.52,0,1.7,.42,.8,'cab');c(-.05,.90,0,.95,.38,.72,'cab');c(-.05,.91,.02,.80,.26,.74,'night',.5);c(-.05,1.14,0,.26,.10,.2,'bulb',.9);c(.84,.55,.2,.05,.12,.16,'bulb',1);for(const s of [-.55,.55])loft([Array.from({length:9},(_,i)=>[-2+s+Math.cos(i*.7)*.19,.2+Math.sin(i*.7)*.19,-.72]),Array.from({length:9},(_,i)=>[-2+s+Math.cos(i*.7)*.19,.2+Math.sin(i*.7)*.19,-.66])],'ink');
  }
  const drops=Array.from({length:150},()=>[rnd(),rnd(),rnd(),rnd()]),hits=Array.from({length:46},()=>[rnd(),rnd(),rnd()]);
  const rain=(t,z0=0)=>{for(const [a,b,c,d] of drops){const x=-1.8+a*3.6,y=4.6-((b*4.6+t*(5.2+d))%4.8),z=z0-1.6+c*5.2,l=.18+d*.26,w=.0028;face([[x,y,z],[x+w*2,y,z],[x+w*2-.15*l,y-l,z],[x-.15*l,y-l,z]],'rain',.35+.3*d);}
    hits.forEach(([a,b,c],i)=>{const k=Math.floor(t*5+c*9),q=(n)=>{const v=Math.sin(k*12.9+i*78.2+n)*43758.5;return v-Math.floor(v);},x=-1.6+q(1)*3.2,z=z0-1.5+q(2)*3.9,p=(t*5+c*9)%1,s=.015+.03*p;for(const e of [-.6,0,.6])face([[x,.01,z],[x+.006,.01,z],[x+e*s,.01+s*1.4*(1-p*.6),z]],'rain',.5);});};
  const umbrella=(top,grip)=>{prism(grip,V.a(top,[0,.04,0]),.008,.007,5,'ink');const n=8,e=round(top[0],top[1]-.24,top[2],.68,n),m=round(top[0],top[1]-.07,top[2],.40,n);for(let i=0;i<n;i++){const j=(i+1)%n;face([top,m[i],m[j]],i&1?'ink':'shoe');face([m[i],m[j],e[j],e[i]],i&1?'ink':'shoe');}};
  return {hallway,platter,lovers,apartment,table,chair,glass,fork,round2:round,bedroom,street,rain,umbrella};}
