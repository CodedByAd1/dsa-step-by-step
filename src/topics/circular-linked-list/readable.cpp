#include <iostream>
#include <stdexcept>
#include <vector>
using namespace std;

struct Node {
    int key;
    Node* next = this;                   // a node alone points at itself
    Node(int k) : key(k) {}
};

struct CircularLinkedList {
    Node* tail = nullptr;                // the last node; tail->next is the first

    CircularLinkedList() = default;
    CircularLinkedList(const CircularLinkedList&) = delete;   // a copy would free the same nodes twice
    ~CircularLinkedList() { while (tail) deleteFirst(); }

    void insertFirst(int key) {
        Node* node = new Node(key);
        if (!tail) {
            tail = node;
            return;
        }
        node->next = tail->next;
        tail->next = node;
    }

    void insertLast(int key) {
        insertFirst(key);                // it goes between the last node and the first
        tail = tail->next;               // and then it becomes the last
    }

    void insertAt(int key, int position) {
        if (position == 0) return insertFirst(key);
        if (!tail) throw out_of_range("the list is too short");
        Node* before = tail->next;       // find the node just before the position
        for (int i = 1; i < position; i++) {
            if (before == tail) throw out_of_range("the list is too short");
            before = before->next;
        }
        Node* node = new Node(key);
        node->next = before->next;
        before->next = node;
        if (before == tail) tail = node;
    }

    // Takes out the node after prev.
    void deleteAfter(Node* prev) {
        Node* old = prev->next;
        prev->next = old->next;
        if (old == tail) tail = old == prev ? nullptr : prev;   // null when it was the only node
        delete old;
    }

    void deleteFirst() {
        if (tail) deleteAfter(tail);
    }

    void deleteLast() {
        if (!tail) return;
        Node* prev = tail;
        while (prev->next != tail) prev = prev->next;
        deleteAfter(prev);
    }

    // Deletes the first node that holds key, if there is one.
    void deleteKey(int key) {
        if (!tail) return;
        Node* prev = tail;
        while (prev->next->key != key) {
            prev = prev->next;
            if (prev == tail) return;    // all the way round
        }
        deleteAfter(prev);
    }

    // Returns the position of key, or -1.
    int search(int key) const {
        int position = 0;
        for (int k : keys()) {
            if (k == key) return position;
            position++;
        }
        return -1;
    }

    vector<int> keys() const {
        vector<int> found;
        if (!tail) return found;
        Node* cur = tail;
        do {
            cur = cur->next;
            found.push_back(cur->key);
        } while (cur != tail);
        return found;
    }
};

int main() {
    CircularLinkedList numbers;
    for (int key : {42, 17, 68, 25, 91}) numbers.insertLast(key);
    numbers.insertAt(53, 3);
    numbers.deleteKey(17);
    for (int key : numbers.keys()) cout << key << ' ';   // 42 68 53 25 91
    cout << '\n' << numbers.search(25) << '\n';          // 3
}
