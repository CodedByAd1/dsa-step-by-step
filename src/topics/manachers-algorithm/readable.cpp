#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

// Returns the longest part that reads the same in both directions.
string longestPalindrome(const string& text) {
    string s = "#";                          // now every palindrome has one middle
    for (char c : text) s = s + c + '#';
    int n = s.size(), mid = 0, right = 0;    // the palindrome that reaches furthest to the right
    vector<int> reach(n, 0);                 // how far it goes to each side of its middle
    for (int i = 0; i < n; i++) {
        if (i < right) reach[i] = min(reach[2 * mid - i], right - i);   // known from its twin
        while (i - reach[i] > 0 && i + reach[i] + 1 < n && s[i - reach[i] - 1] == s[i + reach[i] + 1]) reach[i]++;
        if (i + reach[i] > right) {
            mid = i;
            right = i + reach[i];
        }
    }
    int best = max_element(reach.begin(), reach.end()) - reach.begin();
    return text.substr((best - reach[best]) / 2, reach[best]);
}

int main() {
    cout << longestPalindrome("BANANAS") << '\n';   // ANANA
}
