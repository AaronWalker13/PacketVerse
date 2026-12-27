// Fixed classroom examples use the same observations as the security lab.
// Each track adds a mechanism, an investigation, a recovery check and a new case.
const Courses=(()=>{
  const topics={
    ddos:[
      'A distributed denial of service overwhelms a shared resource with demand from many sources. Think of a queue at a narrow doorway. The uplink can finish only a few transfers at once and the waiting area has a fixed size.',
      'Watch the visitor separately from the two background groups. Once the queue fills, a legitimate request can be discarded too. A busy product launch can look similar. Compare normal demand, user success and upstream traffic before attributing intent.',
      'If the access circuit is saturated, work with the provider to absorb or filter excess traffic before it reaches the circuit. Here the filter is idealized. In practice, monitor legitimate completion rates and check for users blocked in error.',
      'Which result best shows that the service recovered?','More legitimate requests finish','The gateway reports more arrivals','Every source is blocked',
      'https://www.cisa.gov/sites/default/files/publications/understanding-and-responding-to-ddos-attacks_508c.pdf'],
    syn:[
      'TCP starts with a short handshake. The server normally remembers a pending connection while waiting for the client to confirm. A SYN flood exhausts that limited waiting space, which differs from filling the network link.',
      'Compare pending connections with completed handshakes. A listener can have no room left even when the link looks healthy. Check packet loss and response delays as well, because interrupted client connections can leave similar symptoms.',
      'SYN cookies let the server defer allocating connection state until a valid response arrives. Confirm that real clients can finish their handshakes and that resource usage stabilizes. Handle link saturation separately with the network provider.',
      'The link is healthy but new connections wait. What should you inspect?','Pending handshakes and completion rate','DNS cache age','The Wi-Fi network name',
      'https://www.rfc-editor.org/info/rfc4987/'],
    smurf:[
      'Reflection means a third party sends replies to the victim. Amplification means those replies collectively exceed the original demand. In a historical Smurf incident, a network’s broadcast behavior turns many hosts into unintended responders.',
      'Compare the number of incoming replies with the recipient’s own requests. Several replies with no matching requests suggest reflection. Separate the affected recipient from the network producing replies. Each administrator has a different part of the response.',
      'Keep directed broadcast forwarding disabled at the network boundary and validate source addresses. Check that the unsolicited burst stops and that ordinary individual health checks still work. The three responders in the animation stand for a larger group.',
      'Which observation suggests that reflection is affecting this recipient?','Many replies without matching requests','A valid response to one local check','A new certificate on the portal',
      'https://www.rfc-editor.org/info/rfc2644/'],
    ping:[
      'A network stack may need to reassemble fragments into a single message. Ping of Death describes a historical failure where a legacy implementation mishandled an invalid total length. The problem was how that host processed the input.',
      'Compare the gateway load with the host health timeline. A sudden loss of service with little traffic points away from simple bandwidth exhaustion. Review crash records and software versions before drawing a conclusion. The animation represents a simulated legacy crash.',
      'Apply supported vendor updates and isolate systems that cannot be updated. Verify the installed version, review safe rejection logs and check that normal service resumes. Avoid reproducing a crash on a production computer.',
      'Which evidence helps distinguish a legacy processing fault from congestion?','A host failure while gateway load stays low','A fully occupied gateway queue','A scheduled account change',
      'https://www.cloudflare.com/learning/ddos/ping-of-death-ddos-attack/'],
    ip:[
      'An IP source field is a return address, not proof of identity. IP spoofing presents a misleading source. A border device can compare that claim with the networks expected on the incoming connection.',
      'Watch the side where the disputed traffic arrives. An internal-only address on the external link conflicts with the network plan. Check tunnels, multiple providers and asymmetric routing before treating every unexpected path as malicious.',
      'Use source validation appropriate to each boundary and authenticate users separately. Review rejected traffic, then check valid traffic on every legitimate path. A rigid single-return-path rule can discard valid traffic in networks with several routes.',
      'Which two facts expose the conflict in this office?','Claimed source and incoming link','Arrival time and screen size','Destination name and queue length',
      'https://www.rfc-editor.org/info/rfc3704/'],
    bgp:[
      'Networks exchange reachability information through the Border Gateway Protocol. An origin identifies the network announcing a destination prefix. A hijack occurs when an unauthorized announcement draws traffic away from its intended route.',
      'Compare the selected origin with the current route origin authorization. A mismatch can also follow an administrative mistake. Check independent route observations and contact the provider before deciding why the announcement changed.',
      'Resource Public Key Infrastructure helps validate whether a network may originate a prefix. Distinguish an invalid origin from missing authorization data. Confirm the valid route is still reachable. Origin validation alone cannot certify the entire path.',
      'What can a valid route origin authorization establish?','Which network may originate a prefix','That every hop is trustworthy','That the website has no outages',
      'https://www.nist.gov/publications/protecting-integrity-internet-routing-border-gateway-protocol-bgp-route-origin'],
    arp:[
      'On a local IPv4 network, ARP links a next-hop IP address to a hardware address. A misleading association can direct frames to the wrong local device even when the destination website and its IP address stay the same.',
      'Follow the laptop’s gateway mapping before and after the alert. Check the new hardware address against approved bindings and maintenance records. Router replacement and legitimate failover can also cause a mapping to change.',
      'Dynamic ARP inspection uses trusted bindings to reject inconsistent messages. Keep records current, including exceptions for fixed-address devices. Check the laptop’s recovered mapping and confirm a healthy connection through the legitimate gateway.',
      'A gateway changes hardware address during maintenance. What should you compare first?','The new mapping and approved change record','The website title and browser theme','The number of WAN providers',
      'https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9400/software/release/17-14/configuration_guide/sec/b_1714_sec_9400_cg/configuring_dynamic_arp_inspection.pdf'],
    dns:[
      'A resolver translates a name into records a client can use. A forged DNS answer can direct a familiar name to an unexpected destination. A cached answer may affect multiple clients until it is corrected or expires.',
      'Compare the requested name, returned address and signature status. Address changes can be legitimate during service migrations. Check the signed data and resolver health before assuming that any new address is fraudulent.',
      'DNSSEC checks authenticity and integrity along a chain of trust for signed data. Validation may stop a lookup when data is bogus. Restore a valid answer and verify the site identity separately using HTTPS. DNSSEC does not encrypt the query.',
      'Why can a lookup fail immediately after validation is enforced?','The resolver refuses bogus signed data','Validation removes the network cable','All DNS traffic becomes private',
      'https://developers.cloudflare.com/dns/dnssec/validation-and-key-management/'],
    vlan:[
      'A virtual LAN separates devices into logical groups on shared switching infrastructure. An access connection normally belongs to one group. Links between managed switches can carry several. VLAN hopping breaks the intended boundary.',
      'Compare the guest port’s actual role and allowed segments with its intended policy. Check authorized inter-network services as well. Staff resources might also be exposed by a routing or access policy error rather than a switching fault.',
      'Give user ports an explicit access role and restrict multi-network links to their required segments. Audit the configuration at both ends. Verify the guest site still works, then verify that protected staff resources remain isolated.',
      'Which test demonstrates that segmentation works as intended?','Guests reach their service and cannot reach staff resources','Every guest device is offline','Guests can reach both segments',
      'https://www.cisco.com/c/dam/global/shared/assets/pdf/en-04/cisco_enterprise_campus_infrastructure_design_guide_1.pdf'],
    sniff:[
      'Packet observation can be legitimate during authorized troubleshooting. The confidentiality risk arises when an observer can read information intended for someone else. Delivery can succeed normally while sensitive content is exposed.',
      'Follow the observation branch in the diagram. It represents visibility, not a second delivery route. Compare what the recipient sees with what the observer can read. A successful request provides no assurance about confidentiality.',
      'Use authenticated transport encryption and limit access to monitoring records. Verify server identity and encryption coverage, including intermediate services. An observer may still infer communication times and approximate message sizes from encrypted traffic.',
      'What can a passive observer still learn from this encrypted exchange?','Approximate size and timing','The protected message text','The user’s exact password',
      'https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html'],
    scan:[
      'Network services accept connections at logical endpoints called ports. A pattern of service checks can represent authorized inventory work or unwanted reconnaissance. The important distinction for a defender is the source, approval and business context.',
      'Read the service log summaries as a timeline. Compare the activity with the organization’s inventory schedule and confirm ownership of the source. A contact record alone cannot tell you whether anyone gained access.',
      'Preserve relevant logs, limit unnecessary exposure and apply the approved access policy. Review whether any successful access followed the alert. Confirm staff can still use their services and that scheduled monitoring remains available.',
      'An unfamiliar group of contacts appears in the logs. What is the first useful comparison?','Approved maintenance activity and source ownership','Whether the portal logo changed','How many users have reset passwords',
      'https://csrc.nist.gov/pubs/journal/2015/05/evasionresistant-network-scan-detection/final'],
    session:[
      'A session lets an application recognize a signed-in user across requests. If someone else gains use of that session, an application may associate their actions with the original account even without another sign-in.',
      'Compare activity from the owner and the unfamiliar device. Check sign-in records, sensitive actions and the owner’s report together. Device or network changes by themselves are weak evidence, especially for mobile users.',
      'Invalidate disputed sessions on the server and verify the owner before allowing a fresh session. Review actions performed during the exposure. Protect future sessions with HTTPS, appropriate cookie protections and reauthentication for sensitive changes.',
      'Which outcome confirms containment of the disputed session?','The old session fails and the verified owner has a new one','The owner closes one tab','The unfamiliar device changes its address',
      'https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html'],
    relay:[
      'In a man-in-the-middle incident, an intermediary can observe or alter a conversation that the endpoints believe is private. A network normally contains routers. The important question is whether the application authenticates the intended endpoint.',
      'Compare the expected identity with the one the visitor sees. An extra hop can be legitimate. An unexplained certificate warning deserves investigation before sending data, even if the page looks familiar.',
      'Require trusted certificates matching the intended service. Keep the connection stopped on mismatch and investigate changes through an independent channel. After correction, confirm the expected identity and check that sensitive data was withheld during the mismatch.',
      'Which observation justifies stopping the exchange?','The presented identity conflicts with the expected service','A router forwards a packet','A response takes longer than usual',
      'https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html'],
    twin:[
      'An evil twin is an unauthorized wireless access point that imitates a familiar network. A network name is a public label. Many legitimate enterprise access points also share one name so users can roam.',
      'Compare the authentication identity with the managed profile. Neither a matching network name nor a strong signal proves ownership. Check the authorized access point inventory and the validation result before deciding which connection to trust.',
      'For enterprise Wi-Fi, provision the expected authentication server names and trust anchors centrally. Report unexpected certificate prompts. Verify a managed client rejects the unexpected identity and still connects through approved infrastructure.',
      'Two access points advertise the same name. What evidence carries more weight?','A validated authentication server identity','The louder signal','The order in the list',
      'https://www.cisa.gov/sites/default/files/publications/FCC%20Cybersecurity%20Planning%20Guide.pdf'],
    deauth:[
      'Wi-Fi management messages help maintain or end a connection. An untrusted disconnect notice can interrupt a client if the client accepts it. This affects availability even when application traffic is encrypted.',
      'Compare client disconnect times with controller events and radio health. Interference, coverage gaps and roaming can look similar to an attack. Look for rejected management messages and whether protection was negotiated for the connection.',
      'Protected management frames authenticate selected management traffic after association. Check compatibility before requiring protection. Verify an untrusted notice is rejected while the client remains connected. This protection cannot prevent radio interference.',
      'What can still interrupt service when protected management frames are required?','Radio interference','An unauthenticated notice rejected by the client','A successful identity check',
      'https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/26-1/configuration-guide/wl-26-1-cg/configuring-802-11-w/802-11w-pmf.html']
  };
  const extras={
    ddos:{normal:'Eight visitor packets share one path to the server.',brief:'Distributed denial of service (DDoS) crowds out ordinary demand. Two groups compete for the bottleneck.',result:'An upstream filter removes most background traffic before it reaches the constrained link.',
      advice:'The incoming circuit is saturated. Where should the team reduce the excess traffic?',actions:['At the upstream provider','Only in the visitor’s browser'],answer:0},
    relay:{normal:'The visitor expects Office Web, checks the name and sends data.',brief:'An unexpected intermediary presents an unfamiliar identity. In this example the warning is ignored.',result:'The visitor rejects the identity mismatch and withholds application data.',
      advice:'What should the client do before sending private information?',actions:['Ignore the identity warning','Require a verified service identity'],answer:1}
  };
  function lesson(library,id){
    const t=topics[id],c=library.cases[id]||extras[id];
    return {title:library.titles[id],source:t[7],text:t.slice(0,3),captions:[c.normal,c.brief,c.result],
      questions:[{prompt:t[3],choices:t.slice(4,7),answer:0},{prompt:c.advice,choices:c.actions,answer:c.answer}]};
  }
  // Certificates are dated on the learner's calendar. Never re-date a retake.
  function localDay(now=new Date()){
    return [now.getFullYear(),now.getMonth()+1,now.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
  }
  function student(saved,prior=[]){
    const data={name:'Campus learner',tickets:[],read:{},awards:{}};
    if(typeof saved?.name==='string'&&saved.name.trim())data.name=saved.name.trim().slice(0,40);
    function credit(tickets){
      if(Array.isArray(tickets))for(const i of tickets){
        if(Number.isInteger(i)&&i>=0&&i<20&&!data.tickets.includes(i))data.tickets.push(i);
      }
    }
    data.books=Array.isArray(saved?.books)?[...new Set(saved.books)].filter(i=>Number.isInteger(i)&&i>=0&&i<5):[];
    data.coffee=typeof saved?.coffee==='string'?saved.coffee:'';
    data.bonus=Number.isSafeInteger(saved?.bonus)&&saved.bonus>=0?saved.bonus:0;
    
    credit(saved?.tickets);credit(prior);
    const activities=new Map([['awareness',100]]);
    for(const id of ['fiber','server','build'])activities.set('lab-'+id,50);
    for(const id of ['coverage','cable','router','console','defense'])activities.set('lab-'+id,100);
    for(let i=1;i<=6;i++)activities.set('review-'+i,0);
    for(const id of ['expansion','maintenance','outage'])activities.set('job-'+id,100);
    for(const id of ['printer','setup','meeting','inventory'])activities.set('field-'+id,75);
    for(let i=0;i<6;i++){
      activities.set('hardware-'+i,30);
      activities.set('fixed-'+i,50);
    }
    data.activities=[];
    const hasActivity=id=>data.activities.includes(id);
    function awardActivity(id){
      if(!activities.has(id)||hasActivity(id))return false;
      if(id.startsWith('fixed-')&&!hasActivity(id.replace('fixed-','hardware-')))return false;
      data.activities.push(id);
      return true;
    }
    if(Array.isArray(saved?.activities)){
      for(const id of activities.keys())if(saved.activities.includes(id))awardActivity(id);
    }
    function activityStats(){
      const diagnosed=data.activities.filter(id=>id.startsWith('hardware-')).length;
      const fixed=data.activities.filter(id=>id.startsWith('fixed-')).length;
      const awarenessXP=hasActivity('awareness')?activities.get('awareness'):0;
      const fieldXP=data.activities.filter(id=>id.startsWith('field-')||id.startsWith('job-')||id.startsWith('lab-')).reduce((sum,id)=>sum+activities.get(id),0);
      return {fieldXP,diagnosed,fixed,diagnosisXP:diagnosed*30,repairXP:fixed*50,awarenessXP};
    }
    for(const id of Object.keys(topics)){
      data.read[id]=(Number(saved?.read?.[id])||0)&7;
      const date=saved?.awards?.[id];
      if(typeof date==='string'&&/^\d{4}-\d\d-\d\d$/.test(date)&&Number.isFinite(Date.parse(date))){
        data.awards[id]=date;data.read[id]=7;
      }
    }
    data.filed=Array.isArray(saved?.filed)?[...new Set(saved.filed)].filter(id=>Object.hasOwn(data.awards,id)):[];
    // Preserve credits already earned under the original automatic promotions.
    const oldPoints=score().xp+data.filed.length*75;
    data.legacyPay=Number.isInteger(saved?.legacyPay)?Math.max(0,Math.min(30,saved.legacyPay)):
      saved?5*[100,300,600,1000,1700,2500].filter(n=>n<=oldPoints).length:0;
    function score(){
      const {fieldXP,diagnosisXP,repairXP,awarenessXP}=activityStats();
      const count=Object.keys(data.awards).length,xp=data.books.length*40+data.bonus+count*150+data.tickets.length*100+diagnosisXP+repairXP+awarenessXP+fieldXP;
      const level=1+Math.floor(xp/600);
      const titles=['Trainee','Technician','Analyst','Specialist','Defender','Campus mentor'];
      return {count,xp,level,rank:titles[Math.min(5,Math.floor((level-1)/2))]};
    }
    function grade(library,id,answers){
      if(data.read[id]!==7)return false;
      if(!lesson(library,id).questions.every((q,i)=>answers[i]===q.answer))return false;
      data.awards[id]??=localDay();
      return true;
    }
    function promotion(){
      const points=score().xp+data.filed.length*75;
      const checks=[
        [0,'IT trainee'],
        [500,'Support technician',['Finish the five trainee assignments',data.tickets.includes(1)&&['printer','setup','meeting','inventory'].every(k=>hasActivity('field-'+k))],['Close a second IT ticket',data.tickets.length>=2]],
        [1100,'IT specialist',['Repair Wi-Fi coverage and the cable in Residence',hasActivity('lab-coverage')&&hasActivity('lab-cable')],['Diagnose and return a repair drop-off',data.activities.some(k=>k.startsWith('fixed-'))]],
        [1900,'Network technician',['Fix the residence router and console',hasActivity('lab-router')&&hasActivity('lab-console')],['Connect a new desk in Network jobs',hasActivity('job-expansion')]],
        [2900,'Network engineer',['Complete maintenance and the outage in Network jobs',hasActivity('job-maintenance')&&hasActivity('job-outage')],['Close 10 network tickets',data.tickets.length>=10]],
        [4100,'IT lead',['Win Red Hat vs White Hat',hasActivity('lab-defense')],['Complete the staff awareness drill',hasActivity('awareness')],['Earn five Academy certificates',score().count>=5]],
        [5500,'Campus director',['Close 18 network tickets',data.tickets.length>=18],['Earn ten Academy certificates',score().count>=10],['Return three repaired devices',activityStats().fixed>=3]]
      ];
      let grade=0;
      while(grade+1<checks.length){
        const [need,,...tasks]=checks[grade+1];
        if(points<need||tasks.some(([,ok])=>!ok)||!hasActivity('review-'+(grade+1)))break;
        grade++;
      }
      const [min,title]=checks[grade],next=checks[grade+1];
      const tasks=next?.slice(2)||[],remaining=next?Math.max(0,next[0]-points):0;
      const goal=next?next[1]+' · '+(remaining?remaining+' more points':tasks.find(([,ok])=>!ok)?.[0]||'Ready for review'):'Highest campus position reached.';
      const pay=Math.max(data.legacyPay,5*grade),salary=[32000,41000,51000,64000,82000,99000,125000][grade];
      return {points,title,min,next,grade,tasks,remaining,goal,pay,salary,available:Object.keys(data.awards).filter(id=>!data.filed.includes(id))};
    }
    function file(){
      data.filed.push(...promotion().available);
    }
    function coffee(){
      const day=localDay();
      if(data.coffee===day)return false;
      data.coffee=day;data.bonus+=25;return true;
    }
    return {data,credit,score,grade,promotion,file,coffee,activityStats,awardActivity,hasActivity};
  }
  return {topics,lesson,student,localDay};
})();
if(typeof module!=='undefined')module.exports=Courses;
