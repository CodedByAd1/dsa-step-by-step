#include <functional>
#include <iostream>
#include <queue>
#include <stdexcept>
#include <string>
#include <tuple>
#include <vector>
using namespace std;

// A heap from the standard library. A smaller number is more urgent.
struct PriorityQueue {
    using Entry = tuple<int, long, string>;          // priority, arrival, job
    priority_queue<Entry, vector<Entry>, greater<Entry>> heap;
    long arrivals = 0;

    void insert(const string& job, int priority) {
        heap.push({priority, arrivals++, job});      // a tie goes to the earlier arrival
    }

    string remove() {
        string job = peek();
        heap.pop();
        return job;
    }

    string peek() const {
        if (isEmpty()) throw underflow_error("the queue is empty");
        return get<2>(heap.top());
    }

    bool isEmpty() const { return heap.empty(); }
};

int main() {
    PriorityQueue queue;
    queue.insert("A", 5);
    queue.insert("B", 2);
    queue.insert("C", 8);
    queue.insert("D", 2);
    while (!queue.isEmpty()) cout << queue.remove() << ' ';   // B D A C
}
