#include <iostream>
#include <stdexcept>
#include <vector>
using namespace std;

struct Deque {
    vector<int> items;
    int front = 0;                       // place of the first value
    int count = 0;                       // how many values there are

    Deque(int size) : items(size) {}

    int size() const { return (int)items.size(); }

    void addRear(int value) {
        checkRoom();
        items[(front + count) % size()] = value;
        count++;
    }

    void addFront(int value) {
        checkRoom();
        front = (front - 1 + size()) % size();   // before place 0 comes the last place
        items[front] = value;
        count++;
    }

    int removeFront() {
        checkNotEmpty();
        int value = items[front];
        front = (front + 1) % size();
        count--;
        return value;
    }

    int removeRear() {
        checkNotEmpty();
        count--;
        return items[(front + count) % size()];
    }

    bool isEmpty() const { return count == 0; }

    void checkRoom() const {
        if (count == size()) throw overflow_error("the deque is full");
    }

    void checkNotEmpty() const {
        if (count == 0) throw underflow_error("the deque is empty");
    }
};

int main() {
    Deque deque(8);
    for (int value : {42, 17, 68}) deque.addRear(value);
    deque.addFront(91);                  // 91 42 17 68
    cout << deque.removeFront() << ' ';  // 91
    cout << deque.removeRear() << ' ';   // 68
    cout << deque.removeFront() << ' ';  // 42
}
