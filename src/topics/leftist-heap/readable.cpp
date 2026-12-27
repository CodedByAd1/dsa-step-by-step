#include <iostream>
#include <memory>
#include <stdexcept>
#include <utility>
using namespace std;

struct Node {
    int key;
    int rank = 1;                    // steps to the right until a place is empty
    unique_ptr<Node> left, right;
    explicit Node(int k) : key(k) {}
};

int rankOf(const unique_ptr<Node>& node) { return node ? node->rank : 0; }

// Joins two heaps and returns the root of the result.
unique_ptr<Node> merge(unique_ptr<Node> a, unique_ptr<Node> b) {
    if (!a) return b;
    if (!b) return a;
    if (b->key < a->key) swap(a, b);                    // the smaller root stays on top
    a->right = merge(move(a->right), move(b));
    if (rankOf(a->left) < rankOf(a->right)) swap(a->left, a->right);   // keep the right side short
    a->rank = rankOf(a->right) + 1;
    return a;
}

struct LeftistHeap {
    unique_ptr<Node> root;

    ~LeftistHeap() { while (!isEmpty()) removeSmallest(); }   // one by one, because the left side can be long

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
    void mergeWith(LeftistHeap& other) { root = merge(move(root), move(other.root)); }
};

int main() {
    LeftistHeap first, second;
    for (int key : {5, 21, 14}) first.insert(key);
    for (int key : {9, 3}) second.insert(key);
    first.mergeWith(second);
    while (!first.isEmpty()) cout << first.removeSmallest() << ' ';   // 3 5 9 14 21
}
