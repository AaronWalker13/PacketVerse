// Per-renderer assets. Changing display quality never modifies a network.
function makeLighting(T,renderer,scene,key,preview){
  const sky=scene.children.find(n=>n.isHemisphereLight);
  const levels=['Low','Medium','High','Ultra'];
  let config={quality:innerWidth<=820?'Medium':'High',light:'Twilight',labels:true,glow:true,arms:true};
  try{
    const saved=JSON.parse(localStorage.getItem('pv-graphics'));
    if(levels.includes(saved?.quality))config={...config,...saved};
  }catch{}
  const settings=()=>preview?Math.min(1,levels.indexOf(config.quality)):levels.indexOf(config.quality);
  const ambient=new T.Group();scene.add(ambient);
  const rim=new T.DirectionalLight(0x91d9ff,.92);
  rim.position.set(-4,3,-6);ambient.add(rim);
  const panel=document.createElement('canvas');panel.width=panel.height=96;
  const ctx=panel.getContext('2d'),gradient=ctx.createRadialGradient(48,48,0,48,48,48);
  for(const [stop,a] of [[0,1],[.16,.69],[.43,.23],[1,0]])gradient.addColorStop(stop,'rgba(255,255,255,'+a+')');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,96,96);
  const texture=new T.CanvasTexture(panel),materials=new Map();
  function halo(color,diameter,opacity=1){
    const id=color+'-'+opacity;
    if(!materials.has(id))materials.set(id,new T.SpriteMaterial({map:texture,color,transparent:true,
      blending:T.AdditiveBlending,opacity,depthWrite:false}));
    const sprite=new T.Sprite(materials.get(id));
    sprite.scale.setScalar(diameter);return sprite;
  }
  const spotColors=[0xffbf73,0x58edcf,0x54baff];
  const spots=spotColors.map(c=>{
    const l=new T.PointLight(c,12,8,2);ambient.add(l);return l;
  });
  // Reuse the three studio lights at nearby campus fixtures. Positions are in
  // plan units, just like the furniture. The scene applies the campus scale.
  const fixtures=[];
  function lamp(x,y,z,color,power){fixtures.push({x,y,z,color,power,weight:0})}
  for(let floor=0;floor<4;floor++){
    const y=3.72+floor*Campus.height;
    lamp(-9.3,y,-1.68,0xffdfa9,14);
    lamp(-5.8,y,-1.68,0xc7eaff,13);
    lamp(-7.6,y,2.5,0xffedda,11);
  }
  for(const z of [-12,-10.35,-8.7])lamp(-19.52,2.95,z,0xffbf7c,8);
  for(const z of [11.3,15.6,20.3])lamp(-18.5,3.42,z,0xffdea0,17);
  for(const x of [5.6,8.3,10.8])lamp(x,3.65,-.55,0xa4dcff,15);
  for(const z of [-9.3,-5.7,-1.9,1.8])lamp(14.4,4.2,z,0x92dbff,20);
  for(const x of [2,-10]){
    lamp(x,4.6,-21.2,0xffedca,29);
    for(const side of [-1,1])lamp(x+side*2.7,4.5,-17.4,0xbbe6ff,23);
  }
  for(const x of [-10,-4,2,7])lamp(x,3.75,-8.65,0xffd49a,15);
  const lastEye=new T.Vector3();
  let lastBrightness=-1;
  function illuminate(eye,brightness){
    if(!settings()||lastBrightness===brightness&&lastEye.equals(eye))return;
    lastBrightness=brightness;lastEye.copy(eye);
    const {x,y,z}=eye;
    for(const f of fixtures){
      const dy=f.y-y-1.8;
      const distance=(x-f.x)**2+(z-f.z)**2+dy*dy*2;
      f.weight=1-T.MathUtils.smoothstep(distance,3,55);
    }
    fixtures.sort((a,b)=>b.weight-a.weight);
    // Fade a fixture to zero before its slot is reassigned.
    const cutoff=fixtures[spots.length].weight;
    spots.forEach((light,i)=>{
      const f=fixtures[i];
      light.position.set(f.x,f.y,f.z);
      light.color.setHex(f.color);
      light.intensity=f.power*(1.18-.28*brightness)*f.weight*T.MathUtils.smoothstep(f.weight-cutoff,0,.16);
    });
  }
  function setup(p){
    lastBrightness=-1;
    const level=settings(),day=config.light==='Daylight',campus=p.environment==='Campus';
    sky.color.setHex(day?0xfff7dd:0xc7eaff);
    sky.groundColor.setHex(day?0xb9b4bc:0x647693);
    sky.intensity=day?2.03:1.62;
    key.color.setHex(day?0xffedc8:0xfff2de);key.intensity=day?2.65:1.93;
    key.position.set(-9,17,9);
    rim.visible=level>0;
    const positions=campus?[[-8,8.7,-.75],[-5.9,3.6,.3],[8,4,.4]]:[[-6,3,-1],[0,3.5,-2],[6,3,-1]];
    spots.forEach((l,i)=>{
      l.visible=level>=1&&p.environment!=='Grid'&&(!preview||campus);
      l.color.setHex(spotColors[i]);l.position.set(...positions[i]);l.intensity=(day?7:17)*(level===3?1.3:1);
    });
    if(!renderer)return;
    const shadows=level>=2;
    renderer.shadowMap.enabled=key.castShadow=shadows;
    renderer.shadowMap.type=T.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate=false;
    const resolution=level===3?2048:1024;
    if(key.shadow.map&&key.shadow.map.width!==resolution){
      key.shadow.map.dispose();key.shadow.map=null;
    }
    Object.assign(key.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:.25,far:54});
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.mapSize.set(resolution,resolution);
    key.shadow.normalBias=.036;key.shadow.bias=-.00015;
    scene.traverse(m=>{
      if(m.isInstancedMesh&&m.material.isMeshStandardMaterial)m.castShadow=m.receiveShadow=shadows;
    });
    renderer.shadowMap.needsUpdate=shadows;
  }
  return {setup,illuminate,halo,texture,config,level:settings,
    ratio:()=>Math.min(devicePixelRatio*(settings()===3?1.35:1),[.85,1.25,1.75,2.5][settings()]),
    save(){try{localStorage.setItem('pv-graphics',JSON.stringify(config))}catch{}}
  };
}

