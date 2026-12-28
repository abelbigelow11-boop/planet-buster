// All the parts, prices and planets. Tweak numbers here to rebalance the game.
// Resources: s scrap, p powder, c crystal, u uranium, a antimatter
const RES={s:['Scrap','#d5dbe2','M3 6l6-3 8 3-2 9-8 3-5-5z'],p:['Powder','#ff9d3c','M7 2h6v4l4 5v7H3v-7l4-5z'],c:['Crystal','#5fe3ff','M10 1l6 7-6 11L4 8z'],
 u:['Uranium','#9bf03f','M10 1l8 4.500v9L10 19l-8-4.500v-9z'],a:['Antimatter','#ff7df0','M10 1l2.500 6.500L19 10l-6.500 2.500L10 19l-2.500-6.500L1 10l6.500-2.500z'],
 // planet materials: each one is only found on its own planet
 goo:['Goo','#b6e34b','M10 2q7 8 6 12a6 5 0 0 1-12 0q-1-4 6-12z'],mag:['Magnetite','#ff6f61','M3 3h5v8a2 2 0 0 0 4 0V3h5v8a7 7 0 0 1-14 0z'],ice:['Everfrost','#d6f6ff','M8 1h4v6l5-3 2 3-5 3 5 3-2 3-5-3v6H8v-6l-5 3-2-3 5-3-5-3 2-3 5 3z'],
 gum:['Bubblegum','#ff9fd0','M10 3a7 7 0 1 0 .1 0z'],emb:['Emberstone','#ff5a1f','M10 1q1 5 5 8 3 9-5 10-8-1-6-9l2 2q0-6 4-11z'],
 chz:['Moon cheese','#ffc929','M1 12L16 4q3 3 3 8v5H1z'],ect:['Ectoplasm','#a8ffe0','M3 18V9a7 7 0 0 1 14 0v9l-3-2-2 2-2-2-2 2-2-2z'],chp:['Robot chips','#7fb0ff','M5 5h10v10H5zM8 1v4m4-4v4M8 15v4m4-4v4M1 8h4M1 12h4m10-4h4m-4 4h4'],
 gli:['Glitter','#ffe9ff','M10 1l2 7 7 2-7 2-2 7-2-7-7-2 7-2z'],amb:['Amber','#ff9a1f','M6 2h8l4 6-4 10H6L2 8z'],stk:['Stink gas','#a9c24a','M4 15a4 4 0 0 1 1-8 5 5 0 0 1 9-1 4.500 4.500 0 0 1 1 9z'],voi:['Void dust','#8f6bff','M10 2a8 8 0 1 0 .1 0zM10 7a3 3 0 1 1-.1 0z']};
const CASE=[
 {n:'TNT bundle',units:1,slots:0,w:1,cost:{s:2},d:'Tied with string'},
 {n:'Iron shell',units:4,slots:1,w:3,cost:{s:14},d:'4 charges, 1 gadget'},
 {n:'Fat drum',units:12,slots:2,w:8,cost:{s:60},d:'12 charges, 2 gadgets'},
 {n:'Blockbuster',units:40,slots:3,w:22,cost:{s:260,c:4},d:'40 charges, 3 gadgets'},
 {n:'Planet cracker',units:120,slots:4,w:60,cost:{s:1100,c:40},d:'120 charges, 4 gadgets'}];
const FILL=[
 {n:'Black powder',x:1,cost:{p:4},d:'Blast x1',col:'#e8363c'},
 {n:'Plastic',x:2,cost:{s:3,p:9},d:'Blast x2',col:'#f28b2e'},
 {n:'Crystal dust',x:4,cost:{p:9,c:1.5},d:'Blast x4',col:'#39bfe0'},
 {n:'Nuclear',x:9,cost:{p:14,u:1.6},d:'Blast x9',col:'#86d62f'},
 {n:'Antimatter',x:20,cost:{u:3,a:.8},d:'Blast x20',col:'#e85bdc'},
 {n:'Stinkbomb gas',x:30,cost:{u:3,stk:1.2},d:'Blast x30. Pee-yew!',col:'#93a83c'},
 {n:'Dark matter',x:45,cost:{a:1.5,voi:1.2},d:'Blast x45',col:'#4a2f9e'}];
