#include <iostream>
#include <utility>
#include <vector>
using namespace std;

struct DisjointSets {
    // One array instead of two: the parent of an item, or minus the size of the set for a root.
    vector<int> link;

    DisjointSets(int n) : link(n, -1) {}

    // Returns the root of the set that holds x.
    int find(int x) {
        while (link[x] >= 0) {
            int above = link[x];
            if (link[above] >= 0) link[x] = link[above];     // skip one node, so the way is half as long next time
            x = link[x];
        }
        return x;
    }

    // Joins the sets of x and y. Returns false if they were already one set.
    bool unite(int x, int y) {                               // "union" is a reserved word in C++
        int a = find(x), b = find(y);
        if (a == b) return false;
        if (link[a] > link[b]) swap(a, b);                   // a had the smaller set
        link[a] += link[b];
        link[b] = a;
        return true;
    }
};

int main() {
    DisjointSets sets(6);
    sets.unite(0, 1);
    sets.unite(2, 3);
    sets.unite(1, 3);
    cout << boolalpha << (sets.find(0) == sets.find(2)) << '\n';     // true
    cout << (sets.find(0) == sets.find(4)) << '\n';                  // false
    cout << sets.unite(0, 3) << '\n';                                // false
}
