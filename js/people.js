// Stylized figures are batched by geometry, with moving limbs in their own frame.
function makePeople(T,block){
  const round=new T.IcosahedronGeometry(1,1),tube=new T.CylinderGeometry(.85,1,1,14);
  const smooth=new T.SphereGeometry(1,22,15);
  const fabric=new T.MeshStandardMaterial({metalness:0,roughness:.84});
  const v=(...xyz)=>new T.Vector3(...xyz),up=v(0,1,0);
  const ink=0x142438,shoes=0x152033,white=0xf2f3e8,teal=0x33bcaa;
  const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)');
  function batch(){
    const lists=new Map(),joints={};
    let bone;
    function joint(key,y,z){
      bone=key?joints[key]={y,z,parts:[],matrix:new T.Matrix4()}:null;
    }
    function part(shape,c,at,scale,rotation=new T.Quaternion()){
      if(!lists.has(shape))lists.set(shape,[]);
      lists.get(shape).push([c,new T.Matrix4().compose(at,rotation,scale),bone]);
    }
    const ball=(c,x,y,z,w,h,d)=>part(round,c,v(x,y,z),v(w,h,d));
    const soft=(c,x,y,z,w,h,d)=>part(smooth,c,v(x,y,z),v(w,h,d));
    const box=(c,x,y,z,w,h,d)=>part(block,c,v(x,y,z),v(w,h,d));
    function limb(c,a,b,r){
      const from=v(...a),to=v(...b),delta=to.clone().sub(from);
      part(tube,c,from.lerp(to,.5),v(r,delta.length(),r),new T.Quaternion().setFromUnitVectors(up,delta.normalize()));
    }
    function finish(){
      const group=new T.Group();
      group.userData.joints=joints;
      for(const [geometry,parts] of lists){
        const mesh=new T.InstancedMesh(geometry,fabric,parts.length);
        parts.forEach(([color,matrix,bone],i)=>{
          mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(color));
          if(bone)bone.parts.push({mesh,i,matrix});
          if(color===0x1d435c)mesh.userData.sleeve=i;
        });
        group.add(mesh);
      }
      return group;
    }
    return {box,ball,soft,limb,finish,joint};
  }
  // Transform just the moving instances. A wrist or knee inherits its parent's pose.
  const scratch=new T.Matrix4();
  function bend({y,z,matrix,parts},angle,parent){
    const c=Math.cos(angle),s=Math.sin(angle);
    matrix.makeRotationX(angle).setPosition(0,y*(1-c)+z*s,z*(1-c)-y*s);
    if(parent)matrix.premultiply(parent.matrix);
    for(const part of parts){
      part.mesh.setMatrixAt(part.i,scratch.multiplyMatrices(matrix,part.matrix));
      part.mesh.instanceMatrix.needsUpdate=true;
    }
  }
  const parts=makeCharacterParts(T,batch);
  function person(index,detail){
    const kit=batch();
    const {box,soft,limb}=kit,ball=detail?soft:kit.ball;
    const prof=index===22,standing=index>=22&&index<30&&index!==26,roaming=index>=27&&index<30;
    const garrett=index===32;
    const skin=garrett?0xefbb97:[0x99532f,0xe39c64,0x874a2c,0xe0a273,0xeab181,0xb87249][index%6];
    const hair=garrett?0x12121b:prof?0xd0d1ce:[0x261c21,0x6a3924,0x191721,0x562e23,0x281921][index%5];
    const cloth=garrett?0x5141a2:index===30?0xc2406c:index===31?0x2775a4:prof?0x185767:index===24?0xe78828:[0x127683,0xb25429,0x65558a,0x426a9e,0xa64262,0x28705c,0x355379][index%7];
    const waist=standing?1.01:.7,shoulder=waist+.56,head=waist+.89;
    if(!detail){
      // Only the silhouette is needed across the room.
      ball(cloth,0,waist+.3,0,.41,.49,.26);
      ball(skin,0,head-.043,.02,.171,.218,.174);
      box(white,0,shoulder-.17,.242,.092,.31,.018);
      for(const s of [-1,1])box(ink,s*.084,head,.216,.044,.045,.018);
      ball(hair,0,head+.068,-.046,.178,.165,.181);
      for(const s of [-1,1]){
        if(roaming)kit.joint('leg'+s,waist,0);
        box(ink,s*.145,waist/2,standing?0:.29,.24,waist,.23);
        if(roaming)kit.joint('arm'+s,shoulder,0);
        box(cloth,s*.31,shoulder-.17,.12,.17,.48,.22);
      }
      return kit.finish();
    }
    for(const side of [-1,1]){
      const x=side*.147;
      const knee=[x,.55,standing?.03:.44];
      if(roaming)kit.joint('leg'+side,waist,0);
      limb(ink,[x,waist,.01],knee,.152);
      if(roaming)kit.joint('knee'+side,knee[1],knee[2]);
      limb(ink,knee,[x,.13,knee[2]+.04],.117);
      ball(shoes,x,.108,knee[2]+.13,.126,.104,.21);
      box(0x455365,x,.052,knee[2]+.12,.21,.046,.326);
      if(roaming)kit.joint('arm'+side,shoulder,0);
      const upper=[side*.25,shoulder-.064,0];
      ball(cloth,...upper,.119,.105,.128);
      if(prof&&side===-1){
        limb(cloth,upper,[-.56,1.46,.17],.105);
        soft(cloth,-.56,1.46,.17,.093,.095,.094);
        kit.joint('point',1.46,.17);
        limb(cloth,[-.56,1.46,.17],[-.86,1.76,.16],.093);
        soft(skin,-.89,1.8,.16,.071,.077,.062);
        for(let j=0;j<4;j++)soft(skin,-.923+j*.019,1.764+j*.019,.183,.022,.024,.044);
        soft(skin,-.86,1.842,.182,.027,.031,.04);
        limb(ink,[-.89,1.8,.16],[-1.42,2.37,-.21],.028);
        ball(0xffbf44,-1.42,2.37,-.21,.041,.041,.041);
      }else if(side===1&&(index===25||index===28)){
        limb(cloth,upper,[.32,1.21,.17],.106);
        soft(cloth,.32,1.21,.17,.094,.094,.096);
        kit.joint('cup',1.21,.17);
        limb(cloth,[.32,1.21,.17],[.147,1.43,.53],.088);
        ball(skin,.147,1.43,.53,.06,.072,.078);
        for(let j=0;j<4;j++)soft(skin,.127,1.39+j*.029,.602,.05,.016,.024);
        limb(white,[.057,1.57,.53],[.057,1.35,.53],.093);
        limb(teal,[.057,1.50,.53],[.057,1.4,.53],.097);
        limb(ink,[.057,1.58,.53],[.057,1.56,.53],.101);
      }else{
        const elbow=[side*.344,shoulder-.30,.16],hand=[side*.216,standing?1.12:1.018,standing?.28:.75];
        if(roaming){elbow[2]=-.045;hand[0]=side*.345;hand[1]=.96;hand[2]=.072}
        limb(cloth,upper,elbow,.105);
        ball(cloth,...elbow,.112,.108,.11);
        if(!standing)kit.joint('type'+side,elbow[1],elbow[2]);
        limb(cloth,elbow,hand,.091);
        ball(skin,...hand,.076,.052,.076);
        if(standing)for(let j=0;j<4;j++){
          soft(skin,hand[0]+side*.017,hand[1]-.054,hand[2]+(j-1.5)*.028,.039,.043,.016);
        }
        if(!standing)for(let j=0;j<4;j++)ball(skin,hand[0]+.035*(j-1.5),hand[1]-.02,hand[2]+.088,.018,.024,.068);
        else if(!roaming)limb(ink,[side*.265,1.15,.245],[side*.23,1.12,.265],.097);
      }
      kit.joint();
    }
    if(index===27){
      limb(0x793923,[-.205,1.59,.17],[.278,1.03,.19],.03);
      box(0xb86939,.224,1.01,.191,.295,.271,.115);
      box(0xffcf79,.224,1.04,.255,.058,.053,.015);
    }
    if(index===28){
      box(0x244157,0,1.38,-.24,.476,.563,.21);
      box(0x47c1cd,0,1.24,-.36,.376,.17,.04);
    }
    if(index===29){
      kit.joint('folder',shoulder,0);
      box(0x183140,-.348,.822,.069,.065,.287,.33);
      box(white,-.386,.822,.069,.015,.242,.28);
      box(teal,-.402,.94,.07,.018,.044,.13);
      kit.joint();
    }
    if(index===23||index===24){
      // The guide carries a map tablet. The technician has a handheld fiber meter.
      const meter=index===24;
      box(meter?0xf5b72d:ink,0,1.094,.325,.39,.276,.074);
      box(ink,0,1.11,.366,.342,.205,.013);
      if(meter){
        for(let i=0;i<8;i++)box(i<6?teal:0x64778b,-.134+i*.038,1.128,.376,.026,.057+i*.01,.01);
        for(let i=0;i<3;i++)box(i===2?teal:ink,-.072+i*.072,.984,.364,.04,.023,.014);
      }else{
        for(const s of [-1,1])box(teal,.07*s,1.11,.378,.008,.166,.01);
        box(teal,0,1.1,.38,.29,.009,.01);
        box(0xffbb55,-.07,1.1,.386,.04,.04,.01);
      }
    }

    // Fitted shirt hem and trousers below the lanyard.
    soft(ink,0,waist+.018,0,.268,.104,.183);
    box(0x382c26,0,waist+.06,.146,.432,.045,.062);
    box(0xa6a095,0,waist+.06,.182,.076,.044,.014);

    const trim=prof?0xefb443:index===24?0xf1ee8a:0x61dbcb;
    const uniform=prof||index===24||index<6||index>=29;
    if(uniform)box(white,0,shoulder-.17,.192,.107,.37,.022);
    for(const s of [-1,1]){
      limb(uniform?white:trim,[s*.106,shoulder+.037,.109],[s*.024,shoulder-.065,.202],uniform?.028:.012);
      limb(ink,[s*.152,shoulder+.026,.094],[0,shoulder-.28,.224],.012);
      if(index>=23&&index!==26)box(trim,s*.204,shoulder-.256,.163,.05,.494,.018);
    }
    if(uniform)box(prof?trim:ink,0,shoulder-.182,.21,.046,.26,.014);
    box(ink,0,shoulder-.345,.228,.168,.114,.016);
    box(white,0,shoulder-.345,.239,.155,.102,.011);
    box(trim,0,shoulder-.305,.247,.154,.021,.01);
    box(cloth,-.043,shoulder-.352,.247,.044,.054,.01);
    for(let j=0;j<3;j++)box(ink,.024,shoulder-.331-.02*j,.253,.06,.006,.01);
    limb(skin,[0,shoulder,0],[0,head-.09,0],.084);
    const body=kit.finish();
    const shirt=parts.surface(body,[[.04,.24,.159],[.1,.246,.18],[.19,.235,.173],
      [.38,.257,.197],[.48,.289,.174],[.553,.217,.144],[.615,.088,.09]],cloth,null,22);
    shirt.position.y=waist;
    const pivot=parts.joint(body,'Head',0,head-.043,.02);
    const expression=parts.makeFace(pivot,index,skin,hair);
    body.userData.pivot=pivot;
    body.userData.expression=expression;
    return body;
  }
  // Academy, Operations, Byte Café and the east side of the square. Each route
  // returns home before the day wraps. Stagger departures to share narrow doors.
  const rounds=[
    {id:27,offset:15,lane:.65,visits:'OAOCAOACO'},
    {id:28,offset:-10,lane:-.65,visits:'CAOACAPAC'},
    {id:29,offset:-35,lane:0,visits:'OPAOAPOAO'}
  ];
  function itinerary({lane,visits},project){
    const z=-10+lane+(lane>0?.31:0);
    const stops={
      A:v(2+(lane||.78),.067,lane===0?-18.55:-16.72),
      O:v(-10+(lane||.78),.067,lane===0?-18.55:-16.96),
      C:v(-18.36,.067,-10+lane*1.45),
      P:v(4.4+lane,.067,-8.11)
    };
    const facing={A:Math.PI,O:Math.PI,C:-Math.PI/2,P:-1.95};
    function side(code){
      const at=stops[code];
      if(code==='C')return [at,v(-15,.067,-10+lane),v(-13.7,.067,z)];
      if(!lane&&code!=='P')return [at,v(at.x-.78,.067,-17.44),v(at.x-.78,.067,z-1.14),v(at.x-.78,.067,z)];
      const sign=code==='P'?1:-1;
      return [at,v(at.x,.067,z+sign*1.14),v(at.x,.067,z)];
    }
    const legs=[];
    for(let i=0;i<visits.length-1;i++){
      const from=visits[i],to=visits[i+1];
      const points=side(from).concat(side(to).reverse());
      const path=new T.CatmullRomCurve3(points,false,'catmullrom',.16);
      // A sandbox device may occupy the aisle. Skip this route on custom
      // layouts instead of sending a pedestrian through the device.
      const length=path.getLength();
      const samples=Math.ceil(length*4);
      for(let j=0;j<=samples;j++){
        const point=path.getPointAt(j/samples);
        if(project.nodes.some(n=>Math.abs(n.x-point.x)<(n.type==='Computer'?1.05:.8)&&
          Math.abs(n.z-point.z)<(n.type==='Computer'?.85:.65)))return null;
      }
      legs.push({path,length,duration:length/1.14+.6,yaw:facing[from],endYaw:facing[to]});
    }
    return legs;
  }
  const heading=v();
  function turn(from,to,t){
    return from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*t;
  }
  function travel(actor,seconds,moving){
    const info=actor.userData;
    const clock=moving?((seconds+info.offset)%600+600)%600:0;
    const leg=info.legs[Math.floor(clock/75)],t=clock%75;
    // Smooth acceleration and deceleration cover .6 seconds at each end.
    const speed=Math.min(1,t/.6,Math.max(0,(leg.duration-t)/.6));
    const distance=t<.6?t*t/1.2:t>leg.duration-.6?leg.duration-.6-.3*speed*speed:t-.3;
    const u=distance/(leg.duration-.6);
    leg.path.getPointAt(u,actor.position);
    info.speed=speed;
    info.stride=u*leg.length*1.6*Math.PI/.77;
    if(speed===0){actor.rotation.y=t===0?leg.yaw:leg.endYaw;return}
    leg.path.getTangentAt(u,heading);
    const facing=Math.atan2(heading.x,heading.z);
    actor.rotation.y=speed===1?facing:turn(t<.6?leg.yaw:leg.endYaw,facing,speed);
  }
  function pose(figure,info,seconds){
    if(figure.userData.animate)return;
    const {joints,pivot}=figure.userData,id=info.profile.id;
    const phase=seconds*1.7+id*2.1;
    if(info.legs){
      const swing=info.speed*Math.sin(info.stride);
      figure.position.y=-.04*info.speed*Math.cos(info.stride)**2;
      for(const side of [-1,1]){
        const leg=joints['leg'+side],arm=joints['arm'+side];
        bend(leg,-.36*side*swing-.07*info.speed);
        if(joints['knee'+side]){
          const lift=Math.max(0,side*Math.cos(info.stride));
          bend(joints['knee'+side],info.speed*(.08+.54*lift),leg);
        }
        bend(arm,(joints.cup&&side===1?.04:.33)*side*swing);
      }
      if(joints.folder)bend(joints.folder,0,joints['arm-1']);
    }
    if(!pivot)return;
    const typing=Math.max(0,Math.sin(phase*.58));
    if(joints.type1)for(const side of [-1,1]){
      bend(joints['type'+side],.04*typing*Math.sin(phase*8+side*1.57));
    }
    if(joints.point)bend(joints.point,.32*Math.sin(phase*.72));
    const sip=joints.cup?Math.max(0,(Math.cos(phase*.39)-.64)/.36)*(1-(info.speed||0)):0;
    if(joints.cup)bend(joints.cup,-.69*sip);
    pivot.rotation.x+=.056*typing-.11*sip;
  }
  let actors=[];
  let workstation,garrettModel;
  function populate(interior,project,shift){
    actors=[];
    const campus=project.environment==='Campus';
    if(!campus&&project.environment!=='Office')return;
    const span=Campus.scale(project.environment);
    function seat(id,x,y,z,angle=Math.PI){
      const actor=new T.Group(),figure=person(id,false);
      actor.rotation.y=angle;
      actor.scale.set(1/span,1,1/span);
      actor.position.set(x,y,z);
      actor.userData={profile:CampusTalk.profile(id),figure,zone:campus?Campus.zone({x,z,floor:1+Math.round(y/Campus.height)}):1};
      actor.name=actor.userData.profile.name;
      actor.add(figure);interior.add(actor);actors.push(actor);
      if(id===22){
        const base=batch();
        base.ball(0x112735,x,y+.003,z,.33,.009,.22);
        interior.add(base.finish());
      }
      return actor;
    }
    if(campus){
      for(const floor of [0,Campus.height]){
        [-9.38,-7.56,-5.7].forEach((x,i)=>{
          if(!shift||i===1)seat(i+(floor?3:0),x,floor,-1.93);
        });
      }
      seat(30,-5.03,2*Campus.height+.03,-3.36,0);
      seat(31,-9.88,3*Campus.height+.03,-3.36,0);
      const garrett=seat(32,-10.02,2*Campus.height+.04,.45,-Math.PI/2);
      if(typeof garrettDesk==='function'){
        workstation??=garrettDesk(T,batch);
        const {group,paint}=workstation;
        group.position.copy(garrett.position);group.rotation.copy(garrett.rotation);group.scale.copy(garrett.scale);
        interior.add(group);garrett.userData.screen=paint;
      }
      let id=6;
      for(const [index,{x,half}] of Campus.halls.entries()){
        const width=half-1.27,columns=index?3:5;
        for(const side of [-1,1])for(let row=0;row<2;row++){
          const mid=x+side*(1.27+width/2);
          for(let col=1-row;col<columns;col+=2){
            const dx=mid+((col+.5)/columns-.5)*(width-.15);
            seat(id++,dx,.027,-18.4-row*1.9);
          }
        }
      }
      seat(22,3.28,.067,-22.29,-.5);
      seat(23,.53,.066,-7.96,.46);
      seat(25,-20.58,.07,-10.68,1.38);
      seat(26,-16.65,.07,-12.91,0);
      seat(24,13.74,.041,-5.8,.47);
      for(const route of rounds){
        const legs=itinerary(route,project);
        if(!legs)continue;
        const home=legs[0].path.points[0];
        const actor=seat(route.id,home.x,home.y,home.z,legs[0].yaw);
        Object.assign(actor.userData,{legs,offset:route.offset});
      }
    }else{
      const back=-Math.max(6,...project.nodes.map(n=>Math.abs(n.z)+2));
      for(const [id,x] of [-1.12,1.12].entries())seat(id,x,0,back+1.84);
    }
  }
  function detailed(actor){
    const info=actor.userData;
    if(!info.model){
      info.model=info.profile.id===32?(garrettModel??=makeGarrett(T,batch,parts)):person(info.profile.id,true);
      actor.add(info.model);
    }
    return info.model;
  }
  // The walkthrough uses plan units, the observer and picking rays use world units.
  function focus(walk,observer,project,quality,seconds=0){
    const position=walk.camera.position;
    const campus=project.environment==='Campus',scale=Campus.scale(project.environment);
    const moving=quality>0&&!reduced.matches;
    const zone=campus?Campus.zone({x:position.x,z:position.z,floor:1+Math.round((position.y-1.86)/Campus.height)}):1;
    let nearest=null,best=Infinity;
    for(const actor of actors){
      const info=actor.userData,id=info.profile.id;
      if(info.legs)travel(actor,seconds,moving);
      const {x,y,z}=actor.position;
      const distance=Math.hypot(x-position.x,z-position.z);
      const level=Math.abs(position.y-1.86-y)<.2;
      const same=level&&(info.legs?zone===Campus.zone(actor.position)&&(x< -15)===(position.x< -15):
        id>=30?zone===info.zone:id>=25?position.x< -15.3&&position.z> -13.4&&position.z< -7.2:id===23?position.z< -5&&position.z> -13.7:
        info.zone===zone&&(id!==24||position.x>12)&&(!campus||id>=6||position.x< -4));
      const projected=v(x*scale,y+1.45,z*scale).project(observer);
      const onscreen=projected.z<1&&projected.z> -1&&Math.abs(projected.x)<1.32&&Math.abs(projected.y)<1.6;
      actor.visible=distance<15&&level&&onscreen;
      info.selectable=actor.visible&&same&&distance<=(info.legs?3.3:id===22||id>=30?6.8:4.85);
      if(info.screen&&moving&&level&&distance<5)info.screen(seconds);
      if(!actor.visible)continue;
      const near=info.legs?distance<4.7:id>=22?distance<7.2:distance<[2.1,2.55,3.3,4.6][quality];
      // Turn toward approaching visitors in front, without twisting around backwards.
      if(near){
        const bearing=Math.atan2(position.x-x,position.z-z)-actor.rotation.y;
        const yaw=Math.atan2(Math.sin(bearing),Math.cos(bearing));
        const weight=T.MathUtils.smoothstep(Math.cos(yaw),-.65,.75);
        const rig=detailed(actor).userData;
        if(rig.animate){
          const attention=1-T.MathUtils.smoothstep(distance,2.6,4.2);
          rig.animate(moving?seconds:0,attention*weight*T.MathUtils.clamp(yaw,-1.22,1.22));
        }else{
          const look=T.MathUtils.clamp(yaw,-.85,.85)*weight;
          rig.expression(moving?seconds:0,look);
        }
      }
      info.figure.visible=!near;
      if(info.model)info.model.visible=near;
      const figure=near?info.model:info.figure;
      if(moving&&(near||info.legs))pose(figure,info,seconds);
      else if(figure.userData.animated)pose(figure,info,0);
      figure.userData.animated=moving;
      if(!info.selectable||Math.abs(projected.x)>.94||Math.abs(projected.y)>.88)continue;
      // Passing traffic should not steal the shortcut for a seated worker.
      const score=distance+Math.abs(projected.x)*3+Math.abs(projected.y)*.6+(info.legs?4.65:0);
      if(score<best){nearest=actor;best=score}
    }
    if(nearest){
      nearest.userData.figure.visible=false;
      detailed(nearest).visible=true;
    }
    return nearest;
  }
  function pick(ray){
    let best=Infinity,hit;
    for(const actor of actors){
      const {selectable,figure,model}=actor.userData;
      if(!selectable)continue;
      const intersection=ray.intersectObject(figure.visible?figure:model,true)[0];
      if(intersection&&intersection.distance<best){hit=actor;best=intersection.distance}
    }
    return hit;
  }
  // Borrow the main WebGL context before the world pass in the same frame.
  const studio=new T.Scene(),lens=new T.OrthographicCamera(-1.02,1.02,.51,-.51,.1,8);
  const key=new T.DirectionalLight(0xffedd7,2.1),rim=new T.DirectionalLight(0xa6eaff,2.5);
  key.position.set(-2,3,4);rim.position.set(3,2,-3);
  studio.add(key,rim,new T.HemisphereLight(0xfff9f3,0xb6d1df,1.78));
  function portrait(renderer,actor,canvas,speaking=false){
    const model=detailed(actor),size=renderer.getSize(new T.Vector2());
    const side=Math.floor(Math.min(size.x/2,size.y,512));
    const {pivot,animate,expression}=model.userData;
    const angle=pivot.rotation.y;
    lens.zoom=animate?1.5:1.36;lens.updateProjectionMatrix();
    lens.position.set(0,animate?1.492:pivot.position.y-.066,3);
    const update=animate||expression;
    update(reduced.matches?0:performance.now()/1000,-.19,speaking&&!reduced.matches);
    studio.add(model);model.rotation.y=.23;model.visible=true;
    try{
      renderer.setViewport(0,0,side*2,side);
      renderer.render(studio,lens);
      const pixels=Math.round(side*renderer.getPixelRatio()),src=renderer.domElement;
      const ctx=canvas.getContext('2d');
      ctx.clearRect(0,0,1024,512);
      ctx.drawImage(src,0,src.height-pixels,pixels*2,pixels,0,0,1024,512);
    }finally{
      renderer.setViewport(0,0,size.x,size.y);
      pivot.rotation.y=angle;model.rotation.y=0;actor.add(model);
    }
  }
  // A separate depth pass prevents nearby walls from clipping the sleeves.
  const overlay=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,10);
  camera.position.z=3;
  const light=new T.DirectionalLight(0xffedcf,2.35);light.position.set(-3,5,3);
  overlay.add(new T.HemisphereLight(0xc6eafa,0x869db1,1.94),light);
  // A tapered wrist and palm share one surface. Their elliptical sections
  // lean along the wrist axis, then flatten and widen toward the knuckles.
  function palmSurface(){
    const positions=[],indices=[],sides=24;
    const sections=[
      [.019,-.05,.027,.081,.073],[0,.006,.002,.072,.058],
      [-.017,.044,-.013,.082,.057],[-.033,.078,-.033,.096,.056],
      [-.041,.113,-.051,.094,.046],[-.044,.137,-.068,.082,.032],
      [-.046,.146,-.075,.068,.013],[-.046,.148,-.075,0,0]
    ];
    sections.forEach(([x,y,z,width,depth],i)=>{
      for(let j=0;j<sides;j++){
        const a=j*2*Math.PI/sides;
        positions.push(x+width*Math.cos(a),y-.012*Math.cos(a),z+depth*Math.sin(a));
        if(i){
          const k=i*sides+j,n=i*sides+(j+1)%sides;
          indices.push(k-sides,k,n,n,n-sides,k-sides);
        }
      }
    });
    const shape=new T.BufferGeometry();
    shape.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    shape.setIndex(indices);shape.computeVertexNormals();return shape;
  }
  const palm=palmSurface(),skinMaterial=new T.MeshStandardMaterial({color:0xbf815d,roughness:.83});
  const hands=[-1,1].map(side=>{
    const kit=batch(),{limb,soft,box}=kit,skin=0xbf815d;
    limb(0x1d435c,[.081,-.159,.09],[0,-.015,0],.119);
    for(let j=0;j<3;j++){
      const k=.115+j*.011;
      limb(0x32546a,[k*.514,-k,k*.55],[(k+.007)*.514,-k-.007,(k+.007)*.55],.127);
    }
    limb(0x37677a,[.047,-.1,.055],[.024,-.053,.024],.116);
    limb(0x46dfbd,[.029,-.058,.023],[.019,-.038,.02],.114);
    limb(ink,[.019,-.039,.016],[-.004,.012,0],.106);
    if(side===-1){
      box(ink,.012,-.018,.105,.129,.107,.041);
      box(0x318582,.012,-.018,.129,.102,.078,.01);
      for(let j=0;j<3;j++)box(0x95ffe2,-.016+j*.027,-.023,.138,.014,.024+j*.012,.008);
    }
    // Sweep skin across each knuckle instead of stacking balls and rods.
    const fingers=[];
    function digit(points,r){
      const base=v(...points[0]);
      const curve=new T.CatmullRomCurve3(points.map(p=>v(...p).sub(base)));
      const shape=new T.TubeGeometry(curve,14,r,12,false);
      const pos=shape.attributes.position;
      for(let j=0;j<=14;j++){
        const centre=curve.getPointAt(j/14);
        const width=(1-.22*j/14)*(j===14?.005:j===13?.72:1);
        for(let k=0;k<=12;k++){
          const i=j*13+k;
          const p=v().fromBufferAttribute(pos,i).sub(centre).multiplyScalar(width).add(centre);
          pos.setXYZ(i,p.x,p.y,p.z);
        }
      }
      shape.computeVertexNormals();
      const mesh=new T.Mesh(shape,skinMaterial);
      mesh.position.copy(base);fingers.push(mesh);
    }
    for(let i=0;i<4;i++){
      const x=-.106+i*.044,h=[.187,.201,.184,.162][i],r=.022-i*.001;
      digit([[x,.104,-.049],[x-.006,h,-.084],[x-.009,h+.016,-.134],
        [x-.011,h-.007,-.167],[x-.011,h-.019,-.175]],r);
    }
    soft(skin,-.088,.072,-.041,.052,.05,.042);
    digit([[-.078,.049,-.035],[-.117,.073,-.045],[-.153,.098,-.081],[-.156,.115,-.128],[-.151,.12,-.145]],.031);
    const arm=kit.finish();
    arm.add(new T.Mesh(palm,skinMaterial),...fingers);
    arm.userData.fingers=fingers;
    overlay.add(arm);
    return arm;
  });
  // The orthographic overlay uses the projected contact point from the world.
  // Anchor the forearm below the viewport so the wrist never floats free.
  const cloth=new T.MeshStandardMaterial({color:0x1d435c,roughness:.88});
  const sleeve=new T.LatheGeometry([
    [.159,-.5],[.166,-.35],[.154,-.08],[.145,.15],[.135,.29],
    [.14,.32],[.129,.36],[.135,.39],[.124,.42],[.111,.5]
  ].map(([r,y])=>new T.Vector2(r,y)),24);
  const sleeves=hands.map(()=>{
    const mesh=new T.Mesh(sleeve,cloth);overlay.add(mesh);return mesh;
  });
  const wrist=v(),elbow=v(),axis=v(),target=v(),partSocket=new T.Group();
  overlay.add(partSocket);
  function paint(renderer,walk,aspect,pose,showHands=true){
    camera.left=-aspect;camera.right=aspect;camera.updateProjectionMatrix();
    const stride=reduced.matches?0:walk.stride,scale=Math.min(1,aspect*1.23);
    const held=pose?.mount,ram=pose?.action==='ram';
    const point=held?pose.target:pose?.screen;
    const lift=pose?.lift||0;
    const sideUsed=held?1:pose?.side;
    if(point){
      target.set(T.MathUtils.clamp(point.x,-.88,.88)*aspect,T.MathUtils.clamp(point.y,-.61,.58),0);
      if(held)target.lerp(wrist.set(ram?0:.19*scale,-.21,0),lift);
    }
    hands.forEach((arm,i)=>{
      const side=2*i-1,swing=side*Math.sin(stride);
      const reach=sideUsed===side&&pose?pose.reach:0;
      const grip=held&&reach?lift:0;
      const size=scale*(1-reach*.24+grip*.4);
      const restX=Math.min(.96,aspect*(aspect<1?.49:.64))-.053*swing*scale;
      arm.visible=sleeves[i].visible=showHands;
      arm.scale.set(side*size,size,size);
      arm.position.set(side*restX,(aspect<1?-.73:-.81)+.092*swing,-.08*swing);
      if(reach){
        const dx=held?(ram?.116+.324*lift:.06):.124;
        wrist.set(target.x+side*dx*size,target.y-(ram?.106-.117*lift:held?.106:.171)*size,0);
        arm.position.lerp(wrist,reach);
      }
      arm.rotation.set((.27+swing*.21)*(1-reach)-.24*reach+.36*grip,
        side*(.15+.12*reach+.10*grip),side*((.16+.19*swing)*(1-reach)+.13*reach+.2*grip));
      arm.userData.fingers.forEach((finger,j)=>{
        const tap=pose?.action==='keys'?.22*Math.sin(pose.phase*34+j*2):0;
        finger.rotation.x=reach*(j===4?-.34*grip:tap-.61*grip-(j===0?0:.18));
        finger.rotation.y=j===4?-.52*grip:0;
      });
      wrist.set(side*.071,-.14,.076).applyQuaternion(arm.quaternion).multiplyScalar(size);
      wrist.add(arm.position);
      elbow.set(side*(restX+.22*scale),-1.24,.31);
      const forearm=sleeves[i];
      forearm.position.lerpVectors(elbow,wrist,.5);
      axis.subVectors(wrist,elbow);
      forearm.scale.set(size,axis.length(),size);
      forearm.quaternion.setFromUnitVectors(up,axis.normalize());
    });
    const part=held&&!held.visible?held.children[0]:null;
    if(part){
      const s=T.MathUtils.lerp(pose.startScale,scale*1.04,lift);
      partSocket.scale.setScalar(s);
      partSocket.position.copy(target);
      partSocket.position.z=-.115*s;
      partSocket.rotation.set(ram?-.27:0,(ram?-.12:0)+pose.angle,ram?.08:.53,'ZXY');
      partSocket.quaternion.slerp(pose.startRotation,1-lift);
      partSocket.add(part);
    }
    const auto=renderer.autoClear;
    try{
      renderer.autoClear=false;renderer.clearDepth();renderer.render(overlay,camera);
    }finally{
      renderer.autoClear=auto;
      if(part)held.add(part);
    }
  }
  function outfit(hexColor=0x1d435c){
    const color=new T.Color(hexColor);cloth.color.copy(color);
    for(const hand of hands)for(const mesh of hand.children){
      if(mesh.userData.sleeve===undefined)continue;
      mesh.setColorAt(mesh.userData.sleeve,color);
      mesh.instanceColor.needsUpdate=true;
    }
  }
  return {populate,paint,focus,pick,portrait,outfit};
}
