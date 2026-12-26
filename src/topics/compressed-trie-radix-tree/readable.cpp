#include <algorithm>
#include <iostream>
#include <map>
#include <string>
#include <vector>
using namespace std;

struct Node {
    string label;                        // one or more letters
    bool isWord = false;
    map<char, Node*> children;           // first letter of its label -> child
};

// How many letters at the start of a and b are the same?
size_t shared(const string& a, const string& b) {
    size_t n = 0;
    while (n < a.size() && n < b.size() && a[n] == b[n]) n++;
    return n;
}

struct RadixTree {
    Node* root = new Node;

    void insert(const string& word) {
        Node* node = root;
        string rest = word;
        while (!rest.empty()) {
            Node*& link = node->children[rest[0]];
            if (!link) {
                link = new Node{rest, true, {}};             // one node for all the letters left
                return;
            }
            size_t n = shared(link->label, rest);
            if (n < link->label.size()) {                    // they differ inside the label: split it
                Node* child = link;
                link = new Node{child->label.substr(0, n), false, {}};
                child->label = child->label.substr(n);
                link->children[child->label[0]] = child;
            }
            node = link;
            rest = rest.substr(n);
        }
        node->isWord = true;
    }

    // The nodes from the root to the end of word, or nothing if word is not in the tree.
    vector<Node*> wayTo(const string& word) const {
        vector<Node*> way{root};
        string rest = word;
        while (!rest.empty()) {
            auto child = way.back()->children.find(rest[0]);
            if (child == way.back()->children.end()) return {};
            Node* node = child->second;
            if (rest.compare(0, node->label.size(), node->label) != 0) return {};
            way.push_back(node);
            rest = rest.substr(node->label.size());
        }
        return way.back()->isWord ? way : vector<Node*>{};
    }

    bool search(const string& word) const { return !wayTo(word).empty(); }

    // All words that start with prefix, in alphabetical order.
    vector<string> startsWith(const string& prefix) const {
        vector<string> found;
        visit(root, "", prefix, found);
        return found;
    }

    static void visit(Node* node, string text, const string& prefix, vector<string>& found) {
        text += node->label;
        if (shared(text, prefix) < min(text.size(), prefix.size())) return;      // no word below can fit
        if (node->isWord && text.size() >= prefix.size()) found.push_back(text);
        for (auto [letter, child] : node->children) visit(child, text, prefix, found);
    }

    void erase(const string& word) {
        vector<Node*> way = wayTo(word);
        if (way.empty()) return;
        Node* node = way.back();
        node->isWord = false;
        if (node->children.empty() && node != root) {
            Node* parent = way[way.size() - 2];
            parent->children.erase(node->label[0]);
            delete node;
            node = parent;
        }
        if (node->children.size() == 1 && !node->isWord && node != root) {
            Node* child = node->children.begin()->second;    // only one way on: join the two labels
            node->label += child->label;
            node->isWord = child->isWord;
            node->children = child->children;
            delete child;
        }
    }
};

int main() {
    RadixTree tree;
    for (string word : {"car", "cat", "do", "dog", "ten", "card"}) tree.insert(word);
    tree.erase("cat");
    for (const string& word : tree.startsWith("ca")) cout << word << ' ';      // car card
    cout << '\n' << (tree.search("dog") ? "found" : "missing") << '\n';        // found
    cout << (tree.search("ca") ? "found" : "missing") << '\n';                 // missing
}
