{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const KEY='planet-buster-1',TNT='0|0|',NEED=.44; // share of the planet's rock you must remove
const fresh=()=>({res:Object.fromEntries(Object.keys(RES).map(k=>[k,0])),inv:{[TNT]:1},names:{},own:{body:[],wing:[],eng:[],bay:[],hull:[0],thr:[0],gun:[0],mag:[0]},eq:{hull:0,thr:0,gun:0,mag:0},space:0,lv:{bomb:1,plane:1,ship:1},paint:PAINT[0],pi:0,sel:TNT,bd:{c:0,f:0,m:[],h:0,x:0},mute:false,min:false,n:0,made:{0:1},drops:0,dig:''});
let G=fresh(),tab='drop',mode='shop',load=null,manual=false,fl=null,busy=0,dirty=false,won=false,card=false;const axis={x:0,y:0};let padFire=false;
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.res){const f=fresh();G=Object.assign({},f,s,{res:{...f.res,...s.res},bd:{...f.bd,...s.bd},own:{...f.own,...s.own},eq:{...f.eq,...s.eq}});if(!s.lv){const n=G.pi+1;G.lv={bomb:n,plane:n,ship:n}}}}catch(e){}

// ---------- helpers
const fmt=n=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e4?(n/1e3).toFixed(n>=1e5?0:1)+'k':Math.floor(n)+'';
const icon=k=>`<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="${RES[k][1]}" stroke="#260812" d="${RES[k][2]}"/></svg>`;
const costs=(c,chk)=>Object.keys(c).map(k=>`<span class="r ${chk&&G.res[k]<c[k]?'short':''}" title="${RES[k][0]}">${icon(k)}${fmt(c[k])}</span>`).join('');
const can=(c,n=1)=>Object.keys(c).every(k=>G.res[k]>=c[k]*n),pay=(c,n=1)=>{for(const k in c)G.res[k]-=c[k]*n};
const gain=l=>{for(const k in l)G.res[k]+=l[k]};
const parse=k=>{const[c,f,m,h,x]=k.split('|');return{c:+c,f:+f,m:m?m.split(','):[],h:+h||0,x:+x||0}},keyOf=b=>`${b.c}|${b.f}|${[...b.m].sort().join(',')}`+(b.h||b.x?`|${b.h}|${b.x}`:'');
const autoName=b=>(b.c===0&&b.f===0&&!b.h&&!b.x)?'TNT':[...(b.m.length>2?['Tricked-out']:b.m.map(m=>MOD[m].n.split(' ')[0])),b.h?MAT[b.h].n.split(' ')[0]:'',b.f?FILL[b.f].n.split(' ')[0]:'',b.x?specOf(b.x).n+' '+['bomb','shell','drum','buster','cracker'][b.c]:CASE[b.c].n].filter(Boolean).join(' ').replace(/^(.)(.*)$/,(_,a,z)=>a+z.toLowerCase());
const nameOf=k=>G.names[k]||autoName(parse(k));
function stats(b){const C=CASE[b.c],F=FILL[b.f],cost={...C.cost},add=(c,n)=>{for(const k in c)cost[k]=(cost[k]||0)+c[k]*n};add(F.cost,C.units);add(MAT[b.h].cost,C.units);add(specOf(b.x).cost,C.units);for(const m of b.m)add(MOD[m].cost,C.units);
 for(const k in cost)cost[k]=Math.ceil(cost[k]);const H=MAT[b.h],P=LEVEL.power(G.lv.bomb,G.pi+1)*C.units*F.x*(b.h===5?1.6:1)*(H.pw||1),wr=(b.h===1?1.3:1)*(H.wr||1),dp=H.dp||1,q=Math.cbrt(P),dr=b.m.includes('drill');return{P,R:7*q*wr*(dr?.75:1),D:2.6*q*dp*(dr?1.9:1),dp,wr,w:C.w,cost}}
// levels: bombs and planes must match this planet, the ship must match the next one
const need=k=>G.pi+(k==='ship'?2:1),weak=k=>G.lv[k]<need(k);
const eq=k=>G.eq[k]==null?null:PART[k].list[G.eq[k]];
const planeOk=()=>['body','wing','eng','bay'].every(k=>G.eq[k]!=null);
const lift=()=>planeOk()?eq('body').lift+eq('wing').lift+eq('eng').lift:0;
const keys=()=>Object.keys(G.inv).filter(k=>G.inv[k]>0).sort((a,b)=>stats(parse(b)).P-stats(parse(a)).P);
const usable=()=>keys().some(k=>CASE[parse(k).c].w<=Math.max(HAND,lift()));
const lw=l=>Object.keys(l).reduce((a,k)=>a+l[k]*CASE[parse(k).c].w,0),ln=l=>Object.values(l).reduce((a,b)=>a+b,0);
const integrity=()=>clamp(1-removed/NEED,0,1);
function autoLoad(){load={};if(!planeOk())return;let w=lift(),n=eq('bay').cap;for(const k of keys()){const q=Math.min(G.inv[k],n,Math.floor(w/CASE[parse(k).c].w));if(q>0){load[k]=q;n-=q;w-=q*CASE[parse(k).c].w}}}
function fixLoad(){if(!load||!manual)autoLoad();else{for(const k in load)load[k]=Math.min(load[k],G.inv[k]||0);if(lw(load)>lift()||(eq('bay')&&ln(load)>eq('bay').cap)){manual=false;autoLoad()}}}
function save(){try{const o={...G,inv:{...G.inv}};if(fl)for(const k in fl.load)o.inv[k]=(o.inv[k]||0)+fl.load[k];
 if(won){o.dig='';o.space=1}else{o.space=0;const u=new Uint8Array(VN);for(let i=0;i<VN;i++)u[i]=Math.min(255,Math.round(dig[i]/.32));let s='';for(let i=0;i<VN;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));o.dig=btoa(s)}
 localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}dirty=false}

// ---------- sound
let ac=null,nb;const audio=()=>{if(G.mute)return null;if(!ac){try{ac=new(window.AudioContext||webkitAudioContext)();nb=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){return null}}if(ac.state==='suspended')ac.resume().catch(()=>{});return ac};
let lastB=0;function sBoom(R){const a=audio();if(!a||a.currentTime-lastB<.05)return;lastB=a.currentTime;const t=a.currentTime,L=.6+R*.03,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=nb;f.type='lowpass';f.frequency.setValueAtTime(1800-R*10,t);f.frequency.exponentialRampToValueAtTime(50,t+L);g.gain.setValueAtTime(Math.min(.7,.3+R*.006),t);g.gain.exponentialRampToValueAtTime(.001,t+L);s.connect(f).connect(g).connect(a.destination);s.start();s.stop(t+L);tone(110-R*.5,28,L*.7,.35,'sine')}
function tone(f0,f1,L,v,type='triangle',at=0){const a=audio();if(!a)return;const t=a.currentTime+at,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+L);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+L);o.connect(g).connect(a.destination);o.start(t);o.stop(t+L)}

// ---------- bombs in the world
const falling=[],queue=[];let shake=0,wide=0,wideD=new V3(0,0,1),combo=0,comboT=0;
function release(k,p,v,byPlane,fwd){const b=parse(k),m=bombModel(b);m.scale.setScalar([.8,.9,1,1.1,1.3][b.c]);m.position.copy(p);scene.add(m);falling.push({b,m,v,byPlane,fwd});busy++;tone(1400,260,1.1,.07,'sine')}
const actors=[];const actor=(m,s,life,fn)=>{m.scale.setScalar(s);scene.add(m);actors.push({m,life,fn,t:0})};
function place(m,d,h,fw){m.position.copy(d).multiplyScalar(Math.max(ground(d),60)+h);const z=fw.clone().projectOnPlane(d).normalize(),M2=new T.Matrix4().makeBasis(d.clone().cross(z),d,z);m.quaternion.setFromRotationMatrix(M2)}
// a new special bomb turns up every 4 drops, and for every 8% of the planet you destroy
function invent(){const w=clamp(1+Math.floor(G.drops/4+(1-integrity())*12.5),1,99),o=G.made[G.pi]||0;if(w>o){G.made[G.pi]=w;fresh_.add(100+G.pi*100+w-1);note('New invention: '+specOf(100+G.pi*100+w-1).n+(can(stats({c:0,f:0,m:[],h:0,x:100+G.pi*100+w-1}).cost)?'. Find it in the Bombs tab':''));tone(700,1400,.18,.1)}}
const fresh_=new Set();
// ---------- the planet fights back
const missiles=[];let warned=false;
const alive=k=>props.filter(o=>o.k===k&&!o.dead),dmgNow=()=>1-integrity();
function clearMissiles(){for(const m of missiles)free(m.m);missiles.length=0}
function resetDefence(){clearMissiles();Object.assign(sh,{up:false,hp:0,down:0,flash:0,seen:false});dome.visible=false;warned=false}
function raise(){const S=shieldNow();sh.up=true;sh.t=1;sh.n=0;sh.max=sh.hp=RULES.shieldHp(curP.hard,dmgNow())*S.hp;const c=RES[shieldKey()][1];domeMat.uniforms.s.value=S.style;domeMat.uniforms.h.value=holeDirs;domeNet.visible=S.style===0||S.style===3;domeMat.uniforms.c.value.set(c);domeNet.material.color.set(c);tone(120,700,.9,.14);note((sh.seen?'The '+S.n.toLowerCase()+' is back up! ':S.n+'! ')+S.d);sh.seen=true}
function shieldHit(f,d,tr=1){const P=stats(f.b).P*(f.b.x?2:1),R=clamp(7*Math.cbrt(P/curP.hard),4,40),at=d.clone().multiplyScalar(SHIELD_R);{let q=P*tr;if(shieldKey()==='amb'){const third=sh.max/3,left=sh.hp-Math.floor((sh.hp-1e-6)/third)*third;q=Math.min(q,left)}sh.hp-=q;if(sh.hp<sh.max*1e-4)sh.hp=0}sh.quiet=0;sh.flash=tr>=3?1.6:tr>=1?1:.4;if(performance.now()>noteT)note(tr>=3?'Super effective!':tr===0?'Swallowed! Every second bomb disappears':tr<1?'Not very effective. '+shieldNow().d:'');
 if(shieldKey()==='gli'&&fl&&missiles.length<14)fire1(at,d,WEAPONS.gli,'gli',{ph:0});G.n++;dirty=true;airBoom(at,clamp(R*.3,1.5,9));sBoom(R*.7);tone(900,300,.3,.12,'square');shake=Math.max(shake,mode==='fly'?.6:1);
 const r=rings[rn++%10];r.t=0;r.r=R*1.8;r.m.visible=true;r.m.position.copy(at);r.m.quaternion.setFromUnitVectors(FZ,d);
 const q=P**.73*curP.loot,l={s:4*q,p:5*q};gain(l);pop({p:at.clone()},l);
 if(sh.hp<=0){sh.up=false;sh.down=DOWN_TIME;flash(.5);rumble(700,1);for(let i=0;i<6;i++)tone(1800-i*220,200,.35,.07,'triangle',i*.05);for(let i=0;i<150;i++){const v=new V3().randomDirection();puff(fire,{p:v.clone().multiplyScalar(SHIELD_R),v:v.clone().multiplyScalar(6+Math.random()*16),s:1+Math.random()*2.4,life:.8+Math.random(),c:i%3?RES[curP.mat][1]:'#fff'})}if(shieldKey()==='stk'){for(let i=0;i<9;i++){queue.push({d:new V3().randomDirection(),P:7*curP.hard,t:.3+i*.13,mult:1,c:'#a9c24a'});busy++}}note('Shield shattered! It comes back in '+DOWN_TIME+' seconds unless you destroy the generators')}uiT=9}
