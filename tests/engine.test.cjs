const assert=require('node:assert/strict');
const E=require('../js/engine.js');
const source=require('node:fs').readFileSync(__dirname+'/../js/routes.js','utf8');
const native=Function(source+';return simulation')();
for(let i=0;i<3;i++){
  const p=E.example('lab');
  if(i>0)p.links[0].fail=5;
  if(i>1)p.links[2].fail=9;
  const names=Object.keys(native.links);
  const events=E.run(p).map(e=>({...e,detail:Array.isArray(e.detail)?
    e.detail.map(n=>p.nodes[n-1].name).join(''):
    e.detail.replace(/^\d+-\d+/,k=>names[p.links.findIndex(l=>E.key(l.a,l.b)===k)])}));
  assert.deepEqual(events,native.runs[i]);
}
const p=E.example('office');
const events=E.run(p);
assert.equal(new Set(events.filter(e=>e.type==='route').map(e=>e.detail.join())).size,2);
assert.equal(E.snapshot(events,Infinity).delivered+E.snapshot(events,Infinity).lost,p.count);
for(const l of p.links)[l.a,l.b]=[l.b,l.a];
assert.deepEqual(E.run(p),events);
p.links[0].fail=0;
assert.equal(E.snapshot(E.run(p),Infinity).lost,p.count);
p.links.push(p.links[0]);
assert.throws(()=>E.validate(p));
assert.deepEqual(E.run(E.example('blank')),[]);
console.log('All native traces match. Passed route, reversal, failure and validation checks.');

const old=E.example('lab');
old.version=1;
delete old.protocol;
delete old.port;
for(const n of old.nodes)delete n.ip;
assert.deepEqual(E.upgrade(old),E.example('lab'));
for(const ip of ['01.2.3.4','256.0.0.1','127.0.0.1','224.0.0.1','10.1.2','1.2.3.4.5']){
  assert.equal(E.validIP(ip),false);
}
old.nodes[1].ip=old.nodes[0].ip;
assert.throws(()=>E.validate(old));
const simple=E.example('lab');
simple.count=1;
simple.links=[E.cable(1,2,2,500)];
for(const [protocol,ms] of Object.entries({UDP:4,ICMP:8,TCP:20})){
  const trace=E.run({...simple,protocol});
  assert.equal(trace.at(-1).value,ms);
  assert.equal(trace.at(-1).type,'deliver');
  assert.equal(trace.filter(e=>e.type==='route').length,E.protocols[protocol].length);
  if(protocol!=='UDP'){
    const reply=E.snapshot(trace,6).flights.get(1);
    assert.equal(reply.from,2);
    assert.equal(reply.to,1);
    assert.equal(reply.phase,1);
  }
}
for(const protocol of Object.keys(E.protocols)){
  const profile={...E.example('office'),protocol};
  profile.links[1].fail=7;
  const sim=E.session(profile);
  for(let at=0;!sim.done();at+=.75){
    sim.advance(at);
    assert(sim.events.every(e=>e.t<=at));
  }
  assert.deepEqual(sim.events,E.run(profile));
  const stats=E.snapshot(sim.events,Infinity);
  assert.equal(stats.delivered+stats.lost,profile.count);
}
const live=E.session({...simple,protocol:'ICMP',count:3,spacing:10});
live.advance(5.5);
const prefix=JSON.stringify(live.events);
live.toggle('1-2');
assert.equal(E.snapshot(live.events,5.5).lost,1);
assert(E.snapshot(live.events,5.5).failed.has('1-2'));
live.advance(11);
live.toggle('1-2');
live.advance(Infinity);
const result=E.snapshot(live.events,Infinity);
assert.equal(result.delivered,1);
assert.equal(result.lost,2);
assert.equal(result.failed.size,0);
assert.equal(JSON.stringify(live.events.slice(0,JSON.parse(prefix).length)),prefix);
assert.throws(()=>live.advance(0));
console.log('Passed v1 migration, IPv4, protocol timing, live parity and cable recovery checks.');

