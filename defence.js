// How planets fight back: homing missiles, and a shield you have to shatter. Tweak numbers here.
const SHIELD_R=112,PLANE_HP=[3,4,6,8,12],DOWN_TIME=38;
// Bombs, planes and ships each have a level that can go up forever. Planet 2 needs level 2, planet 3 level 3, and so on.
const LEVEL={
 cost:{bomb:{s:1300,p:1500},plane:{s:1700,p:900},ship:{s:1500,p:900}},
 price:(kind,to)=>{const m=planetOf(Math.max(0,to-2)).loot,c=LEVEL.cost[kind];return{s:Math.ceil(c.s*m),p:Math.ceil(c.p*m)}}, // scrap and powder only, so you can earn it anywhere
 power:(lv,need)=>lv<need?.5:1+.1*(lv-need),  // half power when too low, a bonus when ahead
 core:.4,                                     // weak bombs can't dig once this much of the planet is left
 fail:9};                                     // seconds before a plane that is too weak breaks down
const RULES={
 missilesOn:(pi,dmg)=>pi>0||dmg>.02,          // the first planet stays peaceful for a while
 shieldOn:(pi,dmg)=>dmg>(pi>0?.03:.09),
 every:pi=>Math.max(1.4,3.9-pi*.22),          // seconds between launches
 most:pi=>Math.min(5,1+Math.floor(pi/2)),     // missiles in the air at once
 shieldHp:(hard,dmg)=>hard*72*(1+dmg*6)};
const dome=new T.Group();dome.visible=false;scene.add(dome);
// s picks the look: 0 smooth, 1 holes, 2 tiles, 3 crystals, 4 swirls
const domeMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color('#5fe3ff')},k:{value:1},f:{value:0},s:{value:0},t:{value:0},a:{value:1},h:{value:[]}},
 vertexShader:'varying vec3 n;varying vec3 p;varying vec3 o;void main(){n=normalize(normalMatrix*normal);o=normalize(position);vec4 m=modelViewMatrix*vec4(position,1.);p=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
 fragmentShader:`uniform vec3 c;uniform float k;uniform float f;uniform int s;uniform float t;uniform float a;uniform vec3 h[42];varying vec3 n;varying vec3 p;varying vec3 o;
 float rnd(vec3 q){return fract(sin(dot(q,vec3(12.99,78.23,37.72)))*43758.5);}
 void main(){float r=pow(1.-clamp(dot(n,p),0.,1.),2.2),b=.07;
 if(s==1){float m=0.;for(int i=0;i<42;i++)m=max(m,dot(normalize(o),h[i]));if(m>.9856)discard;b=.2+smoothstep(.978,.9856,m)*.5;}
 if(s==2){vec2 q=vec2(atan(o.z,o.x)*5.09,asin(clamp(o.y,-1.,1.))*5.09),e=abs(fract(q)-.5);b=.04+.2*rnd(vec3(floor(q),floor(t*1.5+rnd(vec3(floor(q),1.))*9.)))+step(.46,max(e.x,e.y))*.25;}
 if(s==3){vec3 q=floor(o*5.+rnd(floor(o*3.))*.6);b=.05+.24*rnd(q);}
 if(s==4)b=.06+.2*pow(.5+.5*sin(o.y*14.+sin(o.x*6.+t)*2.+sin(o.z*7.-t*1.3)*2.),3.);
 gl_FragColor=vec4(c*(r*(.35+.65*k)+b+f*.6)*a,1.);}`});
dome.add(new T.Mesh(new T.SphereGeometry(SHIELD_R,48,32),domeMat));
const domeNet=new T.LineSegments(new T.WireframeGeometry(new T.IcosahedronGeometry(SHIELD_R,5)),new T.LineBasicMaterial({color:'#8ff0ff',transparent:true,opacity:.2,depthWrite:false,blending:T.AdditiveBlending}));dome.add(domeNet);
function airBoom(p,s){for(let i=0;i<16;i++)puff(i%3?fire:solid,{p:p.clone(),v:new V3().randomDirection().multiplyScalar(s*7*Math.random()),s:s*(.4+Math.random()*.6),life:.4+Math.random()*.5,c:i%3?['#fff','#ffe27a','#ff8a1e','#ff5a1f'][i%4]:'#5a4a50'})}
