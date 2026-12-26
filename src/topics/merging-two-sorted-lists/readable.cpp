#include <iostream>
#include <vector>
using namespace std;

struct Node {
    int key;
    Node* next;
};

// Joins two sorted lists into one and returns its head.
Node* merge(Node* a, Node* b) {
    Node dummy{0, nullptr};              // the merged list grows behind this node
    Node* tail = &dummy;
    while (a && b) {
        if (a->key <= b->key) {
            tail->next = a;
            a = a->next;
        } else {
            tail->next = b;
            b = b->next;
        }
        tail = tail->next;
    }
    tail->next = a ? a : b;              // the rest is already sorted
    return dummy.next;
}

Node* fromKeys(const vector<int>& keys) {
    Node* head = nullptr;
    for (int i = (int)keys.size() - 1; i >= 0; i--) head = new Node{keys[i], head};
    return head;
}

// Reads the keys and frees the nodes.
vector<int> takeKeys(Node* head) {
    vector<int> keys;
    while (head) {
        keys.push_back(head->key);
        Node* old = head;
        head = head->next;
        delete old;
    }
    return keys;
}

int main() {
    Node* a = fromKeys({8, 25, 42, 91});
    Node* b = fromKeys({17, 34, 53, 60});
    for (int key : takeKeys(merge(a, b))) cout << key << ' ';   // 8 17 25 34 42 53 60 91
}
