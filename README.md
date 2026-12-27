# [![PacketVerse — Play the 3D campus simulator](assets/images/packetverse-banner.png)](https://aaronwalker13.github.io/PacketVerse/)

**PacketVerse is a browser game for learning networking and cybersecurity.** Join the campus IT team, build a network from scratch, or follow a single packet from the Design studio to the data center across the street.

[**Play PacketVerse**](https://aaronwalker13.github.io/PacketVerse/) · [IT shift](https://aaronwalker13.github.io/PacketVerse/#career) · [Sandbox](https://aaronwalker13.github.io/PacketVerse/#sandbox) · [Guide](GUIDE.md)

## Four floors of the main building

Open the [campus simulation](https://aaronwalker13.github.io/PacketVerse/#studio) and select **Trace packet 1**. Watch the packet leave Design on 2F, pass through IT on 1F and cross the street over fiber. Use **All floors** to focus on Marketing or Student Services while the rest of the network keeps running.

[![The four-floor campus in Simulation with numbered packets traveling between buildings](assets/images/four-floor-campus.jpg)](https://aaronwalker13.github.io/PacketVerse/#studio)

Switch to [Immersive](https://aaronwalker13.github.io/PacketVerse/#walk) to explore the same buildings on foot. Press **M** for the map, **E** to use a workstation or the elevator, and **T** to talk to someone nearby.

| Student Services · 4F | Byte Café |
| --- | --- |
| ![The registration counter and check-in PC on the fourth floor](assets/images/check-in.jpg) | ![Mo behind the counter and Jasper working at Byte Café](assets/images/byte-cafe.jpg) |
| Help Eli restore access to the registration app. | Meet Mo, grab a coffee and earn a daily XP bonus. |

## Your first IT shift

[Start at the IT desk](https://aaronwalker13.github.io/PacketVerse/#career) with a guided cable repair. Continue with a printer mix-up, a new desk, a failed video call and Garrett’s HR request, or open Mail to choose from **20 network tickets**. Network jobs open at 400 promotion points. Walk to a coworker’s desk or jump there from Mail. Test your fix before you close the ticket.

### Repair a PC in 3D

In [Immersive](https://aaronwalker13.github.io/PacketVerse/#walk), travel to **Computer workshop**, press **E** and choose **3D PC repair**. Diagnose missing memory, a missing boot drive or a stalled fan. Rotate the case, remove screws, work on the components and repeat the failed test after reassembly.

[![A PC with the side panel removed and slot B highlighted for a memory repair](assets/images/pc-repair.jpg)](GUIDE.md#3d-pc-repair)

Try it in practice or use **Repair in 3D** on Ben’s and Robin’s drop-offs. The original parts board remains available.

### Hardware drop-offs

The checkout screen at Byte Café went dark. Mo is writing orders on coffee sleeves. Open **Mail → Repair drop-offs**, run two tests and work out which part failed. You can bring the repaired till back to Mo in person.

![Mo Silva explains what happened to the café till and offers to open the repair queue](assets/images/mo-repair.jpg)

Each of the [six hardware jobs](GUIDE.md#hardware-drop-offs) pays **30 XP** for a correct diagnosis and **50 XP** for a verified repair. XP counts toward promotions.

### Staff awareness drill

At **600 promotion points**, open **Security → Awareness drill**. Run a simulated exercise for four departments, assign extra training where it’s needed and compare the follow-up results. All eight employees are fictional. No email leaves the game.

## Learn at your own pace

| Try this | What you’ll do |
| --- | --- |
| [Network Sandbox](https://aaronwalker13.github.io/PacketVerse/#sandbox) | Connect devices, send traffic and see what happens when a link fails. Save your network as a JSON file. |
| [Security Academy](https://aaronwalker13.github.io/PacketVerse/#academy) | Work through 15 courses and earn printable in-game certificates. |
| [Security Lab](https://aaronwalker13.github.io/PacketVerse/#security) | Compare normal traffic, an incident and a defense at the same moment in a replay. |
| [Operations Center](https://aaronwalker13.github.io/PacketVerse/#soc) | Investigate 16 simulated cases and check whether your response restored service. |

## Play offline

[Download the project ZIP](https://github.com/AaronWalker13/PacketVerse/archive/refs/heads/main.zip), extract it and open [index.html](index.html). The game runs without a server or an installation. Career progress stays in the browser where you play. Use [Blueprint](https://aaronwalker13.github.io/PacketVerse/#blueprint) for a 2D editor on devices without WebGL.

## For developers

The browser simulator uses JavaScript and Three.js. The original C++17 simulator and [classic replay](replay.html) are included. See the [project layout and tests](GUIDE.md#project-layout), [simulation model](GUIDE.md#how-studio-works) and [native build instructions](GUIDE.md#reproduce-the-results).
