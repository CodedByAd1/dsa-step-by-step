#include <iostream>
#include <vector>
using namespace std;

// Sums of ranges, with places that count from 1.
class FenwickTree {
public:
    FenwickTree(const vector<int>& numbers) : n(numbers.size()), tree(n + 1) {
        for (int i = 1; i <= n; i++) {
            tree[i] += numbers[i - 1];
            int up = i + lastOne(i);                 // the next larger node above node i
            if (up <= n) tree[up] += tree[i];
        }
    }

    void add(int place, int more) {
        for (; place <= n; place += lastOne(place)) tree[place] += more;
    }

    long long sumUpTo(int place) const {
        long long total = 0;
        for (; place > 0; place -= lastOne(place)) total += tree[place];
        return total;
    }

    long long query(int first, int last) const { return sumUpTo(last) - sumUpTo(first - 1); }

private:
    int n;
    vector<long long> tree;

    // The value of the last 1 of i in binary: 6 is 110, and its last 1 stands for 2.
    static int lastOne(int i) { return i & -i; }
};

int main() {
    FenwickTree tree({5, 8, 6, 3, 2, 7, 2, 6});
    cout << tree.query(3, 7) << '\n';   // 20
    tree.add(4, 6);
    cout << tree.query(3, 7) << '\n';   // 26
}
