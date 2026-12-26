#include <iostream>
#include <string>
#include <vector>
using namespace std;

struct Node {
    char letter;
    Node* left = nullptr;                // smaller letters for the same place in the word
    Node* mid = nullptr;                 // the next letter of the word
    Node* right = nullptr;               // larger letters for the same place in the word
    bool isWord = false;
};

// Inserts word from letter i on below node. Returns the top of the changed tree.
Node* insertWord(Node* node, const string& word, size_t i = 0) {
    if (!node) node = new Node{word[i]};
    if (word[i] < node->letter) node->left = insertWord(node->left, word, i);
    else if (word[i] > node->letter) node->right = insertWord(node->right, word, i);
    else if (i + 1 < word.size()) node->mid = insertWord(node->mid, word, i + 1);
    else node->isWord = true;
    return node;
}

// The node of the last letter of text, or null.
Node* findEnd(Node* node, const string& text) {
    size_t i = 0;
    while (node) {
        if (text[i] < node->letter) {
            node = node->left;
        } else if (text[i] > node->letter) {
            node = node->right;
        } else if (i + 1 < text.size()) {
            node = node->mid;
            i++;
        } else {
            break;
        }
    }
    return node;
}

Node* withoutSmallest(Node* node) {
    if (!node->left) return node->right;
    node->left = withoutSmallest(node->left);
    return node;
}

// Deletes word from letter i on below node. Returns the top of the changed tree.
Node* eraseWord(Node* node, const string& word, size_t i = 0) {
    if (!node) return nullptr;
    if (word[i] < node->letter) node->left = eraseWord(node->left, word, i);
    else if (word[i] > node->letter) node->right = eraseWord(node->right, word, i);
    else if (i + 1 < word.size()) node->mid = eraseWord(node->mid, word, i + 1);
    else node->isWord = false;
    if (node->isWord || node->mid) return node;

    Node* rest = node->left ? node->left : node->right;      // no word needs this node any more
    if (node->left && node->right) {                         // letters on both sides: use the next larger one
        rest = node->right;
        while (rest->left) rest = rest->left;
        node->right = withoutSmallest(node->right);
        rest->left = node->left;
        rest->right = node->right;
    }
    delete node;
    return rest;
}

// Adds all words below node, in alphabetical order. text holds the letters above it.
void words(Node* node, const string& text, vector<string>& found) {
    if (!node) return;
    words(node->left, text, found);
    if (node->isWord) found.push_back(text + node->letter);
    words(node->mid, text + node->letter, found);
    words(node->right, text, found);
}

struct TernarySearchTree {
    Node* root = nullptr;

    void insert(const string& word) { root = insertWord(root, word); }
    void erase(const string& word) { root = eraseWord(root, word); }

    bool search(const string& word) const {
        Node* node = findEnd(root, word);
        return node && node->isWord;
    }

    vector<string> startsWith(const string& prefix) const {
        vector<string> found;
        Node* top = findEnd(root, prefix);
        if (!top) return found;
        if (top->isWord) found.push_back(prefix);
        words(top->mid, prefix, found);
        return found;
    }
};

int main() {
    TernarySearchTree tree;
    for (string word : {"car", "cat", "do", "dog", "ten", "card"}) tree.insert(word);
    tree.erase("cat");
    for (const string& word : tree.startsWith("ca")) cout << word << ' ';      // car card
    cout << '\n' << (tree.search("dog") ? "found" : "missing") << '\n';        // found
    cout << (tree.search("ca") ? "found" : "missing") << '\n';                 // missing
}
