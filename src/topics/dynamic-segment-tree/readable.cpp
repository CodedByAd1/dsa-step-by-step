#include <iostream>
#include <memory>
using namespace std;

struct Node {
    long long sum = 0;
    unique_ptr<Node> left, right;        // made only when they are needed
};

// Sums over the places 1 to size, which may be a very large number.
class DynamicSegmentTree {
public:
    DynamicSegmentTree(long long size) : size(size) {}

    void add(long long place, long long value) {
        Node* node = &root;
        long long lo = 1, hi = size;
        while (true) {
            node->sum += value;
            if (lo == hi) return;
            long long mid = (lo + hi) / 2;
            bool left = place <= mid;
            unique_ptr<Node>& half = left ? node->left : node->right;
            if (!half) half = make_unique<Node>();
            node = half.get();
            (left ? hi : lo) = left ? mid : mid + 1;
        }
    }

    long long query(long long first, long long last) const { return query(&root, 1, size, first, last); }

private:
    long long size;
    Node root;

    long long query(const Node* node, long long lo, long long hi, long long first, long long last) const {
        if (!node || hi < first || last < lo) return 0;       // nothing was ever added here
        if (first <= lo && hi <= last) return node->sum;
        long long mid = (lo + hi) / 2;
        return query(node->left.get(), lo, mid, first, last) + query(node->right.get(), mid + 1, hi, first, last);
    }
};

int main() {
    DynamicSegmentTree tree(1'000'000'000);
    tree.add(12, 5);
    tree.add(999'999'999, 8);
    tree.add(14, 3);
    cout << tree.query(10, 40) << ' ' << tree.query(1, 1'000'000'000) << '\n';   // 8 16
}