function fire1(at,dir,w,k,o={}){const m=shotModel(k,o.spark);m.position.copy(at);scene.add(m);missiles.push({m,w,k,t:0,dir:dir.clone().normalize(),smoke:0,life:w.life||6,...o})}
function launchMissile(){const w=weaponNow(),k=curP.mat,p=planePos(),L=alive('gun').map(o=>({o,at:o.d.clone().multiplyScalar(ground(o.d)+4)})).filter(q=>{const v=q.at.clone().sub(p),l=v.length();return l<130&&l>30&&v.dot(fl.f)>l*-.1});if(!L.length)return false;
 const q=L[Math.random()*L.length|0];for(let i=0;i<w.n_;i++){const x=i-(w.n_-1)/2;fire1(q.at,q.o.d,w,k,{fan:(w.fan||0)*x,ph:Math.random()*6,...(w.park?{goal:fl.d.clone().applyAxisAngle(fl.d.clone().cross(fl.f).normalize(),eq('eng').speed*2.6/(R0+fl.alt)).applyAxisAngle(fl.f,(Math.random()-.5)*.17).multiplyScalar(R0+fl.alt)}:{})})}
 tone(200,900,.5,.12,'sawtooth');airBoom(q.at,1);if(!warned){warned=true;note(w.n+'! '+w.d)}return true}
function planeHit(m){fl.hp--;fl.safe=1.2;airBoom(m.m.position,3);sBoom(26);flash(.35);shake=2.2;rumble(450,1);uiT=9;const x=m.w.fx;if(EFFECT[x]){fl.fx=x;fl.fxT=EFFECT[x][1];note(EFFECT[x][0])}else if(x==='loose'&&fl.cur&&!fl.dump){letGo(true);note('A bomb shook loose!')}
 if(fl.hp<=0){airBoom(planePos(),6);sBoom(60);let lost=0;for(const k in fl.load){const n=Math.ceil(fl.load[k]/2);lost+=n;fl.load[k]-=n}land();note('Shot down!'+(lost?` You lost ${lost} bomb${lost>1?'s':''}.`:'')+' Dodge the '+m.w.n.toLowerCase()+' or fit a tougher body')}}
function stepDefence(dt){if(won){dome.visible=false;return}const D=dmgNow(),active=mode==='fly'||(mode==='shop'&&tab==='drop');
 if(!sh.up&&active){sh.down-=dt;if(sh.down<=0&&RULES.shieldOn(G.pi,D)&&alive('gen').length)raise()}
 if(sh.up&&!alive('gen').length){sh.up=false;sh.down=1e9}
 dome.visible=sh.up;if(sh.up){sh.flash=Math.max(0,sh.flash-dt*2.5);sh.t+=dt;sh.quiet=(sh.quiet||0)+dt;if(shieldKey()==='goo'&&sh.quiet>5)sh.hp=Math.min(sh.max,sh.hp+sh.max*.01*dt);domeMat.uniforms.t.value=sh.t;const gh=domeMat.uniforms.a.value=.12+.88*ghostly();domeMat.uniforms.f.value=sh.flash;domeMat.uniforms.k.value=clamp(sh.hp/sh.max,0,1);domeNet.material.opacity=(.07+.2*sh.hp/sh.max+sh.flash*.4)*gh;domeNet.rotation.y+=dt*.05}
 if(!fl)return;fl.safe-=dt;
 if(RULES.missilesOn(G.pi,D)&&wide<=0&&fl.t>4&&fl.cur){fl.gun-=dt;if(fl.gun<=0&&missiles.filter(m=>!m.spark).length<RULES.most(G.pi)*weaponNow().n_)fl.gun=launchMissile()?RULES.every(G.pi)*(weaponNow().park?1.7:1):.6}
 const p=planePos(),base=eq('eng').speed*1.12+9;
 for(let i=missiles.length-1;i>=0;i--){const m=missiles[i];if(!m)continue;const w=m.w,o=m.m.position,sp=base*w.spd*(m.spark?1.1:1);m.t+=dt;const to=p.clone().sub(o),l=to.length();
  if(m.goal){const g=m.goal.clone().sub(o),gl=g.length();if(gl>1.5&&!m.set){m.dir.copy(g.normalize());o.addScaledVector(m.dir,Math.min(gl,sp*dt))}else m.set=true;m.m.rotation.y+=dt*(w.pull?5:.6);m.m.scale.setScalar(Math.min(1,.25+m.t*.9)*clamp((m.life-m.t)*2,.01,1));
   if(w.pull&&m.set&&l<48){fl.d.addScaledVector(o.clone().sub(p).normalize().projectOnPlane(fl.d),dt*.12*(1-l/48)).normalize();fl.f.projectOnPlane(fl.d).normalize()}}
  else if(m.spark)o.addScaledVector(m.dir,sp*dt);
  else{const want=to.clone().addScaledVector(fl.f,Math.min(l/(sp*1.3),1.6)*eq('eng').speed).normalize();if(m.fan)want.applyAxisAngle(fl.d,m.fan);
   if(m.t>.8&&m.dir.dot(to)<0){if(w.again)m.near=l<60;else m.lost=true}
   const a=m.dir.angleTo(want);if(m.t>.35&&a>1e-3&&!m.lost&&!(m.near=(w.again&&!m.near?false:m.near)||l<w.commit&&m.t>(w.lock||.9)))m.dir.lerp(want,Math.min(1,w.turn*(m.t<1.4?2:1)*dt/a)).normalize();
   if(w.again&&l>60)m.near=false;
   o.addScaledVector(m.dir,sp*dt);if(w.zig)o.addScaledVector(m.dir.clone().cross(fl.d).normalize(),Math.cos(m.t*5+m.ph)*w.zig*3*dt);if(w.again&&o.length()<R0+14)o.setLength(R0+14);m.m.up.copy(fl.d);m.m.lookAt(o.clone().add(m.dir));
   if(m.m.roll)m.m.roll.rotation.x+=dt*9;if(m.m.flap)m.m.flap.forEach((q,j)=>q.rotation.z=(j?1:-1)*Math.sin(m.t*11)*.6);if(m.m.spin)for(const q of m.m.spin)q.rotation.y+=dt*30;
   if(w.fade)m.m.children.forEach(q=>{q.material.transparent=true;q.material.opacity=.1+.8*Math.max(0,Math.sin(m.t*2.4+m.ph))})
   if(w.split&&l<w.split&&m.t>.6){missiles.splice(i,1);airBoom(o,2);tone(900,200,.3,.1,'square');const c=['#ff4fa3','#ffd84a','#4fd0ff','#fff','#5cf08a'],s1=m.dir.clone().cross(fl.d).normalize(),s2=s1.clone().cross(m.dir);for(let j=0;j<8;j++)fire1(o,m.dir.clone().addScaledVector(s1,(j&&Math.cos(j*.9)*.17)).addScaledVector(s2,(j&&Math.sin(j*.9)*.17)),w,m.k,{spark:c[j%5],life:1.8});free(m.m);continue}}
  if(TRAIL[m.k]&&(m.smoke-=dt)<=0){m.smoke=m.spark?.12:.06;puff(m.k==='emb'||m.spark?fire:solid,{p:o.clone().addScaledVector(m.dir,-2),v:new V3(),s:m.spark?.4:.75,life:.6,c:m.spark||TRAIL[m.k]})}
  const hitP=l<(m.spark?3:w.r)&&(!m.goal||m.t>.8),gone=m.t>m.life||(m.lost&&l>45)||(!m.goal&&o.length()<ground(o.clone().normalize()));if(!hitP&&!gone)continue;
  if(m.goal&&hitP&&fl.safe>0)continue;
  missiles.splice(i,1);if(hitP&&fl.safe<=0&&wide<=0){planeHit(m);free(m.m);if(!fl)return}else{if(!m.spark&&!m.goal)airBoom(o,1.8);free(m.m)}}
 if(missiles.length){fl.beep=(fl.beep||0)-dt;const n=Math.min(...missiles.map(m=>m.spark?999:m.m.position.distanceTo(p)));if(fl.beep<=0){fl.beep=clamp(n/110,.12,.7);tone(1250,1250,.05,.05,'square')}}}
function detonate(f,d){const b=f.b,st=stats(b),has=m=>b.m.includes(m),P=st.P;let hits=[{d,P,t:0}],X=b.x;
 const off=(d,a,r)=>{const t=new V3(0,1,0).cross(d);if(t.lengthSq()<.01)t.set(1,0,0);t.normalize().applyAxisAngle(d,a);return d.clone().addScaledVector(t,r/R0).normalize()};
 const Rr=st.R/Math.cbrt(curP.hard),fw=(f.fwd||camUp).clone().projectOnPlane(d).normalize(),ax=d.clone().cross(fw).normalize(),on=a=>d.clone().applyAxisAngle(ax,a),list=(n,fn)=>[...Array(n)].map((_,i)=>fn(i));
 if(X){const k=specModel(X,b),z=clamp(Rr*.22,1.6,11);
  if(X===1){const w=Math.max(Rr*.75,6)/R0;hits=list(9,i=>({d:on(w*i),P:P*.24,t:.45*i+.3}));actor(k,z,4.1,(t,m)=>{const a=w*t/.45,q=on(a);place(m,q,z*1.3+Math.abs(Math.sin(t*7))*z*1.4,q.clone().cross(ax).negate());m.rotateZ(Math.sin(t*14)*.2)})}
  if(X===2)hits=list(26,()=>({d:off(d,Math.random()*6.28,Rr*Math.sqrt(Math.random())*2.8),P:P*.085,t:Math.random()*2.6,c:'#fff4cf',candy:1}));
  const pt=(x,y,p,t)=>{const r=Math.hypot(x,y)*Rr/R0,q=d.clone();if(r>.001)q.applyAxisAngle(d.clone().cross(ax.clone().multiplyScalar(x).addScaledVector(fw,y)).normalize(),Math.min(r,3));return{d:q,P:P*p,t}};
  if(X>=100){const v=specOf(X),w=v.tw,L=v.sh.f();hits=L.map(([a,c,t],i)=>({...pt(a,c,2.1*v.up*w.k/L.length,t),dr:w.dr,wq:w.wr,lm:w.lm,suck:w.suck,candy:w.candy&&i%3===0,c:RES[v.mat][1]}))}
  if(X===3){hits=[...list(20,i=>pt(Math.sin(i*.314)*2.5,Math.cos(i*.314)*2.5,.03,i*.05)),pt(-.9,.85,.08,1.2),pt(.9,.85,.08,1.4),...list(7,i=>{const a=(i-3)*.42;return pt(Math.sin(a)*1.45,.1-Math.cos(a)*1.45,.035,1.7+i*.09)})]}
  if(X===4)hits=[{d,P:P*.6,t:0,lm:3,candy:1}];
  if(X===5){hits=[.1,.16,.24,.34,.46,.6].map((p,i)=>({d,P:P*p,t:.35+i*.6}));actor(k,z,3.5,(t,m)=>{place(m,d,z+Math.abs(Math.cos((t-.35)/.6*Math.PI+Math.PI/2))*32,fw);m.rotateX(t*12)})}
  if(X===6){hits=list(34,i=>({d:on(i*Math.PI/17),P:P*.1,t:.09*i+.1}));actor(k,z*1.3,3.2,(t,m)=>{const q=on((t-.1)/.09*Math.PI/17);place(m,q,z,q.clone().cross(ax).negate());m.rotateX(t*16)})}
  if(X===7){const at=t=>off(d,t*4.2,Rr*(.25+t*.17));hits=list(16,i=>({d:at(i*.2),P:P*.15,t:.2*i+.1}));actor(k,z,3.3,(t,m)=>{const q=at(t);place(m,q,Math.sin(t*9)*z*1.6,at(t+.1).sub(q).projectOnPlane(q))})}
  if(X===8){hits=[{d,P:P*1.7,t:2,suck:2.6,c:'#ff7df0'}];actor(k,1,2,(t,m)=>{place(m,d,8+Rr*.4,fw);m.rotateY(t*9);m.scale.setScalar(Math.max(.01,Rr*.32*(t<1.75?Math.sqrt(t/1.75):(2-t)*4)));if(t<1.7){const o=m.position.clone();for(let i=0;i<4;i++){const p=o.clone().addScaledVector(new V3().randomDirection(),Rr*(1+Math.random()));puff(i%2?solid:fire,{p,v:o.clone().sub(p).multiplyScalar(2.2),s:Rr*.05+.4,life:.55,c:['#ff7df0',curP.col[2],'#ffb04a',curP.col[0]][i]})}}})}
  if([2,3,4].includes(X)||X>=100)free(k)}
 if(b.h===3)hits=hits.concat(hits.length>12?hits.map(h=>({...h,d:off(h.d,Math.random()*6.28,Rr*.5),P:h.P*.5,t:h.t+.15})):hits.flatMap(h=>list(4,i=>({...h,d:off(h.d,i*1.571+.6,Rr*1.1),P:h.P*.14,t:h.t+.15+i*.05}))));
 const H=MAT[b.h];if(H.shards)hits=hits.concat(hits.length>10?hits.map(h=>({...h,d:off(h.d,Math.random()*6.28,Rr*.6),P:h.P*.7,t:h.t+.2,candy:1})):hits.flatMap(h=>list(H.shards,i=>({...h,d:off(h.d,i*TAU/H.shards,Rr*1.4),P:h.P*.11,t:h.t+.2+i*.05,candy:1}))));
 if(H.echo)hits=hits.concat(hits.map(h=>({...h,P:h.P*H.echo,t:h.t+1})));
 if(H.gas)for(let i=0;i<H.gas;i++)hits.push({d:off(d,Math.random()*6.28,Rr*Math.random()*1.5),P:P*.09,t:.6+i*.35,c:'#a9c24a'});
 if(b.h===4)hits=hits.concat(hits.flatMap(h=>[1,2].map(i=>({...h,P:h.P*.3,t:h.t+i*.5}))));
 if(has('bounce'))hits=hits.flatMap(h=>list(3,i=>({...h,d:h.d.clone().addScaledVector(fw,Rr*1.1*i/R0).normalize(),P:h.P*.45,t:h.t+i*.55})));
 if(has('cluster'))hits=hits.flatMap(h=>[0,1,2,3,4,5].map(i=>({...h,d:off(h.d,i*1.047+Math.random()*.4,st.R*(.7+Math.random()*.4)),P:h.P*.25,t:h.t+i*.09})));
 if(has('echo'))hits=hits.concat(hits.map(h=>({...h,P:h.P*.6,t:h.t+.8})));
 if(has('fire'))for(let i=0;i<5;i++)hits.push({d:off(d,Math.random()*6.28,st.R*(.4+Math.random()*.7)),P:P*.08,t:.5+i*.4});
 if(hits.length>150){const n=Math.ceil(hits.length/150);hits=hits.filter((_,i)=>i%n===0).map(h=>({...h,P:h.P*n}))}
 if(queue.length>500&&hits.length>10){const n=Math.ceil(hits.length/10);hits=hits.filter((_,i)=>i%n===0).map(h=>({...h,P:h.P*n}))} // keep huge drops smooth
 const mult=(has('magnet')?1.7:1)*(b.h===2?1.5:1)*(H.lm||1)*(f.byPlane?1.5*(1+Math.min(10,combo)*.1):1);
 hits.forEach(h=>queue.push({c:FILL[b.f].col,...h,dr:has('drill')||h.dr,dp:st.dp,wr:st.wr*(h.wq||1),mult:mult*(h.lm||1)}));busy+=hits.length;
 if(f.byPlane){combo=comboT>0?combo+1:0;comboT=5}
 if(Rr*(X===3||X>=100?2:1)>30||(X===6&&f.byPlane)){wide=2.6+st.R*.015;wideD.copy(d)}}
