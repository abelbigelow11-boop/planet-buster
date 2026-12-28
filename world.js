// Planet, props, effects and model building (three.js)
const T=THREE,V3=T.Vector3,R0=100,N=88,CORE=20;
const canvas=document.getElementById('c');
const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
const scene=new T.Scene(),shop=new T.Scene();
scene.background=new T.Color('#260812');shop.background=new T.Color('#7ccbd6');
const cam=new T.PerspectiveCamera(50,1,.5,2500);
const sun=new T.DirectionalLight('#fff3dc',.95);scene.add(sun,sun.target,new T.HemisphereLight('#ffffff','#7a5a78',.55));
const sLight=new T.DirectionalLight('#fff3dc',.7);sLight.position.set(6,12,8);shop.add(sLight,new T.HemisphereLight('#fff','#5a8a90',.42));

// ---------- noise
const h3=(x,y,z)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);n=Math.imul(n^(n>>>13),1103515245);return((n^(n>>>16))>>>0)/4294967295};
const sm=t=>t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function noise(x,y,z){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=sm(x-i),v=sm(y-j),w=sm(z-k);
 const f=(a,b,c)=>h3(i+a,j+b,k+c);
 return lerp(lerp(lerp(f(0,0,0),f(1,0,0),u),lerp(f(0,1,0),f(1,1,0),u),v),lerp(lerp(f(0,0,1),f(1,0,1),u),lerp(f(0,1,1),f(1,1,1),u),v),w)*2-1}
const fbm=(x,y,z)=>noise(x,y,z)*.55+noise(x*2.1,y*2.1,z*2.1)*.28+noise(x*4.3,y*4.3,z*4.3)*.17;

// ---------- planet: a cube folded into a ball; dig[] holds how deep each point is blasted
const S=N+1,VN=6*S*S,dirs=new Float32Array(VN*3),base=new Float32Array(VN),dig=new Float32Array(VN),baseCol=new Float32Array(VN*3);
const FACE=[[0,1,2,1],[0,2,1,-1],[1,2,0,1],[1,0,2,-1],[2,0,1,1],[2,1,0,-1]]; // main axis, u axis, v axis, sign
const pg=new T.BufferGeometry(),pos=new Float32Array(VN*3),col=new Float32Array(VN*3),heat=new Float32Array(VN);
{const ix=[];let v=0;
 FACE.forEach(([a,b,c,s],f)=>{for(let j=0;j<S;j++)for(let i=0;i<S;i++,v++){
  const d=[0,0,0];d[a]=s;d[b]=Math.tan((i/N*2-1)*Math.PI/4);d[c]=Math.tan((j/N*2-1)*Math.PI/4);
  const l=Math.hypot(...d);for(let q=0;q<3;q++)dirs[v*3+q]=d[q]/l;
  if(i<N&&j<N)ix.push(v,v+1,v+S+1,v,v+S+1,v+S)}});
 // make every triangle face outward
 for(let t=0;t<ix.length;t+=3){const p=k=>new V3().fromArray(dirs,ix[t+k]*3),a=p(0);if(p(1).sub(a).cross(p(2).sub(a)).dot(a)<0){const x=ix[t+1];ix[t+1]=ix[t+2];ix[t+2]=x}}
 pg.setIndex(ix);
 for(const[n,a,s]of[['position',pos,3],['color',col,3],['heat',heat,1]])pg.setAttribute(n,new T.BufferAttribute(a,s).setUsage(T.DynamicDrawUsage));
 pg.boundingSphere=new T.Sphere(new V3(),130)}
