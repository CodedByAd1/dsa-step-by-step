#include <algorithm>
#include <climits>
#include <iostream>
#include <vector>
using namespace std;

// The numbers are the second half of one list, and tree[i] = min(tree[2i], tree[2i + 1]). No recursion.
class SegmentTree {
public:
    SegmentTree(const vector<int>& numbers) : n(numbers.size()), tree(2 * n) {
        for (int i = 0; i < n; i++) tree[n + i] = numbers[i];
        for (int i = n - 1; i > 0; i--) tree[i] = min(tree[2 * i], tree[2 * i + 1]);
    }

    int query(int first, int last) const {
        int best = INT_MAX;
        // right is just behind the range
        for (int left = first + n, right = last + n + 1; left < right; left /= 2, right /= 2) {
            if (left % 2) best = min(best, tree[left++]);         // a right child, so its parent is too large
            if (right % 2) best = min(best, tree[--right]);
        }
        return best;
    }

    void change(int place, int value) {
        int i = place + n;
        tree[i] = value;
        for (i /= 2; i > 0; i /= 2) tree[i] = min(tree[2 * i], tree[2 * i + 1]);
    }

private:
    int n;
    vector<int> tree;
};

int main() {
    SegmentTree tree({5, 8, 6, 3, 2, 7, 2, 6});
    cout << tree.query(2, 6) << '\n';   // 2
    tree.change(4, 9);
    cout << tree.query(2, 6) << '\n';   // 2
}
