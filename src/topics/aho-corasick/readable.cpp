#include <iostream>
#include <map>
#include <queue>
#include <string>
#include <utility>
#include <vector>
using namespace std;

struct Node {
    map<char, int> kids;
    int fallback = 0;
    vector<string> words;               // the words that end here
};

vector<Node> build(const vector<string>& words) {
    vector<Node> nodes(1);              // node 0 is the root
    for (const string& word : words) {  // 1. put every word into one trie
        int node = 0;
        for (char letter : word) {
            if (!nodes[node].kids.count(letter)) {
                nodes[node].kids[letter] = nodes.size();
                nodes.push_back({});
            }
            node = nodes[node].kids[letter];
        }
        nodes[node].words.push_back(word);
    }
    queue<int> waiting;                 // 2. add the fallback links, level by level
    for (auto [letter, kid] : nodes[0].kids) waiting.push(kid);
    while (!waiting.empty()) {
        int node = waiting.front();
        waiting.pop();
        for (auto [letter, kid] : nodes[node].kids) {
            int back = nodes[node].fallback;
            while (back != 0 && !nodes[back].kids.count(letter)) back = nodes[back].fallback;
            if (nodes[back].kids.count(letter)) back = nodes[back].kids[letter];
            nodes[kid].fallback = back;
            for (const string& w : nodes[back].words) nodes[kid].words.push_back(w);   // shorter words that end here too
            waiting.push(kid);
        }
    }
    return nodes;
}

// Returns the place and the word for every find.
vector<pair<int, string>> ahoCorasick(const string& text, const vector<string>& words) {
    vector<Node> nodes = build(words);
    vector<pair<int, string>> finds;
    int node = 0;
    for (int i = 0; i < (int)text.size(); i++) {
        while (node != 0 && !nodes[node].kids.count(text[i])) node = nodes[node].fallback;
        if (nodes[node].kids.count(text[i])) node = nodes[node].kids[text[i]];
        for (const string& w : nodes[node].words) finds.push_back({i + 1 - (int)w.size(), w});
    }
    return finds;
}

int main() {
    for (auto& [place, word] : ahoCorasick("USHERS", {"HE", "SHE", "HIS", "HERS"})) cout << place << ' ' << word << ' ';   // 1 SHE 2 HE 2 HERS
    cout << '\n';
}
