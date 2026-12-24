// Local to a workstation. All distances below are in the desk's unscaled frame.
function makeDeskPlay(T,kits,block,glow,desk,floorY,foot,shadow){
  const group=new T.Group();
  desk.add(group);
  function contact(width,depth){
    const shade=new T.Mesh(foot,shadow);
    shade.rotation.x=-Math.PI/2;
    shade.scale.set(width/2.54,depth/2.54,1);
    group.add(shade);return shade;
  }
  const binShadow=contact(.75,.83),pencilShadow=contact(.69,.082);
  const keys=new T.InstancedMesh(block,glow,72);
  group.add(keys);
  const matrix=new T.Matrix4(),color=new T.Color(),amber=new T.Color(0xffbc54),mint=new T.Color(0x5dffdc);
  function type(t,col){
    for(let i=0;i<36;i++){
      const x=i%12,row=Math.floor(i/12);
      const pulse=Math.max(0,1-Math.abs(t-.115-((x-col+12)%12)*.064-row*.054)/.115);
      matrix.makeScale(.083,.045,.078).setPosition(-.53+x*.096,.95-.024*pulse,.54+row*.105);
      keys.setMatrixAt(i,matrix);
      keys.setColorAt(i,color.setHex(0x172839).lerp(row===1?amber:mint,pulse));
      matrix.makeScale(i%3===0?.032:.023,.004,.014).setPosition(-.53+x*.096,.974-.024*pulse,.54+row*.105);
      keys.setMatrixAt(i+36,matrix);
      keys.setColorAt(i+36,color.setHex(0xcadce4));
    }
    keys.instanceColor.needsUpdate=keys.instanceMatrix.needsUpdate=true;
  }
  type(1.1,0);
  const stick=kits.kit(),p=stick.box;
  p(0xffad18,0,0,0,.48,.063,.062,true);
  p(0xffdf6e,0,.023,.027,.48,.015,.013,true);
  p(0xe8bb87,.266,0,0,.06,.048,.047);
  p(0x192435,.31,0,0,.035,.023,.022);
  p(0xc5cedb,-.27,0,0,.065,.07,.07);
  p(0xff5b75,-.331,0,0,.064,.063,.062,true);
  const pencil=stick.finish();
  group.add(pencil);
  function shadePencil(){
    const {x,y,z}=pencil.position;
    pencilShadow.visible=z<.933||y<floorY+.18;
    pencilShadow.position.set(x,z<.933?.812:floorY+.002,z+.01);
    pencilShadow.rotation.z=pencil.rotation.y;
  }
  // Roll over the front edge, fall under gravity, then rebound twice.
  function roll(t){
    const landed=floorY+.038,drop=.849-landed;
    let air=Math.max(0,t-.28),v=Math.sqrt(2*9.81*drop),y=drop;
    if(air<v/9.81)y-=4.905*air*air;
    else{
      air-=v/9.81;y=0;
      for(const bounce of [.32,.11]){
        const speed=v*bounce;
        if(air<2*speed/9.81){y=air*(speed-4.905*air);break}
        air-=2*speed/9.81;
      }
    }
    pencil.position.set(-1.012-.08*t,landed+y,.614+1.32*t-.36*t*t);
    pencil.rotation.set(21*t,-.1+.41*t,0);
    shadePencil();
  }
  roll(0);
  // Open slatted basket. Its pivot follows the outer edge of the bottom rim.
  const basket=kits.kit(),b=basket.box;
  for(let j=0;j<16;j++){
    const angle=j*Math.PI/8,x=Math.sin(angle),z=Math.cos(angle);
    b(0x46748a,x*.314,.405,z*.314-.33,.094,.774,.034,false,angle);
    for(const y of [.043,.66,.792])
      b(y===.66?0x4de2ba:0x9dbdcc,x*.325,y,z*.325-.33,.14,.061,.042,y===.66,angle);
  }
  b(0x132a39,0,.035,-.33,.48,.06,.48);
  for(let j=0;j<5;j++)b(j%2?0xd2e0e4:0x84b5c7,.13*Math.sin(j*3),.16+j*.095,-.33+.09*Math.cos(j),.21,.2,.18,false,j,.4*j);
  const bin=basket.finish();group.add(bin);
  bin.position.set(-1.88,floorY+.01,.53);
  function tip(t){
    const fall=Math.min(1,t/.54),impact=Math.max(0,t-.54);
    bin.rotation.x=fall*fall*Math.PI/2-.22*Math.abs(Math.sin(impact*17))*Math.exp(-8*impact);
    binShadow.position.set(-1.88,floorY+.002,.2+.72*fall*fall);
  }
  tip(0);
  const bounds=(x,y,z,w,h,d)=>new T.Box3().setFromCenterAndSize(new T.Vector3(x,y,z),new T.Vector3(w,h,d));
  const hit=new T.Vector3();
  let dropped=false,tipped=false;
  return {
    group,
    get dropped(){return dropped},get tipped(){return tipped},
    hit(ray){
      const local=ray.clone().applyMatrix4(desk.matrixWorld.clone().invert());
      if(local.intersectBox(bounds(...pencil.position.toArray(),.76,.15,.27),hit))return ['pencil'];
      if(local.intersectBox(bounds(0,.94,.65,1.32,.14,.43),hit))return ['keys',Math.round((hit.x+.53)/.096)];
      if(local.intersectBox(bounds(-1.88,.43,tipped?.93:.2,.78,.87,.86),hit))return ['bin'];
    },
    animate(action,col=0){
      if(action==='keys')return t=>type(t*1.1,col);
      if(action==='bin'){
        tipped=!tipped;
        return t=>tip(tipped?t:(1-t*t*(3-2*t))*.54);
      }
      dropped=!dropped;
      if(dropped)return t=>roll(t*1.1);
      const from=pencil.position.clone();
      roll(0);
      const to=pencil.position.clone();
      return t=>{
        pencil.position.lerpVectors(from,to,t*t*(3-2*t));
        pencil.position.y+=.63*Math.sin(t*Math.PI);
        pencil.rotation.x=(1-t)*Math.PI*2;
        shadePencil();
      };
    }
  };
}

