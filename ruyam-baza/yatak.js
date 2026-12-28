/* Rüyam Baza: logodaki yatağın 3B modeli. Ölçüler metre. Baş ucu -z, ayak ucu +z. */
{
const cv=document.getElementById('c'),not=document.getElementById('yuk');
let R=null;
try{if(!window.THREE)throw 0;R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}
catch{ /* 3B açılamazsa sahnenin yerinde logo durur */
  cv.hidden=true;not.textContent='';const i=new Image;i.src='logo.webp';i.alt='';i.style.cssText='position:absolute;inset:0;margin:auto;width:min(60vw,420px);height:auto;opacity:.16';cv.parentNode.append(i)}
if(R){
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),S=new T.Scene,cam=new T.PerspectiveCamera(26,1,.1,60),sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.08;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.shadowMap.autoUpdate=false;

/* ---- ışık: altının parlaması için stüdyo yansıması ---- */
{const e=new T.Scene,m=(c,k)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide});
 e.add(new T.Mesh(new T.BoxGeometry(20,12,20),m('#9d948b',.55)));
 const p=(w,h,x,y,z,k,c='#fff')=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),m(c,k));o.position.set(x,y,z);o.lookAt(0,0,0);e.add(o)};
 p(9,4,0,5.8,1,5);p(3,6,-8,2,5,6,'#fff3e0');p(2,7,9,2,2,4);p(1.2,7,5,1,9,3);p(5,5,-3,0,-9,1.2);p(4,7,8,0,-6,.05,'#000');p(4,7,-9,0,-3,.05,'#000');
 const g=new T.PMREMGenerator(R);S.environment=g.fromScene(e,.025).texture;g.dispose()}
const key=new T.DirectionalLight('#fff4e6',2.3);key.position.set(-2.1,6.2,3.1);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-2.6,right:2.6,top:2.8,bottom:-2.4,near:1,far:14});key.shadow.bias=-.0004;key.shadow.normalBias=.018;key.shadow.radius=7;S.add(key);
const fil=new T.DirectionalLight('#dfe6ff',.5);fil.position.set(5,2.5,2);S.add(fil);

/* ---- kumaş dokuları ---- */
let tohum=11;const rnd=()=>(tohum=tohum*16807%2147483647)/2147483647;
const doku=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),d=x.createImageData(n,n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=f(i,j),k=(j*n+i)*4;d.data[k]=d.data[k+1]=d.data[k+2]=v;d.data[k+3]=255}x.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
const keten=doku(256,(i,j)=>{const a=i>>2,b=j>>2;return 96+((a+b)&1?70:0)*Math.sin(((a+b)&1?i:j)%4/4*3.14+.4)+rnd()*56}),fitil=doku(256,(i,j)=>110+78*Math.sin(i/256*Math.PI*2*16)+22*Math.sin(j/256*Math.PI*2*32)+rnd()*26);
const kum=(c,b,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.92,bumpMap:b,bumpScale:o.k??1.1,sheen:o.s??.55,sheenRoughness:.55,sheenColor:new T.Color(o.sc??'#fff1e2'),envMapIntensity:.62,side:o.d?T.DoubleSide:T.FrontSide});
const vizon=kum('#83736a',keten),krem=kum('#d9cabb',fitil,{k:.9,s:.3}),bej=kum('#d8c6b6',keten,{s:.35}),siyah=kum('#262225',keten,{s:.5,sc:'#8d8388',d:1}),kont=new T.MeshStandardMaterial({color:'#dcc19a',roughness:.7}),altin=new T.MeshStandardMaterial({color:'#e9bd62',metalness:1,roughness:.24,envMapIntensity:1.9}),celik=new T.MeshStandardMaterial({color:'#b9bec4',metalness:1,roughness:.27,envMapIntensity:1.7}),kara=new T.MeshStandardMaterial({color:'#2a2728',metalness:.6,roughness:.4});

