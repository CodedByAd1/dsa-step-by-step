PARTNER = {")": "(", "]": "[", "}": "{"}


def is_balanced(text):
    stack = []
    for c in text:
        if c in "([{":
            stack.append(c)
        elif c in PARTNER:
            if not stack:                        # nothing was opened
                return False
            if stack.pop() != PARTNER[c]:        # the wrong kind
                return False
    return not stack                             # nothing may be left open


if __name__ == "__main__":
    print(is_balanced("{[a + b](c)}"))   # True
    print(is_balanced("([)]"))           # False
