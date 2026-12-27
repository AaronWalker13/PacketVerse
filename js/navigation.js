// Search backward from the destination. Each ramp belongs to its lower
// floor and connects to the next layer only at its upper landing.
function campusRoutes(plan,p,destination){
  const cols=213,rows=181,size=cols*rows,layers=plan.floors.map((_,i)=>i*size);
  const heights=new Float64Array(size*layers.length).fill(-1),next=new Int32Array(heights.length).fill(-1);
  const todo=new Int32Array(heights.length);
  const xOf=i=>(i%cols)/4-33,zOf=i=>Math.floor(i%size/cols)/4-24;
  const cells=(x,z)=>Math.round((z+24)*4)*cols+Math.round((x+33)*4);
  const obstacles=p.nodes.map(n=>({x:n.x,z:n.z,h:plan.level(n),w:(n.type==='Computer'?1.66:1.24)/1.6,d:(n.type==='Computer'?1.34:1.03)/1.6}));
  for(let i=0;i<heights.length;i++){
    const x=xOf(i),z=zOf(i);
    if(i>=size&&(x< -12||x>0||z< -2.7||z>plan.stairs.outer))continue;
    const layer=Math.floor(i/size),h=plan.walkHeight(x,z,layer*plan.height);
    if(h===null||layer!==Math.floor(h/plan.height+1e-8))continue;
    if(z<=plan.stairs.front&&obstacles.some(o=>o.h===h&&Math.abs(x-o.x)<o.w&&Math.abs(z-o.z)<o.d))continue;
    heights[i]=h;
  }
  function closest(x,y,z,linked){
    let best=-1,dist=3;
    const center=cells(x,z);
    for(let dz=-4;dz<=4;dz++)for(let dx=-4;dx<=4;dx++)for(const layer of layers){
      const id=center+dx+dz*cols+layer;
      if(!(heights[id]>=0)||linked&&next[id]<0)continue;
      const d=(xOf(id)-x)**2+(zOf(id)-z)**2+(heights[id]-y)**2;
      if(d<dist){dist=d;best=id}
    }
    return best;
  }
  const start=closest(...destination,false);
  let count=0;
  if(start!==-1){next[start]=start;todo[count++]=start}
  for(let j=0;j<count;j++){
    const i=todo[j];
    for(const dir of [-1,1,-cols,cols]){
      const adjacent=i+dir;
      for(let k=adjacent-size;k<=adjacent+size;k+=size){
        if(next[k]!==-1||heights[k]<0||Math.abs(heights[k]-heights[i])>.23)continue;
        todo[count++]=k;next[k]=i;
      }
    }
  }
  return (x,y,z)=>{
    const points=[];
    for(let i=closest(x,y,z,true);i!==-1;i=next[i]){
      points.push([xOf(i),heights[i],zOf(i)]);
      if(next[i]===i)break;
    }
    return points;
  };
}
if(typeof module!=='undefined')module.exports=campusRoutes;

