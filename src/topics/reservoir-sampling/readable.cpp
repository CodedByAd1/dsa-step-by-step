#include <iostream>
#include <random>
#include <sstream>
#include <vector>
using namespace std;

// Chooses k numbers from a stream of unknown length. Each number has the same chance.
vector<int> sample(istream& stream, int k, mt19937& randomNumbers) {
    vector<int> kept;
    int number;
    for (int i = 0; stream >> number; i++) {
        if (i < k) {
            kept.push_back(number);                 // there is still room
        } else {
            uniform_int_distribution<int> anyPlace(0, i);
            int j = anyPlace(randomNumbers);
            if (j < k) kept[j] = number;            // the new number replaces an old one
        }
    }
    return kept;
}

int main() {
    mt19937 randomNumbers(1);       // use random_device{}() instead of 1 for a new sample each time
    istringstream stream("12 45 7 88 23 56 31 94 60 18");
    for (int number : sample(stream, 3, randomNumbers)) cout << number << ' ';  // with GCC: 94 60 7
}
