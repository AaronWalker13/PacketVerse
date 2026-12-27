// These lessons operate only on fictional campus records and local Engine fixtures.
function campusLabs({el,action,body,message,open,coverage,go}){
  const choice=(text,fn)=>action(text,fn,body,'passLine');
  const shuffle=items=>{
    const a=items.slice();
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));[a[j],a[i]]=[a[i],a[j]];
    }
    return a;
  };
  const reviews=[
    ['A moved PC has no link light. Its neighbor works.',
      ['Which part should you inspect first?','The cable and switch port','The website name','A link light checks the physical connection.'],
      ['The light returns. How do you know the job is done?','Load the requested site from that PC','Close the ticket as soon as the light turns green','The user needs a working service, which takes more than a cable.']],
    ['A student loses video at a desk but the same laptop works in the hall.',
      ['What isolates the problem?','Compare signal in both places','Replace the laptop battery','Changing location while keeping the device fixed isolates coverage.'],
      ['How do you avoid moving the problem to another desk?','Test calls from both desks','Check only the nearest desk','A shared wireless change affects every resident nearby.']],
    ['A computer reaches the local router and a remote server by address. The website name fails.',
      ['What should you investigate?','The DNS resolver','The default gateway','The remote address already works. DNS translates names into addresses.'],
      ['What proves the repair?','Open the site by name and confirm the expected page','Ping the server address again','A numeric address skips name lookup.']],
    ['A router needs servicing during an exam.',
      ['What belongs in the change plan?','A tested backup route and a rollback plan','A second cable to the same router','Two cables through one router still depend on it.'],
      ['One student can log in after the switch. What next?','Check both departments and compare response times','Assume every service recovered','One path cannot prove every affected service is available.']],
    ['Staff report an unexpected login request. One person approved it.',
      ['Which response limits further exposure?','Revoke the affected session and contact IT','Delete the message and move on','Removing a message does not end an active session.'],
      ['What should be in the handoff?','Time, affected service, containment and follow-up','A copy of the employee password','Never collect credentials for a ticket. Record evidence and actions.']],
    ['Two outages in a month affected both residence rooms. Both depend on one uplink.',
      ['Which investment addresses the shared failure?','An independent uplink and scheduled recovery tests','Faster screens in each room','Trace both paths to identify the shared dependency.'],
      ['How will you judge the investment?','Measure downtime and test failover with residents','Count how many cables arrived','Recovery time and service reachability measure the outcome.']]
  ];
  function review(){
    const job=Academy.promotion();
    el('h3',job.title+' · '+job.points+' points');
    if(!job.next)return el('p',job.goal);
    el('p','Next promotion · '+job.next[1]);
    for(const [text,ok] of [[job.next[0]+' promotion points',!job.remaining],...job.tasks])
      el('p',(ok?'✓  ':'○  ')+text,ok?'positive':'');
    const ready=!job.remaining&&job.tasks.every(([,ok])=>ok);
    el('p','Find assignments and repairs in IT Mail. Open Security academy for the defense game. A review requires two correct decisions in a row.');
    const [story,...questions]=reviews[job.grade];
    function ask(step){
      body.replaceChildren();message('');
      el('h3',job.next[1]+' · Review '+(step+1)+' of 2');el('blockquote',story);
      const [q,right,wrong,why]=questions[step];
      el('p',q);
      for(const answer of shuffle([right,wrong]))choice(answer,()=>{
        body.replaceChildren();el('h3',answer===right?'Evidence accepted':'Review the evidence');el('p',why);
        if(answer!==right)return choice('Retry review',()=>ask(0));
        if(!step)return choice('Next decision',()=>ask(1));
        Academy.awardActivity('review-'+(job.grade+1));
        el('h3','Promoted to '+Academy.promotion().title);
        choice('See next requirements',()=>open('review'));
      });
    }
    action('Start promotion review',()=>ask(0),body,'primary').disabled=!ready;
  }

  const rooms=[
    ['coverage','Room 204','June’s call drops at her desk'],
    ['cable','Room 203','Sam’s wired study PC is offline'],
    ['router','Lounge','Every resident lost internet access'],
    ['console','Games','The console cannot join a match']
  ];
  function dorm(){
    el('h3','Residence hall · Service board');
    el('p','Each request starts with the reported fault. Find where the connection stops, fix it and test the student’s task. Earn 100 XP per first repair.');
    for(const [id,place,title] of rooms){
      choice((Academy.hasActivity('lab-'+id)?'✓  ':'')+place+' · '+title,()=>repair(id,place,title));
    }
    choice('Arcade · Red Hat vs White Hat',()=>open('arena'));
    if(view.available&&!$('desktop').open){
      el('h3','Visit a room');
      const row=el('div','','passRow');
      for(const name of ['Student residence','Residence games','Room 203','Room 204'])action(name,()=>go(name),row);
    }
  }
  function repair(id,place,title){
    const back=()=>choice('Back to residence',()=>open('dorm'));
    body.replaceChildren();message('');
    if(id==='coverage'){coverage();back();return}
    const p=Engine.example('officeBlock');
    const cable=id==='cable',router=id==='router';
    const fault=cable?[1,2]:router?[3,4]:[2,3];
    const link=p.links.find(l=>Engine.key(l.a,l.b)===Engine.key(...fault));
    link.fail=0;
    // The game console and room PC use separate practice networks.
    const device=cable?'Study PC':router?'Lounge laptop':'Game console';
    const proof=cable?'Upload assignment':router?'Test both residents’ websites':'Join test match';
    const test=(src,dst)=>Engine.snapshot(Engine.run({...p,src,dst,count:1,protocol:'TCP',port:443}),Infinity).delivered===1;
    const facts=[
      [2,'Local switch','Check the cable between the device and its switch.'],
      [3,'Residence router','The switch works. Check its connection to the router.'],
      [5,'Campus server','Local devices can communicate. Check the router’s campus uplink.']
    ];
    const fixes=['Replace the damaged desk cable','Reconnect the game switch to the router','Reseat the lounge router uplink'];
    const stop=cable?0:router?2:1;
    const handoff=cable?
      ['Why did only Sam lose access?','The break was before the first switch','The shared campus server went down','The desk could not even reach the switch. Other residents still reached the server.']:
      router?['Why did full Wi-Fi bars hide the outage?','Bars measure the local radio connection','Bars prove the whole internet path is healthy','Devices could reach the router over Wi-Fi, but its wired campus connection was down.']:
      ['Which evidence rules out a broken console cable?','The console reached its local switch','The lounge could reach the website','The first reply crossed the console cable. The next hop failed between the switch and the router.'];
    let checked=0,changed=false;
    function draw(note=''){
      body.replaceChildren();message('');
      el('h3',place+' · '+title);
      explain(body,'Ethernet','Switch','Router','Wi-Fi');
      el('p',device+' → local switch → residence router → campus server');
      el('blockquote',router?'Wi-Fi shows full bars. Both the lounge laptop and another resident connected directly to the router lost web access.':cable?'My desk light is dark. My roommate is still online.':'The console sees the game switch, but the lobby will not load. The lounge laptop works.');
      for(const [dst,label] of facts.slice(0,checked))el('p',label+' · '+(test(1,dst)?'Reply received':'No reply'));
      if(note)el('blockquote',note);
      if(checked<(changed?3:stop+1)){
        choice('Test '+facts[checked][1],()=>{checked++;draw()});
      }else if(!changed){
        el('p','Where is the first break? Choose one change.');
        choice('Check a second resident’s connection',()=>draw(test(6,5)?'The second device reaches the server. Look for a local fault.':'Both devices fail across the same uplink. Check their shared path.'));
        for(const fix of shuffle(fixes))choice(fix,()=>{
          if(fix!==fixes[stop])return draw(facts[stop][2]);
          link.fail=null;changed=true;checked=0;
          draw('Connection restored. Repeat the same checks to compare with the failure.');
        });
      }else choice(proof,()=>{
        if(!test(1,5)||!test(6,5))return draw('Another path is still down.');
        body.replaceChildren();
        el('h3','Student test passed · Choose a handoff note');
        el('blockquote','Before · '+facts[stop][1]+' was the first failed check. After · All three checks passed and both devices reached the server.');
        const [question,right,wrong,why]=handoff;
        el('p',question);
        for(const answer of shuffle([right,wrong]))choice(answer,()=>{
          if(answer!==right)return draw(why+' Run the student test again before closing.');
          const earned=Academy.awardActivity('lab-'+id);
          body.replaceChildren();el('h3','Service restored'+(earned?' · +100 XP':' · Already credited'));
          el('p',why+' The student confirmed the service works.');
          back();
        });
      });
      back();
      if(id==='console')choice('Play Red Hat vs White Hat',()=>open('arena'));
    }
    draw();
  }

  // Red is an automated deck of fictional incidents. Students defend and verify.
  const deck=[
    ['Traffic flood','The ticket portal is swamped with requests. Students are timing out.','Limit excess requests','A normal student submission completes','The portal rejects every request','Keep the service usable while limiting the surge.'],
    ['Fake access point','A second network is pretending to be residence Wi-Fi. Its identity check fails.','Require verified campus Wi-Fi','The approved network passes identity checks','Both networks have similar names','A familiar name alone does not prove who runs a network.'],
    ['False DNS answer','The school portal name leads to the wrong address. Its normal address still works.','Restore trusted name resolution','The portal name returns the approved address','The router responds to a ping','DNS maps a name to its destination. Check the mapping itself.'],
    ['Stolen session','An old account session is active after its owner signed out.','Revoke active sessions','The old session is refused and a fresh login works','The home page loads','A session can keep granting access independently of the login page.'],
    ['Phishing','Staff receive an unexpected request for their passwords in an imitation campus email.','Report and quarantine the message','The message is removed and recipients warned','The sender logo looks official','Report suspicious requests through a known channel.'],
    ['Unprotected traffic','A private student form shows an insecure connection warning.','Require encrypted, verified connections','The form uses a verified secure connection','The form loads faster','Encryption protects data in transit and identity checks help confirm the destination.']
  ];
  function arena(){
    const rounds=shuffle(deck);
    let white=0,red=0;
    el('h3','Red Hat vs White Hat');
    el('p','Red Hat is a simulated opponent. You lead White Hat. Protect campus services by choosing a defense and proving it worked. First to four wins. A mistake gives Red the round.');
    el('blockquote','Six incidents · Sudden death at 3–3 · 100 XP for your first win');
    action('Start match',round,body,'primary');
    function score(){
      body.replaceChildren();message('');
      const board=el('div','','arenaScore');
      for(const [name,n] of [['Red Hat',red],['White Hat',white]]){
        const lane=el('div','',name==='Red Hat'?'redLane':'whiteLane',board);
        el('strong',name+'   '+n+' / 4','',lane);
        const meter=el('progress','','',lane);meter.max=4;meter.value=n;meter.setAttribute('aria-label',name);
      }
    }
    function round(){
      score();
      const n=red+white,[attack,story,defense,proof,wrong,why]=rounds[n%rounds.length];
      el('h3',(n===6?'Sudden death':'Round '+(n+1))+' · '+attack);
      el('blockquote',story);
      const controls=el('div');
      function options(prompt,items,choose){
        controls.replaceChildren();el('p',prompt,'',controls);
        for(const text of shuffle(items))action(text,()=>choose(text),controls,'passLine');
      }
      options('Choose a defense',[defense,...shuffle(deck.map(d=>d[2]).filter(d=>d!==defense)).slice(0,2)],answer=>{
        if(answer!==defense)return result(false);
        options('Defense applied. What proves recovery?',[proof,wrong],answer=>result(answer===proof));
      });
      function result(win){
        if(win)white++;else red++;
        score();el('h3',(win?'White Hat':'Red Hat')+' takes the round');
        el('p',why);el('blockquote',defense+' → '+proof+'.');
        if(Math.max(red,white)<4)return action('Next round',round,body,'primary');
        const earned=white===4&&Academy.awardActivity('lab-defense');
        el('h3',white===4?'Campus defended'+(earned?' · +100 XP':' · Already credited'):'Red Hat wins · Try a rematch');
        action('Rematch',()=>open('arena'),body,'primary');
      }
    }
  }
  return {dorm,arena,review,...Object.fromEntries(rooms.map(room=>[room[0],()=>repair(...room)]))};
}
