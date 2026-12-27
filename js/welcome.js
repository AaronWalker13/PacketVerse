// A separate viewer keeps the intro independent of the user's open project and clock.
(()=>{
  const dialog=$('welcome'),pref='packetverse.skipIntro';
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const model=Engine.example('officeBlock');
  const demo=Engine.run({...model,count:1});
  const starts=demo.filter(e=>e.type==='start');
  const duration=demo.at(-1).t;
  const captions=[
    'The upstairs PC sends a packet to the floor switch.',
    'The switch forwards it down the wiring closet to the IT router.',
    'The router sends it through the buried fiber to the data center.',
    'The core switch passes the packet to the web server.',
    'Delivered in '+duration+' simulated milliseconds. Trace each step or build your own network.'
  ];
  const lessons=[
    {title:'What is a packet?',at:1.2,
      text:'A packet is a small piece of data with a destination. Follow the gold packet along the cable coming out of the upstairs computer.',
      question:'The computer wants to reach the server. Which device does the traffic reach first?',choices:['The floor switch','The IT router'],answer:0,
      feedback:'The floor switch receives the packet first because the computer’s Ethernet cable connects directly to it.'},
    {title:'Follow the first hop',at:5.8,
      text:'A trace shows the path a packet takes. In this model, each cable crossing is one hop. The floor switch receives the packet upstairs and forwards it down the building.',
      question:'Where does it go next?',choices:['Straight to the server','Down to the IT router'],answer:1,
      feedback:'The vertical orange cable carries the packet to IT on the first floor.'},
    {title:'Cross the network',at:11,
      text:'Routers connect networks. In PacketVerse the simulator chooses a path when a message starts, using link delays and queue lengths. Here the router forwards the packet under the road.',
      question:'Which link connects the two buildings?',choices:['The underground fiber','The cable to the studio PC'],answer:0,
      feedback:'The fiber carries the packet from the IT router to the core switch across the street.'},
    {title:'Read a trace',at:16,
      text:'The packet reached the core switch at 14 ms. The final hop takes another 4 ms. You can use the simulator timeline to see where a packet spends time.',
      question:'When will this packet arrive?',choices:['At 14 ms','At 18 ms'],answer:1,
      feedback:'The whole journey takes 18 simulated milliseconds. The animation slows it down so you can watch.'},
    {title:'Try a cable failure',at:11,
      text:'What if the fiber breaks while the packet is crossing the street? Cut the link at 11 ms and compare the result with a working connection.',
      experiment:true}
  ];
  let viewer,elapsed=0,animation=0,previous,step=-1,cut=false,trace=demo;
  const brand=document.querySelector('header .brand').cloneNode(true);
  $('welcomeBrand').append(brand);
  $('filmSeek').max=duration;
  function remember(){
    try{$('rememberSkip').checked=localStorage.getItem(pref)==='yes'}catch{$('rememberSkip').disabled=true}
  }
  $('rememberSkip').onchange=()=>{
    try{localStorage.setItem(pref,$('rememberSkip').checked?'yes':'no')}
    catch{$('rememberSkip').checked=false;$('rememberSkip').disabled=true;$('returnHint').textContent='This browser blocked saving the preference.'}
  };
  function controls(){
    const label=animation?'Pause animation':elapsed>=duration?'Replay animation':'Play animation';
    $('filmPlay').title=label;
    $('filmPlay').setAttribute('aria-label',label);
    $('filmPlay').innerHTML=icon(animation?'pause':elapsed>=duration?'restart':'play');
  }
  function pause(){
    cancelAnimationFrame(animation);animation=0;controls();
  }
  function render(t){
    elapsed=Math.min(t,duration);
    const state=Engine.snapshot(trace,elapsed);
    Object.assign(state,{guide:true,time:elapsed,progress:elapsed/duration});
    viewer.update(state,null,'select');
    const stage=elapsed>=duration?4:Math.max(0,starts.findLastIndex(e=>e.t<=elapsed));
    $('filmSeek').value=elapsed;
    $('filmTime').value=elapsed.toFixed(1)+' ms';
    $('segment').textContent=state.lost?'Dropped':stage===4?'Delivered':'Hop '+(stage+1)+' / 4';
    $('caption').textContent=state.lost?'The fiber failed at 11 ms. The packet never reached the server.':captions[stage];
  }
  function tick(now){
    render(elapsed+Math.min(120,Math.max(0,now-previous))/790);
    previous=now;
    if(elapsed>=duration)pause();
    else animation=requestAnimationFrame(tick);
  }
  function play(){
    pause();if(elapsed>=duration)render(0);
    previous=performance.now();animation=requestAnimationFrame(tick);controls();
  }
  $('filmPlay').onclick=()=>animation?pause():play();
  $('filmSeek').oninput=e=>{pause();render(+e.target.value);controls()};
  function page(index){
    pause();step=index;cut=false;trace=demo;
    $('opening').hidden=index>=0;
    $('lesson').hidden=$('replayIntro').hidden=index<0;
    $('returnHint').hidden=index>=0;
    $('skip').firstChild.textContent=index>=0?'Open simulator ':'Skip intro ';
    dialog.setAttribute('aria-labelledby',index>=0?'lessonTitle':'welcomeTitle');
    if(index<0){
      render(motion.matches?11:0);
      if(!motion.matches)play();
      return;
    }
    const l=lessons[index];
    render(l.at);controls();
    $('lessonCounter').textContent='Packet tracing · '+(index+1)+' of '+lessons.length;
    $('lessonTitle').textContent=l.title;
    $('lessonText').textContent=l.text;
    $('nextLesson').textContent=l.experiment?'Try in simulator':'Next lesson';
    $('backLesson').textContent=index?'Back':'Intro';
    const exercise=$('exercise');
    exercise.replaceChildren();
    const result=document.createElement('div');
    result.className='result';result.setAttribute('aria-live','polite');
    if(l.experiment){
      const button=document.createElement('button');
      button.textContent='Cut the fiber';
      button.onclick=()=>{
        pause();cut=!cut;
        const test=Engine.example('officeBlock');
        test.count=1;
        if(cut)test.links.find(link=>link.a===3&&link.b===4).fail=11;
        trace=Engine.run(test);
        render(cut?11:duration);controls();
        button.textContent=cut?'Restore and retry':'Cut the fiber';
        result.textContent=cut?'Dropped at 11 ms. There is no backup route to the data center.':'The retry arrived at 18 ms. Try cutting the same link in Live mode.';
      };
      exercise.append(button);
    }else{
      exercise.append(l.question);
      l.choices.forEach((choice,i)=>{
        const button=document.createElement('button');
        button.textContent=choice;
        button.onclick=()=>{
          for(const b of exercise.querySelectorAll('button'))pressed(b,b===button);
          result.textContent=(i===l.answer?'Correct! ':index===0?'':'Try again. ')+l.feedback;
          if(index===0){
            const repair=document.createElement('button');
            repair.textContent='IT career · Guided Ethernet repair';
            repair.onclick=()=>$('startCareer').click();
            result.append(repair);
          }
          if(index===3&&i===l.answer){render(duration);controls()}
        };
        exercise.append(button);
      });
    }
    exercise.append(result);
    $('lessonTitle').focus({preventScroll:true});
    dialog.scrollTop=0;
  }
  function open(){
    setPlay(false);
    if($('tour').getAttribute('aria-pressed')==='true')view.tour();
    $('startSandbox').disabled=!!live;
    $('morePaths').open=false;
    dialog.showModal();
    if(!viewer){
      viewer=makeStudioView(document.querySelector('#movie canvas'),null,null,true);
      viewer.build(model);
    }
    page(-1);
  }
  function enter(){
    pause();dialog.close();
  }
  $('enter').onclick=$('skip').onclick=()=>{enter();ButtonGuide.offer()};
  $('startSandbox').onclick=()=>{if(load(Engine.example('sandbox'))){enter();ButtonGuide.offer()}};
  $('startSecurity').onclick=()=>{enter();openSecurity()};
  $('startSoc').onclick=()=>{enter();openOperations()};
  $('startCareer').onclick=()=>{enter();Career.start()};
  $('startCampus').onclick=()=>{enter();Career.start(true)};
  $('begin').onclick=()=>page(0);
  $('backLesson').onclick=()=>page(step-1);
  $('replayIntro').onclick=()=>page(-1);
  $('nextLesson').onclick=()=>{
    if(step<lessons.length-1)return page(step+1);
    if(live){enter();notice('End live to load the Four-floor campus example.');return}
    if(!load(Engine.example('campus')))return;
    enter();$('traceFirst').click();
  };
  $('learn').onclick=open;
  dialog.oncancel=()=>pause();
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open)pause()});
  motion.onchange=()=>{if(motion.matches)pause()};
  remember();
  const [section,lesson]=location.hash.split('/');
  const topic=Object.hasOwn(IncidentLibrary.titles,lesson)?lesson:undefined;
  if(section==='#campus')Career.start(true);
  else if(section==='#academy')Academy.open(topic);
  else if(section==='#career')Career.start();
  else if(section==='#soc')openOperations(lesson==='fiber'?'fiber':topic);
  else if(section==='#security')openSecurity(topic);
  else if((!section&&$('rememberSkip').checked)||section==='#studio'||section==='#sandbox')ButtonGuide.offer();
  else if(!$('rememberSkip').checked&&!['#studio','#sandbox','#walk','#blueprint'].includes(location.hash))open();
})();
