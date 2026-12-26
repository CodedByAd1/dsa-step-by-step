#include <iostream>
#include <string>
using namespace std;

struct Node {
    char key;
    Node* left = nullptr;
    Node* right = nullptr;
};

// next is the place of the next root in preorder.
Node* buildDown(const string& preorder, int& next, const string& part) {
    if (part.empty()) return nullptr;
    Node* root = new Node{preorder[next++]};
    size_t at = part.find(root->key);
    root->left = buildDown(preorder, next, part.substr(0, at));
    root->right = buildDown(preorder, next, part.substr(at + 1));
    return root;
}

// next is the place of the last unused root in postorder.
Node* buildUp(const string& postorder, int& next, const string& part) {
    if (part.empty()) return nullptr;
    Node* root = new Node{postorder[next--]};
    size_t at = part.find(root->key);
    root->right = buildUp(postorder, next, part.substr(at + 1));         // backwards, the right side comes first
    root->left = buildUp(postorder, next, part.substr(0, at));
    return root;
}

Node* fromPreorder(const string& preorder, const string& inorder) {
    int next = 0;
    return buildDown(preorder, next, inorder);
}

Node* fromPostorder(const string& postorder, const string& inorder) {
    int next = int(postorder.size()) - 1;
    return buildUp(postorder, next, inorder);
}

string preorder(Node* node) {
    return node ? node->key + preorder(node->left) + preorder(node->right) : "";
}

string postorder(Node* node) {
    return node ? postorder(node->left) + postorder(node->right) + node->key : "";
}

int main() {
    cout << postorder(fromPreorder("ABDEHCFG", "DBHEAFCG")) << '\n';     // DHEBFGCA
    cout << preorder(fromPostorder("DHEBFGCA", "DBHEAFCG")) << '\n';     // ABDEHCFG
}