function hit(h){const q=Math.cbrt(h.P/curP.hard),R=7*q*(h.wr||1)*(h.dr?.75:1),D=2.6*q*(h.dp||1)*(h.dr?1.9:1);busy--;if(won)return;
 boomFx(h.d,Math.max(R,4),h.c);if(h.candy)for(let i=0;i<26;i++)puff(fire,{p:h.d.clone().multiplyScalar(ground(h.d)+1),v:new V3().randomDirection().addScaledVector(h.d,1.4).multiplyScalar(14+R*Math.random()),s:.5+R*.045,life:1.9,g:30,c:h.lm?['#ff5a8a','#ffd84a','#3fc6d6','#8ad24a','#ff8a2e'][i%5]:i%3?'#fff4cf':'#ffe27a'});let l;if(weak('bomb')&&integrity()<LEVEL.core){const v=h.P**.73*curP.loot;l={s:4*v,p:5*v};note('The core is too tough! Upgrade your bombs to level '+need('bomb')+' to break it')}else{l=crater(h.d,R,D);for(const k in l)l[k]*=h.mult*curP.loot*curP.hard*yieldOf(h.P)}
 for(const o of props){if(o.dead||o.d.distanceTo(h.d)*R0>R*(h.suck||1.05))continue;o.dead=true;setProp(o);const m=h.mult*curP.loot;
  if(o.k==='tree')l.p=(l.p||0)+2*m;if(o.k==='rock')l.s=(l.s||0)+7*m;if(o.k==='gem')l.c=(l.c||0)+3*m;if(o.k==='bot'){l.s=(l.s||0)+30*m;l.p=(l.p||0)+10*m}
  if(o.k==='gun'){l.s=(l.s||0)+45*m;l.c=(l.c||0)+4*m}if(o.k==='gen'){l.c=(l.c||0)+12*m;l.u=(l.u||0)+3*m;const n=alive('gen').length;note(n?n+' shield generator'+(n>1?'s':'')+' left':'All generators destroyed. No more shield!')}
  if(o.k==='tank'){l.p=(l.p||0)+15*m;queue.push({d:o.d,P:5*curP.hard,t:.35,mult:h.mult,c:'#ffd84a'});busy++}}
 gain(l);G.n++;dirty=true;sBoom(R);rumble(80+R*7,R/70);shake=Math.max(shake,Math.min(5,R*(mode==='fly'?.05:.09)));
 if(R>30)flash(Math.min(.75,R/110));pop(h.d,l);uiT=9;if(integrity()<=0)destroyed()}
function flash(o){const f=$('flash');if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;f.style.transition='none';f.style.opacity=o;f.offsetWidth;f.style.transition='opacity .9s';f.style.opacity=0}
function pop(d,l){if($('pops').childElementCount>9)return;const p=(d.isVector3?d.clone().multiplyScalar(ground(d)+4):d.p).project(cam);if(p.z>1||Math.abs(p.x)>1.1)return;const e=document.createElement('div');e.className='pop';e.innerHTML=Object.keys(l).filter(k=>l[k]>=1).map(k=>`<span class="r">${icon(k)}+${fmt(l[k])}</span>`).join('');
 e.style.left=clamp((p.x+1)*50,14,86)+'%';e.style.top=clamp((1-p.y)*50,24,90)+'%';$('pops').append(e);setTimeout(()=>e.remove(),1700)}
function destroyed(){won=true;planet.visible=clouds.visible=target.visible=false;for(const k in pm)pm[k].visible=false;queue.length=0;for(const a of actors)free(a.m);actors.length=0;for(const f of falling)free(f.m);falling.length=0;busy=0;if(fl)land(true);clearMissiles();dome.visible=false;
 for(let i=0;i<260;i++){const d=new V3().randomDirection(),r=Math.random();puff(solid,{p:d.clone().multiplyScalar(30+r*65),v:d.clone().multiplyScalar(18+Math.random()*50),s:4+Math.random()*13,life:7+Math.random()*5,g:.001,free:true,c:[curP.col[2],curP.col[0],'#5a4038','#c43a18','#ff8a1e'][i%5]});
  puff(fire,{p:d.clone().multiplyScalar(20+r*50),v:new V3().randomDirection().multiplyScalar(110*Math.random()),s:8+Math.random()*24,life:1+Math.random()*2.4,c:['#fff','#ffe27a','#ff8a1e','#ff5a1f'][i%4]})}
 for(let i=0;i<3;i++){const r=rings[i];r.t=-i*.12;r.r=420-i*60;r.m.visible=true;r.t=0;r.m.position.set(0,0,0);r.m.quaternion.setFromEuler(new T.Euler(1.2+i*.4,i,0))}
 flash(1);shake=7;for(let i=0;i<5;i++)setTimeout(()=>sBoom(90-i*12),i*260);
 const m=curP.loot,b={s:4000*m,p:2500*m,c:300*m,u:80*m,a:10*m,[curP.mat]:150};gain(b);G.sel=G.inv[G.sel]?G.sel:TNT;save();ui();
 rumble(1400,1);setTimeout(()=>{winCard(b);card=true;ui();$('next').focus()},3600)}
function winCard(b){const nx=planetOf(G.pi+1);$('wt').textContent=curP.n+' is gone';$('wp').textContent=`It took ${G.n} explosion${G.n===1?'':'s'}. Fly your spaceship through the debris to ${nx.n}, where you can mine ${RES[nx.mat][0].toLowerCase()}. You’ll need a level ${G.pi+2} ship to get there, and level ${G.pi+2} bombs and planes to beat it. Bombs you already built come with you, but you can’t build this planet’s special bombs again, so stock up before you go!`;$('wc').innerHTML=b?costs(b):''}
const setPlanet=()=>{resetDefence();curP=planetOf(G.pi);let s=null;if(G.dig){try{const a=atob(G.dig);if(a.length===VN){s=new Uint8Array(VN);for(let i=0;i<VN;i++)s[i]=a.charCodeAt(i)}}catch(e){}}
 makePlanet(G.pi,s);};
const board=()=>{if(!weak('ship'))return launch();tab='ship';setMin(false);note('Upgrade your ship to level '+need('ship')+' first, or it won’t survive the trip');ui()};$('next').onclick=board;
function launch(){if(!won||!card||mode==='space')return;mode='space';for(const k in held)held[k]=0;$('app').classList.add('fly');$('drop').textContent='Fire';$('land').textContent='Skip';noteT=0;
 Space.start({weak:weak('ship'),bonus:Math.floor((G.lv.ship-1)/2),eq:G.eq,paint:G.paint,from:curP,to:planetOf(G.pi+1),on(e,k,n,p){
  if(e==='shoot')tone(900,240,.09,.05,'square');if(e==='rock')sBoom(12);if(e==='hurt'){sBoom(30);flash(.35);rumble(350,.9)}
  if(e==='loot'){tone(620,1150,.1,.1);pop({p:p.clone()},{[k]:n})}
  if(e==='arrive'||e==='wreck')setTimeout(()=>arrive(e==='wreck'),e==='wreck'?700:0);uiT=9}});if(weak('ship'))note('Your blaster can’t break these rocks! This ship needs level '+need('ship'));resize();ui();tone(60,420,1.8,.16,'sawtooth')}
// a ship that is too weak never makes it: it gets towed back with enough salvage to keep saving
function turnBack(){const l={...Space.st.got},m=curP.loot;Space.stop();l.s=(l.s||0)+300*m;l.p=(l.p||0)+180*m;gain(l);mode='shop';for(const k in held)held[k]=0;$('app').classList.remove('fly');$('drop').textContent='Drop';$('land').textContent='Land';tab='ship';setMin(false);flash(.5);note('Your ship was wrecked and towed home! Upgrade it to level '+need('ship')+' to get through');resize();save();ui()}
function arrive(wreck){if(mode!=='space')return;if(Space.st.weak)return turnBack();const l=Space.st.got;Space.stop();for(const k in l)l[k]*=wreck?.5:1;gain(l);const t=Object.keys(l).filter(k=>l[k]>=1).map(k=>fmt(l[k])+' '+RES[k][0].toLowerCase()).join(', ');
 mode='shop';card=won=false;for(const k in held)held[k]=0;$('app').classList.remove('fly');$('drop').textContent='Drop';$('land').textContent='Land';G.pi++;G.n=0;G.drops=0;G.made={[G.pi]:1};fresh_.clear();G.inv[TNT]=Math.max(1,G.inv[TNT]||0);if(!G.inv[G.sel])G.sel=TNT;G.bd={c:0,f:0,m:[],h:0,x:0};load=null;manual=false;fresh_.add(100+G.pi*100);G.dig='';setPlanet();tab='drop';orbit.dist=330;cp.copy(orbit.dir).multiplyScalar(900);flash(.6);
 note((wreck?'Crash landing! Half the cargo survived':'Welcome to '+curP.n)+(t?': '+t:''));resize();save();ui()}

