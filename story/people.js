// Three people as posable carvings. Local space: +z is forward, the pelvis sits at y .9 and is the pivot.
import {V} from './stage.js';
const FACES='H Te Bo Bi B|Bi Bo Eo Ei|B Bi Ei R|Eo Ck Cf Ei|Ei Cf Nw|R Ei N|Ei Nw N|N Nw U|U Nw M|Nw Cf Mc|Nw Mc M|Mc Jf C L|Cf Ck Mc|Mc Ck Jf|Ck J Jf|Te S Eo Bo|S J Ck Eo|C Jf Cu|Jf J Cu|T Te H|T Kt Te|Te Kt S|Kt Bs S|S Bs Ns J|T Bk Kt|Kt Bk Bs|Bk Np Ns Bs|J Ns Cu'.split('|').map(f=>f.split(' '));
export function cast(S){const {face,loft,prism}=S;
  // yaw, pitch (positive leans forward), roll; pivot in local space goes to pos
  const frame=(pos,yaw,pitch=0,roll=0,s=1,pv=[0,0,0])=>p=>{let [x,y,z]=p.map((a,i)=>(a-pv[i])*s);[x,y]=[x*Math.cos(roll)-y*Math.sin(roll),x*Math.sin(roll)+y*Math.cos(roll)];[y,z]=[y*Math.cos(pitch)-z*Math.sin(pitch),y*Math.sin(pitch)+z*Math.cos(pitch)];return [pos[0]+x*Math.cos(yaw)+z*Math.sin(yaw),pos[1]+y,pos[2]-x*Math.sin(yaw)+z*Math.cos(yaw)];};
  function head(F,who,o={}){
    const her=who==='her',lov=who==='lover',n=her?0:1,mo=o.mouth??.0,sm=o.smile||0,gx=o.gx||0,lid=o.lid||0,sk=her?'skinW':lov?'skinL':'skinH',nz=her?.66:lov?.67:.80,nw=lov?.03:0;
    const v={T:[0,1.02,-.08],H:[0,her?.86:.90,.30],B:[0,.57,.45],R:[0,.50,.40+.02*n],N:[0,.25-.04*n,nz],U:[0,.19-.02*n,.46],M:[0,.115,.48],L:[0,.10-mo*.2,.465],C:[0,-.15-mo*.12,her?.40:.43],Cu:[0,-.15-mo*.1,.16],
     Te:[.35,.74,.14],Bo:[.335,.57,.27],Bi:[.075,.555,.46],Eo:[.30,.44,.27],Ei:[.085,.43,.365],Ck:[.35,.27,.20],Cf:[.18+.01*sm,.22+.02*sm,.395],Nw:[.095+.02*n+nw,.20-.01*n,.46],Mc:[.15+.02*sm,.09-mo*.04+.05*sm,.385],J:[her?.26:.33,-.02,.02],Jf:[her?.09:.15,-.15-mo*.11,her?.33:.36],S:[.38,.45,-.04],Kt:[.30,.87,-.30],Bk:[0,.58,-.56],Bs:[.32,.42,-.36],Np:[0,.02,-.32],Ns:[.21,.02,-.22]};

    for(const m of [1,-1])for(const f of FACES)face(f.map(k=>F([v[k][0]*m,v[k][1],v[k][2]])),sk);
    for(const m of [1,-1])face([v.M,[v.Mc[0]*m,v.Mc[1],v.Mc[2]],v.L].map(F),'ink');
    const li=her?'lip':lov?'lipL':'lipH';for(const m of [1,-1]){const c=[v.Mc[0]*m,v.Mc[1]+.004,v.Mc[2]+.012],h=her||lov?1:.45;face([[0,.108+.026*h,.50],[.05*m,.112+.030*h,.488],c,[0,.104,.508]].map(F),li);const y=.096-mo*.2;face([[0,y,.492],c,[.05*m,y-.045*h,.468],[0,y-.052*h,.475]].map(F),li);}
    for(const m of [1,-1]){const q=(x,y,z)=>F([x*m,y,z]),op=1-lid;
      {face([q(.10,.43+.045*op,.385),q(.285,.435+.05*op,.30),q(.27,.435,.305),q(.12,.43,.385)],'white');const cx=.19+gx*m,t=.43+.053*op;face([q(cx-.04,t,.364),q(cx+.04,t+.002,.334),q(cx+.03,.430,.336),q(cx-.025,.430,.364)],'ink');}
      // upper lid falls like a shutter
      face([q(.095,.49,.395),q(.295,.50,.305),q(.292,.437+.05*op,.312),q(.10,.432+.045*op,.395)],sk);face([q(.095,.437+.045*op,.397),q(.297,.442+.05*op,.314),q(.295,.425+.05*op,.316),q(.10,.423+.045*op,.397)],'ink');
      const up=o.brow==='hard'?-.02:.045;face([q(.055,.565+up,.468),q(.20,.645,.430),q(.345,.60-up*.5,.30),q(.335,.578-up*.5,.31),q(.19,.608,.435),q(.06,.535+up,.468)],her?'rust':lov?'hairL2':'ink');}
    if(her){const ring=[[.28,.34],[.44,.10],[.45,-.22],[.26,-.56],[-.26,-.56],[-.45,-.22],[-.44,.10],[-.28,.34]];
      const top=ring.map(([x,z])=>[x*.62,1.08,z*.66-.06]),mid=ring.map(([x,z])=>[x*1.08,.60,z*1.05-.02]),bot=ring.map(([x,z],i)=>[x*(i===0||i===7?1.22:1.12),i===0||i===7?-.10:i===1||i===6?-.14:-.02,z*(i===0||i===7?1.05:1.12)]);
      for(const [a,b] of [[top,mid],[mid,bot]])for(let i=0;i<7;i++)face([a[i],a[i+1],b[i+1],b[i]].map(F),'rust');
      for(let i=0;i<8;i++)face([[0,1.12,-.1],top[i],top[(i+1)%8]].map(F),'rust');
      face([top[0],top[7],[-.30,.66,.44],[.05,.80,.50],[.30,.70,.42]].map(F),'rust');face([top[7],mid[7],[-.33,.56,.40],[-.30,.66,.44]].map(F),'rust');face([top[0],mid[0],[.33,.60,.38],[.30,.70,.42]].map(F),'rust');
      if(o.earring!==false)for(const m of [1,-1])face([[.42*m,.14,.16],[.45*m,.06,.20],[.42*m,-.02,.17],[.40*m,.06,.14]].map(F),'gold');
    }else if(lov){for(const m of [1,-1]){const q=(x,y,z)=>F([x*m,y,z]);
        // close crop: a cap with a straight hairline, and a short beard along the jaw
        const a={h0:[0,.90,.335],h1:[.27,.86,.27],h2:[.375,.66,.16],h3:[.40,.48,.03],t0:[0,1.08,-.02],t1:[.26,.99,-.08],t2:[.39,.78,-.10],k1:[.34,.90,-.34],k2:[.40,.50,-.30],k3:[.33,.22,-.36],b0:[0,.90,-.48],b1:[0,.55,-.61],b2:[0,.20,-.48]};
        for(const f of 'h0 h1 t1 t0|h1 h2 t2 t1|h2 h3 t2|t0 t1 k1 b0|t1 t2 k1|t2 h3 k2 k1|b0 k1 k2 b1|b1 k2 k3 b2'.split('|'))face(f.split(' ').map(k=>q(...a[k])),'hairL');
        const bd=[[.385,.42,.06],[.365,.24,.195],[.175,.015,.395],[0,.045-mo*.14,.468],[0,-.27-mo*.12,.455],[.15,-.25-mo*.11,.39],[.30,-.12,.17],[.35,.02,.02],[.385,.18,-.02]].map(p=>q(...p));
        face([bd[0],bd[1],bd[7],bd[8]],'hairL');face([bd[1],bd[2],bd[6],bd[7]],'hairL2');face([bd[2],bd[5],bd[6]],'hairL');face([bd[2],bd[3],bd[4],bd[5]],'hairL');face([bd[4],bd[5],bd[6],q(0,-.12,.15)],'hairL2');
        face([q(0,.185,.505),q(.11,.17,.475),q(.19,.06,.405),q(.14,.10,.455),q(0,.125,.515)],'hairL2');
        // hair he has not cut since spring
        face([q(.40,.70,.10),q(.45,.42,.04),q(.43,.08,-.04),q(.40,.40,-.22)],'hairL2');face([q(.43,.08,-.04),q(.34,-.10,-.20),q(.40,.40,-.30)],'hairL');face([q(.34,-.10,-.20),q(0,-.12,-.40),q(0,.20,-.56),q(.40,.40,-.32)],'hairL2');
        face([q(0,.92,.35),q(.14,.80,.395),q(.27,.87,.28),q(.10,1.0,.16)],'hairL');
}
    }else{let k=3;const r=()=>(k=(k*16807)%2147483647)/2147483647;for(const m of [1,-1]){const q=(x,y,z)=>F([x*m,y,z]),a=[[.40,.74,.06],[.44,.46,.02],[.40,.26,-.06],[.38,.84,-.28],[.46,.50,-.36],[.36,.10,-.30],[0,.78,-.58],[0,.46,-.70],[0,.06,-.46]].map(p=>q(...p));
        for(const f of [[0,1,4,3],[1,2,5,4],[3,4,7,6],[4,5,8,7]])face(f.map(i=>a[i]),'hairH');face([a[0],a[3],q(.30,.80,-.1)],'hairH');face([a[3],a[6],q(0,.86,-.46),q(.24,.90,-.30)],'hairH');
        // unruly tufts over the ears
        for(let i=0;i<15;i++){const u=i/14,x=.42+.05*Math.sin(u*3),y=.86-.66*r(),z=.04-.46*u,h=.07+.05*r(),c=[x,y,z];const P=[[x+h,y+h*.5,z-.02],[x+.01,y+h,z+h*.6],[x+.01,y-h*.8,z+h*.4],[x-.02,y,z-h]].map(p=>q(...p));face([P[0],P[1],P[2]],'hairH');face([P[0],P[2],P[3]],'hairH');face([P[0],P[3],P[1]],'hairH');}
        face([q(.42,.52,0),q(.50,.56,-.06),q(.48,.30,-.08),q(.41,.28,0)],sk);
        const z=.56,bar=(x1,y1,x2,y2,w)=>{const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy),nx=-dy/l*w,ny=dx/l*w,zz=x=>z-x*.36;face([q(x1+nx,y1+ny,zz(x1+nx)),q(x2+nx,y2+ny,zz(x2+nx)),q(x2-nx,y2-ny,zz(x2-nx)),q(x1-nx,y1-ny,zz(x1-nx))],'ink');};
        bar(.05,.56,.38,.585,.021);bar(.36,.59,.35,.345,.019);bar(.36,.35,.09,.335,.019);bar(.085,.34,.065,.56,.019);bar(0,.515,.07,.515,.016);face([q(.37,.565,.425),q(.46,.52,-.02),q(.46,.485,-.02),q(.37,.525,.425)],'ink');}}
  }
  // w wrist, d pointing, n the way the palm looks, sx which side of the body it belongs to
  function hand(w,d,n,sx,col,o={}){const s=o.s||1;d=V.n(d);n=V.n(V.s(n,V.k(d,V.d(n,d))));const t=V.k(V.x(n,d),sx),P=(a,b,c)=>[0,1,2].map(k=>w[k]+s*(d[k]*a+t[k]*b+n[k]*c));
    const sec=(a,b0,b1,h)=>[P(a,b0,-h*.6),P(a,b0*.55,-h),P(a,b1*.55,-h),P(a,b1,-h*.5),P(a,b1,h*.6),P(a,b1*.4,h),P(a,b0*.5,h),P(a,b0,h*.5)];
    loft([sec(-.012,-.026,.026,.017),sec(.035,-.036,.038,.018),sec(.088,-.043,.041,.014)],col);
    const cu=o.curl??.25,A=Array.isArray(cu)?cu:[cu,cu,cu,cu];
    for(let i=0;i<4;i++){const b=.031-i*.0208,L=[.072,.080,.074,.057][i],sp=(o.spread??.06)*(1.5-i),r=[.0112,.0116,.0110,.0096][i];let p=P(.084-(i===3?.008:i===0?.003:0),b,0),a=A[i]*.6;const K=[.50,.32,.24];for(let j=0;j<3;j++){const l=L*K[j]*1.12,q=V.a(p,[0,1,2].map(k=>s*l*(Math.cos(a)*(d[k]*Math.cos(sp)+t[k]*Math.sin(sp))+Math.sin(a)*n[k])));prism(V.m(p,q,-.07),V.m(p,q,1.07),r*s*(1-.08*j),r*s*(.94-.10*j),6,col);if(o.ring&&i===2&&j===0)prism(V.m(p,q,.40),V.m(p,q,.60),r*s*1.22,r*s*1.22,6,'gold');p=q;a+=A[i]*.95;}}
    const th=o.thumb??.5,a=P(.015,.026,.004),b=P(.052,.055+.012*(1-th),.010+.02*th),c=P(.084,.062+.018*(1-th)-.012*th,.016+.03*th),e=P(.108,.062+.026*(1-th)-.024*th,.018+.04*th);prism(a,b,.017*s,.0135*s,6,col);prism(b,c,.0132*s,.0112*s,6,col);prism(c,e,.0110*s,.0070*s,6,col);return P;}
  const ring=(y,w,d,z=0,k=.62)=>[[w*k,y,d+z],[w,y,d*.25+z],[w*.82,y,-d+z],[-w*.82,y,-d+z],[-w,y,d*.25+z],[-w*k,y,d+z]];
  /* who: him|her|lover. o: at [x,z], yaw, sit, pelvis, pitch, roll, head{yaw,pitch,...}, wear: cord|tee|coat|sheet, arms {1:{to,d,n,...},-1:{...}}, legs */
  function person(who,o){const her=who==='her',wear=o.wear,k=her?0:1,sk=her?'skinW':who==='lover'?'skinL':'skinH',pel=o.pelvis||[o.at[0],o.sit?.50:.9,o.at[1]],yaw=o.yaw||0,F=body(who,o),G=frame([pel[0],pel[1]-.9,pel[2]],yaw),R=r=>r.map(F),top=her?1.44:1.53,sh=her?1.365:1.445,sw=her?.155:.20;
    prism(F([0,top-.02,-.004]),F([0,top+.10,.016]),her?.046:.060,her?.042:.056,7,sk);
    if(wear==='shirt'){const Q=her?[[.80,.188,.142],[1.27,.198,.128],[1.385,.178,.086],[1.445,.085,.066]]:[[.82,.185,.14],[1.33,.215,.128],[1.465,.198,.088],[1.525,.088,.070]];
      // a Breton: plain yoke, then black bands knitted right round, so every fold bends them
      const at=y=>{let i=0;while(i<2&&y>Q[i+1][0])i++;const t=(y-Q[i][0])/(Q[i+1][0]-Q[i][0]);return [y,...[1,2].map(k=>Q[i][k]+(Q[i+1][k]-Q[i][k])*t)];},yoke=Q[2][0]-.035,ys=[[Q[0][0],0]];
      for(let y=Q[0][0]+.030;y<yoke;y+=.050)ys.push([y,1],[y+.021,0]);for(const q of [Q[1],Q[2],Q[3]])if(!ys.some(p=>Math.abs(p[0]-q[0])<.002)){const prev=ys.filter(p=>p[0]<q[0]).pop();ys.push([q[0],prev[1]]);ys.sort((a,b)=>a[0]-b[0]);}
      loft(ys.map(([y])=>R(ring(...at(y)))),'breton',{col:r=>ys[r][1]?'stripe':'breton'});const c=Q[3];loft([R(ring(c[0]-.006,c[1]*1.05,c[2]*1.06)),R(ring(c[0]+.008,c[1]*.95,c[2]*.97))],'breton',{open:1});
    }else if(wear==='cord'){const Q=[[.84,.185,.14],[1.05,.180,.14],[1.30,.212,.130],[1.46,.205,.088],[1.53,.075,.062]];loft(Q.map(q=>R(ring(...q))),'cord',{skip:(r,i)=>i===5&&r>0});
      const q=P=>P.map(F),zc=.135;
      // open check shirt, throat bare
      face(q([[-.07,1.53,.064],[.07,1.53,.064],[.115,1.44,.088],[.10,1.30,.126],[.03,1.0,zc],[-.03,1.0,zc],[-.10,1.30,.126],[-.115,1.44,.088]]),'check');
      for(const x of [-.075,-.045,-.015,.015,.045,.075])face(q([[x-.004,1.47,.088],[x+.004,1.47,.088],[x*.5+.004,1.02,zc+.004],[x*.5-.004,1.02,zc+.004]]),'rust');for(let i=0;i<9;i++){const y=1.06+i*.044,w=.025+.085*Math.min(1,(y-1)/.36),zz=y>1.3?.128-(y-1.3)*.28:.136-(y-1)*.02;face(q([[-w,y,zz+.004],[w,y,zz+.004],[w,y+.008,zz+.003],[-w,y+.008,zz+.003]]),'rust');}
      face(q([[-.036,1.54,.070],[.036,1.54,.070],[0,1.415,.106]]),sk);
      for(const m of [1,-1]){face(q([[.04*m,1.565,.056],[.012*m,1.46,.112],[.075*m,1.445,.116],[.10*m,1.53,.062]]),'check');
        face(q([[.085*m,1.548,.045],[.150*m,1.43,.104],[.125*m,1.385,.130],[.165*m,1.37,.120],[.016*m,1.0,.156],[.085*m,1.44,.112]]),'cord2');face(q([[.012*m,1.0,.150],[.165*m,1.375,.114],[.205*m,1.36,.07],[.185*m,.86,.10],[.02*m,.84,.146]]),'cord');face(q([[.07*m,.96,.150],[.16*m,.96,.128],[.16*m,.87,.126],[.07*m,.87,.150]]),'cord2');}
    }else if(wear==='trench'){const w=o.sway||0,q=P=>P.map(F),Q=[[.40,.262,.315],[.62,.242,.290],[.96,.205,.168],[1.28,.226,.148],[1.455,.212,.096],[1.53,.080,.067]];
      // straight cut, belt left hanging
      loft(Q.map(([y,a,b],i)=>R(ring(y,a,b,i<2?w*(i?.02:.045):0))),'trench');loft([R(ring(1.035,.213,.168)),R(ring(1.085,.215,.166))],'trench2',{open:1});
      face(q([[-.085,1.535,.064],[.085,1.535,.064],[.075,1.40,.128],[.012,1.17,.176],[-.012,1.17,.176],[-.075,1.40,.128]]),'check');for(const x of [-.04,-.013,.013,.04])face(q([[x-.004,1.44,.118],[x+.004,1.44,.118],[x*.3+.003,1.20,.178],[x*.3-.003,1.20,.178]]),'rust');for(let i=0;i<5;i++){const y=1.23+i*.042,a=.016+i*.012,z=.180-(y-1.17)*.21;face(q([[-a,y,z],[a,y,z],[a,y+.008,z],[-a,y+.008,z]]),'rust');}
      face(q([[-.040,1.545,.070],[.040,1.545,.070],[0,1.43,.126]]),sk);
      for(const m of [1,-1]){face(q([[.062*m,1.60,.030],[.125*m,1.545,.030],[.175*m,1.415,.122],[.125*m,1.365,.152],[.160*m,1.330,.158],[.014*m,1.10,.200],[.080*m,1.44,.130]]),'trench2');face(q([[.062*m,1.60,.030],[.125*m,1.545,.030],[.10*m,1.565,-.05],[.05*m,1.61,-.045]]),'trench2');
        for(const y of [1.22,1.13,.99])face(q([[.070*m,y,.186],[.088*m,y,.184],[.088*m,y-.018,.186],[.070*m,y-.018,.188]]),'cord2');
        face(q([[.095*m,.93,.180],[.123*m,.95,.178],[.135*m,.80,.232],[.105*m,.78,.240]]),'trench2');}
      face(q([[.006,1.10,.197],[.014,1.10,.197],[.016+w*.02,.41,.330],[.004+w*.02,.41,.330]]),'trench2');
      face(q([[-.03,1.07,.196],[.01,1.07,.196],[-.015+w*.05,.80,.240],[-.055+w*.05,.80,.240]]),'trench2');
    }else if(wear==='coat'){loft([[.42,.235,.305],[.62,.215,.270],[.84,.175,.165],[1.04,.125,.09],[1.26,.165,.122],[1.375,.168,.080],[1.445,.07,.058]].map(q=>R(ring(...q))),'red');const q=P=>P.map(F);loft([R(ring(1.02,.133,.100)),R(ring(1.06,.131,.099))],'shoe',{open:1});for(const m of [1,-1])face(q([[.02*m,1.47,.07],[.10*m,1.42,.085],[.12*m,1.33,.118],[.012*m,1.14,.122]]),'rug');
    }else{loft([[.66,.27,.20],[.80,.185,.14],[.94,.145,.11],[1.06,.135,.10],[1.18,.145,.108],[1.29,.162,.118],[1.375,.160,.074],[1.44,.062,.052]].map(q=>R(ring(...q))),sk,{col:r=>r<5?'linen':sk});loft([R(ring(1.255,.170,.126)),R(ring(1.30,.172,.126))],'linen2',{open:1});}
    for(const m of [1,-1]){const a=o.arms?.[m];if(!a)continue;const S0=F([m*sw,sh,0]),L1=her?.262:.295,L2=her?.245:.275;let to=a.to;const dv=V.s(to,S0),D=V.l(dv),mx=(L1+L2)*.995;if(D>mx)to=V.a(S0,V.k(dv,mx/D));const d=Math.min(D,mx),u=V.n(dv),c=(L1*L1-L2*L2+d*d)/(2*d),h=Math.sqrt(Math.max(0,L1*L1-c*c)),o0=F([0,0,0]);let po=a.pole?a.pole:V.s(F([m*.7,-1,-.35]),o0);po=V.n(V.s(po,V.k(u,V.d(po,u))));const E=V.a(V.a(S0,V.k(u,c)),V.k(po,h));
      const r=her?[.046,.036,.026]:[.056,.046,.032];
      if(wear==='cord'||wear==='coat'||wear==='trench'){const w=wear==='cord'?[.072,.060,.046]:wear==='trench'?[.074,.065,.055]:[.056,.048,.040],col=wear==='cord'?'cord':wear==='trench'?'trench':'red',W=V.m(E,to,.94);prism(S0,E,w[0],w[1],6,col);prism(E,W,w[1]*1.02,w[2],6,col);if(wear==='trench')prism(V.m(E,to,.74),V.m(E,to,.80),.063,.062,6,'trench2');if(wear==='cord'){prism(V.m(E,to,.90),V.m(E,to,.97),w[2]*.86,w[2]*.80,6,'check');}}
      else{prism(S0,E,r[0],r[1],7,sk);prism(E,to,r[1]*1.02,r[2],7,sk);if(wear==='shirt'){const w0=her?.074:.084,w1=her?.064:.070,n=her?11:12;for(let i=0;i<n;i++){const t=i/n,u=(i+1)/n,g=k=>V.m(S0,E,-.06+k*.98);prism(g(t),g(u),w0+(w1-w0)*t,w0+(w1-w0)*u,6,i>2&&i%2?'stripe':'breton');}}}
      hand(to,a.d||V.s(to,E),a.n||[0,-1,0],m,sk,{s:her?1.0:1.14,ring:a.ring,...a});a.E=E;a.W=to;}
    if(o.legs!==false){const tr=wear==='coat'?'ink':wear==='shirt'&&her?'olive':'trouser',L=o.legs||(o.sit?{1:[[.12,.94,.40],[.12,.47,.40]],'-1':[[-.12,.94,.40],[-.12,.47,.34]]}:{1:[[.10,.50,.02],[.105,.05,0]],'-1':[[-.10,.50,.02],[-.105,.05,0]]});
      for(const m of [1,-1]){const [a,b]=L[m].map(p=>G(o.sit?[p[0],p[1]+.01,p[2]]:p)),w=her?.8:1;prism(F([m*.085,.93,0]),a,.094*w,.072*w,6,tr);prism(a,b,.070*w,(wear==='coat'?.036:.060)*w,6,tr);const q=(x,y,z)=>{const t=G([0,0,0]);const f=G([x,y,z]);return [b[0]+f[0]-t[0],b[1]-.05+y,b[2]+f[2]-t[2]];};loft([[q(-.045,0,.17),q(.045,0,.17),q(.05,0,-.07),q(-.05,0,-.07)],[q(-.03,.035,.12),q(.03,.035,.12),q(.04,.085,-.05),q(-.04,.085,-.05)]],'shoe');}}
    head(headFrame(who,o),who,o.head||{});return {F};}
  const body=(who,o)=>{const pel=o.pelvis||[o.at[0],o.sit?.50:.9,o.at[1]];const F=frame(pel,o.yaw||0,o.pitch||0,o.roll||0,1,[0,.9,0]);
    // arch: the spine bows, belly forward and shoulders back
    return o.arch?p=>{const u=Math.max(0,(p[1]-.9)/.5);return F([p[0],p[1],p[2]+o.arch*(Math.sin(Math.min(u,1.25)*Math.PI)*.8)]);}:F;};
  function headFrame(who,o){const F=body(who,o),H=o.head||{},her=who==='her',yaw=o.yaw||0;return frame(F([0,her?1.525:1.61,her?.012:.015]),yaw+(H.yaw||0),H.pitch||0,H.roll??(o.roll||0)*.5,her?.262:.277);}
  const mouthOf=(who,o)=>headFrame(who,o)([0,.10,.52]);
  return {person,hand,frame,mouthOf,body};}
