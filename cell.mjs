import * as T from 'three';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {OrbitControls} from './vendor/OrbitControls.js';
import {T3,P,atZ,ik,cycle,sample} from './motion.mjs';

const $=id=>document.getElementById(id), view=$('view'), status=$('status');
const V=(...xyz)=>new T.Vector3(...xyz), scene=new T.Scene(); scene.background=new T.Color(0x152739);
const renderer=new T.WebGLRenderer({antialias:true}); renderer.setPixelRatio(Math.min(2,devicePixelRatio));
renderer.toneMapping=T.ACESFilmicToneMapping; renderer.toneMappingExposure=1.35; view.append(renderer.domElement);
const camera=new T.PerspectiveCamera(42,1,.02,8); camera.up.set(0,0,1);
const controls=new OrbitControls(camera,renderer.domElement); controls.enableDamping=true; controls.maxDistance=3.5;
function look(top=false){ camera.position.set(...(top?[.13,-.001,1.9]:[1.32,-1.47,1.14]));controls.target.set(.13,0,top?0:.18);controls.update(); }
look(); $('top').onclick=()=>look(true); $('iso').onclick=()=>look();
const light=new T.DirectionalLight(0xfff0de,3); light.position.set(.9,-1.2,2); scene.add(new T.HemisphereLight(0xe4f6ff,0x8292ae,3),light);
function group(parent=scene,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;}
const mat=(color)=>new T.MeshStandardMaterial({color,roughness:.65});
function mesh(g,m,p,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o;}
function box(parent,color,x,y,z,l,w,h){return mesh(new T.BoxGeometry(l,w,h),mat(color),parent,x,y,z);}
function line(pts,col,dash=false){const m=dash?new T.LineDashedMaterial({color:col,dashSize:.015,gapSize:.010}):new T.LineBasicMaterial({color:col});const l=new T.Line(new T.BufferGeometry().setFromPoints(pts.map(p=>V(...p))),m);l.computeLineDistances();scene.add(l);return l;}
box(scene,0x435972,.125,0,-.157,1.31,1.14,.026); // lower deck, below suspended totes
box(scene,0x7890a6,.012,0,-.013,.425,.255,.026);
box(scene,0x7890a6,.340,0,-.013,.360,.125,.026);
box(scene,0x52667c,-.055,0,T3.riser/2,.200,.175,T3.riser);
box(scene,0x647d91,.257,-.164,.137,.025,.025,.274);
box(scene,0x647d91,.266,-.117,.287,.025,.100,.020);
for (const y of [-.235,.235]) for (const x of [.093,.267]) box(scene,0x6e879b,x,y,.045,.014,.206,.040);
const boundary=[[-.48,-.52],[.73,-.52],[.73,.52],[-.48,.52],[-.48,-.52]];
line(boundary.map(p=>[...p,-.141]),0x5eafc9,true);
// Enclosure outline and access opening are illustrative; not evaluated safety geometry.
const lower=-.141, upper=.805, rail=0x7895aa;
for(const [x,y] of boundary.slice(0,4))box(scene,rail,x,y,(lower+upper)/2,.022,.022,upper-lower);
for(const y of [-.52,.52])box(scene,rail,.125,y,upper,1.21,.016,.018);
for(const x of [-.48,.73])box(scene,rail,x,0,upper,.016,1.04,.018);
for(const x of [-.15,.42])box(scene,0x71afbf,x,-.52,(lower+upper)/2,.014,.014,upper-lower);
line([[-.15,-.52,.10],[.42,-.52,.10],[.42,-.52,.67],[-.15,-.52,.67],[-.15,-.52,.10]],0x71bfda,true);
line(Array.from({length:101},(_,i)=>{const a=i/100*2*Math.PI;return [.4*Math.cos(a),.4*Math.sin(a),-.139];}),0x5790a9,true);
for(const [p,col] of [[P.good,0x78ed91],[P.reject,0xff867d]]) line([atZ(P.pick,.159),P.park,atZ(p,.159)],col,true);
const labels=[['Epson T3-401S',[-.072,0,.60]],['WG1 feed',[.477,0,.116]],['BF1 camera',[.308,-.105,.367]],['Good tote',[.18,.235,.12]],['Reject tote',[.18,-.235,.12]],['Access door concept',[.13,-.52,.72]]].map(([text,p])=>{const el=document.createElement('span');el.className='label';el.textContent=text;view.append(el);return [el,V(...p)];});

