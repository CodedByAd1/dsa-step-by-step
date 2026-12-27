#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

// Variables are numbers from 1. The literal 3 means "x3", and -3 means "not x3".
using Clause = vector<int>;

// Drops the clauses that are true now, and drops the opposite literal from all others.
vector<Clause> makeTrue(const vector<Clause>& clauses, int literal) {
    vector<Clause> left;
    for (const Clause& clause : clauses) {
        if (count(clause.begin(), clause.end(), literal)) continue;
        left.push_back({});
        for (int l : clause) {
            if (l != -literal) left.back().push_back(l);
        }
    }
    return left;
}

// Writes the literals that must be true into `chosen`. False if the formula can never become true.
bool solve(vector<Clause> clauses, vector<int>& chosen) {
    auto shorter = [](const Clause& a, const Clause& b) { return a.size() < b.size(); };
    while (!clauses.empty()) {
        const Clause shortest = *min_element(clauses.begin(), clauses.end(), shorter);
        if (shortest.empty()) return false;             // a clause without any literal left
        int guess = shortest[0];
        if (shortest.size() > 1) {
            size_t before = chosen.size();
            chosen.push_back(guess);
            if (solve(makeTrue(clauses, guess), chosen)) return true;
            chosen.resize(before);                      // the guess was wrong
            guess = -guess;
        }
        chosen.push_back(guess);                        // now this literal has to be true
        clauses = makeTrue(clauses, guess);
    }
    return true;
}

int main() {
    vector<int> chosen, none;
    if (solve({{-1, -2}, {-1, 2, -3}, {1, 3}, {-2, -3, 4}, {-3, -4}}, chosen)) {
        for (int literal : chosen) cout << literal << ' ';      // -1 3 -4 -2
        cout << '\n';
    }
    cout << boolalpha << solve({{1}, {-1}}, none) << '\n';      // false
}
