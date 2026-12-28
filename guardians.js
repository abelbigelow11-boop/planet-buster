// Every planet material has its own weapon and its own shield. Tweak or add ideas here.
// spd: speed, turn: steering, commit: stops steering closer than this, n: shots at once, r: hit size, fx: what a hit does to your plane
const WEAPONS={
 goo:{n:'Slime balls',d:'Big and slow. A hit gums up your steering.',spd:.95,turn:1.3,commit:42,n_:1,r:4.6,fx:'stick'},
 mag:{n:'Magnet rockets',d:'They lock on tight, so swerve at the very last moment.',spd:.92,turn:1.8,commit:33,n_:1,r:3.4},
 ice:{n:'Icicles',d:'A fast row of three, so climb or dive to dodge. A hit freezes your engine.',spd:1.3,turn:9,commit:999,lock:.75,n_:3,fan:.15,r:2.9,fx:'cold'},
 gum:{n:'Sticky bubbles',d:'They float along slowly and hang around. A hit gums up your steering.',spd:.55,turn:.8,commit:24,n_:3,fan:.45,r:4,life:9,fx:'stick'},
 emb:{n:'Lava bombs',d:'The volcano spits four in a row, so climb or dive. A hit shakes a bomb loose.',spd:1.25,turn:9,commit:999,n_:4,fan:.24,r:3.4,fx:'loose'},
 chz:{n:'Cheese wheels',d:'They zigzag, so watch where they are heading.',spd:1.05,turn:1.6,commit:38,n_:1,r:3.6,zig:3.5},
 ect:{n:'Ghosts',d:'They fade in and out of sight and take their time.',spd:.92,turn:1.35,commit:28,n_:1,r:3.6,life:9,fade:1},
 chp:{n:'Robot drones',d:'Quick thinkers that turn very sharply.',spd:1.12,turn:2.4,commit:38,n_:1,r:3.2},
 gli:{n:'Firework rockets',d:'They burst into sparks near you, so keep your distance.',spd:1.1,turn:1.7,commit:48,n_:1,r:3.2,split:32},
 amb:{n:'Pterodactyls',d:'If they miss, they turn around and try again.',spd:1.02,turn:1.35,commit:28,n_:1,r:3.8,life:10,again:1},
 stk:{n:'Stink clouds',d:'They hang in the air ahead of you. Flying in mixes up your left and right!',spd:1.9,turn:0,commit:0,n_:1,r:8,life:8,park:1,fx:'dizzy'},
 voi:{n:'Tiny black holes',d:'They park ahead of you and pull your plane in. Steer away early.',spd:1.9,turn:0,commit:0,n_:1,r:3.6,life:8,park:1,pull:1}};
// hp: toughness, style: how the dome is drawn, d: the trick to beating it
const SHIELDS={
 goo:{n:'Slime dome',d:'It slowly heals if you leave it alone, so keep hitting it.',hp:1,style:0},
 mag:{n:'Magnet field',d:'Plain steel bombs only do half damage. Use any other shell or a special bomb.',hp:.9,style:4},
 ice:{n:'Ice dome',d:'Fire melts it! Ember rock shells and the Firestorm gadget hit three times as hard.',hp:1.35,style:3},
 gum:{n:'Bubble dome',d:'Light bombs bounce off once. Fat drums and bigger go straight in.',hp:1,style:0},
 emb:{n:'Lava dome',d:'Cold cracks it! Frost glass shells hit three times as hard, but fire only does half.',hp:1.2,style:4},
 chz:{n:'Swiss cheese dome',d:'It’s full of holes. Aim through one to hit the planet!',hp:1.5,style:1},
 ect:{n:'Phantom dome',d:'It fades in and out. Drop bombs while it’s faded and they go right through.',hp:1.4,style:0},
 chp:{n:'Armour plates',d:'Small bombs only do half damage. Bring your biggest.',hp:.9,style:2},
 gli:{n:'Mirror dome',d:'Every hit bounces a firework back at your plane. Bomb and swerve!',hp:.9,style:2},
 amb:{n:'Amber layers',d:'Three layers, and each bomb can only break one. Lots of bombs beat one big one.',hp:.8,style:3},
 stk:{n:'Swamp gas dome',d:'Break it and the gas explodes, blasting the planet for you!',hp:1.2,style:4},
 voi:{n:'Void curtain',d:'It swallows every second bomb. Special bombs can’t be swallowed.',hp:.9,style:4}};
const sh={up:false,hp:0,max:1,down:0,flash:0,seen:false}; // the live shield
const MATS=Object.keys(WEAPONS);
// handmade planets use their own shield; the endless ones mix a weapon with a shield from somewhere else
const weaponNow=()=>WEAPONS[curP.mat],shieldKey=()=>curP.no?MATS[(curP.no*5+3)%12]:curP.mat,shieldNow=()=>SHIELDS[shieldKey()];

