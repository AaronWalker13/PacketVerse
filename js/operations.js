// Project alerts are observations from the visible trace, never attack diagnoses.
function createAlertMonitor(){
  let source,offset=0,lastTime=-1;
  const alerts=new Map();
  return (trace,until)=>{
    if(trace!==source||until<lastTime||offset>trace.length){
      alerts.clear();source=trace;offset=0;
    }
    lastTime=until;
    while(offset<trace.length&&trace[offset].t<=until){
      const e=trace[offset++];
      if(!['drop','fail','restore'].includes(e.type))continue;
      const route=e.detail==='No route';
      const kind=route?'route':e.detail.endsWith('queue full')?'queue':'link';
      const cable=route?null:e.detail.split(' ')[0];
      const key=kind+'-'+cable;
      if(!alerts.has(key))alerts.set(key,{key,cable,kind,items:[],lost:0,down:false});
      const alert=alerts.get(key);
      alert.items.push(e);
      if(e.type==='drop')alert.lost++;
      else alert.down=e.type==='fail';
    }
    return alerts;
  };
}

// Key frames and comparison totals are derived from the same events as the scene.
function buildTrainingReplay(E,lab,topic,responded){
  let result;
  if(topic==='fiber'){
    const model=E.example('officeBlock');
    model.links[2].fail=11;
    const session=E.session(model);
    if(responded){session.advance(14);session.toggle('3-4')}
    session.advance(Infinity);
    result={model,trace:session.events};
  }else result=lab(E,topic,responded?'defense':'incident');
  if(result.flagged)return result;
  const {trace,model}=result;
  const total=E.snapshot(trace,Infinity),evidence=[];
  function mark(event,label){
    if(event)evidence.push({t:event.t,label});
  }
  if(topic==='ddos'){
    result.metrics={'Visitor deliveries':result.received+' / '+model.count,'Queue drops':result.drops,'Filtered upstream':result.filtered};
    mark(trace.find(e=>e.type==='queue'&&e.id===1),'Visitor packet #1 waits at the gateway');
    mark(trace.find(e=>e.type==='queue'&&e.value===3),'All three server queue slots fill');
    const loss=trace.find(e=>e.type==='drop'&&e.id<=model.count);
    if(loss)mark(loss,'Visitor packet #'+loss.id+' drops at the full queue');
    mark(trace.find(e=>e.type==='deliver'&&e.id===1),'The web server receives visitor packet #1');
    if(responded)mark(trace.find(e=>e.type==='deliver'&&e.id===model.count),'The last visitor packet arrives');
  }else if(topic==='relay'){
    result.metrics={'Expected identity':result.expected,'Presented identity':result.presented,'Data packets sent':E.total(model)-1};
    mark(trace.find(e=>e.type==='start'&&e.detail==='2-4'),'The identity check travels to the relay');
    mark({t:result.checkTime},result.blocked?'Identity mismatch stops the session':'The relay presents an unexpected identity');
    mark(trace.find(e=>e.type==='start'&&e.detail==='3-4'),'The relay forwards data packet #2');
    if(!result.blocked)mark(trace.at(-1),'All three data packets reach the web server');
  }else{
    result.metrics={'Packets delivered':total.delivered+' / '+model.count,'Packets lost':total.lost,'Fiber at end':total.failed.size?'Down':'Up'};
    mark(trace.find(e=>e.type==='start'&&e.detail==='3-4'),'Packet #1 enters the underground fiber');
    mark(trace.find(e=>e.type==='fail'),'The fiber fails with packets in transit');
    mark(trace.find(e=>e.detail==='No route'),'The next computer packet has no route');
    mark(trace.find(e=>e.type==='restore'),'The fiber comes back online');
    mark(trace.find(e=>e.type==='deliver'),'The first surviving packet arrives');
  }
  result.evidence=evidence;
  return result;
}

