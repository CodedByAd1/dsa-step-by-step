#include <iostream>
#include <stdexcept>
#include <vector>
using namespace std;

struct Node {
    int key = 0;
    Node* prev = this;
    Node* next = this;
};

// An empty sentinel node joins both ends, so every real node has two neighbours.
struct DoublyLinkedList {
    Node ends;                           // ends.next is the first node, ends.prev the last

    DoublyLinkedList() = default;
    DoublyLinkedList(const DoublyLinkedList&) = delete;   // a copy would free the same nodes twice
    ~DoublyLinkedList() { while (ends.next != &ends) deleteFirst(); }

    void insertBefore(Node* after, int key) {
        Node* node = new Node;
        node->key = key;
        node->prev = after->prev;
        node->next = after;
        node->prev->next = node->next->prev = node;
    }

    void unlink(Node* node) {
        if (node == &ends) return;       // an empty list has nothing to delete
        node->prev->next = node->next;
        node->next->prev = node->prev;
        delete node;
    }

    // Returns the node that holds key, or the sentinel.
    Node* find(int key, int& position) {
        ends.key = key;                  // the walk always finds the key, so it needs only one test
        Node* node = ends.next;
        for (position = 0; node->key != key; position++) node = node->next;
        return node;
    }

    void insertFirst(int key) { insertBefore(ends.next, key); }
    void insertLast(int key) { insertBefore(&ends, key); }

    void insertAt(int key, int position) {
        Node* after = ends.next;
        for (; position > 0; position--) {
            if (after == &ends) throw out_of_range("the list is too short");
            after = after->next;
        }
        insertBefore(after, key);
    }

    void deleteFirst() { unlink(ends.next); }
    void deleteLast() { unlink(ends.prev); }

    void deleteKey(int key) {
        int position;
        unlink(find(key, position));
    }

    int search(int key) {
        int position;
        return find(key, position) == &ends ? -1 : position;
    }

    vector<int> keys() const {
        vector<int> found;
        for (Node* node = ends.next; node != &ends; node = node->next) found.push_back(node->key);
        return found;
    }
};

int main() {
    DoublyLinkedList numbers;
    for (int key : {42, 17, 68, 25, 91}) numbers.insertLast(key);
    numbers.insertAt(53, 3);
    numbers.deleteKey(17);
    for (int key : numbers.keys()) cout << key << ' ';   // 42 68 53 25 91
    cout << '\n' << numbers.search(25) << '\n';          // 3
}
