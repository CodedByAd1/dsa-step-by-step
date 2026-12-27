def job_sequencing(jobs):
    """jobs is a list of (deadline, profit). Return the profit and the job done in each hour."""
    hours = [None] * max(deadline for deadline, _ in jobs)
    total = 0
    for j in sorted(range(len(jobs)), key=lambda j: -jobs[j][1]):
        deadline, profit = jobs[j]
        for hour in range(deadline - 1, -1, -1):    # as late as possible
            if hours[hour] is None:
                hours[hour] = j
                total += profit
                break
    return total, hours


if __name__ == "__main__":
    print(job_sequencing([(2, 60), (1, 100), (3, 20), (2, 40), (1, 20)]))   # (180, [1, 0, 2])
