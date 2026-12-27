#include <iostream>
#include <numeric>
#include <vector>
using namespace std;

// Puts each thing into the first bin with enough room. No size may be larger than a bin.
vector<vector<int>> firstFit(const vector<int>& sizes, int capacity) {
    vector<vector<int>> bins;
    for (int size : sizes) {
        bool packed = false;
        for (auto& things : bins) {
            if (accumulate(things.begin(), things.end(), size) <= capacity) {
                things.push_back(size);
                packed = true;
                break;
            }
        }
        if (!packed) bins.push_back({size});        // it fits into no open bin
    }
    return bins;
}

int main() {
    for (const auto& things : firstFit({3, 3, 3, 7, 7, 7}, 10)) {
        for (int size : things) cout << size << ' ';
        cout << "| ";
    }
    cout << '\n';                                   // 3 3 3 | 7 | 7 | 7 |
}
