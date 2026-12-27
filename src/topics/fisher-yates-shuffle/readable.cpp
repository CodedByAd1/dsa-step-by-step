#include <iostream>
#include <random>
#include <utility>
#include <vector>
using namespace std;

// Puts the cards into a random order. Every order is equally likely.
void shuffleCards(vector<int>& cards, mt19937& randomNumbers) {
    for (int i = (int)cards.size() - 1; i > 0; i--) {
        uniform_int_distribution<int> anyPlace(0, i);   // i itself is allowed
        swap(cards[i], cards[anyPlace(randomNumbers)]);
    }
}

int main() {
    mt19937 randomNumbers(1);       // use random_device{}() instead of 1 for a new order each time
    vector<int> cards = {1, 2, 3, 4, 5, 6, 7, 8};
    shuffleCards(cards, randomNumbers);
    for (int card : cards) cout << card << ' ';         // with GCC: 2 3 8 1 6 5 7 4
}
