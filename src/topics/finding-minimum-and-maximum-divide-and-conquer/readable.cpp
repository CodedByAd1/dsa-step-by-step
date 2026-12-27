#include <iostream>
#include <utility>
#include <vector>
using namespace std;

// Returns the smallest and the largest number of a[low..high].
pair<int, int> minMax(const vector<int>& a, int low, int high) {
    if (low == high) return {a[low], a[low]};            // one number
    if (high == low + 1) {                               // two numbers, one comparison
        if (a[low] < a[high]) return {a[low], a[high]};
        return {a[high], a[low]};
    }
    int mid = (low + high) / 2;
    auto [min1, max1] = minMax(a, low, mid);
    auto [min2, max2] = minMax(a, mid + 1, high);
    int smallest = min1 < min2 ? min1 : min2;
    int largest = max1 > max2 ? max1 : max2;
    return {smallest, largest};
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    auto [smallest, largest] = minMax(numbers, 0, (int)numbers.size() - 1);
    cout << smallest << ' ' << largest << '\n';          // 8 91
}
