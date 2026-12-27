// Local practice and ticket repairs share the same physical interlocks.
// Only the ticket queue can award XP.
const PCRepair=(()=>{
  const cases={
    ram:['Half the memory','Two 8 GB modules are installed. The PC reports only 8 GB.','Slot B does not respond. Check the memory latch.','16 GB detected. Both modules passed the memory test.'],
    ssd:['No boot device','The machine powers up but cannot find its operating system.','The M.2 drive is missing from the storage list. Check its connector.','The original SSD is detected. The desktop loads.'],
    fan:['Thermal shutdown','The computer shuts down under load. The case feels hot.','The powered case fan reads 0 RPM. Replace the stalled fan.','The replacement fan spins at 1,200 RPM. Temperature holds at 43 °C.']
  };
  const screws=['tl','tr','bl','br'],mounts=['f1','f2','f3','f4'];
  const labels={tl:'Top left',tr:'Top right',bl:'Bottom left',br:'Bottom right',
    f1:'Fan NW',f2:'Fan NE',f3:'Fan SW',f4:'Fan SE',cover:'Side panel',ram:'RAM · B',clip:'RAM latch',
    ssd:'M.2 SSD',bolt:'Drive screw',fan:'Case fan',plug:'Fan lead'};
  const notes={
    ram:'RAM holds the work running right now. Align the notch with the ridge in slot B, then seat the module evenly.',
    clip:'A latch holds the memory against the socket contacts. Closing it alone cannot reseat a loose module.',
    ssd:'The SSD keeps files when the PC is off. Reconnect the gold edge before securing the free end.',
    bolt:'This small screw holds the M.2 drive flat. The socket at the other end carries the data.',
    fan:'The case fan moves hot air out. A stalled fan needs a replacement, even if its cable is connected.',
    plug:'The fan lead supplies power and reports speed to the motherboard.',
    cover:'The panel protects the components. Replace it before reconnecting power.'
  };
  function create(fault){
    const out=new Set();
    let phase='intake',fixed=false;
    if(fault==='ram')out.add('clip');
    const all=ids=>ids.every(id=>out.has(id));
    const intact=()=>!out.size;
    function controls(){
      if(phase==='intake')return ['test'];
      if(phase==='diagnose')return ['checkRam','checkSsd','checkFan'];
      if(phase==='running')return ['off'];
      if(phase==='off')return ['unplug'];
      if(phase==='disconnected')return ['ground'];
      if(phase==='closed')return ['power'];
      if(phase==='boot')return ['verify'];
      if(phase!=='service')return [];
      if(!out.has('cover'))return [...screws,...(all(screws)?['cover']:[]),
        ...(screws.every(k=>!out.has(k))&&fixed&&intact()?['connect']:[])];
      const keys=['clip','bolt','plug'];
      if(out.has('clip'))keys.push('ram');
      if(out.has('bolt'))keys.push('ssd');
      if(out.has('plug')){
        keys.push(...mounts);
        if(all(mounts))keys.push('fan');
      }
      if(!out.has('ram')&&!out.has('ssd')&&!out.has('fan')&&!out.has('clip')&&!out.has('bolt')&&
         !out.has('plug')&&mounts.every(k=>!out.has(k))&&fixed)keys.push('cover');
      return keys.filter(k=>!(k==='clip'&&out.has('ram')||k==='bolt'&&out.has('ssd')||
        k==='plug'&&mounts.some(m=>out.has(m))||mounts.includes(k)&&out.has('fan')));
    }
    function title(k){
      const names={checkRam:'Memory module',checkSsd:'Storage drive',checkFan:'Cooling fan',test:'Run diagnostics',off:'Shut down',unplug:'Unplug power',ground:'Attach anti-static strap',
        connect:'Reconnect power',power:'Power on',verify:'Run final tests'};
      if(names[k])return names[k];
      const pair={clip:['Open','Lock'],plug:['Unplug','Connect'],ram:['Remove','Reseat'],ssd:['Remove','Reseat'],
        fan:['Remove',fault==='fan'&&!fixed?'Fit new':'Reinstall'],cover:['Lift','Replace']};
      const verb=(pair[k]||['Unscrew','Tighten'])[+out.has(k)];
      return verb+' '+labels[k];
    }
    function next(){
      if(phase==='diagnose')return null;
      if(phase!=='service')return controls()[0];
      if(!out.has('cover')){
        if(fixed)return screws.find(k=>out.has(k))||'connect';
        return screws.find(k=>!out.has(k))||'cover';
      }
      if(!fixed){
        if(fault==='fan')return !out.has('plug')?'plug':mounts.find(k=>!out.has(k))||'fan';
        const lock=fault==='ram'?'clip':'bolt';
        return out.has(lock)?fault:lock;
      }
      return ['ram','ssd','fan','clip','bolt',...mounts,'plug','cover'].find(k=>out.has(k));
    }
    function act(key){
      if(!controls().includes(key))return false;
      if(phase==='diagnose'){
        if(key.slice(5).toLowerCase()!==fault)return false;
        phase='running';return true;
      }
      const transitions={test:'diagnose',off:'off',unplug:'disconnected',ground:'service',connect:'closed',power:'boot',verify:'passed'};
      if(transitions[key])phase=transitions[key];
      else if(out.has(key)){
        out.delete(key);
        if(key===fault)fixed=true;
      }else out.add(key);
      return true;
    }
    const tip=()=>({
      intake:cases[fault][1],diagnose:({
        ram:'Slot A reads 8 GB. Slot B reads empty, but a second stick is visible. Which component needs attention?',
        ssd:'Memory passed. The storage list is empty and startup stops. Which component stores the operating system?',
        fan:'Temperature rises while the case fan reports zero revolutions per minute (RPM). Which component failed?'
      })[fault],running:cases[fault][2]+' Shut down before opening the case.',
      off:'Shut down does not disconnect standby power. Unplug the machine.',
      disconnected:'Use the bench grounding strap to protect sensitive parts from static discharge.',
      closed:'The panel is secured and power is connected. Start the PC.',
      boot:'Startup complete. Repeat the failed test to prove the repair.',
      passed:cases[fault][3]
    })[phase]||notes[next()]||(mounts.includes(next())?'Support the fan as you turn its four screws.':
      fixed?'Secure all four corners before reconnecting power.':'Use the Phillips driver on each corner screw to release the panel.');
    return {fault,out,controls,act,title,next,tip,get phase(){return phase},get fixed(){return fixed}};
  }
  return {create,cases,labels};
})();
if(typeof module!=='undefined')module.exports=PCRepair;

