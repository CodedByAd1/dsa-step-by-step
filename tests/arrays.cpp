// Runs the C++ programs for arrays, matrices and recursion on random inputs, and checks them against simple methods.
#include <algorithm>
#include <climits>
#include <cstdlib>
#include <iostream>
#include <numeric>
#include <random>
#include <stdexcept>
#include <tuple>
#include <vector>

#define main demo
namespace ops {
#include "../src/topics/array-operations-traverse-insert-delete/readable.cpp"
}
namespace find {
#include "../src/topics/multidimensional-arrays-and-address-calculation/readable.cpp"
}
namespace sparse {
#include "../src/topics/sparse-matrix-as-triplets/readable.cpp"
}
namespace turn1 {
#include "../src/topics/sparse-matrix-transpose-simple/readable.cpp"
}
namespace turn2 {
#include "../src/topics/sparse-matrix-transpose-fast/readable.cpp"
}
namespace mul1 {
#include "../src/topics/matrix-multiplication-standard/readable.cpp"
}
namespace mul2 {
#include "../src/topics/matrix-multiplication-standard/optimized.cpp"
}
namespace mul3 {
#include "../src/topics/matrix-multiplication-divide-and-conquer/readable.cpp"
}
namespace mul4 {
#include "../src/topics/strassen-matrix-multiplication/readable.cpp"
}
namespace mul5 {
#include "../src/topics/strassen-matrix-multiplication/optimized.cpp"
}
namespace fact1 {
#include "../src/topics/recursion-and-the-call-stack-factorial/readable.cpp"
}
namespace fact2 {
#include "../src/topics/recursion-and-the-call-stack-factorial/optimized.cpp"
}
namespace fib1 {
#include "../src/topics/recursion-fibonacci/readable.cpp"
}
namespace fib2 {
#include "../src/topics/recursion-fibonacci/optimized.cpp"
}
namespace euclid {
#include "../src/topics/euclids-gcd/readable.cpp"
}
namespace fast {
#include "../src/topics/fast-exponentiation/readable.cpp"
}
namespace tower {
#include "../src/topics/tower-of-hanoi/readable.cpp"
}
namespace run1 {
#include "../src/topics/maximum-subarray-divide-and-conquer/readable.cpp"
}
namespace run2 {
#include "../src/topics/maximum-subarray-divide-and-conquer/optimized.cpp"
}
namespace run3 {
#include "../src/topics/maximum-subarray-kadane/readable.cpp"
}
namespace sieve1 {
#include "../src/topics/sieve-of-eratosthenes/readable.cpp"
}
namespace sieve2 {
#include "../src/topics/sieve-of-eratosthenes/optimized.cpp"
}
#undef main

#define CHECK(...) do { if (!(__VA_ARGS__)) { std::cerr << "line " << __LINE__ << ": " #__VA_ARGS__ "\n"; std::exit(1); } } while (0)
using Matrix = std::vector<std::vector<int>>;
std::mt19937 rnd(29);
int pick(int low, int high) { return std::uniform_int_distribution<int>(low, high)(rnd); }

Matrix matrix(int rows, int columns, int zeros = 0) {
    Matrix m(rows, std::vector<int>(columns));
    for (auto& row : m) for (int& v : row) v = pick(1, 100) <= zeros ? 0 : pick(-9, 9);
    return m;
}
Matrix product(const Matrix& a, const Matrix& b) {
    Matrix c(a.size(), std::vector<int>(b[0].size(), 0));
    for (size_t i = 0; i < c.size(); i++) for (size_t j = 0; j < c[0].size(); j++) for (size_t k = 0; k < b.size(); k++) c[i][j] += a[i][k] * b[k][j];
    return c;
}

void arrays() {
    for (int t = 0; t < 100; t++) {
        ops::Array a(8);
        std::vector<int> want;
        for (int k = 0; k < 40; k++) {
            if (pick(0, 9) < 6 && want.size() < 8) {
                int place = pick(0, (int)want.size()), value = pick(1, 99);
                a.insert(place, value);
                want.insert(want.begin() + place, value);
            } else if (!want.empty()) {
                int place = pick(0, (int)want.size() - 1);
                CHECK(a.remove(place) == want[place]);
                want.erase(want.begin() + place);
            }
            std::vector<int> now;
            a.traverse([&](int v) { now.push_back(v); });
            CHECK(now == want && a.size() == (int)want.size());
        }
    }
    int errors = 0;
    try { ops::Array(0).insert(0, 1); } catch (const std::overflow_error&) { errors++; }
    try { ops::Array(3).remove(0); } catch (const std::out_of_range&) { errors++; }
    try { ops::Array(3).insert(1, 5); } catch (const std::out_of_range&) { errors++; }
    CHECK(errors == 3);
}