// Each preset starts in an aisle with a direct sightline to the equipment.
function makeWalkthrough(T,canvas,draw){
  const camera=new T.PerspectiveCamera(68,1,.06,150);
  const held=new Set(),places=$('places');
  const reduced=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
  let stride=0;
  let p,spots,heading,tilt,animation,last,drag,floor=0,roomX,roomZ;
  const hint=$('walkHint'),controls=hint.textContent;
  function locationHint(){
    const {x,z}=camera.position,s=Campus.stairs;
    const forward=Math.sin(heading);
    if(typeof District!=='undefined'&&District.index(x,z)>=0)return District.at(x,z)?.label||'West Quad · Follow the mint path north to the square';
    if(x< -14)return 'Byte Café · Coffee at the counter';
    if(x>11.85)return 'Fiber distribution · Follow blue lights back to the server room';
    if(z< -14)return x< -5?'Operations center · Case room':'Tap a student or the professor to chat';
    if(z< -5)return 'Campus square · T to chat with the guide';
    if(x>.24&&x<4&&z<2.9)return 'Follow the mint lights to the academy';
    if(z>s.front){
      const i=Math.round(floor/Campus.height);
      if(x<=s.top||x>=s.bottom){
        if(i===1)return '2F Design · Outer flight ↑ 3F · Inner flight ↓ 1F';
        if(i===2)return '3F Marketing · Inner flight ↑ 4F · Outer flight ↓ 2F';
        return i===3?'4F landing · Student Services':'1F landing · IT and street exit';
      }
      return z>s.back?'Stairs · Design ↔ Marketing':floor>Campus.height?'Stairs · Marketing ↔ Student Services':'Stairs · IT ↔ Design';
    }
    if(floor>0)return Campus.floorLabel(Math.round(floor/Campus.height))+' · Follow signs to lift or stairs';
    if(x<Campus.crossing.office)return forward<-.8&&z>3.2?'↑ Walk through the automatic door':'1F IT · Amber stairs / Green exit';
    if(x<Campus.crossing.server)return 'Crosswalk · IT ↔ Data center';
    return 'Data center · Return through the glass door';
  }
  function aim(w,h){
    camera.aspect=w/h;camera.fov=w<h?83:68;
    const campus=p?.environment==='Campus';
    if(campus&&floor>=2*Campus.height&&w/h<.64)camera.fov=Math.min(102,83+(.64-w/h)*98);
    const label=campus?locationHint():controls;
    if(hint.textContent!==label)hint.textContent=label;
    // Look along the flight, blending back to level at either landing.
    const {x,z}=camera.position,s=Campus.stairs;
    const direction=Math.sin(heading);
    const remaining=direction<0?s.bottom-x:x-s.top;
    const slope=campus&&x>=s.left&&x<=s.right?T.MathUtils.clamp(Math.min(z-s.front,(remaining+.55)/1.85),0,1):0;
    const climb=z>s.back?-direction:direction;
    const pitch=tilt+slope*climb*(climb<0?.34:.57);
    const coffee=campus&&x< -17.3&&z> -12.8&&z< -7.6;
    const room=campus&&typeof District!=='undefined'?District.at(x,z):null;
    const lift=campus&&Campus.atLift(x,z);
    const counter=campus&&x< -5.7&&x> -9.6&&z<2.5&&z> -1.8;
    const department=counter&&x> -8.55&&floor===2*Campus.height?{id:'marketing',action:'Prepare announcement'}:
      counter&&floor===3*Campus.height?{id:'services',action:'Help with check-in'}:null;
    const snacks=campus&&Math.abs(x+10.52)<.96&&z< -5.2&&z> -6.93;
    const mystery=campus&&x>10.28&&x<11.85&&z< -.27&&z> -1.8&&CampusLife.d.flags.register;
    const station=room?.id==='dorm'?(
      x< -16.51&&z>11.2?(z<15.7?{id:'cable',action:'Room 203 · Inspect study PC'}:{id:'coverage',action:'Room 204 · Test Wi-Fi'}):
      z>11.3&&z<15.25?{id:'console',action:'Games · Check console'}:
      x> -14.6&&z<10?{id:'router',action:'Lounge · Inspect router'}:null):null;
    const lab=campus&&x>12.6&&z< -2?{id:'fiberLab',action:'Trace fiber with Ada'}:
      campus&&x>7.95&&x<10.9&&z>1.4?{id:'serverLab',action:'Data center lab'}:null;
    const action=station||room||department||lab||(lift?{id:'lift',action:'Elevator · '+(1+Math.round(floor/Campus.height))+'F'}:
      snacks?{id:'snacks',label:'Vending machine',action:'Use vending machine'}:
      mystery?{id:'terminal',label:'Unlisted PC',action:'Inspect terminal'}:null);
    const door=action?{name:action.action}:coffee?{name:'Byte Café'}:campus&&z< -14?Campus.halls.find(hall=>Math.abs(hall.x-x)<hall.half):null;
    const enter=$('campusEnter');
    if(enter&&enter.id==='campusEnter'){
      enter.hidden=!door;
      if(door&&enter.dataset.hall!==door.name){
        enter.dataset.hall=door.name;
        if(action){
          enter.textContent='E · '+action.action;
          enter.onclick=()=>{
            if(action.id!=='lift')return StaffDesk.open(action.id);
            stop();
            StaffDesk.elevator(Math.round(floor/Campus.height),index=>{
              const start=camera.position.clone(),project=p;
              const ride=()=>{
                if(p!==project||!camera.position.equals(start))return;
                floor=index*Campus.height;
                places.selectedIndex=suite(index);
                // Arrive in front of the sign and doors on every floor.
                camera.position.set(Campus.lift.x,floor+1.86,Campus.lift.z);
                if(!allowed(camera.position.x,camera.position.z))jump();
                else{heading=0;tilt=.035;draw()}
              };
              if(reduced.matches)return ride();
              const el=$('liftDoors');el.hidden=false;
              el.textContent=Campus.floorLabel(index).toUpperCase();
              el.animate([{opacity:0},{opacity:1,offset:.32},{opacity:1,offset:.68},{opacity:0}],{duration:1150});
              setTimeout(ride,560);setTimeout(()=>{el.hidden=true},1150);
            });
          };
        }else if(coffee){
          enter.textContent='E · Get coffee';
          enter.onclick=()=>{
            const earned=Academy.coffee();
            enter.textContent=earned?'Coffee served · +25 XP':'One bonus per day · '+Academy.score();
            Career.refresh();
          };
        }else{
          enter.textContent=door===Campus.halls[0]?'E · Learn with the professor':'E · '+door.action;
          enter.onclick=()=>door===Campus.halls[0]?Academy.open():openPracticeCase();
        }
      }
    }
    camera.rotation.set(T.MathUtils.clamp(pitch,-1.4,1.4),heading,0,'YXZ');
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  const suite=index=>spots.findIndex(([name])=>name===Campus.floorLabel(index));
  function jump(){
    stop();
    stride=0;
    let [,x,y,z,a,b]=spots[places.selectedIndex];
    if(canvas.clientWidth<520&&spots[places.selectedIndex][0]==='IT bookshelf'){
      x=-7.57;a=1.455; b=-.09;
    }
    floor=spots[places.selectedIndex][0]==='Elevator'?Math.round(floor/Campus.height)*Campus.height:y;
    // A custom layout may occupy a preset aisle. Find the nearest free spot.
    if(!allowed(x,z)){
      search:for(let radius=.4;radius<6;radius+=.4)for(let j=0;j<16;j++){
        const dx=radius*Math.cos(j*Math.PI/8),dz=radius*Math.sin(j*Math.PI/8);
        if((p.environment!=='Campus'||z+dz<Campus.stairs.front-.33)&&allowed(x+dx,z+dz)){
          a=Math.atan2(Math.sin(a)*3+dx,Math.cos(a)*3+dz);
          x+=dx;z+=dz;break search;
        }
      }
    }
    camera.position.set(x,floor+1.86,z);
    heading=a;tilt=b;
    draw();
  }
  function start(project,staffed=false){
    p=project;
    roomX=Math.max(9,...p.nodes.map(n=>Math.abs(n.x)+2));
    roomZ=Math.max(6,...p.nodes.map(n=>Math.abs(n.z)+2));
    const campus=p.environment==='Campus',office=p.environment==='Office';
    spots=campus?[
      ['Design studio · 2F',-5.55,Campus.level({floor:2,x:-6}),3.73,.56,-.17],
      ['IT department · 1F',-5.28,0,3.62,.51,-.15],
      ['IT router',-3.37,0,1.04,-2.26,-.48],
      ['Data center',8.24,0,3.72,.02,-.15],
      ['Service road',2,0,3.52,0,.045],
      ['Stairs · 2F',-11.18,Campus.height,5.5,-Math.PI/2,-.15],
      ['Stairs · 1F',-2.65,0,5.5,Math.PI/2,-.15],
      ['Campus square',2.96,0,-5.25,.108,.055],
      ['Security academy',2,0,-17.3,-.08,.016],
      ['Operations center',-10,0,-16.2,0,.09],
      ['Fiber distribution',15,0,-4.42,0,-.22],
      ['Professor',2,0,-20.95,-.67,-.19],
      ['Campus guide',1.96,0,-6.13,.66,-.16],
      ['Fiber technician',15.14,0,-3.72,.59,-.17],
      ['Meet the IT team',-7.6,0,.04,0,-.19],
      ['Study group',2,0,-17.53,.94,-.16],
      ['Byte Café',-17.65,0,-10.18,1.57,-.06],
      ['IT bookshelf',-8.67,0,-.82,1.396,-.17],
      ['Fiber hub entrance',9.25,0,2.47,-1.57,-.04],
      ['Vibe coder',-16.59,0,-10.03,.02,-.17]
    ]:office?[
      ['Design studio',-5.1,0,4.98,.52,-.2],['IT department',1.89,0,5.02,.31,-.21],
      ['Web server room',5.23,0,4.94,-.26,-.16],
      ['Meet the IT team',0,0,4-roomZ,.47,-.16]
    ]:[['Network overview',0,0,5.7,0,-.2]];
    const oldCount=spots.length;
    if(campus&&typeof District!=='undefined')spots.push(...District.stops,
      ['Residence games',-15.63,0,11.42,-2.30,-.14],
      ['Room 203',-17.64,0,11.96,2.54,-.15],
      ['Room 204',-17.64,0,16.48,2.54,-.15],
      ['Elevator',Campus.lift.x,0,Campus.lift.z,0,.035],['Vending machine',-10.52,0,-6.76,Math.PI,-.28],
      ['Spare terminal',11.25,0,-.32,0,-.13]);
    const counterZ=canvas.clientWidth<canvas.clientHeight*.85?2.1:.56;
    if(campus)spots.push([Campus.floorLabel(2),-7.7,2*Campus.height,counterZ,0,-.06],
      [Campus.floorLabel(3),-7.7,3*Campus.height,counterZ,0,-.06],
      ['Stairs · 3F',-2.68,2*Campus.height,5.42,Math.PI/2,.05],
      ['Stairs · 4F',-10.8,3*Campus.height,5.42,-Math.PI/2,-.15],
      ['Meet Marketing',-5.03,2*Campus.height,.04,0,-.065],
      ['Meet Student Services',-9.88,3*Campus.height,.04,0,-.065],
      ['Garrett',-10.71,2*Campus.height,2.53,-.118,-.17],
      ['Garrett’s monitors',-8.65,2*Campus.height,-.52,1.98,-.1]);
    const desk=(office||campus)&&p.nodes.find(n=>n.type==='Computer');
    if(desk)spots.push(['Desk toys',desk.x-.63,campus?Campus.level(desk):0,desk.z+2.32,-.116,-.335]);
    for(const n of p.nodes){
      const y=campus?Campus.level(n):0;
      if(staffed&&(n.type==='Computer'||n.id===4)){
        // Face the screen from a clear aisle, including desks backed by the window.
        if(n.id===6)spots.push([n.name,-6.49,0,3.86,.92,-.11]);
        else if(n.id===4)spots.push([n.name,8.11,0,3.49,.96,-.51]);
        else spots.push([n.name,n.x,y,n.z+2.57,0,-.1]);
        continue;
      }
      if((office||campus)&&n.type==='Computer'){
        const hall=campus&&Campus.hall(n);
        if(hall)spots.push([n.name,n.x+1.56,y,n.z+1.13,.94,-.34]);
        else spots.push([n.name,n.x-.61,y,n.z+Math.min(2.32,(campus?3.92:roomZ-.45)-n.z),-.13,-.34]);
        continue;
      }
      if(campus&&Campus.hall(n)){
        spots.push([n.name,n.x-1.87,y,n.z+1,-1.08,-.38]);
        continue;
      }
      const distance=Math.min(3.5,(campus?3.95:5.64)-n.z);
      const back=distance<1.7;
      const z=back?n.z-3:n.z+distance;
      spots.push([n.name,n.x,y,z,back?Math.PI:0,n.type==='Computer'||n.type==='Server'?-.19:-.43]);
    }
    const groups=[];
    for(const [i,[label]] of spots.entries()){
      const section=i>=spots.length-p.nodes.length?'Devices':campus&&i>=oldCount+12&&i<oldCount+18?'Main building':campus&&i>=oldCount&&i<oldCount+9?'West Quad':campus&&i>=oldCount+9?'Activities':['Desk toys','Byte Café','IT bookshelf','Fiber hub entrance'].includes(label)?'Activities':
        i>=(campus?11:office?3:Infinity)?'Meet people':'Places';
      if(groups.at(-1)?.label!==section){
        const group=document.createElement('optgroup');
        group.label=section;groups.push(group);
      }
      const option=new Option(label,String(i));
      if(label==='Spare terminal')option.hidden=typeof CampusLife==='undefined'||!CampusLife.d.flags.register;
      groups.at(-1).append(option);
    }
    places.replaceChildren(...groups);
    hint.classList.toggle('campusHint',campus);
    places.selectedIndex=campus?5:0;jump();
  }
  function allowed(x,z){
    const campus=p.environment==='Campus';
    if(campus){
      if(Campus.walkHeight(x,z,floor)===null)return false;
      if(z>Campus.stairs.front)return true;
    }else if(p.environment!=='Grid'){
      if(Math.abs(x)>roomX-.41||z<1.97-roomZ||z>roomZ-.37)return false;
      if(p.environment==='Office'&&Math.abs(Math.abs(x)-3.24)<.33&&Math.abs(Math.abs(z)-1.65)>.51)return false;
    }else if(Math.max(Math.abs(x),Math.abs(z))>54)return false;
    return !p.nodes.some(n=>{
      if(campus&&floor!==Campus.level(n))return false;
      const desk=n.type==='Computer'&&['Office','Campus'].includes(p.environment);
      const scale=Campus.scale(p.environment);
      return Math.abs(x-n.x)<(desk?1.66:1.24)/scale&&Math.abs(z-n.z)<(desk?1.34:1.03)/scale;
    });
  }
  function step(dt){
    const axis=(a,b)=>Number(held.has(a))-Number(held.has(b));
    heading+=axis('arrowleft','arrowright')*dt*1.85;
    tilt=T.MathUtils.clamp(tilt+axis('arrowup','arrowdown')*dt,-1.25,1.25);
    const f=axis('w','s'),r=axis('d','a'),speed=dt*3.65/Math.max(1,Math.hypot(f,r));
    const at=camera.position;
    const oldX=at.x,oldZ=at.z;
    const x=at.x+speed*(r*Math.cos(heading)-f*Math.sin(heading));
    const z=at.z-speed*(f*Math.cos(heading)+r*Math.sin(heading));
    if(allowed(x,at.z)){
      at.x=x;
      if(p.environment==='Campus')floor=Campus.walkHeight(at.x,at.z,floor);
    }
    if(allowed(at.x,z))at.z=z;
    at.y=floor+1.86;
    if(!reduced.matches)stride+=Math.hypot(at.x-oldX,at.z-oldZ)*2.84;
    if(p.environment==='Campus'){
      const index=typeof District==='undefined'?-1:District.index(at.x,at.z);
      const spot=floor>Campus.height?suite(Math.round(floor/Campus.height)):index>=0?20+index:at.x< -14?16:at.x>11.85?10:at.z< -14?(at.x< -5?9:8):at.z< -5?7:at.z>Campus.stairs.front?(floor>Campus.height/2?5:6):
        floor>0?0:at.x<Campus.crossing.office?1:at.x<Campus.crossing.server?4:3;
      if(places.selectedIndex!==spot&&(f||r))places.selectedIndex=spot;
    }
    draw();
  }
  function advance(now){
    if(!held.size||!p||$('liftDoors')?.hidden===false||document.querySelector('dialog[open]'))return stop();
    step(Math.min(.075,Math.max(0,(now-last)/1000)));last=now;
    animation=requestAnimationFrame(advance);
  }
  function hold(key){
    if($('liftDoors')?.hidden===false)return;
    held.add(key);
    if(!animation){last=performance.now();step(.043);animation=requestAnimationFrame(advance)}
  }
  function stop(){held.clear();drag=null;cancelAnimationFrame(animation);animation=null}
  window.addEventListener('blur',stop);
  window.addEventListener('keydown',e=>{
    if(!p||$('liftDoors')?.hidden===false||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]')||e.target.matches('input,select'))return;
    const key=e.key.toLowerCase();
    if(key==='e'&&!e.repeat&&!$('campusEnter')?.hidden&&$('campusEnter')?.id==='campusEnter'){
      stop();$('campusEnter').click();return;
    }
    if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(key)){
      e.preventDefault();hold(key);
    }
  });
  window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));
  for(const b of document.querySelectorAll('[data-walk]')){
    b.onpointerdown=e=>{e.preventDefault();hold(b.dataset.walk);b.setPointerCapture(e.pointerId)};
    b.onlostpointercapture=()=>held.delete(b.dataset.walk);
    b.onclick=e=>{if(e.detail===0){hold(b.dataset.walk);held.delete(b.dataset.walk)}};
  }
  places.onchange=()=>{jump();canvas.focus({preventScroll:true})};
  return {camera,start,aim,jump,stop,get stops(){return spots},get stride(){return reduced.matches?0:stride},
    meet(label){
      places.selectedIndex=spots.findIndex(([name])=>name===label);jump();
    },
    visit(id){
      places.selectedIndex=spots.length-p.nodes.length+p.nodes.findIndex(n=>n.id===id);
      jump();
    },
    exit(){stop();p=null},
    down(e){canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:heading,b:tilt}},
    move(e){
      if(drag?.id!==e.pointerId)return;
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6)drag.moved=true;
      heading=drag.a-(e.clientX-drag.x)*.005;
      tilt=T.MathUtils.clamp(drag.b-(e.clientY-drag.y)*.005,-1.25,1.25);draw();
    },
    up(e){const tap=drag?.id===e.pointerId&&!drag.moved;drag=null;return tap},
    sameFloor(n){return p.environment!=='Campus'||(camera.position.z<Campus.stairs.front&&Campus.level(n)===floor)}
  };
}

