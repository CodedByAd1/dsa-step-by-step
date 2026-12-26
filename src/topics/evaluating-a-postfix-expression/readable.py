def calculate(a, c, b):
    if c == "+":
        return a + b
    if c == "-":
        return a - b
    if c == "*":
        return a * b
    if c == "/":
        return a / b                 # Python stops here with an error if b is 0
    if c == "^":
        return a ** b
    raise ValueError(f"{c} is not an operator")


def evaluate(postfix):
    """The symbols are separated by spaces, as in "5 3 + 2 *"."""
    stack = []
    for c in postfix.split():
        if c.isdigit():
            stack.append(int(c))
        else:
            b = stack.pop()          # the second value comes off first
            a = stack.pop()
            stack.append(calculate(a, c, b))
    return stack.pop()


if __name__ == "__main__":
    print(evaluate("5 3 + 8 2 - *"))     # 48
