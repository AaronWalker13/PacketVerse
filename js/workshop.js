// The workbench is a local practice exercise, separate from the network project.
function openWorkbench(parent,onComplete,testerOwned=false,advanced=false){
  const parts=[
    {name:'RAM',port:'DIMM',label:'Memory',color:'#79efb4',x:67,y:24,
      clue:'Look for the memory slots beside the processor.',why:'The DIMM slots hold working memory for running programs.',
      art:'<path fill="currentColor" d="M2 7h44v18H2z"/><path fill="#ffce69" d="M3 25h17v3H3zm20 0h22v3H23z"/><path d="M5 10h7v12H5zm10 0h7v12h-7zm10 0h7v12h-7zm10 0h7v12h-7z"/>'},
    {name:'Ethernet',port:'LAN',label:'Network',color:'#7dd5ff',x:20,y:77,
      clue:'Find the network jack at the edge of the board.',why:'The LAN jack links this computer to the local network.',
      art:'<path stroke="currentColor" stroke-width="8" fill="none" d="M0 18h15"/><path fill="currentColor" d="M11 10h19v16H11zm8-5h19v3H19z"/><path fill="#dae9f2" d="M29 9h16v18H29z"/><path d="M34 12h10v2H34zm0 5h10v2H34zm0 5h10v2H34z"/>'},
    {name:'SSD',port:'M.2',label:'Storage',color:'#dab1ff',x:66,y:76,
      clue:'Find the storage slot with a retaining screw.',why:'This M.2 drive keeps files and the operating system after shutdown.',
      art:'<path fill="currentColor" d="M2 8h40v17H2z"/><path fill="#ffc66d" d="M42 8h4v5h-4zm0 7h4v10h-4z"/><circle cx="7" cy="16" r="2"/><path d="M12 10h12v13H12zm15 0h12v13H27z"/>'},
    {name:'Power',port:'ATX',label:'24 pin',color:'#ffc67a',x:81,y:50,
      clue:'Look for the wide 24-pin connector.',why:'The ATX connector supplies the motherboard with power.',
      art:'<path fill="currentColor" d="M9 0h4v14H9zm7 0h4v14h-4zm7 0h4v14h-4zm7 0h4v14h-4zm7 0h4v14h-4zM4 12h40v16H4z"/><path stroke="#152231" stroke-width="4" stroke-dasharray="4 2" d="M7 17h35M7 23h35"/>'}
  ];
  if(advanced){
    parts.unshift(
      {name:'CPU',port:'AM5',label:'Processor',x:31,y:36,color:'#ffcf77',
        clue:'Find the square processor socket.',why:'The processor fits the AM5 socket on this board.',
        art:'<rect x="10" y="1" width="28" height="28" fill="currentColor"/><rect x="14" y="5" width="20" height="20" fill="#637e89"/>'},
      {name:'Cooler',port:'CPU FAN',label:'Cooling',x:12.5,y:11,color:'#87ebea',
        clue:'Find the fan header above the processor.',why:'The cooler sits on the processor. Its fan plugs into the CPU fan header.',
        art:'<circle cx="24" cy="16" r="16" fill="currentColor"/><circle cx="24" cy="16" r="6"/>'}
    );
  }
  function element(parent,tag,cls,text){
    const node=document.createElement(tag);
    node.className=cls;
    if(text)node.textContent=text;
    if(tag==='button')node.type='button';
    parent.append(node);
    return node;
  }
  const app=element(parent,'section','pvBench');
  app.setAttribute('aria-label','Workstation assembly');
  const header=element(app,'div','wbHead');
  element(header,'strong','','Build a workstation');
  const tally=element(header,'span','');
  element(app,'p','wbGuide',advanced?'Power disconnected. Match each part to this board. Fit the processor before the cooler.':'Select a part, then tap its socket. The processor and cooler are already fitted.');
  explain(app,...(advanced?['CPU','RAM','SSD','ATX','POST']:['RAM','SSD','ATX','Ethernet']));
  const tray=element(app,'div','wbTray');
  const board=element(app,'div','wbBoard');
  // Draw the PCB with a single SVG. The sockets are real HTML buttons above it.
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  board.innerHTML=`<svg viewBox="0 0 620 296" preserveAspectRatio="none" aria-hidden="true">
    <g fill="none" stroke="#479689" opacity=".58" stroke-width="1.5">
      ${repeat(7,i=>`<path d="M${70+i*8} 0v${25+i*7}l58 58h197l40 -40h180M620 ${205+i*6}H${477+i*8}l-40 40H310l-40 -40H${240+i*6}L${194+i*6} 249v47"/>`)}
      ${repeat(5,i=>`<path d="M0 ${45+i*7}h${60-i*7}l72 72v50h90l49 -49H620"/>`)}
      <path d="M0 192h86l49 49h50M96 296v-64h132M310 0v80l-50 50v166"/>
    </g>
    <g fill="#192c34" stroke="#d9c496" stroke-width="4">
      <circle cx="20" cy="20" r="7"/><circle cx="600" cy="20" r="7"/><circle cx="20" cy="276" r="7"/><circle cx="600" cy="276" r="7"/>
    </g>
    ${repeat(6,i=>`<circle cx="${203+i*22}" cy="21" r="9" fill="#12282f"/><circle cx="${203+i*22}" cy="18" r="7" fill="#94afb3"/>`)}
    ${repeat(2,i=>`<rect x="5" y="${58+i*62}" width="53" height="51" rx="3" fill="#88a5ac"/><path stroke="#263b49" stroke-width="10" d="M5 ${73+i*62}h31M5 ${92+i*62}h31"/>`)}
    <g fill="#10232d" stroke="#5b8481" stroke-width="2"><rect x="103" y="41" width="180" height="134" rx="8"/>
      <rect x="83" y="49" width="15" height="116"/><rect x="286" y="49" width="15" height="116"/></g>
    ${repeat(2,i=>`<rect x="337" y="${30+i*56}" width="241" height="24" fill="#0b202b" rx="4"/><path stroke="#ceb877" stroke-width="8" stroke-dasharray="2 3" d="M345 ${42+i*56}h224"/>`)}
    ${repeat(2,i=>`<rect x="470" y="${124+i*22}" width="139" height="22" rx="2" fill="#081721"/><path stroke="#9aa6aa" stroke-width="10" stroke-dasharray="6 5" d="M476 ${135+i*22}h130"/>`)}
    <rect x="4" y="201" width="70" height="56" rx="2" fill="#98a9a6"/><rect x="4" y="210" width="43" height="38" fill="#183143"/>
    <rect x="282" y="201" width="31" height="53" rx="4" fill="#0c1b23"/><circle cx="531" cy="224" r="10" stroke="#d0d4be" stroke-width="4" fill="#25433f"/>
    ${repeat(14,i=>`<rect x="${181+i*9}" y="270" width="4" height="12" fill="#d1b67b"/>`)}
  </svg>
  <svg class="wbFan" viewBox="-60 -60 120 120" aria-hidden="true">
    <circle r="58" fill="#101e28" stroke="#53727b" stroke-width="3"/>
    <g fill="#4f717d">${repeat(9,i=>`<path transform="rotate(${40*i})" d="M0 15Q-38 19 -27 43Q-1 60 0 15"/>`)}</g>
    <circle r="18" fill="#101e28" stroke="#83eed8" stroke-width="3"/>
  </svg>`;
  const fan=board.querySelector('.wbFan');
  const status=element(app,'p','wbStatus');
  status.setAttribute('role','status');
  const actions=element(app,'div','wbActions');
  const reset=element(actions,'button','','Reset');
  const check=element(actions,'button','primary',advanced?'Restore power and test':'Test startup');
  let selected=null,completed=false;
  const fitted=new Set();
  function update(message){
    const showFan=!advanced||fitted.has(parts[1]);
    fan.style.display=showFan?'':'none';
    if(advanced)parts[0].socket.style.visibility=showFan?'hidden':'visible';
    tally.textContent=fitted.size+' / '+parts.length+' fitted';
    status.textContent=message;
    for(const part of parts){
      const done=fitted.has(part);
      part.item.disabled=done;
      part.item.setAttribute('aria-pressed',String(part===selected));
      part.socket.classList.toggle('wbFitted',done);
      part.socket.classList.toggle('wbProbe',!!testerOwned&&part===selected);
      part.socket.textContent=part.port+(done?' ✓':'');
      part.socket.setAttribute('aria-label',part.port+' · '+(done?part.name+' installed':part.label));
    }
  }
  for(const part of parts){
    const item=part.item=element(tray,'button','');
    item.style.setProperty('--part',part.color);
    item.innerHTML='<svg viewBox="0 0 48 32" fill="#0c202e" aria-hidden="true">'+part.art+'</svg>';
    element(item,'span','',part.name);
    const socket=part.socket=element(board,'button','');
    socket.style.left=part.x+'%';socket.style.top=part.y+'%';
    socket.style.setProperty('--part',part.color);
    item.onclick=()=>{
      selected=part;
      update(part.name+' selected. '+(testerOwned?'Tester lit the '+part.port+' socket.':part.clue));
    };
    socket.onclick=()=>{
      if(fitted.has(part))return update(part.why);
      if(!selected)return update(part.port+' · '+part.label+'. Select a part above.');
      if(selected!==part)return update('That socket is for '+part.label.toLowerCase()+'. '+selected.clue);
      if(part.name==='Cooler'&&!fitted.has(parts[0]))return update('Fit the CPU before covering it with the cooler.');
      fitted.add(part);selected=null;
      update(part.why+(fitted.size===parts.length?' Ready to test.':''));
    };
  }
  reset.onclick=()=>{
    selected=null;fitted.clear();board.classList.remove('wbBooted');check.disabled=false;
    update('Board reset. Pick any part to begin.');
  };
  check.onclick=()=>{
    const missing=parts.filter(p=>!fitted.has(p));
    if(missing.length)return update('Still needed — '+missing.map(p=>p.name).join(', ')+'.');
    check.disabled=true;board.classList.add('wbBooted');
    update('Startup passed. Memory and storage detected. Network link up.');
    if(!completed){completed=true;onComplete()}
  };
  update(testerOwned?'Your tester highlights the matching socket.':'Tap an empty socket for a clue.');
}

