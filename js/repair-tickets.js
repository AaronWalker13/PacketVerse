// The desk and workshop share one drop-off queue. Network shifts never own it.
const RepairTickets=(()=>{
  const jobs=[
    {
      owner:'Mo Silva',npc:25,device:'Café till',room:'Byte Café',shape:'till',
      symptom:'The checkout screen went dark when we moved the till. I’m keeping the orders on coffee sleeves.',
      checks:[['Test the socket','Outlet supplies power'],['Check the adapter','No output from the power adapter']],
      causes:['Dead outlet','Failed power adapter','Missing keyboard'],fault:1,
      why:'The outlet works. The adapter should convert that power for the till, but its output is missing.',
      actions:['Fit a matching adapter','Replace the keyboard','Change the Wi-Fi network'],fix:0,
      parts:['adapter','keyboard','wifi'],
      proof:'The power light is on and the test receipt printed.',
      thanks:'Back in business! One of those orders was on a croissant bag.'
    },
    {
      owner:'Jasper Reed',npc:26,device:'Coding laptop',room:'Byte Café',shape:'laptop',
      symptom:'My laptop keeps shutting down halfway through a build. At first I thought it was artistic feedback.',
      checks:[['Check temperature','Temperature rises rapidly'],['Test the fan','Fan commanded on · 0 RPM']],
      causes:['No display signal','Full drive','Stalled cooling fan'],fault:2,
      why:'RPM measures how fast a fan spins. Zero while the laptop requests cooling explains the rising temperature.',
      actions:['Add more storage','Replace the stalled fan','Change the display input'],fix:1,
      parts:['ssd','fan','monitor'],
      proof:'The fan spins, the temperature settles and the build completes.',
      thanks:'The fan is purring. I’m going to sample that sound for my next app.'
    },
    {
      owner:'Professor Vale',npc:22,device:'Lecture PC',room:'Security academy',shape:'tower',
      symptom:'The PC turns on but the projector says “No signal.” I have a class in ten minutes.',
      checks:[['Test the PC output','Picture on a bench monitor'],['Test the video lead','HDMI cable failed the signal check']],
      causes:['Faulty HDMI cable','PC has no power','Missing operating system'],fault:0,
      why:'A bench monitor displays the desktop. The original video cable fails when tested separately.',
      actions:['Reinstall the operating system','Replace the PC power supply','Swap the HDMI cable'],fix:2,
      parts:['software','supply','hdmi'],
      proof:'A test slide appears on the projector at full resolution.',
      thanks:'The class can see the slides again. I’ll save the chalk for another day.'
    },
    {
      owner:'Robin Hayes',npc:23,device:'Information kiosk',room:'Campus square',shape:'kiosk',
      symptom:'Instead of the welcome map I get “No boot device” every morning.',
      checks:[['Check the drive list','Startup detects no storage drive'],['Inspect the drive bay','SSD is sitting loose in its socket']],
      causes:['Wrong time zone','Disconnected SSD','Faulty touchscreen'],fault:1,
      why:'The solid-state drive holds the startup files. A loose connection can make a working drive disappear.',
      actions:['Reseat the existing SSD','Change the clock','Replace the touchscreen'],fix:0,
      parts:['ssd','clock','monitor'],
      proof:'The original drive is detected and the welcome map loads.',
      thanks:'Visitors have a map again. I was running out of ways to describe the stairs.'
    },
    {
      owner:'Ada Rivers',npc:24,device:'Field workstation',room:'Fiber distribution',shape:'laptop',
      symptom:'The wired link keeps dropping. My laptop stays online over Wi-Fi.',
      checks:[['Test a spare lead','Stable connection with spare cable'],['Test original lead','Ethernet cable tester · one broken conductor']],
      causes:['Broken Ethernet lead','Failed Ethernet port','Wireless outage'],fault:0,
      why:'The same port works with a spare lead. The cable tester confirms a break inside the original lead.',
      actions:['Replace the network card','Replace the Ethernet lead','Swap the wireless router'],fix:1,
      parts:['card','ethernet','router'],
      proof:'The wired link stays up and a test file arrives intact.',
      thanks:'The field kit is ready. I owe you the top half of a sandwich.'
    },
    {
      owner:'Ben Ortiz',npc:1,device:'IT desktop',room:'IT department',shape:'tower',
      symptom:'The upgrade kit had two memory sticks. The desktop only sees half the new memory.',
      checks:[['Read memory slots','Slot A · 8 GB detected. Slot B · empty.'],['Inspect the clips','Slot B has a module with an open latch']],
      causes:['Broken video cable','Missing storage drive','Loose memory module'],fault:2,
      why:'A memory stick can look installed without making contact. The open latch and empty slot reading point to the second module.',
      actions:['Swap the video cable','Add a second drive','Reseat the RAM in slot B'],fix:2,
      parts:['hdmi','ssd','ram'],
      proof:'Both 8 GB modules are detected. All 16 GB pass the memory test.',
      thanks:'Sixteen gigabytes! Enough to name a whole greenhouse of servers.'
    }
  ];
  const stages=['queued','inspect','diagnose','repair','verify','return','returned'];
  function create(saved,awards,save,onReturn){
    const id=Number.isInteger(saved?.id)&&jobs[saved.id]?saved.id:0;
    const state={id,stage:stages.includes(saved?.stage)?saved.stage:'queued',checked:0};
    if(state.stage==='inspect')state.checked=[1,2].includes(saved.checked)?saved.checked:0;
    if(stages.indexOf(state.stage)>=2)state.checked=3;
    // A verification step is valid only after the correct component was fitted.
    if(stages.indexOf(state.stage)>=4&&saved?.fitted===jobs[id].fix)state.fitted=saved.fitted;
    else if(stages.indexOf(state.stage)>=4)state.stage='repair';
    function current(){return {...jobs[state.id],...state}}
    function reward(key,xp){
      return !awards.hasActivity(key)&&awards.awardActivity(key)?' +'+xp+' XP.':' Already credited.';
    }
    function act(action,value){
      const job=jobs[state.id];
      let note='';
      if(action!==state.stage)return {ok:false,note:'Finish the current step first.'};
      switch(action){
        case 'queued':
          state.stage='inspect';break;
        case 'inspect':
          if(value!==0&&value!==1)return {ok:false,note:'Choose a bench test.'};
          state.checked|=1<<value;
          if(state.checked===3)state.stage='diagnose';
          break;
        case 'diagnose':
          if(value!==job.fault)return {ok:false,note:'That does not explain both results. '+job.why};
          state.stage='repair';
          note='Diagnosis confirmed.'+reward('hardware-'+state.id,30);
          break;
        case 'repair':
          if(value!==job.fix)return {ok:false,note:'That change would leave the original fault in place. '+job.why};
          state.fitted=value;state.stage='verify';break;
        case 'verify':
          if(state.fitted!==job.fix)return {ok:false,note:'Check the fitted part.'};
          state.stage='return';
          note='Repair verified.'+reward('fixed-'+state.id,50);
          break;
        case 'return':
          state.stage='returned';
          onReturn(state.id,job);break;
        case 'returned':
          state.id=(state.id+1)%jobs.length;state.stage='queued';state.checked=0;
          delete state.fitted;break;
      }
      save({...state});
      return {ok:true,note};
    }
    return {act,current};
  }

  let session,persistent=true;
  function queue(){
    if(session)return session;
    const key='pv-hardware-desk-v1';
    let saved;
    try{saved=JSON.parse(localStorage.getItem(key))}catch{persistent=false}
    session=create(saved,Academy,state=>{
      try{localStorage.setItem(key,JSON.stringify(state))}catch{persistent=false}
    },(id,job)=>CampusLife.record('returned-'+id,'Returned '+job.device+' to '+job.owner));
    return session;
  }

  function findOwner(npc){
    const id=jobs.findIndex(job=>job.npc===npc);
    if(id!==-1)return {...jobs[id],id};
  }
  function handBack(npc){
    const desk=queue(),job=desk.current();
    if(job.npc!==npc||job.stage!=='return')return false;
    return desk.act('return').ok;
  }

  function illustration(shape){
    const monitor='<rect x="14" y="15" width="130" height="77" rx="5" fill="#26445a"/><rect x="21" y="22" width="116" height="60" rx="2" fill="#0b1d2c"/>';
    const base={
      laptop:'<path d="M14 92h130l14 15H0Z" fill="#7598af"/><path d="M62 101h30" stroke="#23394a" stroke-width="4"/>',
      till:'<path d="M56 91h46l5 9H51Z" fill="#7ca1b5"/><rect x="16" y="99" width="126" height="14" rx="4" fill="#415f71"/><path d="M61 106h36" stroke="#112735" stroke-width="4"/>',
      tower:'<path d="M68 87h21v16h19v6H49v-6h19Z" fill="#668499"/><rect x="126" y="39" width="36" height="70" rx="4" fill="#47667e"/><path d="M133 81h22m-22 6h22m-22 6h22" stroke="#1b3446" stroke-width="3"/><circle cx="144" cy="55" r="4" fill="currentColor"/>',
      kiosk:'<path d="M36 90h87l5 24H31Z" fill="#35556c"/><path d="M64 102h30" stroke="#152e42" stroke-width="6"/>'
    };
    return '<svg viewBox="0 0 166 120" aria-hidden="true">'+monitor+base[shape]+
      '<path d="M30 54H53L63 36 76 68 89 46 95 54H116" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/></svg>';
  }

  // Each socket and part shares a 96 × 64 view box, so the piece in the
  // player's hand is the same one shown seated on the verification screen.
  const sockets={
    adapter:['DC power jack','Power plug seated',
      '<circle cx="48" cy="32" r="25" fill="#122330" stroke="#91afc4" stroke-width="6"/><circle cx="48" cy="32" r="6" fill="#ffca7f"/>'],
    fan:['Cooling fan bay','Fan fitted',
      '<rect x="19" y="3" width="58" height="58" rx="8" fill="#203948"/><circle cx="48" cy="32" r="23" fill="#061928"/><path d="M27 32h42M48 10v44M33 17l30 30M33 47l30-30" stroke="#385468" stroke-width="4"/>'],
    hdmi:['HDMI port','HDMI plug seated',
      '<path d="M10 14h76v23L75 49H21L10 37Z" fill="#071b26" stroke="#baced5" stroke-width="5"/><path d="M21 28h54" stroke="#ffce85" stroke-width="6" stroke-dasharray="3 2"/>'],
    ssd:['SSD socket','Drive seated',
      '<rect x="4" y="10" width="85" height="44" rx="4" fill="#092634"/><path d="M8 10v44" stroke="#9bb7cb" stroke-width="12"/><path d="M16 15v34" stroke="#f6c888" stroke-width="7" stroke-dasharray="3 2"/><circle cx="85" cy="32" r="5" fill="#6899ad"/>'],
    ethernet:['Ethernet port','Ethernet plug latched',
      '<path d="M18 8h60v39H59v10H37V47H18Z" fill="#061a27" stroke="#91afc4" stroke-width="5"/><path d="M28 21h40" stroke="#ffce85" stroke-width="14" stroke-dasharray="3 2"/>'],
    ram:['Memory slot B','Both clips closed',
      '<rect x="6" y="20" width="84" height="24" rx="3" fill="#081a29" stroke="#7293ab" stroke-width="4"/><path d="M11 32h30m7 0h38" stroke="#efc079" stroke-width="8" stroke-dasharray="2 2"/><path d="M5 22v20m86-20v20" stroke="#b9d9ec" stroke-width="9"/>']
  };
  const components={
    adapter:'<path d="M48 43v22" stroke="#87abbe" stroke-width="9"/><circle cx="48" cy="30" r="22" fill="#162f48" stroke="#8aaac4" stroke-width="4"/><circle cx="48" cy="30" r="15" fill="#385570"/><path d="M52 15 37 33h9l-2 12 14-18h-9Z" fill="#ffce76"/>',
    fan:'<rect x="19" y="3" width="58" height="58" rx="7" fill="#7393ac"/><circle cx="48" cy="32" r="25" fill="#102434"/>'+
      Array.from({length:7},(_,i)=>'<path transform="rotate('+(i*360/7)+' 48 32)" d="M47 32Q34 15 51 10Q47 22 52 30Z" fill="#93e6e3"/>').join('')+
      '<circle cx="48" cy="32" r="7" fill="#5687a4" stroke="#cfedf8" stroke-width="2"/>',
    hdmi:'<path d="M48 45v20" stroke="#7b9db3" stroke-width="14"/><path d="M12 16h72v20L74 47H22L12 36Z" fill="#1a3044" stroke="#d9bc82" stroke-width="5"/><path d="M26 25h44M26 34h44" stroke="#a4bfd0" stroke-width="4"/>',
    ssd:'<rect x="9" y="13" width="79" height="38" rx="3" fill="#43ad98"/><path d="M9 16v32" stroke="#ffcb77" stroke-width="9" stroke-dasharray="3 2"/><path d="M20 19h24v26H20Zm29 0h23v26H49Z" fill="#132c3e"/><path d="M25 27h13m-13 5h8m21-5h13m-13 5h8" stroke="#698c9f" stroke-width="2"/><circle cx="84" cy="32" r="4" fill="#e3ecf1"/>',
    ethernet:'<path d="M48 40v24" stroke="#4b9adf" stroke-width="16"/><rect x="20" y="8" width="56" height="38" rx="4" fill="#8faebe" stroke="#daf0ff" stroke-width="3"/><path d="M28 18h40" stroke="#ffce80" stroke-width="13" stroke-dasharray="3 2"/><path d="M25 29h46l-9 23H34Z" fill="#287fc1"/><path d="M38 36h20m-20 6h20" stroke="#90d5fa" stroke-width="3"/>',
    ram:'<path d="M7 13h82v35H7Z" fill="#4ba68d"/><path d="M13 19h14v23H13Zm19 0h14v23H32Zm19 0h14v23H51Zm19 0h14v23H70Z" fill="#122737"/><path d="M9 50h31m7 0h41" stroke="#ffc772" stroke-width="6" stroke-dasharray="3 1"/><path d="M7 21v22m82-22v22" stroke="#b9d9ec" stroke-width="9"/>'
  };
  const toolIcons={
    keyboard:'M11 14h74v36H11ZM21 24h54M21 32h54M33 40h30',
    wifi:'M12 24Q48-7 84 24M24 36Q48 14 72 36M36 46Q48 35 60 46M47 54h2',
    monitor:'M17 10h62v35H17ZM48 46v9M35 55h26M24 28h30m-9-9 9 9-9 9',
    software:'M17 8h62v48H17ZM17 19h62M48 27v19m-8-8 8 8 8-8',
    supply:'M16 11h64v42H16ZM56 23h16v16H56ZM46 32a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
    clock:'M72 32a24 24 0 1 1-48 0 24 24 0 1 1 48 0M48 17v15l11 7',
    card:'M11 15h68v30H11ZM23 45v7h39v-7M12 8v47M25 24h15v12H25ZM50 27h18m-18 7h13',
    router:'M14 33h68v18H14ZM21 33V9M75 33V9M24 42h2m8 0h2m8 0h2'
  };
  function piece(part){
    const art=components[part]||'<path d="'+toolIcons[part]+'" fill="none" stroke="#b3ddf6" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>';
    return '<svg class="dropPart" viewBox="0 0 96 64" aria-hidden="true">'+art+'</svg>';
  }
  function drawBoard(board,part,fitted){
    const [name,done,socket]=sockets[part];
    board.innerHTML='<svg viewBox="0 0 180 80" aria-hidden="true">'+
      '<rect x="1" y="1" width="178" height="78" rx="8" fill="#15504e" stroke="#50938d" stroke-width="2"/>'+
      '<path d="M4 15h20l9 9h28M4 30h20l9 9h24M4 63h23l9-9h25M119 26h18l11-11h28M119 42h57M119 55h23l10 10h24" stroke="#327a73" stroke-width="3" fill="none"/>'+
      '<path d="M9 9h6m150 0h6M9 71h6m150 0h6" stroke="#bdd6cb" stroke-width="5"/>'+
      '<rect x="40" y="5" width="100" height="70" rx="7" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4" fill="#102e38"/>'+
      '<g transform="translate(42 8)">'+(fitted?'<g class="dropSeated">'+components[part]+'</g>':socket)+'</g></svg>'+
      '<div><b>'+name+'</b><small>'+(fitted?'✓ '+done:'Tap a repair or drag it onto this board.')+'</small></div>';
  }

  function allowDrag(button,board){
    let start,ghost,moved=false;
    function over(e){
      const r=board.getBoundingClientRect();
      return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
    }
    function clear(){
      start=null;ghost?.remove();ghost=null;
      button.classList.remove('carrying');
      board.classList.remove('ready');
    }
    button.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      button.setPointerCapture(e.pointerId);
      start={id:e.pointerId,x:e.clientX,y:e.clientY};moved=false;
    };
    button.onpointermove=e=>{
      if(e.pointerId!==start?.id)return;
      if(!ghost){
        if(Math.hypot(e.clientX-start.x,e.clientY-start.y)<8)return;
        moved=true;
        ghost=button.querySelector('.dropPart').cloneNode(true);
        ghost.classList.add('dropGhost');
        board.append(ghost);button.classList.add('carrying');
      }
      ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';
      board.classList.toggle('ready',over(e));
    };
    button.onpointerup=e=>{
      if(e.pointerId!==start?.id)return;
      clear();
      if(moved&&over(e))button.click();
    };
    button.onlostpointercapture=button.onpointercancel=clear;
    // A captured pointer also clicks the source after release outside the
    // board. Only ignore that extra click. Keyboard activation still works.
    button.addEventListener('click',e=>{
      if(moved&&e.detail>0)e.stopImmediatePropagation();
    },true);
  }

  function render(parent){
    const desk=queue();
    const box=document.createElement('section');
    box.className='dropBench';box.setAttribute('aria-label','Repair bench');
    parent.append(box);
    function add(tag,text,place=box,cls=''){
      const el=document.createElement(tag);el.textContent=text;el.className=cls;place.append(el);return el;
    }
    function draw(note='',focus=false){
      const job=desk.current(),step=stages.indexOf(job.stage);
      box.replaceChildren();box.dataset.stage=job.stage;
      const badge=add('div','',box,'dropTag');
      const art=add('div','',badge,'dropArt');art.innerHTML=illustration(job.shape);
      const intro=add('div','',badge);
      add('small','DROP-OFF 0'+(job.id+1)+' / 06   ·   '+job.room,intro);
      add('h3',job.device,intro);
      add('b',job.owner,intro);
      add('p','“'+(step===6?job.thanks:job.symptom)+'”');
      explain(box,'POST','RAM','SSD','CPU','Ethernet');
      const legend=add('div','',box,'dropProgress');
      ['Intake','Tests','Diagnosis','Repair','Verify','Return'].forEach((name,i)=>{
        const label=add('span',(step>i?'✓ ':'')+name,legend);
        if(step===i)label.setAttribute('aria-current','step');
      });
      const status=add('div',note,box,'dropStatus');
      status.setAttribute('role','status');
      function action(title,value,place=box,cls=''){
        const b=add('button',title,place,cls);b.type='button';
        b.onclick=()=>{
          const result=desk.act(job.stage,value);
          if(!result.ok){status.textContent=result.note;status.classList.add('dropError');return}
          if(typeof Career!=='undefined')Career.refresh();
          draw(result.note,true);
        };
        return b;
      }
      const heading=add('h3',[
        'A computer is waiting for you','Run both bench checks','Which fault fits both results?',
        'Choose a repair','Verify your repair','Ready for pickup','Device returned'
      ][step]);
      heading.tabIndex=-1;
      if(step===0){
        const replay=Academy.hasActivity('fixed-'+job.id);
        add('p',replay?'Practice this repair again. You keep the XP already earned.':
          'Earn 30 XP for identifying the fault and 50 XP for verifying the repair. Each reward is paid once.');
        action('Accept drop-off',null,box,'primary');
      }
      if(step===1||step===2){
        const tests=add('div','',box,'dropTests');
        job.checks.forEach(([title,result],i)=>{
          if(job.checked&(1<<i)){
            const tile=add('div','',tests);
            add('small',title,tile);add('strong',result,tile);
          }else action(title,i,tests);
        });
      }
      if(step===2){
        const choices=add('div','',box,'dropChoices');
        job.causes.forEach((title,i)=>action(title,i,choices));
      }
      if(step===3||step===4){
        const fitted=step===4;
        add('p',fitted?'Run a test before handing it back.':job.why+' The device is powered off for service.');
        const board=add('div','',box,'dropBoard');
        drawBoard(board,job.parts[job.fix],fitted);
        if(fitted)action('Verify repair',null,box,'primary');
        else{
          const part=job.parts[job.fix];
          if(['ram','ssd'].includes(part)){
            const practice=add('button','Repair in 3D',box,'primary');
            practice.type='button';
            practice.onclick=()=>openPCRepair(part,()=>{
              const live=desk.current();
              if(live.id!==job.id||live.stage!=='repair')return;
              const result=desk.act('repair',job.fix);
              if(result.ok)draw('Reassembled and tested. Verify the original symptom to close the repair.',true);
            });
          }
          const choices=add('div','',box,'dropChoices dropTray');
          job.actions.forEach((title,i)=>{
            const button=action(title,i,choices);
            button.insertAdjacentHTML('afterbegin',piece(job.parts[i]));
            allowDrag(button,board);
          });
        }
      }
      if(step===5||step===6){
        add('p',job.proof);
        if(step===5)add('p','Return it here or talk to '+job.owner+' at '+job.room+'.');
        action(step===5?'Return device':'Next drop-off',null,box,'primary');
      }
      if(!persistent)add('p','Storage unavailable. This repair is saved only until the page closes.');
      if(focus)heading.focus({preventScroll:true});
    }
    draw();
  }
  return {create,current:()=>queue().current(),render,findOwner,handBack};
})();
if(typeof module!=='undefined')module.exports=RepairTickets;
