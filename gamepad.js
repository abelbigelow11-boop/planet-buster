// Reads any controller, even ones the browser doesn't recognise, and turns it into the standard layout:
// b: 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT, 8 Back, 9 Start, 12-15 D-pad up/down/left/right. a: left x, left y, right x, right y
const Pads=(()=>{
 const KEY='planet-buster-pads';let maps={};try{maps=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
 const seen={},down=b=>!!b&&(b.pressed||b.value>.4),lim=v=>Math.max(-1,Math.min(1,v||0));
 // some controllers send the D-pad as one dial: 8 directions from -1 (up) clockwise to 1, and a bigger number when nothing is pressed
 const hatDir=v=>v<-1.01||v>1.01?-1:Math.round((v+1)*3.5)%8,near=(h,d)=>h>=0&&Math.min((h-d+8)%8,(d-h+8)%8)<=1;
 const GAPS={0:0,1:1,2:3,3:4,4:6,5:7,6:8,7:9,8:10,9:11};
 const val=(p,s)=>s.b!=null?(down(p.buttons[s.b])?1:0):s.h!=null?(near(hatDir(p.axes[s.h]),s.d)?1:0):lim((p.axes[s.a]-s.from)/(s.to-s.from));
 function read(p){const n=p.buttons.length,b=Array(17).fill(false),a=[0,0,0,0],m=maps[p.id];
  if(m){for(const k in m.b)b[k]=val(p,m.b[k])>.45;for(const k in m.a)a[k]=val(p,m.a[k])*m.a[k].s;return{b,a}}
  for(let i=0;i<4;i++)a[i]=lim(p.axes[i]);
  if(p.mapping==='standard'){for(let i=0;i<17;i++)b[i]=down(p.buttons[i]);return{b,a}}
  // not recognised: make a sensible guess
  const gaps=n>=15&&!/057e/i.test(p.id);for(let i=0;i<(gaps?10:n>12?n:10);i++)b[i]=down(p.buttons[gaps?GAPS[i]:i]);
  const s=seen[p.index]||{};for(let i=4;i<p.axes.length;i++)if(s.hat?.[i]){const h=hatDir(p.axes[i]);[0,4,6,2].forEach((d,j)=>{if(near(h,d))b[12+j]=true})}
  return{b,a}}
 // has someone touched this controller? Compares with how its sticks rest, because some rest away from the middle
 function active(p){const t=performance.now(),s=seen[p.index]||(seen[p.index]={rest:p.axes.map(v=>Math.abs(v)>.5?v:0),last:[...p.axes],at:p.axes.map(()=>t),hat:[]});let on=p.buttons.some(down);
  p.axes.forEach((v,i)=>{if(Math.abs(v)>1.05)s.hat[i]=true;if(Math.abs(v-(s.last[i]??0))>.02){s.last[i]=v;s.at[i]=t}else if(t-s.at[i]>1500)s.rest[i]=v;if(Math.abs(v-(s.rest[i]??0))>.5)on=true});return on}
 const forget=i=>delete seen[i];
 const live=p=>{const s=seen[p.index],l=[];p.buttons.forEach((b,i)=>down(b)&&l.push('button '+i));p.axes.forEach((v,i)=>Math.abs(v-(s?.rest[i]??0))>.35&&l.push('stick '+i));return l.join(', ')};

 // ---------- button setup: asks for one button at a time and remembers what the controller sent
 const STEPS=[['Press A','the bottom button','b',0],['Press B','the right button','b',1],['Press X','the left button','b',2],['Press Y','the top button','b',3],['Press LB','the top left shoulder button','b',4],['Press RB','the top right shoulder button','b',5],['Squeeze RT','the right trigger','b',7],
  ['Push the left stick right','then let go','a',0,1],['Push the left stick down','then let go','a',1,1],['Push the right stick right','then let go','a',2,1],['Push the right stick down','then let go','a',3,1],
  ['Press up on the D-pad','','b',12],['Press down on the D-pad','','b',13],['Press left on the D-pad','','b',14],['Press right on the D-pad','','b',15],['Press Start or Menu','','b',9]];
 let w=null;const el=document.createElement('div');el.id='padset';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-label','Controller setup');el.innerHTML='<div><small></small><h2></h2><p></p><i></i><div class="row"><button class="go" id="padskip">Skip this one</button><button id="padstop">Cancel</button></div></div>';document.body.append(el);
 const draw=()=>{const s=STEPS[w.i];el.querySelector('small').textContent=`Controller setup, ${w.i+1} of ${STEPS.length}`;el.querySelector('h2').textContent=s[0];el.querySelector('p').textContent=s[1];el.querySelector('i').textContent=w.msg||''};
 function start(p,done){w={i:0,id:p.id,index:p.index,m:{b:{},a:{}},used:{},base:null,snap:null,at:0,done};el.hidden=false;draw()}
 function next(){w.i++;w.base=null;w.at=performance.now();if(w.i<STEPS.length)return draw();const q=w;stop();if(!q.m.b[0])return q.done(false);maps[q.id]=q.m;try{localStorage.setItem(KEY,JSON.stringify(maps))}catch(e){}q.done(true)}
 function stop(){w=null;el.hidden=true}
 function feed(ps){const p=ps.find(q=>q.index===w.index&&q.id===w.id);if(!p){if(!w.lost){w.lost=true;w.msg='Controller lost. Turn it back on.';draw()}return}if(w.lost){w.lost=false;w.msg='';draw()}
  const t=performance.now(),still=w.snap&&w.snap.length===p.axes.length&&p.axes.every((v,i)=>Math.abs(v-w.snap[i])<.08)&&!p.buttons.some(down);
  // wait until everything is let go before asking for the next one
  if(!w.base){if(!still){w.snap=[...p.axes];w.at=t}else if(t-w.at>220)w.base=[...p.axes];return}
  const s=STEPS[w.i];let src=null,key='';
  if(s[2]==='b'){const i=p.buttons.findIndex(down);if(i>=0){src={b:i};key='b'+i}}
  if(!src){let k=-1,best=.55;p.axes.forEach((v,i)=>{const d=Math.abs(v-w.base[i]);if(d>best){best=d;k=i}});if(k>=0){const v=p.axes[k],hat=Math.abs(w.base[k])>1.05;
   if(hat){if(hatDir(v)<0||s[2]==='a')return;src={h:k,d:hatDir(v)};key='h'+k+src.d}
   else{if(!w.peak||w.peak.k!==k||Math.abs(v-w.base[k])>Math.abs(w.peak.v-w.base[k])+.02){w.peak={k,v,t};return}if(t-w.peak.t<90)return; // let the stick reach its end
    src={a:k,from:w.base[k],to:w.peak.v,s:s[4]||1};key='a'+k+Math.sign(src.to-src.from)}}}
  if(!src)return;w.peak=null;
  if(w.used[key]){if(s[3]>=12&&s[2]==='b')return next();if(w.msg!=='used'){w.msg='You already used that one for '+w.used[key]+'. Try another, or skip.';draw()}return}
  w.used[key]=s[0].replace(/^\w+ (the )?/,'');w.msg='';w.m[s[2]][s[3]]=src;next()}
 el.querySelector('#padskip').onclick=()=>w&&next();el.querySelector('#padstop').onclick=()=>{const d=w?.done;stop();d&&d(null)};
 return{read,active,forget,live,start,feed,known:id=>!!maps[id],reset(id){delete maps[id];try{localStorage.setItem(KEY,JSON.stringify(maps))}catch(e){}},get busy(){return!!w}}})();
