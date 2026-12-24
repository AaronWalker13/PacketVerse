// A shared certificate is a display copy only. Viewing it never updates XP.
const Certificate=(()=>{
  const library=typeof module!=='undefined'?require('./incidents.js'):IncidentLibrary;
  const site='https://aaronwalker13.github.io/router-packet-transfer/';
  const clean=s=>Array.from(String(s).replace(/[\u0000-\u001f\u007f]/g,' ').trim()).slice(0,80).join('');
  function dateLabel(day){
    const date=new Date(day+'T12:00:00Z');
    if(!/^\d{4}-\d\d-\d\d$/.test(day)||!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==day)return '';
    return date.toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'});
  }
  function details(id,day,name){
    if(!Object.hasOwn(library.titles,id)||!dateLabel(day))return null;
    return {id,day,title:library.titles[id],name:clean(name)||'Campus learner'};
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
    add('b','PacketVerse   /   Security Academy');
    add('h2','Certificate of completion');
    add('div',record.name).id='certName';
    add('p','Completed the visual course and passed the assessment in');
    add('h2',record.title);
    add('small','Completed on '+dateLabel(record.day)+'  ·  PacketVerse simulation credential');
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
