const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const T=require('../vendor/three.min.js');
const engine=require('../js/engine.js');
const CampusTalk=require('../js/conversations.js');

const reduced={matches:false};
const context=vm.createContext({CampusTalk,matchMedia:()=>reduced});
for(const name of ['campus','character-parts','garrett-rig','people']){
  vm.runInContext(fs.readFileSync(__dirname+'/../js/'+name+'.js','utf8'),context);
}
const campus=vm.runInContext('Campus',context);
const project=engine.example('campus'),span=campus.scale('Campus');
const people=context.makePeople(T,new T.BoxGeometry());
const room=new T.Group();
room.scale.set(span,1,span);
people.populate(room,project,false);
const actors=room.children.filter(a=>a.userData.profile);
assert.equal(actors.length,33);
assert.equal(actors.length,CampusTalk.count);
for(const key of ['name','story','hello','ask']){
  assert.equal(new Set(actors.map(a=>a.userData.profile[key])).size,actors.length);
}
for(const actor of actors){
  const p=actor.userData.profile;
  for(const field of ['role','hello','ask','answer','follow','story','tip','help']){
    assert(p[field]?.trim(),p.name+' needs '+field);
  }
  assert(!actor.userData.model,'Detailed figures should load on approach');
}

const observer=new T.PerspectiveCamera(68,1.4,.06,150);
function face(x,y,z,tx,ty,tz){
  const camera={position:new T.Vector3(x,y,z)};
  observer.position.set(x*span,y,z*span);
  observer.lookAt(tx*span,ty,tz*span);
  observer.updateMatrixWorld();
  const target=people.focus({camera},observer,project,1);
  room.updateMatrixWorld();
  return target;
}
const floor3=2*campus.height;
const garrett=face(-9.12,floor3+1.86,2.35,-10.02,floor3+1.55,.45);
assert.equal(garrett.name,'Garrett');
assert.match(CampusTalk.profile(32).help,/PV-3F-17/);
assert.equal(campus.walkHeight(-10.2,.45,floor3),null);
assert.equal(campus.walkHeight(-9.12,2.35,floor3),floor3);
assert.equal(campus.walkHeight(-10.71,2.53,floor3),floor3);
const rig=garrett.userData.model,animate=rig.userData.animate;
const eyes=rig.getObjectByName('Eyelids'),lip=rig.getObjectByName('Lower lip');
animate(.23);
assert(eyes.scale.y<.05);
animate(1,0,true);
assert.equal(eyes.scale.y,1);
assert(lip.position.y<-.095);
animate(1);
assert.equal(lip.position.y,-.095);
for(let tick=0;tick<80;tick++){
  animate(tick/10);
  for(const side of [-1,1]){
    const tip=rig.getObjectByName('Fingers '+side).localToWorld(new T.Vector3(0,-.043,.078));
    rig.worldToLocal(tip);
    assert(tip.y>1.025&&tip.y<1.09&&tip.z>.84&&tip.z<1.15,'Fingers stay over the keyboard');
  }
}
const professor=face(2,1.86,-20.95,3.28,1.55,-22.29);
assert.equal(professor.name,'Professor Vale');
assert(professor.userData.model.visible);
const ray=new T.Raycaster();
ray.setFromCamera({x:0,y:0},observer);
assert.equal(people.pick(ray)?.name,professor.name);
face(2,1.86,-15,3.28,1.55,-22.29);
assert(!professor.userData.selectable);
assert.notEqual(people.pick(ray)?.name,professor.name,'Remote actors cannot be tapped');
assert.equal(face(1.96,1.86,-6.13,.53,1.55,-7.96).name,'Robin Hayes');
assert.equal(face(15.14,1.86,-3.72,13.74,1.55,-5.8).name,'Ada Rivers');
assert.equal(face(-7.56,1.86,.04,-7.56,1.4,-1.93).name,'Ben Ortiz');
assert.equal(face(-7.56,1.86+campus.height,.04,-7.56,1.4+campus.height,-1.93).name,'Mei Chen');
assert(!actors.find(a=>a.name==='Ben Ortiz').visible);
for(const [i,x] of [[2,-5.03],[3,-9.88]]){
  const y=i*campus.height;
  assert.equal(face(x,y+1.86,.08,x,y+1.45,-3.36)?.userData.profile.id,28+i);
}
for(const [x,z] of [[.53,-7.96],[13.74,-5.8],[3.28,-22.29],[-8.63,-6.65]]){
  assert.equal(campus.walkHeight(x,z,0),null);
}
assert.equal(face(-17.65,1.86,-10.18,-20.58,1.6,-10.68).name,'Mo Silva');
assert.equal(face(-16.59,1.86,-10.03,-16.65,1.5,-12.91).name,'Jasper Reed');