/* ---- biçimler ---- */
/* köşesi yuvarlak kutu; uv metre cinsinden, böylece dokunun ölçeği her parçada aynı kalır */
function kutu(w,h,d,r,ic=1,bom=0){const k=5,n=2*k+ic,g=new T.BoxGeometry(1,1,1,n,n,n),p=g.attributes.position,q=g.attributes.normal,u=g.attributes.uv,H=[w/2,h/2,d/2],an=(t,h0)=>{const i=Math.round((t+.5)*n);return i<=k?-h0+r*(1-Math.cos(i/k*Math.PI/2))*1:i>=n-k?h0-r*(1-Math.cos((n-i)/k*Math.PI/2)):-h0+r+(2*h0-2*r)*(i-k)/ic},a=V(),b=V();
  for(let i=0;i<p.count;i++){a.set(an(p.getX(i),H[0]),an(p.getY(i),H[1]),an(p.getZ(i),H[2]));const nx=Math.abs(q.getX(i)),ny=Math.abs(q.getY(i));b.set(...['x','y','z'].map((e,j)=>Math.min(H[j]-r,Math.max(r-H[j],a[e]))));const m=a.clone().sub(b);if(m.lengthSq()<1e-12)m.set(q.getX(i),q.getY(i),q.getZ(i));m.normalize();a.copy(b).addScaledVector(m,r);if(bom){const s=Math.cos(a.x/H[0]*1.5)*Math.cos(a.z/H[2]*1.5);if(a.y>0)a.y+=bom*Math.max(0,s)}
    p.setXYZ(i,a.x,a.y,a.z);q.setXYZ(i,m.x,m.y,m.z);nx>.5?u.setXY(i,a.z*7,a.y*7):ny>.5?u.setXY(i,a.x*7,a.z*7):u.setXY(i,a.x*7,a.y*7)}
  if(bom)g.computeVertexNormals();return g}
const par=(g,m,x,y,z,ana,sh=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;ana.add(o);return o};
function boru(a,b,m,ana,k=.034){const o=par(new T.BoxGeometry(k,k,a.distanceTo(b)+k),m,0,0,0,ana);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,0,1),b.clone().sub(a).normalize());return o}
function yastik(w,h,t,sd){const n=36,P=[],U=[],I=[],s=[1,-1];s.forEach((z,f)=>{for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){let u=Math.sin((i/n-.5)*Math.PI),v=Math.sin((j/n-.5)*Math.PI);const e=Math.pow(Math.max(0,(1-u**2)*(1-v**2)),.42),kr=.05*Math.sin(u*9+v*4+sd)*Math.sin(v*7-u*3+sd*2)*(u*u+v*v)*.5;P.push(u*w/2*(1-.075*(1-v*v)),v*h/2*(1-.09*(1-u*u)),z*t/2*e*(1+kr*2.4));U.push(u*w*3.5,v*h*3.5)}
    const o=f*(n+1)**2;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=o+j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;f?I.push(a,c,b,b,c,d):I.push(a,b,c,b,d,c)}});
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
/* şal: yatağın üstünden geçer, sağ yandan dökülür */
function sal(){const X=.805,ust=.292,r=.07,sol=.2,sag=.5,L=[sol,Math.PI*r/2,2*(X-r),Math.PI*r/2,sag],top=L.reduce((a,b)=>a+b),na=150,nb=44,P=[],U=[],I=[];
  for(let i=0;i<=na;i++){let s=i/na*top,x,y,nx,ny,as=0;const s0=s;
    if(s<L[0]){x=-X;y=ust-r-(L[0]-s);nx=-1;ny=0;as=(L[0]-s)/.5}else if((s-=L[0])<L[1]){const a=s/r;x=-X+r-r*Math.cos(a);y=ust-r+r*Math.sin(a);nx=-Math.cos(a);ny=Math.sin(a)}else if((s-=L[1])<L[2]){x=-X+r+s;y=ust;nx=0;ny=1}else if((s-=L[2])<L[3]){const a=s/r;x=X-r+r*Math.sin(a);y=ust-r+r*Math.cos(a);nx=Math.sin(a);ny=Math.cos(a)}else{s-=L[3];x=X;y=ust-r-s;nx=1;ny=0;as=s/.5}
    const t=s0/top,oz=.02+.36*t*t+.05*Math.sin(t*5),gen=.62-.1*Math.min(1,as)-.04*Math.sin(t*7);
    for(let j=0;j<=nb;j++){const v=j/nb-.5,kv=.0065*Math.sin(v*17+t*8)*Math.sin(v*5+t*13+1)+.012*Math.max(0,Math.sin(v*11+t*16-1))**4,dk=as?(.022+.05*as)*(.5+.5*Math.sin(v*24+as*1.6+Math.sin(v*9)*1.4))*Math.min(1,as*3):0,f=.012+Math.abs(kv)*(as?.4:1)+dk,uc=j%nb?0:-.006;
      P.push(x+nx*(f+uc),y+ny*(f+uc)-(as?as*.03*Math.sin(v*7):0),oz+v*gen+(as?.018*Math.sin(v*24+2)*as:0));U.push(s0*7,v*gen*7)}}
  for(let i=0;i<na;i++)for(let j=0;j<nb;j++){const a=i*(nb+1)+j,b=a+1,c=a+nb+1,d=c+1;I.push(a,b,c,b,d,c)}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}

