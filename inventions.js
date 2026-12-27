// Endless special bombs. Every planet keeps inventing new ones from its own material.
// An invention's id is 100 + planet number * 100 + its place in line, so saved bombs always come back the same.
const rr=(n,f)=>[...Array(n)].map((_,i)=>f(i,i/n)),TAU=6.2832;
// Each shape is a list of [sideways, forward, seconds]; distances are in blast widths.
const SHAPES=[
 {n:'starfish',d:'Blasts a giant star',f:()=>rr(25,(i,k)=>{const a=k*TAU,q=(i%5)/5,o=Math.floor(i/5)*TAU/5,A=[Math.sin(o)*3,Math.cos(o)*3],B=[Math.sin(o+TAU*.4)*3,Math.cos(o+TAU*.4)*3];return[A[0]+(B[0]-A[0])*q,A[1]+(B[1]-A[1])*q,i*.06]})},
 {n:'tornado',d:'Spins outward in a spiral',f:()=>rr(26,i=>[Math.sin(i*.62)*i*.13,Math.cos(i*.62)*i*.13,i*.09])},
 {n:'firework',d:'Bursts out in every direction',f:()=>[[0,0,0],...rr(24,i=>{const a=(i%8)*TAU/8,r=1.1*(1+Math.floor(i/8));return[Math.sin(a)*r,Math.cos(a)*r,.4+Math.floor(i/8)*.4]})]},
 {n:'heartbreaker',d:'Carves a big heart',f:()=>rr(24,(i,k)=>{const a=k*TAU;return[2.6*Math.sin(a)**3,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*.165,i*.06]})},
 {n:'snake',d:'Slithers off over the horizon',f:()=>rr(26,i=>[Math.sin(i*.55)*1.6,i*.55,i*.11])},
 {n:'flower',d:'Blooms with five petals',f:()=>[[0,0,1.7],...rr(25,(i,k)=>{const a=k*TAU,r=1.2+1.7*Math.abs(Math.cos(a*2.5));return[Math.sin(a)*r,Math.cos(a)*r,i*.06]})]},
 {n:'thundercloud',d:'Rains little blasts for ages',f:()=>rr(28,i=>{const a=h3(i,3,1)*TAU,r=Math.sqrt(h3(i,9,2))*2.8;return[Math.sin(a)*r,Math.cos(a)*r,i*.15]})},
 {n:'ripple',d:'Sends out rings of blasts',f:()=>rr(27,i=>{const g=i<4?0:i<13?1:2,n=[4,9,14][g],j=i-[0,4,13][g],a=j/n*TAU,r=[.7,1.9,3.1][g];return[Math.sin(a)*r,Math.cos(a)*r,g*.65]})},
 {n:'lightning bolt',d:'Zigzags across the ground',f:()=>rr(21,i=>{const s=Math.floor(i/7),q=(i%7)/7;return[(s%2?1:-1)*(q*2-1)*1.8,-3+(s+q)*2,i*.05]})},
 {n:'volcano',d:'Erupts again and again in one spot',f:()=>[...rr(8,i=>[0,0,i*.35]),...rr(16,i=>{const a=i*2.4;return[Math.sin(a)*(1+h3(i,1,1)*1.6),Math.cos(a)*(1+h3(i,1,1)*1.6),.3+i*.16]})]},
 {n:'snowflake',d:'Stamps a six-armed snowflake',f:()=>[[0,0,0],...rr(24,i=>{const a=(i%6)*TAU/6,r=.8*(1+Math.floor(i/6));return[Math.sin(a)*r,Math.cos(a)*r,.1+Math.floor(i/6)*.25]})]},
 {n:'monster claw',d:'Rips four long scratches',f:()=>rr(28,i=>{const l=i%4,q=Math.floor(i/4);return[(l-1.5)*1.3+q*.12,2.7-q*.9,q*.13+l*.03]})}];
const TWISTS=[{n:'Baby',d:'',k:1},{n:'Greedy',d:'Grabs twice the resources',lm:2,k:.95},{n:'Deep',d:'Digs extra deep',dr:1,k:1},{n:'Chunky',d:'Makes wider holes',wr:1.35,k:1},{n:'Angry',d:'Hits 50% harder',k:1.5},{n:'Hungry',d:'Gobbles up everything around it',suck:2.4,k:1.05},{n:'Party',d:'Throws confetti and extra loot',lm:1.5,candy:1,k:1.1}];
const WORD={goo:'goo',mag:'magnet',ice:'ice',gum:'gum',emb:'ember',chz:'cheese',ect:'ghost',chp:'robot',gli:'glitter',amb:'amber',stk:'stinky',voi:'void'},memo={};
function specOf(x){if(x<100)return SPEC[x];if(memo[x])return memo[x];
 const pi=Math.floor(x/100)-1,n=x%100,mat=planetOf(pi).mat,sh=SHAPES[(n*7+pi*5)%12],tw=TWISTS[(n+pi)%7],up=1+Math.min(n,40)*.03+pi*.12;
 return memo[x]={n:`${tw.n} ${WORD[mat]} ${sh.n}`,d:sh.d+(tw.d?'. '+tw.d:''),cost:{s:3,p:2+n%3,[mat]:+(.8+n%5*.15+Math.min(n,40)*.02).toFixed(2)},sh,tw,mat,up,pi}}
function inventModel(x,b){const v=specOf(x),g=new T.Group(),c=RES[v.mat][1],PAL=['#ffd84a','#ff5a8a','#3fc6d6','#ff8a2e','#a06ae0','#8ad24a','#f5f5f0'],k=PAL[x%7]===c?'#fff':PAL[x%7],ball=(r,q,X,Y,Z)=>mesh(new T.SphereGeometry(r,12,8),q,X,Y,Z,g);
 // a round critter wearing its blast pattern on its belly and back
 mesh(along(cyl(1.45,1.45,.8,22)),c,0,0,0,g);mesh(along(cyl(1.25,1.25,.95,22)),b.h?MAT[b.h].col:'#3b3440',0,0,0,g);
 const P=v.sh.f(),my=P.reduce((a,p)=>[Math.min(a[0],p[1]),Math.max(a[1],p[1])],[9,-9]),cy=(my[0]+my[1])/2,m=Math.max(...P.map(p=>Math.hypot(p[0],p[1]-cy)));
 for(const s of[-1,1])for(const p of P)mesh(ico(.13),k,p[0]/m*1.08,(p[1]-cy)/m*1.08,s*.5,g);
 for(const s of[-1,1]){mesh(cyl(.07,.07,.6,5),c,s*.5,1.55,0,g);ball(.3,'#fff',s*.5,1.95,0);ball(.16,'#111',s*.5,1.97,.2);mesh(box(.5,.22,1),k,s*.6,-1.5,.15,g)}
 const t=TWISTS.indexOf(v.tw);if(t===2)mesh(along(cyl(0,.4,1.2,7)),'#cfd6de',0,0,1.1,g);if(t===4)for(const s of[-1,1])mesh(box(.6,.12,.2),'#111',s*.5,2.3,.12,g).rotation.z=s*.45;if(t===6)mesh(cyl(0,.4,.9,8),'#ff5a8a',0,1.85,0,g);if(t===3)ball(1.2,c,0,0,0).scale.z=.75;if(t===1)mesh(new T.TorusGeometry(.4,.14,6,12,Math.PI),'#e8363c',0,1.5,-.2,g);if(t===5)for(let i=0;i<5;i++)mesh(cyl(.1,0,.35,4),'#fff',(i-2)*.24,-1.05,.62,g);
 return g}