// Draw on demand. Fixed hardware is batched per moving group.
function pcAssembly(T,canvas,model){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,3,-3,.1,50);
  const root=new T.Group(),parts={},pins={},geometry=[new T.BoxGeometry(),new T.CylinderGeometry(1,1,1,24).rotateX(Math.PI/2)];
  const mat=new T.MeshStandardMaterial({roughness:.48,metalness:.24});
  const light=new T.DirectionalLight(0xffefd8,2.8),rim=new T.DirectionalLight(0x82caff,2.1);
  light.position.set(-3,5,6);rim.position.set(4,-3,1);
  scene.add(root,light,rim,new T.HemisphereLight(0xddefff,0x8994ae,1.7));
  const v=(...a)=>new T.Vector3(...a);
  const black=0x101922,steel=0x8fa8b8,slate=0x34475c,white=0xe2eaf1,
    copper=0xd8a15f,gold=0xffb536,mint=0x42e4c2,pcb=0x116957;
  function piece(id,x,y,z,build,parent=root){
    const group=new T.Group(),lists=[[],[]];
    group.position.set(x,y,z);parent.add(group);
    if(id){parts[id]=group;pins[id]=v()}
    function add(t,c,x,y,z,w,h,d,a=0){
      lists[t].push([new T.Color(c),new T.Matrix4().makeRotationZ(a).scale(v(w,h,d)).setPosition(x,y,z)]);
    }
    build((...a)=>add(0,...a),(c,x,y,z,r,d)=>add(1,c,x,y,z,r,r,d));
    lists.forEach((list,t)=>{
      if(!list.length)return;
      const mesh=new T.InstancedMesh(geometry[t],mat,list.length);
      list.forEach(([c,m],i)=>{mesh.setColorAt(i,c);mesh.setMatrixAt(i,m)});
      group.add(mesh);
    });
    group.userData.home=group.position.clone();
    return group;
  }
  piece('',0,0,0,(b,c)=>{
    b(black,0,0,-.46,6.56,4.64,.35);
    b(0x173944,.77,.23,-.22,4.48,3.76,.13);
    for(const s of [-1,1]){
      b(slate,0,s*2.26,.15,6.56,.14,1.27);
      b(slate,s*3.2,0,.15,.14,4.4,1.27);
      b(black,s*2.56,-2.41,-.2,.68,.18,.7);
      b(steel,s*3.2,0,.79,.025,4.39,.02);
    }
    for(let j=0;j<32;j++){
      const y=-1.48+j*.11;
      b(0x38626b,.69,y,-.14,4.01,.014,.014);
      c(copper,-1.2+j*.123,y,-.125,.024,.02);
    }
    // CPU cooler, voltage regulators and a fixed memory module.
    b(black,-.26,.81,.02,1.71,1.67,.32);
    for(let i=0;i<18;i++)b(steel,-1.01+i*.088,.81,.26,.041,1.54,.21);
    c(slate,-.26,.81,.38,.596,.14);c(black,-.26,.81,.46,.53,.03);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      b(0x638297,-.26+.33*Math.cos(a),.81+.33*Math.sin(a),.49,.34,.116,.025,a+.55);
      c(steel,.87,1.7-i*.231,.08,.084,.26);
    }
    c(steel,-.26,.81,.512,.174,.055);
    for(const x of [1.42,2.23]){
      b(black,x,.89,.015,.43,2.09,.22);
      b(steel,x,.89,.135,.067,1.96,.021);
    }
    b(black,.16,-.98,.024,2.65,.78,.15);
    b(steel,-1.16,-.98,.16,.21,.79,.26);
    b(slate,-2.3,-1.47,.02,1.59,1.22,.56);
    for(let i=0;i<11;i++)b(black,-2.3,-1.94+i*.092,.31,1.39,.04,.03);
    for(let i=0;i<3;i++)b([gold,black,mint][i],.14,-1.96+i*.095,.01,3.19,.071,.13);
    b(black,2.29,-1.01,.09,1.19,1.18,.34);
    for(let i=0;i<8;i++)b(steel,1.84+i*.126,-1.01,.28,.053,.89,.05);
  });
  function memory(b){
    b(pcb,0,0,0,.31,1.81,.24);
    for(let i=0;i<7;i++)b(black,0,-.724+i*.24,.14,.243,.186,.065);
    b(white,0,.26,.18,.222,.54,.025);
    b(mint,0,-.86,.164,.294,.046,.023);
  }
  piece('',1.42,.89,.29,memory);
  piece('ram',2.23,.89,.29,memory);
  piece('clip',2.23,-.13,.32,b=>{b(gold,0,0,0,.46,.18,.27);b(black,0,0,.14,.21,.032,.02)});
  piece('ssd',.17,-.98,.22,b=>{
    b(pcb,0,0,0,2.5,.66,.085);
    for(let i=0;i<4;i++)b(black,-.89+i*.52,0,.074,.463,.467,.079);
    b(white,.19,0,.13,1.04,.412,.03);
    for(let i=0;i<16;i++)b(black,-.24+i*.039,0,.15,.012+(i%3)*.006,.29,.02);
    b(gold,.586,0,.15,.135,.29,.02);
  });
  piece('fan',-2.25,.88,.14,(b,c)=>{
    b(black,0,0,0,1.68,1.68,.38);
    c(steel,0,0,.21,.778,.049);c(black,0,0,.25,.735,.06);
    for(let i=0;i<11;i++){
      const a=i*2*Math.PI/11;
      b(0x44788a,.46*Math.cos(a),.46*Math.sin(a),.301,.46,.14,.05,a+.48);
    }
    c(mint,0,0,.33,.24,.06);c(black,0,0,.38,.186,.048);
  });
  piece('plug',-1.61,-.37,.22,b=>{
    for(let i=0;i<3;i++)b([gold,black,0xd85240][i],-.32,.145+.052*i,0,.84,.038,.061,-.4);
    b(white,.05,0,0,.37,.2,.21);
  });
  piece('cover',0,0,.88,(b,c)=>{
    b(0x26394e,0,0,0,6.52,4.54,.151);
    for(const s of [-1,1])b(steel,0,s*2.16,.082,6.18,.026,.018);
    for(let i=0;i<11;i++)for(let j=0;j<9;j++)
      c(black,-2.46+i*.181,-.81+j*.199+(i%2)*.095,.083,.064,.018);
    b(black,1.35,.03,.087,2.81,1.19,.03);
    b(mint,.13,.03,.11,.048,.89,.03);
    for(let j=0;j<5;j++)b(j===0?mint:steel,1.34,.346-.156*j,.121,1.92-j*.245,.059,.03);
    b(gold,2.45,-.294,.13,.16,.16,.022);
  });
  pins.cover.set(.2,-.94,.1);
  function screw(id,x,y,z,r){
    piece(id,x,y,z,(b,c)=>{
      c(steel,0,0,0,r,.083);
      b(black,0,0,.047,r*1.45,r*.3,.025);b(black,0,0,.048,r*.3,r*1.45,.025);
    });
  }
  ['tl','tr','bl','br'].forEach((id,i)=>{
    const a=i%2?1:-1,d=i<2?1:-1;
    screw(id,2.94*a,1.93*d,1.01,.126);
    screw('f'+(i+1),-2.25+.702*a,.88+.702*d,.446,.085);
  });
  screw('bolt',1.32,-.98,.41,.099);
  const driver=piece('',0,0,0,(b,c)=>{
    c(steel,0,0,.36,.044,.72);c(black,0,0,.74,.131,.16);
    c(gold,0,0,1.13,.153,.65);c(black,0,0,1.5,.16,.126);
    b(steel,0,0,1.57,.218,.039,.018);
  });
  driver.visible=false;driver.rotation.y=.46;
  const allScrews=['tl','tr','bl','br','bolt','f1','f2','f3','f4'];
  function pose(id,t){
    const g=parts[id];
    g.position.copy(g.userData.home);g.rotation.set(0,0,0);g.visible=true;
    if(id==='clip'){g.rotation.z=t*.87;g.position.y-=.16*t}
    else if(id==='plug'){g.position.y-=.32*t;g.position.x-=.36*t;g.rotation.z=-.24*t}
    else{
      if(allScrews.includes(id)){
        g.rotation.z=t*4*Math.PI;g.position.z+=.44*t;
      }else if(id==='cover'){g.position.z+=t*.88;g.position.x+=7*t*t}
      else{g.position.z+=t*.83;g.position.y+=t*t*3.9}
      g.visible=t<1;
    }
    if(!model.fixed&&id===model.fault){
      if(id==='ram'){g.rotation.x=.18;g.position.z+=.1}
      if(id==='ssd'){g.position.x+=.16;g.rotation.y=.14}
    }
  }
  let yaw=-.19,pitch=.16,zoom=1;
  function render(action,progress=1){
    for(const id in parts){
      const t=action===id?progress:1;
      pose(id,model.out.has(id)?t:1-t);
    }
    // X-ray view during diagnostics and power-on tests only.
    if(['diagnose','running','boot','passed'].includes(model.phase)){
      parts.cover.visible=false;
      for(const id of ['tl','tr','bl','br'])parts[id].visible=false;
    }


    driver.visible=progress<1&&allScrews.includes(action);
    if(driver.visible){
      driver.position.copy(parts[action].position);
      driver.rotation.z=parts[action].rotation.z;
    }
    const w=canvas.clientWidth,h=canvas.clientHeight,ratio=w/h;
    if(!w||!h)return;
    const density=Math.min(devicePixelRatio,1.6);
    if(renderer.getPixelRatio()!==density)renderer.setPixelRatio(density);
    if(canvas.width!==Math.floor(w*density)||canvas.height!==Math.floor(h*density))renderer.setSize(w,h,false);
    const half=Math.max(2.98,3.91/ratio)/zoom;
    Object.assign(camera,{left:-half*ratio,right:half*ratio,top:half,bottom:-half});
    camera.position.z=14;camera.updateProjectionMatrix();
    root.rotation.set(pitch,yaw,0,'YXZ');
    renderer.render(scene,camera);
  }
  const ray=new T.Raycaster();
  return {
    render,
    rotate(dx,dy){yaw=T.MathUtils.clamp(yaw+dx*.009,-1.25,1.25);pitch=T.MathUtils.clamp(pitch+dy*.009,-1,1)},
    zoom(f){zoom=f?T.MathUtils.clamp(zoom*f,.72,1.65):1;if(!f){yaw=-.19;pitch=.16}},
    point(id){return parts[id].localToWorld(pins[id].clone()).project(camera)},
    hit(x,y){
      ray.setFromCamera({x,y},camera);
      const candidates=model.controls().filter(k=>parts[k]&&parts[k].visible);
      const hits=ray.intersectObjects(candidates.map(k=>parts[k]),true);
      return hits.length&&candidates.find(k=>parts[k]===hits[0].object.parent);
    },
    dispose(){
      root.traverse(m=>{if(m.isInstancedMesh)m.dispose()});
      geometry.forEach(g=>g.dispose());mat.dispose();renderer.dispose();
    }
  };
}

