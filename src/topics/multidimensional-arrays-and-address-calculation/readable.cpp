#include <iostream>
#include <vector>
using namespace std;

// Address of A[i][j] if whole rows are stored one after the other.
long addressByRow(long first, int size, int columns, int i, int j) {
    long before = (long)i * columns + j;    // i full rows, then j more values
    return first + before * size;
}

// Address of A[i][j] if whole columns are stored one after the other.
long addressByColumn(long first, int size, int rows, int i, int j) {
    long before = (long)j * rows + i;       // j full columns, then i more values
    return first + before * size;
}

// The same for any number of dimensions, stored row by row.
long address(long first, int size, const vector<int>& lengths, const vector<int>& place) {
    long before = 0;
    for (size_t d = 0; d < lengths.size(); d++) before = before * lengths[d] + place[d];
    return first + before * size;
}

int main() {
    // 3 rows and 4 columns, 4 bytes for each value, starting at address 200.
    cout << addressByRow(200, 4, 4, 1, 2) << '\n';                  // 224
    cout << addressByColumn(200, 4, 3, 1, 2) << '\n';               // 228
    cout << address(200, 4, {2, 3, 4}, {1, 0, 2}) << '\n';          // 256
}