const legacy=E.example('office');
legacy.version=2;
delete legacy.streams;
delete legacy.environment;
for(const l of legacy.links)delete l.medium;
assert.deepEqual(E.run(E.upgrade(legacy)),events);
const crowded=E.example('busy');
const trace=E.run(crowded);
assert.equal(E.total(crowded),38);
assert.equal(E.streamFor(crowded,25).protocol,'TCP');
assert.equal(E.streamFor(crowded,33).protocol,'ICMP');
const endState=E.snapshot(trace,Infinity);
assert.equal(endState.delivered+endState.lost,38);
for(let id=1;id<=38;id++){
  assert.equal(trace.filter(e=>e.id===id&&['deliver','drop'].includes(e.type)).length,1);
}
const batched=E.session(crowded);
for(let t=0;!batched.done();t+=3)batched.advance(t);
assert.deepEqual(batched.events,trace);
const shared=E.example('lab');
shared.count=1;
shared.links=[E.cable(1,2,1,250)];
shared.streams.push({count:1,src:2,dst:1,protocol:'UDP',port:80,spacing:1});
const overlap=E.run(shared);
assert(overlap.some(e=>e.id===2&&e.type==='queue'&&e.t===0));
assert(overlap.some(e=>e.id===2&&e.type==='start'&&e.t===4));
shared.links[0].limit=0;
assert(E.run(shared).some(e=>e.id===2&&e.type==='drop'));
console.log('Passed v2 migration, concurrent stream accounting and shared queue checks.');

const office=E.example('office');
const firstPacket=()=>E.run(office).filter(e=>e.id===1);
assert.equal(office.nodes.find(n=>n.id===office.dst).name,'Web server');
assert.deepEqual(firstPacket().find(e=>e.type==='route').detail,[1,2,3,5,8]);
assert.equal(firstPacket().at(-1).t,16);
office.links[1].fail=0;
assert.deepEqual(firstPacket().find(e=>e.type==='route').detail,[1,2,4,5,8]);
office.links[3].fail=0;
assert.equal(firstPacket().at(-1).detail,'No route');
console.log('Passed office web server walkthrough and alternate route checks.');

const campus=E.example('officeBlock');
const movie=E.run({...campus,count:1});
assert.deepEqual(movie.filter(e=>e.type==='start').map(e=>[e.t,e.detail]),
  [[0,'1-2'],[4,'2-3'],[8,'3-4'],[14,'4-5']]);
assert.equal(movie.at(-1).value,18);
assert.equal(E.snapshot(movie,11).flights.get(1).link,'3-4');
campus.links[2].fail=11;
assert.equal(E.snapshot(E.run({...campus,count:1}),11).lost,1);
assert.equal(E.run({...campus,count:1}).at(-1).detail,'3-4 failed in transit');
for(const floor of [3,4]){campus.nodes[0].floor=floor;E.validate(campus)}
campus.nodes[0].floor=5;
assert.throws(()=>E.validate(campus));
console.log('Passed campus timing, floor validation and fiber exercise checks.');

const district=E.example('campus'),traffic=E.run(district);
assert.equal(traffic.filter(e=>e.type==='deliver').length,30);
assert.deepEqual(district.streams.map(s=>district.nodes.find(n=>n.id===s.dst).floor),[1,1,3,4]);
assert.equal(traffic.find(e=>e.type==='deliver'&&e.id===1).t,18);
for(const s of district.streams){
  const delivery=traffic.find(e=>e.type==='deliver'&&e.detail.at(-1)===s.dst);
  const upper=district.nodes.find(n=>n.id===s.dst).floor>=3;
  assert.deepEqual(delivery.detail.map(id=>district.nodes.find(n=>n.id===id).type),
    upper?['Router','Router','Computer']:['Router','Switch','Router','Computer']);
  const branch=delivery.detail.slice(1).map((id,i)=>district.links.find(l=>l.a===delivery.detail[i]&&l.b===id));
  assert.deepEqual(branch.map(l=>l.medium),upper?['Fiber','Wi-Fi']:['Fiber','Ethernet','Wi-Fi']);
  for(const link of [branch[0],branch.at(-1)]){
    link.fail=0;
    const broken=E.run(JSON.parse(JSON.stringify(district)));
    assert.equal(broken.filter(e=>e.type==='drop').length,s.count);
    assert(!broken.some(e=>e.type==='deliver'&&e.detail.at(-1)===s.dst));
    link.fail=null;
  }
}
console.log('Passed campus distribution, wireless links and independent branch failures.');

const securityScenario=require('../js/security.js');
const sandbox=E.example('sandbox');
assert.deepEqual(E.run(sandbox),[]);
const starter=E.example('starter');
assert.equal(E.snapshot(E.run(starter),Infinity).delivered,starter.count);
for(const [mode,received,drops,filtered] of [['normal',8,0,0],['incident',1,50,0],['defense',8,0,54]]){
  const load=securityScenario(E,'ddos',mode);
  assert.deepEqual([load.received,load.drops,load.filtered],[received,drops,filtered]);
  assert.equal(load.trace.filter(e=>e.type==='drop'&&e.detail==='4-5 queue full').length,drops);
  assert.equal(E.total(load.model)+filtered,mode==='normal'?8:68);

  const relay=securityScenario(E,'relay',mode);
  assert.equal(relay.expected===relay.presented,mode==='normal');
  assert.equal(relay.blocked,mode==='defense');
  const data=relay.trace.filter(e=>e.id>1);
  assert(data.every(e=>e.t>relay.checkTime));
  assert.equal(data.filter(e=>e.type==='deliver').length,relay.blocked?0:3);
  for(const e of data.filter(e=>e.type==='start')){
    assert(e.value>e.t);
    assert.equal(E.snapshot(relay.trace,e.t).flights.get(e.id).f,0);
  }
  assert.equal(data.some(e=>e.type==='route'&&e.detail.includes(4)),mode==='incident');
  if(relay.blocked)assert.deepEqual(data,[]);
}
console.log('Passed Sandbox, overload, filtering, relay and identity check scenarios.');

