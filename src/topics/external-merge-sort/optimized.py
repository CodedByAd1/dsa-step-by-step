import heapq
from io import StringIO
from itertools import islice
from tempfile import TemporaryFile


def external_sort(source, target, memory):
    """Sort a file with one number on each line, holding at most `memory` numbers at a time."""
    numbers = map(int, source)       # read as they are needed, not all at once
    runs = []
    while part := sorted(islice(numbers, memory)):
        runs.append(write(TemporaryFile("w+"), part))
    ways = max(2, memory - 1)
    while len(runs) > ways:
        runs = [merge(runs[i:i + ways], TemporaryFile("w+")) for i in range(0, len(runs), ways)]
    merge(runs, target)


def merge(runs, out):
    # heapq.merge keeps the front number of each run in a min-heap,
    # so finding the smallest of k takes about log2(k) steps.
    write(out, heapq.merge(*(map(int, run) for run in runs)))
    for run in runs:
        run.close()
    return out


def write(file, numbers):
    file.writelines(f"{number}\n" for number in numbers)
    file.seek(0)
    return file


if __name__ == "__main__":
    source, target = StringIO("42\n17\n68\n25\n91\n8\n"), StringIO()
    external_sort(source, target, memory=4)   # open("big.txt") works in the same way
    print(target.getvalue().split())          # ['8', '17', '25', '42', '68', '91']
