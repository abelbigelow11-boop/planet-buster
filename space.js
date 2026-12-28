// Spaceships and the flight between planets. The ship stays near the origin and space rushes past it (+z is ahead).
function shipModel(e,paint){const g=new T.Group();g.spin=[];const H=e.hull||0,E=e.thr||0,W=e.gun||0,S=e.mag||0,wh='#fff',dk='#3b3440',ball=(r,k,x,y,z)=>mesh(new T.SphereGeometry(r,16,10),k,x,y,z,g),glow=k=>new T.MeshBasicMaterial({color:k});
 const wide=[1.05,1.2,2.6,1.7][H],back=[-1.3,-2.4,-1.6,-3.6][H];
 if(H===0){ball(1.2,paint,0,0,0).scale.z=1.25;mesh(new T.TorusGeometry(1.2,.13,6,24),wh,0,0,-.2,g);ball(.72,'#8fdcf0',0,.5,.85);for(const a of[.6,2.55,4.71]){const f=mesh(box(.14,1,.9),'#e8363c',Math.cos(a)*1.3,-Math.sin(a)*-1.3,-1,g);f.rotation.z=a-1.57}}
 if(H===1){mesh(box(2.2,1.7,4.2),paint,0,.1,-.3,g);mesh(box(2.24,.35,4.24),wh,0,-.15,-.3,g);mesh(box(1.9,1,1),paint,0,-.2,2.1,g);const w=mesh(box(1.9,.9,.12),'#8fdcf0',0,.55,1.9,g);w.rotation.x=-.35;for(const s of[-1,1]){ball(.22,'#ffe9a0',s*.65,-.2,2.6);mesh(box(1.3,.12,1.5),'#e8363c',s*1.6,-.4,-1.2,g).rotation.z=-s*.25;mesh(cyl(.42,.42,.3,10).rotateZ(1.571),dk,s*1.05,-.85,1.2,g);mesh(cyl(.42,.42,.3,10).rotateZ(1.571),dk,s*1.05,-.85,-1.4,g)}}
 if(H===2){mesh(cyl(1.5,2.9,.55,26),paint,0,.3,0,g);mesh(cyl(2.9,1.3,.6,26),wh,0,-.27,0,g);ball(1.1,'#8fdcf0',0,.6,0);const r=new T.Group();for(let i=0;i<10;i++)mesh(ico(.2,1),glow(i%2?'#ffd84a':'#ff7df0'),Math.cos(i*.628)*2.75,0,Math.sin(i*.628)*2.75,r);r.rotation.order='YXZ';g.add(r);g.disc=r}
 if(H===3){mesh(along(cyl(.35,1.3,3.6,8)),paint,0,0,2,g);mesh(along(cyl(1.3,1.5,3.6,8)),paint,0,0,-1.6,g);mesh(along(cyl(1.55,1.55,.4,8)),wh,0,0,-.6,g);mesh(box(.9,1,1.8),wh,0,1.4,-1.6,g);mesh(box(1.5,.35,.6),'#8fdcf0',0,1.8,-1,g);for(const s of[-1,1]){const sh=new T.Shape();sh.moveTo(0,1.6);sh.lineTo(s*3.2,-1.2);sh.lineTo(s*3.2,-2.2);sh.lineTo(0,-1.8);const m=mesh(new T.ExtrudeGeometry(sh,{depth:.2,bevelEnabled:false}),new T.MeshLambertMaterial({color:'#e8363c',flatShading:true,side:T.DoubleSide}),s*.8,0,-1.4,g);m.rotation.x=1.571}}
 const n=E===3?3:2;for(let i=0;i<n;i++){const x=n===3?(i-1)*.95:(i?1:-1)*[.55,.6,.8][E]*(H===2?1.2:1);mesh(along(cyl(.36,.5,.8,10)),[dk,'#8f9aa8','#cfd6de','#6b3f8a'][E],x,-.1,back-.2,g);mesh(along(cyl(.36,0,1.1+E*.5,8)),glow(['#ff9a3c','#5fe3ff','#9bf03f','#ff7df0'][E]),x,-.1,back-1.1-E*.25,g)}
 const gun=x=>{mesh(along(cyl(.13+W*.03,.2+W*.03,1.7,7)),['#6d7683','#5fe3ff','#9bf03f','#ff7df0'][W],x,-.35,.9,g);mesh(box(.45,.4,.7),dk,x,-.35,.1,g)};if(W!==2)for(const s of[-1,1])gun(s*(wide+.12));if(W>=2)mesh(along(cyl(.22,.34,2,8)),'#9bf03f',0,-.95,1.2,g);
 if(S===0){mesh(new T.TorusGeometry(.4,.06,5,14),wh,0,-1.05,.1,g)}else mesh(new T.CylinderGeometry(.3,.35+S*.17,.45,12,1,true),new T.MeshLambertMaterial({color:['','#cfd6de','#5fe3ff','#8a4ad0'][S],side:T.DoubleSide,flatShading:true}),0,-1.15,-.5,g);
 return g}

