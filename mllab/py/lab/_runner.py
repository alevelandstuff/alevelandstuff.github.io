"""Runs a learner's code (and the tests for it) and reports back as JSON.

Called by python-worker.js:  run(code, tests, mode, stdin, visible_only)
  mode "program": run the program with this keyboard input (tests is None), or run program tests.
  mode "tests":   run the learner's file, then the tests, which call the learner's functions.
"""
import builtins
import io
import json
import sys
import traceback

from . import _io
from .testkit import LEARNER_FILE, TestKit, describe, learner_line


def _error_info(exc, source_lines=()):
    frames = []
    for frame in traceback.extract_tb(exc.__traceback__):
        if frame.filename == LEARNER_FILE:
            code = frame.line or (source_lines[frame.lineno - 1] if frame.lineno and 0 < frame.lineno <= len(source_lines) else "")
            frames.append({"line": frame.lineno, "name": frame.name, "code": code.strip()})
    message = str(exc)
    if isinstance(exc, SyntaxError):
        message = exc.msg
    if isinstance(exc, NotImplementedError) and not message:
        message = "replace the line raise NotImplementedError with your own code"
    if isinstance(exc, KeyError):
        message = "key " + message + " isn't in the dictionary"
    return {"type": type(exc).__name__, "message": message, "line": learner_line(exc), "frames": frames[-6:]}


def _execute(compiled, stdin_text):
    """Runs the learner's file with live output. Returns (namespace, exception or None)."""
    namespace = {"__name__": "__main__", "__builtins__": builtins}
    old = sys.stdin, sys.stdout, sys.stderr
    out, err = _io.LiveStream("out"), _io.LiveStream("err")
    sys.stdin, sys.stdout, sys.stderr = io.StringIO(stdin_text or ""), out, err
    try:
        exec(compiled, namespace)
        return namespace, None
    except SystemExit:
        return namespace, None
    except BaseException as exc:  # noqa: BLE001 - report anything the learner's code raises
        return namespace, exc
    finally:
        out.flush()
        err.flush()
        sys.stdin, sys.stdout, sys.stderr = old


def _run(code, tests, mode, stdin_text, visible_only):
    _io.reset()
    lines = code.split("\n")
    try:
        compiled = compile(code, LEARNER_FILE, "exec")
    except SyntaxError as exc:
        return {"error": _error_info(exc, lines)}

    if tests is None:  # just run the program
        _, exc = _execute(compiled, stdin_text)
        if isinstance(exc, EOFError):
            return {"error": {"type": "EOFError", "message": "input() ran out of keyboard input. Add more lines to the Program input box.", "line": learner_line(exc), "frames": []}}
        return {"error": _error_info(exc, lines) if exc else None}

    namespace = {}
    if mode == "tests":
        namespace, exc = _execute(compiled, "")
        if exc is not None:
            return {"error": _error_info(exc, lines), "stage": "before-tests"}

    kit = TestKit(visible_only=bool(visible_only), program=compiled)
    import numpy as np  # noqa: PLC0415 - the tests always have np
    environment = dict(namespace)
    environment.update({"t": kit, "np": np, "__name__": "lab_tests"})
    try:
        exec(compile(tests, "tests.py", "exec"), environment)
    except Exception as exc:  # noqa: BLE001 - a test file problem, or an error outside a check
        kit._record("The tests couldn't finish", False, None, None, describe(exc), False)
    return {"error": None, "tests": kit.results, "printed": kit.printed}


def run(code, tests=None, mode="program", stdin_text="", visible_only=False):
    try:
        return json.dumps(_run(code, tests, mode, stdin_text, visible_only))
    except BaseException as exc:  # noqa: BLE001
        return json.dumps({"fatal": type(exc).__name__ + ": " + str(exc)})
