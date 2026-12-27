#include <iostream>
#include <string>
#include <vector>
using namespace std;

// Returns every place where the word begins. Numbers are compared before letters.
vector<int> rabinKarp(const string& text, const string& word) {
    const long long base = 256, prime = 1'000'000'007;
    int n = text.size(), m = word.size();
    vector<int> places;
    if (m > n) return places;
    long long want = 0, have = 0, lead = 1;       // lead: what the first letter of the window counts
    for (int i = 0; i < m; i++) {
        want = (want * base + (unsigned char)word[i]) % prime;
        have = (have * base + (unsigned char)text[i]) % prime;
        if (i > 0) lead = lead * base % prime;
    }
    for (int start = 0; start + m <= n; start++) {
        if (have == want && text.compare(start, m, word) == 0) places.push_back(start);   // make sure
        if (start + m < n) {                      // take the first letter out and put the next one in
            have = (have - (unsigned char)text[start] * lead % prime + prime) % prime;
            have = (have * base + (unsigned char)text[start + m]) % prime;
        }
    }
    return places;
}

int main() {
    for (int place : rabinKarp("ABABCABABDABABD", "ABABD")) cout << place << ' ';   // 5 10
    cout << '\n';
}
