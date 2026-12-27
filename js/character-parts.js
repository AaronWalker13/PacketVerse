// Shared close-up features. The same bones drive portraits and campus views.
function makeCharacterParts(T,batch){
  const v=(...p)=>new T.Vector3(...p);
  function joint(parent,name,x,y,z){
    const bone=new T.Bone();bone.name=name;bone.position.set(x,y,z);
    parent.add(bone);return bone;
  }
  // Sweep elliptical cross-sections with a smooth contour through the jaw,
  // cranium, cloth folds and wrists. Optional sculpting changes the same skin.
  function surface(parent,profiles,tint,sculpt,segments=32){
    const positions=[],colors=[],indices=[];
    const shape=new T.CatmullRomCurve3(profiles.map(([y,w])=>v(w,y,0)));
    const depth=new T.CatmullRomCurve3(profiles.map(([y,,d,z=0])=>v(d,y,z)));
    const base=new T.Color(tint),rows=(profiles.length-1)*4;
    for(let i=0;i<=rows;i++){
      const {x:w,y}=shape.getPoint(i/rows),{x:d,z}=depth.getPoint(i/rows);
      for(let j=0;j<segments;j++){
        const a=j*2*Math.PI/segments,c=Math.cos(a);
        const p=v(w*Math.sin(a),y,z+d*c),color=base.clone();
        if(sculpt)sculpt(p,color,c);
        positions.push(p.x,p.y,p.z);colors.push(color.r,color.g,color.b);
        if(i){
          const k=i*segments+j,n=i*segments+(j+1)%segments;
          indices.push(k-segments,n-segments,k,k,n-segments,n);
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setIndex(indices);geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.84}));
    parent.add(mesh);return mesh;
  }
  function makeFace(head,id,skin,hair){
    const ink=0x141925,mint=0x46cdbd;
    const gauss=(a,w)=>Math.exp(-a*a/(w*w));
    const blush=new T.Color(0xbf6d56),beard=new T.Color(0x654942);
    surface(head,[[-.18,.004,.005,.075],[-.167,.057,.074,.063],[-.135,.093,.102,.04],
      [-.09,.124,.126,.019],[-.037,.135,.151,.003],[.02,.136,.155,0],[.087,.137,.149,-.009],
      [.145,.114,.128,-.015],[.183,.068,.078,-.018],[.195,.001,.001,-.018]],skin,(p,color,c)=>{
      if(c<=0)return;
      const x=Math.abs(p.x),y=p.y;
      const feature=(u,h,w,d)=>gauss(x-u,w)*gauss(y-h,d);
      const socket=feature(.055,.009,.037,.021),cheek=feature(.075,-.04,.038,.042);
      p.z+=.016*cheek-.015*socket+.009*feature(.05,.038,.046,.016)
        +.025*feature(0,-.019,.018,.055)+.035*feature(0,-.045,.021,.019)
        +.018*feature(.019,-.053,.012,.011)+.013*feature(0,-.088,.05,.029)
        +.014*feature(0,-.143,.044,.024);
      const stubble=T.MathUtils.smoothstep(-y,.065+.024*gauss(x,.043),.146);
      color.lerp(blush,.33*cheek+.23*feature(0,-.05,.024,.02))
        .lerp(beard,(id===32?1:.12)*stubble*(.38+.13*Math.sin(820*x+1276*y)))
        .multiplyScalar(1-.30*socket-.19*feature(0,-.062,.03,.007));
    },id===32?104:72);
    const face=batch(),{soft,limb}=face;
    const eyes=joint(head,'Eyelids',0,.005,.135),gaze=joint(eyes,'Gaze',0,0,0);
    const whites=batch(),irises=batch(),brows=joint(head,'Brows',0,.039,0),brow=batch();
    for(const s of [-1,1]){
      soft(skin,s*.133,-.019,-.013,.024,.052,.027);
      soft(0x884937,s*.015,-.057,.181,.006,.003,.004);
      whites.soft(0xf2e7db,s*.054,0,.001,.028,.011,.011);
      irises.soft(0x40534a,s*.054,0,.011,.01,.01,.004);
      irises.soft(0x171621,s*.054,0,.014,.0056,.006,.002);
      irises.soft(0xffffff,s*.054-.003,.003,.016,.002,.002,.001);
      for(let i=0;i<12;i++){
        const arch=t=>[s*(.022+t*.067),.008*Math.sin(t*3.5),.161-.032*t];
        brow.limb(id===22?0x69636a:hair,arch(i/12),arch((i+1)/12),.006-i*.00029);
      }
    }
    eyes.add(whites.finish());gaze.add(irises.finish());brows.add(brow.finish());
    const mouth=joint(head,'Lower lip',0,-.095,.161),lip=batch();
    lip.soft(0x53292a,0,0,0,.039,.004,.004);
    lip.soft(0xbc7364,0,-.004,0,.031,.003,.004);
    mouth.add(lip.finish());
    for(const s of [-1,1]){
      limb(0x9a554b,[0,-.091,.162],[s*.039,-.089,.15],.004);
      limb(0x653c36,[s*.031,-.094,.152],[s*.049,-.083,.139],.002);
    }
    const prof=id===22,style=id%5,glasses=prof||style===1;
    const hat=id===24||id===25||id===26;
    soft(hair,0,.065,-.055,.15,.146,.148);
    for(const s of [-1,1])soft(hair,s*.123,.068,-.011,.024,.09,.102);
    if(hat){
      const wool=id===26,color=wool?0xb94c24:id===24?0xffae1e:0x10544c;
      soft(color,0,.146,-.012,.177,.132,.19);
      soft(wool?0xe27b33:id===24?0xffc036:0x237765,0,.113,wool?0:.05,.184,wool?.042:.019,wool?.192:.222);
      face.box(0xfaf3dc,0,.158,.178,.076,.036,.008);
      if(wool){
        for(const s of [-1,1]){
          soft(hair,s*.025,-.073,.155,.026,.009,.009);
          soft(hair,s*.089,-.105,.076,.026,.053,.038);
        }
        soft(hair,0,-.159,.097,.086,.046,.055);
      }
    }else if(id===32){
      for(let i=0;i<29;i++){
        const t=i/28,x=(t-.5)*.25;
        const y=.126+.039*Math.sin(t*3.1)+.008*Math.cos(i*4);
        const z=.079-.051*Math.pow(t*2-1,2);
        const color=[0x13131a,0x1c1b23,0x22212a][i%3];
        soft(color,x,y,z,.029,.051,.067);
        limb(color,[x-.018,y+.029,z+.029],[x+.031,y-.026,z+.05],.018);
      }
    }else if(style===2&&!prof){
      for(let i=0;i<15;i++){
        const a=i*2*Math.PI/15;
        soft(hair,.12*Math.cos(a),.142+.014*(i%3),-.019+.128*Math.sin(a),.057,.065,.06);
      }
      soft(hair,0,.178,-.018,.126,.073,.136);
    }else{
      if(style===0)soft(hair,0,.186,-.17,.089,.086,.094);
      if(style===3)soft(hair,0,-.057,-.146,.164,.225,.091);
      for(let i=0;i<14;i++){
        const x=i/13-.5,side=style===4?-1:1;
        soft(hair,x*.237,.159+.024*Math.cos(x*5)-.044*x*side,.076-.19*x*x,.04,.054,.072);
      }
    }
    if(!hat&&(style===3||id===30||id===6)){
      for(const s of [-1,1]){
        soft(hair,s*.135,-.027,-.061,.045,.163,.077);
        soft(hair,s*.15,-.146,-.041,.035,.093,.061);
      }
    }
    if(glasses){
      for(const s of [-1,1]){
        const rim=t=>[s*(.059+.049*Math.cos(t)),.005+.036*Math.sin(t),.167-.01*Math.cos(t)];
        for(let j=0;j<20;j++)limb(ink,rim(j*Math.PI/10),rim((j+1)*Math.PI/10),.004);
        limb(ink,[s*.106,.012,.156],[s*.142,.017,-.018],.004);
      }
      limb(ink,[-.013,.014,.177],[.013,.014,.177],.004);
    }else if(id%2===0&&!hat){
      for(const s of [-1,1]){
        soft(ink,s*.157,.001,0,.041,.089,.069);
        soft(0x323946,s*.187,.001,0,.028,.079,.061);
        soft(mint,s*.204,.001,0,.014,.059,.046);
        soft(ink,s*.21,.001,0,.014,.052,.039);
        for(let j=-1;j<=1;j++)limb(0x809499,[s*.224,j*.011-.006,.011],[s*.224,j*.011+.006,-.011],.002);
      }
      const band=t=>[.179*Math.cos(t),.242*Math.sin(t),-.016];
      for(let i=0;i<28;i++)limb(ink,band(i*Math.PI/28),band((i+1)*Math.PI/28),.018);
      limb(ink,[.19,-.041,.024],[.15,-.095,.135],.006);
      limb(ink,[.15,-.095,.135],[.072,-.108,.19],.005);
      soft(0x242733,.068,-.108,.19,.026,.014,.014);
    }
    head.add(face.finish());
    if(id!==32)head.scale.set([.96,1.025,1.04,.98,1][id%5],.97+.025*(id%4),1);
    return function expression(seconds,look,speaking=false){
      const sin=Math.sin,time=seconds+(id===32?0:id*.731);
      head.rotation.set(.022+.026*sin(time*1.76)+(speaking?.03*sin(time*5):0),look+.035*sin(time*.94),.027*sin(time*1.2));
      const blink=Math.min(time%4.1,(time+1.6)%6.7);
      eyes.scale.y=1-.965*Math.max(0,1-Math.abs(blink-.23)/.11);
      gaze.position.x=.004*Math.sin(time*1.6)+.005*look;
      brows.position.y=.039+(speaking?.005*sin(time*4):0);
      mouth.position.y=-.095-(speaking?.002*(1+sin(time*17)):0);
      mouth.scale.y=speaking?1.5+.5*sin(time*17):1;
    };
  }
  return {makeFace,surface,joint};
}
