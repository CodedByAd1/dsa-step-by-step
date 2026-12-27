#include <iostream>
#include <string>
#include <vector>
using namespace std;

// keep[i]: how many letters at the end of word[0..i] are also the beginning of the word.
vector<int> keepTable(const string& word) {
    vector<int> keep(word.size(), 0);
    int k = 0;
    for (int i = 1; i < (int)word.size(); i++) {
        while (k > 0 && word[i] != word[k]) k = keep[k - 1];   // fall back to a shorter beginning
        if (word[i] == word[k]) k++;
        keep[i] = k;
    }
    return keep;
}

// Returns every place where the word begins in the text.
vector<int> kmp(const string& text, const string& word) {
    vector<int> keep = keepTable(word), places;
    int k = 0;                              // letters of the word that match
    for (int i = 0; i < (int)text.size(); i++) {
        while (k > 0 && text[i] != word[k]) k = keep[k - 1];
        if (text[i] == word[k]) k++;
        if (k == (int)word.size()) {
            places.push_back(i + 1 - k);
            k = keep[k - 1];                // the next find may overlap this one
        }
    }
    return places;
}

int main() {
    for (int place : kmp("ABABCABABDABABD", "ABABD")) cout << place << ' ';   // 5 10
    cout << '\n';
}
