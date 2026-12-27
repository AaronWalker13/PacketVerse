// Jobs run on an isolated office copy. Every proof is a fresh engine run.
const NetworkJobs=(()=>{
  const jobs=[
    ['expansion',400,'Connect a new desk','The Office PC needs access to the web server. Add a cable to the local switch without bypassing the routers.'],
    ['maintenance',600,'Keep the website online','Router 01 is due for maintenance. Bring up the standby route and prove it works before taking Router 01 offline.'],
    ['outage',1000,'Restore both departments','Design cannot load the website. Office cannot open the file server. Check both ends of each path and restore both services.']
  ];
  function render(parent,{el,row,button,back}){
    const points=Academy.promotion().points;
    const name=id=>'job-'+id;
    function list(){
      parent.replaceChildren();
      el('b',parent,'NETWORK JOBS   /   '+points+' PROMOTION POINTS','good');
      el('h2',parent,'Office change requests');
      el('p',parent,'Each job starts with a fresh office network. Test your changes before closing. First completion earns 100 XP.');
      for(const job of jobs){
        const [id,min,title]=job;
        const label=Academy.hasActivity(name(id))?'Complete · Replay':points<min?'Unlock at '+min+' points':'Start job';
        button(parent,title+' · '+label,()=>start(job)).disabled=points<min;
      }
      el('p',parent,'Earn more points with support tickets, training or filed certificates.');
      button(parent,'Back to inbox',back);
    }
    function start([id,min,title,request]){
      const p=Engine.example('office'),pc=n=>p.nodes.find(node=>node.id===n).name;
      const link=(a,b)=>p.links.find(l=>Engine.key(a,b)===Engine.key(l.a,l.b));
      const desk=link(2,7),primary=link(2,3),backup=link(2,4);
      const expansion=id==='expansion',maintenance=id==='maintenance';
      if(expansion)p.links.splice(p.links.indexOf(desk),1);
      else if(maintenance)backup.fail=0;
      else link(1,2).fail=link(5,6).fail=0;
      let proved=false;
      function test(src,dst){
        const events=Engine.run({...p,src,dst,port:443,count:1,protocol:'TCP'});
        const ok=Engine.snapshot(events,Infinity).delivered===1;
        const path=events.find(e=>e.type==='route')?.detail;
        return {ok,text:ok?path.map(pc).join(' → '):pc(src)+' → '+pc(dst)+' · No reply'};
      }
      function draw(message=''){
        parent.replaceChildren();
        el('b',parent,'NETWORK JOBS   /   OFFICE','good');
        el('h2',parent,title);el('p',parent,request);
        const panel=el('section',parent,'','fieldPanel');
        explain(panel,'Switch','Router','Fiber','Packet');
        const action=(label,fn)=>button(panel,label,fn);
        if(expansion){
          row(panel,'Office PC',link(2,7)?'Connected to Access switch':'Cable missing');
          if(!link(2,7)){
            action('Connect to Core switch',()=>draw('The core is on the server side. Find the switch serving the other PC.'));
            action('Connect to Access switch',()=>{p.links.push(desk);draw()});
          }
        }else if(maintenance){
          row(panel,'Router 01',primary.fail===0?'Offline':'Online');
          row(panel,'Router 02',backup.fail===0?'Standby':'Online');
          if(backup.fail===0)action('Enable Router 02',()=>{backup.fail=null;draw()});
          if(primary.fail!==0){
            action('Probe via Router 02',()=>{
              primary.fail=0;
              const result=test(1,8);
              primary.fail=null;proved=result.ok;draw(result.text);
            });
            action('Take Router 01 offline',()=>{
              if(!proved)return draw('First prove that the standby route can deliver a request on its own.');
              primary.fail=0;draw();
            });
          }
        }else{
          for(const [a,b] of [[1,2],[2,7],[5,6],[5,8]]){
            const l=link(a,b);
            action('Inspect '+pc(a)+' ↔ '+pc(b),()=>{
              if(l.fail===0){
                draw('Link down · '+pc(a)+' ↔ '+pc(b));
                button(parent,'Reconnect '+pc(a)+' ↔ '+pc(b),()=>{l.fail=null;draw('Link restored. Test both paths again.')},'primary');
              }
              else draw(pc(a)+' ↔ '+pc(b)+' · Link healthy');
            });
          }
        }
        action('Test service',()=>{
          const checks=expansion?[test(7,8)]:maintenance?[test(1,8)]:[test(1,8),test(7,6)];
          draw(checks.map(c=>c.text).join('  •  '));
          if(checks.every(c=>c.ok)&&(!maintenance||primary.fail===0)){
            button(parent,'Verify & close',()=>{
              const earned=Academy.awardActivity(name(id));
              list();el('p',parent,title+' · '+(earned?'+100 XP':'Already credited'),'good');
            },'primary');
          }
        });
        if(message)el('p',panel,message).setAttribute('role','status');
        button(parent,'Leave and reset job',list);
      }
      draw();
    }
    list();
  }
  return {render};
})();
