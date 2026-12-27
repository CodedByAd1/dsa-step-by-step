#include <algorithm>
#include <iostream>
#include <map>
#include <stdexcept>
#include <utility>
#include <vector>
using namespace std;

struct Node {
    int key;
    Node* parent = nullptr;
    vector<Node*> children;
    explicit Node(int k) : key(k) {}
};

// The larger root becomes a child of the smaller one.
Node* link(Node* a, Node* b) {
    if (!a || !b) return a ? a : b;
    if (b->key < a->key) swap(a, b);
    a->children.push_back(b);
    b->parent = a;
    return a;
}

// Makes one tree from a row of trees, in two walks.
Node* linkAll(const vector<Node*>& trees) {
    vector<Node*> pairs;
    for (size_t i = 0; i < trees.size(); i += 2) {       // first walk: link them two by two
        pairs.push_back(link(trees[i], i + 1 < trees.size() ? trees[i + 1] : nullptr));
    }
    Node* root = nullptr;
    for (; !pairs.empty(); pairs.pop_back()) {           // second walk: link all pairs, from the back
        root = link(pairs.back(), root);
    }
    return root;
}

struct PairingHeap {
    Node* root = nullptr;

    PairingHeap() = default;
    PairingHeap(const PairingHeap&) = delete;            // a copy would free the same nodes twice
    ~PairingHeap() { while (!isEmpty()) removeSmallest(); }

    bool isEmpty() const { return !root; }

    // Returns the node, because lowerKey needs it.
    Node* insert(int key) {
        Node* node = new Node(key);
        root = link(root, node);
        return node;
    }

    int smallest() const {
        if (!root) throw underflow_error("the heap is empty");
        return root->key;
    }

    int removeSmallest() {
        int answer = smallest();
        Node* old = root;
        for (Node* child : old->children) child->parent = nullptr;
        root = linkAll(old->children);
        delete old;
        return answer;
    }

    void lowerKey(Node* node, int newKey) {
        if (newKey > node->key) throw invalid_argument("the new key is larger");
        node->key = newKey;
        if (!node->parent) return;
        vector<Node*>& siblings = node->parent->children;
        siblings.erase(find(siblings.begin(), siblings.end(), node));
        node->parent = nullptr;
        root = link(root, node);
    }

    // Takes over all keys of another heap.
    void mergeWith(PairingHeap& other) {
        root = link(root, other.root);
        other.root = nullptr;
    }
};

int main() {
    PairingHeap heap;
    map<int, Node*> nodes;
    for (int key : {4, 19, 11, 32, 25}) nodes[key] = heap.insert(key);
    heap.lowerKey(nodes[32], 2);
    while (!heap.isEmpty()) cout << heap.removeSmallest() << ' ';   // 2 4 11 19 25
}
