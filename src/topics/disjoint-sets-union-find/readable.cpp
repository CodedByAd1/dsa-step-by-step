#include <iostream>
#include <utility>
#include <vector>
using namespace std;

struct DisjointSets {
    vector<int> parent, size;

    DisjointSets(int n) : parent(n), size(n, 1) {
        for (int i = 0; i < n; i++) parent[i] = i;       // every item is the root of its own set
    }

    // Returns the root of the set that holds x.
    int find(int x) {
        int root = x;
        while (parent[root] != root) root = parent[root];
        while (parent[x] != root) {                      // point every node on the way at the root
            int above = parent[x];
            parent[x] = root;
            x = above;
        }
        return root;
    }

    // Joins the sets of x and y. Returns false if they were already one set.
    bool unite(int x, int y) {                           // "union" is a reserved word in C++
        int a = find(x), b = find(y);
        if (a == b) return false;
        if (size[a] < size[b]) swap(a, b);
        parent[b] = a;                                   // the smaller tree goes below the larger one
        size[a] += size[b];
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
