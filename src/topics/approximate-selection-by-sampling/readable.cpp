#include <algorithm>
#include <cmath>
#include <iostream>
#include <iterator>
#include <random>
#include <vector>
using namespace std;

mt19937 dice(random_device{}());

// Returns a number close to the kth smallest of a.
int approximateSelect(const vector<int>& a, int k) {
    int n = (int)a.size();
    int size = min(n, max(2, (int)lround(2 * sqrt((double)n))));
    vector<int> chosen;                              // random numbers of a, each taken once
    sample(a.begin(), a.end(), back_inserter(chosen), size, dice);
    sort(chosen.begin(), chosen.end());
    int r = (int)(((long long)k * size + n - 1) / n);    // k * size / n, rounded up
    return chosen[r - 1];
}

int main() {
    vector<int> numbers;
    for (int i = 1; i <= 10000; i++) numbers.push_back(i);
    int guess = approximateSelect(numbers, 5000);
    cout << (3000 < guess && guess < 7000 ? "close" : "far off") << '\n';    // close
}
