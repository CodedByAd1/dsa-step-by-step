"""Shared by the tests of the Python programs."""
import importlib.util, random
from pathlib import Path

TOPICS = Path(__file__).parent.parent / "src" / "topics"


def load(topic, version):
    path = TOPICS / topic / f"{version}.py"
    spec = importlib.util.spec_from_file_location(f"{topic}_{version}", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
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
