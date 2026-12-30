/* Gamanço! — a forma do mapa. O jogo pensa numa quadrícula direita; aqui dobra-se essa quadrícula em ruas às curvas,
   colinas, uma costa recortada e um rio aos esses. Tudo em quadrados do mapa (1 = 4 m). */
const S=Math.sin,C=Math.cos,ram=(a,b,x)=>{x=(x-a)/(b-a);return x<=0?0:x>=1?1:x*x*(3-2*x)},dram=(a,b,x)=>{const t=(x-a)/(b-a);return t<=0||t>=1?0:6*t*(1-t)/(b-a)};
/* ---------- rio: por onde passa em cada rua horizontal (coluna de quarteirões) ---------- */
export const PIT=14,RCOL=[7,7,8,9,9,9,9,9,9,8,7,7,6,6],PONTES=[1,3,4,6,8,10,11,12,13],LARG=4.2;
const RX=j=>RCOL[Math.max(0,Math.min(13,j))]*PIT+9;
export function rioX(z){if(z<=2)return RX(0)+S((z-2)*.12)*(2-z)*.12;if(z>=184)return RX(13);const j=Math.floor((z-2)/PIT),t=(z-2)/PIT-j,a=RX(j),b=RX(j+1),e=ram(.06,.94,t);return a+(b-a)*e+(a===b?S(t*Math.PI)*S(t*Math.PI)*((j%2)?2.2:-2.2):0)}
export const rioL=z=>LARG+ram(186,200,z)*6;
/* distância (aproximada) à margem: negativa dentro de água */
export function rioD(x,z){if(z<-60)return 99;const c=rioX(z),d=Math.abs(x-c);const k=(rioX(z+.5)-rioX(z-.5))*Math.max(0,1-d/30),r=d/Math.sqrt(1+k*k);return r-rioL(z)}
export const ponte=z=>{for(const j of PONTES)if(z>=j*PIT&&z<j*PIT+4)return j;return -1};
/* ---------- dobra ---------- */
const ON=[[0,4.9,.064,.0571,4.5489],[1,4.4,.0645,.0556,1.5049],[0,1.6,-.036,.052,2.1],[1,1.6,.050,-.036,2.45]],ONF=new Float64Array(ON.flat()),A1=-.0002,A2=.0008,B1=-.000002,B2=-.0000035;
const o={X:0,Z:0,a:1,b:0,c:0,d:1,s:1,t:0,H:0,hx:0,hz:0};
/* limite suave: fora da cidade a dobra vai parando aos poucos (sem quebra nas ruas e nas casas) */
const SA=new Float64Array(1);const lim=(v,a,b,c,d)=>{if(v>=b&&v<=c){SA[0]=1;return v}let u;if(v<b){u=(v-a)/(b-a);if(u<=0){SA[0]=0;return(a+b)/2}SA[0]=u*u*(3-2*u);return(a+b)/2+(b-a)*u*u*u*(1-u/2)}u=(d-v)/(d-c);if(u<=0){SA[0]=0;return(c+d)/2}SA[0]=u*u*(3-2*u);return(c+d)/2-(d-c)*u*u*u*(1-u/2)};
const VRT=[-13,-57,-14,23,151,212,-8,12.5];
export function F(x0,z0,q=o){/* fora destes limites o terreno segue a direito */const x=lim(x0,-46,-2,228,252),sx=SA[0],z=lim(z0,-46,-2,200,228),sz=SA[0];let X=x0,Z=z0,a=0,b=0,c=0,d=0;
 /* ondas em diagonal: as ruas vão ondulando sem os cruzamentos se deformarem muito */
 for(let n=0;n<20;n+=5){const w=ONF[n],k=ONF[n+1],kx=ONF[n+2],kz=ONF[n+3],f=ONF[n+4],u=kx*x+kz*z+f,q1=k*S(u),q2=k*C(u);if(w){Z+=q1;c+=kx*q2;d+=kz*q2}else{X+=q1;a+=kx*q2;b+=kz*q2}}
 /* curva larga: a cidade abre em leque (mantém os ângulos) */
 {const p=x-93,r=z-96,x2=p*p-r*r,z2=2*p*r,x3=x2*p-z2*r,z3=x2*r+z2*p;X+=A1*x2-A2*z2+B1*x3-B2*z3;Z+=A1*z2+A2*x2+B1*z3+B2*x3;const g=2*(A1*p-A2*r)+3*(B1*x2-B2*z2),h=2*(A1*r+A2*p)+3*(B1*z2+B2*x2);a+=g;d+=g;c+=h;b-=h}
 /* costa: praia com enseadas e cais em arco */
 if(x>196){const r=ram(196,232,x),w=5*S(.056*z+1.2);X+=w*r;a+=w*dram(196,232,x);b+=5*.056*C(.056*z+1.2)*r}
 if(z>150){const r=ram(150,196,z),w=5*S(.05*x+.5);Z+=w*r;d+=w*dram(150,196,z);c+=5*.05*C(.05*x+.5)*r}
 a*=sx;c*=sx;b*=sz;d*=sz;a+=1;d+=1;
 /* Cidade Velha: a ilha fica direita, só com umas curvas suaves nas ruas, em vez de herdar a dobra da cidade; a passagem faz-se no meio do rio */
 if(x0<VRT[0]&&z0>VRT[2]&&z0<VRT[5]){const wx=ram(VRT[0],VRT[1],x0),wa=ram(VRT[2],VRT[3],z0),wb=ram(VRT[5],VRT[4],z0),w=wx*wa*wb,wX=dram(VRT[0],VRT[1],x0)*wa*wb,wZ=wx*(dram(VRT[2],VRT[3],z0)*wb+wa*dram(VRT[5],VRT[4],z0)),ex=x0+VRT[6]+2.7*S(.062*z0+1.3)-X,ez=z0+VRT[7]+2.3*S(.06*x0+.7)-Z;a=a*(1-w)+w+ex*wX;b=b*(1-w)+w*.1674*C(.062*z0+1.3)+ex*wZ;c=c*(1-w)+w*.138*C(.06*x0+.7)+ez*wX;d=d*(1-w)+w+ez*wZ;X+=ex*w;Z+=ez*w}
 q.X=X;q.Z=Z;q.a=a;q.b=b;q.c=c;q.d=d;q.s=Math.sqrt(Math.max(.2,a*d-b*c));q.t=Math.atan2(c-b,a+d);return q}
