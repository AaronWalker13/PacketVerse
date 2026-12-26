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
  function person(index,detail){
    const kit=batch();
    let {box,ball,soft,limb}=kit;
    const prof=index===22,standing=index>=22&&index<30&&index!==26,roaming=index>=27&&index<30;
    const skin=[0x99532f,0xe39c64,0x874a2c,0xe0a273,0xeab181,0xb87249][index%6];
    const hair=prof?0xd0d1ce:[0x261c21,0x6a3924,0x191721,0x562e23,0x281921][index%5];
    const cloth=index===30?0xc2406c:index===31?0x2775a4:prof?0x185767:index===24?0xe78828:[0x127683,0xb25429,0x65558a,0x426a9e,0xa64262,0x28705c,0x355379][index%7];
    const waist=standing?1.01:.7,shoulder=waist+.56,head=waist+.89;
    if(!detail){
      // Only the silhouette is needed across the room.
      ball(cloth,0,waist+.3,0,.41,.49,.26);
      ball(skin,0,head,.02,.235,.27,.23);
      box(white,0,shoulder-.17,.242,.092,.31,.018);
      for(const s of [-1,1])box(ink,s*.084,head,.216,.044,.045,.018);
      ball(hair,0,head+.125,-.046,.251,.22,.25);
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
      ball(cloth,side*.272,shoulder,0,.133,.144,.142);
      if(prof&&side===-1){
        limb(cloth,[-.27,shoulder,0],[-.56,1.46,.17],.113);
        kit.joint('point',1.46,.17);
        limb(cloth,[-.56,1.46,.17],[-.86,1.76,.16],.093);
        ball(skin,-.89,1.8,.16,.081,.11,.079);
        limb(ink,[-.89,1.8,.16],[-1.42,2.37,-.21],.028);
        ball(0xffbf44,-1.42,2.37,-.21,.041,.041,.041);
      }else if(side===1&&(index===25||index===28)){
        limb(cloth,[.28,shoulder,0],[.32,1.21,.17],.117);
        kit.joint('cup',1.21,.17);
        limb(cloth,[.32,1.21,.17],[.147,1.43,.53],.088);
        ball(skin,.147,1.43,.53,.09,.072,.078);
        limb(white,[.057,1.57,.53],[.057,1.35,.53],.093);
        limb(teal,[.057,1.50,.53],[.057,1.4,.53],.097);
        limb(ink,[.057,1.58,.53],[.057,1.56,.53],.101);
      }else{
        const elbow=[side*.344,shoulder-.30,.16],hand=[side*.216,standing?1.12:1.018,standing?.28:.75];
        if(roaming){elbow[2]=-.045;hand[0]=side*.345;hand[1]=.96;hand[2]=.072}
        limb(cloth,[side*.28,shoulder,0],elbow,.12);
        ball(cloth,...elbow,.112,.108,.11);
        if(!standing)kit.joint('type'+side,elbow[1],elbow[2]);
        limb(cloth,elbow,hand,.091);
        ball(skin,...hand,.099,.072,.106);
        if(!standing)for(let j=0;j<4;j++)ball(skin,hand[0]+.042*(j-1.5),hand[1]-.02,hand[2]+.088,.022,.03,.068);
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
    soft(cloth,0,waist+.27,0,.332,.409,.214);
    box(cloth,0,waist+.224,0,.493,.49,.298);
    const trim=prof?0xefb443:index===24?0xf1ee8a:0x61dbcb;
    box(white,0,shoulder-.17,.203,.107,.37,.022);
    for(const s of [-1,1]){
      limb(white,[s*.106,shoulder+.037,.109],[s*.024,shoulder-.095,.219],.036);
      limb(ink,[s*.152,shoulder+.026,.094],[0,shoulder-.28,.224],.012);
      if(index>=23&&index!==26)box(trim,s*.204,shoulder-.256,.163,.05,.494,.018);
    }
    box(prof?trim:ink,0,shoulder-.154,.222,.046,.31,.014);
    box(ink,0,shoulder-.345,.228,.168,.114,.016);
    box(white,0,shoulder-.345,.239,.155,.102,.011);
    box(trim,0,shoulder-.305,.247,.154,.021,.01);
    box(cloth,-.043,shoulder-.352,.247,.044,.054,.01);
    for(let j=0;j<3;j++)box(ink,.024,shoulder-.331-.02*j,.253,.06,.006,.01);
    limb(skin,[0,shoulder,0],[0,head,0],.113);
    const face=batch();
    ({box,ball,soft,limb}=face);
    soft(skin,0,head,.018,.224,.267,.224);
    soft(hair,0,head+.141,-.046,.237,.174,.241);
    soft(hair,0,head+.012,-.114,.221,.227,.15);
    const style=index%5,glasses=prof||style===1;
    if(!prof&&style===0)soft(hair,0,head+.246,-.209,.148,.147,.14);
    if(style===2&&!prof)for(let j=0;j<12;j++){
      const a=j*Math.PI/6;
      ball(hair,.172*Math.cos(a),head+.191+.033*(j%2),-.026+.17*Math.sin(a),.104,.117,.094);
    }else for(let j=0;j<7;j++){
      const x=-.176+j*.055;
      ball(hair,x,head+.195-.053*Math.cos(7*x+1.2),.105-.9*x*x,.072,.09,.091);
    }
    if(style===3&&!prof)soft(hair,0,head-.08,-.18,.255,.345,.132);
    for(const s of [-1,1]){
      ball(skin,s*.207,head,.015,.049,.078,.058);
      ball(hair,s*.188,head+.1,-.024,.048,.103,.135);
      ball(white,s*.083,head+.009,.222,.041,.037,.015);
      ball(0x202534,s*.08,head+.008,.233,.025,.031,.01);
      ball(0xffffff,s*.074,head+.022,.244,.009,.009,.005);
      limb(prof?0x69636a:hair,[s*.047,head+.08,.216],[s*.122,head+.072,.195],.012);
      if(glasses){
        for(const dy of [-.043,.06])box(ink,s*.088,head+dy,.251,.139,.011,.011);
        for(const dx of [.022,.154])box(ink,s*dx,head+.008,.251,.012,.105,.012);
        box(ink,s*.16,head+.046,.14,.016,.017,.211);
      }else if(index%2===0){
        ball(ink,s*.219,head,.01,.064,.105,.105);
        ball(teal,s*.263,head,.01,.027,.067,.073);
        limb(ink,[s*.223,head+.03,0],[s*.134,head+.312,0],.032);
      }
    }
    if(glasses)box(ink,0,head+.023,.251,.051,.013,.01);
    if(index===25){
      soft(0x10544c,0,head+.21,-.02,.252,.135,.26);
      ball(0x237765,0,head+.147,.155,.253,.03,.219);
      box(white,0,head+.21,.229,.109,.046,.012);
    }
    if(index===26){
      soft(0xb94c24,0,head+.234,-.06,.265,.205,.258);
      soft(0xe27b33,0,head+.151,0,.261,.086,.266);
      box(white,.126,head+.158,.233,.057,.063,.014);
      for(const s of [-1,1]){
        ball(hair,s*.054,head-.084,.232,.063,.018,.022);
        ball(hair,s*.124,head-.166,.145,.071,.108,.048);
      }
      soft(hair,0,head-.225,.139,.146,.086,.071);
    }
    if(index===24){
      soft(0xffae1e,0,head+.202,-.011,.286,.171,.286);
      ball(0xffc036,0,head+.121,.051,.31,.035,.328);
      box(white,0,head+.205,.271,.128,.058,.013);
    }
    ball(skin,0,head-.043,.239,.029,.034,.034);
    for(const s of [-1,1])limb(0x64292c,[0,head-.12,.221],[s*.054,head-.104,.216],.008);
    const body=kit.finish(),pivot=new T.Group(),features=face.finish();
    features.position.y=-head;pivot.position.y=head;
    pivot.add(features);body.add(pivot);body.userData.pivot=pivot;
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
    pivot.rotation.x=.036*Math.sin(phase)+.088*typing-.11*sip;
  }
  let actors=[];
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
      info.model=person(info.profile.id,true);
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
      if(!actor.visible)continue;
      const near=info.legs?distance<4.7:id>=22?distance<7.2:distance<[2.1,2.55,3.3,4.6][quality];
      // Turn toward approaching visitors in front, without twisting around backwards.
      if(near){
        const bearing=Math.atan2(position.x-x,position.z-z)-actor.rotation.y;
        const yaw=Math.atan2(Math.sin(bearing),Math.cos(bearing));
        const weight=T.MathUtils.smoothstep(Math.cos(yaw),-.65,.75);
        detailed(actor).userData.pivot.rotation.y=T.MathUtils.clamp(yaw,-.72,.72)*weight;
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
  // Borrow the main WebGL context for a single portrait frame on dialog open.
  const studio=new T.Scene(),lens=new T.OrthographicCamera(-1.02,1.02,.51,-.51,.1,8);
  const key=new T.DirectionalLight(0xffedd7,2.1),rim=new T.DirectionalLight(0xa6eaff,2.5);
  key.position.set(-2,3,4);rim.position.set(3,2,-3);
  studio.add(key,rim,new T.HemisphereLight(0xfff9f3,0xb6d1df,1.78));
  function portrait(renderer,actor,canvas){
    const model=detailed(actor),size=renderer.getSize(new T.Vector2());
    const side=Math.floor(Math.min(size.x/2,size.y,512));
    const id=actor.userData.profile.id,y=id>=22&&id<30&&id!==26?1.76:1.45;
    lens.position.set(0,y,3);
    const pivot=model.userData.pivot,angle=pivot.rotation.y;
    pivot.rotation.y=-.12;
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
  const hands=[-1,1].map(side=>{
    const kit=batch(),{limb,ball,box}=kit,skin=0xbf815d;
    limb(0x1d435c,[.21,-.41,.23],[0,-.015,0],.127);
    limb(0x37677a,[.047,-.1,.055],[.024,-.053,.024],.116);
    limb(0x46dfbd,[.029,-.058,.023],[.019,-.038,.02],.114);
    limb(ink,[.019,-.039,.016],[-.004,.012,0],.106);
    if(side===-1){
      box(ink,.012,-.018,.105,.129,.107,.041);
      box(0x318582,.012,-.018,.129,.102,.078,.01);
      for(let j=0;j<3;j++)box(0x95ffe2,-.016+j*.027,-.023,.138,.014,.024+j*.012,.008);
    }
    ball(skin,-.029,.061,-.05,.088,.124,.071);
    ball(0x243a4e,-.026,.059,-.019,.09,.093,.066);
    for(let i=0;i<4;i++){
      const x=-.087+i*.039,y=.135+.029*Math.sin(i*1.3);
      limb(skin,[x,.088,-.058],[x-.01,y,-.128],.023);
      ball(skin,x-.011,y,-.13,.022,.023,.023);
      limb(skin,[x-.01,y,-.128],[x-.03,y-.019,-.176],.021);
    }
    limb(skin,[-.084,.032,-.046],[-.143,.092,-.062],.035);
    ball(skin,-.143,.092,-.062,.032,.033,.035);
    const arm=kit.finish();overlay.add(arm);
    return arm;
  });
  function paint(renderer,walk,aspect){
    camera.left=-aspect;camera.right=aspect;camera.updateProjectionMatrix();
    const stride=walk.stride,scale=Math.min(1,aspect*1.23);
    hands.forEach((arm,i)=>{
      const side=2*i-1,swing=side*Math.sin(stride);
      arm.scale.set(side*scale,scale,scale);
      arm.position.set(side*(Math.min(.96,aspect*(aspect<1?.49:.64))-.053*swing*scale),(aspect<1?-.73:-.81)+.092*swing,-.08*swing);
      arm.rotation.set(swing*.26,side*.12,side*(.16+.19*swing));
    });
    const auto=renderer.autoClear;
    renderer.autoClear=false;renderer.clearDepth();renderer.render(overlay,camera);renderer.autoClear=auto;
  }
  function outfit(hexColor=0x1d435c){
    const color=new T.Color(hexColor);
    for(const hand of hands)for(const mesh of hand.children){
      if(mesh.userData.sleeve===undefined)continue;
      mesh.setColorAt(mesh.userData.sleeve,color);
      mesh.instanceColor.needsUpdate=true;
    }
  }
  return {populate,paint,focus,pick,portrait,outfit};
}
