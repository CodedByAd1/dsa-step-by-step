#include <iostream>
#include <map>
#include <memory>
#include <queue>
#include <string>
#include <vector>
using namespace std;

struct Node {
    int count;
    char letter;
    shared_ptr<Node> left, right;
};
using Tree = shared_ptr<Node>;

void walk(const Tree& t, const string& code, map<char, string>& codes) {
    if (!t->left) {
        codes[t->letter] = code.empty() ? "0" : code;   // empty: a text with only one letter
        return;
    }
    walk(t->left, code + '0', codes);
    walk(t->right, code + '1', codes);
}

// Returns a code of 0s and 1s for each letter.
map<char, string> huffmanCodes(const string& text) {
    map<char, int> counts;
    for (char c : text) counts[c]++;
    auto later = [](const Tree& a, const Tree& b) { return a->count > b->count; };
    priority_queue<Tree, vector<Tree>, decltype(later)> heap(later);
    for (auto [letter, count] : counts) heap.push(make_shared<Node>(Node{count, letter, nullptr, nullptr}));
    while (heap.size() > 1) {
        Tree a = heap.top(); heap.pop();                // the two rarest
        Tree b = heap.top(); heap.pop();
        heap.push(make_shared<Node>(Node{a->count + b->count, 0, a, b}));
    }
    map<char, string> codes;
    walk(heap.top(), "", codes);
    return codes;
}

string encode(const string& text, map<char, string>& codes) {
    string bits;
    for (char c : text) bits += codes[c];
    return bits;
}

string decode(const string& bits, const map<char, string>& codes) {
    map<string, char> letters;
    for (auto& [letter, code] : codes) letters[code] = letter;
    string text, code;
    for (char bit : bits) {
        code += bit;
        if (letters.count(code)) {                      // no code is the start of another
            text += letters[code];
            code.clear();
        }
    }
    return text;
}

int main() {
    auto codes = huffmanCodes("ABRACADABRA");
    string bits = encode("ABRACADABRA", codes);
    cout << bits.size() << ' ' << decode(bits, codes) << '\n';   // 23 ABRACADABRA
}
