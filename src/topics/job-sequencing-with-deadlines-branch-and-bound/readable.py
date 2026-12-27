from heapq import heappop, heappush


def job_sequencing(jobs):
    """jobs is a list of (deadline, profit), and each job takes one hour. Return the profit and the jobs in order."""
    order = sorted(range(len(jobs)), key=lambda i: -jobs[i][1])
    total = sum(profit for _, profit in jobs)

    def possible(taken):
        """In order of their deadlines, the k-th job is done in hour k."""
        deadlines = sorted(jobs[i][0] for i in taken)
        return all(deadline > hour for hour, deadline in enumerate(deadlines))

    least, chosen = total, []           # leave everything out
    # Each open node: profit lost for certain, level (negative, so that the deepest comes first), jobs taken.
    open_nodes = [(0, 0, [])]
    while open_nodes:
        lost, level, taken = heappop(open_nodes)
        if lost >= least:
            break                       # no open node can be better
        i = order[-level]
        rest = sum(jobs[j][1] for j in order[1 - level:])
        for now, t in [(lost, taken + [i]), (lost + jobs[i][1], taken)]:
            if not possible(t):
                continue
            if now + rest < least:      # even if all later jobs are left out
                least, chosen = now + rest, t
            if now < least:
                heappush(open_nodes, (now, level - 1, t))
    return total - least, sorted(chosen, key=lambda i: jobs[i][0])


if __name__ == "__main__":
    jobs = [(2, 60), (1, 100), (3, 20), (2, 40), (1, 20)]
    print(job_sequencing(jobs))   # (180, [1, 0, 2])