// Detail uses shared instanced parts and scene-local textures, all generated offline.
function decorateRooms(T,kits,shell,p,lighting,previewOnly){
  const campus=p.environment==='Campus',office=p.environment==='Office';
  const wall=shell.userData.wall,details=kits.kit(),rear=kits.kit(),interior=kits.kit(campus);
  const b=details.box,r=rear.box,u=interior.box;
  const level=lighting.level(),night=lighting.config.light==='Twilight';
  const ink=0x081727,steel=0x577187,silver=0xb8ced9,cyan=0x78dcff,mint=0x4cf2c2,warm=0xffbc62;
  const x=Math.max(9,...p.nodes.map(n=>Math.abs(n.x)+2)),z=Math.max(6,...p.nodes.map(n=>Math.abs(n.z)+2));
  const resources=new Set();
  function own(resource){resources.add(resource);return resource}
  shell.userData.cleanup=()=>{for(const item of resources)item.dispose()};
  function panel(parent,px,y,pz,width,height,paint){
    const sheet=document.createElement('canvas');
    sheet.width=width<.75?256:width<2.5||level<2?512:1024;sheet.height=Math.round(sheet.width*height/width);
    const ctx=sheet.getContext('2d');
    paint(ctx,sheet.width,sheet.height);
    const map=own(new T.CanvasTexture(sheet));map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=level>=2?4:1;
    const m=new T.Mesh(own(new T.PlaneGeometry(width,height)),own(new T.MeshBasicMaterial({map})));
    m.position.set(px,y,pz);parent.add(m);return m;
  }
  function plaque(px,y,pz,width,name,code,accent){
    panel(wall,px,y,pz,width,width*.145,(ctx,w,h)=>{
      ctx.fillStyle='#0c2032';ctx.fillRect(0,0,w,h);
      ctx.fillStyle=accent;ctx.fillRect(0,0,9,h);
      ctx.font='700 72px system-ui';ctx.fillText(code,36,h*.68);
      ctx.fillStyle='#e4f4ff';ctx.font='600 65px system-ui';ctx.fillText(name,185,h*.67,w-212);
      for(let i=0;i<3;i++){ctx.fillStyle=accent;ctx.fillRect(w-28,h*.24+i*h*.2,8,10)}
    });
  }
  function lightStrip(box,parent,px,y,pz,width,color){
    box(ink,px,y,pz,width,.11,.28);box(color,px,y-.061,pz+.025,width-.15,.044,.19,true);
    if(night){
      const halo=lighting.halo(color,1,.16);halo.scale.set(width*1.22,1,.9);
      halo.position.set(px,y-.13,pz+.075);parent.add(halo);
    }
  }
  function chair(px,floor,pz){
    b(ink,px,floor+.51,pz,.83,.14,.73);
    b(0x296076,px,floor+.59,pz,.77,.09,.69);
    b(ink,px,floor+1,pz+.32,.82,.86,.11);
    b(0x24617a,px,floor+1.07,pz+.39,.69,.62,.05);
    b(steel,px,floor+.27,pz,.1,.39,.11);
    for(const side of [-1,1]){
      b(steel,px+side*.42,floor+.69,pz,.05,.36,.07);
      b(ink,px+side*.42,floor+.88,pz,.1,.055,.46);
      b(ink,px,floor+.09,pz,.9,.055,.075,false,side*.78);
      for(const k of [-1,1])b(ink,px+side*.31,floor+.06,pz+k*.31,.115,.11,.074);
    }
  }
  function tray(px,y,pz,width){
    for(const k of [-1,1])r(steel,px,y,pz+k*.22,width,.096,.055);
    for(let i=.13;i<width;i+=.32)r(steel,px-width/2+i,y-.04,pz,.042,.044,.48);
    for(let i=0;i<4;i++)r([cyan,mint,0xff9756,0x416cde][i],px,y+.052,pz-.14+i*.092,width,.056,.058);
  }
  function rackFront(px,pz,rows){
    for(let i=0;i<rows;i++){
      const y=.29+i*.34;
      for(const side of [-1,1])r(silver,px+side*.52,y,pz,.025,.14,.046);
      if(level>=2)for(let j=0;j<7;j++)r(i%3?ink:steel,px-.36+j*.075,y,pz,.037,.14,.02);
      r(i%4?mint:warm,px+.36,y,pz+.015,.085,.032,.036,true);
    }
    if(level<2)return;
    // Short, rounded patch cords run between adjacent panels.
    for(let i=0;i<4;i++){
      const color=[0x4dbdff,0xff9c51,0x37dfb5,0xe0c265][i];
      const dx=px-.37+i*.18,dy=.29+(rows-1)*.34;
      const v=(a,y,d)=>new T.Vector3(dx+a,dy+y,pz+d);
      const curve=new T.CatmullRomCurve3([v(0,0,0),v(0,-.07,.15),v(.075,-.32,.24),v(.12,-.43,.13),v(.12,-.34,0)]);
      const cable=new T.Mesh(own(new T.TubeGeometry(curve,12,.019,5)),own(new T.MeshStandardMaterial({color})));
      wall.add(cable);
    }
  }
  // A shared pane shader picks up the sky at grazing angles without a
  // second scene render. Keep the centre clear for reading through glass.
  const glazing=own(new T.MeshBasicMaterial({
    color:0x85d8ff,opacity:night?.105:.16,transparent:true,side:T.DoubleSide,depthWrite:false
  }));
  if(level>=2){
    glazing.forceSinglePass=true;
    glazing.onBeforeCompile=shader=>{
      const vary='varying vec3 paneRay; varying vec3 paneNormal;\n';
      shader.vertexShader=vary+shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        paneRay=mvPosition.xyz;
        paneNormal=normalMatrix*normal;
      `);
      shader.fragmentShader=vary+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 ray=normalize(paneRay), n=normalize(paneNormal);
        float edge=1.-abs(dot(ray,n));
        vec3 reflection=inverseTransformDirection(reflect(ray,n),viewMatrix);
        float horizon=1.-smoothstep(.0,.38,abs(reflection.y-.12));
        diffuseColor.rgb=mix(vec3(.09,.24,.39),vec3(.73,.91,1.),horizon);
        diffuseColor.a=opacity*(.54+.6*horizon)+edge*edge*.32;
      `);
    };
  }
  function glass(px,y,pz,width,height,angle,parent=shell){
    const pane=new T.Mesh(own(new T.PlaneGeometry(width,height)),glazing);
    pane.position.set(px,y,pz);pane.rotation.y=angle;parent.add(pane);
  }
  function campusPassage(){
    const {crossing:c}=Campus,group=interior.group;
    const amber='#ffbf69',green='#64ffce',blue='#85dcff';
    function sign(x,y,z,angle,width,label,color){
      const board=panel(group,x,y,z,width,width*.24,(ctx,w,h)=>{
        ctx.scale(w/800,h/192);
        ctx.fillStyle='#091d2c';ctx.fillRect(0,0,800,192);
        ctx.fillStyle=color;ctx.fillRect(0,0,13,192);
        ctx.font='bold 86px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillText(label,406,90,732);
        ctx.fillRect(772,40,5,112);
      });
      board.rotation.y=angle;
    }
    u(0x983d32,-10.52,1.3,-5.49,1.34,2.54,.53);
    u(ink,-10.52,1.38,-5.78,1.18,1.58,.085);
    sign(-10.52,2.34,-5.78,Math.PI,1.19,'BYTE BITES',amber);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++)u([warm,cyan,0xff6876,mint][(i+j)%4],-10.91+j*.25,.84+i*.35,-5.847,.17,.245,.066);
    u(ink,-10.52,.42,-5.78,.72,.15,.12);
    u(ink,11.26,1.22,-1.86,.99,.88,.12);
    sign(11.26,1.28,-1.78,0,.92,'SYS  /  00',green);
    u(steel,11.26,.75,-1.8,1.06,.06,.36);
    if(!previewOnly)buildTower({T,kits,shell,group,u,glass,lightStrip,panel,sign,level});
    // A full-width sliding leaf retracts behind the adjacent fixed pane.
    const doors=[];
    for(const x of [c.office,c.server,Campus.hub.x]){
      const hub=x===Campus.hub.x,{lo,hi}=hub?Campus.hub:c;
      const width=hi-lo,center=(hi+lo)/2;
      if(hub){
        for(const [from,to] of [[.26,lo],[hi,4.31]])u(0x304959,x,2.66,(from+to)/2,.16,5.32,to-from);
        u(0x263d52,x,4.37,center,.18,1.94,width);
      }
      const office=x===c.office,color=office?mint:cyan;
      for(const z of [lo,hi]){
        u(ink,x,2.48,z,.22,4.96,.124);
        u(color,x,1.45,z,.24,2.78,.044,true);
      }
      u(ink,x,3.13,center,.32,.57,width+.14);
      u(silver,x,.045,center,.35,.054,width);
      u(color,x,2.84,center,.28,.044,width-.12,true);
      for(const side of [-1,1]){
        const label=hub?(side<0?'FIBER HUB':'DATA CENTER'):office?(side<0?'EXIT  •  DC':'01   IT'):(side<0?'DATA CENTER':'EXIT  •  IT');
        sign(x+side*.17,3.13,center,side*Math.PI/2,width,label,office?green:blue);
      }
      const door=kits.kit(),d=door.box;
      glass(0,1.44,0,width,2.78,Math.PI/2,door.group);
      for(const side of [-1,1])d(steel,0,1.44,side*(width/2-.035),.08,2.78,.07);
      for(const y of [.15,2.73])d(steel,0,y,0,.08,.18,width);
      for(const y of [1.02,1.17])d(color,0,y,0,.05,.04,width,true);
      for(let i=-3;i<=3;i++)d(silver,0,1.38,i*.23,.052,.055,.13);
      const leaf=door.finish();group.add(leaf);
      leaf.position.set(x+.082,0,center);doors.push({leaf,x,width,center});
    }
    shell.userData.slideDoors=pos=>{
      for(const {leaf,x,width,center} of doors){
        const distance=Math.hypot(pos.x-x,Math.max(0,Math.abs(pos.z-center)-width/2));
        const t=T.MathUtils.clamp((2.1-distance)/1.57,0,1);
        leaf.position.z=center-width*t*t*(3-2*t);
      }
    };
    for(const x of [-2.52,-1.54,-.67,4.92]){
      for(const k of [-1,1])u(x<0?mint:cyan,x,.101,3.55+k*.089,.29,.012,.054,true,k*.7);
    }
    // Continue the street beyond the diorama and close the server room facade.
    u(0x1d3345,0,-.36,0,92,.18,92);
    const crowns=[],shadows=[],pools=[];
    const foliage=(...args)=>crowns.push(args);
    const shade=(x,z,w,d)=>shadows.push([0x020d19,x,.068,z,w,1,d]);
    const pool=(x,z,w,d,color)=>pools.push([color,x,.071,z,w,1,d]);
    // Recessed stone joints and slim bronze fins between the street entrances.
    if(level>0){
      for(const x of [.041,4.152]){
        u(ink,x,4.47,-1.08,.16,.19,6.44);
        u(steel,x,.195,-1.08,.17,.28,6.44);
        glass(x,2.32,-1.08,6.44,4.17,Math.PI/2,group);
      }
      for(let i=0;i<8;i++){
        const z=-4.1+i*.868;
        for(const x of [.041,4.152]){
          u(0x544137,x,2.29,z,.077,4.45,.076);
          u(0xbb865a,x+(x<1?.034:-.034),2.27,z,.046,4.41,.069);
        }
      }
      for(let j=0;j<8;j++)u(0x152535,2,.003,-4.11+j*.72,2.77,.008,.014);
    }
    const cups=[];
    if(level>0&&!previewOnly){
      furnishCampus({T,kits,own,interior:group,panel,lighting,level,shell});
      const lamp=new T.PointLight(0xffcf91,11,6,1.7);
      lamp.position.set(-17.66,3.08,-5.41);
      group.add(lamp);
    }else if(!previewOnly){
      // The low preset already has a fixed desk in District.build.
      const g=new T.Group(),span=Campus.scale('Campus');
      g.position.set(-17.66,0,-5.26);
      g.scale.set(1/span,1,1/span);group.add(g);
      benchEquipment(T,kits,own,shell,g);
      shell.userData.bench.ram.position.x=-.39;
      shell.userData.bench.driver.position.z=-1.35;
    }
    buildCampusSquare({u,group,glass,panel,lightStrip,level:previewOnly?0:level,foliage,shade,pool,cup:(...args)=>cups.push(args)});
    instances(cups,new T.CylinderGeometry(.55,.47,1,16),new T.MeshStandardMaterial({roughness:.66}));
    function instances(items,geometry,material){
      const mesh=new T.InstancedMesh(own(geometry),own(material),items.length);
      items.forEach(([color,x,y,z,w,h,d],i)=>{
        const mat=new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z);
        mesh.setMatrixAt(i,mat);
        mesh.setColorAt(i,new T.Color(color));
      });
      group.add(mesh);
    }
    if(crowns.length)instances(crowns,new T.IcosahedronGeometry(1,level>0?1:0),new T.MeshStandardMaterial({flatShading:!level,roughness:.97}));
    // Reuse the light falloff map for contact shadows and warm pools on the paving.
    function decals(items,opacity,blending){
      if(items.length)instances(items,new T.PlaneGeometry().rotateX(-Math.PI/2),
        new T.MeshBasicMaterial({map:lighting.texture,transparent:true,depthWrite:false,opacity,blending}));
    }
    decals(shadows,.88,T.NormalBlending);
    if(night&&lighting.config.glow)decals(pools,.42,T.AdditiveBlending);
    for(const end of [1]){
      u(0x263342,2,-.092,end*21.7,2.91,.14,34);
      for(let i=0;i<24;i++)u(0xb3c2cb,2,.004,end*(5.36+i*1.45),.074,.013,.68);
      for(const x of [.3,3.85])u(steel,x,-.035,end*21.7,.73,.21,34);
    }
    glass(8.25,2.74,4.33,7.89,5.4,0,group);
    glass(c.server,2.96,1.25,1.88,4.95,Math.PI/2,group);
    for(let i=0;i<6;i++){
      const x=4.31+i*1.57;
      u(steel,x,2.71,4.33,.109,5.43,.11);
      u(cyan,x,1.15,4.26,.041,.72,.031,true);
    }
    u(ink,8.25,.33,4.33,7.98,.59,.12);
    u(steel,8.25,3.82,4.33,7.98,.09,.12);
    u(ink,12.14,3.82,2.3,.12,.1,4.14);
  }
  function dashboard(px,y,pz,width){
    panel(wall,px,y,pz,width,width*.43,(ctx,w,h)=>{
      ctx.scale(w/1024,h/444);
      ctx.fillStyle='#061523';ctx.fillRect(0,0,1024,444);
      ctx.fillStyle='#88d9f6';ctx.font='bold 34px system-ui';ctx.fillText('NETWORK OPERATIONS',38,61);
      ctx.fillStyle='#54f2c3';ctx.font='bold 26px system-ui';ctx.fillText('FLOOR   01',841,58);
      for(let j=0;j<4;j++){
        ctx.fillStyle='#132d40';ctx.fillRect(32+j*246,98,227,311);
        ctx.fillStyle='#d6ecfa';ctx.fillText(['UPLINK','TRANSIT','EDGE','CORE'][j],49+j*246,145);
        for(let i=0;i<14;i++){
          const bar=37+Math.round(127*(1+Math.sin(i*.59+j*2))/2)+i%4*9;
          ctx.fillStyle=j%2?'#63d4ff':'#53efc5';ctx.fillRect(49+j*246+i*14,374-bar,9,bar);
        }
      }
    });
  }
  // Grain, tile joints and contact shading are baked once per room.
  function flooring(px,y,pz,width,depth,kind){
    const sheet=document.createElement('canvas');
    const size=level===3?1024:512;
    sheet.width=sheet.height=size;
    let seed=817;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    const scale=size/512,c=sheet.getContext('2d');c.scale(scale,scale);
    c.fillStyle='#102031';c.fillRect(0,0,512,512);
    if(kind==='wood'){
      for(let j=0;j<20;j++){
        const offset=-rand()*196;
        for(let i=offset;i<512;i+=190){
          const top=j*25.6;
          c.fillStyle=['#b17d56','#99664b','#ab744e','#b88359','#a77555'][Math.floor(rand()*5)];
          c.fillRect(i,top,189.3,25.1);
          for(let k=0;k<27;k++){
            const line=top+2+rand()*21;
            c.beginPath();c.moveTo(i,line);
            c.bezierCurveTo(i+68,line+rand()*3-1.5,i+103,line+rand()*4-2,i+188,line);
            c.lineWidth=.2+rand()*.6;c.strokeStyle=k%3?'#3618062e':'#ffd3a52b';c.stroke();
          }
        }
      }
    }else{
      const columns=Math.max(4,Math.round(width)),rows=Math.max(4,Math.round(depth));
      const dx=512/columns,dz=512/rows;
      for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
        const panel=(i+j)%2;
        c.fillStyle=kind==='metal'?['#43596d','#3f5469'][panel]:['#355260','#30505c'][panel];
        c.fillRect(i*dx+.4,j*dz+.4,dx-.82,dz-.82);
        c.fillStyle='#accbdd55';c.fillRect(i*dx+.6,j*dz+.5,dx-1,.43);
        if(kind==='metal'){
          c.fillStyle='#182834';
          for(const x of [2,dx-3])for(const z of [2,dz-3])c.fillRect(i*dx+x,j*dz+z,1,1);
        }
      }
      if(kind==='carpet')for(let i=0;i<8000;i++){
        c.fillStyle=i%2?'#98e6ee18':'#0210181f';
        c.fillRect(rand()*512,rand()*512,1.8,.72);
      }
    }
    for(let i=0;i<4;i++){
      const fade=c.createLinearGradient(0,0,0,i?32:95);
      fade.addColorStop(0,'#05122899');fade.addColorStop(1,'#05122800');
      c.fillStyle=fade;c.fillRect(0,0,512,105);c.translate(512,0);c.rotate(Math.PI/2);
    }
    const map=own(new T.CanvasTexture(sheet));map.colorSpace=T.SRGBColorSpace;map.anisotropy=level>1?4:1;
    const mat=own(new T.MeshStandardMaterial({map,metalness:kind==='metal'?.28:.02,roughness:kind==='wood'?.47:kind==='metal'?.62:.94}));
    const mesh=new T.Mesh(own(new T.PlaneGeometry(width,depth)),mat);
    mesh.rotation.x=-Math.PI/2;mesh.position.set(px,y,pz);mesh.receiveShadow=true;shell.add(mesh);
  }
  if(level>0&&campus){
    flooring(-7.86,Campus.level({floor:2,x:-7})+.025,0,7.94,8.76,'wood');
    flooring(-7.86,.025,0,7.94,8.76,'carpet');
    flooring(8.23,.029,0,8,8.78,'metal');
  }else if(level>0&&office){
    flooring(-(x+3.24)/2,.021,0,x-3.24,z*2,'wood');
    flooring(0,.021,0,6.48,z*2,'carpet');
    flooring((x+3.24)/2,.021,0,x-3.24,z*2,'metal');
  }
  if(campus){
    campusPassage();
    if(!previewOnly){
      const lamp=kits.kit(),plant=kits.kit();
      lamp.box(ink,-9.05,.846,2.31,.21,.065,.26);
      lamp.box(steel,-9.05,1.15,2.31,.035,.64,.045);
      lamp.box(warm,-9.05,1.46,2.31,.26,.28,.27,true);
      lamp.box(ink,-9.05,1.62,2.31,.28,.04,.29);
      plant.box(0xb65d42,-8.92,.96,2.85,.2,.28,.22);
      for(let j=0;j<7;j++)plant.box(j%2?0x37a668:0x6bb463,-8.92,1.18,2.85,.08,.28,.07,false,j*.87,j*.15);
      for(const [name,kit] of [['lamp',lamp],['plant',plant]]){
        const prop=kit.finish();prop.visible=false;shell.userData[name]=prop;interior.group.add(prop);
      }
    }
    if(!previewOnly){
      shell.userData.spines=Reading.books.map(([label,title,color],i)=>{
        const z=-.125-i*.426;
        const book=panel(interior.group,-10.728,1.668,z,.403,.502,(ctx,w,h)=>{
          ctx.fillStyle=color;ctx.fillRect(0,0,w,h);
          ctx.fillStyle='#f7d38b';ctx.textAlign='center';
          for(const y of [.055,.906])ctx.fillRect(w*.065,h*y,w*.87,h*.019);
          ctx.font='600 '+h*.14+'px Georgia';ctx.fillText(i===5?'✦':'0'+(i+1),w*.5,h*.298);
          ctx.fillStyle='#fff7e8';ctx.font='bold '+h*.165+'px Georgia';
          ctx.fillText(label,w*.5,h*.574,w*.88);
          ctx.fillStyle='#f7d38b';ctx.font='bold '+h*.084+'px system-ui';
          ctx.fillText(i===5?'P R I V A T E':'FIELD GUIDE',w*.5,h*.787);
        });
        book.rotation.y=Math.PI/2;book.userData.book=i;
        return book;
      });
    }
    if(!previewOnly){
      const view=kits.kit();
      buildCampusSquare({u:view.box,group:view.group,panel,cutaway:true});
      shell.userData.square=view.finish();shell.add(view.group);
      shell.userData.anchors.push(new T.Vector3(2,5.4,-23),new T.Vector3(-10,5.4,-23),new T.Vector3(-7.7,2*Campus.height+4.5,-3.8),new T.Vector3(-7.7,3*Campus.height+4.5,-3.8));
    }
    for(const [floor,accent] of [[0,mint],[Campus.level({x:-7,floor:2}),warm]]){
      for(const xx of [-9.38,-7.56,-5.7])chair(xx,floor,-1.93);
      for(const xx of [-10.3,-5.1]){
        r(0xf2f6ed,xx,floor+.935,-2.5,.52,.02,.34,false,.1);
        r(0x4b8db0,xx,floor+.951,-2.5,.31,.022,.024,false,.1);
      }
      glass(-11.85,floor+2.51,-.04,8.35,4.71,Math.PI/2);
      const edge=floor?4.135:Campus.crossing.lo;
      glass(-.08,floor+2.51,(edge-4.215)/2,edge+4.215,4.71,Math.PI/2);
      lightStrip(r,wall,-7.9,floor+4.64,-2.3,6.85,accent);
      // Finish the open cutaway in first-person mode.
      u(0x293f55,-5.96,floor+5.1,0,11.91,.09,8.78);
      for(let i=0;i<7;i++)u(steel,-5.96,floor+5.035,-3.66+i*1.18,11.87,.044,.046);
      for(const xx of [-8.6,-5.86,-2])lightStrip(u,interior.group,xx,floor+4.97,.3,2.17,accent);
      for(const xx of [-11.8,-4.23]){
        b(ink,xx,floor+.18,3.76,.19,.36,.72);
        b(accent,xx,floor+.3,3.76,.21,.055,.58,true);
      }
    }
    for(let i=0;i<5;i++)rackFront(5.12+i*1.54,-1.95,10);
    tray(8.22,3.93,-1.23,7.78);
    plaque(8.26,4.98,-2.18,4.85,'DATA CENTER','DC','#7bdcff');
    lightStrip(r,wall,8.26,4.54,-1.65,7.79,cyan);
    u(0x293f55,8.25,5.53,.07,8.11,.13,8.77);
    for(const xx of [5.49,8.26,11])lightStrip(u,interior.group,xx,5.28,.12,2.21,cyan);
    for(const xx of [.18,3.9]){
      for(let i=0;i<17;i++)b(0x2d3c48,xx,.081,-4.33+i*.54,.41,.024,.031);
    }
    for(const [xx,zz] of [[.85,-1.26],[3.2,1.78]]){
      b(ink,xx,.001,zz,.32,.02,.58);
      for(let i=0;i<6;i++)b(steel,xx,.019,zz-.23+i*.091,.28,.017,.03);
    }
    if(night)for(const [xx,zz] of [[.89,-1.87],[3.2,.1]]){
      const bulb=lighting.halo(warm,2.7,.68);bulb.position.set(xx,4.47,zz);shell.add(bulb);
    }
  }else{
    if(office){
      const mid=(x+3.24)/2;
      plaque(-mid,3.65,-z+.04,3.18,'DESIGN STUDIO','01','#ffca79');
      for(let i=0;i<4;i++)rackFront(4+i*1.35,-z+1.085,8);
      dashboard(0,1.87,-z+.08,4.1);
      for(const xx of [-1.12,1.12])chair(xx,0,-z+1.84);
      for(const xx of [-3.24,3.24]){
        glass(xx,2.01,0,1.77,.84,Math.PI/2);
        b(steel,xx,2.44,0,.137,.064,1.92);
        for(const zz of [-.93,.93])b(steel,xx,2.01,zz,.114,.86,.062);
      }
      for(const [xx,c] of [[-mid,warm],[0,mint],[mid,cyan]])lightStrip(r,wall,xx,3.93,-z+.7,5.47,c);
      tray(mid,3.14,-z+1.12,5.63);
    }else{
      tray(0,3.57,-z+1.36,x*1.92);
      for(let i=-x+.96;i<x-.54;i+=1.75)rackFront(i,-z+.912,9);
    }
    u(0x254357,0,4.67,0,2*x,.2,2*z);
    for(const zz of [-3,0,3])for(const xx of [-6,0,6])lightStrip(u,interior.group,xx,4.41,zz,4.01,xx<0?warm:cyan);
    for(const side of [-1,1]){
      u(0x2c4356,side*x,2.28,0,.1,4.51,z*2);
      for(let j=-z;j<z;j+=1.5)u(steel,side*(x-.06),2.15,j,.09,4.4,.064);
      if(office)for(const zz of [-1.65,1.65]){
        u(steel,side*3.24,3.12,zz,.21,.19,1.76);
        for(const k of [-1,1])u(steel,side*3.24,1.58,zz+k*.8,.17,3.16,.09);
      }
    }
    for(let i=-x;i<x;i+=2)u(steel,i,2.33,z,.09,4.6,.08);
    u(0x375771,0,.38,z,2*x,.76,.09);
  }
  // A distant skyline closes the horizon beyond the walkable cutaway.
  const skyline=kits.kit(true);
  for(let i=0;i<52;i++){
    const a=i*Math.PI/26,h=4+(i*13%19)*.79;
    const px=Math.sin(a)*43,pz=Math.cos(a)*43;
    skyline.box(night?0x152c47:0x7799b0,px,h/2-3,pz,5.15,h,4.44,false,a);
    if(level>1)for(let k=0;k<h-2;k+=1.35){
      for(let j=0;j<5;j++){
        const offset=(j-2)*.899;
        const color=(i*13+Math.floor(k)*7+j*3)%11<2?0xeac78e:0x385373;
        skyline.box(color,px-Math.sin(a)*2.24+Math.cos(a)*offset,k-2,pz-Math.cos(a)*2.24-Math.sin(a)*offset,.688,.69,.06,true,a);
      }
    }
  }
  interior.group.add(skyline.finish());
  wall.add(rear.finish());shell.add(details.finish());
  shell.userData.interior=interior.finish();shell.userData.interior.visible=false;shell.add(interior.group);
}

