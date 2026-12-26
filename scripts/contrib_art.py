#!/usr/bin/env python3
"""Paint BrikaByte across the 2025 and 2026 contribution grids with backdated commits."""
import argparse
import os
import subprocess
from datetime import date, datetime, timedelta, timezone

AUTHOR_NAME = "BrikaByte"
AUTHOR_EMAIL = "brikabyte@gmail.com"
WORD = "BrikaByte"
YEARS = (2025, 2026)
COMMITS_PER_DAY = 4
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


def already_painted():
    result = subprocess.run(
        ["git", "log", "--all", f"--grep=^{PREFIX}", "--format=%H", "-n", "1"],
        capture_output=True,
        text=True,
    )
    return bool(result.stdout.strip())


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    today = datetime.now(timezone.utc).date()
    days = []
    for year in YEARS:
        start, grid = placed_pattern(build_rows(WORD), year)
        painted = list(paint_dates(grid, start, year, today))
        assert len(painted) == "".join(grid).count("#"), f"{year}: part of the word is outside the year or in the future"
        days += painted
        if args.dry_run:
            print(year, *grid, sep="\n")

    if args.dry_run:
        print(f"{len(days)} days, {len(days) * COMMITS_PER_DAY} commits")
        return

    if already_painted():
        print("already painted")
        return

    env = os.environ.copy()
    env.update(
        GIT_AUTHOR_NAME=AUTHOR_NAME,
        GIT_AUTHOR_EMAIL=AUTHOR_EMAIL,
        GIT_COMMITTER_NAME=AUTHOR_NAME,
        GIT_COMMITTER_EMAIL=AUTHOR_EMAIL,
    )
    for day in days:
        for i in range(COMMITS_PER_DAY):
            stamp = f"{day.isoformat()}T12:00:0{i}+0000"
            env["GIT_AUTHOR_DATE"] = stamp
            env["GIT_COMMITTER_DATE"] = stamp
            subprocess.run(
                ["git", "commit", "--allow-empty", "-m", f"{PREFIX} {day.isoformat()} {i}"],
                env=env,
                check=True,
                stdout=subprocess.DEVNULL,
            )
    print(f"painted {len(days)} days, {len(days) * COMMITS_PER_DAY} commits")


if __name__ == "__main__":
    main()
