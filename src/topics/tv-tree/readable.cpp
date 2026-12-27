#include <algorithm>
#include <climits>
#include <cstdlib>
#include <iostream>
#include <memory>
#include <vector>
using namespace std;

using Vector = vector<int>;

int distanceOf(const Vector& a, const Vector& b) {
    int total = 0;
    for (size_t i = 0; i < a.size(); i++) total += abs(a[i] - b[i]);
    return total;
}

// A group of vectors. Only the features that tell them apart matter.
struct Node {
    vector<Vector> vectors;
    size_t same = 0;                    // so many features are equal for the whole group
    int low = 0, high = 0;              // range of the first feature in which they differ
    vector<unique_ptr<Node>> children;

    Node(vector<Vector> group) : vectors(move(group)) {
        size_t size = vectors[0].size();
        auto allEqual = [&](size_t f) {
            return all_of(vectors.begin(), vectors.end(), [&](const Vector& v) { return v[f] == vectors[0][f]; });
        };
        while (same < size && allEqual(same)) same++;
        if (same == size) return;
        size_t f = same;
        sort(vectors.begin(), vectors.end(), [f](const Vector& a, const Vector& b) { return a[f] < b[f]; });
        low = vectors.front()[f];
        high = vectors.back()[f];
        if (vectors.size() <= 2) return;
        size_t cut = 1;                 // cut where the largest gap is
        for (size_t i = 2; i < vectors.size(); i++)
            if (vectors[i][f] - vectors[i - 1][f] > vectors[cut][f] - vectors[cut - 1][f]) cut = i;
        children.push_back(make_unique<Node>(vector<Vector>(vectors.begin(), vectors.begin() + cut)));
        children.push_back(make_unique<Node>(vector<Vector>(vectors.begin() + cut, vectors.end())));
    }

    // No vector of this group can be nearer than this.
    int bound(const Vector& wanted) const {
        int total = 0;
        for (size_t i = 0; i < same; i++) total += abs(vectors[0][i] - wanted[i]);
        if (same < wanted.size()) total += max({0, low - wanted[same], wanted[same] - high});
        return total;
    }
};

struct Best { int distance = INT_MAX; Vector vector; };

void nearest(const Node& node, const Vector& wanted, Best& best) {
    if (node.children.empty()) {
        for (const Vector& v : node.vectors) {
            int d = distanceOf(v, wanted);
            if (d < best.distance) best = {d, v};
        }
        return;
    }
    const Node* near = node.children[0].get();
    const Node* far = node.children[1].get();
    if (far->bound(wanted) < near->bound(wanted)) swap(near, far);
    for (const Node* child : {near, far})
        if (child->bound(wanted) < best.distance) nearest(*child, wanted, best);
}

int main() {
    Node root({{2, 1, 7, 3, 5}, {2, 1, 7, 9, 4}, {2, 1, 3, 8, 8}, {2, 6, 1, 0, 2}, {8, 5, 5, 1, 3}, {8, 5, 2, 7, 6}, {8, 5, 2, 7, 1}});
    Best best;
    nearest(root, {2, 1, 3, 8, 6}, best);
    cout << best.distance << ':';
    for (int x : best.vector) cout << ' ' << x;   // 2: 2 1 3 8 8
    cout << '\n';
}
