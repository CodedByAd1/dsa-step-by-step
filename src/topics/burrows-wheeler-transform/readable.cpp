#include <algorithm>
#include <iostream>
#include <numeric>
#include <string>
#include <vector>
using namespace std;

// Sorts all rotations of the text and returns their last letters. $ marks the end.
string transform(string text) {
    text += '$';
    vector<string> rows;
    for (size_t i = 0; i < text.size(); i++) rows.push_back(text.substr(i) + text.substr(0, i));
    sort(rows.begin(), rows.end());
    string last;
    for (const string& row : rows) last += row.back();
    return last;
}

string restore(const string& last) {
    // Sorting the letters gives the first column. stable_sort keeps equal letters in order,
    // so home[k] is the row in which the letter last[k] stands in front.
    vector<int> order(last.size()), home(last.size());
    iota(order.begin(), order.end(), 0);
    stable_sort(order.begin(), order.end(), [&](int a, int b) { return last[a] < last[b]; });
    for (size_t row = 0; row < order.size(); row++) home[order[row]] = row;
    string text;
    for (int row = 0; last[row] != '$'; row = home[row]) text += last[row];
    reverse(text.begin(), text.end());      // it was found from its end
    return text;
}

int main() {
    string last = transform("BANANA");
    cout << last << ' ' << restore(last) << '\n';   // ANNB$AA BANANA
}
