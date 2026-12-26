// Weather and people use campus time. Network traces use their own clock.
const Ambience=(()=>{
  let audio,mix,filter,hum,enabled=false;
  function toggle(){
    if(!audio){
      const Context=window.AudioContext||window.webkitAudioContext;
      if(!Context)return;
      audio=new Context();
      const noise=audio.createBuffer(1,3*audio.sampleRate,audio.sampleRate);
      const samples=noise.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
      const src=audio.createBufferSource();src.buffer=noise;src.loop=true;
      mix=audio.createGain();mix.gain.value=0;filter=audio.createBiquadFilter();filter.type='lowpass';
      src.connect(filter).connect(mix).connect(audio.destination);src.start();
      const fan=audio.createOscillator();fan.frequency.value=82;
      hum=audio.createGain();hum.gain.value=0;fan.connect(hum).connect(audio.destination);fan.start();
    }
    enabled=!enabled;
    if(enabled)audio.resume();else mute();
  }
  function mute(){
    if(!audio)return;
    mix.gain.setTargetAtTime(0,audio.currentTime,.08);hum.gain.setTargetAtTime(0,audio.currentTime,.08);
  }
  let prior=0;
  function play(dc,rain,outside){
    if(!enabled||performance.now()-prior<250)return;
    prior=performance.now();
    filter.frequency.setTargetAtTime(dc?510:rain?4200:outside?920:270,audio.currentTime,.32);
    mix.gain.setTargetAtTime(dc?.09:rain?.066:outside?.033:.022,audio.currentTime,.4);
    hum.gain.setTargetAtTime(dc?.018:0,audio.currentTime,.34);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)mute()});
  return {toggle,mute,play,get enabled(){return enabled}};
})();

function campusWeather(T,scene,lighting,key,root){
  const sky=scene.children.find(n=>n.isHemisphereLight);
  const d=CampusLife.d;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const geometry=new T.BufferGeometry(),count=360;
  const coords=new T.BufferAttribute(new Float32Array(count*6),3);
  geometry.setAttribute('position',coords);
  const drops=new T.LineSegments(geometry,new T.LineBasicMaterial({color:0xa5ddff,opacity:.52,transparent:true,depthWrite:false}));
  drops.frustumCulled=false;drops.visible=false;scene.add(drops);
  const day=new T.Color(0xfff4db),night=new T.Color(0x739bdb);
  let stamp=0,lastLight=-1;
  const wet=new T.MeshBasicMaterial({color:0x90d6ff,transparent:true,opacity:.18,depthWrite:false});
  const puddles=new T.InstancedMesh(new T.CircleGeometry(1,16).rotateX(-Math.PI/2),wet,42);
  for(let i=0;i<42;i++){
    const mat=new T.Matrix4().makeScale(.14+(i%6)*.065,1,.08+(i%4)*.038);
    mat.setPosition(-13+(i*7.77)%20,.071,-5.7-(i*12.15)%7.4);puddles.setMatrixAt(i,mat);
  }
  puddles.visible=false;scene.add(puddles);
  function clear(){
    stamp=0;lastLight=-1;drops.visible=puddles.visible=false;
    root.style.removeProperty('background');Ambience.mute();
  }
  function update({x,z},now){
    if(stamp)d.clock=(d.clock+Math.min(.35,(now-stamp)/1000))%600;
    stamp=now;
    const outside=District.index(x,z)===0||x>=-15&&x<8&&z< -5&&z> -14||x>0&&x<4.23&&z>=-5;
    const rain=CampusLife.weather()==='Rain';
    const sun=d.cycle?Math.max(0,Math.sin(Math.PI*(d.clock+110)/710)*1.35-.11):lighting.config.light==='Daylight'?1:0;
    const bright=Math.round(Math.min(1,sun)*(rain?.62:1)*60)/60;
    if(bright!==lastLight){
      sky.color.copy(night).lerp(day,bright);sky.intensity=1.53+bright*.62;
      key.color.setHex(0xffdca8).lerp(day,bright);key.intensity=1.56+bright*1.22;
      const top=new T.Color(0x07132b).lerp(new T.Color(0x518bc5),bright);
      const horizon=new T.Color(0x344568).lerp(new T.Color(0xe0f3ff),bright);
      root.style.background='linear-gradient(#'+top.getHexString()+',#'+horizon.getHexString()+' 48%,#152537)';
      lastLight=bright;
    }
    Ambience.play(x>4&&z> -12&&x<18,rain&&outside,outside);
    puddles.visible=rain&&lighting.level()>0;
    drops.visible=rain&&outside&&!reduced.matches&&lighting.level()>0;
    if(!drops.visible)return;
    const n=lighting.level()===1?120:count;
    geometry.setDrawRange(0,n*2);
    for(let i=0;i<n;i++){
      const y=6-(i*.721+d.clock*7)%6;
      const xx=x+(i*2.708)%12-6+y*.073,zz=z+(i*7.234)%12-6;
      coords.setXYZ(i*2,xx,y,zz);coords.setXYZ(i*2+1,xx+.017,y+.22,zz);
    }
    coords.needsUpdate=true;
  }
  window.addEventListener('pagehide',CampusLife.save);
  return {clear,update,reduced,refresh(){lastLight=-1}};
}
