#include <iostream>
#include <vector>
using namespace std;

const int INF = 1'000'000'000;   // no road
struct Trip { int length; vector<int> towns; };

// way[a][b] is the length from town a to town b, or INF. The trip starts at town 0.
Trip shortestTrip(const vector<vector<int>>& way) {
    int n = (int)way.size();
    if (n == 1) return {0, {0, 0}};
    int sets = 1 << (n - 1);     // bit e - 1 of a set says whether town e is in it
    // best[set][last]: visit all towns of the set after town 0 and end at last.
    vector<vector<int>> best(sets, vector<int>(n, INF)), before(sets, vector<int>(n, 0));
    for (int e = 1; e < n; e++) best[1 << (e - 1)][e] = way[0][e];

    // A set without one of its towns is a smaller number, so it is ready before it is needed.
    for (int set = 1; set < sets; set++) {
        for (int last = 1; last < n; last++) {
            if (!(set & (1 << (last - 1)))) continue;
            int rest = set ^ (1 << (last - 1));
            for (int c = 1; c < n; c++) {
                if (!(rest & (1 << (c - 1))) || best[rest][c] == INF || way[c][last] == INF) continue;
                int length = best[rest][c] + way[c][last];
                if (length < best[set][last]) {
                    best[set][last] = length;
                    before[set][last] = c;
                }
            }
        }
    }

    int set = sets - 1, length = INF, last = 0;
    for (int e = 1; e < n; e++) {
        if (best[set][e] == INF || way[e][0] == INF) continue;
        if (best[set][e] + way[e][0] < length) {
            length = best[set][e] + way[e][0];
            last = e;
        }
    }
    if (length == INF) return {INF, {}};

    // Walk back from the last town.
    vector<int> trip = {0};
    while (set) {
        trip.insert(trip.begin(), last);
        int previous = before[set][last];
        set ^= 1 << (last - 1);
        last = previous;
    }
    trip.insert(trip.begin(), 0);
    return {length, trip};
}

int main() {
    Trip trip = shortestTrip({{0, 10, 15, 20}, {10, 0, 35, 25}, {15, 35, 0, 30}, {20, 25, 30, 0}});
    cout << trip.length << ':';
    for (int town : trip.towns) cout << ' ' << town;   // 80: 0 2 3 1 0
}
