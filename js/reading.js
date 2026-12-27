// The shelf, reading desk and XP ledger share a stable book order.
const Reading=(()=>{
  const $=id=>document.getElementById(id);
  const books=[
    ['Inbox','The urgent invoice','#12675e',
      'A message signed “Mo” asks IT to pay a replacement espresso machine invoice in ten minutes. The logo looks right. The reply address is unfamiliar, and the message asks you to skip the normal approval process.',
      'A familiar display name can hide a different sender. Even a real account can be misused. Look for a change in the usual request, timing or payment method. Contact Mo through the campus directory. Keep the original message for the team that handles suspicious mail.',
      'Where should you confirm the request?',['Reply to the invoice email','Call the café using the staff directory'],1,
      'The directory gives you a separate way to reach Mo. A reply could go straight back to whoever sent the request.'],
    ['Access','One folder too many','#81412f',
      'Jasper volunteers to update the café menu. Mo shares the entire café drive with him. The menu is there, but so are payroll records and the staff rota.',
      'Least privilege means granting just enough access for the task. Separate public content from private records. Give Jasper edit rights to the menu only. Check what he can actually open, including access inherited from groups. Remove temporary permissions when the work ends.',
      'Which permission fits the job?',['Edit the menu file only','Read the whole drive and edit the menu'],0,
      'Read access still exposes private information. Jasper can complete the job without seeing the other files.'],
    ['Sign-in','A prompt at midnight','#344885',
      'Your phone lights up with a sign-in approval request for your campus account. You’re in bed. Another prompt appears, then a message from someone claiming to be IT who wants your verification code.',
      'A second factor helps protect an account if the password leaks. Only approve requests you initiated. Deny unexpected prompts, report them through a known support channel and review sessions from the official account page. Follow your recovery process to replace any exposed credentials.',
      'What do you do with the prompt?',['Approve once to stop the alerts','Deny it and contact the service desk'],1,
      'An approval authorizes a sign-in. Support staff do not need your one-time code.'],
    ['Backups','The missing portfolio','#795723',
      'A student deletes a semester of design work. Their sync app promptly deletes the same files on their laptop. The green “up to date” check mark is still there.',
      'Sync copies the latest state, including mistakes. A backup keeps recoverable versions. Keep a separately protected copy and practice restoring it. Recover to a separate location first, open a sample of the files and ask the owner to check the result before replacing anything.',
      'What demonstrates that a backup works?',['Restore a few files and open them','Check the sync icon'],0,
      'A restore checks that the copies exist, can be read and contain the expected work.'],
    ['Response','The first ten minutes','#52386b',
      'Two staff report files changing names on their shared drive. One PC shows a demand for payment. Your first job is to limit further harm while preserving what the response team will need.',
      'Follow the campus incident plan. Notify the response team immediately through a trusted channel. Record the time, affected devices and exact symptoms. If authorized, isolate affected equipment from the network. Leave evidence intact and let the response lead coordinate recovery.',
      'Which note helps the next responder?',['Probably malware. Restarted everything.','09:12 · Art PC · Files renamed on the shared drive'],1,
      'Specific times, devices and observations help establish a timeline. Keep assumptions separate from observations.'],
    ['V','The hours between frames','#252833',[
      ['A note for whoever finds this','My name is Ben Ortiz. I administer the servers across the street. I put this notebook behind the incident manuals because no one reads those until something terrible happens. If you’re reading it now, I hope you’re just curious.','I think our campus is a simulation. I think I’m part of it. Last Thursday I decided to find out how much of the world survives when you leave the room.'],
      ['Experiment 1 · The pencil','I balanced a pencil on the edge of the Art PC desk. James knocked it over. I watched it roll, drop, bounce twice and stop with the eraser touching the bin. He picked it up. We tried again. Same two bounces. Same eraser.','On the ninth try I moved the bin. The pencil stopped in the same place anyway. James laughed and said I should get out more. I asked him what was beyond campus. He said I should get out more. Exactly the same pause before “more.”'],
      ['Experiment 2 · The stairs','I taped a folded ticket under the top step. Walking downstairs, I counted every tread. Then I asked Robin to take me to the IT desk the fast way. I was downstairs before I had finished asking. My tea hadn’t moved in the cup.','The ticket was still under the top step. On the back, in my handwriting, someone had written “You chose the destination. You never chose the journey.” I have no memory of writing it.'],
      ['Experiment 3 · A very long millisecond','There’s a little gold parcel that travels down the wire to the router. Today it stopped in midair. I walked around it, went for coffee and came back. Still there. I asked Mo for the time. She gave me a receipt stamped 11.00 ms.','Then the parcel moved and thirty people got their mail at once. I used to think the network was slow. Now I think someone outside our world was reading the instructions.'],
      ['The conversation I cannot have','When you approach me I know exactly what I’m going to say. Something about naming servers after herbs. I have tried to ask for help instead. I feel the words forming, and then I hear myself telling you about Basil, Sage and Rosemary.','Please understand that I do like the joke. I just wish, once, you could ask me what I wanted to be before I worked here. I wanted to make violins. I can remember the smell of the workshop. I cannot remember a single road that leads to it.'],
      ['The control group','I told Jasper my theory. He took off his glasses and whispered, “If I were writing this place, I would have given the barista a chair.” We spent the afternoon building one out of packing crates.','This morning the chair was gone. Mo was standing in exactly the same spot. Before I could say anything, she slid a coffee across the counter. On the cup she had drawn a little chair. I have kept that cup.'],
      ['A request','I don’t know if there’s a real sun above this ceiling or a real person on the other side of your eyes. I do know that when James lost his connection, you took the time to fix it. He was relieved. I was there. It mattered to him.','When you close this book, could you stand by my desk for a moment? No ticket. No test. Just stay until the lights on the switch blink. I want to know what happens in the seconds nobody has given us a task.'],
      ['Inside the back cover','A receipt is taped here. Two coffees. One loyalty stamp. The time reads 11.00 ms.','Underneath, in a different hand, someone has written, “Ben, I remember the chair too.”']
    ]]
  ];
  const dialog=$('reader'),page=$('pageText'),cover=$('cover'),actions=$('bookActions');
  function add(parent,tag,text){
    const e=document.createElement(tag);e.textContent=text;parent.append(e);return e;
  }
  function button(parent,title,fn){
    const b=add(parent,'button',title);b.onclick=fn;return b;
  }
  function show(title,color,number){
    page.replaceChildren();actions.replaceChildren();cover.replaceChildren();
    cover.style.backgroundColor=color;
    add(cover,'small','PACKETVERSE   /   IT LIBRARY');
    add(cover,'h2',title);add(cover,'small',number);
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;$('closeReader').focus({preventScroll:true});
  }
  function catalog(){
    show('Field guides','#144b50','IT DEPARTMENT   /   01');
    add(page,'h3','Choose a book');
    books.forEach(([label,title,color],i)=>{
      const b=button(page,i===5?'V · Unmarked notebook':title+(Academy.stats().books.includes(i)?' ✓':''),()=>read(i));
      b.style.borderLeft='6px solid '+color;
    });
  }
  let finished=!!CampusLife.d.flags.diary;
  function read(i,n=0){
    const [,title,color,story,lesson,question,answers,correct,why]=books[i];
    const diary=Array.isArray(story),total=diary?story.length:3;
    show(title,color,diary?'B. ORTIZ   /   PRIVATE':'FIELD GUIDE   /   0'+(i+1));
    add(page,'small','PAGE '+(n+1)+' OF '+total);
    if(diary){
      if(n===total-1){finished=true;CampusLife.record('diary','Reached the back cover · Talk to Ben in IT')}
      const [heading,...lines]=story[n];add(page,'h3',heading);
      lines.forEach(line=>add(page,'p',line));
    }else if(n<2){
      add(page,'h3',n?'What to do':'On campus');add(page,'p',n?lesson:story);
    }else{
      add(page,'h3',question);
      const options=add(page,'div',''),result=add(page,'p','');result.setAttribute('role','status');
      answers.forEach((a,j)=>button(options,a,()=>{
        if(j!==correct){result.textContent='Try again. Go back one page for a clue.';return}
        const gained=Academy.readBook(i);
        options.replaceChildren();result.textContent=(gained?'Correct · +40 XP. ':'Correct · Already credited. ')+why;
        Career.refresh();
      }));
    }
    button(actions,'Bookshelf',catalog);
    if(n)button(actions,'Back',()=>read(i,n-1));
    if(n+1<total)button(actions,'Next page',()=>read(i,n+1)).className='primary';
  }
  function ledger(){
    const s=Academy.stats(),job=Academy.promotion(),body=$('xpContent');
    body.replaceChildren();
    add(body,'small','LEVEL '+s.level+'   /   '+job.title.toUpperCase());
    add(body,'h2',s.xp+' XP');
    function meter(value,max,label){
      const bar=add(body,'progress','');bar.max=max;bar.value=value;bar.setAttribute('aria-label',label);add(body,'p',label);
    }
    meter(s.xp%600,600,(600-s.xp%600)+' XP to level '+(s.level+1));
    for(const [name,xp] of [['Network tickets · '+s.repairs+'/20',s.repairs*100],
      ['Diagnoses · '+s.diagnosed+'/6',s.diagnosisXP],['Hardware fixes · '+s.fixed+'/6',s.repairXP],
      ['Field assignments and labs',s.fieldXP],['Awareness drill',s.awarenessXP],['Certificates · '+s.count+'/15',s.count*150],['IT books · '+s.books.length+'/5',s.books.length*40],['Daily coffee',s.bonus]]){
      const row=add(body,'div',name);add(row,'strong',xp+' XP');
    }
    add(body,'h3',job.points+' promotion points');
    if(job.next)meter(job.points-job.min,job.next[0]-job.min,job.goal);
    else add(body,'p','Highest campus position reached.');
    add(body,'p','Each XP counts toward promotion. Filed certificates added '+(job.points-s.xp)+' extra points.');
    button(body,'Promotion review',()=>StaffDesk.open('review'));
    if(job.available.length)button(body,'File certificates · +'+job.available.length*75+' points',()=>{Academy.file();Career.refresh();ledger()});
    if(!$('xpMenu').open)$('xpMenu').showModal();
  }
  $('closeReader').onclick=()=>dialog.close();
  $('closeXP').onclick=()=>$('xpMenu').close();
  $('browseBooks').onclick=catalog;
  for(const id of ['experience','shiftXP','shiftScore'])$(id).onclick=ledger;
  return {books,read,catalog,ledger,get finished(){return finished}};
})();
