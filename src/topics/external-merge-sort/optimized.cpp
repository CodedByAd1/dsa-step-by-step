#include <algorithm>
#include <functional>
#include <iostream>
#include <queue>
#include <sstream>
#include <utility>
#include <vector>
using namespace std;

using Run = stringstream;                // stands in for a sorted file on the disk

// Joins sorted runs into one. A min-heap holds the front number of each,
// so finding the smallest of k takes about log2(k) steps.
void mergeRuns(vector<Run>& runs, size_t from, size_t to, ostream& out) {
    using Front = pair<int, size_t>;     // a number and the run it came from
    priority_queue<Front, vector<Front>, greater<Front>> heap;
    int number;
    for (size_t i = from; i < to; i++) {
        if (runs[i] >> number) heap.push({number, i});
    }
    while (!heap.empty()) {
        auto [smallest, i] = heap.top();
        heap.pop();
        out << smallest << ' ';
        if (runs[i] >> number) heap.push({number, i});
    }
}

// Sorts a stream of numbers, holding at most `memory` of them at a time.
void externalSort(istream& source, ostream& target, size_t memory) {
    vector<Run> runs;
    vector<int> part;
    auto finishRun = [&] {
        sort(part.begin(), part.end());
        runs.emplace_back();
        for (int n : part) runs.back() << n << ' ';
        part.clear();
    };
    for (int number; source >> number;) {
        part.push_back(number);
        if (part.size() == memory) finishRun();
    }
    if (!part.empty()) finishRun();

    size_t ways = max<size_t>(2, memory - 1);
    while (runs.size() > ways) {
        vector<Run> longer;
        for (size_t i = 0; i < runs.size(); i += ways) {
            longer.emplace_back();
            mergeRuns(runs, i, min(i + ways, runs.size()), longer.back());
        }
        runs = move(longer);
    }
    mergeRuns(runs, 0, runs.size(), target);
}

int main() {
    // Text in memory stands in for files here. ifstream and ofstream work in the same way.
    istringstream source("42 17 68 25 91 8");
    externalSort(source, cout, 4);            // 8 17 25 42 68 91
}
