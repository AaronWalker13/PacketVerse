const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const routes=require('../js/navigation.js');
const engine=require('../js/engine.js');
const {network}=require('../js/service.js')(engine);
const context=vm.createContext({});
for(const name of ['district','campus']){
  vm.runInContext(fs.readFileSync(__dirname+'/../js/'+name+'.js','utf8'),context);
}
const campus=vm.runInContext('Campus',context),district=vm.runInContext('District',context);
const it=[-6.49,0,3.86],height=campus.height,home=routes(campus,network,it);
const stops=[
  ['Room 203',-17.64,0,11.96],['Room 204',-17.64,0,16.48],['Arcade',-15.63,0,11.42],
  ...district.stops,['Marketing',-7.7,2*height,.56],['Student Services',-7.7,3*height,.56],
  ['3F landing',-2.68,2*height,5.42],['4F landing',-10.8,3*height,5.42],['Byte Café',-17.65,0,-10.18],['Hub',15,0,-4.42],
  ['Professor',2,0,-20.95],['Operations',-10,0,-16.2],
  ['Elevator',-2,0,-.63],['Spare terminal',11.25,0,-.32],
  ['Vending machine',-10.52,0,-6.76],['Core',8.11,0,3.49],
  ...network.nodes.filter(n=>n.type==='Computer'&&n.id!==6)
    .map(n=>[n.name,n.x,campus.level(n),n.z+2.57])
];
function check(label,path,from,to){
  assert.ok(path.length,label+' has no path');
  const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
  assert.ok(distance(path[0],from)<.65,label+' path starts too far away');
  assert.ok(distance(path.at(-1),to)<.65,label+' path ends too far away');
  let stairs=false;
  for(const [i,[x,h,z]] of path.entries()){
    const prev=path[i-1]||path[i];
    assert.ok(distance(prev,path[i])<.34,label+' skipped a cell');
    const floor=prev[1];
    const expected=campus.walkHeight(x,z,floor);
    assert.ok(expected!==null&&Math.abs(h-expected)<1e-5,label+' passed through a wall at '+path[i]);
    if(Math.abs(h/height-Math.round(h/height))>.001)stairs=true;
    for(const n of network.nodes){
      if(campus.level(n)!==h||z>campus.stairs.front)continue;
      const pc=n.type==='Computer';
      assert.ok(Math.abs(x-n.x)>=(pc?1.66:1.24)/1.6||Math.abs(z-n.z)>=(pc?1.34:1.03)/1.6,label+' crosses '+n.name);
    }
  }
  assert.equal(stairs,from[1]!==to[1],label+' must use stairs only when changing floors');
}
for(const [label,x,h,z] of stops){
  const spot=[x,h,z];
  check(label,routes(campus,network,spot)(...it),it,spot);
  check(label+' return',home(...spot),spot,it);
}
console.log('Checked '+stops.length+' round trips from IT, including four floors and West Quad.');