// Each career screen has its own mailbox. Repaint only when its visible state changes.
function makeStationScreen(T){
  const sheet=document.createElement('canvas');sheet.width=640;sheet.height=360;
  const ctx=sheet.getContext('2d'),texture=new T.CanvasTexture(sheet);
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  const screen=new T.Mesh(new T.PlaneGeometry(1.59,.91),new T.MeshBasicMaterial({map:texture}));
  screen.position.set(0,1.11,.128);
  let last='';
  function update({title,rows,subtitle}){
    const key=JSON.stringify([title,rows,subtitle]);
    if(key===last)return;
    last=key;
    const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
    const text=(s,x,y,size,color,w)=>{
      ctx.fillStyle=color;ctx.font='600 '+size+'px system-ui';ctx.fillText(s,x,y,w);
    };
    rect(0,0,640,360,'#0a1928');
    rect(0,0,640,72,'#15364d');
    ctx.strokeStyle='#7df8dd';ctx.lineWidth=3;
    ctx.strokeRect(22,23,36,26);ctx.beginPath();ctx.moveTo(23,24);ctx.lineTo(40,38);ctx.lineTo(57,24);ctx.stroke();
    text(title,76,46,27,'#f0faff',360);
    text('PacketVerse',467,45,23,'#80f3d7',152);
    text(subtitle,22,111,22,'#97d8fc',592);
    for(const [i,[label,status]] of rows.entries()){
      const y=130+i*45;
      rect(18,y,604,41,i%2?'#122e43':'#193d56');
      text(label,31,y+28,21,'#e3f0fa',410);
      text(status,463,y+28,19,status==='In progress'?'#ffc56e':'#7ff1cd',144);
    }
    texture.needsUpdate=true;
  }
  function dispose(){texture.dispose();screen.material.dispose();screen.geometry.dispose()}
  return {screen,update,dispose};
}

