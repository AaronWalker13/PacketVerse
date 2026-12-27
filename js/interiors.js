// Removable pieces stay in local bench coordinates. The hand pass borrows
// the same meshes, so an inspected part leaves an empty spot on the mat.
function benchEquipment(T,kits,own,shell,bench){
  const tools={};
  function mount(id,part,x,y,z){
    const holder=new T.Group();
    holder.position.set(x,y,z);
    holder.add(part);bench.add(holder);
    tools[id]=holder;
    return holder;
  }
  const memory=kits.kit(),b=memory.box;
  b(0x176146,0,.021,0,.83,.222,.025);
  for(const [x,w] of [[-.231,.368],[.203,.424]])b(0x176146,x,-.108,0,w,.04,.025);
  for(const side of [-1,1]){
    for(let i=0;i<44;i++){
      const x=-.39+i*.0182;
      if(x>-.048&&x<-.008)continue;
      b(0xffce61,x,-.106,side*.014,.013,.042,.004);
      b(0x409979,x,-.061,side*.014,.004,.043,.003);
    }
    for(let i=0;i<8;i++){
      const x=-.341+i*.097;
      b(0x101923,x,.031,side*.021,.077,.124,.019);
      b(0x56646e,x,.056,side*.032,.049,.006,.002);
      b(0x56646e,x,.043,side*.032,.035,.004,.002);
    }
  }
  b(0xe1eee5,.059,.031,.034,.301,.102,.006);
  for(let i=0;i<20;i++)b(0x263c47,-.066+i*.009,.033,.039,i%3?.003:.007,.073,.003);
  const ram=mount('ram',memory.finish(),-.024,1.085,.05);
  ram.rotation.order='YXZ';ram.rotation.set(-Math.PI/2,-Math.PI/2,0);
  const driver=kits.kit(),d=driver.box;
  const grip=driver.group;
  const cylinder=own(new T.CylinderGeometry(1,1,1,20));
  const metal=own(new T.MeshStandardMaterial({metalness:.42,roughness:.32}));
  const rings=[[0x172332,.073,-.04,.402],[0xffab28,.077,0,.313],[0x192836,.083,.166,.05],
    [0xc3cbd1,.049,.212,.062],[0xb3bec9,.018,.523,.58],[0x424a54,.014,.822,.047]];
  const shaft=new T.InstancedMesh(cylinder,metal,rings.length);
  rings.forEach(([color,r,y,h],i)=>{
    shaft.setMatrixAt(i,new T.Matrix4().makeScale(r,h,r).setPosition(0,y,0));
    shaft.setColorAt(i,new T.Color(color));
  });
  grip.add(shaft);
  for(const side of [-1,1]){
    d(0x212d38,0,0,side*.076,.033,.264,.009);
    d(0x212d38,side*.076,0,0,.009,.264,.033);
  }
  d(0x67727f,0,.85,0,.009,.028,.032);
  d(0x67727f,0,.85,0,.032,.028,.009);
  mount('driver',driver.finish(),-.495,2.594,-1.18).rotation.z=Math.PI;
  shell.userData.bench=tools;
}