/* ---------- colinas (em quadrados) ---------- */
const LAGO=[12,96.5];
function H0(x,z){let h=1.15*(1+S(.052*x+.6)*S(.048*z+1.9))+.55*(1+S(.031*x-.026*z+2.4));
 const cid=ram(188,150,x)*ram(180,140,z);/* baixa para a autoestrada, a praia e o cais */
 const dr=Math.max(0,rioD(x,z));h*=cid*ram(2.5,40,dr);
 return h}
/* relevo das terras novas, somado ao da cidade depois de alisado */
function campoH(x,z){if(x>=0&&x<226&&z>=8)return 0;const d=-terraD(x,z);if(d<=0)return 0;if(x<-50){const u=(x+113)/25,v=(z-84)/30;return(7.6*Math.exp(-u*u-v*v)+1.6*ram(-128,-146,x))*ram(1,11,d)}const n=ram(4,-30,z),dr=z>-60?Math.max(0,rioD(x,z)):99,dl=lagoD(x,z);
 let h=n*(1.5+1.5*S(.058*x+.6)*S(.049*z+1.2)+.8*S(.103*x-.061*z+2.1)+.35*S(.21*x+.17*z));h+=n*1.5*ram(-44,-86,z);/* sobe para o interior */
 const am=Math.atan2(z-MONTE.z,x-MONTE.x),m=Math.hypot(x-MONTE.x,z-MONTE.z)/MONTE.r/monR(am);if(m<1.25){const a=am,t=Math.max(0,1-m),e=MONTE.h*(.18*t+.82*Math.pow(t,1.28));h=h*ram(.55,1.1,m)+e*(1+.12*S(5*a+m*4)*4*t*(1-t)+.05*S(11*a-m*9)*4*t*(1-t));const rr=Math.hypot(x-MONTE.x,z-MONTE.z);if(rr<12)h+=(MONTE.h*.93-h)*ram(12,6.6,rr)}
 if(x>226)h+=1.1*ram(226,240,x)*(1+S(.09*z+x*.05))*ram(70,40,z);
 if(x>104&&x<156&&z>-44&&z<2){const u=(x-130)/11,v=(z+18)/7.5;h+=6.4*Math.exp(-u*u*u*u-v*v)*ram(1,-5,z)}
 h*=ram(0,15,d)*ram(2,18,dr);if(dl<16){const v=ram(16,2,dl)*ram(-59.5,-65,z);h+=(NLAGO-h)*v}return h}
let HL=null;
export function H(x,z){if(HL==null)HL=H0(...LAGO);const d=Math.hypot(x-LAGO[0],z-LAGO[1]),h=H0(x,z);return d<20?h+(HL-h)*ram(20,7,d):h}
/* ---------- mar alto: ilhas fora da quadrícula (têm de ficar para lá de x=282 ou z=258, onde o terreno já segue a direito) ---------- */
export const ILHAS=[{x:324,y:-14,r:14,n:'Ilha das Gaivotas',p:0},{x:64,y:284,r:17,n:'Ilha do Baú',p:1.7},{x:176,y:322,r:13,n:'Ilhéu do Náufrago',p:3.1},{x:330,y:268,r:22,n:'Ilha Grande',p:4.4},{x:-58,y:312,r:13,n:'Ilhéu do Silêncio',p:5.3},{x:374,y:113,r:81,n:'Terra Quente',p:2.2,des:1}],MAR={x0:-240,x1:490,y0:-220,y1:430};

/* ================= terras novas (fora da quadrícula): campo e serra a norte, costa a oeste =================
   Tudo em quadrados do mapa. Os contornos, as estradas e o relevo estão aqui; o desenho está em campo.js */
const MONTE={x:236,z:-46,r:47,h:21,cume:5};
/* o monte não é redondo: lóbulos e cristas */const monR=a=>1+.13*C(2*a-.7)+.07*C(3*a+1.1);
/* suaviza uma linha de pontos (Catmull-Rom) */
const curva=(P,e=2.4)=>{const o=[P[0]];for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],c=P[i+1],d=P[i+2]||c,n=Math.max(1,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/e));for(let k=1;k<=n;k++){const t=k/n,t2=t*t,t3=t2*t;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3)))}}return o};
const subida=curva([[165,44],[143,40.5],[120,38],[98,35.5],[76,34],[54,33.5],[32,32.5],[10,31.5],[-14,31],[-36,30],[-52,28.6],[-62,26],[-60,23],[-46,21.6],[-24,20.8],[0,20],[24,19.4],[48,18.8],[72,18.4],[96,18],[120,17.4],[144,16.6],[166,15.8],[186,14.4],[196,12],[188,9.8],[166,9.2],[138,8.8],[108,8.2],[76,7],[40,5.4],[10,3.4]].map(([g,q])=>{const a=g*Math.PI/180;return[MONTE.x+C(a)*q*monR(a),MONTE.z+S(a)*q*monR(a)]}));
/* w = meia largura; terra:1 = caminho de terra batida */
export const VIAS=[
 {n:'Estrada Nacional',w:1.75,p:curva([[30,.6],[30,-9],[26,-22],[15,-38],[20,-55],[40,-64],[62,-62],[84,-66],[112,-66],[132,-64],[148,-57],[166,-60],[183,-52],[190,-37],[189.5,-18],[189.5,.6]])},
 {n:'Estrada da Ribeira',w:1.6,p:curva([[86,.6],[84,-14],[74,-30],[63,-45],[62,-62]])},
 {n:'Estrada do Vale',w:1.6,p:curva([[142,.6],[144,-15],[136,-34],[148,-57]])},
 {n:'Subida do Monte Bravo',w:1.6,p:[[190,-37],...subida]},
 {n:'Caminho do Moinho',w:.95,terra:1,p:curva([[26,-22],[8,-27],[-12,-34],[-23,-54],[-12,-74],[14,-83],[40,-80],[40,-64]])},
 {n:'Caminho da Azenha',w:.9,terra:1,p:curva([[74,-30],[90,-22],[97,-38],[92,-54],[84,-66]])},
 {n:'Caminho das Vinhas',w:.9,terra:1,p:curva([[136,-34],[122,-24],[119,-42],[124,-54],[132,-64]])},
 {n:'Caminho da Casa',w:.62,terra:1,p:[[24.5,-63],[24.5,-61.9],[24.6,-60.6],[24.9,-59]]},
 {n:'Trilho da Serra',w:.95,terra:1,p:curva([[166,-60],[170,-80],[192,-93],[216,-97],[240,-93],[254,-82],[256,-66]])},
 /* bocas do túnel do Monte Bravo (alt = altura da estrada, em quadrados) e estrada da costa, do lado de lá */
 {n:'Acesso ao túnel',w:1.6,alt:[2.1,2.2],p:curva([[187.4,-44.4],[194,-43.4],[201.5,-42.6]])},
 {n:'Estrada da Costa',w:1.6,alt:[1.35,null],p:curva([[278.5,-45],[281,-40],[281.8,-30],[277,-18],[267,-9],[252,-4],[234,-6],[216,-7],[203,-10],[190,-12.5]])}];
