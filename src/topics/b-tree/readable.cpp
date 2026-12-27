#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

const int DEGREE = 5;                    // the most children of a node. Try 3 to 6.
const int MOST = DEGREE - 1;             // keys in one node
const int LEAST = (DEGREE + 1) / 2 - 1;  // the root may have fewer

struct Node {
    vector<int> keys;
    vector<Node*> kids;                  // empty in a leaf, otherwise one more than keys
};

// How many keys of node are smaller than key? That is also the child to go to.
int place(const Node* node, int key) {
    int i = 0;
    while (i < int(node->keys.size()) && node->keys[i] < key) i++;
    return i;
}

bool has(const Node* node, int i, int key) {
    return i < int(node->keys.size()) && node->keys[i] == key;
}

// Child i has too many keys. Splits it, and moves its middle key up.
void split(Node* parent, int i) {
    const int middle = DEGREE / 2;
    Node* child = parent->kids[i];
    Node* right = new Node;
    right->keys.assign(child->keys.begin() + middle + 1, child->keys.end());
    if (!child->kids.empty()) {
        right->kids.assign(child->kids.begin() + middle + 1, child->kids.end());
        child->kids.resize(middle + 1);
    }
    parent->keys.insert(parent->keys.begin() + i, child->keys[middle]);
    parent->kids.insert(parent->kids.begin() + i + 1, right);
    child->keys.resize(middle);
}

void put(Node* node, int key) {
    int i = place(node, key);
    if (has(node, i, key)) return;
    if (node->kids.empty()) {
        node->keys.insert(node->keys.begin() + i, key);
        return;
    }
    put(node->kids[i], key);
    if (int(node->kids[i]->keys.size()) > MOST) split(node, i);
}

// Child i has too few keys. Borrows one, or joins it with a neighbour.
void repair(Node* parent, int i) {
    Node* child = parent->kids[i];
    Node* left = i > 0 ? parent->kids[i - 1] : nullptr;
    Node* right = i + 1 < int(parent->kids.size()) ? parent->kids[i + 1] : nullptr;
    if (left && int(left->keys.size()) > LEAST) {            // borrow from the left
        child->keys.insert(child->keys.begin(), parent->keys[i - 1]);
        parent->keys[i - 1] = left->keys.back();
        left->keys.pop_back();
        if (!left->kids.empty()) {
            child->kids.insert(child->kids.begin(), left->kids.back());
            left->kids.pop_back();
        }
    } else if (right && int(right->keys.size()) > LEAST) {   // borrow from the right
        child->keys.push_back(parent->keys[i]);
        parent->keys[i] = right->keys.front();
        right->keys.erase(right->keys.begin());
        if (!right->kids.empty()) {
            child->kids.push_back(right->kids.front());
            right->kids.erase(right->kids.begin());
        }
    } else {                                                 // join two children
        i = max(i - 1, 0);
        left = parent->kids[i];
        right = parent->kids[i + 1];
        left->keys.push_back(parent->keys[i]);
        left->keys.insert(left->keys.end(), right->keys.begin(), right->keys.end());
        left->kids.insert(left->kids.end(), right->kids.begin(), right->kids.end());
        parent->keys.erase(parent->keys.begin() + i);
        parent->kids.erase(parent->kids.begin() + i + 1);
        delete right;
    }
}

void removeKey(Node* node, int key) {
    int i = place(node, key);
    if (node->kids.empty()) {
        if (has(node, i, key)) node->keys.erase(node->keys.begin() + i);
        return;
    }
    if (has(node, i, key)) {                                 // the next larger key takes its place
        Node* leaf = node->kids[i + 1];
        while (!leaf->kids.empty()) leaf = leaf->kids[0];
        node->keys[i] = key = leaf->keys[0];
        i++;                                                 // and is taken out below
    }
    removeKey(node->kids[i], key);
    if (int(node->kids[i]->keys.size()) < LEAST) repair(node, i);
}

// Adds all keys to found, in sorted order.
void inOrder(const Node* node, vector<int>& found) {
    for (int i = 0; i < int(node->keys.size()); i++) {
        if (!node->kids.empty()) inOrder(node->kids[i], found);
        found.push_back(node->keys[i]);
    }
    if (!node->kids.empty()) inOrder(node->kids.back(), found);
}

struct BTree {
    Node* root = new Node;

    bool search(int key) const {
        const Node* node = root;
        while (true) {
            int i = place(node, key);
            if (has(node, i, key)) return true;
            if (node->kids.empty()) return false;
            node = node->kids[i];
        }
    }

    void insert(int key) {
        put(root, key);
        if (int(root->keys.size()) > MOST) {                 // the tree grows at the top
            root = new Node{{}, {root}};
            split(root, 0);
        }
    }

    void erase(int key) {
        removeKey(root, key);
        if (root->keys.empty() && !root->kids.empty()) {     // the root is used up
            Node* old = root;
            root = root->kids[0];
            delete old;
        }
    }

    vector<int> keys() const {
        vector<int> found;
        inOrder(root, found);
        return found;
    }
};

int main() {
    BTree tree;
    for (int key : {50, 30, 70, 20, 40, 60, 80}) tree.insert(key);
    tree.erase(30);
    for (int key : tree.keys()) cout << key << ' ';                    // 20 40 50 60 70 80
    cout << '\n' << (tree.search(40) ? "found" : "missing") << '\n';   // found
    cout << (tree.search(30) ? "found" : "missing") << '\n';           // missing
}
