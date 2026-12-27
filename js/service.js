// The service desk uses a private campus. Mail and workstation settings stay local.
function makeServiceDesk(engine,stored){
  const tickets=[
    {user:'Sarah Mitchell',host:1,room:'Design studio · 2F',subject:'Company website won’t load',priority:'High',at:'08:04',
      body:'I can open the proofing site using its address, but my bookmark for intranet.pv.test stopped working. Could you check it before our design review?',
      hint:'Compare the IP test with the website test. If only the name fails, check the DNS server against the campus directory.',
      repair:'The DNS server translates the site name into the server address. A direct IP test skips that lookup.'},
    {user:'James Wilson',host:7,room:'Design studio · 2F',subject:'Offline after a desk move',priority:'Normal',at:'08:11',
      body:'I moved my tower to make room for a drawing tablet. Now the network light is dark and I can’t reach the file preview. I sent this from my phone.',
      hint:'Look at the Ethernet socket on the workstation. The patch lead should run from the PC to the floor switch.',
      repair:'Reconnecting the Ethernet lead restored the first hop from the desk to the floor switch.'},
    {user:'Mina Park',host:8,room:'Design studio · 2F',subject:'Only local services work',priority:'High',at:'08:23',
      body:'My computer can reach the router in this building, but the website on the server across the street won’t load. I copied settings from an old laptop yesterday.',
      hint:'Check the default gateway. Traffic to another subnet needs the local router.',
      repair:'The gateway forwards traffic beyond the local subnet. The remote server is on a different subnet.'},
    {user:'Luis Torres',host:9,room:'IT department · 1F',subject:'New PC has no campus address',priority:'Normal',at:'08:37',
      body:'The replacement computer shows a 169.254 address. The cable light is on but I can’t reach anything. Can you get it onto our network?',
      hint:'A link-local address cannot reach this campus. Request a new lease from the DHCP service.',
      repair:'DHCP supplied the reserved address for this computer, along with the campus gateway and DNS settings.'},
    {user:'Noor Patel',host:10,room:'IT department · 1F',subject:'Data center unreachable',priority:'Critical',at:'08:52',
      body:'IT and Design lost access to the data center after the fiber inspection. I can still reach the IT router. Could you check the other end of the street link?',
      hint:'Compare the local gateway with the remote server. Visit the core switch in the data center and inspect its fiber uplink.',
      repair:'The fiber uplink carries IT and Design traffic across the street. Restoring it reopened the route to the core switch.'}
  ];
  const variants=[
    [0,'patch','Dark link light','I unplugged the docking station to tidy my desk. Now the network socket is dark.'],
    [2,'lease','Loaner stuck offline','My loaner never got a campus address after waking up. The cable light is green.'],
    [3,'patch','Phone works, desktop does not','The cleaning crew moved the desk. My desktop has no link light today.'],
    [4,'lease','Expired address','My network address starts with 169.254 after a long weekend.'],
    [1,'dns','Proofing link broken','The saved site name fails but entering the numeric address works.'],
    [2,'dns','Browser cannot find intranet','I changed my name server to match my home PC. The server still replies by IP.'],
    [3,'gateway','Can only reach IT','I can reach the local router but nothing across the road since restoring a backup.'],
    [4,'gateway','Remote dashboard unavailable','My dashboard server is outside this subnet. Even its numeric address fails.'],
    [0,'gateway','Render server timeout','The studio router replies. The remote render server does not.'],
    [1,'fiber','IT and Design report downtime','A contractor finished work on the street link. The local network still works.'],
    [3,'fiber','Server room isolated','Our local directory works but every team has lost access across the street.'],
    [0,'patch dns','Dock and bookmark trouble','My link light went out. Before that, only the numeric address worked.'],
    [1,'patch gateway','Two faults after relocation','My network lead came loose while moving. I also copied the router address from home.'],
    [2,'gateway dns','Bad manual configuration','I entered two old server addresses in Network. Check both fields against Files.'],
    [4,'patch gateway dns','Rebuild the ops desk','The cable is loose and both manual network entries came from another campus.']
  ];
  tickets.forEach((t,i)=>t.fault=['dns','patch','gateway','lease','fiber'][i]);
  for(const [owner,fault,subject,body] of variants){
    const parts=fault.split(' ').map(f=>tickets.find(t=>t.fault===f));
    tickets.push({...tickets[owner],subject,body,fault,priority:fault==='fiber'?'Critical':parts.length>1?'High':'Normal',
      hint:parts.map(t=>t.hint).join(' '),repair:parts.map(t=>t.repair).join(' ')});
  }
  const network={...engine.example('officeBlock'),count:1,protocol:'TCP',port:443};
  const node=id=>network.nodes.find(n=>n.id===id);
  node(5).ip='192.168.2.5';
  const gateway=node(3).ip,site='intranet.pv.test';
  // Add the worked example only after the advanced tickets have copied their general hints.
  const wrongGateway='192.168.1.254';
  tickets[2].hint='The router is the way out to another network. The setting that tells your computer which router to use is called the default gateway.';
  tickets[2].steps='The copied address was '+wrongGateway+'. Set Default gateway to '+gateway+', choose Apply on that row, then Test website. Leave DNS server unchanged.';
  tickets[2].repair='The PC was sending traffic for other networks to the wrong address. The website loaded through the correct router, and IT confirmed it with a fresh test.';
  for(const [id,x,floor,name] of [[7,-9.38,2,'Art PC'],[8,-5.7,2,'Review PC'],[9,-9.38,1,'Support PC'],[10,-5.7,1,'Ops PC']]){
    network.nodes.push({id,x,z:-3.12,floor,name,type:'Computer',ip:'192.168.1.'+id});
    network.links.push(engine.cable(id,floor===2?2:3));
  }
  const link=id=>network.links.find(l=>l.a===id||l.b===id);
  const fiber=network.links.find(l=>engine.key(l.a,l.b)==='3-4');
  const hosts=network.nodes.filter(n=>n.type==='Computer');
  const leases=new Map(hosts.map(n=>[n.id,n.ip]));
  const settings={};
  for(const n of hosts)settings[n.id]={dns:gateway,gateway};
  const state={active:null,closed:[],notes:[],threads:tickets.map(()=>[]),checks:0,seen:[],orientation:0};
  const pool=[5,6,7,8,0,2,3,9,10,11,12,13,4,14,15,16,17,18,19];
  for(let j=pool.length-1;j>0;j--){
    const k=Math.floor(Math.random()*(j+1));
    [pool[j],pool[k]]=[pool[k],pool[j]];
  }
  state.order=[1,...pool];
  if(Array.isArray(stored?.order)&&stored.order.length===tickets.length&&state.order.every(i=>stored.order.includes(i)))state.order=stored.order;
  // The mail app and shift report must agree, including when a learner earns XP elsewhere.
  function worklist(points){
    const locked=tickets.map((t,i)=>{
      if(state.closed.includes(i)||state.active===i||i===1)return '';
      if(!state.closed.includes(1))return 'After #1002';
      const need=t.fault.includes(' ')?600:t.fault==='fiber'?300:['patch','lease'].includes(t.fault)?100:200;
      return points<need?'Unlocks at '+need+' points':'';
    });
    const queue=state.order.filter(i=>!state.closed.includes(i)&&!locked[i]);
    if(state.active!==null){
      queue.splice(queue.indexOf(state.active),1);
      queue.unshift(state.active);
    }
    const available=queue.slice(0,3);
    const status=i=>state.closed.includes(i)?'Resolved':state.active===i?'In progress':
      locked[i]||(available.includes(i)?'Available':'Queued');
    return {available,status};
  }
  let baseline;
  function accept(i){
    if(!Number.isInteger(i)||!tickets[i]||state.active!==null||state.closed.includes(i))return false;
    state.active=i;
    const id=tickets[i].host;
    const faults=tickets[i].fault.split(" ");
    if(faults.includes("dns"))settings[id].dns='192.168.1.99';
    if(faults.includes("patch"))link(id).fail=0;
    if(faults.includes("gateway"))settings[id].gateway=wrongGateway;
    if(faults.includes("lease"))node(id).ip='169.254.20.9';
    if(faults.includes("fiber"))fiber.fail=0;
    // Recreated on resume before applying the saved repairs.
    baseline=inspect(id);
    return true;
  }
  function trace(id,dst,protocol){
    const p={...network,src:id,dst,protocol,port:protocol==='UDP'?53:443,count:1};
    const events=engine.run(p),result=engine.snapshot(events,Infinity);
    return {events,ok:result.delivered===1,ms:result.latency,path:events.find(e=>e.type==='route')?.detail||[]};
  }
  function test(id,kind='web'){
    const fail=(stage,message,route={})=>({...route,message,stage,ok:false});
    if(!settings[id])return fail('host','Choose a workstation.');
    if(link(id).fail===0)return fail('patch','No Ethernet link. Inspect the patch lead.',trace(id,3,'ICMP'));
    if(node(id).ip!==leases.get(id))return fail('lease','No campus lease. A link-local address cannot reach the router.');
    if(kind==='web'){
      if(settings[id].dns!==gateway)return fail('dns','DNS lookup failed. Try the server IP to check basic connectivity.');
      const dns=trace(id,3,'UDP');
      if(!dns.ok)return fail('dns','The campus DNS server did not receive the query.',dns);
    }
    if(kind!=='local'&&settings[id].gateway!==gateway)return fail('gateway','No route to the remote subnet. Check the default gateway.');
    const route=trace(id,kind==='local'?3:5,kind==='web'?'TCP':'ICMP');
    if(!route.ok)return fail('fiber','No route across the street. Check the data center uplink.',route);
    return {...route,message:kind==='web'?'Website loaded. TCP exchange completed.':'Echo reply received.'};
  }
  // A failed web request has no successful TCP trace. Identify the furthest point
  // actually reached by a separate probe, keeping DNS distinct from IP delivery.
  function inspect(id){
    const local=test(id,'local'),remote=test(id,'remote'),web=test(id);
    const path=web.ok?web.path:remote.ok?remote.path:local.ok?local.path:[id];
    return {local,remote,web,path};
  }
  function repair(id,action,value){
    const ticket=tickets[state.active];
    if(!ticket)return false;
    if(action==='fiber'&&id===4&&ticket.fault==='fiber'){fiber.fail=null;return true}
    if(id!==ticket.host)return false;
    if(action==='patch')link(id).fail=null;
    else if(action==='lease'&&ticket.fault==='lease'){
      node(id).ip=leases.get(id);
      settings[id]={gateway,dns:gateway};
    }else if((action==='gateway'||action==='dns')&&engine.validIP(value))settings[id][action]=value;
    else return false;
    return true;
  }
  function resolve(){
    const i=state.active;
    if(i===null)return false;
    state.checks++;
    const result=test(tickets[i].host);
    if(!result.ok)return false;
    if(!hosts.every(n=>test(n.id).ok))return false;
    state.closed.push(i);state.active=null;baseline=null;
    return true;
  }
  function save(){
    const id=tickets[state.active]?.host;
    return JSON.stringify({...state,config:id?{...settings[id],leased:node(id).ip===leases.get(id),
      patched:link(id).fail===null,uplink:fiber.fail===null}:null});
  }
  if(stored){
    state.introduced=stored.introduced===true;
    const valid=i=>Number.isInteger(i)&&!!tickets[i];
    for(const key of ['closed','seen'])if(Array.isArray(stored[key]))state[key]=[...new Set(stored[key].filter(valid))];
    state.notes=tickets.map((_,i)=>typeof stored.notes?.[i]==='string'?stored.notes[i].slice(0,1200):'');
    state.threads=tickets.map((_,i)=>{
      const thread=stored.threads?.[i];
      return Array.isArray(thread)?thread.filter(m=>typeof m?.body==='string').slice(-100)
        .map(m=>({staff:!!m.staff,body:m.body.slice(0,1200)})):[];
    });
    if(Number.isSafeInteger(stored.checks)&&stored.checks>=0)state.checks=stored.checks;
    if(accept(stored.active)&&stored.config){
      const id=tickets[state.active].host,c=stored.config;
      if(c.leased)node(id).ip=leases.get(id);
      if(c.patched)repair(id,'patch');
      if(c.uplink)repair(4,'fiber');
      for(const k of ['gateway','dns'])repair(id,k,c[k]);
    }
    // Legacy saves carried only the ticket number and the physical link state.
    const step=stored.orientation;
    if(state.introduced)state.orientation=null;
    else if(step===6&&state.closed.length===1&&state.closed[0]===1&&state.active===null)state.orientation=6;
    else if(state.closed.length||state.active!==null&&state.active!==1)state.orientation=null;
    else if(state.active===1)state.orientation=link(7).fail===0?3:step===5?5:4;
    else if(step===1||step===2)state.orientation=step;
  }
  engine.validate(network);
  return {network,tickets,node,state,settings,gateway,site,link,fiber,accept,test,repair,resolve,save,
    worklist,inspect,get baseline(){return baseline}};
}
if(typeof module!=='undefined')module.exports=makeServiceDesk;
