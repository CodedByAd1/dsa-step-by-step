#include <algorithm>
#include <iostream>
#include <queue>
#include <string>
#include <vector>
using namespace std;

struct Node {
    char key;
    Node* left = nullptr;
    Node* right = nullptr;
};

// Each traversal keeps its own stack, so even a very deep tree cannot use up the call stack.
void preorder(Node* root, string& found) {
    vector<Node*> stack{root};
    while (!stack.empty()) {
        Node* node = stack.back();
        stack.pop_back();
        if (!node) continue;
        found += node->key;
        stack.push_back(node->right);
        stack.push_back(node->left);             // on top, so it comes first
    }
}

void inorder(Node* root, string& found) {
    vector<Node*> stack;
    Node* node = root;
    while (node || !stack.empty()) {
        for (; node; node = node->left) stack.push_back(node);           // go left as far as possible
        node = stack.back();
        stack.pop_back();
        found += node->key;
        node = node->right;
    }
}

void postorder(Node* root, string& found) {
    size_t start = found.size();
    vector<Node*> stack{root};
    while (!stack.empty()) {
        Node* node = stack.back();
        stack.pop_back();
        if (!node) continue;
        found += node->key;
        stack.push_back(node->left);
        stack.push_back(node->right);
    }
    reverse(found.begin() + start, found.end());     // node, right, left backwards is left, right, node
}

void levelOrder(Node* root, string& found) {
    queue<Node*> line;
    if (root) line.push(root);
    while (!line.empty()) {
        Node* node = line.front();
        line.pop();
        found += node->key;
        if (node->left) line.push(node->left);
        if (node->right) line.push(node->right);
    }
}

int main() {
    Node d{'D'}, e{'E'}, c{'C'};
    Node b{'B', &d, &e};
    Node a{'A', &b, &c};
    string pre, in, post, level;
    preorder(&a, pre);
    inorder(&a, in);
    postorder(&a, post);
    levelOrder(&a, level);
    cout << pre << ' ' << in << ' ' << post << ' ' << level << '\n';     // ABDEC DBEAC DEBCA ABCDE
}
