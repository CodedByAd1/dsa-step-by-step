#include <iostream>
#include <vector>
using namespace std;

struct Node {
    int key;
    Node* left = nullptr;
    Node* right = nullptr;
    bool leftIsThread = false;
    bool rightIsThread = false;
};

// before is the last node that was visited.
void visit(Node* node, Node*& before) {
    if (node->left) {
        visit(node->left, before);
    } else {
        node->left = before;
        node->leftIsThread = true;
    }
    if (before && !before->right) {
        before->right = node;
        before->rightIsThread = true;
    }
    before = node;
    if (node->right) visit(node->right, before);
}

// Fills the empty links with threads to the neighbours in inorder.
void addThreads(Node* root) {
    if (!root) return;
    Node* before = nullptr;
    visit(root, before);
    before->rightIsThread = true;            // the last thread leads nowhere
}

Node* leftmost(Node* node) {
    while (node->left && !node->leftIsThread) node = node->left;
    return node;
}

// Walks through the tree without recursion and without a stack.
vector<int> inorder(Node* root) {
    vector<int> found;
    Node* node = root ? leftmost(root) : nullptr;
    while (node) {
        found.push_back(node->key);
        node = node->rightIsThread ? node->right : leftmost(node->right);
    }
    return found;
}

int main() {
    Node n20{20}, n40{40}, n60{60}, n80{80};
    Node n30{30, &n20, &n40}, n70{70, &n60, &n80};
    Node root{50, &n30, &n70};
    addThreads(&root);
    for (int key : inorder(&root)) cout << key << ' ';       // 20 30 40 50 60 70 80
    cout << '\n';
}
