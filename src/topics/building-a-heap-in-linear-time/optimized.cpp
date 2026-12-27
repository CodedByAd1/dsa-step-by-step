#include <iostream>
#include <vector>
using namespace std;

// Turns a list into a max heap, in place.
// Moves a gap down and writes the number once at the end. The gap first goes all the way
// down along the larger children, and then the number climbs up to its place.
// Most numbers belong near the bottom, so this saves some of the comparisons.
void buildHeap(vector<int>& a) {
    int n = a.size();
    for (int root = n / 2 - 1; root >= 0; root--) {
        int number = a[root];
        int gap = root;
        while (2 * gap + 2 < n) {
            int child = 2 * gap + 1;
            if (a[child + 1] > a[child]) child++;
            a[gap] = a[child];
            gap = child;
        }
        if (2 * gap + 1 < n) {               // a last parent with only one child
            a[gap] = a[2 * gap + 1];
            gap = 2 * gap + 1;
        }
        while (gap > root && a[(gap - 1) / 2] < number) {
            a[gap] = a[(gap - 1) / 2];
            gap = (gap - 1) / 2;
        }
        a[gap] = number;
    }
}

int main() {
    vector<int> numbers = {8, 12, 17, 25, 34, 38, 42};
    buildHeap(numbers);
    for (int x : numbers) cout << x << ' ';   // 42 34 38 25 12 8 17
}
