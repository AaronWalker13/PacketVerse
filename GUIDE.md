# PacketVerse player and developer guide

[Play PacketVerse](https://aaronwalker13.github.io/PacketVerse/) · [Return to the project overview](README.md)

| I want to… | Start here |
| --- | --- |
| Learn the controls | [Introduction](#understanding-network-engineering) · [Three viewing modes](#explore-the-network-in-three-views) |
| Find my way around | [Main building](#four-floors-of-the-main-building) · [West Quad](#west-quad-and-the-campus-map) · [Campus conversations](#training-campus) |
| Work a shift | [IT desk](#it-operations) · [Hardware drop-offs](#hardware-drop-offs) · [Awareness drill](#staff-awareness-drill) |
| Build a network | [Sandbox](#build-your-own-network) · [First network](#build-your-first-network) · [Live outages](#try-a-live-outage) |
| Trace traffic | [Campus route](#from-the-second-floor-to-the-data-center) · [Office route](#follow-a-packet-across-the-office) · [Inspect an exchange](#inspect-an-exchange) |
| Study network defense | [Security lab](#security-lab) · [Operations Center](#security-operations-center) · [Books and XP](#it-bookshelf-and-experience) |
| Work on the project | [Project layout](#project-layout) · [How Studio works](#how-studio-works) · [Classic replay](#classic-replay) · [Build instructions](#reproduce-the-results) |

## Four floors of the main building

While walking, select **Elevator**, press **E** and choose a floor. You can also use the stairs. From Design on 2F, walk around the landing to the second flight by the windows. Climb to Marketing and turn back toward the office to find the last flight. Press **M** for a walking route or quick travel.

| Floor | Activity |
| --- | --- |
| 1F · IT department | Take help desk tickets and browse the bookshelf. |
| 2F · Design studio | Visit workstations for hands-on troubleshooting. |
| 3F · Marketing | Talk to Lena and publish a Packet Picnic announcement without exposing volunteer details. |
| 4F · Student Services | Help Eli get student registration working again after a Wi-Fi change. |

Press **T** to talk and **E** to start the assignment at either new desk. Each pays 25 credits the first time you finish it. You can track both in **Campus → Journal**.

[See Marketing](assets/images/marketing.jpg) · [See Student Services](assets/images/student-services.jpg) · [4F elevator landing](assets/images/student-services-lift.jpg)

Simulation opens with **All floors** visible. Select a department label or use the floor menu to see one story. The rest of the network keeps running. Choose **All floors** or **Reset camera** to return to the campus. Each elevator sits in a dedicated rear bay under the department sign. Keep the landing free when placing devices.

Select **Service road** to face the [Security Academy banner](assets/images/academy-approach.jpg). Follow it north into the square. The library is on the north side of West Quad between the workshop and HQ.

## West Quad and the campus map

Open the extracted **index.html** to try the local build. Choose **Start your IT career**, finish or skip orientation, then select **Stand up**. You can also open the Campus example in **Immersive** mode outside a shift.

Press **M** or tap **Campus**. Choose a destination, then use **Show walking route** for a gold path and turn directions or **Quick travel** to arrive immediately. Use **Track ticket** to return to your repair after a detour. The walking route uses stairs. The elevator near the back of IT connects all four floors. Face a workstation, enter a building or approach its counter and press **E** when the prompt appears.

![West Quad with Campus HQ, the electronics store and the workshop](assets/images/west-quad.jpg)

| Destination | What to try |
| --- | --- |
| Computer workshop | [Repair a PC in 3D](#3d-pc-repair), build a workstation or continue your repair drop-offs. |
| Student residence | Explore the lounge, game area and rooms 203 and 204. Fix Wi-Fi coverage, a desk cable, the game switch and the router uplink. |
| Campus library | Recover a missing recording or browse the IT field guides. |
| Electronics store | Buy a work shirt, desk decorations, a cable tester or a pin with campus credits. |
| Campus HQ | Check your fictional salary, review your promotion and unlock network, outage, staffing and budget assignments. |

![Selecting an Ethernet plug after installing memory on the workshop board](assets/images/computer-workshop.jpg)

**Staff ID** lets you personalize your badge and sleeves, send purchased decorations to your desk and check your campus pay statement. Changing your badge name also changes the name on your learner profile. Every five XP earns one credit. Promotions and first-time Operations closures pay five credits each. Each of the eleven campus assignments pays 25 credits once. Purchases never reduce XP or promotion points. The salary at HQ is fictional and separate from spendable credits.

**Journal** tracks introductions, friendships, completed work and leads. One story begins on the last page of an unusual notebook in IT. **World** controls lighting, rain, graphics detail and optional room sounds. A ten-minute cycle runs from 08:00 to 20:00 in Immersive mode. Sound starts off. Choose Low detail to skip moving rain and roaming animations. The map and walking activities require WebGL. Career mode still offers desktop travel without it.

## IT bookshelf and experience

In Immersive mode, choose **IT bookshelf** in the location menu or walk to the west end of IT on the ground floor. Tap a labeled spine or choose **Browse IT books**. Each field guide has a scenario, a practical skill and a question. A correct answer earns 40 XP once per guide.

Choose **My XP** in the device library, **XP** on shift or the level button at a workstation to see rewards and promotion progress. Your browser saves this progress locally. At **Byte Café**, talk to Mo behind the counter or choose **Vibe coder** to meet Jasper. **Fiber hub entrance** takes you to the sliding door on the east side of the data center.

## Training campus

In [Immersive mode](https://aaronwalker13.github.io/PacketVerse/#walk), open the location menu and choose **Meet people → Campus guide**. Walk up to a character and tap them, use the **Talk** button or press **T**. Pick a reply to continue, or use **See you later** or **Escape** to leave. Ask Robin about lunch to start a short errand in the fiber wing. You can walk there or take a shortcut from the conversation.

The campus has 32 characters, including three who move between buildings on a daily schedule. This browser remembers introductions, the lunch errand and story choices when local storage is available. The conversations work offline. During a career shift, some staff seats are left free for you.

![Professor Vale tells the story of a routing lesson](assets/images/conversation.jpg)

Choose **Professor** to meet Professor Vale, then **Start a lesson**. Press **E** in the academy to go straight to the lesson catalog. Analysts in Operations can also open a practice case.

Nearby characters turn their heads as you approach. Distant figures use simpler models. Choose **Low** or **Medium** in Graphics settings to reduce rendering work on smaller devices. Your first-person arms swing as you walk. Turn off **Graphics settings → First-person arms** to hide them. The system setting for reduced motion keeps the arms still.

![The professor teaching network defense in the Security Academy](assets/images/classroom.jpg)

In [Simulation](https://aaronwalker13.github.io/PacketVerse/#studio), open **Examples → Four-floor campus** and press **Run**. The studio PC sends 12 packets to the web server. The fiber hub sends five packets each to the Security Academy and Operations Center. IT sends four packets each to Marketing and Student Services over separate fiber uplinks and Wi-Fi. The five streams deliver 30 packets on a healthy network. Select **Dashboard** to compare deliveries. Older saved projects keep their original equipment and connections.

Choose [Immersive](https://aaronwalker13.github.io/PacketVerse/#walk) and select **Desk toys** from the location menu. Tap the keyboard, pencil or bin directly, or use the three desk buttons. Tap a fallen object again to put it back. These animations run independently of network traffic. Choose **Fiber distribution** to visit the new data center wing, or walk past the web server through the east opening and turn left.

![Interactive keyboard, pencil and wastebasket at the studio workstation](assets/images/desk-toys.jpg)

[Visit Campus Square](https://aaronwalker13.github.io/PacketVerse/#campus) and follow the mint lights into the academy. Press **E** in the lecture hall or tap **Start training**. The amber path leads west to the Operations Center for incident exercises. You can also visit both buildings from the location menu or walk north along the street from IT. Immersive mode spaces out the desks in both Office and Campus without changing saved network coordinates or packet delays.

![The security academy entrance on Campus Square](assets/images/square.jpg)

[Go directly to the academy](https://aaronwalker13.github.io/PacketVerse/#academy) to choose from 15 courses covering availability, routing and identity, access and privacy, and wireless security. Compare normal traffic with an incident and a defensive response. Watch the captioned simulations, pause or scrub through the evidence, or read each chapter and select **Continue**. Further reading links open external references. The simulations and assessments work offline.

![A lesson with animated packet paths and a three-stage evidence comparison](assets/images/academy.jpg)

Answer both assessment questions correctly to earn a printable PacketVerse certificate of completion. Open the level indicator to edit your character name, view your certificates and print or save them as PDFs. These are in-game learning credentials. Progress stays in this browser when local storage is available.

![Sample PacketVerse certificate with its academy seal, course, skills, assessment result and date](assets/images/certificate.jpg)

New certificates use the local date when you first pass the course. Retakes keep that date. Enter a name for this copy or leave the field blank to use your character name. Choose **Skip for now** to keep your certificate and XP without entering any details. You can return through **Personalize or email**.

Enter your email address and choose **Open email draft**, then press **Send** in your mail app. The draft includes the certificate details and a printable link. Anyone with the link can see the name, course and completion date. PacketVerse leaves the email address out of the link and does not save either field. If you have no mail app configured, use **Copy certificate link**. Opening the shared link requires internet access. You can also save a PDF offline and attach it yourself.

Each first-time certificate earns **150 XP** and each unique network ticket earns **100 XP**. Every 600 XP adds a level. The 15 courses and 20 network tickets alone earn 4,250 XP, enough for level 8. Hardware repairs and the awareness drill contribute up to 580 more XP. Replays keep your progress without adding duplicate rewards. Run `node tests/academy.test.cjs` to verify lesson coverage, assessment rules and character progression.

## IT Operations

[Start a shift at the IT desk](https://aaronwalker13.github.io/PacketVerse/#career) or choose **Start your IT career** on the welcome screen or in the device library. The shift uses a separate campus. **Leave shift** returns to your project with its edits intact.

Open **Shift report → Promotion review** to see the evidence for your next role. Promotions require 500, 1,100, 1,900, 2,900, 4,100 and 5,500 points respectively, practical milestones and two correct case decisions in a row. Existing saves keep XP, certificates and previously earned promotion credits. Levels and titles follow the new requirements.

Visit **Student residence** in West Quad or choose **Residence repairs** in IT Mail after the first ticket. Compare the connection at each hop, repair the first failed link and test again. Each repair starts fresh and earns 100 XP once. The arcade and Security academy both offer **Red Hat vs White Hat**. Defend against fictional incident cards and identify evidence of recovery. First to four wins.

Use the **?** buttons for definitions and a practical check. **? DHCP** also shows the four messages for a first lease. Open **Campus practice labs** from IT Mail after the first ticket or from your Staff ID. Each lab earns 50 XP once. Practice changes reset when you leave.

- **Fiber Hub** · Ask Ada how to trace a fiber fault. Test each branch, reconnect the failed link and verify both buildings.
- **Data center** · Use the rack or the core switch’s Ports screen. Compare name lookup, a server ping and the web service. The lab uses a separate DNS resolver.
- **Computer workshop** · Choose **Build to order** to budget for compatible parts, assemble the PC, diagnose its startup settings and test its network connection.

Start with a guided cable repair for James. You can tap or drag the Ethernet plug to its socket. Returning to career mode during orientation restores your step and workstation. Choose **Continue training** for four more assignments worth 75 XP each. You can open Mail at any time and resume from **Trainee assignments**. For **HR · Find Garrett**, compare the asset tag with the application log. In Immersive, visit Garrett on the third floor and press **T** to talk. Blueprint includes the same evidence in the directory.

At 400, 600 and 1,000 promotion points, **Network jobs** adds a new desk connection, a router maintenance window and a two-department outage. Test delivery in each practice network for 100 XP per first completion. Leaving an unfinished network job resets its practice network.

Mail draws up to three open assignments from a shuffled queue. Your device remembers the order. Jobs include Ethernet, address leases, DNS, gateways, fiber and combined faults. **Shift report** shows your next promotion. Every XP counts as one promotion point. File your certificates there for another 75 points each, once per certificate. You keep your certificates.

Walk west from the plaza or select **Byte Café** and press **E** at the counter for 25 XP once per local calendar day. **Preview packets** animates sample traffic along working links without changing the simulator. Use **Run** for actual simulation traffic or **Watch packets in 3D** after a successful workstation test.

![IT desk inbox with the hardware queue and network tickets](assets/images/it-inbox.jpg)

1. Read a message and **Accept ticket**. Each report recreates one incident. Choose any order.
2. Use **Quick travel** or **Walk there**. Walk with WASD or the on-screen arrows. Face a workstation and press **E** or tap its prompt. Use the location menu for shortcuts. Without WebGL, use the desktop travel buttons.
3. Compare **Terminal** results for the gateway, the server IP and the website. Use **Files** for the network directory, **Network** for adapter settings and cabling, and **Monitor** to check links. The fiber incident takes you to the data center core switch.
4. Test the website in **Browser**. Compare the original failure and the latest test. Select a device in the current path to see its role. **Watch packets in 3D** replays a successful exchange, naming each hop as it happens. Open **Mail** to send an update to IT. Replies appear on the employee’s computer. Private notes stay at the service desk.
5. Return to the IT desk and **Verify & close**. Each case earns 100 XP the first time a fresh test passes. **Shift report** shows your progress and lets you restart after all 20 repairs.

The training model checks a reserved address, DNS and gateway settings, then uses the existing routing engine for simulated connectivity and TCP delivery. The email, browser and terminal operate entirely inside PacketVerse. Progress, messages and notes are stored in this browser when local storage is available. No email is sent to real accounts.

### 3D PC repair

Travel to **Computer workshop** in Immersive. Pick up the screwdriver or inspect the loose memory module on the bench. Press **E** and choose **3D PC repair** to start a simulation. Practice pays no XP and resets when you close the window.

1. Pick a symptom and run diagnostics. Identify the part that explains the readings. The X-ray view lets you see inside while the panel is installed.
2. Shut down, unplug power and attach the simulated anti-static strap. Remove the four corner screws and lift the panel.
3. Drag to rotate the case. Select a marker or use the matching button. The mint diamond suggests the next step. The tray tracks removed parts.
4. Restore the connections, secure all fasteners and replace the panel. Reconnect power, start the computer and repeat the test.

| Symptom | Repair | Evidence of success |
| --- | --- | --- |
| Only 8 GB of 16 GB detected | Reseat the second memory module and lock the latch | Both slots pass and the total reads 16 GB |
| No boot device | Release the M.2 screw, reseat the original drive and secure it | The drive is detected and the desktop loads |
| Thermal shutdown | Disconnect the case fan, undo four screws, replace the fan and reconnect it | Fan speed reaches 1,200 RPM and temperature holds at 43 °C |

For **Ben Ortiz** or **Robin Hayes**, diagnose the drop-off first and choose **Repair in 3D**. The bench uses a training chassis for both devices. Choose **Apply to drop-off**, then **Verify repair**. Closing before applying leaves the ticket at the repair step. You can also use the original parts board. Text controls cover the same steps if the 3D view cannot load.

### Hardware drop-offs

At the IT desk, open **Mail → Repair drop-offs**. You can work on the same device at the **Computer workshop**. Six staff members bring in equipment, starting with Mo’s café till. Run both tests, compare the results and choose a diagnosis for **30 XP**. Tap a part or drag it onto the board, then verify your repair for **50 XP**. Both rewards are paid once per device. Return the device from the bench or take it back to its owner in person.

![Choosing a replacement adapter for the café till](assets/images/repair-dropoff.jpg)

### Staff awareness drill

At **600 promotion points**, open **Security → Awareness drill** on the IT computer. Send a simulated phishing exercise to four departments together or in groups. Review the eight fictional employees’ responses, assign a lesson to each person who missed the warning signs and check completion after one simulated day. Run the follow-up for **100 XP** once. All messages and training records stay in the game.

![Assigning follow-up training to four campus departments](assets/images/awareness-drill.jpg)

## Understanding Network Engineering

On your first visit, choose **Learn packet tracing** for a guided lesson or **Open simulator** to get started. The button tour highlights one control at a time. Choose **Skip tour** to dismiss it. PacketVerse remembers this in your browser. Use **Examples → Show button tour** to replay it. Expand one group at a time to browse networks and lessons.

![Understanding Network Engineering opening screen](assets/images/intro.png)

The 14-second preview animates a single exchange from the simulation engine. Pause or scrub to see the path. **Learn packet tracing** opens five brief lessons with practice questions and a fiber failure experiment. **Skip intro**, **Open simulator**, or Escape enters the editor immediately. Check **Open the simulator directly next time** to remember your choice in this browser. Use **Learn networking** in the library to return. The preview starts paused if your device requests reduced motion.

## Explore the network in three views

The viewing mode selector above the workspace keeps the same project and timeline as you switch.

- [Simulation](https://aaronwalker13.github.io/PacketVerse/#studio) opens the 3D cutaway. Choose **Examples → Office network** to see the furnished design studio, IT department and server room. Select **Trace packet 1** to follow the route through the building.
- [Blueprint](https://aaronwalker13.github.io/PacketVerse/#blueprint) opens the editable diagram. Place and move devices, connect them and watch the packets cross the links. Campus floors are separated on the diagram. On smaller screens the diagram rotates to fit. Blueprint works without WebGL.
- [Immersive](https://aaronwalker13.github.io/PacketVerse/#walk) opens on the second-floor landing. Drag to look around or turn with the keyboard arrow keys. Walk with **W A S D** or the on-screen arrows. The location menu offers shortcuts to all four landings, rooms and equipment. **Exit** or **Escape** returns to Simulation.

### Walk from the studio to the data center

From the starting view, hold **W** to descend the stairs. At the green **IT / EXIT** sign, step left with **A** until you face the street. Walk forward with **W** through the automatic glass door, across the striped crossing and through the blue entrance. Turn left to see the server racks. To return, follow the crossing back to IT and look for the amber **STAIRS** sign.

![Illuminated stairs from the second-floor studio to the IT department](assets/images/stairs.jpg)

![The upstairs workstation shows current simulation totals on its monitor](assets/images/walkthrough.jpg)

Open **Graphics settings** with the sliders icon at the right edge of the workspace. Low reduces rendering resolution. Medium adds furnished interiors, surface textures and workbench lighting. High adds shadows, detailed rack ports, reflective glass, cloudy skies and leafy trees. Ultra increases foliage density, shadow detail and display resolution. In Immersive, try Computer workshop, Room 204 and Fiber distribution from the travel menu. Close-up props only render near the rooms they belong to. Try a lower setting if motion is choppy. Daylight, Twilight, device names and packet glow are adjustable. The browser remembers the settings locally when storage is available. They are separate from project files.

![Office network diagram with device addresses](assets/images/wiring.png)

## Build your own network

Open [Sandbox](https://aaronwalker13.github.io/PacketVerse/#sandbox) from the introduction or **Examples → Sandbox**. Place a computer and a server, choose **Network cable**, then select the two devices. Open **Traffic** to choose endpoints and press **Run**. On a phone, use the library button at the left of the toolbar to add devices. **Use a starter network** adds a connected computer, gateway and web server in one undoable step. **Save** downloads your project as JSON.

## Security lab

Open the [Security lab](https://aaronwalker13.github.io/PacketVerse/#security) from the introduction, the device library or **Examples**. Compare **Normal**, **Incident** and **Defense**. Pause or scrub to inspect an event. The counters below the animation show the current instant. **Full replay** summarizes the entire trace. Returning to Studio leaves your project intact and paused.

- **DDoS overload** shows how two groups compete with a visitor for three waiting slots. In this fixed exercise, 1 of 8 visitor packets arrives under load. An idealized upstream filter removes 54 of the 60 group packets before they enter the model. All 8 visitor packets then arrive.
- **Man-in-the-middle** compares the expected identity with the one presented by an unexpected relay. Ignoring the mismatch lets three data packets pass through it. Requiring a match stops the session before any application data leaves the visitor.

The lesson picker groups 15 topics. Use the arrows to move between them. The 13 additional scenarios below are scripted visual explanations. A numbered marker can summarize a group of events. Red marks the observation under investigation, including events the defense rejects. Dotted paths show wireless communication or passive visibility. Times and results are illustrative.

![Two Wi-Fi access points and a laptop in the Evil twin lesson](assets/images/wireless.png)

| Area | Open a lesson | What to compare |
| --- | --- | --- |
| Availability | [SYN flood](https://aaronwalker13.github.io/PacketVerse/#security/syn), [Smurf attack](https://aaronwalker13.github.io/PacketVerse/#security/smurf), [Ping of Death](https://aaronwalker13.github.io/PacketVerse/#security/ping) | Pending connections, unexpected replies and a legacy host failure |
| Routing and identity | [IP spoofing](https://aaronwalker13.github.io/PacketVerse/#security/ip), [BGP hijacking](https://aaronwalker13.github.io/PacketVerse/#security/bgp), [ARP spoofing](https://aaronwalker13.github.io/PacketVerse/#security/arp), [DNS spoofing](https://aaronwalker13.github.io/PacketVerse/#security/dns) | The arrival link, route origin, local address record and name lookup |
| Access and privacy | [VLAN hopping](https://aaronwalker13.github.io/PacketVerse/#security/vlan), [packet sniffing](https://aaronwalker13.github.io/PacketVerse/#security/sniff), [port scanning](https://aaronwalker13.github.io/PacketVerse/#security/scan), [session hijacking](https://aaronwalker13.github.io/PacketVerse/#security/session) | Guest isolation, message privacy, service logs and account access |
| Wireless | [Evil twin](https://aaronwalker13.github.io/PacketVerse/#security/twin), [Wi-Fi deauthentication](https://aaronwalker13.github.io/PacketVerse/#security/deauth) | Enterprise Wi-Fi identity and disconnect notices |

All replays use fictional identities and local events. They send no network traffic, capture no data and perform no real authentication, scans or attacks.

### Background reading

- The routing and identity exercises draw on [source validation](https://www.rfc-editor.org/info/rfc2827/), [BGP origin validation](https://www.rfc-editor.org/info/rfc6811/), [ARP inspection](https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9400/software/release/26-x/configuration_guide/sec/b_26x_sec_9400_cg/configuring_dynamic_arp_inspection.pdf) and [DNSSEC](https://www.icann.org/resources/pages/dnssec-what-is-it-why-important-2019-03-05-en).
- For service availability, see [TCP connection pressure](https://www.rfc-editor.org/info/rfc4987/), [directed broadcasts](https://www.rfc-editor.org/info/rfc2644/) and [Cloudflare’s DDoS glossary](https://developers.cloudflare.com/ddos-protection/frequently-asked-questions/).
- For access and privacy, see [switch access controls](https://www.cisco.com/c/en/us/td/docs/solutions/Verticals/Oil_and_Gas/Pipeline/SecurityReference/Security-IRD.pdf#page=107), [TLS](https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html), [service discovery](https://attack.mitre.org/techniques/T1046/) and [session management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html).
- The wireless cases illustrate [enterprise authentication](https://learn.microsoft.com/en-us/windows-server/networking/technologies/extensible-authentication-protocol/network-access) and [protected management frames](https://www.cisco.com/c/en/us/td/docs/wireless/controller/ewc/17-14/config-guide/ewc_cg_17_14/802_11w.html).

## Security Operations Center

Open the [Operations center](https://aaronwalker13.github.io/PacketVerse/#soc) from the introduction, **Examples**, or the device library. You can also jump from any Security lab lesson to its matching investigation.

Filter the 16 cases by topic, or open [BGP hijacking](https://aaronwalker13.github.io/PacketVerse/#soc/bgp) directly. Select a timestamp under the chart to pause the 3D replay at that event. Choose a response, compare the **Incident** and **Response** replays, and close the case. Closed cases are saved locally. You can retry them for practice. An analyst can take you to the next open case.

![Reviewing the restored campus fiber and comparing packet deliveries](assets/images/operations.png)

To investigate your own simulation, start **Live** on the campus network and cut the cable from the IT router to the core switch. Select the alert count on the grid. Studio pauses while you review the events. Return to the paused run to restore the cable. After ending Live, select an alert and choose **Inspect in Studio** to open the inspector at the selected time.

Studio groups queue overflows, cable failures and missing routes observed through the current playhead. Rewinding updates that list. These observations can have several causes. The training cases use separate offline simulations and leave the current project untouched.

## From the second floor to the data center

The editor starts with **Four-floor campus** at 11 ms. **Trace packet 1** follows the upstairs PC to the floor switch, down the wiring closet to IT, across the underground fiber and through the core switch to the web server. The first delivery takes 18 simulated milliseconds. **Run** restarts all traffic. The lower play button resumes the timeline. Use the device inspector to set the floor for devices in the office building. The data center occupies the right side of the scene.

![Four campus floors, data center, academy and operations network](assets/images/four-floor-campus.jpg)

For the original floor plan, choose **Examples → Office network**.

![Network Studio showing a redundant office network](assets/images/office-view.jpg)

## Follow a packet across the office

Select **Trace packet 1** at the bottom of the Office scene. The room signs light up as the packet moves through the design studio, the IT department and the web server room. The inspector lists each hop. Select a step to pause there, or use the timeline. **Show all packets** restores the full network view. On small screens open the inspector from the right end of the toolbar.

![Packet crossing the IT department on its way to the web server](assets/images/journey.png)

The first packet in the standard Office reaches the web server at 16 ms. The trace uses the first exchange in your current simulation and hides other markers while they still compete for queue space. Try setting the Access switch to Router 01 cable to fail at 0 ms and trace again. The alternate route goes through Router 02. Room geometry and wall channels affect the cable drawing, while timing follows the configured links.

## Explore the router and dashboard

- Use the environment selector to move the same topology between **Grid**, **Office**, **Campus** and **Server room**. **Tour** orbits the network. In 3D, double-click a router or select **Explore interior**, then select **Ports**, **Processor** or **Buffers** to see current activity. Fans and status lights animate with simulated time.
- Choose **Examples → Office at peak load** and press **Run**. A burst, TCP exchanges and ICMP pings compete for the same queues. In **Traffic**, select a stream or choose **Add** to configure up to six simultaneous streams. All start at zero. Ties use stream order. The device inspector's endpoint shortcuts apply to stream 1.
- Open **Dashboard** during live simulation or replay. Compare outcomes by stream, check the highest queue depth on each link and select a connection to inspect it. Utilization is transmitter busy time divided by elapsed time, excluding propagation. An interrupted transmission counts only until the cut.
- Select a connection and change **Link type**. Blue jackets represent copper Ethernet, orange jackets represent fiber, and dotted violet arcs represent Wi-Fi. Active links light up mint. Set capacity and propagation delay separately. Wi-Fi uses the same queue model as other links and does not model radio interference or signal strength. Port numbers follow connection order.

![Router interior showing shared buffers](assets/images/interior.png)

![Per-stream results and cable utilization at 19 ms](assets/images/dashboard.png)

## Try a live outage

1. In **Traffic**, choose **ICMP · echo** and set the gap to 3 ms. Each gold request that reaches its destination triggers a blue reply. Select **Live** to start a new simulation.
2. In **Live cables**, cut **Access switch ↔ Router 01**. The simulator discards packets queued on or crossing that link. New requests can take Router 02. Click **Restore** to bring the link back. The simulation can be paused while you work.
3. Select **End live** or wait for the last outcome. Scrub the captured timeline, or open **Event log** and select a packet event. Use the lower play button to replay the captured run. **Run** starts a fresh baseline using only the project's configured failures.

Live controls affect this run only. The engine advances as the clock moves. You can interrupt cables during a live run, but changing the topology or addressing requires ending it. **Save** stores the network configuration, including scheduled failures. It does not save the current live trace. On phones, use the left and right toolbar buttons for live cables and the inspector.

## Inspect an exchange

Choose a device and edit its unique IPv4 address. Older v1 projects receive addresses automatically. Projects from v1 and v2 open in Grid with one traffic stream. Saving writes v3 JSON. Select the protocol and endpoints in **Traffic**. Click a numbered packet to follow it and inspect its message, addresses, route and elapsed time. A number identifies the entire exchange, including reply messages. The timeline resolves all events at the same timestamp together.

| Traffic mode | Simulation | Successful outcome |
| --- | --- | --- |
| Burst | Original fixed-size packet | One-way delivery |
| UDP | One-way datagram with a service port | Datagram arrives |
| ICMP | Echo request and reply | Reply arrives at source |
| TCP | SYN, SYN-ACK, ACK, one data message and data ACK | Final ACK arrives at source |

![TCP reply moving through the network and its message inspector](assets/images/track.png)

For ICMP and TCP the statistics count completed and failed exchanges. Duration includes every message, and throughput counts completions per simulated second. The other modes count individual packets.

## Build your first network

1. Choose **New**. Drag a **Computer**, a **Server**, and a **Router** from the device library to three different spots. On touch screens, select each type and tap the grid. The first two devices become source and destination.
2. Choose **Network cable**, then select the computer and router. Repeat for the router and server. Either end can go first. To move a device, drag its model with the pointer tool.
3. Open **Traffic** to change the endpoints, packet count, and time between injections. Press **Run**. Select a numbered packet to follow its flight. Reset the camera to return to the overview.
4. Add another router and connect it to the same endpoints. Select a cable directly or from a device's connection list. Set **Fail at** to 5 ms, run again, then click an event in **Event log** to inspect what changed. The simulator chooses routes at injection. Packets already assigned to a failed route can be lost.
5. Edit the project name in the header. **Save** downloads a JSON project and **Open** restores it. Camera and playback position are temporary. Use **Examples** to load the office, server room, or routing lab.

Drag empty space to orbit, scroll to zoom, and switch between 3D and overhead views from the toolbar. On narrow screens the outer toolbar buttons open the library and inspector. Shortcuts include V for select, C for cable, Escape to cancel, Delete to remove the selection, Ctrl+Z/Y for undo/redo and Ctrl+S for save.

## How Studio works

- [engine.js](js/engine.js) uses the same discrete-event JavaScript engine for live and precomputed runs. It uses Dijkstra, one shared FIFO per bidirectional link, up to six simultaneous source and destination pairs and integer millisecond service times. Each message chooses its own path. Editing pauses playback and recalculates from time zero.
- Computers and servers are endpoints. Switches and routers both forward packets using the same model. The editor supports up to 40 devices, 100 links and 100 exchanges per stream. IPv4 addresses and service ports identify simulated messages. Routing uses the graph, without subnet rules, port filtering, retransmissions, TCP congestion control or real network traffic. A dropped message ends that exchange.
- [scene.js](js/scene.js) uses the included Three.js library for hardware, cables and packets. [graphics.js](js/graphics.js) provides lighting, materials and the walkthrough camera. [blueprint.js](js/blueprint.js) draws the 2D editor. [studio.js](js/studio.js) controls editing, project files and playback.
- Run `node tests/engine.test.cjs` with Node.js to compare every routing lab event against the native fixtures, including both failure scenarios. The C++ program and exported data remain independent of Studio projects.

The original [four-router replay](replay.html) is available from **Classic replay** in the library.

## Project layout

Keep the extracted folders together. Open `index.html` for Studio or `replay.html` for the classic simulation. Both pages load local files directly.

| Folder | Contents |
| --- | --- |
| `assets/images/` | Documentation screenshots |
| `assets/models/`, `assets/textures/` | Reserved for future 3D assets |
| `css/`, `js/` | Stylesheets, browser code and the classic replay data |
| `vendor/` | Three.js and its license |
| `src/`, `tests/` | C++ source and Node.js tests |
| `build/` | Local compiler output |
| `scripts/` | Offline packaging script |

Run `node tests/paths.test.cjs` to check local links, `node tests/engine.test.cjs` to check the simulations, `node tests/walk.test.cjs` to test the campus round trip, `node tests/conversations.test.cjs` to check character profiles and interactions and `node tests/service.test.cjs` to check help desk repairs. The district, navigation and life tests cover building entrances, round trips, credits and saved progress. Run `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\package.ps1` from the project root to rebuild `PacketVerse.zip`.

## Classic replay

A C++17 routing simulator with an offline browser replay. It answers a routing question. **When is a 10 ms path faster than a 5 ms path?**

Packet 1 takes the shorter path through C. Just 2 simulated milliseconds later, packet 3 takes D instead. A–C still has 2 ms of transmission time left and another packet waiting for 4 ms of service. That puts the estimated cost through C at **5 + 2 + 4 = 11 ms**, compared with **10 ms** through D. Packet 2 keeps its place in line.

```mermaid
flowchart LR
    A((A)) -->|4 ms · 250 pkt/s| D((D))
    D -->|6 ms · 500 pkt/s| B((B))
    A -->|2 ms · 250 pkt/s| C((C))
    C -->|3 ms · 500 pkt/s| B
```

## Watch the simulation

Download the repository using **Code → Download ZIP**, extract it, and open [replay.html](replay.html) in a browser. Keep the extracted `js/` and `vendor/` directories alongside the page. The replay needs no compiler, web server, or internet connection.

![3D replay at 4.99 ms](assets/images/lab.png)

**3D** opens by default when WebGL is available. Drag to orbit, scroll or use the zoom buttons, and click a gold packet number to follow it while it travels. Click the number again to stop following or use **Reset view** to restore the original camera. With the canvas focused, use the arrow keys to orbit, + and − to zoom, and Escape to reset. Small white pulses indicate active routes. Only numbered gold blocks represent packets.

The 3D renderer uses a local copy of Three.js 0.160.1 under its [MIT license](vendor/three.LICENSE.txt). Browsers without WebGL open in Isometric view.

The **Isometric** view uses shaded SVG routers. Numbered gold packets travel between routers, and gold slots beside each Q count show waiting packets. Switch to **Flat** at any time to see the same instant in the original diagram.

Select **A–C fails at 5 ms**, pause, and drag the timeline from **4.99 ms to 5.00 ms**. Packets 1 and 2 disappear from A–C, packet 4 leaves its queue, and packet 3 continues on A–D. Expand the timestamped log to see why each packet was dropped.

## How it works

- **Routing:** [router.cpp](src/router.cpp) runs Dijkstra at injection using base delay plus remaining transmitter time and FIFO wait. It skips full first hops when another route can accept the packet. Once assigned, a packet keeps its path.
- **Link model:** Each link has two waiting slots. Transmission takes 1,000 / capacity milliseconds, followed by propagation at the base delay. A transmitter can start another packet while the previous one propagates. The routing estimate excludes the new packet’s own transmission time; measured delivery includes it.
- **Clock:** Each run injects 12 packets, one per millisecond. Within a tick, failures precede FIFO service, arrivals, and new injections. A failed link drops its waiting and in-flight packets. Packets already beyond that link continue.
- **Replay:** C++ exports events. JavaScript reconstructs the network up to the selected timestamp and interpolates packet positions between events. Seeking backward does not rerun routing or change the outcome.

## Reproduce the results

| Scenario | Delivered | Dropped | Mean delivery | Throughput |
| --- | ---: | ---: | ---: | ---: |
| Burst, all links up | 10 | 2 | 17.9 ms | 294.1 pkt/s |
| A–C fails at 5 ms | 5 | 7 | 20.6 ms | 147.1 pkt/s |
| A–C fails at 5 ms, A–D at 9 ms | 0 | 12 | — | 0 pkt/s |

Mean delivery includes only successful packets. Throughput divides deliveries by simulated seconds from time zero through the last outcome. In the final run, new packets receive **No route** once both outbound links fail.

### Windows PowerShell

With g++, clang++ or Zig on PATH, run from the project directory:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\build.ps1 -Export
.\build\router.exe --test
Start-Process .\replay.html
```

If you already have a local build, run `.\build.ps1 -ExportOnly` to refresh `js/routes.js`. The executable writes to its working directory, so the script runs the export from `js/`.

### Linux or macOS

```sh
mkdir -p build
c++ -std=c++17 -Wall -Wextra src/router.cpp -o build/router
./build/router --test
(cd js && ../build/router --export)
```

Open or refresh the local HTML file after exporting. Run the executable without arguments for a terminal-only trace. The five deterministic tests cover quiet routing, congestion and FIFO order, overflow, timed failure, and loss of both routes.

## Scope

The classic replay uses a four-router teaching model. It uses fixed-size packets, whole-millisecond service times, and a single A-to-B traffic flow. It opens no sockets and sends no network traffic.