const {createAlertMonitor,buildTrainingReplay}=require('../js/operations.js');
const replayCase=(topic,responded)=>buildTrainingReplay(E,securityScenario,topic,responded);
for(const topic of ['ddos','relay','fiber']){
  for(const responded of [false,true]){
    const {trace,evidence}=replayCase(topic,responded);
    assert(evidence.length>=2);
    for(const [i,e] of evidence.entries()){
      assert(trace.some(event=>event.t===e.t));
      if(i)assert(e.t>evidence[i-1].t);
    }
  }
}
const observe=createAlertMonitor();
const outage=replayCase('fiber',false),repair=replayCase('fiber',true);
assert.equal(observe(outage.trace,10).size,0);
assert.equal(observe(outage.trace,11).get('link-3-4').lost,2);
assert.equal(observe(outage.trace,12).size,2);
assert.equal(observe(outage.trace,0).size,0);
assert.equal(observe(repair.trace,11).get('link-3-4').down,true);
assert.equal(observe(repair.trace,14).get('link-3-4').down,false);
assert.equal(E.snapshot(repair.trace,Infinity).delivered,6);
assert.equal(E.snapshot(outage.trace,Infinity).delivered,0);
const floodTrace=replayCase('ddos',false).trace;
assert.equal(observe(floodTrace,Infinity).get('queue-4-5').lost,50);
assert.equal(observe(floodTrace,Infinity).get('queue-4-5').lost,50);
assert.equal(observe(replayCase('ddos',true).trace,Infinity).size,0);
const activeSession=E.session(E.example('campus'));
activeSession.advance(9);
assert.equal(observe(activeSession.events,9).size,0);
activeSession.toggle('3-4');
assert.equal(observe(activeSession.events,9).get('link-3-4').down,true);
activeSession.toggle('3-4');
assert.equal(observe(activeSession.events,9).get('link-3-4').down,false);
console.log('Passed Operations Center evidence, response, rewind and live alert checks.');

const library=require('../js/incidents.js');
const subjects=['ip','bgp','arp','syn','vlan','smurf','ping','dns','sniff','scan','session','twin','deauth'];
assert.deepEqual(Object.keys(library.cases).sort(),[...subjects].sort());
assert.deepEqual(Object.values(library.groups).flat().sort(),[...subjects,'relay','ddos'].sort());
for(const topic of subjects){
  const lesson=library.cases[topic];
  assert(lesson.actions[lesson.answer]&&lesson.hint&&lesson.result);
  const stages=['normal','incident','defense'].map(mode=>securityScenario(E,topic,mode));
  const [normal,incident,defense]=stages;
  assert.equal(normal.flagged.size,0);
  assert(incident.flagged.size>0);
  assert.notDeepEqual(incident.metrics,normal.metrics);
  assert.notDeepEqual(incident.metrics,defense.metrics);
  assert.deepEqual(incident,replayCase(topic,false));
  assert.deepEqual(defense,replayCase(topic,true));
  for(const {model,trace,evidence,flagged} of stages){
    E.validate(model);
    assert.deepEqual(model.links,incident.model.links);
    assert(evidence.length>=2);
    for(const {t,label} of evidence){
      assert(label.length>0);
      assert(E.snapshot(trace,t).flights.size>0);
    }
    for(const id of flagged)assert(trace.some(e=>e.id===id));
    for(let i=0;i<trace.length;i++){
      const event=trace[i];
      if(i)assert(event.t>=trace[i-1].t);
      if(event.type!=='start')continue;
      assert(model.links.some(l=>E.key(l.a,l.b)===event.detail));
      const f=E.snapshot(trace,event.t).flights.get(event.id);
      assert.equal(f.f,0);
      assert.equal(E.key(f.from,f.to),event.detail);
    }
    const done=E.snapshot(trace,Infinity);
    assert.equal(done.flights.size,0);
    assert.equal(done.delivered,model.count);
  }
}
assert.throws(()=>securityScenario(E,'unknown','incident'));
console.log('Passed 13 new security lessons, all 39 stages, evidence timestamps and case comparisons.');