// Use a separate clock so playing with desk objects never advances a packet.
function deskControls(T,canvas,draw){
  const bar=$('deskToys'),keys=$('typeKeys'),pencil=$('rollPencil'),bin=$('tipBin');
  let current,frame,active,start;
  function finish(){
    if(active)active(1);
    active=null;cancelAnimationFrame(frame);
  }
  function tick(now){
    const t=Math.min(1,Math.max(0,(now-start)/1000));
    active(t);
    if(t<1)frame=requestAnimationFrame(tick);
    else active=null;
    draw();
  }
  function labels(){
    pencil.textContent=current.dropped?'Pick up pencil':'Roll pencil';
    bin.textContent=current.tipped?'Stand bin up':'Tip bin';
  }
  function play(action,col){
    if(!current)return;
    finish();active=current.animate(action,col);labels();
    start=performance.now();
    tick(start+(matchMedia('(prefers-reduced-motion: reduce)').matches?1000:0));
  }
  keys.onclick=()=>play('keys');pencil.onclick=()=>play('pencil');bin.onclick=()=>play('bin');
  function show(next){
    if(next===current)return;
    finish();current=next;
    bar.hidden=!current;
    if(current)labels();
  }
  return {
    hide(){show(null)},
    aim(camera,models){
      const {position:pos,rotation}=camera;
      let best=3.35,next=null;
      for(const {body} of models.values()){
        const desk=body.userData.desk;
        if(!desk?.visible||!desk.userData.toys)continue;
        const dx=pos.x-body.position.x,dz=pos.z-body.position.z;
        const distance=Math.hypot(dx,dz);
        if(distance>=best||Math.abs(pos.y-body.position.y-1.86)>.1)continue;
        if(dx*Math.sin(rotation.y)+dz*Math.cos(rotation.y)<.59*distance)continue;
        next=desk.userData.toys;best=distance;
      }
      show(next);
    },
    tap(e,camera){
      if(!current)return;
      const ray=new T.Raycaster(),r=canvas.getBoundingClientRect();
      ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);
      const hit=current.hit(ray.ray);
      if(hit)play(...hit);
    }
  };
}
