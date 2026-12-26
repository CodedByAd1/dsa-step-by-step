class Node:
    def __init__(self, symbol, left=None, right=None):
        self.symbol = symbol
        self.left = left
        self.right = right


def build_tree(postfix):
    """Build the tree of an expression in postfix form."""
    stack = []
    for symbol in postfix.split():
        if symbol in "+-*/":
            right = stack.pop()              # the right side was pushed last
            left = stack.pop()
            stack.append(Node(symbol, left, right))
        else:
            stack.append(Node(symbol))
    return stack.pop()


def value(node):
    if node.left is None:
        return int(node.symbol)              # a leaf holds a number
    a, b = value(node.left), value(node.right)
    if node.symbol == "+":
        return a + b
    if node.symbol == "-":
        return a - b
    if node.symbol == "*":
        return a * b
    return a / b


def infix(node):
    """An inorder walk gives the usual form. Brackets show what belongs together."""
    if node.left is None:
        return node.symbol
    return f"({infix(node.left)} {node.symbol} {infix(node.right)})"


if __name__ == "__main__":
    tree = build_tree("8 3 - 4 2 + *")
    print(infix(tree))         # ((8 - 3) * (4 + 2))
    print(value(tree))         # 30
