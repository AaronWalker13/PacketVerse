// Campus story state is separate from saved network projects and lesson scores.
const CampusLife=(()=>{
  const key='pv-campus-life-v1';
  let saved;
  try{saved=JSON.parse(localStorage.getItem(key))}catch{}
  const choices=[
    ['navy','Standard navy',0,0x1d435c],['berry','Mulberry jacket',30,0xb34265],
    ['jade','Jade field coat',50,0x138563],['copper','Copper work shirt',45,0xce6428],
    ['lamp','Amber desk light',35],['plant','Desk succulent',20],['reader','Cable tester',60],['pin','Gold campus pin',80]
  ];
  const d={met:{},owned:['navy'],sleeve:'navy',flags:{},log:[],lunch:'start',weather:'Auto',cycle:true,
    face:0,clock:0};
  if(saved){
    for(const k of ['met','flags'])if(saved[k]&&typeof saved[k]==='object')d[k]=saved[k];
    if(typeof saved.cycle==='boolean')d.cycle=saved.cycle;
    for(const k of ['lunch','weather'])if(typeof saved[k]==='string')d[k]=saved[k].slice(0,40);
    if(Array.isArray(saved.log))d.log=saved.log.filter(v=>typeof v==='string').slice(0,60);
    if(Array.isArray(saved.owned))d.owned=choices.map(c=>c[0]).filter(v=>v==='navy'||saved.owned.includes(v));
    if(d.owned.includes(saved.sleeve))d.sleeve=saved.sleeve;
    if([0,1,2,3].includes(saved.face))d.face=saved.face;
    if(saved.clock>=0&&saved.clock<600)d.clock=Number(saved.clock);
  }
  let local=true;
  function save(){
    try{localStorage.setItem(key,JSON.stringify(d))}catch{local=false}
  }
  function record(id,text){
    if(d.flags[id])return;
    d.flags[id]=true;
    d.log.unshift(text);d.log.length=Math.min(d.log.length,60);save();
  }
  const missions=['workshop','dorm','marketing','services','lunch','library','network','incident','budget','team','control'];
  let cases=[];
  const caseCount=()=>cases.filter(id=>d.flags['case-'+id]).length;
  // Compute the entitlement from permanent milestones. Re-opening a ticket
  // or loading an earlier shift cannot collect a second payment.
  function balance(){
    const stats=Academy.stats(),pay=Academy.promotion().pay;
    const experience=Math.floor(stats.xp/5);
    const assignments=missions.filter(m=>d.flags[m]).length*25;
    const operations=caseCount()*5;
    const spent=choices.reduce((s,[id,,cost])=>s+(d.owned.includes(id)?cost:0),0);
    return {experience,assignments,pay,operations,spent,total:experience+assignments+pay+operations-spent};
  }
  const credits=()=>balance().total;
  function purchase(id){
    const item=choices.find(c=>c[0]===id);
    if(!item||d.owned.includes(id)||credits()<item[2])return false;
    d.owned.push(id);record('item-'+id,'Purchased '+item[1]+' · '+item[2]+' credits');return true;
  }
  const time=()=>{const minutes=480+Math.floor(d.clock*1.2);return Math.floor(minutes/60)+':'+String(minutes%60).padStart(2,'0')};
  const weather=()=>d.weather==='Auto'?(d.clock>=205&&d.clock<315?'Rain':'Clear'):d.weather;
  return {d,save,record,balance,credits,purchase,choices,missions,time,weather,caseCount,
    registerCases(ids){cases=[...new Set(ids)]},get totalCases(){return cases.length},get local(){return local}};
})();
if(typeof module!=='undefined')module.exports=CampusLife;
