// The editor keeps its project, history and playback cursor while the shift borrows the 3D view.
const Career=(()=>{
  const pc=$('desktop'),main=$('pcWindow'),key='pv-service-shift-v1';
  let desk,station,near,selectedMail,app,oldDisplay,playingTrace,active=false,local=true;
  const it=6,core=4;
  const current=()=>desk.state.active;
  const job=()=>desk.tickets[current()];
  const target=()=>current()===4?core:job()?.host;
  const done=i=>desk.state.closed.includes(i);
  const status=i=>done(i)?'Resolved':current()===i?'In progress':'Open';
  const ticketNo=i=>'#'+(1001+i);
  const readable=id=>desk.node(id).name;
  const employee=id=>desk.tickets.findIndex(t=>t.host===id);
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
    selectedMail=current()??desk.tickets.findIndex((_,i)=>!done(i));
    if(selectedMail<0)selectedMail=0;
  }
  function hud(){
    const count=desk.state.closed.length;
    Academy.credit(desk.state.closed);
    $('shiftGoal').textContent=(job()?ticketNo(current())+'  ·  '+job().subject:count===5?'Shift complete':count+' / 5 resolved')+' · '+Academy.score();
    $('goJob').hidden=!job();
    if(job())$('goJob').textContent='Visit '+readable(target());
    $('shiftScore').textContent=count+' / 5 resolved   ·   '+Academy.score();
    $('pcStatus').textContent=local?'Shift saved on this device':'Storage unavailable. Keep this page open.';
  }
  function scene(time=0,trace=[]){
    if(!view.available)return;
    const state=Engine.snapshot(trace,time);
    for(const l of desk.network.links)if(l.fail===0)state.failed.add(linkId(l));
    state.time=time;
    view.update(state,null,'select');
  }
  function stopTrace(){
    cancelAnimationFrame(playingTrace);
    $('shiftMessage').textContent='';
  }
  function playback(id){
    const result=desk.test(id);
    if(!result.ok)return;
    stand();stopTrace();
    const t0=performance.now();
    function tick(now){
      const t=Math.min(result.ms,(now-t0)/90);
      scene(t,result.events);
      const event=result.events.findLast(e=>e.t<=t&&e.id);
      $('shiftMessage').textContent=t===result.ms?'Website delivered in '+result.ms+' ms':(Engine.protocols.TCP[event?.phase||0][0]+' · '+Math.floor(t)+' ms');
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
    const i=employee(n.id);
    if(n.id===it)return {title:'IT service desk',subtitle:'Inbox   /   '+(5-desk.state.closed.length)+' unresolved',
      rows:desk.tickets.map((t,j)=>[ticketNo(j)+'   '+t.subject,status(j)])};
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
    hud();
    if(campus===true){
      if(!view.available)return Academy.open();
      $('places').value='7';$('places').onchange();
      $('shiftGoal').textContent='Follow the mint lights to the academy · '+Academy.score();
    }else open(it);
  }
  function leave(){
    if(!active)return;
    persist();stopTrace();active=false;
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
    const owner=id===it?'Service desk':id===core?'Data center':desk.tickets[employee(id)].user;
    $('stationName').innerHTML=icon('pc');
    $('stationName').append(readable(id)+'  ·  '+owner);
    const travel=$('pcTravel');
    travel.hidden=id===it&&!job();
    travel.textContent=id===it&&job()?'Visit '+readable(target()):'Return to IT desk';
    travel.onclick=()=>visit(id===it?target():it,true);
    $('stand').hidden=!view.available;
    render(id===it?(desk.state.closed.length===5?'report':'mail'):id===core?'wire':'mail');
    if(!pc.open)pc.showModal();
  }
  function render(next=app){
    app=next;
    main.replaceChildren();main.scrollTop=0;
    const apps=$('pcApps');apps.replaceChildren();
    const list=station===core?[['wire','Ports'],['chart','Monitor']]:desktopApps.slice();
    if(station===it)list.push(['ticket','Shift report'],['cap','Academy']);
    for(const [symbol,title] of list){
      const name=symbol==='ticket'?'report':symbol;
      const b=button(apps,title,()=>name==='cap'?Academy.open():render(name),'',symbol);
      b.setAttribute('aria-pressed',String(name===app));
      if(name==='mail'&&station===it){
        const unread=desk.tickets.length-desk.state.seen.length;
        if(unread)el('span',b,unread);
      }
    }
    const travel=$('pcTravel');
    travel.hidden=station===it&&!job();
    if(station===it&&job())travel.textContent='Visit '+readable(target());
    hud();
    if(app==='mail'&&station===it)return inbox();
    const content=el('div',main,'','pcSheet');
    if(app==='mail')return message(content,employee(station),true);
    if(app==='report')return report(content);
    if(app==='wire')return network(content);
    if(app==='terminal'||app==='globe'||app==='chart')return diagnostics(content);
    if(app==='folder')return directory(content);
    if(app==='shield')return security(content);
  }
  function inbox(){
    const layout=el('div',main,'','mailLayout'),list=el('div',layout,'','mailList');
    const head=el('div',list,'','inboxTitle');
    el('h2',head,'Inbox');el('span',head,'5 tickets');
    const picker=el('select',list);picker.setAttribute('aria-label','Select a ticket');
    for(const [i,t] of desk.tickets.entries()){
      const label=ticketNo(i)+'  '+t.user;
      picker.add(new Option(label+' · '+status(i),i));
      const b=button(list,'',()=>{selectedMail=i;render()},'letter');
      b.setAttribute('aria-current',String(i===selectedMail));
      const who=el('div',b,'','letterFrom');
      el('b',who,t.user);el('time',who,t.at);
      el('span',b,t.subject);
      const meta=el('div',b,'','letterMeta');
      el('span',meta,ticketNo(i));el('span',meta,status(i),done(i)?'good':i===current()?'pending':'');
      if(!desk.state.seen.includes(i)&&selectedMail!==i)b.classList.add('unread');
    }
    picker.value=selectedMail;
    picker.onchange=()=>{selectedMail=+picker.value;render()};
    if(!desk.state.seen.includes(selectedMail)){desk.state.seen.push(selectedMail);persist()}
    const badge=$('pcApps').querySelector('button span');
    if(badge){badge.textContent=5-desk.state.seen.length;if(desk.state.seen.length===5)badge.remove()}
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
    for(const t of desk.tickets)row(parent,t.user,readable(t.host)+' · '+t.room);
  }
  function security(parent){
    el('h2',parent,'Connection checks');
    el('p',parent,'These checks compare the simulated computer with the campus configuration.');
    const config=desk.settings[station];
    for(const [label,ok] of [['Campus DNS',config.dns===desk.gateway],['Gateway',config.gateway===desk.gateway],
      ['Campus lease',desk.node(station).ip.startsWith('192.168.1.')],['Server reachable',desk.test(station).ok]]){
      row(parent,label,ok?'Pass':'Needs attention').lastChild.className=ok?'good':'pending';
    }
    button(parent,'View network settings',()=>render('wire'),'','wire');
  }
  function network(parent){
    const rack=station===core,wire=rack?desk.fiber:desk.link(station);
    const allowed=target()===station,down=wire.fail===0;
    el('h2',parent,rack?'Core switch ports':'Network settings');
    el('p',parent,rack?'Inspect the data center end of the street crossing.':readable(station)+' · Wired adapter');
    const socket=el('div',parent,'','pcSocket');
    socket.classList.toggle('unplugged',down);
    const plug=el('div',socket,'','pcJack');
    for(let i=0;i<8;i++)el('i',plug);
    const caption=el('div',socket);
    el('b',caption,rack?'Fiber uplink':'Ethernet');
    el('small',caption,down?'Disconnected':'Connected',down?'error':'good');
    if(down&&allowed)button(socket,rack?'Reseat fiber':'Connect cable',()=>fix(rack?'fiber':'patch'),'primary');
    function fix(action,value){
      if(!desk.repair(station,action,value)){
        $('pcStatus').textContent='Enter a valid IPv4 address.';return;
      }
      persist();scene();render();
      $('pcStatus').textContent='Change applied. Test the website again.';
    }
    if(rack){
      row(parent,'Uplink 01 · IT router',down?'Down':'Up');row(parent,'Port 02 · Web server','Up');
      button(parent,'Check employee connection',()=>render('chart'),'','chart');
      return;
    }
    const config=desk.settings[station];
    row(parent,'IPv4 address',desk.node(station).ip);
    if(allowed&&current()===3)button(parent,'Renew DHCP lease',()=>fix('lease'),'primary','restart');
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
  function diagnostics(parent){
    const host=station===core?job()?.host||it:station;
    const addr=desk.node(5).ip;
    const terminal=app==='terminal',web=app==='globe';
    el('h2',parent,terminal?'Terminal':web?'Campus browser':'Network monitor');
    el('p',parent,'Source · '+readable(host)+'   /   '+desk.node(host).ip);
    if(web){
      const address=el('div',parent,'','pcAddress');
      el('span',address,'https://'+desk.site);
      button(address,'Reload',()=>render(),'','restart');
    }
    const webTest=desk.test(host);
    if(terminal){
      const out=el('div',parent,'','pcConsole');
      for(const [cmd,kind] of [['ping '+desk.gateway,'local'],['ping '+addr,'remote'],['open '+desk.site,'web']]){
        const r=desk.test(host,kind);
        el('div',out,'> '+cmd);
        el('p',out,r.message+(r.ok?'  '+r.ms+' ms':''),r.ok?'good':'error');
      }
      el('p',parent,'The terminal runs three simulated checks on this computer. Compare where they fail.');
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
    if(webTest.ok){
      el('h3',parent,'TCP path · '+webTest.ms+' ms');
      const path=el('div',parent,'','pcPath');
      for(const id of webTest.path)el('span',path,readable(id));
      if(view.available)button(parent,'Watch packets in 3D',()=>playback(host),'','play');
    }else if(station!==core){
      button(parent,'Network settings',()=>render('wire'),'primary','wire');
      if(current()===4)button(parent,'Visit core switch',()=>visit(core,true),'','right');
    }else button(parent,'Inspect switch ports',()=>render('wire'),'','wire');
  }
  function report(parent){
    el('h2',parent,desk.state.closed.length===5?'Shift complete':'Shift report');
    el('p',parent,desk.state.checks+' verification attempts. Each unique ticket earns 100 XP once. '+Academy.score());
    for(const [i,t] of desk.tickets.entries()){
      const r=row(parent,ticketNo(i)+' · '+t.subject,status(i));
      r.lastChild.className=done(i)?'good':'pending';
    }
    if(desk.state.closed.length===5){
      el('p',parent,'All five workstations can reach the company website. Your report stays here until you start a new shift.');
      button(parent,'New shift',()=>{
        if(!confirm('Start over and clear the completed shift, notes and replies?'))return;
        desk=makeServiceDesk(Engine);selectedMail=0;persist();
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
    }else if(!working){
      if(sent)el('p',parent,'Waiting for IT to accept this ticket.');
      else if(job()){
        el('p',parent,'Finish the active ticket before taking another call.');
        button(parent,'Back to '+ticketNo(current()),()=>{selectedMail=current();render()});
      }else{
        button(parent,'Accept ticket',()=>{
          if(desk.accept(i)){persist();scene();render()}
        },'primary','ticket');
        el('p',parent,'Accepting recreates this incident on the training campus. Work one case at a time.','pcHelp');
      }
    }else{
      const block=el('section',parent,'','jobBlock');
      el('b',block,'In progress · '+(sent?'Test this computer':'Visit '+readable(target())));
      if(sent){
        el('p',block,'Check connectivity, inspect the network settings, then open the company site in Browser.');
        const actions=el('div',block,'','pcActions');
        button(actions,'Run diagnostics',()=>render('terminal'),'primary','terminal');
        button(actions,'Network settings',()=>render('wire'),'','wire');
      }else{
        el('p',block,(target()===core?'Check the core switch in the data center. ':'Use Terminal and Network at the employee’s computer. ')+'Return here to verify website access from '+readable(id)+'.');
        const actions=el('div',block,'','pcActions');
        button(actions,'Quick travel',()=>visit(target(),true),'primary','right');
        button(actions,'Verify & close',()=>{
          const result=desk.test(id);
          const ok=desk.resolve();persist();render();
          if(ok)$('pcStatus').textContent=ticketNo(i)+' resolved · '+Academy.score();
          else{
            const text=$('verifyResult');text.textContent=result.message;text.className='error';
            text.scrollIntoView({block:'nearest'});
          }
        });
        if(view.available)button(actions,'Walk there',()=>{
          stand();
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
      if(done(i)){
        const next=desk.tickets.findIndex((_,j)=>!done(j));
        button(parent,next<0?'View shift report':'Next open ticket',()=>{
          if(next<0)return render('report');
          selectedMail=next;render();
        },'primary','right');
      }
    }
  }
  $('careerButton').onclick=()=>start();
  $('goAcademy').onclick=()=>{
    stopTrace();
    if(view.available){$('places').value='8';$('places').onchange()}
    Academy.open();
  };
  $('academy').addEventListener('close',()=>{if(active)hud()});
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
  return {start};
})();
