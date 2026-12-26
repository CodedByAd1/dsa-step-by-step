#include <iostream>
#include <vector>
using namespace std;

struct Node {
    int key;
    Node* parent;
    Node* left = nullptr;
    Node* right = nullptr;
    bool red = true;                     // every new node starts red
};

bool isRed(Node* node) { return node && node->red; }         // an empty place counts as black

struct RedBlackTree {
    Node* root = nullptr;

    Node* search(int key) const {
        Node* node = root;
        while (node && node->key != key) node = key < node->key ? node->left : node->right;
        return node;
    }

    // Hangs next in the place where old is now.
    void replace(Node* old, Node* next) {
        Node* parent = old->parent;
        if (!parent) root = next;
        else if (parent->left == old) parent->left = next;
        else parent->right = next;
        if (next) next->parent = parent;
    }

    // One rotation. node goes up, and its parent becomes its child.
    void rotateUp(Node* node) {
        Node* parent = node->parent;
        Node* middle;
        replace(parent, node);
        if (parent->left == node) {
            middle = node->right;
            parent->left = middle;
            node->right = parent;
        } else {
            middle = node->left;
            parent->right = middle;
            node->left = parent;
        }
        parent->parent = node;
        if (middle) middle->parent = parent;
    }

    void insert(int key) {
        Node* parent = nullptr;
        for (Node* node = root; node; node = key < node->key ? node->left : node->right) {
            if (node->key == key) return;
            parent = node;
        }
        Node* node = new Node{key, parent};
        if (!parent) root = node;
        else if (key < parent->key) parent->left = node;
        else parent->right = node;

        while (isRed(node->parent)) {                        // two red nodes in a row
            parent = node->parent;
            Node* grand = parent->parent;
            Node* uncle = grand->left == parent ? grand->right : grand->left;
            if (isRed(uncle)) {
                parent->red = uncle->red = false;
                grand->red = true;
                node = grand;                                // look again two levels higher
            } else {
                if ((parent->left == node) != (grand->left == parent)) {
                    rotateUp(node);                          // bring the red pair into one line
                    parent = node;
                }
                rotateUp(parent);
                parent->red = false;
                grand->red = true;
                break;
            }
        }
        root->red = false;
    }

    void erase(int key) {
        Node* node = search(key);
        if (!node) return;
        if (node->left && node->right) {                     // two children: use the next larger key
            Node* larger = node->right;
            while (larger->left) larger = larger->left;
            node->key = larger->key;
            node = larger;
        }
        Node* child = node->left ? node->left : node->right;
        Node* parent = node->parent;
        bool wasLeft = parent && parent->left == node;
        bool wasRed = node->red;
        replace(node, child);
        delete node;
        if (isRed(child)) child->red = false;
        else if (!wasRed) repair(parent, wasLeft);
    }

    // One side of parent has one black node too few.
    void repair(Node* parent, bool leftIsShort) {
        while (parent) {
            Node* sibling = leftIsShort ? parent->right : parent->left;
            if (sibling->red) {
                rotateUp(sibling);
                sibling->red = false;
                parent->red = true;
                sibling = leftIsShort ? parent->right : parent->left;
            }
            Node* near = leftIsShort ? sibling->left : sibling->right;
            Node* far = leftIsShort ? sibling->right : sibling->left;
            if (isRed(near) || isRed(far)) {
                if (!isRed(far)) {                           // bring the red node to the outside
                    rotateUp(near);
                    far = sibling;
                    sibling = near;
                }
                rotateUp(sibling);
                sibling->red = parent->red;
                parent->red = far->red = false;
                return;
            }
            sibling->red = true;                             // now both sides are short
            if (parent->red) {
                parent->red = false;
                return;
            }
            Node* above = parent->parent;
            leftIsShort = above && above->left == parent;
            parent = above;
        }
    }

    // All keys in sorted order.
    vector<int> keys() const {
        vector<int> found;
        visit(root, found);
        return found;
    }

    static void visit(Node* node, vector<int>& found) {
        if (!node) return;
        visit(node->left, found);
        found.push_back(node->key);
        visit(node->right, found);
    }
};

int main() {
    RedBlackTree tree;
    for (int key : {50, 30, 70, 20, 40, 60, 80}) tree.insert(key);
    tree.erase(30);
    for (int key : tree.keys()) cout << key << ' ';                    // 20 40 50 60 70 80
    cout << '\n' << (tree.search(40) ? "found" : "missing") << '\n';   // found
    cout << (tree.search(30) ? "found" : "missing") << '\n';           // missing
}
