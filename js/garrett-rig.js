// Garrett's seated rig. Local +Z faces the desk, with the seat at y=.62.
// A single model is shared between the world and the conversation camera.
function makeGarrett(T,batch,{makeFace,surface,joint}){
  const root=new T.Group(),v=(...p)=>new T.Vector3(...p);
  const skin=0xe8b08c,navy=0x282639,purple=0x52417b,ink=0x141925,mint=0x46cdbd;
  const torso=joint(root,'Spine',0,.71,0);
  const head=joint(torso,'Head',0,.84,.04);
  const expression=makeFace(head,32,skin,0x16151b);
  const clothes=batch(),legs=batch(),arms=[];
  surface(torso,[[-.045,.211,.151],[.024,.245,.179],[.074,.24,.18],[.091,.257,.196],[.18,.24,.19],
    [.31,.245,.18],[.47,.271,.19],[.534,.27,.153],[.585,.159,.136],[.61,.086,.086]],purple);
  clothes.limb(skin,[0,.54,0],[0,.78,.04],.093);
  clothes.soft(navy,0,.536,-.113,.253,.132,.126);
  clothes.soft(0x393056,0,.578,-.101,.23,.105,.132);
  clothes.limb(navy,[0,.038,.18],[0,.532,.154],.011);
  for(const s of [-1,1]){
    clothes.limb(navy,[s*.14,.565,.07],[s*.026,.506,.166],.04);
    clothes.soft(navy,s*.034,.51,.166,.049,.042,.04);
    clothes.soft(ink,s*.074,.53,.19,.013,.013,.01);
    clothes.limb(0xbeb5c9,[s*.074,.53,.199],[s*.063,.296,.191],.006);
    clothes.limb(ink,[s*.063,.296,.191],[s*.063,.263,.19],.008);
    clothes.limb(0x393354,[s*.2,.12,.118],[s*.115,.22,.17],.013);
    const knee=[s*.196,.535,.55],ankle=[s*.228,.148,1.056];
    legs.limb(navy,[s*.13,.731,0],knee,.143);
    legs.soft(navy,...knee,.134,.136,.146);
    legs.limb(navy,knee,ankle,.11);
    legs.limb(0x46465a,[s*.315,.514,.57],[s*.321,.17,1.05],.008);
    legs.soft(ink,s*.23,.117,1.132,.119,.105,.236);
    legs.soft(0xe1ded2,s*.23,.043,1.135,.126,.041,.247);
    for(let j=0;j<4;j++)legs.limb(0xb6bdc2,[s*.23-.072,.212-j*.009,1.105+j*.035],[s*.23+.072,.21-j*.009,1.12+j*.035],.009);

    // Shoulder, elbow and palm stay connected while the fingers touch the keys.
    const shoulder=joint(torso,'Shoulder '+s,s*.261,.49,0);
    const elbow=joint(shoulder,'Elbow '+s,0,.388,0);
    const wrist=joint(elbow,'Wrist '+s,0,.424,0);
    surface(shoulder,[[-.104,.003,.003],[-.071,.08,.08],[0,.116,.116],[.19,.106,.106],[.32,.092,.092],[.39,.104,.104],[.46,.008,.008]],purple);
    surface(elbow,[[-.083,.008,.008],[0,.1,.1],[.092,.104,.104],[.26,.088,.088],[.303,.097,.097],[.327,.078,.078],[.41,.068,.068]],purple);
    surface(elbow,[[.344,.077,.077],[.393,.075,.075],[.407,.075,.075]],navy);
    const hand=batch();
    hand.soft(skin,0,0,.04,.077,.037,.103);
    hand.soft(skin,-s*.064,-.014,.071,.033,.026,.066);
    const fingers=joint(wrist,'Fingers '+s,0,0,.106),digits=batch();
    for(let j=0;j<4;j++){
      const x=(j-1.5)*.034;
      digits.soft(skin,x,-.006,.026,.017,.019,.068-j*.004);
      digits.soft(skin,x,-.019,.078-j*.005,.015,.024,.023);
    }
    wrist.add(hand.finish());fingers.add(digits.finish());
    arms.push({s,shoulder,elbow,wrist,fingers});
  }
  for(const s of [-1,1])clothes.limb(mint,[.115,.407+s*.018,.173],[.141,.389+s*.018,.165],.006);
  root.add(legs.finish());torso.add(clothes.finish());
  const up=v(0,1,0),delta=v(0,0,0),bend=v(0,0,0),inverse=new T.Quaternion();
  function animate(time,look=0,speaking=false){
    const sin=Math.sin,typing=T.MathUtils.smoothstep(sin(time*.9),-.6,.1);
    const breath=.004*sin(time*2.1);
    torso.rotation.x=-.057+.136*typing+breath;
    torso.position.y=.71+breath;
    expression(time,look,speaking);
    // Solve the two-link arm in torso space. The pole points down and out.
    inverse.copy(torso.quaternion).invert();
    for(const {s,shoulder,elbow,wrist,fingers} of arms){
      delta.set(s*.205,1.106+.006*sin(time*11+s),.745+.026*sin(time*2+s))
        .sub(torso.position).applyQuaternion(inverse).sub(shoulder.position);
      const reach=Math.min(.811,delta.length()),along=(reach*reach+.388**2-.424**2)/(2*reach);
      delta.normalize();bend.set(s*.4,-1,0);
      bend.addScaledVector(delta,-bend.dot(delta)).normalize().multiplyScalar(Math.sqrt(.388**2-along**2)).addScaledVector(delta,along);
      shoulder.quaternion.setFromUnitVectors(up,bend.normalize());
      delta.multiplyScalar(reach).addScaledVector(bend,-.388).normalize();
      elbow.quaternion.copy(shoulder.quaternion).invert().multiply(wrist.quaternion.setFromUnitVectors(up,delta));
      wrist.quaternion.setFromUnitVectors(up,delta).invert().multiply(inverse);
      fingers.rotation.x=typing*(.085+.1*sin(17*time+s*1.7));
    }
  }
  root.userData={pivot:head,animate};
  animate(0);
  return root;
}
