const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const context=vm.createContext({});
for(const file of ['district','campus','square']){
  vm.runInContext(fs.readFileSync(__dirname+'/../js/'+file+'.js','utf8'),context);
}
const district=vm.runInContext('District',context);
const campus=vm.runInContext('Campus',context);
const allowed=(x,z)=>campus.walkHeight(x,z,0)===0;
function walk(a,b){
  for(let j=0;j<=160;j++){
    const x=a[0]+j/160*(b[0]-a[0]),z=a[1]+j/160*(b[1]-a[1]);
    assert(allowed(x,z),'Blocked path at '+x+', '+z);
  }
}
const ids=[null,'workshop','library','hq','store','dorm'];
assert.equal(district.stops.length,ids.length);
const turn=[-13.45,2];
walk([2,-10],[-13.45,-10]);
walk([-13.45,-10],turn);
walk([-13.45,-10],[-17.65,-10.18]);
assert.equal(district.at(-17.65,-10.18),null);
assert(!allowed(-14.9,-5.3),'Do not pass through workshop walls');
assert(!allowed(-11.98,-2.6),'Do not enter IT through its windows');
assert.equal(campus.walkHeight(-13.46,1,campus.height),null);
for(const [i,[label,x,floor,z,yaw]] of district.stops.entries()){
  assert.equal(floor,0);
  assert(allowed(x,z),label);
  assert.equal(district.index(x,z),i);
  const room=district.at(x,z);
  if(i===0){assert.equal(room,null);continue}
  assert.equal(room.id,ids[i]);assert.equal(room.label,label);assert(room.action);
  const landing=[room.x,2];
  walk(turn,landing);
  walk(landing,[x,z]);
  walk([x,z],landing);
  const c=Math.cos(yaw),s=Math.sin(yaw);
  assert(!allowed(room.x+c*1.4,room.z-s*1.4),'Window collision for '+label);
  assert(!allowed(room.x-s*3.5,room.z-c*3.5),'Furniture collision for '+label);
}

walk([-15.3,6.76],[-14.82,7.28]);
walk([-14.82,7.28],[-14.82,10.5]);
walk([-14.82,10.5],[-15.3,11.7]);
for(const z of [13.05,18.33]){
  walk([-15.3,11.7],[-15.3,z]);
  walk([-15.3,z],[-20.3,z]);
  assert(!allowed(-21.9,z),'Bed collision');
}
assert(!allowed(-16.51,15.7),'Partition collision');
// Inspect both construction paths without requiring a GPU or browser.
for(const cutaway of [true,false]){
  let count=0;
  const signs=new Map();
  const check=(...parts)=>assert(parts.every(Number.isFinite));
  const u=(color,x,y,z,w,h,d,lit=false,angle=0)=>{
    check(color,x,y,z,w,h,d,angle);assert(w>0&&h>0&&d>0);count++;
  };
  const panel=(parent,x,y,z,w,h,paint)=>{
    check(x,y,z,w,h);
    const face={x,y,z,w,h,rotation:{}};
    const ctx=new Proxy({fillText(label){signs.set(label,face)}},{get:(o,k)=>o[k]||(()=>{})});
    paint(ctx,1024,1024*h/w);
    return face;
  };
  const glass=(x,y,z,w,h,yaw)=>{assert(!cutaway);check(x,y,z,w,h,yaw)};
  const helpers={u,panel,glass,cutaway,level:2,foliage:check,shade:check,pool:check};
  district.build(helpers);
  assert(count>100&&count<950,'Unexpected instance count '+count);
  if(!cutaway){
    for(const [label,x,,z,yaw] of district.stops.slice(1)){
      const face=signs.get(label);
      const room=district.at(x,z);
      assert.equal(face.rotation.y,yaw);
      assert(Math.abs((face.x-room.x)*room.c-(face.z-room.z)*room.s)<.001,'Sign must center on '+label);
    }
    const library=signs.get('Campus library');
    const [,hx,,hz]=district.stops[3];
    const hq=district.at(hx,hz);
    assert(hq.x+.47<library.x-library.w/2,'HQ eaves must not clip the library lettering');
  }
  context.buildCampusSquare({...helpers,lightStrip(){}});
  const north=signs.get('Security Academy');
  assert(north.x-north.w/2<1.12&&north.x+north.w/2>3.02,'The banner must span the entire pedestrian route');
  assert(north.y-north.h/2>2.6,'Keep the street clear underneath');
  assert(allowed(2,north.z));
}
console.log('Passed West Quad paths, entrances, furniture, shortcuts and both construction views.');