// Exercise every detailed model through the actual portrait path, including
// non-speaking and reduced-motion frames. Rendering itself is checked in Chrome.
context.performance={now:()=>1000};
const renderer={
  getSize:size=>size.set(1024,512),setViewport(){},getPixelRatio:()=>1,
  domElement:{height:512},
  render(scene){
    assert(scene.getObjectByName('Gaze'));
    assert(scene.getObjectByName('Brows'));
  }
};
const portrait={getContext:()=>({clearRect(){},drawImage(){}})};
for(const actor of actors){
  people.portrait(renderer,actor,portrait,true);
  const model=actor.userData.model;
  assert.equal(model.parent,actor);
  const lip=model.getObjectByName('Lower lip');
  assert(lip.position.y<-.095,actor.name);
  reduced.matches=true;
  people.portrait(renderer,actor,portrait,true);
  assert.equal(lip.position.y,-.095);
  reduced.matches=false;
}

// Check a whole day, including midnight wrap, against the actual campus floor
// plan. The default project must have clear corridors for all three walkers.
const walkers=actors.filter(a=>a.userData.legs);
assert.equal(walkers.length,3);
const stationary=actors.filter(a=>!a.userData.legs).map(a=>[a,a.position.clone()]);
const routeVisits=walkers.map(()=>new Set());
const camera={position:new T.Vector3(2,1.86,-6)};
observer.position.set(2*span,1.86,-6*span);
observer.lookAt(2*span,1.6,-14*span);
observer.updateMatrixWorld();
const frame=(seconds,quality=2)=>people.focus({camera},observer,project,quality,seconds);
frame(0);
const start=walkers.map(a=>a.position.clone());
const last=start.map(point=>point.clone());
for(let t=0;t<=600;t+=.25){
  frame(t);
  walkers.forEach((actor,i)=>{
    const {x,z}=actor.position;
    assert.equal(campus.walkHeight(x,z,0),0);
    assert(last[i].distanceTo(actor.position)<.36,'No jumps between stops');
    last[i].copy(actor.position);
    for(const other of actors)if(other!==actor)assert(other.position.distanceTo(actor.position)>.52);
    if(z< -14)routeVisits[i].add(x< -5?'ops':'academy');
    if(x< -15)routeVisits[i].add('cafe');
  });
}
walkers.forEach((actor,i)=>{
  assert(actor.position.equals(start[i]));
  assert(routeVisits[i].has('ops')&&routeVisits[i].has('academy'));
  if(i<2)assert(routeVisits[i].has('cafe'));
});
for(const [a,pos] of stationary)assert(a.position.equals(pos));
frame(0,0);
const resting=walkers.map(a=>a.position.clone());
frame(56,0);
walkers.forEach((a,i)=>assert(a.position.equals(resting[i])));
reduced.matches=true;
frame(260);
walkers.forEach((a,i)=>assert(a.position.equals(resting[i])));
reduced.matches=false;
// Changing the player's color must affect both arms and no other character.
people.outfit(0xad3420);
let changed=0;
people.paint({clearDepth(){},render(scene){
  scene.traverse(m=>{
    if(m.userData.sleeve===undefined)return;
    const color=new T.Color();
    m.getColorAt(m.userData.sleeve,color);
    assert.equal(color.getHex(),0xad3420);changed++;
  });
}},{stride:0},1);
assert.equal(changed,2);
// Inspection temporarily borrows the workshop mesh, even with arms hidden.
const mount=new T.Group(),part=new T.Group();
mount.add(part);mount.visible=false;
const pose={action:'ram',mount,reach:1,lift:1,angle:Math.PI,target:new T.Vector3(),
  startScale:.34,startRotation:new T.Quaternion()};
for(const enabled of [true,false]){
  const renderer={autoClear:true,clearDepth(){},render(scene){
    assert.equal(part.parent.parent,scene);
    const arms=scene.children.filter(item=>item.userData.fingers);
    assert.equal(arms.length,2);
    assert(arms.every(a=>a.visible===enabled&&a.userData.fingers.length===5));
    scene.updateMatrixWorld();
    scene.traverse(item=>assert(item.matrixWorld.elements.every(Number.isFinite)));
  }};
  people.paint(renderer,{stride:0},.46,pose,enabled);
  assert.equal(renderer.autoClear,true);
  assert.equal(part.parent,mount);
}
const customized=new T.Group();
people.populate(customized,{...project,nodes:[...project.nodes,{type:'Computer',x:2,z:-14}]},false);
assert(!customized.children.some(a=>a.userData.legs),'Avoid crossing custom hardware');
people.populate(null,{environment:'Grid'},false);
assert.equal(face(2,1.86,-20.95,3.28,1.55,-22.29),null);
console.log('Passed 33 profiles, daily campus routes, reduced motion, outfits, picking and grid reset.');
