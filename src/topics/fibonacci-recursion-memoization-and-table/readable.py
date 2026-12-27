def fib_recursive(n):
    """Very slow: works out the same numbers again and again."""
    if n < 2:
        return n
    return fib_recursive(n - 1) + fib_recursive(n - 2)


def fib_memory(n, memory=None):
    """Top-down: the same recursion, but every answer is written down once."""
    if memory is None:
        memory = {}
    if n < 2:
        return n
    if n not in memory:
        memory[n] = fib_memory(n - 1, memory) + fib_memory(n - 2, memory)
    return memory[n]


def fib_table(n):
    """Bottom-up: fill a table from the smallest case, without recursion."""
    table = [0, 1]
    for i in range(2, n + 1):
        table.append(table[i - 1] + table[i - 2])
    return table[n]


if __name__ == "__main__":
    print(fib_recursive(20), fib_memory(20), fib_table(20))   # 6765 6765 6765
