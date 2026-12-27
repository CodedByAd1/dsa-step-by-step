#include <functional>
#include <iostream>
#include <queue>
#include <stdexcept>
#include <vector>
using namespace std;

// Whether a key is there, and how many keys were looked at.
struct Result { bool found; int looked; };

// Knows the smallest key at once, but nothing about the order of the others.
struct Heap : priority_queue<int, vector<int>, greater<int>> {
    int removeSmallest() {
        if (empty()) throw underflow_error("the heap is empty");
        int answer = top();
        pop();
        return answer;
    }

    Result search(int key) const {
        int looked = 0;
        for (int other : c) {                // c is the list inside a priority_queue
            looked++;
            if (other == key) return {true, looked};
        }
        return {false, looked};
    }
};

struct Node {
    int key;
    Node* left = nullptr;
    Node* right = nullptr;
    explicit Node(int k) : key(k) {}
};

// Smaller keys are on the left, the others on the right.
struct SearchTree {
    Node* root = nullptr;

    SearchTree() = default;
    SearchTree(const SearchTree&) = delete;  // a copy would free the same nodes twice
    ~SearchTree() { while (root) removeSmallest(); }

    void insert(int key) {
        Node** place = &root;
        while (*place) place = key < (*place)->key ? &(*place)->left : &(*place)->right;
        *place = new Node(key);
    }

    int removeSmallest() {
        if (!root) throw underflow_error("the tree is empty");
        Node** place = &root;
        while ((*place)->left) place = &(*place)->left;
        Node* old = *place;
        int answer = old->key;
        *place = old->right;                 // its right child moves up
        delete old;
        return answer;
    }

    Result search(int key) const {
        int looked = 0;
        for (Node* node = root; node; node = key < node->key ? node->left : node->right) {
            looked++;
            if (key == node->key) return {true, looked};
        }
        return {false, looked};
    }
};

int main() {
    Heap heap;
    SearchTree tree;
    for (int key : {42, 20, 66, 11, 31, 55, 78, 25, 37, 60}) {
        heap.push(key);
        tree.insert(key);
    }
    cout << "heap looked at " << heap.search(37).looked << ", ";
    cout << "tree at " << tree.search(37).looked << ". ";
    cout << "Smallest: " << heap.removeSmallest() << ' ' << tree.removeSmallest();   // 9 keys, 4 keys, 11 11
}