// ---------- flying
const held={};let planeM=null,camUp=new V3(0,1,0);
function takeoff(){fixLoad();if(won||!planeOk()||!ln(load))return;mode='fly';fl={load:{...load},d:camDir().clone(),alt:30,t:0,bank:0,cur:null,end:0,g0:{...G.res}};for(const k in fl.load){G.inv[k]-=fl.load[k];if(!fl.load[k])delete fl.load[k]}
 fl.total=ln(fl.load);fl.hp=fl.maxHp=PLANE_HP[G.eq.body]+Math.floor((G.lv.plane-1)/2);fl.weak=weak('plane');fl.safe=0;fl.gun=1;fl.cur=Object.keys(fl.load)[0];fl.f=new V3(0,1,0).cross(fl.d);if(fl.f.lengthSq()<.01)fl.f.set(1,0,0);fl.f.normalize();
 planeM=planeModel(G.eq,G.paint);scene.add(planeM);$('app').classList.add('fly');camUp.copy(fl.d);combo=0;resize();ui();tone(90,240,1.2,.12,'sawtooth')}
function land(q){for(const k in fl.load)G.inv[k]=(G.inv[k]||0)+fl.load[k];const g={};for(const k in fl.g0)if(G.res[k]-fl.g0[k]>=1)g[k]=G.res[k]-fl.g0[k];
 clearMissiles();orbit.dir.copy(fl.d);offPole();ptr.clear();free(planeM);planeM=null;fl=null;mode='shop';for(const k in held)held[k]=0;$('app').classList.remove('fly');load=null;manual=false;target.visible=false;if(!q){tab='plane';setMin(false);note(Object.keys(g).length?'Flight brought home '+Object.keys(g).map(k=>fmt(g[k])+' '+RES[k][0].toLowerCase()).join(', '):'Landed safely')}resize();save();ui()}
const GRAV=42;
function fallSim(p,v){p=p.clone();v=v.clone();for(let i=0;i<160;i++){v.addScaledVector(p,-GRAV*.04/p.length());p.addScaledVector(v,.04);const d=p.clone().normalize();if(p.length()<=(sh.up&&!shieldOpen(d)?SHIELD_R:ground(d)))return d}return p.normalize()}
const planePos=()=>fl.d.clone().multiplyScalar(R0+fl.alt);
function letGo(spread){const k=fl.cur,v=fl.f.clone().multiplyScalar(eq('eng').speed);if(spread)v.addScaledVector(fl.f.clone().cross(fl.d),(Math.random()-.5)*26).addScaledVector(fl.f,(Math.random()-.5)*14);
 release(k,planePos().addScaledVector(fl.d,-2.5),v,true,fl.f.clone());if(!--fl.load[k]){delete fl.load[k];fl.cur=Object.keys(fl.load)[0]||null}}
function dropFly(){if(!fl||won||fl.dump||!fl.cur||!fl.load[fl.cur]||fl.t-(fl.last??-1)<.16)return;fl.last=fl.t;letGo();ui()}
// empty the whole bomb bay in one quick burst
function dropAll(){if(!fl||won||fl.dump||!fl.cur)return;fl.dump=true;fl.next=0;rumble(900,.8);ui()}
function stepDump(dt){if(!fl.dump||!fl.cur||won)return;fl.next-=dt;let n=0;while(fl.next<=0&&fl.cur&&n++<3){letGo(true);fl.next+=.035}uiT=9}
const steerX=()=>clamp((held.r?1:0)-(held.l?1:0)+axis.x,-1,1),steerY=()=>clamp((held.u?1:0)-(held.d?1:0)+axis.y,-1,1);
// a plane below this planet's level smokes, then breaks down
function planeFail(){airBoom(planePos(),6);sBoom(60);flash(.4);rumble(700,1);let lost=0;for(const k in fl.load){const n=Math.ceil(fl.load[k]/2);lost+=n;fl.load[k]-=n}land();note('Your plane broke down and crashed!'+(lost?` You lost ${lost} bomb${lost>1?'s':''}.`:'')+' Upgrade it to level '+need('plane'))}
function stepFly(dt){fl.t+=dt;if(fl.weak&&!won){if(fl.t>LEVEL.fail)return planeFail();if(fl.t>1.5&&(fl.sm=(fl.sm||0)-dt)<=0){fl.sm=.07;puff(solid,{p:planePos().addScaledVector(fl.f,-3),v:new V3().randomDirection().multiplyScalar(2),s:1.1,life:1,c:'#3a3036'});if(!fl.told){fl.told=1;note('This plane is too weak for '+curP.n+'! It’s breaking down')}}}if(fl.fx&&(fl.fxT-=dt)<=0){fl.fx=null;uiT=9}const z=fl.fx,sp=eq('eng').speed*(z==='cold'?.6:1),tr=eq('wing').turn*(z==='stick'?.5:z==='cold'?.65:1),x=steerX()*(z==='dizzy'?-1:1),y=steerY();
 if(z&&Math.random()<dt*22)puff(solid,{p:planePos(),v:new V3().randomDirection().multiplyScalar(5),s:.6,life:.6,c:{cold:'#dff6ff',stick:RES[curP.mat][1],dizzy:'#a9c24a'}[z]});
 fl.bank=lerp(fl.bank,x,1-Math.exp(-6*dt));fl.alt=clamp(fl.alt+y*24*dt,16,60);fl.f.applyAxisAngle(fl.d,-fl.bank*tr*.75*dt);
 const ax=fl.d.clone().cross(fl.f).normalize(),a=sp*dt/(R0+fl.alt);fl.d.applyAxisAngle(ax,a).normalize();fl.f.applyAxisAngle(ax,a).projectOnPlane(fl.d).normalize();
 const p=planePos(),rt=fl.f.clone().cross(fl.d);planeM.position.copy(p);planeM.matrixAutoUpdate=true;
 M.makeBasis(fl.d.clone().cross(fl.f),fl.d,fl.f);planeM.quaternion.setFromRotationMatrix(M);planeM.rotateZ(fl.bank*.7);planeM.rotateX(-y*.2);for(const s of planeM.spin)s.rotation.z+=dt*26;
 if(held.drop||padFire)dropFly();stepDump(dt);
 if(fl.cur){const s=stats(parse(fl.cur));aim(fallSim(p,fl.f.clone().multiplyScalar(sp)),clamp(s.R/Math.cbrt(curP.hard),3,20),sh.up&&SHIELD_R)}else target.visible=false;
 for(const b of balloons)if(!b.t&&b.g.position.distanceTo(p)<8){b.t=25;const m=curP.loot*(1+lift()*.06),l={s:40*m,p:25*m};if(m>2)l.c=2*m;gain(l);tone(500,900,.12,.15);tone(900,1500,.16,.15,'triangle',.1);pop({p:p.clone()},l);ui()}
 if(!fl.cur&&!busy){fl.end+=dt;if(fl.end>1.6)return land()}}

// ---------- camera and input
const orbit={dir:new V3(.3,.35,1).normalize(),dist:330,vx:0,vy:0};const camDir=()=>orbit.dir;const ptr=new Map();let moved=0,pinch=0,hover=null,spinY=.6,pDown=false,lastDrag=0;
// keep the view off the exact top and bottom, where the planet can't be spun
function offPole(){const d=orbit.dir,m=.88;if(Math.abs(d.y)<=m)return;const h=Math.hypot(d.x,d.z),k=Math.sqrt(1-m*m);if(h<1e-4){d.x=0;d.z=1}else{d.x/=h;d.z/=h}d.set(d.x*k,Math.sign(d.y)*m,d.z*k)}
function turn(dx,dy){offPole();const r=new V3(0,1,0).cross(orbit.dir).normalize();orbit.dir.applyAxisAngle(new V3(0,1,0),-dx);const n=orbit.dir.clone().applyAxisAngle(r,-dy);orbit.dir.copy(n).normalize();offPole()}
const ray=new T.Raycaster();
function pick(e){const b=canvas.getBoundingClientRect();return pickAt((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2)}
function pickAt(x,y){ray.setFromCamera({x,y},cam);const p=ray.ray.origin.clone(),d=ray.ray.direction,m=-p.dot(d);p.addScaledVector(d,Math.max(0,m-125));
 for(let i=0;i<260;i++){p.addScaledVector(d,.8);const l=p.length();if(l<118&&l<=ground(p.clone().divideScalar(l)))return p.normalize()}return null}
canvas.onpointerdown=e=>{audio();if(e.isPrimary)ptr.clear();ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===1)moved=0;else moved=99;pinch=0;canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{const o=ptr.get(e.pointerId);if(!o){if(mode==='shop'&&tab==='drop')hover=pick(e);return}const dx=e.clientX-o[0],dy=e.clientY-o[1];ptr.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.hypot(dx,dy);
 if(ptr.size===2){const[a,b]=[...ptr.values()],D=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)orbit.dist=clamp(orbit.dist*pinch/D,190,520);pinch=D;return}
 if(mode==='shop'){if(tab==='drop'){if(moved>6){const k=orbit.dist/75000*1.0+.001;turn(dx*k,dy*k);lastDrag=performance.now()}}else spinY+=dx*.01}};
canvas.onpointerup=e=>{if(ptr.delete(e.pointerId)&&moved<=6&&mode==='shop'&&tab==='drop'){const d=pick(e);if(d)throwAt(d)}};
canvas.onpointercancel=canvas.onlostpointercapture=e=>ptr.delete(e.pointerId);canvas.onpointerleave=()=>hover=null;
canvas.addEventListener('wheel',e=>{e.preventDefault();orbit.dist=clamp(orbit.dist*(1+e.deltaY*.001),190,520)},{passive:false});
function throwAt(d){if(won)return;const k=G.sel;if(!(G.inv[k]>0))return note(keys().length?'Pick a bomb from the list first':'Out of bombs. Build more in the Bombs tab');
 if(CASE[parse(k).c].w>HAND)return note('Too heavy to throw by hand. Load it on an airplane');
 G.inv[k]--;const p=d.clone().multiplyScalar(ground(d)+55);release(k,p,d.clone().multiplyScalar(-18),false);if(!G.inv[k]){const n=keys().find(q=>CASE[parse(q).c].w<=HAND);if(n)G.sel=n}ui()}
const KH={left:'l',right:'r',up:'u',down:'d'}; // the names steering uses

// waiting for the player to press the key or button they want
let bind=null;const setBind=b=>{bind=b;ui()};
addEventListener('keydown',e=>{if(!bind||bind.type!=='key')return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;const{act,slot}=bind;if(Controls.setKey(act,slot,e.code,e.key)){note(Controls.KEYS[act][0]+' is now '+Controls.keyName(e.code));setBind(null)}else note('That key can’t be used. Try another')},true);
function nextBomb(d){const k=Object.keys(fl.load);if(k.length>1){fl.cur=k[(k.indexOf(fl.cur)+d+k.length)%k.length];ui()}}
addEventListener('keydown',e=>{if(Pads.busy||e.ctrlKey||e.metaKey||e.altKey&&!/^Alt/.test(e.code))return;const k=Controls.action(e.code);
 if(mode==='shop'){if(e.repeat||e.target.tagName==='INPUT')return;if(k==='prev'||k==='next'||k==='hide')e.preventDefault();if(k==='prev'||k==='next')setTab(k==='next'?1:-1);else if(k==='hide')setMin(!G.min);return}
 if(k){e.preventDefault();if(k==='drop'&&!e.repeat&&fl)dropFly();held[KH[k]||k]=1}if(mode==='space'||!fl||e.repeat)return;
 if(k==='all')dropAll();else if(k==='land')land();else if(k==='prev'||k==='next')nextBomb(k==='next'?1:-1);else if(!k&&/^Digit[1-9]$/.test(e.code)){const q=Object.keys(fl.load)[+e.code[5]-1];if(q){fl.cur=q;ui()}}});
