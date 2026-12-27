#include <iostream>
#include <vector>
using namespace std;

// sums[i] is the sum of the first i numbers.
vector<long long> prefixSums(const vector<int>& numbers) {
    vector<long long> sums = {0};
    for (int number : numbers) sums.push_back(sums.back() + number);
    return sums;
}

// The sum of the numbers from place first to place last. Places count from 0.
long long rangeSum(const vector<long long>& sums, int first, int last) {
    return sums[last + 1] - sums[first];
}

int main() {
    vector<long long> sums = prefixSums({5, 8, 6, 3, 2, 7, 2, 6});
    cout << rangeSum(sums, 2, 6) << '\n';   // 20
}
