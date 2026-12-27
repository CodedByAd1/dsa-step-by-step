#include <algorithm>
#include <iostream>
#include <map>
#include <memory>
#include <string>
#include <vector>
using namespace std;

struct Node {
    string label;                       // the letters on the link to this node
    int start = -1;                     // for a leaf: where its suffix begins
    map<char, unique_ptr<Node>> kids;   // by the first letter of their labels
};

unique_ptr<Node> suffixTree(string text) {
    text += '$';
    auto root = make_unique<Node>();
    for (int start = 0; start < (int)text.size(); start++) {   // the longest suffix first
        Node* node = root.get();
        string rest = text.substr(start);
        while (node->kids.count(rest[0])) {
            unique_ptr<Node>& kid = node->kids[rest[0]];
            size_t k = 0;
            while (k < kid->label.size() && kid->label[k] == rest[k]) k++;
            if (k < kid->label.size()) {                       // they differ inside the link, so split it
                auto top = make_unique<Node>();
                top->label = kid->label.substr(0, k);
                kid->label = kid->label.substr(k);
                char first = kid->label[0];
                top->kids[first] = move(kid);
                kid = move(top);
            }
            node = kid.get();
            rest = rest.substr(k);
        }
        auto leaf = make_unique<Node>();
        leaf->label = rest;
        leaf->start = start;
        node->kids[rest[0]] = move(leaf);
    }
    return root;
}

void leaves(const Node* node, vector<int>& places) {
    if (node->start >= 0) places.push_back(node->start);
    for (auto& [letter, kid] : node->kids) leaves(kid.get(), places);
}

// Returns every place where the word begins.
vector<int> find(const Node* node, string rest) {
    while (!rest.empty()) {
        auto next = node->kids.find(rest[0]);
        if (next == node->kids.end()) return {};
        node = next->second.get();
        size_t k = min(rest.size(), node->label.size());
        if (rest.compare(0, k, node->label, 0, k) != 0) return {};
        rest = rest.substr(k);
    }
    vector<int> places;
    leaves(node, places);                                      // every leaf below begins with the word
    sort(places.begin(), places.end());
    return places;
}

int main() {
    auto tree = suffixTree("BANANA");
    for (int place : find(tree.get(), "ANA")) cout << place << ' ';   // 1 3
    cout << '\n';
}
