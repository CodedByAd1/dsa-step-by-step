#include <iostream>
#include <stack>
#include <string>
using namespace std;

char partner(char c) {
    if (c == ')') return '(';
    if (c == ']') return '[';
    if (c == '}') return '{';
    return 0;                                    // not a closing bracket
}

bool isBalanced(const string& text) {
    stack<char> open;
    for (char c : text) {
        if (c == '(' || c == '[' || c == '{') {
            open.push(c);
        } else if (partner(c)) {
            if (open.empty()) return false;              // nothing was opened
            if (open.top() != partner(c)) return false;  // the wrong kind
            open.pop();
        }
    }
    return open.empty();                         // nothing may be left open
}

int main() {
    cout << (isBalanced("{[a + b](c)}") ? "balanced" : "not balanced") << '\n';   // balanced
    cout << (isBalanced("([)]") ? "balanced" : "not balanced") << '\n';           // not balanced
}