/* casas soltas e aldeias: [x,y,largura,fundura,tipo,rumo]  tipo: casa, igreja, celeiro, tasca, moinho, silo, bomba, motel */
export const CARRIL={w:1.15,n:'Elétrico',ele:1,anel:1,p:[]};{const X0=-106,X1=-70,Z0=64,Z1=108,r=1.6,q=[[X1,Z1,0],[X0,Z1,1],[X0,Z0,2],[X1,Z0,3]];/* volta: cantos redondos */const P=CARRIL.p;P.push([X1,86]);for(const [x,z,k] of q){const a0=k*Math.PI/2,cx=x+(x<-90?r:-r),cz=z+(z>86?-r:r);for(let i=0;i<=5;i++){const a=a0+i/5*Math.PI/2;P.push([cx+C(a)*r,cz+S(a)*r])}}P.push([X1,86])}
/* o terreno da casa do jogador, na Aldeia de Cima: casa, quintal plano e entrada para o carro */
export const MINHA=[19.4,-71.4,7.4,8.8];
export const CASAS=[[34,-70,3,3,'casa',0],[36,-74.4,3,3,'casa',0],[43,-70.2,3,3,'casa',0],[52,-69.4,3,3,'casa',0],[56.5,-68.6,3,3,'casa',0],[33,-60,3,3,'casa',2],[43.5,-59.6,3,3,'casa',2],[53.5,-58.4,3,3,'casa',2],[47,-73.5,3,5,'igreja',0],[48,-59,4,3,'tasca',2],
 [154,-65.6,3,3,'casa',0],[158.5,-66.4,3,3,'casa',0],[172,-64.4,3,3,'casa',0],[156,-55,3,3,'casa',2],[161,-54.6,3,3,'casa',2],[171,-54,3,3,'casa',2],[166,-51,3,3,'casa',2],[177.5,-62.4,3,3,'casa',0],
 [48,-32,6,4,'celeiro',1],[45,-26,3,3,'casa',1],[43.4,-32,1.6,1.6,'silo',0],[43.4,-30,1.6,1.6,'silo',0],[152,-36,6,4,'celeiro',3],[159,-36,3,3,'casa',2],[160,-31.6,1.6,1.6,'silo',0],
 [-17.5,-46,2,2,'moinho',0],[-17,-63,2,2,'moinho',0],[2.5,-78.5,2,2,'moinho',0],[100.2,-30,4,3,'azenha',3],[18,-14,5,4,'motel',1],[194,-26,5,3,'bomba',3],[21,-68,3,2,'minha',0]];