/* ---- parçalar ---- */
const G=()=>{const g=new T.Group;S.add(g);return g},isk=G(),kab=G(),bas=G(),kap=G(),yat=new T.Group,sus=new T.Group,ici=G();kap.add(yat);yat.add(sus);
const W=1.6,L=2,Y0=.1,YH=.3;
/* altın ayaklar */
[[-.73,.92],[.73,.92],[-.73,-.9],[.73,-.9]].forEach(([x,z])=>{const o=par(new T.CylinderGeometry(.034,.017,Y0+.01,28),altin,x,Y0/2,z,isk);par(new T.CylinderGeometry(.044,.044,.008,28),altin,x,Y0-.002,z,isk)});
/* çelik iskelet */
{const x=.755,z=.955,a=Y0+.03,b=Y0+YH-.035;for(const y of[a,b]){boru(V(-x,y,z),V(x,y,z),celik,isk);boru(V(-x,y,-z),V(x,y,-z),celik,isk);boru(V(-x,y,-z),V(-x,y,z),celik,isk);boru(V(x,y,-z),V(x,y,z),celik,isk)}
 for(const q of[-1,-.5,0,.5,1])for(const s of[-1,1])boru(V(s*x,a,q*z),V(s*x,b,q*z),celik,isk);for(const q of[-.5,0,.5])for(const s of[-1,1])boru(V(q*x,a,s*z),V(q*x,b,s*z),celik,isk);for(let i=-2;i<3;i++)boru(V(-x,a,i*.32),V(x,a,i*.32),celik,isk,.026);
 for(const s of[-1,1]){boru(V(s*x,a,-z),V(s*x,b,-z/2),celik,isk,.02);boru(V(s*x,a,z),V(s*x,b,z/2),celik,isk,.02)}}
/* döşemeli dış kasa: aşağıdan yukarı giydirilir */
kab.position.y=Y0;{const t=.045,h=YH,y=h/2;for(const s of[-1,1])par(kutu(W/2-.003,h,t,.014,6),vizon,s*W/4,y,L/2-t/2,kab);for(const s of[-1,1])par(kutu(t,h,L-.02,.014,6),vizon,s*(W/2-t/2),y,-.01,kab);par(kutu(W,h,t,.014,3),vizon,0,y,-L/2+t/2,kab);
 for(const s of[-.38,.38]){par(new T.BoxGeometry(.1,.012,.03),kara,s,h+.002,L/2+.004,kab);par(new T.BoxGeometry(.1,.045,.008),kara,s,h-.02,L/2+.012,kab);par(new T.BoxGeometry(.062,.018,.012),altin,s,h-.022,L/2+.016,kab)}}
