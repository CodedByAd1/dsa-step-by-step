#include <iostream>
using namespace std;

// Counts all solutions. Each number is a row of bits, one for each column.
long long place(unsigned full, unsigned cols, unsigned left, unsigned right) {
    if (cols == full) return 1;
    long long total = 0;
    unsigned free = full & ~(cols | left | right);   // all safe fields of this row at once
    while (free) {
        unsigned queen = free & -free;               // the lowest bit
        free ^= queen;
        total += place(full, cols | queen, (left | queen) << 1, (right | queen) >> 1);
    }
    return total;
}

long long countQueens(int n) { return place((1u << n) - 1, 0, 0, 0); }

int main() {
    cout << countQueens(8) << '\n';   // 92
}
