#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

// Adds 1 to a binary number, with the smallest bit first. Says how many bits have changed.
int addOne(vector<int>& bits) {
    size_t i = 0;
    while (i < bits.size() && bits[i] == 1) bits[i++] = 0;
    if (i == bits.size()) bits.push_back(1);
    else bits[i] = 1;
    return (int)i + 1;
}

int main() {
    vector<int> bits;
    int most = 0, total = 0;
    for (int step = 0; step < 1000; step++) {
        int changes = addOne(bits);
        most = max(most, changes);
        total += changes;
    }
    cout << most << ' ' << total << '\n';   // 10 1994: less than 2 for each step
}
