// All four floors share one shell. The Simulation floor selector clips it
// for inspection. Enclosed stairwells and ceilings are for walking only.
function buildTower({T,kits,shell,group,u,glass,lightStrip,panel,sign,level}){
  const {height:H,stairs:s}=Campus;
  const kit=kits.kit(true),b=kit.box;
  const ink=0x0b1d2f,steel=0x557185,aluminum=0xa4b8c5;
  const colors=[0x64ffce,0xffbf69,0xff829f,0x79cdff];
  const label=i=>'#'+colors[i].toString(16);
  // Anchor doors, call station and sign to the same rear bay. The lower two
  // floors follow the rear cutaway wall, the others follow the removable tower.
  const lower=kits.kit();
  let doorSkin;
  function brushedSteel(c,w,h){
    const finish=c.createLinearGradient(0,0,w,h*.18);
    const stops=['#475c6b','#728594','#adbdc4','#718594','#637888','#4b6071',
      '#627589','#aabdc4','#697c90','#526b7e','#34485a'];
    stops.forEach((col,i)=>finish.addColorStop(i/(stops.length-1),col));
    c.fillStyle=finish;c.fillRect(0,0,w,h);
    for(let j=0;j<h;j+=2){
      c.fillStyle=j%3?'#e0f8ff0e':'#04172614';
      c.fillRect(0,j,w,1);
    }
    const shade=c.createLinearGradient(0,0,0,h);
    shade.addColorStop(0,'#06182faa');shade.addColorStop(.08,'#d0f5ff30');
    shade.addColorStop(.68,'#223c4a00');shade.addColorStop(1,'#07182b88');
    c.fillStyle=shade;c.fillRect(0,0,w,h);
    for(const x of [0,w/2,w]){
      c.fillStyle='#e7faff91';c.fillRect(x-w*.009,0,w*.018,h);
      c.fillStyle='#132337';c.fillRect(x-w*.004,0,w*.008,h);
    }
  }
  for(const [i,name] of ['IT Department','Design Studio','Marketing','Student Services'].entries()){
    const y=i*H,accent=colors[i],bay=i<2?lower:kit,box=bay.box;
    const center=-2,face=-3.83;
    box(ink,center,y+2.46,-4.127,3.61,4.9,.145);
    box(0x22394e,center,y+2.084,-4.036,3.158,4.098,.079);
    box(ink,center,y+1.492,-3.988,2.131,2.956,.061);
    // A single generated steel texture serves every pair of sliding doors.
    if(!doorSkin)doorSkin=panel(bay.group,center,y+1.47,-3.94,1.975,2.8,brushedSteel);
    else{
      const skin=doorSkin.clone();
      skin.position.y=y+1.47;bay.group.add(skin);
    }
    for(const side of [-1,1]){
      box(steel,center+side*1.034,y+1.488,-3.935,.09,2.923,.188);
      box(aluminum,center+side*1.025,y+1.49,-3.836,.049,2.914,.016);
      box(accent,center+side*1.099,y+1.497,-3.923,.018,2.777,.03,true);
      box(steel,center+side*1.64,y+2.46,-3.992,.108,4.863,.129);
      box(accent,center+side*1.639,y+2.436,-3.914,.027,4.542,.027,true);
      for(let k=0;k<3;k++)box(0x314b62,center+side*(1.233+k*.107),y+1.477,-3.96,.074,2.85,.029);
    }
    box(steel,center,y+2.93,-3.927,2.16,.102,.167);
    box(0xe3ffff,center,y+2.888,-3.84,1.968,.031,.038,true);
    box(steel,center,y+3.54,-3.939,2.83,.99,.189);
    panel(bay.group,center,y+3.54,face,2.74,.86,(c,w,h)=>{
      c.scale(w/1180,h/230);
      c.fillStyle='#09192a';c.fillRect(0,0,1180,230);
      c.fillStyle=label(i);c.fillRect(18,18,210,194);
      c.fillStyle='#0b1d2f';c.font='850 135px system-ui';c.textAlign='center';
      c.fillText((i+1)+'F',123,163,185);
      c.textAlign='left';c.fillStyle=label(i);c.font='700 37px system-ui';
      c.fillText('E L E V A T O R',269,69);
      c.fillStyle='#f5fbff';c.font='750 82px system-ui';c.fillText(name,264,171,721);
      for(const direction of [-1,1]){
        const start=115+direction*69;
        c.strokeStyle=(direction<0?i<3:i>0)?label(i):'#314357';
        c.lineCap='round';c.lineJoin='round';c.lineWidth=16;
        c.beginPath();c.moveTo(1033,start-direction*45);c.lineTo(1084,start);
        c.lineTo(1135,start-direction*45);c.stroke();
      }
    });
    box(aluminum,-.78,y+1.5,-3.887,.321,.826,.163);
    panel(bay.group,-.78,y+1.5,-3.79,.284,.766,(c,w,h)=>{
      c.scale(w/180,h/300);c.fillStyle='#0a1826';c.fillRect(0,0,180,300);
      c.fillStyle=label(i);c.textAlign='center';c.font='bold 54px system-ui';
      c.fillText((i+1)+'F',90,73);
      c.strokeStyle=label(i);c.lineWidth=8;c.beginPath();c.arc(90,175,57,0,Math.PI*2);c.stroke();
      c.fillStyle='#f9ffff';c.font='700 44px system-ui';c.fillText('E',90,190);
      c.font='700 22px system-ui';c.fillText('CALL',90,273);
    });
    // Keep the canopy above the sign, with all trim outside its text area.
    box(steel,center,y+4.342,-3.975,3.201,.121,.361);
    box(accent,center,y+4.26,-3.857,2.946,.043,.115,true);
    box(ink,center,y+.032,-2.923,2.91,.02,1.987);
    for(let j=0;j<6;j++)for(let k=0;k<4;k++){
      box((j+k)%2?0x3b5364:0x415c72,-3.2+j*.48,y+.045,-3.633+k*.477,.47,.018,.464);
    }
    for(const side of [-1,1]){
      box(accent,center+side*1.37,y+.059,-2.9,.022,.009,1.831,true);
      for(let j=0;j<2;j++)box(accent,center+side*.077,y+.062,-2.228-j*.286,.194,.008,.045,true,-side*.64);
    }
    box(aluminum,center,y+.061,-3.764,2.196,.038,.298);
    for(let k=0;k<3;k++)box(ink,center,y+.084,-3.854+k*.086,1.966,.012,.027);
    if(level>0)for(let k=0;k<10;k++)box(0x86a6b7,center,y+.06,-3.58+k*.058,1.868,.01,.026);
  }
  shell.userData.wall.add(lower.finish());
  for(const i of [2,3]){
    const y=i*H,accent=colors[i];
    b(0x273c51,-5.96,y-.17,0,11.93,.34,8.84);
    for(let j=0;j<16;j++)b((i===2?[0x916957,0x926452]:[0x3d5869,0x405d71])[j%2],
      -5.96,y+.01,-4.11+j*.548,11.87,.02,.547);
    b(0x1e334a,-5.96,y+2.48,-4.36,11.97,4.98,.17);
    b(ink,-5.96,y+4.97,4.25,11.98,.18,.18);
    b(accent,-5.96,y-.18,4.443,11.93,.075,.044,true);
    for(const x of [-11.86,-.08]){
      for(let j=0;j<6;j++)b(steel,x,y+2.49,-4.22+j*1.69,.11,5,.105);
      for(const k of [.09,1.04,4.92])b(steel,x,y+k,0,.13,.1,8.55);
      glass(x,y+2.49,0,8.44,4.84,Math.PI/2,kit.group);
    }
    for(const side of [-1,1]){
      const x=-4.23+side*.29;
      for(let j=0;j<4;j++)u(accent,x+.9*j,y+.043,.78+side*.061,.2,.022,.04,true,side*.68);
    }
    u(ink,-5.96,y+5.065,0,11.96,.12,8.8);
    for(const x of [-9.9,-7.1,-4.4,-1.85]){
      lightStrip(u,group,x,y+4.92,-1.41,2.14,accent);
      lightStrip(u,group,x,y+4.92,2.45,2.14,0xfff2d8);
    }
    // Vertical cable tray behind the open edge of the cutaway.
    for(const x of [-1.64,-1.05])b(ink,x,y-H/2,4.4,.072,H,.07);
    for(let j=0;j<15;j++)b(steel,-1.35,y-j*H/15,4.45,.61,.043,.06);
  }
  decorateDepartments({group:kit.group,u:b,level,panel});
  shell.userData.tower=kit.finish();
  shell.add(kit.group);
  const span=s.bottom-s.top,depth=s.back-s.front,mid=(s.top+s.bottom)/2;
  const stairWidth=s.right-s.left,cx=(s.left+s.right)/2;
  const steps=26,run=span/steps,rise=H/steps;
  const angle=Math.atan2(H,span),length=Math.hypot(span,H);
  // Flights 1 and 3 are stacked. Flight 2 returns east along the outer wall.
  for(let flight=0;flight<3;flight++){
    const returning=flight===1,dir=returning?1:-1;
    const y=H*flight,front=returning?s.back:s.front,z=front+depth/2;
    const start=returning?s.top:s.bottom;
    for(let i=0;i<steps;i++){
      const x=start+dir*run*(i+.5),h=y+rise*i;
      u(ink,x,h-.135,z,run+.004,.27,depth);
      u(i%2?0xaf7d52:0xc38f62,x,h-.007,z,run,.06,depth-.08);
      u(colors[flight+1],x-dir*(run*.5-.026),h+.027,z,.036,.014,depth-.27,true);
      u(steel,x+dir*run*.5,h+rise*.5,z,.028,rise-.04,depth-.14);
    }
    for(const side of [-1,1]){
      const edge=z+side*(depth/2-.089);
      for(let i=0;i<=steps;i+=2)u(steel,start+dir*i*run,y+i*rise+.44,edge,.048,1.22,.048);
      for(const offset of [-.24,.39,1.03,1.09]){
        u(offset===1.09?colors[flight+1]:ink,mid,y+H/2+offset,edge,length,
          offset<0?.21:.064,.092,offset===1.09,0,dir*angle);
      }
    }
  }
  for(let i=0;i<4;i++){
    const left=i%2===1,y=i*H,color=colors[i];
    const [a,b]=left?[s.left,s.top]:[s.bottom,s.right];
    const [lo,hi]=left?[s.top,s.right]:[s.left,s.bottom];
    const landing=(a+b)/2,runLength=i===1||i===2?depth*2:depth;
    u(steel,landing,y-.121,s.front+runLength/2,b-a,.28,runLength);
    for(let j=0;j<runLength/.38;j++)u(0x405768,landing,y+.023,s.front+.15+j*.37,b-a,.012,.35);
    u(0x2b4255,(lo+hi)/2,y+.48,s.front,hi-lo,.96,.13);
    glass((lo+hi)/2,y+2.97,s.front,hi-lo,4.03,0,group);
    for(let x=hi;x>=lo;x-=1.55)u(steel,x,y+2.46,s.front,.084,5,.1);
    u(ink,(lo+hi)/2,y+1,s.front,hi-lo,.072,.17);
    for(const x of [a,b]){
      u(ink,x,y+1.58,s.front,.14,3.16,.2);
      u(color,x,y+1.58,s.front-.11,.045,3.16,.035,true);
    }
    u(ink,landing,y+3.08,s.front,b-a,.51,.18);
    sign(landing,y+3.08,s.front-.11,Math.PI,b-a,['STAIRS ↑ 02','↓ 01   ↑ 03','↓ 02   ↑ 04','STAIRS ↓ 03'][i],label(i));
    sign(landing,y+3.08,s.front+.11,0,b-a,['IT · EXIT','DESIGN','MARKETING','SERVICES'][i],label(i));
    sign(left?s.left+.14:s.right-.14,y+1.74,s.front+depth/2,left?Math.PI/2:-Math.PI/2,1.38,
      ['01   IT','02   DESIGN','03   MARKETING','04   SERVICES'][i],label(i));
    lightStrip(u,group,landing,y+4.21,s.front+depth/2,1.25,color);
    u(steel,(s.right-.05)/2,y+.43,s.front,-.05-s.right,.86,.14);
    if(i===1||i===2){
      sign(landing,y+1.86,s.outer-.12,Math.PI,1.45,i===1?'← UP TO 03':'DOWN TO 02 →',label(i===1?2:1));
      for(let j=0;j<5;j++)u(color,landing,y+.05,s.back-.66+j*.45,.48,.022,.074,true);
    }else{
      u(ink,landing,y+.53,s.back,b-a,1.07,.13);
      u(color,landing,y+1.12,s.back,b-a,.076,.11,true);
    }
  }
  u(ink,cx,4*H-.25,s.back,stairWidth,.22,depth*2);
  glass(cx,2*H,s.outer,stairWidth,4*H,0,group);
  for(let i=0;i<=6;i++)u(steel,s.left+stairWidth*i/6,2*H,s.outer,.1,4*H,.12);
  for(let i=0;i<=4;i++)u(ink,cx,i*H,s.outer,stairWidth,.11,.13);
  for(const x of [s.left,s.right]){
    u(0x23394c,x,2*H,s.back,.15,4*H,depth*2);
    for(let i=0;i<22;i++)u(0x324e61,x+(x===s.left?.1:-.1),2*H,s.front+.11+i*.206,.06,4*H,.09);
  }
}
