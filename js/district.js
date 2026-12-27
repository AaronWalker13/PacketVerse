// West Quad. Each building uses a common frame, facing out toward the court.
// Local x runs along its shopfront. Positive depth leads indoors.
const District=(()=>{
  const buildings=[
    {id:'workshop',label:'Computer workshop',action:'Open repair bench',x:-17.66,z:-1.45,yaw:0,accent:0xffb55d,wall:0x574232},
    {id:'library',label:'Campus library',action:'Browse the library',x:-23.58,z:-1.45,yaw:0,accent:0xd3b5ff,wall:0x423957},
    // Set HQ back beyond the whole library, including the projecting eaves.
    {id:'hq',label:'Campus HQ',action:'Review career',x:-27,z:2,yaw:Math.PI/2,accent:0x55efc7,wall:0x1e4d50},
    {id:'store',label:'Electronics store',action:'Shop electronics',x:-21.3,z:5.85,yaw:Math.PI,accent:0x6dccff,wall:0x284763},
    {id:'dorm',label:'Student residence',action:'Residence repairs',x:-15.3,z:5.85,yaw:Math.PI,accent:0xff97ab,wall:0x663448}
  ];
  const half=2.91,depth=5.02,door=1.04;
  const west=buildings.find(b=>b.id==='hq').x,east=-12.24;
  const stops=[['West Quad',-13.56,0,2,1.56,.055]];
  for(const b of buildings){
    b.c=Math.round(Math.cos(b.yaw));b.s=Math.round(Math.sin(b.yaw));
    stops.push([b.label,b.x-b.s*.91,0,b.z-b.c*.91,b.yaw,-.087]);
  }
  function lane(x,z){
    return x>=-14.48&&x<=-12.48&&z>=-8.2&&z<=-1;
  }
  function court(x,z){
    return x>=west+.34&&x<=east-.24&&z>=-1.1&&z<=5.5;
  }
  function index(x,z){
    if(lane(x,z)||court(x,z))return 0;
    for(const [i,b] of buildings.entries()){
      const across=Math.abs((x-b.x)*b.c-(z-b.z)*b.s);
      const d=-(z-b.z)*b.c-(x-b.x)*b.s;
      // Keep the door threshold wide enough to approach at an angle. Counters
      // have a common footprint, leaving room to turn around in every lobby.
      if(d>=-.38&&d<.31&&across<door-.21)return d>0?i+1:0;
      if(b.id==='dorm'&&d>=.31){
        const a=b.x-x;
        if(d>=14.27||a< -2.57||a>7.49||d<5.47&&a>2.56)continue;
        if(d<5.02){
          if(d>.74&&d<4.84&&(a< -1.73||a>1.2)||d>1.76&&d<3.88&&a>-.04)continue;
        }else{
          if(a< - .86&&d>5.66&&d<9.25||a<.62&&d>13.08)continue;
          if(a>.87&&a<1.55&&Math.abs(d-7.2)>.55&&Math.abs(d-12.48)>.55)continue;
          if(a>=1.55){
            const rear=d<9.85?9.72:14.45;
            if(d<5.5||Math.abs(d-9.85)<.35||a>5.51||a>1.68&&d>rear-1.54)continue;
          }
        }
        return i+1;
      }
      if(d>=.31&&d<2.94&&across<2.08)return i+1;
    }
    return -1;
  }
  const walkable=(x,z)=>index(x,z)>=0;
  const at=(x,z)=>buildings[index(x,z)-1]||null;

  function build({u,group,glass,panel,cutaway,level,foliage,shade,pool}){
    const dark=0x0b1928,frame=0x374d60,steel=0x7f9ba9,wood=0xb67549,cream=0xefdec0;
    const mint=0x53ecc7,blue=0x64cbff,amber=0xffc06b,clay=0xba5940,green=0x266947;
    const fine=!cutaway&&level>=1;
    function sign(x,y,z,yaw,width,label,accent){
      const plaque=panel(group,x,y,z,width,width*.238,(ctx,w,h)=>{
        ctx.fillStyle='#0a1b2b';ctx.fillRect(0,0,w,h);
        ctx.fillStyle='#'+accent.toString(16).padStart(6,'0');
        ctx.fillRect(w*.021,h*.19,w*.013,h*.62);
        ctx.fillRect(w*.966,h*.19,w*.013,h*.62);
        ctx.fillStyle='#f2f6ff';ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.font='bold '+h*.53+'px system-ui';ctx.fillText(label,w/2,h*.49,w*.855);
      });
      plaque.rotation.y=yaw;
    }
    // The path starts in the gap between the west lamp and the café door.
    u(dark,-13.44,-1.04,-3.88,2.54,2.16,5.28);
    u(0x536a7c,-13.44,.03,-3.88,2.54,.05,5.28);
    const middle=(west+east)/2;
    u(dark,middle,-1.04,2.2,east-west,2.16,7.34);
    for(let j=0;j<10;j++)u(j%2?0x486172:0x465e6f,middle,.035,-1.092+j*.733,east-west,.044,.724);
    for(let j=0;j<12;j++)for(const s of [-1,1]){
      u(mint,-13.45+s*.73,.076,-9.21+j*.912,.047,.017,.51,true);
    }
    for(let j=0;j<14;j++)u(mint,-13.62-j*.911,.076,2,.571,.017,.049,true);
    for(const x of [-14.64,-12.27]){
      u(frame,x,.4,-3.78,.109,.72,4.8);
      u(mint,x,.8,-3.78,.09,.05,4.8,true);
      u(dark,x,1.83,-6.49,.14,3.61,.14);
    }
    u(dark,-13.455,3.44,-6.49,2.66,.74,.18);
    sign(-14.68,1.87,-8,Math.PI/2,1.51,'← West Quad',mint);
    sign(-13.455,3.44,-6.59,Math.PI,2.54,'West Quad',mint);
    if(!cutaway)sign(-13.455,3.44,-6.39,0,2.54,'Campus square',mint);
    // Shallow planters close the gaps between façades, clear of all walkways.
    u(frame,-25.61,.44,5.92,2.81,.85,.14);
    u(mint,-25.61,.879,5.92,2.81,.044,.16,true);
    for(const [x,z] of [[-20.62,-1.63],[-24.78,5.87],[-25.61,5.87],[-26.44,5.87],[-18.3,5.87]]){
      u(steel,x,.347,z,.75,.61,.64);
      u(green,x,.77,z,.653,.263,.556);
      if(fine){
        shade(x,z,1.9,1.68);
        for(let j=0;j<5;j++)foliage(j%2?0x349970:green,x-.248+j*.121,.99+.083*(j%3),z,.18,.38,.2);
      }
    }
    // Low bollards and railing along the outside edge of the square.
    u(frame,-12.26,.46,2,.13,.84,7.48);
    u(steel,-12.26,.92,2,.16,.075,7.48);
    for(let j=0;j<4;j++){
      u(dark,-12.26,.67,-1.08+j*2.1,.17,1.28,.18);
      u(amber,-12.26,1.29,-1.08+j*2.1,.175,.15,.18,true);
    }
    for(const b of buildings)buildRoom(b);

    function buildRoom({id,x,z,c,s,yaw,accent,wall,label}){
      function box(color,a,y,d,w,h,l,lit=false,roll=0){
        u(color,x+c*a-s*d,y,z-s*a-c*d,w,h,l,lit,yaw,roll);
      }
      const h=id==='hq'?5.2:4.53;
      const floor=id==='library'||id==='dorm'?0x945c41:id==='hq'?0x35525d:0x405567;
      box(dark,0,-1.04,depth/2,half*2,2.13,depth);
      box(floor,0,.038,depth/2,half*2,.046,depth);
      if(id!=='dorm')box(wall,0,cutaway?.97:h/2,depth,half*2,cutaway?1.92:h,.17);
      for(const side of [-1,1]){
        box(frame,side*half,cutaway?.59:h/2,depth/2,.14,cutaway?1.15:h,depth);
        box(dark,side*(door+half)/2,.39,0,half-door,.7,.144);
        box(accent,side*(door+half)/2,.77,-.06,half-door,.046,.053,true);
        for(let j=0;j<3;j++)box(accent,side*.725,.075,j*.72-.36,.045,.018,.42,true);
        if(cutaway)continue;
        const middle=side*(door+half)/2;
        glass(x+c*middle,1.84,z-s*middle,half-door,2.19,yaw,group);
        for(const col of [door,half]){
          box(dark,side*col,1.56,0,.171,3.1,.176);
          box(accent,side*col,1.51,-.106,.044,2.93,.044,true);
        }
        box(frame,middle,1.81,0,.048,2.21,.118);
        box(frame,side*(half-.098),2.17,2.39,.097,3.94,.29);
        box(accent,side*(half-.161),2.18,2.39,.03,2.55,.054,true);
        if(fine)pool(x+c*middle+s*.68,z-s*middle+c*.68,2.62,1.94,accent);
      }
      if(!cutaway){
        box(frame,0,h,2.29,half*2,.17,5.48);
        box(wall,0,(h+2.89)/2,0,half*2,h-2.89,.24);
        box(dark,0,2.99,-.12,half*2,.12,.45);
        box(accent,0,2.916,-.318,half*2-.11,.04,.044,true);
        box(accent,0,h,-.47,half*2-.09,.072,.04,true);
        // Center both the rigid mounting tray and its face on the storefront.
        // This keeps the face just proud of its backing from all perspectives.
        const width=id==='hq'?4.95:4.36,centerY=(h+2.99)/2,face=.242;
        box(dark,0,centerY,-.17,width+.16,width*.238+.106,.14);
        sign(x+s*face,centerY,z+c*face,yaw,width,label,accent);
        for(const d of [1.26,3.91]){
          box(dark,0,h-.225,d,4.59,.15,.32);
          box(cream,0,h-.308,d,4.43,.035,.227,true);
        }
        for(let j=0;j<6;j++)box(floor===0x945c41?0x754632:frame,0,.066,j*.82+.52,5.74,.009,.021);
        if(id!=='dorm')box(accent,0,3.773,depth-.122,4.91,.054,.032,true);
      }else{
        // The roof and high front wall vanish in Simulation.
        box(accent,0,.088,0,half*2,.038,.045,true);
      }
      function desk(top,width,d=3.81){
        box(top,0,.951,d,width,.134,1.012);
        for(const k of [-1,1])box(dark,k*(width/2-.14),.48,d,.128,.901,.881);
        box(accent,0,.824,d-.475,width-.36,.042,.047,true);
      }
      function monitor(a,d){
        box(dark,a,1.367,d,.117,.68,.117);
        box(dark,a,1.823,d,1.38,.96,.13);
        box(0x143959,a,1.82,d-.074,1.254,.834,.031,true);
        for(let j=0;j<5;j++)box(j%2?accent:blue,a-.421+j*.208,1.644+(j%3)*.083,d-.096,.13,.245+j%3*.166,.017,true);
        box(frame,a,1.06,d-.544,1.04,.07,.251);
      }
      // Detailed fixtures are batched separately for first-person rendering.
      if(id==='workshop'&&fine)return;
      if(id==='workshop'){
        desk(wood,4.82);
        // Open tower and a grounded work mat with loose modules.
        box(0x16546a,.47,1.042,3.77,2.08,.039,.86);
        box(dark,-1.45,1.781,3.916,1.11,1.536,.72);
        box(0x1e6952,-1.45,1.812,3.537,.984,1.325,.052);
        box(steel,-1.64,2.099,3.458,.397,.395,.127);
        for(let k=0;k<3;k++){
          box(amber,-1.33+k*.12,2.027,3.475,.054,.609,.067);
          box(dark,-1.481,1.281+k*.128,3.468,.762,.068,.067);
          box(green,.158+k*.347,1.101,3.682,.198,.084,.525);
        }
        box(frame,.42,2.133,4.813,2.026,1.773,.097);
        for(let k=0;k<7;k++){
          if(!cutaway&&k===0)continue; // The first driver is removable.
          box(k%2?clay:amber,-.323+k*.251,2.645,4.706,.117,.412,.133);
          box(steel,-.323+k*.251,2.18,4.709,.036,.617,.055);
        }
        box(amber,1.823,1.34,3.682,.53,.656,.197);
        box(dark,1.823,1.478,3.564,.416,.216,.03);
        box(mint,1.823,1.478,3.54,.32,.113,.01,true);
      }else if(id==='library'){
        desk(wood,2.4);
        for(const side of [-1,1]){
          box(0x482451,side*.313,1.044,3.764,.607,.044,.815);
          box(cream,side*.313,1.112,3.764,.581,.162,.784);
          if(fine)for(let j=0;j<5;j++)box(frame,side*.313,1.196,3.567+j*.108,j%3?.421:.346,.005,.019);
          box(wood,side*1.75,1.71,4.584,1.893,3.278,.535);
          for(let j=0;j<4;j++){
            box(dark,side*1.75,.581+j*.735,4.298,1.742,.636,.034);
            const count=fine?10:5;
            for(let k=0;k<count;k++){
              const height=.36+((k*7+j)%5)*.049;
              box([mint,cream,clay,blue,amber,0x735897][(k+j)%6],side*(.90+(k+.5)*1.68/count),.263+height/2+j*.735,4.242,1.52/count,height,.143);
            }
          }
        }
        box(amber,0,1.37,4.16,.089,.69,.092);
        box(cream,0,1.758,4.16,.76,.11,.23,true);
      }else if(id==='hq'){
        desk(wood,4.24);
        box(0x165552,0,.517,3.43,3.86,.755,.137);
        box(amber,0,.556,3.35,1.156,.154,.04,true);
        monitor(-1.078,4.039);
        box(cream,1.21,1.04,3.612,.532,.033,.551);
        for(let k=0;k<3;k++)box(frame,1.21,1.061,3.44+k*.116,.34,.009,.044);
        // Boardroom awards beside the campus seal.
        for(const side of [-1,1]){
          for(let j=0;j<3;j++){
            box(wood,side*2.07,1.513+j*.846,4.523,1.302,.078,.661);
            box(amber,side*2.07,1.742+j*.846,4.52,.07,.402,.061);
            box(amber,side*2.07,1.991+j*.846,4.52,.456,.248,.208);
          }
          box(mint,side*.505,2.35,4.686,.139,1.47,.125,true);
          for(const dir of [-1,1])box(mint,side*.25,2.35+dir*.855,4.686,.575,.114,.125,true,dir*side*-.478);
          box(mint,side*.25,2.72,4.686,.575,.106,.125,true,side*.478);
        }
        box(mint,0,2.006,4.686,.111,1.181,.125,true);
      }else if(id==='store'){
        desk(steel,4.836);
        // Display examples match the lamp, succulent, tester and pin in the shop.
        for(const a of [-1.71,-.57,.57,1.71]){
          box(dark,a,1.094,3.832,.942,.164,.62);
          box(cream,a,.947,3.284,.348,.143,.023);
        }
        box(amber,-1.71,1.451,3.832,.071,.658,.071);
        box(amber,-1.71,1.877,3.832,.713,.246,.442);
        box(cream,-1.71,1.735,3.832,.603,.061,.37,true);
        box(clay,-.57,1.352,3.832,.527,.368,.408);
        for(let k=-2;k<=2;k++)box(k%2?green:0x4aab71,-.57+k*.093,1.645,3.81,.116,.424,.16,false,-k*.438);
        box(amber,.57,1.533,3.832,.494,.711,.21);
        box(dark,.57,1.54,3.709,.405,.539,.043);
        for(let k=0;k<4;k++)box(k%2?amber:mint,.443+k*.084,1.619,3.683,.054,.168,.031,true);
        box(frame,1.71,1.544,3.832,.679,.744,.138);
        box(amber,1.71,1.544,3.743,.319,.319,.054,true,Math.PI/4);
        box(0x724c25,1.71,1.544,3.704,.155,.155,.033,false,Math.PI/4);
        for(let j=0;j<3;j++){
          box(dark,0,1.103+j*.86,4.534,4.945,.106,.572);
          for(let k=0;k<7;k++){
            box((j+k)%2?0x3d7498:cream,-2.1+k*.7,1.467+j*.86,4.578,.528,.601,.328);
            if(fine)box(dark,-2.1+k*.7,1.495+j*.86,4.396,.257,.184,.024);
          }
        }
      }else{
        // The front lounge opens into a wider wing behind the shop.
        const end=14.6,inner=cutaway?1.05:h;
        box(dark,2.45,-1.04,9.81,10.72,2.13,9.58);
        box(0x55637b,2.45,.038,9.81,10.72,.046,9.58);
        if(!cutaway)box(frame,2.45,h,9.81,10.72,.17,9.58);
        function wallAt(a,d,w,l){
          box(0x476072,a,inner/2,d,w,inner,l);
          box(wood,a,.18,d,w+.012,.23,l+.012);
        }
        wallAt(2.45,end,10.72,.18);
        wallAt(5.35,5.14,4.91,.18);
        for(const a of [-2.91,7.81])wallAt(a,9.81,.15,9.58);
        wallAt(4.51,9.85,6.6,.14);
        for(const [d,l] of [[5.71,1.38],[9.85,3.7],[13.95,1.3]])wallAt(1.21,d,.14,l);
        function labelAt(a,d,text,w=2.1){
          if(!cutaway)sign(x-a,2.76,z+d,yaw,w,text,accent);
        }
        // Sofa, cushions, rug, coffee table and a media cabinet with the router.
        box(0x314864,0,.08,2.63,3.36,.024,3.15);
        box(0x214760,2.44,.85,2.71,.28,1.45,3.37);
        for(let j=0;j<3;j++){
          box(0x2a8092,1.99,.44,1.63+j*1.08,1.04,.7,1.06);
          box(j===1?amber:cream,2.21,1.03,1.63+j*1.08,.28,.62,.76);
        }
        box(wood,.68,.46,2.82,.68,.14,1.56);
        box(frame,.68,.26,2.82,.48,.38,1.23);
        box(cream,.61,.56,2.48,.39,.06,.45);
        box(wood,-2.39,.51,2.78,.82,.93,3.5);
        box(dark,-2.69,2.02,2.88,.13,1.77,2.94);
        box(0x1a6171,-2.61,2.02,2.88,.04,1.56,2.74,true);
        box(dark,-2.2,1.1,1.5,.41,.17,.69);
        for(const k of [-1,1])box(dark,-2.35,1.31,1.5+k*.28,.046,.52,.045);
        for(let j=0;j<4;j++)box(mint,-1.986,1.1,1.3+j*.105,.02,.044,.06,true);
        if(!cutaway){
          box(frame,0,3.53,5,5.82,1.99,.13);
          box(accent,0,2.52,4.91,5.74,.05,.06,true);
        }
        labelAt(0,4.91,'Games  ↑   •   Rooms  →',3.65);
        for(const [n,d,color] of [[203,7.2,blue],[204,12.48,accent]]){
          const rear=n===203?9.72:14.45;
          if(!cutaway){
            box(frame,1.21,3.57,d,.17,1.92,1.97);
            sign(x-1.08,3.08,z+d,Math.PI/2,1.57,'Room '+n,color);
          }
          box(color,1.21,.08,d,.23,.03,1.65,true);
          box(0x7d655d,4.52,.073,rear-2.15,6.47,.018,4.3);
          box(wood,6.62,.37,rear-2.17,1.63,.57,3.53);
          box(cream,6.62,.77,rear-2.17,1.62,.25,3.47);
          box(color,6.62,.94,rear-2.58,1.65,.15,2.55);
          box(cream,6.62,1.02,rear-.91,1.31,.24,.63);
          box(wood,3.59,.95,rear-.66,3.21,.13,1.15);
          for(const a of [2.14,5.04])box(frame,a,.51,rear-.66,.15,.89,1);
          monitor(3.57,rear-.45);
          box(frame,4.73,1.22,rear-.51,.55,.4,.54);
          box(mint,4.73,1.22,rear-.8,.35,.04,.04,true);
          box(wood,6.62,1.07,rear-.24,1.77,1.95,.19);
          box(frame,6.62,2.73,rear-.16,1.73,1.17,.093);
          box(color,6.62,2.73,rear-.23,1.59,1.04,.055);
          if(fine)for(let j=0;j<6;j++){
            box(cream,6.02+j*.24,2.57+.16*Math.sin(j),rear-.27,.18,.39+.07*j,.032);
            box(cream,6.62,1.021,rear-1.55-j*.33,1.65,.016,.052);
          }
          labelAt(3.6,rear-.12,n===203?'203   /   LAN':'204   /   Wi-Fi');
          for(let j=0;j<3;j++)box([amber,blue,cream][j],2.37,1.06+j*.09,rear-.72,.55,.08,.66);
          if(!cutaway)box(cream,4.5,4.36,d,3.85,.06,.22,true);
        }
        // Two arcade cabinets, a console and a common study nook.
        for(const d of [6.63,8.26]){
          const hue=d<7?amber:mint;
          box(dark,-2.11,1.24,d,1.07,2.32,1.37);
          box(hue,-1.55,2.26,d,.085,.17,1.34,true);
          box(0x213058,-1.55,1.71,d,.09,.81,1.18,true);
          for(let j=0;j<6;j++)box(hue,-1.49,1.53+j%3*.13,d-.46+j*.18,.03,.105,.135,true);
          box(frame,-1.41,1.13,d,.55,.14,1.32);
          box(clay,-1.32,1.28,d,.13,.17,.13);
        }
        box(wood,-1.11,.91,13.92,2.92,.16,1.09);
        for(const a of [-2.36,.17])box(wood,a,.5,13.92,.16,.87,.98);
        monitor(-1.12,14.13);
        labelAt(-.96,14.42,'Study hub');
        for(const d of [6.9,10,13]){
          box(accent,.88,.083,d,.06,.024,2,true);
          if(!cutaway)box(cream,-.48,4.36,d,2.52,.06,.16,true);
        }
      }
    }
  }
  return {stops,at,index,walkable,build};
})();
