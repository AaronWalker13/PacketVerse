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

// Sky direction follows camera rotation only. Sample one small repeating
// noise texture at different scales, with no cloud meshes or render targets.
function campusSky(T){
  const data=new Uint8Array(128*128);
  let seed=73;
  for(let i=0;i<data.length;i++)data[i]=(seed=seed*16807%2147483647)%256;
  const noise=new T.DataTexture(data,128,128,T.RedFormat);
  noise.wrapS=noise.wrapT=T.RepeatWrapping;
  noise.magFilter=T.LinearFilter;noise.minFilter=T.LinearMipmapLinearFilter;
  noise.generateMipmaps=true;noise.needsUpdate=true;
  const uniforms={noiseMap:{value:noise},sunlight:{value:1},overcast:{value:0}};
  const material=new T.ShaderMaterial({
    uniforms,side:T.BackSide,depthWrite:false,
    vertexShader:`
      varying vec3 direction;
      void main(){
        direction=position;
        vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=clip.xyww;
      }`,
    fragmentShader:`
      varying vec3 direction;
      uniform sampler2D noiseMap;
      uniform float sunlight,overcast;
      void main(){
        vec3 ray=normalize(direction);
        float h=max(0.,ray.y);
        vec3 zenith=mix(vec3(.012,.024,.092),vec3(.042,.22,.53),sunlight);
        vec3 edge=mix(vec3(.84,.32,.17),vec3(.73,.89,1.),sunlight);
        vec3 sky=mix(edge,zenith,1.-exp(-4.3*h));
        sky=mix(sky,vec3(.28,.34,.42)*(.32+sunlight),overcast*.79);
        vec2 uv=ray.xz*vec2(.024,.044)/max(h,.045);
        float n=texture2D(noiseMap,uv).r*.52+texture2D(noiseMap,uv*2.1).r*.27
          +texture2D(noiseMap,uv*4.3).r*.14+texture2D(noiseMap,uv*8.7).r*.07;
        float cover=smoothstep(.46,.74,n+.15*overcast)*smoothstep(.025,.21,h);
        vec3 cloud=mix(vec3(.76,.36,.26),vec3(.98,.98,1.),sunlight);
        cloud=mix(cloud,vec3(.32,.38,.46)*(.3+sunlight),overcast);
        sky=mix(sky,cloud,cover*.72);
        float glow=max(0.,dot(ray,normalize(vec3(-.55,.14+.42*sunlight,.75))));
        sky+=vec3(1.,.68,.39)*(pow(glow,22.)*.55+pow(glow,430.)*2.)*(1.-overcast);
        gl_FragColor=vec4(mix(sky,vec3(.03,.06,.09),smoothstep(.0,.23,-ray.y)),1.);
        #include <colorspace_fragment>
      }`
  });
  const dome=new T.Mesh(new T.BoxGeometry(),material);
  dome.frustumCulled=false;dome.renderOrder=1000;
  return dome;
}

function campusWeather(T,scene,lighting,key,root){
  const sky=scene.children.find(n=>n.isHemisphereLight);
  const d=CampusLife.d;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const geometry=new T.BufferGeometry(),count=360;
  const coords=new T.BufferAttribute(new Float32Array(count*6),3);
  geometry.setAttribute('position',coords);
  const drops=new T.LineSegments(geometry,new T.LineBasicMaterial({color:0xa5ddff,opacity:.52,transparent:true,depthWrite:false}));
  drops.frustumCulled=false;drops.visible=false;scene.add(drops);
  const day=new T.Color(0xc8e1ff),night=new T.Color(0x84a6e2);
  let stamp=0,lastLight=-1,lastRain,dome;
  const wet=new T.MeshBasicMaterial({color:0x90d6ff,transparent:true,opacity:.18,depthWrite:false});
  const puddles=new T.InstancedMesh(new T.CircleGeometry(1,16).rotateX(-Math.PI/2),wet,42);
  for(let i=0;i<42;i++){
    const mat=new T.Matrix4().makeScale(.14+(i%6)*.065,1,.08+(i%4)*.038);
    mat.setPosition(-13+(i*7.77)%20,.071,-5.7-(i*12.15)%7.4);puddles.setMatrixAt(i,mat);
  }
  puddles.visible=false;scene.add(puddles);
  function clear(){
    if(dome)dome.visible=false;
    stamp=0;lastLight=-1;drops.visible=puddles.visible=false;
    root.style.removeProperty('background');Ambience.mute();
  }
  function update(eye,now){
    const {x,z}=eye;
    if(stamp)d.clock=(d.clock+Math.min(.35,(now-stamp)/1000))%600;
    stamp=now;
    const outside=District.index(x,z)===0||x>=-15&&x<8&&z< -5&&z> -14||x>0&&x<4.23&&z>=-5;
    const rain=CampusLife.weather()==='Rain';
    const sun=d.cycle?Math.max(0,Math.sin(Math.PI*(d.clock+110)/710)*1.35-.11):lighting.config.light==='Daylight'?1:0;
    const bright=Math.round(Math.min(1,sun)*(rain?.62:1)*60)/60;
    lighting.illuminate(eye,bright);
    if(!dome&&lighting.level()>=2){dome=campusSky(T);scene.add(dome)}
    if(dome)dome.visible=lighting.level()>=2;
    if(bright!==lastLight||rain!==lastRain){
      lastRain=rain;
      if(dome){
        dome.material.uniforms.sunlight.value=bright;
        dome.material.uniforms.overcast.value=rain?1:0;
      }
      sky.color.copy(night).lerp(day,bright);sky.intensity=1.42+bright*.64;
      sky.groundColor.setHex(0x796477).lerp(new T.Color(0xc3afa1),bright);
      key.color.setHex(0xffbb81).lerp(new T.Color(0xfff1d7),bright);
      key.intensity=(1.18+bright*1.54)*(rain?.62:1);
      const top=new T.Color(0x07132b).lerp(new T.Color(0x518bc5),bright);
      const horizon=new T.Color(0xc58b82).lerp(new T.Color(0xe0f3ff),bright);
      root.style.background='linear-gradient(#'+top.getHexString()+',#'+horizon.getHexString()+' 52%,#152537)';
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
