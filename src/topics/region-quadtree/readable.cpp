#include <iostream>
#include <memory>
#include <string>
#include <vector>
using namespace std;

// A block of one colour, or a square that is cut into four parts.
struct Node {
    char colour = 0;                    // '#' or '.', and 0 if it is cut
    unique_ptr<Node> parts[4];          // top left, top right, bottom left, bottom right
};

unique_ptr<Node> build(const vector<string>& pixels, int row, int column, int size) {
    auto node = make_unique<Node>();
    if (size == 1) {
        node->colour = pixels[row][column];
        return node;
    }
    int half = size / 2;
    bool same = true;
    for (int i = 0; i < 4; i++) {
        node->parts[i] = build(pixels, row + (i / 2) * half, column + (i % 2) * half, half);
        same = same && node->parts[i]->colour && node->parts[i]->colour == node->parts[0]->colour;
    }
    if (same) {                                              // four equal blocks become one
        node->colour = node->parts[0]->colour;
        for (auto& part : node->parts) part.reset();
    }
    return node;
}

int countBlocks(const Node& node) {
    if (node.colour) return 1;
    int total = 0;
    for (auto& part : node.parts) total += countBlocks(*part);
    return total;
}

// Reads one pixel from the tree.
char pixel(const Node& root, int size, int row, int column) {
    const Node* node = &root;
    while (!node->colour) {
        size /= 2;
        node = node->parts[2 * (row >= size) + (column >= size)].get();
        row %= size;
        column %= size;
    }
    return node->colour;
}

int main() {
    vector<string> picture = {"........", "........", "....####", "....####", "..######", "..######", "..###...", "..###..."};
    auto tree = build(picture, 0, 0, 8);
    cout << countBlocks(*tree) << ' ' << pixel(*tree, 8, 6, 4) << '\n';   // 16 #
}
