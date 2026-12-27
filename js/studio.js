const $=id=>document.getElementById(id);
const icons={
 cap:'M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v7',
 mail:'M3 4h18v16H3zM3 5l9 8 9-8',
 pc:'M2 4h20v13H2zM12 17v4m-5 0h10',
 terminal:'M3 4h18v16H3zM6 9l3 3-3 3m6 0h5',
 globe:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3c-5 5-5 13 0 18 5-5 5-13 0-18',
 ticket:'M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4zM15 6v2m0 3v2m0 3v2',
 adjust:'M3 6h4m4 0h10M3 18h10m4 0h4M7 3h4v6H7zM13 15h4v6h-4z',
 radar:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l8-8M12 11a1 1 0 1 0 0 2 1 1 0 1 0 0-2',
 shield:'M12 2 3 6v5c0 5 5 9 9 11 4-2 9-6 9-11V6zM8 12l3 3 5-6',
 book:'M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14',
 orbit:'M3 12a9 5 0 1 0 18 0 9 5 0 1 0-18 0M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6',
 chart:'M4 20V9h3v11zM11 20V4h3v16zM18 20v-7h3v7z',
 signal:'M12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2M8 7a6 6 0 0 0 0 10M16 7a6 6 0 0 1 0 10M5 4a10 10 0 0 0 0 16M19 4a10 10 0 0 1 0 16',
 plus:'M12 4v16M4 12h16',minus:'M4 12h16',close:'M5 5l14 14M5 19 19 5',
 folder:'M3 19V5h7l2 3h9v3H6l-3 8h16l3-8h-2',
 save:'M4 3h12l5 5v13H3V3zM8 3v6h8V3M7 21v-8h10v8',
 play:'M6 4v16l14-8z',pause:'M8 5v14M16 5v14',restart:'M5 5v14M19 5v14L8 12z',
 left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
 wire:'M3 3h6v6H3zM15 15h6v6h-6zM6 9v6q0 3 3 3h6',
 log:'M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1',
 external:'M13 4h7v7M20 4 9 15M8 5H4v15h15v-4',
 library:'M3 4h18v16H3zM10 4v16',settings:'M3 4h18v16H3zM14 4v16',
 pointer:'M4 3 20 11l-7 2 5 7-3 2-5-8-5 5z',
 undo:'M9 5 3 11l6 6M3 11h11q7 0 7 8',redo:'M15 5l6 6-6 6M21 11H10q-7 0-7 8',
 cube:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10',
 fit:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6'
};
function icon(name){
  return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';
}
document.querySelectorAll('[data-icon]').forEach(el=>{
  el.setAttribute('aria-label',el.title||el.textContent);
  el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon));
});
const view=makeStudioView($('world'),pick,move);
let live=null,tracking=null,streamIndex=0;
const multiLeg=()=>Engine.streams(project).some(f=>Engine.protocols[f.protocol].length>1);
const compact=matchMedia('(max-width:900px)');
let project,events,snapshot,time=0,end=0,selected,tool='select',first=null,tab='properties';
let playing=false,frame,previous,toast,clean,undo=[],redo=[];
const node=id=>project.nodes.find(n=>n.id===id);
const linkId=l=>Engine.key(l.a,l.b);
const link=id=>project.links.find(l=>linkId(l)===id);
const name=id=>node(id)?.name||'';
const current=()=>JSON.stringify(project);
const dirty=()=>clean!==current();
function notice(message='',duration=3200){
  clearTimeout(toast);
  $('hint').textContent=message;
  if(message&&duration)toast=setTimeout(()=>notice(),duration);
}
function closeDrawers(){
  if(compact.matches){$('library').classList.add('closed');$('panel').classList.add('closed')}
}
function responsive(){
  for(const id of ['library','panel'])$(id).classList.toggle('closed',compact.matches);
}
compact.onchange=responsive;
responsive();
for(const [id,button] of [['library','Lib'],['panel','Panel']]){
  $('show'+button).onclick=()=>{closeDrawers();$(id).classList.remove('closed')};
  $('close'+button).onclick=()=>$(id).classList.add('closed');
}
function pressed(el,on){el.setAttribute('aria-pressed',on)}
function mode(next='select',from=null,keepPanel=false){
  if(live&&next!=='select')return;
  if(next!=='select'&&$('displayMode').value==='Immersive')view.setDisplay('Simulation');
  endGuide();
  tool=next;first=from;
  $('buildStart').hidden=!!project.nodes.length||next!=='select';
  pressed($('pointer'),next==='select');
  for(const id of ['wire','connect'])pressed($(id),next==='connect');
  for(const t of Engine.types)pressed($(t),next===t);
  view.follow(null);
  if(!keepPanel)closeDrawers();
  notice(next==='select'?'':next==='connect'?(first?'Select a second device':'Select two devices to connect'):'Select a spot for the '+next.toLowerCase(),0);
  draw();
}
// Follow the first exchange in the actual trace. Other packets still affect queues.
let guide=false,guideEnd=0,steps=[];
function endGuide(){
  guide=false;
  if(tab==='guide'){tab='properties';inspect()}
}
function updateJourney(){
  const available=['Campus','Office'].includes(project.environment)&&!live&&tool==='select'&&project.dst;
  $('journey').hidden=!available||!events.length;
  if(!available||!events.length)return;
  $('endTrace').hidden=!guide;
  const e=snapshot.records.get(1)?.event;
  const f=snapshot.flights.get(1);
  if(!guide){
    $('leg').textContent=name(project.src)+' → '+name(project.dst);
  }else{
    const label=f?name(f.from)+' → '+name(f.to):
      e?.type==='deliver'?'Delivered to '+name(e.detail.at(-1)):
      e?.type==='drop'?'Dropped · '+describe(e.detail):
      e?.type==='queue'?'Waiting · '+describe(e.detail):'Trace stopped';
    $('leg').textContent=label;
    const active=steps.findLastIndex(step=>step.t<=time);
    [...($('steps')?.children||[])].forEach((b,i)=>{
      b.classList.toggle('current',i===active);
      b.classList.toggle('past',i<active);
    });
  }
  const button=guide?(time>=guideEnd?'Replay':playing?'Pause':'Resume'):'Trace packet 1';
  if($('traceFirst').textContent!==button)$('traceFirst').innerHTML=icon(button==='Pause'?'pause':'play')+button;
}
$('traceFirst').onclick=()=>{
  if(guide&&time<guideEnd){setPlay(!playing);updateJourney();return}
  mode();view.reset();selected=null;
  steps=events.filter(e=>e.id===1&&['start','queue','deliver','drop'].includes(e.type));
  guideEnd=steps.at(-1)?.t??0;
  guide=true;tab='guide';time=0;
  if(!compact.matches)$('panel').classList.remove('closed');
  inspect();draw();setPlay(guideEnd>0);
};
$('endTrace').onclick=()=>{endGuide();draw()};
// Exit the full-route trace before the scene applies a single-floor view.
$('floorView').addEventListener('change',()=>{if(guide){endGuide();draw()}},true);
function setPlay(on){
  if(on&&tool!=='select')mode();
  playing=on&&(!!live||end>0);
  if(playing)view.stopPreview();
  if($('displayMode').value==='Immersive')view.redraw();
  cancelAnimationFrame(frame);
  $('play').innerHTML=icon(playing?'pause':'play');
  $('play').setAttribute('aria-label',playing?'Pause':'Play');
  $('run').innerHTML=icon(playing?'pause':'play')+(playing?'Pause':live?'Resume':'Run');
  $('dashboardPlay').textContent=playing?'Pause':'Play';
  if(guide)updateJourney();
  $('run').setAttribute('aria-label',playing?'Pause simulation':'Run simulation');
  if(live)liveStatus();
  if(playing){
    if(!live&&time>=(guide?guideEnd:end))time=0;
    previous=performance.now();
    frame=requestAnimationFrame(advance);
  }
}
function advance(now){
  const until=time+Math.max(0,now-previous)*Number($('speed').value)/(guide?480:180);
  time=live?live.advance(until):Math.min(guide?guideEnd:end,until);
  previous=now;
  if(live){
    end=time;
    if(live.done())return finishLive();
    chart();
  }
  draw();
  if(!live&&time>=(guide?guideEnd:end))setPlay(false);
  else frame=requestAnimationFrame(advance);
}
function seek(t){if(!live){if(guide&&t>guideEnd)endGuide();setPlay(false);time=Math.max(0,Math.min(t,end));draw()}}
function liveUI(){
  const on=!!live;
  document.body.classList.toggle('streaming',on);
  $('liveControls').hidden=$('liveStatus').hidden=!on;
  $('live').innerHTML=icon('signal')+(on?'End live':'Live');
  $('live').title=on?'End live and review events':'Start a live simulation';
  $('live').setAttribute('aria-label',$('live').title);
  for(const id of ['title','examples','new','open','connect','restart'])$(id).disabled=on;
  $('undo').disabled=on||!undo.length;
  $('redo').disabled=on||!redo.length;
  $('seek').hidden=$('end').hidden=on;
  $('seek').max=end;
  $('end').textContent=Number(end.toFixed(2))+' ms';
  $('play').disabled=!on&&!end;
  $('seek').disabled=!end;
  $('run').disabled=$('live').disabled=!project.dst;
  $('history').querySelector('p').textContent=on?'Live simulation paused. End live to seek through these events.':'Select an event to inspect that moment.';
  inspect();
  draw();
}
function finishLive(){
  live=null;
  setPlay(false);
  chart();
  liveUI();
  notice('Live run ended. Scrub the timeline to review it.');
}
function toggleCable(id){
  if(!live)return;
  live.toggle(id);
  if(live.done())return finishLive();
  draw();chart();
}
$('hideLive').onclick=()=>$('library').classList.add('closed');
$('live').onclick=()=>{
  if(live)return finishLive();
  mode();setPlay(false);
  live=Engine.session(project);
  events=live.events;time=end=0;
  $('switches').replaceChildren();
  for(const l of project.links){
    const b=document.createElement('button'),text=document.createElement('span'),action=document.createElement('b');
    text.textContent=name(l.a)+' ↔ '+name(l.b);
    action.dataset.toggle=linkId(l);
    b.onclick=()=>toggleCable(linkId(l));
    b.append(text,action);$('switches').append(b);
  }
  if(!compact.matches)$('library').classList.remove('closed');
  if(live.done())return finishLive();
  liveUI();chart();setPlay(true);
};
function chart(){
  const points=[[0,0]],active=new Set();
  let peak=1;
  for(const e of events){
    if(e.type==='start')active.add(e.id);
    else if(['queue','deliver','drop','arrive'].includes(e.type))active.delete(e.id);
    else continue;
    // A packet can finish one hop and start another at the same timestamp.
    if(points.at(-1)[0]===e.t)points.at(-1)[1]=active.size;
    else points.push([e.t,active.size]);
  }
  for(const [,count] of points)peak=Math.max(peak,count);
  $('trace').setAttribute('d','M0 35 '+points.map(([t,y])=>'H'+(240*t/(end||1))+'V'+(35-33*y/peak)).join(' ')+' H240 V35');
}
function liveStatus(){
  $('liveStatus').textContent=(playing?'Live':'Paused')+' · '+(project.streams.length?'Mixed':project.protocol)+' · '+(snapshot?.records.size||0)+'/'+Engine.total(project)+' sent';
}
function draw(){
  snapshot=Engine.snapshot(events,time);
  snapshot.time=time;
  snapshot.guide=guide;
  updateJourney();
  view.update(snapshot,selected,tool);
  const {delivered,lost,latency,queues,failed}=snapshot;
  window.updateOperations?.(events,time);
  $('clock').value=time.toFixed(2)+' ms';
  $('seek').value=time;
  $('delivered').innerHTML=delivered+' <small>/ '+Engine.total(project)+'</small>';
  $('loss').innerHTML=lost+' <small>dropped</small>';
  $('latency').innerHTML=(delivered?(latency/delivered).toFixed(1):'—')+' <small>ms</small>';
  const multi=multiLeg();
  $('rate').innerHTML=(time?Math.round(delivered*1000/time):0)+' <small>'+(multi?'flows/s':'pkt/s')+'</small>';
  if(live){
    liveStatus();
    for(const el of document.querySelectorAll('[data-toggle]')){
      const down=failed.has(el.dataset.toggle);
      el.textContent=down?'Restore':'Cut';
      el.classList.toggle('status',down);
    }
  }
  if($('packetInfo'))packetInfo();
  for(const attr of ['x1','x2'])$('head').setAttribute(attr,240*time/(end||1));
  for(const el of $('fields').querySelectorAll('[data-state]')){
    const id=el.dataset.state;
    el.textContent=failed.has(id)?'Down':'Q '+(queues[id]||0)+'/'+link(id).limit;
    el.style.color=failed.has(id)?'var(--red)':'var(--mint)';
  }
  if($('path')){
    const s=Engine.streams(project)[streamIndex];
    let recent;
    for(const [id,r] of snapshot.records){
      if(Engine.streamFor(project,id)===s&&(!recent||r.event.t>=recent.event.t))recent=r;
    }
    $('path').textContent=recent?.path?.map(name).join(' → ')||'No route';
  }
  if($('dashboard').open)renderDashboard();
}
function refresh(){
  guide=false;tracking=null;
  if(tab==='guide')tab='properties';
  if(tab==='packet')tab='properties';
  setPlay(false);
  events=Engine.run(project);
  end=events.at(-1)?.t||0;
  time=Math.min(time,end);
  $('environment').value=project.environment;
  streamIndex=Math.min(streamIndex,project.streams.length);
  view.build(project);
  $('title').value=project.name;
  $('seek').max=end;
  $('end').textContent=end+' ms';
  const count=(n,unit)=>n+' '+unit+(n===1?'':'s');
  $('counts').textContent=count(project.nodes.length,'device')+' · '+count(project.links.length,'link');
  $('undo').disabled=!undo.length;$('redo').disabled=!redo.length;
  $('seek').disabled=$('play').disabled=!end;
  $('run').disabled=$('live').disabled=!project.dst;
  const multi=multiLeg();
  $('deliveredTitle').textContent=multi?'Completed':'Delivered';
  $('lossTitle').textContent=multi?'Failed flows':'Packet loss';
  $('latencyTitle').textContent=multi?'Avg. duration':'Avg. delivery';
  $('outgoing').textContent=project.streams.length?'Mixed':project.protocol==='Burst'?'Packet':project.protocol;
  $('reply').hidden=!multi;
  $('save').title=dirty()?'Save changes to JSON':'Download project JSON';
  chart();inspect();mode('select',null,true);
  if(!project.nodes.length)return;
  if(!project.dst)notice('Add a second device, then choose Network cable.');
  else if(project.dst&&!events.some(e=>e.type==='route'))notice('No route. Connect the source and destination or check failed links.');
}
function change(edit){
  if(live)return notice('End live before editing the project.');
  const before=current();
  edit();
  if(before===current()){inspect();draw();return}
  Engine.validate(project);
  undo.push(before);
  if(undo.length>80)undo.shift();
  redo=[];
  refresh();
}
function restore(from,to){
  if(live||!from.length)return;
  to.push(current());project=JSON.parse(from.pop());
  if(!node(selected)&&!link(selected))selected=null;
  refresh();
}
function load(p,initial=false){
  Engine.upgrade(p);
  Engine.validate(p);
  if(!initial&&dirty()&&!confirm('Discard unsaved edits and replace this project?'))return;
  if(!initial&&$('displayMode').value==='Immersive')view.setDisplay('Simulation');
  project=p;streamIndex=0;
  clean=current();undo=[];redo=[];
  selected=p.nodes.find(n=>n.type==='Router')?.id||p.nodes[0]?.id;
  tab='properties';time=initial?11:0;
  closeDrawers();refresh();view.reset();return true;
}
function space(pos,except){
  const candidate={...node(except),...pos};
  return !project.nodes.some(n=>n.id!==except&&Math.hypot(n.x-pos.x,n.z-pos.z)<2.35&&
    (project.environment!=='Campus'||Campus.level(n)===Campus.level(candidate)));
}
function blockedSpot(pos){
  if(project.environment!=='Campus')return false;
  if(Campus.inLiftBay(pos))notice('Keep the elevator landing clear.');
  else if(view.focusedFloor&&(pos.x< -11.5||pos.x>-.5||Math.abs(pos.z)>4))
    notice('Choose a spot on this floor or select All floors to build elsewhere.');
  else return false;
  return true;
}
function add(type,pos){
  if(live)return;
  if(project.nodes.length>=40)return notice('This project already has 40 devices.');
  if(blockedSpot(pos))return;
  if(!space(pos))return notice('Choose a spot farther from the other devices.');
  const id=Math.max(0,...project.nodes.map(n=>n.id))+1;
  selected=id;tab='properties';
  change(()=>{
    project.nodes.push({id,type,...pos,ip:Engine.nextIP(project.nodes),name:type+' '+String(id).padStart(2,'0')});
    if(!project.src)project.src=id;
    else if(!project.dst)project.dst=id;
  });
}
function move(id,pos){
  if(live)return notice('End live to move hardware.');
  if(blockedSpot(pos))return;
  if(!space(pos,id))return notice('Devices need more space.');
  selected=id;tab='properties';
  change(()=>Object.assign(node(id),pos));
}
function pick(kind,id,pos){
  endGuide();
  if(kind==='packet'){
    tracking=id;tab='packet';
    view.follow(id);inspect();draw();
    if(!compact.matches)$('panel').classList.remove('closed');
    return;
  }
  if(Engine.types.includes(tool)){
    if(kind==='ground')add(tool,pos);
    else notice('Select an empty spot on the grid.');
    return;
  }
  if(tool==='connect'){
    if(kind!=='device')return notice('Select a device to connect.');
    if(!first){selected=id;mode('connect',id);inspect();draw();return}
    if(id===first)return notice('Choose another device.');
    if(link(Engine.key(first,id)))return notice('Already connected. Choose another device.');
    if(project.links.length>=100)return notice('This project already has 100 cables.');
    selected=Engine.key(first,id);tab='properties';
    change(()=>project.links.push(Engine.cable(first,id)));
    return;
  }
  selected=id;tab='properties';view.follow(null);inspect();draw();
}
function removeSelected(){
  change(()=>{
    if(node(selected)){
      project.streams=project.streams.filter(s=>s.src!==selected&&s.dst!==selected);
      project.nodes=project.nodes.filter(n=>n.id!==selected);
      project.links=project.links.filter(l=>l.a!==selected&&l.b!==selected);
      if(project.src===selected)project.src=project.dst;
      if(project.dst===selected||project.dst===project.src)project.dst=project.nodes.find(n=>n.id!==project.src)?.id??null;
    }else project.links=project.links.filter(l=>linkId(l)!==selected);
    selected=null;
  });
}
for(const type of Engine.types){
  const b=document.createElement('button'),thumb=document.createElement('canvas');
  b.id=type;b.draggable=true;
  thumb.width=174;thumb.height=144;
  view.thumbnail(type,thumb);
  b.append(thumb,type);$('devices').append(b);
  b.onclick=()=>mode(tool===type?'select':type);
  b.ondragstart=e=>{
    $('buildStart').hidden=true;
    e.dataTransfer.setData('text/plain',type);e.dataTransfer.effectAllowed='copy';
  };
  b.ondragend=()=>{$('buildStart').hidden=!!project.nodes.length||tool!=='select'};
}
$('scene').ondragover=e=>e.preventDefault();
$('scene').ondrop=e=>{
  e.preventDefault();
  if($('displayMode').value==='Immersive')return notice('Exit Immersive to drop a device.');
  const type=e.dataTransfer.getData('text/plain');
  if(Engine.types.includes(type))add(type,view.position(e.clientX,e.clientY));
};

