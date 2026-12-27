#include <iostream>
#include <stdexcept>
#include <utility>
using namespace std;

struct Node {
    int key;
    Node* left = nullptr;
    Node* right = nullptr;
    explicit Node(int k) : key(k) {}
};

// Joins two heaps in one loop, from the top down.
// The right side can be long, so a function that calls itself could run out of stack.
// Each round hangs the smaller root in the free place. Its old left side moves to the
// right, and its left side becomes the next free place.
Node* merge(Node* a, Node* b) {
    Node* top = nullptr;
    Node** place = &top;                 // the free place
    while (a && b) {
        if (b->key < a->key) swap(a, b);
        *place = a;
        place = &a->left;
        Node* rest = a->right;           // still has to be merged with b
        a->right = a->left;
        a = rest;
    }
    *place = a ? a : b;
    return top;
}

struct SkewHeap {
    Node* root = nullptr;

    SkewHeap() = default;
    SkewHeap(const SkewHeap&) = delete;  // a copy would free the same nodes twice
    ~SkewHeap() { while (!isEmpty()) removeSmallest(); }

    bool isEmpty() const { return !root; }

    void insert(int key) { root = merge(root, new Node(key)); }

    int smallest() const {
        if (!root) throw underflow_error("the heap is empty");
        return root->key;
    }

    int removeSmallest() {
        int answer = smallest();
        Node* old = root;
        root = merge(old->left, old->right);
        delete old;
        return answer;
    }

    // Takes over all keys of another heap.
    void mergeWith(SkewHeap& other) {
        root = merge(root, other.root);
        other.root = nullptr;
    }
};

int main() {
    SkewHeap first, second;
    for (int key : {5, 21, 14}) first.insert(key);
    for (int key : {9, 3}) second.insert(key);
    first.mergeWith(second);
    while (!first.isEmpty()) cout << first.removeSmallest() << ' ';   // 3 5 9 14 21
}
