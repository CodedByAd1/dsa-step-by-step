#include <algorithm>
#include <iostream>
#include <queue>
using namespace std;

struct Node {
    char key;
    Node* left = nullptr;
    Node* right = nullptr;
};

// How many nodes are there?
int countNodes(Node* node) {
    return node ? 1 + countNodes(node->left) + countNodes(node->right) : 0;
}

// How many nodes have no children?
int leaves(Node* node) {
    if (!node) return 0;
    if (!node->left && !node->right) return 1;
    return leaves(node->left) + leaves(node->right);
}

// Links on the longest way down. An empty tree has height -1.
int height(Node* node) {
    return node ? 1 + max(height(node->left), height(node->right)) : -1;
}

// Does every node have no children or two?
bool isFull(Node* node) {
    if (!node) return true;
    if (!node->left != !node->right) return false;
    return isFull(node->left) && isFull(node->right);
}

// Is there no gap when the places are read level by level?
bool isComplete(Node* root) {
    queue<Node*> line;
    line.push(root);
    bool gap = false;
    while (!line.empty()) {
        Node* node = line.front();
        line.pop();
        if (!node) {
            gap = true;
        } else if (gap) {
            return false;                // a node after a gap
        } else {
            line.push(node->left);
            line.push(node->right);
        }
    }
    return true;
}

// The extended tree has a square in every empty place.
int extendedSquares(Node* node) {
    return node ? extendedSquares(node->left) + extendedSquares(node->right) : 1;
}

int main() {
    Node d{'D'}, e{'E'}, c{'C'};
    Node b{'B', &d, &e};
    Node a{'A', &b, &c};
    cout << countNodes(&a) << ' ' << leaves(&a) << ' ' << height(&a) << '\n';       // 5 3 2
    cout << boolalpha << isFull(&a) << ' ' << isComplete(&a) << '\n';               // true true
    cout << extendedSquares(&a) << '\n';                                            // 6
}
