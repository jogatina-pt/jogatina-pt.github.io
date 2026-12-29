/* Entrar e sair do carro: guião de poses em metros do carro. x para fora (lado da porta), z para a frente do carro, y do chão.
   I = perna/mão do lado do carro, O = do lado de fora. Devolve a pose (anca, pés, mãos, tronco), o ângulo do corpo e a abertura da porta. */
const HP=.93,AN=.085,G=Math.PI/180;
const sm=k=>k<=0?0:k>=1?1:k*k*(3-2*k),mix=(a,b,k)=>a+(b-a)*k;
/* valores soltos: entre chaves, acelera e trava */
const tr=(L,t)=>{if(t<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(t<L[i][0]){const a=L[i-1],b=L[i];return mix(a[1],b[1],sm((t-a[0])/(b[0]-a[0])))}return L[L.length-1][1]};
/* caminho contínuo (anca, rotação e tronco): sem parar em cada chave */
const cv=(L,t)=>{const n=L.length;if(t<=L[0][0])return L[0].slice(1);if(t>=L[n-1][0])return L[n-1].slice(1);let i=1;while(t>=L[i][0])i++;const a=L[i-1],b=L[i],h=b[0]-a[0],k=(t-a[0])/h,k2=k*k,k3=k2*k,o=[];for(let j=1;j<a.length;j++){const v=(q,p,r)=>{if(!p||!r)return 0;const d1=(q[j]-p[j])/(q[0]-p[0]),d2=(r[j]-q[j])/(r[0]-q[0]);return d1*d2<=0?0:2*d1*d2/(d1+d2)};const m0=v(a,L[i-2],b),m1=v(b,a,L[i+1]);o.push((2*k3-3*k2+1)*a[j]+(k3-2*k2+k)*h*m0+(3*k2-2*k3)*b[j]+(k3-k2)*h*m1)}return o};
/* passo: o pé levanta e pousa */
const pe=(L,t)=>{if(t<=L[0][0])return L[0][2].slice();for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i];if(t<b[0])return a[2].slice();if(t<b[1]){const k=sm((t-b[0])/(b[1]-b[0])),h=Math.sin(k*Math.PI)*(b[3]||.09);return[mix(a[2][0],b[2][0],k),mix(a[2][1],b[2][1],k)+h,mix(a[2][2],b[2][2],k)]}}return L[L.length-1][2].slice()};
/* ponto agarrado à porta, que roda na dobradiça */
const naPorta=(m,v,dx,y,dz)=>{const a=v*1.12,c=Math.cos(a),s=Math.sin(a);return[m.W2+dx*c-dz*s,y,m.zH+dx*s+dz*c]};
/* mão: passa de um alvo para o seguinte */
const mao=(L,t)=>{let p=null,w=0;for(let i=0;i<L.length;i++){const [t0,t1,al]=L[i];if(t<t0)break;const k=sm((t-t0)/(t1-t0||1));if(!al)w=mix(w,0,k);else if(!p||w<.02){p=al;w=k}else{p=[mix(p[0],al[0],k),mix(p[1],al[1],k),mix(p[2],al[2],k)];w=mix(w,1,k)}}return p&&w>.01?[...p,w]:null};
const fim=(m,s,L)=>{const K={h:[L.h[0]*s,L.h[1],L.h[2]],l:L.l,r:(L.r||0)*s,c:(L.c||0)*s},[I,O]=s>0?['R','L']:['L','R'],e=p=>p&&[p[0]*s,...p.slice(1)];K['p'+I]=e(L.pI);K['p'+O]=e(L.pO);K['q'+I]=L.qI;K['q'+O]=L.qO;K['m'+I]=e(L.mI);K['m'+O]=e(L.mO);return{K,v:L.v,giro:L.a*G*s}};
export const T_ENTRA=2,T_SAI=1.86,T_FORA=1.12,T_MUDA=.5;
/* m medidas, s lado da porta (1 esquerda, -1 direita), t segundos, b banco (1 esquerdo, -1 direito) */
export function entra(m,s,t,b=1){const W=m.W2,sx=m.SX,alto=m.y0>.7,SZ=m.SZ,pB=m.pB,muda=b!==s,hyF=Math.min(m.hy,1.7),v=tr([[.30,0],[.78,1],[1.50,1],[1.95,0]],t),ch=m.y0+.13;
 const H=alto?[[0,W+.50,HP,pB-.14],[.42,W+.52,HP-.02,pB-.16],[.82,W+.46,HP-.01,pB+.10],[1.06,W+.26,HP+.16,SZ+.10],[1.32,W+.02,m.SY+.24,SZ+.10],[1.58,sx,m.SY,SZ]]:[[0,W+.50,HP,pB-.14],[.42,W+.52,HP-.02,pB-.16],[.80,W+.46,HP-.02,pB+.06],[1.02,W+.30,HP-.10,SZ+.08],[1.24,W+.02,m.SY+.14,SZ+.04],[1.48,sx,m.SY,SZ]];
 const Y=cv([[0,-78],[.45,-72],[.82,-58],[1.05,-34],[1.30,-14],[1.52,0]],t)[0],l=cv(alto?[[0,0],[.40,.06],[.80,.05],[1.10,.22],[1.32,.42],[1.55,.10],[1.80,-m.rec*.92]]:[[0,0],[.40,.08],[.80,.05],[1.02,.26],[1.24,.60],[1.40,.34],[1.75,-m.rec*.92]],t)[0],r=cv([[.90,0],[1.18,-.30],[1.50,0]],t)[0];
 const pO=[[0,0,[W+.47,AN,pB-.03]],[.50,.76,[W+.38,AN,pB+.30]]],pI=[[0,0,[W+.52,AN,pB-.24]]];if(alto){pI.push([.82,1.05,[W-.02,m.y0*.5+AN,SZ+.30],.10]);pO.push([1.08,1.42,[sx+.13,ch,m.zs+.62],.16]);pI.push([1.36,1.66,[sx-.12,ch,m.zs+.66],.08])}else{pI.push([.82,1.22,[sx-.06,ch,m.zs+.62],.20]);pO.push([1.40,1.72,[sx+.13,ch,m.zs+.62],.17])}
 const L={v,l,r,a:Y,h:cv(H,t),pI:pe(pI,t),pO:pe(pO,t),qI:sm((t-1.0)/.4),qO:sm((t-1.4)/.35),
  mO:mao([[.04,.28,naPorta(m,v,m.hx-W,hyF,m.hz-m.zH)],[.66,.90,naPorta(m,v,.0,Math.min(m.cinto+.03,1.6),-m.DL*.80)],[1.24,1.52,naPorta(m,v,-.12,m.hy-.02,-.40)],[1.93,2.0,null]],t),mI:mao([[1.06,1.36,[m.VX-.15,m.VY+.07,m.VZ]]],t)};
 if(muda){/* entrou pelo lado do pendura: passa para o banco do condutor */const k=sm((t-1.72)/(T_MUDA-.02)),d=-2*sx*k;L.h[0]+=d;L.h[1]+=Math.sin(k*Math.PI)*.10;L.l=mix(L.l,.12,Math.sin(k*Math.PI));L.pI[0]+=-2*sx*sm((t-1.68)/.36);L.pO[0]+=-2*sx*sm((t-1.86)/.36);if(L.mO&&t>1.93)L.mO=null;L.mI=mao([[1.30,1.60,[-m.VX+.15,m.VY+.07,m.VZ]]],t)}
 return fim(m,s,L)}
