// Static architecture is instanced. Moving equipment stays separate from the shell.
function studioHardware(T,block,alloy,glow,bevel=block){
  function kit(spatial=false){
    const group=new T.Group(), batches=[[],[],[]];
    function box(color,x,y,z,w,h,d,lit=false,ry=0,rz=0){
      const rotation=new T.Euler(0,ry,rz);
      const matrix=new T.Matrix4().makeRotationFromEuler(rotation);
      matrix.scale(new T.Vector3(w,h,d)).setPosition(x,y,z);
      const trim=!lit&&w>.32&&h>.085&&d>.17&&w<5.2&&h<1.7&&d<2.6;
      batches[trim?2:+lit].push([color,matrix]);
    }
    function finish(){
      batches.forEach((items,i)=>{
        if(!items.length)return;
        // Small static batches allow Three to reject whole rooms outside the view.
        const groups=new Map();
        for(const item of items){
          const e=item[1].elements;
          const cell=spatial&&items.length>160?Math.floor((e[12]+3)/11)+','+Math.floor((e[14]+4)/10):0;
          if(!groups.has(cell))groups.set(cell,[]);
          groups.get(cell).push(item);
        }
        for(const parts of groups.values()){
          const m=new T.InstancedMesh(i===2?bevel:block,i===1?glow:alloy,parts.length);
          parts.forEach(([c,mat],j)=>{m.setMatrixAt(j,mat);m.setColorAt(j,new T.Color(c))});
          group.add(m);
        }
      });
      return group;
    }
    return {box,group,finish};
  }
  const dark=0x142438,black=0x06121e,steel=0x536d82,mint=0x55eaca,ice=0x7bd5ff;
  // One floor plan drives both the partitions and the cable raceways.
  const partition=3.24, crossing=1.65;
  const areas=['Design studio','IT department','Web server room'];
  const zone=x=>x < -partition?0:x > partition?2:1;
  function raceway(start,end){
    if(zone(start.x)===zone(end.x))return null;
    const sign=Math.sign(end.x-start.x);
    const lane=(start.z+end.z<0?-1:1)*crossing;
    const walls=[-partition,partition].filter(x=>(x-start.x)*(x-end.x)<0);
    if(sign<0)walls.reverse();
    const points=[start];
    for(const x of walls){
      const before=Math.min(.6,Math.abs(start.x-x)*.45);
      const after=Math.min(.6,Math.abs(end.x-x)*.45);
      points.push(new T.Vector3(x-sign*before,.14,lane),new T.Vector3(x,.14,lane),
        new T.Vector3(x+sign*after,.14,lane));
    }
    points.push(end);
    return new T.CatmullRomCurve3(points);
  }
  function officePlan(box,b,x,z){
    // Wood in the studio, carpet in IT and raised steel tiles in the equipment room.
    const width=x-partition,mid=partition+width/2;
    const warm=0xffbf72,slate=0x334755;
    for(let j=0;j<2*z/.41;j++){
      const zz=-z+.20+j*.41;
      box([0x895e48,0x976e52,0xa17b5d,0x8f6951][j%4],-mid,.005,zz,width,.018,.39);
      for(let k=0;k<width-1;k+=2.36)box(0x352c29,-x+k+.4+(j%3)*.5,.016,zz,.018,.008,.39);
    }
    for(let j=0;j<2*z/1.12;j++){
      const zz=-z+.55+j*1.12;
      if(zz>z-.4)break;
      for(let i=0;i<6;i++)box((i+j)%2?0x324b51:0x2f464b,-partition+(i+.5)*partition/3,.004,zz,partition/3-.015,.018,1.1);
      for(let i=0;i<5;i++)box((i+j)%2?0x283f55:0x2b445a,partition+(i+.5)*width/5,.004,zz,width/5-.025,.018,1.09);
    }
    for(const side of [-1,1]){
      const xx=side*partition,accent=side<0?warm:ice;
      // Three wall sections leave two open passages. Recessed channels carry cables.
      for(const [lo,hi] of [[-z,-crossing-.68],[-crossing+.68,crossing-.68],[crossing+.68,z]]){
        const c=(lo+hi)/2,len=hi-lo;
        const h=c<0?2.65:c===0?1.55:1.1;
        box(0xa6bac7,xx,h/2,c,.18,h,len);
        box(steel,xx,.1,c,.24,.19,len);
        box(0xd5e8eb,xx,h,c,.24,.09,len);
        for(const edge of [lo,hi]){
          box(dark,xx,h*.5,edge,.25,h+.07,.105);
          box(accent,xx,h-.18,edge,.26,.1,.115,true);
        }
        if(c<0){
          for(const face of [-1,1]){
            box(0x25506a,xx+face*.10,1.67,c,.04,1.24,len-.33);
            box(0x72bcd7,xx+face*.126,2.13,c,.012,.045,len-.38,true);
            box(steel,xx+face*.12,1.65,c,.05,1.29,.06);
          }
        }
      }
      for(const zz of [-crossing,crossing]){
        box(black,xx,.03,zz,1.45,.055,.54);
        for(const i of [-1,1])box(accent,xx,.075,zz+i*.25,1.44,.035,.04,true);
      }
      box(slate,side*x,.49,0,.2,.98,2*z);
      box(steel,side*x,1,0,.25,.08,2*z);
      for(let j=-z;j<z;j+=2)box(black,side*x,.54,j,.23,1.1,.09);
    }
    // A low cutaway edge keeps front-row equipment visible.
    for(const [cx,w,color] of [[-mid,width,warm],[0,partition*2,mint],[mid,width,ice]]){
      box(0x40566d,cx,.22,z,w,.44,.16);
      box(color,cx,.46,z,w-.08,.065,.175,true);
    }
    // Storage and potted foliage at the studio window.
    b(0xb78c64,-mid,.52,-z+.42,width-1.8,1,.88);
    for(let j=0;j<4;j++){
      const xx=-mid-1.32+j*.88;
      b(0x785344,xx,.53,-z+.88,.83,.88,.04);
      b(steel,xx,.75,-z+.92,.24,.06,.05);
    }
    for(const xx of [-x+.57,-partition-.56]){
      b(0xd6c7b4,xx,.4,-z+.72,.68,.8,.66);
      for(let j=0;j<13;j++)b(j%2?0x49b786:0x176448,xx,1.3,-z+.72,.19,1.35,.28,false,j*1.3,(j%5-2)*.34);
    }
    // IT bench, two monitoring displays and a wall-mounted patch panel.
    b(0x847362,0,.94,-z+.72,5.5,.16,1.32);
    for(const side of [-1,1]){
      b(steel,side*2.53,.46,-z+.72,.16,.92,1.23);
      const xx=side*1.12;
      b(black,xx,1.33,-z+.62,.14,.66,.1);
      b(dark,xx,1.85,-z+.6,2.03,1.23,.15);
      b(0x092638,xx,1.85,-z+.69,1.9,1.08,.04,true);
      for(let i=0;i<10;i++){
        const h=.17+(i*(side+4)%9)*.074;
        b(side<0?mint:ice,xx-.78+i*.17,1.43+h/2,-z+.73,.11,h,.02,true);
      }
      b(black,xx,1.045,-z+1.15,1.21,.055,.35);
    }
    b(dark,0,2.99,-z+.02,5.48,.62,.22);
    for(let i=0;i<28;i++){
      b(steel,-2.48+i*.184,3,-z+.15,.143,.31,.065);
      b(i%3?mint:ice,-2.48+i*.184,3.09,-z+.19,.081,.05,.03,true);
    }
    // Dedicated equipment cabinets, plenum vents and overhead fiber ladder.
    for(let i=0;i<4;i++){
      const xx=partition+.76+i*1.35;
      b(black,xx,1.54,-z+.42,1.26,3.08,1.09);
      for(let j=0;j<8;j++){
        const y=.28+.35*j;
        b(0x435c72,xx,y,-z+1,.99,.29,.06);
        b(dark,xx-.08,y,-z+1.04,.71,.18,.03);
        b(j%3?ice:mint,xx+.36,y,-z+1.04,.1,.055,.04,true);
      }
      b(ice,xx,2.99,-z+1,1,.046,.04,true);
    }
    for(let i=0;i<3;i++)b([ice,warm,mint][i],mid,3.32+i*.1,-z+.8,width,.064,.065,true);
    for(let i=0;i<10;i++)b(steel,partition+.34+i*.55,3.4,-z+.89,.055,.41,.08);
    for(let i=-z+1.4;i<z-.28;i+=.16)box(black,x-.48,.023,i,.43,.024,.072);
  }
  function room(p,staffed){
    if(p.environment==='Campus')return Campus.building(T,kit,staffed);
    const {box,group,finish}=kit();
    const office=p.environment==='Office';
    const x=Math.max(9,...p.nodes.map(n=>Math.abs(n.x)+2));
    const z=Math.max(6,...p.nodes.map(n=>Math.abs(n.z)+2));
    box(black,0,-.28,0,2*x+.5,.38,2*z+.5);
    box(office?0x3a4959:0x283d51,0,-.065,0,2*x,.10,2*z);
    for(let i=-x;i<=x;i+=1.25)box(0x112133,i,-.008,0,.018,.01,2*z);
    for(let i=-z;i<=z;i+=1.25)box(0x112133,0,-.008,i,2*x,.01,.018);
    for(const side of [-1,1]){
      box(steel,side*x,.02,0,.1,.12,z*2);
      box(office?mint:ice,side*(x-.16),.02,0,.038,.025,z*2,true);
      box(steel,0,.02,side*z,x*2,.12,.1);
    }
    const rear=kit();
    const b=rear.box;
    b(0x24374a,0,1.9,-z-.36,x*2,.0+4,.27);
    b(black,0,3.9,-z-.3,x*2,.16,.52);
    b(ice,0,3.77,-z-.05,x*2,.05,.045,true);
    if(office){
      // Recessed glazing, skyline and mullions.
      b(0x347290,0,2.16,-z-.2,2*x-.5,2.55,.04,true);
      for(let i=0;i<Math.floor((x*2-.8)/.47);i++){
        const xx=-x+.56+i*.47,h=.38+((i*13)%17)*.068;
        b(i%2?0x25506a:0x1b4057,xx,.9+h/2,-z-.16,.46,h,.04,true);
        for(let j=0;j<h-.2;j+=.25)b(i%3?0x47839c:0xeec485,xx,1+j,-z-.13,.23,.07,.025,true);
      }
      for(let i=-x;i<=x;i+=2.25)b(dark,i,2.1,-z-.09,.11,3,.15);
      for(const y of [.85,2.7,3.48])b(steel,0,y,-z-.08,2*x,.09,.17);
      b(0x263946,(x-partition)/2,1.85,-z+.005,x+partition,3.75,.06);
      officePlan(box,b,x,z);
      group.userData.anchors=[-(x+partition)/2,0,(x+partition)/2].map(xx=>new T.Vector3(xx,3.63,-z+.14));
    }else{
      for(let i=-x+.96;i<x-.54;i+=1.75){
        b(black,i,1.65,-z+.21,1.62,3.30,1.1);
        for(const side of [-1,1])b(steel,i+side*.75,1.66,-z+.8,.066,3.22,.08);
        for(let j=0;j<9;j++){
          const y=.29+j*.337;
          b(0x354858,i,y,-z+.79,1.36,.285,.105);
          b(black,i-.1,y,-z+.86,1.02,.165,.04);
          for(let k=0;k<3;k++)b(j%4===k?mint:0x4785ad,i+.48+k*.065,y,-z+.86,.04,.068,.04,true);
        }
        b(ice,i,3.18,-z+.82,1.08,.04,.036,true);
      }
      for(const y of [3.57,3.8])b(steel,0,y,-z+.85,2*x,.06,.11);
      for(let i=-x;i<=x;i+=.64)b(steel,i,3.68,-z+.85,.07,.26,.08);
      for(let i=0;i<3;i++)b([mint,0xfc9a41,ice][i],0,3.58+i*.073,-z+.77,2*x,.054,.05,true);
      for(const side of [-1,1]){
        for(let i=-z+2;i<z-.4;i+=.22)box(black,side*(x-.53),.001,i,.44,.02,.1);
      }
    }
    const wall=rear.finish();
    group.add(wall);
    group.userData.wall=wall;
    return finish();
  }
  function desk(){
    const {box,finish}=kit();
    box(0xb5835d,0,.73,0,2.86,.16,1.85);
    box(dark,0,.63,0,2.78,.09,1.7);
    for(const side of [-1,1]){
      box(steel,side*1.24,.32,0,.12,.66,1.58);
      box(black,side*1.24,.04,0,.19,.08,1.75);
    }
    const seat=kit();
    const chair=seat.box;
    chair(0x234963,0,.44,1.12,.84,.15,.79);
    chair(dark,0,.85,1.49,.88,.9,.14);
    for(let i=0;i<7;i++)chair(0x375e73,0,.65+i*.085,1.57,.71,.052,.018);
    chair(steel,0,.25,1.12,.14,.35,.14);
    for(const s of [-1,1]){
      chair(dark,s*.46,.59,1.12,.07,.37,.09);
      chair(steel,s*.46,.8,1.12,.09,.07,.49);
      chair(dark,0,.085,1.12,.91,.052,.07,false,s*.78);
      for(const k of [-1,1])chair(dark,s*.31,.06,1.12+k*.31,.116,.108,.074);
    }
    const desk=finish();
    desk.userData.chair=seat.finish();desk.add(seat.group);
    return desk;
  }
  function rotor(){
    const {box,finish}=kit();
    box(0x547387,0,0,0,.17,.17,.07);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      box(steel,.18*Math.cos(a),.18*Math.sin(a),0,.22,.096,.034,false,0,a+.4);
    }
    return finish();
  }
  function circuitry(){
    const {box,finish}=kit();
    box(0x0c5860,0,.08,0,2,.16,1.4);
    for(let i=0;i<20;i++){
      const x=-.91+i*.095;
      box(0x26847e,x,.17,-.03,.013,.01,1.08);
      box(0xc99754,x,.18,-.56,.05,.025,.035);
    }
    box(black,-.21,.24,-.11,.65,.15,.64);
    for(let i=0;i<12;i++)box(steel,-.5+i*.052,.37,-.11,.025,.19,.59);
    for(let i=0;i<4;i++){
      box(dark,.59,.218,-.46+i*.17,.5,.11,.13);
      box(mint,.81,.28,-.46+i*.17,.034,.02,.035,true);
    }
    for(let j=0;j<8;j++){
      const x=-.806+j*.23;
      box(steel,x,.267,.53,.212,.22,.31);
      box(black,x,.27,.69,.16,.145,.02);
      box(mint,x,.38,.63,.076,.01,.04,true);
    }
    for(let i=0;i<6;i++){
      box(black,-.78,.25,-.46+i*.14,.125,.16,.096);
      box(0xe6b965,-.78,.34,-.46+i*.14,.09,.012,.07);
    }
    return finish();
  }
  return {room,desk,rotor,circuitry,areas,zone,raceway,kit};
}