if(typeof window!=='undefined')window.RouteGuide=(()=>{
  let id,label,project,route,path=[],last,here,stops,enabled=true,job,destination;
  function set(target,name){
    job=target?[target,name]:null;select(target,name);
  }
  function select(target,name){
    id=target;label=name;route=null;last=null;path=[];enabled=true;destination=null;
  }
  function canvasMap(canvas,mini=false){
    if(!here)return;
    const ctx=canvas.getContext('2d'),width=canvas.width,height=canvas.height;
    const [px,py,pz,angle]=here;
    const floor=Math.round(py/Campus.height);
    ctx.save();
    ctx.fillStyle='#0a1a28';ctx.fillRect(0,0,width,height);
    const zoom=mini?width/19:width/65;
    ctx.translate(width/2,height/2);ctx.scale(zoom,zoom);
    ctx.translate(mini?-px:6.9,mini?-pz:1.9);
    const compact=mini||canvas.clientWidth<470;
    ctx.fillStyle='#294459';
    for(let x=-31;x<=20;x+=2)for(let z=-24;z<=12;z+=2)ctx.fillRect(x,z,.095,.095);
    ctx.fillStyle='#39777b';
    ctx.fillRect(-11,-15,2,2);ctx.fillRect(1,-15,2,2);
    ctx.fillRect(-16,-11,3,2);ctx.fillRect(-1,2.5,6,1.35);
    const room=(x,z,w,h,name,color='#24435a')=>{
      ctx.fillStyle=color;ctx.strokeStyle='#558198';ctx.lineWidth=.075;
      ctx.beginPath();ctx.roundRect(x,z,w,h,.44);ctx.fill();ctx.stroke();
      ctx.fillStyle='#e5f5ff';ctx.font='600 '+(mini?1.24:compact?1.85:1.48)+'px system-ui';ctx.textAlign='center';
      ctx.fillText(name,x+w/2,z+h/2+.45,w-.62);
    };
    room(-14,-13.7,22,8.5,'Campus square','#1c3545');
    room(1,-5.2,2,9.3,'','#1d4b4f');
    room(-14.6,-23.5,9,9.5,compact?'Ops':'Operations');
    room(-4,-23.5,12,9.5,'Academy');
    room(-21.4,-13.3,6.5,6.1,'Café','#78513b');
    room(-14.4,-9.4,1.9,12,'','#1d4b4f');
    room(-27,-1.4,14.3,7.1,'West Quad','#1c3545');
    room(-26.5,-6.4,5.8,5,'Library');room(-20.6,-6.4,5.8,5,compact?'Lab':'Workshop');
    room(-32.1,-1.3,5.1,6.8,'HQ');
    room(-24,5.8,5.5,5,'Store');room(-18,5.8,5.5,5,'Lounge');
    room(-16.5,10.8,4,9.6,'Games');room(-23,10.8,6.5,4.8,'203');room(-23,15.6,6.5,4.8,'204');
    room(-11.9,-4.4,11.9,8.8,['IT · 1F','Design · 2F','Marketing · 3F','Services · 4F'][floor],['#175653','#694828','#813d5a','#285487'][floor]);
    room(-11.8,4.4,10.2,4.55,'Stairs','#594c33');
    room(4.3,-4.4,7.8,8.8,compact?'Data':'Data center');
    room(12.2,-11.7,6,16,compact?'Hub':'Fiber hub');
    if(path.length){
      ctx.strokeStyle='#ffe082';ctx.lineWidth=.24;ctx.lineJoin='round';
      // Dim later flights so the path on the current landing stays legible.
      for(const near of [false,true]){
        ctx.beginPath();ctx.globalAlpha=near?1:.28;
        let prevX=px,prevZ=pz;
        for(const [x,y,z] of path){
          if((Math.abs(y-py)<Campus.height*.65)===near){
            ctx.moveTo(prevX,prevZ);ctx.lineTo(x,z);
          }
          prevX=x;prevZ=z;
        }
        ctx.stroke();
      }
      ctx.globalAlpha=1;
      const [x,,z]=path.at(-1);
      ctx.fillStyle='#ffe082';ctx.beginPath();ctx.arc(x,z,.47,0,7);ctx.fill();
    }
    ctx.translate(px,pz);ctx.rotate(-angle);
    if(compact)ctx.scale(1.3,1.3);
    ctx.fillStyle='#63ffda38';ctx.beginPath();ctx.arc(0,0,1.17,0,7);ctx.fill();
    ctx.beginPath();ctx.moveTo(0,-.82);ctx.lineTo(.56,.58);ctx.lineTo(0,.34);ctx.lineTo(-.56,.58);ctx.closePath();
    ctx.fillStyle='#63ffda';ctx.strokeStyle='#001921';ctx.lineWidth=.12;ctx.fill();ctx.stroke();ctx.restore();
  }
  function create(T,scene){
    const trail=new T.InstancedMesh(new T.ConeGeometry(.114,.26,4),new T.MeshBasicMaterial({color:0xffd168}),90);
    trail.frustumCulled=false;trail.visible=false;scene.add(trail);
    const card=$('routeCard'),hint=$('routeText');
    function hide(){
      trail.visible=false;card.hidden=true;last=null;here=null;
    }
    function update(p,walk){
      if(p.environment!=='Campus')return hide();
      const {x,y,z}=walk.camera.position,a=walk.camera.rotation.y;
      here=[x,y-1.86,z,a];stops=walk.stops;
      if(project!==p){project=p;route=null;last=null}
      if(!id||!enabled){trail.visible=false;card.hidden=true;return}
      let spot=typeof id==='number'?stops[stops.length-p.nodes.length+p.nodes.findIndex(n=>n.id===id)]:stops.find(s=>s[0]===id);
      if(!spot){hide();return}
      if(spot[0]==='Elevator')spot=[spot[0],spot[1],Math.round(here[1]/Campus.height)*Campus.height,spot[3]];
      if(last&&spot[2]!==last[4])route=null;
      destination=spot[0];
      if(!route)route=campusRoutes(Campus,p,spot.slice(1,4));
      if(last&&Math.abs(last[0]-x)+Math.abs(last[1]-z)+Math.abs(last[2]-a)+Math.abs(last[3]-y)<.055)return;
      last=[x,z,a,y,spot[2]];path=route(x,y-1.86,z);
      let count=0;
      for(let i=1;i<path.length-1&&count<90;i+=2){
        const [xx,h,zz]=path[i],[nx,,nz]=path[i+1];
        const m=new T.Matrix4().makeRotationZ(-Math.PI/2);
        m.premultiply(new T.Matrix4().makeRotationY(Math.atan2(zz-nz,nx-xx)));
        m.setPosition(xx,h+(zz>4?.28:.17),zz);
        trail.setMatrixAt(count++,m);
      }
      trail.count=count;trail.instanceMatrix.needsUpdate=true;trail.visible=!!count;card.hidden=false;
      const floor=(1+Math.round(spot[2]/Campus.height))+'F';
      let stage='Use quick travel';
      if(path.length){
        const [tx,,tz]=path[Math.min(path.length-1,4)];
        const turn=Math.atan2(tx-x,z-tz)+a;
        const angle=Math.atan2(Math.sin(turn),Math.cos(turn));
        stage=path.length<4?'Arrived':Math.abs(angle)>2.42?'Turn around':
          angle>.55?'Turn right':angle<-.55?'Turn left':'Straight ahead';
        if(Math.abs(spot[2]-here[1])>1)stage+=' · Stairs '+(spot[2]>here[1]?'↑':'↓')+
          (spot[0].endsWith(floor)?'':' '+floor);
      }
      hint.textContent=stage+' · '+(label||spot[0]);
      canvasMap($('routeCanvas'),true);
    }
    return {update,hide};
  }
  return {create,set,select,canvasMap,get active(){return !!here},get stops(){return stops||[]},get job(){return job},get destination(){return destination},get label(){return label||id},get enabled(){return enabled},toggle(){enabled=!enabled;last=null}};
})();
