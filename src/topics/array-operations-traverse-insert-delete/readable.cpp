#include <iostream>
#include <stdexcept>
#include <vector>
using namespace std;

// A fixed number of places in a row, filled from the left.
class Array {
    vector<int> places;
    int count = 0;

public:
    explicit Array(int size) : places(size) {}

    int size() const { return count; }

    template <typename Visit>
    void traverse(Visit visit) const {
        for (int i = 0; i < count; i++) visit(places[i]);
    }

    void insert(int place, int value) {
        if (count == (int)places.size()) throw overflow_error("the array is full");
        if (place < 0 || place > count) throw out_of_range("no such place");
        // Move from the end, so that nothing is overwritten.
        for (int i = count - 1; i >= place; i--) places[i + 1] = places[i];
        places[place] = value;
        count++;
    }

    int remove(int place) {
        if (place < 0 || place >= count) throw out_of_range("no such place");
        int value = places[place];
        // Close the gap.
        for (int i = place; i < count - 1; i++) places[i] = places[i + 1];
        count--;
        return value;
    }
};

int main() {
    Array a(8);
    for (int value : {42, 17, 68, 25}) a.insert(a.size(), value);
    a.insert(2, 50);
    cout << a.remove(0) << ':';
    a.traverse([](int value) { cout << ' ' << value; });   // 42: 17 50 68 25
}
