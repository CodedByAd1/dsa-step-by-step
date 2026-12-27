def job_sequencing(jobs):
    """Find the free hour with a disjoint set, instead of trying one hour after another."""
    free = list(range(max(deadline for deadline, _ in jobs) + 1))

    def latest(hour):
        """The latest free hour that is not after this one. 0 means there is none."""
        while free[hour] != hour:
            free[hour] = free[free[hour]]       # shorten the way for the next search
            hour = free[hour]
        return hour

    hours = [None] * (len(free) - 1)
    total = 0
    for j in sorted(range(len(jobs)), key=lambda j: -jobs[j][1]):
        hour = latest(jobs[j][0])
        if hour:
            hours[hour - 1] = j
            total += jobs[j][1]
            free[hour] = hour - 1               # from now on, look one hour earlier
    return total, hours


if __name__ == "__main__":
    print(job_sequencing([(2, 60), (1, 100), (3, 20), (2, 40), (1, 20)]))   # (180, [1, 0, 2])
