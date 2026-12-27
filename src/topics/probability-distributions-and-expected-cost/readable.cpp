#include <algorithm>
#include <cmath>
#include <functional>
#include <iostream>
#include <numeric>
#include <random>
#include <vector>
using namespace std;

// wanted[i] says how often place i is searched for. Place i (from 1) costs i looks.
double expectedCost(const vector<int>& wanted) {
    double total = accumulate(wanted.begin(), wanted.end(), 0), sum = 0;
    for (size_t i = 0; i < wanted.size(); i++) sum += wanted[i] / total * (i + 1);
    return sum;
}

// Searches for random places, with the same chances, and measures the average cost.
double averageOfTrials(const vector<int>& wanted, int searches, mt19937& random) {
    discrete_distribution<int> place(wanted.begin(), wanted.end());
    double looks = 0;
    for (int i = 0; i < searches; i++) looks += place(random) + 1;
    return looks / searches;
}

int main() {
    vector<int> wanted = {1, 2, 3, 4};
    mt19937 random(1);
    cout << expectedCost(wanted) << '\n';                                       // 3
    cout << round(averageOfTrials(wanted, 100000, random) * 10) / 10 << '\n';   // 3
    sort(wanted.begin(), wanted.end(), greater<int>());
    cout << expectedCost(wanted) << '\n';                                       // 2: most wanted first
}
