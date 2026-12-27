// The editor keeps its project, history and playback cursor while the shift borrows the 3D view.
const Career=(()=>{
  const pc=$('desktop'),main=$('pcWindow'),key='pv-service-shift-v1';
  let desk,station,near,selectedMail,app,oldDisplay,playingTrace,active=false,local=true;
  const it=6,core=4;
  const current=()=>desk.state.active;
  const job=()=>desk.tickets[current()];
  const target=()=>job()?.fault==='fiber'?core:job()?.host;
  const done=i=>desk.state.closed.includes(i);
  const worklist=()=>desk.worklist(Academy.promotion().points);
  const ticketNo=i=>'#'+(1001+i);
  const readable=id=>desk.node(id).name;
  const employee=id=>desk.tickets.find(t=>t.host===id);
  const queue=()=>worklist().available;
  function visible(available=queue()){return [...available,...desk.state.closed.slice().reverse()]}
  const request=(id,available)=>visible(available).find(i=>desk.tickets[i].host===id);
  const thanks={
    1:'The proofing site is back. I can show the client the new designs. Thank you!',
    7:'The preview just opened! Thanks for getting me back to drawing.',
    8:'The review files are loading again. Thanks for saving our meeting.',
    9:'I can open the support queue again. Thanks for helping me help everyone else.',
    10:'The dashboard is updating again. Thanks for getting us back online.'
  };
  function guide(){
    if(!job()){window.RouteGuide?.set(null);return}
    const ready=desk.test(job().host).ok;
    window.RouteGuide?.set(ready?it:target(),ready?'Verify at IT desk':'Visit '+readable(target()));
  }
  function briefing(step){
    const first=desk.tickets[1];
    const stages=[
      ['Welcome to PacketVerse!','You’re hired as our newest IT trainee. Students here study networking and computer science. Your job is to keep their computers connected.','Meet your team'],
      ['Ben Ortiz · Systems administrator','Welcome aboard! I’m Ben. We work at the IT desk on floor one. Mail brings you requests, Network lets you fix a connection and Browser tests the result. You can always return here to check your work.','Read the first request'],
      ['James needs a hand',first.body,'Accept and visit Art PC'],
      ['Find the missing link','You’re upstairs in Design. The Ethernet cable came loose during the move. The dark socket means this PC can’t send packets to the floor switch. Plug the cable back in.','Connect cable'],
      ['The link is back','A green light means the cable is connected. Now test whether the computer can actually load the campus website.','Test website'],
      ['Website loaded','The server across the street replied. Return to IT to run an independent check and close the ticket.','Return and verify'],
      ['First ticket closed','James Wilson · “'+thanks[first.host]+'”','Continue training']
    ];
    const [heading,copy,action]=stages[step];
    desk.state.orientation=step;persist();
    pc.classList.add('guided');
    main.replaceChildren();
    const sheet=el('section',main,'','pcSheet orientation');
    el('b',sheet,'FIRST SHIFT   /   '+(step+1)+' OF 7','good');
    const meter=el('progress',sheet);meter.max=7;meter.value=step+1;
    el('h2',sheet,heading);el('p',sheet,copy);
    if(step===3||step===4)explain(sheet,'Ethernet','Switch','Packet');
    if(step===3||step===4)socketPanel(sheet,false,step===3,step===3?()=>next.click():null);
    if(step===5)comparison(sheet,first.host,desk.inspect(first.host));
    if(step===6){
      el('strong',sheet,Academy.promotion().title+' · '+Academy.score(),'good');
      el('p',sheet,'Networking XP · 100 XP earned. Next up · Help Student Services print an ID.');
    }
    const next=button(sheet,action,()=>{
      if(step===0&&view.available){$('places').value='14';$('places').onchange()}
      if(step===1&&view.available)view.visit(it);
      if(step===2){if(!desk.accept(1))return;selectedMail=1;guide();visit(first.host,true)}
      if(step===3){desk.repair(first.host,'patch');guide();scene()}
      if(step===4&&!desk.test(first.host).ok)return render('wire');
      if(step===5){visit(it,true);if(!desk.resolve())return render('mail');guide();hud()}
      if(step===6){endBriefing();selectedMail=queue()[0];return render('fieldwork')}
      briefing(step+1);
    },'primary','right');
    if(step<6)button(sheet,'Skip orientation',()=>{endBriefing();visit(station,true)});
    next.focus();
  }
  function endBriefing(){
    desk.state.introduced=true;desk.state.orientation=null;persist();
  }
  function benefits(parent){
    const {title,points,next,available,goal}=Academy.promotion();
    el('h2',parent,title+' · '+points+' promotion points');
    if(next){
      const meter=el('progress',parent);meter.max=next[0];meter.value=points;
      el('p',parent,goal);
    }
    el('p',parent,'Each XP counts as one point. File each certificate once for 75 extra points. You keep the certificate. Fiber jobs unlock at 300 points and combined repairs at 600.');
    button(parent,'Promotion review',()=>StaffDesk.open('review'));
    if(available.length)button(parent,'File '+available.length+' certificate(s) · +'+available.length*75+' points',()=>{Academy.file();render('report')},'primary');
    if(view.available)button(parent,'Visit Byte Café',()=>{stand();$('places').value='16';$('places').onchange()});
  }
  const desktopApps=[['mail','Mail'],['wire','Network'],['terminal','Terminal'],['globe','Browser'],['chart','Monitor'],['folder','Files'],['shield','Security']];
  function el(tag,parent,text='',cls=''){
    const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e;
  }
  function button(parent,label,fn,cls='',symbol){
    const e=el('button',parent,label,cls);e.type='button';e.onclick=fn;
    if(symbol)e.insertAdjacentHTML('afterbegin',icon(symbol));
    return e;
  }
  function row(parent,k,v){
    const e=el('div',parent,'','pcRow');el('span',e,k);el('b',e,v);return e;
  }
  function persist(){
    try{localStorage.setItem(key,desk.save())}catch{local=false}
  }
  function resume(){
    let saved;
    try{saved=JSON.parse(localStorage.getItem(key))}catch{local=false}
    desk=makeServiceDesk(Engine,saved);
    selectedMail=current()??queue()[0]??0;
    if(selectedMail<0)selectedMail=0;
  }
  function hud(){
    const count=desk.state.closed.length;
    Academy.credit(desk.state.closed);
    for(const i of desk.state.closed)CampusLife.record('repair-'+i,'Resolved '+ticketNo(i)+' · '+desk.tickets[i].subject);
    const next=queue()[0];
    const goal=job()?ticketNo(current())+'  ·  '+job().subject:
      done(1)&&Fieldwork.resume(count)?'IT desk · '+Fieldwork.status():
      next===undefined?'Shift complete':'IT desk · Next '+ticketNo(next);
    $('shiftGoal').textContent=goal+' · '+Academy.score();
    $('goJob').hidden=!job();
    if(job())$('goJob').textContent='Visit '+readable(target());
    $('shiftScore').textContent=Academy.promotion().title+' · '+Academy.score();
    $('pcStatus').textContent=local?'Shift saved on this device':'Storage unavailable. Keep this page open.';
  }
  function scene(time=0,trace=[]){
    if(!view.available)return;
    const state=Engine.snapshot(trace,time);
    state.tracing=trace.length>0&&time<trace.at(-1).t;
    for(const l of desk.network.links)if(l.fail===0)state.failed.add(linkId(l));
    state.time=time;
    view.update(state,null,'select');
    return state;
  }
  function stopTrace(){
    cancelAnimationFrame(playingTrace);
    $('shiftMessage').textContent='';
  }
  function playback(id){
    const result=desk.test(id);
    if(!result.ok)return;
    view.stopPreview?.();
    stand();stopTrace();
    const t0=performance.now();
    function tick(now){
      const t=Math.min(result.ms,Math.max(0,(now-t0)/90));
      const hop=scene(t,result.events).flights.get(1);
      const message=$('shiftMessage');
      if(t===result.ms)message.textContent='Website delivered in '+result.ms+' ms';
      else if(hop){
        const label=Engine.protocols.TCP[hop.phase][0]+' · '+readable(hop.from)+' → '+readable(hop.to);
        if(message.textContent!==label)message.textContent=label;
      }
      if(t<result.ms)playingTrace=requestAnimationFrame(tick);
    }
    playingTrace=requestAnimationFrame(tick);
  }
  function nearby(camera){
    const pos=camera.position,heading=camera.rotation.y;
    const dist=n=>Math.hypot(pos.x-n.x,pos.z-n.z);
    const facing=n=>((pos.x-n.x)*Math.sin(heading)+(pos.z-n.z)*Math.cos(heading))/dist(n);
    const options=desk.network.nodes.filter(n=>(n.type==='Computer'||n.id===core)&&
      Math.abs(pos.y-1.86-Campus.level(n))<.05&&pos.z<Campus.stairs.front&&
      (n.id===core?pos.x>Campus.crossing.server:pos.x< -4.1)&&dist(n)<3.12&&facing(n)>.44);
    const score=n=>dist(n)-3*facing(n);
    const next=options.sort((a,b)=>score(a)-score(b))[0]?.id||null;
    if(near===next)return;
    near=next;
    $('usePC').hidden=!near;
    if(near)$('usePC').textContent='E  ·  Use '+readable(near);
  }
  function mail(n){
    const {available,status}=worklist();
    if(n.id===it)return {title:'IT service desk',subtitle:'Inbox   /   '+available.length+' current',
      rows:visible(available).slice(0,5).map(j=>[ticketNo(j)+'   '+desk.tickets[j].subject,status(j)])};
    const i=request(n.id,available);
    if(i===undefined)return {title:employee(n.id).user,subtitle:n.name+'   /   '+n.ip,rows:[['No current tickets','']]};
    const t=desk.tickets[i],replies=desk.state.threads[i].filter(m=>!m.staff).length;
    return {title:t.user,subtitle:n.name+'   /   '+n.ip,rows:[
      [t.subject,status(i)],['Mail from IT',replies+' received'],
      ['Ethernet',desk.link(n.id).fail===0?'Offline':'Connected']]};
  }
  const shiftView={nearby,select,mail,obscured:id=>near&&near!==id};
  function select(kind,id){
    if(kind!=='device')return;
    if(id===near)open(id);
    else if(desk.node(id).type==='Computer'||id===core)visit(id);
  }
  function visit(id,enter=false){
    stand();
    if(view.available)view.visit(id);
    if(enter||!view.available)open(id);
  }
  function start(campus=false){
    if(active)return;
    setPlay(false);closeDrawers();graphicsPanel(false);
    if($('tour').getAttribute('aria-pressed')==='true')view.tour();
    oldDisplay=$('displayMode').value;
    resume();active=true;near=null;
    document.body.classList.add('onShift');
    $('shift').hidden=false;$('usePC').hidden=true;
    if(view.available){
      view.build(desk.network,shiftView);
      view.setDisplay('Immersive');
      scene();
      view.visit(it);
    }
    hud();guide();
    if(campus===true){
      if(!view.available)return Academy.open();
      $('places').value='7';$('places').onchange();
      $('shiftGoal').textContent='Follow the mint lights to the academy · '+Academy.score();
    }else{
      const step=desk.state.orientation;
      if(step>=3&&step<=5)visit(desk.tickets[1].host,true);
      else open(it);
      if(step===1&&view.available){$('places').value='14';$('places').onchange()}
      if(step!==null)briefing(step);
    }
  }
  function leave(){
    if(!active)return;
    persist();stopTrace();active=false;window.RouteGuide?.set(null);
    if(pc.open)pc.close();
    $('shift').hidden=true;document.body.classList.remove('onShift');
    if(view.available){
      view.setDisplay('Simulation');view.build(project);view.setDisplay(oldDisplay);draw();
    }
    $('world').focus({preventScroll:true});
  }
  function stand(){
    if(pc.open)pc.close();
    if(active)scene();
    $('world').focus({preventScroll:true});
  }
  function open(id){
    stopTrace();scene();station=id;
    if(id===it&&current()!==null)selectedMail=current();
    const owner=id===it?'Service desk':id===core?'Data center':employee(id).user;
    $('stationName').innerHTML=icon('pc');
    $('stationName').append(readable(id)+'  ·  '+owner);
    const travel=$('pcTravel');
    travel.hidden=id===it&&!job();
    travel.textContent=id===it&&job()?'Visit '+readable(target()):'Return to IT desk';
    travel.onclick=()=>visit(id===it?target():it,true);
    $('stand').hidden=!view.available;
    const training=id===it&&!job()&&done(1)&&Fieldwork.resume(desk.state.closed.length);
    render(training?'fieldwork':id===it?(desk.state.closed.length===desk.tickets.length?'report':'mail'):id===core?'wire':'mail');
    if(!pc.open)pc.showModal();
  }
  function render(next=app){
    pc.classList.remove('guided');app=next;
    main.replaceChildren();main.scrollTop=0;
    const apps=$('pcApps');apps.replaceChildren();
    const list=station===core?[['wire','Ports'],['chart','Monitor']]:desktopApps.slice();
    if(station===it)list.push(['ticket','Shift report'],['cap','Academy']);
    for(const [symbol,title] of list){
      const name=symbol==='ticket'?'report':symbol;
      const b=button(apps,title,()=>name==='cap'?Academy.open():render(name),'',symbol);
      b.setAttribute('aria-pressed',String(name===app));
      if(name==='mail'&&station===it){
        const unread=visible().filter(i=>!desk.state.seen.includes(i)).length;
        if(unread)el('span',b,unread);
      }
    }
    const travel=$('pcTravel');
    travel.hidden=station===it&&!job();
    if(station===it&&job())travel.textContent='Visit '+readable(target());
    hud();
    if(app==='mail'&&station===it)return inbox();
    const content=el('div',main,'','pcSheet');
    if(app==='jobs'&&station===it)return NetworkJobs.render(content,{el,row,button,back:()=>render('mail')});
    if(app==='fieldwork'&&station===it){
      return Fieldwork.render(content,{el,button,row,inbox:()=>render('mail'),
        visit:view.available?label=>{stand();view.travel(label)}:null});
    }
    if(app==='hardware'&&station===it){
      button(content,'Back to inbox',()=>render('mail'),'dropBack','mail');
      return RepairTickets.render(content);
    }
    if(app==='mail'){
      const i=request(station);
      if(i===undefined)return el('p',content,'This workstation has no current tickets. Check the IT inbox for your next assignment.');
      return message(content,i,true);
    }
    if(app==='report')return report(content);
    if(app==='wire')return network(content);
    if(app==='terminal'||app==='globe'||app==='chart')return diagnostics(content);
    if(app==='folder')return directory(content);
    if(app==='shield')return security(content);
  }
  function inbox(){
    const layout=el('div',main,'','mailLayout'),list=el('div',layout,'','mailList');
    const head=el('div',list,'','inboxTitle');
    el('h2',head,'Inbox');el('span',head,desk.state.closed.length+' / 20 closed');
    if(done(1)){
      const training=button(list,'',()=>render('fieldwork'),'dropInbox');
      el('b',training,'Trainee assignments');
      el('span',training,Fieldwork.status());
      if(Academy.promotion().points>=400){
        const jobs=button(list,'',()=>render('jobs'),'dropInbox');
        el('b',jobs,'Network jobs');
        el('span',jobs,'Expansion · Maintenance · Outage');
      }
    }
    const promotion=Academy.promotion();
    if(promotion.next&&!promotion.remaining&&promotion.tasks.every(([,ok])=>ok))
      button(list,'Ready for promotion review',()=>StaffDesk.open('review'),'dropInbox');
    if(done(1))button(list,'Campus practice labs',()=>StaffDesk.open('labs'),'dropInbox');
    if(done(1))button(list,'Residence repairs',()=>StaffDesk.open('dorm'),'dropInbox');
    const drop=RepairTickets.current();
    const bench=button(list,'',()=>render('hardware'),'dropInbox');
    bench.setAttribute('aria-label','Repair drop-offs');
    el('b',bench,'Repair drop-offs');
    el('span',bench,drop.owner+' · '+drop.device);
    el('small',bench,drop.stage==='returned'?'Returned · Next device ready':drop.stage==='queued'?'Awaiting intake':'Resume repair');
    const picker=el('select',list);picker.setAttribute('aria-label','Select a ticket');
    const {available,status}=worklist();
    const items=visible(available),suggested=available[0];
    if(!items.includes(selectedMail))selectedMail=items[0];
    for(const i of items){
      const t=desk.tickets[i];
      const tag=i===suggested&&!job()?'Suggested next':status(i);
      const label=ticketNo(i)+'  '+t.user;
      picker.add(new Option(label+' · '+tag,i));
      const b=button(list,'',()=>{selectedMail=i;render()},'letter');
      b.setAttribute('aria-current',String(i===selectedMail));
      const who=el('div',b,'','letterFrom');
      el('b',who,t.user);el('time',who,t.at);
      el('span',b,t.subject);
      const meta=el('div',b,'','letterMeta');
      el('span',meta,ticketNo(i));el('span',meta,tag,done(i)?'good':i===suggested?'pending':'');
      if(!desk.state.seen.includes(i)&&selectedMail!==i)b.classList.add('unread');
    }
    picker.value=selectedMail;
    picker.onchange=()=>{selectedMail=+picker.value;render()};
    if(!desk.state.seen.includes(selectedMail)){desk.state.seen.push(selectedMail);persist()}
    const badge=$('pcApps').querySelector('button span');
    if(badge){badge.textContent=visible().filter(i=>!desk.state.seen.includes(i)).length;if(!+badge.textContent)badge.remove()}
    message(el('div',layout,'','mailReader'),selectedMail,false);
  }
  function directory(parent){
    el('h2',parent,'Campus directory');
    el('p',parent,'IT reference · Available offline on all workstations');
    row(parent,'Address assignment','DHCP');
    row(parent,'Default gateway',desk.gateway);
    row(parent,'DNS server',desk.gateway);
    row(parent,desk.site,desk.node(5).ip);
    el('h3',parent,'Staff and workstations');
    for(const t of new Map(desk.tickets.map(t=>[t.host,t])).values())row(parent,t.user,readable(t.host)+' · '+t.room);
  }
  function security(parent){
    if(station===it){
      const points=Academy.promotion().points;
      const drill=el('section',parent,'','awarenessInvite');
      el('h3',drill,'Staff training');
      el('p',drill,points>=600?'Training unlocked · '+points+' promotion points':
        'Unlocks at 600 promotion points. You have '+points+'. You can review the assignment now.');
      button(drill,'Awareness drill',()=>StaffDesk.open('awareness'),'primary','shield');
    }
    el('h2',parent,'Connection checks');
    el('p',parent,'These checks compare the simulated computer with the campus configuration.');
    const config=desk.settings[station];
    for(const [label,ok] of [['Campus DNS',config.dns===desk.gateway],['Gateway',config.gateway===desk.gateway],
      ['Campus lease',desk.node(station).ip.startsWith('192.168.1.')],['Server reachable',desk.test(station).ok]]){
      row(parent,label,ok?'Pass':'Needs attention').lastChild.className=ok?'good':'pending';
    }
    button(parent,'View network settings',()=>render('wire'),'','wire');
  }
  // Both the first shift and later repairs use this jack. Dragging, tapping the
  // socket and the conventional action button all invoke the same repair.
  function socketPanel(parent,rack,down,connect){
    const socket=el('div',parent,'','pcSocket'+(down?' unplugged':'')+(rack?' fiberJack':''));
    const port=el('div',socket,'','patchPort');
    const jack=connect?button(port,'',connect,'pcJack'):el('div',port,'','pcJack');
    for(let i=0;i<(rack?2:8);i++)el('i',jack);
    const caption=el('div',socket);
    el('b',caption,rack?'Fiber uplink':'Ethernet');
    el('small',caption,down?'Disconnected':'Connected',down?'error':'good');
    if(!connect)return;
    jack.setAttribute('aria-label',rack?'Insert the fiber connector':'Insert the Ethernet plug');
    const plug=el('div',port,'','patchPlug');
    plug.setAttribute('aria-hidden','true');
    const hint=el('small',caption,'Drag the plug to the socket or tap the socket.');
    let drag;
    function reset(){
      drag=null;plug.style.transform='';jack.classList.remove('ready');
    }
    plug.onpointerdown=e=>{
      if(drag||e.button!==0)return;
      plug.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    };
    function over(e){
      const r=jack.getBoundingClientRect();
      return e.clientX>=r.left-7&&e.clientX<=r.right+7&&e.clientY>=r.top-8&&e.clientY<=r.bottom+8;
    }
    plug.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return;
      plug.style.transform='translate('+(e.clientX-drag.x)+'px,'+(e.clientY-drag.y)+'px)';
      jack.classList.toggle('ready',over(e));
    };
    plug.onpointerup=e=>{
      if(drag?.id!==e.pointerId)return;
      reset();
      if(over(e))connect();
      else hint.textContent='Try again. Release on the highlighted socket.';
    };
    plug.onlostpointercapture=reset;
  }
  function network(parent){
    const rack=station===core,wire=rack?desk.fiber:desk.link(station);
    const allowed=target()===station,down=wire.fail===0;
    el('h2',parent,rack?'Core switch ports':'Network settings');
    el('p',parent,rack?'Inspect the data center end of the street crossing.':readable(station)+' · Wired adapter');
    const connect=down&&allowed?()=>fix(rack?'fiber':'patch'):null;
    socketPanel(parent,rack,down,connect);
    if(connect)button(parent,rack?'Reseat fiber':'Connect cable',connect,'primary');
    function fix(action,value){
      const prior=desk.node(station).ip;
      if(!desk.repair(station,action,value)){
        $('pcStatus').textContent='Enter a valid IPv4 address.';return;
      }
      persist();guide();scene();render();
      if(action==='lease'){
        const ip=desk.node(station).ip;
        const note=document.createElement('p');
        note.textContent=(prior===ip?'DHCP renewed '+ip+' for more time.':'DHCP replaced '+prior+' with '+ip+'.')+' Choose Test website to check the connection.';
        note.className='good';note.setAttribute('role','status');
        main.querySelector('.learnTerms').after(note);
      }
      $('pcStatus').textContent='Change applied. Test the website again.';
    }
    if(rack){
      explain(parent,'Fiber','Switch','Router');
      button(parent,'Data center lab',()=>StaffDesk.open('serverLab'));
      row(parent,'Uplink 01 · IT router',down?'Down':'Up');row(parent,'Port 02 · Web server','Up');
      button(parent,'Check employee connection',()=>render('chart'),'','chart');
      return;
    }
    const config=desk.settings[station];
    row(parent,'IPv4 address',desk.node(station).ip);
    explain(parent,'DHCP','IPv4','Gateway','DNS','Ethernet');
    if(allowed&&job()?.fault==='lease')button(parent,'Renew DHCP lease',()=>fix('lease'),'primary','restart');
    if(allowed&&job().steps&&config.gateway!==desk.gateway)el('p',parent,job().hint+' '+job().steps);
    for(const [k,label] of [['gateway','Default gateway'],['dns','DNS server']]){
      if(!allowed){row(parent,label,config[k]);continue}
      const form=el('form',parent,'','pcRow'),field=el('label',form,label);
      const input=el('input',form);input.id='ip-'+k;field.htmlFor=input.id;
      input.value=config[k];input.maxLength=15;input.spellcheck=false;input.required=true;
      const apply=el('button',form,'Apply');apply.setAttribute('aria-label','Apply '+label);
      form.onsubmit=e=>{e.preventDefault();fix(k,input.value.trim())};
    }
    if(!allowed)el('p',parent,'Read only. Network changes are available on the device assigned to the active ticket.');
    const info=el('details',parent);el('summary',info,'Campus network reference');
    row(info,'Gateway and DNS server',desk.gateway);row(info,'Address assignment','DHCP');
    button(parent,'Test website',()=>render('globe'),'primary','globe');
  }
  const stopName={patch:'Ethernet disconnected',lease:'No campus address',dns:'DNS lookup failed',
    gateway:'Wrong gateway',fiber:'Fiber down'};
  function pathLine(parent,label,path,stage,explore=false){
    const group=el('div',parent,'','routeSample');
    el('b',group,label);
    const line=el('div',group,'','pcPath');
    if(explore){
      const note=el('small',group,'Select a device to see its role in this test.','hopNote');
      note.setAttribute('role','status');
      for(const [i,id] of path.entries()){
        const device=desk.node(id);
        const hop=button(line,device.name,()=>{
          for(const b of line.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===hop));
          const next=path[i+1];
          let role;
          if(!next&&stage)role='The test stopped here. '+stopName[stage]+'.';
          else if(!next)role='The web server replies along the return path.';
          else if(i===0)role='The workstation sends the first frame to '+readable(next)+'.';
          else if(device.type==='Router')role='The gateway forwards the packet across the street over fiber.';
          else role='The switch forwards the frame through its port to '+readable(next)+'.';
          note.textContent='Step '+(i+1)+' of '+path.length+' · '+device.name+' · '+device.ip+' — '+role;
        });
        hop.setAttribute('aria-pressed','false');
      }
    }else for(const id of path)el('span',line,readable(id));
    if(stage)el('strong',line,'× '+stopName[stage]);
    else el('strong',line,'✓ Delivered','good');
  }
  function comparison(parent,host,now){
    const summary=el('div',parent,'','repairCompare');
    function sample(label,report){
      // A successful IP test can coexist with a failed DNS lookup. Label the
      // probe explicitly so a DNS change never masquerades as an HTTP hop.
      const explore=label==='Now'&&!pc.classList.contains('guided');
      if(report.web.ok)return pathLine(summary,label+' · Website',report.path,null,explore);
      const scope=report.remote.ok?'Server IP reached':report.local.ok?'Gateway reached':'At this PC';
      const lane=el('div',summary);
      pathLine(lane,label+' · '+scope,report.path,report.remote.ok?null:report.remote.stage,explore);
      if(report.web.stage==='dns')el('small',lane,'Website · DNS lookup failed before the web request.','error');
    }
    const first=job()?.host===host?desk.baseline:null;
    if(first&&(first.remote.stage!==now.remote.stage||first.web.stage!==now.web.stage))sample('Before',first);
    sample('Now',now);
  }
  function probes(parent,report){
    el('p',parent,'Choose a check to inspect the result. Start with the first failure.');
    const bar=el('div',parent,'','probeButtons'),detail=el('div',parent,'','probeDetail');
    detail.setAttribute('role','status');
    const names=[['local','Gateway'],['remote','Server IP'],['web','Website']];
    function choose(kind){
      detail.replaceChildren();
      const result=report[kind];
      for(const choice of bar.children)choice.setAttribute('aria-pressed',String(choice.dataset.kind===kind));
      const command=kind==='web'?'open '+desk.site:'ping '+(kind==='local'?desk.gateway:desk.node(5).ip);
      el('code',detail,'> '+command);
      el('p',detail,result.message+(result.ok?' '+result.ms+' ms':''),result.ok?'good':'error');
      const tip=kind==='local'?'Can this computer reach its own router?':
        kind==='remote'?'This check crosses the street using the server’s address. It skips the name lookup.':
        'Opening the website tests name resolution and the web connection together.';
      el('small',detail,tip);
    }
    for(const [kind,label] of names){
      const result=report[kind],b=button(bar,label,()=>choose(kind));
      b.dataset.kind=kind;
      el('small',b,result.ok?'✓ Pass':'× Failed',result.ok?'good':'error');
    }
    choose(names.find(([k])=>!report[k].ok)?.[0]||'web');
  }
  function diagnostics(parent){
    const host=station===core?job()?.host||it:station;
    const terminal=app==='terminal',web=app==='globe';
    el('h2',parent,terminal?'Terminal':web?'Campus browser':'Network monitor');
    el('p',parent,'Source · '+readable(host)+'   /   '+desk.node(host).ip);
    if(web){
      const address=el('div',parent,'','pcAddress');
      el('span',address,'https://'+desk.site);
      button(address,'Reload',()=>render(),'','restart');
    }
    const report=desk.inspect(host),webTest=report.web;
    explain(parent,...(web?['DNS','TCP','Latency']:['Ping','Packet','Gateway','DNS','Latency']));
    if(terminal){
      probes(parent,report);
      if(job()?.steps&&station===job().host&&report.web.stage==='gateway'){
        el('p',parent,'Gateway passes because this test contacts the router directly. Server IP and Website fail because the PC uses the wrong router address for trips across the street.');
      }
    }else if(web){
      const page=el('section',parent,'','pcWeb');
      el('h2',page,webTest.ok?'Welcome to the campus intranet':'Page unavailable',webTest.ok?'good':'error');
      el('p',page,webTest.ok?'Connected to the web server across the street. Your request completed in '+webTest.ms+' ms.':webTest.message);
    }else{
      for(const l of desk.network.links){
        row(parent,readable(l.a)+' → '+readable(l.b),l.fail===0?'Link down':l.medium+' · Up').lastChild.className=l.fail===0?'error':'good';
      }
      el('p',parent,webTest.message);
    }
    comparison(parent,host,report);
    if(webTest.ok){
      if(job()?.steps&&job().host===host)el('p',parent,'The website loaded across the street. Choose Return to verify, then Verify & close for a fresh test from IT.');
      if(job()?.host===host)button(parent,'Return to verify',()=>visit(it,true),'primary','right');
      if(view.available)button(parent,'Watch packets in 3D',()=>playback(host),'','play');
    }else if(station!==core){
      button(parent,'Network settings',()=>render('wire'),'primary','wire');
      if(job()?.fault==='fiber')button(parent,'Visit core switch',()=>visit(core,true),'','right');
    }else button(parent,'Inspect switch ports',()=>render('wire'),'','wire');
  }
  function report(parent){
    benefits(parent);
    el('h2',parent,desk.state.closed.length===desk.tickets.length?'Shift complete':'Shift report');
    el('p',parent,desk.state.checks+' verification attempts. Each unique ticket earns 100 XP once. '+Academy.score());
    const {available,status}=worklist();
    if(available.length){
      const i=available[0];
      button(parent,(job()?'Resume ':'Recommended · ')+ticketNo(i)+' · '+desk.tickets[i].subject,()=>{
        selectedMail=i;render('mail');
      },'primary','mail');
    }
    for(const [i,t] of desk.tickets.entries()){
      const r=row(parent,ticketNo(i)+' · '+t.subject,status(i));
      r.lastChild.className=done(i)?'good':'pending';
    }
    if(desk.state.closed.length===desk.tickets.length){
      el('p',parent,'All five workstations can reach the company website. Your report stays here until you start a new shift.');
      button(parent,'New shift',()=>{
        if(!confirm('Start over and clear the completed shift, notes and replies?'))return;
        desk=makeServiceDesk(Engine);selectedMail=1;endBriefing();
        if(view.available){view.build(desk.network,shiftView);scene();view.visit(it)}
        render('mail');
      },'primary','restart');
    }else button(parent,'Open inbox',()=>render('mail'),'primary','mail');
  }
  function message(parent,i,sent){
    const t=desk.tickets[i],id=t.host,working=current()===i;
    const meta=el('div',parent,'','pcMeta');
    el('span',meta,(sent?'Sent to IT':'Help desk')+'  /  '+ticketNo(i));
    el('b',meta,t.priority+' priority',t.priority==='Critical'?'error':t.priority==='High'?'pending':'');
    el('h2',parent,t.subject);
    const writer=el('div',parent,'','writer');
    const avatar=el('span',writer,t.user.split(' ').map(s=>s[0]).join(''),'avatar');
    avatar.dataset.person=i;
    const address=el('div',writer);
    el('b',address,t.user);el('small',address,t.room+'  ·  '+readable(id));
    el('time',writer,t.at);
    el('p',parent,t.body,'letterText');
    if(done(i)){
      el('b',parent,'Resolved · Website verified','good');
      el('p',parent,t.repair);
      if(!sent){
        const reply=el('div',parent,'','jobBlock');
        el('b',reply,t.user+' replied','good');
        el('p',reply,thanks[id]);
        const next=queue()[0];
        if(next!==undefined)el('p',reply,(job()?'Resume ':'Next · ')+ticketNo(next)+' · '+desk.tickets[next].subject);
        button(reply,next===undefined?'View shift report':'Next open ticket',()=>{
          if(next===undefined)return render('report');
          selectedMail=next;render('mail');
        },'primary','right');
      }
    }else if(!working){
      if(sent)el('p',parent,'Waiting for IT to accept this ticket.');
      else if(job()){
        el('p',parent,'Finish the active ticket before taking another call.');
        button(parent,'Back to '+ticketNo(current()),()=>{selectedMail=current();render()});
      }else if(!queue().includes(i)){el('p',parent,'Finish earlier tickets to unlock this assignment.')}else{
        button(parent,'Accept ticket',()=>{
          if(desk.accept(i)){persist();guide();scene();render()}
        },'primary','ticket');
        el('p',parent,'Accepting recreates this incident on the training campus. Work one case at a time.','pcHelp');
      }
    }else{
      const block=el('section',parent,'','jobBlock');
      const ready=desk.test(id).ok;
      el('b',block,ready?'Website restored · Ready to verify':'In progress · '+(sent?'Test this computer':'Visit '+readable(target())));
      if(sent){
        el('p',block,t.steps&&!ready?'Choose Run diagnostics. Compare Gateway, Server IP and Website, then open Network settings.':'Check connectivity, inspect the network settings, then open the company site in Browser.');
        const actions=el('div',block,'','pcActions');
        button(actions,'Run diagnostics',()=>render('terminal'),'primary','terminal');
        button(actions,'Network settings',()=>render('wire'),'','wire');
      }else{
        el('p',block,ready?'Run a fresh connection check from '+readable(id)+' to close the ticket.':
          (target()===core?'Check the core switch in the data center. ':'Use Terminal and Network at the employee’s computer. ')+'Return here to verify website access from '+readable(id)+'.');
        const actions=el('div',block,'','pcActions');
        button(actions,'Quick travel',()=>visit(target(),true),ready?'':'primary','right');
        button(actions,'Verify & close',()=>{
          const result=desk.test(id);
          const ok=desk.resolve();persist();guide();render();
          if(ok)$('pcStatus').textContent=ticketNo(i)+' resolved · '+Academy.promotion().goal;
          else{
            const text=$('verifyResult');text.textContent=result.message;text.className='error';
            text.scrollIntoView({block:'nearest'});
          }
        },ready?'primary':'');
        if(view.available&&!ready)button(actions,'Walk there',()=>{
          guide();stand();
          $('shiftGoal').textContent=readable(target())+' · '+(target()===core?'Follow EXIT across the street':t.room);
        },'','right');
        const msg=el('div',block);msg.id='verifyResult';msg.setAttribute('role','status');
      }
      const tip=el('details',block);el('summary',tip,'Troubleshooting hint');el('p',tip,t.hint);
    }
    for(const entry of desk.state.threads[i]){
      el('h3',parent,entry.staff?t.user:'Reply from IT');el('p',parent,entry.body,'workNote');
    }
    if(!sent||!done(i)){
      const actions=el('div',parent,'','pcActions mailTools');
      const editor=el('div',parent);
      const choices=sent?[['mail','Email IT']]:[['mail','Reply'],['notes','Private notes']];
      for(const [k,label] of choices){
        button(actions,label,()=>{
          editor.replaceChildren();
          const input=el('textarea',editor);
          input.maxLength=1200;input.value=k==='notes'?desk.state.notes[i]||'':'';input.rows=3;
          input.setAttribute('aria-label',label);
          input.placeholder=k==='notes'?'Record your findings…':sent?'Update the help desk…':'Write to '+t.user+'…';
          button(editor,k==='notes'?'Save note':sent?'Send update':'Send simulated reply',()=>{
            const body=input.value.trim();
            if(k==='notes')desk.state.notes[i]=body;
            else{
              if(!body){input.focus();return}
              if(sent&&!desk.test(id,'local').ok){
                $('pcStatus').textContent='No local connection. Restore connectivity before sending.';return;
              }
              desk.state.threads[i].push({staff:sent,body});
              if(sent){
                desk.state.seen=desk.state.seen.filter(index=>index!==i);
                selectedMail=i;
              }
            }
            persist();render();
            $('pcStatus').textContent=k==='notes'?'Private note saved':sent?'Update delivered to the IT inbox':'Reply saved in '+readable(id)+' Mail';
          },'primary');
          input.focus();editor.scrollIntoView({block:'nearest'});
        },'',k==='notes'?'log':'mail');
      }
      if(!sent&&desk.state.notes[i])el('p',parent,desk.state.notes[i],'workNote');
    }
  }
  $('careerButton').onclick=()=>start();
  $('goAcademy').onclick=()=>{
    stopTrace();scene();
    if(view.available){$('places').value='8';$('places').onchange()}
    Academy.open();
  };
  $('academy').addEventListener('close',()=>{if(active){hud();if(pc.open&&!pc.classList.contains('guided')&&app==='report')render()}});
  $('stand').onclick=stand;
  $('endShift').onclick=$('desktopLeave').onclick=leave;
  $('goIT').onclick=()=>visit(it,true);
  $('goJob').onclick=()=>visit(target(),true);
  $('usePC').onclick=()=>{if(near)open(near)};
  pc.oncancel=e=>{
    e.preventDefault();
    if(view.available)stand();else leave();
  };
  document.addEventListener('keydown',e=>{
    if(!active||document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('select,input,textarea'))return;
    if(e.key==='Escape')leave();
    else if(e.key.toLowerCase()==='e'&&near&&!e.repeat){e.preventDefault();open(near)}
  });
  return {start,refresh(){if(active)hud()}};
})();
