// Runs the C++ programs that use random numbers many times, and checks their answers and how often they are lucky.
#include <algorithm>
#include <cmath>
#include <cstdlib>
#include <iostream>
#include <map>
#include <numeric>
#include <random>
#include <sstream>
#include <utility>
#include <vector>

#define main demo
namespace lucky {
#include "../src/topics/las-vegas-and-monte-carlo-compared/readable.cpp"
}
namespace pi {
#include "../src/topics/estimating-pi/readable.cpp"
}
namespace prime1 {
#include "../src/topics/miller-rabin-primality-test/readable.cpp"
}
namespace prime2 {
#include "../src/topics/miller-rabin-primality-test/optimized.cpp"
}
namespace cut {
#include "../src/topics/kargers-minimum-cut/readable.cpp"
}
namespace product {
#include "../src/topics/freivalds-matrix-check/readable.cpp"
}
namespace cards {
#include "../src/topics/fisher-yates-shuffle/readable.cpp"
}
namespace pool1 {
#include "../src/topics/reservoir-sampling/readable.cpp"
}
namespace pool2 {
#include "../src/topics/reservoir-sampling/optimized.cpp"
}
#undef main

std::mt19937 rnd(5);
int pick(int low, int high) { return std::uniform_int_distribution<int>(low, high)(rnd); }
#define CHECK(ok) \
    if (!(ok)) { \
        std::cout << "wrong in line " << __LINE__ << '\n'; \
        std::exit(1); \
    }

template <class K> void even(const std::map<K, int>& counts, size_t kinds) {
    double mean = 0;
    for (auto& [key, n] : counts) mean += (double)n / kinds;
    CHECK(counts.size() == kinds);
    for (auto& [key, n] : counts) CHECK(std::abs(n - mean) < 0.15 * mean);
}

int main() {
    std::vector<bool> boxes = {false, false, true, false};
    int picks = 0, missed = 0;
    for (int i = 0; i < 20000; i++) {
        CHECK(lucky::lasVegas(boxes, picks) == 2);
        missed += lucky::monteCarlo(boxes, 3) < 0;
    }
    CHECK(std::abs(picks / 20000.0 - 4) < 0.15 && std::abs(missed / 20000.0 - 0.421875) < 0.02);
    CHECK(std::abs(pi::estimatePi(200000, rnd) - 3.14159) < 0.02);

    for (int n = 0; n < 5000; n++) {
        bool real = n > 1;
        for (int p = 2; p * p <= n; p++) if (n % p == 0) real = false;
        CHECK(prime1::isProbablyPrime(n, 20, rnd) == real && prime2::isPrime(n) == real);
    }
    CHECK(prime2::isPrime(18446744073709551557ULL) && !prime2::isPrime(18446744073709551556ULL) && !prime2::isPrime(3825123056546413051ULL));
    CHECK(!prime1::isProbablyPrime(2147483647LL + 2, 20, rnd) && prime1::isProbablyPrime(2147483629, 20, rnd));

    for (int t = 0; t < 150; t++) {
        int n = pick(2, 7), best = 99;
        std::vector<cut::Edge> edges;
        for (int a = 0; a < n; a++) for (int b = a + 1; b < n; b++) if (pick(0, 9) < 7) edges.push_back({a, b});
        for (int part = 1; part < (1 << n) - 1; part++) {
            int size = 0;
            for (auto e : edges) size += (part >> e.a & 1) != (part >> e.b & 1);
            best = std::min(best, size);
        }
        CHECK((int)cut::minimumCut(n, edges, 200, rnd).size() == best);
    }

    missed = 0;
    for (int t = 0; t < 400; t++) {
        int n = pick(1, 5);
        product::Matrix a(n, product::Column(n)), b = a, c = a;
        for (auto m : {&a, &b}) for (auto& row : *m) for (auto& v : row) v = pick(-9, 9);
        for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) for (int k = 0; k < n; k++) c[i][j] += a[i][k] * b[k][j];
        CHECK(product::isProduct(a, b, c, 20, rnd));
        c[pick(0, n - 1)][pick(0, n - 1)] += 3;
        CHECK(!product::isProduct(a, b, c, 40, rnd));
        missed += product::isProduct(a, b, c, 1, rnd);
    }
    CHECK(140 < missed && missed < 260);

    std::map<std::vector<int>, int> orders;
    for (int t = 0; t < 48000; t++) {
        std::vector<int> four = {1, 2, 3, 4};
        cards::shuffleCards(four, rnd);
        orders[four]++;
    }
    even(orders, 24);

    std::map<int, int> kept1, kept2;
    for (int t = 0; t < 20000; t++) {
        std::istringstream s1("0 1 2 3 4 5 6 7 8 9"), s2("0 1 2 3 4 5 6 7 8 9");
        for (int v : pool1::sample(s1, 3, rnd)) kept1[v]++;
        for (int v : pool2::sample(s2, 3, rnd)) kept2[v]++;
    }
    even(kept1, 10);
    even(kept2, 10);
    std::istringstream few("4 5"), none("");
    CHECK((pool2::sample(few, 5, rnd) == std::vector<int>{4, 5}) && pool1::sample(none, 2, rnd).empty());
    std::cout << "randomized ok\n";
}
