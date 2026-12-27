// Runs the C++ programs for trees against separate, simpler methods.
// The headers come first, so that including a program inside a namespace adds only its own code.
#include <algorithm>
#include <climits>
#include <cmath>
#include <cstdlib>
#include <iostream>
#include <map>
#include <queue>
#include <random>
#include <set>
#include <sstream>
#include <stack>
#include <string>
#include <unordered_map>
#include <utility>
#include <vector>
#define main demo
namespace terms {
#include "../src/topics/binary-tree-terms-and-types-full-complete-extended/readable.cpp"
}
namespace stored {
#include "../src/topics/binary-tree-array-and-linked-representation/readable.cpp"
}
namespace walks1 {
#include "../src/topics/traversals-preorder-inorder-postorder-level-order/readable.cpp"
}
namespace walks2 {
#include "../src/topics/traversals-preorder-inorder-postorder-level-order/optimized.cpp"
}
namespace building1 {
#include "../src/topics/building-a-tree-from-its-traversals/readable.cpp"
}
namespace building2 {
#include "../src/topics/building-a-tree-from-its-traversals/optimized.cpp"
}
namespace expressions {
#include "../src/topics/expression-tree/readable.cpp"
}
namespace threads {
#include "../src/topics/threaded-binary-tree/readable.cpp"
}
namespace lca1 {
#include "../src/topics/lowest-common-ancestor/readable.cpp"
}
namespace lca2 {
#include "../src/topics/lowest-common-ancestor/optimized.cpp"
}
namespace bst {
#include "../src/topics/binary-search-tree/readable.cpp"
}
namespace redblack {
#include "../src/topics/red-black-tree/readable.cpp"
}
namespace splay {
#include "../src/topics/splay-tree/readable.cpp"
}
namespace treap {
#include "../src/topics/treap/readable.cpp"
}
namespace scapegoat {
#include "../src/topics/scapegoat-tree/readable.cpp"
}
namespace multiway {
#include "../src/topics/multi-way-search-tree/readable.cpp"
}
namespace two34 {
#include "../src/topics/2-3-4-tree/readable.cpp"
}
// Without const, the test can also try the other degrees.
#define const
namespace btree {
#include "../src/topics/b-tree/readable.cpp"
}
namespace bplus {
#include "../src/topics/b-plus-tree/readable.cpp"
}
#undef const
namespace skip {
#include "../src/topics/skip-list/readable.cpp"
}
namespace trie {
#include "../src/topics/trie/readable.cpp"
}
namespace radix {
#include "../src/topics/compressed-trie-radix-tree/readable.cpp"
}
namespace ternary {
#include "../src/topics/ternary-search-tree/readable.cpp"
}
namespace sets1 {
#include "../src/topics/disjoint-sets-union-find/readable.cpp"
}
namespace sets2 {
#include "../src/topics/disjoint-sets-union-find/optimized.cpp"
}
#undef main

#define CHECK(x) do { if (!(x)) { std::cerr << "failed at line " << __LINE__ << ": " #x "\n"; std::exit(1); } } while (0)
std::mt19937 rng(7);
int pick(int low, int high) { return std::uniform_int_distribution<int>(low, high)(rng); }

// A tree as a map from its places in an array to its names. The children of i are 2i + 1 and 2i + 2.
using Plain = std::map<int, char>;
Plain grow(int most, bool complete) {
    std::string names = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    std::shuffle(names.begin(), names.end(), rng);
    Plain plain;
    std::vector<int> open{0};
    for (int n = pick(0, most); n > 0; n--) {
        int k = complete ? 0 : pick(0, (int)open.size() - 1), i = open[k];
        open.erase(open.begin() + k);
        plain[i] = names[n];
        open.push_back(2 * i + 1);
        open.push_back(2 * i + 2);
    }
    return plain;
}
template <class Node> Node* link(const Plain& plain, int i = 0) {
    if (!plain.count(i)) return nullptr;
    Node* node = new Node{plain.at(i)};
    node->left = link<Node>(plain, 2 * i + 1);
    node->right = link<Node>(plain, 2 * i + 2);
    return node;
}
std::string walk(const Plain& plain, char order, int i = 0) {
    if (!plain.count(i)) return "";
    std::string name(1, plain.at(i)), left = walk(plain, order, 2 * i + 1), right = walk(plain, order, 2 * i + 2);
    return order == '<' ? name + left + right : order == '=' ? left + name + right : left + right + name;
}

struct Expression { std::string postfix, infix; double value; };
Expression expression(int n) {
    if (n == 1) { std::string digit = std::to_string(pick(1, 9)); return {digit, digit, std::stod(digit)}; }
    int k = pick(1, n - 1);
    Expression a = expression(k), b = expression(n - k);
    char op = "+-*/"[pick(0, 3)];
    if (op == '/' && b.value == 0) op = '+';
    double value = op == '+' ? a.value + b.value : op == '-' ? a.value - b.value : op == '*' ? a.value * b.value : a.value / b.value;
    return {a.postfix + ' ' + b.postfix + ' ' + op, '(' + a.infix + ' ' + op + ' ' + b.infix + ')', value};
}

