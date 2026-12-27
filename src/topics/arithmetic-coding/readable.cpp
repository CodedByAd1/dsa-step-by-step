#include <iostream>
#include <map>
#include <string>
using namespace std;

struct Part { double low, high; };

// Gives each letter a part of the line from 0 to 1, as large as its share.
map<char, Part> model(const string& text) {
    map<char, int> counts;
    for (char c : text) counts[c]++;
    map<char, Part> parts;
    double sum = 0;
    for (auto [letter, count] : counts) {
        parts[letter] = {sum / text.size(), (sum + count) / text.size()};
        sum += count;
    }
    return parts;
}

// A double only has room for about 10 letters. Real programs work with whole numbers instead.
double encode(const string& text, map<char, Part>& parts) {
    double low = 0, high = 1;
    for (char letter : text) {
        double width = high - low;
        high = low + width * parts[letter].high;   // keep only the part of this letter
        low = low + width * parts[letter].low;
    }
    return (low + high) / 2;                       // any number inside will do
}

string decode(double number, int length, const map<char, Part>& parts) {
    string text;
    while ((int)text.size() < length) {
        for (auto& [letter, part] : parts) {
            if (number < part.low || number >= part.high) continue;
            text += letter;
            number = (number - part.low) / (part.high - part.low);   // stretch this part to the whole line
            break;
        }
    }
    return text;
}

int main() {
    map<char, Part> parts = model("BANANA");
    cout << decode(encode("BANANA", parts), 6, parts) << '\n';   // BANANA
}
