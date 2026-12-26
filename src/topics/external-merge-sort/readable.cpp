#include <algorithm>
#include <iostream>
#include <sstream>
#include <vector>
using namespace std;

using Run = stringstream;                // stands in for a sorted file on the disk

// Joins sorted runs into one. Only the front number of each is in memory.
void mergeRuns(vector<Run>& runs, size_t from, size_t to, ostream& out) {
    vector<int> front(to - from);
    vector<bool> full(to - from);        // false when a run has no numbers left
    for (size_t i = 0; i < front.size(); i++) full[i] = bool(runs[from + i] >> front[i]);
    while (true) {
        int best = -1;                   // the run whose front number is smallest
        for (int i = 0; i < (int)front.size(); i++) {
            if (full[i] && (best < 0 || front[i] < front[best])) best = i;
        }
        if (best < 0) return;            // every run is empty
        out << front[best] << ' ';
        full[best] = bool(runs[from + best] >> front[best]);
    }
}

// Cuts the input into sorted runs that fit in memory.
vector<Run> makeRuns(istream& source, size_t memory) {
    vector<Run> runs;
    vector<int> part;
    int number;
    bool more = true;
    while (more) {
        part.clear();
        while (part.size() < memory && (more = bool(source >> number))) part.push_back(number);
        if (part.empty()) break;
        sort(part.begin(), part.end());
        runs.emplace_back();
        for (int n : part) runs.back() << n << ' ';
    }
    return runs;
}

// Sorts a stream of numbers, holding at most `memory` of them at a time.
void externalSort(istream& source, ostream& target, size_t memory) {
    vector<Run> runs = makeRuns(source, memory);
    size_t ways = max<size_t>(2, memory - 1);          // one place is kept for the number going out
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
