"""Shared by the tests of the Python programs."""
import importlib.util, random, re
from pathlib import Path

TOPICS = Path(__file__).parent.parent / "src" / "topics"


def load(topic, version, **settings):
    """`settings` change numbers at the top of the program, such as DEGREE = 5."""
    path = TOPICS / topic / f"{version}.py"
    spec = importlib.util.spec_from_file_location(f"{topic}_{version}", path)
    module = importlib.util.module_from_spec(spec)
    source = path.read_text(encoding="utf-8")
    for name, value in settings.items():
        source, found = re.subn(rf"^{name} = \d+", f"{name} = {value}", source, flags=re.M)
        assert found == 1, f"{topic} has no {name}"
    exec(compile(source, path, "exec"), module.__dict__)
    return module


def expression(n):
    if n == 1:
        return str(random.randint(1, 5))
    k = random.randint(1, n - 1)
    text = f"{expression(k)} {random.choice('+-*/')} {expression(n - k)}"
    return f"({text})" if random.random() < 0.4 else text


def value_of(work):
    try:
        return work()
    except ZeroDivisionError:
        return None
