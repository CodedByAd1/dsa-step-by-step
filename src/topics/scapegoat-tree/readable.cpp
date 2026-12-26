#include <algorithm>
#include <cmath>
#include <iostream>
#include <vector>
using namespace std;

struct Node {
    int key;
    Node* left = nullptr;
    Node* right = nullptr;
};

int countNodes(Node* node) {
    return node ? 1 + countNodes(node->left) + countNodes(node->right) : 0;
}

// Writes the nodes down in sorted order.
void listNodes(Node* node, vector<Node*>& nodes) {
    if (!node) return;
    listNodes(node->left, nodes);
    nodes.push_back(node);
    listNodes(node->right, nodes);
}

// Builds the part from low up to, but not including, high. The middle node is its root.
Node* build(const vector<Node*>& nodes, int low, int high) {
    if (low == high) return nullptr;
    int middle = (low + high) / 2;
    Node* node = nodes[middle];
    node->left = build(nodes, low, middle);
    node->right = build(nodes, middle + 1, high);
    return node;
}

// Gives the nodes below top, and top itself, the lowest possible shape.
Node* rebuild(Node* top) {
    vector<Node*> nodes;
    listNodes(top, nodes);
    return build(nodes, 0, int(nodes.size()));
}

struct ScapegoatTree {
    Node* root = nullptr;
    int size = 0;
    int largest = 0;                     // the largest size since the whole tree was rebuilt

    Node* search(int key) const {
        Node* node = root;
        while (node && node->key != key) node = key < node->key ? node->left : node->right;
        return node;
    }

    // Puts node below parent, on the side where its key belongs.
    void hang(Node* parent, Node* node) {
        if (!parent) root = node;
        else if (node->key < parent->key) parent->left = node;
        else parent->right = node;
    }

    void insert(int key) {
        vector<Node*> way{nullptr};      // the nodes above the new one
        for (Node* node = root; node; node = key < node->key ? node->left : node->right) {
            if (node->key == key) return;
            way.push_back(node);
        }
        Node* node = new Node{key};
        hang(way.back(), node);
        size++;
        largest = max(largest, size);
        int depth = int(way.size()) - 1;
        if (depth <= log(size) / log(1.5)) return;
        while (true) {                   // too deep: find the node that is out of balance
            Node* parent = way.back();
            way.pop_back();
            if (3 * countNodes(node) > 2 * countNodes(parent)) {
                hang(way.back(), rebuild(parent));
                return;
            }
            node = parent;
        }
    }

    void erase(int key) {
        if (!search(key)) return;
        root = cut(root, key);
        size--;
        if (3 * size < 2 * largest) {
            root = rebuild(root);
            largest = size;
        }
    }

    // Takes key out as in any search tree. Returns the top of the changed tree.
    static Node* cut(Node* node, int key) {
        if (key < node->key) {
            node->left = cut(node->left, key);
        } else if (key > node->key) {
            node->right = cut(node->right, key);
        } else if (!node->left || !node->right) {
            Node* child = node->left ? node->left : node->right;
            delete node;
            return child;
        } else {
            Node* larger = node->right;
            while (larger->left) larger = larger->left;
            node->key = larger->key;
            node->right = cut(node->right, larger->key);
        }
        return node;
    }

    // All keys in sorted order.
    vector<int> keys() const {
        vector<Node*> nodes;
        listNodes(root, nodes);
        vector<int> found;
        for (Node* node : nodes) found.push_back(node->key);
        return found;
    }
};

int main() {
    ScapegoatTree tree;
    for (int key : {50, 30, 70, 20, 40, 60, 80}) tree.insert(key);
    tree.erase(30);
    for (int key : tree.keys()) cout << key << ' ';                    // 20 40 50 60 70 80
    cout << '\n' << (tree.search(40) ? "found" : "missing") << '\n';   // found
    cout << (tree.search(30) ? "found" : "missing") << '\n';           // missing
}
