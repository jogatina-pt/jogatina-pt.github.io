// imagem final (no telemóvel em versão mais leve): desenha a cidade com luz a sério (HDR), sombras de contacto, brilho nas luzes, cor e contornos limpos
import * as T from '../lib/three.module.min.js';
export function criarPos(R,leve=false){
 if(!R.extensions.has('EXT_color_buffer_float')&&!R.extensions.has('EXT_color_buffer_half_float'))return null;
 const mk=(o={})=>{const t=new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,...o});t.texture.generateMipmaps=false;return t};
 const cena=mk({depthBuffer:true,samples:4});cena.depthTexture=new T.DepthTexture(2,2,T.UnsignedIntType);
 const ao=mk({type:T.UnsignedByteType}),ao2=mk({type:T.UnsignedByteType}),ldr=mk({type:T.UnsignedByteType}),NB=leve?4:5,BD=leve?2:1,B=[...Array(NB)].map(()=>mk());
 const S=new T.Scene,C=new T.OrthographicCamera(-1,1,1,-1,0,1),g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));const q=new T.Mesh(g);q.frustumCulled=false;S.add(q);S.matrixWorldAutoUpdate=false;
 const V='varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',mat=(f,uni,o={})=>new T.ShaderMaterial({vertexShader:V,fragmentShader:'varying vec2 u;'+f,uniforms:uni,depthTest:false,depthWrite:false,toneMapped:false,fog:false,...o});
 const v2=()=>({value:new T.Vector2}),tx=t=>({value:t?t.texture:null}),P={value:new T.Vector4},NF={value:new T.Vector2};
 const ZL='uniform highp sampler2D z;uniform vec4 P;uniform vec2 NF;float zl(vec2 p){float d=texture2D(z,p).r;return NF.x*NF.y/(NF.y-d*(NF.y-NF.x));}vec3 vp(vec2 p){float d=zl(p);return vec3((p*2.-1.)*P.xy*d,-d);}';
 /* sombras de contacto: cantos, por baixo dos carros, beirais, pés no chão */
 const mAO=mat(ZL+`uniform vec2 px;uniform float n;void main(){vec3 o=vp(u);if(-o.z>42.){gl_FragColor=vec4(1.);return;}
vec3 a=vp(u+vec2(px.x,0.))-o,b=o-vp(u-vec2(px.x,0.)),c=vp(u+vec2(0.,px.y))-o,d=o-vp(u-vec2(0.,px.y));vec3 dx=abs(a.z)<abs(b.z)?a:b,dy=abs(c.z)<abs(d.z)?c:d,N=normalize(cross(dx,dy));
float r=.34,rp=min(.16,r/(P.y*-o.z)*.5),as=P.y/P.x,f=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831853,s=0.;
for(float i=0.;i<n;i+=1.){float t=(i+.5)/n,an=f+i*2.3999632;vec2 k=vec2(cos(an)*as,sin(an))*rp*t;vec3 v=vp(u+k)-o;float l=dot(v,v),h=dot(v,N)-.004-.0016*-o.z;s+=max(0.,h)/(l+.0035)*pow(max(0.,1.-l/(r*r)),2.)*.135;}
float e=clamp(1.-s*3.4/n*2.,0.,1.);gl_FragColor=vec4(mix(e,1.,smoothstep(22.,42.,-o.z)),clamp(-o.z/42.,0.,1.),0.,1.);}`,{z:{value:cena.depthTexture},P,NF,px:v2(),n:{value:leve?8:14}});
 const mBL=mat(`uniform sampler2D t;uniform vec2 px;void main(){vec2 c=texture2D(t,u).rg;float s=c.r,w=1.;for(float i=-3.;i<=3.;i+=1.){if(i==0.)continue;vec2 q=texture2D(t,u+px*i).rg;float k=exp(-i*i*.14)*max(0.,1.-abs(q.g-c.g)*42./(.12+c.g*2.4));s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,c.g,0.,1.);}`,{t:tx(ao),px:v2()});
 /* brilho */
 const D13='vec3 d13(sampler2D t,vec2 p,vec2 x){return texture2D(t,p).rgb*.25+(texture2D(t,p+x*vec2(-1.,-1.)).rgb+texture2D(t,p+x*vec2(1.,-1.)).rgb+texture2D(t,p+x*vec2(-1.,1.)).rgb+texture2D(t,p+x).rgb)*.1875;}';
 const mLZ=mat(`uniform sampler2D t;uniform vec2 px;uniform float ex,li;vec3 k(vec2 p){vec3 c=min(texture2D(t,p).rgb*ex,vec3(14.));return c/(1.+max(c.r,max(c.g,c.b))*.25);}void main(){vec3 c=(k(u+px*vec2(-.5,-.5))+k(u+px*vec2(.5,-.5))+k(u+px*vec2(-.5,.5))+k(u+px*.5))*.25;float m=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(li,li*2.2,m),1.);}`,{t:tx(cena),px:v2(),ex:{value:1},li:{value:1}});
 const mDN=mat(D13+'uniform sampler2D t;uniform vec2 px;void main(){gl_FragColor=vec4(d13(t,u,px),1.);}',{t:tx(),px:v2()});
 const mUP=mat('uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,u).rgb*.25;c+=(texture2D(t,u+px*vec2(1.,0.)).rgb+texture2D(t,u-px*vec2(1.,0.)).rgb+texture2D(t,u+px*vec2(0.,1.)).rgb+texture2D(t,u-px*vec2(0.,1.)).rgb)*.125;c+=(texture2D(t,u+px).rgb+texture2D(t,u-px).rgb+texture2D(t,u+px*vec2(1.,-1.)).rgb+texture2D(t,u-px*vec2(1.,-1.)).rgb)*.0625;gl_FragColor=vec4(c*.8,1.);}',{t:tx(),px:v2()},{blending:T.AdditiveBlending,transparent:true});
 /* junta tudo: mesma curva de cor do jogo, com mais contraste e vida */
 const mFN=mat((leve?'\n#define NS 6.\n#define RS .0018\n#define BI .012\n':'\n#define NS 10.\n#define RS .0014\n#define BI .006\n')+`uniform sampler2D t,a,b,sf;uniform float ex,ka,kb,no,ds,fs;uniform highp sampler2D z,sd;uniform vec4 P;uniform vec2 NF,px;uniform mat4 CW,MD,MF;uniform vec3 L,Sc,Am;
#include <packing>
vec3 vp(vec2 p){float d=texture2D(z,p).r;d=NF.x*NF.y/(NF.y-d*(NF.y-NF.x));return vec3((p*2.-1.)*P.xy*d,-d);}
/* sombra do que mexe, só onde o sol bate */
vec3 viva(){vec3 o=vp(u);if(ds<.5||-o.z>14.)return vec3(1.);vec4 w=CW*vec4(o,1.);vec4 q=MD*w;vec3 s=q.xyz*.5+.5;if(s.x<.004||s.y<.004||s.x>.996||s.y>.996)return vec3(1.);
vec3 a=vp(u+vec2(px.x,0.))-o,b=o-vp(u-vec2(px.x,0.)),c=vp(u+vec2(0.,px.y))-o,d=o-vp(u-vec2(0.,px.y));vec3 N=normalize(mat3(CW)*cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));float nl=dot(N,L);if(nl<.02)return vec3(1.);
float f=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831853,bi=(BI+.012*(1.-nl))/59.5,k=0.;for(float i=0.;i<NS;i+=1.){float r=sqrt((i+.5)/NS)*RS,t=f+i*2.3999632;k+=step(texture2D(sd,s.xy+vec2(cos(t),sin(t))*r).r,s.z-bi);}k/=NS;if(k<=0.)return vec3(1.);
if(fs>.5){vec4 e=MF*w;e.xyz/=e.w;if(e.x>0.&&e.y>0.&&e.x<1.&&e.y<1.&&e.z<1.){float m=0.;for(float i=0.;i<4.;i+=1.){vec2 j=vec2(mod(i,2.)-.5,floor(i*.5)-.5)*.0006;m+=step(e.z-.0012,unpackRGBAToDepth(texture2D(sf,e.xy+j)));}k*=m*.25;}}
k*=1.-smoothstep(10.,13.5,-o.z);return mix(vec3(1.),Am/(Am+Sc*nl),k);}
vec3 rrt(vec3 v){return (v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);}
vec3 aces(vec3 c){const mat3 I=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),O=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);return clamp(O*rrt(I*(c*ex/.6)),0.,1.);}
void main(){vec3 c=max(texture2D(t,u).rgb,0.)*viva();float o=texture2D(a,u).r,l=dot(c,vec3(.3,.6,.1))*ex;o=mix(1.,o,ka*(1.-.45*smoothstep(.3,1.2,l)));c*=mix(vec3(o),pow(vec3(o),vec3(1.15,1.,.88)),.6);
c=aces(c+texture2D(b,u).rgb*kb/ex);c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
float y=dot(c,vec3(.299,.587,.114));c=mix(vec3(y),c,mix(.90,1.,no));vec3 s=c*c*(3.-2.*c);c=mix(c,s,.16);c*=mix(vec3(1.),mix(vec3(1.,1.005,.985),vec3(1.035,1.0,.925),smoothstep(.1,.8,y)),1.-no);c+=vec3(.010,.009,.006)*(1.-y)*(1.-no);
vec2 w=u-.5;c*=1.-dot(w,w)*.34;c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;c=clamp(c,0.,1.);gl_FragColor=vec4(c,dot(c,vec3(.299,.587,.114)));}`,{t:tx(cena),a:tx(ao),b:tx(B[0]),ex:{value:1},ka:{value:.72},ds:{value:0},fs:{value:0},z:{value:cena.depthTexture},sd:{value:null},sf:{value:null},P,NF,px:v2(),CW:{value:new T.Matrix4},MD:{value:new T.Matrix4},MF:{value:new T.Matrix4},L:{value:new T.Vector3},Sc:{value:new T.Vector3},Am:{value:new T.Vector3},kb:{value:.1},no:{value:0}});
 /* contornos lisos e um toque de nitidez */
 const mAA=mat(`uniform sampler2D t;uniform vec2 px;uniform float ni;void main(){vec4 m=texture2D(t,u);float a=texture2D(t,u+px*vec2(-1.,-1.)).a,b=texture2D(t,u+px*vec2(1.,-1.)).a,c=texture2D(t,u+px*vec2(-1.,1.)).a,d=texture2D(t,u+px).a,mn=min(m.a,min(min(a,b),min(c,d))),mx=max(m.a,max(max(a,b),max(c,d)));vec3 r=m.rgb;
if(mx-mn>max(.05,mx*.14)){vec2 k=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float e=max((a+b+c+d)*.03125,.0078125);k=clamp(k/(min(abs(k.x),abs(k.y))+e),-6.,6.)*px;vec4 A=.5*(texture2D(t,u+k*(1./3.-.5))+texture2D(t,u+k*(2./3.-.5))),Q=A*.5+.25*(texture2D(t,u-k*.5)+texture2D(t,u+k*.5));r=Q.a<mn||Q.a>mx?A.rgb:Q.rgb;}
else{vec3 s=texture2D(t,u+vec2(px.x,0.)).rgb+texture2D(t,u-vec2(px.x,0.)).rgb+texture2D(t,u+vec2(0.,px.y)).rgb+texture2D(t,u-vec2(0.,px.y)).rgb;r=clamp(r+(r*4.-s)*ni,0.,1.);}gl_FragColor=vec4(r,1.);}`,{t:tx(ldr),px:v2(),ni:{value:.09}});
 /* sombras a sério de pessoas e carros: um mapa só com o que mexe, visto do sol, todas as imagens */
 const DT=leve?1024:2048,dyn=new T.WebGLRenderTarget(DT,DT,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});dyn.texture.generateMipmaps=false;dyn.depthTexture=new T.DepthTexture(DT,DT,T.UnsignedIntType);
 const DS=new T.Scene,DC=new T.OrthographicCamera(-1,1,1,-1,.5,60),DE=leve?5:6.6,DM=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false}),dm=new T.Matrix4,LV=new T.Vector3,FV=new T.Vector3,X3=new T.Vector3,Y3=new T.Vector3,CV=new T.Vector3,UP=new T.Vector3(0,1,0);DS.matrixWorldAutoUpdate=false;DS.overrideMaterial=DM;DC.left=DC.bottom=-DE;DC.right=DC.top=DE;DC.layers.set(3);DC.updateProjectionMatrix();let conta=0;const visto=new WeakMap;
 const vivos=(sc,cam,m)=>{const L=[],W=m.W,sun=W.sun;conta++;for(const o of sc.children){if(!o.visible||o===W.root||!o.isGroup&&!o.isMesh||o.isInstancedMesh||o.userData.somb===0)continue;if(Math.hypot(o.position.x-m.x,o.position.z-m.z)>11)continue;L.push(o);const v=visto.get(o);if(v===undefined||conta-v>9){visto.set(o,conta);o.traverse(q=>{if(!q.isMesh)return;const a=q.material,t=Array.isArray(a)?a[0]:a;t&&!t.transparent&&t.depthWrite&&!t.isShaderMaterial?q.layers.enable(3):q.layers.disable(3)})}}
  LV.copy(sun.userData.d).normalize();X3.crossVectors(UP,LV).normalize();Y3.crossVectors(LV,X3);cam.getWorldDirection(FV);FV.y=0;FV.normalize();CV.setFromMatrixPosition(cam.matrixWorld).addScaledVector(FV,4.2);const q=2*DE/dyn.width,a=Math.round(CV.dot(X3)/q)*q,b=Math.round(CV.dot(Y3)/q)*q,c=CV.dot(LV);DC.position.set(0,0,0).addScaledVector(X3,a).addScaledVector(Y3,b).addScaledVector(LV,c+25);dm.makeBasis(X3,Y3,LV);DC.quaternion.setFromRotationMatrix(dm);DC.updateMatrixWorld();
  DS.children=L;R.setRenderTarget(dyn);R.clear();R.render(DS,DC);DS.children=[]};
 let W=0,H=0,nv=0;const bra=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);bra.needsUpdate=true;const pre=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);pre.needsUpdate=true;const sz=new T.Vector2;
 const tam=()=>{R.getDrawingBufferSize(sz);if(sz.x===W&&sz.y===H)return;W=sz.x;H=sz.y;cena.setSize(W,H);ldr.setSize(W,H);const a=Math.max(1,W>>1),b=Math.max(1,H>>1);ao.setSize(a,b);ao2.setSize(a,b);B.forEach((t,i)=>t.setSize(Math.max(1,W>>i+BD),Math.max(1,H>>i+BD)))};
 const passa=(m,t)=>{q.material=m;R.setRenderTarget(t);R.render(S,C)};
 const X={cena,_d:{dyn,DC,DM,mFN},nivel(n){if(n===nv)return;nv=n;const s=n>1?2:4;if(cena.samples!==s){cena.samples=s;cena.dispose()}mAO.uniforms.n.value=leve?8:n?9:14},
  /* os programas dos materiais mudam com o destino: preparar já para este */
  alvo(f){const o=R.getRenderTarget();R.setRenderTarget(cena);try{return f()}finally{R.setRenderTarget(o)}},
  desenha(sc,cam,noite=0,vv=null){tam();const ex=R.toneMappingExposure,ac=R.autoClear;R.setRenderTarget(cena);R.render(sc,cam);R.autoClear=false;const sm=R.shadowMap.needsUpdate;R.shadowMap.needsUpdate=false;
   const e=cam.projectionMatrix.elements;P.value.set(1/e[0],1/e[5],0,0);NF.value.set(cam.near,cam.far);const luz=nv<2,oc=leve?nv<1:luz;
   {const f=mFN.uniforms,on=luz&&vv&&vv.W.sun.intensity>.3;f.ds.value=on?1:0;f.sd.value=dyn.depthTexture;f.sf.value=bra;f.fs.value=0;if(on){const w=vv.W,su=w.sun,h=w.hemi;vivos(sc,cam,vv);f.px.value.set(1/W,1/H);f.CW.value.copy(cam.matrixWorld);f.MD.value.multiplyMatrices(DC.projectionMatrix,DC.matrixWorldInverse);f.L.value.copy(LV);f.Sc.value.set(su.color.r,su.color.g,su.color.b).multiplyScalar(su.intensity);f.Am.value.set(h.color.r,h.color.g,h.color.b).multiplyScalar(h.intensity*.92);if(su.shadow.map){f.sf.value=su.shadow.map.texture;f.MF.value.copy(su.shadow.matrix);f.fs.value=1}}}
   if(oc){mAO.uniforms.px.value.set(1/W,1/H);passa(mAO,ao);mBL.uniforms.t.value=ao.texture;mBL.uniforms.px.value.set(2/W,0);passa(mBL,ao2);mBL.uniforms.t.value=ao2.texture;mBL.uniforms.px.value.set(0,2/H);passa(mBL,ao)}
   mLZ.uniforms.px.value.set(BD/W,BD/H);mLZ.uniforms.ex.value=ex;mLZ.uniforms.li.value=.95-.45*noite;passa(mLZ,B[0]);
   for(let i=1;i<NB;i++){mDN.uniforms.t.value=B[i-1].texture;mDN.uniforms.px.value.set(1/B[i-1].width,1/B[i-1].height);passa(mDN,B[i])}
   for(let i=NB-1;i>0;i--){mUP.uniforms.t.value=B[i].texture;mUP.uniforms.px.value.set(1/B[i].width,1/B[i].height);passa(mUP,B[i-1])}
   const f=mFN.uniforms;f.a.value=oc?ao.texture:bra;f.ex.value=ex;f.no.value=noite;f.kb.value=.1+.16*noite;if(leve&&nv){passa(mFN,null)}else{passa(mFN,ldr);mAA.uniforms.px.value.set(1/W,1/H);passa(mAA,null)}R.autoClear=ac;R.shadowMap.needsUpdate=sm}};
 /* prova: se a placa deste aparelho não souber fazer isto, volta-se à imagem simples em vez de ficar tudo preto */
 const prova=()=>{const c=new T.PerspectiveCamera(60,1,.05,50),e=new T.Scene,b=new Uint8Array(4),m=new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshBasicMaterial({color:'#aaaaaa',toneMapped:false}));m.position.z=-3;e.add(m);const t=new T.Vector2;R.getSize(t);const pr=R.getPixelRatio();let ok=true;try{R.setPixelRatio(1);R.setSize(64,64,false);const gl=R.getContext();while(gl.getError());
  const su=new T.DirectionalLight('#fff',3),he=new T.HemisphereLight('#fff','#888',1);su.userData.d=new T.Vector3(.4,.7,.6);const v={W:{sun:su,hemi:he,root:null},x:0,z:0};
  for(const n of [2,1,0]){X.nivel(n);X.desenha(e,c,0,v);const x=[0,0,0,0],w=new Uint8Array(4);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(32,32,1,1,gl.RGBA,gl.UNSIGNED_BYTE,w);if(w[0]<50||w[1]<50||w[2]<50||gl.getError())ok=false}
  }catch(x){ok=false}R.setRenderTarget(null);R.resetState();R.setPixelRatio(pr);R.setSize(t.x,t.y,false);m.geometry.dispose();m.material.dispose();return ok};
 if(!prova()){console.warn('pos: sem suporte');for(const t of [cena,ao,ao2,ldr,dyn,...B])t.dispose();return null}
 return X}