// A separate customer order keeps the short first build available for beginners.
function commissionPC({body,el,button,title,note,result}){
  const choices=[
    ['Processor',['AM4',55],['AM5',65]],
    ['Memory',['8 GB DDR5',20],['16 GB DDR4',30],['16 GB DDR5',40],['32 GB DDR5',75]],
    ['Storage',['256 GB M.2',25],['512 GB M.2',45],['1 TB M.2',80]]
  ];
  const selected=[];
  const stage=(n,text)=>{
    body.replaceChildren();
    el('small','DESIGN LAB   /   '+n+' OF 4');
    title(text);
  };
  function order(){
    stage(1,'Choose parts for a design student');
    note('Budget · 160 practice credits. The board accepts an AM5 processor and DDR5 memory. Art projects need at least 16 GB of memory and 512 GB of storage. The case, cooler and power supply are included.');
    explain(body,'CPU','AM5','RAM','DDR5','SSD');
    const rows=[];
    choices.forEach(([name,...options],i)=>{
      el('strong',name);
      const row=el('div','','orderRow');
      rows.push(row);
      for(const part of options){
        const b=el('button',part[0]+' · '+part[1],'',row);
        b.onclick=()=>{selected[i]=part;update()};
      }
    });
    const cost=el('blockquote');cost.setAttribute('role','status');
    function update(){
      rows.forEach((row,i)=>Array.from(row.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(selected[i]===choices[i][j+1]))));
      cost.textContent=total()+' / 160 credits';
    }
    function total(){return selected.reduce((sum,p)=>sum+p[1],0)}
    update();
    button('Check compatibility',()=>{
      const [cpu,ram,ssd]=selected;
      if(!cpu||!ram||!ssd)cost.textContent='Choose one item from each group.';
      else if(cpu[0]!=='AM5')cost.textContent='AM4 and AM5 are different socket designs. Match the processor to this board.';
      else if(!ram[0].includes('DDR5'))cost.textContent='DDR4 is a different memory generation. This board requires DDR5.';
      else if(parseInt(ram[0])<16)cost.textContent='The design tools require at least 16 GB of working memory.';
      else if(ssd[0].startsWith('256'))cost.textContent='The project files will exceed 256 GB.';
      else if(total()>160)cost.textContent='Over budget by '+(total()-160)+' credits. Trade extra capacity for a lower cost.';
      else{
        stage(2,'Assemble the order');
        note(selected.map(item=>item[0]).join('   /   ')+' · '+total()+' credits');
        openWorkbench(body,startup,false,true);
      }
    });
  }
  function startup(){
    stage(3,'Find the startup problem');
    explain(body,'POST','UEFI','SSD');
    el('blockquote','POST passed · 16 GB memory · 512 GB SSD detected · No operating system found on selected device.');
    note('The student’s SSD already contains the campus operating system. A blank USB drive is also connected.');
    const log=el('p');log.setAttribute('role','status');
    button('Replace the SSD',()=>{log.textContent='The drive is detected. Check which device the computer tried before replacing parts.'});
    const inspect=button('Inspect UEFI boot order',()=>{
      log.textContent='Startup device · USB only. The internal drive is available but has not been selected.';
      inspect.disabled=true;
      button('Start from the internal SSD',network);
    });
  }
  function network(){
    stage(4,'Run the handover tests');
    note('Desktop loaded. Check the network and confirm that the student can open the class website.');
    explain(body,'DHCP','IPv4','Gateway','DNS','Ethernet');
    const state=el('blockquote');
    const log=el('p');log.setAttribute('role','status');
    let leased=false;
    const update=()=>state.textContent='Ethernet · Link up   /   IPv4 · '+(leased?'192.168.1.1   /   Gateway · 192.168.1.3':'169.254.20.9   /   Gateway · Missing');
    update();
    button('Test class website',()=>{
      if(!leased){log.textContent='The link is up, but the PC only has a local address. Request settings from DHCP.';return}
      const p={...Engine.example('officeBlock'),count:1,protocol:'TCP',port:443};
      if(Engine.snapshot(Engine.run(p),Infinity).delivered===1){
        result('build','The student’s PC started from its SSD, obtained campus settings and reached the class website. The power test alone could not prove that.');
      }
    });
    button('Request DHCP lease',()=>{
      leased=true;update();log.textContent='Address, gateway and DNS settings received. Test the website before returning the PC.';
    });
  }
  order();
}
