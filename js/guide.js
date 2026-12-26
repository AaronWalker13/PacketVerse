// Use the same catalog as the lab so new lessons appear in both places.
const ButtonGuide=(()=>{
  const menu=$('exampleList'),button=$('examples'),key='packetverse.buttonTour';
  const groups={
    Networks:{campus:'Four-floor campus',office:'Office network',busy:'Office at peak load',room:'Server room',lab:'Routing lab'},
    'Security lab':{soc:'Operations center',security:'All security lessons'}
  };
  for(const [label,ids] of Object.entries(IncidentLibrary.groups)){
    groups[label]=Object.fromEntries(ids.map(id=>[id,IncidentLibrary.titles[id]]));
  }
  for(const [name,choices] of Object.entries(groups)){
    const section=document.createElement('details'),title=document.createElement('summary');
    section.name='examples';title.textContent=name;section.append(title);
    for(const [id,text] of Object.entries(choices)){
      const choice=document.createElement('button');
      choice.dataset.example=id;choice.textContent=text;section.append(choice);
    }
    menu.append(section);
  }
  function toggle(open){
    menu.hidden=!open;button.setAttribute('aria-expanded',open);
    if(open){
      position();menu.scrollTop=0;
      for(const group of menu.querySelectorAll('details'))group.open=false;
    }
  }
  button.onclick=()=>toggle(menu.hidden);
  menu.onclick=e=>{
    const option=e.target.closest('button');
    if(!option)return;
    toggle(false);button.focus();
    if(option.id==='openTips')start();
    else loadExample(option.dataset.example);
  };
  const guide=document.createElement('section');
  guide.id='buttonTour';guide.hidden=true;
  guide.setAttribute('aria-label','Button tour');
  guide.innerHTML='<div aria-live="polite"><small></small><h2></h2><p></p></div>'+
    '<div><button id="skipTips">Skip tour</button><button id="previousTip">Back</button><button id="nextTip" class="primary">Next</button></div>';
  document.body.append(guide);
  let target,steps,index;
  function position(){
    const clamp=(x,width)=>Math.max(8,Math.min(x,innerWidth-width-8));
    if(!menu.hidden){
      const r=button.getBoundingClientRect();
      menu.style.left=clamp(r.left,menu.offsetWidth)+'px';
      menu.style.top=r.bottom+6+'px';
      menu.style.maxHeight=innerHeight-r.bottom-18+'px';
    }
    if(!target)return;
    const r=target.getBoundingClientRect(),center=r.left+r.width/2;
    const left=clamp(center-guide.offsetWidth/2,guide.offsetWidth);
    const below=r.bottom+guide.offsetHeight+22<innerHeight;
    guide.classList.toggle('above',!below);
    guide.style.left=left+'px';
    guide.style.top=Math.max(6,below?r.bottom+14:r.top-14-guide.offsetHeight)+'px';
    guide.style.setProperty('--tip',Math.min(guide.offsetWidth-16,Math.max(16,center-left))+'px');
  }
  function stop(){
    target?.classList.remove('tipTarget');target=null;guide.hidden=true;
  }
  function show(i){
    stop();index=i;
    if(i>=steps.length){$('world').focus({preventScroll:true});return}
    const [id,title,copy]=steps[i];
    target=$(id);target.classList.add('tipTarget');
    guide.querySelector('small').textContent='Button tour · '+(i+1)+' of '+steps.length;
    guide.querySelector('h2').textContent=title;
    guide.querySelector('p').textContent=copy;
    $('previousTip').hidden=i===0;
    $('nextTip').textContent=i===steps.length-1?'Done':'Next';
    guide.hidden=false;position();
    $('nextTip').focus({preventScroll:true});
  }
  function start(){
    try{localStorage.setItem(key,'seen')}catch{}
    const empty=!project.nodes.length;
    steps=[
      empty?['starter','Start with three devices','Add a computer, router and server in one click. You can move them or undo the whole change.']:
        ['run','Watch packets travel','Run starts the simulation from the beginning. Select a numbered packet to follow its journey.'],
      ['connect','Connect two devices','Choose this tool, then select each device in turn. Select the new link to switch between Ethernet, fiber and Wi-Fi.'],
      ['displayMode','Explore the network',view.available?'Choose Blueprint to edit a diagram or Immersive to walk the campus. Drag to look around and use WASD to move. Press M for the campus map, T to chat or E to interact.':'Blueprint shows an editable diagram. Drag devices to rearrange them.'],
      ['examples','Choose your next challenge','Open a group for networks or security lessons. Choose Sandbox to build from scratch. You can replay this tour here anytime.']
    ];
    if(!empty&&!$('journey').hidden)steps.splice(1,0,['traceFirst','Trace one packet','Follow the first packet hop by hop. Use the timeline below to pause or rewind the trip.']);
    show(0);
  }
  $('skipTips').onclick=()=>{stop();button.focus()};
  $('previousTip').onclick=()=>show(index-1);
  $('nextTip').onclick=()=>show(index+1);
  function outside(e){
    if(!menu.hidden&&!menu.contains(e.target)&&!button.contains(e.target))toggle(false);
    if(target&&!guide.contains(e.target))stop();
  }
  document.addEventListener('pointerdown',outside,true);
  document.addEventListener('focusin',outside);
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&(target||!menu.hidden)){
      e.stopImmediatePropagation();stop();toggle(false);button.focus();
    }
  },true);
  window.addEventListener('resize',position);
  window.addEventListener('scroll',position,true);
  return {offer(){
    try{if(localStorage.getItem(key))return}catch{}
    if(!live&&!document.querySelector('dialog[open]'))start();
  }};
})();
