/* ================= Gamanço! — azulejos do mapa, feitos noutra linha de execução para o jogo nunca prender ================= */
import {inv,alt,ponte,rioD,ilhaD,terraT,MAR,MONTE,estD,lagoD,velha,casaD,trilhoD,campoEm} from './dobra.js?v=56';
let D=null;const COR=["#ffffff","#ebe5d8","#ddd2bd","#c2dea9","#93c5e4","#aad290","#dbd6cb","#d8c49d","#f3e3b0","#e9e9e9","#c8baa2"].map(q=>[1,3,5].map(i=>parseInt(q.slice(i,i+2),16))),AUT=[250,205,110],DIA=[255,232,160],BOR=[178,168,150],BLO=[200,187,162],DES=[226,190,140],TRI=[196,164,120],CAS=[217,143,108],CAM={trigo:[232,212,132],milho:[190,206,116],vinha:[168,192,112],lavra:[186,150,112]},S=Math.sin,ram=(a,b,x)=>{x=(x-a)/(b-a);return x<=0?0:x>=1?1:x*x*(3-2*x)};
const mata=(x,z)=>{const n=.5+.28*S(.083*x+1.7+S(z*.05))+.26*S(.097*z-.031*x+.6)+.14*S(.23*x+.19*z);const m=Math.hypot(x-MONTE.x,z-MONTE.z)/MONTE.r;return n+ram(1.25,.8,m)*.30-ram(.42,.2,m)*.8+ram(-60,-90,z)*.12-ram(-10,0,z)*ram(200,190,x)*.4};
const TQ=new Map,fora=(x,y)=>{if(x<MAR.x0||x>MAR.x1||y>MAR.y1||y<MAR.y0)return 2;const k=(y+400)*2048+x+600;let t=TQ.get(k);if(t===undefined){if(TQ.size>250000)TQ.clear();t=terraT(x+.5,y+.5);TQ.set(k,t)}return t},tget=(x,y)=>x<0||y<0||x>=D.MW||y>=D.MH?fora(x,y):D.TL[y*D.MW+x];
const relevo=(x,y)=>{const R=D.rel;if(!R)return 0;const i=Math.round((x-R.x0)*2),j=Math.round((y-R.y0)*2);return i<0||j<0||i>=R.n||j>=R.m?0:R.h[j*R.n+i]};
const dd=(x,y)=>{const q=D.dia;if(!q)return 99;const t=Math.max(0,Math.min(q.len,(x-q.A[0])*q.ux+(y-q.A[1])*q.uy));return Math.hypot(x-q.A[0]-q.ux*t,y-q.A[1]-q.uy*t)};
function az(r,i,j){const {MW,MH,SEA,SERRA}=D,U=256/r,E=Math.min(4,U/8),n=Math.round(U/E),m=n+1,GX=new Float32Array(m*m),GZ=new Float32Array(m*m),GS=new Float32Array(m*m),x0=i*U,z0=j*U,ew=1.05/r,d=new Uint8ClampedArray(262144);
 for(let b=0;b<m;b++)for(let a=0;a<m;a++){const k=b*m+a,p=inv(x0+a*E,z0+b*E);GX[k]=p[0];GZ[k]=p[1]}
 const alto=(x,y)=>{if(x<1||y<1||x>=MW-1||y>=MH-1)return 0;let h=alt(x,y)*4;if(x>192&&y<SERRA+2){const v=relevo(x,y);if(v>0)h+=v*4}return h};
 for(let k=0;k<m*m;k++){const x=GX[k],y=GZ[k];GS[k]=x<3||y<3||x>=MW-3||y>=MH-3?1:1+Math.max(-.18,Math.min(.10,-(alto(x-1,y-1)-alto(x+1,y+1))*.05))}
 const px=n/256;let F=0,G=0,q=0;const B=A=>(A[q]*(1-F)+A[q+1]*F)*(1-G)+(A[q+m]*(1-F)+A[q+m+1]*F)*G;
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){const u=(x+.5)*px,v=(y+.5)*px,a=Math.min(n-1,u|0),b=Math.min(n-1,v|0);F=u-a;G=v-b;q=b*m+a;const X=B(GX),Z=B(GZ),tx=Math.floor(X),ty=Math.floor(Z);let t,c=null;const rio=X>70&&X<160&&Z>-60&&Z<SEA?rioD(X,Z):9;
  if(rio<0)t=Z>=0&&ponte(Z)>=0?tget(tx,ty):4;else if(tx<0||ty<0||tx>=MW||ty>=MH){const e=ilhaD(X,Z),es=estD(X,Z);if(es<0){t=0;c=es>-1.3/r?BOR:COR[0]}else if(e>1.2)t=4;else if(X>300&&Z<190&&Z>30){t=e>-1.6?8:3;if(t===3)c=DES}else if(e>-2.6)t=8;else if(lagoD(X,Z)<0&&Z<-60)t=4;else if(velha(X,Z)){t=casaD(X,Z)<0?2:1;if(t===2)c=CAS}else{t=3;const q=trilhoD(X,Z);if(q<0)c=TRI;else if(q<1.3/r)c=BOR;else{const f=campoEm(X,Z);if(f)c=CAM[f[5]];else if(mata(X,Z)>.58)c=COR[5]}if(casaD(X,Z)<0){t=2;c=CAS}}}else t=tget(tx,ty);
  if(t===4&&rio>0&&rio<2)t=1;if(!c)c=COR[t]||COR[3];const fx=X-tx,fz=Z-ty;
  if(t===0&&!(tx<0||ty<0||tx>=MW||ty>=MH)){if(fx<ew&&tget(tx-1,ty)!==0||fx>1-ew&&tget(tx+1,ty)!==0||fz<ew&&tget(tx,ty-1)!==0||fz>1-ew&&tget(tx,ty+1)!==0)c=BOR;else if(tx>=186&&tx<193)c=AUT;else if(dd(X,Z)<2.4)c=DIA}
  else if(t===2&&r<8&&(fx<ew&&tget(tx-1,ty)!==2||fx>1-ew&&tget(tx+1,ty)!==2||fz<ew&&tget(tx,ty-1)!==2||fz>1-ew&&tget(tx,ty+1)!==2))c=BLO;
  const s=t===4?1:B(GS),o=(y*256+x)*4;d[o]=c[0]*s;d[o+1]=c[1]*s;d[o+2]=c[2]*s;d[o+3]=255}return d}
onmessage=e=>{const q=e.data;if(q.ini){D=q;return}const d=az(q.r,q.i,q.j);postMessage({k:q.k,b:d.buffer},[d.buffer])};
