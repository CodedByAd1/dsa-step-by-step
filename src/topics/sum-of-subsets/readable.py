def subsets_with_sum(numbers, goal):
    """Return every choice of numbers that adds up to the goal. All numbers must be positive."""
    numbers = sorted(numbers)
    found, taken = [], []

    def search(i, total, rest):
        """`rest` is the sum of all numbers from place i on."""
        if total == goal:
            found.append(taken[:])
            return
        if total > goal or total + rest < goal:         # too much, or never enough
            return
        taken.append(numbers[i])                        # take it
        search(i + 1, total + numbers[i], rest - numbers[i])
        taken.pop()                                     # leave it out
        search(i + 1, total, rest - numbers[i])

    search(0, 0, sum(numbers))
    return found


if __name__ == "__main__":
    print(subsets_with_sum([3, 5, 6, 7], 15))   # [[3, 5, 7]]
