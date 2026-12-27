#include <iostream>
#include <map>
#include <string>
#include <vector>
using namespace std;

// 1 to 26 stand for A to Z, larger numbers for words found on the way.
vector<int> encode(const string& text) {
    map<string, int> book;
    for (int i = 1; i <= 26; i++) book[string(1, 'A' + i - 1)] = i;
    vector<int> numbers;
    string word;
    for (char letter : text) {
        if (book.count(word + letter)) {
            word += letter;                          // the word gets longer
        } else {
            numbers.push_back(book[word]);
            int next = book.size() + 1;
            book[word + letter] = next;              // remember it for next time
            word = letter;
        }
    }
    numbers.push_back(book[word]);
    return numbers;
}

// Builds the same dictionary again, only from the numbers.
string decode(const vector<int>& numbers) {
    vector<string> book = {""};
    for (char c = 'A'; c <= 'Z'; c++) book.push_back(string(1, c));
    string word = book[numbers[0]], text = word;
    for (size_t i = 1; i < numbers.size(); i++) {
        // A number that is not known yet can only be the last word and its own first letter.
        string next = numbers[i] < (int)book.size() ? book[numbers[i]] : word + word[0];
        text += next;
        book.push_back(word + next[0]);
        word = next;
    }
    return text;
}

int main() {
    vector<int> numbers = encode("BANANABANANA");
    for (int n : numbers) cout << n << ' ';   // 2 1 14 28 1 27 29 29
    cout << decode(numbers) << '\n';          // BANANABANANA
}
