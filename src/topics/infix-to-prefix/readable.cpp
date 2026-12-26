#include <algorithm>
#include <iostream>
#include <stack>
#include <string>
using namespace std;

// A higher rank is worked out first. Anything that is not an operator has rank 0.
int rankOf(char c) {
    if (c == '+' || c == '-') return 1;
    if (c == '*' || c == '/') return 2;
    if (c == '^') return 3;
    return 0;
}

// Must the operator on top leave before c is pushed? The text is reversed, so ties are too.
bool goesFirst(char top, char c) {
    return rankOf(top) > rankOf(c) || (rankOf(top) == rankOf(c) && c == '^');
}

// Each value is one letter or one digit.
string toPrefix(string infix) {
    reverse(infix.begin(), infix.end());
    for (char& c : infix) {
        if (c == '(') c = ')';
        else if (c == ')') c = '(';
    }
    string output;
    stack<char> waiting;
    auto popToOutput = [&] {
        output += waiting.top();
        output += ' ';
        waiting.pop();
    };
    for (char c : infix) {
        if (c == ' ') continue;
        if (c == '(') {
            waiting.push(c);
        } else if (c == ')') {
            while (waiting.top() != '(') popToOutput();
            waiting.pop();                       // drop the '('
        } else if (rankOf(c)) {
            while (!waiting.empty() && goesFirst(waiting.top(), c)) popToOutput();
            waiting.push(c);
        } else {
            output += c;
            output += ' ';
        }
    }
    while (!waiting.empty()) popToOutput();
    output.pop_back();                           // the last space
    reverse(output.begin(), output.end());
    return output;
}

int main() {
    cout << toPrefix("(A + B) * C - D") << '\n';   // - * + A B C D
}
