#include <iostream>
#include <utility>
#include <vector>
using namespace std;

struct Term {
    int coef;                            // the number in front
    int exp;                             // the power of x
    Term* next = nullptr;
    Term(int c, int e) : coef(c), exp(e) {}
};

// Adds two polynomials whose terms are sorted by power, highest first.
Term* add(const Term* a, const Term* b) {
    Term dummy(0, 0);                    // the sum grows behind this node
    Term* tail = &dummy;
    auto append = [&](int coef, int exp) {
        if (coef != 0) tail = tail->next = new Term(coef, exp);
    };
    while (a || b) {
        if (!b || (a && a->exp > b->exp)) {
            append(a->coef, a->exp);
            a = a->next;
        } else if (!a || b->exp > a->exp) {
            append(b->coef, b->exp);
            b = b->next;
        } else {                         // the same power in both
            append(a->coef + b->coef, a->exp);
            a = a->next;
            b = b->next;
        }
    }
    return dummy.next;
}

Term* fromPairs(const vector<pair<int, int>>& pairs) {
    Term dummy(0, 0);
    Term* tail = &dummy;
    for (auto [coef, exp] : pairs) tail = tail->next = new Term(coef, exp);
    return dummy.next;
}

// Reads the terms and frees the nodes.
vector<pair<int, int>> takePairs(Term* term) {
    vector<pair<int, int>> pairs;
    while (term) {
        pairs.push_back({term->coef, term->exp});
        Term* old = term;
        term = term->next;
        delete old;
    }
    return pairs;
}

int main() {
    Term* a = fromPairs({{5, 4}, {3, 2}, {-7, 1}, {2, 0}});   // 5x^4 + 3x^2 - 7x + 2
    Term* b = fromPairs({{4, 3}, {6, 2}, {7, 1}, {9, 0}});    // 4x^3 + 6x^2 + 7x + 9
    for (auto [coef, exp] : takePairs(add(a, b))) cout << coef << "x^" << exp << ' ';   // 5x^4 4x^3 9x^2 11x^0
    takePairs(a);
    takePairs(b);
}
