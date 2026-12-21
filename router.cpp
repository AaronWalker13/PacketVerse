#include <algorithm>
#include <array>
#include <deque>
#include <fstream>
#include <iostream>
#include <limits>
#include <stdexcept>
#include <string>
#include <vector>

struct Packet {
    int id, born;
    std::string path; // Fixed at injection.
    int hop = 0;
};

struct Flight {
    Packet packet;
    int arrival;
};

struct Link {
    std::string name;
    int base, capacity;
    size_t limit;
    bool up = true;
    int freeAt = 0;
    std::deque<Packet> fifo;
    std::deque<Flight> flights;

    Link(std::string key, int delay, int rate, size_t slots)
        : name(key), base(delay), capacity(rate), limit(slots) {
        if (rate <= 0 || 1000 % rate) throw std::invalid_argument("Use whole-ms service times");
    }
    int service() const { return 1000 / capacity; }
    int cost(int now) const {
        return base + std::max(0, freeAt - now) + int(fifo.size()) * service();
    }
};

using Links = std::array<Link,4>;
const Links topology = {Link{"AC",2,250,2}, Link{"CB",3,500,2},
                        Link{"AD",4,250,2}, Link{"DB",6,500,2}};
struct Route {
    std::string path;
    int ms;
};

// Dijkstra on four routers with undirected, positive-delay links.
Route shortest(const Links& links, int now, bool allowFull=false) {
    constexpr int infinity = std::numeric_limits<int>::max();
    int distance[4] = {0, infinity, infinity, infinity};
    int previous[4] = {-1, -1, -1, -1};
    bool settled[4] = {};
    for (;;) {
        int u = -1;
        for (int i = 0; i < 4; ++i)
            if (!settled[i] && distance[i] < infinity &&
                (u == -1 || distance[i] < distance[u])) u = i;
        if (u == -1) return {"", -1};
        if (u == 'B' - 'A') break;
        settled[u] = true;
        for (const auto& link : links) {
            if (!link.up) continue;
            int a = link.name[0] - 'A', b = link.name[1] - 'A';
            if (a != u && b != u) continue;
            if (u == 0 && !allowFull && link.freeAt > now && link.fifo.size() == link.limit) continue;
            int v = a == u ? b : a;
            if (distance[u] + link.cost(now) < distance[v]) {
                distance[v] = distance[u] + link.cost(now);
                previous[v] = u;
            }
        }
    }
    std::string path;
    for (int i = 'B' - 'A'; i != -1; i = previous[i])
        path += char('A' + i);
    std::reverse(path.begin(), path.end());
    return {path, distance[1]};
}


struct Event {
    int time, id;
    std::string type, detail;
    int value; // route cost, FIFO depth, arrival timestamp, or delivery latency
};

struct Simulation {
    Links links = topology;
    std::vector<Event> events;
    int now = 0, delivered = 0, dropped = 0, latency = 0;

    void log(int id, std::string type, std::string detail, int value = 0) {
        events.push_back({now,id,type,detail,value});
    }
    void drop(int id, std::string reason) {
        ++dropped;
        log(id,"drop",reason);
    }
    void fail(Link& link) {
        link.up = false;
        log(0,"fail",link.name);
        for (auto& p : link.fifo) drop(p.id,link.name+" failed while queued");
        for (auto& f : link.flights)
            drop(f.packet.id,link.name+" failed in transit");
        link.fifo.clear();
        link.flights.clear();
    }
    void start(Link& link, Packet p) {
        link.freeAt = now + link.service();
        int arrival = link.freeAt + link.base;
        link.flights.push_back({p,arrival});
        log(p.id,"start",link.name,arrival);
    }
    void forward(Packet p) {
        if (p.path[p.hop] == 'B') {
            ++delivered;
            latency += now - p.born;
            log(p.id,"deliver",p.path,now-p.born);
            return;
        }
        for (auto& link : links) {
            if (link.name != p.path.substr(p.hop,2)) continue;
            if (!link.up) drop(p.id,link.name+" down");
            else if (link.freeAt <= now) start(link,p);
            else if (link.fifo.size() == link.limit) drop(p.id,link.name+" queue full");
            else {
                link.fifo.push_back(p);
                log(p.id,"queue",link.name,int(link.fifo.size()));
            }
            return;
        }
        throw std::logic_error("Unknown hop");
    }
    void inject(int id) {
        auto route = shortest(links,now);
        // If every reachable first hop is full, identify the overflowing FIFO.
        if (route.path.empty()) route = shortest(links,now,true);
        if (route.path.empty()) return drop(id,"No route");
        log(id,"route",route.path,route.ms);
        forward({id,now,route.path});
    }

