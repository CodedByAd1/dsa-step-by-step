#include <iostream>
using namespace std;

struct Node {
    char name;
    Node* parent;
    int depth;
    Node(char n, Node* p = nullptr) : name(n), parent(p), depth(p ? p->depth + 1 : 0) {}
};

Node* lca(Node* a, Node* b) {
    while (a->depth > b->depth) a = a->parent;       // first bring both to the same level
    while (b->depth > a->depth) b = b->parent;
    while (a != b) {                                 // then climb together until they meet
        a = a->parent;
        b = b->parent;
    }
    return a;
}

int main() {
    Node a('A');
    Node b('B', &a), c('C', &a);
    Node d('D', &b), e('E', &b);
    Node f('F', &d);
    cout << lca(&f, &e)->name << '\n';               // B
    cout << lca(&f, &c)->name << '\n';               // A
}
