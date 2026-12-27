// One record per seat, including the desks that remain available on an IT shift.
const CampusTalk=(()=>{
  const residents=[
    ['Imani Cole','Help desk technician','I was just about to make tea. You’re welcome to join me.','What kind of tea?','Ginger. I keep a little tin behind the spare keyboards.','Why there?','Nobody has asked for a spare keyboard since we started fixing the sticky space bars.'],
    ['Ben Ortiz','Systems administrator','You’ve caught me naming servers. This is a very serious business.','Any good names?','Our first three were Basil, Sage and Rosemary. Then somebody ordered a fourth.','Thyme?','Exactly. And that’s how we ended up with a time server called Thyme.'],
    ['Vera Shah','Support specialist','Did you hear the printer playing a tune this morning?','Was it intentional?','No, but the paper tray rattles in perfect rhythm with the elevator.','Are you starting a band?','Only if the coffee machine agrees to do percussion.'],
    ['Owen Fox','Illustrator','I’m drawing the campus from memory. Pretty sure I added an extra floor.','What’s up there?','A greenhouse, a hammock and one very small router.','Does the Wi-Fi reach?','In my drawing it reaches all the way to the moon.'],
    ['Mei Chen','Interaction designer','I’m looking for a new color for the studio wall.','What are the choices?','Sea glass or sunset orange. Everyone keeps voting for the color of their coffee mug.','Which one are you picking?','Sea glass. I’m not letting a cupboard run this project.'],
    ['Jules West','Sound editor','I’m collecting the quietest sounds on campus.','Found a favorite?','The little click right before the glass doors open. Almost nobody notices it.','What’s second?','The sound of somebody very carefully opening a bag of chips during class.'],
    ['Aya Kim','Academy student','Have you seen the paper cranes in the library?','Did you make them?','Just the blue ones. Someone keeps adding tiny yellow hats.','Do you know who?','No, but I left a really small thank-you note.'],
    ['Cal Moss','Academy student','I’m practicing drawing network maps with my left hand.','Are you left-handed?','I am now. I sprained my right wrist bowling.','Did you win?','By one pin. I have decided to retire undefeated.'],
    ['Finn Ellis','Academy student','I count packets like sheep when I can’t sleep.','Does it work?','Mostly. Last night one took an alternate route.','Where did it go?','No idea. I fell asleep before it got there.'],
    ['Priya Rao','Academy student','I’m in charge of snacks for our study group.','What’s on the menu?','Pretzels. We use them to draw the network on the table.','What happens when a link fails?','Whoever spotted it gets to eat it.'],
    ['Sam Hill','Academy student','I just got a postcard from my brother at sea.','What did he write?','He says their satellite link is slow, so he mailed me a speed test on paper.','Was the postcard faster?','Twelve days. I’m giving the satellite this one.'],
    ['Nia Brooks','Academy student','I ride my bike here before sunrise.','Is it quiet then?','Very. A little fox sits by the stairs and watches me lock up.','Did you name it?','I call it Patch. It has a white square on one ear.'],
    ['Leo Grant','Academy student','I’m trying to grow basil on a windowsill.','How’s it going?','I made a watering schedule and three charts. Still no leaves.','Any theories?','The packet says I planted parsley.'],
    ['Zoe Park','Academy student','My study partner and I have a standing chess game.','Who’s ahead?','The game has been running since Tuesday and we’re still on move five.','What’s the hold-up?','We both keep stopping to look up the rules for castling.'],
    ['Eli Price','Academy student','I’m learning to sew patches onto my backpack.','What’s the first patch?','A tiny envelope with wings. My first packet made it across campus today.','What’s next?','Two envelopes. I’m going to try a round trip.'],
    ['Rae Lake','Academy student','I’ve got a spare seat if you want to study later.','What are you studying?','Wireless networks. The diagrams look a bit like ripples on a pond.','Do you draw them?','All over my notes. Sometimes I add ducks.'],
    ['Dani Vega','Incident analyst','I just finished the crossword on my break.','Hardest clue?','Five letters. Something that can be both a line and a letter.','Queue?','That’s the one. Four silent letters patiently waiting their turn.'],
    ['Kai Woods','Response lead','I’m the unofficial keeper of the lost umbrellas.','How many are there?','Six black ones and a yellow one shaped like a duck.','Is the duck spoken for?','Yes. It’s mine. I just like keeping the collection together.'],
    ['Noel Gray','Incident analyst','There’s a great view of the city from the stairs.','Best time to go?','Twilight. The windows come on one by one.','Do you go often?','After every shift. It helps me leave the alerts at work.'],
    ['Luz Moreno','Operations intern','Today I’m learning how everyone takes their coffee.','How’s that going?','Six people, seven different orders.','Seven?','One person changes their mind halfway through every meeting.'],
    ['Tess Young','Response engineer','I’m restoring an old arcade cabinet at home.','What game is it?','A little submarine collecting pearls. At least, that’s what the artwork promises.','Does it run?','So far I’ve got one very convincing bubble.'],
    ['Remy Bell','Shift supervisor','Every Friday we swap recipes at lunch.','Got a favorite?','Tomato soup with a grilled cheese sandwich cut into tiny squares.','Croutons?','Better. Each one has its own cheese filling.'],
    ['Professor Vale','Network defense instructor','You made it! There’s always room for one more question before class.','Why did you start teaching?','My first teacher explained routing with a paper map and a bag of marbles. I still have the map.','And the marbles?','Somewhere under the floorboards of the old lecture hall, I suspect.'],
    ['Robin Hayes','Campus guide','Hey, welcome to the square. I’m Robin. Are you taking the scenic route?','What’s worth a detour?','The top landing at twilight. You get the whole street to yourself.','Is that your favorite spot?','Second favorite. From here I get to see people coming back with their first certificate.'],
    ['Ada Rivers','Fiber technician','I’m checking the labels before my lunch break.','What’s for lunch?','A sandwich so tall I had to carry it in a spare parts box.','What’s in it?','Everything except the spare parts.'],
    ['Mo Silva','Byte Café barista','Welcome in! I’m Mo. The espresso machine is the only device on campus that gets a standing ovation after a reboot.','What’s the house special?','A flat white with a tiny network diagram in the foam.','Can you draw the whole campus?','In a large, yes. In a small you only get the router.'],
    ['Jasper Reed','Vibe coder · Small-batch software','I’m vibe coding an app that finds quiet places to vibe code. I’ve been in this café for six months.','How’s the app coming along?','It has a handcrafted loading spinner and no search function. I asked for more organic results and it ordered twelve pounds of kale.','Are you going to fix it?','After my oat cortado. I only ship on vinyl, and the pressing plant has a three-week backlog.'],
    ['Pip Rivera','Campus courier','I’m delivering a ficus. Sideways.','Which building?','The academy. It has a window seat.','Does it have a student ID?','Yes. Photosynthesis major.'],
    ['June Patel','Study group organizer','I wear my headphones unplugged. Helps me concentrate.','Which class are you working on?','How a switch learns where to send frames. I label the chairs with sticky notes.','Does it work?','Until someone moves a chair for a ficus.'],
    ['Kit Moreno','Field analyst','I count the lights between Operations and the academy.','How many?','Forty-one going in. Forty-two coming back.','Is that possible?','I counted the light on my clipboard.'],
    ['Lena Brooks','Marketing coordinator','Have you seen our Packet Picnic poster?','What’s a Packet Picnic?','Sandwiches cut into four pieces. We deliver them in the wrong order and you put them back together.','What if a piece goes missing?','Ask the kitchen to send that piece again. We tried that with soup last year. Never again.'],
    ['Eli Torres','Student Services advisor','Welcome to check-in! Please tell me you’re here about the laptop.','Busy day?','One hundred and twelve first-years, one printer and a campus mascot who refuses to take off the head for the ID photo.','Did they get the ID?','It says Goose, First Name Campus. The scanner beeps every time they honk.'],
    ['Garrett','Marketing developer','Hang on, I’m in the middle of a very important quest. I mean request.','Why three monitors?','One for the code, one for the bugs, one for my fishing level. Perfectly balanced.','What happened to that can?','A critical spill. Luckily the keyboard rolled a saving throw.']
  ];
  const advice=[
    ['Where should I start a shift?','Open Career mode and read a ticket at the IT desk. Ask yourself what still works before trying a repair.'],
    ['How do I follow a packet?','Back in Simulation, choose Trace packet 1. Pause at a hop to see which device has the packet.'],
    ['Any study tips?','Watch the normal traffic first. Pick one detail to compare when the incident starts, then check what changes after the defense.'],
    ['How do you work a case?','I pause at the first sign of trouble and write down what changed. Then I compare that moment with the response replay.'],
    ['How do certificates work?','Read the three chapters and answer both questions. Your first pass earns 150 XP. You can print a copy from your profile.'],
    ['Can you point me around campus?','Follow the mint lights to the academy. The amber trail leads west to Operations. The location menu can take you straight there, too.'],
    ['Where do these fibers go?','From the distribution wing, one line heads to the academy and one to Operations. The switches feed the Wi-Fi routers inside.'],
    ['Can I get a coffee?','Use Get coffee at the counter. Your first cup each day earns 25 XP. I keep the rest of the pot for moral support.'],
    ['What’s on your laptop?','A mechanical keyboard soundboard. My actual keyboard is silent. I like to choose the wood grain of each click.'],
    ['Where are the workshops?','Follow the lane south from the café and turn west into the quad.'],
    ['How do I join a class?','Inside the academy, press E to open the lesson list.'],
    ['How do you handle a report?','Check what still works and record the time before changing anything.'],
    ['How do I help with the picnic?','Use the announcement desk beside me. Keep the invitation public and the volunteer contact list private.'],
    ['Where should I look first?','The check-in laptop was used for a guest demo yesterday. Check which Wi-Fi network it joined before changing anything.'],
    ['Which PC is yours?','PV-3F-17, here in Marketing. RuneLite stays open even when I’m away. An app timer can’t tell you who’s at the keyboard.']
  ];
  function profile(id){
    const [name,role,hello,ask,answer,follow,story]=residents[id];
    const group=id<3?0:id<6?1:id<16?2:id<22?3:id-18;
    const [tip,help]=advice[group];
    return {id,name,role,hello,ask,answer,follow,story,tip,help};
  }
  return {profile,count:residents.length};
})();
if(typeof module!=='undefined')module.exports=CampusTalk;

