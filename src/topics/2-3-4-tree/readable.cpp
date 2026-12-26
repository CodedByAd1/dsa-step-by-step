#include <iostream>
#include <vector>
using namespace std;

struct Node {
    vector<int> keys;                    // 1, 2 or 3 keys in sorted order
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

int largest(const Node* node) {
    while (!node->kids.empty()) node = node->kids.back();
    return node->keys.back();
}

int smallest(const Node* node) {
    while (!node->kids.empty()) node = node->kids.front();
    return node->keys.front();
}

// Splits child i, which has 3 keys. Its middle key goes up.
void split(Node* parent, int i) {
    Node* child = parent->kids[i];
    Node* right = new Node{{child->keys[2]}, {}};
    if (!child->kids.empty()) {
        right->kids.assign(child->kids.begin() + 2, child->kids.end());
        child->kids.resize(2);
    }
    parent->keys.insert(parent->keys.begin() + i, child->keys[1]);
    parent->kids.insert(parent->kids.begin() + i + 1, right);
    child->keys.resize(1);
}

// Joins children i and i + 1, with the key between them.
Node* join(Node* parent, int i) {
    Node* left = parent->kids[i];
    Node* right = parent->kids[i + 1];
    left->keys.push_back(parent->keys[i]);
    left->keys.insert(left->keys.end(), right->keys.begin(), right->keys.end());
    left->kids.insert(left->kids.end(), right->kids.begin(), right->kids.end());
    parent->keys.erase(parent->keys.begin() + i);
    parent->kids.erase(parent->kids.begin() + i + 1);
    delete right;
    return left;
}

// Returns child i, after making sure that it has 2 keys or more.
Node* grow(Node* parent, int i) {
    Node* child = parent->kids[i];
    if (child->keys.size() > 1) return child;
    Node* left = i > 0 ? parent->kids[i - 1] : nullptr;
    Node* right = i + 1 < int(parent->kids.size()) ? parent->kids[i + 1] : nullptr;
    if (left && left->keys.size() > 1) {                     // borrow from the left
        child->keys.insert(child->keys.begin(), parent->keys[i - 1]);
        parent->keys[i - 1] = left->keys.back();
        left->keys.pop_back();
        if (!left->kids.empty()) {
            child->kids.insert(child->kids.begin(), left->kids.back());
            left->kids.pop_back();
        }
        return child;
    }
    if (right && right->keys.size() > 1) {                   // borrow from the right
        child->keys.push_back(parent->keys[i]);
        parent->keys[i] = right->keys.front();
        right->keys.erase(right->keys.begin());
        if (!right->kids.empty()) {
            child->kids.push_back(right->kids.front());
            right->kids.erase(right->kids.begin());
        }
        return child;
    }
    return join(parent, left ? i - 1 : i);
}

// Takes key out of the tree below node. Only the root may have a single key here.
void removeKey(Node* node, int key) {
    int i = place(node, key);
    if (node->kids.empty()) {
        if (has(node, i, key)) node->keys.erase(node->keys.begin() + i);
    } else if (!has(node, i, key)) {
        removeKey(grow(node, i), key);
    } else if (node->kids[i]->keys.size() > 1) {             // the next smaller key takes its place
        node->keys[i] = largest(node->kids[i]);
        removeKey(node->kids[i], node->keys[i]);
    } else if (node->kids[i + 1]->keys.size() > 1) {         // the next larger key takes its place
        node->keys[i] = smallest(node->kids[i + 1]);
        removeKey(node->kids[i + 1], node->keys[i]);
    } else {
        removeKey(join(node, i), key);
    }
}

// Adds all keys to found, in sorted order.
void inOrder(const Node* node, vector<int>& found) {
    for (int i = 0; i < int(node->keys.size()); i++) {
        if (!node->kids.empty()) inOrder(node->kids[i], found);
        found.push_back(node->keys[i]);
    }
    if (!node->kids.empty()) inOrder(node->kids.back(), found);
}

struct Tree234 {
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
        if (root->keys.size() == 3) {                        // the tree grows at the top
            root = new Node{{}, {root}};
            split(root, 0);
        }
        Node* node = root;
        while (true) {
            int i = place(node, key);
            if (has(node, i, key)) return;
            if (node->kids.empty()) {
                node->keys.insert(node->keys.begin() + i, key);      // a leaf, and it has room
                return;
            }
            if (node->kids[i]->keys.size() == 3) split(node, i);     // now look at this node again
            else node = node->kids[i];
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
    Tree234 tree;
    for (int key : {50, 30, 70, 20, 40, 60, 80}) tree.insert(key);
    tree.erase(30);
    for (int key : tree.keys()) cout << key << ' ';                    // 20 40 50 60 70 80
    cout << '\n' << (tree.search(40) ? "found" : "missing") << '\n';   // found
    cout << (tree.search(30) ? "found" : "missing") << '\n';           // missing
}
