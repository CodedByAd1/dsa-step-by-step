#include <iostream>
#include <vector>
using namespace std;

struct Stack {
    vector<int> items;
    int cost = 0;                           // the real cost of all operations so far

    void push(int item) {
        items.push_back(item);
        cost++;
    }

    // Takes away the top k items, or all if there are fewer.
    void multipop(int k) {
        for (; k > 0 && !items.empty(); k--) {
            items.pop_back();
            cost++;
        }
    }
};

int main() {
    Stack stack;
    for (int number = 0; number < 100; number++) {
        stack.push(number);
        if (number % 10 == 9) stack.multipop(10);   // costly, but only once after ten cheap ones
    }
    cout << stack.cost << '\n';                     // 200: 110 operations, less than 2 for each
}
