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
    target(action,col,t){
      if(action==='pencil')return pencil.getWorldPosition(hit);
      if(action==='bin')return bin.localToWorld(hit.set(0,.77,-.26));
      return group.localToWorld(hit.set(-.53+Math.min(11,col+t*5)*.096,.96,.65));
    },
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
      const to=new T.Vector3(-1.012,.849,.614);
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
  const ram=$('holdRam'),driver=$('holdDriver'),turn=$('turnTool'),back=$('returnTool'),note=$('toolNote');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let current,bench,frame,active,gesture,held;
  function finish(){
    cancelAnimationFrame(frame);
    if(active)active(1);
    active=null;gesture=null;
  }
  function run(ms,update){
    const start=performance.now();
    active=update;
    function tick(now){
      const t=reduced.matches?1:T.MathUtils.clamp((now-start)/ms,0,1);
      update(t);
      if(t<1)frame=requestAnimationFrame(tick);
      else active=null;
      draw();
    }
    tick(start);
  }
  function labels(){
    bar.hidden=!current&&!bench;
    for(const b of [keys,pencil,bin])b.hidden=!current;
    ram.hidden=driver.hidden=!bench||!!held;
    turn.hidden=back.hidden=note.hidden=!held;
    if(current){
      pencil.textContent=current.dropped?'Pick up pencil':'Roll pencil';
      bin.textContent=current.tipped?'Stand bin up':'Tip bin';
    }
    if(held){
      turn.textContent=held.action==='ram'?'Flip RAM':'Turn screwdriver';
      note.textContent=held.action==='ram'?
        'RAM is temporary working memory. Match the notch in the gold edge to the ridge in the DIMM slot.':
        'A Phillips screwdriver fits cross-shaped screws. The small retaining screw holds an M.2 drive in place.';
    }else note.textContent='';
  }
  function play(action,col=4){
    if(!current)return;
    finish();
    col=T.MathUtils.clamp(col,0,11);
    const animate=current.animate(action,col);
    labels();
    const contact={action};
    const dropping=action==='pencil'&&current.dropped;
    run(1530,t=>{
      const phase=T.MathUtils.clamp((t-.21)/.64,0,1);
      animate(phase);
      const end=dropping?.3:.85;
      contact.phase=phase;
      contact.reach=T.MathUtils.smoothstep(t,0,.21)*(1-T.MathUtils.smoothstep(t,end,end+.15));
      contact.target=current.target(action,col,phase);
      gesture=contact.reach>0?contact:null;
    });
  }
  function release(){
    if(held)held.mount.visible=true;
    held=null;
  }
  function take(action){
    if(!bench||held)return;
    finish();
    held={action,mount:bench[action],reach:0,lift:0,angle:0,startRotation:new T.Quaternion()};
    labels();
    run(780,t=>{
      held.reach=T.MathUtils.smoothstep(t,0,.46);
      held.lift=T.MathUtils.smoothstep(t,.46,1);
      held.mount.visible=t<.46;
    });
  }
  turn.onclick=()=>{
    if(!held||held.returning)return;
    finish();
    const from=held.angle;
    run(640,t=>{held.angle=from+Math.PI*T.MathUtils.smoothstep(t,0,1)});
    if(held.action==='ram')note.textContent='The gold contacts carry signals to the motherboard. Hold RAM by its edges to keep the contacts clean.';
  };
  back.onclick=()=>{
    if(!held||held.returning)return;
    finish();
    const from=held.angle%(Math.PI*2);
    held.returning=true;
    run(730,t=>{
      held.lift=1-T.MathUtils.smoothstep(t,0,.56);
      held.angle=from*held.lift;
      held.mount.visible=t>=.56;
      held.reach=1-T.MathUtils.smoothstep(t,.56,1);
      if(t===1){release();labels()}
    });
  };
  ram.onclick=()=>take('ram');driver.onclick=()=>take('driver');
  keys.onclick=()=>play('keys');pencil.onclick=()=>play('pencil');bin.onclick=()=>play('bin');
  function show(next,tools){
    if(next===current&&tools===bench)return;
    finish();release();current=next;bench=tools;labels();
  }
  const point=new T.Vector3(),inverse=new T.Quaternion();
  return {
    hide(){show(null,null)},
    pose(camera){
      if(held){
        const mount=held.mount;
        mount.getWorldPosition(point).applyMatrix4(camera.matrixWorldInverse);
        held.startScale=T.MathUtils.clamp(camera.projectionMatrix.elements[5]/Math.max(.1,-point.z),.12,.9);
        held.target=point.applyMatrix4(camera.projectionMatrix);
        mount.getWorldQuaternion(held.startRotation).premultiply(inverse.copy(camera.quaternion).invert());
      }else if(gesture){
        gesture.screen=point.copy(gesture.target).project(camera);
        gesture.side??=point.x<0?-1:1;
      }
      return held||gesture;
    },
    aim(camera,models,tools){
      const {position:pos,rotation}=camera;
      if(tools&&District.at(pos.x,pos.z)?.id==='workshop'&&Math.cos(rotation.y)>.35){
        show(null,tools);return;
      }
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
      show(next,null);
    },
    tap(e,camera){
      if(!current&&!bench)return;
      const ray=new T.Raycaster(),r=canvas.getBoundingClientRect();
      ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);
      if(bench){
        if(held)return;
        for(const [action,mount] of Object.entries(bench)){
          if(ray.intersectObject(mount,true).length)return take(action);
        }
        return;
      }
      const hit=current.hit(ray.ray);
      if(hit)play(...hit);
    }
  };
}
