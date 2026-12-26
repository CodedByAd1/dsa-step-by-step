#include <iostream>
#include <stack>
#include <stdexcept>
using namespace std;

struct Queue {
    stack<int> in;                       // new values are pushed here
    stack<int> out;                      // old values are popped from here

    void enqueue(int value) {
        in.push(value);
    }

    // Makes sure the oldest value is on top of the out stack.
    void pour() {
        if (!out.empty()) return;
        while (!in.empty()) {
            out.push(in.top());
            in.pop();
        }
    }

    int peek() {
        pour();
        if (out.empty()) throw underflow_error("the queue is empty");
        return out.top();
    }

    int dequeue() {
        int value = peek();
        out.pop();
        return value;
    }

    bool isEmpty() const { return in.empty() && out.empty(); }
};

int main() {
    Queue queue;
    for (int value : {42, 17, 68}) queue.enqueue(value);
    while (!queue.isEmpty()) cout << queue.dequeue() << ' ';   // 42 17 68
}