const Space=(()=>{
 const sc=new T.Scene();sc.background=new T.Color('#1c0a2c');const li=new T.DirectionalLight('#fff0dc',.95);li.position.set(3,6,-5);sc.add(li,new T.HemisphereLight('#fff','#7a4a90',.55));
 const LEN=700,lines=new T.Group();{const p=[];for(let i=0;i<420;i++){const a=Math.random()*6.283,r=26+Math.random()*190,z=Math.random()*LEN,l=2+Math.random()*7;p.push(Math.cos(a)*r,Math.sin(a)*r,z,Math.cos(a)*r,Math.sin(a)*r,z+l)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));const m=new T.LineBasicMaterial({color:'#f3dcff'});for(const o of[0,1]){const l=new T.LineSegments(g,m);l.position.z=o*LEN;l.frustumCulled=false;lines.add(l)}sc.add(lines)}
 const TRIP=3600,XM=24,YM=13;let st=null;
 function globe(p){const g=new T.IcosahedronGeometry(100,18),a=g.attributes.position,c=[],C=p.col.map(x=>new T.Color(x));for(let i=0;i<a.count;i+=3){const f=(a.getX(i)+a.getX(i+1)+a.getX(i+2))/300,q=(a.getY(i)+a.getY(i+1)+a.getY(i+2))/300,r=(a.getZ(i)+a.getZ(i+1)+a.getZ(i+2))/300,h=fbm(f*1.9+p.hard*7,q*1.9,r*1.9)*1.7-p.sea,k=h<0?C[0]:h<.07?C[1]:h>.75?C[4]:h>.45?C[3]:C[2];for(let j=0;j<3;j++)c.push(k.r,k.g,k.b)}
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));return new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,flatShading:true}))}
 const orb=k=>{const g=new T.Group(),c=RES[k][1];mesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:c}),0,0,0,g).scale.y=1.35;const r=mesh(new T.TorusGeometry(1.75,.13,5,20),new T.MeshBasicMaterial({color:'#fff'}),0,0,0,g);return g};
 function add(o){o.m.position.copy(o.p);sc.add(o.m);st.obj.push(o)}
 function loot(p,k){add({kind:'loot',k,r:1.6,p,m:orb(k)})}
 const pickK=()=>{const x=Math.random();return x<.4?'s':x<.68?'p':x<.84?st.mat:x<.96?'c':'u'};
 function rock(z,x,y,r){const s=r||2+Math.random()**2*5,m=mesh(ico(s,s>4?1:0),st.cols[Math.random()*st.cols.length|0]);m.rotation.set(Math.random()*6,Math.random()*6,0);add({kind:'rock',r:s,hp:Math.ceil(s*.6),p:new V3(x??(Math.random()*2-1)*(XM+6),y??(Math.random()*2-1)*(YM+4),z),m,w:new V3(Math.random()-.5,Math.random()-.5,0).multiplyScalar(2),v:new V3(Math.random()-.5,Math.random()-.5,0).multiplyScalar(4)})}
 function wave(z){const t=Math.random();if(t<.45){for(let i=0;i<3;i++)rock(z+i*14)}
  else if(t<.75){const x=(Math.random()*2-1)*XM*.7,y=(Math.random()*2-1)*YM*.7,a=Math.random()*6.28,k=pickK();for(let i=0;i<5;i++)loot(new V3(clamp(x+Math.cos(a+i*.35)*7,-XM,XM),clamp(y+Math.sin(a+i*.35)*6,-YM,YM),z+i*13),k)}
  else{const x=(Math.random()*2-1)*XM*.6,y=(Math.random()*2-1)*YM*.5;loot(new V3(x,y,z),'u');for(let i=0;i<6;i++)rock(z,x+Math.cos(i*1.047)*9,y+Math.sin(i*1.047)*9,2.6)}}
 return{scene:sc,get st(){return st},
  start(o){const h=SHIP.hull.list[o.eq.hull],m=shipModel(o.eq,o.paint);
   for(const p of[solid,fire])for(const q of p.a)if(q)q.t=q.life;sc.add(solid.m,fire.m);
   st={...o,cols:[o.from.col[2],o.from.col[0],'#6a4a58','#8a5a4a','#c4552a'],mat:o.from.mat,ship:m,x:0,y:0,vx:0,vy:0,dist:0,next:60,obj:[],late:[],shots:[],shield:o.weak?1:h.shield+(o.bonus||0),max:o.weak?1:h.shield+(o.bonus||0),safe:0,cool:0,got:{},t:0,V:SHIP.thr.list[o.eq.thr].v,gunP:SHIP.gun.list[o.eq.gun],reach:SHIP.mag.list[o.eq.mag].reach,globe:globe(o.to),shake:0,over:false};
   sc.add(m,st.globe);st.globe.scale.setScalar(1);for(let z=90;z<300;z+=45)wave(z)},
  // x and y are -1..1 (right and up are positive)
  step(dt,x,y,fire_){const s=st;if(!s)return;s.t+=dt;const left=TRIP-s.dist,V=s.V*Math.min(1,.25+s.t*.6);s.dist+=V*dt;
   s.vx=lerp(s.vx,-x*32,1-Math.exp(-7*dt));s.vy=lerp(s.vy,y*26,1-Math.exp(-7*dt));s.x=clamp(s.x+s.vx*dt,-XM,XM);s.y=clamp(s.y+s.vy*dt,-YM,YM);
   s.ship.position.set(s.x,s.y,0);s.ship.rotation.set(-s.vy*.016,s.vx*.012,-s.vx*.022);if(s.ship.disc)s.ship.disc.rotation.y+=dt*3;s.safe-=dt;s.ship.visible=s.safe<=0||Math.sin(s.t*40)>-.2;
   lines.position.z=-(s.dist*1.4%LEN)-40;
   s.globe.position.set(-60*clamp(left/TRIP,0,1),30*clamp(left/TRIP,0,1),Math.max(190,190+left*.5));s.globe.rotation.y+=dt*.05;
   if(s.dist>s.next&&left>420){s.next+=46;wave(310)}
   if(s.weak&&s.dist>TRIP*.42&&!s.over){s.shield=0;s.shake=2.5;for(let i=0;i<5;i++)burst({p:new V3(s.x,s.y,2),r:3},0);s.on('hurt')} // too weak for this trip
   s.cool-=dt;if(fire_&&s.cool<=0){s.cool=.2;const n=s.gunP.shots;for(let i=0;i<n;i++){const m=mesh(along(cyl(.22,.22,4,5)),new T.MeshBasicMaterial({color:['#ffe27a','#5fe3ff','#9bf03f','#ff7df0'][s.eq.gun]}),s.x+(i-(n-1)/2)*3,s.y-.3,4,sc);s.shots.push({m,z:4,hit:false})}s.on('shoot')}
   for(const b of s.shots){b.m.position.z+=230*dt;if(b.m.position.z>240)b.hit=true}
   for(const o of s.obj){o.p.z-=V*dt;if(o.v){o.p.addScaledVector(o.v,dt);o.m.rotation.x+=o.w.x*dt;o.m.rotation.y+=o.w.y*dt}else o.m.rotation.y+=dt*3;
    const dx=s.x-o.p.x,dy=s.y-o.p.y,q=Math.hypot(dx,dy);
    if(o.kind==='loot'){if(o.p.z<45&&o.p.z>-6&&q<s.reach+10&&q>.1){const k=Math.min(1,dt*(q<s.reach?9:1));o.p.x+=dx*k;o.p.y+=dy*k}
     if(Math.abs(o.p.z)<4&&q<3+s.reach*.4){o.dead=1;const a={s:60,p:42,c:7,u:2}[o.k]||6,n=a*s.from.loot;s.got[o.k]=(s.got[o.k]||0)+n;s.on('loot',o.k,n,o.p)}}
    else{for(const b of s.shots)if(!b.hit&&Math.abs(b.m.position.z-o.p.z)<o.r+4&&Math.hypot(b.m.position.x-o.p.x,b.m.position.y-o.p.y)<o.r+1.1){b.hit=true;o.hp-=s.weak?.05:s.gunP.dmg;puff(fire,{p:b.m.position.clone(),v:new V3(0,0,-20),s:1.2,life:.25,c:'#fff'});
      if(o.hp<=0&&!o.dead){o.dead=1;burst(o,V);s.on('rock');const n=o.r>4?3:1;for(let i=0;i<n;i++)s.late.push([o.p.clone().add(new V3((i-(n-1)/2)*4,0,0)),pickK()])}}
     if(!o.dead&&Math.abs(o.p.z)<o.r+1.5&&q<o.r+1.1&&s.safe<=0){o.dead=1;burst(o,V);s.shield--;s.safe=1.3;s.shake=1.6;s.on('hurt')}}
    if(o.p.z<-45)o.dead=1;o.m.position.copy(o.p)}
   for(const[p,k]of s.late)loot(p,k);s.late.length=0;
   s.obj=s.obj.filter(o=>!o.dead||(free(o.m),false));s.shots=s.shots.filter(b=>!b.hit||(free(b.m),false));stepFx(dt);
   if(!s.over&&(s.shield<=0||left<=0)){s.over=true;s.on(s.shield<=0?'wreck':'arrive')}},
  progress:()=>clamp(st.dist/TRIP,0,1),
  camera(c,dt){const z=c.aspect<1?1.45:1,s=st;s.shake*=Math.exp(-5*dt);c.up.set(0,1,0);const fx=c.aspect<1?.97:.72;c.position.set(s.x*fx+(Math.random()-.5)*s.shake,s.y*.7+5.2*z+(Math.random()-.5)*s.shake,-17*z);c.lookAt(s.x*(fx-.08),s.y*.6+1,30)},
  stop(){for(const o of st.obj)free(o.m);for(const b of st.shots)free(b.m);free(st.ship);free(st.globe);for(const p of[solid,fire])for(const q of p.a)if(q)q.t=q.life;scene.add(solid.m,fire.m);st=null}};
 function burst(o,V){for(let i=0;i<9;i++){const v=new V3().randomDirection().multiplyScalar(8+o.r*4*Math.random()).add(new V3(0,0,-V*.5));puff(i%3?solid:fire,{p:o.p.clone(),v,s:o.r*(.2+Math.random()*.35),life:.5+Math.random()*.6,c:i%3?['#8a5a4a','#5a4a50'][i%2]:'#ffb04a'})}}
})();