void addresses() {
    for (int t = 0; t < 100; t++) {
        int rows = pick(1, 6), columns = pick(1, 6), size = pick(1, 8), first = pick(0, 999);
        long next = first;
        for (int i = 0; i < rows; i++) for (int j = 0; j < columns; j++, next += size) {
            CHECK(find::addressByRow(first, size, columns, i, j) == next && find::address(first, size, {rows, columns}, {i, j}) == next);
        }
        next = first;
        for (int j = 0; j < columns; j++) for (int i = 0; i < rows; i++, next += size) CHECK(find::addressByColumn(first, size, rows, i, j) == next);
    }
}

template <typename T> std::vector<std::tuple<int, int, int>> plain(const std::vector<T>& list) {
    std::vector<std::tuple<int, int, int>> out;
    for (const T& t : list) out.emplace_back(t.row, t.column, t.value);
    return out;
}
template <typename T> std::vector<T> copied(const std::vector<sparse::Triplet>& list) {
    std::vector<T> out;
    for (const auto& t : list) out.push_back({t.row, t.column, t.value});
    return out;
}
void triplets() {
    for (int t = 0; t < 200; t++) {
        Matrix m = matrix(pick(1, 8), pick(1, 8), 80);
        auto s = sparse::toTriplets(m);
        CHECK(sparse::toMatrix(s) == m);
        for (const auto& t : s.triplets) CHECK(t.value != 0);
        Matrix over(s.columns, std::vector<int>(s.rows));
        for (int r = 0; r < s.rows; r++) for (int c = 0; c < s.columns; c++) over[c][r] = m[r][c];
        auto want = plain(sparse::toTriplets(over).triplets);
        CHECK(plain(turn1::transpose(copied<turn1::Triplet>(s.triplets), s.columns)) == want);
        CHECK(plain(turn2::transpose(copied<turn2::Triplet>(s.triplets), s.columns)) == want);
    }
}

void products() {
    for (int t = 0; t < 100; t++) {
        int n = pick(1, 7), size = 1 << pick(0, 3);
        Matrix a = matrix(pick(1, 7), n, 20), b = matrix(n, pick(1, 7));
        CHECK(mul1::multiply(a, b) == product(a, b) && mul2::multiply(a, b) == product(a, b) && mul5::multiply(a, b) == product(a, b));
        Matrix c = matrix(size, size), d = matrix(size, size);
        CHECK(mul3::multiply(c, d) == product(c, d) && mul4::strassen(c, d) == product(c, d));
    }
    // Large enough for the seven products.
    Matrix a = matrix(150, 90), b = matrix(90, 131);
    CHECK(mul5::multiply(a, b) == product(a, b));
}

void recursion() {
    long long product = 1, a = 0, b = 1;
    for (int n = 0; n <= 20; n++) {
        if (n) product *= n;
        CHECK(fact1::factorial(n) == product && fact2::factorial(n) == product);
        CHECK(fib1::fib(n) == a && fib2::fib(n) == a);
        b += a;
        a = b - a;
    }
    for (int t = 0; t < 500; t++) {
        int x = pick(1, 999), y = pick(1, 999), base = pick(-9, 9), n = pick(0, 19);
        CHECK(euclid::gcd(x, y) == std::gcd(x, y));
        long long want = 1;
        for (int i = 0; i < n; i++) want *= base;
        CHECK(fast::power(base, n) == want);
    }
    for (int n = 0; n < 9; n++) {
        std::vector<int> pegs[3];
        for (int d = n; d > 0; d--) pegs[0].push_back(d);
        std::vector<tower::Move> moves;
        tower::hanoi(n, 'A', 'C', 'B', moves);
        for (const auto& m : moves) {
            auto &from = pegs[m.source - 'A'], &to = pegs[m.target - 'A'];
            CHECK(!from.empty() && from.back() == m.disc && (to.empty() || to.back() > m.disc));
            from.pop_back();
            to.push_back(m.disc);
        }
        CHECK((int)pegs[2].size() == n && (int)moves.size() == (1 << n) - 1);
    }
}

void runs() {
    for (int t = 0; t < 500; t++) {
        std::vector<int> a(pick(1, 15));
        int top = pick(0, 1) ? -1 : 20;
        for (int& v : a) v = pick(-20, top);
        int best = INT_MIN, n = (int)a.size();
        for (int i = 0; i < n; i++) for (int j = i, sum = 0; j < n; j++) best = std::max(best, sum += a[j]);
        auto run = run3::kadane(a);
        CHECK(run1::maxSubarray(a, 0, n - 1) == best && run2::solve(a, 0, n - 1).best == best && run.sum == best);
        CHECK(std::accumulate(a.begin() + run.first, a.begin() + run.last + 1, 0) == best);
    }
}

void primes() {
    for (int n = 0; n < 300; n++) {
        std::vector<int> want;
        for (int v = 2; v <= n; v++) {
            int d = 2;
            while (v % d) d++;
            if (d == v) want.push_back(v);
        }
        CHECK(sieve1::sieve(n) == want && sieve2::sieve(n) == want);
    }
}

int main() {
    arrays();
    addresses();
    triplets();
    products();
    recursion();
    runs();
    primes();
    std::cout << "arrays ok\n";
}