/* parques de estacionamento em asfalto: x0,y0,x1,y1 */
export const LOTES=[[23,-16,29,-8],[188,-29,194,-20]],loteEm=(x,z)=>LOTES.some(l=>x>=l[0]&&x<l[2]&&z>=l[1]&&z<l[3]);
/* terrenos cultivados: [centro x, centro y, largura, fundura, ângulo, tipo] */
export const CAMPOS=[[2,-14,16,14,.05,'trigo'],[43,-12,14,13,-.05,'milho'],[60,-14,14,15,.05,'vinha'],[55,-42,11,10,.15,'lavra'],[4,-46,17,14,.12,'vinha'],[3,-64,18,11,-.1,'trigo'],[28,-40,12,13,-.25,'lavra'],[104,-12,1,1,0,'lavra'],[160,-14,16,15,-.04,'milho'],[163,-42,14,9,.05,'lavra'],[132,-46,9,10,.1,'vinha'],[176,-34,11,14,.1,'trigo'],[178,-12,10,14,0,'vinha'],[70,-80,24,9,.05,'trigo'],[148,-80,18,11,-.05,'lavra']].filter(c=>c[2]>2);
export const campoEm=(x,z)=>{for(const c of CAMPOS){const u=x-c[0],v=z-c[1],a=C(c[4]),b=S(c[4]),p=u*a+v*b,q=-u*b+v*a;if(Math.abs(p)<c[2]/2&&Math.abs(q)<c[3]/2)return c}return null};
/* contornos (sentido qualquer) */
const POLIS=[{n:'Campos do Norte',v:[[-8,190],[-11,164],[-8,140],[-12,116],[-9,92],[-13,66],[-9,40],[-12,18],[-18,0],[-32,-14],[-39,-40],[-31,-68],[-9,-89],[24,-99],[60,-96],[92,-105],[126,-99],[160,-107],[198,-113],[234,-109],[264,-93],[282,-64],[286,-32],[278,-2],[264,24],[252,46],[243,60],[232,68],[216,66],[202,64],[202,190]]},{n:'Cidade Velha',v:[[-60,28],[-57,50],[-58,74],[-57,98],[-59,122],[-62,140],[-84,149],[-112,151],[-138,147],[-152,132],[-156,108],[-154,84],[-157,60],[-150,38],[-130,27],[-104,23],[-80,24]]}];
/* ---------- Cidade Velha: ruas (centros), quarteirões, casario e ponte ---------- */
export const VEL={x0:-142,x1:-60,z0:39,z1:133},VRX=[-70,-88,-106,-124,-140],VRZ=[42,64,86,108,130],velha=(x,z)=>x>=VEL.x0&&x<VEL.x1&&z>=VEL.z0&&z<VEL.z1;
/* edifícios especiais: [x,y,largura,fundura,tipo,rumo,altura] */
export const VESP=[[-119,68,8,12,'se',0,17],[-98.5,95.5,3,3,'torre',0,44],[-84,91,10,12,'mercado',1,9]],VPRA=[[-122,66,-108,84],[-104,88,-90,106],[-86,88,-72,106],[-138,66,-126,84]];
/* filas de casas à volta dos outros quarteirões: [x,y,largura,fundura,rumo] */
export const VFIL=[];for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x0=VRX[i+1]+2,x1=VRX[i]-2,z0=VRZ[j]+2,z1=VRZ[j+1]-2;if(VPRA.some(p=>p[0]===x0&&p[1]===z0))continue;const w=x1-x0,h=z1-z0,D=3;VFIL.push([x0,z0,w,D,2],[x0,z1-D,w,D,0],[x0,z0+D,D,h-2*D,3],[x1-D,z0+D,D,h-2*D,1])}
let VOC=null;const velO=(x,z)=>{if(!VOC){VOC=new Uint8Array(100*100);for(const c of [...VFIL,...VESP])for(let v=Math.floor(c[1]);v<c[1]+c[3];v++)for(let u=Math.floor(c[0]);u<c[0]+c[2];u++)if(u+.5>c[0]&&u+.5<c[0]+c[2]&&v+.5>c[1]&&v+.5<c[1]+c[3])VOC[(v-38)*100+u+145]=1}const i=Math.floor(x)+145,j=Math.floor(z)-38;return i>=0&&j>=0&&i<100&&j<100&&VOC[j*100+i]};
/* ponte pênsil: o tabuleiro sobe a meio da baía */
export const PTE={z:86,w:1.9,x0:-8,x1:-60,t:[-23,-45]},pteH=(x,z)=>x>PTE.x0||x<PTE.x1||Math.abs(z-PTE.z)>PTE.w+.62?0:2.7*ram(-8,-24,x)*ram(-60,-44,x);
const TX0=-200,TZ0=-190,TNX=251,TNZ=196;let TS_=null;const fazT=()=>{TS_=new Float32Array(TNX*TNZ);const E=[];for(const q of POLIS)for(let i=0;i<q.v.length;i++){const a=q.v[i],b=q.v[(i+1)%q.v.length];E.push([a[0],a[1],b[0],b[1],q])}for(let j=0;j<TNZ;j++)for(let i=0;i<TNX;i++){const x=TX0+i*2,z=TZ0+j*2;let b=1e9;for(const e of E){const u=e[2]-e[0],v=e[3]-e[1],t=Math.max(0,Math.min(1,((x-e[0])*u+(z-e[1])*v)/(u*u+v*v))),p=x-e[0]-u*t,q=z-e[1]-v*t,d=p*p+q*q;if(d<b)b=d}let dentro=0;for(const q of POLIS){let k=0;const V=q.v;for(let a=0,c=V.length-1;a<V.length;c=a++)if(V[a][1]>z!==V[c][1]>z&&x<(V[c][0]-V[a][0])*(z-V[a][1])/(V[c][1]-V[a][1])+V[a][0])k^=1;if(k)dentro=1}b=Math.sqrt(b);TS_[j*TNX+i]=dentro?-b:b}};
/* distância à costa das terras novas: negativa em terra */
export function terraD(x,z){const u=(x-TX0)/2,v=(z-TZ0)/2,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=TNX-1||j>=TNZ-1)return 99;if(!TS_)fazT();const n=j*TNX+i,f=u-i,g=v-j,d=(TS_[n]*(1-f)+TS_[n+1]*f)*(1-g)+(TS_[n+TNX]*(1-f)+TS_[n+TNX+1]*f)*g;const r=Math.abs(d)<14?d+1.3*S(x*.21+z*.13)*S(z*.17-x*.09+1):d;if(x<-44&&x>-80){/* cais a direito */const w=ram(47,42,Math.abs(z-86));if(w>0)return r*(1-w)+(x+60)*w}return r}
export const cais=(x,z)=>x>=-67&&x<-60&&Math.abs(z-86)<42;
const TERRA={x:90,y:-40,r:9,p:0,n:'Campos do Norte',terra:1};
/* albufeira e barragem */
export const NLAGO=2.3,lagoD=(x,z)=>{const u=(x-112)/29,v=(z+80)/11.5,q=Math.hypot(u,v)||1e-6,a=Math.atan2(v,u);return Math.max((q-1-.07*S(3*a+1)-.05*S(5*a))*Math.min(29,11.5/Math.max(.4,Math.abs(S(a)))),-z-0>0?z+68.4:9)};
const ilD=(i,x,z)=>{const dx=x-i.x,dz=z-i.y,a=Math.atan2(dz,dx);return Math.hypot(dx,dz)-i.r*(1+(i.des?.6:1)*(.11*S(2*a+i.p)+.08*S(3*a+i.p*2.3)+.045*S(5*a-i.p)))};
let ilK=null;/* distância à margem da ilha mais próxima: negativa em terra */
export function ilhaD(x,z){let b=99;ilK=null;for(const i of ILHAS)if(Math.abs(x-i.x)<i.r*1.12+14&&Math.abs(z-i.y)<i.r*1.12+14){const d=ilD(i,x,z);if(d<b){b=d;ilK=i}}if(x<300&&z<205){const d=terraD(x,z);if(d<b){b=d;ilK=TERRA}}return b}
export const ilha=(x,z)=>{ilhaD(x,z);return ilK};
/* ---------- Terra Quente: estrada sobre o mar, estradas do deserto, pista de aviação e casas ---------- */
const VOLTA=[[340,143],[332,128],[334,108],[343,88],[362,74],[386,72],[406,84],[414,104],[410,126],[396,142],[374,150],[352,149],[340,143]];
export const ESTR=[{w:2,p:[[226,184],[286,184],[299,181],[311,172],[322,160],[332,150],[340,143]]},{w:1.8,p:VOLTA},{w:1.5,p:[[334,112],[350,112],[356,112]]},{w:1.4,p:[[362,74],[366,88],[368.6,94],[368.6,99.4]]},{w:2.7,n:'Avenida da Sorte',ave:1,p:[[325,157.2],[334,164],[345,166.5],[396,166.5],[409,162.5],[416,152],[416.5,138],[411.5,124]]},{w:1.9,n:'Ponte Velha',pte:1,p:[[0,86],[-8,86],[-16,86],[-24,86],[-34,86],[-44,86],[-52,86],[-60,86],[-70,86]]},...VRZ.map((z,i)=>({w:1.15,vel:1,n:'Rua '+['da Ribeira','dos Ourives','da Sé','do Mercado','da Lapa'][i],p:VRX.map(x=>[x,z])})),...VRX.map((x,i)=>({w:1.15,vel:1,n:['Cais da Ribeira','Rua Nova','Rua Direita','Rua do Miradouro','Rua do Poente'][i],p:VRZ.map(z=>[x,z])}))],PISTA=[356,103,404,110],/* avenida dos casinos: [x,y,largura,fundura,tipo,rumo (0 frente a sul, 2 a norte),altura em metros,cor] */CASINOS=[[340,155,10,7.6,'galo',0,60,'#c9973a'],[354,155,12,7.6,'caravela',0,12,'#1f3a5f'],[370,157.6,4,5,'capela',0,8,'#f4f1ea'],[378,154.6,9,8,'roda',0,44,'#8a5aa8'],[341,170.4,12,8,'castelo',2,15,'#b9b4aa'],[357,170.4,12,8,'sol',2,13,'#e9d3ae'],[373,170.4,9,5,'cacto',2,7,'#e2906a'],[385.5,170.4,6,5,'bar',2,5,'#c9d2d6']],SORTE=[336,153,396,180],sorteEm=(x,z)=>x>=SORTE[0]&&x<SORTE[2]&&z>=SORTE[1]&&z<SORTE[3],
/* mesas de rocha vermelha e aerogeradores do deserto */MESAS=[[318,96,3.4,20],[329,74,2.6,15],[421,62,3.8,26],[432,84,2.4,14],[346,55,3,18],[395,56,2.2,12],[408,46,2.8,20],[322,122,2.1,12]],VENTO=[[438,122],[440,132],[437,143],[430,153]],CASAST=[[345,96,4,3],[350,92,4,3],[356,88,3,3],[370,80,4,3],[376,79,3,3],[383,79,4,3],[371,87,4,3],[358,96,8,5]];
const EH=new Map,EHT=new Map;let EHok=0;const fazE=()=>{EHok=1;const mete=(L,M)=>{for(const e of L)for(let i=1;i<e.p.length;i++){const[a,c]=e.p[i-1],[f,g]=e.p[i],R=e.w+7;for(let v=Math.floor((Math.min(c,g)-R)/8);v<=Math.floor((Math.max(c,g)+R)/8);v++)for(let u=Math.floor((Math.min(a,f)-R)/8);u<=Math.floor((Math.max(a,f)+R)/8);u++){const k=u+v*1000;(M.get(k)||M.set(k,[]).get(k)).push([a,c,f-a,g-c,1/((f-a)**2+(g-c)**2||1),e.w,e,i])}}};mete([...ESTR,...VIAS.filter(e=>!e.terra)],EH);mete(VIAS.filter(e=>e.terra),EHT)};
export let EQ=null,EQt=0;const segs=(M,x,z)=>{if(!EHok)fazE();const L=M.get(Math.floor(x/8)+Math.floor(z/8)*1000);let b=99;EQ=null;if(L)for(const e of L){const t=Math.max(0,Math.min(1,((x-e[0])*e[2]+(z-e[1])*e[3])*e[4])),d=Math.hypot(x-e[0]-e[2]*t,z-e[1]-e[3]*t)-e[5];if(d<b){b=d;EQ=e;EQt=t}}return b};
export const estD=(x,z)=>segs(EH,x,z),trilhoD=(x,z)=>segs(EHT,x,z);
const retD=(x,z,a,b,c,d)=>{const u=Math.max(a-x,x-c),v=Math.max(b-z,z-d);return u>0&&v>0?Math.hypot(u,v):Math.max(u,v)};
export const pistaD=(x,z)=>retD(x,z,...PISTA),casaD=(x,z)=>{let b=99;if(x<-56)return velO(x,z)?-1:9;for(const c of x>300?CASAST:CASAS)b=Math.min(b,retD(x,z,c[0],c[1],c[0]+c[2],c[1]+c[3]));if(x>330&&z>148)for(const c of CASINOS)b=Math.min(b,retD(x,z,c[0],c[1],c[0]+c[2],c[1]+c[3]));return b};
/* tipo de chão fora da quadrícula: 0 estrada, 2 casa, 4 mar, 6 pista, 8 areia, 12 terra batida */
export function terraT(x,z){if(estD(x,z)<0)return 0;if(x<-54&&x>=-67&&Math.abs(z-86)<42)return x>=-60?4:casaD(x,z)<0?2:1;const d=ilhaD(x,z);if(d>1.2)return 4;const k=ilK;if(k.des){if(pistaD(x,z)<0)return 6;if(casaD(x,z)<0)return 2;if(sorteEm(x,z))return 6;if(d<-7)return 12}if(k.terra&&d<-2.6){if(x<-56){if(velha(x,z))return casaD(x,z)<0?2:VPRA.some(p=>x>=p[0]&&x<p[2]&&z>=p[1]&&z<p[3])?6:1;return 3}if(z>-60&&z<0&&x>70&&x<160&&rioD(x,z)<0)return 4;if(lagoD(x,z)<0)return 4;if(casaD(x,z)<0)return 2;if(loteEm(x,z))return 6;if(trilhoD(x,z)<0)return 12;if(Math.hypot(x-MONTE.x,z-MONTE.z)<MONTE.cume)return 6;return 3}return 8}
export{MONTE};
/* letras grandes na colina a norte: posição da letra n */
export const LETRAS={rot:0,p:n=>[130+(n-3)*1.74,-11.2]};
/* bairros da cidade, por quarteirão: cada um tem o seu estilo (ver bairros.js) */
export const zonaB=(i,j)=>i<0||j<0||i>12||j>13?'':i>=4&&i<=5&&j>=6&&j<=7?'antigo':j===0||i<=1&&j<=2||i>=9&&j===1?'rico':i>=5&&i<=8&&j<=4||i===4&&j===3?'centro':i>=6&&i<=10&&j>=9?'ind':j>=10&&i<=5?'sul':i>=10?'praia':j===4||j===5?'avenida':'baixa';
export const zonaC=(x,z)=>x<0||z<0||x>=186||z>=186?'':zonaB(Math.floor((x-2)/14)<0?0:Math.min(12,Math.floor((x-2)/14)),Math.floor((z-2)/14)<0?0:Math.min(12,Math.floor((z-2)/14)));
/* perfil da praia, em metros: do fundo do mar até à areia seca */
export function ilhaY(d){const P=[[-2,.14],[0,.06],[.62,.03],[1.25,-.12],[2.15,-.4],[4.5,-1.1]];if(d<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(d<=P[i][0]){const[a,p]=P[i-1],[b,q]=P[i];return p+(q-p)*(d-a)/(b-a)}return -1.1}
const ilhaA0=(x,z)=>{const d=ilhaD(x,z);if(d>-2.5)return 0;const i=ilK;if(i.des){const m=ram(1,9,estD(x,z))*ram(1,10,pistaD(x,z))*ram(1,8,casaD(x,z))*(x>326&&z>143?ram(0,9,Math.max(SORTE[0]-x,x-SORTE[2],SORTE[1]-z,z-SORTE[3])):1),b=ram(3,16,-d-2.5);return .8*ram(0,18,-d-2.5)+m*b*(1.5*Math.pow(.5+.5*S(x*.19+1.5*S(z*.11))*S(z*.16+.7),1.6)+3.6*Math.pow(Math.max(0,S(x*.071+2.1)*S(z*.083+.4)),4))}return i.r*.055*ram(0,i.r*.62,-d-2.5)*(1+.18*S(x*.35+i.p)*S(z*.31))};
/* tabela (de meio em meio quadrado) para não repetir as contas */const IA=new Map;const ilhaN=(i,j)=>{const k=i*4096+j;let v=IA.get(k);if(v===undefined){v=ilhaA0(i/2,j/2);if(IA.size>60000)IA.clear();IA.set(k,v)}return v};
const ilhaA=(x,z)=>{if(!(x>280||z>256))return 0;const u=x*2,v=(z+200)*2,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j;const n=(a,b)=>ilhaN(a,b-400);return(n(i,j)*(1-f)+n(i+1,j)*f)*(1-g)+(n(i,j+1)*(1-f)+n(i+1,j+1)*f)*g};
/* tabela com a altura, de 2 em 2 quadrados e bem alisada */
const GX=-190,GZ=-124,GN=242,GM=192;let HG=null;const faz=()=>{let A=new Float32Array(GN*GM);for(let j=0;j<GM;j++)for(let i=0;i<GN;i++)A[j*GN+i]=H(GX+i*2,GZ+j*2);for(let p=0;p<6;p++){const B=new Float32Array(GN*GM),dx=p%2?GN:1;for(let j=0;j<GM;j++)for(let i=0;i<GN;i++){const n=j*GN+i;let s=0,k=0;for(let r=-2;r<=2;r++){const u=p%2?j+r:i+r;if(u<0||u>=(p%2?GM:GN))continue;s+=A[n+r*dx];k++}B[n]=s/k}A=B}for(let j=0;j<GM;j++)for(let i=0;i<GN;i++){const x=GX+i*2,z=GZ+j*2;A[j*GN+i]=A[j*GN+i]*(x<14||z<14||x>214?ram(0,11,-terraD(x,z)):1)+campoH(x,z)}HG=A;
 /* as estradas talham o terreno: ao longo delas a altura é alisada, e de lado a lado fica direita */const N=new Float32Array(A);const PF=[];for(const e of VIAS){const h=e.p.map((q,i)=>{const a=alt(q[0],q[1]);if(!e.alt)return a;const n=e.p.length-1;if(e.alt[1]!=null)return e.alt[0]+(e.alt[1]-e.alt[0])*i/n;return e.alt[0]+(a-e.alt[0])*ram(0,9,i)}),m=h.slice(),R=e.terra?2:e.p.length>70?3:4;for(let p=0;p<(e.terra?2:4);p++)for(let k=1;k<h.length-1;k++){let s=0,n=0;for(let u=-R;u<=R;u++){const w=Math.max(0,Math.min(h.length-1,k+u));s+=h[w];n++}m[k]=s/n;if(k===h.length-2)for(let u=1;u<h.length-1;u++)h[u]=m[u]}e.h=h;PF.push(e)}
 for(let j=0;j<GM;j++)for(let i=0;i<GN;i++){const x=GX+i*2,z=GZ+j*2;if(x>=0&&x<224&&z>3)continue;let S0=0,W0=0,mx=0;for(const M of [EH,EHT]){segs(M,x,z);const L=M.get(Math.floor(x/8)+Math.floor(z/8)*1000);if(L)for(const e of L){const q=e[6];if(!q.h)continue;const t=Math.max(0,Math.min(1,((x-e[0])*e[2]+(z-e[1])*e[3])*e[4])),d=Math.hypot(x-e[0]-e[2]*t,z-e[1]-e[3]*t)-q.w,w=ram(q.terra?3:4.6,.6,d);if(w<=0)continue;const hh=q.h[e[7]-1]+(q.h[e[7]]-q.h[e[7]-1])*t,ww=w*w*w*(q.terra?.4:1);S0+=hh*ww;W0+=ww;if(w>mx)mx=w}}if(W0>0)N[j*GN+i]=A[j*GN+i]*(1-mx)+S0/W0*mx}
 for(const c0 of CASAS){const c=c0[4]==='minha'?MINHA:c0,x=c[0]+c[2]/2,z=c[1]+c[3]/2,h=alt(x,z),R=Math.max(c[2],c[3])/2;for(let j=Math.floor((z-GZ-R-4)/2);j<=(z-GZ+R+4)/2;j++)for(let i=Math.floor((x-GX-R-4)/2);i<=(x-GX+R+4)/2;i++){if(i<0||j<0||i>=GN||j>=GM)continue;const X=GX+i*2,Z=GZ+j*2,d=Math.max(Math.abs(X-x)-c[2]/2,Math.abs(Z-z)-c[3]/2),w=ram(3.4,.4,d)*ram(-1,3,estD(X,Z)+.4);N[j*GN+i]+=(h-N[j*GN+i])*w}}
 HG=N};
const cu=(a,b,c,d,t)=>{const t2=t*t,t3=t2*t;return(a*(1-3*t+3*t2-t3)+b*(4-6*t2+3*t3)+c*(1+3*t+3*t2-3*t3)+d*t3)/6},cd=(a,b,c,d,t)=>(a*(-1+2*t-t*t)+b*(-4*t+3*t*t)+c*(1+2*t-3*t*t)+d*t*t)/2;
const L4=new Float64Array(4),D4=new Float64Array(4);let semP=0;export function alt(x,z,q){if(!HG)faz();if(x<PTE.x0&&x>PTE.x1&&z>82&&z<90){const h=pteH(x,z);if(h>0&&!semP){semP=1;const b=alt(x,z);semP=0;if(h>b){if(q){q.H=h;q.hx=(pteH(x+.3,z)-pteH(x-.3,z))/.6;q.hz=0}return h}}}const u=(x-GX)/2,v=(z-GZ)/2,i=Math.floor(u),j=Math.floor(v);if(i<1||j<1||i>=GN-2||j>=GM-2||x>288&&z>-30){const h=ilhaA(x,z);if(q){q.H=h;if(h){q.hx=(ilhaA(x+.2,z)-ilhaA(x-.2,z))*2.5;q.hz=(ilhaA(x,z+.2)-ilhaA(x,z-.2))*2.5}else q.hx=q.hz=0}return h}const f=u-i,g=v-j;for(let k=0;k<4;k++){const n=(j+k-1)*GN+i;L4[k]=cu(HG[n-1],HG[n],HG[n+1],HG[n+2],f);if(q)D4[k]=cd(HG[n-1],HG[n],HG[n+1],HG[n+2],f)}const h=cu(L4[0],L4[1],L4[2],L4[3],g);if(q){q.H=h;q.hx=cu(D4[0],D4[1],D4[2],D4[3],g)/2;q.hz=cd(L4[0],L4[1],L4[2],L4[3],g)/2}return h}
/* de volta: de um ponto do mapa dobrado para a quadrícula */
const tq={...o};export function inv(X,Z){let x=X,z=Z;for(let i=0;i<9;i++){F(x,z,tq);const e=X-tq.X,f=Z-tq.Z;if(Math.abs(e)+Math.abs(f)<.002)break;const D=Math.max(.3,tq.a*tq.d-tq.b*tq.c),u=(tq.d*e-tq.b*f)/D,v=(tq.a*f-tq.c*e)/D,l=Math.max(1,Math.hypot(u,v)/14);x+=u/l;z+=v/l}return[x,z]}
/* direção: para onde aponta um ângulo depois da dobra */
export function rumo(x,z,a){F(x,z,tq);const c=C(a),s=S(a);return Math.atan2(tq.c*c+tq.d*s,tq.a*c+tq.b*s)}
/* nível da água do rio, em metros: vai subindo até ao do mar */
export const rioY=z=>-1.6+1.25*ram(140,186,z);
/* rotundas (centro, em quadrados) */
export const ROT=[{x:58,y:128},{x:30,y:128,ob:1},{x:170,y:114,ob:1}];
export const rotD=(x,z)=>{let b=99;for(const r of ROT)b=Math.min(b,Math.hypot(x-r.x,z-r.y));return b};
/* matriz que leva um objeto do mapa direito para o dobrado (escala, rumo, altura e inclinação do chão). k = tamanho de um quadrado nas unidades do objeto */
const mq={...o};/* modo 1: fica sempre direito (pessoas). modo 2: corpo rígido assente na encosta (carros), sem esticar */
export function mat(x,z,k,dx,dz,out,fixo,modo,nv){F(x,z,mq);let hx=0,hz=0,h;if(nv){h=nv.nh;hx=nv.ngx;hz=nv.ngz}else if(fixo!=null)h=fixo;else{alt(x,z,mq);h=mq.H;hx=mq.hx;hz=mq.hz}let t=mq.t;if(dx||dz)t=Math.atan2(mq.c*dx+mq.d*dz,mq.a*dx+mq.b*dz)-Math.atan2(dz,dx);const s=mq.s,c=C(t)*s,n=S(t)*s,px=x*k,pz=z*k,e=out.elements;
 if(modo===1)hx=hz=0;else if(modo===2&&(hx*hx+hz*hz>.0009)){/* declive medido ao comprimento do carro, nos eixos do mapa dobrado */let u=hx,v=hz;if(!nv){const E=.5,a=alt(x+E,z),b=alt(x-E,z),g=alt(x,z+E),f=alt(x,z-E);h=(a+b+g+f)/4;u=(a-b)/(2*E);v=(g-f)/(2*E)}const D=mq.a*mq.d-mq.b*mq.c||1,gx=(u*mq.d-v*mq.c)/D,gz=(v*mq.a-u*mq.b)/D,L=1/Math.sqrt(1+gx*gx+gz*gz),X=-gx*L,Y=L,Z=-gz*L,q=1/(1+Y),r0=1-X*X*q,r2=-X*Z*q,s2=1-Z*Z*q;
  e[0]=r0*c+r2*n;e[1]=-X*c-Z*n;e[2]=r2*c+s2*n;e[3]=0;e[4]=X*s;e[5]=Y*s;e[6]=Z*s;e[7]=0;e[8]=-r0*n+r2*c;e[9]=X*n-Z*c;e[10]=-r2*n+s2*c;e[11]=0;e[12]=mq.X*k-e[0]*px-e[8]*pz;e[13]=h*k-e[1]*px-e[9]*pz;e[14]=mq.Z*k-e[2]*px-e[10]*pz;e[15]=1;return out}
 e[0]=c;e[1]=hx;e[2]=n;e[3]=0;e[4]=0;e[5]=s;e[6]=0;e[7]=0;e[8]=-n;e[9]=hz;e[10]=c;e[11]=0;e[12]=mq.X*k-c*px+n*pz;e[13]=h*k-hx*px-hz*pz;e[14]=mq.Z*k-n*px-c*pz;e[15]=1;return out}
/* tabela rápida para os vértices: X, Z, escala, cos, sen, altura */
const VX=-190,VZ=-124,VN=912,VM=700;let VT=null;const vno=(i,j)=>{const n=(j*VN+i)*6;if(VT[n]!==VT[n]){const x=VX+i*.5,z=VZ+j*.5;F(x,z,tq);VT[n]=tq.X;VT[n+1]=tq.Z;VT[n+2]=tq.s;VT[n+3]=C(tq.t);VT[n+4]=S(tq.t);VT[n+5]=alt(x,z)}return n};
export function rapido(x,z,q){if(!VT)VT=new Float32Array(VN*VM*6).fill(NaN);let u=(x-VX)*2,v=(z-VZ)*2,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=VN-1||j>=VM-1){F(x,z,tq);q[0]=tq.X;q[1]=tq.Z;q[2]=tq.s;q[3]=C(tq.t);q[4]=S(tq.t);q[5]=alt(x,z);return q}const f=u-i,g=v-j,A=vno(i,j),B=vno(i+1,j),D=vno(i,j+1),E=vno(i+1,j+1),a=(1-f)*(1-g),b=f*(1-g),c=(1-f)*g,d=f*g;for(let k=0;k<6;k++)q[k]=VT[A+k]*a+VT[B+k]*b+VT[D+k]*c+VT[E+k]*d;return q}

