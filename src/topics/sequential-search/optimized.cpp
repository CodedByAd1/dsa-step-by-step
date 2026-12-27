#include <iostream>
#include <vector>
using namespace std;

// Returns the position of x in a, or -1 if it is not there.
int sequentialSearch(vector<int>& a, int x) {
    if (a.empty()) return -1;
    // Put x at the end for a moment. Now the loop always finds it,
    // so it does not have to check for the end of the list.
    int last = a.back();
    a.back() = x;
    int i = 0;
    while (a[i] != x) i++;
    a.back() = last;
    return i < (int)a.size() - 1 || last == x ? i : -1;
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    cout << sequentialSearch(numbers, 25) << '\n';    // 3
    cout << sequentialSearch(numbers, 50) << '\n';    // -1
}