function packetInfo(){
  const record=snapshot.records.get(tracking);
  $('packetInfo').hidden=!record;
  $('notSent').hidden=!!record;
  if(!record)return;
  const e=record.event;
  const s=Engine.streamFor(project,tracking);
  const [phase,reverse]=Engine.protocols[s.protocol][e.phase||0];
  const src=node(reverse?s.dst:s.src),dst=node(reverse?s.src:s.dst);
  const status={start:'In transit',deliver:'Delivered',drop:'Dropped',queue:'Queued'};
  $('phase').textContent=phase;
  $('packetState').textContent=status[e.type]||e.type;
  $('fromIP').textContent=src.ip;
  $('toIP').textContent=dst.ip;
  const finished=e.type==='deliver'||e.type==='drop';
  $('duration').textContent=((finished?e.t:time)-record.born).toFixed(2)+' ms';
  $('packetRoute').textContent=e.detail==='No route'?'No route':record.path?.map(name).join(' → ')||'—';
  $('reason').textContent=e.type==='drop'?describe(e.detail):'';
  if($('exchange'))for(const [i,el] of [...$('exchange').children].entries()){
    el.classList.toggle('current',i===e.phase);
    el.classList.toggle('complete',i<e.phase||e.type==='deliver');
  }
}
function describe(detail){
  return Array.isArray(detail)?detail.map(name).join(' → '):detail.replace(/^(\d+)-(\d+)/,(_,a,b)=>name(+a)+' ↔ '+name(+b));
}
function inspect(){
  pressed($('properties'),tab==='properties');
  pressed($('traffic'),tab==='traffic');
  const host=$('fields');
  host.replaceChildren();
  function el(tag,text='',parent=host,cls=''){
    const item=document.createElement(tag);
    item.textContent=text;item.className=cls;parent.append(item);return item;
  }
  function action(text,fn,parent=host,cls=''){
    const b=el('button',text,parent,cls);b.onclick=fn;return b;
  }
  function row(text,value,parent=host){
    const r=el('div','',parent,'row');el('span',text,r);return el('b',value,r);
  }
  function field(label,obj,k,min,max,options,parent=host){
    const holder=el('label',label,parent);
    const input=el(options?'select':'input','',holder);
    input.disabled=!!live;
    input.setAttribute('aria-label',label);
    if(options)for(const [id,text] of options)input.add(new Option(text,id));
    else if(min!=null){input.type='number';input.min=min;input.max=max;input.step=1}
    else input.maxLength=32;
    input.value=obj[k]??(k==='floor'?1:'');
    input.onchange=()=>{
      let value=input.value.trim();
      if(k==='ip'&&(!Engine.validIP(value)||project.nodes.some(n=>n!==obj&&n.ip===value))){
        input.value=obj.ip;
        return notice('Use a unique unicast IPv4 address, such as 192.168.1.40.');
      }
      if(k==='fail'&&!value)value=null;
      else if(!value||!input.checkValidity()){
        input.value=obj[k]??'';
        return notice(min==null?'Enter a name.':'Use a whole number from '+min+' to '+max+'.');
      }else if(!['name','protocol','ip','medium'].includes(k))value=Number(value);
      if(k==='floor'){
        if(Campus.inLiftBay(obj)||!space({...obj,floor:value},obj.id)){
          input.value=obj.floor??1;
          return notice('Move the device to a clear spot before changing floors.');
        }
        if(view.focusedFloor)$('floorView').value=String(value);
      }
      change(()=>{
        if(k==='src'&&obj.dst===value)obj.dst=obj.src;
        if(k==='dst'&&obj.src===value)obj.src=obj.dst;
        obj[k]=value;
      });
    };
  }
  const n=node(selected),l=link(selected);
  if(tab==='guide'){
    el('h2','Packet 1');
    el('p','Select a step to pause there. Other packets still share the cables.');
    const list=el('div');list.id='steps';
    for(const e of steps){
      const flight=e.type==='start'?Engine.snapshot(events,e.t).flights.get(1):null;
      const heading=flight?name(flight.from)+' → '+name(flight.to):
        e.type==='deliver'?'Delivered to '+name(e.detail.at(-1)):
        (e.type==='queue'?'Queued · ':'Dropped · ')+describe(e.detail);
      const b=action(heading,()=>seek(e.t),list);
      const subtitle=flight?view.area(flight.to):e.type==='deliver'?view.area(e.detail.at(-1)):'';
      el('small',e.t+' ms'+(subtitle?' · '+subtitle:''),b);
    }
    action('Show all packets',()=>{endGuide();draw()});
  }else if(tab==='packet'){
    const s=Engine.streamFor(project,tracking);
    el('h2',s.protocol+' #'+tracking);
    el('p','This transfer has not started.').id='notSent';
    const info=el('div');info.id='packetInfo';
    for(const [label,id] of [['Message','phase'],['State','packetState'],['From','fromIP'],['To','toIP'],['Elapsed','duration']])row(label,'',info).id=id;
    if(['TCP','UDP'].includes(s.protocol))row('Service port',s.port,info);
    if(Engine.protocols[s.protocol].length>1){
      const list=el('ol','',info);list.id='exchange';
      for(const [label] of Engine.protocols[s.protocol])el('li',label,list);
    }
    el('h3','Message route',info);
    el('div','',info,'status').id='packetRoute';
    el('p','',info,'danger').id='reason';
    action('Reset camera',()=>view.reset());
  }else if(tab==='traffic'){
    el('h2','Traffic flow');
    if(project.nodes.length<2){el('p','Place at least two devices to send traffic.');return}
    const devices=project.nodes.map(n=>[n.id,n.name+' · '+n.ip]);
    const streams=Engine.streams(project),s=streams[streamIndex];
    const controls=el('div','',host,'pair'),selector=el('select','',controls);
    selector.setAttribute('aria-label','Traffic stream');
    streams.forEach((f,i)=>selector.add(new Option('Stream '+(i+1)+' · '+f.protocol,i)));
    selector.value=streamIndex;
    selector.onchange=()=>{streamIndex=+selector.value;inspect();draw()};
    if(!live){
      const addStream=action('Add',()=>change(()=>{
        const src=project.nodes.find(n=>n.id!==s.src&&n.id!==s.dst&&n.type==='Computer')?.id||s.dst;
        project.streams.push({src,dst:src===s.dst?s.src:s.dst,protocol:'ICMP',count:6,spacing:5,port:8080});
        streamIndex=project.streams.length;
      }),controls);
      addStream.disabled=streams.length>=6;
    }
    field('Protocol',s,'protocol',null,null,[['Burst','Burst · original'],['UDP','UDP · datagrams'],['ICMP','ICMP · echo'],['TCP','TCP · handshake + data']]);
    if(['TCP','UDP'].includes(s.protocol))field('Service port',s,'port',1,65535);
    field('Source',s,'src',null,null,devices);
    field('Destination',s,'dst',null,null,devices);
    const pair=el('div','',host,'pair');
    field(Engine.protocols[s.protocol].length>1?'Flows':'Packets',s,'count',1,100,null,pair);
    field('Gap (ms)',s,'spacing',1,20,null,pair);
    el('h3','Last route');
    el('div','',host,'status').id='path';
    el('p',({
      Burst:'Dijkstra selects a route at injection. Computers and servers can only be endpoints.',
      ICMP:'Each request triggers an echo reply. Duration measures the round trip.',
      UDP:'Each datagram travels one way. No acknowledgement or retry.',
      TCP:'Each flow models a handshake, one data message and a final ACK. Loss ends the flow without a retry.'
    })[s.protocol]);
    if(!live&&streamIndex)action('Remove stream',()=>change(()=>project.streams.splice(streamIndex-1,1)),host,'danger');
  }else if(n){
    el('h2',n.type);
    if(n.type==='Router'&&view.available)action('Explore interior',()=>{closeDrawers();view.interior(n.id)});
    field('Device name',n,'name');
    if(project.environment==='Campus'){
      if(Campus.main(n))field('Floor',n,'floor',null,null,Campus.floors.map((name,i)=>[i+1,(i+1)+' · '+name]));
      else row('Building',view.area(n.id));
    }
    field('IPv4 address',n,'ip');
    const role=n.id===project.src?'Source':n.id===project.dst?'Destination':['Computer','Server'].includes(n.type)?'Endpoint':'Forwarder';
    row('Traffic role',role);
    const pair=el('div','',host,'pair');
    for(const k of ['src','dst']){
      const b=action(k==='src'?'Set source':'Set target',()=>change(()=>{
        const other=k==='src'?'dst':'src';
        if(project[other]===n.id)project[other]=project[k];
        project[k]=n.id;
      }),pair);
      b.disabled=!!live||project[k]===n.id||project.nodes.length<2;
    }
    const adjacent=project.links.filter(l=>l.a===n.id||l.b===n.id);
    el('h3','Connections ('+adjacent.length+')');
    for(const [port,l] of adjacent.entries()){
      const b=action('',()=>pick('link',linkId(l)),host,'connection');
      el('span','P'+(port+1)+' · '+name(l.a===n.id?l.b:l.a),b);
      el('small','',b).dataset.state=linkId(l);
    }
    if(!live){
      action('Connect cable',()=>mode('connect',n.id));
      action('Remove device',removeSelected,host,'danger');
    }
  }else if(l){
    el('h2',l.medium==='Wi-Fi'?'Wireless link':'Network cable');
    const port=id=>'P'+(project.links.filter(k=>k.a===id||k.b===id).indexOf(l)+1);
    el('p',name(l.a)+' '+port(l.a)+' ↔ '+name(l.b)+' '+port(l.b));
    row('Waiting packets','').dataset.state=linkId(l);
    if(live)action('',()=>toggleCable(linkId(l))).dataset.toggle=linkId(l);
    field('Link type',l,'medium',null,null,[['Ethernet','Ethernet · copper'],['Fiber','Fiber optic'],['Wi-Fi','Wi-Fi · wireless']]);
    field('Capacity (packets/s)',l,'rate',null,null,Engine.rates.map(r=>[r,r]));
    const pair=el('div','',host,'pair');
    field('Delay (ms)',l,'ms',1,100,null,pair);
    field('Queue slots',l,'limit',0,32,null,pair);
    field('Fail at (ms)',l,'fail',0,9999);
    if(live)return;
    el('p','Leave blank for no failure. Set 0 to disable this link from the start.');
    action(l.fail===null?'Fail at current time':'Clear failure',()=>change(()=>l.fail=l.fail===null?Math.min(9999,Math.floor(time)):null));
    action(l.medium==='Wi-Fi'?'Remove link':'Remove cable',removeSelected,host,'danger');
  }else{
    el('h2','Network');
    el('p','Select a device or cable on the grid to edit it. Drag the grid to orbit the camera.');
    for(const n of project.nodes)action(n.name,()=>pick('device',n.id));
  }
}
$('traffic').onclick=()=>{endGuide();tab='traffic';view.follow(null);inspect();draw()};
$('properties').onclick=()=>{endGuide();tab='properties';view.follow(null);inspect();draw()};
$('view').onclick=()=>{
  const top=view.toggle();
  pressed($('view'),top);
  $('view').title=top?'Switch to 3D view':'Switch to overhead view';
  $('view').setAttribute('aria-label',$('view').title);
};
$('displayMode').onchange=e=>{
  const next=e.target.value;
  if(tool!=='select')mode();
  closeDrawers();graphicsPanel(false);view.setDisplay(next);
  $(next==='Blueprint'?'blueprint':'world').focus({preventScroll:true});
};
$('leaveWalk').onclick=()=>view.setDisplay('Simulation');
function graphicsPanel(open){
  $('graphics').hidden=!open;
  $('graphicsButton').setAttribute('aria-expanded',open);
}
$('graphicsButton').onclick=()=>graphicsPanel($('graphics').hidden);
$('closeGraphics').onclick=()=>graphicsPanel(false);
document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('#graphics,#graphicsButton'))graphicsPanel(false);
});
function qualityNote(){
  $('qualityNote').textContent={
    Low:'Reduced resolution and simple lighting.',
    Medium:'Furnished rooms, textured surfaces and task lighting.',
    High:'Soft shadows, detailed rack ports and leafy trees.',
    Ultra:'Denser foliage, sharper shadows and higher resolution.'
  }[view.config.quality];
}
for(const [id,key] of [['quality','quality'],['lighting','light'],['showLabels','labels'],['showGlow','glow'],['showArms','arms']]){
  const el=$(id),prop=el.type==='checkbox'?'checked':'value';
  el[prop]=view.config[key];
  el.onchange=()=>{if(key==='light'){CampusLife.d.cycle=false;CampusLife.save()}view.config[key]=el[prop];qualityNote();view.configure(key)};
}
qualityNote();
$('zoomIn').onclick=()=>view.scale(1.2);
$('zoomOut').onclick=()=>view.scale(1/1.2);
$('fit').onclick=()=>view.reset();
$('pointer').onclick=()=>mode();
$('connect').onclick=$('wire').onclick=()=>mode(tool==='connect'?'select':'connect');
$('undo').onclick=()=>restore(undo,redo);
$('redo').onclick=()=>restore(redo,undo);
$('run').onclick=()=>{
  endGuide();
  if(!playing&&!live){
    events=Engine.run(project);
    end=events.at(-1)?.t||0;
    $('seek').max=end;$('end').textContent=end+' ms';
    $('seek').disabled=$('play').disabled=!end;
    time=0;chart();draw();
  }
  setPlay(!playing);
};
$('play').onclick=()=>setPlay(!playing);
$('restart').onclick=()=>seek(0);
$('seek').oninput=e=>seek(+e.target.value);
$('title').onchange=e=>{
  const value=e.target.value.trim()||project.name;
  change(()=>project.name=value);
  e.target.value=value;
};
function loadExample(value){
  if(value==='soc')openOperations();
  else if(value==='security')openSecurity();
  else if(Object.hasOwn(IncidentLibrary.titles,value))openSecurity(value);
  else if(value)load(Engine.example(value));
}
$('chooseDevice').onclick=()=>mode('Computer');
$('starter').onclick=()=>{
  const starter=Engine.example('starter');
  selected=1;
  change(()=>Object.assign(project,{nodes:starter.nodes,links:starter.links,src:starter.src,dst:starter.dst,spacing:starter.spacing}));
  view.reset();
  notice('Press Run to send packets from My PC through the gateway to the web server.');
};
$('new').onclick=()=>load(Engine.example('blank'));
$('open').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  const file=e.target.files[0];
  if(!file)return;
  e.target.value='';
  try{
    if(file.size>256000)throw Error();
    load(JSON.parse(await file.text()));
  }catch{notice('Cannot open project. Choose a valid PacketVerse JSON file.')}
};
$('save').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(project,null,2)],{type:'application/json'}));
  a.download=project.name.replace(/[^a-z0-9_-]+/gi,'-')+'.json';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  clean=current();notice('Project exported to JSON.');
};
$('log').onclick=()=>{
  setPlay(false);
  $('rows').replaceChildren();
  if(!events.length)$('rows').textContent='Connect two devices to simulate traffic.';
  for(const {t,id,type,detail,value,phase} of events){
    const button=document.createElement('button'),stamp=document.createElement('time');
    stamp.textContent=t+' ms';
    const info=describe(detail);
    const suffix=['deliver','route'].includes(type)?' · '+value+' ms':type==='start'?' · arrives at '+value+' ms':'';
    const s=Engine.streamFor(project,id);
    const message=phase===undefined?'':s.protocol+' '+Engine.protocols[s.protocol][phase][0]+' · ';
    button.append(stamp,(id?'#'+id+' ':'')+message+type+' '+info+suffix);
    button.disabled=!!live;
    button.onclick=()=>{
      $('history').close();closeDrawers();
      endGuide();if(id){tracking=id;tab='packet';view.follow(null);inspect()}
      seek(t);
    };
    $('rows').append(button);
  }
  $('history').showModal();
};
$('closeLog').onclick=()=>$('history').close();
window.addEventListener('beforeunload',e=>{if(dirty()){e.preventDefault();e.returnValue=''}});
document.addEventListener('keydown',e=>{
  if(document.body.classList.contains('onShift'))return;
  if(document.querySelector('dialog[open]')||e.altKey)return;
  if(e.key==='Escape'&&!$('graphics').hidden){graphicsPanel(false);return}
  if(e.key==='Escape'&&$('displayMode').value==='Immersive')return view.setDisplay('Simulation');
  if(e.target.matches('input,select'))return;
  if(e.ctrlKey||e.metaKey){
    if(e.key.toLowerCase()==='z'){e.preventDefault();$(e.shiftKey?'redo':'undo').click()}
    if(e.key.toLowerCase()==='y'){e.preventDefault();$('redo').click()}
    if(e.key.toLowerCase()==='s'){e.preventDefault();$('save').click()}
    return;
  }
  if(e.key==='Escape'||e.key==='v')mode();
  if(e.key==='c')$('connect').click();
  if(e.key==='Delete'&&selected)removeSelected();
  if(e.code==='Space'&&!e.target.matches('button')){e.preventDefault();$('play').click()}
});
$('environment').onchange=e=>{
  endGuide();
  project.environment=e.target.value;
  view.environment();draw();
};
$('tour').onclick=()=>view.tour();
$('metricsButton').onclick=()=>{renderDashboard();$('dashboard').showModal()};
$('closeData').onclick=()=>$('dashboard').close();
$('dashboardPlay').onclick=()=>{setPlay(!playing);renderDashboard()};
load(Engine.example(location.hash==='#sandbox'?'sandbox':'campus'),true);
if(location.hash==='#walk')view.setDisplay('Immersive');
if(location.hash==='#blueprint')view.setDisplay('Blueprint');
if(!view.available){
  view.setDisplay('Blueprint');
  for(const option of $('displayMode').options)option.disabled=option.value!=='Blueprint';
  $('tour').disabled=true;
  notice('WebGL unavailable. Using Blueprint.');
}


