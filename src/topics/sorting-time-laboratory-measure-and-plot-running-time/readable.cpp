#include <algorithm>
#include <chrono>
#include <iostream>
#include <random>
#include <string>
#include <vector>
using namespace std;

void insertionSort(vector<int>& numbers) {
    for (size_t i = 1; i < numbers.size(); i++) {
        int number = numbers[i];
        size_t j = i;
        for (; j > 0 && number < numbers[j - 1]; j--) numbers[j] = numbers[j - 1];
        numbers[j] = number;
    }
}

void mergeSort(vector<int>& numbers) {
    if (numbers.size() < 2) return;
    auto middle = numbers.begin() + numbers.size() / 2;
    vector<int> left(numbers.begin(), middle), right(middle, numbers.end());
    mergeSort(left);
    mergeSort(right);
    merge(left.begin(), left.end(), right.begin(), right.end(), numbers.begin());
}

void librarySort(vector<int>& numbers) { sort(numbers.begin(), numbers.end()); }

vector<int> randomList(int n) {
    static mt19937 random(1);
    vector<int> numbers(n);
    for (int& number : numbers) number = random() % 1000000;
    return numbers;
}

// The shortest time of a few runs, in milliseconds. Other programs only make it longer.
double measure(void (*sorter)(vector<int>&), const vector<int>& numbers, int repeats = 3) {
    double best = 1e18;
    for (int i = 0; i < repeats; i++) {
        vector<int> copy = numbers;
        auto start = chrono::steady_clock::now();
        sorter(copy);
        best = min(best, chrono::duration<double, milli>(chrono::steady_clock::now() - start).count());
    }
    return best;
}

// Prints a bar for each size. The times go to cerr, as they differ on every computer.
void plot(const string& name, void (*sorter)(vector<int>&)) {
    for (int n : {2000, 4000, 8000}) {
        double ms = measure(sorter, randomList(n));
        cerr << name << '\t' << n << '\t' << ms << " ms " << string((int)ms, '#') << '\n';
    }
}

int main() {
    plot("insertion", insertionSort);
    plot("merge", mergeSort);
    plot("library", librarySort);

    vector<int> a = randomList(500), b = a, c = a;
    insertionSort(a);
    mergeSort(b);
    librarySort(c);
    cout << (a == b && b == c ? "true" : "false") << '\n';      // true
}