const taban=par(new T.BoxGeometry(W-.09,.014,L-.09),kont,0,Y0+.052,0,S);
/* sandıktakiler */
{const p=(w,h,d,x,y,z,m,r=.03)=>par(kutu(w,h,d,r,4,.012),m,x,Y0+.06+y+h/2,z,ici);p(.56,.09,.44,-.4,0,.66,krem);p(.52,.08,.42,-.4,.095,.66,siyah);p(.6,.1,.46,.36,0,.66,bej);p(.5,.07,.36,.36,.105,.66,vizon);p(.62,.13,.5,-.36,0,.08,bej,.05);p(.58,.11,.5,.38,0,.08,krem,.05)}
/* başlık: sırt, iki yan kanat, on bir dilim */
{const h=1.2,y=.09+h/2,z=-L/2-.075;par(kutu(W+.13,h,.07,.03,4),vizon,0,y,z-.02,bas);for(const s of[-1,1])par(kutu(.07,h+.012,.17,.032,4),vizon,s*(W/2+.045),y+.004,z+.03,bas);const n=11,w=(W+.02)/n;for(let i=0;i<n;i++)par(kutu(w-.0015,h-.02,.115,.05,4),vizon,(i-(n-1)/2)*w,y+.002,z+.035,bas)}
/* kapak + yatak: baş ucundan menteşeli */
const M=V(0,Y0+YH,-.94);kap.position.copy(M);const kx=.94;
par(kutu(W-.012,.034,L-.03,.012,6),vizon,0,.02,kx,yat);par(kutu(W-.03,.235,L-.05,.062,14,.012),krem,0,.152,kx,yat);
const kf=new T.Group;kap.add(kf);{const x=.74,a=.02,b=1.86,y=-.012;boru(V(-x,y,a),V(x,y,a),celik,kf);boru(V(-x,y,b),V(x,y,b),celik,kf);boru(V(-x,y,a),V(-x,y,b),celik,kf);boru(V(x,y,a),V(x,y,b),celik,kf);for(let i=1;i<8;i++)boru(V(-x,y,a+(b-a)*i/8),V(x,y,a+(b-a)*i/8),celik,kf,.024);boru(V(0,y-.02,a),V(0,y-.02,b),celik,kf,.026)}
{const e=par(sal(),siyah,0,0,kx+.12,sus);e.position.y=0;const y=(w,h,t,m,x,yy,z,rx,rz,s)=>{const o=par(yastik(w,h,t*1.35,s),m,x,yy,z,sus);o.rotation.set(rx,0,rz)};
 y(.76,.5,.2,bej,-.39,.5,.13,-.36,.03,1);y(.76,.5,.2,bej,.39,.5,.13,-.36,-.035,4);y(.64,.35,.17,siyah,-.37,.43,.32,-.62,-.02,2);y(.64,.35,.17,siyah,.37,.43,.32,-.62,.03,6)}