// Share a single live status texture across workstation screens.
function makeMonitor(T){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=288;
  const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const panel=new T.PlaneGeometry(1.59,.91),material=new T.MeshBasicMaterial({map});
  let last='';
  function screen(){
    const m=new T.Mesh(panel,material);
    m.position.set(0,1.11,.128);return m;
  }
  function paint(state,level){
    const flows=[...state.flights.values()],t=Math.floor(state.time);
    const key=[t,state.delivered,state.lost,state.failed.size,flows.length,level].join('-');
    if(key===last)return;
    last=key;
    ctx.fillStyle='#071927';ctx.fillRect(0,0,512,288);
    ctx.fillStyle='#75ffe1';ctx.font='bold 24px system-ui';ctx.fillText('PacketVerse',23,37);
    ctx.font='17px monospace';ctx.fillStyle='#c7dff1';ctx.fillText('NETWORK    '+t+' ms',308,36);
    ctx.fillStyle='#1d435c';ctx.fillRect(21,56,470,2);
    for(const [i,label,n,color] of [[0,'IN TRANSIT',flows.length,'#7ad6ff'],[1,'DELIVERED',state.delivered,'#72ffd8'],[2,'LOST',state.lost,'#ffb881']]){
      const x=22+i*159;
      ctx.fillStyle='#123049';ctx.fillRect(x,76,148,92);
      ctx.fillStyle=color;ctx.font='bold 17px monospace';ctx.fillText(label,x+14,102);
      ctx.font='bold 40px system-ui';ctx.fillText(n,x+14,149);
    }
    ctx.fillStyle=state.failed.size?'#ff957f':'#85d7eb';ctx.font='bold 17px monospace';
    ctx.fillText(state.failed.size?state.failed.size+' LINK(S) DOWN':'LINK ACTIVITY',23,201);
    for(let i=0;i<24;i++){
      const f=flows[i];
      ctx.fillStyle=f?'#69edc9':'#214767';ctx.fillRect(23+i*19.6,220,14,37);
      if(f){ctx.fillStyle='#123049';ctx.fillRect(23+i*19.6,220,14,Math.round((1-f.f)*35))}
    }
    map.needsUpdate=true;
  }
  return {screen,paint};
}