export function sai(m,s,t,b=1){const W=m.W2,sx=m.SX,muda=b!==s,alto=m.y0>.7,SZ=m.SZ,pB=m.pB,t0=t;if(muda)t-=T_MUDA;const v=tr([[.16,0],[.50,1],[1.40,1],[1.76,0]],t),ch=m.y0+.13;
 const H=[[0,sx,m.SY,SZ],[.34,sx+.06,m.SY+.02,SZ+.02],[.62,W-.10,m.SY+.05,SZ+.06],[.86,W+.24,alto?mix(HP,m.SY,.30):HP-.14,SZ+.06],[1.08,W+.44,HP-.01,SZ-.02],[1.42,W+.52,HP-.01,pB-.12],[1.86,W+.52,HP,pB-.14]];
 const Y=cv([[0,0],[.28,14],[.58,50],[.90,62],[1.14,22],[1.42,-26],[1.86,-32]],t)[0],l=cv([[0,-m.rec*.92],[.32,.10],[.60,.62],[.82,.48],[1.08,.06],[1.42,.10],[1.60,.13],[1.86,0]],t)[0],r=cv([[.26,0],[.56,-.26],[.90,0]],t)[0];
 const L={v,l,r,a:Y,h:cv(H,t),qI:1-sm((t-.62)/.3),qO:1-sm((t-.30)/.3),
  pO:pe([[0,0,[sx+.13,ch,m.zs+.62]],[.32,.64,[W+.36,AN,SZ+.34],.16],[1.10,1.34,[W+.44,AN,pB+.10]]],t),pI:pe([[0,0,[sx-.12,ch,m.zs+.66]],[.66,.98,[W+.30,AN,SZ+.16],.14],[1.30,1.52,[W+.56,AN,pB-.26]]],t),
  mO:mao([[0,.15,naPorta(m,v,-.12,m.hy-.02,-.40)],[.52,.70,naPorta(m,v,-.02,Math.min(m.cinto+.02,1.6),-m.DL*.72)],[.92,1.08,null],[1.20,1.42,naPorta(m,v,.03,Math.min(m.cinto-.02,1.5),-m.DL*.90)],[1.76,1.86,null]],t),
  mI:mao([[-.2,-.1,[m.VX-.15,m.VY+.07,m.VZ]],[.10,.34,null],[.44,.62,[sx-.20,m.SY-.04,SZ-.02]],[.72,.90,null]],t)};
 if(muda){const k=1-sm(t0/(T_MUDA-.02)),d=-2*sx*k;L.h[0]+=d;L.h[1]+=Math.sin(k*Math.PI)*.10;L.pI[0]+=-2*sx*(1-sm((t0-.14)/.34));L.pO[0]+=-2*sx*(1-sm(t0/.34));if(t<0){L.mI=null;L.mO=null}}
 return fim(m,s,L)}
