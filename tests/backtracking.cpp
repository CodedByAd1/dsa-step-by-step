// Runs the backtracking and branch and bound programs in C++ on random inputs, and checks them against simple methods.
#include <algorithm>
#include <array>
#include <bitset>
#include <cmath>
#include <cstdlib>
#include <functional>
#include <iostream>
#include <map>
#include <numeric>
#include <queue>
#include <random>
#include <set>
#include <string>
#include <utility>
#include <vector>

#define main demo
namespace queens {
#include "../src/topics/n-queens/readable.cpp"
}
namespace queens2 {
#include "../src/topics/n-queens/optimized.cpp"
}
namespace subsets {
#include "../src/topics/sum-of-subsets/readable.cpp"
}
namespace ham {
#include "../src/topics/hamiltonian-cycle/readable.cpp"
}
namespace colour {
#include "../src/topics/graph-colouring/readable.cpp"
}
namespace perm {
#include "../src/topics/permutations/readable.cpp"
}
namespace perm2 {
#include "../src/topics/permutations/optimized.cpp"
}
namespace rat {
#include "../src/topics/rat-in-a-maze/readable.cpp"
}
namespace knight {
#include "../src/topics/knights-tour/readable.cpp"
}
namespace su {
#include "../src/topics/sudoku/readable.cpp"
}
namespace su2 {
#include "../src/topics/sudoku/optimized.cpp"
}
namespace bag {
#include "../src/topics/0-1-knapsack-branch-and-bound/readable.cpp"
}
namespace jobs {
#include "../src/topics/job-sequencing-with-deadlines-branch-and-bound/readable.cpp"
}
namespace tour {
#include "../src/topics/travelling-salesman-branch-and-bound/readable.cpp"
}
namespace tiles {
#include "../src/topics/15-puzzle/readable.cpp"
}
namespace tiles2 {
#include "../src/topics/15-puzzle/optimized.cpp"
}
#undef main
using namespace std;

mt19937 rng(32);
int pick(int a, int b) { return uniform_int_distribution<int>(a, b)(rng); }
void check(bool ok, const string& what) {
    if (!ok) {
        cout << "wrong: " << what << '\n';
        exit(1);
    }
}
// Calls f with every order of 1 to n - 1.
void orders(int n, const function<void(const vector<int>&)>& f) {
    vector<int> p(n - 1);
    iota(p.begin(), p.end(), 1);
    do f(p); while (next_permutation(p.begin(), p.end()));
}