addEventListener('keyup',e=>{const k=Controls.action(e.code);if(k)held[KH[k]||k]=0});addEventListener('blur',()=>{for(const k in held)held[k]=0});
const hold=(el,k)=>{el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);held[k]=1;if(k==='drop')dropFly()};el.onpointerup=el.onpointercancel=()=>held[k]=0;el.oncontextmenu=e=>e.preventDefault()};
$('pad').innerHTML=[['u','Climb','M12 4l9 14H3z',2,1],['l','Turn left','M4 12L18 3v18z',1,2],['d','Descend','M12 20L3 6h18z',2,2],['r','Turn right','M20 12L6 3v18z',3,2]].map(([k,n,p,c,r])=>`<button data-k="${k}" aria-label="${n}" style="grid-column:${c};grid-row:${r}"><svg viewBox="0 0 24 24"><path fill="#fff" d="${p}"/></svg></button>`).join('');
document.querySelectorAll('#pad button').forEach(b=>hold(b,b.dataset.k));hold($('drop'),'drop');$('all').onclick=()=>{$('all').blur();dropAll()};$('land').onclick=()=>mode==='space'?arrive(false):fl&&land();
$('bay').onclick=e=>{const b=e.target.closest('button');if(b&&fl){fl.cur=b.dataset.b;b.blur();ui()}};

// ---------- interface
let noteT=0,uiT=0;function note(t){noteT=performance.now()+4200;$('tip').textContent=t;$('tip').hidden=false}
const CB=r=>Controls.btnName(r),CK=a=>Controls.firstKey(a);
function goal(){const r=G.res;if(mode==='space')return Space.st.t>9?'':usePad?CB(0)+' or '+CB(7)+' fires. Dodge or blast rocks, grab the glowing loot':'Steer around rocks or blast them. Grab the glowing loot';if(won)return'';if(mode==='fly')return fl.cur?(fl.t>8?'':usePad?`${CB(0)} drops, ${CB(3)} drops all, ${CB(4)} and ${CB(5)} switch bombs, ${CB(1)} lands`:matchMedia('(pointer:coarse)').matches?'Drop when the yellow ring is on target. Fly into balloons for supplies':`${CK('left')} ${CK('right')} ${CK('up')} ${CK('down')} steer, ${CK('drop')} drops, ${CK('all')} drops everything. Fly into balloons for supplies`):'Bomb bay empty. Heading home';
 if(tab!=='drop')return'';if(G.pi&&(weak('bomb')||weak('plane'))&&G.n%3===0)return(weak('bomb')?'Your bombs are':'Your plane is')+' too weak for '+curP.n+'. Upgrade to level '+need('bomb');if(usePad&&G.n<4)return`Aim with the stick. ${CB(0)} drops, ${CB(4)} and ${CB(5)} change tabs`;if(G.n===0)return'Tap the planet to drop a bomb';if(!keys().length)return'Collect the loot, then build more in the Bombs tab';
 if(!planeOk())return'Save up scrap for your first airplane in the Planes tab';if(r.goo>=3&&!keys().some(k=>parse(k).x)&&G.pi===0&&G.n<60)return'You have goo! Try a special like the Mega duck in the Bombs tab';if(r.c<20&&G.eq.body<2)return'Bomb the same hole again: crystal is buried deeper down';if(r.u<5&&G.eq.body<3)return'Uranium glows orange, deep in the mantle';return'Drag to spin the planet, tap to drop'}
let html='',pend=false;
function ui(){ // free TNT so nobody ever gets stuck
 if(!busy&&!fl&&!won&&!usable()&&!can(stats(parse(TNT)).cost)){G.inv[TNT]=(G.inv[TNT]||0)+1;G.sel=TNT;note('You found a spare stack of TNT')}
 if(bind&&(mode!=='shop'||tab!=='drop'||sub.drop!=='keys'||G.min))bind=null;
 {const t=mode==='shop'&&(tab!=='drop'||sub.drop==='keys'&&!won),c=$('app').classList;if(c.contains('build')!==t){c.toggle('build',t);resize()}}
 $('res').innerHTML=Object.keys(RES).filter((k,i)=>i<2||(G.res[k]>=1&&(i<5||k===curP.mat||(mode==='shop'&&(tab==='bomb'||tab==='ship'))))).map(k=>`<span class="r" title="${RES[k][0]}">${icon(k)}${fmt(G.res[k])}</span>`).join('');
 $('pname').textContent=curP.n;const h=won?0:integrity()*100;$('bar').firstChild.style.width=h+'%';$('phealth').textContent=won?'Destroyed':(h>99.99?'100':h>=99?h.toFixed(2):h.toFixed(1))+'% of the planet left'+(sh.up?'. Shield at '+Math.ceil(clamp(sh.hp/sh.max,0,1)*100)+'%':sh.seen&&alive('gen').length?'. Shield down':'');
 $('win').classList.toggle('show',won&&card&&mode==='shop'&&tab!=='ship');
 if(mode==='space'){const q=Space.st;$('pname').textContent='To '+q.to.n;$('bar').firstChild.style.width=Space.progress()*100+'%';$('phealth').textContent=`Shield ${Math.max(0,q.shield)} of ${q.max}`}
 $('mute').innerHTML=`<svg viewBox="0 0 24 24" fill="#fff"><path d="M3 9h4l6-5v16l-6-5H3z"/><path fill="none" stroke="#fff" stroke-width="2" d="${G.mute?'M16 9l6 6m0-6l-6 6':'M16 8q4 4 0 8m3-11q6 7 0 14'}"/></svg>`;
 vPick();
 if(performance.now()>noteT){const t=goal();$('tip').textContent=t;$('tip').hidden=!t}
 $('all').hidden=mode!=='fly';$('all').disabled=!fl||!fl.cur||!!fl.dump;vAmmo();
 if(mode==='space'){$('bay').innerHTML='';return}
 if(fl){$('bay').innerHTML=Object.keys(fl.load).map(k=>`<button data-b="${k}" class="${k===fl.cur?'on':''}">${esc(nameOf(k))} x${fl.load[k]}</button>`).join('');return}
 if(pDown){pend=true;return}
 document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab));
 const n=tab==='drop'?vDrop():tab==='bomb'?vBomb():tab==='ship'?vShip():vPlane();if(n!==html){const f=document.activeElement,id=f&&$('body').contains(f)?f.id:'',sc=$('body').scrollTop;$('body').innerHTML=html=n;$('body').scrollTop=sc;if(id&&$(id))$(id).focus({preventScroll:true})}}
// Each tab is split into short sections (the row of buttons at the top) so nothing needs much scrolling
const sub={drop:'bombs',bomb:'case',plane:'go',ship:'hull'};
const segs=L=>`<div class="seg" style="grid-template-columns:repeat(${L.length},minmax(0,1fr))">${L.map(([v,n,dot])=>`<button id="sub-${v}" data-a="sub" data-v="${v}" class="${sub[tab]===v?'on':''}">${n}${dot?'<em></em>':''}</button>`).join('')}</div>`;
const bl=v=>v<10?String(Math.round(v*10)/10):fmt(v);
const nums=L=>`<div class="nums">${L.map(([n,v])=>`<div><b>${v}</b><small>${n}</small></div>`).join('')}</div>`;
const tile=(id,attr,on,name,info,cost,tag='')=>`<button class="tile ${on?'on':''}" id="${id}" ${attr}><b>${name}${tag}</b>${info?`<small>${info}</small>`:''}${cost?`<span class="cost">${cost}</span>`:''}</button>`;
const tiles=h=>`<div class="tiles">${h}</div>`,foot=h=>`<div class="foot">${h}</div>`;
// the endless upgrade strip for bombs, planes and ships
const LVN={bomb:'Bombs',plane:'Plane',ship:'Ship'};
function lvBar(k){const w=weak(k),to=G.lv[k]+1,c=LEVEL.price(k,to);return`<div class="lv ${w?'low':''}"><div><b>${LVN[k]} level ${G.lv[k]}</b><small>${w?(k==='ship'?planetOf(G.pi+1).n:esc(curP.n))+' needs level '+need(k):'Ready for '+(k==='ship'?planetOf(G.pi+1).n:esc(curP.n))}</small></div><button class="go" id="lv-${k}" data-a="lv" data-v="${k}" ${can(c)?'':'disabled'}>Level ${to}<span class="costs">${costs(c)}</span></button></div>`}
// customize controls
let ctl='';
function ctlPage(){const K=(ctl||(usePad?'pad':'key'))==='key',wait=(t,a,i)=>bind&&bind.type===t&&bind.act===a&&bind.slot===i;
 const chip=(t,a,i,n)=>`<button class="chip ${wait(t,a,i)?'on':''}" id="b-${t}-${a}-${i}" data-a="bind" data-k="${t}" data-v="${a}|${i}" aria-label="Change ${esc(t==='key'?Controls.KEYS[a][0]:Controls.PAD[a])}, now ${esc(n)}">${wait(t,a,i)?'Press…':esc(n)}</button>`;
 return`<div class="row ctl"><button id="ctl-key" data-a="ctl" data-v="key" class="chip ${K?'on':''}">Keyboard</button><button id="ctl-pad" data-a="ctl" data-v="pad" class="chip ${K?'':'on'}">Controller</button></div><p class="desc">${bind?'Press the '+(bind.type==='key'?'key':'button')+' you want, or tap it again to cancel.':!K&&!padSeen?'Connect a controller and press A to change its buttons.':'Tap one, then press the '+(K?'key':'button')+' you want.'}</p><div class="binds">`
 +(K?Object.keys(Controls.KEYS).map(a=>`<div><b>${Controls.KEYS[a][0]}</b>${Controls.keysOf(a).map((k,i)=>chip('key',a,i,Controls.keyName(k))).join('')}</div>`):['0','7','3','1','4','5','2','9'].map(a=>`<div><b>${Controls.PAD[a]}</b>${chip('pad',a,0,Controls.btnName(a))}</div>`)).join('')
 +(K?'':[['flip','Flip up and down'],['swap','Swap the sticks']].map(([k,n])=>`<div><b>${n}</b><button class="chip ${Controls[k]?'on':''}" id="opt-${k}" data-a="opt" data-v="${k}" aria-pressed="${Controls[k]}">${Controls[k]?'On':'Off'}</button></div>`).join(''))
 +`</div><button class="chip" id="ctlreset" data-a="ctlreset" data-v="${K?'key':'pad'}" style="margin:10px 0 14px">Reset ${K?'keyboard':'controller'} to normal</button>`}
function vDrop(){const S=sub.drop,top=segs([['bombs','Bombs'],['dig','Digging'],['foe','Danger'],['keys','Controls'],['help','Help']]);
 if(S==='dig')return top+`<p>Every blast shakes loose resources. Deeper layers hold the good stuff, and planes earn 50% more than throwing by hand.</p>`+[[curP.mat,RES[curP.mat][0]+', only on this planet','Surface'],['s','Scrap and powder','Surface'],['c','Crystal','8 m down'],['u','Uranium','25 m down'],['a','Antimatter','55 m down']].map(([r,n,d])=>`<div class="stat"><span class="r">${icon(r)}</span><span>${n}</span><span>${d}</span></div>`).join('');
 if(S==='foe'){const w=weaponNow(),q=shieldNow(),g=alive('gun').length,n=alive('gen').length;return top+`<h3>${w.n}</h3><p>${w.d}</p><p>${g?g+' launcher'+(g>1?'s':'')+' left. Bomb them to stop the shooting.':'All launchers destroyed!'}</p><h3>${q.n}</h3><p>${q.d}</p><p>${n?n+' generator'+(n>1?'s':'')+' left. Destroy them all to stop the shield for good.':'All generators destroyed!'}</p>`}
 if(S==='keys')return top+ctlPage();
 if(S==='help')return top+`<h3>Controller</h3><p id="padlive">${esc(padLive())}</p>${padSeen?`<button class="go pb" id="padgo" data-a="padset">Set up my buttons</button><p>Test every button here. Press ${CB(1)} to leave this page.</p>${Pads.known(padSeen)?'<button class="go pb" id="padreset" data-a="padreset">Undo my button setup</button>':''}`:'<p>No controller found? Turn it on and connect it to this device, tap the game once, then press A. If nothing shows up, close other tabs that use it, try a USB cable, or switch it to another mode. Chrome and Edge work best.</p>'}<p>${padText()}</p><button id="wipe" data-a="wipe">${wipe?'Really start over? Tap again to erase everything':'Start over from one TNT'}</button>`;
 const k=keys(),c=stats(parse(TNT)).cost,t=can(c),p=planeOk()&&k.length;
 return top+(k.length?tiles(k.map((q,i)=>{const s=stats(parse(q)),hv=s.w>HAND;return tile('i'+i,`data-a="sel" data-v="${q}"`,q===G.sel,esc(nameOf(q)),hv?'Needs an airplane':'Blast x'+bl(s.P),'x'+G.inv[q])}).join('')):'<p>The crate is empty. Build more in the Bombs tab.</p>')
 +(t||p?foot(`<div class="row">${t?`<button class="go" id="quick" data-a="quick">Build TNT <span class="costs">${costs(c)}</span></button>`:''}${p?'<button class="go" id="tk" data-a="tab" data-v="plane">Load a plane</button>':''}</div>`):'')}
