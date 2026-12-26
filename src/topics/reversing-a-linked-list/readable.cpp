#include <iostream>
#include <vector>
using namespace std;

struct Node {
    int key;
    Node* next;
};

// Turns every link round and returns the new head.
Node* reverse(Node* head) {
    Node* prev = nullptr;
    Node* cur = head;
    while (cur) {
        Node* next = cur->next;      // remember the rest of the list
        cur->next = prev;            // turn this link round
        prev = cur;
        cur = next;
    }
    return prev;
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
    Node* head = fromKeys({42, 17, 68, 25, 91, 8});
    head = reverse(head);
    for (int key : takeKeys(head)) cout << key << ' ';   // 8 91 25 68 17 42
}