const pmat=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
pmat.onBeforeCompile=s=>{
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float heat;varying float vHeat;').replace('#include <begin_vertex>','#include <begin_vertex>\nvHeat=heat;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vHeat;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vColor.rgb*vHeat;')};
const planet=new T.Mesh(pg,pmat);scene.add(planet);
function vIndex(d){const a=[d.x,d.y,d.z];let m=0;if(Math.abs(a[1])>Math.abs(a[m]))m=1;if(Math.abs(a[2])>Math.abs(a[m]))m=2;
 const s=Math.sign(a[m])||1,f=FACE.findIndex(q=>q[0]===m&&q[3]===s),F=FACE[f],k=Math.abs(a[m]);
 const g=q=>clamp(Math.round((Math.atan(a[q]/k)*4/Math.PI+1)/2*N),0,N);
 return f*S*S+g(F[2])*S+g(F[1])}
const ground=d=>{const i=vIndex(d);return Math.max(CORE,R0+base[i]-dig[i])};
const LAY=[['#5a4038',.35],['#4a3a44',8],['#6b4258',16],['#c43a18',25],['#ff8a1e',42],['#fff0a0',62],['#ffffff',80]].map(([c,d])=>[new T.Color(c),d]);
const tc=new T.Color();
function paint(i){const d=dig[i],r=Math.max(CORE,R0+base[i]-d);
 for(let q=0;q<3;q++)pos[i*3+q]=dirs[i*3+q]*r;
 if(d<=0){col[i*3]=baseCol[i*3];col[i*3+1]=baseCol[i*3+1];col[i*3+2]=baseCol[i*3+2];heat[i]=0;return}
 let k=0;while(k<LAY.length-1&&d>LAY[k+1][1])k++;
 if(d<LAY[0][1]){tc.setRGB(baseCol[i*3],baseCol[i*3+1],baseCol[i*3+2]).lerp(LAY[0][0],d/LAY[0][1])}
 else{tc.copy(LAY[k][0]);if(k<LAY.length-1)tc.lerp(LAY[k+1][0],clamp((d-LAY[k][1])/(LAY[k+1][1]-LAY[k][1]),0,1))}
 const n=.9+.2*h3(Math.round(dirs[i*3]*999),Math.round(dirs[i*3+1]*999),Math.round(dirs[i*3+2]*999));
 col[i*3]=tc.r*n;col[i*3+1]=tc.g*n;col[i*3+2]=tc.b*n;heat[i]=clamp((d-17)/14,0,.75)}
const touch=()=>{for(const k of['position','color','heat'])pg.attributes[k].needsUpdate=true};
const vol=i=>{const a=R0+base[i],r=Math.max(CORE,a-dig[i]);return 1-(r/a)**3};
let removed=0;
const LAYERS=[[0,8,{s:.04,p:.027}],[8,25,{s:.03,p:.02,c:.012}],[25,55,{s:.02,p:.015,c:.008,u:.006}],[55,90,{s:.01,u:.007,a:.004}]],AREA=4*Math.PI*1e4/VN;
// Blast a hole. Returns resources knocked loose.
function crater(d,R,D){const loot={},lim=(R*1.3/R0)**2,x=d.x,y=d.y,z=d.z;
 for(let i=0;i<VN;i++){const a=dirs[i*3]-x,b=dirs[i*3+1]-y,c=dirs[i*3+2]-z,q=a*a+b*b+c*c;if(q>lim)continue;
  const t=Math.sqrt(q)*R0/R,o=dig[i],v0=vol(i);
  if(t<1){const n=Math.min(o+D*(1-t*t)*(.85+.3*h3(Math.round(dirs[i*3]*999),Math.round(dirs[i*3+1]*999),7)),R0+base[i]-CORE);
   if(n<=o)continue;dig[i]=n;
   for(const[lo,hi,r]of LAYERS){const m=Math.min(n,hi)-Math.max(o,lo,0);if(m>0){for(const k in r)loot[k]=(loot[k]||0)+m*r[k]*AREA;if(hi<60)loot[curP.mat]=(loot[curP.mat]||0)+m*.005*AREA}}
  }else if(o<1)dig[i]=Math.max(o,.01+.34*(1.3-t)/.3);
  removed+=(vol(i)-v0)/VN;paint(i)}
 touch();return loot}

// ---------- things standing on the planet
const PROPN={tree:420,rock:120,gem:60,tank:36,bot:30,gun:22,gen:7},props=[],pm={},M=new T.Matrix4(),Q=new T.Quaternion(),UP=new V3(0,1,0),ONE=new V3(1,1,1);
function merge(parts){const p=[],c=[];for(const[g0,color,x=0,y=0,z=0]of parts){const g=(g0.index?g0.toNonIndexed():g0),a=g.attributes.position,k=new T.Color(color);
  for(let i=0;i<a.count;i++){p.push(a.getX(i)+x,a.getY(i)+y,a.getZ(i)+z);c.push(k.r,k.g,k.b)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g}
const cyl=(a,b,h,n=8)=>new T.CylinderGeometry(a,b,h,n),box=(x,y,z)=>new T.BoxGeometry(x,y,z),ico=(r,d=0)=>new T.IcosahedronGeometry(r,d),flat=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
const DECO={
 cheese:c=>[[cyl(1.3,1.3,1.1,3),c[5],0,.55],[ico(.28,1),'#e8a01a',.2,1.1,.3],[ico(.2,1),'#e8a01a',-.4,1.1,-.1],[cyl(.05,.05,1.6,4),'#c9905a',0,1.8],[ico(.22,1),'#e8363c',0,2.6]],
 grave:()=>[[box(1.5,1.7,.4),'#9a96ac',0,.85],[cyl(.75,.75,.4,12).rotateX(Math.PI/2),'#9a96ac',0,1.7],[box(.2,.9,.1),'#55506a',0,1.4,.2],[box(.6,.2,.1),'#55506a',0,1.55,.2],[box(1.7,.25,1.4),'#4a3a34',0,.1,.7]],
 antenna:()=>[[box(1.5,.6,1.5),'#5d6b82',0,.3],[cyl(.12,.2,2.6,6),'#cfd6de',0,1.7],[cyl(.9,.15,.5,10),'#e6edf5',0,2.6],[ico(.25,1),'#ff5a4a',0,3.4],[cyl(.7,.7,.25,8).rotateX(Math.PI/2),'#ffc23c',.9,.7,.5]],
 disco:()=>[[cyl(.09,.09,2,5),'#fff',0,1],[ico(.9,1),'#f5f5ff',0,2.7],...[0,1,2,3,4,5].map(i=>[box(.35,.35,.35),['#ff4fa3','#ffd84a','#4fd0ff','#5cf08a','#9a5cff','#ff8a2e'][i],Math.cos(i*1.05)*.8,2.4+(i%3)*.35,Math.sin(i*1.05)*.8])],
 palm:c=>[[cyl(.16,.3,2.8,6),'#8a5f34',0,1.4],...[0,1,2,3,4,5].map(i=>[cyl(0,.42,2.1,4).scale(1,1,.3).rotateX(1.95).rotateY(i*1.047),i%2?c[5]:'#5fc04a',Math.sin(i*1.047)*.9,2.6,Math.cos(i*1.047)*.9]),[ico(.26,1),'#7a4a24',.25,2.6,.2]],
 mushroom:c=>[[cyl(.28,.4,1.6,7),'#efe6cc',0,.8],[new T.SphereGeometry(1.2,10,5,0,6.3,0,1.6),c[5],0,1.4],[ico(.24),'#ffe9ff',.55,2.3,.4],[ico(.2),'#ffe9ff',-.5,2.35,-.3],[ico(.18),'#ffe9ff',0,2.55,.2],[cyl(.12,.16,.7,6),'#efe6cc',1.3,.35,.3],[new T.SphereGeometry(.5,8,4,0,6.3,0,1.6),'#c9d84a',1.3,.6,.3]],
 spike:()=>[[cyl(0,.6,3.8,4),'#3a2a68',0,1.9],[cyl(0,.35,2.2,4),'#4d3a88',.8,1.1,.2],[ico(.3),'#d9a8ff',0,4.1],[ico(.18),'#d9a8ff',.8,2.5,.2]]};
const CRIT={palm:()=>[[ico(1.3,1).scale(1,.85,1.5),'#6fbf4a',0,1.9],[cyl(.32,.55,2.2,7).rotateX(.5),'#6fbf4a',0,3.2,1.9],[box(.7,.6,1.1),'#7fd055',0,4.4,2.7],[cyl(0,.5,2.6,6).rotateX(-1.9),'#6fbf4a',0,1.7,-2.6],...[-1,1].flatMap(s=>[[cyl(.3,.35,1.3,6),'#5aa83a',s*.7,.6,.8],[cyl(.3,.35,1.3,6),'#5aa83a',s*.7,.6,-.8],[ico(.13),'#111',s*.36,4.6,2.9]]),...[0,1,2,3].map(i=>[cyl(0,.3,.7,4),'#ff8a2e',0,3.1-Math.abs(i-1.5)*.2,.9-i*.7])],
 grave:()=>[[cyl(1,1.2,1.8,10),'#f2fffa',0,2.2],[new T.SphereGeometry(1,10,6),'#f2fffa',0,3.1],...[-1,1].map(s=>[ico(.2,1),'#221a3a',s*.35,3.3,.9]),[ico(.17,1),'#221a3a',0,2.9,1],...[0,1,2,3,4].map(i=>[ico(.4,1),'#f2fffa',Math.cos(i*1.26)*.85,1.3,Math.sin(i*1.26)*.85])]};
const propGeo=(c,k)=>({tree:DECO[k]?merge(DECO[k](c)):merge([[cyl(.25,.35,1.2,5),'#6b4a30',0,.5],[cyl(0,1.3,2.2,6),c[5],0,2],[cyl(0,1,1.8,6),c[5],0,3.1]]),
 rock:merge([[ico(1.5),'#8c8590',0,.5],[ico(.9),'#a39ca8',1.3,.3,.4]]),
 gem:merge([[cyl(0,.6,3,5),'#5fe3ff',0,1.5],[cyl(0,.45,2,5),'#a5f2ff',.8,1,.3],[cyl(0,.4,1.6,5),'#35b8e0',-.6,.8,.5]]),
 tank:merge([[cyl(1.3,1.3,2.4,10),'#e8363c',0,1.2],[cyl(1.35,1.35,.4,10),'#ffffff',0,1.3],[cyl(.3,.3,.7,6),'#444444',0,2.7]]),
 bot:CRIT[k]?merge(CRIT[k]()):merge([[box(2.4,2,2),'#c8ccd4',0,1.6],[box(1.6,1.2,1.4),'#eef0f4',0,3.2],[box(1.1,.35,.1),'#e8363c',0,3.3,.75],[cyl(.06,.06,1,4),'#444444',0,4.2],[ico(.2),'#ffd84a',0,4.8]]),
 gun:merge([[cyl(1.5,1.8,.8,8),'#4a4452',0,.4],[box(1.5,1,1.5),'#e8363c',0,1.3],...[-.5,.5].flatMap(x=>[[cyl(.38,.38,2.6,8).rotateX(.5),'#f5f5f0',x,2.4,.3],[cyl(0,.38,.8,8).rotateX(.5),'#ffc23c',x,3.85,1.1]])]),
 gen:merge([[cyl(1.3,1.7,.7,8),'#3b4a6a',0,.35],[cyl(.35,.6,3.6,8),'#cfd6de',0,2.2],[ico(1,1),'#5ff4ff',0,4.6],...[0,1,2].map(i=>[box(.25,2.2,.25),'#5ff4ff',Math.cos(i*2.09)*1.3,1.4,Math.sin(i*2.09)*1.3])])});
function setProp(o){M.compose(o.d.clone().multiplyScalar(ground(o.d)-.1),Q.setFromUnitVectors(UP,o.d),ONE.clone().multiplyScalar(o.dead?0:o.s));pm[o.k].setMatrixAt(o.i,M);pm[o.k].instanceMatrix.needsUpdate=true}
let curP=null;
function makePlanet(idx,saved){curP=planetOf(idx);const seed=idx*37.7+3,C=curP.col.map(c=>new T.Color(c));dig.fill(0);const st=curP.style,cell=st==='tiles'?11:6,holes=st==='holes'?[...Array(90)].map((_,i)=>{const z=h3(i,1,seed|0)*2-1,a=h3(i,2,seed|0)*6.283,r=Math.sqrt(1-z*z);return[r*Math.cos(a),z,r*Math.sin(a),.05+h3(i,3,9)*.11]}):[];
 for(let i=0;i<VN;i++){const x=dirs[i*3],y=dirs[i*3+1],z=dirs[i*3+2];
  let h=fbm(x*1.7+seed,y*1.7+seed*2,z*1.7)*1.7-curP.sea;const n=noise(x*9+seed,y*9,z*9);
  const m=Math.max(0,fbm(x*3+seed,y*3,z*3+9)-.12)*20;
  if(h<0){base[i]=0;tc.copy(C[0]).multiplyScalar(1+clamp(h,-.5,0)*.45)}
  else{base[i]=.5+h*2+m*Math.min(1,h*5);tc.copy(h<.07?C[1]:base[i]>7?C[4]:base[i]>3.6?C[3]:C[2]);tc.multiplyScalar(.95+n*.07)}
  if(st==='holes'){base[i]=Math.max(base[i],2.5);for(const o of holes){const q=Math.hypot(x-o[0],y-o[1],z-o[2])/o[3];if(q<1){base[i]-=o[3]*75*Math.sqrt(1-q*q);tc.copy(C[0]).multiplyScalar(.75+q*.3)}}}
  else if(st==='stripes'){if(h>=0)tc.copy(C[[2,1,2,3,5][Math.floor((y*7+noise(x*2+seed,y*2,z*2)*.7+20))%5]]).multiplyScalar(.96+n*.06)}
  else if(st){const p=[x,y,z].map(v=>(v+1)*cell),g=p.map(Math.floor),r=h3(g[0]+seed|0,g[1],g[2]),r2=h3(g[2],g[0]+seed|0,g[1]);
   if(st==='tiles'){base[i]=r*1.6+.5;tc.copy(C[r2*6|0]).multiplyScalar(.85+r*.15)}
   else{base[i]=.5+(r*4|0)*1.7;tc.copy(r2<.07?C[1]:r2<.13?C[5]:C[2+(r2*17%3|0)]);if(p.some((v,k)=>Math.abs([x,y,z][k])<.8&&v-g[k]<.12))tc.copy(C[0])}}
  baseCol.set([tc.r,tc.g,tc.b],i*3)}
 if(saved)for(let i=0;i<VN;i++)dig[i]=saved[i]*.32;
 removed=0;for(let i=0;i<VN;i++){paint(i);removed+=vol(i)/VN}touch();
 for(const k in pm){scene.remove(pm[k]);pm[k].geometry.dispose()}props.length=0;const G=propGeo(curP.col,curP.deco);let s=idx*1000+1;const rnd=()=>h3(s++,17,5);
 for(const k in PROPN){pm[k]=new T.InstancedMesh(k==='gun'?gunGeo(curP.mat):G[k],flat,PROPN[k]);pm[k].frustumCulled=false;scene.add(pm[k]);
  for(let i=0;i<PROPN[k];i++){let d,t=0;do{const z=rnd()*2-1,a=rnd()*6.283,r=Math.sqrt(1-z*z);d=new V3(r*Math.cos(a),z,r*Math.sin(a))}while(base[vIndex(d)]<.4&&t++<30);
   const o={k,i,d,s:.75+rnd()*.7};o.dead=dig[vIndex(d)]>.32||(k==='gun'&&i>=8+idx)||(k==='gen'&&i>=3+idx/2);if(k==='gun'||k==='gen')o.s=1.25;props.push(o);setProp(o)}}
 planet.visible=true;clouds.visible=true;for(const b of balloons)b.t=0}

// ---------- sky
let stars;
{const p=[];for(let i=0;i<1400;i++){const v=new V3().randomDirection().multiplyScalar(900+Math.random()*500);p.push(v.x,v.y,v.z)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));stars=new T.Points(g,new T.PointsMaterial({color:'#ffe9d8',size:2,sizeAttenuation:false}));scene.add(stars)}
const halo=new T.Mesh(new T.SphereGeometry(116,48,32),new T.ShaderMaterial({transparent:true,side:T.BackSide,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:'varying vec3 n;varying vec3 p;void main(){n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);p=normalize(m.xyz);gl_Position=projectionMatrix*m;}',
 fragmentShader:'varying vec3 n;varying vec3 p;void main(){float f=pow(clamp(dot(n,p),0.,1.),2.5);gl_FragColor=vec4(.55,.8,1.,1.)*f*1.3;}'}));scene.add(halo);
const clouds=new T.InstancedMesh(ico(1,1),new T.MeshLambertMaterial({color:'#ffffff',flatShading:true}),130);clouds.frustumCulled=false;scene.add(clouds);
{let i=0;for(let c=0;c<26;c++){const d=new V3().randomDirection(),t=new V3().randomDirection().cross(d).normalize();for(let k=0;k<5;k++,i++){const r=3.4-Math.abs(k-2)*.9;
 M.compose(d.clone().multiplyScalar(113).addScaledVector(t,(k-2)*3.2),Q.setFromUnitVectors(UP,d),new V3(r,r*.6,r));clouds.setMatrixAt(i,M)}}}
const std=c=>new T.MeshLambertMaterial({color:c,flatShading:true});
const mesh=(g,c,x=0,y=0,z=0,p)=>{const m=new T.Mesh(g,typeof c==='string'?std(c):c);m.position.set(x,y,z);p&&p.add(m);return m};
const balloons=[...Array(14)].map((_,i)=>{const g=new T.Group();mesh(ico(2.4,1),PAINT[i%6],0,3.6,0,g);mesh(box(1.8,1.8,1.8),'#b07a42',0,-.6,0,g);mesh(cyl(.08,.08,1.6,4),'#fff',0,.9,0,g);g.scale.setScalar(.9);scene.add(g);return{g,d:new V3().randomDirection(),t:0}});

// ---------- particles: lit chunks (smoke, dirt) and glowing fire
const PN=900;function pool(mat){const m=new T.InstancedMesh(ico(1),mat,PN);m.frustumCulled=false;m.setColorAt(0,new T.Color());scene.add(m);M.makeScale(0,0,0);for(let i=0;i<PN;i++)m.setMatrixAt(i,M);return{m,a:Array(PN).fill(null),n:0}}
const solid=pool(new T.MeshLambertMaterial({flatShading:true})),fire=pool(new T.MeshBasicMaterial());
const puff=(p,o)=>{const i=p.n=(p.n+1)%PN;p.a[i]={t:0,...o,rot:new T.Euler(Math.random()*6,Math.random()*6,0)};p.m.setColorAt(i,tc.set(o.c));p.m.instanceColor.needsUpdate=true};
function stepPool(p,dt){for(let i=0;i<PN;i++){const o=p.a[i];if(!o)continue;o.t+=dt;const k=o.t/o.life;
  if(k>=1){p.a[i]=null;M.makeScale(0,0,0);p.m.setMatrixAt(i,M);continue}
  if(o.g)o.v.addScaledVector(o.p,-o.g*dt/o.p.length());else o.v.multiplyScalar(1-1.6*dt);
  o.p.addScaledVector(o.v,dt);if(o.g){o.rot.x+=dt*4;if(!o.free&&o.p.lengthSq()<R0*R0*.9)o.v.multiplyScalar(.5)}
  const s=o.s*(o.g?1-k*k:Math.min(1,o.t*9/o.life)*(1-k**3));M.compose(o.p,Q.setFromEuler(o.rot),ONE.clone().multiplyScalar(s));p.m.setMatrixAt(i,M)}
 p.m.instanceMatrix.needsUpdate=true}
const rings=[...Array(10)].map(()=>{const m=new T.Mesh(new T.RingGeometry(.86,1,48),new T.MeshBasicMaterial({color:'#fff',transparent:true,side:T.DoubleSide,depthWrite:false}));m.visible=false;scene.add(m);return{m,t:9,r:1}});let rn=0;
const FZ=new V3(0,0,1);
function boomFx(d,R,color){const at=d.clone().multiplyScalar(ground(d)),n=clamp(8+R*.7,10,46)|0,rv=()=>new V3().randomDirection();
 for(let i=0;i<n;i++){const v=rv().addScaledVector(d,.9);
  puff(fire,{p:at.clone().addScaledVector(rv(),R*.2),v:v.clone().multiplyScalar(R*.9*Math.random()),s:R*(.16+Math.random()*.2),life:.45+R*.012+Math.random()*.4,c:['#ffffff','#ffe27a','#ffa52e','#ff5a1f',color][i%5]});
  puff(solid,{p:at.clone().addScaledVector(rv(),R*.25),v:v.clone().multiplyScalar(R*.7*Math.random()).addScaledVector(d,R*.35),s:R*(.12+Math.random()*.17),life:1.3+R*.025+Math.random(),c:['#5a4a50','#7d6a6c','#3f3138'][i%3]});
  puff(solid,{p:at.clone(),v:rv().addScaledVector(d,1.3).multiplyScalar(12+R*.8*Math.random()),s:.35+R*.03,life:1.8,g:34,c:['#6b4a30','#8a6a50','#c9a06a'][i%3]})}
 if(R>26)for(let i=0;i<34;i++){const top=i>12,a=rv().projectOnPlane(d).normalize(),h=top?R*1.1:R*i/13; // mushroom cloud
  puff(i%3?solid:fire,{p:at.clone().addScaledVector(d,h*.5).addScaledVector(a,top?R*.3:R*.08),v:d.clone().multiplyScalar(h*.75).addScaledVector(a,top?R*.4:0),s:top?R*.26:R*.17,life:2.6+R*.02,c:i%3?(top?'#e0c4b4':'#a88a80'):'#ff9a3c'})}
 const r=rings[rn++%10];r.t=0;r.r=R*1.9;r.m.visible=true;r.m.position.copy(at).addScaledVector(d,1.5);r.m.quaternion.setFromUnitVectors(FZ,d)}
function stepFx(dt){stepPool(solid,dt);stepPool(fire,dt);for(const r of rings)if(r.m.visible){r.t+=dt;const k=r.t/.7;if(k>1)r.m.visible=false;else{r.m.scale.setScalar(r.r*Math.sqrt(k)+.1);r.m.material.opacity=1-k}}
 clouds.rotation.y+=dt*.012}
const target=new T.Mesh(new T.RingGeometry(.9,1,48),new T.MeshBasicMaterial({color:'#ffd84a',side:T.DoubleSide,depthTest:false,transparent:true}));target.renderOrder=5;target.visible=false;scene.add(target);
{const dot=new T.Mesh(new T.CircleGeometry(.12,16),target.material);dot.renderOrder=5;target.add(dot)}
function aim(d,r,up){target.visible=true;target.position.copy(d).multiplyScalar((up||ground(d))+1);target.quaternion.setFromUnitVectors(FZ,d);target.scale.setScalar(r)}

// ---------- bomb and plane models (nose points along +z)
const along=(g)=>g.rotateX(Math.PI/2);
function bombModel(b){if(b.x){const g=new T.Group(),k=specModel(b.x,b);k.scale.setScalar([.75,.9,1.05,1.2,1.35][b.c]);g.add(k);return g}
 const g=new T.Group(),band=MAT[b.h].col,c=FILL[b.f].col,dark='#3b3440',has=m=>b.m.includes(m);let L=2,W=.7;
 if(b.c===0){for(const[x,y]of[[-.33,-.2],[.33,-.2],[0,.36]]){mesh(along(cyl(.33,.33,2,10)),c,x,y,0,g);mesh(along(cyl(.05,.05,.5,5)),'#fff',x,y,1.2,g)}mesh(along(cyl(.76,.76,.25,12)),b.h?band:'#e9d3a0',0,0,.3,g);mesh(ico(.14),'#ffd84a',0,.36,1.5,g);return g}
 W=[0,.6,1,1.1,1.45][b.c];L=[0,1.8,1.9,3.2,3.6][b.c];
 mesh(along(cyl(W,W,L,14)),c,0,0,0,g);mesh(along(cyl(W*1.04,W*1.04,L*(b.h?.36:.14),14)),band,0,0,L*.12,g);if(b.h)for(let i=0;i<7;i++)mesh(ico(W*.17),band,Math.cos(i*.9)*W*1.03,Math.sin(i*.9)*W*1.03,L*(.12+.1*(i%3-1)),g);
 const nose=new T.SphereGeometry(W,14,8);mesh(nose,dark,0,0,L/2,g).scale.z=.9;mesh(along(cyl(W,W*.45,L*.4,14)),dark,0,0,-L*.7,g);
 for(let i=0;i<4;i++){const f=mesh(box(.12,W*1.25,W*.9),'#fff',0,0,-L*.78,g);f.rotation.z=i*Math.PI/2+.785;f.translateY(W*.75)}
 if(b.c===4){mesh(new T.TorusGeometry(W*1.05,.14,6,20),'#ffd84a',0,0,-L*.2,g);for(const x of[-.45,.45]){mesh(ico(.27,1),'#fff',x,.55,L/2+W*.72,g);mesh(ico(.13,1),'#111',x,.55,L/2+W*.92,g)}}
 if(has('drill'))mesh(along(cyl(0,W*.62,W*1.6,7)),'#cfd6de',0,0,L/2+W*1.35,g);
 if(has('magnet')){const t=mesh(new T.TorusGeometry(W*.6,W*.2,6,14,Math.PI),'#e8363c',0,W*1.05,-L*.1,g);t.rotation.y=Math.PI/2;for(const s of[-1,1])mesh(box(W*.42,W*.35,W*.42),'#fff',0,W*1.05,-L*.1+s*W*.6,g)}
 if(has('cluster'))for(let i=0;i<6;i++)mesh(ico(W*.3,1),'#ffd84a',Math.cos(i*1.047)*W*1.05,Math.sin(i*1.047)*W*1.05,-L*.28,g);
 if(has('fire'))for(let i=0;i<5;i++)mesh(along(cyl(0,W*.2,W*.7,5)).rotateX(Math.PI),i%2?'#ff7a1f':'#ffd84a',Math.cos(i*1.256)*W*.35,Math.sin(i*1.256)*W*.35,-L*.98,g);
 if(has('bounce')){const pts=[];for(let i=0;i<50;i++)pts.push(new V3(Math.cos(i*.6)*W*1.2,Math.sin(i*.6)*W*1.2,-.4+i*.022));mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),90,.06,5),'#dfe5ea',0,0,0,g)}
 if(has('echo'))mesh(along(cyl(W*.38,W*.38,L*.6,8)),'#5fe3ff',0,-W*1.15,0,g);
 return g}
