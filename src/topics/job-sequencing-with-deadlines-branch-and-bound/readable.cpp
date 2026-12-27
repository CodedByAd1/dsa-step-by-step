#include <algorithm>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

struct Job { int deadline, profit; };
struct Node {
    int lost, level;                    // profit lost for certain, and the number of decisions made
    vector<int> taken;
    bool operator<(const Node& other) const { return lost != other.lost ? lost > other.lost : level < other.level; }
};

// In order of their deadlines, the k-th job is done in hour k.
bool possible(const vector<Job>& jobs, vector<int> taken) {
    sort(taken.begin(), taken.end(), [&](int a, int b) { return jobs[a].deadline < jobs[b].deadline; });
    for (size_t hour = 0; hour < taken.size(); hour++)
        if (jobs[taken[hour]].deadline <= (int)hour) return false;
    return true;
}

// Each job takes one hour. Returns the profit and the jobs in order.
pair<int, vector<int>> jobSequencing(const vector<Job>& jobs) {
    int n = jobs.size(), total = 0;
    vector<int> order(n), chosen;
    for (int i = 0; i < n; i++) {
        order[i] = i;
        total += jobs[i].profit;
    }
    sort(order.begin(), order.end(), [&](int a, int b) { return jobs[a].profit > jobs[b].profit; });
    vector<int> rest(n + 1, 0);         // the profit of all later jobs together
    for (int k = n - 1; k >= 0; k--) rest[k] = rest[k + 1] + jobs[order[k]].profit;

    int least = total;                  // leave everything out
    priority_queue<Node> open;
    open.push({0, 0, {}});
    while (!open.empty()) {
        Node node = open.top();
        open.pop();
        if (node.lost >= least) break;  // no open node can be better
        int i = order[node.level];
        for (bool take : {true, false}) {
            Node kid = node;
            kid.level++;
            if (take) kid.taken.push_back(i);
            else kid.lost += jobs[i].profit;
            if (!possible(jobs, kid.taken)) continue;
            if (kid.lost + rest[kid.level] < least) {        // even if all later jobs are left out
                least = kid.lost + rest[kid.level];
                chosen = kid.taken;
            }
            if (kid.lost < least) open.push(kid);
        }
    }
    sort(chosen.begin(), chosen.end(), [&](int a, int b) { return jobs[a].deadline < jobs[b].deadline; });
    return {total - least, chosen};
}

int main() {
    auto [profit, chosen] = jobSequencing({{2, 60}, {1, 100}, {3, 20}, {2, 40}, {1, 20}});
    cout << profit << ':';              // 180: 1 0 2
    for (int i : chosen) cout << ' ' << i;
    cout << '\n';
}
