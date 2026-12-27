// Each practice session owns its topology and service state. No editor or ticket changes.
function practiceLabs({body,action,el,open}){
  const button=(text,fn)=>action(text,fn,body,'passLine');
  const title=t=>el('h3',t),note=t=>el('p',t);
  function result(id,why){
    body.replaceChildren();
    const first=Academy.awardActivity('lab-'+id);
    title(first?'Verified · +50 XP':'Verified · Already credited');
    el('blockquote',why);
    button('Campus practice labs',()=>open('labs'));
  }
  function labs(){
    title('Learn by testing');
    note('Open a ? hint anytime. These exercises use a practice network. Leaving restarts the exercise. Your completed lessons are saved.');
    for(const [page,label,id] of [['fiberLab','Fiber Hub · Trace a break with Ada','fiber'],['serverLab','Data center · Restore the website','server'],['workshop','Computer workshop · Build and commission a PC','build']]){
      button((Academy.hasActivity('lab-'+id)?'✓  ':'')+label,()=>open(page));
    }
    button('Student residence · Troubleshoot connections',()=>open('dorm'));
  }
  function probe(p,src,dst,protocol='TCP'){
    const events=Engine.run({...p,streams:[],count:1,src,dst,protocol,port:protocol==='UDP'?53:443});
    const state=Engine.snapshot(events,Infinity);
    const path=events.find(e=>e.type==='route')?.detail||[];
    return {ok:state.delivered===1,path:path.map(id=>p.nodes.find(n=>n.id===id).name).join(' → ')};
  }
  function fiberLab(){
    const p=Engine.example('campus');
    const ports=[[7,8,'A · Academy'],[7,11,'B · Operations'],[4,7,'C · Data center']];
    const links=ports.map(([a,b])=>p.links.find(l=>Engine.key(l.a,l.b)===Engine.key(a,b)));
    let round=0;
    function begin(){
      const fault=round?2:0,checks=new Map();
      links[fault].fail=0;
      function draw(feedback=''){
        body.replaceChildren();
        title('Ada Rivers · Fiber Hub · '+(round+1)+' of 2');
        el('blockquote',round?'A second report just came in. Both buildings lost the campus website. Find what they share.':'Academy students have Wi-Fi bars but cannot open the campus website. Compare their path with Operations before touching a cable.');
        explain(body,'Fiber','Switch','Router','Packet');
        const patch=el('div','','practiceRack');
        ports.forEach(([,dst,label],i)=>{
          const row=el('div','','practicePort',patch);
          const ok=checks.get(i);
          el('strong',label,'',row);
          el('span',ok===undefined?'○ Untested':ok?'● Reply':'× No reply',ok===false?'fault':'',row);
        });
        note('Academy and Operations each connect to the hub. Both use C to reach the server.');
        if(feedback)el('blockquote',feedback);
        if(links[fault].fail===0){
          if(checks.size<3){
            note('Test each direct link from the hub. A reply confirms the far end is reachable.');
            ports.forEach(([a,b,label],i)=>button('Test '+label,()=>{
              const test=probe(p,a,b,'ICMP');
              checks.set(i,test.ok);draw(test.ok?test.path:'No reply on '+label+'. Compare the remaining links.');
            }).disabled=checks.has(i));
          }else{
            note('Choose the disconnected port to reconnect. Leave working links in service.');
            ports.forEach(([,,label],i)=>button('Reconnect '+label,()=>{
              if(checks.get(i))return draw('That link answered. Changing it could interrupt a working connection.');
              links[i].fail=null;checks.clear();draw('Patch connected. Now check from both student computers, all the way to the server.');
            }));
          }
        }else{
          button('Test both websites',()=>{
            const paths=[10,13].map(src=>probe(p,src,5));
            if(!paths.every(t=>t.ok))return draw('A path still fails. Check the patch panel again.');
            body.replaceChildren();title('Both websites responded');
            paths.forEach(t=>el('blockquote',t.path));
            note(round?'A shared uplink failed. Both buildings depended on that one connection.':'Only the Academy branch failed. Operations had its own working path into the hub.');
            if(!round)button('Next · Shared outage',()=>{round++;begin()});
            else button('Finish Ada’s lab',()=>result('fiber','You isolated a branch failure and a shared outage, then proved both routes worked from the users’ computers.'));
          });
        }
      }
      draw();
    }
    begin();
  }
  function serverLab(){
    const p=Engine.example('officeBlock');
    // Separate local resolver. Its UDP query, server ping and web connection are independent.
    p.nodes.push({id:7,type:'Server',name:'Campus DNS',ip:'192.168.1.53',x:-4,z:0});
    p.links.push(Engine.cable(3,7));
    const dnsLink=p.links.at(-1);
    let running=false,round=0;
    const tests=[
      ['Look up portal.pv.test',()=>probe(p,1,7,'UDP').ok,'Name resolved','No DNS reply'],
      ['Ping server IP',()=>probe(p,1,5,'ICMP').ok,'Server replied','No reply'],
      ['Check web service',()=>running,'Running','Stopped']
    ];
    function website(){return tests[0][1]()&&probe(p,1,5).ok&&running}
    function begin(){
      const checks=new Map();
      function draw(feedback=''){
        body.replaceChildren();
        title('Rack 05 · Web operations · '+(round+1)+' of 2');
        note('Students cannot open portal.pv.test. Is the problem finding the server, reaching it, or running the website?');
        explain(body,'DNS','Ping','TCP','IPv4');
        const panel=el('div','','practiceRack');
        for(const [label] of tests){
          const row=el('div','','practicePort',panel);
          el('strong',label,'',row);el('span',checks.get(label)||'Untested','',row);
        }
        if(feedback)el('blockquote',feedback);
        if(checks.size<3){
          tests.forEach(([label,check,yes,no])=>button(label,()=>{
            checks.set(label,check()?yes:no);draw();
          }).disabled=checks.has(label));
        }else if(!website()){
          button('Start web service',()=>{
            if(running)return draw('The service is already running. Can the computer find its address by name?');
            running=true;checks.clear();draw('Service started. Run the checks again before testing the website.');
          });
          button('Reconnect DNS resolver',()=>{
            if(dnsLink.fail!==0)return draw('The name resolved successfully. The server can answer a ping even when its web program is stopped.');
            dnsLink.fail=null;checks.clear();draw('DNS link restored. Check all three results again.');
          });
        }else button('Open portal.pv.test',()=>{
          if(!website())return draw('The site is still unavailable.');
          body.replaceChildren();title('Campus portal loaded');
          el('blockquote',probe(p,1,5).path);
          note(round?'A working server was unreachable by name. Restoring the resolver made the address available again.':'Ping reached the machine. The web service also had to be running to answer browser requests.');
          if(!round)button('Next · Same symptom, new cause',()=>{round++;dnsLink.fail=0;begin()});
          else button('Finish data center lab',()=>result('server','You separated name resolution, IP reachability and the application. A browser test confirmed the repair in both cases.'));
        });
      }
      draw();
    }
    begin();
  }
  return {labs,fiberLab,serverLab,commission:()=>commissionPC({body,el,button,title,note,result})};
}
