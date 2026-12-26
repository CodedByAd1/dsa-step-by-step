#include <iostream>
#include <stdexcept>
#include <vector>
using namespace std;

const int NONE = -1;

// A linked list kept in two arrays. An address is a place in the arrays.
struct ListInMemory {
    vector<int> info, link;
    int start = NONE;                    // first node of the list
    int avail = NONE;                    // first free cell

    ListInMemory(int size) : info(size), link(size) {
        for (int cell = size - 1; cell >= 0; cell--) release(cell);   // every cell is free
    }

    // Puts a cell at the front of the free list.
    void release(int cell) {
        link[cell] = avail;
        avail = cell;
    }

    void insertFirst(int key) {
        if (avail == NONE) throw overflow_error("no free cell is left");
        int cell = avail;
        avail = link[cell];
        info[cell] = key;
        link[cell] = start;
        start = cell;
    }

    int deleteFirst() {
        if (start == NONE) throw underflow_error("the list is empty");
        int old = start;
        start = link[old];
        release(old);
        return info[old];
    }

    // Deletes the first node that holds key. Returns whether there was one.
    bool deleteKey(int key) {
        int prev = NONE, old = start;
        while (old != NONE && info[old] != key) {
            prev = old;
            old = link[old];
        }
        if (old == NONE) return false;
        if (prev == NONE) start = link[old];
        else link[prev] = link[old];
        release(old);
        return true;
    }

    vector<int> keys() const {
        vector<int> found;
        for (int cell = start; cell != NONE; cell = link[cell]) found.push_back(info[cell]);
        return found;
    }
};

int main() {
    ListInMemory numbers(3);
    for (int key : {42, 17, 68}) numbers.insertFirst(key);
    try {
        numbers.insertFirst(25);
    } catch (const overflow_error&) {
        cout << "overflow\n";            // overflow
    }
    numbers.deleteKey(17);               // its cell is free again
    numbers.insertFirst(25);
    for (int key : numbers.keys()) cout << key << ' ';   // 25 68 42
}
