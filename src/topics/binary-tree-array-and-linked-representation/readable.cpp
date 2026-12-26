#include <iostream>
#include <vector>
using namespace std;

const int EMPTY = -1;                    // no node here, so keys may not be negative

struct Node {
    int key;
    Node* left = nullptr;
    Node* right = nullptr;
};

void store(Node* node, int i, vector<int>& array) {
    if (!node) return;
    if (i >= int(array.size())) array.resize(i + 1, EMPTY);
    array[i] = node->key;
    store(node->left, 2 * i + 1, array);
    store(node->right, 2 * i + 2, array);
}

vector<int> toArray(Node* root) {
    vector<int> array;
    store(root, 0, array);
    return array;
}

// Builds linked nodes from the array, starting at place i.
Node* toNodes(const vector<int>& array, int i = 0) {
    if (i >= int(array.size()) || array[i] == EMPTY) return nullptr;
    return new Node{array[i], toNodes(array, 2 * i + 1), toNodes(array, 2 * i + 2)};
}

int parent(const vector<int>& array, int i) {
    return i > 0 ? array[(i - 1) / 2] : EMPTY;           // the root has no parent
}

int main() {
    Node n20{20}, n40{40}, n80{80};
    Node n30{30, &n20, &n40}, n70{70, nullptr, &n80};
    Node root{50, &n30, &n70};
    vector<int> array = toArray(&root);
    for (int key : array) cout << key << ' ';            // 50 30 70 20 40 -1 80
    cout << '\n' << parent(array, 4) << '\n';            // 30
    cout << boolalpha << (toArray(toNodes(array)) == array) << '\n';     // true
}
