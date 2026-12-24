function createNetwork(stage, links) {
  const T=THREE, canvas=stage.querySelector('canvas');
  const renderer=new T.WebGLRenderer({canvas,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,100);
  scene.background=new T.Color(0x091420);
  const vec=(x,y,z)=>new T.Vector3(x,y,z);
  const metal=color=>new T.MeshStandardMaterial({color,metalness:.32,roughness:.55});
  const glow=color=>new T.MeshBasicMaterial({color});
  const steel=metal(0x68859f), graphite=metal(0x233850), black=metal(0x071321);
  const amber=glow(0xffbc45), white=glow(0xfff3bd);
  const cube=new T.BoxGeometry();
  function mesh(parent,geometry,material,x=0,y=0,z=0){
    const item=new T.Mesh(geometry,material);
    item.position.set(x,y,z);
    parent.add(item);
    return item;
  }
  function box(parent,mat,x,y,z,w,h,d){
    const m=mesh(parent,cube,mat,x,y,z);
    m.scale.set(w,h,d);
    return m;
  }
  function tag(kind,text=''){
    const el=document.createElement(kind==='parcel'?'button':'div');
    el.className='tag '+kind;
    el.textContent=text;
    stage.append(el);
    return el;
  }
  scene.add(new T.HemisphereLight(0xcceaff,0x516689,1.85));
  const sun=new T.DirectionalLight(0xfff7e7,2.3);
  sun.position.set(-5,9,4);
  scene.add(sun);
  const grid=new T.GridHelper(70,70,0x24394e,0x192c3f);
  scene.add(grid);

  const positions={A:vec(-7,0,0),B:vec(7,0,0),C:vec(0,0,5),D:vec(0,0,-5)};
  // Soft contact shadows under the cabinets, independent of camera angle.
  const shade=document.createElement('canvas');
  shade.width=shade.height=128;
  const ctx=shade.getContext('2d'), fade=ctx.createRadialGradient(64,64,23,64,64,64);
  fade.addColorStop(0,'rgba(0,0,0,.95)');
  fade.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=fade;
  ctx.fillRect(0,0,128,128);
  const shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,depthWrite:false});
  const devices={}, cables={}, packets=new Map();
  for(const [id,p] of Object.entries(positions)){
    const rack=new T.Group(), led=glow(0x68ebc9);
    rack.position.copy(p);
    scene.add(rack);
    mesh(rack,new T.PlaneGeometry(5.5,4.5),shadow,.12,.012,-.1).rotation.x=-Math.PI/2;
    const endpoint=id==='A'||id==='B';
    const layers=endpoint?3:1;
    box(rack,black,0,.08,0,2.7,.16,2.1);
    box(rack,led,0,.18,0,2.56,.06,1.98);
    box(rack,graphite,0,.26,0,2.6,.12,2);
    for(let j=0;j<layers;j++){
      const y=.56+j*.47;
      box(rack,black,0,y,0,2.32,.46,1.65);
      box(rack,steel,0,y,0,2.38,.4,1.68);
      for(const side of [-1,1]){
        box(rack,graphite,0,y,side*.85,2.24,.31,.04);
        for(let i=0;i<8;i++){
          const x=-.94+i*.24;
          box(rack,black,x,y,side*.88,.185,.18,.04);
          box(rack,i%3?led:amber,x,y+.062,side*.904,.095,.028,.01);
        }
        box(rack,led,.96,y,side*.88,.08,.14,.04);
        for(let i=0;i<9;i++) box(rack,black,side*1.195,y,i*.14-.56,.02,.23,.06);
      }
    }
    const top=.32+.47*layers;
    box(rack,graphite,0,top,0,2.4,.07,1.7);
    for(let i=0;i<6;i++) box(rack,black,-.98+i*.08,top+.04,0,.045,.015,1.15);
    box(rack,led,.98,top+.04,0,.045,.015,1.15);
    devices[id]={led,label:tag('device',id),anchor:p.clone().add(vec(0,top+.08,0))};
  }

  for(const key of Object.keys(links)){
    const a=positions[key[0]], b=positions[key[1]];
    const start=a.clone().lerp(b,.17), finish=a.clone().lerp(b,.83);
    start.y=finish.y=.48;
    const mid=start.clone().lerp(finish,.5);
    mid.y=.17;
    const curve=new T.CatmullRomCurve3([start,mid,finish]);
    const light=glow(0x68ebc9);
    mesh(scene,new T.TubeGeometry(curve,32,.115,10),graphite);
    mesh(scene,new T.TubeGeometry(curve,32,.061,8),light,0,.092,0);
    for(const f of [0,1]){
      const plug=box(scene,steel,0,0,0,.33,.32,.44);
      plug.position.copy(curve.getPoint(f));
      plug.lookAt(mid);
    }
    const pulse=mesh(scene,new T.SphereGeometry(.096,10,8),white);
    cables[key]={curve,light,pulse,label:tag('cable'),anchor:mid.clone().multiplyScalar(1.43)};
  }

  let state, width,height, yaw=-.22, pitch=.78, zoom=1, follow=null;
  const occupied=[];
  function place(label,position,offset=0,w=28,h=28){
    const v=position.clone().project(camera);
    let x=(1+v.x)*width/2, y=(1-v.y)*height/2+offset;
    if(label.classList.contains('cable')){
      // Slide annotations away from packet IDs and chassis as the camera turns.
      const outside=y<height/2?-1:1;
      x=T.MathUtils.clamp(x,w/2+3,width-w/2-3);
      const next=[0,1,2,-1,-2,3,-3].map(i=>y+i*outside*h).find(py=>
        py>h/2&&py<height-h/2&&!occupied.some(r=>
          Math.abs(x-r.x)<(w+r.w)/2&&Math.abs(py-r.y)<(h+r.h)/2));
      label.hidden=next===undefined||Math.abs(v.x)>1.1;
      if(label.hidden)return;
      y=next;
    }
    occupied.push({x,y,w,h});
    label.style.left=x+'px';
    label.style.top=y+'px';
  }
  function draw(){
    if(!state||stage.hidden)return;
    const {t,flights,active,failed,queues}=state;
    if(width!==stage.clientWidth||height!==stage.clientHeight){
      width=stage.clientWidth;
      height=stage.clientHeight;
      renderer.setSize(width,height,false);
    }
    for(const [id,packet] of packets){
      packet.body.visible=flights.has(id);
      packet.label.hidden=!packet.body.visible;
    }
    for(const [id,e] of flights){
      if(!packets.has(id)){
        const body=new T.Group(), label=tag('parcel',id);
        box(body,amber,0,0,0,.43,.39,.58);
        box(body,white,0,0,0,.45,.41,.1);
        scene.add(body);
        label.setAttribute('aria-label','Follow packet '+id);
        label.onclick=()=>{follow=follow===id?null:id;draw()};
        packets.set(id,{body,label});
      }
      const {body}=packets.get(id), curve=cables[e.detail].curve;
      const f=(t-e.t)/(e.value-e.t);
      body.position.copy(curve.getPointAt(f));
      body.position.y+=.39;
      body.lookAt(body.position.clone().add(curve.getTangentAt(f)));
    }
    if(!flights.has(follow))follow=null;
    const center=follow?packets.get(follow).body.position:vec(0,.64,0);
    camera.position.copy(center).add(vec(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(30));
    camera.lookAt(center);
    const aspect=width/height;
    const half=Math.max(9.9/aspect,6.2,(7*Math.abs(Math.sin(yaw))+1.9)*Math.sin(pitch))/(zoom*(follow?2.3:1));
    Object.assign(camera,{left:-half*aspect,right:half*aspect,top:half,bottom:-half});
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    occupied.length=0;
    for(const [id,d] of Object.entries(devices)){
      d.led.color.setHex(active.some(p=>p.includes(id))?0x64ffcc:0x7291ac);
      place(d.label,d.anchor,0,1.35*height/half,1.55*height/half);
    }
    for(const id of flights.keys()){
      const p=packets.get(id);
      place(p.label,p.body.position,-19,30,48);
      p.label.setAttribute('aria-pressed',follow===id);
    }
    for(const [key,c] of Object.entries(cables)){
      const down=key in failed, live=!down&&active.some(p=>p.includes(key));
      c.light.color.setHex(down?0xff534a:live?0x63ffcd:0x57728c);
      c.pulse.visible=live;
      c.pulse.position.copy(c.curve.getPointAt((t/3)%1));
      c.pulse.position.y+=.17;
      const l=links[key];
      c.label.className='tag cable'+(down?' off':live?' lit':'');
      const caption=key+' '+l.ms+' ms'+(down?' × DOWN':' · Q '+(queues[key]||0)+'/'+l.limit);
      if(c.label.textContent!==caption)c.label.textContent=caption;
      place(c.label,c.anchor,0,width<510?104:134,width<510?24:32);
    }
    renderer.render(scene,camera);
  }
  function orbit(dx,dy){
    yaw+=dx;
    pitch=T.MathUtils.clamp(pitch+dy,.28,1.52);
    draw();
  }
  function scale(factor){
    zoom=T.MathUtils.clamp(zoom*factor,.55,3);
    draw();
  }
  let drag=null;
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    drag=[e.clientX,e.clientY];
  };
  canvas.onpointermove=e=>{
    if(!drag||!canvas.hasPointerCapture(e.pointerId))return;
    orbit((drag[0]-e.clientX)*.008,(e.clientY-drag[1])*.008);
    drag=[e.clientX,e.clientY];
  };
  canvas.onlostpointercapture=()=>drag=null;
  canvas.onwheel=e=>{e.preventDefault();scale(e.deltaY<0?1.1:1/1.1)};
  document.getElementById('in').onclick=()=>scale(1.2);
  document.getElementById('out').onclick=()=>scale(1/1.2);
  function reset(){
    follow=null; yaw=-.22; pitch=.78; zoom=1; draw();
  }
  document.getElementById('home').onclick=reset;
  canvas.onkeydown=e=>{
    const actions={ArrowUp:()=>orbit(0,.1),ArrowDown:()=>orbit(0,-.1),ArrowLeft:()=>orbit(-.1,0),ArrowRight:()=>orbit(.1,0),'+':()=>scale(1.2),'-':()=>scale(1/1.2),Escape:reset};
    if(actions[e.key]){e.preventDefault();actions[e.key]()}
  };
  new ResizeObserver(draw).observe(stage);
  return {update(next){state=next;draw()},unfollow(){follow=null}};
}
