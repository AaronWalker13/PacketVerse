// Static architecture is instanced. Moving equipment stays separate from the shell.
function studioHardware(T,block,alloy,glow){
  function kit(){
    const group=new T.Group(), batches=[[],[]];
    function box(color,x,y,z,w,h,d,lit=false,ry=0,rz=0){
      const rotation=new T.Euler(0,ry,rz);
      const matrix=new T.Matrix4().makeRotationFromEuler(rotation);
      matrix.scale(new T.Vector3(w,h,d)).setPosition(x,y,z);
      batches[+lit].push([color,matrix]);
    }
    function finish(){
      batches.forEach((items,i)=>{
        if(!items.length)return;
        const m=new T.InstancedMesh(block,i?glow:alloy,items.length);
        items.forEach(([c,mat],j)=>{m.setMatrixAt(j,mat);m.setColorAt(j,new T.Color(c))});
        group.add(m);
      });
      return group;
    }
    return {box,group,finish};
  }
  const dark=0x142438,black=0x06121e,steel=0x536d82,mint=0x55eaca,ice=0x7bd5ff;
  function room(p){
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
      for(const side of [-1,1]){
        const xx=side*(x-1);
        b(0xc7d1ce,xx,.39,-z+.8,.75,.8,.75);
        for(let j=0;j<17;j++)b(j%2?0x3fba87:0x197b66,xx,1.26,-z+.8,.16,1.4,.26,false,j*1.3,(j%5-2)*.35);
      }
      for(const xx of [-3.8,0,3.8]){
        b(0x875943,xx,.79,-z+.46,3.45,.15,1);
        for(const side of [-1,1])b(black,xx+side*1.53,.38,-z+.46,.09,.76,.86);
        b(dark,xx,1.28,-z+.4,1.16,.76,.1);
        b(0x256588,xx,1.28,-z+.46,1.06,.65,.03,true);
        for(let j=0;j<4;j++)b(j===2?mint:ice,xx-.14,1.45-.1*j,-z+.49,.51+.12*(j%2),.036,.018,true);
      }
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
    box(0x234963,0,.39,1.06,.8,.16,.76);
    box(dark,0,.73,1.4,.86,.86,.16);
    box(steel,0,.2,1.06,.14,.35,.14);
    return finish();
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
  return {room,desk,rotor,circuitry};
}
