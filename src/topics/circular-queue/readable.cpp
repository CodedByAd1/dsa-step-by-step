#include <iostream>
#include <stdexcept>
#include <vector>
using namespace std;

struct CircularQueue {
    vector<int> items;
    int front = 0;                       // place of the first value
    int count = 0;                       // how many values there are

    CircularQueue(int size) : items(size) {}

    int size() const { return (int)items.size(); }

    void enqueue(int value) {
        if (count == size()) throw overflow_error("the queue is full");
        int rear = (front + count) % size();     // wraps round to 0
        items[rear] = value;
        count++;
    }

    int dequeue() {
        int value = peek();
        front = (front + 1) % size();
        count--;
        return value;
    }

    int peek() const {
        if (isEmpty()) throw underflow_error("the queue is empty");
        return items[front];
    }

    bool isEmpty() const { return count == 0; }
};

int main() {
    CircularQueue queue(3);
    for (int value : {42, 17, 68}) queue.enqueue(value);
    queue.dequeue();                     // 42 leaves, and its place is free
    queue.enqueue(25);                   // 25 goes into the same place
    while (!queue.isEmpty()) cout << queue.dequeue() << ' ';   // 17 68 25
}
