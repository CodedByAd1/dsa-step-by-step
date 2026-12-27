import random


def expected_cost(wanted):
    """wanted[i] says how often place i is searched for. Place i (from 1) costs i looks."""
    total = sum(wanted)
    return sum(times / total * looks for looks, times in enumerate(wanted, start=1))


def average_of_trials(wanted, searches):
    """Search for random places, with the same chances, and measure the average cost."""
    places = range(1, len(wanted) + 1)
    return sum(random.choices(places, weights=wanted, k=searches)) / searches


if __name__ == "__main__":
    wanted = [1, 2, 3, 4]
    random.seed(1)
    print(expected_cost(wanted))                            # 3.0
    print(round(average_of_trials(wanted, 100_000), 1))     # 3.0
    print(expected_cost(sorted(wanted, reverse=True)))      # 2.0: most wanted first