/* amortisörler */
const am=[-1,1].map(s=>{const g=G(),a=par(new T.CylinderGeometry(.014,.014,1,16),kara,0,0,0,g),b=par(new T.CylinderGeometry(.007,.007,1,12),celik,0,0,0,g);return{s,g,a,b}}),UP=V(0,1,0);
function amort(){am.forEach(({s,g,a,b})=>{const A=V(s*.71,Y0+.1,-.42),B=kap.localToWorld(V(s*.71,-.02,.98)),d=B.clone().sub(A),l=d.length();d.normalize();const q=new T.Quaternion().setFromUnitVectors(UP,d),al=Math.min(.42,l*.6);a.quaternion.copy(q);b.quaternion.copy(q);a.scale.y=al;a.position.copy(A).addScaledVector(d,al/2);b.scale.y=l;b.position.copy(A).addScaledVector(d,l/2)})}
/* zemin gölgesi */
{const z=new T.Mesh(new T.PlaneGeometry(14,14),new T.ShadowMaterial({opacity:.13,color:'#2a1a0c'}));z.rotation.x=-Math.PI/2;z.receiveShadow=true;S.add(z);const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.filter='blur(16px)';x.fillStyle='#24160a';x.fillRect(50,46,156,164);const m=new T.Mesh(new T.PlaneGeometry(2.75,3.4),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,opacity:.42,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(0,.002,-.03);S.add(m)}

/* ---- aşamalar ---- kamera: az, yükseklik açısı, uzaklık, hedef; parçalar: üst kalkış, süs, başlık, kaplama, kapak açısı ---- */
const A=[
 {az:33,el:15,d:7,x:0,y:.5,z:-.05,yat:0,sus:0,bas:0,kab:1,ac:0,kay:-1},
 {az:-34,el:21,d:6.1,x:0,y:.3,z:0,yat:2.6,sus:0,bas:2.6,kab:0,ac:0,kay:1},
 {az:24,el:17,d:7,x:0,y:.68,z:.05,yat:0,sus:2.6,bas:0,kab:1,ac:.62,kay:-1},
 {az:27,el:10,d:4.5,x:0,y:.8,z:-.9,yat:0,sus:2.6,bas:0,kab:1,ac:0,kay:1},
 {az:42,el:20,d:7,x:0,y:.5,z:0,yat:0,sus:0,bas:0,kab:1,ac:0,kay:-1}];
const film=document.getElementById('yapim'),kes=[...film.querySelectorAll('.k')];
let W0=0,H0=0,cur=0,hed=0,dn=0,dnH=0,raf=0,az=0;
function oku(){let t=0;const o=scrollY+64;for(let i=0;i<kes.length-1;i++){const a=film.offsetTop+kes[i].offsetTop,b=kes[i].offsetHeight;if(o>=a)t=i+sm(.34,1,(o-a)/b)}hed=t}
function kur(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h||(w===W0&&h===H0))return;W0=w;H0=h;R.setPixelRatio(Math.min(devicePixelRatio||1,w<861?1.8:2));R.setSize(w,h,false);cam.aspect=w/h;iste()}
let onc='';
function ciz(){raf=0;cur+=(hed-cur)*.16;dn+=(dnH-dn)*.18;const dur=Math.abs(hed-cur)<.0006&&Math.abs(dnH-dn)<.0006;if(dur){cur=hed;dn=dnH}
  const i=Math.min(A.length-2,Math.floor(cur)),f=cur-i,a=A[i],b=A[i+1],k=n=>a[n]+(b[n]-a[n])*f,ge=(n,x,y)=>a[n]+(b[n]-a[n])*sm(x,y,f);
  yat.position.y=ge('yat',i?.35:0,i?1:.75);yat.visible=yat.position.y<2.45;sus.position.y=i===1||i===2?2.6:i===3?2.6*(1-sm(.1,.75,f)):0;sus.visible=sus.position.y<2.45;bas.position.y=ge('bas',i?.25:0,i?.85:.7);bas.visible=bas.position.y<2.45;
  const kb=i===0?1-sm(.35,.95,f):i===1?sm(.05,.6,f):1;kab.scale.y=Math.max(.001,kb);kab.visible=kb>.01;taban.scale.set(Math.max(.001,kb),1,Math.max(.001,kb));taban.visible=kb>.01;ici.visible=i===1?f>.3:i===2;ici.scale.setScalar(i===1?Math.max(.001,sm(.3,.75,f)):1);
  const ac=i===1?.62*sm(.4,1,f):i===2?.62*(1-sm(0,.45,f)):0;kap.rotation.x=-ac;kap.position.z=M.z+ac*.24;kap.updateMatrixWorld(true);am.forEach(o=>o.g.visible=ac>.02||kb<.5);amort();
  const dar=W0/H0<1,g0=(k('az')+dn*57.3)*Math.PI/180,e0=k('el')*Math.PI/180;let D=k('d');if(dar)D=Math.max(D,D*(D<5?.8:.98)*.88/(W0/H0));else D*=Math.max(1,1.5/(W0/H0));
  cam.position.set(k('x')+D*Math.sin(g0)*Math.cos(e0),k('y')+D*Math.sin(e0),k('z')+D*Math.cos(g0)*Math.cos(e0));cam.lookAt(k('x'),k('y'),k('z'));
  const kx2=dar?0:k('kay')*W0*.2,ky=dar?H0*(cur<1?.07+.05*cur:cur>3?.12+.035*(cur-3):.12):-H0*.015;cam.setViewOffset(W0,H0,kx2,ky,W0,H0);
  const im=[cur.toFixed(3)].join();if(im!==onc){R.shadowMap.needsUpdate=true;onc=im}R.render(S,cam);if(!dur)iste()}
function iste(){raf||=requestAnimationFrame(ciz)}
addEventListener('scroll',()=>{oku();dnH*=.9;if(Math.abs(hed-cur)>.0006||Math.abs(dnH)>.001)iste()},{passive:true});
let px=null;cv.addEventListener('pointerdown',e=>{px=e.clientX;cv.setPointerCapture?.(e.pointerId)});cv.addEventListener('pointermove',e=>{if(px===null)return;dnH-=(e.clientX-px)*.0085;px=e.clientX;iste()});['pointerup','pointercancel'].forEach(t=>cv.addEventListener(t,()=>px=null));
cv.addEventListener('webglcontextrestored',()=>{onc='';iste()});
const ro=new ResizeObserver(()=>{kur();oku();iste()});ro.observe(cv);oku();cur=hed;kur();not.remove();
}}
