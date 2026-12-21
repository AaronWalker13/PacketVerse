# Router Packet Transfer

A C++17 routing simulator with an offline browser replay. It answers a simple question: **when is a 10 ms path faster than a 5 ms path?**

Packet 1 takes the shorter path through C. Just 2 simulated milliseconds later, packet 3 takes D instead. A–C still has 2 ms of transmission time left and another packet waiting for 4 ms of service. That puts the estimated cost through C at **5 + 2 + 4 = 11 ms**, compared with **10 ms** through D. Packet 2 keeps its place in line.

```mermaid
flowchart LR
    A((A)) -->|4 ms · 250 pkt/s| D((D))
    D -->|6 ms · 500 pkt/s| B((B))
    A -->|2 ms · 250 pkt/s| C((C))
    C -->|3 ms · 500 pkt/s| B
```

## Watch the simulation

Download the repository using **Code → Download ZIP**, extract it, and open [index.html](index.html) in a browser. Keep [routes.js](routes.js) beside it. The replay needs no compiler, web server, or internet connection.

Select **A–C fails at 5 ms**, pause, and drag the timeline from **4.99 ms to 5.00 ms**. Packets 1 and 2 disappear from A–C, packet 4 leaves its queue, and packet 3 continues on A–D. Expand the timestamped log to see why each packet was dropped.

## How it works

- **Routing:** [router.cpp](router.cpp) runs Dijkstra at injection using base delay plus remaining transmitter time and FIFO wait. It skips full first hops when another route can accept the packet. Once assigned, a packet keeps its path.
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
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\build.ps1
.\router.exe --test
.\router.exe --export
Start-Process .\index.html
```

### Linux or macOS

```sh
c++ -std=c++17 -Wall -Wextra router.cpp -o router
./router --test
./router --export
```

Open or refresh the local HTML file after exporting. Run the executable without arguments for a terminal-only trace. The five deterministic tests cover quiet routing, congestion and FIFO order, overflow, timed failure, and loss of both routes.

## Scope

This is a four-router teaching model, not a live routing daemon. It uses fixed-size packets, whole-millisecond service times, and a single A-to-B traffic flow. It opens no sockets and sends no network traffic.
