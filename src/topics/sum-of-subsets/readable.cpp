#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>
using namespace std;

struct Subsets {
    vector<int> numbers, taken;
    int goal;
    vector<vector<int>> found;

    // rest is the sum of all numbers from place i on.
    void search(int i, int total, int rest) {
        if (total == goal) {
            found.push_back(taken);
            return;
        }
        if (total > goal || total + rest < goal) return;       // too much, or never enough
        taken.push_back(numbers[i]);                           // take it
        search(i + 1, total + numbers[i], rest - numbers[i]);
        taken.pop_back();                                      // leave it out
        search(i + 1, total, rest - numbers[i]);
    }
};

// Returns every choice of numbers that adds up to the goal. All numbers must be positive.
vector<vector<int>> subsetsWithSum(vector<int> numbers, int goal) {
    sort(numbers.begin(), numbers.end());
    int all = accumulate(numbers.begin(), numbers.end(), 0);
    Subsets s{numbers, {}, goal, {}};
    s.search(0, 0, all);
    return s.found;
}

int main() {
    for (auto& subset : subsetsWithSum({3, 5, 6, 7}, 15))
        for (int v : subset) cout << v << ' ';   // 3 5 7
    cout << '\n';
}
