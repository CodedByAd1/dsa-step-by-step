#include <algorithm>
#include <iostream>
#include <map>
#include <string>
#include <vector>
using namespace std;

// Ukkonen's algorithm. It reads the text once, from left to right.
struct SuffixTree {
    static const int OPEN = 1 << 30;     // a leaf has no end, so it grows by itself
    struct Node {
        int start, end;                  // the link is text[start..end)
        int link = 0;                    // leads to the node for the same path without its first letter
        map<char, int> kids;
        Node(int s, int e) : start(s), end(e) {}
    };
    string text;
    vector<Node> nodes;                  // node 0 is the root

    int add(int start, int end) {
        nodes.emplace_back(start, end);
        return nodes.size() - 1;
    }

    SuffixTree(const string& given) : text(given + '$') {
        add(0, 0);
        int node = 0, edge = 0, length = 0;   // where we stand: `length` letters into the link of text[edge]
        int waiting = 0;                      // suffixes without an own leaf so far
        for (int i = 0; i < (int)text.size(); i++) {
            waiting++;
            int last = 0;                     // the inner node that still needs its link
            while (waiting > 0) {
                if (length == 0) edge = i;
                if (!nodes[node].kids.count(text[edge])) {
                    int leaf = add(i, OPEN);
                    nodes[node].kids[text[edge]] = leaf;
                    if (last) nodes[last].link = node;
                    last = 0;
                } else {
                    int kid = nodes[node].kids[text[edge]];
                    int size = min(nodes[kid].end, i + 1) - nodes[kid].start;
                    if (length >= size) {     // the place is further down
                        node = kid;
                        edge += size;
                        length -= size;
                        continue;
                    }
                    if (text[nodes[kid].start + length] == text[i]) {
                        length++;             // already in the tree, so all shorter ones are too
                        if (last) nodes[last].link = node;
                        break;
                    }
                    int top = add(nodes[kid].start, nodes[kid].start + length);
                    int leaf = add(i, OPEN);
                    nodes[node].kids[text[edge]] = top;
                    nodes[top].kids[text[i]] = leaf;
                    nodes[kid].start += length;
                    nodes[top].kids[text[nodes[kid].start]] = kid;
                    if (last) nodes[last].link = top;
                    last = top;
                }
                waiting--;
                if (node == 0 && length > 0) {
                    length--;
                    edge = i - waiting + 1;
                } else if (node != 0) {
                    node = nodes[node].link;
                }
            }
        }
    }

    // Lists every path from the root to a leaf.
    void suffixes(int node, string path, vector<string>& out) const {
        const Node& n = nodes[node];
        path += text.substr(n.start, n.end == OPEN ? string::npos : n.end - n.start);
        if (n.kids.empty()) out.push_back(path);
        for (auto [letter, kid] : n.kids) suffixes(kid, path, out);
    }
};

int main() {
    SuffixTree tree("BANANA");
    vector<string> all;
    tree.suffixes(0, "", all);
    for (const string& s : all) cout << s << ' ';   // $ A$ ANA$ ANANA$ BANANA$ NA$ NANA$
    cout << '\n';
}