// The rule of each search tree.
template <class Node> std::pair<int, int> order(Node* n, long low = LONG_MIN, long high = LONG_MAX) {
    if (!n) return {0, 0};
    CHECK(low < n->key && n->key < high);
    auto [a, h] = order(n->left, low, n->key);
    auto [b, k] = order(n->right, n->key, high);
    return {a + b + 1, 1 + std::max(h, k)};
}
int black(redblack::Node* n) {
    if (!n) return 0;
    for (auto* kid : {n->left, n->right}) CHECK(!kid || (kid->parent == n && !(n->red && kid->red)));
    int a = black(n->left);
    CHECK(a == black(n->right));
    return a + !n->red;
}
void splayed(splay::Node* n) {
    if (!n) return;
    for (auto* kid : {n->left, n->right}) { CHECK(!kid || kid->parent == n); splayed(kid); }
}
void heaped(treap::Node* n) {
    if (!n) return;
    for (auto* kid : {n->left, n->right}) { CHECK(!kid || kid->priority <= n->priority); heaped(kid); }
}
// Returns the level of the leaves. In a B+ tree a key may be equal to the guide before it.
template <class Node> int filled(const Node* n, int most, int least, int upper, bool copies, bool top = true, long low = LONG_MIN, long high = LONG_MAX) {
    int size = (int)n->keys.size();
    CHECK(size <= most && (top || size >= (n->kids.empty() ? least : upper)) && std::is_sorted(n->keys.begin(), n->keys.end()));
    for (int key : n->keys) CHECK((copies ? low <= key : low < key) && key < high);
    if (n->kids.empty()) return 0;
    CHECK((int)n->kids.size() == size + 1);
    int level = -1;
    for (int i = 0; i <= size; i++) {
        int below = filled(n->kids[i], most, least, upper, copies, false, i ? n->keys[i - 1] : low, i < size ? n->keys[i] : high);
        CHECK(level < 0 || below == level);
        level = below;
    }
    return level + 1;
}

struct Treap {          // gives the treap, which is written as functions, the same shape as the others
    treap::Node* root = nullptr;
    void insert(int key) { root = treap::insert(root, key); }
    void erase(int key) { root = treap::erase(root, key); }
    bool search(int key) { return treap::search(root, key); }
    std::vector<int> keys() { std::vector<int> found; treap::keys(root, found); return found; }
};
struct BPlus : bplus::BPlusTree { std::vector<int> keys() { return keysFrom(INT_MIN); } };

template <class Tree, class Rule> void behaves(Rule rule) {
    for (int t = 0; t < 60; t++) {
        Tree tree;
        std::set<int> plain;
        int top = t % 3 ? 30 : 300;
        for (int k = 0; k < 400; k++) {
            int key = pick(1, top), probe = pick(1, top);
            if (pick(0, 99) < (k < 200 ? 75 : 35)) { tree.insert(key); plain.insert(key); }
            else { tree.erase(key); plain.erase(key); }
            rule(tree);
            CHECK(tree.keys() == std::vector<int>(plain.begin(), plain.end()));
            CHECK((tree.search(probe) ? 1 : 0) == (int)plain.count(probe));
        }
    }
    Tree tree;              // sorted keys are the worst case
    for (int key = 0; key < 2000; key++) tree.insert(key);
    rule(tree);
    CHECK(tree.keys().size() == 2000 && tree.search(1999) && !tree.search(2000));
}
template <class Tree> void spells() {
    for (int t = 0; t < 60; t++) {
        Tree tree;
        std::set<std::string> plain;
        for (int k = 0; k < 200; k++) {
            std::string word;
            for (int n = pick(1, 5); n > 0; n--) word += "abc"[pick(0, 2)];
            if (pick(0, 9) < 5) { tree.insert(word); plain.insert(word); }
            else { tree.erase(word); plain.erase(word); }
            for (const std::string& probe : {word, word.substr(0, 2), word + "a"}) CHECK(tree.search(probe) == (plain.count(probe) == 1));
            std::string start = word.substr(0, pick(1, 3));
            std::vector<std::string> want;
            for (auto& w : plain) if (w.rfind(start, 0) == 0) want.push_back(w);
            CHECK(tree.startsWith(start) == want);
        }
    }
}
template <class Sets> void joins() {
    for (int t = 0; t < 300; t++) {
        int n = pick(1, 20);
        Sets sets(n);
        std::vector<int> plain(n);
        for (int i = 0; i < n; i++) plain[i] = i;
        for (int k = 0; k < 30; k++) {
            int x = pick(0, n - 1), y = pick(0, n - 1), old = plain[y];
            CHECK(sets.unite(x, y) == (plain[x] != old));
            for (int& group : plain) if (group == old) group = plain[x];
            for (int i = 0; i < n; i++) CHECK((sets.find(i) == sets.find(x)) == (plain[i] == plain[x]));
        }
    }
}

