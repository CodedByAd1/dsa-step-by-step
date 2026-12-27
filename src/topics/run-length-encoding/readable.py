def encode(text):
    """Return a list of runs, each as (count, letter)."""
    runs = []
    for letter in text:
        if runs and runs[-1][1] == letter:
            runs[-1] = (runs[-1][0] + 1, letter)    # the run goes on
        else:
            runs.append((1, letter))                # a new run begins
    return runs


def decode(runs):
    return "".join(letter * count for count, letter in runs)


if __name__ == "__main__":
    runs = encode("AAAAABBBCCDA")
    print("".join(f"{count}{letter}" for count, letter in runs))   # 5A3B2C1D1A
    print(decode(runs))                                            # AAAAABBBCCDA
