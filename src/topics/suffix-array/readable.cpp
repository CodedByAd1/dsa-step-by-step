#include <algorithm>
#include <iostream>
#include <numeric>
#include <string>
#include <vector>
using namespace std;

// Returns the starting places of all suffixes, in the order of a dictionary.
vector<int> suffixArray(const string& text) {
    vector<int> order(text.size());
    iota(order.begin(), order.end(), 0);
    sort(order.begin(), order.end(), [&](int a, int b) { return text.compare(a, string::npos, text, b, string::npos) < 0; });
    return order;
}

// Returns every place where the word begins, with two binary searches.
vector<int> find(const string& text, const vector<int>& order, const string& word) {
    size_t m = word.size();
    auto begin = lower_bound(order.begin(), order.end(), word, [&](int start, const string& w) { return text.compare(start, m, w) < 0; });
    auto end = upper_bound(order.begin(), order.end(), word, [&](const string& w, int start) { return text.compare(start, m, w) > 0; });
    vector<int> places(begin, end);
    sort(places.begin(), places.end());
    return places;
}

int main() {
    vector<int> order = suffixArray("BANANA");
    for (int start : order) cout << start << ' ';                          // 5 3 1 0 4 2
    cout << '|';
    for (int place : find("BANANA", order, "ANA")) cout << ' ' << place;   // 1 3
    cout << '\n';
}
