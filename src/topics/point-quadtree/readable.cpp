#include <algorithm>
#include <iostream>
#include <memory>
#include <utility>
#include <vector>
using namespace std;

struct Node {
    int x, y;
    unique_ptr<Node> children[4];       // bottom left, bottom right, top left, top right
    Node(int x, int y) : x(x), y(y) {}
};

struct Window { int left, bottom, right, top; };

void insert(unique_ptr<Node>& root, int x, int y) {
    unique_ptr<Node>* place = &root;
    while (*place) {
        Node& node = **place;
        int quarter = 2 * (y >= node.y) + (x >= node.x);     // from 0 to 3
        place = &node.children[quarter];
    }
    *place = make_unique<Node>(x, y);
}

// Adds all points in the window to found.
void find(const unique_ptr<Node>& node, const Window& w, vector<pair<int, int>>& found) {
    if (!node) return;
    if (w.left <= node->x && node->x <= w.right && w.bottom <= node->y && node->y <= w.top) found.push_back({node->x, node->y});
    for (int q = 0; q < 4; q++) {
        bool reachesX = q % 2 ? w.right >= node->x : w.left < node->x;
        bool reachesY = q >= 2 ? w.top >= node->y : w.bottom < node->y;
        if (reachesX && reachesY) find(node->children[q], w, found);
    }
}

int main() {
    unique_ptr<Node> root;
    vector<pair<int, int>> points = {{52, 58}, {20, 74}, {81, 35}, {33, 22}, {70, 88}, {12, 40}, {91, 66}, {44, 91}, {62, 12}};
    for (auto [x, y] : points) insert(root, x, y);
    vector<pair<int, int>> found;
    find(root, {58, 28, 96, 72}, found);
    sort(found.begin(), found.end());
    for (auto [x, y] : found) cout << x << ',' << y << ' ';   // 81,35 91,66
    cout << '\n';
}
