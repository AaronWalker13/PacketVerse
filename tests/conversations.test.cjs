const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const T=require('../vendor/three.min.js');
const engine=require('../js/engine.js');
const CampusTalk=require('../js/conversations.js');

const context=vm.createContext({CampusTalk});
for(const name of ['campus','people']){
  vm.runInContext(fs.readFileSync(__dirname+'/../js/'+name+'.js','utf8'),context);
}
const campus=vm.runInContext('Campus',context);
const project=engine.example('campus'),span=campus.scale('Campus');
const people=context.makePeople(T,new T.BoxGeometry());
const room=new T.Group();
room.scale.set(span,1,span);
people.populate(room,project,false);
const actors=room.children.filter(a=>a.userData.profile);
assert.equal(actors.length,27);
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
for(const [x,z] of [[.53,-7.96],[13.74,-5.8],[3.28,-22.29],[-8.63,-6.65]]){
  assert.equal(campus.walkHeight(x,z,0),null);
}
assert.equal(face(-17.65,1.86,-10.18,-20.58,1.6,-10.68).name,'Mo Silva');
assert.equal(face(-16.59,1.86,-10.03,-16.65,1.5,-12.91).name,'Jasper Reed');
people.populate(null,{environment:'Grid'},false);
assert.equal(face(2,1.86,-20.95,3.28,1.55,-22.29),null);
console.log('Passed 27 profiles, detailed models, floor and distance filtering, picking and grid reset.');
