#include <iostream>
#include <random>
#include <vector>
using namespace std;

const int LEVELS = 16;                   // enough for about 2^16 keys

struct Node {
    int key;
    vector<Node*> next;                  // one link for each level
    Node(int k, int height) : key(k), next(height, nullptr) {}
};

struct SkipList {
    Node* head = new Node(0, LEVELS);    // its key is never used
    mt19937 coin{random_device{}()};

    // For each level, the last node whose key is smaller than key.
    vector<Node*> lastBefore(int key) const {
        vector<Node*> last(LEVELS);
        Node* node = head;
        for (int level = LEVELS - 1; level >= 0; level--) {
            while (node->next[level] && node->next[level]->key < key) {
                node = node->next[level];            // go right
            }
            last[level] = node;                      // go down
        }
        return last;
    }

    bool search(int key) const {
        Node* node = lastBefore(key)[0]->next[0];
        return node && node->key == key;
    }

    void insert(int key) {
        if (search(key)) return;
        int height = 1;
        while (height < LEVELS && coin() % 2) height++;      // flip a coin
        Node* node = new Node(key, height);
        vector<Node*> last = lastBefore(key);
        for (int level = 0; level < height; level++) {
            node->next[level] = last[level]->next[level];
            last[level]->next[level] = node;
        }
    }

    void erase(int key) {
        vector<Node*> last = lastBefore(key);
        Node* node = last[0]->next[0];
        if (!node || node->key != key) return;
        for (int level = 0; level < int(node->next.size()); level++) {
            last[level]->next[level] = node->next[level];
        }
        delete node;
    }

    // All keys in sorted order. Level 0 links every node.
    vector<int> keys() const {
        vector<int> found;
        for (Node* node = head->next[0]; node; node = node->next[0]) found.push_back(node->key);
        return found;
    }
};

int main() {
    SkipList numbers;
    for (int key : {50, 30, 70, 20, 40, 60, 80}) numbers.insert(key);
    numbers.erase(30);
    for (int key : numbers.keys()) cout << key << ' ';                    // 20 40 50 60 70 80
    cout << '\n' << (numbers.search(40) ? "found" : "missing") << '\n';   // found
    cout << (numbers.search(30) ? "found" : "missing") << '\n';           // missing
}
