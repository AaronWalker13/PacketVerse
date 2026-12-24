const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const engine=require('../js/engine.js');
const THREE=require('../vendor/three.min.js');

// Run the same movement handlers as the browser without creating a WebGL renderer.
const listeners={},places={replaceChildren(){}},hint={classList:{toggle(){}}};
const context=vm.createContext({
  window:{addEventListener(type,fn){listeners[type]=fn}},
  document:{querySelector(){return null},querySelectorAll(){return []}},
  $:id=>id==='places'?places:hint, Option:class {},performance,
  requestAnimationFrame(){return 1},cancelAnimationFrame(){}
});
for(const name of ['campus','graphics']){
  vm.runInContext(fs.readFileSync(__dirname+'/../js/'+name+'.js','utf8'),context);
}
const campus=vm.runInContext('Campus',context);
const walk=context.makeWalkthrough(THREE,{focus(){}},()=>{});
const at=walk.camera.position;
const project=engine.example('campus');
const eye=1.86;
function press(key,count){
  for(let i=0;i<count;i++){
    listeners.keydown({key,target:{matches:()=>false},preventDefault(){}});
    listeners.keyup({key});
    listeners.blur();
  }
}
walk.start(project);
assert.equal(at.y,eye+campus.height);
press('w',23);
assert(at.y>eye&&at.y<eye+campus.height);
const halfway=at.y,center=at.z;
press('a',12);
assert(at.z>campus.stairs.front,'Cannot step through the railing');
assert.equal(at.y,halfway);
for(let i=0;i<12&&at.z<center-.01;i++)press('d',1);
assert(Math.abs(at.z-center)<.01);
press('w',32);
assert.equal(at.y,eye);
press('a',12);
assert(at.z<campus.stairs.front);
press('w',29);
assert(at.x>campus.crossing.office&&at.x<campus.crossing.server);
press('w',41);
assert(at.x>7.5,'Walk past the core switch');
assert(walk.sameFloor(project.nodes[4]));
press('s',70);
press('d',12);
press('s',55);
press('a',12);
press('w',33);
assert(at.z<campus.stairs.front&&at.x>-7&&at.x<-5);
assert.equal(at.y,eye+campus.height);
assert(walk.sameFloor(project.nodes[0]));
assert(!walk.sameFloor(project.nodes[4]));
for(const x of [campus.crossing.office,campus.crossing.server]){
  assert.equal(campus.walkHeight(x,1,0),null);
  assert.equal(campus.walkHeight(x,3.5,campus.height),null);
}
assert.equal(campus.walkHeight(-2.7,4.4,campus.height),null);
assert.equal(campus.walkHeight(-11,4.4,0),null);
console.log('Passed campus stairs, landing gates, street crossing and return to Studio.');