const root=group(scene,0,0,T3.riser), j1=group(root), j2=group(j1,T3.a), shaft=group(), wrist=group(shaft), turntable=group(scene,...atZ(P.pick,0));
const loader=new GLTFLoader();
async function load(){
  const [robot,modules]=await Promise.all([loader.loadAsync('./assets/epson-t3-401s.glb'),loader.loadAsync('./assets/fabkit-modules.glb')]);
  const specs=[['NAUO1',root,-.145,0],['NAUO2',j1,0,.1923],['NAUO3',j2,.175,.2392],['NAUO4',shaft,0,T3.tool+.32],['NAUO5',j1,0,.4103]];
  for(const [name,parent,x,z] of specs){const o=robot.scene.getObjectByName(name);if(!o)throw Error(`Missing Epson link ${name}`);parent.add(o);o.matrixAutoUpdate=true;o.position.set(x,0,z);o.rotation.set(Math.PI/2,0,0);o.scale.set(1,1,1);}
  // glTF sanitizes slash-containing names; associations point to the authored node names.
  const nodes=Object.fromEntries([...modules.parser.associations].filter(([,a])=>a.nodes!==undefined).map(([o,a])=>[modules.parser.json.nodes[a.nodes].name,o]));
  function place(name,parent,dx=0,dy=0,dz=0){const o=nodes[name];if(!o)throw Error(`Missing FabKit module ${name}`);parent.add(o);o.position.add(V(dx,dy,dz));return o;}
  const dx=P.pick[0]+.050,dy=-.026;
  for(const name of ['lane_in/base','rot_n/base','b7_in/base','cam/base']) place(name,scene,dx,dy);
  place('rot_n/table',turntable,.05,-.026);
  for(const [name,drop] of [['tote/base',P.good],['bin_r/base',P.reject]]){const o=place(name,scene);o.position.set(drop[0],drop[1],.065);}
  place('gripper/base',wrist,.05,-.026,-.1295);
  const jaws=['gripper/jaw_l','gripper/jaw_r','finger_l/base','finger_r/base'].map((name,i)=>{const o=place(name,wrist,.05,-.026,-.1295);return [o,o.position.y,i%2===0?1:-1];});
  mesh(new T.CylinderGeometry(.013,.013,.0082,32).rotateX(Math.PI/2),mat(0x41586b),wrist,0,0,.0816);
  const parts=['part_1/base','part_3/base'].map(name=>place(name,scene,dx,dy));
  return {jaws,parts,base:root.children.find(o=>o.name==='NAUO1'),shaftCad:shaft.children.find(o=>o.name==='NAUO4')};
}

let good=true,t=0,playing=false,previous=0,assets,frames=cycle(true);
function pose(){
  if(!assets)return;
  const s=sample(frames,t), q=ik(s.p,s.a); if(!q)throw Error('Target outside model joint limits');
  j1.rotation.z=q[0];j2.rotation.z=q[1];shaft.position.set(...s.p);wrist.rotation.z=s.a;turntable.rotation.z=s.turn;
  assets.jaws.forEach(([o,y,sign])=>o.position.y=y-sign*.004*s.grip);
  const dest=good?P.good:P.reject, part=assets.parts[good?0:1];
  assets.parts.forEach(o=>o.visible=o===part);
  const p=s.part==='nest'?P.pick:s.part==='held'?s.p:dest;
  const landing=t>=9/11?Math.min(1,(t-9/11)*55):0;
  part.position.set(p[0],p[1],s.part==='drop'?.0825-.068*landing:p[2]-.0125);
  part.rotation.z=s.part==='nest'?s.turn:s.part==='held'?s.a:good?Math.PI/2:0;
  status.textContent=t===1?(good?'Good part deposited':'Reject part deposited'):s.label;
  $('scrub').value=String(Math.round(t*1000));
}
function play(on){playing=on;$('play').textContent=on?'Pause':'Play';}
function select(ok){good=ok;frames=cycle(ok);t=0;play(false);$('ok').setAttribute('aria-pressed',String(ok));$('ng').setAttribute('aria-pressed',String(!ok));pose();}
$('ok').onclick=()=>select(true);$('ng').onclick=()=>select(false);
$('reset').onclick=()=>select(good);$('play').onclick=()=>{if(t===1)t=0;play(!playing);};
$('scrub').oninput=e=>{play(false);t=Number(e.target.value)/1000;pose();};
new ResizeObserver(()=>{camera.aspect=view.clientWidth/view.clientHeight;camera.updateProjectionMatrix();renderer.setSize(view.clientWidth,view.clientHeight,false);}).observe(view);
renderer.setAnimationLoop(now=>{
  if(playing){t=Math.min(1,t+Math.min(50,now-previous)/6500);pose();if(t===1)play(false);}previous=now;
  controls.update();
  for(const [el,p] of labels){const q=p.clone().project(camera);el.hidden=q.z>1||Math.abs(q.x)>1||Math.abs(q.y)>1;el.style.left=`${(q.x+1)*50}%`;el.style.top=`${(1-q.y)*50}%`;}
  renderer.render(scene,camera);
});
try {
  assets=await load(); pose();
  for(const id of ['ok','ng','play','reset','scrub'])$(id).disabled=false;
  window.cellCheck=()=>{scene.updateMatrixWorld(true);const p=assets.shaftCad.localToWorld(V(0,-.15,0)); return {tcp:shaft.position.toArray(),shaftXYError:Math.hypot(p.x-shaft.position.x,p.y-shaft.position.y),part:assets.parts.find(o=>o.visible).position.toArray()};};
} catch(e) {status.textContent=`CAD load failed: ${e.message}`;throw e;}