/* ---------- lugares de estacionamento de cada recinto (metros a contar do canto; a = para onde aponta o carro) ---------- */
export function vagas(l){const V=[],W=l.w*4,H=Math.PI/2,w=2.76,fila=(u0,n,v,a,salta)=>{for(let k=0;k<n;k++){const u=u0+w*(k+.5);if(salta&&salta(u))continue;V.push({u,v,a,w})}},col=(u,v0,n,a)=>{for(let k=0;k<n;k++)V.push({u,v:v0+w*(k+.5),a,w})};
 if(l.k==='est'){fila(3.44,12,3.5,-H);fila(4.8,11,15.7,H);fila(4.8,11,24.3,-H);fila(3.44,12,36.5,H);V[0].d=V[1].d=1}
 else if(l.k==='loja'){const n=Math.floor((W-1.6)/w);fila((W-n*w)/2,n,5.9,-H,u=>Math.abs(u-W/2)<3.6);V[Math.floor(V.length/2)].d=1}
 else if(l.k==='patio'){col(3.4,2.3,5,Math.PI);col(36.6,2.3,5,0);if(l.sp==='esquadra')fila(8.96,8,15.7,H)}
 else if(l.k==='bomb'){fila(2.2,4,3.6,-H);fila(26.8,4,3.6,-H)}
 return V}
