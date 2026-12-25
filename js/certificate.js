// A shared certificate is a display copy only. Viewing it never updates XP.
const Certificate=(()=>{
  const library=typeof module!=='undefined'?require('./incidents.js'):IncidentLibrary;
  const site='https://aaronwalker13.github.io/PacketVerse/';
  const skills={
    ddos:'Recognizing overload and protecting service availability',
    syn:'Identifying incomplete handshakes and connection pressure',
    smurf:'Recognizing reflected traffic and limiting amplification',
    ping:'Identifying malformed traffic and protecting older systems',
    ip:'Checking source addresses and identifying forged traffic',
    bgp:'Reviewing route changes and validating network origins',
    arp:'Checking address mappings and detecting impersonation',
    dns:'Comparing DNS responses and validating trusted answers',
    vlan:'Reviewing switch boundaries and isolating network traffic',
    sniff:'Identifying exposed data and protecting communications',
    scan:'Interpreting connection patterns and reducing service exposure',
    session:'Recognizing session misuse and protecting access tokens',
    relay:'Checking peer identity and recognizing intercepted traffic',
    twin:'Comparing access points and validating wireless identities',
    deauth:'Reviewing disconnect events and protecting wireless sessions'
  };
  const clean=s=>Array.from(String(s).replace(/[\u0000-\u001f\u007f]/g,' ').trim()).slice(0,80).join('');
  function dateLabel(day){
    const date=new Date(day+'T12:00:00Z');
    if(!/^\d{4}-\d\d-\d\d$/.test(day)||!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==day)return '';
    return date.toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'});
  }
  function details(id,day,name){
    if(!Object.hasOwn(library.titles,id)||!dateLabel(day))return null;
    const track=Object.keys(library.groups).find(k=>library.groups[k].includes(id));
    return {id,day,title:library.titles[id],name:clean(name)||'Campus learner',track,skill:skills[id]};
  }
  function link(record){
    const fields=new URLSearchParams({course:record.id,day:record.day,name:record.name});
    return site+'certificate.html#'+fields.toString();
  }
  function fromHash(hash){
    const fields=new URLSearchParams(hash.slice(1));
    return details(fields.get('course'),fields.get('day'),fields.get('name')||'');
  }
  function draft(record,email){
    const subject='PacketVerse certificate of completion · '+record.title;
    const body=['PacketVerse Security Academy','Certificate of completion','',
      record.name+' completed the visual course and passed the assessment in '+record.title+'.',
      'Completed on '+dateLabel(record.day),'','View, print or save your certificate as a PDF',
      link(record),'','PacketVerse simulation credential'].join('\r\n');
    return 'mailto:'+encodeURIComponent(email).replace('%40','@')+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  }
  function render(parent,record){
    const cert=document.createElement('article');cert.id='certificate';
    function add(tag,text){
      const e=document.createElement(tag);e.textContent=text;cert.append(e);return e;
    }
    // Keep the engraving as vector artwork in the printed copy. Only fixed
    // artwork goes through the HTML parser. Learner data always uses textContent.
    const rays=Array.from({length:36},(_,i)=>'<ellipse rx="9" ry="51" transform="rotate('+i*5+')" />').join('');
    const corner='<path d="M0 82V0H86M8 56V8H60M0 35L35 0M8 39L39 8M23 4H4V23"/><circle cx="14" cy="14" r="3"/>';
    const traces=Array.from({length:14},(_,i)=>'<path d="M0 '+(100+i*6)+' Q105 '+(24+i*8)+' 180 '+(94+i*4)+' T390 '+(110+i*3)+' T615 '+(97+i*5)+' T840 '+(120+i*4)+'"/>').join('');
    cert.innerHTML=`<svg aria-hidden="true" class="certArt" viewBox="0 0 800 540" preserveAspectRatio="none" fill="none">
        <g stroke="#af8338" stroke-width="1.5" transform="translate(13 13)">${corner}</g>
        <g stroke="#af8338" stroke-width="1.5" transform="translate(787 13) scale(-1 1)">${corner}</g>
        <g stroke="#af8338" stroke-width="1.5" transform="translate(13 527) scale(1 -1)">${corner}</g>
        <g stroke="#af8338" stroke-width="1.5" transform="translate(787 527) scale(-1 -1)">${corner}</g>
        <g stroke="#1a7b75" opacity=".13" transform="translate(0 361)">${traces}</g>
      </svg>
      <svg class="certSeal" aria-hidden="true" viewBox="-56 -56 112 112">
        <g stroke="#a17127" stroke-width=".85" fill="none">${rays}</g>
        <circle r="42" fill="#103950" stroke="#dcbb70" stroke-width="2"/>
        <circle r="36" fill="none" stroke="#ead597" stroke-width="2" stroke-dasharray="1 4"/>
        <g fill="none" stroke="#f7d788" stroke-width="2.6" stroke-linejoin="round">
        <path d="M0 -26L22 -17V-1Q22 15 0 26Q-22 15 -22 -1V-17Z"/>
        <path d="M0 -14L12 -7V7L0 14L-12 7V-7ZM-12 -7L0 0L12 -7M0 0V14"/>
        <circle r="3" fill="#ffedc0"/></g></svg>`;
    add('b','PacketVerse Security Academy');
    add('h2','Certificate of Completion');
    add('div','Awarded to').className='certLabel';
    const recipient=add('div',record.name);recipient.id='certName';recipient.dir='auto';
    add('div','For completing the simulation and passing the assessment in').className='certLead';
    add('strong',record.title);
    add('p',record.skill);
    const facts=add('dl','');
    for(const [key,value] of [['Track',record.track],['Assessment','2 of 2 correct'],['Completed',dateLabel(record.day)]]){
      const pair=document.createElement('div');
      for(const [tag,text] of [['dt',key],['dd',value]]){
        const item=document.createElement(tag);item.textContent=text;pair.append(item);
      }
      facts.append(pair);
    }
    add('small','PacketVerse simulation credential');
    parent.append(cert);
  }
  return {details,render,link,draft,fromHash,dateLabel,clean};
})();

if(typeof module!=='undefined')module.exports=Certificate;
else if(document.body.id==='sharedCertificate'){
  const display=()=>{
    const host=document.getElementById('student'),record=Certificate.fromHash(location.hash);
    host.replaceChildren();
    if(!record){
      host.textContent='This certificate link is incomplete. Open the full link from the email or request another copy.';
      return;
    }
    Certificate.render(host,record);
    const print=document.createElement('button');
    print.textContent='Print / Save PDF';print.className='primary';print.onclick=()=>window.print();
    host.append(print);
    const note=document.createElement('p');
    note.textContent='Shared learning record · This copy does not award XP or verify a professional qualification.';
    host.append(note);
  };
  display();window.addEventListener('hashchange',display);
}
