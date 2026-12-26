#include <iostream>
#include <string>
#include <unordered_map>
using namespace std;

struct Node {
    char key;
    Node* left = nullptr;
    Node* right = nullptr;
};

struct Builder {
    const string& order;                     // preorder or postorder
    unordered_map<char, int> place;          // where each name is in inorder: no searching, no copying
    int next;                                // the place of the next root in order

    Builder(const string& order, const string& inorder, int first) : order(order), next(first) {
        for (int i = 0; i < int(inorder.size()); i++) place[inorder[i]] = i;
    }

    // Builds the part of inorder from low up to, but not including, high.
    Node* down(int low, int high) {
        if (low == high) return nullptr;
        Node* root = new Node{order[next++]};
        int at = place[root->key];
        root->left = down(low, at);
        root->right = down(at + 1, high);
        return root;
    }

    Node* up(int low, int high) {
        if (low == high) return nullptr;
        Node* root = new Node{order[next--]};
        int at = place[root->key];
        root->right = up(at + 1, high);
        root->left = up(low, at);
        return root;
    }
};

Node* fromPreorder(const string& preorder, const string& inorder) {
    return Builder(preorder, inorder, 0).down(0, int(inorder.size()));
}

Node* fromPostorder(const string& postorder, const string& inorder) {
    int n = int(inorder.size());
    return Builder(postorder, inorder, n - 1).up(0, n);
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
