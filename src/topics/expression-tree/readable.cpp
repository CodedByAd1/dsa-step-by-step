#include <iostream>
#include <sstream>
#include <stack>
#include <string>
using namespace std;

struct Node {
    string symbol;
    Node* left = nullptr;
    Node* right = nullptr;
};

// Builds the tree of an expression in postfix form.
Node* buildTree(const string& postfix) {
    stack<Node*> waiting;
    istringstream input(postfix);
    string symbol;
    while (input >> symbol) {
        if (symbol == "+" || symbol == "-" || symbol == "*" || symbol == "/") {
            Node* right = waiting.top();         // the right side was pushed last
            waiting.pop();
            Node* left = waiting.top();
            waiting.pop();
            waiting.push(new Node{symbol, left, right});
        } else {
            waiting.push(new Node{symbol});
        }
    }
    return waiting.top();
}

double value(Node* node) {
    if (!node->left) return stod(node->symbol);  // a leaf holds a number
    double a = value(node->left), b = value(node->right);
    if (node->symbol == "+") return a + b;
    if (node->symbol == "-") return a - b;
    if (node->symbol == "*") return a * b;
    return a / b;
}

// An inorder walk gives the usual form. Brackets show what belongs together.
string infix(Node* node) {
    if (!node->left) return node->symbol;
    return "(" + infix(node->left) + " " + node->symbol + " " + infix(node->right) + ")";
}

int main() {
    Node* tree = buildTree("8 3 - 4 2 + *");
    cout << infix(tree) << '\n';         // ((8 - 3) * (4 + 2))
    cout << value(tree) << '\n';         // 30
}