if(typeof module!=='undefined')module.exports={createAlertMonitor,buildTrainingReplay};
else {
  const cases={
    ddos:{
      title:'Gateway overload',priority:'High',asset:'Web server',
      question:'Why are visitors losing packets?',
      brief:'Traffic from two groups competes with a visitor at the gateway. Check when the server queue fills and which visitor packet drops next.',
      advice:'In this exercise, both groups are known excess traffic. How can you keep the web server available?',
      actions:['Filter the two groups','Disconnect the web server'],answer:0,
      hint:'Disconnecting the server would block the visitor too. Limit the competing traffic instead.',
      result:'The upstream filter admits one in ten group packets. It can identify both groups perfectly in this model. All eight visitor packets arrive.',
      legend:['Visitor','Group traffic']
    },
    relay:{
      title:'Identity mismatch',priority:'High',asset:'Office Web',
      question:'Can the visitor trust this session?',
      brief:'A relay appears between the gateway and the server. Compare the identity the visitor expects with the one the relay presents.',
      advice:'A changed route alone can be routine. What should the visitor do before sending application data?',
      actions:['Trust the new route','Require a matching identity'],answer:1,
      hint:'Packets can arrive even when the identity is wrong. Check the two names before sharing data.',
      result:'The simulated identity check rejects the mismatch. The relay remains on the path, but no application data leaves the visitor.',
      legend:['Identity check','Application data']
    },
    fiber:{
      title:'Campus link down',priority:'Critical',asset:'IT router → Core switch',
      question:'Where did the path break?',
      brief:'The upstairs computer loses its connection to the data center. Follow packet #1 and compare the link failure with the first missing route.',
      advice:'The campus has only one path across the street. Which response restores service?',
      actions:['Increase the queue size','Restore the campus fiber'],answer:1,
      hint:'More waiting room cannot reconnect the buildings. Look at the link between the IT router and the core switch.',
      result:'The simulated repair at 14 ms restores the path. Six packets arrive. The six already lost stay lost, even after service returns.',
      legend:['Packet','Failed link']
    },
    ...IncidentLibrary.cases
  };
  const groups={'All cases':Object.keys(cases),...IncidentLibrary.groups,'Infrastructure':['fiber']};
  const groupPicker=$('socGroup');
  for(const [label,keys] of Object.entries(groups)){
    groupPicker.add(new Option(label+' ('+keys.length+')',label));
  }
  groupPicker.onchange=()=>{queue();$('socCases').scrollTop=0};
  const progress=new Map(),monitor=createAlertMonitor();
  CampusLife.registerCases(Object.keys(cases));
  for(const id of Object.keys(cases))if(CampusLife.d.flags['case-'+id])progress.set(id,'closed');
  const modal=$('soc'),motion=matchMedia('(prefers-reduced-motion: reduce)');
  let alerts,viewer,active,replay,clock=0,duration=0,animation,previous;
  let marks=[];
  const ms=t=>Number(t.toFixed(2))+' ms';
  function append(parent,tag,value){
    const el=document.createElement(tag);
    el.textContent=value;parent.append(el);return el;
  }
  function button(parent,text,run){
    const b=append(parent,'button',text);b.onclick=run;return b;
  }
  window.updateOperations=(trace,until)=>{
    alerts=monitor(trace,until);
    const count=$('socCount');
    if(count.textContent!==String(alerts.size)){
      count.hidden=!alerts.size;count.textContent=alerts.size;
      $('openSoc').setAttribute('aria-label','Operations center, '+alerts.size+' Studio alerts');
      $('socBadge').hidden=!alerts.size;
      $('socBadge').lastElementChild.textContent=alerts.size+(alerts.size===1?' alert':' alerts');
      $('socBadge').setAttribute('aria-label','Review '+alerts.size+' Studio alerts');
      $('counts').hidden=!!alerts.size;
    }
  };
  updateOperations(events,time);
  const titles={link:'Cable failure',route:'No route',queue:'Queue overflow'};
  function cableName(item){
    return item.cable?item.cable.split('-').map(id=>name(+id)).join(' ↔ '):'Destination unreachable';
  }
  function queue(){
    const done=[...progress.values()].filter(x=>x==='closed').length;
    $('socProgress').textContent=done+' / '+Object.keys(cases).length+' cases closed';
    const training=$('socCases'),studio=$('socAlerts');
    training.replaceChildren();studio.replaceChildren();
    function entry(parent,key,title,label,status,color){
      const b=button(parent,'',()=>select(key));
      b.dataset.case=key;
      pressed(b,key===active);
      const state=append(b,'span',status);state.className=color;
      append(b,'b',title);append(b,'small',label);
    }
    for(const key of groups[groupPicker.value]){
      const c=cases[key];
      const stage=progress.get(key);
      entry(training,key,c.title,c.asset,stage==='closed'?'Closed':stage?'In review':c.priority,stage?'handled':c.priority.toLowerCase());
    }
    const current=training.querySelector('[aria-pressed=true]');
    if(current){
      const top=current.offsetTop,bottom=top+current.offsetHeight;
      if(top<training.scrollTop||bottom>training.scrollTop+training.clientHeight)training.scrollTop=top;
    }
    $('socSource').textContent=project.name+' · through '+ms(time);
    if(!alerts.size)append(studio,'p','No alerts yet. Run a network in Studio or cut a cable during Live to see alerts here.');
    for(const item of alerts.values()){
      entry(studio,item.key,titles[item.kind],cableName(item),
        (item.kind==='link'&&!item.down?'Restored':'Observed')+' · '+ms(item.items[0].t),'observed');
    }
  }
  function render(t){
    clock=Math.min(duration,Math.max(0,t));
    const state=Engine.snapshot(replay.trace,clock);
    state.time=clock;
    state.showLabels=replay.model.environment!=='Campus';
    state.flagged=replay.flagged;
    if(active==='ddos'||active==='relay')state.visitorCount=replay.model.count;
    viewer.update(state);
    $('socMetrics').textContent=replay.flagged?
      'Step '+(1+marks.findLastIndex(m=>m.t<=clock))+' / '+marks.length+'   ·   '+state.flights.size+' moving':
      active==='relay'?
      (clock<replay.checkTime?'Checking identity':replay.blocked?'Session stopped':'Mismatch ignored')+
        '   ·   '+Math.max(0,state.delivered-1)+' data packets delivered':
      state.flights.size+' moving   ·   '+state.delivered+' delivered   ·   '+state.lost+' lost';
    $('socTime').textContent=clock.toFixed(1)+' / '+ms(duration);
    $('socSeek').value=clock;
    const x=600*clock/(duration||1);
    for(const attr of ['x1','x2'])$('socCursor').setAttribute(attr,x);
    const index=marks.findLastIndex(m=>m.t<=clock);
    for(const [i,m] of marks.entries())m.button.classList.toggle('current',i===index);
  }
  function controls(){
    const b=$('socPlay');
    b.innerHTML=icon(animation?'pause':clock>=duration?'restart':'play');
    b.title=animation?'Pause replay':clock>=duration?'Restart replay':'Play replay';
    b.setAttribute('aria-label',b.title);
  }
  function pause(){cancelAnimationFrame(animation);animation=null;controls()}
  function tick(now){
    render(clock+Math.min(now-previous,120)*duration/10500);
    previous=now;
    if(clock>=duration)return pause();
    animation=requestAnimationFrame(tick);
  }
  function play(){
    if(!duration)return;
    if(clock>=duration)render(0);
    previous=performance.now();animation=requestAnimationFrame(tick);controls();
  }
  function jump(t){pause();render(t);controls()}
  function plot(){
    const points=[[0,0]],moving=new Set();
    let peak=1;
    for(const e of replay.trace){
      if(e.type==='start')moving.add(e.id);
      else if(['queue','arrive','drop','deliver'].includes(e.type))moving.delete(e.id);
      else continue;
      if(points.at(-1)[0]===e.t)points.at(-1)[1]=moving.size;
      else points.push([e.t,moving.size]);
      peak=Math.max(peak,moving.size);
    }
    const path='M0 51 '+points.map(([t,n])=>'H'+600*t/(duration||1)+'V'+(51-48*n/peak)).join(' ')+'H600';
    $('socCurve').setAttribute('d',path);
    $('socArea').setAttribute('d',path+'V52H0Z');
  }
  function studioReplay(item){
    const evidence=item.items.map(e=>{
      let label=e.type==='fail'?'Cable goes down':e.type==='restore'?'Cable restored':'Packet #'+e.id+' lost';
      if(e.type==='drop')label+=' · '+(item.kind==='route'?'no route':e.detail.slice(item.cable.length+1));
      return {t:e.t,label};
    });
    return {model:project,trace:events.filter(e=>e.t<=time),evidence,
      metrics:{'First event':ms(item.items[0].t),'Last event':ms(item.items.at(-1).t),'Losses in alert':item.lost}};
  }
  function details(topic,response){
    const c=cases[topic],stage=progress.get(topic),item=alerts.get(topic);
    const actions=$('socChoices'),stats=$('socStats');
    actions.replaceChildren();stats.replaceChildren();
    $('socFeedback').textContent='';
    $('socName').textContent=c?.title||titles[item.kind];
    $('socCompare').hidden=!stage;
    pressed($('socBefore'),!response);pressed($('socAfter'),response);
    const baseline=response?buildTrainingReplay(Engine,securityScenario,topic,false):null;
    append(stats,'small',response?'Incident → Response':c?'Full incident':'Observed in Studio');
    for(const [key,value] of Object.entries(replay.metrics)){
      const row=append(stats,'div','');
      append(row,'span',key);
      append(row,'b',baseline&&baseline.metrics[key]!==value?baseline.metrics[key]+' → '+value:value);
    }
    const action=(label,fn)=>button(actions,label,fn).className='primary';
    if(!c){
      $('socStage').textContent=live?'Live run paused':'Studio replay';
      $('socQuestion').textContent=cableName(item);
      $('socBrief').textContent={
        queue:'The waiting queue filled on this link. The next packets could not join it. Congestion alone does not establish an attack.',
        route:'At least one packet had no path to its destination. Check the endpoints, connections and failed links.',
        link:item.down?'This cable went down. Inspect the loss events and check for an alternate route.':'The cable was restored. The alert retains any losses from the interruption.'
      }[item.kind];
      $('socAdvice').textContent=live?'Review the trace here without changing the live run. End Live in Studio to inspect its timeline there.':'Select an evidence timestamp, then open that moment in Studio to inspect the network.';
      if(document.body.classList.contains('onShift'))action('Return to campus',()=>modal.close());
      else if(live)action('Return to paused run',()=>modal.close());
      else action('Inspect in Studio',()=>{
        modal.close();endGuide();mode();
        if(item.cable){selected=item.cable;tab='properties'}
        else{tracking=(item.items.findLast(e=>e.t<=clock)||item.items[0]).id;tab='packet'}
        seek(clock);inspect();draw();
        $('showPanel').click();
      });
      return;
    }
    $('socStage').textContent=stage==='closed'?'Case closed':response?'Response review':'Investigation';
    $('socQuestion').textContent=response?'What changed?':c.question;
    $('socBrief').textContent=response?c.result:c.brief;
    $('socAdvice').textContent=response?'Switch between Incident and Response to compare the replays.':c.advice;
    if(stage==='closed'){
      const next=groups[groupPicker.value].find(k=>progress.get(k)!=='closed')||
        Object.keys(cases).find(k=>progress.get(k)!=='closed');
      if(next)action('Next open case',()=>select(next));
      else $('socFeedback').textContent='All '+Object.keys(cases).length+' training cases closed.';
      button(actions,'Retry this case',()=>{progress.delete(topic);select(topic)});
    }else if(response){
      action('Close case',()=>{
        const key='case-'+topic,newCase=!CampusLife.d.flags[key];
        CampusLife.record(key,'Operations · '+c.title+' closed');
        progress.set(topic,'closed');queue();details(topic,true);
        if(newCase)$('socFeedback').textContent+=($('socFeedback').textContent?' ':'')+'+5 campus credits · Saved in your journal';
      });
    }else if(stage){
      action('Review response',()=>select(topic,true));
    }else{
      c.actions.forEach((label,i)=>button(actions,label,()=>{
        if(i!==c.answer){
          $('socFeedback').textContent=c.hint;
          return;
        }
        progress.set(topic,'review');select(topic,true);
      }));
    }
  }
  function select(topic,response=progress.has(topic)){
    pause();active=topic;
    const c=cases[topic];
    replay=c?buildTrainingReplay(Engine,securityScenario,topic,response):studioReplay(alerts.get(topic));
    if(c&&!groups[groupPicker.value].includes(topic))groupPicker.selectedIndex=0;
    $('socMeasure').textContent=replay.flagged?'Event markers in motion':'Packets in transit';
    $('socEvidenceTitle').textContent=replay.flagged?'Simulated observations':'Packet evidence';
    duration=c?replay.trace.at(-1).t:time;
    $('socSeek').max=duration;
    $('socSeek').disabled=$('socPlay').disabled=!duration;
    queue();details(topic,response);
    viewer.build(c?replay.model:structuredClone(replay.model));
    const legend=$('socLegend'),list=$('socEvidence');
    legend.replaceChildren();list.replaceChildren();list.scrollTop=0;
    for(const text of c?.legend||['Packet','Reply'])append(legend,'span',text);
    legend.classList.toggle('projectLegend',!c);
    marks=replay.evidence.map(({t,label})=>{
      const b=button(list,'',()=>jump(t));
      append(b,'time',ms(t));append(b,'span',label);
      return {t,button:b};
    });
    plot();
    render(!c?marks[0].t:motion.matches?marks[1].t:0);
    if(c&&!motion.matches)play();else controls();
    modal.scrollTop=0;
    if(matchMedia('(max-width: 860px)').matches&&modal.scrollHeight>modal.clientHeight){
      modal.scrollTop=document.querySelector('.socMain').offsetTop-document.querySelector('.socTop').offsetHeight;
    }
  }
  window.openPracticeCase=()=>openOperations(Object.keys(cases).find(k=>progress.get(k)!=='closed')||'ddos');
  window.openOperations=topic=>{
    setPlay(false);
    if($('tour').getAttribute('aria-pressed')==='true')view.tour();
    modal.showModal();
    viewer??=makeStudioView(document.querySelector('#socScene canvas'),null,null,true);
    select(topic||alerts.keys().next().value||Object.keys(cases).find(k=>progress.get(k)!=='closed')||'ddos');
    modal.scrollTop=0;
  };
  $('openSoc').onclick=$('socBadge').onclick=()=>openOperations();
  $('socBefore').onclick=()=>select(active,false);
  $('socAfter').onclick=()=>select(active,true);
  $('socSeek').oninput=e=>jump(+e.target.value);
  $('socPlay').onclick=()=>animation?pause():play();
  $('socClose').onclick=()=>modal.close();
  modal.onclose=pause;
  motion.onchange=()=>{if(motion.matches&&modal.open)pause()};
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&modal.open)pause()});
}
