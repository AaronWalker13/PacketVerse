// All recipients and responses belong to the game. Save only each team's progress.
const openAwareness=(()=>{
  const teams=[
    {floor:'IT department',reported:'Imani Cole',missed:'Ben Ortiz',
      lesson:'Verify the sender',note:'Ben trusted a familiar display name. Check unusual requests through the staff directory before acting.'},
    {floor:'Design studio',reported:'Mei Chen',missed:'Owen Fox',
      lesson:'Handle files safely',note:'Owen opened an unexpected file. Confirm it with the project owner through a known channel first.'},
    {floor:'Marketing',reported:'Samira Holt',missed:'Lena Brooks',
      lesson:'Pause under pressure',note:'Lena rushed past a warning. Even on a deadline, use the official campus portal to check a request.'},
    {floor:'Student Services',reported:'Eli Torres',missed:'Rory Lane',
      lesson:'Report suspicious mail',note:'Rory quietly deleted the alert. Reporting it to campus IT helps protect other recipients, too.'}
  ];
  const key='pv-awareness-v1';
  let progress,temporary=false;
  function load(){
    if(progress)return;
    progress=teams.map(()=>'ready');
    let raw;
    try{raw=localStorage.getItem(key)}catch{temporary=true;return}
    if(!raw)return;
    try{
      const saved=JSON.parse(raw);
      if(Array.isArray(saved)&&saved.length===teams.length&&
        saved.every(s=>['ready','sent','assigned','complete'].includes(s))&&
        !(saved.includes('ready')&&saved.includes('assigned'))&&
        (!saved.includes('complete')||saved.every(s=>s==='complete')))progress=saved;
    }catch{/* An unreadable record starts a fresh exercise. */}
  }

  return function openAwareness(body,message){
    const points=Academy.promotion().points;
    let done=Academy.hasActivity('awareness');
    const root=document.createElement('section');
    root.className='awareness';
    body.replaceChildren(root);
    function el(parent,tag,text,cls=''){
      const node=document.createElement(tag);
      node.className=cls;node.textContent=text;parent.append(node);
      return node;
    }
    function action(parent,id,label,fn){
      const button=el(parent,'button',label,'primary');
      button.type='button';button.dataset.awareness=id;button.onclick=fn;
      return button;
    }
    if(!done&&points<600){
      el(root,'h3','Campus phishing awareness');
      el(root,'p','This optional assignment unlocks at 600 promotion points. You have '+points+'. Complete IT tickets or file Academy certificates to earn more.');
      return;
    }
    load();
    function update(note){
      try{localStorage.setItem(key,JSON.stringify(progress));temporary=false}catch{temporary=true}
      draw(true);
      message(note,'positive');
    }
    function outbox(){
      const group=el(root,'fieldset','');
      const count=el(group,'legend','');
      const choices=el(group,'div','','awTeams'),checks=[];
      teams.forEach((team,i)=>{
        if(progress[i]!=='ready')return;
        const row=el(choices,'label','');
        const box=el(row,'input','');
        box.type='checkbox';box.checked=true;
        checks.push([i,box]);
        const copy=el(row,'span','');
        el(copy,'strong',(i+1)+'F · '+team.floor);
        el(copy,'small',team.reported+' · '+team.missed);
      });
      const send=action(root,'send','Send simulation',()=>{
        for(const [i,box] of checks)if(box.checked)progress[i]='sent';
        update('Simulation delivered to '+selected()+' fictional staff members.');
      });
      function selected(){return 2*checks.filter(([,box])=>box.checked).length}
      function refresh(){
        count.textContent='Send to · '+selected()+' staff selected';
        send.disabled=!selected();
      }
      for(const [,box] of checks)box.onchange=refresh;
      refresh();
    }
    function report(parent,team,i,stage){
      const panel=el(parent,'article','');
      el(panel,'h4',(i+1)+'F · '+team.floor);
      for(const name of [team.reported,team.missed]){
        const line=el(panel,'div','','awLine');
        el(line,'span',name);
        const miss=name===team.missed;
        el(line,'b',(miss?'Missed':'Reported')+(done?' → Reported':''),miss&&!done?'awMiss':'awPass');
      }
      if(stage===0)return;
      const lesson=el(panel,'div','','awLesson');
      el(lesson,'strong',team.lesson);
      el(lesson,'span',team.note);
      if(progress[i]==='sent'&&!done){
        const assign=action(panel,'assign','Assign lesson',()=>{
          progress[i]='assigned';
          update('Assigned “'+team.lesson+'” to '+team.missed+'.');
        });
        assign.setAttribute('aria-label','Assign lesson to '+team.missed);
      }else{
        el(panel,'b',done||progress[i]==='complete'?'Lesson complete':'Lesson assigned','awPass');
      }
    }
    function draw(focus){
      root.replaceChildren();
      const stage=done?4:progress.includes('ready')?0:progress.includes('sent')?1:progress.includes('assigned')?2:3;
      const assigned=progress.filter(s=>s==='assigned').length;
      const head=el(root,'div','','awLine');
      el(head,'b','Training simulation','awPass');
      el(head,'span',done?'Complete · 100 XP earned':'Step '+(stage+1)+' of 4 · 100 XP');
      const title=el(root,'h3',['Outbox · Phishing awareness','4 of 8 staff reported the exercise',
        'All four lessons assigned','4 of 4 lessons complete','8 of 8 staff reported the follow-up'][stage]);
      el(root,'p',[
        'Reach all four teams, together or in groups. Staff are fictional. No email leaves this device.',
        'Coach each person who missed the warning signs. '+assigned+' of 4 lessons assigned.',
        'Advance one simulated day to check the training register.',
        'Run a second exercise to see whether staff now report suspicious mail to IT.',
        'Reports rose from 4 to 8 in this simulation. A quick report gives IT time to warn others. Keep coaching even after a perfect round.'
      ][stage]);
      if(temporary&&!done)el(root,'small','Storage unavailable. Progress lasts for this session.','awMiss');
      if(stage===0)outbox();
      if(stage===2)action(root,'check','Check completions',()=>{
        progress.fill('complete');
        update('One day later · All four staff members finished their lessons.');
      });
      if(stage===3)action(root,'followup','Run follow-up',()=>{
        const earned=Academy.awardActivity('awareness');
        done=earned||Academy.hasActivity('awareness');
        if(!done){message('Could not record the follow-up. Try again.');return}
        draw(true);
        message(earned?'Awareness training complete · +100 XP':'Awareness training already complete.','positive');
      });
      if(done||progress.some(s=>s!=='ready')){
        if(stage===0)el(root,'h3','Responses so far');
        const cards=el(root,'div','','awTeams');
        teams.forEach((team,i)=>{
          if(done||progress[i]!=='ready')report(cards,team,i,stage);
        });
      }
      if(focus){
        title.tabIndex=-1;
        (stage===1&&assigned?root.querySelector('button'):title).focus();
      }
    }
    draw(false);
  };
})();