/* troços de estacionamento no Cais da Ribeira */
export const CLUG=[[46,56.4],[58.6,62.4],[66,78.2],[90,100.2],[102.6,106.2],[110,122.2]];

/* ================= estradas a outro nível: via rápida elevada, saídas, viaduto e túnel =================
   Cada uma é uma linha com a altura do tabuleiro em cada ponto (em quadrados, contada do chão da cidade ou absoluta no campo).
   Quem lá anda guarda em que estrada está; por baixo (ou por cima, no túnel) o mapa continua a funcionar como sempre. */
const reta=(P,e=2.5)=>{const o=[P[0]];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/e));for(let k=1;k<=n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}return o};
export const VR=2.0,NIV=[
 {n:'Via Rápida',w:1.72,fx:2,p:reta([[1.6,86],[4.2,86],[183.6,86]],2.4),f:(x)=>VR*ram(4.2,22,x)*ram(181.8,164,x)},
 {n:'Saída do Parque',w:1.02,p:curva([[37,86.4],[33.6,86.9],[30.6,88.1],[28.5,90.2],[27.35,93],[27.03,96.5],[27.03,104],[27.03,112.4]],1.6),g:(t,L)=>VR*(1-ram(.16*L,L-1.2,t))},
 {n:'Viaduto da Praia',w:1.15,p:reta([[170.4,128],[172.2,128],[209,128]],2.3),f:x=>1.95*ram(172.2,186.2,x)*ram(208.6,194.4,x)},
 {n:'Túnel do Monte Bravo',w:1.6,tun:1,p:curva([[201.5,-42.6],[216,-41.6],[240,-42.6],[262,-44.4],[278.5,-45]]),a:[2.2,1.35]}];
