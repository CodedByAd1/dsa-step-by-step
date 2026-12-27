#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

// z[i]: how many letters from place i on are the same as the beginning of s.
vector<int> zNumbers(const string& s) {
    int n = s.size(), left = 0, right = 0;   // the copy of the beginning that reaches furthest
    vector<int> z(n, 0);
    for (int i = 1; i < n; i++) {
        if (i < right) z[i] = min(z[i - left], right - i);      // known from its twin
        while (i + z[i] < n && s[z[i]] == s[i + z[i]]) z[i]++;
        if (i + z[i] > right) {
            left = i;
            right = i + z[i];
        }
    }
    return z;
}

vector<int> zSearch(const string& text, const string& word) {
    int m = word.size();
    vector<int> z = zNumbers(word + '#' + text), places;   // # must not be in the text or the word
    for (int i = m + 1; i < (int)z.size(); i++)
        if (z[i] == m) places.push_back(i - m - 1);
    return places;
}

int main() {
    for (int place : zSearch("ABABCABABDABABD", "ABABD")) cout << place << ' ';   // 5 10
    cout << '\n';
}
