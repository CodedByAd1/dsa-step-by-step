#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>
using namespace std;

// How many numbers are looked at, one after the other, until the target is found?
int sequentialLooks(const vector<int>& numbers, int target) {
    int looks = 0;
    for (int number : numbers) {
        looks++;
        if (number == target) break;
    }
    return looks;
}

// The same for binary search. The numbers must be sorted.
int binaryLooks(const vector<int>& numbers, int target) {
    int low = 0, high = (int)numbers.size() - 1, looks = 0;
    while (low <= high) {
        int middle = low + (high - low) / 2;
        looks++;
        if (numbers[middle] == target) break;
        if (numbers[middle] < target) low = middle + 1;
        else high = middle - 1;
    }
    return looks;
}

struct Cases { int best; double average; int worst; };

// Best, average and worst case, if every place is equally likely.
Cases study(int (*countLooks)(const vector<int>&, int), int n) {
    vector<int> numbers(n), looks;
    iota(numbers.begin(), numbers.end(), 0);
    for (int target : numbers) looks.push_back(countLooks(numbers, target));
    double sum = accumulate(looks.begin(), looks.end(), 0.0);
    return {*min_element(looks.begin(), looks.end()), sum / n, *max_element(looks.begin(), looks.end())};
}

int main() {
    for (auto method : {sequentialLooks, binaryLooks}) {
        Cases c = study(method, 1000);
        cout << c.best << ' ' << c.average << ' ' << c.worst << '\n';   // 1 500.5 1000, then 1 8.987 10
    }
}
