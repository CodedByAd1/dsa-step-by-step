#include <iostream>
#include <vector>
using namespace std;

struct Node {
    int key;
    Node* left = nullptr;
    Node* right = nullptr;
};

struct BinarySearchTree {
    Node* root = nullptr;

    Node* search(int key) const {
        Node* node = root;
        while (node && node->key != key) node = key < node->key ? node->left : node->right;
        return node;
    }

    void insert(int key) {
        if (!root) root = new Node{key};
        Node* node = root;
        while (node->key != key) {
            Node*& link = key < node->key ? node->left : node->right;    // the link to follow
            if (!link) link = new Node{key};
            node = link;
        }
    }

    void erase(int key) {
        Node* parent = nullptr;
        Node* node = root;
        while (node && node->key != key) {
            parent = node;
            node = key < node->key ? node->left : node->right;
        }
        if (!node) return;
        if (node->left && node->right) {             // two children: use the next larger key
            Node* larger = node->right;
            parent = node;
            while (larger->left) {
                parent = larger;
                larger = larger->left;
            }
            node->key = larger->key;
            node = larger;                           // remove this node instead
        }
        Node* child = node->left ? node->left : node->right;
        if (!parent) root = child;
        else if (parent->left == node) parent->left = child;
        else parent->right = child;
        delete node;
    }

    // All keys in sorted order.
    vector<int> keys() const {
        vector<int> found;
        visit(root, found);
        return found;
    }

    static void visit(Node* node, vector<int>& found) {
        if (!node) return;
        visit(node->left, found);
        found.push_back(node->key);
        visit(node->right, found);
    }
};

int main() {
    BinarySearchTree tree;
    for (int key : {50, 30, 70, 20, 40, 60, 80}) tree.insert(key);
    tree.erase(30);
    for (int key : tree.keys()) cout << key << ' ';                    // 20 40 50 60 70 80
    cout << '\n' << (tree.search(40) ? "found" : "missing") << '\n';   // found
    cout << (tree.search(30) ? "found" : "missing") << '\n';           // missing
}
