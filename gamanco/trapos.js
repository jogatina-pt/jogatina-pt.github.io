/* ================= Gamanço! — corpos soltos =================
   Quando alguém é atropelado, leva uma pancada ou cai de alto, o corpo deixa de ser animação e passa a ser física:
   14 pontos (cabeça, pescoço, ombros, cotovelos, mãos, ancas, joelhos e pés) ligados por ossos com comprimento fixo,
   que batem no chão, nas paredes, nos carros e nos postes. Tudo em metros: x e z como no jogo, y para cima. */
export function criarTrapos({T,U}){
const NP=14,CB=0,PC=1,OE=2,OD=3,CE=4,CD=5,ME=6,MD=7,AE=8,AD=9,JE=10,JD=11,PE=12,PD=13;
const OSS={[CB]:'Head',[OE]:'L_UpperArm',[OD]:'R_UpperArm',[CE]:'L_Forearm',[CD]:'R_Forearm',[ME]:'L_Hand',[MD]:'R_Hand',[AE]:'L_Thigh',[AD]:'R_Thigh',[JE]:'L_Calf',[JD]:'R_Calf',[PE]:'L_Foot',[PD]:'R_Foot'};
const RAIO=[.105,.09,.10,.10,.05,.05,.045,.045,.125,.125,.065,.065,.055,.055],IM=[1,.55,.5,.5,1.2,1.2,1.8,1.8,.42,.42,.8,.8,1.3,1.3];
/* ossos: a, b, rigidez. O tronco é uma peça; os braços e as pernas dobram */
const OSSOS=[[OE,OD,1],[AE,AD,1],[OE,AE,.9],[OD,AD,.9],[OE,AD,.8],[OD,AE,.8],[PC,OE,1],[PC,OD,1],[PC,AE,.7],[PC,AD,.7],[PC,CB,1],[OE,CE,1],[OD,CD,1],[CE,ME,1],[CD,MD,1],[AE,JE,1],[AD,JD,1],[JE,PE,1],[JD,PD,1]];
/* distâncias mínimas: joelhos e cotovelos não fecham de todo, a cabeça não entra nos ombros, as pernas não se atravessam. n: fração do comprimento a direito, ou metros */
const MIN=[[CB,OE,.21],[CB,OD,.21],[JE,JD,.15],[PE,PD,.13],[JE,PD,.14],[JD,PE,.14],[CB,AE,.42],[CB,AD,.42],[JE,OE,.30],[JD,OD,.30],[ME,MD,.08],[CE,CD,.18],[ME,CB,.16],[MD,CB,.16]];
const v1=new T.Vector3,v2=new T.Vector3,v3=new T.Vector3,v4=new T.Vector3,v5=new T.Vector3,q1=new T.Quaternion,q2=new T.Quaternion,q3=new T.Quaternion,m1=new T.Matrix4,X=new T.Vector3,Y=new T.Vector3,Z=new T.Vector3;
const quadro=(a,b,c,d,q)=>{/* eixo da direita para a esquerda (a-b) e para cima (c-d) */X.subVectors(a,b).normalize();Y.subVectors(c,d);Y.addScaledVector(X,-Y.dot(X)).normalize();Z.crossVectors(X,Y);m1.makeBasis(X,Y,Z);return q.setFromRotationMatrix(m1)};
const B={};
/* nasce: agarra na pose em que a pessoa está. x,z: onde está (m); y0: altura do grupo (m) */
B.nasce=(g,x,z,y0,ry)=>{const u=g.userData,N=u.N;if(!N||!N.Bip01_L_Thigh||!N.Bip01_L_Foot||!N.Bip01_Head||!N.Bip01_Neck)return null;
 if(ry!=null)g.rotation.y=ry;g.updateMatrixWorld(true);m1.copy(g.matrixWorld).invert();const L=[],inv=m1.clone();for(let i=0;i<NP;i++){if(i===PC){L.push(null);continue}L.push(new T.Vector3().setFromMatrixPosition(N['Bip01_'+OSS[i]].matrixWorld).applyMatrix4(inv))}
 L[PC]=L[OE].clone().add(L[OD]).multiplyScalar(.5);v1.setFromMatrixPosition(N.Bip01_Neck.matrixWorld).applyMatrix4(inv);v2.subVectors(L[CB],v1).normalize();const cb0=L[CB].clone();L[CB].addScaledVector(v2,.10*U);
 const F=u.o.quaternion,R={x:new Float32Array(NP),y:new Float32Array(NP),z:new Float32Array(NP),vx:new Float32Array(NP),vy:new Float32Array(NP),vz:new Float32Array(NP),px:new Float32Array(NP),py:new Float32Array(NP),pz:new Float32Array(NP),nx:new Float32Array(NP),ny:new Float32Array(NP),nz:new Float32Array(NP),cx:new Float32Array(NP),cy:new Float32Array(NP),cz:new Float32Array(NP),mu:new Float32Array(NP),d:[],mn:[],t:0,q:{},bat:0,cp:new Map,fl:Math.random()*9};
 const c=Math.cos(g.rotation.y),s=Math.sin(g.rotation.y);L.forEach((p,i)=>{R.x[i]=R.px[i]=x+(p.x*c+p.z*s)/U;R.y[i]=R.py[i]=y0+p.y/U;R.z[i]=R.pz[i]=z+(-p.x*s+p.z*c)/U});
 const D=(a,b)=>L[a].distanceTo(L[b])/U;for(const [a,b,k] of OSSOS)R.d.push([a,b,D(a,b),k]);for(const [a,b,m] of MIN)R.mn.push([a,b,m]);R.lp=D(AE,JE)+D(JE,PE);R.lb=D(OE,CE)+D(CE,ME);R.mn.push([AE,PE,R.lp*.40],[AD,PD,R.lp*.40],[OE,ME,R.lb*.30],[OD,MD,R.lb*.30]);
 /* tensão do princípio: durante um instante o corpo ainda tenta manter a pose */R.te=[[AE,PE],[AD,PD],[OE,ME],[OD,MD],[JE,OE],[JD,OD],[PE,PD]].map(([a,b])=>[a,b,D(a,b)]);
 /* referências para voltar a pôr a malha em cima dos pontos */const F0=quadro(L[AE],L[AD],L[PC],v3.addVectors(L[AE],L[AD]).multiplyScalar(.5),new T.Quaternion);R.Fo=F.clone().invert().multiply(F0).invert();R.mo=v3.clone().sub(u.o.position).applyQuaternion(q1.copy(F).invert());R.S0=quadro(L[OE],L[OD],L[PC],v3,new T.Quaternion);
 R.b=[];u.o.traverse(b=>{if(b.isBone)R.b.push([b,b.quaternion.clone()])});R.Bp=N.Bip01?N.Bip01.position.clone():null;g.getWorldQuaternion(q2);
 /* eixo lateral de cada coxa e braço, para os joelhos e cotovelos dobrarem para o lado certo */R.lat={};for(const k of ['L_Thigh','R_Thigh','L_Calf','R_Calf','L_UpperArm','R_UpperArm','L_Forearm','R_Forearm'])R.lat[k]=new T.Vector3(1,0,0).applyQuaternion(q2).applyQuaternion(N['Bip01_'+k].getWorldQuaternion(q3).invert());
 return R};
/* velocidade inicial: f(i, altura de 0 a 1) devolve [x,y,z] em m/s */
B.lanca=(R,f)=>{let y0=9;for(let i=0;i<NP;i++)y0=Math.min(y0,R.y[i]);for(let i=0;i<NP;i++){const v=f(i,Math.min(1,Math.max(0,(R.y[i]-y0)/1.65)));R.vx[i]+=v[0];R.vy[i]+=v[1];R.vz[i]+=v[2]}R.para=0;R.cal=0;R.voa=R.t};
B.centro=R=>[(R.x[AE]+R.x[AD])/2,(R.z[AE]+R.z[AD])/2,(R.y[AE]+R.y[AD])/2];
/* mundo: {chao(x,z,y) -> altura do chão, ou Infinity se for parede; carros:[{x,z,y,ca,sa,L,W,h,hc,u0,u1,vx,vz,w}]; paus:[{x,z,r|hx,hz,h}]; bate(força,i,x,z,y)} */
/* empurra a numa direção e b na contrária, conforme o peso de cada um: assim o corpo nunca ganha balanço sozinho */
const emp=(R,a,b,d,e)=>{const s=IM[a]+IM[b],p=e*IM[a]/s*1.4,q=e*IM[b]/s*1.4;R.x[a]+=d.x*p;R.y[a]+=d.y*p;R.z[a]+=d.z*p;R.x[b]-=d.x*q;R.y[b]-=d.y*q;R.z[b]-=d.z*q};
const toca=(R,i,nx,ny,nz,cx,cy,cz,mu)=>{R.nx[i]=nx;R.ny[i]=ny;R.nz[i]=nz;R.cx[i]=cx;R.cy[i]=cy;R.cz[i]=cz;R.mu[i]=mu};
B.passo=(R,dt,W)=>{R.t+=dt;const S=2,h=dt/S,{x,y,z,vx,vy,vz,px,py,pz}=R;
 const tens=.30*Math.exp(-R.t*5);let ar=1;
 for(let s=0;s<S;s++){
  let E0=0,car=0;for(let i=0;i<NP;i++){vy[i]-=9.81*h;const k=1-.12*h;vx[i]*=k;vy[i]*=k;vz[i]*=k;E0+=(vx[i]*vx[i]+vy[i]*vy[i]+vz[i]*vz[i])/IM[i];px[i]=x[i];py[i]=y[i];pz[i]=z[i];x[i]+=vx[i]*h;y[i]+=vy[i]*h;z[i]+=vz[i]*h;R.mu[i]=0}
  for(let it=0;it<7;it++){
   for(const [a,b,d,k] of R.d){let dx=x[b]-x[a],dy=y[b]-y[a],dz=z[b]-z[a];const l=Math.hypot(dx,dy,dz)||1e-5,e=(l-d)/l*k/(IM[a]+IM[b]);dx*=e;dy*=e;dz*=e;x[a]+=dx*IM[a];y[a]+=dy*IM[a];z[a]+=dz*IM[a];x[b]-=dx*IM[b];y[b]-=dy*IM[b];z[b]-=dz*IM[b]}
   for(const [a,b,d] of R.mn){let dx=x[b]-x[a],dy=y[b]-y[a],dz=z[b]-z[a];const l=Math.hypot(dx,dy,dz)||1e-5;if(l>=d)continue;const e=(l-d)/l*.7/(IM[a]+IM[b]);dx*=e;dy*=e;dz*=e;x[a]+=dx*IM[a];y[a]+=dy*IM[a];z[a]+=dz*IM[a];x[b]-=dx*IM[b];y[b]-=dy*IM[b];z[b]-=dz*IM[b]}
   if(tens>.01)for(const [a,b,d] of R.te){let dx=x[b]-x[a],dy=y[b]-y[a],dz=z[b]-z[a];const l=Math.hypot(dx,dy,dz)||1e-5,e=(l-d)/l*tens/(IM[a]+IM[b]);dx*=e;dy*=e;dz*=e;x[a]+=dx*IM[a];y[a]+=dy*IM[a];z[a]+=dz*IM[a];x[b]-=dx*IM[b];y[b]-=dy*IM[b];z[b]-=dz*IM[b]}
   /* eixos do tronco: X para a esquerda da pessoa, Y para a cabeça, Z para a frente */
   X.set(x[AE]-x[AD],y[AE]-y[AD],z[AE]-z[AD]).normalize();const mx=(x[AE]+x[AD])/2,my=(y[AE]+y[AD])/2,mz=(z[AE]+z[AD])/2;Y.set(x[PC]-mx,y[PC]-my,z[PC]-mz);Y.addScaledVector(X,-Y.dot(X)).normalize();Z.crossVectors(X,Y);
   for(const [a,j,p] of [[AE,JE,PE],[AD,JD,PD]]){/* o joelho só dobra para trás */v1.set(x[p]-x[a],y[p]-y[a],z[p]-z[a]).normalize();v2.crossVectors(v1,X).normalize();const d=(x[j]-(x[a]+x[p])/2)*v2.x+(y[j]-(y[a]+y[p])/2)*v2.y+(z[j]-(z[a]+z[p])/2)*v2.z;if(d<.01){emp(R,j,p,v2,(.01-d)*.45);emp(R,j,a,v2,(.01-d)*.25)}
    /* a coxa quase não vai para trás nem para dentro */v1.set(x[j]-x[a],y[j]-y[a],z[j]-z[a]);const L=v1.length()||1,f=v1.dot(Z)/L,l=v1.dot(X)/L*(a===AE?1:-1),k=v1.dot(Y)/L;if(f<-.35){const e=(-.35-f)*L*.35;emp(R,j,a,Z,e)}if(l<-.25){const e=(-.25-l)*L*.35*(a===AE?1:-1);emp(R,j,a,X,e)}else if(l>.75){const e=(.75-l)*L*.35*(a===AE?1:-1);emp(R,j,a,X,e)}if(k>.55){const e=(.55-k)*L*.35;emp(R,j,a,Y,e)}}
   /* braços: não atravessam o peito nem vão muito para trás */{const cx=(mx+x[PC])/2,cy=(my+y[PC])/2,cz=(mz+z[PC])/2;for(const i of [CE,CD,ME,MD]){let dx=x[i]-cx,dy=y[i]-cy,dz=z[i]-cz;const k=dx*Y.x+dy*Y.y+dz*Y.z;if(Math.abs(k)>.27)continue;dx-=Y.x*k;dy-=Y.y*k;dz-=Y.z*k;const l=Math.hypot(dx,dy,dz)||1e-4;if(l<.185){const e=(.185-l)/l*.4;v2.set(dx,dy,dz);emp(R,i,PC,v2,e)}}
    for(const [a,j] of [[OE,CE],[OD,CD]]){const f=(x[j]-x[a])*Z.x+(y[j]-y[a])*Z.y+(z[j]-z[a])*Z.z;if(f<-.17)emp(R,j,a,Z,(-.17-f)*.4)}
    /* cabeça: pouco para trás e para os lados */{const dx=x[CB]-x[PC],dy=y[CB]-y[PC],dz=z[CB]-z[PC],k=dx*Y.x+dy*Y.y+dz*Y.z;if(k<.17)emp(R,CB,PC,Y,(.17-k)*.5)}}
   /* choques */
   for(let i=0;i<NP;i++){const r=RAIO[i];
    for(const c of W.carros){const dx=x[i]-c.x,dz=z[i]-c.z;if(Math.abs(dx)>c.L+c.W+1||Math.abs(dz)>c.L+c.W+1)continue;const a=dx*c.ca+dz*c.sa,b=-dx*c.sa+dz*c.ca,Lr=c.L+r,Wr=c.W+r;if(Math.abs(a)>=Lr||Math.abs(b)>=Wr)continue;const cab=a>c.u0&&a<c.u1,top=c.y+(cab?c.h:c.hc),yy=y[i]-r;if(yy>=top||y[i]+r<c.y+.16)continue;
     /* de que lado vinha? */const ax=px[i]-c.x+c.vx*h,az=pz[i]-c.z+c.vz*h,a0=ax*c.ca+az*c.sa,b0=-ax*c.sa+az*c.ca;let k;const eT=top-yy,eA=Lr-Math.abs(a),eB=Wr-Math.abs(b);if(py[i]-r>=top-.06)k=0;else if(Math.abs(a0)>=Lr-.03)k=1;else if(Math.abs(b0)>=Wr-.03)k=2;else k=eT<=eA*.8+.12&&eT<=eB*.8+.12?0:eA<eB?1:2;
     const wx=c.vx-c.w*dz,wz=c.vz+c.w*dx;if(k===0){/* em cima: a chapa é inclinada e escorrega */y[i]+=py[i]-r>=top-.06?eT:Math.min(eT,.008);toca(R,i,0,1,0,wx,0,wz,2.2)}else if(k===1){const g=Math.sign(a)*eA;x[i]+=c.ca*g;z[i]+=c.sa*g;toca(R,i,c.ca*Math.sign(a),0,c.sa*Math.sign(a),wx,0,wz,5)}else{const g=Math.sign(b)*eB;x[i]-=c.sa*g;z[i]+=c.ca*g;toca(R,i,-c.sa*Math.sign(b),0,c.ca*Math.sign(b),wx,0,wz,5)}}
    for(const o of W.paus){if(y[i]>o.y+o.h)continue;let dx=x[i]-o.x,dz=z[i]-o.z;if(o.hx){const ex=o.hx+r-Math.abs(dx),ez=o.hz+r-Math.abs(dz);if(ex<=0||ez<=0)continue;if(py[i]-r*.5>=o.y+o.h-.12){y[i]=Math.max(y[i],o.y+o.h+r);toca(R,i,0,1,0,0,0,0,7)}else if(ex<ez){const s=Math.sign(dx||1);x[i]+=s*ex;toca(R,i,s,0,0,0,0,0,4)}else{const s=Math.sign(dz||1);z[i]+=s*ez;toca(R,i,0,0,s,0,0,0,4)}}else{const d=Math.hypot(dx,dz)||1e-4,e=o.r+r-d;if(e<=0)continue;dx/=d;dz/=d;x[i]+=dx*e;z[i]+=dz*e;toca(R,i,dx,0,dz,0,0,0,4)}}
    if(it===0||it===3||it===6){let c=W.chao(x[i],z[i],y[i]);if(c-(y[i]-r)>.34){/* parede */const c1=W.chao(x[i],pz[i],y[i]),c2=W.chao(px[i],z[i],y[i]),b1=c1-(y[i]-r)>.34,b2=c2-(y[i]-r)>.34;const s1=Math.sign(px[i]-x[i]),s2=Math.sign(pz[i]-z[i]);if(!b1){z[i]=pz[i];toca(R,i,0,0,s2,0,0,0,5);c=c1}else if(!b2){x[i]=px[i];toca(R,i,s1,0,0,0,0,0,5);c=c2}else{x[i]=px[i];z[i]=pz[i];const l=Math.hypot(vx[i],vz[i])||1;toca(R,i,-vx[i]/l,0,-vz[i]/l,0,0,0,5);c=W.chao(x[i],z[i],y[i]);if(c-(y[i]-r)>.34)c=-99}}
     R.fc=R.fc||[];R.fc[i]=c}
    {const c=R.fc[i];if(y[i]-r<c&&c-(y[i]-r)<.6){y[i]=c+r;if(!(R.mu[i]&&R.ny[i]<.5))toca(R,i,0,1,0,0,0,0,9)}}}}
  /* velocidades e atrito */
  let E1=0;for(let i=0;i<NP;i++){const a=(x[i]-px[i])/h,b=(y[i]-py[i])/h,c=(z[i]-pz[i])/h;E1+=(a*a+b*b+c*c)/IM[i];if(R.mu[i]&&Math.abs(R.cx[i])+Math.abs(R.cz[i])>.3)car=1}const fe=!car&&E1>E0?Math.sqrt(E0/E1):1;
  for(let i=0;i<NP;i++){const ux=vx[i],uy=vy[i],uz=vz[i];vx[i]=(x[i]-px[i])/h*fe;vy[i]=(y[i]-py[i])/h*fe;vz[i]=(z[i]-pz[i])/h*fe;const V=Math.hypot(vx[i],vy[i],vz[i]);if(V>42){const k=42/V;vx[i]*=k;vy[i]*=k;vz[i]*=k}
   if(R.mu[i]){ar=0;const nx=R.nx[i],ny=R.ny[i],nz=R.nz[i],a=(ux-R.cx[i])*nx+(uy-R.cy[i])*ny+(uz-R.cz[i])*nz;let rx=vx[i]-R.cx[i],ry=vy[i]-R.cy[i],rz=vz[i]-R.cz[i],n=rx*nx+ry*ny+rz*nz;rx-=nx*n;ry-=ny*n;rz-=nz*n;const im=Math.max(0,-a);if(im>1.6&&R.t-(R.tb||-9)>.09&&W.bate){R.tb=R.t;W.bate(im,i,x[i],z[i],y[i])}if(n>0)n=Math.min(n,im*.16);const l=Math.hypot(rx,ry,rz)||1e-5,q=Math.max(0,l-R.mu[i]*(1.1+im*.05/h*.02)*h-im*.10)/l*Math.exp(-h*R.mu[i]*.35);vx[i]=R.cx[i]+rx*q+nx*n;vy[i]=R.cy[i]+ry*q+ny*n;vz[i]=R.cz[i]+rz*q+nz*n}
   if(!(vx[i]===vx[i]&&x[i]===x[i])){R.mau=1;return R}}}
 /* no ar esbraceja */if(ar&&W.vivo&&R.t<6){const s=R.fl+R.t*11;for(const [i,a] of [[ME,0],[MD,2.1],[PE,4],[PD,1]]){vx[i]+=Math.sin(s+a)*14*dt;vy[i]+=Math.cos(s*1.2+a)*16*dt;vz[i]+=Math.cos(s*.9+a*2)*14*dt}}
 R.ar=ar;let m=0,c=0;for(let i=0;i<NP;i++){const v=Math.hypot(vx[i],vy[i],vz[i]);m=Math.max(m,v);if(i<4||i===AE||i===AD)c=Math.max(c,v)}R.vm=m;R.vc=c;R.cal=c<.55&&!ar?(R.cal||0)+dt:0;if(R.cal>.12){const k=Math.exp(-dt*9);for(let i=0;i<NP;i++){vx[i]*=k;vz[i]*=k;vy[i]*=k}}if(R.cal>.7&&m<.5)R.para=1;return R};
/* ---------- pôr a malha em cima dos pontos ---------- */
const PT=Array.from({length:NP},()=>new T.Vector3);
function aponta(b,f,dir){/* roda o osso b para que o filho f fique na direção dir (mundo) */b.getWorldPosition(v1);f.getWorldPosition(v2);v2.sub(v1).normalize();q1.setFromUnitVectors(v2,dir);roda(b)}
function roda(b){b.getWorldQuaternion(q2);q2.premultiply(q1);b.parent.getWorldQuaternion(q3);b.quaternion.copy(q2.premultiply(q3.invert()));b.updateMatrixWorld(true)}
function dobra(R,b,k,d1,d2,s){/* roda à volta do próprio osso até a dobra ficar do lado certo */v3.crossVectors(d1,d2);const l=v3.length();if(l<.22)return;v3.multiplyScalar(s/l);v4.copy(R.lat[k]).applyQuaternion(b.getWorldQuaternion(q2));v4.addScaledVector(d1,-v4.dot(d1)).normalize();const c=Math.max(-1,Math.min(1,v4.dot(v3)));v5.crossVectors(v4,v3);const a=Math.acos(c)*Math.sign(v5.dot(d1)||1)*Math.min(1,(l-.22)*3);if(Math.abs(a)<.01)return;q1.setFromAxisAngle(d1,a);roda(b)}
B.pose=(g,R,ox,oz)=>{const u=g.userData,N=u.N,c=Math.cos(g.rotation.y),s=Math.sin(g.rotation.y),by=g.position.y/U;for(let i=0;i<NP;i++){const dx=R.x[i]-ox,dz=R.z[i]-oz;PT[i].set((dx*c-dz*s)*U,(R.y[i]-by)*U,(dx*s+dz*c)*U)}
 for(const [b,q] of R.b)b.quaternion.copy(q);if(R.Bp)N.Bip01.position.copy(R.Bp);
 const mh=v3.addVectors(PT[AE],PT[AD]).multiplyScalar(.5);u.o.quaternion.copy(quadro(PT[AE],PT[AD],PT[PC],mh,q1)).multiply(R.Fo);u.o.position.copy(mh).sub(v4.copy(R.mo).applyQuaternion(u.o.quaternion));g.updateMatrixWorld(true);
 const gq=g.getWorldQuaternion(new T.Quaternion);
 /* tronco: a parte de cima roda em relação às ancas */{const S1=quadro(PT[OE],PT[OD],PT[PC],mh,new T.Quaternion).premultiply(gq);const w=(b,k)=>{const e=N['Bip01_L_UpperArm'].getWorldPosition(new T.Vector3),d=N['Bip01_R_UpperArm'].getWorldPosition(new T.Vector3),m=e.clone().add(d).multiplyScalar(.5),h=N.Bip01_L_Thigh.getWorldPosition(new T.Vector3).add(N.Bip01_R_Thigh.getWorldPosition(v5)).multiplyScalar(.5);const S=quadro(e,d,m,h,new T.Quaternion);q1.copy(S1).multiply(S.invert());if(q1.w<0)q1.set(-q1.x,-q1.y,-q1.z,-q1.w);q1.slerp(q2.identity(),1-k);roda(b)};if(N.Bip01_Spine)w(N.Bip01_Spine,.5);if(N.Bip01_Spine1)w(N.Bip01_Spine1,1)}
 const dir=(a,b)=>new T.Vector3().subVectors(PT[b],PT[a]).normalize().applyQuaternion(gq);
 aponta(N.Bip01_Neck,N.Bip01_Head,dir(PC,CB));
 for(const [M,o,e,m,a,j,p] of [['L',OE,CE,ME,AE,JE,PE],['R',OD,CD,MD,AD,JD,PD]]){const ua=N['Bip01_'+M+'_UpperArm'],fa=N['Bip01_'+M+'_Forearm'],h=N['Bip01_'+M+'_Hand'],th=N['Bip01_'+M+'_Thigh'],ca=N['Bip01_'+M+'_Calf'],ft=N['Bip01_'+M+'_Foot'];
  const d1=dir(o,e),d2=dir(e,m);aponta(ua,fa,d1);dobra(R,ua,M+'_UpperArm',d1,d2,-1);aponta(fa,h,d2);const d3=dir(a,j),d4=dir(j,p);aponta(th,ca,d3);dobra(R,th,M+'_Thigh',d3,d4,1);aponta(ca,ft,d4)}
 u.dn=1;u.o.updateMatrixWorld(true)};
/* fim: guarda a última pose para se levantar a partir dela */
B.solta=(g,R)=>{const u=g.userData;const h=v1.subVectors(PT[CB],v2.addVectors(PT[AE],PT[AD]).multiplyScalar(.5)),f=Math.atan2(h.x,h.z);quadro(PT[OE],PT[OD],PT[PC],v2,q1);const ba=Z.y<0;u.qd={f,tb:0,w:0,ro:ba?f:f+Math.PI,rt:null,ar:0,a:new Float32Array(14),v:new Float32Array(14),m:Array.from({length:14},()=>Math.random()*2-1),e0:1,ba,sai:0};u.dn=1;u.rdS={t:0,q:R.b.map(([b])=>[b,b.quaternion.clone()]),p:u.o.position.clone(),o:u.o.quaternion.clone(),B:u.N.Bip01&&u.N.Bip01.position.clone()}};
B.mistura=(g,dt)=>{const u=g.userData,S=u.rdS;S.t+=dt;const k=Math.min(1,S.t/.55),w=1-k*k*(3-2*k);if(w<=0){u.rdS=null;return}for(const [b,q] of S.q)b.quaternion.slerp(q,w);u.o.quaternion.slerp(S.o,w);u.o.position.lerp(S.p,w)};
return B}
