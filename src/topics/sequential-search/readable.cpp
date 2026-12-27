#include <iostream>
#include <vector>
using namespace std;

// Returns the position of x in a, or -1 if it is not there.
int sequentialSearch(const vector<int>& a, int x) {
    for (int i = 0; i < (int)a.size(); i++) {
        if (a[i] == x) return i;
    }
    return -1;
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    cout << sequentialSearch(numbers, 25) << '\n';    // 3
    cout << sequentialSearch(numbers, 50) << '\n';    // -1
}
