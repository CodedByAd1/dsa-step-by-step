#include <iostream>
#include <string>
#include <vector>
using namespace std;

// Returns every place where the word begins in the text.
vector<int> naiveSearch(const string& text, const string& word) {
    vector<int> places;
    int n = text.size(), m = word.size();
    for (int start = 0; start + m <= n; start++) {
        int j = 0;
        while (j < m && text[start + j] == word[j]) j++;
        if (j == m) places.push_back(start);   // every letter was the same
    }
    return places;
}

int main() {
    for (int place : naiveSearch("ABABCABABDABABD", "ABABD")) cout << place << ' ';   // 5 10
    cout << '\n';
}
