#include <iostream>
#include <stdexcept>
#include <vector>
using namespace std;

struct Stack {
    vector<int> items;
    int top = -1;                        // place of the value on top

    Stack(int size) : items(size) {}

    void push(int value) {
        if (top == (int)items.size() - 1) throw overflow_error("the stack is full");
        top++;
        items[top] = value;
    }

    int pop() {
        int value = peek();
        top--;
        return value;
    }

    int peek() const {
        if (isEmpty()) throw underflow_error("the stack is empty");
        return items[top];
    }

    bool isEmpty() const { return top == -1; }
};

int main() {
    Stack stack(8);
    for (int value : {42, 17, 68}) stack.push(value);
    while (!stack.isEmpty()) cout << stack.pop() << ' ';   // 68 17 42
}
