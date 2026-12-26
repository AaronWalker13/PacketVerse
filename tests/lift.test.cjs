const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const T=require('../vendor/three.min.js');
const ctx=vm.createContext({});
for(const name of ['campus','rooms','departments','tower']){
  vm.runInContext(fs.readFileSync(__dirname+'/../js/'+name+'.js','utf8'),ctx);
}
const campus=vm.runInContext('Campus',ctx);
const kits=ctx.studioHardware(T,new T.BoxGeometry(),new T.MeshStandardMaterial(),new T.MeshBasicMaterial());
const shell=campus.building(T,kits.kit,true),interior=kits.kit(true);
const screens=[];
function panel(group,x,y,z,w,h,paint){
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial());
  mesh.position.set(x,y,z);
  group.add(mesh);
  if(x> -3.85&&x<-.16&&z< -3.7&&z> -4.2&&y%campus.height>1.48){
    const words=[];
    paint({scale(){},fillRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},arc(){},
      fillText(text){words.push(text)}},1180,230);
    screens.push({mesh,words,w,h});
  }
  return mesh;
}
ctx.buildTower({T,kits,shell,group:interior.group,u:interior.box,panel,
  glass(){},lightStrip(){},sign(){},level:2});
shell.add(interior.finish());
const scale=campus.scale('Campus'),{x,z}=campus.lift;
shell.scale.set(scale,1,scale);
shell.updateMatrixWorld(true);
for(const [i,office] of ['IT Department','Design Studio','Marketing','Student Services'].entries()){
  const floor=i*campus.height,id=(i+1)+'F';
  assert.equal(campus.walkHeight(x,z,floor),floor);
  if(i<2){
    assert.equal(campus.walkHeight(-4.5,-.7,floor),null,'cabinet blocks walking through the partition');
    assert.equal(campus.walkHeight(-5,-.7,floor),floor,'office aisle is clear');
  }
  const camera=new T.PerspectiveCamera(68,1.6,.06,150);
  camera.position.set(x*scale,floor+1.86,z*scale);
  camera.rotation.x=.035;
  camera.updateMatrixWorld(true);
  for(const text of [[id,'E L E V A T O R',office],[id,'E','CALL']]){
    const screen=screens.find(s=>s.words[0]===id&&s.words[1]===text[1]);
    assert.deepEqual(screen?.words,text);
    const {mesh,w,h}=screen;
    const layer=i<2?shell.userData.wall:shell.userData.tower;
    assert.ok(layer.getObjectById(mesh.id),id+' screen detached from cutaway');
    // Raycast the corners and center to catch racks, lights or trim hiding text.
    for(const [a,b] of [[0,0],[-1,1],[1,1],[-1,-1],[1,-1]]){
      const target=mesh.localToWorld(new T.Vector3(a*w*.48,b*h*.48,0));
      const ndc=target.clone().project(camera);
      assert.ok(Math.abs(ndc.x)<1&&Math.abs(ndc.y)<1,id+' screen out of frame');
      const ray=new T.Raycaster(camera.position,target.sub(camera.position).normalize());
      assert.ok(ray.intersectObject(shell,true)[0]?.object===mesh,id+' screen obstructed');
    }
  }
}
console.log('Elevator signs and call stations visible at all four landings.');
