#include <iostream>
#include <vector>
using namespace std;

const int MOST = 3;                      // keys in one node

struct Node {
    vector<int> keys;
    vector<Node*> links;                 // always one more link than keys
    Node(int key) : keys{key}, links{nullptr, nullptr} {}
};

// How many keys of node are smaller than key? That is also the link to follow.
int place(const Node* node, int key) {
    int i = 0;
    while (i < int(node->keys.size()) && node->keys[i] < key) i++;
    return i;
}

bool has(const Node* node, int i, int key) {
    return i < int(node->keys.size()) && node->keys[i] == key;
}

int largest(const Node* node) {
    while (node->links.back()) node = node->links.back();
    return node->keys.back();
}

// Takes key out of the tree below node. Returns what is left of that tree.
Node* removeKey(Node* node, int key) {
    if (!node) return nullptr;
    int i = place(node, key);
    if (!has(node, i, key)) {
        node->links[i] = removeKey(node->links[i], key);
    } else if (node->links[i] && node->links[i + 1]) {       // nodes on both sides
        node->keys[i] = largest(node->links[i]);
        node->links[i] = removeKey(node->links[i], node->keys[i]);
    } else {
        int unused = node->links[i] ? i + 1 : i;
        node->keys.erase(node->keys.begin() + i);
        node->links.erase(node->links.begin() + unused);
    }
    if (!node->keys.empty()) return node;
    Node* rest = node->links[0];
    delete node;
    return rest;
}

// Adds all keys to found, in sorted order.
void inOrder(const Node* node, vector<int>& found) {
    if (!node) return;
    inOrder(node->links[0], found);
    for (int i = 0; i < int(node->keys.size()); i++) {
        found.push_back(node->keys[i]);
        inOrder(node->links[i + 1], found);
    }
}

struct MultiWayTree {
    Node* root = nullptr;

    bool search(int key) const {
        const Node* node = root;
        while (node) {
            int i = place(node, key);
            if (has(node, i, key)) return true;
            node = node->links[i];
        }
        return false;
    }

    void insert(int key) {
        if (!root) root = new Node(key);
        Node* node = root;
        while (true) {
            int i = place(node, key);
            if (has(node, i, key)) return;
            if (!node->links[i]) {
                if (int(node->keys.size()) < MOST) {         // there is room in this node
                    node->keys.insert(node->keys.begin() + i, key);
                    node->links.insert(node->links.begin() + i, nullptr);
                    return;
                }
                node->links[i] = new Node(key);
            }
            node = node->links[i];
        }
    }

    void erase(int key) { root = removeKey(root, key); }

    vector<int> keys() const {
        vector<int> found;
        inOrder(root, found);
        return found;
    }
};

int main() {
    MultiWayTree tree;
    for (int key : {50, 30, 70, 20, 40, 60, 80}) tree.insert(key);
    tree.erase(30);
    for (int key : tree.keys()) cout << key << ' ';                    // 20 40 50 60 70 80
    cout << '\n' << (tree.search(40) ? "found" : "missing") << '\n';   // found
    cout << (tree.search(30) ? "found" : "missing") << '\n';           // missing
}
