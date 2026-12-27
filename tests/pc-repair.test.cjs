const assert=require('node:assert/strict');
const PC=require('../js/pc-repair.js');
for(const [fault,answer] of [['ram','checkRam'],['ssd','checkSsd'],['fan','checkFan']]){
  const bench=PC.create(fault);
  const apply=(...actions)=>actions.forEach(k=>assert(bench.act(k),k));
  assert(!bench.act('tl'));
  apply('test');
  assert(!bench.act(fault==='ram'?'checkFan':'checkRam'));
  assert.equal(bench.phase,'diagnose');
  apply(answer,'off','unplug');
  assert(!bench.act('cover'));
  apply('ground','tl','tr','br');
  assert(!bench.act('cover'));
  apply('bl','cover');
  assert(!bench.act('connect'));
  assert(!bench.act('fan'));
  assert(!bench.act('ssd'));
  if(fault==='ram'){
    apply('clip');
    assert(!bench.fixed);
    apply('clip');
  }else{
    assert(!bench.act('ram'));
    apply('clip');
  }
  // Remove all three parts. A fixed fault alone cannot close an incomplete case.
  apply('ram','bolt','ssd','plug','f3','f2','f4','f1','fan');
  for(const k of ['clip','bolt','f2','plug','cover','verify'])assert(!bench.act(k));
  apply(fault);
  assert(bench.fixed);
  assert(!bench.act('cover'));
  for(let i=0;i<28&&bench.phase!=='passed';i++)apply(bench.next());
  assert.equal(bench.phase,'passed');
  assert.equal(bench.out.size,0);
  assert.equal(bench.tip(),PC.cases[fault][3]);
  assert(!bench.act('verify'));
}
console.log('Passed PC diagnostics, power isolation, hardware interlocks, teardown, reassembly and boot tests.');
