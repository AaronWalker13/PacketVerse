const assert=require('node:assert/strict');
const E=require('./engine.js');
const source=require('node:fs').readFileSync(__dirname+'/routes.js','utf8');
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
