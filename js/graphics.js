// Per-renderer assets. Changing display quality never modifies a network.
function makeLighting(T,renderer,scene,key,preview){
  const sky=scene.children.find(n=>n.isHemisphereLight);
  const levels=['Low','Medium','High','Ultra'];
  let config={quality:innerWidth<=820?'Medium':'High',light:'Twilight',labels:true,glow:true};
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
  const spots=[0xffbf73,0x58edcf,0x54baff].map(c=>{
    const l=new T.PointLight(c,12,8,2);ambient.add(l);return l;
  });
  function setup(p){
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
      l.position.set(...positions[i]);l.intensity=(day?7:17)*(level===3?1.3:1);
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
  return {setup,halo,config,level:settings,
    ratio:()=>Math.min(devicePixelRatio*(settings()===3?1.35:1),[.85,1.25,1.75,2.5][settings()]),
    save(){try{localStorage.setItem('pv-graphics',JSON.stringify(config))}catch{}}
  };
}

// Each preset starts in an aisle with a direct sightline to the equipment.
function makeWalkthrough(T,canvas,draw){
  const camera=new T.PerspectiveCamera(68,1,.06,150);
  const held=new Set(),places=$('places');
  let p,spots,heading,tilt,animation,last,drag,floor=0,roomX,roomZ;
  function aim(w,h){
    camera.aspect=w/h;camera.fov=w<h?83:68;
    camera.rotation.set(tilt,heading,0,'YXZ');
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  function jump(){
    stop();
    let [,x,y,z,a,b]=spots[places.selectedIndex];
    floor=y;
    // A custom layout may occupy a preset aisle. Find the nearest free spot.
    if(!allowed(x,z)){
      search:for(let radius=.4;radius<6;radius+=.4)for(let j=0;j<16;j++){
        const dx=radius*Math.cos(j*Math.PI/8),dz=radius*Math.sin(j*Math.PI/8);
        if(allowed(x+dx,z+dz)){
          a=Math.atan2(Math.sin(a)*3+dx,Math.cos(a)*3+dz);
          x+=dx;z+=dz;break search;
        }
      }
    }
    camera.position.set(x,y+1.86,z);
    heading=a;tilt=b;
    draw();
  }
  function start(project){
    p=project;
    roomX=Math.max(9,...p.nodes.map(n=>Math.abs(n.x)+2));
    roomZ=Math.max(6,...p.nodes.map(n=>Math.abs(n.z)+2));
    const campus=p.environment==='Campus',office=p.environment==='Office';
    spots=campus?[
      ['Design studio · 2F',-5.55,Campus.level({floor:2,x:-6}),3.73,.56,-.17],
      ['IT department · 1F',-5.28,0,3.62,.51,-.15],
      ['IT router',-3.37,0,1.04,-2.26,-.48],
      ['Data center',8.24,0,3.72,.02,-.15],
      ['Service road',2,0,3.82,0,-.16]
    ]:office?[
      ['Design studio',-5.1,0,4.98,.52,-.2],['IT department',1.89,0,5.02,.31,-.21],
      ['Web server room',5.23,0,4.94,-.26,-.16]
    ]:[['Network overview',0,0,5.7,0,-.2]];
    for(const n of p.nodes){
      const y=campus?Campus.level(n):0;
      const distance=Math.min(3.5,(campus?4.08:5.64)-n.z);
      const back=distance<1.7;
      const z=back?n.z-3:n.z+distance;
      spots.push([n.name,n.x,y,z,back?Math.PI:0,n.type==='Computer'||n.type==='Server'?-.19:-.43]);
    }
    places.replaceChildren(...spots.map(([label],i)=>new Option(label,String(i))));
    places.selectedIndex=0;jump();
  }
  function allowed(x,z){
    const campus=p.environment==='Campus';
    if(campus){
      if(z< -1.79||z>4.01||x< -10.54||x>11.85)return false;
      if(floor>0&&x>-.45)return false;
      if(Math.abs(x+3.98)<.32&&(z<.18||z>2.49))return false;
      if([-.08,4.31].some(wall=>Math.abs(wall-x)<.22))return false;
      if(Math.abs(x-.46)<.64&&z>.76&&z<2.57)return false;
    }else if(p.environment!=='Grid'){
      if(Math.abs(x)>roomX-.41||z<1.97-roomZ||z>roomZ-.37)return false;
      if(p.environment==='Office'&&Math.abs(Math.abs(x)-3.24)<.33&&Math.abs(Math.abs(z)-1.65)>.51)return false;
    }else if(Math.max(Math.abs(x),Math.abs(z))>54)return false;
    return !p.nodes.some(n=>{
      if(campus&&floor!==Campus.level(n))return false;
      const desk=n.type==='Computer'&&['Office','Campus'].includes(p.environment);
      return Math.abs(x-n.x)<(desk?1.55:1.12)&&Math.abs(z-n.z)<(desk?1.25:.92);
    });
  }
  function step(dt){
    const axis=(a,b)=>Number(held.has(a))-Number(held.has(b));
    heading+=axis('arrowleft','arrowright')*dt*1.85;
    tilt=T.MathUtils.clamp(tilt+axis('arrowup','arrowdown')*dt,-1.25,1.25);
    const f=axis('w','s'),r=axis('d','a'),speed=dt*3.65/Math.max(1,Math.hypot(f,r));
    const at=camera.position;
    const x=at.x+speed*(r*Math.cos(heading)-f*Math.sin(heading));
    const z=at.z-speed*(f*Math.cos(heading)+r*Math.sin(heading));
    if(allowed(x,at.z))at.x=x;
    if(allowed(at.x,z))at.z=z;
    draw();
  }
  function advance(now){
    if(!held.size||!p||document.querySelector('dialog[open]'))return stop();
    step(Math.min(.075,Math.max(0,(now-last)/1000)));last=now;
    animation=requestAnimationFrame(advance);
  }
  function hold(key){
    held.add(key);
    if(!animation){last=performance.now();step(.043);animation=requestAnimationFrame(advance)}
  }
  function stop(){held.clear();drag=null;cancelAnimationFrame(animation);animation=null}
  window.addEventListener('blur',stop);
  window.addEventListener('keydown',e=>{
    if(!p||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]')||e.target.matches('input,select'))return;
    const key=e.key.toLowerCase();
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
  return {camera,start,aim,jump,
    exit(){stop();p=null},
    down(e){canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:heading,b:tilt}},
    move(e){
      if(drag?.id!==e.pointerId)return;
      heading=drag.a-(e.clientX-drag.x)*.005;
      tilt=T.MathUtils.clamp(drag.b-(e.clientY-drag.y)*.005,-1.25,1.25);draw();
    },
    up(){drag=null},
    sameFloor(n){return p.environment!=='Campus'||Campus.level(n)===floor}
  };
}

// Detail uses shared instanced parts and scene-local textures, all generated offline.
function decorateRooms(T,kits,shell,p,lighting){
  const campus=p.environment==='Campus',office=p.environment==='Office';
  const wall=shell.userData.wall,details=kits.kit(),rear=kits.kit(),interior=kits.kit();
  const b=details.box,r=rear.box,u=interior.box;
  const level=lighting.level(),night=lighting.config.light==='Twilight';
  const ink=0x081727,steel=0x577187,silver=0xb8ced9,cyan=0x78dcff,mint=0x4cf2c2,warm=0xffbc62;
  const x=Math.max(9,...p.nodes.map(n=>Math.abs(n.x)+2)),z=Math.max(6,...p.nodes.map(n=>Math.abs(n.z)+2));
  const resources=new Set();
  function own(resource){resources.add(resource);return resource}
  shell.userData.cleanup=()=>{for(const item of resources)item.dispose()};
  function panel(parent,px,y,pz,width,height,paint){
    const sheet=document.createElement('canvas');
    sheet.width=level>1?1024:512;sheet.height=Math.round(sheet.width*height/width);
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
  function glass(px,y,pz,width,height,angle){
    const pane=new T.Mesh(own(new T.PlaneGeometry(width,height)),own(new T.MeshBasicMaterial({
      color:0x85d8ff,opacity:night?.105:.16,transparent:true,side:T.DoubleSide,depthWrite:false
    })));
    pane.position.set(px,y,pz);pane.rotation.y=angle;shell.add(pane);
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
    const mat=own(new T.MeshStandardMaterial({map,metalness:kind==='metal'?.28:.02,roughness:kind==='wood'?.6:.87}));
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
    for(const [floor,accent] of [[0,mint],[Campus.level({x:-7,floor:2}),warm]]){
      for(const xx of [-9.38,-7.56,-5.7])chair(xx,floor,-1.48);
      for(const xx of [-10.3,-5.1]){
        r(0xf2f6ed,xx,floor+.935,-2.5,.52,.02,.34,false,.1);
        r(0x4b8db0,xx,floor+.951,-2.5,.31,.022,.024,false,.1);
      }
      for(const xx of [-11.85,-.08])glass(xx,floor+2.51,-.04,8.35,4.71,Math.PI/2);
      lightStrip(r,wall,-7.9,floor+4.64,-2.3,6.85,accent);
      plaque(-2.02,floor+4.57,-3.12,3.48,floor?'FLOOR SWITCH':'IT DEPARTMENT',floor?'02':'01',floor?'#ffc879':'#62ffcb');
      // Finish the open cutaway in first-person mode.
      u(0x293f55,-5.96,floor+5.1,0,11.91,.09,8.78);
      for(let i=0;i<7;i++)u(steel,-5.96,floor+5.035,-3.66+i*1.18,11.87,.044,.046);
      for(const xx of [-8.6,-5.86,-2])lightStrip(u,interior.group,xx,floor+4.97,.3,2.17,accent);
      for(let i=0;i<6;i++)u(steel,-11.84+i*2.34,floor+2.4,4.34,.105,4.8,.1);
      u(steel,-5.98,floor+.42,4.33,11.94,.85,.12);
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
    if(night)for(const [xx,zz] of [[1.04,-2.4],[3.06,.1]]){
      const bulb=lighting.halo(warm,2.7,.68);bulb.position.set(xx,3.25,zz);shell.add(bulb);
    }
  }else{
    if(office){
      const mid=(x+3.24)/2;
      plaque(-mid,3.65,-z+.04,3.18,'DESIGN STUDIO','01','#ffca79');
      for(let i=0;i<4;i++)rackFront(4+i*1.35,-z+1.085,8);
      dashboard(0,1.87,-z+.08,4.1);
      for(const xx of [-1.12,1.12])chair(xx,0,-z+1.99);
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
  for(let i=0;i<52;i++){
    const a=i*Math.PI/26,h=4+(i*13%19)*.79;
    const px=Math.sin(a)*43,pz=Math.cos(a)*43;
    u(night?0x152c47:0x7799b0,px,h/2-3,pz,5.15,h,4.44,false,a);
    if(level>1)for(let k=0;k<h-2;k+=1.35){
      u((i+Math.floor(k))%4?0x447398:warm,px-Math.sin(a)*2.24,k-2,pz-Math.cos(a)*2.24,3.7,.22,.06,true,a);
    }
  }
  wall.add(rear.finish());shell.add(details.finish());
  shell.userData.interior=interior.finish();shell.userData.interior.visible=false;shell.add(interior.group);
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
