#include <cmath>
#include <iostream>
#include <random>
#include <vector>
using namespace std;

mt19937 randomNumbers(1);

int randomBox(const vector<bool>& boxes) {
    uniform_int_distribution<int> any(0, (int)boxes.size() - 1);
    return any(randomNumbers);
}

// Opens random boxes until one holds a prize. Always right, but the time is luck.
int lasVegas(const vector<bool>& boxes, int& picks) {
    while (true) {
        int i = randomBox(boxes);
        picks++;
        if (boxes[i]) return i;
    }
}

// Opens at most k random boxes. Always fast, but it may miss: then it returns -1.
int monteCarlo(const vector<bool>& boxes, int k) {
    for (int t = 0; t < k; t++) {
        int i = randomBox(boxes);
        if (boxes[i]) return i;
    }
    return -1;
}

int main() {
    vector<bool> boxes = {false, true, false, false, true, false, false, true};
    int games = 10000, picks = 0, wins = 0;
    for (int g = 0; g < games; g++) {
        lasVegas(boxes, picks);
        if (monteCarlo(boxes, 2) >= 0) wins++;
    }
    cout << round(10.0 * picks / games) / 10 << '\n';   // 2.7: picks for each game, and it always wins
    cout << round(10.0 * wins / games) / 10 << '\n';    // 0.6: the share of games that are won
}