let wipe=false;
// drop the parts you can't pay for, keeping the one just picked
// special bombs only exist on the planet whose material they are made from
const isLocal=x=>x<1||(x>=100?Math.floor(x/100)-1===G.pi:curP.mat in SPEC[x].cost);
function trim(keep,mod){const b=G.bd;if(!isLocal(b.x))b.x=0;const ok=()=>can(stats(b).cost);if(ok())return;if(keep!=='x')b.x=0;while(!ok()&&b.m.some(m=>m!==mod))b.m.splice(b.m.findIndex(m=>m!==mod),1);if(!ok()&&keep!=='h')b.h=0;if(!ok()&&keep!=='f')b.f=0;
 if(!keep){while(!ok()&&b.c>0)b.c--;b.m=b.m.slice(0,CASE[b.c].slots)}}
// the strongest bomb you can pay for right now, that you can also carry
function strongest(){const W=Math.max(HAND,lift());let best=null;for(let c=0;c<CASE.length;c++)if(CASE[c].w<=W)for(let f=0;f<FILL.length;f++)for(let h=0;h<MAT.length;h++){const q={c,f,h,m:[],x:0},s=stats(q);if(!can(s.cost))continue;const M=MAT[h],v=s.P*s.wr**2*s.dp*(1+(M.echo||0)+(M.shards||0)*.11+(M.gas||0)*.09+(h===3||h===4?.55:0));if(!best||v>best.v)best={v,q}}
 if(!best)return null;const b=best.q;for(const m of['echo','magnet','fire','drill'])if(b.m.length<CASE[b.c].slots){b.m.push(m);if(!can(stats(b).cost))b.m.pop()}return b}
function vBomb(){const b=G.bd,s=stats(b),k=keyOf(b),C=CASE[b.c],S=sub.bomb,max=Math.min(999,...Object.keys(s.cost).map(r=>Math.floor(G.res[r]/s.cost[r])));
 const afford=q=>can(stats({c:b.c,f:0,m:[],h:0,x:0,...q}).cost),per=c=>Object.fromEntries(Object.entries(c).map(([r,v])=>[r,Math.ceil(v*C.units)]));
 const o=(a,v,on,p,c,info)=>tile(a+v,`data-a="${a}" data-v="${v}"`,on,p.n,info,costs(c),a==='spec'&&fresh_.has(+v)?' <span class="new">New</span>':'');
 let h='',d='';
 if(S==='case'){h=CASE.map((p,i)=>i===b.c||afford({c:i})?o('case',i,i===b.c,p,p.cost,p.w<=HAND?'Throw or fly':'Plane only'):'').join('');d=C.d}
 if(S==='fill'){h=FILL.map((p,i)=>i===b.f||afford({f:i})?o('fill',i,i===b.f,p,per(p.cost),'Blast x'+p.x):'').join('');d='A stronger explosive makes everything bigger.'}
 if(S==='mat'){h=MAT.map((p,i)=>i===b.h||afford({h:i})?o('mat',i,i===b.h,p,per(p.cost)):'').join('');d=MAT[b.h].d}
 if(S==='spec'){const ids=[];for(let n=0;n<(G.made[G.pi]||1);n++)ids.push(100+G.pi*100+n);const inv=ids.reverse().filter(x=>x!==b.x&&afford({x})).slice(0,12);if(b.x>=100)inv.unshift(b.x);
  h=o('spec',0,!b.x,SPEC[0],{})+inv.map(x=>o('spec',x,b.x===x,specOf(x),per(specOf(x).cost))).join('')+SPEC.map((c,i)=>i&&(i===b.x||(isLocal(i)&&afford({x:i})))?o('spec',i,b.x===i,c,per(c.cost)):'').join('');d=b.x?specOf(b.x).d:'Special bombs can only be built on this planet, so stock up before you leave.'}
 if(S==='mod'){h=C.slots?Object.keys(MOD).filter(m=>b.m.includes(m)||afford({m:[m]})).map(m=>o('mod',m,b.m.includes(m),MOD[m],per(MOD[m].cost))).join(''):'';d=!C.slots?'A TNT bundle has no room for gadgets. Pick a bigger casing.':b.m.length?b.m.map(m=>MOD[m].d).join('. '):`Pick up to ${C.slots}.`}
 return(weak('bomb')||S==='case'?lvBar('bomb'):'')+segs([['case','Casing'],['fill','Boom'],['mat','Shell'],['spec','Special',[...fresh_].some(x=>afford({x}))],['mod','Gadgets']])
 +`<div class="head"><input id="bname" aria-label="Bomb name" maxlength="28" value="${esc(nameOf(k))}" autocomplete="off"><button class="go" id="best" data-a="best">Strongest</button></div>`
 +nums([['Blast','x'+bl(s.P)],['Width',Math.round(s.R*2)+' m'],['Depth',Math.round(s.D)+' m'],['Weight',s.w+' t']])
 +(h?tiles(h):'')+`<p class="desc">${esc(d)}</p>`
 +foot(`<div class="costs">${costs(s.cost,true)}<span class="have">You have ${G.inv[k]||0}</span></div><div class="row"><button class="go" id="b1" data-a="build" data-v="1" ${max<1?'disabled':''}>Build 1</button>${max>=5?'<button class="go" id="b5" data-a="build" data-v="5">Build 5</button>':''}${max>1?`<button class="go" id="bm" data-a="build" data-v="${max}">Max (${max})</button>`:''}</div>`)}
// the best set of parts you can pay for: fills empty slots first, then upgrades from the top down
function plan(P){const B={...G.res},cur={},buy={},ok=c=>Object.keys(c).every(r=>B[r]>=c[r]),add=(c,n)=>{for(const r in c)B[r]-=c[r]*n};
 for(const k in P){cur[k]=G.eq[k]??-1;if(cur[k]<0&&(G.own[k].includes(0)||ok(P[k].list[0].cost))){cur[k]=0;if(!G.own[k].includes(0)){add(P[k].list[0].cost,1);buy[k]=0}}}
 for(let i=4;i>0;i--)for(const k in P){const p=P[k].list[i];if(!p||cur[k]<0||i<=cur[k])continue;const old=buy[k]!=null?P[k].list[buy[k]].cost:null;if(G.own[k].includes(i)){if(old)add(old,-1);delete buy[k];cur[k]=i;continue}
  if(old)add(old,-1);if(ok(p.cost)){add(p.cost,1);buy[k]=i;cur[k]=i}else if(old)add(old,1)}
 const cost={};for(const k in buy)for(const r in P[k].list[buy[k]].cost)cost[r]=(cost[r]||0)+P[k].list[buy[k]].cost[r];
 return{cur,buy,cost,any:Object.keys(P).some(k=>cur[k]>=0&&cur[k]!==(G.eq[k]??-1))}}
const upBtn=(P,name)=>{const q=plan(P);return q.any?`<button class="go up" id="up" data-a="up">${name} <span class="costs">${costs(q.cost)}</span></button>`:''};
const info=(P,k,p,i)=>[p.speed&&'Speed '+p.speed,p.turn&&'Turn '+p.turn,P===PART&&k==='body'&&'Health '+PLANE_HP[i],p.lift&&'Lifts '+p.lift+' t',p.cap&&p.cap+' bombs',p.shield&&'Shield '+p.shield,p.v&&'Speed '+p.v,p.shots&&'Power '+p.dmg*p.shots,p.reach&&'Reach '+p.reach+' m'].filter(Boolean).join(', ');
const partTiles=(P,k)=>{const h=P[k].list.map((p,i)=>{const own=G.own[k].includes(i);return!own&&!can(p.cost)?'':tile(k+i,`data-a="part" data-k="${k}" data-v="${i}"`,G.eq[k]===i,p.n,info(P,k,p,i),own?(G.eq[k]===i?'Fitted':'Yours'):costs(p.cost))}).join('');return(h?tiles(h):'')+'<p class="desc">Better parts show up when you have the resources.</p>'};
const paints=()=>`<div class="sw">${PAINT.map((c,i)=>`<button id="pt${i}" data-a="paint" data-v="${c}" class="${c===G.paint?'on':''}" style="background:${c}" aria-label="Paint ${i+1}"></button>`).join('')}</div>`;
function vPlane(){fixLoad();const ok=planeOk(),L=lift(),w=lw(load),n=ln(load),S=sub.plane;
 let h=(ok?lvBar('plane'):'')+segs([['go','Fly'],['body','Body'],['wing','Wings'],['eng','Engine'],['bay','Bay'],['paint','Paint']]);
 if(ok)h+=nums([['Speed',eq('eng').speed],['Turning',eq('wing').turn],['Health',PLANE_HP[G.eq.body]+Math.floor((G.lv.plane-1)/2)],['Load',w+'/'+L+' t'],['Bombs',n+'/'+eq('bay').cap]]);
 if(S==='paint')h+=paints();else if(S!=='go')h+=partTiles(PART,S);
 else{h+=upBtn(PART,ok?'Fit better parts':'Build plane parts');
  if(!ok)h+=`<p>You need four parts to get airborne. You keep every part you build.</p><p>Still needed: ${Object.keys(PART).filter(k=>G.eq[k]==null).map(k=>PART[k].n.toLowerCase()+' ('+PART[k].list[0].cost.s+' scrap)').join(', ')}.</p>`;
  else h+=keys().map((k,i)=>`<div class="step"><b>${esc(nameOf(k))} ${load[k]||0}/${G.inv[k]}</b><button id="lm${i}" data-a="less" data-v="${k}" aria-label="Load one less">−</button><button id="lp${i}" data-a="more" data-v="${k}" aria-label="Load one more">+</button></div>`).join('')||'<p>Build some bombs first.</p>'}
 return h+(ok?foot(`<div class="row"><button class="go big" id="off" data-a="off" ${n?'':'disabled'}>${n?(weak('plane')?'Risk it: take off':'Take off'):'No bombs loaded'}</button>${manual?'<button class="go" id="fillup" data-a="fillup">Fill up</button>':''}</div>`):'')}
function vShip(){const q=k=>SHIP[k].list[G.eq[k]],S=sub.ship;return lvBar('ship')+segs([['hull','Hull'],['thr','Jets'],['gun','Blaster'],['mag','Scoop'],['paint','Paint']])
 +nums([['Shield',q('hull').shield+Math.floor((G.lv.ship-1)/2)],['Speed',q('thr').v],['Power',q('gun').dmg*q('gun').shots],['Scoop',q('mag').reach+' m']])+(S==='paint'?paints():partTiles(SHIP,S))
 +foot(upBtn(SHIP,'Fit better parts')+(won&&card?`<div class="row"><button class="go big" id="lift" data-a="launch">${weak('ship')?'Risk it: launch':'Launch to '+planetOf(G.pi+1).n}</button></div>`:`<p class="desc">Destroy ${esc(curP.n)}, then fly this ship to the next planet.</p>`))}