for(const e of NIV){const q=[0];for(let i=1;i<e.p.length;i++)q.push(q[i-1]+Math.hypot(e.p[i][0]-e.p[i-1][0],e.p[i][1]-e.p[i-1][1]));e.q=q;e.L=q[q.length-1]}
let NHM=null;const fazNiv=()=>{NHM=new Map;for(const e of NIV){e.h=e.p.map((p,i)=>e.a?e.a[0]+(e.a[1]-e.a[0])*e.q[i]/e.L:alt(p[0],p[1])+(e.f?e.f(p[0]):e.g(e.q[i],e.L)));for(let i=1;i<e.p.length;i++){const [a,c]=e.p[i-1],[f,g]=e.p[i],R=e.w+1.5;for(let v=Math.floor((Math.min(c,g)-R)/8);v<=Math.floor((Math.max(c,g)+R)/8);v++)for(let u=Math.floor((Math.min(a,f)-R)/8);u<=Math.floor((Math.max(a,f)+R)/8);u++){const k=u+v*1000;(NHM.get(k)||NHM.set(k,[]).get(k)).push([a,c,f-a,g-c,1/((f-a)**2+(g-c)**2||1),e,i])}}}};
/* a estrada elevada (ou o túnel) que passa em (x,z) à altura mais parecida com h; so = só essa; m = folga para lá da berma */
const NR=[0,1,2].map(()=>({e:null,d:9,h:0,l:0,ux:1,uz:0,s:0}));let nri=0;
export function niv(x,z,h,so,m=0){if(!NHM)fazNiv();const L=NHM.get(Math.floor(x/8)+Math.floor(z/8)*1000);if(!L)return null;let bd=1e9,o=null;const pe=new Map;for(const q of L){const e=q[5];if(so&&e!==so)continue;const t=Math.max(0,Math.min(1,((x-q[0])*q[2]+(z-q[1])*q[3])*q[4])),dx=x-q[0]-q[2]*t,dz=z-q[1]-q[3]*t,d=Math.hypot(dx,dz)-e.w;if(d>m)continue;const i=q[6];/* para lá das pontas não há estrada */if(t===0&&i===1&&dx*q[2]+dz*q[3]<-.02||t===1&&i===e.p.length-1&&dx*q[2]+dz*q[3]>.02)continue;const w=pe.get(e);if(w&&w[0]<=d)continue;pe.set(e,[d,t,i,q,dx,dz])}
 for(const [e,[d,t,i,q,dx,dz]] of pe){const hh=e.h[i-1]+(e.h[i]-e.h[i-1])*t,k=Math.abs(hh-h);if(k<bd){bd=k;const l=1/Math.sqrt(q[4]===0?1:q[4]),n=Math.hypot(q[2],q[3])||1,r=o||(o=NR[nri=(nri+1)%3]);r.e=e;r.d=d;r.h=hh;r.ux=q[2]/n;r.uz=q[3]/n;r.l=-dx*r.uz+dz*r.ux;r.s=e.q[i-1]+t*(e.q[i]-e.q[i-1]);r.g=(e.h[i]-e.h[i-1])/n}}return o}
/* altura da tampa do túnel junto às bocas */export const TUNH=1.75;
