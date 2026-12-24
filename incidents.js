// Fixed visual stories. A marker represents one observation or a group of events.
// Each frame pairs a caption with paths through the numbered scene props.
// A leading ! marks the observation under investigation. No wire data is built.
const IncidentLibrary=(()=>{
  const groups={
    'Availability':['ddos','syn','smurf','ping'],
    'Routing and identity':['ip','bgp','arp','dns'],
    'Access and privacy':['vlan','sniff','scan','session','relay'],
    'Wireless':['twin','deauth']
  };
  const layouts={
    incoming:[[-6,-2.6],[0,0],[6,0],[-6,2.6]],
    split:[[-6,0],[0,0],[6,-2.6],[6,2.6]],
    diamond:[[-6,0],[0,-2.7],[6,0],[0,2.7]],
    branch:[[-6,1],[0,1],[6,1],[0,-3.4]],
    fan:[[-6,-4],[0,0],[6,2],[-6,0],[-6,4],[6,-3]]
  };
  const cases={
    ip:{
      title:'IP spoofing',priority:'High',asset:'Border router',
      layout:'incoming',nodes:['Office PC','Border','Portal','Outside'],types:'CRSC',
      question:'Does the source fit the link?',
      normal:'The portal receives office traffic through the internal link. The router knows which sources belong on each side.',
      brief:'A packet arriving from outside claims an internal IP address. The portal trusts the claim, even though the arrival link conflicts with it.',
      advice:'The office has a separate external link and a known internal address range. Which check catches the conflict?',
      actions:['Trust the address alone','Validate sources at the border'],answer:1,
      hint:'The address is the disputed claim. Compare it with the link where the packet arrived.',
      result:'The border router rejects the inconsistent source. The office PC can still reach the portal. Passing this check does not establish who sent a packet.',
      stats:[['Arrival link','Office','Outside','Outside'],['Claimed source','Office','Office','Office'],['Conflicting claim','None','Accepted','Rejected']],
      normalFrames:[['The office PC uses the internal link','12'],['The portal receives the request','23']],
      incident:[['An office request follows its usual path','123'],['The external link reports an office source','!42'],['The portal accepts the conflicting claim','!23']],
      defense:[['The border learns the expected office path','12'],['The external claim stops at the border','!42'],['Office traffic still reaches the portal','123']]
    },
    bgp:{
      title:'BGP hijacking',priority:'Critical',asset:'Provider edge',
      layout:'split',nodes:['Branch','Edge','Provider A','Provider B'],types:'CRRR',
      question:'Who may announce this network?',
      normal:'BGP shares routes between networks. The branch uses Provider A, the authorized origin for this destination in the registry.',
      brief:'The edge router selects a route from Provider B for the same destination. An existing authorization names only Provider A. Traffic leaves by the unexpected path.',
      advice:'The registry record is current in this exercise. How should the edge handle a route with an invalid origin?',
      actions:['Reject the invalid origin','Prefer the newest route'],answer:0,
      hint:'The time of an announcement says nothing about who is authorized to originate the route.',
      result:'The edge rejects the RPKI-invalid origin and keeps the valid route through A. Origin validation checks the announcing network. It cannot verify every hop.',
      stats:[['Authorized origin','A','A','A'],['Selected origin','A','B','A'],['Diverted path','No','Yes','No']],
      normalFrames:[['Provider A matches the authorization','32'],['The branch uses the expected exit','123']],
      incident:[['The branch uses Provider A','123'],['The edge sees an unauthorized origin','!42'],['Branch traffic takes the route through B','!124']],
      defense:[['The authorized route remains available','32'],['The edge rejects the invalid origin','!42'],['The branch stays on the route through A','123']]
    },
    arp:{
      title:'ARP spoofing',priority:'High',asset:'Office switch',
      layout:'split',nodes:['Laptop','Switch','Gateway','Unknown PC'],types:'CWRC',
      question:'Which device owns the gateway address?',
      normal:'ARP lets the laptop find a local hardware address for its gateway IP. The switch has a trusted record for that pair.',
      brief:'A second device claims the gateway IP with a different hardware address. The laptop accepts the conflicting mapping and sends traffic to the wrong device.',
      advice:'The trusted address list has been checked. Which control uses it to protect the local network?',
      actions:['Accept the latest mapping','Check ARP against trusted records'],answer:1,
      hint:'The newest mapping is the one in dispute. Use the verified address pair.',
      result:'Dynamic ARP inspection rejects the conflicting claim at the switch. The laptop keeps the correct mapping. This check depends on accurate binding records.',
      stats:[['Gateway record','A','A','A'],['Laptop mapping','A','B','A'],['Destination','Gateway','Other PC','Gateway']],
      normalFrames:[['The gateway matches record A','321'],['The laptop reaches its gateway','123']],
      incident:[['The laptop starts with record A','321'],['A different hardware address claims the same IP','!421'],['The laptop sends traffic to the other PC','!124']],
      defense:[['The switch has a verified gateway record','32'],['The conflicting claim stops at the switch','!42'],['The laptop reaches the correct gateway','123']]
    },
    dns:{
      title:'DNS spoofing',priority:'High',asset:'Office resolver',
      layout:'split',nodes:['Browser','Resolver','Portal','Other site'],types:'CSSS',
      question:'Where does the portal name lead?',
      normal:'The office resolver looks up the portal name in a signed zone. The browser receives the expected address and opens the portal.',
      brief:'The browser asks for the usual portal name. An invalid answer gives it a different address, and it contacts the wrong site.',
      advice:'In this exercise the zone is signed and its trust chain is intact. Which response checks the answer?',
      actions:['Require DNSSEC validation','Keep the answer cached longer'],answer:0,
      hint:'A longer cache lifetime keeps the suspect answer around. It cannot establish authenticity.',
      result:'The validating resolver rejects the bogus answer. The lookup fails until valid data is available. No browser request reaches the other site.',
      stats:[['Name requested','Portal','Portal','Portal'],['Answer','Valid','Bogus','Rejected'],['Site contacted','Portal','Other','None']],
      normalFrames:[['The resolver returns the portal address','21'],['The browser contacts the portal','13']],
      incident:[['The browser requests the portal address','12'],['The resolver returns a conflicting answer','!21'],['The browser contacts the other site','!14']],
      defense:[['The browser requests the same name','12'],['The resolver flags an invalid answer','!42'],['The browser gets a lookup error','21']]
    },
    syn:{
      title:'SYN flood',priority:'High',asset:'Web listener',
      layout:'incoming',nodes:['Visitor','Gateway','Web server','Other traffic'],types:'CRSC',
      question:'Why can’t a visitor connect?',
      normal:'A web server briefly reserves space while a TCP connection opens. Completed requests leave room for the next visitor.',
      brief:'The server has four simulated waiting slots. Unfinished connection attempts occupy all four. A visitor cannot open a new connection even though the link is up.',
      advice:'The resource under pressure is the server’s pending connection list. Which response protects that resource?',
      actions:['Add a faster network cable','Use SYN cookies under load'],answer:1,
      hint:'The cable still carries traffic. The server needs to conserve space for connection requests.',
      result:'With SYN cookies in this simplified example, new attempts need no reserved slot until the client responds. The visitor connects. Link capacity remains a separate limit.',
      stats:[['Pending slots used','0 / 4','4 / 4','0 / 4'],['Link','Up','Up','Up'],['Visitor','Connected','Waiting','Connected']],
      normalFrames:[['The visitor requests a connection','123'],['The connection opens and its slot clears','321']],
      incident:[['The server records unfinished connections','!423','!423'],['All four pending slots are now busy','!423','!423'],['The visitor waits for a free slot','123']],
      defense:[['The server conserves pending slots','!423','!423'],['The visitor reaches the protected listener','123'],['The visitor completes the connection','321']]
    },
    smurf:{
      title:'Smurf attack',priority:'High',asset:'Campus gateway',
      layout:'fan',nodes:['Office A','Gateway','Recipient','Office B','Office C','Outside'],types:'CRSCCC',
      question:'Why are several hosts replying?',
      normal:'A single office computer answers a routine echo request. The recipient sees one expected reply.',
      brief:'Several hosts reply to a recipient that never asked for an echo. In this historical Smurf scenario, the campus network amplifies traffic through a directed broadcast.',
      advice:'Which change prevents this campus from forwarding the directed broadcast that caused the reply burst?',
      actions:['Disable directed broadcasts','Increase the recipient’s queue'],answer:0,
      hint:'Extra space at the recipient leaves the campus amplification in place.',
      result:'The gateway refuses the directed broadcast. The burst disappears in this replay, while a separate one-to-one health check still works.',
      stats:[['Unsolicited replies',0,3,0],['Office responders',1,3,1],['Health check','OK','Delayed','OK']],
      normalFrames:[['A health check reaches Office A','321'],['One expected reply returns','123']],
      incident:[['The gateway logs a directed broadcast','!62'],['Three offices report unexpected replies','!12','!42','!52'],['Unrequested replies converge on one host','!23','!23','!23']],
      defense:[['The gateway blocks the broadcast','!62'],['An ordinary health check reaches Office A','321'],['Only the expected reply returns','123']]
    },
    ping:{
      title:'Ping of Death',priority:'Critical',asset:'Legacy host',
      layout:'incoming',nodes:['Monitor','Gateway','Legacy host','Outside'],types:'CRSC',
      question:'Why did the old host stop responding?',
      normal:'A monitor checks an older host. It handles a routine echo request and answers normally.',
      brief:'In this historical example, the old host mishandles an invalid oversized message and becomes unavailable. The gateway records no congestion.',
      advice:'Which change addresses the host’s error when checking message size?',
      actions:['Expand the gateway queue','Apply the host security update'],answer:1,
      hint:'The gateway is healthy. The fictional host has a known input validation defect.',
      result:'The updated host discards the invalid message safely and answers the next health check. The failure is a scripted legacy condition.',
      stats:[['Gateway load','Low','Low','Low'],['Invalid input','None','Mishandled','Rejected'],['Host','Online','Offline','Online']],
      normalFrames:[['The monitor checks the host','123'],['The health check succeeds','321']],
      incident:[['A routine check succeeds','321'],['The old host reports invalid input','!423'],['The next check receives no reply','123']],
      defense:[['The updated host answers normally','321'],['The size check rejects the invalid input','!423'],['The monitor still receives a reply','321']]
    },
    vlan:{
      title:'VLAN hopping',priority:'High',asset:'Guest access switch',
      layout:'split',nodes:['Guest PC','Switch','Guest site','Staff site'],types:'CWSS',
      question:'Why can a guest reach the staff site?',
      normal:'Virtual LANs separate guests and staff on shared switching hardware. This guest port should carry only the guest network.',
      brief:'A switch audit shows the guest port carrying traffic for another VLAN. The staff service records a guest connection that policy should have prevented.',
      advice:'Which port policy keeps guest traffic in the intended segment?',
      actions:['Limit the port to the guest VLAN','Rename the staff network'],answer:0,
      hint:'Changing a network label leaves the port’s forwarding permissions untouched.',
      result:'The switch enforces the guest-only access policy. The staff path is blocked in this exercise and guest service remains available.',
      stats:[['Allowed segments',1,2,1],['Guest site','Reachable','Reachable','Reachable'],['Staff site','Isolated','Exposed','Isolated']],
      normalFrames:[['The guest arrives on the guest port','12'],['The guest site answers','321']],
      incident:[['The guest site receives a normal request','123'],['The switch reports an unexpected VLAN','!12'],['The staff site sees a guest connection','!24']],
      defense:[['The port is assigned to guests only','12'],['The switch blocks the cross-VLAN event','!12'],['The guest site stays available','123']]
    },
    sniff:{
      title:'Packet sniffing',priority:'High',asset:'Shared link',
      layout:'branch',nodes:['Client','Shared link','Portal','Observer'],types:'CWSC',
      question:'Can the observer read the message?',
      normal:'A client exchanges a message with the portal. The shared link carries it to its intended destination.',
      brief:'A passive observer on the shared link can read the unencrypted message. The portal still receives it, so delivery counters look normal.',
      advice:'Which change keeps the application content private even if the observer can still see traffic?',
      actions:['Change the portal name','Use authenticated TLS'],answer:1,
      hint:'A new name leaves the content readable. Protect the message between the client and the portal.',
      result:'With authenticated TLS, the observer sees traffic timing and size but cannot read the application message in this model. The side path represents visibility only.',
      stats:[['Portal delivery','Yes','Yes','Yes'],['Observer','Absent','Present','Present'],['Content exposed','No','Yes','No']],
      normalFrames:[['The client sends a message','123'],['The portal acknowledges delivery','321']],
      incident:[['The client sends an unprotected message','12'],['The observer sees readable content','23','!24'],['The portal responds normally','321']],
      defense:[['The client uses a protected connection','12'],['The observer sees only protected traffic','23','!24'],['The portal still receives the message','321']]
    },
    scan:{
      title:'Port scanning',priority:'Medium',asset:'Service logs',
      layout:'incoming',nodes:['Staff PC','Boundary','Services','Unknown PC'],types:'CRSC',
      question:'Is this activity expected?',
      normal:'The staff PC uses one approved service. The service log matches its usual activity.',
      brief:'An unfamiliar device appears in records for several service ports. A scheduled inventory can look similar. The change calendar shows no approved inventory for this source.',
      advice:'The service owner confirms the activity is unapproved. Which response preserves staff access?',
      actions:['Restrict the unapproved source','Shut down all services'],answer:0,
      hint:'Staff still need the approved service. The records identify a specific source to restrict.',
      result:'The boundary blocks the unapproved source while the staff request still succeeds. The earlier activity stays in the log. These are illustrative log summaries.',
      stats:[['Source approved','Yes','No','No'],['Unexpected contacts',0,4,0],['Staff access','Yes','Yes','Yes']],
      normalFrames:[['The staff PC reaches its usual service','123'],['The service responds','321']],
      incident:[['The staff service is working','123'],['The boundary logs an unfamiliar source','!42'],['The log groups contacts across four ports','!23']],
      defense:[['The boundary flags the same source','!42'],['The unapproved activity stops at the boundary','!42'],['Staff access continues','123']]
    },
    session:{
      title:'Session hijacking',priority:'Critical',asset:'Account service',
      layout:'incoming',nodes:['Owner','Web app','Account','Other device'],types:'CSSC',
      question:'Who is using this signed-in session?',
      normal:'The account service recognizes the owner’s active session. The owner confirms the activity.',
      brief:'A second device uses the same signed-in session. The account owner denies the activity. The application still treats the session as valid.',
      advice:'How can the service end access through the disputed session?',
      actions:['Close the owner’s browser','Revoke the session and sign in again'],answer:1,
      hint:'Closing one browser leaves the session valid at the service. The service must invalidate it.',
      result:'The application revokes the old session on the server. The other device loses access and the verified owner starts a fresh session.',
      stats:[['Old session','Valid','Valid','Revoked'],['Other device','Absent','Accepted','Denied'],['Owner','Signed in','At risk','Verified']],
      normalFrames:[['The owner uses the signed-in account','123'],['The service confirms the session','321']],
      incident:[['The owner has one active session','123'],['A second device appears in the same session','!42'],['The account accepts the disputed activity','!23']],
      defense:[['The account service revokes the old session','32'],['The app rejects the other device','!42'],['The verified owner signs in again','123']]
    },
    twin:{
      title:'Evil twin',priority:'High',asset:'Enterprise Wi-Fi',
      layout:'diamond',nodes:['Laptop','Office AP','Office login','Other AP'],types:'CASA',
      question:'Which Wi-Fi network can the laptop trust?',
      normal:'The managed laptop recognizes the office Wi-Fi name and validates the expected enterprise authentication server. AP means access point.',
      brief:'Two access points display the same Wi-Fi name. The second offers an unexpected server identity. A laptop that ignores the warning joins the imitation network.',
      advice:'What should guide the laptop when two access points advertise the same network name?',
      actions:['Validate the expected server certificate','Choose the stronger signal'],answer:0,
      hint:'Signal strength can change as you move. It cannot establish the authentication server’s identity.',
      result:'The managed Wi-Fi profile rejects the unexpected server certificate and accepts the verified office connection. This example assumes enterprise Wi-Fi with a configured trust policy.',
      stats:[['Matching names',1,2,2],['Identity check','Passed','Ignored','Enforced'],['Connected to','Office','Imitation','Office']],
      normalFrames:[['The office access point is available','21'],['The expected login service checks out','321']],
      incident:[['The laptop sees two matching network names','21','!41'],['The second network fails the identity check','!41'],['The laptop ignores the warning and joins','!14']],
      defense:[['Both networks still display the same name','21','!41'],['The laptop rejects the unexpected identity','!41'],['The office login service passes validation','321']]
    },
    deauth:{
      title:'Wi-Fi deauthentication',priority:'High',asset:'Wireless client',
      layout:'branch',nodes:['Laptop','Office AP','Portal','Unknown'],types:'CASC',
      question:'Why does Wi-Fi keep dropping?',
      normal:'A laptop and an access point maintain a stable wireless connection. The laptop keeps receiving portal updates.',
      brief:'The laptop disconnects after an unverified management notice. The access point reports no planned disconnect. Other causes of Wi-Fi loss are possible.',
      advice:'Both devices support protected management frames. Which control checks disconnect notices for this established connection?',
      actions:['Increase transmit power','Require protected management frames'],answer:1,
      hint:'A stronger signal does not establish who authorized a disconnect.',
      result:'The connected laptop rejects the unprotected notice under the negotiated policy. Protected management frames cover specific management traffic. They cannot prevent every wireless outage.',
      stats:[['Notice','None','Unverified','Rejected'],['Disconnects',0,1,0],['Portal','Online','Interrupted','Online']],
      normalFrames:[['The laptop reaches the portal','123'],['The access point carries a portal update','321']],
      incident:[['The portal connection is healthy','123'],['The laptop sees an unverified disconnect','!41'],['The next portal update stops at the access point','32']],
      defense:[['The connection uses management protection','123'],['The laptop ignores the unprotected notice','!41'],['The next portal update arrives','321']]
    }
  };

  const titles={ddos:'DDoS overload',relay:'Man-in-the-middle'};
  for(const [key,c] of Object.entries(cases)){
    titles[key]=c.title;
    c.legend=['Routine activity','Flagged event'];
  }

  // Keep the same layout across all three comparisons, even on unused paths.
  function replay(E,key,mode){
    const c=cases[key],model=E.example('blank');
    const stages=[c.normalFrames,c.incident,c.defense];
    const index=['normal','incident','defense'].indexOf(mode);
    const types={C:'Computer',R:'Router',S:'Server',W:'Switch',A:'Router'};
    model.nodes=c.nodes.map((name,i)=>{
      const [x,z]=layouts[c.layout][i],id=i+1;
      return {name,id,x,z,type:types[c.types[i]],wireless:c.types[i]==='A',laptop:name==='Laptop',ip:'192.168.1.'+id};
    });
    const links=new Map();
    const pathFor=marker=>Array.from(marker.replace('!',''),Number);
    for(const frame of stages.flat()){
      for(const marker of frame.slice(1)){
        const path=pathFor(marker);
        for(let i=1;i<path.length;i++){
          const a=path[i-1],b=path[i];
          const link=E.cable(a,b);
          if((key==='twin'||key==='deauth')&&(a===1||b===1))link.radio=true;
          if(key==='sniff'&&(a===4||b===4))link.observation=true;
          links.set(E.key(a,b),link);
        }
      }
    }
    const trace=[],evidence=[],flagged=new Set();
    let count=0;
    stages[index].forEach(([label,...markers],i)=>{
      const t=i*12;
      evidence.push({t,label});
      markers.forEach((marker,j)=>{
        const path=pathFor(marker),id=++count,start=t+2*j,hop=8/(path.length-1);
        if(marker.startsWith('!'))flagged.add(id);
        trace.push({t:start,type:'route',id,detail:path,value:8});
        for(let k=1;k<path.length;k++){
          trace.push({t:start+(k-1)*hop,type:'start',id,detail:E.key(path[k-1],path[k]),value:start+k*hop});
        }
        trace.push({t:start+8,type:'deliver',id,detail:path,value:8});
      });
    });
    trace.sort((a,b)=>a.t-b.t);
    Object.assign(model,{name:c.title,links:[...links.values()],src:1,dst:3,count});
    const metrics=Object.fromEntries(c.stats.map(row=>[row[0],row[index+1]]));
    return {model,trace,metrics,evidence,flagged};
  }
  return {cases,titles,groups,replay};
})();
if(typeof module!=='undefined')module.exports=IncidentLibrary;