function specModel(x,b){if(x>=100)return inventModel(x,b);const g=new T.Group(),c=FILL[b.f].col,tr=b.h?MAT[b.h].col:c,ball=(r,k,X,Y,Z)=>mesh(new T.SphereGeometry(r,16,11),k,X,Y,Z,g),eye=(X,Y,Z,r=.2)=>{ball(r,'#fff',X,Y,Z);ball(r*.55,'#111',X*1.05,Y,Z+r*.62)};
 if(x===1){const a=ball(1.1,'#ffd21f',0,-.2,-.2);a.scale.set(1,.85,1.3);ball(.75,'#ffd21f',0,1,.65);const k=mesh(along(cyl(.12,.36,.75,8)),'#ff7a1f',0,.88,1.55,g);k.scale.y=.5;for(const s of[-1,1]){eye(s*.36,1.25,1.22,.17);ball(.6,'#f2b90f',s*.95,-.1,-.3).scale.set(.35,.6,1.2);mesh(box(.6,.14,.9),'#ff7a1f',s*.45,-1.2,.2,g)}mesh(cyl(0,.4,.9,6),'#ffd21f',0,.35,-1.6,g).rotation.x=-.9;mesh(new T.TorusGeometry(.62,.11,6,18).rotateX(1.5),tr,0,.42,.5,g)}
 if(x===2){for(let i=0;i<12;i++){const a=i*Math.PI/6;const m=mesh(box(.5,2,.12),i%2?'#fff':'#e8363c',Math.sin(a)*.95,-.4,Math.cos(a)*.95,g);m.rotation.y=a}for(let i=0;i<22;i++)mesh(ico(.34,1),i%3?'#fff4cf':'#ffe27a',Math.cos(i*2.4)*Math.sqrt(i/22)*.95,.75+(1-i/22)*.55,Math.sin(i*2.4)*Math.sqrt(i/22)*.95,g);mesh(cyl(1.08,1.08,.22,14),tr,0,-1.35,0,g)}
 if(x===3){ball(1.35,'#ffd21f',0,0,0);for(const s of[-1,1])ball(.21,'#111',s*.48,.45,1.16).scale.y=1.6;const m=mesh(new T.TorusGeometry(.72,.1,6,18,Math.PI),'#111',0,-.02,1.12,g);m.rotation.z=Math.PI;m.rotation.x=-.25;mesh(cyl(.3,.3,.35,8),tr,0,1.45,0,g)}
 if(x===4){const P=['#ff5a8a','#ffd84a','#3fc6d6','#8ad24a','#ff8a2e'];for(let i=0;i<7;i++)mesh(box(1.2,1.1,.4),P[i%5],0,0,-1.2+i*.4,g);for(let i=0;i<4;i++)mesh(box(.75,.42,.75),P[(i+1)%5],0,.6+i*.4,1.2,g);mesh(box(.5,.4,.6),'#fff',0,1.6,1.7,g);for(const X of[-.4,.4]){for(const Z of[-1,.9])mesh(box(.3,1,.3),P[2],X,-1,Z,g);mesh(cyl(0,.14,.5,5),P[0],X*.6,2.2,1.1,g);ball(.09,'#111',X*.95,1.75,1.5)}mesh(box(1.3,.2,2.9),tr,0,-.45,-.05,g)}
 if(x===5){for(const s of[-1,1]){const m=mesh(cyl(1.3,1.15,.55,22),s>0?c:tr,s*.42,0,0,g);m.rotation.z=-s*Math.PI/2;const q=mesh(cyl(.5,.5,.1,14),'#fff',s*.74,0,0,g);q.rotation.z=Math.PI/2}mesh(cyl(.35,.35,.5,8).rotateZ(Math.PI/2),'#3b3440',0,0,0,g);mesh(cyl(.05,.05,2.4,5),'#fff',0,1.4,.3,g)}
 if(x===6){mesh(cyl(1.5,1.5,.12,28).rotateZ(Math.PI/2),'#dfe5ea',0,0,0,g);for(let i=0;i<14;i++)mesh(cyl(0,.2,.5,4).translate(0,1.65,0).rotateX(i*.4488),'#aeb8c2',0,0,0,g);mesh(cyl(.45,.45,.5,12).rotateZ(Math.PI/2),tr,0,0,0,g);const h=mesh(along(cyl(.18,.22,2.2,8)),'#e8363c',.35,.5,-1.2,g);h.rotation.x=-.4}
 if(x===7){for(let i=0;i<7;i++)ball(.62-i*.04,i%2?tr:'#e88aa0',Math.sin(i*.9)*.45,Math.cos(i*.9)*.25,1.2-i*.6);for(const s of[-1,1])eye(s*.3,.65,1.55,.2);mesh(along(cyl(0,.4,.7,7)),'#cfd6de',0,.1,2,g)}
 if(x===8){mesh(new T.SphereGeometry(1,18,12),new T.MeshBasicMaterial({color:'#0a0010'}),0,0,0,g);[[1.7,'#ff7df0'],[1.35,'#ffb04a']].forEach(([r,k],i)=>{const m=mesh(new T.TorusGeometry(r,.13-i*.03,6,36),new T.MeshBasicMaterial({color:k}),0,0,0,g);m.rotation.x=1.25+i*.15;m.rotation.y=.25});mesh(new T.TorusGeometry(1.06,.05,6,30),new T.MeshBasicMaterial({color:'#fff'}),0,0,0,g)}
 return g}
