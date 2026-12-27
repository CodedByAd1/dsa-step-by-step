#include <iostream>
#include <memory>
#include <stdexcept>
#include <utility>
using namespace std;

struct Node {
    int key;
    unique_ptr<Node> left, right;
    explicit Node(int k) : key(k) {}
};

// Joins two heaps and returns the root of the result.
unique_ptr<Node> merge(unique_ptr<Node> a, unique_ptr<Node> b) {
    if (!a) return b;
    if (!b) return a;
    if (b->key < a->key) swap(a, b);                    // the smaller root stays on top
    a->right = merge(move(a->right), move(b));
    swap(a->left, a->right);                            // always, without any check
    return a;
}

struct SkewHeap {
    unique_ptr<Node> root;

    ~SkewHeap() { while (!isEmpty()) removeSmallest(); }   // one by one, because the left side can be long

    bool isEmpty() const { return !root; }

    void insert(int key) { root = merge(move(root), make_unique<Node>(key)); }

    int smallest() const {
        if (!root) throw underflow_error("the heap is empty");
        return root->key;
    }

    int removeSmallest() {
        int answer = smallest();
        auto left = move(root->left), right = move(root->right);
        root = merge(move(left), move(right));
        return answer;
    }

    // Takes over all keys of another heap.
    void mergeWith(SkewHeap& other) { root = merge(move(root), move(other.root)); }
};

int main() {
    SkewHeap first, second;
    for (int key : {5, 21, 14}) first.insert(key);
    for (int key : {9, 3}) second.insert(key);
    first.mergeWith(second);
    while (!first.isEmpty()) cout << first.removeSmallest() << ' ';   // 3 5 9 14 21
}
