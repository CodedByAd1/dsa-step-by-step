#include <algorithm>
#include <iostream>
#include <memory>
#include <utility>
#include <vector>
using namespace std;

const size_t MOST = 3;                  // room for this many children. Real trees use about 50

struct Box {
    long long left, bottom, right, top;
    long long area() const { return (right - left) * (top - bottom); }
    bool touches(const Box& b) const { return left <= b.right && b.left <= right && bottom <= b.top && b.bottom <= top; }
};

// The smallest box around two boxes.
Box around(const Box& a, const Box& b) {
    return {min(a.left, b.left), min(a.bottom, b.bottom), max(a.right, b.right), max(a.top, b.top)};
}

// How much the area of a box grows if it takes in another one.
long long growth(const Box& box, const Box& other) { return around(box, other).area() - box.area(); }

// A point is a node without children on level 0. Leaves are on level 1.
struct Node {
    Box box;
    int level;
    vector<unique_ptr<Node>> children;
};
using Link = unique_ptr<Node>;

void update(Node& node) {
    node.box = node.children[0]->box;
    for (const Link& child : node.children) node.box = around(node.box, child->box);
}

// Moves about half of the children to a new node, and returns it.
Link split(Node& node) {
    vector<Link> items = move(node.children);
    node.children.clear();
    size_t a = 0, b = 1;                // the two that waste the most space together begin the two halves
    long long worst = -1;
    for (size_t j = 0; j < items.size(); j++) for (size_t i = 0; i < j; i++) {
        long long waste = around(items[i]->box, items[j]->box).area() - items[i]->box.area() - items[j]->box.area();
        if ((i == 0 && j == 1) || waste > worst) {
            a = i;
            b = j;
            worst = waste;
        }
    }
    auto other = make_unique<Node>();
    other->level = node.level;
    node.children.push_back(move(items[a]));
    other->children.push_back(move(items[b]));
    items.erase(items.begin() + b);
    items.erase(items.begin() + a);
    for (size_t left = items.size(); left > 0; left--) {
        update(node);
        update(*other);
        Link& item = items[items.size() - left];
        bool first = growth(node.box, item->box) <= growth(other->box, item->box);
        if (node.children.size() + left <= 2) first = true;             // each half needs two
        else if (other->children.size() + left <= 2) first = false;
        (first ? node : *other).children.push_back(move(item));
    }
    update(node);
    update(*other);
    return other;
}

// Returns a new node if this one had to be split.
Link insertInto(Node& node, Link point) {
    if (node.level == 1) {
        node.children.push_back(move(point));
    } else {
        Node* best = node.children[0].get();
        for (const Link& child : node.children) {
            auto cost = [&](const Node& n) { return make_pair(growth(n.box, point->box), n.box.area()); };
            if (cost(*child) < cost(*best)) best = child.get();
        }
        if (Link fresh = insertInto(*best, move(point))) node.children.push_back(move(fresh));
    }
    update(node);
    return node.children.size() > MOST ? split(node) : nullptr;
}

void insert(Link& root, int x, int y) {
    auto point = make_unique<Node>();
    point->box = {x, y, x, y};
    point->level = 0;
    if (!root) {
        root = make_unique<Node>();
        root->level = 1;
    }
    if (Link fresh = insertInto(*root, move(point))) {
        auto top = make_unique<Node>();
        top->level = root->level + 1;
        top->children.push_back(move(root));
        top->children.push_back(move(fresh));
        update(*top);
        root = move(top);
    }
}

// Adds all points in the window to found.
void find(const Node& node, const Box& window, vector<pair<int, int>>& found) {
    if (!node.box.touches(window)) return;
    if (node.level == 0) found.push_back({node.box.left, node.box.bottom});
    for (const Link& child : node.children) find(*child, window, found);
}

int main() {
    Link root;
    vector<pair<int, int>> points = {{52, 58}, {20, 74}, {81, 35}, {33, 22}, {70, 88}, {12, 40}, {91, 66}, {44, 91}, {62, 12}};
    for (auto [x, y] : points) insert(root, x, y);
    vector<pair<int, int>> found;
    find(*root, {58, 28, 96, 72}, found);
    sort(found.begin(), found.end());
    for (auto [x, y] : found) cout << x << ',' << y << ' ';   // 81,35 91,66
    cout << '\n';
}
