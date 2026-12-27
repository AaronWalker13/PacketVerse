// Both the palette and the editor render the same small hardware models.
function makeStudioView(canvas, onPick, onMove, previewOnly=false) {
  const T=THREE, V=(x,y,z)=>new T.Vector3(x,y,z);
  let renderer;
  try {renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})}
  catch {renderer=null}
  const fallback=renderer?null:canvas.getContext('2d');
  const scene=new T.Scene(), overhead=new T.OrthographicCamera(-1,1,1,-1,.1,500);
  const observer=new T.PerspectiveCamera();
  let camera=overhead,display='Simulation';
  const light=new T.DirectionalLight(0xfff8e8,2);
  light.position.set(3,9,5);
  scene.add(new T.HemisphereLight(0xd7efff,0x869fb2,1.75),light);
  const lighting=makeLighting(T,renderer,scene,light,previewOnly);
  const monitor=previewOnly?null:makeMonitor(T);
  const block=new T.BoxGeometry(), alloy=new T.MeshStandardMaterial({metalness:.28,roughness:.5});
  const glow=new T.MeshBasicMaterial();
  const updateFinish=renderer&&!previewOnly?roomFinish(T,alloy,lighting):null;
  const people=previewOnly||!renderer?null:makePeople(T,block);
  let pendingPortrait;
  const conversations=people&&makeConversations(canvas,(actor,target,speaking)=>{
    if(speaking===undefined)walk.stop();
    pendingPortrait=()=>people.portrait(renderer,actor,target,speaking);
    draw();
  },label=>walk.meet(label));
  // Shared bevels for outer cases only. Small keys and port pins stay inexpensive.
  const rounded=new T.BoxGeometry(1,1,1,4,4,4);
  const {position:vertices,normal:normals}=rounded.attributes;
  for(let i=0;i<vertices.count;i++){
    const v=V().fromBufferAttribute(vertices,i);
    for(const axis of ['x','y','z'])if(Math.abs(v[axis])===.25)v[axis]*=1.7;
    const core=v.clone().clampScalar(-.425,.425),normal=v.sub(core).normalize();
    vertices.setXYZ(i,...core.addScaledVector(normal,.075).toArray());
    normals.setXYZ(i,...normal.toArray());
  }
  function hardware(type,wireless=false,laptop=false){
    // Batch ports, indicators and rounded housings separately.
    const root=new T.Group(), parts=[[],[],[]];
    function box(color,x,y,z,w,h,d,lit=false){
      parts[!lit&&w>.85&&d>.08&&h>.08?2:+lit].push([color,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z)]);
    }
    const dark=0x1c2731, steel=0x87959e, black=0x050f1c, mint=0x62ffcc, blue=0x69caff;
    if(laptop){
      box(steel,0,.1,.12,2.08,.13,1.43);
      box(dark,0,.79,-.55,2.08,1.42,.11);
      box(0x206698,0,.8,-.49,1.94,1.23,.02,true);
      box(blue,-.28,1.23,-.464,1.08,.06,.02,true);
      for(let i=0;i<7;i++)box(i%2?mint:blue,-.75+i*.245,.51+i%3*.075,-.46,.16,.35+i%3*.15,.02,true);
      for(let row=0;row<4;row++)for(let col=0;col<12;col++)
        box(dark,-.85+col*.154,.18,-.32+row*.15,.13,.025,.115);
      box(0x556d84,0,.174,.53,.68,.02,.36);
      box(mint,.82,.1,.85,.14,.03,.02,true);
    }else if(type==='Computer'){
      box(steel,0,.08,0,.82,.12,.48);
      box(dark,0,.48,0,.18,.86,.17);
      box(dark,0,1.1,0,1.75,1.1,.17);
      box(0x206698,0,1.11,.09,1.58,.9,.02,true);
      for(let i=0;i<6;i++)box(i%2?mint:blue,-.52+i*.2,.85+i%3*.07,.11,.12,.21+i%3*.14,.02,true);
      box(steel,0,.07,.66,1.25,.1,.38);
      for(let i=0;i<3;i++)for(let j=0;j<12;j++)box(dark,-.53+j*.096,.125,.54+i*.105,.083,.016,.073);
      box(mint,-.02,.121,.847,1.17,.012,.015,true);
      box(black,.84,.025,.68,.37,.012,.5);
      box(steel,.83,.09,.69,.19,.15,.28);
      box(dark,.83,.167,.636,.016,.012,.164);
      box(mint,.83,.173,.621,.036,.02,.068,true);
      box(dark,0,1.68,0,.22,.09,.19);
      box(blue,0,1.68,.103,.058,.053,.018,true);
      box(steel,0,.586,.089,1.65,.052,.018);
      // Desktop tower with a front grille and a lit power key.
      box(dark,1.12,.58,-.15,.41,1.16,.92);
      box(steel,1.12,.6,.32,.37,1.09,.035);
      box(black,1.12,.47,.349,.31,.72,.025);
      for(let j=0;j<9;j++)box(0x4e6980,1.12,.17+j*.075,.367,.28,.023,.01);
      box(mint,1.22,1,.35,.064,.064,.02,true);
    }else if(type==='Server'){
      box(dark,0,1.12,0,1.33,2.24,1.42);
      for(const side of [-1,1]){
        box(steel,.63*side,1.13,.71,.08,2.25,.08);
        for(let i=0;i<6;i++){
          const y=.24+i*.35;
          box(0x40566d,0,y,.725*side,1.13,.30,.08);
          box(black,-.1,y,.77*side,.82,.21,.03);
          for(let j=0;j<8;j++)box(0x49607a,-.44+j*.098,y,.79*side,.04,.19,.01);
          box(i%2?mint:blue,.408,y,.78*side,.115,.06,.035,true);
        }
      }
      box(steel,0,2.25,0,1.36,.085,1.46);
      for(const side of [-1,1]){
        box(black,side*.67,1.12,0,.02,1.95,1.14);
        for(let j=0;j<13;j++)box(0x3a5369,side*.69,1.12,-.51+j*.085,.025,1.85,.032);
        box(blue,side*.55,2.21,.73,.045,.04,.03,true);
      }
      for(let j=0;j<6;j++)box(dark,0,2.3,-.4+j*.14,.9,.02,.08);
    }else{
      const router=type==='Router', height=router?.65:.42;
      box(dark,0,height/2,0,2,height,1.36);
      box(router?0x486577:steel,0,height,0,2.04,.13,1.4);
      for(const s of [-1,1]){
        box(0x48617b,0,height*.53,s*.69,1.94,height*.78,.04);
        for(let i=0;i<8;i++){
          const x=-.79+i*.225;
          box(0x9aa5ad,x,height*.5,s*.714,.191,.185,.032);
          box(black,x,height*.5,s*.733,.161,.147,.016);
          for(let j=0;j<4;j++)box(0xd4b86e,x-.045+j*.03,height*.5-.042,s*.744,.011,.033,.008);
          box(i%3?mint:0xffc264,x,height*.5+.057,s*.74,.082,.036,.02,true);
          box(black,s*1.005,height/2,-.5+i*.14,.02,height*.52,.065);
        }
      }
      if(router){
        if(wireless){
          for(const x of [-.85,.85]){
            box(steel,x,.88,-.55,.2,.34,.2);
            box(dark,x,1.56,-.55,.12,1.25,.12);
            box(mint,x,2.14,-.55,.126,.08,.126,true);
          }
        }
        for(const side of [-1,1]){
          for(let i=0;i<6;i++)box(dark,side*.65,.727,-.41+i*.16,.22,.012,.06);
          box(steel,side*.94,.24,.755,.08,.33,.055);
        }
        box(0x243d50,0,.728,0,.92,.03,.82);
        for(const s of [-1,1]){
          box(0xcaf4ff,0,.75,.14*s,.58,.025,.05,true);
          box(0xcaf4ff,.25*s,.75,.14*s,.075,.025,.17,true);
        }
      }else for(let i=0;i<10;i++)box(dark,-.77+i*.086,.493,0,.047,.018,.73);
      box(router?mint:blue,.87,height+.07,0,.044,.022,.94,true);
    }
    parts.forEach((list,i)=>{
      if(!list.length)return;
      const m=new T.InstancedMesh(i===2?rounded:block,i===1?glow:alloy,list.length);
      list.forEach(([color,matrix],j)=>{m.setMatrixAt(j,matrix);m.setColorAt(j,new T.Color(color))});
      root.add(m);
    });
    return root;
  }
  const heights={Computer:1.65,Server:2.32,Router:.78,Switch:.52};
  function thumbnail(type,target){
    if(!renderer){
      const c=target.getContext('2d');
      c.fillStyle='#68ebc9';c.font='bold 48px system-ui';c.fillText(type.slice(0,2),18,64);
      return;
    }
    const model=hardware(type);
    scene.add(model);
    renderer.setSize(target.width,target.height,false);
    const y=heights[type]/2;
    camera.position.set(4,y+5,9);camera.lookAt(0,y,0);
    Object.assign(camera,{left:-1.72,right:1.72,top:1.43,bottom:-1.43});
    camera.updateProjectionMatrix();
    renderer.render(scene,camera);
    target.getContext('2d').drawImage(canvas,0,0);
    scene.remove(model);
    model.children.forEach(m=>m.dispose());
  }
  const grid=new T.GridHelper(300,300,0x233547,0x1a3041);
  const models=new Map(), lines=new Map(), packets=new Map();
  const ring=new T.Mesh(new T.RingGeometry(1.29,1.34,64),new T.MeshBasicMaterial({color:0x68ebc9,side:T.DoubleSide}));
  ring.rotation.x=-Math.PI/2;
  const shadow=new T.MeshBasicMaterial({color:0x030b13,opacity:.64,transparent:true});
  const foot=new T.CircleGeometry(1.27,40);
  const kits=studioHardware(T,block,alloy,glow,rounded);
  const copper=new T.MeshStandardMaterial({color:0x3270ac});
  const fiber=new T.MeshStandardMaterial({color:0xff923c});
  const plug=new T.MeshStandardMaterial({color:0xa6b7c2});
  const lights=new T.MeshBasicMaterial({color:0x8dffb7});
  const trail=new T.MeshBasicMaterial({color:0xffedb8,transparent:true,opacity:.66});
  const circuit=kits.circuitry();
  const fan=kits.rotor();fan.position.set(-.205,.5,-.11);fan.rotation.x=-Math.PI/2;circuit.add(fan);
  circuit.visible=false;scene.add(circuit);
  let shell,inside=null,part=0,touring=false,lastFrame=0,animation;
  const detail=document.createElement('div');
  if(!previewOnly)detail.id='cutaway';detail.hidden=true;canvas.parentNode.append(detail);
  const boardParts=[['Ports',0,.3,.68],['Processor',-.21,.55,-.11],['Buffers',.65,.26,-.21]].map(([text,x,y,z],i)=>{
    const btn=document.createElement('button');
    btn.className='tag part';btn.hidden=true;btn.textContent=text;
    btn.onclick=()=>{part=i;draw()};canvas.parentNode.append(btn);
    return {btn,pos:V(x,y,z)};
  });
  const heading=document.createElement('div'),title=document.createElement('b'),exit=document.createElement('button'),readout=document.createElement('div');
  heading.className='row';exit.textContent='Back to network';exit.onclick=()=>interior(null);
  heading.append(title,exit);detail.append(heading,readout);
  function interior(id){
    if(id&&display!=='Simulation')setDisplay('Simulation');
    inside=id;part=0;follow=null;
    if(touring)tour();
    detail.hidden=!id;
    for(const {btn} of boardParts)btn.hidden=!id;
    draw();
  }
  function dispose(group){
    if(!group)return;
    group.removeFromParent();
    group.userData.cleanup?.();
    group.traverse(m=>{if(m.isInstancedMesh)m.dispose();if(m.geometry?.type==='TubeGeometry')m.geometry.dispose()});
  }
  const floorNumbers=[2,1,0,0,0,3,4];
  const signs=Campus.areas.map((text,i)=>{
    const el=document.createElement(floorNumbers[i]&&!previewOnly?'button':'span');
    if(el.tagName==='BUTTON'){
      el.type='button';
      el.onclick=()=>{
        if(p.environment!=='Campus'||state.guide)return;
        floorPicker.value=String(floorNumbers[i]);floorPicker.onchange();
      };
    }
    el.className='roomName';el.textContent=text;el.hidden=true;
    canvas.parentNode.append(el);
    return el;
  });
  function environment(keepCamera=false){
    conversations?.aim(null);
    dispose(shell);shell=null;
    grid.visible=!renderer||p.environment==='Grid';
    if(!grid.visible){
      shell=kits.room(p,!!shift);scene.add(shell);
      if(lighting.level()>0||!previewOnly)decorateRooms(T,kits,shell,p,lighting,previewOnly);
    }
    for(const {body,n,unit} of models.values()){
      const raised=['Office','Campus'].includes(p.environment)&&n.type==='Computer';
      const builtIn=p.environment==='Campus'&&!previewOnly&&Campus.counter(n);
      body.userData.counter=builtIn;
      body.position.y=p.environment==='Campus'?Campus.level(n):0;
      const rearDesk=shift&&n.id>=7;
      const router=n.type==='Router'&&['Campus','Office'].includes(p.environment);
      unit.position.y=router?.91:builtIn?1.07:rearDesk?.93:raised?.81:0;
      unit.scale.setScalar(router?.57:1);
      if(router&&!body.userData.console){
        const table=kits.kit(),b=table.box;
        b(0xa26c45,0,.837,0,1.91,.129,1.14);
        b(0x152c40,0,.749,0,1.88,.06,1.1);
        for(const side of [-1,1]){
          b(0x375269,.81*side,.39,0,.081,.73,.94);
          b(0x112337,.81*side,.06,0,.14,.08,1.01);
        }
        b(0x5be0ce,0,.76,.56,.56,.02,.023,true);
        body.userData.console=table.finish();body.add(body.userData.console);
      }
      if(body.userData.console)body.userData.console.visible=router;
      if(raised&&!rearDesk&&!builtIn&&!body.userData.desk){
        body.userData.desk=kits.desk();
        body.add(body.userData.desk);
        const desk=body.userData.desk;
        if(!previewOnly)desk.userData.toys=makeDeskPlay(T,kits,block,glow,desk,n.z< -14?.07:.03,foot,shadow);
      }
      if(body.userData.desk)body.userData.desk.visible=raised;
    }
    updateFinish?.();lighting.setup(p);
    weather?.refresh();
    people?.populate(shell?.userData.interior,p,shift);
    campusMode();
    if(display==='Immersive'&&!keepCamera)walk.start(p,!!shift);
  }
  function tour(){
    if(display!=='Simulation')setDisplay('Simulation');
    if(inside)interior(null);
    touring=!touring;
    top=false;follow=null;
    document.getElementById('tour').setAttribute('aria-pressed',touring);
    document.getElementById('view').setAttribute('aria-pressed','false');
    if(touring){
      lastFrame=performance.now();
      animation=requestAnimationFrame(orbitFrame);
    }else cancelAnimationFrame(animation);
  }
  function orbitFrame(now){
    yaw+=Math.min(now-lastFrame,64)*.00024;lastFrame=now;
    draw();if(touring)animation=requestAnimationFrame(orbitFrame);
  }
  const alertPacket=new T.MeshBasicMaterial({color:0xff817a});
  const gold=new T.MeshBasicMaterial({color:0xffbf39});
  const reply=new T.MeshBasicMaterial({color:0x83caff});
  let p,state,selected,mode,drag,follow,preview,top=false,fitNodes=[],shift;
  // A focused floor is a slice of the same live network. Hidden floors
  // keep forwarding traffic and their simulated clocks stay in sync.
  const floorPicker=previewOnly?null:$('floorView');
  let slice=0,baseY=0;
  const floorPlanes=[
    new T.Plane(V(0,1,0)),new T.Plane(V(0,-1,0)),
    new T.Plane(V(1,0,0),12.08),new T.Plane(V(-1,0,0),.1),
    new T.Plane(V(0,0,1),4.6),new T.Plane(V(0,0,-1),5.13)
  ];
  const unclipped=[];
  const inSlice=v=>!slice||floorPlanes.every(plane=>plane.distanceToPoint(v)>=0);
  const onFloor=n=>!slice||Campus.main(n)&&Campus.level(n)===baseY;
  if(floorPicker)floorPicker.onchange=()=>{
    if(touring)tour();
    top=false;follow=null;zoom=1;yaw=-.27;pitch=.79;draw();
  };
  let yaw=-.27,pitch=.79,zoom=1,w,h,half;
  const center=V(0,0,0), up=V(0,1,0), plane=new T.Plane(up,0), ray=new T.Raycaster();
  const root=canvas.parentNode;
  const blueprint=previewOnly?null:makeBlueprint(root,onPick,onMove);
  const navigation=previewOnly||!renderer?null:RouteGuide.create(T,scene);
  const weather=previewOnly||!renderer?null:campusWeather(T,scene,lighting,light,root);
  const walk=previewOnly?null:makeWalkthrough(T,canvas,draw);
  let outfit,clockFrame=0,ambientAt=0,lastDraw=0;
  function clock(now){
    if(display!=='Immersive'||p.environment!=='Campus')return;
    clockFrame=requestAnimationFrame(clock);
    const minMs=weather.reduced.matches||!lighting.level()?360:lighting.level()===1?83:50;
    if(now-ambientAt<minMs||now-lastDraw<13||document.hidden||document.querySelector('dialog[open]'))return;
    ambientAt=now;draw();
  }
  function campusMode(){
    if(previewOnly)return;
    floorPicker.hidden=display!=='Simulation'||p?.environment!=='Campus'||!renderer;
    if(p?.environment!=='Campus')floorPicker.value='0';
    cancelAnimationFrame(clockFrame);clockFrame=0;
    const active=display==='Immersive'&&p?.environment==='Campus';
    $('campusPass').hidden=!active;
    if(active)clockFrame=requestAnimationFrame(clock);
    else{navigation?.hide();weather?.clear()}
  }
  const toys=previewOnly?null:deskControls(T,canvas,draw);
  function setDisplay(next){
    if(previewOnly)return;
    if(!renderer)next='Blueprint';
    if(touring)tour();
    drag=preview=follow=null;top=false;
    if(inside)interior(null);
    if(display==='Immersive'&&weather){weather.clear();lighting.setup(p)}
    stopPreview();walk.exit();$('browseBooks').hidden=true;
    conversations?.aim(null);
    toys.hide();
    display=next;root.dataset.mode=display;
    const immersive=display==='Immersive';
    camera=immersive?observer:overhead;
    $('displayMode').value=display;
    $('walk').hidden=!immersive;
    $('view').setAttribute('aria-pressed','false');
    $('view').title='Switch to overhead view';
    $('view').setAttribute('aria-label',$('view').title);
    campusMode();
    if(immersive)walk.start(p,!!shift);
    else draw();
  }
  function label(text,kind,id){
    const el=document.createElement('button');
    el.className='tag '+kind;
    el.textContent=text;
    el.onclick=()=>shift?shift.select(kind,id):onPick(kind,id);
    root.append(el);
    return el;
  }
  function clear(map){
    for(const item of map.values()){
      dispose(item.body);
      item.tag.remove();

      item.core?.material.dispose();
    }
    map.clear();
  }
  function build(project,session=null){
    stopPreview();toys?.hide();
    shift=session;
    state=drag=preview=null;
    interior(null);
    if(p!==project)fitNodes=project.nodes.map(({x,z})=>({x,z}));
    p=project;
    clear(models);clear(lines);clear(packets);
    follow=null;
    scene.add(grid,ring);
    const wireless=new Set(p.links.filter(l=>l.medium==='Wi-Fi').flatMap(l=>[l.a,l.b]));
    for(const n of p.nodes){
      const body=new T.Group(),unit=hardware(n.type,wireless.has(n.id)||(previewOnly&&n.wireless),previewOnly&&n.laptop), base=new T.Mesh(foot,shadow);
      if(monitor&&n.type==='Computer'){
        if(shift){
          const screen=makeStationScreen(T);
          unit.add(screen.screen);
          body.userData.cleanup=screen.dispose;
          body.userData.updateMail=screen.update;
        }else unit.add(monitor.screen());
      }
      base.rotation.x=-Math.PI/2;base.position.set(.06,.015,.05);
      body.add(base,unit);
      const lamp=new T.Mesh(block,lights);
      lamp.scale.set(.092,.056,.05);
      lamp.position.set(.83,n.type==='Router'?.59:.36,.765);
      if(n.type==='Switch'||n.type==='Router')unit.add(lamp);
      let rotor;
      if(n.type==='Server'){
        rotor=kits.rotor();rotor.rotation.x=-Math.PI/2;rotor.position.y=2.35;
        rotor.scale.setScalar(1.6);unit.add(rotor);
      }
      body.position.set(n.x,0,n.z);
      scene.add(body);
      const tag=label(n.name,'device',n.id);
      tag.title=n.name+' · '+n.type;
      models.set(n.id,{body,tag,n,unit,rotor,lamp});
    }
    for(const l of p.links){
      const id=Engine.key(l.a,l.b), body=new T.Group();
      const core=new T.Mesh(block,new T.MeshBasicMaterial());
      const sleeve=new T.Mesh(block,l.medium==='Fiber'?fiber:copper);
      const ends=[0,1].map(()=>{
        const m=new T.Group();
        for(const [material,z,w,h,d] of [[plug,-.12,.31,.26,.22],[l.medium==='Fiber'?fiber:copper,.08,.23,.18,.25],[lights,.012,.248,.197,.035]]){
          const piece=new T.Mesh(block,material);piece.position.z=z;piece.scale.set(w,h,d);m.add(piece);
        }
        body.add(m);return m;
      });
      body.add(core,sleeve);
      scene.add(body);
      const tag=label('','link',id);
      tag.title=models.get(l.a).n.name+' to '+models.get(l.b).n.name;
      lines.set(id,{body,core,sleeve,ends,tag,l});
    }
    environment();
  }
  function cableShape(item){
    const {l,core,sleeve,ends}=item;
    const a=models.get(l.a),b=models.get(l.b);
    const start=a.body.position.clone(),end=b.body.position.clone();
    start.y+=a.unit.position.y+.24*a.unit.scale.y;end.y+=b.unit.position.y+.24*b.unit.scale.y;
    for(const [endpoint,point] of [[a,start],[b,end]]){
      if(endpoint.body.userData.console?.visible)point.z+=.43/scene.scale.z;
      if(endpoint.body.userData.desk?.visible||(shift&&endpoint.n.type==='Computer')){
        point.x+=1.12/scene.scale.x;point.z-=.48/scene.scale.z;point.y+=.12;
      }
    }
    const stamp=p.environment+start.toArray().join(',')+'-'+end.toArray().join(',');
    if(item.stamp===stamp)return;
    item.stamp=stamp;
    // A dotted arc denotes a radio path or passive visibility, without plugs.
    if(l.medium==='Wi-Fi'||(previewOnly&&(l.radio||l.observation))){
      if(item.dots){item.dots.removeFromParent();item.dots.dispose()}
      start.y+=.65;end.y+=.65;
      const mid=start.clone().lerp(end,.5);
      mid.y+=l.medium==='Wi-Fi'?3.4:1.25;
      item.curve=new T.QuadraticBezierCurve3(start,mid,end);
      core.visible=sleeve.visible=false;
      ends.forEach(m=>m.visible=false);
      const dots=item.dots=new T.InstancedMesh(block,core.material,18);
      const size=l.medium==='Wi-Fi'?.155:.079;
      for(let i=0;i<18;i++){
        const point=item.curve.getPointAt(.14+i*.042);
        dots.setMatrixAt(i,new T.Matrix4().makeScale(size,size,size).setPosition(point));
      }
      item.body.add(dots);
      return;
    }
    const axis=end.clone().sub(start);
    const bend=V(axis.z,0,-axis.x).normalize().multiplyScalar(Math.min(.58,axis.length()*.1));
    const point=f=>{
      const v=start.clone().lerp(end,f).add(bend);
      v.y=.13;return v;
    };
    const channel=p.environment==='Campus'?Campus.channel(T,start,end):p.environment==='Office'?kits.raceway(start,end):null;
    const path=channel||new T.CatmullRomCurve3([start,point(.4),point(.65),end]);
    // Let the patch lead clear the rim before bending down to the raceway.
    if(path.points&&path.isCatmullRomCurve3){
      for(const [index,endpoint,port] of [[1,a,start],[-1,b,end]]){
        if(!endpoint.body.userData.console?.visible)continue;
        const rim=port.clone();rim.z+=.24/scene.scale.z;
        const drop=rim.clone();drop.y-=.29;
        path.points.splice(index,0,...(index===1?[rim,drop]:[drop,rim]));
      }
    }
    item.curve=path;
    for(const m of [core,sleeve]){
      if(m.geometry!==block)m.geometry.dispose();
      m.geometry=new T.TubeGeometry(path,p.environment==='Campus'?80:32,m===core?.023:.052,7);
    }
    core.position.y=.048;
    const gap=Math.min(.32,1.09/path.getLength());
    ends.forEach((m,i)=>{
      const endpoint=i?b:a;
      const spacing=endpoint.body.userData.console?.visible?Math.min(.14,.09/path.getLength()):endpoint.body.userData.desk?.visible ? .04 : gap;
      const f=i?1-spacing:spacing;
      m.scale.setScalar(.39);
      m.position.copy(path.getPointAt(f));m.lookAt(path.getPointAt(f+(i?-.03:.03)));
    });
  }
  function project(v){
    const a=v.clone().multiply(scene.scale).project(camera);
    return {x:(1+a.x)*w/2,y:(1-a.y)*h/2};
  }
  function ground(x,y){
    ray.setFromCamera({x:x*2/w-1,y:1-y*2/h},camera);
    plane.constant=-baseY;
    return ray.ray.intersectPlane(plane,new T.Vector3());
  }
  const reserved=[];
  function freeAt(left,cy,width){
    return !reserved.some(r=>Math.abs(cy-r.cy)<22&&Math.abs(left-r.left)<(width+r.width)/2);
  }
  function place(tag,pos,dy=0){
    const {x,y}=project(pos);
    tag.style.left=x+'px';tag.style.top=(y+dy)+'px';
  }
  function deviceTag(tag,pos,n){
    const {x,y}=project(pos);
    const width=Math.min(tag.textContent.length*(w<510?6:7)+14,w<510?84:132);
    const left=T.MathUtils.clamp(x,width/2+3,w-width/2-3);
    const hall=p.environment==='Campus'&&Campus.hall(n);
    const base=hall?y-(n.type==='Computer'?2.32:n.type==='Switch'?1.35:1.9)*h/(2*half)-10:y+Math.min(48,1.15*h/(2*half))+12;
    const free=[0,24,48,-24].map(offset=>base+offset).find(cy=>cy<h-12&&freeAt(left,cy,width));
    const cy=free??base;
    tag.hidden=x<0||x>w||y<0||y>h;
    if(!tag.hidden)reserved.push({left,cy,width});
    tag.style.left=left+'px';tag.style.top=cy+'px';
  }
  function frame(){
    if(display==='Immersive'){
      if(shell)shell.userData.wall.visible=true;
      shell?.userData.slideDoors?.(walk.camera.position);
      for(const m of models.values())m.body.rotation.y=0;
      walk.aim(w,h);
      const eye=walk.camera.position;
      $('browseBooks').hidden=!shell?.userData.spines||eye.y>3||eye.x> -7.45||eye.x< -11.9||eye.z< -2.1||eye.z>1.25||
        Math.sin(walk.camera.rotation.y)<.28;
      toys.aim(walk.camera,models,shell?.userData.bench);
      shift?.nearby(walk.camera);
      observer.copy(walk.camera);
      observer.position.multiply(scene.scale);
      observer.updateMatrixWorld();
      if(p.environment==='Campus'){
        weather.update(eye,performance.now());
        shell?.userData.focusRoom?.(eye);
        navigation.update(p,walk);
        const life=CampusLife.d;
        const now=CampusLife.time();
        const caption=w<600?'Campus':'Campus · '+now;
        if($('campusPass').textContent!==caption)$('campusPass').textContent=caption;
        if(outfit!==life.sleeve){
          outfit=life.sleeve;
          people.outfit(CampusLife.choices.find(item=>item[0]===outfit)?.[3]);
        }
        for(const name of ['lamp','plant']){
          const item=shell?.userData[name];
          if(item)item.visible=life.owned.includes(name)&&life.flags['show-'+name]!==false;
        }
      }
      conversations.aim(people.focus(walk,observer,p,lighting.level(),CampusLife.d.clock));
      return;
    }
    const xs=fitNodes.map(n=>n.x),zs=fitNodes.map(n=>n.z);
    const bounds=arr=>arr.length?[Math.min(...arr),Math.max(...arr)]:[-4,4];
    const [left,right]=bounds(xs),[back,front]=bounds(zs);
    center.set((left+right)/2,.6,(back+front)/2);
    if(shell&&!top)center.y=p.environment==='Office'?1.21:1.55;
    const campus=p.environment==='Campus';
    const district=campus&&!previewOnly,tall=district&&shell?.userData.tower?.visible&&!top;
    if(slice)center.set(-5.98,baseY+1.62,0);
    else if(campus)center.set(...(district?[-6.9,tall?5.75:2.55,-1.75]:[0,3.87,0]));
    const focal=inside?V(0,.06,0):follow?packets.get(follow).body.position:center;
    const portrait=!campus&&w<h*.85&&right-left>front-back;
    const turn=portrait?-Math.PI/2:0;
    const office=p.environment==='Office';
    const sweep=previewOnly?Math.sin((state.progress||0)*Math.PI*2)*.115:0;
    const angle=inside?-.27:campus&&!top?yaw+(tall&&!slice?.92:.09)+sweep:turn+(top?0:yaw+(office?(portrait?.21:.05):0));
    const elevation=inside?.91:top?1.5707:district?T.MathUtils.clamp(pitch+(tall?-.28:.12),.24,1.52):campus?Math.max(.13,pitch-.43):pitch;
    if(shell){
      const showWall=Math.cos(angle)>.1&&!top;
      if(shell.userData.wall.visible!==showWall)renderer.shadowMap.needsUpdate=true;
      shell.userData.wall.visible=showWall;
    }
    for(const m of models.values())m.body.rotation.y=turn;
    const cos=Math.cos(angle),sin=Math.sin(angle);
    const offset=V(sin*Math.cos(elevation),Math.sin(elevation),cos*Math.cos(elevation));
    camera.position.copy(focal).addScaledVector(offset,160);camera.lookAt(focal);
    const aspect=w/h;
    let dx=fitNodes.length?4:7,dz=fitNodes.length?3:5;
    for(const n of fitNodes){
      const x=n.x-center.x,z=n.z-center.z;
      dx=Math.max(dx,Math.abs(x*cos-z*sin)+1.65);
      dz=Math.max(dz,Math.abs(x*sin+z*cos)*Math.sin(elevation)+1.8);
    }
    const extent=Math.max(dx/aspect,dz);
    const roomFit=office?(portrait?1.54:aspect>1.45?1.43:1.32):1.32;
    half=inside?Math.max(1.55,1.55/aspect):(follow?Math.max(4,4/aspect):extent*(shell?roomFit:1.13))/zoom;
    if(shell&&!campus&&!inside&&!follow){
      // Leave headroom for the rear cabinets when both side panels are closed.
      const x=Math.max(9,...xs.map(Math.abs).map(n=>n+2))+Math.abs(center.x);
      const z=Math.max(6,...zs.map(Math.abs).map(n=>n+2))+Math.abs(center.z);
      const high=(x*Math.abs(sin)+z*Math.abs(cos))*Math.sin(elevation)+
        (shell.userData.wall.visible?4.1-center.y:1.6)*Math.cos(elevation);
      half=Math.max(half,high*1.1/zoom);
    }
    if(slice){
      half=Math.max(8.55/aspect,7.15)/zoom;
    }else if(district&&!inside&&!follow){
      const width=25.5*Math.abs(cos)+22.45*Math.abs(sin);
      const depth=(25.5*Math.abs(sin)+22.45*Math.abs(cos))*Math.sin(elevation)+4.6*Math.cos(elevation);
      // The tower is south of the plaza, so its roof projects over the
      // campus at steep angles. Fit the actual corners at shallow angles.
      let high=0;
      if(shell?.userData.tower?.visible){
        for(const x of [-12,0])for(const z of [-4.4,4.4]){
          const projected=(4*Campus.height-center.y)*Math.cos(elevation)-
            ((x-center.x)*sin+(z-center.z)*cos)*Math.sin(elevation);
          high=Math.max(high,Math.abs(projected));
        }
      }
      half=Math.max(width/aspect,depth,extent,high)*1.08/zoom;
    }else if(campus&&!inside&&!follow){
      const mobile=w<560&&!previewOnly;
      const extentX=12.63*Math.abs(cos)+5.1*Math.abs(sin);
      const extentY=6.6*Math.cos(elevation)+(12.6*Math.abs(sin)+5.3*Math.abs(cos))*Math.sin(elevation);
      half=Math.max(extentX/aspect,extentY)*(previewOnly?1.06:mobile?1.18:1.23)/zoom;
    }
    Object.assign(camera,{left:-half*aspect,right:half*aspect,top:half,bottom:-half});
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  // Preview is independent of the simulator clock, ticket checks and delivery stats.
  const beads=new T.InstancedMesh(rounded,new T.MeshBasicMaterial({color:0x4be4fc}),128);
  beads.frustumCulled=false;beads.visible=false;scene.add(beads);
  let previewFrame,lastPulse=0;
  function stopPreview(){
    if(!beads.visible)return;
    cancelAnimationFrame(previewFrame);beads.visible=false;
    $('pulses').setAttribute('aria-pressed','false');$('pulses').textContent='Preview packets';
  }
  function pulse(now){
    if(!beads.visible)return;
    previewFrame=requestAnimationFrame(pulse);
    if(now-lastPulse<32||document.querySelector('dialog[open]'))return;
    lastPulse=now;
    let count=0;
    for(const {curve,l} of lines.values()){
      if(state.failed.has(Engine.key(l.a,l.b)))continue;
      const copies=Math.max(1,Math.ceil(curve.getLength()/4));
      for(let j=0;j<copies&&count<128;j++){
        const point=curve.getPointAt((j+now*.00055%1)/copies);
        point.y+=.39;
        if(point.distanceToSquared(walk.camera.position)>145)continue;
        beads.setMatrixAt(count++,new T.Matrix4().makeScale(.167,.245,.167).setPosition(point));
      }
    }
    beads.count=count;beads.instanceMatrix.needsUpdate=true;draw();
  }
  if(!previewOnly)$('pulses').onclick=()=>{
    if(beads.visible){stopPreview();draw();return}
    if(state.tracing||playing)return;
    beads.visible=true;
    $('pulses').textContent='Stop · Cyan preview';
    $('pulses').setAttribute('aria-pressed','true');
    pulse(performance.now());
  };
  let pending=0;
  function draw(){
    // Batch simultaneous walk, simulation and preview changes into one GPU frame.
    if(display==='Immersive'&&state){
      if(!pending)pending=requestAnimationFrame(()=>{pending=0;paint()});
      return;
    }
    if(pending){cancelAnimationFrame(pending);pending=0}
    paint();
  }
  function paint(){
    lastDraw=performance.now();
    if(!state||!root.clientWidth||!root.clientHeight)return;
    if(w!==root.clientWidth||h!==root.clientHeight){
      w=root.clientWidth;h=root.clientHeight;
      if(renderer){
        renderer.setPixelRatio(lighting.ratio());renderer.setSize(w,h,false);
      }else{canvas.width=w;canvas.height=h}
    }
    if(pendingPortrait){
      if($('conversation').open)pendingPortrait();
      pendingPortrait=null;
    }
    const tick=state.time||0;
    if(floorPicker){
      floorPicker.hidden=display!=='Simulation'||p.environment!=='Campus'||!renderer||!!inside;
      if(follow||state.guide||touring)floorPicker.value='0';
      slice=floorPicker.hidden?0:Number(floorPicker.value);
      baseY=slice?(slice-1)*Campus.height:0;
      floorPlanes[0].constant=.33-baseY;
      floorPlanes[1].constant=baseY+Campus.height-.35;
      if(renderer)renderer.clippingPlanes=slice?floorPlanes:unclipped;
    }
    if(display==='Blueprint'){
      blueprint.draw(p,state,selected,mode,lighting.config.labels,draw);
      return;
    }
    const immersive=display==='Immersive';
    if(immersive){
      const running=!!state.tracing||playing;
      if(running)stopPreview();
      $('pulses').disabled=running;
      $('pulses').hidden=!lines.size;
      if(!beads.visible){
        const text=running?'Traffic playing':'Preview packets';
        if($('pulses').textContent!==text)$('pulses').textContent=text;
      }
    }
    const span=immersive?Campus.scale(p.environment):1;
    scene.scale.set(span,1,span);
    monitor?.paint(state,lighting.level());
    root.classList.toggle('sunlit',lighting.config.light==='Daylight');
    for(const item of packets.values()){item.body.visible=false;item.tag.hidden=true;item.tail.visible=false}
    for(const item of lines.values())cableShape(item);
    circuit.visible=!!inside;
    grid.visible=!inside&&!shell;
    if(shell){
      shell.visible=!inside;
      if(shell.userData.square)shell.userData.square.visible=!immersive;
      if(shell.userData.interior&&shell.userData.interior.visible!==immersive){
        shell.userData.interior.visible=immersive;
        renderer.shadowMap.needsUpdate=true;
      }
    }
    for(const [id,{body,n,rotor,lamp}] of models){
      body.scale.set(1/span,1,1/span);
      const desk=body.userData.desk;
      if(desk?.userData.toys){
        desk.userData.chair.position.x=immersive?1.14:0;
        desk.userData.toys.group.visible=immersive&&walk.camera.position.distanceToSquared(body.position)<64;
      }
      body.visible=!inside&&(!body.userData.counter||drag?.id===id);
      if(rotor)rotor.rotation.z=tick*.48;
      lamp.visible=[...state.flights.values()].some(f=>f.to===id||f.from===id)&&Math.floor(tick*3)%2===0;
    }
    for(const {id,from,to,f,phase} of state.flights.values()){
      if(immersive&&beads.visible)continue;
      if(state.guide&&id!==1)continue;
      if(!packets.has(id)){
        const body=new T.Mesh(rounded,gold);
        body.scale.set(.32,.32,.38);scene.add(body);
        const tag=label(id,'packet',id);
        tag.title='Track packet '+id;
        const tail=new T.Mesh(block,trail);body.add(tail);
        tail.scale.set(.3,.3,1.35);tail.position.z=-1.1;
        const aura=lighting.halo(0xffb438,5.8,.82);
        body.add(aura);
        packets.set(id,{body,tag,tail,aura});
      }
      const {body,tag}=packets.get(id);
      const [message,reverse]=Engine.protocols[Engine.streamFor(p,id).protocol][phase];
      const excess=state.flagged?.has(id)??(id>state.visitorCount);
      const aura=packets.get(id).aura;
      aura.visible=lighting.config.glow&&lighting.level()>0&&!excess&&!reverse;
      tag.classList.toggle('excess',excess);
      body.material=excess?alertPacket:reverse?reply:gold;
      body.scale.setScalar(immersive?.41:state.guide?(previewOnly?.59:.45):.32);
      tag.classList.toggle('reply',reverse);
      tag.title=message+' #'+id+' · '+models.get(from).n.ip+' → '+models.get(to).n.ip;
      const {curve,l}=lines.get(Engine.key(from,to));
      const gap=state.guide?0:Math.min(.35,1.13/curve.getLength()),dir=l.a===from?1:-1;
      const progress=gap+(1-2*gap)*(dir===1?f:1-f);
      body.position.copy(curve.getPointAt(progress));body.position.y+=immersive?.54:.29;
      // Lift the marker onto each chassis at a handoff, keeping the path continuous.
      if(state.guide){
        for(const [id,distance] of [[from,f],[to,1-f]]){
          const endpoint=models.get(id);
          const lift=heights[endpoint.n.type]+endpoint.body.position.y+endpoint.unit.position.y+.36;
          const u=Math.min(1,distance*curve.getLength()/1.45);
          body.position.y+=(lift-body.position.y)*(1-u*u*(3-2*u));
        }
      }
      body.lookAt(body.position.clone().addScaledVector(curve.getTangentAt(progress),dir));
      packets.get(id).tail.visible=true;
      body.visible=!inside&&mode==='select';tag.hidden=!body.visible;
    }
    if(!state.flights.has(follow)||state.guide)follow=null;
    frame();
    reserved.length=0;
    const tracked=state.flights.get(1);
    const route=state.guide&&state.records.get(1)?.path;
    const record=state.records.get(1);
    const head=tracked?packets.get(1)?.body.position:
      route&&record.event.type==='deliver'?models.get(route.at(-1)).body.position:null;
    const campus=p.environment==='Campus';
    const office=(p.environment==='Office'||campus)&&!inside;
    const fullTower=campus&&shell?.userData.tower?.visible&&!immersive&&!top&&!slice;
    signs.forEach((tag,i)=>{
      const level=floorNumbers[i];
      tag.hidden=!office||!!follow||previewOnly||immersive||!!slice||(!campus&&i>=kits.areas.length)||(i>=5&&!fullTower);
      if(campus&&top&&i===0)tag.hidden=true;
      if(tag.hidden)return;
      const shortcut=!!(fullTower&&level&&!state.guide);
      tag.classList.toggle('floorShortcut',shortcut);
      if(tag.tagName==='BUTTON')tag.tabIndex=shortcut?0:-1;
      const roomText=(campus?Campus.areas:kits.areas)[i];
      const caption=shortcut?(w<500?level+'F':roomText):roomText;
      if(tag.textContent!==caption)tag.textContent=caption;
      tag.title=shortcut?'View '+roomText:'';
      const anchor=shell?.userData.anchors?.[i]||V((i-1)*6,0,-5.6);
      const sign=anchor.clone();
      if(fullTower&&level)sign.set(-11.8,(level-1)*Campus.height+2.55,3.95);
      if(!shell?.userData.wall.visible&&!campus){sign.y=.25;sign.z+=.62}
      const pixel=project(sign);
      const pad=Math.min(w/2,tag.offsetWidth/2+6);
      if(fullTower&&level){
        pixel.x-=pad+6;
        const midY=project(V(-11.8,Campus.height*2,3.95)).y;
        pixel.y=midY+(2.5-level)*Math.max(31,Math.abs(pixel.y-midY)/Math.abs(2.5-level));
      }
      tag.style.left=T.MathUtils.clamp(pixel.x,pad,w-pad)+'px';
      tag.style.top=Math.max(79,pixel.y)+'px';
      if(campus&&!tag.hidden)reserved.push({left:parseFloat(tag.style.left),cy:parseFloat(tag.style.top),width:tag.offsetWidth});
      if(pixel.x< -32||pixel.x>w+32||pixel.y<0||pixel.y>h-30)tag.hidden=true;
      tag.classList.toggle('lit',!!state.guide&&head&&(campus?Campus.zone({x:head.x,z:head.z,floor:1+Math.max(0,Math.round(head.y/Campus.height))}):kits.zone(head.x))===i);
    });
    if(fallback)fallback.clearRect(0,0,w,h);
    ring.visible=false;
    for(const [id,item] of lines){
      const {l,body,core,tag}=item;
      const a=models.get(l.a).body.position,b=models.get(l.b).body.position;
      const down=state.failed.has(id),chosen=selected===id;
      const live=state.guide?tracked?.link===id:[...state.flights.values()].some(f=>f.link===id);
      const color=down?0xff635d:chosen?0xffffff:live?(state.guide?0xffdd66:0x62ffca):l.medium==='Fiber'?0xffba5b:l.medium==='Wi-Fi'?0xd49aff:0x77c2fb;
      body.visible=!inside;
      // The small plug assemblies disappear at distance, the full cable stays visible.
      if(!item.dots)for(const end of item.ends){
        end.visible=!immersive||walk.camera.position.distanceToSquared(end.position)<64;
      }
      core.material.color.setHex(color);
      const hidden=!!inside||immersive||(!down&&!chosen&&mode!=='connect')||!inSlice(item.curve.getPointAt(.5));
      if(tag.hidden!==hidden)tag.hidden=hidden;
      if(!hidden){
        tag.classList.toggle('down',down);
        const label=down?'Down':l.ms+' ms';
        if(tag.textContent!==label)tag.textContent=label;
        place(tag,item.curve.getPointAt(.5),15);
      }
      if(fallback){
        fallback.beginPath();
        for(const pt of item.curve.getPoints(30)){
          const pixel=project(pt);fallback.lineTo(pixel.x,pixel.y);
        }
        fallback.lineWidth=4;fallback.strokeStyle=core.material.color.getStyle();fallback.stroke();
      }
    }
    for(const [id,{body,tag,n}] of models){
      if(!onFloor(n)){tag.hidden=true;continue}
      const chosen=state.guide?(tracked?.to??(state.records.get(1)?.event.type==='deliver'?route?.at(-1):null))===id:id===selected;
      if(!chosen&&mode==='select'&&!follow&&campus&&
        (immersive&&body.userData.counter||fullTower&&Campus.main(n)&&zoom<1.32)){tag.hidden=true;continue}
      if(inside||(previewOnly&&renderer&&!state.showLabels)||(!previewOnly&&!lighting.config.labels&&mode==='select')){tag.hidden=true;continue}
      if(immersive){
        const pos=body.position.clone();
        pos.y+=heights[n.type]+models.get(id).unit.position.y+.28;
        const v=pos.clone().multiply(scene.scale).project(camera);
        tag.hidden=!walk.sameFloor(n)||Math.abs(v.x)>.86||Math.abs(v.y)>.78||Math.abs(v.z)>1||walk.camera.position.distanceTo(pos)>8.3||!!shift?.obscured(n.id);
        tag.setAttribute('aria-pressed',chosen);
        if(!tag.hidden)place(tag,pos,0);
        continue;
      }
      if(chosen){ring.visible=true;ring.position.copy(body.position);ring.position.y+=.032}
      tag.setAttribute('aria-pressed',chosen);

      if(campus&&!slice&&w<610&&zoom<1.36&&mode==='select'&&!chosen&&!follow){tag.hidden=true;continue}
      deviceTag(tag,body.position,n);
      if(fallback){
        const {x,y}=project(body.position);
        fallback.fillStyle=chosen?'#68ebc9':'#8cb6ce';fallback.fillRect(x-18,y-13,36,26);
        fallback.fillStyle='#0c151e';fallback.textAlign='center';fallback.fillText(n.type.slice(0,3),x,y+4);
      }
    }
    for(const [id,item] of packets)if(item.body.visible){
      if(!inSlice(item.body.position)){item.tag.hidden=true;continue}
      if(immersive){
        const v=item.body.position.clone().multiply(scene.scale).project(camera);
        const eye=walk.camera.position;
        const behindLift=campus&&Campus.atLift(eye.x,eye.z)&&item.body.position.z< -3.82;
        item.tag.hidden=behindLift||eye.distanceToSquared(item.body.position)>100||Math.abs(v.x)>1||Math.abs(v.y)>1||Math.abs(v.z)>1||!walk.sameFloor(models.get(state.flights.get(id).from).n);
        if(item.tag.hidden)continue;
      }
      item.tag.setAttribute('aria-pressed',follow===id);
      const {x,y}=project(item.body.position);
      const offsets=w<510?[0,-17,17]:[-15,-30,10];
      const dy=offsets.find(d=>freeAt(x,y+d,22))??offsets[0];
      place(item.tag,item.body.position,dy);
      reserved.push({left:x,cy:y+dy,width:22});
    }
    if(inside){
      const links=[...lines].filter(([,item])=>[item.l.a,item.l.b].includes(inside));
      const online=links.filter(([id])=>!state.failed.has(id)).length;
      const queued=links.reduce((n,[id])=>n+(state.queues[id]||0),0);
      const forwarding=[...state.flights.values()].filter(f=>f.from===inside).map(f=>'#'+f.id);
      fan.rotation.z=tick*.7;
      boardParts.forEach(({btn,pos},i)=>{place(btn,pos,i===1?-30:16);btn.setAttribute('aria-pressed',part===i)});
      title.textContent=models.get(inside).n.name+' · '+boardParts[part].btn.textContent;
      readout.textContent=[
        online+' of '+links.length+' attached links are up. Each cable shares one queue in both directions.',
        'Packets leaving this router: '+(forwarding.join(', ')||'none')+'. Paths are chosen at injection.',
        queued+' packets waiting across '+links.reduce((sum,[,item])=>sum+item.l.limit,0)+' shared slots.'
      ][part];
    }
    if(renderer)renderer.render(scene,camera);
    if(immersive){
      const pose=toys.pose(observer);
      if(lighting.config.arms||pose?.mount)people.paint(renderer,walk,w/h,pose,lighting.config.arms);
    }
  }
  function hit(x,y){
    const radius=Math.max(1.12,half*27/h);
    let best=Infinity,target;
    for(const [id,{body,n}] of models){
      if(!onFloor(n))continue;
      const topPoint=body.position.clone();topPoint.y+=heights[n.type]+models.get(id).unit.position.y;
      const a=project(body.position),b=project(topPoint);
      const d=Math.hypot(x-a.x,y-Math.max(b.y,Math.min(y,a.y)));
      if(d<radius*h/(2*half)&&d<best){best=d;target=id}
    }
    if(target)return target;
    for(const [id,{curve}] of lines){
      let d=Infinity;
      for(let i=0;i<=28;i++){
        const pt=curve.getPoint(i/28);
        if(!inSlice(pt))continue;
        const v=project(pt);
        d=Math.min(d,Math.hypot(x-v.x,y-v.y)*2*half/h);
      }
      if(d<Math.max(.32,half*20/h)&&d<best){best=d;target=id}
    }
    return target;
  }
  const snap=v=>Math.min(50,Math.max(-50,Math.round(v*4)/4));
  function position(x,y){
    if(display==='Blueprint')return blueprint.position(x,y);
    const box=canvas.getBoundingClientRect(),v=ground(x-box.left,y-box.top);
    return {x:snap(v.x),z:snap(v.z),...(slice?{floor:slice}:{})};
  }
  function orbit(dx,dy){
    top=false;
    yaw+=dx;pitch=T.MathUtils.clamp(pitch+dy,.32,1.45);
    draw();
  }
  if(previewOnly){
    new ResizeObserver(draw).observe(root);
    return {build,update(s){state=s;mode='select';draw()},available:!!renderer};
  }
  canvas.onpointerdown=e=>{
    if(display==='Immersive'){walk.down(e);return}
    if(drag||inside||e.button!==0)return;
    if(touring)tour();
    const id=hit(e.offsetX,e.offsetY);
    drag={id,x:e.offsetX,y:e.offsetY,start:ground(e.offsetX,e.offsetY),yaw,pitch,ptr:e.pointerId};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(display==='Immersive'){walk.move(e);return}
    if(!drag){canvas.style.cursor=mode!=='select'?'crosshair':hit(e.offsetX,e.offsetY)?'pointer':'grab';return}
    if(drag.ptr!==e.pointerId)return;
    const dx=e.offsetX-drag.x,dy=e.offsetY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dy)<5)return;
    drag.moved=true;
    if(mode!=='select'||follow)return;
    const m=models.get(drag.id);
    if(m){
      const delta=ground(e.offsetX,e.offsetY).sub(drag.start);
      preview={x:snap(m.n.x+delta.x),z:snap(m.n.z+delta.z)};
      m.body.position.set(preview.x,p.environment==='Campus'?Campus.level({...m.n,...preview}):0,preview.z);
      if(renderer)renderer.shadowMap.needsUpdate=true;
      draw();
    }else if(!top){yaw=drag.yaw;pitch=drag.pitch;orbit(-dx*.008,dy*.008)}
  };
  function release(e,cancel){
    if(display==='Immersive'){
      if(walk.up(e)&&!cancel){
        ray.setFromCamera({x:e.offsetX*2/w-1,y:1-e.offsetY*2/h},camera);
        if(!$('browseBooks').hidden){
          const hit=ray.intersectObjects(shell.userData.spines,false)[0];
          if(hit){walk.stop();return Reading.read(hit.object.userData.book)}
        }
        const actor=people.pick(ray);
        if(actor)return conversations.open(actor);
        toys.tap(e,camera);
      }
      return;
    }
    if(!drag||drag.ptr!==e.pointerId)return;
    const {id,moved}=drag, point=preview;
    drag=preview=null;
    if(point){
      const m=models.get(id);
      m.body.position.set(m.n.x,p.environment==='Campus'?Campus.level(m.n):0,m.n.z);
      if(!cancel)onMove(id,point);
      draw();
    }else if(!cancel&&(!moved||mode!=='select')){
      onPick(!id?'ground':typeof id==='number'?'device':'link',id,position(e.clientX,e.clientY));
    }
  }
  canvas.ondblclick=e=>{
    if(display==='Immersive')return;
    const id=hit(e.offsetX,e.offsetY);
    if(!inside&&renderer&&models.get(id)?.n.type==='Router')interior(id);
  };
  canvas.onpointerup=e=>release(e,false);
  canvas.onlostpointercapture=e=>release(e,true);
  function scale(f){
    if(display==='Blueprint')return blueprint.scaleBy(f);
    if(display==='Immersive')return;
    zoom=T.MathUtils.clamp(zoom*f,.5,3);draw();
  }
  canvas.onwheel=e=>{e.preventDefault();scale(e.deltaY>0?.9:1.1)};
  canvas.onkeydown=e=>{
    if(display==='Immersive')return;
    const keys={ArrowUp:[0,.1],ArrowDown:[0,-.1],ArrowLeft:[-.1,0],ArrowRight:[.1,0]};
    if(keys[e.key]){e.preventDefault();orbit(...keys[e.key])}
  };
  new ResizeObserver(draw).observe(root);
  return {environment,tour,interior,build,position,setDisplay,stopPreview,redraw:draw,
    get focusedFloor(){return slice},
    travel(label){walk.meet(label)},
    visit(id){walk.visit(id)},
    config:lighting.config,
    configure(key){
      lighting.save();
      if(key==='quality'||key==='light'){w=0;environment(true)}
      draw();
    },
    area(id){return p.environment==='Campus'?Campus.areas[Campus.zone(models.get(id).n)]:kits.areas[kits.zone(models.get(id).body.position.x)]},
    thumbnail,scale,available:!!renderer,
    update(s,id,tool){
      state=s;selected=id;mode=tool;
      if(shift&&!s.tracing)for(const {body,n} of models.values())body.userData.updateMail?.(shift.mail(n));
      draw();
    },
    follow(id){if(inside)interior(null);if(touring)tour();follow=display==='Simulation'&&id!==follow?id:null;draw()},
    reset(){
      if(display==='Immersive')return walk.jump();
      if(display==='Blueprint')return blueprint.scaleBy(0);
      floorPicker.value='0';
      interior(null);fitNodes=p.nodes.map(({x,z})=>({x,z}));zoom=1;follow=null;yaw=-.27;pitch=.79;draw()
    },
    toggle(){if(touring)tour();interior(null);top=!top;draw();return top}
  };
}
