#include <algorithm>
#include <iostream>
#include <stdexcept>
#include <utility>
#include <vector>
using namespace std;

struct Node {
    int key;
    Node* parent = nullptr;
    vector<Node*> children;              // children[d] has degree d
    explicit Node(int k) : key(k) {}
};
using Row = vector<Node*>;               // row[d] is the tree of degree d, or nullptr

// Makes one tree of degree d + 1 from two trees of degree d.
Node* link(Node* a, Node* b) {
    if (b->key < a->key) swap(a, b);
    a->children.push_back(b);
    b->parent = a;
    return a;
}

// Adds two rows of trees like two binary numbers.
Row merge(const Row& a, const Row& b) {
    Row result;
    Node* carry = nullptr;
    for (size_t d = 0; d <= max(a.size(), b.size()); d++) {
        Row same;
        if (d < a.size() && a[d]) same.push_back(a[d]);
        if (d < b.size() && b[d]) same.push_back(b[d]);
        if (carry) same.push_back(carry);
        carry = nullptr;
        if (same.size() >= 2) {
            carry = link(same[same.size() - 2], same.back());
            same.resize(same.size() - 2);
        }
        result.push_back(same.empty() ? nullptr : same[0]);
    }
    while (!result.empty() && !result.back()) result.pop_back();
    return result;
}

struct BinomialHeap {
    Row trees;

    BinomialHeap() = default;
    BinomialHeap(const BinomialHeap&) = delete;   // a copy would free the same nodes twice
    ~BinomialHeap() { while (!isEmpty()) removeSmallest(); }

    bool isEmpty() const { return trees.empty(); }

    void insert(int key) { trees = merge(trees, {new Node(key)}); }

    int smallest() const { return smallestRoot()->key; }

    int removeSmallest() {
        Node* root = smallestRoot();
        int answer = root->key;
        trees[root->children.size()] = nullptr;
        for (Node* child : root->children) child->parent = nullptr;
        trees = merge(trees, root->children);
        delete root;
        return answer;
    }

    // Takes over all keys of another heap.
    void mergeWith(BinomialHeap& other) {
        trees = merge(trees, other.trees);
        other.trees.clear();
    }

    // Replaces a key by a smaller one. Searching for it is the slow part, O(n).
    void lowerKey(int key, int newKey) {
        Node* node = find(key, trees);
        if (!node || newKey > key) throw invalid_argument("no such key, or the new key is larger");
        node->key = newKey;
        while (node->parent && node->key < node->parent->key) {
            swap(node->key, node->parent->key);
            node = node->parent;
        }
    }

private:
    Node* smallestRoot() const {
        Node* best = nullptr;
        for (Node* tree : trees) {
            if (tree && (!best || tree->key < best->key)) best = tree;
        }
        if (!best) throw underflow_error("the heap is empty");
        return best;
    }

    static Node* find(int key, const Row& nodes) {
        for (Node* node : nodes) {
            if (!node) continue;
            if (node->key == key) return node;
            if (Node* found = find(key, node->children)) return found;
        }
        return nullptr;
    }
};

int main() {
    BinomialHeap heap;
    for (int key : {24, 10, 37, 19, 6}) heap.insert(key);
    heap.lowerKey(37, 3);
    while (!heap.isEmpty()) cout << heap.removeSmallest() << ' ';   // 3 6 10 19 24
}