const MOD={
 drill:{n:'Drill tip',cost:{s:5},d:'Digs almost twice as deep'},
 magnet:{n:'Magnet',cost:{s:7,p:2},d:'70% more resources'},
 cluster:{n:'Cluster',cost:{s:4,p:4},d:'Splits into 6 bomblets'},
 fire:{n:'Firestorm',cost:{p:5},d:'Keeps burning new holes'},
 bounce:{n:'Bouncer',cost:{s:6,p:3},d:'Bounces and blows up 3 times'},
 echo:{n:'Echo charge',cost:{p:5,c:.4},d:'Goes off a second time'}};
const PART={
 body:{n:'Body',list:[
  {n:'Soapbox',lift:4,cost:{s:40}},{n:'Mail plane',lift:14,cost:{s:250,p:60}},{n:'Flying barrel',lift:50,cost:{s:1200,c:40}},
  {n:'Jet hull',lift:110,cost:{s:5000,c:300}},{n:'Star carrier',lift:320,cost:{s:20000,c:1500,u:300}}]},
 wing:{n:'Wings',list:[
  {n:'Bedsheet wings',lift:4,turn:1,cost:{s:25}},{n:'Biplane',lift:10,turn:1.5,cost:{s:180}},{n:'Swept wings',lift:25,turn:1.8,cost:{s:900,c:30}},
  {n:'Delta wings',lift:60,turn:2.2,cost:{s:4000,c:250}},{n:'Mega wings',lift:240,turn:1.5,cost:{s:15000,c:1000,u:200}}]},
 eng:{n:'Engine',list:[
  {n:'Lawnmower prop',lift:2,speed:22,cost:{s:30}},{n:'Twin props',lift:8,speed:29,cost:{s:220,p:80}},{n:'Jet engines',lift:25,speed:38,cost:{s:1300,p:400,c:50}},
  {n:'Rockets',lift:60,speed:48,cost:{s:5000,p:2500,u:60}},{n:'Warp drive',lift:160,speed:60,cost:{u:600,a:40}}]},
 bay:{n:'Bomb bay',list:[
  {n:'Rope hooks',cap:3,cost:{s:20}},{n:'Bomb rack',cap:8,cost:{s:200}},{n:'Bomb doors',cap:16,cost:{s:1000,p:200}},
  {n:'Carousel',cap:32,cost:{s:4000,c:200}},{n:'Mouth of doom',cap:80,cost:{s:15000,u:200}}]}};
