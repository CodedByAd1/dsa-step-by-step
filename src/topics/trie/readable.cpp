#include <iostream>
#include <map>
#include <string>
#include <vector>
using namespace std;

struct Node {
    map<char, Node*> children;           // letter -> child, in alphabetical order
    bool isWord = false;
};

struct Trie {
    Node* root = new Node;

    void insert(const string& word) {
        Node* node = root;
        for (char letter : word) {
            Node*& child = node->children[letter];
            if (!child) child = new Node;
            node = child;
        }
        node->isWord = true;
    }

    // The node at the end of text, or null.
    Node* findEnd(const string& text) const {
        Node* node = root;
        for (char letter : text) {
            auto child = node->children.find(letter);
            if (child == node->children.end()) return nullptr;
            node = child->second;
        }
        return node;
    }

    bool search(const string& word) const {
        Node* node = findEnd(word);
        return node && node->isWord;
    }

    // All words that start with prefix, in alphabetical order.
    vector<string> startsWith(const string& prefix) const {
        vector<string> found;
        if (Node* top = findEnd(prefix)) visit(top, prefix, found);
        return found;
    }

    static void visit(Node* node, const string& text, vector<string>& found) {
        if (node->isWord) found.push_back(text);
        for (auto [letter, child] : node->children) visit(child, text + letter, found);
    }

    void erase(const string& word) {
        if (!search(word)) return;
        vector<Node*> way{root};                     // every node from the root to the end of word
        for (char letter : word) way.push_back(way.back()->children[letter]);
        way.back()->isWord = false;
        for (int i = int(word.size()); i > 0; i--) {
            Node* node = way[i];
            if (node->isWord || !node->children.empty()) return;     // another word needs this node
            way[i - 1]->children.erase(word[i - 1]);
            delete node;
        }
    }
};

int main() {
    Trie tree;
    for (string word : {"car", "cat", "do", "dog", "ten", "card"}) tree.insert(word);
    tree.erase("cat");
    for (const string& word : tree.startsWith("ca")) cout << word << ' ';      // car card
    cout << '\n' << (tree.search("dog") ? "found" : "missing") << '\n';        // found
    cout << (tree.search("ca") ? "found" : "missing") << '\n';                 // missing
}
