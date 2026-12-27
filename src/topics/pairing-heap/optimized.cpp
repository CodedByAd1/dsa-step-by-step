#include <iostream>
#include <map>
#include <stdexcept>
#include <utility>
#include <vector>
using namespace std;

struct Node {
    int key;
    Node* child = nullptr;                   // the first child
    Node* next = nullptr;                    // the next brother or sister
    Node* previous = nullptr;                // the one before it, or the parent of a first child
    explicit Node(int k) : key(k) {}
};

// The larger root becomes the first child of the smaller one.
Node* link(Node* a, Node* b) {
    if (!a || !b) return a ? a : b;
    if (b->key < a->key) swap(a, b);
    b->next = a->child;
    if (b->next) b->next->previous = b;
    b->previous = a;
    a->child = b;
    return a;
}

// Children form a linked list, so a node is cut off in O(1), however many there are.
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
        vector<Node*> pairs;
        for (Node* tree = root->child; tree;) {          // first walk: link them two by two
            Node* second = tree->next;
            Node* rest = second ? second->next : nullptr;
            tree->next = tree->previous = nullptr;
            if (second) second->next = second->previous = nullptr;
            pairs.push_back(link(tree, second));
            tree = rest;
        }
        delete root;
        root = nullptr;
        for (; !pairs.empty(); pairs.pop_back()) {       // second walk: link all pairs, from the back
            root = link(pairs.back(), root);
        }
        return answer;
    }

    void lowerKey(Node* node, int newKey) {
        if (newKey > node->key) throw invalid_argument("the new key is larger");
        node->key = newKey;
        if (node == root) return;
        if (node->previous->child == node) node->previous->child = node->next;   // a first child
        else node->previous->next = node->next;
        if (node->next) node->next->previous = node->previous;
        node->next = node->previous = nullptr;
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
