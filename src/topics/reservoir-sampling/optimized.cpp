#include <cmath>
#include <iostream>
#include <random>
#include <sstream>
#include <vector>
using namespace std;

// Like the simple version, but it calculates how many numbers to skip.
vector<int> sample(istream& stream, int k, mt19937& randomNumbers) {
    uniform_real_distribution<double> zeroToOne(0, 1);
    uniform_int_distribution<int> anyPlace(0, k - 1);
    auto above0 = [&] { return 1 - zeroToOne(randomNumbers); };     // log(0) does not exist

    vector<int> kept;
    int number;
    while ((int)kept.size() < k && stream >> number) kept.push_back(number);
    if ((int)kept.size() < k) return kept;                          // the stream was shorter than k

    // Imagine a random number for each item. The k smallest are kept, and w is the largest of them.
    double w = pow(above0(), 1.0 / k);
    while (true) {
        double skip = floor(log(above0()) / log1p(-w));
        for (; skip > 0; skip--) {
            if (!(stream >> number)) return kept;
        }
        if (!(stream >> number)) return kept;
        kept[anyPlace(randomNumbers)] = number;
        w *= pow(above0(), 1.0 / k);
    }
}

int main() {
    mt19937 randomNumbers(2);
    istringstream stream("12 45 7 88 23 56 31 94 60 18");
    for (int number : sample(stream, 3, randomNumbers)) cout << number << ' ';  // with GCC: 18 31 7
}