function planeModel(e,paint){const g=new T.Group();g.spin=[];const B=e.body??0,W=e.wing,E=e.eng,Y=e.bay,wood='#b07a42',wh='#fff',dk='#3b3440';
 const len=[4,5,5.6,7,8.5][B],rad=[.6,.65,1.15,.8,1.4][B];
 if(B===0){mesh(box(1.2,.8,3.4),wood,0,0,0,g);mesh(box(1.3,.14,3.5),paint,0,.1,0,g);mesh(along(cyl(.08,.08,2,5)),wood,0,.1,-2.4,g);mesh(box(.9,.6,.1),'#cfeef5',0,.7,.8,g)}
 else{mesh(along(cyl(rad,rad,len*.6,12)),paint,0,0,.2,g);mesh(along(cyl(rad,rad*.3,len*.42,12)).rotateY(0),paint,0,0,-len*.3,g);
  if(B===3)mesh(along(cyl(.06,rad,len*.4,12)),wh,0,0,len*.54,g);else mesh(new T.SphereGeometry(rad,12,8),wh,0,0,len*.33,g).scale.z=.9;
  mesh(along(cyl(rad*1.03,rad*1.03,.3,12)),wh,0,0,-len*.04,g);const cp=mesh(new T.SphereGeometry(rad*.62,10,7),'#8fdcf0',0,rad*.72,len*.16,g);cp.scale.z=1.5;
  if(B===4){mesh(box(1,1.1,1.6),wh,0,rad+.3,-1.6,g);for(const s of[-1,1])mesh(along(cyl(.45,.45,5,8)),dk,s*1.6,-.3,-.6,g)}}
 // pilot
 mesh(ico(.32,1),'#f2c79a',0,(B?rad*.9:.75),len*.08,g);mesh(new T.SphereGeometry(.36,8,5,0,6.3,0,1.5),dk,0,(B?rad*.93:.8),len*.08,g);
 mesh(box(2.2,.12,.8),W==null?wood:wh,0,.2,-len*.52,g);mesh(box(.12,1.1,.8),wh,0,.7,-len*.54,g);
 const wing=(w,d,sweep,y,c)=>{for(const s of[-1,1]){const sh=new T.Shape();sh.moveTo(0,d/2);sh.lineTo(s*w,d/2*.5-sweep);sh.lineTo(s*w,-d/2*.6-sweep);sh.lineTo(0,-d/2);const m=mesh(new T.ExtrudeGeometry(sh,{depth:.14,bevelEnabled:false}),new T.MeshLambertMaterial({color:c,flatShading:true,side:T.DoubleSide}),0,y,.2,g);m.rotation.x=Math.PI/2}};
 if(W===0)wing(3.4,1.5,0,.35,'#f4ecd6');if(W===1){wing(4,1.4,0,-.25,paint);wing(4.2,1.4,0,1.35,paint);for(const x of[-2.8,2.8])mesh(box(.1,1.6,.1),wood,x,.5,.2,g)}
 if(W===2)wing(5,2,1.8,0,paint);if(W===3)wing(4.4,5,2.4,-.1,wh);if(W===4){wing(8,3.4,1.5,.1,paint);for(const s of[-1,1])mesh(box(.15,1.4,1.4),wh,s*7.9,.5,-1.2,g)}
 const prop=(x,y,z,r)=>{const p=new T.Group();p.position.set(x,y,z);mesh(box(r*2,.2,.07),dk,0,0,0,p);mesh(box(.2,r*2,.07),dk,0,0,0,p);mesh(ico(.17),'#ffd84a',0,0,.05,p);g.add(p);g.spin.push(p)},side=W===4?4:2.2,wy=W===1?-.25:0;
 if(E===0){mesh(box(.6,.55,.6),'#5f9a3c',0,0,len*.46,g);prop(0,0,len*.46+(B>1?.9:.45),1)}
 if(E===1)for(const s of[-1,1]){mesh(along(cyl(.32,.32,1.3,8)),dk,s*side,wy,.8,g);prop(s*side,wy,1.6,.95)}
 if(E===2)for(const s of[-1,1]){mesh(along(cyl(.42,.36,2,10)),'#cfd6de',s*side,-.5,.2,g);mesh(along(cyl(.3,.3,.1,10)),'#ff8a1e',s*side,-.5,-.85,g)}
 if(E===3)for(const s of[-1,1]){mesh(along(cyl(.4,.4,3,10)),'#e8363c',s*(rad+.45),0,-1.4,g);mesh(along(cyl(.4,.6,.6,10)),dk,s*(rad+.45),0,-3.1,g);mesh(along(cyl(.35,0,1.6,7)),new T.MeshBasicMaterial({color:'#ffc23c'}),s*(rad+.45),0,-4.1,g)}
 if(E===4){const t=mesh(new T.TorusGeometry(rad+.7,.24,8,22),new T.MeshBasicMaterial({color:'#ff7df0'}),0,0,-len*.45,g);g.spin.push(t);mesh(ico(.6,1),new T.MeshBasicMaterial({color:'#fff'}),0,0,-len*.6,g)}
 if(Y!=null)for(let i=0;i<Math.min(3,Y+1);i++)mesh(along(cyl(.24,.24,1,7)),'#e8363c',(i-Math.min(2,Y)/2)*.6,-(B?rad:.4)-.3,0,g);
 if(Y>=3)mesh(box(1.7,.3,2.4),dk,0,-(B?rad:.4)-.05,0,g);
 return g}
// turntable for the workshop
const table=mesh(cyl(4.2,4.6,.6,40),'#cf2229',0,-2.9,0,shop);mesh(cyl(4.22,4.22,.14,40),'#fff',0,-2.75,0,shop);mesh(new T.CircleGeometry(60,40).rotateX(-Math.PI/2),'#4fa8b4',0,-3.2,0,shop);
const holder=new T.Group();shop.add(holder);
function free(g){g.traverse(o=>{if(o.geometry){o.geometry.dispose();o.material.dispose()}});g.removeFromParent()}
