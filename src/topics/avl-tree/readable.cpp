#include <algorithm>
#include <iostream>
using namespace std;

struct Node {
    int key;
    Node* left = nullptr;
    Node* right = nullptr;
    int height = 1;
    Node(int k) : key(k) {}
};

int height(Node* node) { return node ? node->height : 0; }

int balance(Node* node) { return height(node->left) - height(node->right); }

void update(Node* node) {
    node->height = 1 + max(height(node->left), height(node->right));
}

Node* rotateRight(Node* y) {
    Node* x = y->left;
    y->left = x->right;
    x->right = y;
    update(y);
    update(x);
    return x;                            // x is the new top
}

Node* rotateLeft(Node* x) {
    Node* y = x->right;
    x->right = y->left;
    y->left = x;
    update(x);
    update(y);
    return y;                            // y is the new top
}

Node* rebalance(Node* node) {
    update(node);
    if (balance(node) > 1) {             // leans left
        if (balance(node->left) < 0) node->left = rotateLeft(node->left);       // LR becomes LL
        return rotateRight(node);        // LL
    }
    if (balance(node) < -1) {            // leans right
        if (balance(node->right) > 0) node->right = rotateRight(node->right);   // RL becomes RR
        return rotateLeft(node);         // RR
    }
    return node;
}

// Inserts key and returns the top of the changed tree.
Node* insert(Node* node, int key) {
    if (!node) return new Node(key);
    if (key < node->key) node->left = insert(node->left, key);
    else if (key > node->key) node->right = insert(node->right, key);
    return rebalance(node);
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
    } else {                             // two children
        Node* next = node->right;        // find the next larger key
        while (next->left) next = next->left;
        node->key = next->key;
        node->right = erase(node->right, next->key);
    }
    return rebalance(node);
}

Node* search(Node* node, int key) {
    while (node && node->key != key) {
        node = key < node->key ? node->left : node->right;
    }
    return node;
}

int main() {
    Node* root = nullptr;
    for (int key : {50, 25, 75, 15, 35, 60, 90}) root = insert(root, key);
    root = erase(root, 25);
    cout << (search(root, 35) ? "found" : "missing") << '\n';   // found
    cout << (search(root, 25) ? "found" : "missing") << '\n';   // missing
}
