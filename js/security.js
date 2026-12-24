// Offline teaching fixtures. The lab owns its projects and never edits Studio's.
const catalog=typeof module!=='undefined'?require('./incidents.js'):IncidentLibrary;
function securityScenario(E,topic,mode){
  if(Object.hasOwn(catalog.cases,topic))return catalog.replay(E,topic,mode);
  if(topic!=='ddos'&&topic!=='relay')throw Error('Unknown security lesson');
  const normal=mode==='normal',defense=mode==='defense';
  const model=E.example('blank');
  function device(type,name,x,z){
    const id=model.nodes.length+1;
    model.nodes.push({id,type,name,x,z,ip:'192.168.1.'+id});
    return id;
  }
  if(topic==='ddos'){
    device('Computer','Visitor',-6,0);
    device('Computer','Group A',-6,-4);
    device('Computer','Group B',-6,4);
    device('Router','Gateway',0,0);
    device('Server','Web server',6,0);
    Object.assign(model,{src:1,dst:5,count:8,spacing:8});
    model.links=[E.cable(1,4,6,1000),E.cable(2,4,5,1000),E.cable(3,4,5,1000),
      {...E.cable(4,5,6,250),limit:3}];
    // An ideal upstream filter admits every tenth background packet.
    const stride=defense?10:1;
    if(!normal)model.streams=[2,3].map(src=>({
      src,dst:5,protocol:'Burst',port:8080,count:30/stride,spacing:2*stride
    }));
    const trace=E.run(model);
    const received=trace.filter(e=>e.type==='deliver'&&e.id<=model.count).length;
    const drops=trace.filter(e=>e.type==='drop').length;
    const filtered=defense?60-model.streams.reduce((n,s)=>n+s.count,0):0;
    return {model,trace,received,drops,filtered};
  }

  device('Computer','Visitor',-6,1);
  device('Router','Gateway',-2,-1);
  device('Server','Web server',6,1);
  model.links=[E.cable(1,2,5)];
  if(normal)model.links.push(E.cable(2,3,6));
  else{
    device('Router','Relay',2,-1);
    model.links.push(E.cable(2,4,5),E.cable(4,3,5));
  }
  // Packet 1 represents the identity check. Only send application data
  // after that exchange finishes and the simulated policy allows it.
  const expected='Office Web',presented=normal?expected:'Unknown relay';
  const blocked=defense&&expected!==presented;
  Object.assign(model,{src:1,dst:normal?3:4,count:1});
  const trace=E.run(model),checkTime=trace.at(-1).t;
  if(!blocked){
    const app={src:1,dst:3,count:3,spacing:6,protocol:'Burst',port:8080};
    model.streams.push(app);
    const delay=checkTime+4;
    for(const e of E.run({...model,...app,streams:[]})){
      trace.push({...e,t:e.t+delay,id:e.id+1,value:e.type==='start'?e.value+delay:e.value});
    }
  }
  return {model,trace,expected,presented,blocked,checkTime};
}