const PAINT=['#ffd84a','#f5f5f0','#3fb6a8','#ff7a3c','#5a78e0','#e06aa6'];
// colours: water, shore, land, highland, peak, tree
const PLANETS=[
 {n:'Pebble',mat:'goo',sky:'#2b74a8',hard:1,loot:1,sea:.0,col:['#2f8fd0','#f0d998','#6cbf4b','#3f8f45','#f4f4ee','#2c7a3c']},
 {n:'Rustbucket',mat:'mag',sky:'#8a4a3a',hard:1.7,loot:1.8,sea:-.35,col:['#7a2f1c','#c9683a','#d98548','#a84c2c','#f0c08a','#6d8a3a']},
 {n:'Brainfreeze',mat:'ice',sky:'#3f7f98',hard:2.8,loot:3.1,sea:.05,col:['#4fb2d6','#cfeef5','#eef8fb','#b8d8ea','#ffffff','#5fa8a0']},
 {n:'Bubblegum',mat:'gum',sky:'#8a3f86',hard:4.5,loot:5.2,sea:.08,col:['#b35ae0','#ffd9ec','#ff9ccb','#f06aa8','#fff2a8','#55d0b8']},
 {n:'Old Grump',mat:'emb',sky:'#5a2a30',hard:8,loot:9.5,sea:-.1,col:['#ff5a1f','#4a3c44','#5e4c57','#3b2f38','#8d7c88','#c74a34']},
 // style changes the ground (holes, plates, tiles); deco changes what grows on it
 {n:'Big Cheese',mat:'chz',sky:'#a8761c',style:'holes',deco:'cheese',hard:9,loot:12,sea:-.25,col:['#e88a1a','#ffe9a0','#ffd23a','#f7b91e','#fff3c4','#ffdf5e']},
 {n:'Spookville',mat:'ect',sky:'#2c2350',deco:'grave',hard:10,loot:15,sea:.02,col:['#3f7f6a','#8a7fa8','#54467a','#3a3060','#b9aede','#2a2440']},
 {n:'Robo Prime',mat:'chp',sky:'#3a4a6a',style:'plates',deco:'antenna',hard:11.5,loot:19,sea:-.05,col:['#2f3a52','#5fd0ff','#9fb0c6','#74859e','#e6edf5','#ff5a4a']},
 {n:'Disco Fever',mat:'gli',sky:'#5a1f78',style:'tiles',deco:'disco',hard:13,loot:24,sea:-9,col:['#ff4fa3','#ffd84a','#4fd0ff','#9a5cff','#ffffff','#5cf08a']},
 {n:'Dino World',mat:'amb',sky:'#3a8a86',deco:'palm',hard:14.5,loot:30,sea:.1,col:['#1fa3a0','#f0d090','#5aa83a','#7a5a34','#d9482a','#3d9a3a']},
 {n:'Stinkbog',mat:'stk',sky:'#5c6a2a',deco:'mushroom',hard:16,loot:37,sea:.15,col:['#8aa02c','#6a5a34','#5d6b2e','#46502a','#c9b45a','#a04fae']},
 {n:'The Void',mat:'voi',sky:'#120a26',deco:'spike',hard:18,loot:46,sea:-.05,col:['#b04cff','#5a3aa8','#2a2048','#1c1534','#8f6bff','#0f0a20']}];
const HAND=3; // heaviest bomb you can throw by hand
// Bigger blasts waste more of what they dig up; lower the exponent for a slower game
const yieldOf=P=>P**-.28;
// Shell materials. Cost is per charge in the casing.
const MAT=[
 {n:'Plain steel',d:'Nothing fancy',cost:{},col:'#ffffff'},
 {n:'Goo coating',d:'Splats: 30% wider holes',cost:{goo:.5},col:'#b6e34b'},
 {n:'Magnetite',d:'50% more resources',cost:{mag:.5},col:'#ff6f61'},
 {n:'Frost glass',d:'Shatters into 4 extra shards',cost:{ice:.5},col:'#9fe6ff'},
 {n:'Gum wrap',d:'Sticks, then pops twice more',cost:{gum:.5},col:'#ff9fd0'},
 {n:'Ember rock',d:'60% bigger blast',cost:{emb:.5},col:'#ff5a1f'},
 // pw blast, dp depth, wr width, lm loot, shards extra bits, echo second blast, gas slow burn
 {n:'Cheese crust',d:'Melts wider and deeper holes',cost:{chz:.5},col:'#ffc929',dp:1.25,wr:1.25},
 {n:'Ghost sheet',d:'Sinks through the ground: 80% deeper',cost:{ect:.5},col:'#d8fff0',dp:1.8},
 {n:'Robot armor',d:'Smart: bigger blast and more resources',cost:{chp:.5},col:'#7fb0ff',pw:1.4,lm:1.4},
 {n:'Disco glass',d:'Bursts into 8 sparkly bits',cost:{gli:.5},col:'#ffb8f4',shards:8},
 {n:'Amber shell',d:'Wakes up and blows a second time',cost:{amb:.5},col:'#ff9a1f',echo:.8},
 {n:'Stinky skin',d:'Leaves a cloud that keeps popping',cost:{stk:.5},col:'#a9c24a',gas:9},
 {n:'Void silk',d:'Doubles the blast',cost:{voi:.5},col:'#8f6bff',pw:2}];
