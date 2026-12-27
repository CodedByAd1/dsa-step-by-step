#include <algorithm>
#include <cmath>
#include <iostream>
#include <vector>
using namespace std;

// Sums of ranges with one sum for each block. Places count from 0.
class SqrtBlocks {
public:
    SqrtBlocks(const vector<int>& list) : numbers(list), size(max(1, (int)sqrt(list.size()))), sums(list.size() / size + 1) {
        for (size_t i = 0; i < list.size(); i++) sums[i / size] += list[i];
    }

    long long query(int first, int last) const {
        long long total = 0;
        for (int i = first; i <= last;) {
            if (i % size == 0 && i + size - 1 <= last) {     // a whole block
                total += sums[i / size];
                i += size;
            } else {
                total += numbers[i];
                i++;
            }
        }
        return total;
    }

    void change(int place, int value) {
        sums[place / size] += value - numbers[place];
        numbers[place] = value;
    }

private:
    vector<int> numbers;
    int size;
    vector<long long> sums;
};

int main() {
    SqrtBlocks blocks({5, 8, 6, 3, 2, 7, 2, 6, 4});
    cout << blocks.query(1, 7) << '\n';   // 34
    blocks.change(3, 9);
    cout << blocks.query(1, 7) << '\n';   // 40
}