function renderDashboard(){
  $('period').textContent=project.name+' · '+time.toFixed(2)+' ms';
  $('dashboardPlay').textContent=playing?'Pause':'Play';
  $('dashboardPlay').disabled=!live&&!end;
  const streams=Engine.streams(project);
  const totals=new Map(streams.map(s=>[s,{sent:0,done:0,lost:0,delay:0}]));
  const data=new Map(project.links.map(l=>[linkId(l),{starts:0,peak:0,busy:0,until:0,service:1000/l.rate}]));
  for(const [id,r] of snapshot.records){
    const value=totals.get(Engine.streamFor(project,id));
    value.sent++;
    if(r.event.type==='deliver'){value.done++;value.delay+=r.event.value}
    if(r.event.type==='drop')value.lost++;
  }
  for(const e of events){
    if(e.t>time)break;
    const d=data.get(e.detail);
    if(!d)continue;
    if(e.type==='queue')d.peak=Math.max(d.peak,e.value);
    if(e.type==='start'){
      d.starts++;d.until=Math.min(time,e.t+d.service);d.busy+=d.until-e.t;
    }
    if(e.type==='fail'&&d.until>e.t){d.busy-=d.until-e.t;d.until=e.t}
  }
  function table(id,rows){
    const body=$(id);
    while(body.rows.length>rows.length)body.deleteRow(-1);
    rows.forEach(({cells,select,load},i)=>{
      const tr=body.rows[i]||body.insertRow();
      cells.forEach((v,j)=>{
        const td=tr.cells[j]||tr.insertCell();
        if(j===0&&!td.firstChild)td.append(document.createElement('button'));
        const el=j===0?td.firstChild:td;
        if(j===0)el.onclick=()=>{$('dashboard').close();closeDrawers();$('panel').classList.remove('closed');select()};
        if(el.textContent!==String(v))el.textContent=v;
        if(j===cells.length-1&&load!==undefined)td.style.setProperty('--busy',load+'%');
      });
    });
  }
  table('flowData',streams.filter(s=>s.dst).map((s,i)=>{
    const d=totals.get(s);
    return {cells:[name(s.src)+' → '+name(s.dst),s.protocol,d.sent,d.done,d.lost,d.done?(d.delay/d.done).toFixed(1)+' ms':'—'],
      select:()=>{streamIndex=i;$('traffic').click()}};
  }));
  table('linkData',project.links.map(l=>{
    const k=linkId(l),d=data.get(k),load=time?Math.round(100*d.busy/time):0;
    return {load,cells:[name(l.a)+' ↔ '+name(l.b),l.medium,d.starts,
      snapshot.failed.has(k)?'Down':(snapshot.queues[k]||0)+' / '+l.limit,d.peak,load+'%'],select:()=>pick('link',k)};
  }));
}