function makeConversations(canvas,portrait,travel){
  const dialog=$('conversation'),prompt=$('talk'),choices=$('responses'),line=$('speech');
  const {d,save,record}=CampusLife;
  let nearby,portraitTimer;
  function aim(actor){
    if(nearby===actor)return;
    nearby=actor;
    prompt.hidden=!actor;
    if(actor)prompt.textContent='T · Talk to '+actor.userData.profile.name;
  }
  function open(actor=nearby){
    if(!actor||document.querySelector('dialog[open]'))return;
    const p=actor.userData.profile;
    $('speaker').textContent=p.name;
    $('occupation').textContent=p.role;
    const close=()=>dialog.close();
    function reply(text,action){
      const b=document.createElement('button');b.textContent=text;b.setAttribute('aria-label',text);
      b.onclick=action;choices.append(b);
    }
    function show(text,next){
      line.textContent=text;choices.replaceChildren();
      clearInterval(portraitTimer);
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        const until=performance.now()+Math.min(4800,text.length*40);
        portraitTimer=setInterval(()=>{
          if(!dialog.open||document.hidden)return;
          portrait(actor,$('portrait'),performance.now()<until);
        },80);
      }
      if(next==='start')reply(p.ask,()=>show(p.answer,'follow'));
      if(next==='start'){
        if(p.id===24)reply('Teach me to trace a fiber fault',()=>{close();StaffDesk.open('fiberLab')});
        const drop=RepairTickets.current();
        if(drop.npc===p.id&&drop.stage==='return'){
          reply('Return your '+drop.device.toLowerCase(),()=>{
            if(RepairTickets.handBack(p.id))show(drop.thanks,'done');
          });
        }else if(drop.npc===p.id&&drop.stage!=='returned'){
          reply('Tell me about the '+drop.device.toLowerCase(),()=>{
            show(drop.symptom+' I left it at the repair bench.','done');
            reply('Open repair drop-offs',()=>{close();StaffDesk.open('repairs')});
          });
        }else{
          const prior=RepairTickets.findOwner(p.id);
          if(prior&&d.flags['returned-'+prior.id]){
            reply('How’s the '+prior.device.toLowerCase()+' working?',()=>show(prior.thanks,'done'));
          }
        }
        if(Academy.hasActivity('awareness')){
          const after={
            1:'I recognized the name. Now I confirm odd requests with the sender through the staff directory.',
            3:'I nearly opened that attachment without checking. The extra lesson helped.',
            30:'Even under a deadline, I now check the campus portal for requests before acting.',
            31:'I reported the practice message. It was nice to hear back from IT about the result.'
          };
          if(after[p.id])reply('How did the awareness drill go?',()=>show(after[p.id],'done'));
        }
      }
      if(next==='follow')reply(p.follow,()=>show(p.story,'done'));
      if(next!=='tip'&&next!=='errand')reply(p.tip,()=>show(p.help,'tip'));
      if(next==='tip'||next==='done'||next==='errand')reply('Can I ask something else?',()=>show('Sure. What’s on your mind?','start'));
      if(p.id===23&&d.lunch==='start')reply('Any plans for lunch?',()=>{
        d.lunch='ask';save();
        show('I’m meeting Ada, our fiber technician. She left a note that says “Bring a ladder.” Could you ask her why?','errand');
      });
      if(p.id===23&&d.lunch==='ask')reply('Visit Ada in the fiber wing',()=>{close();travel('Fiber technician')});
      if(p.id===24&&d.lunch==='ask')reply('Why does Robin need a ladder?',()=>{
        d.lunch='return';save();
        show('For the top half of my sandwich! Tell Robin I found a way around it. We’re cutting it sideways.','errand');
      });
      if(p.id===24&&d.lunch==='return')reply('Head back to Robin',()=>{close();travel('Campus guide')});
      if(p.id===23&&d.lunch==='return')reply('Ada says to leave the ladder.',()=>{
        d.lunch='done';record('lunch','Delivered Ada’s lunch message to Robin');
        show('Oh, good. I was halfway through filling out an equipment request for a sandwich. Come join us on the bench!','done');
      });
      if(p.id===26&&d.flags.violin&&next==='start')reply('Can you read Ben’s receipt?',()=>{
        record('ghost','Jasper found a missing employee · Check the HQ directory');
        show('The receipt printer lists an employee called N. Frame. I wrote the directory. I didn’t put them in it. Check the old staff register at HQ.','done');
      });
      if(p.id===1&&d.flags.control&&next==='start')reply('Do you remember the room?',()=>show(d.flags.keep?'Yes. And I still remember the sound of the first string I ever tuned.':'Just the hum of a fan. And music, very far away.','done'));
      if(p.id===1&&Reading.finished&&next==='start')reply('What would you have done instead, Ben?',()=>{
        record('violin','Ben remembered a workshop · Ask Jasper about the receipt');
        show('Violins. I would have made violins. Wait. That wasn’t one of my lines. Can you stay a minute? I want to try saying it again.','done');
      });
      if(p.id===22)reply('Start a lesson',()=>{close();Academy.open()});
      if(p.id>=16&&p.id<22||p.id===29)reply('Show me a case',()=>{close();openPracticeCase()});
      reply('See you later',close);
      if(dialog.open)choices.firstChild.focus({preventScroll:true});
    }
    const greeting=d.lunch==='done'&&[23,24].includes(p.id)?'We saved you the last pickle. Thanks for helping with lunch!':
      p.id===30&&d.flags.marketing?'The invitation is up! See you Friday at noon in West Quad. I saved you a sandwich.':
      p.id===31&&d.flags.services?'We’re checking people in again. Even the goose has an ID now!':
      p.id===28&&d.flags.dorm?'Thanks for fixing the Wi-Fi! I finished my whole call without having to sit in the hallway.':
      p.id===29&&CampusLife.caseCount()?'I saw your report in Operations. Want to work another case together?':
      d.met[p.id]>=3?'Hey, '+Academy.stats().name+'! Glad you stopped by again. What’s new?':
      d.met[p.id]?'Good to see you again! Got a minute?':p.hello;
    show(greeting,'start');
    d.met[p.id]=Math.min(3,(Number(d.met[p.id])||0)+1);
    save();
    portrait(actor,$('portrait'));
    dialog.showModal();choices.firstChild.focus({preventScroll:true});
  }
  dialog.addEventListener('close',()=>{clearInterval(portraitTimer);if(!document.querySelector('dialog[open]'))canvas.focus({preventScroll:true})});
  $('endTalk').onclick=()=>dialog.close();
  prompt.onclick=()=>open();
  window.addEventListener('keydown',e=>{
    if(e.key.toLowerCase()==='t'&&nearby&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&
      !e.target.matches('input,textarea,select')&&!document.querySelector('dialog[open]')){
      e.preventDefault();open();
    }
  });
  return {aim,open};
}
