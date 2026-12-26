const assert=require('node:assert/strict');
const repairs=require('../js/repair-tickets.js');
const awarded=new Set(),returned=[];
const awards={
  hasActivity:id=>awarded.has(id),
  awardActivity(id){
    assert(!awarded.has(id),'Each milestone is paid once, even during a replay');
    awarded.add(id);return true;
  }
};
let stored;
const restore=()=>repairs.create(stored,awards,state=>{
  stored=JSON.parse(JSON.stringify(state));
},id=>returned.push(id));
const owners=new Set(),devices=new Set();
let desk=restore();
function advance(stage,value){
  const result=desk.act(stage,value);
  assert.equal(result.ok,true);
  const before=desk.current();
  desk=restore();
  assert.deepEqual(desk.current(),before,'The bench must resume at the exact saved step');
}
for(let round=0;round<2;round++){
  for(let i=0;i<6;i++){
    const job=desk.current();
    assert.equal(i,job.id);
    assert.equal(repairs.findOwner(job.npc).id,i);
    owners.add(job.owner);devices.add(job.device);
    assert(!desk.act('verify').ok);
    advance('queued');
    advance('inspect',1);
    assert(!desk.act('diagnose',job.fault).ok);
    advance('inspect',0);
    assert(!desk.act('diagnose',(job.fault+1)%3).ok);
    if(!round)assert(!awarded.has('hardware-'+i));
    advance('diagnose',job.fault);
    assert(awarded.has('hardware-'+i));
    assert(!desk.act('repair',(job.fix+1)%3).ok);
    assert(!desk.act('verify').ok);
    advance('repair',job.fix);
    assert(!desk.act('return').ok);
    if(!round)assert(!awarded.has('fixed-'+i));
    advance('verify');
    assert(awarded.has('fixed-'+i));
    advance('return');
    assert(!desk.act('return').ok);
    advance('returned');
  }
}
assert.equal(owners.size,6);
assert.equal(devices.size,6);
assert.equal(awarded.size,12);
assert.deepEqual(returned,[0,1,2,3,4,5,0,1,2,3,4,5]);
stored={id:3,stage:'verify',fitted:27};
assert(!restore().act('verify').ok);
stored={id:99,stage:'invalid'};
assert.equal(restore().current().stage,'queued');
console.log('Passed six hardware drop-offs, independent checks, diagnosis, repair, verification, return and replay rewards.');
