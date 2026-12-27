// Cutaway model. Coordinates are shared by the presentation and the editable example.
const Campus=(()=>{
  const height=5.35,floors=['IT department','Design studio','Marketing','Student Services'];
  const floorLabel=i=>floors[i]+' · '+(i+1)+'F';
  const areas=[floorLabel(1),floorLabel(0),'Data center','Security academy','Operations center',floorLabel(2),floorLabel(3)];
  function hall(n){return n.z< -13.68&&n.x<9}
  function main(n){return !hall(n)&&!(n.x>=4)}
  function zone(n){return hall(n)?n.x< -5?4:3:n.x>=4?2:[1,0,5,6][(n.floor||1)-1]??1}
  function level(n){return main(n)?((n.floor||1)-1)*height:0}
  function counter(n){
    return n.type==='Computer'&&n.floor>=3&&Math.abs(n.x+7.7)<.15&&Math.abs(n.z+2.55)<.14;
  }
  // The gallery is outside the front cutaway. Its two landings are the only
  // places where a walker can pass between the overlapping office floors.
  const stairs={top:-10.1,bottom:-3.6,left:-11.85,right:-1.68,front:4.34,back:6.65,outer:8.96};
  const lift={x:-2,z:-.56};
  const atLift=(x,z)=>Math.abs(x-lift.x)<1.32&&z<=-.19&&z>=-2.67;
  const inLiftBay=({x,z})=>Math.abs(x-lift.x)<2&&z>=-4.5&&z<.5;
  const hub={x:12.15,lo:1,hi:3.83};
  const crossing={office:-.08,server:4.31,lo:2.19,hi:4.16};
  // Saved project coordinates stay in plan units. Immersive rooms have longer
  // spans between desks while the desks and devices retain their actual size.
  const scale=environment=>['Campus','Office'].includes(environment)?1.6:1;
  const halls=[
    {name:'Security academy',x:2,half:6,action:'Start training'},
    {name:'Operations center',x:-10,half:4.5,action:'Open operations'}
  ];
  function district(x,z){
    if(x< -14&&x> -20.7&&z> -12.95&&z< -7.65){
      if(x> -15.3)return Math.abs(z+10)<1.14;
      if(x< -19.03||z< -11.58&&x< -16)return false;
      return true;
    }
    if(z> -5.1)return x>1.12&&x<3.02;
    if(z> -13.68){
      if(x< -14||x>7.52)return false;
      if(Math.abs(z+6.65)<.55&&[-8.63,-3.46,4.25].some(k=>Math.abs(k-x)<1.27))return false;
      if(z> -8.2&&(x< -11.7||x>5.5))return false;
      if(z< -11.3&&[-13.1,-5.7,-2.6,5.35].some(k=>Math.abs(k-x)<.86))return false;
      return true;
    }
    if(z< -22.88)return false;
    return halls.some(({x:cx,half})=>{
      const dx=Math.abs(x-cx);
      if(z> -14.36)return dx<1.12;
      if(dx>half-.3)return false;
      if(dx>1.04&&dx<half-.64&&[-18.8,-20.7].some(k=>Math.abs(z-k)<.6))return false;
      return true;
    });
  }
  function walkHeight(x,z,floor){
    if(floor===2*height&&x< -9.61&&z> -1.12&&z<2.02)return null; // Three-monitor desk
    const s=stairs,c=crossing;
    // The lane between Byte Café and IT continues south to the West Quad.
    if(x< -12&&z> -8.2&&(x>= -15.3||z>= -7.65))
      return floor===0&&typeof District!=='undefined'&&District.walkable(x,z)?0:null;
    if(floor===0&&((x-.53)**2+(z+7.96)**2<.19||
      (x-3.28)**2+(z+22.29)**2<.19||(x-13.74)**2+(z+5.8)**2<.19))return null;
    if(x>11.85&&floor===0){
      if(x>17.72||z>3.99||z< -10.1)return null;
      if(x<12.56&&(z<hub.lo+.24||z>hub.hi-.24))return null;
      return 0;
    }
    if(z>s.front-.33){
      if(x<s.left+.62||x>s.right-.7||z>s.outer-.27)return null;
      // The return flight runs behind the original stair. The two galleries
      // connect only at the west landing on 2F and the east landing on 3F.
      if(z>s.back-.27){
        if(floor<height||floor>2*height)return null;
        if(z<s.back+.27){
          if(floor===height&&x<=s.top-.22||floor===2*height&&x>=s.bottom+.22)return floor;
          return null;
        }
        if(x<=s.top)return height;
        if(x>=s.bottom)return 2*height;
        return height+height*(x-s.top)/(s.bottom-s.top);
      }
      if(z<s.front+.31){
        if((floor===height||floor===3*height)&&x<=s.top-.22)return floor;
        if((floor===0||floor===2*height)&&x>=s.bottom+.22)return floor;
        return null;
      }
      const base=floor>=2*height?2*height:0;
      if(x<=s.top)return base+height;
      if(x>=s.bottom)return base;
      return base+height*(s.bottom-x)/(s.bottom-s.top);
    }
    if(atLift(x,z))return floor;
    if(z< -1.79)return floor===0&&district(x,z)?0:null;
    if(floor>=2*height)return x>=s.left+.62&&x<=-.45?floor:null;
    if((x< -10.54&&z<2.94)||x<s.left+.62||x>11.85)return null;
    if(floor>0&&x>-.45)return null;
    if(x> -4.86&&x< -3.74&&z<.15)return null; // Partition and office-side cabinets
    if((Math.abs(x-c.office)<.3||Math.abs(x-c.server)<.3)&&(z<c.lo+.24||z>c.hi-.24))return null;
    if(Math.abs(x-.46)<.64&&z>0&&z<2.57)return null;
    if(Math.abs(x-3.68)<.4&&Math.abs(z-.2)<.47)return null;
    if(Math.abs(x+.45)<.55&&z>3.85)return null;
    return floor;
  }
  function building(T,kit,staffed){
    const {box:b,group,finish}=kit();
    const rear=kit(),r=rear.box;
    const ink=0x0e2031,steel=0x496476,pale=0x98b4c1,black=0x07111a;
    const cyan=0x72d8ff,mint=0x55edc0,warm=0xffbd69,wood=0xb27a50;
    const v=(...args)=>new T.Vector3(...args);
    function screen(x,y,z,color){
      r(ink,x,y+.25,z,.15,.55,.15);
      r(black,x,y+.95,z,1.65,1.02,.12);
      r(0x123751,x,y+.95,z+.07,1.53,.91,.02,true);
      for(let i=0;i<7;i++){
        const h=.12+((i*3)%7)*.071;
        r(i===3?warm:color,x-.59+i*.195,y+.61+h/2,z+.09,.13,h,.018,true);
      }
      r(ink,x,y+.03,z+.52,1.17,.07,.36);
    }
    function plant(x,y,z){
      b(0xbbced0,x,y+.34,z,.6,.7,.6);
      b(ink,x,y+.7,z,.52,.06,.52);
      for(let i=0;i<13;i++)b([0x218865,0x52ad6b,0x286b52][i%3],x,y+1.13,z,.16,.9+.05*(i%6),.26,false,i*1.25,(i%5-2)*.48);
    }
    function rack(x,y,z,w=1.35,draw=r){
      draw(black,x,y+1.85,z,w,3.7,1.32);
      for(const side of [-1,1])draw(steel,x+side*(w/2-.06),y+1.85,z+.69,.09,3.7,.095);
      for(let j=0;j<10;j++){
        const dy=y+.28+j*.335;
        draw(j%4?0x30485e:0x41596c,x,dy,z+.69,w-.25,.27,.12);
        draw(ink,x-.10,dy,z+.76,w-.56,.17,.03);
        for(let k=0;k<2;k++)draw(j%4===k?warm:mint,x+w/2-.21-k*.077,dy,z+.77,.046,.06,.025,true);
        for(let k=0;k<5;k++)draw(steel,x-.4+k*.108,dy,z+.78,.045,.12,.014);
      }
      draw(cyan,x,y+3.55,z+.735,w-.35,.055,.025,true);
    }
    // Deep foundations expose the buried conduit across the road.
    b(0x172634,0,-1.12,0,24.7,1.98,9.4);
    for(const y of [-.47,-1.95])b(0x3f596a,0,y,4.71,24.7,.08,.06);
    for(const x of [-11.9,-5.95,.05,4.2,8.1,12])b(steel,x,-1.12,4.73,.1,1.45,.05);
    for(const x of [.3,3.85])b(0x73838b,x,-.035,0,.73,.21,9.38);
    b(0x263342,2,-.085,0,2.91,.14,9.4);
    for(let i=-4;i<3;i++)b(0xd5dbcd,2,.004,i,.074,.013,.49);
    for(let i=0;i<6;i++)b(0xe1e8df,.91+i*.43,.007,3.19,.23,.02,1.55);
    for(const x of [.38,3.72]){
      for(const z of [-3.6,.3,4.22]){
        b(ink,x,.46,z,.16,.91,.16);
        b(warm,x,.82,z,.18,.14,.18,true);
      }
    }
    // Sidewalk lamps, a cycle rack and a planted verge break up the service road.
    for(const [x,z,side] of [[.31,-1.87,1],[3.78,.1,-1]]){
      b(steel,x,2.32,z,.089,4.64,.089);
      b(pale,x+side*.34,4.67,z,.8,.088,.12);
      b(warm,x+side*.58,4.58,z,.45,.1,.23,true);
      b(black,x,.28,z,.24,.56,.26);
    }
    // Low topiary keeps both northbound sight lines clear below the wayfinding bridge.
    for(const x of [.45,3.66]){
      b(steel,x,.17,-3.46,.78,.41,1.24);
      b(0x154632,x,.43,-3.46,.72,.21,1.16);
      b(0x86513a,x,.69,-3.46,.129,.46,.129);
      for(let j=0;j<3;j++){
        const w=.69-j*.13;
        b([0x125d4c,0x207452,0x599d6a][j],x,.97+j*.202,-3.46,w,.298,w,false,.2+j*.31);
      }
    }
    for(let i=0;i<6;i++){
      b(steel,.46,.3,1.18+i*.19,.56,.57,.053);
      b(black,.46,.58,1.18+i*.19,.58,.054,.052);
    }
    // Two stacked suites with a front cutaway, a corridor and a riser.
    for(const floor of [0,height]){
      const high=floor>0,accent=high?warm:mint;
      b(0x294358,-5.93,floor-.18,0,11.92,.34,8.85);
      b(pale,-5.93,floor-.07,4.44,11.95,.12,.075);
      b(accent,-5.94,floor-.245,4.44,11.82,.041,.04,true);
      for(let i=0;i<16;i++){
        b(high?[0xad7a58,0x946649,0xa07050][i%3]:i%2?0x375362:0x3a5963,-7.87,floor,-4.11+i*.547,7.93,.04,.53);
      }
      b(steel,-1.96,floor,0,3.89,.038,8.77);
      for(let j=0;j<9;j++)b(ink,-1.97,floor+.022,-4+j,3.9,.01,.034);
      r(0x203445,-5.92,floor+2.38,-4.36,11.94,4.72,.21);
      // Window mullions and an evening skyline.
      r(high?0x417593:0x265174,-7.95,floor+2.49,-4.21,7.61,2.92,.065,true);
      for(let i=0;i<20;i++){
        const x=-11.52+i*.377,h=.39+(i*7%13)*.11;
        r(i%2?0x173649:0x20465c,x,floor+1.04+h/2,-4.155,.37,h,.04,true);
        for(let j=0;j<h-.15;j+=.24)r((i+j*5)%4<1?0xf9c987:0x5288a1,x,floor+1.14+j,-4.12,.21,.066,.018,true);
      }
      for(let i=0;i<5;i++)r(ink,-11.81+i*1.92,floor+2.4,-4.04,.1,3.38,.14);
      for(const y of [1,3.35,4.03])r(steel,-7.98,floor+y,-4.05,7.9,.085,.12);
      r(accent,-7.98,floor+4.48,-4.04,7.49,.07,.09,true);
      // Individual office, workstation and low bookcase.
      r(wood,-7.55,floor+.84,-2.95,5.68,.17,1.58);
      for(const side of [-1,1])r(ink,-7.55+side*2.61,floor+.41,-2.95,.14,.84,1.4);
      for(const x of staffed?[-7.56]:[-9.38,-7.56,-5.7])screen(x,floor+.93,-3.12,high?cyan:mint);
      r(wood,-11.31,floor+1.04,-1.19,.91,2.1,2.82);
      for(let j=0;j<3;j++){
        r(ink,-10.83,floor+.36+j*.65,-1.19,.07,.52,2.63);
        if(high||j!==2)for(let k=0;k<12;k++)r([0x528098,0xd1915e,0xa9c9ca,0x354e74][(j+k)%4],-10.77,floor+.33+j*.65,-2.36+k*.21,.065,.32+.05*(k%3),.155);
      }
      plant(-11.06,floor,2.08);
      // The partition separates the office from the lift lobby.
      for(const [lo,hi] of [[-4.35,-.05]]){
        const mid=(lo+hi)/2,len=hi-lo,h=lo<0?4.4:1.22;
        b(0x60798a,-3.98,floor+h/2,mid,.145,h,len);
        b(pale,-3.98,floor+h,mid,.18,.085,len);
        for(const z of [lo,hi])b(ink,-3.98,floor+h/2,z,.2,h+.08,.11);
        if(lo<0)b(0x275477,-4.07,floor+2.64,mid,.06,1.8,len-.26);
      }
      // Keep both cabinets on each floor. Shallow racks face the office,
      // leaving the desk, chairs and full lift approach clear.
      for(const center of [-2,-.73]){
        rack(0,floor,0,1.16,(color,x,y,z,w,h,d,lit)=>
          r(color,-4.36-z*.36,y,center+x,d*.36,h,w,lit));
      }
      b(ink,-3.98,floor+.05,1.34,.61,.08,2.64);
      // Overhead beams, strip lighting and the glass corridor's framing.
      b(0x263e50,-5.98,floor+4.95,4.17,12.04,.2,.18);
      for(let i=0;i<3;i++)b(high?warm:cyan,-9.95+i*4.03,floor+4.84,4.18,3.45,.05,.21,true);
      b(steel,-11.86,floor+4.94,0,.20,.20,8.42);
      b(steel,-.09,floor+4.94,0,.20,.20,8.42);
      for(let i=0;i<4;i++){
        b(steel,-11.87,floor+2.46,-2.48+i*1.68,.091,4.98,.079);
        if(high||i<3)b(steel,-.07,floor+2.46,-2.48+i*1.68,.091,4.98,.079);
      }
      for(const x of [-11.9,-.08]){
        for(const z of [-4.16,4.2]){
          b(steel,x,floor+2.5,z,.18,5,.18);
          b(pale,x,floor+2.5,z+.11,.085,5,.023);
        }
      }
      for(let i=0;i<4;i++)b(steel,-1.92,floor+.055,3.35+i*.21,3.43,.065,.09);
    }
    for(let i=0;i<15;i++)b(steel,-.45,.49+i*.35,4.12,.53,.07,.09);
    for(const x of [-.76,-.18])b(ink,x,2.91,4.12,.076,5.34,.12);
    for(let i=0;i<14;i++){
      b(0x2d4353,-11.35+i*.81,-1.07,4.73,.71,.36,.07);
      b(steel,-11.35+i*.81,-1.07,4.78,.53,.052,.049);
    }
    for(const x of [-.36,1.1,2.7,4.08]){
      b(steel,x,-1.15,4.93,.21,.54,.24);
      b(pale,x,-1.15,5.14,.068,.33,.06);
    }
    // Data center, with a tile floor, overhead cable trays, equipment and air handlers.
    b(0x2b4457,8.23,-.05,0,8.05,.11,8.88);
    for(let j=0;j<8;j++)for(let k=0;k<9;k++)
      b((j+k)%2?0x42566a:0x394f62,4.73+j,.012,-4+k,.978,.026,.976);
    r(ink,8.26,2.66,-4.32,8.08,5.52,.22);
    for(let i=0;i<5;i++)rack(5.12+i*1.54,0,-2.77,1.44);
    for(const y of [4.04,4.5])r(steel,8.25,y,-1.72,8.06,.08,.08);
    for(let i=0;i<22;i++)r(steel,4.4+i*.37,4.28,-1.72,.05,.51,.06);
    for(let i=0;i<3;i++)r([mint,warm,cyan][i],8.25,4.13+i*.13,-1.8,7.87,.056,.076,true);
    for(const x of [4.31,12.15]){
      r(0x324e61,x,2.63,-2,.24,5.31,4.52);
      const end=x===crossing.server?crossing.lo:hub.lo;
      b(steel,x,.43,(end+.15)/2,.17,.84,end-.15);
      b(cyan,x,.88,(end+.15)/2,.14,.055,end-.15,true);
    }
    b(ink,8.22,.036,4.23,7.95,.09,.21);
    b(cyan,8.22,.09,4.23,7.85,.058,.064,true);
    for(let i=0;i<4;i++){
      const x=5.38+i*1.9;
      r(steel,x,5.08,-3.26,1.77,.92,1.91);
      for(let j=0;j<8;j++)r(ink,x,5.55,-4+j*.21,1.61,.048,.12);
      for(let j=0;j<4;j++)r(ink,x,4.85+j*.15,-2.29,1.54,.06,.026);
    }
    for(let j=0;j<15;j++){
      b(ink,8.5,.035,-.75+j*.29,.64,.033,.16);
      b(steel,8.5,.055,-.75+j*.29,.58,.012,.025);
    }
    for(const x of [4.32,12.14]){
      b(steel,x,2.56,.32,.18,5.12,.2);
      b(cyan,x,2.6,.44,.07,4.23,.05,true);
    }
    const wall=rear.finish();group.add(wall);
    group.userData.wall=wall;
    group.userData.anchors=[v(-7.7,9.85,-3.8),v(-10.7,3.6,3.1),v(8.3,5.85,-3.4)];
    return finish();
  }
  function channel(T,a,b){
    const v=(x,y,z)=>new T.Vector3(x,y,z);
    const points=[a];
    const floorA=Math.max(0,Math.round(a.y/height))*height,floorB=Math.max(0,Math.round(b.y/height))*height;
    const across=(a.x>=4)!==(b.x>=4);
    if(Math.min(a.z,b.z)< -5){
      const [south,north]=a.z>b.z?[a,b]:[b,a];
      const path=[south];
      if(south.x>12&&north.z< -13){
        // Separate lanes across the plaza, then through each hall's patch panel.
        const west=north.x< -5,lane=west?-9.02:-10.15,h=west?3.38:3.68;
        path.push(v(south.x-(west?.54:0),.72,lane),v(south.x-(west?.54:0),h,lane),
          v(south.x-1.6,h,lane),v(north.x+1,h,lane),v(north.x,h,lane),
          v(north.x,h,lane-1),v(north.x,h,-13.38),v(north.x,.38,-14.68));
      }else if(north.x>12&&south.x<12){
        path.push(v(11.5,.23,2.42),v(13.17,.23,2.42),v(north.x,.23,1.8),v(north.x,.23,.5));
      }
      path.push(north);
      return new T.CatmullRomCurve3(a===south?path:path.reverse(),false,'centripetal');
    }else if(across){
      // A cut in the road exposes the below-grade fiber without hiding the packet.
      const way=[v(-1.5,.32,4.67),v(-1.28,-1.05,4.99),v(0,-1.19,5.02),
        v(4.26,-1.19,5.02),v(5.6,-1.05,4.99),v(5.86,.32,4.67)];
      if(floorA)points.push(v(-1.5,floorA+.22,4.55));
      points.push(...(a.x>=4?way.reverse():way));
      if(floorB)points.push(v(-1.5,floorB+.22,4.55));
    }else if(floorA!==floorB){
      const lo=Math.min(floorA,floorB),hi=Math.max(floorA,floorB);
      const lane=-1.29+Math.max(0,Math.round(hi/height)-1)*.18;
      const way=[v(lane-.06,lo+.33,4.65),v(lane,lo+1.05,4.83),v(lane,hi-.15,4.83),v(lane-.06,hi+.25,4.58)];
      points.push(...(floorA>floorB?way.reverse():way));
    }else{
      const y=floorA+.19;
      if((a.x<-4)!==(b.x<-4)){
        const passage=[v(-5,y,1.43),v(-4,y,1.43),v(-3.3,y,1.43)];
        points.push(...(a.x<-4?passage:passage.reverse()));
      }else points.push(v((a.x+b.x)/2,y,(a.z+b.z)/2+.33));
    }
    points.push(b);
    return new T.CatmullRomCurve3(points,false,'catmullrom',.27);
  }
  return {building,level,areas,zone,main,hall,counter,channel,height,floors,floorLabel,stairs,crossing,lift,atLift,inLiftBay,hub,walkHeight,halls,scale};
})();
