#include <iostream>
#include <stdexcept>
using namespace std;

struct Node {
    int value;
    Node* next;
};

struct Stack {
    Node* top = nullptr;

    Stack() = default;
    Stack(const Stack&) = delete;        // a copy would free the same nodes twice
    ~Stack() { while (!isEmpty()) pop(); }

    void push(int value) {
        top = new Node{value, top};      // the new node points at the old top
    }

    int pop() {
        int value = peek();
        Node* old = top;
        top = top->next;
        delete old;
        return value;
    }

    int peek() const {
        if (isEmpty()) throw underflow_error("the stack is empty");
        return top->value;
    }

    bool isEmpty() const { return top == nullptr; }
};

int main() {
    Stack stack;
    for (int value : {42, 17, 68}) stack.push(value);
    while (!stack.isEmpty()) cout << stack.pop() << ' ';   // 68 17 42
}
