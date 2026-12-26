#include <iostream>
#include <stdexcept>
using namespace std;

struct Node {
    int value;
    Node* next;
};

struct Queue {
    Node* front = nullptr;
    Node* rear = nullptr;

    Queue() = default;
    Queue(const Queue&) = delete;        // a copy would free the same nodes twice
    ~Queue() { while (!isEmpty()) dequeue(); }

    void enqueue(int value) {
        Node* node = new Node{value, nullptr};
        if (rear) rear->next = node;
        else front = node;               // the queue was empty
        rear = node;
    }

    int dequeue() {
        int value = peek();
        Node* old = front;
        front = front->next;
        if (!front) rear = nullptr;      // that was the last value
        delete old;
        return value;
    }

    int peek() const {
        if (isEmpty()) throw underflow_error("the queue is empty");
        return front->value;
    }

    bool isEmpty() const { return front == nullptr; }
};

int main() {
    Queue queue;
    for (int value : {42, 17, 68}) queue.enqueue(value);
    while (!queue.isEmpty()) cout << queue.dequeue() << ' ';   // 42 17 68
}
