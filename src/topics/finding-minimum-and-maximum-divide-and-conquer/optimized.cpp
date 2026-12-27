#include <iostream>
#include <utility>
#include <vector>
using namespace std;

// Returns the smallest and the largest number of a, which must not be empty.
pair<int, int> minMax(const vector<int>& a) {
    // Take the numbers in pairs. The smaller one of a pair can only be
    // the minimum, and the larger one only the maximum. That is three
    // comparisons for two numbers, and no recursion is needed.
    int smallest = a[0], largest = a[0];
    for (size_t i = a.size() % 2; i < a.size(); i += 2) {
        int x = a[i], y = a[i + 1];
        if (y < x) swap(x, y);
        if (x < smallest) smallest = x;
        if (y > largest) largest = y;
    }
    return {smallest, largest};
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    auto [smallest, largest] = minMax(numbers);
    cout << smallest << ' ' << largest << '\n';          // 8 91
}