function openPCRepair(fault='ram',onVerified){
  const dialog=document.createElement('dialog');
  dialog.className='pcLab';dialog.setAttribute('aria-label','3D PC repair');
  dialog.innerHTML=`<div class="pcHeader"><div><small>PACKETVERSE   /   SERVICE BAY</small><h2>3D PC repair</h2></div>
    <select aria-label="Practice fault"></select><button aria-label="Close 3D repair">×</button></div>
    <div class="pcLayout"><div class="pcView">
      <canvas aria-label="PC chassis. Drag to rotate or use the part buttons."></canvas>
      <div class="pcTools"><button aria-label="Zoom out">−</button><button>Reset view</button><button aria-label="Zoom in">+</button></div>
      <div class="pcPins"></div><span>Drag to rotate · Tap a part</span></div>
      <section><small class="pcPhase"></small><h3></h3><p role="status"></p>
      <div class="pcActions"></div><div class="pcTray"></div>
      <button class="pcRestart">Restart repair</button></section></div>`;
  document.body.append(dialog);
  const find=q=>dialog.querySelector(q),select=find('select'),canvas=find('canvas'),pins=find('.pcPins'),
    actions=find('.pcActions'),tray=find('.pcTray'),note=find('p');
  for(const [k,c] of Object.entries(PCRepair.cases))select.add(new Option(c[0],k));
  select.value=fault;select.hidden=!!onVerified;
  let state,view,frame,busy=false,start;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function button(parent,text,click){
    const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=click;parent.append(b);return b;
  }
  function paint(key,progress){
    if(!view)return;
    view.render(key,progress);
    for(const b of pins.children){
      const p=view.point(b.dataset.part);
      b.style.left=(p.x+1)*50+'%';b.style.top=(1-p.y)*50+'%';
      b.hidden=busy||Math.abs(p.x)>.95||Math.abs(p.y)>.91;
    }
  }
  function act(k){
    if(busy)return;
    if(!state.act(k)){
      if(state.phase==='diagnose')note.textContent=({
        checkRam:'RAM holds running programs temporarily. ',
        checkSsd:'Storage keeps files after shutdown. ',
        checkFan:'A fan moves heat out of the case. '
      })[k]+state.tip();
      return;
    }
    if(!view||!PCRepair.labels[k]||reduced.matches)return refresh(true);
    busy=true;
    const since=performance.now();
    function tick(t){
      const f=Math.min(1,(t-since)/540);
      paint(k,f*f*(3-2*f));
      if(f<1)frame=requestAnimationFrame(tick);
      else{busy=false;refresh(true)}
    }
    frame=requestAnimationFrame(tick);
  }
  function refresh(focus){
    const passed=state.phase==='passed',next=state.next();
    const phases={intake:'01   /   Diagnose',diagnose:'01   /   Read the results',running:'02   /   Isolate power',off:'02   /   Isolate power',
      disconnected:'02   /   Prepare',service:state.fixed?'04   /   Reassemble':'03   /   Service',
      closed:'05   /   Start up',boot:'05   /   Verify',passed:'✓   Test passed'};
    find('.pcPhase').textContent=phases[state.phase];
    find('h3').textContent=PCRepair.cases[state.fault][0];
    find('.pcView span').textContent=['diagnose','running','boot','passed'].includes(state.phase)?
      'X-ray view · Panel installed':'Drag to rotate · Tap a part';
    note.textContent=state.tip();actions.replaceChildren();pins.replaceChildren();tray.replaceChildren();
    if(passed){
      button(actions,onVerified?'Apply to drop-off':'Finish practice',()=>{
        dialog.close();onVerified?.();
      }).className='primary';
    }
    for(const k of state.controls()){
      const b=button(actions,state.title(k),()=>act(k));
      if(k===next)b.className='primary';
      if(!PCRepair.labels[k]||!view)continue;
      const pin=button(pins,k===next?'◆':'•',()=>act(k));
      pin.dataset.part=k;pin.title=state.title(k);pin.tabIndex=-1;
      pin.setAttribute('aria-label',state.title(k)+' in scene');
      if(k===next)pin.className='pcNext';
    }
    const removed=[...state.out].filter(k=>!['plug','clip'].includes(k));
    const screws=removed.filter(k=>!['cover','ram','ssd','fan'].includes(k)).length;
    const items=removed.filter(k=>['cover','ram','ssd','fan'].includes(k)).map(k=>PCRepair.labels[k]);
    if(screws)items.unshift(screws+' screw'+(screws===1?'':'s'));
    tray.textContent=items.length?'Parts tray · '+items.join(' · '):passed?PCRepair.cases[state.fault][1]:
      state.phase==='service'?'Power disconnected · Strap attached':onVerified?'Drop-off · Verify at the desk after repair':'Practice · No XP';
    paint();
    if(focus)(actions.querySelector('.primary')||actions.firstChild)?.focus({preventScroll:true});
  }
  function reset(){
    cancelAnimationFrame(frame);busy=false;view?.dispose();view=null;
    state=PCRepair.create(select.value);
    try{view=pcAssembly(THREE,canvas,state)}catch{
      find('.pcView').hidden=true;
      find('.pcLayout').style.gridTemplateColumns='1fr';
      find('h2').textContent='PC repair · Text mode';
    }
    refresh(false);
  }
  find('.pcHeader button').onclick=()=>dialog.close();
  find('.pcRestart').onclick=select.onchange=reset;
  find('.pcTools').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
    if(busy)return;
    view.zoom([.82,0,1.22][i]);paint();
  });
  canvas.onpointerdown=e=>{
    if(busy||!e.isPrimary)return;
    start={x:e.clientX,y:e.clientY,id:e.pointerId};canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(start?.id!==e.pointerId||busy)return;
    const dx=e.clientX-start.x,dy=e.clientY-start.y;
    if(!start.drag&&Math.hypot(dx,dy)<4)return;
    start.drag=true;start.x=e.clientX;start.y=e.clientY;view.rotate(dx,dy);paint();
  };
  canvas.onpointerup=e=>{
    if(start?.id!==e.pointerId)return;
    if(!start.drag){
      const r=canvas.getBoundingClientRect();
      const k=view.hit((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height);
      if(k)act(k);
    }
    start=null;
  };
  canvas.onpointercancel=()=>{start=null};
  const resize=new ResizeObserver(()=>{if(!busy&&dialog.open)paint()});
  dialog.onclose=()=>{resize.disconnect();cancelAnimationFrame(frame);view?.dispose();dialog.remove()};
  dialog.showModal();reset();resize.observe(canvas);
}
