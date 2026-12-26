RANK = {"+": 1, "-": 1, "*": 2, "/": 2, "^": 3}      # a higher rank is worked out first


def goes_first(top, c):
    """Must the operator on top of the stack leave before c is pushed?"""
    if top == "(":
        return False
    return RANK[top] > RANK[c] or (RANK[top] == RANK[c] and c != "^")


def to_postfix(infix):
    """Each value is one letter or one digit."""
    output, stack = [], []
    for c in infix.replace(" ", ""):
        if c == "(":
            stack.append(c)
        elif c == ")":
            while stack[-1] != "(":
                output.append(stack.pop())
            stack.pop()                          # drop the "("
        elif c in RANK:
            while stack and goes_first(stack[-1], c):
                output.append(stack.pop())
            stack.append(c)
        else:
            output.append(c)
    while stack:
        output.append(stack.pop())
    return " ".join(output)


if __name__ == "__main__":
    print(to_postfix("A + B * (C - D)"))         # A B C D - * +
