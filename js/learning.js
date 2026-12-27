// Small, optional explanations. Opening one never submits the surrounding task.
const explain=(()=>{
  const terms={
    DHCP:['Dynamic Host Configuration Protocol','Your PC asks a server for network settings instead of making you type them. The server lends it an IP address for a period called a lease. It can also supply the gateway and DNS server.','Renew asks to extend or replace the lease. Your address may stay the same. Here, check that the 169.254 address changes to a campus address, then load the website.'],
    IPv4:['Internet Protocol version 4','An address such as 192.168.1.42 identifies a network connection. Two active devices on the same network need different addresses.','An address starting with 169.254 often means the computer assigned itself a local address after failing to reach DHCP.'],
    Gateway:['Default gateway','Your PC sends traffic for other networks to a nearby router. The default gateway setting tells it which router to use.','Reaching a nearby printer only tests local traffic. Test a server across the street too.'],
    DNS:['Domain Name System','A DNS resolver looks up a name such as intranet.pv.test and returns an address the computer can use.','If the server answers by IP but the name fails, check name resolution. Some routers forward DNS queries. A resolver can also be a separate machine.'],
    Ethernet:['Wired networking','Ethernet lets nearby devices exchange data over a link. Here a cable runs from the computer to a switch.','A link light shows a physical connection. You still need working network settings and a reachable service.'],
    Switch:['Local traffic','A switch passes data between devices on the same network. Each cable plugs into a numbered socket called a port.','One dark port suggests a local link problem. Several offline devices may share a failed uplink.'],
    Router:['Between networks','A router chooses where to send a packet next using its destination address.','Compare a local test with one that crosses into a different network.'],
    Fiber:['Fiber and uplinks','Fiber carries data as pulses of light. An uplink connects a smaller network to the rest of campus.','Follow the labels at both ends. A shared link can affect multiple buildings.'],
    Ping:['Reachability test','A ping sends a small echo request to an address and waits for a reply.','A reply proves the device answered this test. It does not prove its website is working.'],
    Packet:['A unit of data','A message travels in small pieces called packets. Each packet carries addressing information.','Follow one packet through the network. Each step to the next device is a hop.'],
    TCP:['Transmission Control Protocol','TCP sets up a connection, keeps data in order and retries missing pieces. A web service can use TCP to communicate with your browser.','Compare a successful ping with a successful web connection. They test different things.'],
    Latency:['Travel time','Latency is delay, measured here in milliseconds. A thousand milliseconds make one second.','Compare the same test before and after a change. A faster link can still have a longer delay.'],
    'Wi-Fi':['Wireless networking','An access point lets devices join the network by radio. The Wi-Fi name identifies the network you select.','Bars measure the local radio signal. A strong signal can coexist with an offline router or a restricted guest network.'],
    HDMI:['Picture and sound','An HDMI cable carries video and audio from the PC to a display.','If the monitor says No signal, check the cable and the selected input before changing network settings.'],
    DDR5:['Memory compatibility','DDR5 is a generation of working memory. The motherboard determines which generation fits. GB means gigabytes, a measure of capacity.','Check both the generation and the capacity. A large DDR4 module will not fit a DDR5 slot.'],
    AM5:['Processor socket','AM5 is a type of socket that connects the processor to the motherboard. A processor built for AM4 needs a different board.','Match the socket first. In a real build, check the motherboard’s supported processor list too.'],
    CPU:['Central processing unit','The processor executes instructions. Its cooler carries away heat.','The processor and board must use compatible sockets. A detected processor still needs working cooling.'],
    RAM:['Random access memory','RAM holds programs and data while the computer runs. A DIMM is a memory module that fits into a slot beside the processor.','Check the amount detected at startup. An installed module can be loose or incompatible.'],
    SSD:['Solid-state drive','An SSD keeps files when power is off. M.2 describes the physical format of the drive in this exercise.','A detected drive may still lack a working operating system. Check the startup device separately.'],
    ATX:['Motherboard power','The 24-pin ATX plug supplies power to the board. A separate CPU power lead feeds the processor.','Fans turning only proves that some parts have power. Check the startup tests too.'],
    POST:['Power-on self-test','When you switch on a PC, its built-in software checks key hardware before starting the operating system.','Use the first failed check to choose a repair. Repeat it after changing one thing.'],
    UEFI:['Startup settings','UEFI is the built-in software that initializes hardware and chooses where to start the operating system.','If a drive appears in the device list, check the boot order before replacing it.']
  };
  return function explain(parent,...keys){
    const group=document.createElement('div'),note=document.createElement('div');
    group.className='learnTerms';note.className='learnNote';note.hidden=true;
    note.setAttribute('role','status');
    for(const key of keys){
      const b=document.createElement('button');
      b.type='button';b.textContent='? '+key;b.setAttribute('aria-label','Explain '+key);
      b.setAttribute('aria-expanded','false');
      b.onclick=()=>{
        const show=b.getAttribute('aria-expanded')==='false';
        for(const other of group.querySelectorAll('button'))other.setAttribute('aria-expanded','false');
        b.setAttribute('aria-expanded',String(show));note.hidden=!show;
        if(!show)return;
        note.replaceChildren();
        terms[key].forEach((text,i)=>{
          const line=document.createElement(i?'p':'strong');
          line.textContent=text;note.append(line);
        });
        if(key==='DHCP'){
          const more=document.createElement('details');
          const summary=document.createElement('summary');
          summary.textContent='How does a PC get its first lease?';
          more.append(summary);
          const steps=document.createElement('ol');
          for(const text of ['Discover · The PC asks for a DHCP server.','Offer · A server offers an address and settings.','Request · The PC asks to use that offer.','Acknowledge · The server confirms the lease.']){
            const item=document.createElement('li');item.textContent=text;steps.append(item);
          }
          more.append(steps,'Renewal is shorter. The PC usually requests more time directly from its DHCP server.');
          note.append(more);
        }
        note.scrollIntoView({block:'nearest'});
      };
      group.append(b);
    }
    group.append(note);parent.append(group);
  };
})();
