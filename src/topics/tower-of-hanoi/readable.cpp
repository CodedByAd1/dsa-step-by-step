#include <iostream>
#include <vector>
using namespace std;

struct Move { int disc; char source, target; };

// Adds the moves that bring discs 1 to k from source to target.
void hanoi(int k, char source, char target, char spare, vector<Move>& moves) {
    if (k == 0) return;
    hanoi(k - 1, source, spare, target, moves);     // get the smaller discs out of the way
    moves.push_back({k, source, target});           // move the largest one
    hanoi(k - 1, spare, target, source, moves);     // put the smaller ones on top of it
}

int main() {
    vector<Move> moves;
    hanoi(3, 'A', 'C', 'B', moves);
    for (const Move& m : moves) {
        cout << m.disc << ' ' << m.source << ' ' << m.target << '\n';   // 1 A C, 2 A B, 1 C B, 3 A C, 1 B A, 2 B C, 1 A C
    }
}
