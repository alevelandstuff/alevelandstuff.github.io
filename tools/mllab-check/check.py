"""Checks ML Lab content: every model solution passes all its tests, and the starter code doesn't.

    node tools/mllab-check/dump.js > /tmp/ml.json && python3 tools/mllab-check/check.py /tmp/ml.json [id ...]
"""
import json
import os
import signal
import sys
import time

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "mllab", "py"))
from lab import _runner  # noqa: E402


class Timeout(Exception):
    pass


def alarm(*_):
    raise Timeout()


signal.signal(signal.SIGALRM, alarm)


def run(item, code, stdin=""):
    limit = item.get("timeLimit") or 30
    signal.alarm(int(limit))
    start = time.time()
    try:
        result = json.loads(_runner.run(code, item["tests"], item.get("mode", "tests"), stdin, False))
    except Timeout:
        result = {"timeout": True}
    finally:
        signal.alarm(0)
    return result, time.time() - start


def summary(result):
    if result.get("timeout"):
        return "TIMEOUT"
    if result.get("fatal"):
        return "FATAL " + result["fatal"]
    if result.get("error"):
        e = result["error"]
        return "ERROR line %s %s: %s" % (e.get("line"), e["type"], e["message"])
    tests = result.get("tests") or []
    failed = [t for t in tests if not t["passed"]]
    if not tests:
        return "NO TESTS"
    if not failed:
        return "PASS %d" % len(tests)
    f = failed[0]
    return "FAIL %d/%d: %s | %s | expected %s got %s %s" % (len(failed), len(tests), f["label"], f.get("error"), f.get("expected"), f.get("actual"), f.get("note") or "")


def main():
    data = json.load(open(sys.argv[1]))
    only = set(sys.argv[2:])
    problems = 0
    devnull = open(os.devnull, "w")
    seen = set()
    for kind, items in (("lesson", data["lessons"]), ("challenge", data["challenges"])):
        for item in items:
            if item["id"] in seen:
                print("DUPLICATE ID", item["id"]); problems += 1
            seen.add(item["id"])
            if only and item["id"] not in only:
                continue
            real = sys.stdout
            sys.stdout = devnull
            try:
                good, seconds = run(item, item["solution"])
                bad, _ = run(item, item["starter"])
            finally:
                sys.stdout = real
            good_text, bad_text = summary(good), summary(bad)
            ok = good_text.startswith("PASS") and not bad_text.startswith("PASS")
            hidden = sum(1 for t in (good.get("tests") or []) if t["hidden"])
            visible = sum(1 for t in (good.get("tests") or []) if not t["hidden"])
            if not ok or visible == 0:
                problems += 1
            flag = "ok " if ok and visible else "BAD"
            print("%s %-9s %-28s %5.1fs  solution: %s  (visible %d, hidden %d) | starter: %s" % (flag, kind, item["id"], seconds, good_text[:200], visible, hidden, bad_text[:90]))
    print("\n%d problem(s)" % problems)
    sys.exit(1 if problems else 0)


main()