// ---------- launchers: a base with a different top for every material
function gunGeo(k){const c=RES[k][1],r=(g,x)=>g.rotateX(x),tau=6.283,ring=(n,f)=>[...Array(n)].map((_,i)=>f(i*tau/n));
 const top={
  goo:()=>[[ico(1.35,1),c,0,1.7],[ico(.6,1),'#f4ffd0',.5,2.7,.3],[ico(.4,1),c,-.7,2.8]],
  mag:()=>[[box(.7,2.2,.8),'#e8363c',-.8,1.9],[box(.7,2.2,.8),'#e8363c',.8,1.9],[box(2.3,.7,.8),'#e8363c',0,1],[box(.7,.7,.82),'#f5f5f0',-.8,3.2],[box(.7,.7,.82),'#f5f5f0',.8,3.2]],
  ice:()=>[[cyl(0,.7,4,6),'#dff6ff',0,2.4],...ring(5,a=>[r(cyl(0,.45,2.6,5),0),c,Math.cos(a)*1,1.6,Math.sin(a)*1])],
  gum:()=>[[cyl(.25,.25,2,6),'#fff',0,1.4],[ico(1.2,1),c,0,3],[ico(.5,1),'#ffd9ec',.9,3.9]],
  emb:()=>[[cyl(.7,1.9,2.4,8),'#4a3c44',0,1.5],[cyl(.65,.65,.3,8),'#ff7a1f',0,2.7],[ico(.4),'#ffc23c',.3,3.4]],
  chz:()=>[[r(cyl(1.4,1.4,.8,14),1.571),c,0,2.1],[ico(.35,1),'#e8a01a',.4,2.5,.4],[ico(.28,1),'#e8a01a',-.5,1.8,.4],[box(.3,1.6,1.3),'#8a5a34',1.1,1.2],[box(.3,1.6,1.3),'#8a5a34',-1.1,1.2]],
  ect:()=>[[box(1.7,2.4,.6),'#8a7fa8',0,1.8],[cyl(.85,.85,.6,12).rotateX(1.571),'#8a7fa8',0,3],[ico(.45,1),'#c9fff0',0,2.5,.5]],
  chp:()=>[[box(2,1.4,1.6),'#9fb0c6',0,1.5],[box(1.4,.35,.2),'#ff5a4a',0,1.7,.85],[cyl(.07,.07,1.6,4),'#e6edf5',0,3],[ico(.3,1),c,0,3.9]],
  gli:()=>[[cyl(.15,.15,2,5),'#fff',0,1.6],[ico(1.1,1),'#e6edf5',0,3.1],[ico(.4),'#ff4fa3',.9,3.4],[ico(.4),'#ffd84a',-.8,2.7,.4],[ico(.4),'#4fd0ff',.1,3.9,.6]],
  amb:()=>[...ring(7,a=>[box(1,.3,.3),'#8a5a34',Math.cos(a),1,Math.sin(a)]),[cyl(.5,.7,1.3,8),'#fff2d8',.3,1.7],[cyl(0,.5,.7,8),'#fff2d8',.3,2.7],[ico(.55,1),c,-.5,1.6]],
  stk:()=>[[cyl(1.4,1,1.6,9),'#46502a',0,1.6],[cyl(1.25,1.25,.2,9),c,0,2.45],[ico(.4,1),c,.4,3],[ico(.28,1),c,-.4,3.4]],
  voi:()=>[...ring(3,a=>[cyl(0,.35,3,4),'#5a3aa8',Math.cos(a)*1.2,2,Math.sin(a)*1.2]),[ico(.8,1),'#0f0a20',0,3.2],[ico(.35),'#b04cff',0,4.3]]}[k]();
 return merge([[cyl(1.5,1.8,.8,8),'#4a4452',0,.4],...top])}

