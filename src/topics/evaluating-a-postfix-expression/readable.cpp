#include <cctype>
#include <cmath>
#include <iostream>
#include <sstream>
#include <stack>
#include <stdexcept>
#include <string>
using namespace std;

double calculate(double a, char c, double b) {
    if (c == '+') return a + b;
    if (c == '-') return a - b;
    if (c == '*') return a * b;
    if (c == '/' && b != 0) return a / b;
    if (c == '^') return pow(a, b);
    throw invalid_argument(c == '/' ? "division by zero" : "not an operator");
}

// The symbols are separated by spaces, as in "5 3 + 2 *".
double evaluate(const string& postfix) {
    stack<double> numbers;
    istringstream in(postfix);
    for (string c; in >> c;) {
        if (isdigit((unsigned char)c[0])) {
            numbers.push(stod(c));
        } else {
            double b = numbers.top();        // the second value comes off first
            numbers.pop();
            double a = numbers.top();
            numbers.pop();
            numbers.push(calculate(a, c[0], b));
        }
    }
    return numbers.top();
}

int main() {
    cout << evaluate("5 3 + 8 2 - *") << '\n';   // 48
}
