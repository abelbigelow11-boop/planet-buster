// Which key or controller button does what. Players change these in Planet, then Controls.
const Controls=(()=>{
 const STORE='planet-buster-controls';
 const KEYS={left:['Turn left',['ArrowLeft','KeyA']],right:['Turn right',['ArrowRight','KeyD']],up:['Climb',['ArrowUp','KeyW']],down:['Dive',['ArrowDown','KeyS']],drop:['Drop or fire',['Space','']],all:['Drop all',['KeyE','']],land:['Land',['Escape','']],prev:['Last bomb or tab',['KeyQ','']],next:['Next bomb or tab',['KeyR','']],hide:['Hide the menu',['KeyH','']]};
 // numbers are the standard controller layout, and also the slot the game listens to
 const PAD={0:'Drop, fire or pick',7:'Drop or fire too',3:'Drop all',1:'Land or go back',4:'Last bomb or tab',5:'Next bomb or tab',2:'Hide the menu',9:'Start or skip'};
 const BTN=['A','B','X','Y','LB','RB','LT','RT','Back','Start','Left stick click','Right stick click'];
 const fresh=()=>({key:Object.fromEntries(Object.entries(KEYS).map(([k,v])=>[k,[...v[1]]])),pad:Object.fromEntries(Object.keys(PAD).map(k=>[k,+k])),label:{},flip:false,swap:false});
 let c=fresh();try{const s=JSON.parse(localStorage.getItem(STORE));if(s&&s.key&&s.pad)c={...c,...s,key:{...c.key,...s.key},pad:{...c.pad,...s.pad}}}catch(e){}
 const save=()=>{try{localStorage.setItem(STORE,JSON.stringify(c))}catch(e){}};
 const NICE={ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Escape:'Esc',ShiftLeft:'Left Shift',ShiftRight:'Right Shift',ControlLeft:'Left Ctrl',ControlRight:'Right Ctrl',AltLeft:'Left Alt',AltRight:'Right Alt'};
 const keyName=k=>!k?'+':NICE[k]||c.label[k]||k.replace(/^Key|^Digit/,'').replace(/^Numpad/,'Num ');
 const OFF=/^(Meta|OS|F\d+$|Tab$|ContextMenu|Browser|Audio|Media|Launch)/;
 return{KEYS,PAD,keyName,btnName:r=>BTN[c.pad[r]],get flip(){return c.flip},get swap(){return c.swap},
  keysOf:a=>c.key[a],firstKey:a=>keyName(c.key[a].find(Boolean)),
  action:code=>code&&Object.keys(KEYS).find(a=>c.key[a].includes(code)),
  // if the key is already doing another job, the two jobs trade keys, so nothing is ever left without one by accident
  setKey(a,i,code,ch){if(!code||OFF.test(code))return false;const old=c.key[a][i],o=this.action(code);if(o)c.key[o][c.key[o].indexOf(code)]=o===a?old:old||'';if(o&&o!==a&&!c.key[o].some(Boolean))c.key[o][0]=this.spare();c.key[a][i]=code;if(ch&&ch.length===1&&ch.trim())c.label[code]=ch.toUpperCase();save();return true},
  spare(){const all=Object.values(c.key).flat();return['KeyF','KeyG','KeyT','KeyY','KeyU','KeyI','KeyO','KeyP','KeyJ','KeyK','KeyL','KeyZ','KeyX','KeyC','KeyV'].find(k=>!all.includes(k))||''},
  setPad(r,b){if(!(b>=0&&b<12))return false;const old=c.pad[r],o=Object.keys(c.pad).find(q=>c.pad[q]===b);if(o!=null)c.pad[o]=old;c.pad[r]=b;save();return true},
  toggle(k){c[k]=!c[k];save()},reset(kind){const f=fresh();if(kind==='key'){c.key=f.key;c.label={}}else{c.pad=f.pad;c.flip=c.swap=false}save()},
  // turn standard buttons into what the player picked
  apply(s){const b=[...s.b];for(const r in c.pad)b[r]=!!s.b[c.pad[r]];return{b,a:c.swap?[s.a[2],s.a[3],s.a[0],s.a[1]]:s.a}}}})();
