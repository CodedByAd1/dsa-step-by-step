#include <iostream>
#include <map>
#include <stdexcept>
#include <utility>
#include <vector>
using namespace std;

struct Node {
    int key;
    vector<Node*> children;
    explicit Node(int k) : key(k) {}
};

// Makes one tree from two trees of the same degree.
Node* link(Node* a, Node* b) {
    if (b->key < a->key) swap(a, b);
    a->children.push_back(b);
    return a;
}

// Links trees of the same degree until all degrees are different.
vector<Node*> tidyUp(const vector<Node*>& trees) {
    map<size_t, Node*> seen;                 // degree -> the tree that has it
    for (Node* tree : trees) {
        while (seen.count(tree->children.size())) {
            size_t degree = tree->children.size();
            tree = link(seen[degree], tree);
            seen.erase(degree);
        }
        seen[tree->children.size()] = tree;
    }
    vector<Node*> result;
    for (auto& entry : seen) result.push_back(entry.second);
    return result;
}

struct LazyBinomialHeap {
    vector<Node*> trees;
    Node* least = nullptr;                   // the root with the smallest key

    LazyBinomialHeap() = default;
    LazyBinomialHeap(const LazyBinomialHeap&) = delete;   // a copy would free the same nodes twice
    ~LazyBinomialHeap() { while (!isEmpty()) removeSmallest(); }

    bool isEmpty() const { return !least; }

    void insert(int key) {
        Node* node = new Node(key);
        trees.push_back(node);               // nothing is tidied up now
        if (!least || key < least->key) least = node;
    }

    int smallest() const {
        if (!least) throw underflow_error("the heap is empty");
        return least->key;
    }

    int removeSmallest() {
        int answer = smallest();
        vector<Node*> rest = least->children;
        for (Node* tree : trees) {
            if (tree != least) rest.push_back(tree);
        }
        delete least;
        trees = tidyUp(rest);
        least = nullptr;
        for (Node* tree : trees) {
            if (!least || tree->key < least->key) least = tree;
        }
        return answer;
    }

    // Takes over all keys of another heap.
    void mergeWith(LazyBinomialHeap& other) {
        trees.insert(trees.end(), other.trees.begin(), other.trees.end());
        if (!least || (other.least && other.least->key < least->key)) least = other.least;
        other.trees.clear();
        other.least = nullptr;
    }
};

int main() {
    LazyBinomialHeap first, second;
    for (int key : {24, 10, 37}) first.insert(key);
    for (int key : {19, 6}) second.insert(key);
    first.mergeWith(second);
    while (!first.isEmpty()) cout << first.removeSmallest() << ' ';   // 6 10 19 24 37
}
