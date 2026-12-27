#include <iostream>
#include <string>
#include <utility>
#include <vector>
using namespace std;

int division(long long key, int m) {
    return (int)(key % m);
}

int multiplication(long long key, int m) {
    double x = key * 0.6180339887;
    double fraction = x - (long long)x;                     // only the part after the point
    return (int)(fraction * m);
}

int midSquare(long long key, int m) {
    int digits = (int)to_string(m - 1).size();              // as many digits as the largest place
    string square = to_string(key * key);
    int start = max(0, ((int)square.size() - digits) / 2);
    return stoi(square.substr(start, digits)) % m;
}

int folding(long long key, int m) {
    int digits = (int)to_string(m - 1).size();
    string text = to_string(key);
    long long total = 0;
    for (size_t i = 0; i < text.size(); i += digits) total += stoi(text.substr(i, digits));
    return (int)(total % m);
}

// Finds the value for a key at once. Colliding keys share a list.
struct Dictionary {
    vector<vector<pair<long long, string>>> places;
    int (*hashFunction)(long long, int);

    Dictionary(int m, int (*h)(long long, int)) : places(m), hashFunction(h) {}

    void set(long long key, const string& value) {
        auto& place = places[hashFunction(key, (int)places.size())];
        for (auto& [k, v] : place) {
            if (k == key) {
                v = value;
                return;
            }
        }
        place.push_back({key, value});
    }

    string get(long long key) const {
        for (auto& [k, v] : places[hashFunction(key, (int)places.size())]) {
            if (k == key) return v;
        }
        return "none";
    }
};

int main() {
    for (auto h : {division, multiplication, midSquare, folding}) cout << h(52418, 97) << ' ';    // 38 10 64 4
    Dictionary names(97, division);
    names.set(52418, "Asha");
    cout << names.get(52418) << ' ' << names.get(52419) << '\n';                                 // Asha none
}
