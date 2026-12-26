#include <iostream>
#include <stdexcept>
#include <vector>
using namespace std;

struct Node {
    int key;
    Node* prev = this;                   // a node alone is its own neighbour
    Node* next = this;
    Node(int k) : key(k) {}
};

struct CircularDoublyLinkedList {
    Node* head = nullptr;                // the first node; head->prev is the last

    CircularDoublyLinkedList() = default;
    CircularDoublyLinkedList(const CircularDoublyLinkedList&) = delete;   // a copy would free the same nodes twice
    ~CircularDoublyLinkedList() { while (head) deleteFirst(); }

    void insertBefore(Node* after, Node* node) {
        Node* before = after->prev;
        node->prev = before;
        node->next = after;
        before->next = node;
        after->prev = node;
    }

    // Puts a new node between the last node and the first.
    void insertLast(int key) {
        Node* node = new Node(key);
        if (head) insertBefore(head, node);
        else head = node;
    }

    void insertFirst(int key) {
        insertLast(key);                 // the place is the same
        head = head->prev;               // only head has to move
    }

    void insertAt(int key, int position) {
        if (position == 0) return insertFirst(key);
        Node* cur = head;
        for (int i = 0; i < position; i++) {
            if (!cur || (i > 0 && cur == head)) throw out_of_range("the list is too short");
            cur = cur->next;
        }
        insertBefore(cur, new Node(key));
    }

    void unlink(Node* node) {
        if (node->next == node) {
            head = nullptr;              // that was the only node
        } else {
            node->prev->next = node->next;
            node->next->prev = node->prev;
            if (node == head) head = node->next;
        }
        delete node;
    }

    void deleteFirst() {
        if (head) unlink(head);
    }

    void deleteLast() {
        if (head) unlink(head->prev);
    }

    // Deletes the first node that holds key, if there is one.
    void deleteKey(int key) {
        if (!head) return;
        Node* cur = head;
        do {
            if (cur->key == key) return unlink(cur);
            cur = cur->next;
        } while (cur != head);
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
        if (!head) return found;
        Node* cur = head;
        do {
            found.push_back(cur->key);
            cur = cur->next;
        } while (cur != head);
        return found;
    }
};

int main() {
    CircularDoublyLinkedList numbers;
    for (int key : {42, 17, 68, 25, 91}) numbers.insertLast(key);
    numbers.insertAt(53, 3);
    numbers.deleteKey(17);
    for (int key : numbers.keys()) cout << key << ' ';   // 42 68 53 25 91
    cout << '\n' << numbers.search(25) << '\n';          // 3
}
