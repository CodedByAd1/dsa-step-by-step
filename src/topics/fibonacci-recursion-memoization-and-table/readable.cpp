#include <iostream>
#include <vector>
using namespace std;

// Very slow: works out the same numbers again and again.
long long fibRecursive(int n) {
    if (n < 2) return n;
    return fibRecursive(n - 1) + fibRecursive(n - 2);
}

// Top-down: the same recursion, but every answer is written down once.
// memory needs n + 1 places, all -1 at the start.
long long fibMemory(int n, vector<long long>& memory) {
    if (n < 2) return n;
    if (memory[n] == -1) {
        memory[n] = fibMemory(n - 1, memory) + fibMemory(n - 2, memory);
    }
    return memory[n];
}

// Bottom-up: fill a table from the smallest case, without recursion.
long long fibTable(int n) {
    vector<long long> table = {0, 1};
    for (int i = 2; i <= n; i++) {
        table.push_back(table[i - 1] + table[i - 2]);
    }
    return table[n];
}

int main() {
    vector<long long> memory(21, -1);
    // 6765 6765 6765
    cout << fibRecursive(20) << ' ' << fibMemory(20, memory) << ' ' << fibTable(20) << '\n';
}
