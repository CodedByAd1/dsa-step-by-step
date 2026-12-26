#include <iostream>
#include <queue>
#include <string>
using namespace std;

struct Node {
    char key;
    Node* left = nullptr;
    Node* right = nullptr;
};

void preorder(Node* node, string& found) {
    if (!node) return;
    found += node->key;
    preorder(node->left, found);
    preorder(node->right, found);
}

void inorder(Node* node, string& found) {
    if (!node) return;
    inorder(node->left, found);
    found += node->key;
    inorder(node->right, found);
}

void postorder(Node* node, string& found) {
    if (!node) return;
    postorder(node->left, found);
    postorder(node->right, found);
    found += node->key;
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
