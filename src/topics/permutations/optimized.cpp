#include <iostream>
#include <string>
#include <utility>
#include <vector>
using namespace std;

// Heap's algorithm: each order comes from the one before it with a single swap.
template <class Visit>
void permutations(string row, Visit visit) {
    vector<size_t> turns(row.size(), 0);
    visit(row);
    size_t i = 0;
    while (i < row.size()) {
        if (turns[i] < i) {
            swap(row[i % 2 == 0 ? 0 : turns[i]], row[i]);
            visit(row);
            turns[i]++;
            i = 0;
        } else {
            turns[i] = 0;
            i++;
        }
    }
}

int main() {
    permutations("ABC", [](const string& p) { cout << p << ' '; });   // ABC BAC CAB ACB BCA CBA
    cout << '\n';
}
