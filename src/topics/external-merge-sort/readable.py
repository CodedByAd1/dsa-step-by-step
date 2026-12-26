from io import StringIO
from tempfile import TemporaryFile


def external_sort(source, target, memory):
    """Sort a file with one number on each line, holding at most `memory` numbers at a time."""
    runs = make_runs(source, memory)
    ways = max(2, memory - 1)        # one place is kept for the number going out
    while len(runs) > ways:
        runs = [merge(runs[i:i + ways], TemporaryFile("w+")) for i in range(0, len(runs), ways)]
    merge(runs, target)


def make_runs(source, memory):
    """Cut the file into sorted pieces that fit in memory."""
    runs = []
    while part := read_numbers(source, memory):
        part.sort()
        run = TemporaryFile("w+")    # a file that deletes itself when closed
        for number in part:
            write_number(run, number)
        run.seek(0)
        runs.append(run)
    return runs


def merge(runs, out):
    """Join sorted files into one. Only the front number of each is in memory."""
    front = [read_number(run) for run in runs]
    while any(number is not None for number in front):
        # Find the run whose front number is smallest.
        i = min((i for i in range(len(runs)) if front[i] is not None), key=lambda i: front[i])
        write_number(out, front[i])
        front[i] = read_number(runs[i])
    for run in runs:
        run.close()
    out.seek(0)
    return out


def read_number(file):
    line = file.readline()
    return int(line) if line else None


def read_numbers(file, count):
    numbers = []
    while len(numbers) < count and (number := read_number(file)) is not None:
        numbers.append(number)
    return numbers


def write_number(file, number):
    file.write(f"{number}\n")


if __name__ == "__main__":
    source, target = StringIO("42\n17\n68\n25\n91\n8\n"), StringIO()
    external_sort(source, target, memory=4)   # open("big.txt") works in the same way
    print(target.getvalue().split())          # ['8', '17', '25', '42', '68', '91']
