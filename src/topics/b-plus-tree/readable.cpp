#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

const int DEGREE = 4;                    // the most children of a node. Try 3 to 6.
const int MOST = DEGREE - 1;             // keys in one node

struct Node {
    vector<int> keys;                    // in a leaf the real keys, above it only guides
    vector<Node*> kids;                  // empty in a leaf
    Node* next = nullptr;                // the next leaf
    bool isLeaf() const { return kids.empty(); }
    int least() const { return isLeaf() ? DEGREE / 2 : (DEGREE + 1) / 2 - 1; }
};

// Which child leads to key? Keys from a guide on are to its right.
int childFor(const Node* node, int key) {
    int i = 0;
    while (i < int(node->keys.size()) && node->keys[i] <= key) i++;
    return i;
}

// Child i has too many keys. Splits it in two.
void split(Node* parent, int i) {
    const int middle = DEGREE / 2;
    Node* child = parent->kids[i];
    Node* right = new Node;
    int up = child->keys[middle];
    if (child->isLeaf()) {                                   // a copy of the middle key goes up
        right->keys.assign(child->keys.begin() + middle, child->keys.end());
        right->next = child->next;
        child->next = right;
    } else {                                                 // the middle guide moves up
        right->keys.assign(child->keys.begin() + middle + 1, child->keys.end());
        right->kids.assign(child->kids.begin() + middle + 1, child->kids.end());
        child->kids.resize(middle + 1);
    }
    child->keys.resize(middle);
    parent->keys.insert(parent->keys.begin() + i, up);
    parent->kids.insert(parent->kids.begin() + i + 1, right);
}

void put(Node* node, int key) {
    if (node->isLeaf()) {
        auto at = lower_bound(node->keys.begin(), node->keys.end(), key);
        if (at == node->keys.end() || *at != key) node->keys.insert(at, key);
        return;
    }
    int i = childFor(node, key);
    put(node->kids[i], key);
    if (int(node->kids[i]->keys.size()) > MOST) split(node, i);
}

int takeFirst(vector<int>& keys) {
    int first = keys.front();
    keys.erase(keys.begin());
    return first;
}

int takeLast(vector<int>& keys) {
    int last = keys.back();
    keys.pop_back();
    return last;
}

// Child i has too few keys. Borrows one, or joins it with a neighbour.
void repair(Node* parent, int i) {
    Node* child = parent->kids[i];
    Node* left = i > 0 ? parent->kids[i - 1] : nullptr;
    Node* right = i + 1 < int(parent->kids.size()) ? parent->kids[i + 1] : nullptr;
    if (left && int(left->keys.size()) > child->least()) {           // borrow from the left
        int& guide = parent->keys[i - 1];
        if (child->isLeaf()) {
            guide = takeLast(left->keys);
            child->keys.insert(child->keys.begin(), guide);
        } else {
            child->keys.insert(child->keys.begin(), guide);
            child->kids.insert(child->kids.begin(), left->kids.back());
            left->kids.pop_back();
            guide = takeLast(left->keys);
        }
    } else if (right && int(right->keys.size()) > child->least()) {  // borrow from the right
        int& guide = parent->keys[i];
        if (child->isLeaf()) {
            child->keys.push_back(takeFirst(right->keys));
            guide = right->keys.front();
        } else {
            child->keys.push_back(guide);
            child->kids.push_back(right->kids.front());
            right->kids.erase(right->kids.begin());
            guide = takeFirst(right->keys);
        }
    } else {                                                         // join two children
        i = max(i - 1, 0);
        left = parent->kids[i];
        right = parent->kids[i + 1];
        if (!left->isLeaf()) left->keys.push_back(parent->keys[i]);
        left->keys.insert(left->keys.end(), right->keys.begin(), right->keys.end());
        left->kids.insert(left->kids.end(), right->kids.begin(), right->kids.end());
        left->next = right->next;
        parent->keys.erase(parent->keys.begin() + i);
        parent->kids.erase(parent->kids.begin() + i + 1);
        delete right;
    }
}

void removeKey(Node* node, int key) {
    if (node->isLeaf()) {
        auto at = find(node->keys.begin(), node->keys.end(), key);
        if (at != node->keys.end()) node->keys.erase(at);
        return;
    }
    int i = childFor(node, key);
    removeKey(node->kids[i], key);
    if (int(node->kids[i]->keys.size()) < node->kids[i]->least()) repair(node, i);
}

struct BPlusTree {
    Node* root = new Node;

    const Node* leafFor(int key) const {
        const Node* node = root;
        while (!node->isLeaf()) node = node->kids[childFor(node, key)];
        return node;
    }

    bool search(int key) const {
        const vector<int>& keys = leafFor(key)->keys;
        return find(keys.begin(), keys.end(), key) != keys.end();
    }

    void insert(int key) {
        put(root, key);
        if (int(root->keys.size()) > MOST) {                 // the tree grows at the top
            Node* old = root;
            root = new Node;
            root->kids = {old};
            split(root, 0);
        }
    }

    void erase(int key) {
        removeKey(root, key);
        if (root->keys.empty() && !root->isLeaf()) {         // the root is used up
            Node* old = root;
            root = root->kids[0];
            delete old;
        }
    }

    // All keys from key on, in sorted order. The leaves are linked, so this never goes back up.
    vector<int> keysFrom(int key) const {
        vector<int> found;
        for (const Node* leaf = leafFor(key); leaf; leaf = leaf->next) {
            for (int k : leaf->keys) if (k >= key) found.push_back(k);
        }
        return found;
    }
};

int main() {
    BPlusTree tree;
    for (int key : {50, 30, 70, 20, 40, 60, 80}) tree.insert(key);
    tree.erase(30);
    for (int key : tree.keysFrom(45)) cout << key << ' ';            // 50 60 70 80
    cout << '\n' << (tree.search(40) ? "found" : "missing") << '\n';         // found
    cout << (tree.search(30) ? "found" : "missing") << '\n';                 // missing
}
