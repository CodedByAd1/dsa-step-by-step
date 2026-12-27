#include <iostream>
#include <string>
#include <vector>
using namespace std;

struct Run { int count; char letter; };

vector<Run> encode(const string& text) {
    vector<Run> runs;
    for (char letter : text) {
        if (!runs.empty() && runs.back().letter == letter) runs.back().count++;   // the run goes on
        else runs.push_back({1, letter});                                         // a new run begins
    }
    return runs;
}

string decode(const vector<Run>& runs) {
    string text;
    for (const Run& r : runs) text.append(r.count, r.letter);
    return text;
}

int main() {
    vector<Run> runs = encode("AAAAABBBCCDA");
    for (const Run& r : runs) cout << r.count << r.letter;   // 5A3B2C1D1A
    cout << '\n' << decode(runs) << '\n';                    // AAAAABBBCCDA
}
