#include <iostream>
#include <stdexcept>
#include <vector>
using namespace std;

struct Node {
    int key;
    Node* next;
};

// Also remembers the last node and the size.
struct SinglyLinkedList {
    Node* head = nullptr;
    Node* tail = nullptr;
    int size = 0;

    SinglyLinkedList() = default;
    SinglyLinkedList(const SinglyLinkedList&) = delete;   // a copy would free the same nodes twice
    ~SinglyLinkedList() { while (head) deleteFirst(); }

    void insertFirst(int key) {
        head = new Node{key, head};
        if (!tail) tail = head;
        size++;
    }

    void insertLast(int key) {                            // one step, because tail is known
        if (!tail) return insertFirst(key);
        tail = tail->next = new Node{key, nullptr};
        size++;
    }

    void insertAt(int key, int position) {
        if (position > size) throw out_of_range("the list is too short");
        if (position == 0) return insertFirst(key);
        if (position == size) return insertLast(key);
        Node* before = head;
        while (--position) before = before->next;
        before->next = new Node{key, before->next};
        size++;
    }

    // Deletes the node after prev, or the first node if prev is null.
    void deleteAfter(Node* prev) {
        Node*& link = prev ? prev->next : head;
        Node* old = link;
        link = old->next;
        if (old == tail) tail = prev;
        delete old;
        size--;
    }

    void deleteFirst() {
        if (head) deleteAfter(nullptr);
    }

    void deleteLast() {
        Node* prev = nullptr;
        for (Node* cur = head; cur != tail; cur = cur->next) prev = cur;
        if (head) deleteAfter(prev);
    }

    void deleteKey(int key) {
        Node* prev = nullptr;
        Node* cur = head;
        for (; cur && cur->key != key; cur = cur->next) prev = cur;
        if (cur) deleteAfter(prev);
    }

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
    SinglyLinkedList numbers;
    for (int key : {42, 17, 68, 25, 91}) numbers.insertLast(key);
    numbers.insertAt(53, 3);
    numbers.deleteKey(17);
    for (int key : numbers.keys()) cout << key << ' ';   // 42 68 53 25 91
    cout << '\n' << numbers.search(25) << '\n';          // 3
}