// Static close-up props. Build one instance buffer per shape and room.
// Coordinates here are in metres, independent of the campus plan scale.
function furnishCampus({T,kits,own,interior,panel,lighting,level,shell}){
  const steel=0x84909a,black=0x13191e,ink=0x273341,oak=0xb68156,
    paper=0xe6dbc0,amber=0xf3a42b,teal=0x279a91,white=0xe9eff1;
  const span=Campus.scale('Campus'),v=(...args)=>new T.Vector3(...args);
  const tube=own(new T.CylinderGeometry(1,1,1,20)),leaf=own(new T.SphereGeometry(1,10,7));
  const metal=own(new T.MeshStandardMaterial({metalness:.27,roughness:.48}));
  const shade=own(new T.MeshBasicMaterial({map:lighting.texture,color:0x000000,transparent:true,opacity:.64,depthWrite:false}));
  const plane=own(new T.PlaneGeometry().rotateX(-Math.PI/2));
  const rooms=[];
  function room(x,y,z,radius){
    const kit=kits.kit(),g=kit.group,b=kit.box,parts=new Map();
    g.position.set(x,y,z);g.scale.set(1/span,1,1/span);interior.add(g);
    rooms.push({g,radius});
    function part(shape,color,p,scale,q=new T.Quaternion()){
      if(!parts.has(shape))parts.set(shape,[]);
      parts.get(shape).push([new T.Color(color),new T.Matrix4().compose(p,q,scale)]);
    }
    function rod(c,a,b,r){
      const start=v(...a),end=v(...b),axis=end.clone().sub(start);
      part(tube,c,start.lerp(end,.5),v(r,axis.length(),r),new T.Quaternion().setFromUnitVectors(v(0,1,0),axis.normalize()));
    }
    function cable(c,r,...points){
      const line=new T.CatmullRomCurve3(points.map(p=>v(...p))).getPoints(points.length*4);
      for(let j=1;j<line.length;j++)rod(c,line[j-1].toArray(),line[j].toArray(),r);
    }
    function shadow(x,y,z,w,d){part(plane,0xffffff,v(x,y,z),v(w,1,d))}
    function plant(x,y,z,k){
      rod(0xc7a282,[x,y,z],[x,y+.34*k,z],.22*k);
      rod(0x48382c,[x,y+.34*k,z],[x,y+.35*k,z],.2*k);
      for(let j=0;j<17;j++){
        const a=j*2.4,h=.44+.025*j;
        part(leaf,[0x286245,0x66984a,0x407448][j%3],v(x+Math.cos(a)*.17*k,y+h*k,z+Math.sin(a)*.16*k),v(.082*k,.22*k,.032*k),
          new T.Quaternion().setFromEuler(new T.Euler(0,a,1.45-j*.07)));
      }
    }
    function face(x,y,z,w,h,paint){
      return panel(g,x,y,z,w,h,(ctx,W,H)=>{
        ctx.scale(W/600,H/(600*h/w));paint(ctx,600*h/w);
      });
    }
    function finish(){
      kit.finish();
      for(const [shape,items] of parts){
        const m=new T.InstancedMesh(shape,shape===plane?shade:metal,items.length);
        items.forEach(([color,matrix],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color)});
        g.add(m);
      }
    }
    return {b,g,face,rod,plant,cable,shadow,finish};
  }
  function display(ctx,h){
    ctx.fillStyle='#0b1821';ctx.fillRect(0,0,600,h);
    ctx.fillStyle='#91ded4';ctx.font='bold 19px monospace';ctx.fillText('PV   /   SYSTEM MONITOR',25,35);
    ctx.fillStyle='#72f1a8';ctx.fillText('● LIVE',480,35);
    for(let j=0;j<3;j++){
      const y=55+j*(h-66)/3,dy=(h-66)/3;
      ctx.fillStyle='#182c39';ctx.fillRect(18,y,563,dy-10);
      ctx.fillStyle='#d5edf3';ctx.font='18px monospace';ctx.fillText(['CPU','RAM','LAN'][j],34,y+27);
      ctx.font='bold 20px monospace';ctx.fillText(['24%','8 GB','1 Gb/s'][j],34,y+dy*.7);
      ctx.fillStyle='#294453';
      for(let i=0;i<18;i++)ctx.fillRect(130+i*25,y+5,1,dy-21);
      ctx.beginPath();ctx.strokeStyle=['#62edce','#ffc26c','#69bafa'][j];ctx.lineWidth=3;
      for(let i=0;i<90;i++){
        const value=.45+.15*Math.sin(i*.23+j)+.09*Math.sin(5*i)+.075*Math.cos(i*1.3);
        if(j===1){ctx.fillStyle=ctx.strokeStyle;ctx.fillRect(130+i*4.9,y+dy*value,3,dy*(1-value)-17)}
        else ctx.lineTo(130+i*4.9,y+dy*value);
      }
      ctx.stroke();
    }
  }
  function workshop(){
    const {b,g,face,rod,plant,cable,shadow,finish}=room(-17.66,0,-5.26,14);
    // Laminate bench, steel drawer pedestals and handle pulls.
    b(oak,0,.95,0,7.78,.16,1.67);
    b(0x704127,0,.918,.831,7.67,.018,.015);
    shadow(0,.078,0,11,3.9);
    for(const x of [-2.81,2.81]){
      b(black,x,.47,0,1.72,.84,1.43);
      for(let j=0;j<3;j++){
        b(0x374452,x,.237+j*.255,.72,1.63,.235,.06);
        b(steel,x,.29+j*.255,.762,.69,.028,.052);
      }
    }
    b(ink,0,2.2,-1.72,9.1,4.43,.16);
    // Baked pool of light over the backsplash and shadows from the shelf.
    face(0,2.24,-1.63,9.06,4.32,(ctx,h)=>{
      ctx.fillStyle='#384553';ctx.fillRect(0,0,600,h);
      const wash=ctx.createRadialGradient(300,96,20,300,96,265);
      wash.addColorStop(0,'#d5985b');wash.addColorStop(.56,'#746457');wash.addColorStop(1,'#293c4d');
      ctx.fillStyle=wash;ctx.fillRect(0,78,600,h-78);
      ctx.fillStyle='#101b2855';for(let i=0;i<7;i++)ctx.fillRect(28+i*92,0,1,h);
      for(let i=0;i<9500;i++){ctx.fillStyle=i%2?'#00000015':'#ffffff12';ctx.fillRect((i*31.27)%600,(i*71.3)%h,.8,.8)}
    });
    b(oak,0,3.29,-1.21,7.65,.091,.8);
    b(black,0,3.213,-.966,6.84,.09,.157);
    b(0xffe1aa,0,3.164,-.922,6.73,.036,.15,true);
    for(let i=0;i<6;i++){
      const x=-2.38+i*.95;
      b([0x52616b,0xb08962,0x25313c][i%3],x,3.56,-1.22,.87,.423,.64);
      b(ink,x,3.762,-1.22,.9,.055,.68);
      b(paper,x,3.58,-.891,.27,.099,.016);
      b(black,x,3.59,-.879,.186,.024,.01);
    }
    plant(-3.32,3.34,-1.12,.95);
    benchEquipment(T,kits,own,shell,g);
    // Perforated steel pegboard and individual drivers.
    b(black,-.16,2.19,-1.472,2.82,1.51,.113);
    face(-.16,2.19,-1.41,2.77,1.46,(ctx,h)=>{
      ctx.fillStyle='#4f5355';ctx.fillRect(0,0,600,h);
      for(let x=10;x<600;x+=19)for(let y=11;y<h;y+=19){
        ctx.fillStyle='#212529';ctx.beginPath();ctx.arc(x,y,3.7,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#8a8d8c';ctx.fillRect(x-2,y+3,4,1);
      }
    });
    b(steel,-.49,2.39,-1.29,1.9,.046,.15);
    for(let i=0;i<7;i++){
      if(i===3)continue;
      const x=-1.29+i*.265,color=[amber,0xc34e2d,ink][i%3];
      rod(steel,[x,1.78+i%3*.07,-1.18],[x,2.46,-1.18],.018);
      rod(black,[x,2.36,-1.18],[x,2.81,-1.18],.068);
      rod(color,[x,2.44,-1.18],[x,2.767,-1.18],.074);
      b(black,x,2.6,-1.105,.029,.235,.016);
    }
    for(let i=0;i<3;i++)for(let j=0;j<24;j++){
      const p=a=>[.836+.26*Math.cos(a),2.036+.287*Math.sin(a),-1.21+i*.046];
      rod(black,p(j*Math.PI/12),p((j+1)*Math.PI/12),.027);
    }
    rod(steel,[.84,2.37,-1.41],[.84,2.37,-1.1],.027);
    cable(amber,.019,[.68,1.81,-1.08],[.73,1.58,-1.01],[.95,1.32,-.94]);
    // Wall display and service checklist.
    b(black,2.47,2.34,-1.33,2.1,1.31,.16);
    face(2.47,2.34,-1.238,1.99,1.18,display);
    face(-1.966,2.57,-1.4,.59,.59,(c,h)=>{
      c.fillStyle='#f8d87b';c.fillRect(0,0,600,h);
      c.font='italic 84px system-ui';c.fillStyle='#3f372e';
      ['✓ POST','✓ RAM','□ Network'].forEach((t,i)=>c.fillText(t,42,160+i*164));
    }).rotation.z=.079;
    // Side panel removed. Board traces, DIMMs, expansion cards and cooler.
    const x=-2.57;
    b(black,x,1.828,-.06,1.472,1.59,1.04);
    b(0x164739,x,1.93,.469,1.29,1.24,.036);
    for(const side of [-1,1]){
      b(0x303b46,x+side*.705,1.828,.466,.062,1.6,.16);
      b(steel,x+side*.707,1.828,.55,.014,1.52,.02);
    }
    for(let j=0;j<14;j++){
      b(0x77968a,x-.51+j*.069,2.15,.492,.009,.64,.01);
      b(steel,x-.515+j*.077,2.49,.51,.04,.037,.034);
    }
    for(let j=0;j<3;j++){
      b(black,x+.229+j*.131,2.145,.53,.098,.56,.09);
      b(0xc5a875,x+.229+j*.131,2.145,.58,.017,.49,.016);
    }
    b(ink,x,1.205,.477,1.37,.282,.124);
    b(black,x-.042,1.635,.543,1.17,.223,.189);
    for(let j=0;j<18;j++)b(steel,x-.55+j*.054,1.66,.65,.017,.139,.024);
    rod(steel,[x-.239,2.143,.5],[x-.239,2.143,.553],.33);
    rod(black,[x-.239,2.143,.55],[x-.239,2.143,.583],.315);
    for(let j=0;j<11;j++){
      const a=j*Math.PI*2/11;
      b(0x536574,x-.239+.181*Math.cos(a),2.143+.181*Math.sin(a),.595,.201,.066,.028,false,0,a+.45);
    }
    rod(ink,[x-.239,2.143,.586],[x-.239,2.143,.63],.092);
    for(let j=0;j<3;j++)cable(j===1?0xba6330:black,.018,[x+.55,2.32,.54],[x+.61,1.87,.66],[x+.52,1.49,.702],[x+.206+j*.058,1.35,.561]);
    shadow(x,1.036,.1,2.66,1.69);
    // Gridded ESD mat and loose memory modules with gold contacts.
    const mat=face(.03,1.042,.045,2.84,1.23,(c,h)=>{
      c.fillStyle='#144753';c.fillRect(0,0,600,h);c.fillStyle='#356670';
      for(let i=9;i<600;i+=13)c.fillRect(i,8,1,h-16);
      for(let j=9;j<h;j+=13)c.fillRect(8,j,584,1);
      c.strokeStyle='#9ebfa9';c.strokeRect(9,9,582,h-18);
    });
    mat.rotation.x=-Math.PI/2;
    for(let j=0;j<3;j++){
      const x=-.8+j*.776;
      shadow(x,1.05,.04,.59,1.17);
      if(j===1)continue;
      b(0x225c46,x,1.068,.05,.286,.034,.83);
      b(0xe1b160,x+.125,1.09,.05,.038,.012,.75);
      for(let i=0;i<7;i++)b(black,x,1.105,.35-.1*i,.137,.041,.076);
    }
    b(0xe29929,2.2,1.41,.121,.57,.76,.297);
    b(ink,2.2,1.41,.275,.477,.686,.022);
    face(2.2,1.593,.291,.407,.167,(c,h)=>{
      c.fillStyle='#c2d1a2';c.fillRect(0,0,600,h);
      c.fillStyle='#202c28';c.font='bold 152px monospace';c.fillText('12.04V',22,177);
    });
    rod(steel,[2.2,1.32,.28],[2.2,1.32,.342],.14);
    rod(black,[2.2,1.32,.34],[2.2,1.32,.39],.125);
    b(white,2.2,1.37,.4,.015,.082,.013);
    for(let j=0;j<2;j++)cable(j?0xb42d26:black,.018,[2.08+j*.23,1.14,.29],[2.12+j*.26,1.055,.66],[2.82+j*.1,1.059,.639],[3.08+j*.126,1.07,.26],[2.65,1.08,.2+j*.12]);
    shadow(2.2,1.038,.12,1.14,.91);
    plant(3.38,1.032,-.43,.92);
    for(let i=0;i<3;i++)b([paper,ink,0x658582][i],3.39,1.091+i*.094,.17,.63,.093,.47,false,i*.072);
    rod(steel,[1.655,1.032,-.46],[1.655,1.45,-.46],.153);
    for(let i=0;i<5;i++)rod([amber,ink,0xa04125][i%3],[1.655,1.15,-.46],[1.48+i*.082,1.74+(i%2)*.075,-.49],.022);
    finish();
  }
  // Screens, desk lamps and fabrics in the residence wing.
  function residence(back){
    const {b,g,face,rod,plant,shadow,cable,finish}=room(-18.89,0,back,8);
    g.rotation.y=Math.PI;
    face(0,1.82,.94,1.99,.83,display);
    b(ink,0,1.018,1.31,2.16,.036,.96);
    for(let row=0;row<4;row++)for(let i=0;i<14;i++)
      b(i%4?steel:teal,-.7+i*.107,1.109,1.46+row*.079,.096,.03,.066);
    b(black,1.34,1.022,1.347,.74,.023,.76);
    rod(steel,[-1.31,1.04,.74],[-1.31,1.62,.74],.034);
    rod(black,[-1.31,1.62,.74],[-.99,2,.76],.036);
    rod(amber,[-.99,2,.76],[-.89,1.825,.76],.148);
    b(0xffeac0,-.89,1.81,.76,.23,.018,.22,true);
    plant(-1.89,1.027,.566,.62);
    cable(black,.016,[0,1.72,.64],[.72,1.12,.27],[1.73,1.11,.62]);
    shadow(0,.097,1.11,7.2,4.37);
    for(const s of [-1,1])shadow(s*2.32,.099,1.03,1.15,3.77);
    b(0x234454,0,.101,3.69,4.37,.026,3.02);
    for(const s of [-1,1])for(let j=0;j<3;j++)b(j===1?paper:0xaa6a47,0,.117,3.69+s*(1.24+j*.07),4.36,.006,.044);
    b(steel,-.56,.306,1.78,.09,.52,.09);
    b(ink,-.56,.509,1.78,.84,.194,.78);
    b(0x435d66,-.56,.60,2.18,.77,.088,.71);
    b(ink,-.56,.258,1.78,.716,.047,.088);
    for(const s of [-1,1])rod(black,[-.56+s*.31,.12,1.78],[-.56+s*.31,.49,1.78],.045);
    shadow(4.58,.097,3.7,5.02,9);
    // Pillow seams, quilt piping, ribbed throw and bedside wall shelf.
    for(const x of [3.66,5.99])b(paper,x,1.009,4.128,.043,.019,3.75);
    for(let i=0;i<15;i++)b(i%2?0x486375:0x506f87,4.845,1.044,5.26+i*.063,2.73,.067,.065);
    b(oak,-.17,3.37,.51,4.41,.086,.72);
    for(let j=0;j<9;j++){
      const h=.42+j%4*.069;
      b([0xba5832,0x506a7b,0xdab085,0x365256][j%4],-2+j*.174,3.41+h*.5,.52,.156,h,.49);
      b(paper,-2+j*.174,3.53,.779,.102,.034,.012);
    }
    plant(1.39,3.42,.48,.96);
    finish();
  }
  function racks(hub){
    const {b,face,shadow,cable,finish}=room(hub?13.11:5.12,0,hub?-10.49:-1.887,12);
    const count=hub?4:5;
    // Perforated aisle tiles span only the equipment bay.
    const vent=face(hub?3.37:2.33,hub?.043:.034,3.01,.59,5.12,(c,h)=>{
      c.fillStyle='#24313c';c.fillRect(0,0,600,h);
      c.fillStyle='#101b28';
      for(let i=0;i<6;i++)for(let j=0;j<59;j++)c.fillRect(32+i*91,47+j*86,68,51);
    });
    vent.rotation.x=-Math.PI/2;
    for(let i=0;i<count;i++){
      const x=i*(hub?1.41:1.54)*span;
      const top=hub?3.86:3.63;
      for(const s of [-1,1]){
        const edge=x+s*(hub?.96:1.05);
        b(steel,edge,top/2,.036,.054,top,.066);
        b(black,edge,1.43,.09,.077,.456,.064);
        for(let j=0;j<16;j++)b(black,edge,.155+j*.219,.076,.032,.04,.026);
      }
      face(x,top-.022,.12,1.73,.166,(c,h)=>{
        c.fillStyle='#c5d0ce';c.fillRect(0,0,600,h);
        c.fillStyle='#14212a';c.font='bold 36px monospace';
        c.fillText((hub?['ACADEMY','OPERATIONS','TRANSIT','RESERVE'][i]:'COMPUTE')+'   /   '+(hub?'F':'DC')+'-0'+(i+1),18,40);
        for(let j=0;j<34;j++)c.fillRect(446+j*4,8,j%3+1,h-16);
      });
      shadow(x,hub?.048:.036,.13,3.9,2.51);
      for(let j=0;j<10;j++){
        const y=.26+j*(hub?.37:.34);
        b(black,x,y-.136,.026,1.812,.023,.049);
        if(level>1)for(let k=0;k<8;k++){
          b(0x65717a,x-.796+k*.147,y,.062,.12,.104,.053);
          b(black,x-.796+k*.147,y,.095,.092,.072,.021);
          b(j%3?0xb5cf98:amber,x-.796+k*.147,y+.021,.108,.056,.01,.008,true);
        }
      }
      for(let j=0;j<(hub?7:3);j++){
        const off=x-.78+(j%7)*.148,y=hub?3.59:2.298;
        cable([0x3978af,0xeda238,0x227d78,0x92a6bc][(i+j)%4],.019,
          [off,y,.12],[off,y-.07,.29],[x+.69-j*.051,y-.34-j*.037,.44],[off+.148,y-.74,.31],[off+.148,y-(hub?.74:.68),.12]);
      }
    }
    if(hub){
      b(ink,3.41,5.29,3.7,9.27,.125,8.7);
      for(const x of [-.15,2.12,4.43,6.7]){
        b(steel,x,5.17,3.7,.34,.13,7.94);
        b(0xe2f5ff,x,5.09,3.7,.241,.021,7.86,true);
      }
    }
    finish();
  }
  function cafe(){
    const {b,g,face,rod,plant,shadow,finish}=room(-19.91,0,-10.35,9);
    g.rotation.y=Math.PI/2;
    for(const side of [-1,1]){
      const x=side*3.327;
      b(oak,x,2.21,-1.758,2.45,.11,.32);
      for(let i=0;i<7;i++){
        rod(i%2?paper:0x9a5735,[x-.91+i*.301,2.27,-1.74],[x-.91+i*.301,2.659,-1.74],.129);
        rod(black,[x-.91+i*.301,2.66,-1.74],[x-.91+i*.301,2.695,-1.74],.133);
      }
      plant(x,1.31,.12,.99);
      shadow(x,1.307,.12,1.24,.9);
    }
    b(ink,-1.29,1.35,.36,1.6,.095,.58);
    b(steel,-1.29,1.976,.356,1.67,.152,.421);
    b(black,-1.29,1.686,.142,1.61,.443,.141);
    for(let j=0;j<12;j++)b(steel,-2.03+j*.134,1.41,.36,.055,.013,.55);
    for(let j=0;j<2;j++){
      rod(black,[-1.55+j*.538,1.937,.24],[-1.55+j*.538,1.937,.59],.136);
      rod(steel,[-1.55+j*.538,1.937,.59],[-1.55+j*.538,1.762,.59],.032);
    }
    face(1.416,1.639,.601,1.05,.68,(c,h)=>{
      c.fillStyle='#1f2f2a';c.fillRect(0,0,600,h);
      c.fillStyle='#f5daae';c.font='bold 64px Georgia';c.fillText('Daily grind',72,92);
      c.font='43px monospace';['Espresso     2','Flat white   3','Campus brew  4'].forEach((s,i)=>c.fillText(s,61,171+i*76));
    });
    b(black,1.416,1.635,.55,1.098,.703,.052);
    b(oak,1.416,1.354,.54,1.18,.095,.316);
    finish();
  }
  function offices(floor){
    const {b,face,plant,shadow,rod,finish}=room(-7.56,floor,-3.12,10);
    const w=11.94;
    face(-.57,2.489,-1.52,w,2.85,(c,h)=>{
      const sky=c.createLinearGradient(0,0,0,h);
      sky.addColorStop(0,'#416989');sky.addColorStop(.8,'#edc6a2');sky.addColorStop(1,'#f2cfb0');
      c.fillStyle=sky;c.fillRect(0,0,600,h);
      for(let layer=0;layer<3;layer++){
        const step=13+layer*7;
        for(let x=0;x<=600;x+=step){
          const y=29+layer*24+16*Math.sin(x*37)+11*Math.cos(x*.083);
          c.fillStyle=['#6a8594','#456174','#27394b'][layer];c.fillRect(x,y,step-1,h);
          c.fillRect(x+2,y-3,step*.61,4);
          for(let j=0;j<10;j++)for(let k=2;k<step-3;k+=5){
            c.fillStyle=((x*17+j*5+k*11)%31<25)?'#9dc5d44a':'#ffdd9d';c.fillRect(x+k,y+4+j*6,3,2.6);
          }
        }
      }
    });
    for(let j=0;j<7;j++)b(steel,-.57,3.83-j*.11,-1.42,11.98,.038,.135);
    for(const x of [-3.92,3.9]){
      plant(x,.94,-.54,.85);shadow(x,.94,-.54,.93,1.07);
      b(black,x,.968,.32,.54,.053,.79,false,.12);
      b(paper,x,1,.32,.496,.021,.751,false,.12);
      rod(steel,[x-.117,1.029,.02],[x+.047,1.029,.59],.021);
    }
    for(const x of [-2.9,0,2.98])shadow(x,.037,1.9,3.8,3.2);
    face(0,1.88,.19,2.41,.932,display);
    finish();
  }
  function lectureHall(x,z,width){
    const {b,plant,shadow,finish}=room(x,0,z,12);
    for(const s of [-1,1]){
      for(let i=0;i<12;i++)b(i%3?oak:0x885433,s*(width/2-.59-i*.154),2.81,.26,.107,5.51,.154);
      plant(s*(width/2-1.45),.07,1.02,1.89);
      shadow(s*(width/2-1.45),.082,1.02,2.89,2.12);
      for(let i=0;i<2;i++)shadow(s*width*.294,.079,5.2+i*3.05,width*.53,3.71);
    }
    finish();
  }
  // Small clusters of sunlit leaves break up the tree silhouettes. Each
  // canopy uses one draw call, even when it contains hundreds of leaves.
  function courtyard(){
    let seed=238;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    const geometry=own(new T.OctahedronGeometry(1));
    const material=own(new T.MeshStandardMaterial({roughness:.94}));
    const palette=[0x365b35,0x1c6044,0x62834b,0x599345,0x8cab50].map(c=>new T.Color(c));
    function canopy(x,y,z,w,h,d,count){
      const mesh=new T.InstancedMesh(geometry,material,count),dummy=new T.Object3D();
      for(let i=0;i<count;i++){
        const angle=rand()*Math.PI*2,u=rand()*2-1,r=Math.sqrt(1-u*u)*(.78+.28*rand());
        dummy.position.set(r*Math.cos(angle)*w,u*h,r*Math.sin(angle)*d);
        dummy.rotation.set(rand()*2,angle,rand()-.5);
        const k=.055+.081*rand();
        dummy.scale.set(k,k*.33,k*1.6);dummy.updateMatrix();
        mesh.setMatrixAt(i,dummy.matrix);
        mesh.setColorAt(i,palette[Math.min(4,Math.floor(rand()*3+u+1))]);
      }
      mesh.position.set(x,y,z);
      interior.add(mesh);rooms.push({g:mesh,radius:18});
    }
    for(const x of [-13.1,-5.7,-2.6,5.35]){
      canopy(x,2.95,-12.45,1.086,1.71,1.084,level===3?1200:740);
      canopy(x,.9,-11.85,.63,.31,.24,90);
    }
    for(const x of [.45,3.66])canopy(x,1.145,-3.46,.42,.54,.432,155);
    for(const x of [-8.6,-5.4,-2.2,5.4,9])canopy(x-.083,.47,-5.95,1.28,.412,.43,225);
  }
  if(level>=2)courtyard();
  workshop();
  racks(true);racks(false);cafe();
  residence(5.85+9.72);residence(5.85+14.45);
  offices(0);offices(Campus.height);
  for(const hall of Campus.halls)lectureHall(hall.x,-23.34,hall.half*2*span);
  shell.userData.focusRoom=eye=>{
    for(const {g,radius} of rooms){
      g.visible=(g.isInstancedMesh||Math.abs(eye.y-1.86-g.position.y)<2)&&Math.hypot(g.position.x-eye.x,g.position.z-eye.z)<radius;
    }
  };
}
