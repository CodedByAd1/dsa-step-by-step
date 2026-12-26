#include <iostream>
#include <vector>
using namespace std;

struct Node {
    int key;
    Node* parent;
    Node* left = nullptr;
    Node* right = nullptr;
};

struct SplayTree {
    Node* root = nullptr;

    // One rotation. node goes up, and its parent becomes its child.
    void rotateUp(Node* node) {
        Node* parent = node->parent;
        Node* grand = parent->parent;
        Node* middle;
        if (parent->left == node) {
            middle = node->right;
            parent->left = middle;
            node->right = parent;
        } else {
            middle = node->left;
            parent->right = middle;
            node->left = parent;
        }
        if (middle) middle->parent = parent;
        parent->parent = node;
        node->parent = grand;
        if (!grand) root = node;
        else if (grand->left == parent) grand->left = node;
        else grand->right = node;
    }

    // Rotates node up until it is the root.
    void splay(Node* node) {
        while (node->parent) {
            Node* parent = node->parent;
            Node* grand = parent->parent;
            if (!grand) {
                rotateUp(node);
            } else if ((parent->left == node) == (grand->left == parent)) {
                rotateUp(parent);                // both on the same side: the parent goes first
                rotateUp(node);
            } else {
                rotateUp(node);
                rotateUp(node);
            }
        }
    }

    // The node with key, or the last node on the way to its place.
    Node* lastNode(int key) const {
        Node* last = nullptr;
        for (Node* node = root; node; node = key < node->key ? node->left : node->right) {
            last = node;
            if (node->key == key) break;
        }
        return last;
    }

    Node* search(int key) {
        Node* node = lastNode(key);
        if (!node) return nullptr;
        splay(node);
        return node->key == key ? node : nullptr;
    }

    void insert(int key) {
        Node* parent = lastNode(key);
        if (!parent) {
            root = new Node{key, nullptr};
        } else if (parent->key == key) {
            splay(parent);
        } else {
            Node* node = new Node{key, parent};
            if (key < parent->key) parent->left = node;
            else parent->right = node;
            splay(node);
        }
    }

    void erase(int key) {
        Node* node = search(key);                // this also makes the node the root
        if (!node) return;
        Node* left = node->left;
        Node* right = node->right;
        delete node;
        if (left) left->parent = nullptr;
        if (right) right->parent = nullptr;
        root = left ? left : right;
        if (left && right) {
            Node* largest = left;
            while (largest->right) largest = largest->right;
            splay(largest);                      // it has no right child now
            largest->right = right;
            right->parent = largest;
        }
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
    SplayTree tree;
    for (int key : {50, 30, 70, 20, 40, 60, 80}) tree.insert(key);
    tree.erase(30);
    for (int key : tree.keys()) cout << key << ' ';                    // 20 40 50 60 70 80
    cout << '\n' << (tree.search(40) ? "found" : "missing") << '\n';   // found
    cout << (tree.search(30) ? "found" : "missing") << '\n';           // missing
}
