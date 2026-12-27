#include <iostream>
#include <memory>
using namespace std;

struct DynamicArray {
    int (*newSize)(int);                    // says how large the next array will be
    int size = 0, places = 1;
    long long cost = 0;                     // the real cost of all operations so far
    unique_ptr<int[]> items = make_unique<int[]>(1);

    void append(int item) {
        if (size == places) {               // full: move to a larger array
            places = newSize(places);
            auto larger = make_unique<int[]>(places);
            for (int i = 0; i < size; i++) larger[i] = items[i];
            cost += size;
            items = move(larger);
        }
        items[size++] = item;
        cost++;
    }
};

int main() {
    for (auto newSize : {+[](int n) { return 2 * n; }, +[](int n) { return n + 2; }}) {
        DynamicArray array{newSize};
        for (int number = 0; number < 1000; number++) array.append(number);
        cout << array.cost << '\n';         // 2023 if doubled, 251000 with 2 places more
    }
}
