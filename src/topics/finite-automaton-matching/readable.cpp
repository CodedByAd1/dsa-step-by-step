#include <algorithm>
#include <array>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

using Row = array<int, 256>;   // the next state for each letter

// The state is the number of letters that match.
vector<Row> buildTable(const string& word) {
    int m = word.size();
    vector<Row> table(m + 1, Row{});   // every letter that is not in the word leads to state 0
    for (int state = 0; state <= m; state++) {
        for (unsigned char letter : word) {
            string read = word.substr(0, state) + (char)letter;
            int size = min(m, (int)read.size());
            // Look for the longest beginning of the word that fits at the end.
            while (read.compare(read.size() - size, size, word, 0, size) != 0) size--;
            table[state][letter] = size;
        }
    }
    return table;
}

vector<int> automatonSearch(const string& text, const string& word) {
    vector<Row> table = buildTable(word);
    vector<int> places;
    int m = word.size(), state = 0;
    for (int i = 0; i < (int)text.size(); i++) {
        state = table[state][(unsigned char)text[i]];
        if (state == m) places.push_back(i + 1 - m);
    }
    return places;
}

int main() {
    for (int place : automatonSearch("ABABCABABDABABD", "ABABD")) cout << place << ' ';   // 5 10
    cout << '\n';
}
