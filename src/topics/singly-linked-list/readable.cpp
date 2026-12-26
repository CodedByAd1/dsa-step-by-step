#include <iostream>
#include <stdexcept>
#include <vector>
using namespace std;

struct Node {
    int key;
    Node* next;
};

struct SinglyLinkedList {
    Node* head = nullptr;

    SinglyLinkedList() = default;
    SinglyLinkedList(const SinglyLinkedList&) = delete;   // a copy would free the same nodes twice
    ~SinglyLinkedList() { while (head) deleteFirst(); }

    void insertFirst(int key) {
        head = new Node{key, head};
    }

    void insertLast(int key) {
        Node* node = new Node{key, nullptr};
        if (!head) {
            head = node;
            return;
        }
        Node* cur = head;
        while (cur->next) cur = cur->next;
        cur->next = node;
    }

    void insertAt(int key, int position) {
        if (position == 0) return insertFirst(key);
        Node* before = head;                          // find the node just before the position
        for (int i = 1; before && i < position; i++) before = before->next;
        if (!before) throw out_of_range("the list is too short");
        before->next = new Node{key, before->next};
    }

    void deleteFirst() {
        if (!head) return;
        Node* old = head;
        head = head->next;
        delete old;
    }

    void deleteLast() {
        if (!head || !head->next) return deleteFirst();
        Node* cur = head;
        while (cur->next->next) cur = cur->next;
        delete cur->next;
        cur->next = nullptr;
    }

    // Deletes the first node that holds key, if there is one.
    void deleteKey(int key) {
        Node* prev = nullptr;
        Node* cur = head;
        while (cur && cur->key != key) {
            prev = cur;
            cur = cur->next;
        }
        if (!cur) return;
        if (!prev) return deleteFirst();
        prev->next = cur->next;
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
    SinglyLinkedList numbers;
    for (int key : {42, 17, 68, 25, 91}) numbers.insertLast(key);
    numbers.insertAt(53, 3);
    numbers.deleteKey(17);
    for (int key : numbers.keys()) cout << key << ' ';   // 42 68 53 25 91
    cout << '\n' << numbers.search(25) << '\n';          // 3
}
