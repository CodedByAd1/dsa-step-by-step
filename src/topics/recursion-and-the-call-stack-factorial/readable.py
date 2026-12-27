def factorial(n):
    if n < 2:                       # base case: no new call
        return 1
    smaller = factorial(n - 1)      # this call waits here
    return n * smaller


if __name__ == "__main__":
    print(factorial(5))   # 120
