#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

// move[j]: how far to go if the letters from j on match and the one before does not.
vector<int> moveTable(const string& word) {
    int m = word.size();
    vector<int> move(m + 1, 0), edge(m + 1, 0);   // edge: where the next copy of the end begins
    int i = m, j = m + 1;
    edge[i] = j;
    while (i > 0) {
        while (j <= m && word[i - 1] != word[j - 1]) {
            if (move[j] == 0) move[j] = j - i;
            j = edge[j];
        }
        edge[--i] = --j;
    }
    j = edge[0];
    for (i = 0; i <= m; i++) {                    // otherwise, an end of the word may be its beginning
        if (move[i] == 0) move[i] = j;
        if (i == j) j = edge[j];
    }
    return move;
}

// Uses both rules: the one for the wrong letter, and the one for the letters that matched.
vector<int> boyerMoore(const string& text, const string& word) {
    int n = text.size(), m = word.size();
    vector<int> last(256, -1), move = moveTable(word), places;
    for (int i = 0; i < m; i++) last[(unsigned char)word[i]] = i;
    int start = 0;
    while (start + m <= n) {
        int j = m - 1;
        while (j >= 0 && text[start + j] == word[j]) j--;
        if (j < 0) {
            places.push_back(start);
            start += move[0];
        } else {
            start += max(move[j + 1], j - last[(unsigned char)text[start + j]]);
        }
    }
    return places;
}

int main() {
    for (int place : boyerMoore("ABABCABABDABABD", "ABABD")) cout << place << ' ';   // 5 10
    cout << '\n';
}
