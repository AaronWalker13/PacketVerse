// Deterministic, multi-stream simulation. Times are integer milliseconds.
const Engine = (() => {
  const types = ['Router','Switch','Computer','Server'];
  const rates = [100,125,200,250,500,1000];
  // Each leg represents one fixed-size message. A new path is chosen for each leg.
  // Direction is relative to the originating endpoint.
  const protocols={
    Burst:[['Packet',false]],
    UDP:[['Datagram',false]],
    ICMP:[['Echo request',false],['Echo reply',true]],
    TCP:[['SYN',false],['SYN-ACK',true],['ACK',false],['Data',false],['Data ACK',true]]
  };
  function validIP(ip){
    if(typeof ip!=='string')return false;
    const octets=ip.split('.');
    return octets.length===4&&octets.every(s=>/^(0|[1-9]\d{0,2})$/.test(s)&&+s<=255)
      &&+octets[0]>0&&+octets[0]<224&&+octets[0]!==127;
  }
  function nextIP(nodes){
    const used=new Set(nodes.map(n=>n.ip));
    for(let i=1;i<255;i++)if(!used.has('192.168.1.'+i))return '192.168.1.'+i;
  }
  function upgrade(p){
    if(p.version===1){
      for(const n of p.nodes)n.ip=nextIP(p.nodes);
      Object.assign(p,{protocol:'Burst',port:8080,version:2});
    }
    if(p.version===2){
      Object.assign(p,{version:3,environment:'Grid',streams:[]});
      for(const l of p.links)l.medium='Ethernet';
    }
    return p;
  }
  const key = (a,b) => [Math.min(a,b),Math.max(a,b)].join('-');
  const cable = (a,b,ms=2,rate=500) => ({a,b,ms,rate,limit:4,fail:null,medium:'Ethernet'});
  const streams=p=>[p,...p.streams];
  const total=p=>streams(p).reduce((sum,s)=>sum+s.count,0);
  function streamFor(p,id){
    for(const s of streams(p)){
      if(id<=s.count)return s;
      id-=s.count;
    }
  }

  function example(id) {
    if(id==='campus'||id==='officeBlock'){
      const p=example('blank');
      p.name='Campus network';p.environment='Campus';
      p.nodes=[
        ['Computer',-8.4,1.1,'Studio PC',2],
        ['Switch',-2.1,1.25,'Floor switch',2],
        ['Router',-2.1,2.3,'IT router',1],
        ['Switch',6.25,2.25,'Core switch',1],
        ['Server',10.2,1.35,'Web server',1],
        ['Computer',-8.35,2.5,'IT desk',1]
      ].map(([type,x,z,name,floor],i)=>({type,x,z,name,floor,id:i+1,ip:'192.168.1.'+(i+1)}));
      p.links=[[1,2,2],[2,3,2],[3,4,4],[4,5,2],[6,3,2]].map(([a,b,ms])=>
        ({...cable(a,b,ms),medium:b===4||a===2?'Fiber':'Ethernet'}));
      Object.assign(p,{src:1,dst:5,count:12,spacing:2});
      // The introductory trace, repair tickets and fiber exercise use just the original block.
      if(id==='officeBlock')return p;
      const add=(type,name,x,z,floor=1)=>{
        const id=p.nodes.length+1;
        p.nodes.push({type,name,x,z,id,floor,ip:nextIP(p.nodes)});
        return id;
      };
      const wire=(a,b,medium,ms,rate)=>p.links.push({...cable(a,b,ms,rate),medium});
      const hub=add('Router','Fiber hub',15,-7.5);
      wire(4,hub,'Fiber',3,1000);
      for(const [label,left,right,edge,delay] of [['Academy',-.95,4.55,6.55,5],['Ops',-12.8,-8,-6.9,8]]){
        const sw=add('Switch',label+' switch',edge,-17.65);
        const ap=add('Router',label+' Wi-Fi',right,-15.45);
        const pc=add('Computer',label+' PC',left,-15.6);
        wire(hub,sw,'Fiber',delay,1000);
        wire(sw,ap,'Ethernet',1,500);
        wire(ap,pc,'Wi-Fi',3,250);
        p.streams.push({src:hub,dst:pc,protocol:'UDP',port:443,count:5,spacing:6});
      }
      // The two upstairs access points have separate fiber runs from IT.
      // The workstations use the existing announcement and registration desks.
      for(const [floor,label,desk] of [[3,'Marketing','Marketing PC'],[4,'Services','Check-in PC']]){
        const ap=add('Router',label+' Wi-Fi',-3.4,1.9,floor);
        const pc=add('Computer',desk,-7.7,-2.55,floor);
        wire(3,ap,'Fiber',floor,1000);
        wire(ap,pc,'Wi-Fi',3,250);
        p.streams.push({src:3,dst:pc,protocol:'UDP',port:443,count:4,spacing:6});
      }
      return p;
    }
    if(id==='busy'){
      const p=example('office');
      p.name='Office at peak load';
      p.dst=6;
      p.streams.push({src:7,dst:8,protocol:'TCP',port:443,count:8,spacing:5},
        {src:8,dst:1,protocol:'ICMP',port:8080,count:6,spacing:8});
      return p;
    }
    const layouts = {
      office: {
        name:'Office network',
        nodes:[
          ['Computer',-7,2.6,'Design PC'],['Switch',-4.65,0,'Access switch'],
          ['Router',0,-2.7,'Router 01'],['Router',0,2.7,'Router 02'],
          ['Switch',4.65,0,'Core switch'],['Server',7,-2.6,'File server'],
          ['Computer',-7,-2.6,'Office PC'],['Server',7,2.6,'Web server']
        ],
        links:[[1,2,1,1000],[2,3,2,250],[3,5],[2,4,3,250],[4,5,3],[5,6,1,1000],[2,7],[5,8]],
        dest:8
      },
      lab:{
        name:'Routing lab', nodes:[['Router',-6,0,'A'],['Router',6,0,'B'],['Router',0,4,'C'],['Router',0,-4,'D']],
        links:[[1,3,2,250],[3,2,3,500],[1,4,4,250],[4,2,6,500]],dest:2
      },
      room:{
        name:'Server room', nodes:[['Computer',-6,0],['Router',-2,0],['Switch',2,0],['Server',6,-3],['Server',6,0],['Server',6,3]],
        links:[[1,2],[2,3],[3,4],[3,5],[3,6]],dest:5
      },
      sandbox:{name:'Sandbox',nodes:[],links:[],dest:null,spacing:4},
      starter:{
        name:'Sandbox',nodes:[['Computer',-5,1,'My PC'],['Router',0,-1,'Gateway'],['Server',5,1,'Web server']],
        links:[[1,2],[2,3]],dest:3,spacing:4
      },
      blank:{name:'Untitled network',nodes:[],links:[],dest:null}
    };
    const layout=layouts[id];
    return {
      version:3,streams:[],environment:id==='room'?'Server room':id==='office'?'Office':'Grid',name:layout.name,protocol:'Burst',port:8080,
      nodes:layout.nodes.map(([type,x,z,name],i)=>({id:i+1,type,x,z,ip:'192.168.1.'+(i+1),name:name||type+' '+(i+1)})),
      links:layout.links.map(args=>({...cable(...args),limit:id==='lab'?2:4,medium:id!=='lab'&&args[3]===1000?'Fiber':'Ethernet'})),
      src:layout.nodes.length?1:null,dst:layout.dest,count:id==='lab'?12:24,spacing:layout.spacing??1
    };
  }

  function validate(p) {
    const check=ok=>{if(!ok)throw Error('Invalid PacketVerse project.')};
    const int=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
    const name=s=>typeof s==='string'&&s.trim()&&s.length<=32;
    check(p?.version===3&&name(p.name)&&Array.isArray(p.nodes)&&p.nodes.length<=40&&Array.isArray(p.links)&&p.links.length<=100);
    check(typeof p.protocol==='string'&&Object.hasOwn(protocols,p.protocol)&&int(p.port,1,65535));
    check(['Office','Server room','Grid','Campus'].includes(p.environment)&&Array.isArray(p.streams)&&p.streams.length<=5);
    const ids=new Set(), keys=new Set(),addresses=new Set();
    for(const n of p.nodes){
      check(int(n.id,1,1000000)&&!ids.has(n.id)&&types.includes(n.type)&&name(n.name));
      check(n.floor===undefined||[1,2,3,4].includes(n.floor));
      check([n.x,n.z].every(v=>Number.isFinite(v)&&Math.abs(v)<=50));
      ids.add(n.id);
      check(validIP(n.ip)&&!addresses.has(n.ip));
      addresses.add(n.ip);
    }
    check((ids.size?ids.has(p.src):p.src===null)&&(ids.size>1?ids.has(p.dst)&&p.dst!==p.src:p.dst===null));
    check(int(p.count,1,100)&&int(p.spacing,1,20));
    for(const s of p.streams){
      check(s.src!==s.dst&&ids.has(s.src)&&ids.has(s.dst)&&int(s.count,1,100)&&int(s.spacing,1,20));
      check(typeof s.protocol==='string'&&Object.hasOwn(protocols,s.protocol)&&int(s.port,1,65535));
    }
    for(const l of p.links){
      check(['Ethernet','Fiber','Wi-Fi'].includes(l.medium));
      const k=key(l.a,l.b);
      check(ids.has(l.a)&&ids.has(l.b)&&l.a!==l.b&&!keys.has(k));
      check(int(l.ms,1,100)&&rates.includes(l.rate)&&int(l.limit,0,32)&&(l.fail===null||int(l.fail,0,9999)));
      keys.add(k);
    }
    return p;
  }

  function route(p,links,now,allowFull){
    const dist=new Map([[p.src,0]]), prev=new Map(), done=new Set();
    while(true){
      let best=Infinity, u;
      for(const n of p.nodes){
        if(!done.has(n.id)&&dist.get(n.id)<best){best=dist.get(n.id);u=n.id}
      }
      if(u===undefined)return null;
      if(u===p.dst){
        const path=[u];
        while(u!==p.src){u=prev.get(u);path.unshift(u)}
        return {path,cost:best};
      }
      done.add(u);
      if(u!==p.src && ['Computer','Server'].includes(p.nodes.find(n=>n.id===u).type))continue;
      for(const l of links.values()){
        if(l.down||(l.a!==u&&l.b!==u))continue;
        if(u===p.src&&!allowFull&&l.free>now&&l.queue.length===l.limit)continue;
        const v=l.a===u?l.b:l.a;
        const score=best+l.ms+Math.max(0,l.free-now)+l.queue.length*l.service;
        if(score<(dist.get(v)??Infinity)){dist.set(v,score);prev.set(v,u)}
      }
    }
  }

  function session(p){
    validate(p);
    const events=[],links=new Map();
    const phases=new Map(),sources=[],byID=[null];
    for(const flow of streams(p)){
      sources.push({flow,first:byID.length,sent:0});
      for(let i=0;i<flow.count;i++)byID.push(flow);
    }
    for(const l of p.links){
      const id=key(l.a,l.b);
      links.set(id,{...l,id,service:1000/l.rate,queue:[],flights:[],free:0,down:false});
    }
    let t=0,finished=0,next=0,clock=0;
    function done(){return !p.dst||finished===byID.length-1}
    function emit(type,id,detail,value=0){
      const event={t,type,id,detail,value};
      if(id&&byID[id].protocol!=='Burst')event.phase=phases.get(id);
      events.push(event);
    }
    function inject(id,born,phase){
      phases.set(id,phase);
      const s=byID[id],reverse=protocols[s.protocol][phase][1];
      const flow={nodes:p.nodes,src:reverse?s.dst:s.src,dst:reverse?s.src:s.dst};
      const r=route(flow,links,t,false)||route(flow,links,t,true);
      if(!r)return drop(id,'No route');
      emit('route',id,r.path,r.cost);
      forward({id,path:r.path,hop:0,born,phase});
    }
    function drop(id,reason){emit('drop',id,reason);finished++}
    function start(l,packet){
      l.free=t+l.service;
      const arrival=l.free+l.ms;
      l.flights.push({packet,arrival});
      emit('start',packet.id,l.id,arrival);
    }
    function forward(packet){
      const {id,path,hop,born}=packet;
      if(hop===path.length-1){
        if(packet.phase+1<protocols[byID[id].protocol].length){
          emit('arrive',id,path,t-born);
          inject(id,born,packet.phase+1);
          return;
        }
        emit('deliver',id,path,t-born);
        finished++;
        return;
      }
      const l=links.get(key(path[hop],path[hop+1]));
      if(l.down)drop(id,l.id+' down');
      else if(l.free<=t)start(l,packet);
      else if(l.queue.length===l.limit)drop(id,l.id+' queue full');
      else emit('queue',id,l.id,l.queue.push(packet));
    }
    function setDown(l,down){
      if(l.down===down)return;
      l.down=down;
      emit(down?'fail':'restore',0,l.id);
      if(down){
        for(const q of l.queue)drop(q.id,l.id+' failed while queued');
        for(const f of l.flights)drop(f.packet.id,l.id+' failed in transit');
        l.queue.length=l.flights.length=0;
        l.free=0;
      }
    }
    function tick(){
      for(const l of links.values())if(l.fail===t)setDown(l,true);
      for(const l of links.values()){
        if(l.free<=t&&l.queue.length){
          const q=l.queue.shift();
          emit('dequeue',q.id,l.id,l.queue.length);
          start(l,q);
        }
      }
      for(const l of links.values()){
        while(l.flights[0]?.arrival===t){
          const packet=l.flights.shift().packet;
          packet.hop++;
          forward(packet);
        }
      }
      for(const source of sources){
        const {flow,first,sent}=source;
        if(sent<flow.count&&sent*flow.spacing===t){
          inject(first+sent,t,0);
          source.sent++;
        }
      }
    }
    function schedule(){
      next=Infinity;
      for(const {sent,flow} of sources)if(sent<flow.count)next=Math.min(next,sent*flow.spacing);
      for(const l of links.values()){
        if(!l.down&&l.fail>t)next=Math.min(next,l.fail);
        if(l.queue.length)next=Math.min(next,l.free);
        if(l.flights.length)next=Math.min(next,l.flights[0].arrival);
      }
      if(!Number.isFinite(next)&&!done())throw Error('Missing packet outcome');
    }
    // A live command happens after events already observed at the current time.
    // It never rewrites the prefix of the trace.
    function advance(until){
      if(!(until>=clock))throw Error('Simulation clock cannot run backwards');
      while(!done()&&next<=until){
        t=next;
        tick();
        schedule();
      }
      clock=done()?t:until;
      return clock;
    }
    function toggle(id){
      const l=links.get(id);
      if(done()||!l)return;
      t=clock;
      setDown(l,!l.down);
      schedule();
    }
    advance(0);
    return {events,advance,toggle,done};
  }
  function run(p){
    const simulation=session(p);
    simulation.advance(Infinity);
    return simulation.events;
  }

  function snapshot(events,time){
    const flights=new Map(),paths=new Map(),queues={},failed=new Set(),records=new Map();
    let delivered=0,lost=0,latency=0,last,latest;
    for(const e of events){
      if(e.t>time)break;
      last=e;
      const {type,id,detail,value}=e;
      if(id){
        if(!records.has(id))records.set(id,{born:e.t});
        const record=records.get(id);
        if(type==='route')record.path=detail;
        record.event=e;
      }
      if(type==='route'){paths.set(id,detail);latest=detail}
      if(type==='start'){
        const path=paths.get(id);
        const i=path.findIndex((a,i)=>key(a,path[i+1])===detail);
        flights.set(id,{id,phase:e.phase||0,link:detail,from:path[i],to:path[i+1],f:(time-e.t)/(value-e.t)});
      }
      if(type==='queue'||type==='dequeue'){flights.delete(id);queues[detail]=value}
      if(type==='fail'){failed.add(detail);queues[detail]=0}
      if(type==='restore')failed.delete(detail);
      if(type==='drop'||type==='deliver'){
        flights.delete(id);paths.delete(id);
        if(type==='drop'){lost++;if(detail==='No route')latest=null}
        else{delivered++;latency+=value}
      }
    }
    return {flights,queues,failed,delivered,lost,latency,last,latest,records};
  }
  return {run,session,snapshot,validate,example,key,cable,types,rates,protocols,upgrade,validIP,nextIP,streams,total,streamFor};
})();
if(typeof module!=='undefined')module.exports=Engine;
