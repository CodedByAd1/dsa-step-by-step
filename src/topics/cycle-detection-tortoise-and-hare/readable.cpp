#include <iostream>
#include <string>
#include <vector>
using namespace std;

struct Node {
    char key;
    Node* next = nullptr;
};

Node* loopStart(Node* head, Node* meet) {
    Node* a = head;
    Node* b = meet;
    while (a != b) {
        a = a->next;
        b = b->next;
    }
    return a;
}

// Returns the node where the loop starts, or null if the list ends.
Node* findLoop(Node* head) {
    Node* slow = head;
    Node* fast = head;
    while (fast && fast->next) {
        slow = slow->next;               // one step
        fast = fast->next->next;         // two steps
        if (slow == fast) return loopStart(head, slow);
    }
    return nullptr;
}

// Joins the keys. The last node points at position backTo, or at nothing if it is -1.
vector<Node> makeList(const string& keys, int backTo) {
    vector<Node> nodes(keys.size());
    for (size_t i = 0; i < keys.size(); i++) {
        nodes[i].key = keys[i];
        if (i + 1 < keys.size()) nodes[i].next = &nodes[i + 1];
    }
    if (backTo >= 0) nodes.back().next = &nodes[backTo];
    return nodes;
}

int main() {
    vector<Node> looped = makeList("ABCDEFGHI", 3);
    vector<Node> plain = makeList("ABCDEFGHI", -1);
    cout << findLoop(&looped[0])->key << '\n';                      // D
    cout << (findLoop(&plain[0]) ? "loop" : "no loop") << '\n';     // no loop
}