let shown='';function preview(){const k=tab==='bomb'?'b'+keyOf(G.bd):tab+JSON.stringify(G.eq)+G.paint;if(k===shown)return;shown=k;spinY=.6;while(holder.children.length)free(holder.children[0]);
 const m=tab==='bomb'?bombModel(G.bd):tab==='ship'?shipModel(G.eq,G.paint):planeModel(G.eq,G.paint);m.scale.setScalar(tab==='bomb'?1.35:tab==='ship'?[1.5,1.15,1.05,.95][G.eq.hull]:.95-(G.eq.wing===4?.35:0));if(tab==='bomb')m.rotation.x=-.25;holder.add(m);holder.m=m}
// ---------- hide the menu: swipe it down (or tap the handle), swipe up to bring it back
const phone=()=>matchMedia('(max-width:760px)').matches;
function setMin(v){$('panel').style.transform='';if(!!G.min===v)return;G.min=v;$('app').classList.toggle('min',v);dirty=true;ui()}
let sw=null,swiped=0;
for(const el of[$('grab'),$('tabs')]){
 el.addEventListener('pointerdown',e=>{sw={x:e.clientX,y:e.clientY,id:e.pointerId,el,m:false}});
 addEventListener('pointermove',e=>{if(!sw||sw.el!==el||sw.id!==e.pointerId)return;const d=e.clientY-sw.y;if(!sw.m&&Math.hypot(d,e.clientX-sw.x)>8){sw.m=true;el.setPointerCapture(e.pointerId)}
  if(sw.m&&phone()){const h=$('panel').offsetHeight-78;$('panel').style.transition='none';$('panel').style.transform=`translateY(${clamp((G.min?h:0)+d,0,h)}px)`}});
 addEventListener('pointerup',e=>{if(!sw||sw.el!==el||sw.id!==e.pointerId)return;const d=phone()?e.clientY-sw.y:e.clientX-sw.x,m=sw.m;sw=null;$('panel').style.transition='';$('panel').style.transform='';if(m){swiped=performance.now();if(d>30)setMin(true);else if(d<-30)setMin(false)}});
 el.addEventListener('pointercancel',()=>{sw=null;$('panel').style.transition='';$('panel').style.transform=''})}
$('grab').onclick=()=>{if(performance.now()-swiped>300)setMin(!G.min)};
{let t=null;const b=$('body'); // pulling down on the menu itself also hides it, once it is scrolled to the top
 b.addEventListener('touchstart',e=>{t=b.scrollTop<=0&&e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
 b.addEventListener('touchend',e=>{if(!t||!phone())return;const q=e.changedTouches[0],y=q.clientY-t[1];if(y>70&&y>Math.abs(q.clientX-t[0])*1.5&&b.scrollTop<=0)setMin(true);t=null},{passive:true})}
$('pick').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.q){const c=stats(parse(TNT)).cost;if(can(c)){pay(c);G.inv[TNT]=(G.inv[TNT]||0)+1;G.sel=TNT;tone(300,600,.12,.12)}}else G.sel=b.dataset.k;b.blur();dirty=true;ui()};
// bombs left on the plane: one block per bomb, or a share of 24 blocks for very big loads
let ammoKey='';function vAmmo(){$('ammo').hidden=!fl;if(!fl)return;const n=ln(fl.load),t=fl.total,k=n+'/'+t+'/'+fl.hp+fl.fx;if(k===ammoKey)return;ammoKey=k;const B=Math.min(t,24),f=Math.ceil(n/t*B);
 $('abar').innerHTML=Array.from({length:B},(_,i)=>`<i class="${i<f?'f':''}"></i>`).join('');$('abar').classList.toggle('low',n<=t*.25);$('hbar').innerHTML=Array.from({length:fl.maxHp},(_,i)=>`<i class="${i<fl.hp?'f':''}"></i>`).join('');$('hbar').classList.toggle('low',fl.hp<=fl.maxHp*.34);$('htext').textContent=fl.fx?EFFECT[fl.fx][0]:'Plane health';
 $('atext').textContent=n?`${n} of ${t} bombs left`:'No bombs left'}
let pickHtml='';function vPick(){const on=G.min&&mode==='shop'&&tab==='drop'&&!won;$('pick').style.display=on?'flex':'none';if(!on)return;
 const h=keys().filter(k=>CASE[parse(k).c].w<=HAND).map(k=>`<button data-k="${k}" class="${k===G.sel?'on':''}">${esc(nameOf(k))} x${G.inv[k]}</button>`).join('')+(can(stats(parse(TNT)).cost)?'<button class="go" data-q="1">Build a TNT</button>':'');if(h!==pickHtml)$('pick').innerHTML=pickHtml=h}
$('tabs').onclick=e=>{if(performance.now()-swiped<300)return;const b=e.target.closest('button');if(b){setMin(false);tab=b.dataset.tab;if(tab==='bomb')trim();$('body').scrollTop=0;target.visible=false;ui()}};
$('body').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const{a,v,k}=b.dataset;
 if(a!=='wipe')wipe=false;
 if(a==='sub'){sub[tab]=v;$('body').scrollTop=0}
 if(a==='best'){const q=strongest();if(q){G.bd=q;note('Picked the strongest bomb you can carry')}else note('Collect more resources first')}
 if(a==='up'){const P=tab==='ship'?SHIP:PART,q=plan(P);if(can(q.cost)){pay(q.cost);for(const z in q.buy)G.own[z].push(q.buy[z]);for(const z in P)if(q.cur[z]>=0)G.eq[z]=q.cur[z];manual=false;tone(200,800,.25,.14)}}
 if(a!=='bind')bind=null;
 if(a==='bind'){const[act,q]=v.split('|'),same=bind&&bind.type===k&&bind.act===act&&bind.slot===+q;if(k==='pad'&&!padSeen){note('Connect a controller and press A first');return}bind=same?null:{type:k,act,slot:+q,ready:false}}
 if(a==='ctl')ctl=v;if(a==='opt')Controls.toggle(v);if(a==='ctlreset'){Controls.reset(v);note('Controls are back to normal')}
 if(a==='padset')return padSetup();if(a==='padreset'){Pads.reset(padSeen);padAsked[padSeen]=1;note('Back to the normal buttons')}
 if(a==='fillup')manual=false;
 if(a==='lv'){const c=LEVEL.price(v,G.lv[v]+1);if(can(c)){pay(c);G.lv[v]++;tone(300,600,.15,.14);tone(600,1200,.25,.14,'triangle',.12);note(LVN[v]+' upgraded to level '+G.lv[v]);if(won&&card)winCard()}}
 if(a==='sel')G.sel=v;if(a==='tab'){tab=v;$('body').scrollTop=0}
 if(a==='quick'){pay(stats(parse(TNT)).cost);G.inv[TNT]=(G.inv[TNT]||0)+1;G.sel=TNT;tone(300,600,.12,.12)}
 if(a==='case'){G.bd.c=+v;G.bd.m=G.bd.m.slice(0,CASE[v].slots);trim('c')}if(a==='fill'){G.bd.f=+v;trim('f')}if(a==='mat'){G.bd.h=+v;trim('h')}if(a==='spec'){fresh_.delete(+v);G.bd.x=+v;trim('x')}
 if(a==='mod'){const i=G.bd.m.indexOf(v);if(i>=0)G.bd.m.splice(i,1);else{if(G.bd.m.length>=CASE[G.bd.c].slots)G.bd.m.shift();G.bd.m.push(v);trim('m',v)}}
 if(a==='build'){const q=keyOf(G.bd),c=stats(G.bd).cost;if(+v>0&&can(c,+v)){pay(c,+v);G.inv[q]=(G.inv[q]||0)+ +v;if(CASE[G.bd.c].w<=HAND)G.sel=q;tone(260,520,.12,.14);tone(520,780,.12,.12,'triangle',.1);note(`Built ${v} ${nameOf(q)}`)}}
 if(a==='part'){const p=(PART[k]||SHIP[k]).list[v];if(!G.own[k].includes(+v)){if(!can(p.cost)){note('Need more: '+Object.keys(p.cost).filter(r=>G.res[r]<p.cost[r]).map(r=>fmt(Math.ceil(p.cost[r]-G.res[r]))+' '+RES[r][0].toLowerCase()).join(', '));return}pay(p.cost);G.own[k].push(+v);tone(200,800,.25,.14)}G.eq[k]=+v;manual=false}
 if(a==='paint')G.paint=v;if(a==='less'&&load[v]){manual=true;load[v]--}
 if(a==='more'&&(load[v]||0)<G.inv[v]){if(ln(load)>=eq('bay').cap)note('The bomb bay is full');else if(lw(load)+CASE[parse(v).c].w>lift())note('Too heavy to take off with that');else{manual=true;load[v]=(load[v]||0)+1}}
 if(a==='wipe'){if(!wipe)wipe=true;else{wipe=false;G=fresh();load=null;won=card=false;setPlanet();note('Fresh start. Good luck')}}
 dirty=true;if(a==='launch')return launch();if(a==='off')takeoff();else ui()});
$('body').addEventListener('input',e=>{if(e.target.id==='bname'){const k=keyOf(G.bd),v=e.target.value.trim();if(v)G.names[k]=v;else delete G.names[k];dirty=true}});
$('body').addEventListener('pointerdown',()=>pDown=true);for(const n of['pointerup','pointercancel'])addEventListener(n,()=>setTimeout(()=>{pDown=false;if(pend){pend=false;ui()}},60));
$('mute').onclick=()=>{G.mute=!G.mute;dirty=true;ui()};
addEventListener('pagehide',()=>save());document.addEventListener('visibilitychange',()=>document.hidden&&save());window.claude?.hot?.snapshot?.(()=>{save();return{}});

// ---------- game controller
let padSeen='',padLast=0,padAsked={};
const padLive=()=>{const p=padObj;return padBlocked?'This window blocks game controllers':p?(padName||'Controller')+': '+(Pads.live(p)||'press something to test it'):'No controller found yet'};
function padSetup(){if(padObj)Pads.start(padObj,ok=>{pPrev=Array(17).fill(true);note(ok?'Controller is ready to play!':ok===false?'Setup needs at least the A button. Try again from Help':'Controller setup cancelled');ui()})}
let usePad=false,padName='',padBlocked=false,pPrev=[],repT=0,padIdx=0,padObj=null;
function rumble(ms,k){if(!usePad||!padObj)return;try{const p=padObj.vibrationActuator?.playEffect?.('dual-rumble',{duration:Math.min(1500,ms),strongMagnitude:clamp(k,.1,1),weakMagnitude:clamp(k*.7,.1,1)});p?.catch?.(()=>{})}catch(e){}}
function padText(){if(padBlocked)return'This window blocks game controllers. Try opening the game in its own browser tab.';return`${Controls.swap?'Right':'Left'} stick aims and steers. The D-pad moves through menus. Change what the buttons do in the Controls section.`}
addEventListener('gamepadconnected',e=>{if(!padObj)note('Controller found! Press A')});
addEventListener('gamepaddisconnected',e=>{Pads.forget(e.gamepad?.index);if(padObj&&e.gamepad&&e.gamepad.index!==padObj.index)return;padSeen='';usePad=false;$('app').classList.remove('pad');padName='';padObj=null;padFire=false;axis.x=axis.y=0;pPrev=[];note('Controller disconnected');ui()});
for(const n of['pointerdown','keydown'])addEventListener(n,e=>{if(e.isTrusted&&usePad&&(n==='pointerdown'||(e.code&&!/^Gamepad/.test(e.key)&&performance.now()-padLast>250))){usePad=false;hover=null;$('app').classList.remove('pad')}},true);
const inBody=()=>{const a=document.activeElement;return a&&a.tagName==='BUTTON'&&$('body').contains(a)?a:null};
function navTo(dx,dy){if(G.min)setMin(false);const L=[...$('body').querySelectorAll('button:not(:disabled)')];if(!L.length)return;const cur=inBody();let best=null;
 if(cur){const c=cur.getBoundingClientRect(),cx=c.left+c.width/2,cy=c.top+c.height/2;let bs=1e9;for(const e of L){if(e===cur)continue;const q=e.getBoundingClientRect(),x=q.left+q.width/2-cx,y=q.top+q.height/2-cy,m=dx?x*dx:y*dy,o=Math.abs(dx?y:x);if(m<5||(dx&&o>20))continue;const v=m+o*.3;if(v<bs){bs=v;best=e}}}
 else best=(!padIdx&&(dx||dy)&&$('body').querySelector('.foot .row .go:not(:disabled)'))||L[clamp(padIdx,0,L.length-1)];
 if(best){best.focus({preventScroll:true});best.scrollIntoView({block:'nearest'});const b=$('body');if(L.indexOf(best)===0)b.scrollTop=0;padIdx=L.indexOf(best)}}
