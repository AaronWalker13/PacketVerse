// Small simulated workstation tasks. Academy owns completion and XP.
const Fieldwork=(()=>{
  const tasks=[
    ['printer','Print a student ID','Eli · Student Services','My ID cards keep coming out in Design. Can you get one to the card printer here on floor four?'],
    ['setup','Set up a new desk','Ben · IT','Our new hire has a blank screen and no network. The computer is on. Get the welcome page to load.'],
    ['meeting','Rescue a video call','Mina · Conference room','I can browse public sites but the staff video call won’t connect. My presentation starts in five minutes!'],
    ['inventory','Find Garrett’s computer','HR · Asset request','Last month’s report shows RuneLite open five hours every day on Garrett’s PC. Find the computer and confirm what the record proves.']
  ];
  const key='pv-fieldwork-v1',done=i=>Academy.hasActivity('field-'+tasks[i][0]);
  const next=()=>tasks.findIndex((_,i)=>!done(i));
  const status=()=>next()<0?'5 of 5 complete':'Next · '+tasks[next()][1];
  let state={};
  try{state=JSON.parse(localStorage.getItem(key))||{}}catch{}
  if(!Number.isInteger(state.index)||!tasks[state.index])state={};
  const resume=count=>state.open??(count===1&&next()>=0);
  function render(parent,{el,button,row,inbox,visit}){
    const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{}};
    const i=state.index??(next()<0?3:next()),[id,title,owner,request]=tasks[i];
    state.index=i;state.open=true;save();
    function select(index){
      state.index=index;state.open=true;save();render(parent,{el,button,row,inbox,visit});
    }
    function draw(feedback=''){
      parent.replaceChildren();
      const closed=done(i);
      el('b',parent,'IT TRAINEE   /   '+(i+2)+' OF 5   ·   '+(closed?'COMPLETE · 75 XP':'75 XP'),'good');
      el('h2',parent,title);
      el('strong',parent,owner);el('p',parent,request);
      const panel=el('section',parent,'','fieldPanel');
      const note=text=>el('p',panel,text);
      const line=(name,value)=>row(panel,name,value);
      const action=(label,fn,style='')=>button(panel,label,fn,style);
      function update(changes,message){Object.assign(state,changes);save();draw(message)}
      function finish(){
        Academy.awardActivity('field-'+id);
        state.open=next()>=0;save();draw();
      }
      if(closed){
        note([
          'Eli picked up the test card on floor four. The old printer was online, but the computer was sending jobs to the wrong room.',
          'The welcome page loaded. HDMI carries the picture, Ethernet carries network traffic and DHCP gives the PC its network settings automatically.',
          'Mina can see and hear the test call. Guest Wi-Fi reached the internet, but only staff Wi-Fi could reach the private meeting service.',
          'HR received the location · PV-3F-17, Marketing, third floor. The log shows five hours of RuneLite every day last month. It cannot tell who was playing or for how long.'
        ][i]);
        if(next()>=0)action('Next · '+tasks[next()][1],()=>select(next()),'primary');
        else note('All five assignments complete. Open the inbox for Network jobs or your next support ticket.');
      }else if(id==='printer'){
        const printers=['Design · 2F · Color','Student Services · 4F · Cards','IT · 1F · Laser'];
        line('Send new jobs to',printers[state.printer||0]);
        note('Choose a printer by location and what it prints. Use a blank test card before printing anyone’s ID.');
        printers.forEach((name,j)=>action(name,()=>update({printer:j,printed:false})));
        if(state.printed)action('Confirm pickup with Eli',finish,'primary');
        else action('Send test page',()=>state.printer===1?update({printed:true},'Card printed on 4F. Check with Eli.'):
          draw('Test page arrived at '+printers[state.printer||0]+'. Look for Cards on 4F.'),'primary');
      }else if(id==='setup'){
        explain(panel,'HDMI','Ethernet','DHCP','IPv4');
        line('Display',state.display?'Desktop visible':'No signal');
        line('Network',state.auto?'Assigned · 192.168.1.42':state.link?'Connected · No address':'Cable missing');
        note('Match each cable to its job. Then choose how this computer should get its network address.');
        if(!state.display)action('Connect HDMI',()=>update({display:true},'The monitor now shows the desktop.'));
        if(!state.link)action('Connect Ethernet',()=>update({link:true},'Link light on. The PC still needs an address.'));
        if(state.display&&!state.auto){
          action('Copy a coworker’s address',()=>draw('Two computers sharing an address can get each other’s messages. Ask DHCP for an unused one.'));
          action('Get address automatically (DHCP)',()=>state.link?update({auto:true}):draw('DHCP needs a network connection. Connect Ethernet first.'));
        }
        action('Test welcome page',()=>!state.display?draw('No picture yet. HDMI connects the monitor.'):!state.auto?
          draw('The browser needs a network connection and an address.'):finish(),'primary');
      }else if(id==='meeting'){
        explain(panel,'Wi-Fi','Router');
        line('Wi-Fi',state.staff?'PV Staff':'PV Guest');
        line('Public website','Loaded');
        if(!state.checked)action('Check meeting access',()=>update({checked:true}));
        else{
          line('Meeting access',state.staff?'Staff service reachable':'Blocked on guest Wi-Fi');
          note('Guest Wi-Fi is for visitors. Join the saved network for employees to reach private campus services.');
          action('Join PV Guest',()=>update({staff:false}));
          action('Join PV Staff',()=>update({staff:true}));
          action('Place test call',()=>state.staff?finish():draw('Still on Guest. The call needs staff access.'),'primary');
        }
      }else{
        note('An asset tag is the unique ID on a computer. Match Garrett’s directory entry to the device log.');
        if(!state.lookup)action('Look up Garrett',()=>update({lookup:true}),'primary');
        else{
          line('Garrett · Marketing · 3F','PV-3F-17');
          if(!state.record){
            note('Choose the matching log for last month.');
            for(const tag of ['PV-3F-71','PV-3F-17','PV-4F-17'])action(tag,()=>tag==='PV-3F-17'?
              update({record:true}):draw('Different computer. Check both the floor and the last two digits.'));
          }else{
            line('PV-3F-17 · RuneLite','5 h open each day · Last month');
            note('Which conclusion can you send to HR with the location?');
            action('Garrett played for five hours daily',()=>draw('The app can stay open during lunch. The log only measures time open.'));
            action('RuneLite was open five hours daily',finish,'primary');
          }
        }
      }
      if(feedback)el('p',panel,feedback,'good').setAttribute('role','status');
      if(id==='inventory'&&visit){
        note('Optional visit · Press T to talk. Choose IT desk to return.');
        action('Visit Garrett',()=>visit('Garrett'));
        action('See the screens',()=>visit('Garrett’s monitors'));
      }
      button(parent,'Open inbox',()=>{state.open=false;save();inbox()},closed&&next()<0?'primary':'');
      if(id!=='inventory')button(parent,'HR · Find Garrett',()=>select(3));
      else if(!closed&&next()!==3)button(parent,'Back to training',()=>select(next()));
    }
    draw();
  }
  return {render,status,resume};
})();