// Special cores: the strange stuff. Cost is per charge in the casing.
const SPEC=[
 {n:'No special',d:'A normal bomb',cost:{}},
 {n:'Mega duck',d:'A giant duck stomps off, exploding every step',cost:{s:4,goo:1.2}},
 {n:'Popcorn',d:'Pops 26 kernels all over the place',cost:{p:5,goo:.9}},
 {n:'Smiley',d:'Blasts a giant smiley face into the planet',cost:{p:4,goo:1.5}},
 {n:'Pinata',d:'Small bang, triple resources',cost:{s:3,goo:1.8}},
 {n:'Yo-yo',d:'Goes up and down, hitting harder every time',cost:{s:6,mag:1.2}},
 {n:'Pizza cutter',d:'Rolls all the way round, slicing the planet',cost:{s:8,mag:1.6}},
 {n:'Hungry worm',d:'Burrows in circles, deeper and deeper',cost:{c:.4,ice:1.4}},
 {n:'Black hole',d:'Swallows everything nearby, then bursts',cost:{u:.5,gum:1.5}}];
// Spaceship parts. The first of each comes free.
const SHIP={
 hull:{n:'Hull',list:[
  {n:'Escape pod',shield:3,cost:{}},{n:'Space van',shield:5,cost:{s:1500,p:500}},{n:'Flying saucer',shield:8,cost:{s:6000,c:400,goo:100}},{n:'Star cruiser',shield:14,cost:{s:25000,c:2000,u:400,ice:200}}]},
 thr:{n:'Thrusters',list:[
  {n:'Sputter jets',v:70,cost:{}},{n:'Ion drive',v:95,cost:{s:1200,c:60}},{n:'Fusion burner',v:125,cost:{s:5000,u:80,mag:100}},{n:'Hyperdrive',v:165,cost:{s:12000,a:60,gum:200}}]},
 gun:{n:'Blaster',list:[
  {n:'Pea shooter',dmg:1,shots:1,cost:{}},{n:'Twin lasers',dmg:1,shots:2,cost:{s:900,c:50}},{n:'Plasma cannon',dmg:4,shots:1,cost:{s:4500,u:70,mag:80}},{n:'Star splitter',dmg:3,shots:3,cost:{s:14000,a:50,gum:150}}]},
 mag:{n:'Scoop',list:[
  {n:'Butterfly net',reach:4,cost:{}},{n:'Space vacuum',reach:8,cost:{s:1000,p:400}},{n:'Tractor beam',reach:14,cost:{s:5000,c:300,mag:60}},{n:'Pocket black hole',reach:24,cost:{s:12000,u:250,gum:120}}]}};
// After the handmade planets, new ones are made up forever. The same number always gives the same planet.
const PNAME=[['Wobble','Fizz','Crumble','Zog','Blip','Snorkel','Grumble','Pickle','Turbo','Noodle','Mega','Bonk','Waffle','Gizmo','Thunder','Slime','Jelly','Cosmo','Chomp','Sizzle','Banana','Muffin','Glitch','Doodle','Rumble'],['tron','ville','zilla','opolis','ia','world','berg','land','oid','ton','star','moon','topia','rock','ball','haven','max','dome','burg','nova','us','ania','corn','lump']];
const PSTYLE=['','holes','stripes','plates','tiles',''],PDECO=['','cheese','grave','antenna','disco','palm','mushroom','spike'],pmemo={};
function planetOf(i){if(i<PLANETS.length)return PLANETS[i];if(pmemo[i])return pmemo[i];
 const k=i-PLANETS.length,r=n=>h3(i,n,77),H=r(1)*360,H2=H+90+r(2)*180,H3=H+r(3)*360,c=(h,s,l)=>`hsl(${Math.round(h%360)},${s}%,${l}%)`,A=PNAME[0],B=PNAME[1],dark=r(4)<.3,L=dark?-22:0;
 return pmemo[i]={no:i,n:A[k*7%25]+B[k*5%24]+(k>=600?' '+(Math.floor(k/600)+1):''),mat:PLANETS[(k*5+Math.floor(k/12))%PLANETS.length].mat,sky:c(H,45,dark?16:36),style:PSTYLE[(k*5+2)%6],deco:PDECO[(k*3+1)%8],hard:18*1.05**(k+1),loot:46*1.08**(k+1),sea:-.3+r(5)*.5,
  col:[c(H,75,52+L/2),c(H2,70,78+L),c(H2,55+r(6)*30,55+L),c(H2+25,50,38+L/2),c(H3,70,88+L),c(H3,65,50)]}}
