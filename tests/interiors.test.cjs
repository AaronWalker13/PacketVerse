const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const T=require('../vendor/three.min.js');
const env=vm.createContext({T});
for(const file of ['campus','rooms','finishes','interiors']){
  vm.runInContext(fs.readFileSync(__dirname+'/../js/'+file+'.js','utf8'),env);
}
const alloy=new T.MeshStandardMaterial(),lighting={level:()=>2,texture:new T.Texture()};
env.roomFinish(T,alloy,lighting)();
const program={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};
alloy.onBeforeCompile(program);
assert.equal(program.uniforms.finishStrength.value,1);
assert(program.fragmentShader.includes('roughnessFactor=mix('));
assert(program.fragmentShader.includes('metalnessFactor=mix('));
const kits=env.studioHardware(T,new T.BoxGeometry(),alloy,new T.MeshBasicMaterial());
for(const level of [1,2,3]){
  const interior=new T.Group(),shell=new T.Group();
  const panel=()=>new T.Group();
  env.furnishCampus({T,kits,own:r=>r,interior,panel,lighting,level,shell});
  for(const key of ['ram','driver']){
    const mount=shell.userData.bench[key];
    assert.equal(mount.children.length,1);
    assert.equal(mount.parent.parent,interior);
    assert(mount.visible);
  }
  let calls=0,instances=0;
  interior.traverse(node=>{
    if(!node.isInstancedMesh)return;
    calls++;instances+=node.count;
    assert(node.instanceMatrix.array.every(Number.isFinite));
  });
  assert(instances>calls*20);
  const workshop=interior.children.find(m=>m.position.x===-17.66);
  shell.userData.focusRoom({x:-17.66,y:1.86,z:-2.36});
  assert(workshop.visible);
  shell.userData.focusRoom({x:15,y:1.86,z:-4.42});
  assert(!workshop.visible);
  assert(interior.children.some(m=>m.visible&&m.position.x===13.11));
  console.log('Interior preset',level,'batched',instances,'pieces into',calls,'meshes before room culling.');
}
