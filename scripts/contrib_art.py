#!/usr/bin/env python3
"""Paint BrikaByte across the 2025 and 2026 contribution grids with backdated commits."""
import argparse
import os
import subprocess
from collections import Counter
from datetime import date, datetime, timedelta, timezone

AUTHOR_NAME = "BrikaByte"
AUTHOR_EMAIL = "brikabyte@gmail.com"
WORD = "BrikaByte"
YEARS = (2025, 2026)
COMMITS_PER_DAY = 4
SHADOW_PER_DAY = 2
BACKGROUND_PER_DAY = 1
PREFIX = "contrib-art:"

# Every letter sits on the bottom row, y included, so the word reads as one line.
GLYPHS = {
    "B": ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
    "r": ["....", "....", "#.##", "##..", "#...", "#...", "#..."],
    "i": ["#", ".", "#", "#", "#", "#", "#"],
    "k": ["#...", "#...", "#..#", "#.#.", "##..", "#.#.", "#..#"],
    "a": [".....", ".....", ".###.", "....#", ".####", "#...#", ".####"],
    "y": [".....", ".....", "#...#", "#...#", ".####", "....#", ".###."],
    "t": [".#.", ".#.", "###", ".#.", ".#.", ".#.", ".##"],
    "e": [".....", ".....", ".###.", "#...#", "#####", "#....", ".###."],
}


def build_rows(word):
    rows = [""] * 7
    for index, char in enumerate(word):
        glyph = GLYPHS[char]
        assert all(len(row) == len(glyph[0]) for row in glyph)
        for row in range(7):
            if index:
                rows[row] += "."
            rows[row] += glyph[row]
    assert len({len(row) for row in rows}) == 1
    return rows


def year_grid(year):
    jan1 = date(year, 1, 1)
    start = jan1 - timedelta(days=(jan1.weekday() + 1) % 7)
    dec31 = date(year, 12, 31)
    end = dec31 + timedelta(days=6 - (dec31.weekday() + 1) % 7)
    cols = (end - start).days // 7 + 1
    return start, cols


def placed_pattern(rows, year):
    start, cols = year_grid(year)
    width = len(rows[0])
    assert width <= cols
    offset = (cols - width) // 2
    grid = [["."] * cols for _ in range(7)]
    for row in range(7):
        for col, cell in enumerate(rows[row]):
            grid[row][offset + col] = cell
    return start, ["".join(row) for row in grid]


def paint_dates(grid, start, year, today):
    for col in range(len(grid[0])):
        for row in range(7):
            if grid[row][col] != "#":
                continue
            day = start + timedelta(days=7 * col + row)
            if day.year == year and day <= today:
                yield day


def commits_by_day():
    log = subprocess.run(
        ["git", "log", f"--grep=^{PREFIX}", "--format=%s"],
        capture_output=True,
        text=True,
        check=True,
    ).stdout
    return Counter(line.split()[1] for line in log.splitlines())


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    today = datetime.now(timezone.utc).date()
    target = {}
    for year in YEARS:
        start, grid = placed_pattern(build_rows(WORD), year)
        painted = list(paint_dates(grid, start, year, today))
        assert len(painted) == "".join(grid).count("#"), f"{year}: part of the word is outside the year or in the future"
        day = date(year, 1, 1)
        while day.year == year and day <= today:
            target[day] = BACKGROUND_PER_DAY
            day += timedelta(days=1)
        # One square down and right is 8 days later; Saturday is the bottom row, so it casts none.
        shadow = [day + timedelta(days=8) for day in painted if day.weekday() != 5]
        assert all(day in target for day in shadow), f"{year}: shadow falls outside the painted days"
        target.update(dict.fromkeys(shadow, SHADOW_PER_DAY))
        target.update(dict.fromkeys(painted, COMMITS_PER_DAY))
        if args.dry_run:
            print(year, *grid, sep="\n")

    done = commits_by_day()
    missing = [(day, i) for day, count in target.items() for i in range(done[day.isoformat()], count)]
    if args.dry_run:
        print(f"{len(missing)} commits to add")
        return

    env = os.environ.copy()
    env.update(
        GIT_AUTHOR_NAME=AUTHOR_NAME,
        GIT_AUTHOR_EMAIL=AUTHOR_EMAIL,
        GIT_COMMITTER_NAME=AUTHOR_NAME,
        GIT_COMMITTER_EMAIL=AUTHOR_EMAIL,
    )
    for day, i in missing:
        stamp = f"{day.isoformat()}T12:00:0{i}+0000"
        env["GIT_AUTHOR_DATE"] = stamp
        env["GIT_COMMITTER_DATE"] = stamp
        subprocess.run(
            ["git", "commit", "--allow-empty", "-m", f"{PREFIX} {day.isoformat()} {i}"],
            env=env,
            check=True,
            stdout=subprocess.DEVNULL,
        )
    print(f"added {len(missing)} commits")


if __name__ == "__main__":
    main()
