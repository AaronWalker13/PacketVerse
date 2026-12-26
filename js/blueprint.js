// A drafting surface over the editor. Positions convert back to project units.
function makeBlueprint(root,onPick,onMove){
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  canvas.id='blueprint';canvas.tabIndex=0;
  canvas.setAttribute('aria-label','Network blueprint. Select devices, packets or links. Drag a device to move it.');
  root.append(canvas);
  let w,h,scale,portrait,cx,cz,originY,project,drag,zoom=1,refresh;
  let targets=[];
  const color={Router:'#6ff4ca',Computer:'#8fc8ff',Switch:'#c1b3ff',Server:'#ffd186'};
  function screen(x,z){
    const dx=(x-cx)*scale,dz=(z-cz)*scale;
    return {x:w/2+(portrait?-dz:dx),y:originY+(portrait?dx:dz)};
  }
  function position(x,y){
    const r=canvas.getBoundingClientRect();
    const dx=(x-r.left-w/2)/scale,dy=(y-r.top-originY)/scale;
    return {x:cx+(portrait?dy:dx),z:cz+(portrait?-dx:dy)};
  }
  function line(x,y,u,v,stroke,width=1){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);
    ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();
  }
  function square(x,y,width,height,r,stroke,fill){
    ctx.beginPath();ctx.roundRect(x,y,width,height,r);
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.stroke()}
  }
  function glyph(type,x,y,on,size){
    ctx.save();ctx.translate(x,y);ctx.scale(size/19,size/19);
    const c=color[type],ink='#0c2339';
    if(on)square(-23,-23,46,46,11,'#fff','#2f6878');
    square(-19,-19,38,38,8,c,ink);
    if(type==='Computer'){
      square(-11,-9,22,15,2,c);
      line(0,6,0,10,c,2);line(-6,10,6,10,c,2);
    }else if(type==='Router'){
      for(let i=0;i<4;i++){
        line(0,-2,0,-12,c,2);line(0,-12,-4,-8,c,2);line(0,-12,4,-8,c,2);
        ctx.rotate(Math.PI/2);
      }
    }else{
      for(const yy of (type==='Switch'?[0]:[-6,6])){
        square(-12,yy-4,24,9,2,c);
        for(let j=0;j<(type==='Switch'?5:2);j++)square(-9+j*4,yy-1,2.5,3,0,null,c);
      }
    }
    ctx.restore();
  }
  function draw(p,s,selected,mode,labels,redraw){
    refresh=redraw;
    w=root.clientWidth;h=root.clientHeight;
    if(!w||!h)return;
    const ratio=Math.min(2,devicePixelRatio);
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    }
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.fillStyle='#0a2034';ctx.fillRect(0,0,w,h);
    if(p!==project){project=p;drag=null;zoom=1}
    const campus=p.environment==='Campus';
    const positions=p.nodes.map(n=>({n,x:n.x,z:n.z-(campus?5*Campus.level(n)/Campus.height:0)}));
    if(!drag){
      const xs=positions.map(o=>o.x),zs=positions.map(o=>o.z);
      const xmin=Math.min(-4,...xs),xmax=Math.max(4,...xs),zmin=Math.min(-2.5,...zs),zmax=Math.max(2.5,...zs);
      cx=(xmin+xmax)/2;cz=(zmin+zmax)/2;
      portrait=w<h*.88;
      const spanX=xmax-xmin,spanZ=zmax-zmin;
      const traceBar=!$('journey').hidden;
      const top=traceBar&&innerWidth<=600?134:92;
      const bottom=traceBar?(innerWidth<=600?102:innerWidth<=1100?185:154):105;
      originY=(top+h-bottom)/2;
      scale=Math.max(3,Math.min((w-116)/(portrait?spanZ:spanX),(h-top-bottom)/(portrait?spanX:spanZ)))*zoom;
    }
    const gap=Math.max(14,scale/2);
    for(let i=-1;i<=w/gap;i++)line(i*gap,0,i*gap,h,i%4?'#102b42':'#163750');
    for(let i=-1;i<=h/gap;i++)line(0,i*gap,w,i*gap,i%4?'#102b42':'#163750');
    const pts=new Map(),size=Math.min(19,Math.max(12,scale*.41));
    for(const {n,x,z} of positions){
      const d=drag?.target?.id===n.id?drag.delta:null;
      pts.set(n.id,screen(x+(d?.x||0),z+(d?.z||0)));
    }
    targets=[];
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineCap='round';
    const active=new Set([...s.flights.values()].filter(f=>!s.guide||f.id===1).map(f=>f.link));
    for(const l of p.links){
      const a=pts.get(l.a),b=pts.get(l.b),id=Engine.key(l.a,l.b);
      const down=s.failed.has(id),chosen=selected===id;
      const c=down?'#ff807c':chosen?'white':active.has(id)?'#56f6c5':l.medium==='Fiber'?'#eeb769':l.medium==='Wi-Fi'?'#c79aff':'#5a8bb3';
      if(l.medium==='Wi-Fi')ctx.setLineDash([2,6]);
      if(down)ctx.setLineDash([6,6]);
      line(a.x,a.y,b.x,b.y,c,chosen?4:2);ctx.setLineDash([]);
      const length=Math.hypot(b.x-a.x,b.y-a.y);
      for(let i=1;i<length/10;i++)targets.push({kind:'link',id,x:a.x+(b.x-a.x)*i*10/length,y:a.y+(b.y-a.y)*i*10/length,r:9});
      if(down||chosen||mode==='connect'){
        const x=(a.x+b.x)/2,y=(a.y+b.y)/2;
        square(x-23,y-10,46,20,5,c,'#0a2034');ctx.fillStyle=c;ctx.font='11px system-ui';ctx.fillText(down?'Down':l.ms+' ms',x,y);
      }
    }
    for(const {n} of positions){
      const {x,y}=pts.get(n.id);
      glyph(n.type,x,y,selected===n.id,size);
      targets.push({kind:'device',id:n.id,x,y,r:size+6});
      if(labels){
        const small=w<510;
        ctx.font='600 '+(small?10:12)+'px system-ui';
        const length=Math.min(ctx.measureText(n.name).width+10,small?76:112);
        const side=portrait&&Math.abs(x-w/2)+size+length+8<w/2;
        const left=side?x+(x<w/2?-1:1)*(size+length/2+5):Math.max(length/2+2,Math.min(w-length/2-2,x));
        const yText=side?y:y+size+13;
        square(left-length/2,yText-9,length,18,4,null,'#071829');
        ctx.fillStyle='#eef7ff';ctx.fillText(n.name,left,yText,length-6);
        if(!small&&scale>36){
          ctx.fillStyle='#aacde6';ctx.font='11px monospace';ctx.fillText(n.ip,left,yText+17);
        }
        targets.push({kind:'device',id:n.id,x:left,y:yText,r:10,rx:length/2});
      }
    }
    if(mode==='select')for(const f of s.flights.values()){
      if(s.guide&&f.id!==1)continue;
      const a=pts.get(f.from),b=pts.get(f.to),d=Math.hypot(b.x-a.x,b.y-a.y);
      const pad=Math.min(.4,(size+10)/(d||1)),u=pad+f.f*(1-2*pad);
      const x=a.x+(b.x-a.x)*u,y=a.y+(b.y-a.y)*u;
      const reverse=Engine.protocols[Engine.streamFor(p,f.id).protocol][f.phase][1];
      const r=s.guide?13:9;
      square(x-r,y-r,r*2,r*2,r,'#0a2034',reverse?'#83caff':'#ffd16c');
      ctx.fillStyle='#081928';ctx.font='bold 10px system-ui';ctx.fillText(f.id,x,y,2*r-2);
      targets.push({kind:'packet',id:f.id,x,y,r:r+2});
    }
    canvas.style.cursor=mode==='select'?'default':'crosshair';
  }
  function hit(x,y){return targets.findLast(t=>Math.abs(t.x-x)<(t.rx||t.r)&&Math.abs(t.y-y)<t.r)}
  canvas.onpointerdown=e=>{
    if(e.button!==0||drag)return;
    drag={target:hit(e.offsetX,e.offsetY),ptr:e.pointerId,start:position(e.clientX,e.clientY)};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag){if(hit(e.offsetX,e.offsetY))canvas.style.cursor='pointer';else canvas.style.cursor='default';return}
    if(drag.ptr!==e.pointerId||drag.target?.kind!=='device'||!$('pointer').matches('[aria-pressed=true]'))return;
    const p=position(e.clientX,e.clientY);
    if(Math.hypot(p.x-drag.start.x,p.z-drag.start.z)*scale<5&&!drag.delta)return;
    drag.delta={x:p.x-drag.start.x,z:p.z-drag.start.z};refresh();
  };
  canvas.onpointerup=e=>{
    if(!drag||drag.ptr!==e.pointerId)return;
    const {target,delta}=drag;drag=null;
    if(delta){
      const n=project.nodes.find(n=>n.id===target.id);
      onMove(n.id,{x:snap(n.x+delta.x),z:snap(n.z+delta.z)});
    }else onPick(target?.kind||'ground',target?.id,place(e.clientX,e.clientY));
    refresh();
  };
  canvas.onlostpointercapture=()=>{if(drag){drag=null;refresh()}};
  const snap=v=>Math.min(50,Math.max(-50,Math.round(v*4)/4));
  function place(x,y){const p=position(x,y);return {x:snap(p.x),z:snap(p.z)}}
  function scaleBy(f){zoom=f?Math.max(.5,Math.min(3,zoom*f)):1;refresh?.()}
  canvas.onwheel=e=>{e.preventDefault();scaleBy(e.deltaY>0?.9:1.1)};
  return {draw,position:place,scaleBy};
}
