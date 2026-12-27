// Runs the string programs in C++ on random texts, and checks them against simple methods.
#include <algorithm>
#include <array>
#include <iostream>
#include <map>
#include <memory>
#include <numeric>
#include <queue>
#include <random>
#include <set>
#include <string>
#include <utility>
#include <vector>

#define main demo
namespace s1 {
#include "../src/topics/naive-string-matching/readable.cpp"
}
namespace s2 {
#include "../src/topics/finite-automaton-matching/readable.cpp"
}
namespace s3 {
#include "../src/topics/finite-automaton-matching/optimized.cpp"
}
namespace s4 {
#include "../src/topics/knuth-morris-pratt/readable.cpp"
}
namespace s5 {
#include "../src/topics/boyer-moore/readable.cpp"
}
namespace s6 {
#include "../src/topics/boyer-moore/optimized.cpp"
}
namespace s7 {
#include "../src/topics/rabin-karp/readable.cpp"
}
namespace s8 {
#include "../src/topics/z-algorithm/readable.cpp"
}
namespace aho {
#include "../src/topics/aho-corasick/readable.cpp"
}
namespace arr1 {
#include "../src/topics/suffix-array/readable.cpp"
}
namespace arr2 {
#include "../src/topics/suffix-array/optimized.cpp"
}
namespace tree1 {
#include "../src/topics/suffix-tree/readable.cpp"
}
namespace tree2 {
#include "../src/topics/suffix-tree/optimized.cpp"
}
namespace pal {
#include "../src/topics/manachers-algorithm/readable.cpp"
}
#undef main
using namespace std;

mt19937 rng(31);
int pick(int a, int b) { return uniform_int_distribution<int>(a, b)(rng); }
void check(bool ok, const string& what) {
    if (!ok) {
        cout << "wrong: " << what << '\n';
        exit(1);
    }
}
string letters(int n, int kinds) {
    string s;
    while (n--) s += (char)('A' + pick(0, kinds - 1));
    return s;
}
vector<int> places(const string& text, const string& word) {
    vector<int> out;
    for (size_t i = 0; i + word.size() <= text.size(); i++) if (text.substr(i, word.size()) == word) out.push_back(i);
    return out;
}

int main() {
    for (int t = 0; t < 600; t++) {
        int kinds = pick(1, 5);
        string text = letters(pick(1, 40), kinds), word = letters(pick(1, 6), kinds);
        vector<int> want = places(text, word);
        check(s1::naiveSearch(text, word) == want, "naive");
        check(s2::automatonSearch(text, word) == want && s3::automatonSearch(text, word) == want, "automaton");
        check(s4::kmp(text, word) == want, "kmp");
        check(s5::boyerMoore(text, word) == want && s6::boyerMoore(text, word) == want, "boyer-moore");
        check(s7::rabinKarp(text, word) == want, "rabin-karp");
        check(s8::zSearch(text, word) == want, "z");

        set<string> words;
        for (int k = pick(1, 5); k > 0; k--) words.insert(letters(pick(1, 4), kinds));
        auto finds = aho::ahoCorasick(text, vector<string>(words.begin(), words.end()));
        vector<pair<int, string>> all;
        for (const string& w : words) for (int p : places(text, w)) all.push_back({p, w});
        sort(finds.begin(), finds.end());
        sort(all.begin(), all.end());
        check(finds == all, "aho-corasick");

        vector<string> ends;
        for (size_t i = 0; i <= text.size(); i++) ends.push_back((text + "$").substr(i));
        sort(ends.begin(), ends.end());
        vector<int> order = arr1::suffixArray(text);
        check(order == arr2::suffixArray(text), "suffix arrays agree");
        for (size_t i = 0; i < order.size(); i++) check(text.substr(order[i]) + "$" == ends[i + 1], "suffix array");
        check(arr1::find(text, order, word) == want, "search in a suffix array");
        check(tree1::find(tree1::suffixTree(text).get(), word) == want, "suffix tree");
        vector<string> leaves;
        tree2::SuffixTree(text).suffixes(0, "", leaves);
        check(leaves == ends, "ukkonen");

        string found = pal::longestPalindrome(text);
        size_t longest = 0;
        for (size_t i = 0; i < text.size(); i++) for (size_t n = 1; i + n <= text.size(); n++) {
            string part = text.substr(i, n);
            if (equal(part.begin(), part.end(), part.rbegin())) longest = max(longest, n);
        }
        check(found.size() == longest && text.find(found) != string::npos && equal(found.begin(), found.end(), found.rbegin()), "manacher");
    }
    cout << "strings ok\n";
}
