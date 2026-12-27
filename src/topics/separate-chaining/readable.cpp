#include <iostream>
#include <vector>
using namespace std;

struct Node {
    int key;
    Node* next = nullptr;
};

// Every place holds a linked list of the keys that belong there.
// Keys must not be negative.
struct HashTable {
    vector<Node*> heads;

    HashTable(int m = 11) : heads(m, nullptr) {}

    void insert(int key) {
        Node*& head = heads[key % heads.size()];
        if (!head) head = new Node{key};
        Node* node = head;
        while (node->key != key) {
            if (!node->next) node->next = new Node{key};    // not there yet, so add it at the end
            node = node->next;
        }
    }

    bool search(int key) const {
        Node* node = heads[key % heads.size()];
        while (node && node->key != key) node = node->next;
        return node != nullptr;
    }

    void erase(int key) {
        Node** link = &heads[key % heads.size()];           // the link that may lead to key
        while (*link && (*link)->key != key) link = &(*link)->next;
        if (!*link) return;                                 // the key is not in the table
        Node* node = *link;
        *link = node->next;
        delete node;
    }
};

int main() {
    HashTable table;
    for (int key : {48, 72, 15, 61, 93, 26}) table.insert(key);
    table.erase(15);
    cout << (table.search(26) ? "found" : "missing") << '\n';    // found
    cout << (table.search(15) ? "found" : "missing") << '\n';    // missing
}
