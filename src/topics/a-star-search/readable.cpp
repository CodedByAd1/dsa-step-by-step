#include <algorithm>
#include <climits>
#include <cmath>
#include <functional>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

struct Edge { int to, length; };
struct Point { double x, y; };

const int INF = INT_MAX;

// A shortest path from start to goal. Empty if there is none.
// No edge may be shorter than the straight line between its ends.
vector<int> aStar(const vector<vector<Edge>>& graph, const vector<Point>& place, int start, int goal) {
    auto estimate = [&](int u) {               // the straight line to the goal
        return hypot(place[u].x - place[goal].x, place[u].y - place[goal].y);
    };
    vector<int> distance(graph.size(), INF), previous(graph.size(), -1);
    vector<bool> finished(graph.size(), false);
    priority_queue<pair<double, int>, vector<pair<double, int>>, greater<>> heap;
    distance[start] = 0;
    heap.push({estimate(start), start});

    while (!heap.empty()) {
        int u = heap.top().second;             // smallest distance + estimate
        heap.pop();
        if (u == goal) {
            vector<int> path;
            for (; u != -1; u = previous[u]) path.push_back(u);
            reverse(path.begin(), path.end());
            return path;
        }
        if (finished[u]) continue;
        finished[u] = true;
        for (const Edge& e : graph[u]) {
            if (distance[u] + e.length < distance[e.to]) {
                distance[e.to] = distance[u] + e.length;
                previous[e.to] = u;
                heap.push({distance[e.to] + estimate(e.to), e.to});
            }
        }
    }
    return {};
}

int main() {
    // 0 = A, 1 = B, 2 = C, 3 = D
    vector<Point> place = {{0, 0}, {3, 4}, {6, 0}, {9, 4}};
    vector<vector<Edge>> graph = {
        {{1, 5}, {2, 7}},
        {{0, 5}, {3, 8}},
        {{0, 7}, {3, 5}},
        {{1, 8}, {2, 5}},
    };
    for (int u : aStar(graph, place, 0, 3)) cout << u << ' ';   // 0 2 3
}
