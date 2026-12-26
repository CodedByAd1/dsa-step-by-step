#include <iostream>
#include <memory>
#include <vector>
using namespace std;

struct Node {
    int value;
    unique_ptr<Node> left, right;        // these free the tree when it is no longer needed
    Node(int v) : value(v) {}
};

// Adds value below node.
void insert(unique_ptr<Node>& node, int value) {
    if (!node) node = make_unique<Node>(value);
    else if (value < node->value) insert(node->left, value);
    else insert(node->right, value);     // equal numbers go right, so they keep their order
}

// Writes the numbers below node to out, smallest first.
void walk(const unique_ptr<Node>& node, vector<int>& out) {
    if (!node) return;
    walk(node->left, out);
    out.push_back(node->value);
    walk(node->right, out);
}

// Sorts a in place.
void treeSort(vector<int>& a) {
    unique_ptr<Node> root;
    for (int value : a) insert(root, value);
    a.clear();
    walk(root, a);
}

int main() {
    vector<int> numbers = {42, 17, 68, 25, 91, 8};
    treeSort(numbers);
    for (int n : numbers) cout << n << ' ';   // 8 17 25 42 68 91
}
