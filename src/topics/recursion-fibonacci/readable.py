def fib(n):
    if n < 2:               # base cases: fib(0) = 0 and fib(1) = 1
        return n
    a = fib(n - 1)          # finished completely before the next line starts
    b = fib(n - 2)
    return a + b


if __name__ == "__main__":
    print([fib(n) for n in range(10)])   # [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]
