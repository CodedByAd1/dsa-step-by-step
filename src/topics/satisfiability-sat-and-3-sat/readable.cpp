#include <cstdlib>
#include <iostream>
#include <vector>
using namespace std;

// Variables are numbers from 1. The literal 3 means "x3", and -3 means "not x3".
using Clause = vector<int>;
enum Value { OPEN, YES, NO };

Value valueOf(int literal, const vector<Value>& values) {
    Value value = values[abs(literal)];
    if (value == OPEN || literal > 0) return value;
    return value == YES ? NO : YES;
}

// Tries values for the variable x and all later ones. True if every clause became true.
bool solve(const vector<Clause>& clauses, vector<Value>& values, size_t x = 1) {
    bool allTrue = true;
    for (const Clause& clause : clauses) {
        bool someTrue = false, someOpen = false;
        for (int literal : clause) {
            someTrue |= valueOf(literal, values) == YES;
            someOpen |= valueOf(literal, values) == OPEN;
        }
        if (!someTrue && !someOpen) return false;       // this clause can never become true
        allTrue &= someTrue;
    }
    if (allTrue) return true;
    for (Value value : {YES, NO}) {
        values[x] = value;
        if (solve(clauses, values, x + 1)) return true;
    }
    values[x] = OPEN;
    return false;
}

int main() {
    vector<Clause> formula = {{-1, -2}, {-1, 2, -3}, {1, 3}, {-2, -3, 4}, {-3, -4}};
    vector<Value> values(5, OPEN);                      // values[0] is not used
    if (solve(formula, values)) {
        for (int x = 1; x <= 4; x++) {
            cout << (values[x] == YES ? "true " : values[x] == NO ? "false " : "any ");
        }
        cout << '\n';                                   // true false false any
    }
    vector<Value> one(2, OPEN);
    cout << boolalpha << solve({{1}, {-1}}, one) << '\n';   // false
}
