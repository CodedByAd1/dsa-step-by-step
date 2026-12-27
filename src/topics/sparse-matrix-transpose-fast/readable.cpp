#include <iostream>
#include <vector>
using namespace std;

struct Triplet { int row, column, value; };

// Turns a sparse matrix over, reading the triplets only twice.
vector<Triplet> transpose(const vector<Triplet>& triplets, int columns) {
    vector<int> count(columns, 0);
    for (const Triplet& t : triplets) count[t.column]++;

    // nextPlace[c] is where the next triplet of column c belongs.
    vector<int> nextPlace(columns, 0);
    for (int c = 1; c < columns; c++) nextPlace[c] = nextPlace[c - 1] + count[c - 1];

    vector<Triplet> result(triplets.size());
    for (const Triplet& t : triplets) {
        result[nextPlace[t.column]] = {t.column, t.row, t.value};
        nextPlace[t.column]++;
    }
    return result;
}

int main() {
    for (const Triplet& t : transpose({{0, 2, 3}, {1, 0, 4}, {2, 1, 5}, {2, 3, 6}}, 4)) {
        cout << t.row << ' ' << t.column << ' ' << t.value << '\n';   // 0 1 4, 1 2 5, 2 0 3, 3 2 6
    }
}
