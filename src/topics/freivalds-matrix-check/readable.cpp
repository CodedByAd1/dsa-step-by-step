#include <iostream>
#include <random>
#include <vector>
using namespace std;

using Column = vector<long long>;
using Matrix = vector<Column>;

// Multiplies a matrix by one column.
Column times(const Matrix& matrix, const Column& column) {
    Column result;
    for (const auto& row : matrix) {
        long long sum = 0;
        for (size_t k = 0; k < row.size(); k++) sum += row[k] * column[k];
        result.push_back(sum);
    }
    return result;
}

// Is a * b equal to c? "false" is certain. "true" is wrong with a chance of at most 1 in 2^rounds.
bool isProduct(const Matrix& a, const Matrix& b, const Matrix& c, int rounds, mt19937& randomNumbers) {
    uniform_int_distribution<int> coin(0, 1);
    for (int i = 0; i < rounds; i++) {
        Column r(c[0].size());
        for (auto& x : r) x = coin(randomNumbers);
        if (times(a, times(b, r)) != times(c, r)) return false;
    }
    return true;
}

int main() {
    mt19937 randomNumbers(1);
    Matrix a = {{1, 2}, {3, 4}}, b = {{5, 6}, {7, 8}};
    cout << boolalpha;
    cout << isProduct(a, b, {{19, 22}, {43, 50}}, 20, randomNumbers) << '\n';   // true
    cout << isProduct(a, b, {{19, 23}, {43, 50}}, 20, randomNumbers) << '\n';   // false
}
