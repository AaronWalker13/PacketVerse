// The campus menu is available in the walkthrough. Building activities are
// opened at their counters so the first shift needs no extra setup screens.
const StaffDesk=(()=>{
  const {d,record,choices,credits,save}=CampusLife;
  const panel=$('passPanel'),body=$('passBody'),nav=$('passNav');
  const names={commission:'Workshop · Build to order',labs:'Campus practice labs',serverLab:'Data center',fiberLab:'Fiber Hub',console:'Game room',coverage:'Room 204',cable:'Room 203',router:'Residence lounge',arena:'Campus defense game',review:'Promotion review',map:'Campus map',id:'Staff ID',log:'Journal',world:'World',workshop:'Computer workshop',
    library:'Campus library',hq:'Campus HQ',store:'Electronics store',dorm:'Student residence',
    snacks:'Byte Bites',terminal:'Spare terminal',control:'Simulation Control',lift:'Main building elevator',
    repairs:'Repair drop-offs',awareness:'Staff awareness drill',marketing:'Marketing · 3F',services:'Student Services · 4F'};
  const tabs={map:'Map',id:'Staff ID',log:'Journal',world:'World'};
  const flags=d.flags;
  function el(tag,text='',cls='',parent=body){
    const node=document.createElement(tag);node.className=cls;node.textContent=text;parent.append(node);return node;
  }
  function action(label,fn,parent=body,cls=''){
    const b=el('button',label,cls,parent);b.type='button';b.onclick=fn;return b;
  }
  function select(label,values,current,fn,parent=body){
    const row=el('label',label,'passField',parent);
    const field=el('select','','',row);
    for(const [id,text] of values)field.add(new Option(text,id));
    field.value=current;field.onchange=()=>fn(field.value);return field;
  }
  function message(text,cls=''){
    const notice=$('passNotice');notice.textContent=text;notice.className=cls;
  }
  function complete(key,note){
    const old=flags[key];record(key,note);
    message(note+(old?' · Completed earlier':' · +25 credits'),'positive');
  }
  function go(label){
    if(!RouteGuide.job&&RouteGuide.destination!==label)RouteGuide.select(null);
    panel.close();view.travel(label);
  }
  function map(){
    const canvas=el('canvas','','campusMap');canvas.width=1060;canvas.height=760;
    canvas.setAttribute('aria-label','Campus map with your position in mint and the walking route in gold');
    RouteGuide.canvasMap(canvas);
    const dest=RouteGuide.label;
    el('p',dest&&RouteGuide.enabled?'Gold trail to '+(RouteGuide.destination||dest)+'. Your arrow points in the direction you face.':'Your position is marked in mint. Pick a destination to get walking directions.');
    const options=RouteGuide.stops.filter(([label])=>label!=='Spare terminal'||flags.register).map(([label])=>[label,label]);
    const floors=Campus.floors.map((_,i)=>Campus.floorLabel(i)).concat('Elevator');
    const priority=name=>floors.includes(name)?floors.indexOf(name):floors.length;
    options.sort(([a],[b])=>priority(a)-priority(b));
    const list=select('Destination',options,RouteGuide.destination||$('places').selectedOptions[0]?.text,()=>{});
    const row=el('div','','passRow');
    action('Show walking route',()=>{RouteGuide.select(list.value);panel.close()},row,'primary');
    action('Quick travel',()=>go(list.value),row);
    if(dest)action(RouteGuide.enabled?'Hide trail':'Show trail',()=>{RouteGuide.toggle();panel.close()},row);
    if(RouteGuide.job)action('Track ticket',()=>{RouteGuide.set(...RouteGuide.job);panel.close()},row);
  }
  function identity(){
    const job=Academy.promotion(),s=Academy.stats();
    const card=el('div','','employeeCard');
    const face=el('div','','staffAvatar',card);
    const skin=['#ce8051','#975238','#f5b580','#703b29'][d.face];
    face.style.setProperty('--tone',skin);
    face.style.setProperty('--shirt','#'+choices.find(v=>v[0]===d.sleeve)[3].toString(16).padStart(6,'0'));
    face.innerHTML='<i></i><b></b>';
    const copy=el('div','','',card);
    el('small','PACKETVERSE   /   STAFF  001','',copy);
    const name=el('h3',s.name,'',copy);
    el('span',job.title+' · Level '+s.level,'',copy);
    if(d.owned.includes('pin'))el('strong','✦','goldPin',card);
    const field=el('label','Badge name','passField');
    const input=el('input','','',field);input.value=s.name;input.maxLength=40;
    input.oninput=()=>{name.textContent=input.value.trim()||'Campus learner';Academy.rename(name.textContent)};
    select('Portrait',['Hazel','Chestnut','Peach','Umber'].map((label,i)=>[String(i),label]),String(d.face),v=>{d.face=+v;save();open('id')});
    select('Work shirt',choices.filter(c=>c[3]&&d.owned.includes(c[0])),d.sleeve,v=>{d.sleeve=v;save();open('id')});
    el('h3','Locker · '+credits()+' credits');
    const income=CampusLife.balance();
    const statement=el('details');
    el('summary','Campus pay statement','',statement);
    el('p','Skills · '+income.experience+' credits from XP (1 per 5 XP)','',statement);
    el('p','Promotion bonuses · '+income.pay+' credits (5 per promotion)','',statement);
    el('p','Assignments · '+income.assignments+' credits (25 per first completion)','',statement);
    el('p','Operations · '+income.operations+' credits (5 per new case closed)','',statement);
    el('p','Store purchases · '+income.spent+' credits. Campus credits are fictional. Purchases leave your XP intact.','',statement);
    const items=el('div','','passRow');
    for(const [key,title] of choices.filter(c=>d.owned.includes(c[0])&&!c[3])){
      if(['lamp','plant'].includes(key)){
        action((flags['show-'+key]===false?'Display ':'Put away ')+title,()=>{
          flags['show-'+key]=flags['show-'+key]===false;save();open('id');
        },items);
      }else el('span',title,'passChip',items);
    }
    action('View XP',Reading.ledger,items);
    action('Campus practice labs',()=>open('labs'),items);
    action('Promotion review',()=>open('review'),items);
    action('Red Hat vs White Hat',()=>open('arena'),items);
    action('Visit store',()=>go('Electronics store'),items);
    action('Go to HQ',()=>go('Campus HQ'),items);
  }
  function journal(){
    const count=Object.keys(d.met).length,s=Academy.stats();
    el('h3','Campus notebook');
    el('p',count+' people met  ·  '+s.repairs+' network tickets  ·  '+CampusLife.missions.filter(k=>flags[k]).length+' / '+CampusLife.missions.length+' assignments');
    el('p','Operations · '+CampusLife.caseCount()+' / '+CampusLife.totalCases+' cases closed');
    el('p','Drop-offs · '+s.diagnosed+' diagnosed · '+s.fixed+' / 6 repaired');
    action('Repair drop-offs',()=>open('repairs'),body,'passLine');
    if(Academy.promotion().points>=600)action('Awareness drill'+(s.awarenessXP?'  ✓ Completed':''),()=>open('awareness'),body,'passLine');
    if(RouteGuide.job)action('Track ticket · '+RouteGuide.job[1],()=>{RouteGuide.set(...RouteGuide.job);panel.close()});
    const leads=[
      [!flags.marketing,'Publish the Packet Picnic invitation','Marketing · 3F'],
      [!flags.services,'Restore student check-in','Student Services · 4F'],
      [!flags.workshop,'Build a working PC','Computer workshop'],
      [!flags.dorm,'Restore Wi-Fi in the residence','Student residence'],
      [!flags.library,'Find the missing archive','Campus library'],
      [CampusLife.caseCount()<CampusLife.totalCases,'Review a case in Operations','Operations center'],
      [!flags.lunch,d.lunch==='return'?'Report back to Robin':d.lunch==='ask'?'Ask Ada about a ladder':'Ask Robin about lunch',d.lunch==='ask'?'Fiber technician':'Campus guide'],
      [flags.diary&&!flags.violin,'Talk to Ben about the notebook','Meet the IT team'],
      [flags.violin&&!flags.ghost,'Show Jasper the receipt','Vibe coder'],
      [flags.ghost&&!flags.register,'Search the staff register','Campus HQ'],
      [flags.register&&!flags.terminal,'Investigate the unlisted device','Spare terminal'],
      [flags.terminal&&!flags.control,'Follow the anonymous ticket','Campus HQ']
    ];
    for(const [show,title,destination] of leads)if(show)action(title+'  →',()=>{RouteGuide.select(destination);panel.close()},body,'passLine');
    el('h3','People');
    el('p','Chat again to turn an introduction into a friendship.');
    const friends=el('div','','passRow');
    for(const key of Object.keys(d.met)){
      if(!Number.isInteger(+key)||+key<0||+key>=CampusTalk.count)continue;
      el('span',CampusTalk.profile(+key).name+' · '+['New','Met','Familiar','Friend'][d.met[key]],'passChip',friends);
    }
    el('h3','Highlights');
    for(const note of d.log)el('p',note,'passEntry');
    for(const [earned,text] of [[s.repairs>0,'First fix'],[s.count>0,'Certified'],[s.books.length===5,'Library regular'],[count>=10,'Campus connector'],[s.repairs===20,'Inbox zero']]){
      if(earned)el('strong','✦ '+text,'passChip');
    }
  }
  function world(){
    el('h3','Campus time · '+CampusLife.time());
    el('p','A campus day lasts ten minutes of walking time. Classes, coffee breaks and deliveries run from 08:00 to 20:00. Time pauses in menus.');
    select('Lighting',[['cycle','Campus clock'],['Daylight','Daylight'],['Twilight','Twilight']],d.cycle?'cycle':view.config.light,v=>{
      d.cycle=v==='cycle';
      if(!d.cycle){$('lighting').value=v;$('lighting').onchange()}
      save();
    });
    select('Weather',[['Auto','Afternoon shower'],['Clear','Clear'],['Rain','Rain']],d.weather,v=>{d.weather=v;save()});
    const row=el('div','','passRow');
    action('Morning',()=>{d.clock=15;save();open('world')},row);
    action('Lunch',()=>{d.clock=220;save();open('world')},row);
    action('Sunset',()=>{d.clock=565;save();open('world')},row);
    el('h3','Ambient sound');
    el('p','Optional room tone, outdoor air, rain and server fans. Sound starts off each session.');
    action(Ambience.enabled?'Mute ambience':'Enable ambience',()=>{
      Ambience.toggle();open('world');
      if(!Ambience.enabled)message('Ambient sound is off.');
    });
    el('h3','Graphics');
    select('Detail',['Low','Medium','High','Ultra'].map(v=>[v,v]),view.config.quality,v=>{
      $('quality').value=v;$('quality').onchange();
    });
    el('p','Low reduces motion and skips rain particles. Your device’s reduced motion setting also keeps walking characters still.');
  }
  function store(){
    el('h3',credits()+' credits available');
    el('p','Jackets change your sleeves. Decorations appear at the IT desk. The cable tester helps you at the repair bench.');
    for(const [key,name,price,tint] of choices.slice(1)){
      const row=el('div','','shopRow');
      const item=el('b',name,'',row);
      if(tint)item.style.borderLeft='10px solid #'+tint.toString(16);
      const owned=d.owned.includes(key);
      const b=action(owned?'Owned':'Buy · '+price,()=>{
        if(CampusLife.purchase(key)){
          if(tint){d.sleeve=key;save()}
          open('store');message(name+' added to your locker.','positive');
        }
      },row);b.disabled=owned||credits()<price;
    }
  }
  function coverage(){
    el('h3','Room 204 · No signal at the study desk');
    el('p','June can connect near the hallway but loses video at her desk. An access point (AP) connects wireless devices to the wired network. Move it closer to the desks. Find a location with at least three bars at both desks.');
    explain(body,'Wi-Fi','Router');
    const block=el('div','','wifiPlan');
    const signal=el('p');signal.setAttribute('role','status');
    const row=el('div','','passRow');
    let current=0;
    const locations=[['Hall',11,4,1],['Open shelf',48,3,4],['Behind TV',82,1,2]];
    function render(){
      const [,x,a,b]=locations[current];
      block.replaceChildren();
      el('span','Desk A  '+ '▮'.repeat(a),'',block);
      el('span','Desk B  '+ '▮'.repeat(b),'',block);
      const ap=el('b','AP','',block);ap.style.left=x+'%';
      signal.textContent='Desk A · '+a+'/4 bars     /     Desk B · '+b+'/4 bars';
      Array.from(row.children).forEach((e,i)=>e.setAttribute('aria-pressed',i===current));
    }
    locations.forEach(([name],i)=>action(name,()=>{current=i;render();message('')},row));render();
    action('Test video call',()=>{
      if(current!==1)return message('The call froze. Try a central spot clear of obstructions.');
      const earned=Academy.awardActivity('lab-coverage');
      complete('dorm','June finished her call. Both desks have coverage.'+(earned?' +100 XP':''));
    },body,'primary');
  }
  function exercise(key,title,story,questions){
    let step=0;
    const wrap=el('section','','exercise');
    function ask(){
      wrap.replaceChildren();
      el('h3',title,'',wrap);el('p',story,'',wrap);
      const [prompt,options,correct,tip]=questions[step];
      el('b',prompt,'',wrap);
      options.forEach((label,j)=>action(label,()=>{
        if(j!==correct)return message(tip);
        if(++step===questions.length){
          wrap.replaceChildren();complete(key,title+' completed');
        }else{message('Good choice.');ask()}
      },wrap,'passLine'));
    }
    ask();
  }
  function library(){
    action('Read the IT collection',Reading.catalog);
    exercise('library','The missing archive','The last rehearsal recording vanished from the music department’s synced folder after a mistaken deletion.',
      [['Which source would you try first?',['The same synced folder','A protected backup from yesterday'],1,'A synced folder can carry the deletion to every device.'],
       ['Where do you restore it?',['To a separate location, then verify playback','Directly over the current folder'],0,'Keep current files safe until the restore is verified.']]);
    if(!flags.diary)el('p','A penciled note in the catalog mentions a volume with no title, shelved in IT.');
  }
  function headquarters(){
    const job=Academy.promotion();
    el('h3',job.title+' · '+job.points+' promotion points');
    el('p','Simulated annual salary · $'+job.salary.toLocaleString('en-US')+'   /   '+job.pay+' campus credits earned from promotions.');
    el('p',job.goal);
    action('Promotion review',()=>open('review'));
    action('Review XP and certificates',Reading.ledger);
    action('Awareness drill'+(Academy.hasActivity('awareness')?'  ✓ Completed':job.points<600?' · 600 points':''),()=>open('awareness'));
    if(flags.ghost&&!flags.register)action('Search staff register · N. Frame',()=>{
      record('register','N. Frame · 00 · No hire date · Assigned to the spare terminal');
      for(const option of $('places').options)if(option.text==='Spare terminal')option.hidden=false;
      open('hq');message('N. Frame signed in at 11.00 ms. Visit the spare terminal in the data center.');
    });
    if(flags.terminal)action('Open Simulation Control',()=>open('control'));
    if(flags.control)el('p',flags.keep?'The archive is still playing Ben’s recording.':'The terminal has gone quiet.');
    el('h3','Field assignments');
    const assignments=[
      [0,'First build','Computer workshop','workshop'],[0,'Wireless coverage','Student residence','dorm'],[0,'Records recovery','Campus library','library'],
      [0,'Packet Picnic','Marketing · 3F','marketing'],[0,'Registration desk','Student Services · 4F','services'],
      [600,'Uplink review','network'],[1000,'Outage response','incident'],[1700,'Delegate a shift','team'],[2500,'Campus budget','budget']
    ];
    for(const [need,title,id,key=id] of assignments){
      const ready=job.points>=need;
      const b=action(title+(flags[key]?'   ✓ Completed':ready?'   →':'   ·   '+need+' points'),()=>{
        if(id.includes(' '))return go(id);
        body.replaceChildren();
        const tasks={
          network:['Two floors share one uplink. Maintenance must preserve a route to the server.','What do you verify first?',['Test an independent path','Disconnect the only working link'],0,'Keep a working path while the original is offline.'],
          incident:['Every floor lost the server simultaneously. Local printers work.','What do you check first?',['Reinstall every workstation','Check the shared data center path'],1,'Which part of the route do all four floors share?'],
          team:['A new technician and a fiber engineer are on duty. A desk move and a backbone fault arrive together.','Who gets the backbone fault?',['The trainee working alone','The engineer, with the trainee on the desk move'],1,'Match the scope of the outage to the experience available.'],
          budget:['Your capital budget is 80 credits. Backup coverage costs 30 and the essential second uplink costs 50.','Which proposal covers both risks?',['Uplink and 40 credits of furniture','Backup coverage and the second uplink'],1,'Compare the sum and the work included.']
        };
        const [story,...q]=tasks[id];exercise(id,title,story,[q]);
        action('Back to assignments',()=>open('hq'));
      },body,'passLine');b.disabled=!ready;
    }
  }
  function terminal(){
    record('terminal','Ticket #0000 · Sent by you · Awaiting review in Simulation Control at HQ');
    el('h3','Ticket #0000 · '+Academy.stats().name);
    el('p','You recognize the sender. You have never written this message.');
    el('blockquote','Please save the sound of the first violin before the next reset. I left the controls in the room behind the staff register. Don’t let them clear the buffer again.');
    action('Visit Campus HQ',()=>go('Campus HQ'));
  }
  function control(){
    el('h3','Frame 11.00 ms · Playback suspended');
    if(flags.control){el('p','The decision is recorded. Speak to Ben again in IT.');return}
    el('p','One track remains. Beneath the steady hum of the server, a single violin string bends up to pitch. The console asks whether Ben should remember. This choice only changes his story.');
    for(const [key,title] of [['keep','Preserve the recording'],['mute','Let the recording fade']])action(title,()=>{
      flags[key]=true;body.replaceChildren();complete('control',title+' · Talk to Ben');
    });
  }
  function snacks(){
    el('h3','Byte Bites · Staff snack break');
    el('p','Staff snacks are free. Choose one for your break.');
    for(const name of ['Pretzels','Trail mix','Ginger biscuits'])action(name,()=>{
      if(!flags.snack)record('snack','First vending machine pick · '+name);
      message('Clunk! You picked up '+name.toLowerCase()+'.','positive');
    });
  }
  function elevator(current,ride){
    open('lift');
    el('p','Choose a floor. You are on '+Campus.floorLabel(current)+'.');
    const rows=el('div','','liftList');
    for(let i=Campus.floors.length-1;i>=0;i--){
      const button=action('',()=>{panel.close();ride(i)},rows);
      el('b','0'+(i+1),'',button);
      el('strong',Campus.floors[i],'',button);
      el('span',i===current?'You are here':i<current?'↓':'↑','',button);
      button.disabled=i===current;
    }
    rows.querySelector('button:enabled')?.focus();
  }
  const pages={...practiceLabs({body,action,el,open}),...campusLabs({el,action,body,message,open,coverage,go}),map,id:identity,log:journal,world,store,library,hq:headquarters,terminal,control,snacks,lift:()=>{},
    marketing:()=>openDepartmentTask('marketing',body,complete,message),
    services:()=>openDepartmentTask('services',body,complete,message),
    awareness:()=>openAwareness(body,message),
    repairs:()=>RepairTickets.render(body),
    workshop:()=>{
      action('3D PC repair',()=>openPCRepair(),body,'primary');
      action('Build to order',()=>open('commission'));
      action('Repair drop-offs',()=>open('repairs'));
      openWorkbench(body,()=>complete('workshop','Repair bench · PC started successfully'),d.owned.includes('reader'));
    }};
  function open(key='map'){
    if(!pages[key])return;
    $('passTitle').textContent=names[key];
    body.replaceChildren();nav.replaceChildren();
    nav.hidden=$('desktop').open||!view.available||$('academy').open||$('xpMenu').open;
    for(const [id,title] of Object.entries(tabs)){
      const b=action(title,()=>open(id),nav);b.setAttribute('aria-pressed',id===key);
    }
    if(!panel.open)panel.showModal();
    pages[key]();message(CampusLife.local?'':'Storage unavailable. This session is temporary.');
    panel.scrollTop=0;
  }
  $('passClose').onclick=()=>panel.close();
  $('arenaButton').onclick=()=>open('arena');
  panel.onclose=()=>{
    Career.refresh();view.redraw();
    if(!document.querySelector('dialog[open]'))$('world').focus({preventScroll:true});
  };
  $('campusPass').onclick=$('routeCard').onclick=()=>open();
  window.addEventListener('keydown',e=>{
    if(e.key.toLowerCase()==='m'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!$('campusPass').hidden&&
      !document.querySelector('dialog[open]')&&!e.target.matches('input,textarea,select'))open();
  });
  return {open,elevator};
})();
