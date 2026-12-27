#include <cmath>
#include <iostream>
#include <random>
using namespace std;

// Throws n darts at a square, and counts those that land in the quarter circle.
double estimatePi(int n, mt19937& randomNumbers) {
    uniform_real_distribution<double> anywhere(0, 1);
    int inside = 0;
    for (int i = 0; i < n; i++) {
        double x = anywhere(randomNumbers), y = anywhere(randomNumbers);
        if (x * x + y * y <= 1) inside++;
    }
    return 4.0 * inside / n;
}

int main() {
    mt19937 randomNumbers(1);
    double guess = estimatePi(1000000, randomNumbers);
    cout << round(guess * 10) / 10 << '\n';     // 3.1
}
