#include <iostream>
#include <memory>
using namespace std;

struct Box {
    long long sum = 0;
    unique_ptr<Box> left, right;        // made only when they are needed
};

// Sums over the places 1 to size, which may be a very large number.
class DynamicSegmentTree {
public:
    DynamicSegmentTree(long long size) : size(size) {}

    void add(long long place, long long value) {
        Box* box = &root;
        long long lo = 1, hi = size;
        while (true) {
            box->sum += value;
            if (lo == hi) return;
            long long mid = (lo + hi) / 2;
            bool left = place <= mid;
            unique_ptr<Box>& half = left ? box->left : box->right;
            if (!half) half = make_unique<Box>();
            box = half.get();
            (left ? hi : lo) = left ? mid : mid + 1;
        }
    }

    long long query(long long first, long long last) const { return query(&root, 1, size, first, last); }

private:
    long long size;
    Box root;

    long long query(const Box* box, long long lo, long long hi, long long first, long long last) const {
        if (!box || hi < first || last < lo) return 0;       // nothing was ever added here
        if (first <= lo && hi <= last) return box->sum;
        long long mid = (lo + hi) / 2;
        return query(box->left.get(), lo, mid, first, last) + query(box->right.get(), mid + 1, hi, first, last);
    }
};

int main() {
    DynamicSegmentTree tree(1'000'000'000);
    tree.add(12, 5);
    tree.add(999'999'999, 8);
    tree.add(14, 3);
    cout << tree.query(10, 40) << ' ' << tree.query(1, 1'000'000'000) << '\n';   // 8 16
}
