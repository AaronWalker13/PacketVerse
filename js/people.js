// Stylized figures are batched by geometry, with moving limbs in their own frame.
function makePeople(T,block,alloy){
  const round=new T.IcosahedronGeometry(1,1),tube=new T.CylinderGeometry(.85,1,1,10);
  const v=(...xyz)=>new T.Vector3(...xyz),up=v(0,1,0);
  const ink=0x142438,shoes=0x152033,white=0xf2f3e8,teal=0x33bcaa;
  function batch(){
    const lists=new Map();
    function part(shape,c,at,scale,rotation=new T.Quaternion()){
      if(!lists.has(shape))lists.set(shape,[]);
      lists.get(shape).push([c,new T.Matrix4().compose(at,rotation,scale)]);
    }
    const ball=(c,x,y,z,w,h,d)=>part(round,c,v(x,y,z),v(w,h,d));
    const box=(c,x,y,z,w,h,d)=>part(block,c,v(x,y,z),v(w,h,d));
    function limb(c,a,b,r){
      const from=v(...a),to=v(...b),delta=to.clone().sub(from);
      part(tube,c,from.lerp(to,.5),v(r,delta.length(),r),new T.Quaternion().setFromUnitVectors(up,delta.normalize()));
    }
    function finish(){
      const group=new T.Group();
      for(const [geometry,parts] of lists){
        const mesh=new T.InstancedMesh(geometry,alloy,parts.length);
        parts.forEach(([color,matrix],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(color))});
        group.add(mesh);
      }
      return group;
    }
    return {box,ball,limb,finish};
  }
  function person(index,prof=false){
    const kit=batch(),{box,ball,limb}=kit;
    const skin=[0xab6342,0xedb184,0x854b36,0xcf9064][index%4];
    const hair=prof?0xb6b9c2:[0x291e23,0x6a3924,0x191721,0x3b2824][index%4];
    const cloth=prof?0x1e5061:[0x287b8c,0xbc6239,0x695797,0x4672a1][index%4];
    const waist=prof?1.01:.7,shoulder=waist+.56,head=waist+.89;
    for(const side of [-1,1]){
      const x=side*.147;
      const knee=[x,.55,prof?.03:.44];
      limb(ink,[x,waist,.01],knee,.152);
      limb(ink,knee,[x,.13,knee[2]+.04],.117);
      ball(shoes,x,.108,knee[2]+.13,.126,.104,.21);
      box(0x455365,x,.052,knee[2]+.12,.21,.046,.326);
      ball(cloth,side*.272,shoulder,0,.133,.144,.142);
      if(prof&&side===-1){
        limb(cloth,[-.27,shoulder,0],[-.56,1.46,.17],.113);
        limb(cloth,[-.56,1.46,.17],[-.86,1.76,.16],.093);
        ball(skin,-.89,1.8,.16,.081,.11,.079);
        limb(ink,[-.89,1.8,.16],[-1.42,2.37,-.21],.028);
        ball(0xffbf44,-1.42,2.37,-.21,.041,.041,.041);
      }else{
        const elbow=[side*.344,shoulder-.30,.16],hand=[side*.216,prof?1.12:1.018,prof?.28:.75];
        limb(cloth,[side*.28,shoulder,0],elbow,.12);
        ball(cloth,...elbow,.112,.108,.11);
        limb(cloth,elbow,hand,.091);
        ball(skin,...hand,.099,.072,.106);
      }
    }
    ball(cloth,0,waist+.275,0,.331,.431,.202);
    box(cloth,0,waist+.25,0,.52,.53,.32);
    box(white,0,shoulder-.158,.194,.102,.36,.02);
    box(prof?0xe2a948:teal,0,shoulder-.15,.209,.043,.33,.015);
    box(white,.152,shoulder-.19,.181,.119,.076,.018);
    box(teal,.152,shoulder-.17,.193,.098,.012,.013);
    limb(skin,[0,shoulder,0],[0,head,0],.113);
    ball(skin,0,head,.018,.219,.263,.22);
    ball(hair,0,head+.116,-.039,.245,.208,.256);
    ball(hair,0,head,-.124,.221,.229,.13);
    if(!prof&&index%3===0)ball(hair,0,head+.217,-.231,.149,.145,.136);
    for(const s of [-1,1]){
      ball(skin,s*.207,head,.015,.049,.078,.058);
      ball(ink,s*.083,head+.008,.221,.017,.023,.014);
      if(prof){
        for(const dy of [-.041,.055])box(ink,s*.088,head+dy,.235,.145,.013,.013);
        for(const dx of [.018,.154])box(ink,s*dx,head+.008,.235,.013,.095,.013);
        box(ink,s*.163,head+.035,.14,.016,.019,.192);
      }else if(index%2===0){
        ball(ink,s*.219,head,.01,.064,.105,.105);
        ball(teal,s*.263,head,.01,.027,.067,.073);
        limb(ink,[s*.223,head+.03,0],[s*.134,head+.312,0],.032);
      }
    }
    if(prof)box(ink,0,head+.023,.238,.051,.013,.01);
    ball(skin,0,head-.043,.232,.034,.042,.047);
    ball(0x773f31,0,head-.116,.21,.047,.01,.008);
    return kit.finish();
  }
  function populate(interior,project,shift){
    const campus=project.environment==='Campus';
    if(!campus&&project.environment!=='Office')return;
    const span=Campus.scale(project.environment);
    let count=0;
    function seat(x,y,z,prof=false){
      const actor=person(count++,prof);
      actor.rotation.y=prof?-.5:Math.PI;
      actor.scale.set(1/span,1,1/span);
      actor.position.set(x,y,z);interior.add(actor);
      if(prof){
        actor.name='Academy professor';
        interior.userData.professor=actor;
        const base=batch();
        base.ball(0x112735,x,y+.003,z,.33,.009,.22);
        interior.add(base.finish());
      }
    }
    if(campus){
      for(const floor of [0,Campus.height]){
        for(const x of shift?[-7.56]:[-9.38,-7.56,-5.7])seat(x,floor,-1.93);
      }
      for(const [index,{x,half}] of Campus.halls.entries()){
        const width=half-1.27,columns=index?3:5;
        for(const side of [-1,1])for(let row=0;row<2;row++){
          const mid=x+side*(1.27+width/2);
          for(let col=1-row;col<columns;col+=2){
            const dx=mid+((col+.5)/columns-.5)*(width-.15);
            seat(dx,.027,-18.4-row*1.9);
          }
        }
      }
      seat(3.28,.067,-22.29,true);
    }else{
      const back=-Math.max(6,...project.nodes.map(n=>Math.abs(n.z)+2));
      for(const x of [-1.12,1.12])seat(x,0,back+1.84);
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
  return {populate,paint};
}
