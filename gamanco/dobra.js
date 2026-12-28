/* Gamanço! — a forma do mapa. O jogo pensa numa quadrícula direita; aqui dobra-se essa quadrícula em ruas às curvas,
   colinas, uma costa recortada e um rio aos esses. Tudo em quadrados do mapa (1 = 4 m). */
const S=Math.sin,C=Math.cos,ram=(a,b,x)=>{x=(x-a)/(b-a);return x<=0?0:x>=1?1:x*x*(3-2*x)},dram=(a,b,x)=>{const t=(x-a)/(b-a);return t<=0||t>=1?0:6*t*(1-t)/(b-a)};
/* ---------- rio: por onde passa em cada rua horizontal (coluna de quarteirões) ---------- */
export const PIT=14,RCOL=[7,7,8,9,9,9,9,9,9,8,7,7,6,6],PONTES=[1,3,6,8,10,12,13],LARG=4.2;
const RX=j=>RCOL[Math.max(0,Math.min(13,j))]*PIT+9;
export function rioX(z){if(z<=2)return RX(0)+S((z-2)*.12)*(2-z)*.12;if(z>=184)return RX(13);const j=Math.floor((z-2)/PIT),t=(z-2)/PIT-j,a=RX(j),b=RX(j+1),e=ram(.06,.94,t);return a+(b-a)*e+(a===b?S(t*Math.PI)*S(t*Math.PI)*((j%2)?2.2:-2.2):0)}
export const rioL=z=>LARG+ram(186,200,z)*6;
/* distância (aproximada) à margem: negativa dentro de água */
export function rioD(x,z){if(z<-60)return 99;const c=rioX(z),d=Math.abs(x-c);const k=(rioX(z+.5)-rioX(z-.5))*Math.max(0,1-d/30),r=d/Math.sqrt(1+k*k);return r-rioL(z)}
export const ponte=z=>{for(const j of PONTES)if(z>=j*PIT&&z<j*PIT+4)return j;return -1};
/* ---------- dobra ---------- */
const ON=[[0,4.9,.064,.0571,4.5489],[1,4.4,.0645,.0556,1.5049],[0,1.6,-.036,.052,2.1],[1,1.6,.050,-.036,2.45]],A1=-.0002,A2=.0008,B1=-.000002,B2=-.0000035;
const o={X:0,Z:0,a:1,b:0,c:0,d:1,s:1,t:0,H:0,hx:0,hz:0};
export function F(x0,z0,q=o){/* fora destes limites o terreno segue a direito */const x=x0<-24?-24:x0>240?240:x0,z=z0<-24?-24:z0>214?214:z0;let X=x0,Z=z0,a=0,b=0,c=0,d=0;
 /* ondas em diagonal: as ruas vão ondulando sem os cruzamentos se deformarem muito */
 for(const [w,k,kx,kz,f] of ON){const u=kx*x+kz*z+f,q1=k*S(u),q2=k*C(u);if(w){Z+=q1;c+=kx*q2;d+=kz*q2}else{X+=q1;a+=kx*q2;b+=kz*q2}}
 /* curva larga: a cidade abre em leque (mantém os ângulos) */
 {const p=x-93,r=z-96,x2=p*p-r*r,z2=2*p*r,x3=x2*p-z2*r,z3=x2*r+z2*p;X+=A1*x2-A2*z2+B1*x3-B2*z3;Z+=A1*z2+A2*x2+B1*z3+B2*x3;const g=2*(A1*p-A2*r)+3*(B1*x2-B2*z2),h=2*(A1*r+A2*p)+3*(B1*z2+B2*x2);a+=g;d+=g;c+=h;b-=h}
 /* costa: praia com enseadas e cais em arco */
 if(x>196){const r=ram(196,232,x),w=5*S(.056*z+1.2);X+=w*r;a+=w*dram(196,232,x);b+=5*.056*C(.056*z+1.2)*r}
 if(z>150){const r=ram(150,196,z),w=5*S(.05*x+.5);Z+=w*r;d+=w*dram(150,196,z);c+=5*.05*C(.05*x+.5)*r}
 if(x!==x0)a=c=0;if(z!==z0)b=d=0;a+=1;d+=1;
 q.X=X;q.Z=Z;q.a=a;q.b=b;q.c=c;q.d=d;q.s=Math.sqrt(Math.max(.2,a*d-b*c));q.t=Math.atan2(c-b,a+d);return q}
