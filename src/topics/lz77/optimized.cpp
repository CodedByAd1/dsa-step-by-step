#include <algorithm>
#include <iostream>
#include <string>
#include <unordered_map>
#include <vector>
using namespace std;

struct Token { int back, length; char next; };

// Only tries places that begin with the same three letters, found in a hash table.
vector<Token> encode(const string& text, int window = 4096, int most = 18) {
    unordered_map<string, vector<int>> places;
    vector<Token> tokens;
    int n = text.size();
    for (int i = 0; i < n;) {
        int back = 0, length = 0;
        const vector<int>& found = places[text.substr(i, 3)];
        for (auto start = found.rbegin(); start != found.rend() && *start >= i - window; ++start) {
            int k = 0;
            while (k < most && i + k < n - 1 && text[*start + k] == text[i + k]) k++;
            if (k > length) {
                back = i - *start;
                length = k;
            }
        }
        tokens.push_back({back, length, text[i + length]});
        for (int k = i; k <= i + length; k++) places[text.substr(k, 3)].push_back(k);
        i += length + 1;
    }
    return tokens;
}

string decode(const vector<Token>& tokens) {
    string text;
    for (const Token& t : tokens) {
        for (int k = 0; k < t.length; k++) text += text[text.size() - t.back];
        text += t.next;
    }
    return text;
}

int main() {
    vector<Token> tokens = encode("BANANABANANA");
    for (const Token& t : tokens) cout << t.back << ',' << t.length << ',' << t.next << ' ';   // 0,0,B 0,0,A 0,0,N 2,3,B 6,4,A
    cout << decode(tokens) << '\n';         // BANANABANANA
}