function setTab(d){const t=['drop','bomb','plane','ship'];tab=t[(t.indexOf(tab)+d+4)%4];if(tab==='bomb')trim();document.activeElement?.blur?.();padIdx=0;$('body').scrollTop=0;target.visible=false;tone(500,600,.05,.06);ui();if(tab!=='drop')navTo(0,1)}
function pollPad(dt){let ps;try{ps=navigator.getGamepads?[...navigator.getGamepads()]:[]}catch(e){padBlocked=true;return}
 if(document.featurePolicy?.allowsFeature?.('gamepad')===false)padBlocked=true;
 const live=ps.filter(p=>p&&p.connected!==false);if(Pads.busy){padFire=false;axis.x=axis.y=0;Pads.feed(live);return}
 const on=new Set(live.filter(Pads.active)),mine=live.find(q=>q.index===padObj?.index),p=on.has(mine)?mine:[...on][0]||mine;padFire=false;axis.x=axis.y=0;if(!p)return;
 if(padObj?.index!==p.index)pPrev=[];padObj=p;if(on.has(p))padLast=performance.now();
 if(on.has(p)&&!usePad){usePad=true;$('app').classList.add('pad');if(padSeen!==p.id){padSeen=p.id;padName=(p.id||'Controller').replace(/\(.*$/,'').replace(/^[0-9a-f]{4}-[0-9a-f]{4}-/i,'').trim()||'Controller';note('Controller connected')}ui();
  if(p.mapping!=='standard'&&!Pads.known(p.id)&&!padAsked[p.id]&&mode==='shop'){padAsked[p.id]=1;return padSetup()}}
 if($('padlive')){const t=padLive();if($('padlive').textContent!==t)$('padlive').textContent=t}
 const raw=Pads.read(p);
 if(bind){padFire=false;axis.x=axis.y=0;const i=raw.b.findIndex(Boolean);if(i<0)bind.ready=true;else if(bind.ready){if(bind.type==='key'){if(i===1)setBind(null)}else if(Controls.setPad(bind.act,i)){note(Controls.PAD[bind.act]+' is now '+Controls.btnName(bind.act));setBind(null)}else{bind.ready=false;note('That one can’t be changed. Try another button')}}pPrev=Array(17).fill(true);return}
 const std=Controls.apply(raw),now=std.b,hit_=i=>now[i]&&!pPrev[i],dz=v=>Math.abs(v||0)<.18?0:Math.sign(v)*(Math.abs(v)-.18)/.82;
 const x=dz(std.a[0]),y=dz(std.a[1]),x2=dz(std.a[2]),y2=dz(std.a[3]),dx=(now[15]?1:0)-(now[14]?1:0),dy=(now[13]?1:0)-(now[12]?1:0);
 if(!usePad){pPrev=now;return}
 if(mode!=='shop'){axis.x=clamp(x+dx,-1,1);axis.y=clamp((Controls.flip?y:-y)-dy,-1,1);padFire=(now[0]&&pPrev[0]!=='held')||now[7];
  if(mode==='fly'&&fl){const k=Object.keys(fl.load),i=k.indexOf(fl.cur);if(k.length&&(hit_(4)||hit_(5))){fl.cur=k[(i+(now[5]?1:-1)+k.length)%k.length];ui()}if(hit_(3))dropAll();if(fl&&hit_(1))land()}
  else if(mode==='space'&&hit_(9))arrive(false)}
 else if(tab==='drop'&&(sub.drop==='help'||sub.drop==='keys')&&!G.min&&!won){ // a safe page for testing buttons
  const S=sub.drop==='keys',mx=dx||(S&&Math.abs(x)>.6?Math.sign(x):0),my=dy||(S&&Math.abs(y)>.6?Math.sign(y):0);if(mx||my){repT-=dt;if(repT<=0){repT=repT<-90?.38:.13;navTo(my?0:mx,my)}}else repT=-99;hover=null;if(hit_(1)){sub.drop='bombs';ui()}else if(hit_(0)&&inBody())inBody().click()}
 else{if(hit_(2))setMin(!G.min);if(hit_(4))setTab(-1);if(hit_(5))setTab(1);
  if(won&&card&&tab!=='ship'){if(hit_(0)||hit_(9))board()}
  else{const menu=tab!=='drop',nx=dx||(menu&&Math.abs(x)>.6?Math.sign(x):0),ny=dy||(menu&&Math.abs(y)>.6?Math.sign(y):0);
   if(nx||ny){repT-=dt;if(repT<=0){repT=repT<-90?.38:.13;navTo(ny?0:nx,ny)}}else repT=-99;
   if(!menu&&!won){if(x||y||x2){turn(-(x+x2)*dt*1.5,y*dt*1.3);lastDrag=performance.now();if((x||y)&&inBody())document.activeElement.blur()}orbit.dist=clamp(orbit.dist*(1+y2*dt),190,520);hover=pickAt(0,0)}
   else{spinY+=x2*dt*4;if(y2)$('body').scrollTop+=y2*dt*900}
   if(hit_(1)){if(inBody()&&!menu)document.activeElement.blur();else if(menu){tab='ship';setTab(1)}}
   const f=inBody();if(hit_(0)&&f)f.click();else if(!menu&&!won&&(hit_(7)||hit_(0))){const d=pickAt(0,0);if(d)throwAt(d)}}}
 pPrev=now;if(mode!==pollPad.m){pollPad.m=mode;if(now[0])pPrev[0]='held'}else if(pPrev[0]&&pollPad.h)pPrev[0]='held';pollPad.h=pPrev[0]==='held'}
// ---------- main loop
function resize(){const w=$('stage').clientWidth,h=$('stage').clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(resize.on)renderer.render(mode==='space'?Space.scene:mode==='shop'&&tab!=='drop'&&!won?shop:scene,cam)}
const stageRO=new ResizeObserver(resize);stageRO.observe($('stage'));
const look=new V3(),cp=new V3(0,0,330);let last=performance.now(),saveT=0;
function step(dt){
 if(comboT>0)comboT-=dt;wide=Math.max(0,wide-dt);
 for(let i=queue.length-1;i>=0;i--){const q=queue[i];if(!q)continue;q.t-=dt;if(q.t<=0){queue.splice(i,1);hit(q)}}
 for(let i=falling.length-1;i>=0;i--){const f=falling[i];if(!f)continue;const p=f.m.position;f.v.addScaledVector(p,-GRAV*dt/p.length());p.addScaledVector(f.v,dt);f.m.lookAt(p.clone().add(f.v));const d=p.clone().normalize();if(sh.up&&!f.thru&&p.length()<=SHIELD_R&&p.length()>SHIELD_R-12){if(shieldOpen(d)){f.thru=true;continue}const tr=shieldTrick(f,stats(f.b).P);if(tr==='bounce'){f.bounced=true;f.v.reflect(d).multiplyScalar(.55).addScaledVector(d,9);p.setLength(SHIELD_R+.3);sh.flash=.5;tone(200,520,.2,.14);continue}free(f.m);falling.splice(i,1);busy--;G.drops++;shieldHit(f,d,tr);invent();continue}if(p.length()<=ground(d)){free(f.m);falling.splice(i,1);busy--;G.drops++;detonate(f,d);invent()}}
 for(let i=actors.length-1;i>=0;i--){const a=actors[i];a.t+=dt;if(a.t>=a.life){free(a.m);actors.splice(i,1)}else a.fn(a.t,a.m)}
 if(fl)stepFly(dt);stepDefence(dt);stepFx(dt);
 for(const b of balloons){b.t=Math.max(0,b.t-dt);b.g.visible=!!fl&&!b.t;b.g.position.copy(b.d).multiplyScalar(R0+31);b.g.quaternion.setFromUnitVectors(UP,b.d)}}
function camera(dt){const ease=k=>1-Math.exp(-k*dt);let want,at,up;const f=cam.aspect<1?1/Math.max(.55,cam.aspect):1;
 if(mode==='shop'){if(tab==='drop'&&!busy&&!hover&&!ptr.size&&performance.now()-lastDrag>4000)turn(-dt*.03,0);
  want=orbit.dir.clone().multiplyScalar(orbit.dist*Math.min(f,1.45));at=new V3(0,-orbit.dist*.02,0);up=new V3(0,1,0)}
 else if(wide>0){want=wideD.clone().multiplyScalar(300*Math.min(f,1.4)).addScaledVector(fl.f,-90);at=wideD.clone().multiplyScalar(70);up=fl.f}
 else{const p=planePos();want=p.clone().addScaledVector(fl.f,-17*Math.min(f,1.3)).addScaledVector(fl.d,11);at=p.addScaledVector(fl.f,15).addScaledVector(fl.d,-9);up=fl.d}
 const k=mode==='fly'&&!wide?ease(6):ease(5);cp.lerp(want,k);look.lerp(at,mode==='fly'&&!wide?ease(9):k);camUp.lerp(up,ease(5)).normalize();
 cam.position.copy(cp);cam.up.copy(camUp);cam.lookAt(look);shake*=Math.exp(-4*dt);if(shake>.02&&!matchMedia('(prefers-reduced-motion:reduce)').matches)cam.position.addScaledVector(new V3().randomDirection(),shake);
 sun.target.position.set(0,0,0);sun.position.copy(cam.position).normalize().multiplyScalar(2).add(new V3(1,.9,0).applyQuaternion(cam.quaternion)).multiplyScalar(100)}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;pollPad(dt);
 if(mode==='space'){Space.step(dt,steerX(),steerY(),held.drop||padFire);if((uiT+=dt)>.25){uiT=0;ui()}if(mode==='space'){Space.camera(cam,dt);renderer.render(Space.scene,cam);return}}
 step(dt);
 if((uiT+=dt)>.5){uiT=0;ui()}if((saveT+=dt)>6){saveT=0;if(dirty)save()}
 if(mode==='shop'&&tab!=='drop'&&!busy&&(!won||(card&&tab==='ship'))){preview();spinY+=ptr.size?0:dt*.5;holder.rotation.y=spinY;for(const s of holder.m.spin||[])s.rotation.z+=dt*12;
  const z=cam.aspect<1.1?1.1/cam.aspect:1;cam.position.set(0,3.4*z,11.5*z);cam.up.set(0,1,0);cam.lookAt(0,-.4,0);renderer.render(shop,cam);return}
 camera(dt);if(mode==='shop'){if(hover&&tab==='drop'&&!ptr.size&&!won&&G.inv[G.sel]>0)aim(hover,clamp(stats(parse(G.sel)).R/Math.cbrt(curP.hard),3,60),sh.up&&SHIELD_R);else target.visible=false}
 scene.background.lerp(tc.set(fl&&!wide?curP.sky:'#260812'),1-Math.exp(-3*dt));stars.visible=!fl||wide>0;
 renderer.render(scene,cam)}
$('app').classList.toggle('min',!!G.min);setPlanet();G.made[G.pi]=G.made[G.pi]||1;if(G.space){won=card=true;planet.visible=clouds.visible=false;for(const k in pm)pm[k].visible=false;winCard()}
resize();resize.on=true;ui();requestAnimationFrame(frame);
window.game={need,weak,LEVEL,launch,arrive,get mode(){return mode},get card(){return card},get G(){return G},get fl(){return fl},get busy(){return busy},ui,step,throwAt,takeoff,dropFly,dropAll,raise,shieldOpen,launchMissile,sh,missiles,alive,RULES,integrity,stats,parse,tab:t=>{tab=t;ui()}};
}