/* ---------- colinas (em quadrados) ---------- */
const LAGO=[12,96.5];
function H0(x,z){let h=1.15*(1+S(.052*x+.6)*S(.048*z+1.9))+.55*(1+S(.031*x-.026*z+2.4));
 const cid=ram(188,150,x)*ram(180,140,z);/* baixa para a autoestrada, a praia e o cais */
 const dr=Math.max(0,rioD(x,z));h*=cid*ram(2.5,40,dr);
 if(x<-3)h+=ram(-3,-46,x)*5*(1+.5*S(z*.09));if(z<-3&&x<186)h+=ram(-3,-46,z)*5*(1+.5*S(x*.08))*ram(3,20,dr);return h}
let HL=null;
export function H(x,z){if(HL==null)HL=H0(...LAGO);const d=Math.hypot(x-LAGO[0],z-LAGO[1]),h=H0(x,z);return d<20?h+(HL-h)*ram(20,7,d):h}
/* ---------- mar alto: ilhas fora da quadrícula (têm de ficar para lá de x=282 ou z=258, onde o terreno já segue a direito) ---------- */
export const ILHAS=[{x:300,y:38,r:14,n:'Ilha das Gaivotas',p:0},{x:64,y:284,r:17,n:'Ilha do Baú',p:1.7},{x:176,y:322,r:13,n:'Ilhéu do Náufrago',p:3.1},{x:330,y:268,r:22,n:'Ilha Grande',p:4.4},{x:-58,y:312,r:13,n:'Ilhéu do Silêncio',p:5.3},{x:372,y:112,r:64,n:'Terra Quente',p:2.2,des:1}],MAR={x0:-140,x1:490,y0:-50,y1:430};
const ilD=(i,x,z)=>{const dx=x-i.x,dz=z-i.y,a=Math.atan2(dz,dx);return Math.hypot(dx,dz)-i.r*(1+(i.des?.6:1)*(.11*S(2*a+i.p)+.08*S(3*a+i.p*2.3)+.045*S(5*a-i.p)))};
let ilK=null;/* distância à margem da ilha mais próxima: negativa em terra */
export function ilhaD(x,z){let b=99;ilK=null;for(const i of ILHAS)if(Math.abs(x-i.x)<i.r*1.12+14&&Math.abs(z-i.y)<i.r*1.12+14){const d=ilD(i,x,z);if(d<b){b=d;ilK=i}}return b}
export const ilha=(x,z)=>{ilhaD(x,z);return ilK};
/* ---------- Terra Quente: estrada sobre o mar, estradas do deserto, pista de aviação e casas ---------- */
const VOLTA=[[340,143],[332,128],[334,108],[343,88],[362,74],[386,72],[406,84],[414,104],[410,126],[396,142],[374,150],[352,149],[340,143]];
export const ESTR=[{w:2,p:[[226,184],[286,184],[299,181],[311,172],[322,160],[332,150],[340,143]]},{w:1.8,p:VOLTA},{w:1.5,p:[[334,112],[350,112],[356,112]]},{w:1.4,p:[[362,74],[366,88],[364,100]]}],PISTA=[356,103,404,110],CASAST=[[345,96,4,3],[350,92,4,3],[356,88,3,3],[370,80,4,3],[376,79,3,3],[383,79,4,3],[371,87,4,3],[358,96,8,5]];
export function estD(x,z){if(x<224||x>420)return 99;let b=99;for(const e of ESTR)for(let i=1;i<e.p.length;i++){const[a,c]=e.p[i-1],[f,g]=e.p[i],u=f-a,v=g-c,t=Math.max(0,Math.min(1,((x-a)*u+(z-c)*v)/(u*u+v*v))),d=Math.hypot(x-a-u*t,z-c-v*t)-e.w;if(d<b)b=d}return b}
const retD=(x,z,a,b,c,d)=>{const u=Math.max(a-x,x-c),v=Math.max(b-z,z-d);return u>0&&v>0?Math.hypot(u,v):Math.max(u,v)};
export const pistaD=(x,z)=>retD(x,z,...PISTA),casaD=(x,z)=>{let b=99;for(const c of CASAST)b=Math.min(b,retD(x,z,c[0],c[1],c[0]+c[2],c[1]+c[3]));return b};
/* tipo de chão fora da quadrícula: 0 estrada, 2 casa, 4 mar, 6 pista, 8 areia, 12 terra batida */
export function terraT(x,z){if(estD(x,z)<0)return 0;const d=ilhaD(x,z);if(d>1.2)return 4;if(ilK.des){if(pistaD(x,z)<0)return 6;if(casaD(x,z)<0)return 2;if(d<-7)return 12}return 8}
/* perfil da praia, em metros: do fundo do mar até à areia seca */
export function ilhaY(d){const P=[[-2,.14],[0,.06],[.62,.03],[1.25,-.12],[2.15,-.4],[4.5,-1.1]];if(d<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(d<=P[i][0]){const[a,p]=P[i-1],[b,q]=P[i];return p+(q-p)*(d-a)/(b-a)}return -1.1}
const ilhaA0=(x,z)=>{const d=ilhaD(x,z);if(d>-2.5)return 0;const i=ilK;if(i.des){const m=ram(1,9,estD(x,z))*ram(1,10,pistaD(x,z))*ram(1,8,casaD(x,z)),b=ram(3,16,-d-2.5);return .8*ram(0,18,-d-2.5)+m*b*(1.5*Math.pow(.5+.5*S(x*.19+1.5*S(z*.11))*S(z*.16+.7),1.6)+3.6*Math.pow(Math.max(0,S(x*.071+2.1)*S(z*.083+.4)),4))}return i.r*.055*ram(0,i.r*.62,-d-2.5)*(1+.18*S(x*.35+i.p)*S(z*.31))};
/* tabela (de meio em meio quadrado) para não repetir as contas */const IA=new Map;const ilhaN=(i,j)=>{const k=i*4096+j;let v=IA.get(k);if(v===undefined){v=ilhaA0(i/2,j/2);if(IA.size>60000)IA.clear();IA.set(k,v)}return v};
const ilhaA=(x,z)=>{if(!(x>280||z>256))return 0;const u=x*2,v=(z+200)*2,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j;const n=(a,b)=>ilhaN(a,b-400);return(n(i,j)*(1-f)+n(i+1,j)*f)*(1-g)+(n(i,j+1)*(1-f)+n(i+1,j+1)*f)*g};
/* tabela com a altura, de 2 em 2 quadrados e bem alisada */
const GX=-54,GZ=-54,GN=168,GM=156;let HG=null;const faz=()=>{let A=new Float32Array(GN*GM);for(let j=0;j<GM;j++)for(let i=0;i<GN;i++)A[j*GN+i]=H(GX+i*2,GZ+j*2);for(let p=0;p<6;p++){const B=new Float32Array(GN*GM),dx=p%2?GN:1;for(let j=0;j<GM;j++)for(let i=0;i<GN;i++){const n=j*GN+i;let s=0,k=0;for(let r=-2;r<=2;r++){const u=p%2?j+r:i+r;if(u<0||u>=(p%2?GM:GN))continue;s+=A[n+r*dx];k++}B[n]=s/k}A=B}HG=A};
const cu=(a,b,c,d,t)=>{const t2=t*t,t3=t2*t;return(a*(1-3*t+3*t2-t3)+b*(4-6*t2+3*t3)+c*(1+3*t+3*t2-3*t3)+d*t3)/6},cd=(a,b,c,d,t)=>(a*(-1+2*t-t*t)+b*(-4*t+3*t*t)+c*(1+2*t-3*t*t)+d*t*t)/2;
const L4=[0,0,0,0],D4=[0,0,0,0];export function alt(x,z,q){if(!HG)faz();const u=(x-GX)/2,v=(z-GZ)/2,i=Math.floor(u),j=Math.floor(v);if(i<1||j<1||i>=GN-2||j>=GM-2){const h=ilhaA(x,z);if(q){q.H=h;if(h){q.hx=(ilhaA(x+.2,z)-ilhaA(x-.2,z))*2.5;q.hz=(ilhaA(x,z+.2)-ilhaA(x,z-.2))*2.5}else q.hx=q.hz=0}return h}const f=u-i,g=v-j;for(let k=0;k<4;k++){const n=(j+k-1)*GN+i;L4[k]=cu(HG[n-1],HG[n],HG[n+1],HG[n+2],f);if(q)D4[k]=cd(HG[n-1],HG[n],HG[n+1],HG[n+2],f)}const h=cu(...L4,g);if(q){q.H=h;q.hx=cu(...D4,g)/2;q.hz=cd(...L4,g)/2}return h}
/* de volta: de um ponto do mapa dobrado para a quadrícula */
const tq={...o};export function inv(X,Z){let x=X,z=Z;for(let i=0;i<9;i++){F(x,z,tq);x+=(X-tq.X)*.8;z+=(Z-tq.Z)*.8}return[x,z]}
/* direção: para onde aponta um ângulo depois da dobra */
export function rumo(x,z,a){F(x,z,tq);const c=C(a),s=S(a);return Math.atan2(tq.c*c+tq.d*s,tq.a*c+tq.b*s)}
/* nível da água do rio, em metros: vai subindo até ao do mar */
export const rioY=z=>-1.6+1.25*ram(140,186,z);
/* rotundas (centro, em quadrados) */
export const ROT=[{x:58,y:128},{x:30,y:128,ob:1},{x:170,y:114,ob:1}];
export const rotD=(x,z)=>{let b=99;for(const r of ROT)b=Math.min(b,Math.hypot(x-r.x,z-r.y));return b};
/* matriz que leva um objeto do mapa direito para o dobrado (escala, rumo, altura e inclinação do chão). k = tamanho de um quadrado nas unidades do objeto */
const mq={...o};export function mat(x,z,k,dx,dz,out,fixo){F(x,z,mq);let hx=0,hz=0,h;if(fixo!=null)h=fixo;else{alt(x,z,mq);h=mq.H;hx=mq.hx;hz=mq.hz}let t=mq.t;if(dx||dz)t=Math.atan2(mq.c*dx+mq.d*dz,mq.a*dx+mq.b*dz)-Math.atan2(dz,dx);const s=mq.s,c=C(t)*s,n=S(t)*s,px=x*k,pz=z*k,e=out.elements;
 e[0]=c;e[1]=hx;e[2]=n;e[3]=0;e[4]=0;e[5]=s;e[6]=0;e[7]=0;e[8]=-n;e[9]=hz;e[10]=c;e[11]=0;e[12]=mq.X*k-c*px+n*pz;e[13]=h*k-hx*px-hz*pz;e[14]=mq.Z*k-n*px-c*pz;e[15]=1;return out}
/* tabela rápida para os vértices: X, Z, escala, cos, sen, altura */
const VX=-54,VZ=-54,VN=640,VM=560;let VT=null;const vno=(i,j)=>{const n=(j*VN+i)*6;if(VT[n]!==VT[n]){const x=VX+i*.5,z=VZ+j*.5;F(x,z,tq);VT[n]=tq.X;VT[n+1]=tq.Z;VT[n+2]=tq.s;VT[n+3]=C(tq.t);VT[n+4]=S(tq.t);VT[n+5]=alt(x,z)}return n};
export function rapido(x,z,q){if(!VT)VT=new Float32Array(VN*VM*6).fill(NaN);let u=(x-VX)*2,v=(z-VZ)*2,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=VN-1||j>=VM-1){F(x,z,tq);q[0]=tq.X;q[1]=tq.Z;q[2]=tq.s;q[3]=C(tq.t);q[4]=S(tq.t);q[5]=alt(x,z);return q}const f=u-i,g=v-j,A=vno(i,j),B=vno(i+1,j),D=vno(i,j+1),E=vno(i+1,j+1),a=(1-f)*(1-g),b=f*(1-g),c=(1-f)*g,d=f*g;for(let k=0;k<6;k++)q[k]=VT[A+k]*a+VT[B+k]*b+VT[D+k]*c+VT[E+k]*d;return q}