if(typeof module!=='undefined')module.exports=securityScenario;
else {
  const modal=$('security'),motion=matchMedia('(prefers-reduced-motion: reduce)');
  const picker=$('labTopic'),modes=document.querySelectorAll('[data-mode]');
  for(const [label,keys] of Object.entries(catalog.groups)){
    const group=document.createElement('optgroup');
    group.label=label;
    for(const key of keys)group.append(new Option(catalog.titles[key],key));
    picker.append(group);
    $('examples').append(group.cloneNode(true));
  }
  const lessons={
    ddos:{
      normal:['Room in the queue','The visitor sends eight packets through the gateway. The web server has time to receive each one before the next arrives.','Watch the three waiting slots on the last link. What happens when two more groups share it?','Show overload'],
      incident:['The queue fills up','In this distributed denial-of-service (DDoS) example, two groups send more traffic than the server link can carry. When all three waiting slots fill, the gateway drops new packets, including the visitor’s.','A busy site can show the same symptoms. Packet loss alone cannot tell you why traffic surged.','Filter excess traffic'],
      defense:['Visitors get through','An upstream filter removes nine out of ten packets from each background group. The visitor sends the same eight packets as before.','This model assumes the filter can identify both groups perfectly. A less precise filter could also block visitors.','Compare with normal']
    },
    relay:{
      normal:['The identity matches','The visitor expects Office Web. The server presents that identity, so the visitor sends three data packets.','Watch the first marker check the identity before the data follows.','Show unexpected relay'],
      incident:['An unexpected relay','In this man-in-the-middle example, a relay presents an unfamiliar identity. The visitor ignores the mismatch and sends three data packets through the relay.','A new hop alone can be routine. The warning here is that the identity does not match Office Web.','Require a verified identity'],
      defense:['Stopped before sharing data','The visitor checks the identity again and rejects the mismatch. The relay stays on the path, but the visitor sends no application data.','The first marker represents an identity check. This simplified lesson uses fictional identities and skips the details of a real handshake.','Compare with normal']
    }
  };
  for(const [key,c] of Object.entries(catalog.cases)){
    lessons[key]={
      normal:['Expected behavior',c.normal,c.question,'Show incident'],
      incident:[c.question,c.brief,c.advice,c.actions[c.answer]],
      defense:['After the response',c.result,c.actions[c.answer]+'.','Compare with normal']
    };
  }
  const defaultFoot=$('labFoot').textContent;
  let viewer,topic,mode,scenario,clock,duration,animation,previous;
  function render(t){
    clock=Math.max(0,Math.min(t,duration));
    const s=Engine.snapshot(scenario.trace,clock);
    s.time=clock;s.showLabels=true;
    if(scenario.flagged){
      s.flagged=scenario.flagged;
      const step=scenario.evidence.findLastIndex(e=>e.t<=clock);
      $('labReadout').textContent=(step+1)+' / '+scenario.evidence.length+'   ·   '+scenario.evidence[step].label;
    }else if(topic==='ddos'){
      s.visitorCount=scenario.model.count;
      const waiting=s.queues['4-5']||0;
      Array.from($('labSlots').children).forEach((slot,i)=>slot.classList.toggle('filled',i<waiting));
      $('labReadout').textContent='Queue '+waiting+'/3   ·   Drops '+s.lost+'   ·   Delivered '+s.delivered;
    }else{
      s.visitorCount=1;
      $('labReadout').textContent=clock<scenario.checkTime?'Checking server identity…':scenario.blocked?
        'Mismatch · Session stopped':(mode==='normal'?'Match':'Mismatch ignored')+' · Data delivered '+(s.delivered-1)+'/3';
    }
    viewer.update(s);
    $('labTime').textContent=clock.toFixed(1)+' ms';
    $('labSeek').value=clock;
  }
  function controls(){
    const button=$('labPlay');
    button.innerHTML=icon(animation?'pause':clock>=duration?'restart':'play');
    button.title=animation?'Pause replay':clock>=duration?'Restart replay':'Play replay';
    button.setAttribute('aria-label',button.title);
  }
  function pause(){cancelAnimationFrame(animation);animation=null;controls()}
  function tick(now){
    render(clock+Math.min(100,now-previous)*duration/8500);
    previous=now;
    if(clock>=duration)return pause();
    animation=requestAnimationFrame(tick);
  }
  function play(){
    if(clock>=duration)render(0);
    previous=performance.now();
    animation=requestAnimationFrame(tick);
    controls();
  }
  function select(nextTopic,nextMode){
    pause();topic=nextTopic;mode=nextMode;
    picker.value=topic;
    $('labPosition').textContent=(picker.selectedIndex+1)+' / '+picker.options.length;
    for(const b of modes)pressed(b,b.dataset.mode===mode);
    scenario=securityScenario(Engine,topic,mode);
    const overload=topic==='ddos';
    const lesson=catalog.cases[topic];
    $('labFoot').textContent=lesson?'Scripted illustration · Markers summarize events. Links show logical paths. No real traffic is sent.':defaultFoot;
    $('labSlots').hidden=!overload;
    viewer.build(scenario.model);
    duration=scenario.trace.at(-1).t;
    $('labSeek').max=duration;
    const [headline,copy,insight,action]=lessons[topic][mode];
    $('labHeadline').textContent=headline;
    $('labCopy').textContent=copy;
    $('labInsight').textContent=insight;
    $('labAction').textContent=action;
    const legend=lesson?.legend||(overload?['Visitor','Group traffic']:['Identity check','Application data']);
    $('labLegend').firstChild.textContent=legend[0];
    $('labLegend').lastChild.textContent=legend[1];
    const rows=lesson?Object.entries(scenario.metrics):overload?[
      ['Visitor packets delivered',scenario.received+' / '+scenario.model.count],
      ['Total queue drops',scenario.drops],['Filtered upstream',scenario.filtered]
    ]:[
      ['Expected identity',scenario.expected],['Presented identity',scenario.presented],
      ['Data packets sent',Engine.total(scenario.model)-1]
    ];
    $('labResults').replaceChildren();
    for(const [label,value] of rows){
      const dt=document.createElement('dt'),dd=document.createElement('dd');
      dt.textContent=label;dd.textContent=value;$('labResults').append(dt,dd);
    }
    render(motion.matches?duration:0);
    if(!motion.matches)play();else controls();
  }
  window.openSecurity=(name='ddos')=>{
    setPlay(false);
    if($('tour').getAttribute('aria-pressed')==='true')view.tour();
    modal.showModal();
    viewer??=makeStudioView(document.querySelector('#labMovie canvas'),null,null,true);
    select(name,'incident');
    modal.scrollTop=0;
  };
  picker.onchange=()=>select(picker.value,'incident');
  function cycle(delta){
    const n=picker.options.length;
    select(picker.options[(picker.selectedIndex+delta+n)%n].value,'incident');
  }
  $('labPrev').onclick=()=>cycle(-1);
  $('labNext').onclick=()=>cycle(1);
  for(const button of modes)button.onclick=()=>select(topic,button.dataset.mode);
  $('labAction').onclick=()=>{
    select(topic,{normal:'incident',incident:'defense',defense:'normal'}[mode]);
    modal.scrollTop=0;
  };
  $('labSeek').oninput=e=>{pause();render(+e.target.value);controls()};
  $('labPlay').onclick=()=>animation?pause():play();
  $('securityButton').onclick=()=>openSecurity();
  $('labStudy').onclick=()=>{pause();modal.close();Academy.open(topic)};
  $('labInvestigate').onclick=()=>{
    pause();modal.close();openOperations(topic);
  };
  $('labClose').onclick=()=>modal.close();
  modal.onclose=pause;
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&modal.open)pause()});
  motion.onchange=()=>{if(motion.matches&&modal.open)pause()};
}
