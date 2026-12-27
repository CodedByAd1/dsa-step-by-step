// Compares the C++ programs about the analysis of algorithms with simple counting.
#include <algorithm>
#include <chrono>
#include <cmath>
#include <cstdlib>
#include <functional>
#include <iostream>
#include <memory>
#include <numeric>
#include <random>
#include <set>
#include <sstream>
#include <string>
#include <vector>

#define main demo
namespace growth {
#include "../src/topics/growth-of-functions-o-omega-and-theta/readable.cpp"
}
namespace cases {
#include "../src/topics/best-average-and-worst-case/readable.cpp"
}
namespace rules {
#include "../src/topics/recurrences-substitution-and-iteration/readable.cpp"
}
namespace tree {
#include "../src/topics/recursion-tree-method/readable.cpp"
}
namespace theorem {
#include "../src/topics/master-theorem/readable.cpp"
}
namespace chances {
#include "../src/topics/probability-distributions-and-expected-cost/readable.cpp"
}
namespace strategies {
#include "../src/topics/design-strategies-compared-divide-and-conquer-greedy-dynamic-programming-backtracking/readable.cpp"
}
namespace lab {
#include "../src/topics/sorting-time-laboratory-measure-and-plot-running-time/readable.cpp"
}
namespace stacks {
#include "../src/topics/amortized-analysis-stack-with-multipop/readable.cpp"
}
namespace counter {
#include "../src/topics/amortized-analysis-binary-counter/readable.cpp"
}
namespace arrays {
#include "../src/topics/amortized-analysis-dynamic-array/readable.cpp"
}
#undef main

std::mt19937 rnd(9);
int pick(int low, int high) { return std::uniform_int_distribution<int>(low, high)(rnd); }
#define CHECK(ok) \
    if (!(ok)) { \
        std::cout << "wrong in line " << __LINE__ << '\n'; \
        std::exit(1); \
    }
bool close(double a, double b) { return std::abs(a - b) < 1e-6 * std::max(1.0, std::abs(b)); }

int main() {
    for (int n = 1; n < 13; n++) {
        int halvings = (int)std::log2(n);
        CHECK(growth::logarithmic(n) == halvings && growth::linear(n) == n && growth::linearithmic(n) == n * halvings);
        CHECK(growth::quadratic(n) == n * n && growth::exponential(n) == 1 << n);
    }
    for (int n = 1; n < 200; n++) {
        auto s = cases::study(cases::sequentialLooks, n), b = cases::study(cases::binaryLooks, n);
        CHECK(s.best == 1 && close(s.average, (n + 1) / 2.0) && s.worst == n && b.best == 1 && b.worst == (int)std::log2(n) + 1);
    }
    for (int n : {1, 2, 4, 8, 16}) {
        CHECK(rules::binarySearch(n) == std::log2(n) + 1 && rules::mergeSort(n) == n * std::log2(n) + n);
        CHECK(rules::badQuickSort(n) == n * (n + 1) / 2 && rules::hanoi(n) == (1 << n) - 1);
    }
    for (int a = 1; a < 5; a++) for (int b = 2; b < 5; b++) {
        std::function<long long(long long)> T = [&](long long n) { return n * n + (n > 1 ? a * T(n / b) : 0); };
        auto sums = tree::levels(a, b, tree::square, b * b * b);
        CHECK(std::accumulate(sums.begin(), sums.end(), 0LL) == T(b * b * b));
    }
    for (int a = 1; a < 10; a++) for (int b = 2; b < 10; b++) for (int k = 0; k < 4; k++) {
        double p = std::log(a) / std::log(b);
        std::string text = theorem::master(a, b, k);
        CHECK((text.find("log n") != std::string::npos) == (std::abs(p - k) < 1e-9));
        double shown = text[0] == 'n' && text[1] == '^' ? std::stod(text.substr(2)) : text[0] == 'n' ? 1 : 0;
        CHECK(std::abs(shown - std::max(p, (double)k)) < 0.006);
    }
    for (int t = 0; t < 300; t++) {
        std::vector<int> wanted(pick(1, 8), 1);
        for (int& w : wanted) w = pick(0, 9);
        wanted.push_back(1);
        double sum = 0, all = 0;
        for (size_t i = 0; i < wanted.size(); i++) sum += wanted[i] * (i + 1.0), all += wanted[i];
        CHECK(close(chances::expectedCost(wanted), sum / all));

        std::set<int> some = {1};
        for (int i = pick(0, 3); i > 0; i--) some.insert(pick(2, 9));
        std::vector<int> coins(some.rbegin(), some.rend()), fewest = {0}, used, best;
        int amount = pick(1, 11);
        for (int a = 1; a <= amount; a++) {
            fewest.push_back(a);
            for (int c : coins) if (c <= a) fewest[a] = std::min(fewest[a], fewest[a - c] + 1);
        }
        strategies::backtrack(coins, amount, 0, used, best);
        auto greedy = strategies::greedy(coins, amount);
        for (auto& way : {strategies::divide(coins, amount), strategies::dynamic(coins, amount), best, greedy}) {
            CHECK(std::accumulate(way.begin(), way.end(), 0) == amount);
            for (int c : way) CHECK(some.count(c));
            CHECK((int)way.size() == fewest[amount] || way == greedy);
        }

        std::vector<int> a(pick(0, 40));
        for (int& v : a) v = pick(0, 50);
        auto b = a, c = a;
        lab::insertionSort(a);
        lab::mergeSort(b);
        lab::librarySort(c);
        CHECK(a == c && b == c && lab::measure(lab::mergeSort, a) >= 0);

        stacks::Stack stack;
        int pushed = 0, operations = pick(1, 60);
        for (int i = 0; i < operations; i++) {
            if (pick(0, 9) < 7) stack.push(i), pushed++;
            else stack.multipop(pick(1, 9));
        }
        CHECK(stack.cost == 2 * pushed - (int)stack.items.size() && stack.cost <= 2 * operations);
    }
    std::vector<int> bits;
    int changes = 0;
    for (int value = 1; value < 600; value++) {
        changes += counter::addOne(bits);
        int seen = 0;
        for (size_t i = 0; i < bits.size(); i++) seen += bits[i] << i;
        CHECK(seen == value && changes < 2 * value);
    }
    for (bool twice : {true, false}) {
        arrays::DynamicArray array{twice ? +[](int n) { return 2 * n; } : +[](int n) { return n + 2; }};
        for (int i = 0; i < 300; i++) array.append(i);
        for (int i = 0; i < 300; i++) CHECK(array.items[i] == i);
        CHECK((array.cost < 900) == twice);
    }
    std::cout << "analysis ok\n";
}
