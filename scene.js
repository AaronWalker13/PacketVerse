// Both the palette and the editor render the same small hardware models.
function makeStudioView(canvas, onPick, onMove) {
  const T=THREE, V=(x,y,z)=>new T.Vector3(x,y,z);
  let renderer;
  try {renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})}
  catch {renderer=null}
  const fallback=renderer?null:canvas.getContext('2d');
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,500);
  const light=new T.DirectionalLight(0xfff8e8,2);
  light.position.set(3,9,5);
  scene.add(new T.HemisphereLight(0xd7efff,0x869fb2,1.75),light);
  const block=new T.BoxGeometry(), alloy=new T.MeshStandardMaterial({metalness:.28,roughness:.5});
  const glow=new T.MeshBasicMaterial();
  function hardware(type){
    // Batch all the ports and slots into two draw calls per device.
    const root=new T.Group(), parts=[[],[]];
    function box(color,x,y,z,w,h,d,lit=false){
      parts[+lit].push([color,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z)]);
    }
    const dark=0x152437, steel=0x7b97b2, black=0x050f1c, mint=0x62ffcc, blue=0x69caff;
    if(type==='Computer'){
      box(steel,0,.08,0,.82,.12,.48);
      box(dark,0,.48,0,.18,.86,.17);
      box(dark,0,1.1,0,1.75,1.1,.17);
      box(0x206698,0,1.11,.09,1.58,.9,.02,true);
      for(let i=0;i<6;i++)box(i%2?mint:blue,-.52+i*.2,.85+i%3*.07,.11,.12,.21+i%3*.14,.02,true);
      box(steel,0,.07,.66,1.25,.1,.38);
      for(let i=0;i<3;i++)box(dark,0,.13,.54+i*.105,1.16,.02,.065);
      box(steel,.83,.09,.69,.19,.15,.28);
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
      box(router?0x5388ad:steel,0,height,0,2.04,.13,1.4);
      for(const s of [-1,1]){
        box(0x48617b,0,height*.53,s*.69,1.94,height*.78,.04);
        for(let i=0;i<8;i++){
          const x=-.79+i*.225;
          box(black,x,height*.5,s*.72,.175,.17,.035);
          box(i%3?mint:0xffc264,x,height*.5+.057,s*.74,.082,.036,.02,true);
          box(black,s*1.005,height/2,-.5+i*.14,.02,height*.52,.065);
        }
      }
      if(router){
        for(const side of [-1,1]){
          for(let i=0;i<6;i++)box(dark,side*.65,.727,-.41+i*.16,.22,.012,.06);
          box(steel,side*.94,.24,.755,.08,.33,.055);
        }
        box(0x245378,0,.728,0,.92,.03,.82);
        for(const s of [-1,1]){
          box(0xcaf4ff,0,.75,.14*s,.58,.025,.05,true);
          box(0xcaf4ff,.25*s,.75,.14*s,.075,.025,.17,true);
        }
      }else for(let i=0;i<10;i++)box(dark,-.77+i*.086,.493,0,.047,.018,.73);
      box(router?mint:blue,.87,height+.07,0,.044,.022,.94,true);
    }
    parts.forEach((list,i)=>{
      const m=new T.InstancedMesh(block,i?glow:alloy,list.length);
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
  const wire=new T.CylinderGeometry(1,1,1,10);
  const metal=new T.MeshStandardMaterial({color:0x344e69});
  const gold=new T.MeshBasicMaterial({color:0xffbf39});
  const reply=new T.MeshBasicMaterial({color:0x83caff});
  let p,state,selected,mode,drag,follow,preview,top=false,fitNodes=[];
  let yaw=-.27,pitch=.79,zoom=1,w,h,half;
  const center=V(0,0,0), up=V(0,1,0), plane=new T.Plane(up,0), ray=new T.Raycaster();
  const root=canvas.parentNode;
  function label(text,kind,id){
    const el=document.createElement('button');
    el.className='tag '+kind;
    el.textContent=text;
    el.onclick=()=>onPick(kind,id);
    root.append(el);
    return el;
  }
  function clear(map){
    for(const item of map.values()){
      scene.remove(item.body);
      item.tag.remove();
      item.body.traverse(m=>{if(m.isInstancedMesh)m.dispose()});
      item.core?.material.dispose();
    }
    map.clear();
  }
  function build(project){
    state=drag=preview=null;
    if(p!==project)fitNodes=project.nodes.map(({x,z})=>({x,z}));
    p=project;
    clear(models);clear(lines);clear(packets);
    follow=null;
    scene.add(grid,ring);
    for(const n of p.nodes){
      const body=hardware(n.type), base=new T.Mesh(foot,shadow);
      base.rotation.x=-Math.PI/2;base.position.set(.06,.015,.05);
      body.add(base);
      body.position.set(n.x,0,n.z);
      scene.add(body);
      const tag=label(n.name,'device',n.id);
      tag.title=n.name+' · '+n.type;
      models.set(n.id,{body,tag,n});
    }
    for(const l of p.links){
      const id=Engine.key(l.a,l.b), body=new T.Group();
      const core=new T.Mesh(wire,new T.MeshBasicMaterial());
      const sleeve=new T.Mesh(wire,metal);
      sleeve.scale.set(.108,1,.108);
      core.scale.set(.048,1,.048);
      core.position.z=.094;
      body.add(core,sleeve);
      scene.add(body);
      const tag=label('','link',id);
      tag.title=models.get(l.a).n.name+' to '+models.get(l.b).n.name;
      lines.set(id,{body,core,tag,l});
    }
  }
  function project(v){
    const a=v.clone().project(camera);
    return {x:(1+a.x)*w/2,y:(1-a.y)*h/2};
  }
  function ground(x,y){
    ray.setFromCamera({x:x*2/w-1,y:1-y*2/h},camera);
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
  function deviceTag(tag,pos){
    const {x,y}=project(pos);
    const width=Math.min(tag.textContent.length*(w<510?6:7)+14,w<510?84:132);
    const left=T.MathUtils.clamp(x,width/2+3,w-width/2-3);
    const base=y+Math.min(48,1.15*h/(2*half))+12;
    const free=[0,24,48,-24].map(offset=>base+offset).find(cy=>cy<h-12&&freeAt(left,cy,width));
    const cy=free??base;
    tag.hidden=x<0||x>w||y<0||y>h;
    if(!tag.hidden)reserved.push({left,cy,width});
    tag.style.left=left+'px';tag.style.top=cy+'px';
  }
  function frame(){
    const xs=fitNodes.map(n=>n.x),zs=fitNodes.map(n=>n.z);
    const bounds=arr=>arr.length?[Math.min(...arr),Math.max(...arr)]:[-4,4];
    const [left,right]=bounds(xs),[back,front]=bounds(zs);
    center.set((left+right)/2,.6,(back+front)/2);
    const focal=follow?packets.get(follow).body.position:center;
    const portrait=w<h*.85&&right-left>front-back;
    const turn=portrait?-Math.PI/2:0;
    const angle=turn+(top?0:yaw), elevation=top?1.5707:pitch;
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
    half=(follow?Math.max(4,4/aspect):extent*1.13)/zoom;
    Object.assign(camera,{left:-half*aspect,right:half*aspect,top:half,bottom:-half});
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  function cablePoint(a,b,f){
    return models.get(a).body.position.clone().lerp(models.get(b).body.position,f);
  }
  function draw(){
    if(!state||!root.clientWidth||!root.clientHeight)return;
    if(w!==root.clientWidth||h!==root.clientHeight){
      w=root.clientWidth;h=root.clientHeight;
      if(renderer){
        renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(w,h,false);
      }else{canvas.width=w;canvas.height=h}
    }
    for(const item of packets.values()){item.body.visible=false;item.tag.hidden=true}
    for(const {id,from,to,f,phase} of state.flights.values()){
      if(!packets.has(id)){
        const body=new T.Mesh(block,gold);
        body.scale.set(.32,.32,.38);scene.add(body);
        const tag=label(id,'packet',id);
        tag.title='Track packet '+id;
        packets.set(id,{body,tag});
      }
      const {body,tag}=packets.get(id);
      const [message,reverse]=Engine.protocols[p.protocol][phase];
      body.material=reverse?reply:gold;
      tag.classList.toggle('reply',reverse);
      tag.title=message+' #'+id+' · '+models.get(from).n.ip+' → '+models.get(to).n.ip;
      const gap=Math.min(.36,1.15/models.get(from).body.position.distanceTo(models.get(to).body.position));
      body.position.copy(cablePoint(from,to,gap+(1-gap*2)*f));body.position.y=.42;
      body.visible=mode==='select';tag.hidden=!body.visible;
    }
    if(!state.flights.has(follow))follow=null;
    frame();
    reserved.length=0;
    if(fallback)fallback.clearRect(0,0,w,h);
    ring.visible=false;
    for(const [id,item] of lines){
      const {l,body,core,tag}=item;
      const a=models.get(l.a).body.position,b=models.get(l.b).body.position;
      const down=state.failed.has(id),chosen=selected===id;
      const live=[...state.flights.values()].some(f=>f.link===id);
      const color=down?0xff635d:chosen?0xffffff:live?0x62ffca:0x6899bb;
      body.position.copy(cablePoint(l.a,l.b,.5));body.position.y=.125;
      body.scale.y=a.distanceTo(b);
      const direction=b.clone().sub(a).normalize();
      body.quaternion.setFromUnitVectors(up,direction);
      core.position.copy(up).applyQuaternion(body.quaternion.clone().invert()).multiplyScalar(.098);
      core.material.color.setHex(color);
      tag.classList.toggle('down',down);
      tag.textContent=down?'Down':l.ms+' ms';
      tag.hidden=!down&&!chosen&&mode!=='connect';
      place(tag,body.position,15);
      if(fallback){
        const s=project(a),e=project(b);
        fallback.beginPath();fallback.moveTo(s.x,s.y);fallback.lineTo(e.x,e.y);
        fallback.lineWidth=4;fallback.strokeStyle=core.material.color.getStyle();fallback.stroke();
      }
    }
    for(const [id,{body,tag,n}] of models){
      const chosen=id===selected;
      if(chosen){ring.visible=true;ring.position.copy(body.position);ring.position.y=.032}
      tag.setAttribute('aria-pressed',chosen);
      deviceTag(tag,body.position);
      if(fallback){
        const {x,y}=project(body.position);
        fallback.fillStyle=chosen?'#68ebc9':'#8cb6ce';fallback.fillRect(x-18,y-13,36,26);
        fallback.fillStyle='#0c151e';fallback.textAlign='center';fallback.fillText(n.type.slice(0,3),x,y+4);
      }
    }
    for(const [id,item] of packets)if(item.body.visible){
      item.tag.setAttribute('aria-pressed',follow===id);
      const {x,y}=project(item.body.position);
      const offsets=w<510?[0,-17,17]:[-15,-30,10];
      const dy=offsets.find(d=>freeAt(x,y+d,22))??offsets[0];
      place(item.tag,item.body.position,dy);
      reserved.push({left:x,cy:y+dy,width:22});
    }
    if(renderer)renderer.render(scene,camera);
  }
  function hit(x,y){
    const pos=ground(x,y), radius=Math.max(1.12,half*27/h);
    let best=Infinity,target;
    for(const [id,{body,n}] of models){
      const topPoint=body.position.clone();topPoint.y=heights[n.type];
      const a=project(body.position),b=project(topPoint);
      const d=Math.hypot(x-a.x,y-Math.max(b.y,Math.min(y,a.y)));
      if(d<radius*h/(2*half)&&d<best){best=d;target=id}
    }
    if(target)return target;
    for(const [id,{l}] of lines){
      const a=models.get(l.a).body.position,b=models.get(l.b).body.position;
      const nearest=new T.Line3(a,b).closestPointToPoint(pos,true,new T.Vector3());
      const d=nearest.distanceTo(pos);
      if(d<Math.max(.32,half*20/h)&&d<best){best=d;target=id}
    }
    return target;
  }
  const snap=v=>Math.min(50,Math.max(-50,Math.round(v*4)/4));
  function position(x,y){
    const box=canvas.getBoundingClientRect(),v=ground(x-box.left,y-box.top);
    return {x:snap(v.x),z:snap(v.z)};
  }
  function orbit(dx,dy){
    top=false;
    yaw+=dx;pitch=T.MathUtils.clamp(pitch+dy,.32,1.45);
    draw();
  }
  canvas.onpointerdown=e=>{
    if(drag||e.button!==0)return;
    const id=hit(e.offsetX,e.offsetY);
    drag={id,x:e.offsetX,y:e.offsetY,start:ground(e.offsetX,e.offsetY),yaw,pitch,ptr:e.pointerId};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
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
      m.body.position.set(preview.x,0,preview.z);
      draw();
    }else if(!top){yaw=drag.yaw;pitch=drag.pitch;orbit(-dx*.008,dy*.008)}
  };
  function release(e,cancel){
    if(!drag||drag.ptr!==e.pointerId)return;
    const {id,moved}=drag, point=preview;
    drag=preview=null;
    if(point){
      const m=models.get(id);
      m.body.position.set(m.n.x,0,m.n.z);
      if(!cancel)onMove(id,point);
      draw();
    }else if(!cancel&&(!moved||mode!=='select')){
      onPick(!id?'ground':typeof id==='number'?'device':'link',id,position(e.clientX,e.clientY));
    }
  }
  canvas.onpointerup=e=>release(e,false);
  canvas.onlostpointercapture=e=>release(e,true);
  function scale(f){zoom=T.MathUtils.clamp(zoom*f,.5,3);draw()}
  canvas.onwheel=e=>{e.preventDefault();scale(e.deltaY>0?.9:1.1)};
  canvas.onkeydown=e=>{
    const keys={ArrowUp:[0,.1],ArrowDown:[0,-.1],ArrowLeft:[-.1,0],ArrowRight:[.1,0]};
    if(keys[e.key]){e.preventDefault();orbit(...keys[e.key])}
  };
  new ResizeObserver(draw).observe(root);
  return {build,position,thumbnail,scale,available:!!renderer,
    update(s,id,tool){state=s;selected=id;mode=tool;draw()},
    follow(id){follow=id===follow?null:id;draw()},
    reset(){fitNodes=p.nodes.map(({x,z})=>({x,z}));zoom=1;follow=null;yaw=-.27;pitch=.79;draw()},
    toggle(){top=!top;draw();return top}
  };
}
