def turn(a, b, c):
    """Above 0 for a left turn at b, below 0 for a right turn, 0 for straight on."""
    ux, uy = b[0] - a[0], b[1] - a[1]       # the way from a to b
    vx, vy = c[0] - a[0], c[1] - a[1]       # the way from a to c
    return ux * vy - uy * vx


def direction(a, b, c):
    n = turn(a, b, c)
    if n > 0:
        return "left"
    if n < 0:
        return "right"
    return "straight on"


if __name__ == "__main__":
    print(direction((16, 14), (56, 24), (80, 52)))          # left
    print(abs(turn((16, 14), (56, 24), (80, 52))) / 2)      # 440.0, the area of the triangle
