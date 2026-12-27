// The north end of the service road leads to a pedestrian court.
function buildCampusSquare({u,group,glass,panel,lightStrip,cutaway=false,level=0,cup=u,foliage,shade,pool}){
  District.build({u,group,glass,panel,cutaway,level,foliage,shade,pool});
  const dark=0x0b1e30,frame=0x365269,concrete=0x8498a3,mint=0x50ffd3,gold=0xffbe70;
  const strip=(x,y,z,w,color)=>u(color,x,y,z,w,.046,.042,true);
  function board(x,y,z,width,height,title,line,color){
    panel(group,x,y,z,width,height,(c,w,h)=>{
      c.fillStyle='#091c2c';c.fillRect(0,0,w,h);
      c.fillStyle=color;c.font='700 '+h*.20+'px system-ui';c.textAlign='center';
      c.fillText(line,w/2,h*.31,w*.89);
      c.fillStyle='#f1f8ff';c.font='650 '+h*.44+'px system-ui';
      c.fillText(title,w/2,h*.8,w*.93);
    });
  }
  // West courtyard espresso bar. The east doorway opens straight onto the plaza.
  const wood=0xb97042,cream=0xffdda6;
  u(dark,-17.7,-.56,-10.28,7.5,1.2,6.28);
  for(let k=0;k<22;k++)u(k%2?0x955933:0xa46940,-17.7,.042,-7.32-k*.28,7.42,.05,.273);
  u(0x21453f,-21.23,2.27,-10.28,.23,4.51,6.2);
  for(const z of [-7.23,-13.33]){
    u(0x17403c,-18,2.24,z,6.51,4.47,.15);
    u(cream,-18,3.99,z+(z<-10?.1:-.1),6.48,.05,.045,true);
  }
  for(const z of [-8,-12.36]){
    u(0x1e5048,-14.97,1.48,z,.18,2.86,1.72);
    u(wood,-14.97,3.15,z,.34,.23,1.81);
  }
  if(!cutaway){
    u(0x372421,-18,4.51,-10.28,6.87,.2,6.51);
    u(wood,-14.92,3.82,-10.28,.3,1.21,6.19);
  }
  u(wood,-19.91,.64,-10.35,.99,1.14,4.66);
  u(cream,-19.91,1.24,-10.35,1.24,.12,4.81);
  for(let j=0;j<23;j++)u(0x613821,-19.39,.64,-8.14-j*.2,.05,1.08,.052);
  u(mint,-19.34,1.12,-10.35,.045,.045,4.54,true);
  for(const z of [-11.62,-10.36,-9.1]){
    u(dark,-19.95,3.94,z,.024,1.12,.024);
    u(wood,-19.95,3.38,z,.46,.23,.46);
    u(cream,-19.95,3.23,z,.39,.08,.39,true);
    for(let j=0;j<(level&&z!==-10.36?0:3);j++){
      cup(0xffefcc,-19.67,1.42,z+j*.24,.144,.24,.153);
      cup(0x1a5345,-19.67,1.43,z+j*.24,.15,.106,.16);
      cup(dark,-19.67,1.546,z+j*.24,.168,.034,.18);
    }
  }
  u(frame,-20.12,1.74,-9.52,.59,.89,1.1);
  u(dark,-19.81,1.76,-9.52,.052,.56,.99);
  for(let j=0;j<4;j++)u(j?mint:gold,-19.77,1.92,-9.86+j*.22,.04,.068,.084,true);
  for(const x of [-18.1,-16.65]){
    u(wood,x,.9,-12.41,.99,.1,.88);u(dark,x,.48,-12.41,.12,.86,.12);
    u(0x339181,x,.36,x===-16.65?-12.91:-11.84,.55,.63,.52);
    if(x===-16.65){
      u(dark,x,.983,-12.39,.76,.05,.45);
      u(0x29364c,x,1.21,-12.18,.76,.48,.05);
      u(mint,x,1.21,-12.148,.18,.1,.014,true,.0,.37);
      for(let i=0;i<5;i++)u(i%2?mint:gold,x,1.08+i*.06,-12.212,.25+i*.064,.022,.005,true);
      cup(cream,x+.421,1.07,-12.37,.13,.24,.13);
    }
  }
  board(-17.92,2.55,-13.21,4.42,1.47,'Byte Café','FRESH COFFEE   /   DAILY XP','#ffcf94');
  for(const [x,w,y] of [[-21.08,4.44,2.83],[-14.75,4.12,3.78]]){
    const sign=panel(group,x,y,-10.24,w,1.04,(c,a,b)=>{
      c.fillStyle='#10312d';c.fillRect(0,0,a,b);c.fillStyle='#ffdda6';c.textAlign='center';
      c.font='bold '+b*.51+'px system-ui';c.fillText('Byte Café',a*.5,b*.67);
    });
    sign.rotation.y=Math.PI/2;
  }
  u(frame,2,-.055,-4.95,4.4,.16,.5);
  for(let i=0;i<22;i++)for(let j=0;j<9;j++){
    u((i+j)%3===0?0x546d7c:0x506777,-13.75+i,.021,-5.68-j,.99,.08,.99);
  }
  for(const side of [-1,1]){
    for(let i=0;i<15;i++)u(mint,2+side*.89,.078,.95-i,.066,.024,.43,true);
    for(let j=0;j<4;j++)u(mint,2+side*.135,.091,-3-j*2.8,.375,.016,.054,true,side*-.7);
  }
  for(let j=0;j<11;j++)u(gold,-9.8+j,.08,-9.88,.52,.02,.038,true);
  // Planting beds at the edges of the two entrances.
  for(const x of [-13.1,-5.7,-2.6,5.35]){
    const z=-12.45;
    u(concrete,x,.32,z,1.26,.57,1.7);
    u(0x1e6147,x,.68,z,1.15,.29,1.56);
    u(0x714529,x,1.56,z,.2,1.8,.19);
    if(level){
      shade(x,z,3.7,4);
      for(let j=0;j<3;j++){
        const ring=6-j*2,rad=.58-j*.17;
        for(let k=0;k<ring;k++){
          const a=k*Math.PI*2/ring+j*1.4;
          const tint=[[0x175643,0x1e704e],[0x23875a,0x359868],[0x58b874,0x74c783]][j][k%2];
          foliage(tint,x+rad*Math.cos(a),2.52+.66*j+.13*Math.sin(a),z+rad*Math.sin(a),.56,.83,.59);
        }
      }
      for(const s of [-1,1]){
        u(0x694332,x+s*.17,1.97,z,.107,.94,.129,false,0,-s*.52);
        u(frame,x+s*.613,.66,z,.08,.14,1.76);
      }
      for(let k=0;k<6;k++)foliage(k%2?0x42a77a:0x349366,x-.46+k*.18,.87,z+.6,.23,.23,.23);
    }else for(let j=0;j<5;j++){
      const size=1.49-j*.19;
      u([0x154937,0x196946,0x2f8854,0x40ab72,0x72bb72][j],x,2.22+j*.44,z,size,.65,size,false,j*.41);
    }
    strip(x,.33,z+.865,1.06,mint);
  }
  for(const [x,z] of [[-12,-6.5],[-5.4,-6.2],[6.2,-6.5],[-14.76,-8],[8,-10]]){
    u(dark,x,2.31,z,.09,4.64,.09);
    u(dark,x,4.65,z,.84,.09,.42);
    u(gold,x,4.56,z,.69,.068,.36,true);
    u(frame,x,.49,z,.19,.99,.19);
    if(level){
      u(gold,x,1.01,z,.195,.052,.195,true);
      u(dark,x,.138,z,.29,.21,.29);
      if(x<7)pool(x,z-.52,4.64,5.16,gold);
    }
  }
  for(const x of [-8.6,-5.4,-2.2,5.4,9]){
    const w=2.85;
    u(0x20503e,x,-.035,-5.84,w,.2,1.18);
    for(let i=0;i<4;i++)u(0x378858,x-1+i*.61,.38,-5.95,.57,.6,.65,false,i*.21);
  }
  if(level){
    shade(.53,-7.96,1.45,1.21);
    for(const x of [-8.63,-3.46,4.25]){
      const z=-6.65;
      shade(x,z,4.32,2.53);
      for(const s of [-1,1]){
        u(dark,x+s*.91,.37,z,.09,.62,.55);
        u(frame,x+s*.91,.83,z+.268,.076,.68,.082);
        u(frame,x+s*.91,.721,z,.077,.053,.6);
      }
      for(let j=0;j<4;j++)u(j%2?0xae6134:0xca8246,x,.575,z-.23+j*.15,2.17,.077,.127);
      for(let j=0;j<3;j++)u(0xbc763e,x,.787+j*.138,z+.261,2.17,.115,.083);
      strip(x,.49,z-.208,1.78,gold);
      pool(x,z-.42,2.78,1.62,gold);
    }
  }
  board(-2.05,1.65,-5.87,2.65,.98,'← Operations','CAMPUS  /  WEST','#ffc57e');
  u(dark,-2.05,.77,-5.96,.14,1.56,.12);
  // Bridge the two street corners at the back of the planters. The direction
  // is readable from the crosswalk before the walker arrives in the square.
  const bridgeX=2.08,bridgeZ=-4.28;
  for(const side of [-1,1]){
    const post=bridgeX+side*1.907;
    u(frame,post,2.055,bridgeZ,.157,4.11,.21);
    u(dark,post,.26,bridgeZ,.263,.52,.267);
    u(mint,post,1.65,bridgeZ+.114,.031,2.11,.023,true);
    u(frame,post+side*.12,3.39,bridgeZ,.38,1.29,.239);
    for(const y of [2.82,4.03])u(mint,post,y,bridgeZ+.137,.12,.038,.021,true);
  }
  u(dark,bridgeX,3.42,bridgeZ,3.697,1.29,.213);
  u(frame,bridgeX,4.122,bridgeZ,4.43,.153,.328);
  u(mint,bridgeX,2.762,bridgeZ,3.694,.035,.156,true);
  panel(group,bridgeX,3.42,bridgeZ+.112,3.601,1.198,(ctx,w,h)=>{
    ctx.scale(w/900,h/300);
    ctx.fillStyle='#092036';ctx.fillRect(0,0,900,300);
    ctx.fillStyle='#7ff9dc';ctx.font='700 43px system-ui';
    ctx.fillText('C A M P U S   /   N O R T H',44,82,595);
    ctx.fillStyle='#f6faff';ctx.font='bold 103px system-ui';
    ctx.fillText('Security Academy',39,219,625);
    ctx.fillStyle='#65edcd';ctx.fillRect(708,37,158,226);
    ctx.beginPath();ctx.moveTo(787,225);ctx.lineTo(787,79);
    ctx.moveTo(736,148);ctx.lineTo(787,77);ctx.lineTo(838,148);
    ctx.strokeStyle='#072637';ctx.lineWidth=22;ctx.lineJoin='round';ctx.stroke();
  });
  for(const [index,hall] of Campus.halls.entries()){
    const {x,half,name}=hall,w=half*2,accent=index?gold:mint,tint=index?'#ffbe70':'#56f6d0';
    const front=-14,back=-23.53;
    u(index?0x293848:0x214655,x,-.02,-18.8,w,.17,9.65);
    u(dark,x,3.23,back,w,6.6,.19);
    if(!cutaway){
      u(0x273e56,x,6.53,-18.71,w+.47,.42,10.28);
      u(dark,x,5.49,front,w,1.98,.25);
      strip(x,6.51,front+.48,w+.35,accent);
      u(frame,x,4.6,front+.43,w+.12,.15,1.05);
      strip(x,4.5,front+.97,w,accent);
      board(x,5.53,front+.144,w*.72,1.56,name,index?'PACKETVERSE    /    02':'PACKETVERSE    /    01',tint);
    }else{
      strip(x,6.48,back+.13,w,accent);
      strip(x,.12,front,w,accent);
    }
    for(const side of [-1,1]){
      const edge=x+side*half;
      const height=cutaway?1.17:6.39;
      u(frame,edge,height/2,-18.8,.18,height,9.6);
      u(accent,edge,height,-18.8,.16,.05,9.6,true);
      if(!cutaway)for(let j=0;j<12;j++){
        const z=-14.44-j*.775;
        u(j%3?0x162d42:0x233a52,edge-side*.12,3.19,z,.09,6.2,.72);
        if(j%3===0)u(accent,edge-side*.17,3.37,z,.04,4.45,.036,true);
      }
      const width=half-1.27,mid=x+side*(1.27+width/2);
      if(!cutaway){
        glass(mid,2.32,front,width,4.42,0,group);
        if(level){
          strip(mid,.775,front+.11,width,accent);
          for(let i=0;i<8;i++){
            const dx=mid+width*((i+.5)/8-.5);
            u(i%2?frame:dark,dx,4.46,front+.49,.072,.16,.88);
            u(accent,dx,4.37,front+.64,.047,.026,.37,true);
          }
          pool(mid,front+.94,width*1.32,2.45,accent);
        }
        for(let j=0;j<=5;j++)u(frame,x+side*(1.27+j*width/5),2.31,front,.068,4.5,.14);
        u(dark,mid,.38,front,width,.73,.16);
        u(accent,x+side*1.27,2.18,front+.081,.045,4.3,.044,true);
      }
      for(let j=1;j<3;j++){
        const z=-16.9-1.9*j;
        u(index?0x415568:0x985f41,mid,.84,z,width-.3,.115,.47);
        for(const dir of [-1,1])u(dark,mid+dir*(width/2-.29),.44,z,.095,.8,.39);
        const count=index?3:5;
        for(let k=0;k<count;k++){
          const dx=mid+((k+.5)/count-.5)*(width-.15);
          u(0x10273b,dx,.54,z+.4,.61,.17,.55);
          u(index?0x6f5944:0x226076,dx,.94,z+.65,.63,.79,.082);
          u(frame,dx,.28,z+.4,.121,.48,.121);
          if(index){
            u(dark,dx,1.36,z,.81,.82,.082);
            for(let q=0;q<5;q++)strip(dx,1.12+q*.113,z+.06,.28+.11*((q+k)%4),q%2?mint:gold);
          }else if(level){
            u(dark,dx,.92,z,.59,.046,.373);
            u(0x296394,dx,.946,z,.53,.01,.321,true);
            for(let q=0;q<3;q++)u(q===0?mint:0x91cdfa,dx-.055,.955,z-.086+q*.085,.184+q*.071,.008,.026,true);
            u(0xf2e4c9,dx+.338,.918,z,.038,.032,.29,false,.12);
          }else u(0x92d4ed,dx,.92,z,.48,.03,.28,true);
        }
      }
    }
    if(!cutaway)for(let j=0;j<5;j++)lightStrip(u,group,x,6.22,-15.1-j*1.8,w*.82,accent);
    u(dark,x,2.77,back+.16,w*.81,4.75,.18);
    const screen=w*.76;
    panel(group,x,2.8,back+.265,screen,4.29,(ctx,a,b)=>{
      ctx.scale(a/1100,b/440);
      ctx.fillStyle='#0d253c';ctx.fillRect(0,0,1100,440);
      ctx.strokeStyle=tint;ctx.lineWidth=4;
      for(let j=0;j<5;j++){
        const px=175+j*186,py=112-(j%2)*42;
        if(j){ctx.beginPath();ctx.moveTo(px-186,j%2?112:70);ctx.lineTo(px,py);ctx.stroke()}
        ctx.fillStyle=j===2?'#ffc65f':tint;ctx.beginPath();ctx.arc(px,py,12,0,Math.PI*2);ctx.fill();
      }
      ctx.textAlign='center';ctx.font='bold 56px system-ui';ctx.fillStyle='white';
      ctx.fillText(index?'Incident response':'Network defense',550,235);
      ctx.fillStyle='#bde2f6';ctx.font='36px system-ui';
      ctx.fillText(index?'Evidence   /   Response   /   Recovery':'15 lessons   /   4 tracks',550,300);
      ctx.fillStyle=tint;ctx.fillRect(354,376,392,5);
    });
    for(let j=0;j<9;j++)for(const side of [-1,1])u(accent,x+side*.85,.084,-14.3-j,.044,.015,.53,true);
  }
  // East extension of the data center. A continuous service aisle leads to the hub.
  u(0x172634,15.26,-1.1,-3.57,5.96,2.1,16.53);
  u(0x172634,-1,-1.16,-9.24,26.7,2.14,9.15);
  for(const {x,half} of Campus.halls)u(0x172634,x,-1.12,-18.84,half*2,2.14,9.66);
  for(let i=0;i<6;i++)for(let j=0;j<16;j++)
    u((i+j)%2?0x344e63:0x3c596f,12.77+i,.003,3.81-j,.98,.064,.98);
  for(const lane of [-9.02,-10.15]){
    u(dark,10,.08,lane,4.6,.12,.59);
    for(let k=0;k<9;k++)u(frame,8+k*.49,.15,lane,.075,.04,.55);
    for(const side of [-1,1])u(0x7088a0,10,.16,lane+side*.29,4.58,.06,.07);
  }
  // Brackets for the fiber runs above the pedestrian route.
  for(const x of [-6.9,-1.7,6.55,11.2]){
    u(frame,x,1.6,-9.53,.116,3.2,.116);
    u(dark,x,3.21,-9.53,.2,.14,1.65);
    u(gold,x,3.22,-8.69,.124,.07,.035,true);
  }
  u(dark,15.23,2.68,-11.76,6.02,5.39,.16);
  for(let i=0;i<4;i++){
    const x=13.11+i*1.41;
    u(0x07121b,x,1.94,-11.1,1.31,3.88,1);
    for(let j=0;j<10;j++){
      const y=.27+j*.37;
      u(frame,x,y,-10.57,1.15,.29,.082);
      for(let k=0;k<6;k++)u(k<4?dark:k===4?mint:gold,x-.424+k*.17,y,-10.52,.112,k<4?.19:.069,.035,k>3);
    }
  }
  board(15.26,4.59,-10.48,5.52,1.06,'Fiber distribution','DC   /   NORTH WING','#89d7ff');
  for(const x of [12.27,18.2]){
    const length=x<13?7.53:16.03,z=4.31-8.015-(x<13?4.25:0);
    u(frame,x,.36,z,.13,.72,length);
    u(0x80dfff,x,.75,z,.14,.055,length,true);
    if(!cutaway){
      glass(x,3,z,length,4.57,Math.PI/2,group);
      for(let i=0;i<=6;i++)u(frame,x,2.69,z-length/2+i*length/6,.12,5.38,.12);
    }
  }
  u(frame,15.23,.37,4.33,6,.74,.13);
  if(!cutaway){
    glass(15.23,3,4.33,6,4.57,0,group);
    u(0x293f55,15.22,5.45,-3.72,6.18,.18,16.23);
    for(let i=0;i<6;i++)lightStrip(u,group,15.17,5.23,3-i*2.51,4.88,0x80dfff);
    for(let i=0;i<8;i++)u(0x80dfff,16.66,.049,2.51-i*1.23,.072,.015,.73,true);
  }
}
