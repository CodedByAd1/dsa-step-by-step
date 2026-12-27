#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

// Returns every place where the word begins. This version uses the rule for the wrong letter only.
vector<int> boyerMoore(const string& text, const string& word) {
    int n = text.size(), m = word.size();
    vector<int> last(256, -1), places;             // the last place of each letter in the word
    for (int i = 0; i < m; i++) last[(unsigned char)word[i]] = i;
    int start = 0;
    while (start + m <= n) {
        int j = m - 1;
        while (j >= 0 && text[start + j] == word[j]) j--;   // from right to left
        if (j < 0) {
            places.push_back(start);
            start++;
        } else {
            start += max(1, j - last[(unsigned char)text[start + j]]);
        }
    }
    return places;
}

int main() {
    for (int place : boyerMoore("ABABCABABDABABD", "ABABD")) cout << place << ' ';   // 5 10
    cout << '\n';
}
