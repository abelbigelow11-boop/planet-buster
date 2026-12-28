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
 turn:pi=>1.5,                                // how sharply missiles can turn
 commit:pi=>Math.max(34,43-pi*.5),            // closer than this they stop steering, so swerve now!
 shieldHp:(hard,dmg)=>hard*72*(1+dmg*6)};
const dome=new T.Group();dome.visible=false;scene.add(dome);
const domeMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color('#5fe3ff')},k:{value:1},f:{value:0}},
 vertexShader:'varying vec3 n;varying vec3 p;void main(){n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);p=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
 fragmentShader:'uniform vec3 c;uniform float k;uniform float f;varying vec3 n;varying vec3 p;void main(){float r=pow(1.-clamp(dot(n,p),0.,1.),2.2);gl_FragColor=vec4(c*(r*(.35+.65*k)+.07+f*.6),1.);}'});
dome.add(new T.Mesh(new T.SphereGeometry(SHIELD_R,48,32),domeMat));
const domeNet=new T.LineSegments(new T.WireframeGeometry(new T.IcosahedronGeometry(SHIELD_R,5)),new T.LineBasicMaterial({color:'#8ff0ff',transparent:true,opacity:.2,depthWrite:false,blending:T.AdditiveBlending}));dome.add(domeNet);
function missileModel(){const g=new T.Group();mesh(along(cyl(.42,.42,2.6,8)),'#f5f5f0',0,0,0,g);mesh(along(cyl(0,.42,1,8)),'#e8363c',0,0,1.8,g);for(let i=0;i<4;i++){const f=mesh(box(.1,1.1,.8),'#e8363c',0,0,-1.1,g);f.rotation.z=i*1.571;f.translateY(.55)}mesh(along(cyl(.34,0,1.3,7)),new T.MeshBasicMaterial({color:'#ffc23c'}),0,0,-1.9,g);return g}
function airBoom(p,s){for(let i=0;i<16;i++)puff(i%3?fire:solid,{p:p.clone(),v:new V3().randomDirection().multiplyScalar(s*7*Math.random()),s:s*(.4+Math.random()*.6),life:.4+Math.random()*.5,c:i%3?['#fff','#ffe27a','#ff8a1e','#ff5a1f'][i%4]:'#5a4a50'})}