    // One tick = 1 ms. Failure wins ties, then FIFO service, arrivals, injections.
    void tick() {
        for (auto& link : links) {
            if (link.up && link.freeAt <= now && !link.fifo.empty()) {
                auto p = link.fifo.front();
                link.fifo.pop_front();
                log(p.id,"dequeue",link.name,int(link.fifo.size()));
                start(link,p);
            }
        }
        for (auto& link : links) {
            while (!link.flights.empty() && link.flights.front().arrival <= now) {
                auto p = link.flights.front().packet;
                link.flights.pop_front();
                ++p.hop;
                forward(p);
            }
        }
    }
    void run(int count, int failAC=-1, int failAD=-1, int spacing=1) {
        int sent = 0;
        for (now=0; delivered+dropped<count; ++now) {
            if (now == failAC) fail(links[0]);
            if (now == failAD) fail(links[2]);
            tick();
            while (sent<count && now == sent*spacing) inject(++sent);
        }
        --now; // Last outcome, not the next unused tick.
    }
    double average() const { return delivered ? double(latency)/delivered : 0; }
    double throughput() const { return now ? 1000.0*delivered/now : 0; }
};

bool has(const Simulation& s, int id, std::string type, std::string detail, int time) {
    for (const auto& e : s.events)
        if (e.id==id && e.type==type && e.detail==detail && e.time==time) return true;
    return false;
}
void check(bool ok, const char* name) {
    if (!ok) throw std::runtime_error(name);
    std::cout << "PASS " << name << '\n';
}
void tests() {
    Simulation quiet, burst, overflow, failure, offline;
    quiet.run(1);
    check(has(quiet,1,"route","ACB",0) && quiet.average()==11 &&
          quiet.events.front().value==5, "quiet routing");
    burst.run(6);
    check(has(burst,3,"route","ADB",2) && has(burst,2,"start","AC",4) &&
          has(burst,1,"deliver","ACB",11) && burst.delivered==6, "congestion and FIFO");
    overflow.run(7,-1,-1,0);
    check(overflow.dropped==1 && has(overflow,7,"drop","AC queue full",0) &&
          has(overflow,6,"start","AD",8) && overflow.delivered==6, "queue overflow");
    failure.run(8,5);
    check(has(failure,1,"drop","AC failed in transit",5) &&
          has(failure,4,"drop","AC failed while queued",5) &&
          has(failure,6,"route","ADB",5) && has(failure,3,"deliver","ADB",18) &&
          failure.delivered+failure.dropped==8, "timed failure");
    offline.run(1,0,0);
    check(has(offline,1,"drop","No route",0) && offline.delivered==0 &&
          offline.throughput()==0, "no route");
}

void report(const Simulation& s, std::ofstream& js) {
    if (js.is_open()) js << "[\n";
    for (const auto& e : s.events) {
        std::cout << e.time << " ms | ";
        if (e.id) std::cout << "Packet " << e.id << ' ';
        std::cout << e.type << ' ' << e.detail;
        if (e.type=="route" || e.type=="deliver") std::cout << " " << e.value << " ms";
        if (e.type=="queue" || e.type=="dequeue") std::cout << " depth=" << e.value;
        std::cout << '\n';
        if (js.is_open())
            js << "{t:" << e.time << ",id:" << e.id << ",type:'" << e.type
               << "',detail:'" << e.detail << "',value:" << e.value << "},\n";
    }
    if (js.is_open()) js << "],\n";
    std::cout << "delivered=" << s.delivered << " dropped=" << s.dropped
              << " average=" << s.average() << " ms throughput=" << s.throughput() << " pkt/s\n";
}

int main(int argc, char** argv) try {
    const std::string mode = argc>1 ? argv[1] : "";
    if (mode=="--test") { tests(); return 0; }
    std::ofstream js;
    if (mode=="--export") {
        js.exceptions(std::ios::failbit | std::ios::badbit);
        js.open("routes.js");
        js << "// Generated by router.exe --export\nconst simulation = {links:{\n";
        for (auto& l : topology)
            js << l.name << ":{ms:" << l.base << ",rate:" << l.capacity << ",limit:" << l.limit << "},\n";
        js << "}, runs:[\n";
    }
    for (int i=0; i<3; ++i) {
        std::cout << "\nScenario " << i+1 << '\n';
        Simulation s;
        s.run(12,i ? 5 : -1,i==2 ? 9 : -1);
        report(s,js);
    }
    if (js.is_open()) { js << "]};\n"; js.close(); }
} catch (const std::exception& error) {
    std::cerr << error.what() << '\n';
    return 1;
}