// ---------- the things they shoot (all point along +z)
function shotModel(k,spark){const g=new T.Group(),c=RES[k][1],gl=q=>new T.MeshBasicMaterial({color:q}),see=(q,o)=>new T.MeshLambertMaterial({color:q,transparent:true,opacity:o}),B=(r,q,x=0,y=0,z=0,d=1)=>mesh(ico(r,d),q,x,y,z,g);
 if(spark){B(.75,gl(spark),0,0,0,0);return g}
 ({goo(){B(1.9,c);B(.8,'#f4ffd0',.7,.9,.8);B(.9,c,0,.2,-1.9);B(.5,c,0,.1,-3)},
  mag(){for(const s of[-1,1]){mesh(box(.6,.7,2),'#e8363c',s*.8,0,.2,g);mesh(box(.62,.72,.7),'#f5f5f0',s*.8,0,1.5,g)}mesh(box(2.2,.7,.7),'#e8363c',0,0,-.9,g);mesh(along(cyl(.4,0,1.4,7)),gl('#ffc23c'),0,0,-2,g)},
  ice(){mesh(along(cyl(0,.55,4.6,6)),'#dff6ff',0,0,.6,g);mesh(along(cyl(.55,.2,.9,6)),c,0,0,-2.1,g)},
  gum(){mesh(new T.SphereGeometry(2.3,16,12),see(c,.6),0,0,0,g);B(.45,gl('#fff'),.9,1.1,1)},
  emb(){B(1.4,'#4a3c44',0,0,0,0);B(1.1,gl('#ff7a1f'),.35,.3,.3,0);B(.7,gl('#ffc23c'),0,0,-1.5,0)},
  chz(){const w=mesh(cyl(1.8,1.8,.9,18).rotateZ(1.571),c,0,0,0,g);for(let i=0;i<4;i++)mesh(ico(.35,1),'#e8a01a',i%2?.45:-.45,Math.cos(i*1.6),Math.sin(i*1.6),w);g.roll=w},
  ect(){const m=see('#eafff8',.8);mesh(new T.SphereGeometry(1.4,12,10),m,0,.4,0,g);mesh(cyl(1.4,1.7,1.8,10),see('#eafff8',.8),0,-.6,0,g);for(const s of[-1,1])B(.28,gl('#241a3a'),s*.5,.6,1.3)},
  chp(){mesh(box(1.7,1,1.7),'#9fb0c6',0,0,0,g);mesh(box(1.1,.3,.2),gl('#ff5a4a'),0,.1,.9,g);g.spin=[-1,1].map(s=>{mesh(box(1,.15,.2),'#74859e',s*1.2,.2,0,g);return mesh(box(1.8,.08,.25),c,s*1.7,.5,0,g)})},
  gli(){mesh(along(cyl(.5,.5,2.4,8)),'#ff4fa3',0,0,0,g);mesh(along(cyl(0,.7,1.1,8)),'#ffd84a',0,0,1.7,g);mesh(box(.12,.12,3),'#fff',0,-.5,-1.6,g);B(.5,gl('#4fd0ff'),0,0,-1.5,0)},
  amb(){mesh(along(cyl(.25,.65,2.8,6)),'#a8683a',0,0,0,g);mesh(along(cyl(0,.4,1.8,5)),c,0,.35,2.1,g);mesh(along(cyl(.3,0,1.2,4)),'#a8683a',0,.8,1,g);g.flap=[-1,1].map(s=>{const p=new T.Group(),w=mesh(box(3,.12,1.5),'#d98a4a',s*1.6,0,0,p);w.rotation.y=s*.25;g.add(p);return p});},
  stk(){for(let i=0;i<9;i++)mesh(ico(2.2+i%3*.8,1),see(i%2?c:'#8aa02c',.5),Math.cos(i*.7)*3.4,Math.sin(i*2.1)*2.6,Math.sin(i*.7)*3.4,g)},
  voi(){B(1.8,gl('#0a0514'));const m=mesh(new T.TorusGeometry(3.2,.4,6,26),gl('#b04cff'),0,0,0,g);m.rotation.x=1.1;const q=mesh(new T.TorusGeometry(4.4,.2,6,26),gl('#ff7df0'),0,0,0,g);q.rotation.x=1.1}})[k]();return g}
const TRAIL={goo:'#b6e34b',mag:'#e9e2e6',ice:'#e8fbff',gum:'#ffd9ec',emb:'#ff8a2e',chz:'#ffe27a',ect:'#c9fff0',chp:'#7fb0ff',gli:'#ff9fe0',amb:'',stk:'',voi:''};
// what a hit does to the plane for a few seconds
const EFFECT={stick:['Sticky controls!',3.2],cold:['Frozen engine!',3],dizzy:['Mixed-up controls!',3.5]};

// ---------- shield tricks
const holeDirs=(()=>{const g=new T.IcosahedronGeometry(1,1),a=g.attributes.position,l=[];for(let i=0;i<a.count;i++){const v=new V3().fromBufferAttribute(a,i).normalize();if(!l.some(q=>q.distanceTo(v)<.1))l.push(v)}g.dispose();return l.slice(0,42)})(),HOLE=Math.cos(.17);
const ghostly=()=>shieldKey()==='ect'?clamp(Math.sin((sh.t||0)*.9)*2.2+1.1,0,1):1;
// true where a bomb would sail right through
function shieldOpen(d){const k=shieldKey();return k==='ect'?ghostly()<.3:k==='chz'?holeDirs.some(h=>h.dot(d)>HOLE):false}
// how hard a bomb hits this shield: a multiplier, or 'bounce'
function shieldTrick(f,P){const b=f.b,fire_=b.h===5||b.m.includes('fire'),cold=b.h===3;switch(shieldKey()){
 case'mag':return b.h===0&&!b.x?.5:1;
 case'ice':return fire_?3:1;
 case'emb':return cold?3:fire_?.5:1;
 case'gum':return b.c<2&&!f.bounced?'bounce':1;
 case'chp':return P<curP.hard*3?.5:1.2;
 case'voi':return !b.x&&(sh.n=(sh.n||0)+1)%2===0?0:1}
 return 1}
