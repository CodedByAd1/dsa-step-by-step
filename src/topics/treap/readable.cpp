#include <iostream>
#include <random>
#include <vector>
using namespace std;

mt19937 dice(random_device{}());         // gives the random priorities

struct Node {
    int key;
    unsigned priority = dice();
    Node* left = nullptr;
    Node* right = nullptr;
    Node(int k) : key(k) {}
};

Node* rotateRight(Node* y) {
    Node* x = y->left;
    y->left = x->right;
    x->right = y;
    return x;                            // x is the new top
}

Node* rotateLeft(Node* x) {
    Node* y = x->right;
    x->right = y->left;
    y->left = x;
    return y;                            // y is the new top
}

// Inserts key and returns the top of the changed tree.
Node* insert(Node* node, int key) {
    if (!node) return new Node(key);
    if (key < node->key) {
        node->left = insert(node->left, key);
        if (node->left->priority > node->priority) return rotateRight(node);
    } else if (key > node->key) {
        node->right = insert(node->right, key);
        if (node->right->priority > node->priority) return rotateLeft(node);
    }
    return node;
}

// Deletes key and returns the top of the changed tree.
Node* erase(Node* node, int key) {
    if (!node) return nullptr;
    if (key < node->key) {
        node->left = erase(node->left, key);
    } else if (key > node->key) {
        node->right = erase(node->right, key);
    } else if (!node->left || !node->right) {
        Node* child = node->left ? node->left : node->right;
        delete node;
        return child;
    } else if (node->left->priority > node->right->priority) {
        node = rotateRight(node);        // the child goes up, the node with key goes down
        node->right = erase(node->right, key);
    } else {
        node = rotateLeft(node);
        node->left = erase(node->left, key);
    }
    return node;
}

Node* search(Node* node, int key) {
    while (node && node->key != key) node = key < node->key ? node->left : node->right;
    return node;
}

// Adds all keys to found, in sorted order.
void keys(Node* node, vector<int>& found) {
    if (!node) return;
    keys(node->left, found);
    found.push_back(node->key);
    keys(node->right, found);
}

int main() {
    Node* root = nullptr;
    for (int key : {50, 30, 70, 20, 40, 60, 80}) root = insert(root, key);
    root = erase(root, 30);
    vector<int> found;
    keys(root, found);
    for (int key : found) cout << key << ' ';                        // 20 40 50 60 70 80
    cout << '\n' << (search(root, 40) ? "found" : "missing") << '\n';        // found
    cout << (search(root, 30) ? "found" : "missing") << '\n';                // missing
}
