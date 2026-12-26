const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const engine=require('../js/engine.js');
const THREE=require('../vendor/three.min.js');

// Run the same movement handlers as the browser without creating a WebGL renderer.
const listeners={},places={replaceChildren(){}},hint={classList:{toggle(){}}};
const context=vm.createContext({
  window:{addEventListener(type,fn){listeners[type]=fn}},
  document:{createElement(){return {append(){}}},querySelector(){return null},querySelectorAll(){return []}},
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
assert.equal(walk.stride,0);
press('arrowleft',1);
assert.equal(walk.stride,0);
walk.jump();
press('w',23);
assert(walk.stride>0);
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
assert(campus.scale('Campus')>1&&campus.scale('Office')>1);
assert.equal(campus.scale('Grid'),1);
places.selectedIndex=7;walk.jump();
press('w',70);
assert.equal(places.selectedIndex,8);
assert(at.z< -14&&Math.abs(at.x-2)<1.12);
press('s',39);press('a',76);press('w',44);
assert.equal(places.selectedIndex,9);
assert(at.z< -14&&Math.abs(at.x+10)<1.12);
for(let z=3.5;z>=-22;z-=.1)assert.equal(campus.walkHeight(2,z,0),0);
assert.equal(campus.walkHeight(2,-8,campus.height),null);
assert.equal(campus.walkHeight(-1,-14,0),null);
assert.equal(campus.walkHeight(-1,-18.8,0),null);
console.log('Passed academy and operations center entrances, pedestrian route and wall checks.');
for(let x=8;x<=16;x+=.1)assert.equal(campus.walkHeight(x,2.8,0),0);
for(let z=2.8;z>=-9;z-=.1)assert.equal(campus.walkHeight(16,z,0),0);
assert.equal(campus.walkHeight(12,-2,0),null);
assert.equal(campus.walkHeight(15,2,campus.height),null);
assert.equal(campus.walkHeight(19,0,0),null);
for(const [i,s] of project.streams.slice(0,2).entries()){
  const pc=project.nodes.find(n=>n.id===s.dst);
  assert.equal(campus.areas[campus.zone(pc)],campus.halls[i].name);
  walk.visit(pc.id);
  assert(Math.hypot(at.x-pc.x,at.z-pc.z)<2.2&&at.z< -14);
  const hub=project.nodes.find(n=>n.id===s.src),sw=project.nodes.find(n=>n.id===s.dst-2);
  const pos=n=>new THREE.Vector3(n.x,.24,n.z);
  const fiber=campus.channel(THREE,pos(hub),pos(sw));
  assert(fiber.getPointAt(.5).y>3);
  assert(fiber.getPointAt(1).distanceTo(pos(sw))<1e-6);
}
console.log('Passed distribution aisle, hall workstations and elevated fiber checks.');

for(let x=-13.8;x>=-18.9;x-=.1)assert.equal(campus.walkHeight(x,-10,0),0);
assert.equal(campus.walkHeight(-19.5,-10,0),null);
assert.equal(campus.walkHeight(-15,-8,0),null);
places.selectedIndex=16;walk.jump();
assert(at.x< -17.3&&at.z< -7.6);
console.log('Passed west cafe entrance, counter collision and quick travel.');

for(const x of [campus.hub.x-.1,campus.hub.x+.1]){
  assert.equal(campus.walkHeight(x,.8,0),null);
  assert.equal(campus.walkHeight(x,3.9,0),null);
  assert.equal(campus.walkHeight(x,2.4,0),0);
}
places.selectedIndex=18;walk.jump();
press('w',30);assert(at.x>12.56);
press('s',30);assert(at.x<11.85);
console.log('Passed both directions through the fiber doorway.');

// Start facing east on the Design landing. Strafe into the rear return
// flight, climb east to Marketing, then take the inner flight west to 4F.
walk.meet('Stairs · 2F');
press('d',15);
assert(at.z>campus.stairs.back+.29);
press('w',54);
assert.equal(at.y,eye+2*campus.height);
press('a',15);
assert(at.z<campus.stairs.back-.27);
press('s',54);
assert.equal(at.y,eye+3*campus.height);
press('a',12);
assert(at.z<4.01);
press('d',12);press('w',54);press('d',15);press('s',54);
assert.equal(at.y,eye+campus.height);
press('a',15);press('w',54);
assert.equal(at.y,eye);
assert.equal(campus.walkHeight(-7,6.65,campus.height),null);
assert.equal(campus.walkHeight(-2.6,7,0),null);
assert.equal(campus.walkHeight(-10.8,7,3*campus.height),null);
for(const i of [2,3]){
  walk.meet(campus.floorLabel(i));
  assert.equal(at.y,eye+i*campus.height);
  const packet=project.streams[i],pc=project.nodes.find(n=>n.id===packet.dst);
  assert(campus.counter(pc)&&walk.sameFloor(pc));
  const ap=project.nodes.find(n=>n.floor===i+1&&n.type==='Router');
  const uplink=campus.channel(THREE,new THREE.Vector3(-2.1,1,2.3),new THREE.Vector3(ap.x,i*campus.height+1,ap.z));
  assert(uplink.getPointAt(.53).y>campus.height-.1);
  assert.equal(campus.walkHeight(2,3,i*campus.height),null);
  assert.equal(campus.walkHeight(-7,-2.2,i*campus.height),null);
  assert.equal(campus.level({x:-3,z:1,floor:i+1}),i*campus.height);
}
console.log('Passed the switchback stairs, all four office stories and both upper counters.');
