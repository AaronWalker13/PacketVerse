// A single packed texture per view. Red = oak, green = powder coat, blue = woven fabric.
// The UVs below follow the dimensions of each instance so a wall and a drawer
// have the same grain density without extra materials or draw calls.
function roomFinish(T,material,lighting){
  const n=512,pixels=new Uint8Array(n*n*4);
  let seed=492;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const rings=Array.from({length:n},()=>random());
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=(x+y*n)*4,u=x*Math.PI*2/n,v=y*Math.PI*2/n;
    const w=y+3*Math.sin(u+v*2)+1.7*Math.sin(2*u-v*3)+.65*Math.cos(5*u+7*v);
    const dust=random()-.5;
    pixels[i]=128+74*(rings[Math.floor(w+n)%n]-.5)+21*Math.sin(w*Math.PI/16)+10*Math.cos(w*Math.PI/4)+dust*32;
    pixels[i+1]=128+dust*158+16*Math.cos(4*u+Math.sin(v*6))*Math.sin(v*5);
    pixels[i+2]=128+72*dust+((x+y)%4<2?34:-34);
    pixels[i+3]=255;
  }
  const texture=new T.DataTexture(pixels,n,n);
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipMapLinearFilter;
  texture.generateMipmaps=true;texture.needsUpdate=true;texture.anisotropy=4;
  const strength={value:0};
  material.onBeforeCompile=program=>{
    program.uniforms.finishMap={value:texture};
    program.uniforms.finishStrength=strength;
    const vary='varying vec2 grainUV; varying vec3 panelPoint; varying vec3 panelNormal;\n';
    program.vertexShader=vary+program.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 dims=vec3(1.);
      #ifdef USE_INSTANCING
        dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      #endif
      panelPoint=position; panelNormal=abs(normal);
      vec3 p=position*dims;
      grainUV=panelNormal.y>.65?p.xz:(panelNormal.x>.65?p.zy:p.xy);
    `);
    program.fragmentShader=vary+'uniform sampler2D finishMap; uniform float finishStrength;\n'+program.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 finishResponse=vec2(roughness,metalness);
      if(finishStrength>0.){
        vec3 base=diffuseColor.rgb;
        bool timber=base.r>base.g*1.52 && base.g>base.b*1.25 && base.r>.12 && base.b>.012;
        bool textile=base.b>base.r*3. && base.g>base.b*.5 && base.b<.23;
        float brushed=smoothstep(.10,.35,base.g)*(1.-smoothstep(.55,.85,base.g));
        vec3 grain=texture2D(finishMap,grainUV*(timber?vec2(.43,1.12):vec2(1.25))).rgb-.5;
        float tone=timber?grain.r*1.44:(textile?grain.b*.78:grain.g*.28);
        finishResponse=timber?vec2(.48-grain.r*.28,.015):
          (textile?vec2(.91+grain.b*.12,.01):vec2(.56-brushed*.19+grain.g*.24,.18+brushed*.33));
        float baseShade=smoothstep(-.51,-.2,panelPoint.y);
        float ao=mix(.74+baseShade*.26,1.,panelNormal.y);
        vec3 edges=abs(panelPoint)*(1.-panelNormal);
        float bevel=smoothstep(.482,.5,max(max(edges.x,edges.y),edges.z));
        diffuseColor.rgb*=mix(1.,(1.+tone)*ao+bevel*.12,finishStrength);
      }
    `).replace('#include <metalnessmap_fragment>',`
      #include <metalnessmap_fragment>
      roughnessFactor=mix(roughnessFactor,finishResponse.x,finishStrength);
      metalnessFactor=mix(metalnessFactor,finishResponse.y,finishStrength);
    `);
  };
  return ()=>{strength.value=[0,.62,1,1][lighting.level()]};
}
