#include <iostream>
#include <string>
#include <vector>
using namespace std;

struct Node {
    char key;
    Node* next = nullptr;
};

// Brent's method. Returns the node where the loop starts, or null if the list ends.
Node* findLoop(Node* head) {
    if (!head) return nullptr;
    Node* waiting = head;
    Node* walker = head->next;
    size_t steps = 1, limit = 1;
    while (walker != waiting) {
        if (!walker) return nullptr;
        if (steps == limit) {            // jump to the walker, and wait twice as long
            waiting = walker;
            limit *= 2;
            steps = 0;
        }
        walker = walker->next;
        steps++;
    }

    // steps is now the length of the loop. Keep two walkers exactly that far apart.
    Node* behind = head;
    Node* ahead = head;
    while (steps--) ahead = ahead->next;
    while (behind != ahead) {
        behind = behind->next;
        ahead = ahead->next;
    }
    return behind;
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
