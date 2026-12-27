#include <iostream>
#include <vector>
using namespace std;

// Adds a number to a whole range, and finds the sum of a range. Places count from 0.
class LazySegmentTree {
public:
    LazySegmentTree(const vector<int>& numbers) : n(numbers.size()), sum(4 * n), waiting(4 * n) { build(numbers, 1, 0, n - 1); }

    void add(int first, int last, long long more) { add(1, 0, n - 1, first, last, more); }
    long long query(int first, int last) { return query(1, 0, n - 1, first, last); }

private:
    int n;
    vector<long long> sum;
    vector<long long> waiting;          // what the halves of a box still have to get

    void build(const vector<int>& numbers, int box, int lo, int hi) {
        if (lo == hi) {
            sum[box] = numbers[lo];
            return;
        }
        int mid = (lo + hi) / 2;
        build(numbers, 2 * box, lo, mid);
        build(numbers, 2 * box + 1, mid + 1, hi);
        sum[box] = sum[2 * box] + sum[2 * box + 1];
    }

    // Every place of this box grows by more. The halves will hear about it later.
    void give(int box, int lo, int hi, long long more) {
        sum[box] += more * (hi - lo + 1);
        waiting[box] += more;
    }

    // Hands the note of this box down to its halves.
    void push(int box, int lo, int hi) {
        int mid = (lo + hi) / 2;
        give(2 * box, lo, mid, waiting[box]);
        give(2 * box + 1, mid + 1, hi, waiting[box]);
        waiting[box] = 0;
    }

    void add(int box, int lo, int hi, int first, int last, long long more) {
        if (hi < first || last < lo) return;
        if (first <= lo && hi <= last) {
            give(box, lo, hi, more);
            return;
        }
        push(box, lo, hi);
        int mid = (lo + hi) / 2;
        add(2 * box, lo, mid, first, last, more);
        add(2 * box + 1, mid + 1, hi, first, last, more);
        sum[box] = sum[2 * box] + sum[2 * box + 1];
    }

    long long query(int box, int lo, int hi, int first, int last) {
        if (hi < first || last < lo) return 0;
        if (first <= lo && hi <= last) return sum[box];
        push(box, lo, hi);
        int mid = (lo + hi) / 2;
        return query(2 * box, lo, mid, first, last) + query(2 * box + 1, mid + 1, hi, first, last);
    }
};

int main() {
    LazySegmentTree tree({5, 8, 6, 3, 2, 7, 2, 6});
    tree.add(0, 5, 3);
    cout << tree.query(2, 2) << ' ' << tree.query(0, 7) << '\n';   // 9 57
}
