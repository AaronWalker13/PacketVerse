// One shared surface for the three displays, reused across scene rebuilds.
function garrettDesk(T,batch){
  const kit=batch(),{box,limb}=kit,steel=0x263548,black=0x101828,mint=0x38dccc;
  box(0xbf814f,0,.92,1.36,4.14,.095,1.45);
  box(steel,0,.855,1.36,4.1,.04,1.42);
  for(const x of [-1.91,1.91])box(steel,x,.42,1.4,.09,.86,1.11);
  // Padded chair and five caster spokes, batched with the desk.
  limb(steel,[0,.1,0],[0,.54,0],.075);
  kit.soft(black,0,.55,0,.447,.096,.405);
  kit.soft(black,0,1,-.297,.396,.505,.107);
  kit.soft(steel,0,1.38,-.309,.287,.128,.105);
  for(let i=0;i<5;i++){
    const a=2*Math.PI*i/5,x=.44*Math.sin(a),z=.44*Math.cos(a);
    limb(steel,[0,.151,0],[x,.096,z],.034);
    kit.soft(black,x,.059,z,.051,.057,.062);
  }
  for(const s of [-1,1]){
    limb(steel,[s*.27,.535,0],[s*.39,.604,0],.028);
    limb(steel,[s*.39,.604,0],[s*.39,.84,0],.028);
    kit.soft(black,s*.39,.84,.03,.069,.038,.245);
    kit.soft(steel,s*.29,1.01,-.248,.077,.396,.092);
  }
  box(steel,0,.985,1,1.73,.025,.59);
  box(black,0,1.01,1,.97,.04,.32);
  for(let i=0;i<14;i++)for(let j=0;j<4;j++)
    box(i%5?0x627391:mint,i*.065-.42,1.039,.9+j*.064,.054,.016,.046);
  kit.soft(black,-.68,1.045,.98,.077,.064,.127);
  for(const x of [-1.3,0,1.3]){
    box(black,x,.99,1.74,.52,.04,.39);
    box(steel,x,1.22,1.73,.094,.47,.1);
    box(black,x,1.66,1.69,1.298,.857,.107);
    for(const dx of [-.636,.636])box(black,x+dx,1.66,1.621,.031,.85,.046);
    box(mint,x-.55,1.245,1.632,.052,.009,.01);
  }
  function can(x,z,color,fallen=false){
    const pt=t=>fallen?[x+t,1.054,z]:[x,.97+t,z];
    limb(color,pt(0),pt(.264),.088);
    for(const y of [0,.094,.25])limb(0xededed,pt(y),pt(y+.016),.086);
    limb(steel,pt(.266),pt(.27),.033);
  }
  can(1.73,.94,0xd83842);can(1.47,1.19,0x5d44cf);can(-1.76,1.15,0xff8029);can(-1.56,.85,0xc52553,true);
  const group=kit.finish(),canvas=document.createElement('canvas');
  canvas.width=1152;canvas.height=240;
  const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter;
  const screen=new T.Mesh(new T.PlaneGeometry(3.9,.78),new T.MeshBasicMaterial({map}));
  screen.rotation.y=Math.PI;screen.position.set(0,1.66,1.63);group.add(screen);
  function rect(c,...r){ctx.fillStyle=c;ctx.fillRect(...r)}
  function print(c,s,x,y){ctx.fillStyle=c;ctx.fillText(s,x,y)}
  function poly(c,...pts){
    ctx.fillStyle=c;ctx.beginPath();
    for(let i=0;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);
    ctx.closePath();ctx.fill();
  }
  const lines=['function cast(line) {','  const fish = lake.next()','  if (fish) {','    pack.push(fish)','    xp += fish.value','  }','  return pack.length','}'];
  const server=['function publish(page) {','  const data = page.json()','  if (data.ready) {','    cache.set(data.id, data)','    queue.push(data.id)','  }','  return queue.length','}'];
  let last=-1;
  function paint(seconds){
    const tick=Math.floor(seconds*8);
    if(tick===last)return;
    last=tick;
    ctx.font='bold 16px monospace';
    for(const x of [0,768]){
      rect('#111729',x,0,384,240);
      for(let i=0;i<15;i++){
        const n=i+Math.floor(tick/4)+(x?4:0),y=i*18-tick%4*4;
        print('#7586a1',String(n%90+10),x+16,y);
        print(['#67e5df','#f6ba79','#d099fc'][n%3],(x?server:lines)[n%8],x+54,y);
      }
      rect('#283454',x,0,384,27);print('#cbdcf6',x?'●  server.js    / live':'●  fishing.js   / live',x+20,19);
    }
    ctx.save();ctx.translate(384,0);
    rect('#7da345',0,0,384,240);
    poly('#408eaf',0,40,155,107,384,2,384,57,152,163,0,96);
    for(let i=0;i<12;i++)rect('#92dddb',8+i*12+tick%8,65+i*5,9,3);
    poly('#dabe7d',60,240,242,50,274,60,111,240);
    for(let i=0;i<7;i++)rect('#915d38',165+i*7,131-i*7,42,6);
    for(const x of [206,274]){
      rect('#666575',x,24,40,48);rect('#aea59a',x,24,25,48);
      rect('#342e40',x+9,39,6,14);poly('#963938',x-5,25,x+20,0,x+45,25);
    }
    for(const [x,y] of [[39,57],[80,75],[309,155],[343,127],[242,197],[42,195],[275,217]]){
      rect('#66412f',x-4,y-21,9,25);
      for(let i=0;i<3;i++)poly(['#194638','#22664b','#418657'][i],x-25+i*4,y-10-i*16,x,y-53-i*12,x+25-i*4,y-10-i*16);
    }
    rect('#503637',135,175,19,17);rect('#b72c31',130,151,27,29);rect('#ece2c0',135,139,17,16);
    rect('#51566a',133,135,20,9);rect('#f3c760',116,121,54,5);
    print('#fffbd0','+25 XP',161,165-tick%21);
    rect('#332632',0,211,384,29);print('#ffda84','◆  Mossvale     •     PV-3F-17',22,232);
    ctx.restore();map.needsUpdate=true;
  }
  paint(0);
  return {group,paint};
}
