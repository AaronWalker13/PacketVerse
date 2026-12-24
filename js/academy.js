const Academy=(()=>{
  const dialog=$('academy'),library=IncidentLibrary,storage='pv-academy-v1';
  const phases=['normal','incident','defense'],labels=['Baseline','Incident','Defense','Assessment'];
  const titles=Object.values(library.groups).flat(),chapters=Array.from($('chapters').children);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let viewer,topic,lesson,chapter,scenario,progress=0,animation,previous;
  function read(key){
    try{return JSON.parse(localStorage.getItem(key))}catch{return null}
  }
  const player=Courses.student(read(storage),read('pv-service-shift-v1')?.closed);
  const data=player.data;
  function score(){
    const {level,xp}=player.score();
    return 'Level '+level+' · '+xp+' XP';
  }
  function save(){
    try{localStorage.setItem(storage,JSON.stringify(data))}catch{$('saveWarning').hidden=false}
    $('learner').innerHTML=icon('cap');
    el($('learner'),'span','My profile','profileLink');
    $('learner').append(score()+' · '+player.score().count+'/15');
    $('learner').setAttribute('aria-label','Character and certificates · '+score());
    $('learner').title='Character and certificates';
  }
  function credit(tickets){
    const was=data.tickets.length;
    player.credit(tickets);
    if(data.tickets.length!==was)save();
  }
  function el(parent,tag,text='',cls=''){
    const e=document.createElement(tag);e.textContent=text;e.className=cls;parent.append(e);return e;
  }
  function button(parent,label,fn,cls=''){
    const b=el(parent,'button',label,cls);b.type='button';b.onclick=fn;return b;
  }
  const picker=$('classPicker');
  const options=new Map();
  for(const [title,ids] of Object.entries(library.groups)){
    el($('syllabus'),'h3',title);
    const group=el(picker,'optgroup');group.label=title;
    for(const id of ids){
      const b=button($('syllabus'),library.titles[id],()=>select(id));
      group.append(new Option(library.titles[id],id));
      options.set(id,b);
    }
  }
  function update(){
    for(const [id,b] of options){
      b.setAttribute('aria-current',String(topic===id));
      b.classList.toggle('earned',!!data.awards[id]);
      b.title=data.awards[id]?'Certified · '+data.awards[id]:library.titles[id];
    }
    picker.value=topic;
    $('className').textContent=lesson.title;
    $('awardLink').textContent=data.awards[topic]?'View certificate':'150 XP';
    $('awardLink').disabled=!data.awards[topic];
    chapters.forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(i===chapter));
      b.classList.toggle('earned',i===3?!!data.awards[topic]:!!(data.read[topic]&(1<<i)));
    });
  }
  function mark(){
    data.read[topic]|=1<<chapter;
    save();update();
  }
  function pause(){
    cancelAnimationFrame(animation);animation=null;
    $('filmToggle').innerHTML=icon(progress>=1?'restart':'play');
    $('filmToggle').setAttribute('aria-label',progress>=1?'Replay chapter':'Play chapter');
  }
  function frame(t){
    progress=Math.min(1,Math.max(0,t));
    const time=progress*scenario.trace.at(-1).t;
    const state=Engine.snapshot(scenario.trace,time);
    state.time=time;state.showLabels=true;
    state.flagged=scenario.flagged;
    state.visitorCount=topic==='ddos'?scenario.model.count:1;
    viewer.update(state);
    const evidence=scenario.evidence?.findLast(e=>e.t<=time);
    const caption=evidence?evidence.label:topic==='ddos'?
      'Server queue '+(state.queues['4-5']||0)+'/3 · '+state.lost+' dropped · '+state.delivered+' delivered':
      time<scenario.checkTime?'Checking the server identity':scenario.blocked?'Identity mismatch · Data withheld':
      scenario.presented+' · '+Math.max(0,state.delivered-1)+' application messages delivered';
    if($('courseCaption').textContent!==caption)$('courseCaption').textContent=caption;
    $('classSeek').value=progress*100;
  }
  function tick(now){
    frame(progress+Math.min(150,now-previous)*Number($('classSpeed').value)/16000);
    previous=now;
    if(progress>=1){
      pause();mark();
      if(chapter<2)show(chapter+1,true);
      return;
    }
    animation=requestAnimationFrame(tick);
  }
  function play(){
    if(progress>=1)frame(0);
    previous=performance.now();animation=requestAnimationFrame(tick);
    $('filmToggle').innerHTML=icon('pause');$('filmToggle').setAttribute('aria-label','Pause chapter');
  }
  function show(i,auto=!reduced.matches){
    pause();chapter=i;
    $('classroom').hidden=false;
    $('assessment').hidden=i!==3;$('lecture').hidden=i===3;
    update();
    if(i===3)return assess();
    scenario=securityScenario(Engine,topic,phases[i]);
    viewer.build(scenario.model);
    const stats=$('lessonStats');
    stats.replaceChildren();
    const metrics=scenario.metrics||(topic==='ddos'?{'Visitor deliveries':scenario.received+' / 8','Drops':scenario.drops,'Filtered':scenario.filtered}:
      {'Expected':scenario.expected,'Presented':scenario.presented,'App messages':Engine.total(scenario.model)-1});
    for(const [k,v] of Object.entries(metrics)){
      const cell=el(stats,'div');el(cell,'span',k);el(cell,'b',v);
    }
    const notes=$('classNotes');notes.replaceChildren();
    el(notes,'p',lesson.captions[i]);el(notes,'p',lesson.text[i]);
    const review=el(notes,'details');
    el(review,'summary','Compare evidence across all three chapters');
    const table=el(review,'table'),head=el(table,'tr');
    for(const title of ['Observation',...labels.slice(0,3)])el(head,'th',title);
    for(const values of lesson.evidence){
      const row=el(table,'tr');
      values.forEach((v,j)=>el(row,j?'td':'th',v));
    }
    el(review,'p','These are end-of-chapter results from a simulation. Markers summarize observations. No traffic leaves PacketVerse.');
    $('reading').href=lesson.source;
    $('classNext').textContent=['Continue to incident','Continue to defense','Take assessment'][i];
    frame(0);
    if(auto)play();else pause();
  }
  function select(id){
    topic=id;lesson=Courses.lesson(library,id);
    lesson.evidence=library.cases[id]?.stats;
    if(!lesson.evidence){
      const runs=phases.map(phase=>securityScenario(Engine,id,phase));
      const metrics=id==='ddos'?['received','drops','filtered']:['presented','blocked'];
      lesson.evidence=metrics.map(key=>[({received:'Visitor deliveries',drops:'Queue drops',filtered:'Filtered',presented:'Identity',blocked:'Session blocked'})[key],
        ...runs.map(run=>key==='blocked'?run.blocked?'Yes':'No':run[key])]);
    }
    $('schoolGrid').hidden=false;$('student').hidden=true;
    $('classroom').scrollTop=0;
    const next=phases.findIndex((_,i)=>!(data.read[id]&(1<<i)));
    show(next<0?data.awards[id]?0:3:next);
    options.get(id).scrollIntoView({block:'nearest'});
  }
  function assess(){
    const form=$('assessment');form.replaceChildren();
    if(data.read[topic]!==7){
      el(form,'h2','Finish the three chapters first');
      el(form,'p','Watch the animation or read each chapter and use Continue. Your completed chapters are marked above.');
      button(form,'Continue lesson',()=>select(topic),'primary');
      return;
    }
    el(form,'p','Answer both questions correctly to earn your certificate. You can review a chapter and retry.');
    lesson.questions.forEach((q,i)=>{
      const set=el(form,'fieldset');
      el(set,'legend',q.prompt);
      const choices=q.choices.map((_,index)=>index);
      for(let j=choices.length-1;j>0;j--){
        const k=Math.floor(Math.random()*(j+1));
        [choices[k],choices[j]]=[choices[j],choices[k]];
      }
      for(const j of choices){
        const label=el(set,'label'),radio=el(label,'input');
        radio.type='radio';radio.name='q'+i;radio.value=j;radio.required=true;
        label.append(q.choices[j]);
      }
    });
    const submit=el(form,'button','Check answers','primary');submit.type='submit';
    const result=el(form,'p');result.setAttribute('role','status');
    form.onsubmit=e=>{
      e.preventDefault();
      const answers=lesson.questions.map((_,i)=>Number(form.elements['q'+i].value));
      const before=player.score(),repeat=!!data.awards[topic];
      if(!player.grade(library,topic,answers)){
        result.textContent=answers[0]!==lesson.questions[0].answer?'Review the incident evidence, then try again.':'Review the defense and choose the control that protects the affected resource.';
        result.className='pending';return;
      }
      save();update();
      const leveled=before.level<player.score().level;
      profile(topic,repeat?'Already certified · No additional XP':'+150 XP'+(leveled?' · Level up! '+score():' · Both answers correct'));
    };
  }
  function profile(id,message){
    pause();$('schoolGrid').hidden=true;
    const pane=$('student');pane.replaceChildren();pane.hidden=false;pane.scrollTop=0;
    const {level,xp,rank,count}=player.score();
    const bar=el(pane,'div','','classLine');
    const badge=el(bar,'div','','studentBadge');
    badge.innerHTML=icon('shield');
    el(badge,'b',level);
    el(bar,'h2',rank+' · Level '+level);
    button(bar,'Back to lessons',()=>select(topic));
    const meter=el(pane,'progress');meter.max=250;meter.value=level===12?250:xp%250;
    meter.setAttribute('aria-label','Experience toward next level');
    el(pane,'p',xp+' XP · '+(level===12?'Maximum level':(250-xp%250)+' XP to the next level')+' · '+count+'/15 certificates · '+data.tickets.length+'/5 unique IT tickets');
    if(message)el(pane,'p',message,'awardNotice');
    const line=el(pane,'div','','nameLine');
    const label=el(line,'label','Character name');label.htmlFor='playerName';
    const name=el(line,'input');name.id='playerName';name.value=data.name;name.maxLength=40;
    name.oninput=()=>{data.name=name.value.trim()||'Campus learner';save();if($('certName'))$('certName').textContent=data.name};
    if(id&&data.awards[id]){
      const cert=el(pane,'article');cert.id='certificate';
      el(cert,'b','PacketVerse   /   Security Academy');
      el(cert,'h2','Certificate of completion');
      el(cert,'div',data.name).id='certName';
      el(cert,'p','Completed the visual course and passed the assessment in');
      el(cert,'h2',library.titles[id]);
      el(cert,'small',data.awards[id]+'  ·  PacketVerse simulation credential');
      const actions=el(pane,'div','','classLine');
      button(actions,'Print / Save PDF',()=>window.print());
      const next=titles.find(key=>!data.awards[key]);
      if(next)button(actions,'Next · '+library.titles[next],()=>select(next),'primary');
    }
    el(pane,'h3','My certificates');
    if(!count)el(pane,'p','Earn 150 XP for each new certificate and 100 XP per unique help desk ticket. Every 250 XP advances your character one level.');
    for(const key of titles)if(data.awards[key])button(pane,library.titles[key],()=>profile(key),'credential');
    const tracks=el(pane,'details');el(tracks,'summary','Track progress and XP');
    for(const [title,ids] of Object.entries(library.groups)){
      const n=ids.filter(key=>data.awards[key]).length;
      const line=el(tracks,'div','','classLine');
      el(line,'span',title);el(line,'b',n+' / '+ids.length+' · '+150*n+' XP');
    }
    const line2=el(tracks,'div','','classLine');el(line2,'span','IT Operations');el(line2,'b',data.tickets.length+' / 5 · '+100*data.tickets.length+' XP');
    el(tracks,'p','Every 250 XP advances your character one level. Replaying a completed course or ticket keeps your highest level.');
  }
  function open(id){
    if(dialog.open)return;
    setPlay(false);
    if($('tour').getAttribute('aria-pressed')==='true')view.tour();
    dialog.showModal();
    viewer??=makeStudioView($('courseScene').querySelector('canvas'),null,null,true);
    save();
    select(options.has(id)?id:titles.find(k=>!data.awards[k])||titles[0]);
  }
  $('academyButton').onclick=()=>open();
  $('learner').onclick=()=>profile(data.awards[topic]?topic:Object.keys(data.awards).at(-1));
  $('awardLink').onclick=()=>profile(topic);
  $('leaveAcademy').onclick=()=>dialog.close();
  dialog.onclose=pause;
  picker.onchange=()=>select(picker.value);
  chapters.forEach((b,i)=>b.onclick=()=>show(i));
  $('filmToggle').onclick=()=>animation?pause():play();
  $('classSeek').oninput=e=>{frame(Number(e.target.value)/100);pause()};
  $('classNext').onclick=()=>{mark();show(chapter+1);$('classroom').scrollTop=0};
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open)pause()});
  return {open,credit,score};
})();
