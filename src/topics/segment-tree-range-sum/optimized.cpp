#include <iostream>
#include <vector>
using namespace std;

// The numbers are the second half of one list, and tree[i] = tree[2i] + tree[2i + 1]. No recursion.
class SegmentTree {
public:
    SegmentTree(const vector<int>& numbers) : n(numbers.size()), tree(2 * n) {
        for (int i = 0; i < n; i++) tree[n + i] = numbers[i];
        for (int i = n - 1; i > 0; i--) tree[i] = tree[2 * i] + tree[2 * i + 1];
    }

    long long query(int first, int last) const {
        long long total = 0;
        // right is just behind the range
        for (int left = first + n, right = last + n + 1; left < right; left /= 2, right /= 2) {
            if (left % 2) total += tree[left++];         // a right child, so its parent is too large
            if (right % 2) total += tree[--right];
        }
        return total;
    }

    void change(int place, int value) {
        int i = place + n;
        tree[i] = value;
        for (i /= 2; i > 0; i /= 2) tree[i] = tree[2 * i] + tree[2 * i + 1];
    }

private:
    int n;
    vector<long long> tree;
};

int main() {
    SegmentTree tree({5, 8, 6, 3, 2, 7, 2, 6});
    cout << tree.query(2, 6) << '\n';   // 20
    tree.change(3, 9);
    cout << tree.query(2, 6) << '\n';   // 26
}