int main() {
    const long long counts[] = {1, 0, 0, 2, 10, 4, 40, 92};
    for (int n = 1; n <= 8; n++) {
        vector<int> q;
        bool ok = queens::place(n, q);
        check(ok == (n != 2 && n != 3), "queens exist");
        for (size_t a = 0; a < q.size(); a++) for (size_t b = 0; b < a; b++) check(q[a] != q[b] && abs(q[a] - q[b]) != (int)(a - b), "queens are safe");
        check(queens2::countQueens(n) == counts[n - 1], "count of queens");
    }
    for (int n = 0; n < 6; n++) {
        string items = string("ABCDE").substr(0, n);
        set<string> want, got2;
        string p = items;
        do want.insert(p); while (next_permutation(p.begin(), p.end()));
        vector<string> got = perm::permutations(items);
        size_t many = 0;
        perm2::permutations(items, [&](const string& s) { got2.insert(s); many++; });
        check(got.size() == want.size() && set<string>(got.begin(), got.end()) == want && got2 == want && many == want.size(), "permutations");
    }
    for (int n : {5, 6, 8}) {
        knight::Tour t{n, vector<vector<int>>(n, vector<int>(n, 0))};
        check(t.go(0, 0, 1), "tour exists");
        map<int, pair<int, int>> at;
        for (int r = 0; r < n; r++) for (int c = 0; c < n; c++) at[t.board[r][c]] = {r, c};
        check((int)at.size() == n * n && at.count(1) && at.count(n * n), "every field");
        for (int k = 1; k < n * n; k++) check(pow(at[k].first - at[k + 1].first, 2) + pow(at[k].second - at[k + 1].second, 2) == 5, "knight's move");
    }

    for (int t = 0; t < 300; t++) {
        int n = pick(1, 7);
        vector<int> numbers(n);
        for (int& v : numbers) v = pick(1, 15);
        int goal = pick(1, 40);
        vector<vector<int>> want, got = subsets::subsetsWithSum(numbers, goal);
        for (int m = 1; m < 1 << n; m++) {
            vector<int> s;
            for (int i = 0; i < n; i++) if (m >> i & 1) s.push_back(numbers[i]);
            sort(s.begin(), s.end());
            if (accumulate(s.begin(), s.end(), 0) == goal) want.push_back(s);
        }
        sort(want.begin(), want.end());
        sort(got.begin(), got.end());
        check(got == want, "sum of subsets");

        vector<vector<int>> near(n);
        vector<vector<bool>> edge(n, vector<bool>(n, false));
        for (int a = 0; a < n; a++) for (int b = 0; b < a; b++) if (pick(0, 99) < 55) {
            near[a].push_back(b);
            near[b].push_back(a);
            edge[a][b] = edge[b][a] = true;
        }
        vector<int> way = ham::hamiltonianCycle(near);
        bool exists = false;
        if (n > 2) orders(n, [&](const vector<int>& p) {
            bool ok = edge[0][p[0]] && edge[p.back()][0];
            for (int i = 1; i < n - 1; i++) ok = ok && edge[p[i - 1]][p[i]];
            exists = exists || ok;
        });
        check(way.empty() != exists, "round trip exists");
        if (exists) {
            check((int)way.size() == n + 1 && way[0] == way[n] && (int)set<int>(way.begin(), way.end()).size() == n, "round trip visits all");
            for (int i = 0; i < n; i++) check(edge[way[i]][way[i + 1]], "round trip uses edges");
        }

        vector<int> c = colour::fewestColours(near);
        int m = *max_element(c.begin(), c.end());
        for (int a = 0; a < n; a++) for (int b : near[a]) check(c[a] != c[b], "colours differ");
        function<bool(int, int, vector<int>&)> can = [&](int v, int k, vector<int>& with) {
            if (v == n) return true;
            for (int x = 0; x < k; x++) {
                bool ok = true;
                for (int u : near[v]) if (u < v && with[u] == x) ok = false;
                with[v] = x;
                if (ok && can(v + 1, k, with)) return true;
            }
            return false;
        };
        vector<int> with(n);
        check(!can(0, m - 1, with), "fewest colours");

        int h = pick(1, 7), w = pick(2, 7);
        vector<string> rows(h, string(w, '.'));
        for (int r = 0; r < h; r++) for (int k = 0; k < w; k++) if (r + k > 0 && r + k < h + w - 2 && pick(0, 9) < 3) rows[r][k] = '#';
        set<pair<int, int>> seen = {{0, 0}};
        vector<pair<int, int>> todo = {{0, 0}};
        for (size_t i = 0; i < todo.size(); i++) {
            auto [r, k] = todo[i];
            for (pair<int, int> f : {pair{r + 1, k}, pair{r - 1, k}, pair{r, k + 1}, pair{r, k - 1}})
                if (f.first >= 0 && f.first < h && f.second >= 0 && f.second < w && rows[f.first][f.second] == '.' && seen.insert(f).second) todo.push_back(f);
        }
        auto path = rat::solveMaze(rows);
        check(path.empty() != (seen.count({h - 1, w - 1}) > 0), "way out exists");
        for (size_t i = 0; i < path.size(); i++) {
            check(rows[path[i].first][path[i].second] == '.', "no wall");
            if (i) check(abs(path[i].first - path[i - 1].first) + abs(path[i].second - path[i - 1].second) == 1, "one step");
        }

        vector<bag::Item> items(n);
        for (auto& i : items) i = {pick(1, 12), pick(1, 50)};
        int size = pick(1, 30), best = 0;
        vector<jobs::Job> work(n);
        for (auto& j : work) j = {pick(1, 6), pick(1, 90)};
        int most = 0;
        for (int s = 0; s < 1 << n; s++) {
            int kg = 0, worth = 0, profit = 0;
            vector<int> due;
            for (int i = 0; i < n; i++) if (s >> i & 1) {
                kg += items[i].weight;
                worth += items[i].value;
                profit += work[i].profit;
                due.push_back(work[i].deadline);
            }
            if (kg <= size) best = max(best, worth);
            sort(due.begin(), due.end());
            bool ok = true;
            for (size_t i = 0; i < due.size(); i++) if (due[i] <= (int)i) ok = false;
            if (ok) most = max(most, profit);
        }
        auto [value, chosen] = bag::knapsack(items, size);
        int kg = 0, worth = 0;
        for (int i : chosen) {
            kg += items[i].weight;
            worth += items[i].value;
        }
        check(value == best && worth == best && kg <= size, "knapsack");
        auto [profit, order] = jobs::jobSequencing(work);
        int earned = 0;
        for (size_t i = 0; i < order.size(); i++) {
            earned += work[order[i]].profit;
            check(work[order[i]].deadline > (int)i, "deadline");
        }
        check(profit == most && earned == most, "jobs");

        int k = pick(2, 6);
        tour::Table table(k, vector<int>(k, 0));
        for (int a = 0; a < k; a++) for (int b = 0; b < k; b++) if (a != b) table[a][b] = pick(0, 9) ? pick(1, 40) : tour::INF;
        auto [length, trip] = tour::shortestTrip(table);
        long long shortest = tour::INF;
        orders(k, [&](const vector<int>& p) {
            long long sum = table[0][p[0]] + (long long)table[p.back()][0];
            for (int i = 1; i < k - 1; i++) sum += table[p[i - 1]][p[i]];
            shortest = min(shortest, sum);
        });
        check(length == shortest, "shortest trip");
        long long walked = 0;
        for (size_t i = 1; i < trip.size(); i++) walked += table[trip[i - 1]][trip[i]];
        check(trip.empty() == (length == tour::INF) && (trip.empty() || (walked == length && (int)trip.size() == k + 1)), "trip");
    }

    auto slide = [](array<int, 16>& b, int tile) {
        int gap = find(b.begin(), b.end(), 0) - b.begin(), at = find(b.begin(), b.end(), tile) - b.begin();
        check(abs(gap / 4 - at / 4) + abs(gap % 4 - at % 4) == 1, "tile is next to the gap");
        swap(b[gap], b[at]);
    };
    for (int t = 0; t < 40; t++) {
        array<int, 16> board = tiles::GOAL;
        for (int s = pick(0, 14); s > 0; s--) {
            int gap = find(board.begin(), board.end(), 0) - board.begin(), to;
            do to = gap + array<int, 4>{1, -1, 4, -4}[pick(0, 3)];
            while (to < 0 || to > 15 || abs(gap / 4 - to / 4) + abs(gap % 4 - to % 4) != 1);
            swap(board[gap], board[to]);
        }
        vector<int> a = tiles::solve(board);
        tiles2::Puzzle puzzle{board, {}};
        vector<int> b = puzzle.solve();
        check(a.size() == b.size(), "same number of moves");
        for (const auto& way : {a, b}) {
            array<int, 16> now = board;
            for (int tile : way) slide(now, tile);
            check(now == tiles::GOAL, "solved");
        }
    }

    for (int t = 0; t < 12; t++) {
        vector<int> digits = {1, 2, 3, 4, 5, 6, 7, 8, 9};
        shuffle(digits.begin(), digits.end(), rng);
        vector<vector<int>> grid(9, vector<int>(9));
        for (int r = 0; r < 9; r++) for (int c = 0; c < 9; c++) grid[r][c] = pick(0, 99) < 45 ? digits[(3 * (r % 3) + r / 3 + c) % 9] : 0;
        for (int v = 0; v < 2; v++) {
            auto g = grid;
            check(v ? su2::Sudoku(g).solve() : su::solve(g), "sudoku has a solution");
            for (int i = 0; i < 9; i++) {
                set<int> row, col, block;
                for (int k = 0; k < 9; k++) {
                    row.insert(g[i][k]);
                    col.insert(g[k][i]);
                    block.insert(g[i / 3 * 3 + k / 3][i % 3 * 3 + k % 3]);
                    check(grid[i][k] == 0 || grid[i][k] == g[i][k], "given digits stay");
                }
                check(row.size() == 9 && col.size() == 9 && block.size() == 9 && !row.count(0), "sudoku rules");
            }
        }
    }
    cout << "backtracking ok\n";
}