int main() {
    for (int t = 0; t < 1500; t++) {
        Plain plain = grow(9, t % 4 == 0);
        int n = (int)plain.size(), leaves = 0, single = 0, last = plain.empty() ? -1 : plain.rbegin()->first;
        std::string level;
        for (auto [i, name] : plain) {
            int kids = (int)(plain.count(2 * i + 1) + plain.count(2 * i + 2));
            leaves += kids == 0;
            single += kids == 1;
            level += name;
        }
        auto* a = link<terms::Node>(plain);
        CHECK(terms::countNodes(a) == n && terms::leaves(a) == leaves && terms::isFull(a) == (single == 0) && terms::isComplete(a) == (last == n - 1));
        CHECK(terms::height(a) == (n ? (int)std::log2(last + 1) : -1) && terms::extendedSquares(a) == n + 1);
        std::vector<int> array = stored::toArray(link<stored::Node>(plain));
        CHECK((int)array.size() == last + 1 && stored::toArray(stored::toNodes(array)) == array);
        for (int i = 0; i <= last; i++) CHECK(array[i] == (plain.count(i) ? plain[i] : stored::EMPTY));
        for (auto [i, name] : plain) CHECK(stored::parent(array, i) == (i ? plain[(i - 1) / 2] : stored::EMPTY));
        std::string pre = walk(plain, '<'), in = walk(plain, '='), post = walk(plain, '>');
        std::string found[8];
        auto* b = link<walks1::Node>(plain);
        auto* c = link<walks2::Node>(plain);
        walks1::preorder(b, found[0]); walks1::inorder(b, found[1]); walks1::postorder(b, found[2]); walks1::levelOrder(b, found[3]);
        walks2::preorder(c, found[4]); walks2::inorder(c, found[5]); walks2::postorder(c, found[6]); walks2::levelOrder(c, found[7]);
        for (int v : {0, 4}) CHECK(found[v] == pre && found[v + 1] == in && found[v + 2] == post && found[v + 3] == level);
        CHECK(building1::postorder(building1::fromPreorder(pre, in)) == post && building1::preorder(building1::fromPostorder(post, in)) == pre);
        CHECK(building2::postorder(building2::fromPreorder(pre, in)) == post && building2::preorder(building2::fromPostorder(post, in)) == pre);
        auto* d = link<threads::Node>(plain);
        threads::addThreads(d);
        std::vector<int> keys = threads::inorder(d);
        CHECK(std::string(keys.begin(), keys.end()) == in);
        Expression e = expression(pick(1, 8));
        expressions::Node* tree = expressions::buildTree(e.postfix);
        CHECK(expressions::infix(tree) == e.infix && std::abs(expressions::value(tree) - e.value) < 1e-9);
    }
    for (int t = 0; t < 400; t++) {
        int n = pick(1, 40);
        std::vector<int> parent{-1};
        std::vector<lca1::Node*> nodes{new lca1::Node('?')};
        for (int v = 1; v < n; v++) {
            parent.push_back(pick(0, 1) ? v - 1 : pick(0, v - 1));
            nodes.push_back(new lca1::Node('?', nodes[parent[v]]));
        }
        lca2::Ancestors fast(parent);
        for (int k = 0; k < 20; k++) {
            int a = pick(0, n - 1), b = pick(0, n - 1), want = b;
            std::set<int> above;
            for (int v = a; v >= 0; v = parent[v]) above.insert(v);
            while (!above.count(want)) want = parent[want];
            CHECK(lca1::lca(nodes[a], nodes[b]) == nodes[want] && fast.lca(a, b) == want);
        }
    }
    behaves<bst::BinarySearchTree>([](auto& t) { order(t.root); });
    behaves<redblack::RedBlackTree>([](auto& t) { CHECK(!t.root || (!t.root->red && !t.root->parent)); black(t.root); });
    behaves<splay::SplayTree>([](auto& t) { CHECK(!t.root || !t.root->parent); splayed(t.root); });
    behaves<Treap>([](auto& t) { heaped(t.root); });
    behaves<scapegoat::ScapegoatTree>([](auto& t) {
        auto [n, height] = order(t.root);
        CHECK(n == t.size && 3 * n >= 2 * t.largest && height - 1 <= std::log(std::max(1, t.largest)) / std::log(1.5) + 1e-9);
    });
    behaves<multiway::MultiWayTree>([](auto& t) { CHECK(!t.root || (!t.root->keys.empty() && t.root->keys.size() <= 3)); });
    behaves<two34::Tree234>([](auto& t) { filled(t.root, 3, 1, 1, false); });
    for (int d = 3; d <= 6; d++) {
        int least = (d + 1) / 2 - 1;
        btree::DEGREE = bplus::DEGREE = d;
        btree::MOST = bplus::MOST = d - 1;
        btree::LEAST = least;
        behaves<btree::BTree>([=](auto& t) { filled(t.root, d - 1, least, least, false); });
        behaves<BPlus>([=](auto& t) { filled(t.root, d - 1, d / 2, least, true); });
    }
    behaves<skip::SkipList>([](auto&) {});
    spells<trie::Trie>();
    spells<radix::RadixTree>();
    spells<ternary::TernarySearchTree>();
    joins<sets1::DisjointSets>();
    joins<sets2::DisjointSets>();
    std::cout << "trees ok\n";
}
