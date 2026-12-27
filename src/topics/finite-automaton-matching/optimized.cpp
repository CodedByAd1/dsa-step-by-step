#include <array>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

using Row = array<int, 256>;   // the next state for each letter

// Fills each row by copying the row of a shorter state, so nothing is compared.
vector<Row> buildTable(const string& word) {
    int m = word.size();
    vector<Row> table(m + 1, Row{});
    table[0][(unsigned char)word[0]] = 1;
    int shorter = 0;           // where we would be without the first letter
    for (int state = 1; state <= m; state++) {
        table[state] = table[shorter];
        if (state == m) break;
        unsigned char letter = word[state];
        table[state][letter] = state + 1;
        shorter = table[shorter][letter];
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
