#include <iostream>
#include <stdexcept>
#include <vector>
using namespace std;

struct Node {
    int key;
    Node* prev = nullptr;
    Node* next = nullptr;
    Node(int k) : key(k) {}
};

struct DoublyLinkedList {
    Node* head = nullptr;
    Node* tail = nullptr;

    DoublyLinkedList() = default;
    DoublyLinkedList(const DoublyLinkedList&) = delete;   // a copy would free the same nodes twice
    ~DoublyLinkedList() { while (head) deleteFirst(); }

    void insertFirst(int key) {
        Node* node = new Node(key);
        if (!head) {
            head = tail = node;
            return;
        }
        node->next = head;
        head->prev = node;
        head = node;
    }

    void insertLast(int key) {
        Node* node = new Node(key);
        if (!head) {
            head = tail = node;
            return;
        }
        node->prev = tail;
        tail->next = node;
        tail = node;
    }

    void insertAt(int key, int position) {
        if (position == 0) return insertFirst(key);
        Node* before = head;                          // find the node just before the position
        for (int i = 1; before && i < position; i++) before = before->next;
        if (!before) throw out_of_range("the list is too short");
        if (before == tail) return insertLast(key);
        Node* node = new Node(key);
        node->prev = before;
        node->next = before->next;
        before->next->prev = node;
        before->next = node;
    }

    void deleteFirst() {
        if (!head) return;
        Node* old = head;
        head = head->next;
        if (head) head->prev = nullptr;
        else tail = nullptr;                          // that was the only node
        delete old;
    }

    void deleteLast() {
        if (!tail) return;
        Node* old = tail;
        tail = tail->prev;
        if (tail) tail->next = nullptr;
        else head = nullptr;
        delete old;
    }

    // Deletes the first node that holds key, if there is one.
    void deleteKey(int key) {
        Node* cur = head;
        while (cur && cur->key != key) cur = cur->next;
        if (!cur) return;
        if (cur == head) return deleteFirst();
        if (cur == tail) return deleteLast();
        cur->prev->next = cur->next;
        cur->next->prev = cur->prev;
        delete cur;
    }

    // Returns the position of key, or -1.
    int search(int key) const {
        int position = 0;
        for (Node* cur = head; cur; cur = cur->next, position++) {
            if (cur->key == key) return position;
        }
        return -1;
    }

    vector<int> keys() const {
        vector<int> found;
        for (Node* cur = head; cur; cur = cur->next) found.push_back(cur->key);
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
