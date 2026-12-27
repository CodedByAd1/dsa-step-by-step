#include <iostream>
#include <map>
#include <stdexcept>
#include <unordered_set>
#include <utility>
using namespace std;

struct Node {
    int key;
    Node* parent = nullptr;
    unordered_set<Node*> children;           // a set, so that taking one out is quick
    bool marked = false;                     // true once it has lost a child
    explicit Node(int k) : key(k) {}
};

// Makes one tree from two trees of the same degree.
Node* link(Node* a, Node* b) {
    if (b->key < a->key) swap(a, b);
    a->children.insert(b);
    b->parent = a;
    b->marked = false;
    return a;
}

// Links trees of the same degree until all degrees are different.
unordered_set<Node*> tidyUp(const unordered_set<Node*>& trees) {
    map<size_t, Node*> seen;                 // degree -> the tree that has it
    for (Node* tree : trees) {
        while (seen.count(tree->children.size())) {
            size_t degree = tree->children.size();
            tree = link(seen[degree], tree);
            seen.erase(degree);
        }
        seen[tree->children.size()] = tree;
    }
    unordered_set<Node*> result;
    for (auto& entry : seen) result.insert(entry.second);
    return result;
}

struct FibonacciHeap {
    unordered_set<Node*> trees;
    Node* least = nullptr;                   // the root with the smallest key

    FibonacciHeap() = default;
    FibonacciHeap(const FibonacciHeap&) = delete;   // a copy would free the same nodes twice
    ~FibonacciHeap() { while (!isEmpty()) removeSmallest(); }

    bool isEmpty() const { return !least; }

    // Returns the node, because lowerKey needs it.
    Node* insert(int key) {
        Node* node = new Node(key);
        trees.insert(node);
        if (!least || key < least->key) least = node;
        return node;
    }

    int smallest() const {
        if (!least) throw underflow_error("the heap is empty");
        return least->key;
    }

    int removeSmallest() {
        int answer = smallest();
        trees.erase(least);
        for (Node* child : least->children) {
            child->parent = nullptr;
            child->marked = false;
            trees.insert(child);
        }
        delete least;
        trees = tidyUp(trees);
        least = nullptr;
        for (Node* tree : trees) {
            if (!least || tree->key < least->key) least = tree;
        }
        return answer;
    }

    void lowerKey(Node* node, int newKey) {
        if (newKey > node->key) throw invalid_argument("the new key is larger");
        node->key = newKey;
        if (node->parent && newKey < node->parent->key) cut(node);
        if (newKey < least->key) least = node;
    }

    // Takes over all keys of another heap.
    void mergeWith(FibonacciHeap& other) {
        trees.insert(other.trees.begin(), other.trees.end());
        if (!least || (other.least && other.least->key < least->key)) least = other.least;
        other.trees.clear();
        other.least = nullptr;
    }

private:
    // Makes the node a root. A parent that loses its second child is cut off too.
    void cut(Node* node) {
        Node* parent = node->parent;
        parent->children.erase(node);
        node->parent = nullptr;
        node->marked = false;
        trees.insert(node);
        if (!parent->parent) return;
        if (parent->marked) cut(parent);
        else parent->marked = true;
    }
};

int main() {
    FibonacciHeap heap;
    map<int, Node*> nodes;
    for (int key : {3, 10, 24, 17, 30, 26}) nodes[key] = heap.insert(key);
    cout << heap.removeSmallest() << ' ';                           // 3
    heap.lowerKey(nodes[26], 5);
    heap.lowerKey(nodes[30], 12);
    while (!heap.isEmpty()) cout << heap.removeSmallest() << ' ';   // 5 10 12 17 24
}
