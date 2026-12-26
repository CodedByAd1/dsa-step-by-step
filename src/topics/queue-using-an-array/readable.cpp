#include <iostream>
#include <stdexcept>
#include <vector>
using namespace std;

struct Queue {
    vector<int> items;
    int front = 0;                       // place of the first value
    int rear = -1;                       // place of the last value

    Queue(int size) : items(size) {}

    void enqueue(int value) {
        if (rear == (int)items.size() - 1) throw overflow_error("no place is left at the end");
        rear++;
        items[rear] = value;
    }

    int dequeue() {
        int value = peek();
        front++;                         // this place is never used again
        return value;
    }

    int peek() const {
        if (isEmpty()) throw underflow_error("the queue is empty");
        return items[front];
    }

    bool isEmpty() const { return front > rear; }
};

int main() {
    Queue queue(8);
    for (int value : {42, 17, 68}) queue.enqueue(value);
    while (!queue.isEmpty()) cout << queue.dequeue() << ' ';   // 42 17 68
}
