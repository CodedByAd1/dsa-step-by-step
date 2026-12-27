#include <algorithm>
#include <array>
#include <iostream>
#include <map>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

using Board = array<int, 16>;           // 0 is the gap
const Board GOAL = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0};

int misplaced(const Board& board) {
    int count = 0;
    for (int i = 0; i < 16; i++) count += board[i] != 0 && board[i] != GOAL[i];
    return count;
}

struct Node {
    int cost;                           // moves + tiles that are not in place
    Board board;
    vector<int> tiles;                  // the tiles that were moved
    bool operator<(const Node& other) const {
        return cost != other.cost ? cost > other.cost : tiles.size() < other.tiles.size();
    }
};

// Returns the tiles to slide, in order. The board must be solvable.
vector<int> solve(const Board& start) {
    priority_queue<Node> open;
    map<Board, int> seen;               // the fewest moves to each board
    open.push({misplaced(start), start, {}});
    seen[start] = 0;
    while (true) {
        Node node = open.top();
        open.pop();
        if (node.board == GOAL) return node.tiles;
        int gap = find(node.board.begin(), node.board.end(), 0) - node.board.begin();
        const pair<int, int> sides[] = {{-1, 0}, {0, 1}, {1, 0}, {0, -1}};
        for (auto [dr, dc] : sides) {
            int r = gap / 4 + dr, c = gap % 4 + dc;
            if (r < 0 || r > 3 || c < 0 || c > 3) continue;
            Node next = node;
            next.tiles.push_back(node.board[r * 4 + c]);
            swap(next.board[gap], next.board[r * 4 + c]);
            int moves = next.tiles.size();
            auto known = seen.find(next.board);
            if (known != seen.end() && known->second <= moves) continue;
            seen[next.board] = moves;
            next.cost = moves + misplaced(next.board);
            open.push(next);
        }
    }
}

int main() {
    for (int tile : solve({1, 2, 3, 4, 5, 6, 0, 8, 9, 10, 7, 11, 13, 14, 15, 12})) cout << tile << ' ';   // 7 11 12
    cout << '\n';
}
