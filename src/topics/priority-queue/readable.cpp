#include <iostream>
#include <stdexcept>
#include <string>
using namespace std;

struct Node {
    string job;
    int priority;                        // a smaller number is more urgent
    Node* next;
};

// A linked list that is always sorted, most urgent first.
struct PriorityQueue {
    Node* front = nullptr;

    PriorityQueue() = default;
    PriorityQueue(const PriorityQueue&) = delete;   // a copy would free the same nodes twice
    ~PriorityQueue() { while (!isEmpty()) remove(); }

    void insert(const string& job, int priority) {
        if (!front || priority < front->priority) {
            front = new Node{job, priority, front};
            return;
        }
        Node* cur = front;
        while (cur->next && cur->next->priority <= priority) {
            cur = cur->next;             // equal priorities stay in front, because they came first
        }
        cur->next = new Node{job, priority, cur->next};
    }

    string remove() {
        string job = peek();
        Node* old = front;
        front = front->next;
        delete old;
        return job;
    }

    string peek() const {
        if (isEmpty()) throw underflow_error("the queue is empty");
        return front->job;
    }

    bool isEmpty() const { return front == nullptr; }
};

int main() {
    PriorityQueue queue;
    queue.insert("A", 5);
    queue.insert("B", 2);
    queue.insert("C", 8);
    queue.insert("D", 2);
    while (!queue.isEmpty()) cout << queue.remove() << ' ';   // B D A C
}
