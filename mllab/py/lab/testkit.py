"""The test kit that lesson and challenge tests use (it is passed in as ``t``).

    t.check(label, lambda: answer, expected)        equal (numbers and arrays: close enough)
    t.that(label, lambda: condition, "what we want") passes when the lambda returns True
    t.raises(label, lambda: ..., ValueError)         passes when that exception is raised
    t.prints(label, lambda: ..., "expected text")    checks what a call prints
    t.program(label, "keyboard input", "expected")   runs the whole program and checks its output

Every check takes ``hidden=True`` to make it a hidden test (only run on Submit).
"""
import io
import math
import sys
import traceback

import numpy as np

from . import _io

LEARNER_FILE = "main.py"
MAX_PRINTED = 4000


# ---------------------------------------------------------------------------
# Showing values
# ---------------------------------------------------------------------------
def _number(value):
    if isinstance(value, (bool, np.bool_)):
        return str(bool(value))
    if isinstance(value, (int, np.integer)):
        return str(int(value))
    value = float(value)
    if math.isnan(value) or math.isinf(value):
        return str(value)
    text = "%.6g" % value
    if "." not in text and "e" not in text and "n" not in text:
        text += ".0"
    return text


def show(value, limit=220):
    """A short, readable description of a value for test messages."""
    try:
        if isinstance(value, np.ndarray):
            if value.ndim == 0:
                return _number(value.item()) if value.dtype.kind in "biuf" else repr(value.item())
            with np.printoptions(precision=4, threshold=12, edgeitems=3, suppress=True, linewidth=120):
                body = np.array2string(value, separator=", ")
            text = "array(" + " ".join(body.split()) + ")  shape " + str(value.shape)
        elif isinstance(value, (float, int, np.number, bool, np.bool_)):
            text = _number(value)
        elif isinstance(value, str):
            text = repr(value)
        elif isinstance(value, (list, tuple)):
            inner = ", ".join(show(v, 60) for v in value[:12]) + (", …" if len(value) > 12 else "")
            text = ("[%s]" if isinstance(value, list) else "(%s)") % (inner + ("," if isinstance(value, tuple) and len(value) == 1 else ""))
        elif isinstance(value, dict):
            items = list(value.items())
            inner = ", ".join(show(k, 40) + ": " + show(v, 60) for k, v in items[:10]) + (", …" if len(items) > 10 else "")
            text = "{" + inner + "}"
        else:
            text = repr(value)
    except Exception:  # noqa: BLE001 - a broken __repr__ should not break the tests
        text = "<" + type(value).__name__ + ">"
    return text if len(text) <= limit else text[: limit - 1] + "…"


# ---------------------------------------------------------------------------
# Comparing values
# ---------------------------------------------------------------------------
def _is_number(value):
    return isinstance(value, (int, float, np.integer, np.floating)) and not isinstance(value, (bool, np.bool_))


def _contains_float(value):
    if isinstance(value, (float, np.floating)):
        return True
    if isinstance(value, np.ndarray):
        return value.dtype.kind == "f"
    if isinstance(value, (list, tuple)):
        return any(_contains_float(v) for v in value)
    return False


def same(actual, expected, tol=1e-5):
    """Returns (ok, reason). Floats and arrays are compared with a small tolerance."""
    if isinstance(expected, np.ndarray) or (isinstance(expected, (list, tuple)) and _contains_float(expected) and isinstance(actual, np.ndarray)):
        expected_array = np.asarray(expected)
        if type(actual).__name__ == "Tensor" and isinstance(getattr(actual, "data", None), np.ndarray):
            actual = actual.data  # a lab.nn Tensor
        try:
            actual_array = np.asarray(actual)
        except Exception:  # noqa: BLE001
            return False, "expected an array"
        if actual_array.dtype == object:
            return False, "expected an array of numbers"
        if actual_array.shape != expected_array.shape:
            return False, "shape is %s but should be %s" % (actual_array.shape, expected_array.shape)
        if expected_array.dtype.kind in "biu" and actual_array.dtype.kind in "biu":
            return bool(np.array_equal(actual_array, expected_array)), None
        if actual_array.dtype.kind not in "biuf" or expected_array.dtype.kind not in "biuf":
            return bool(np.array_equal(actual_array, expected_array)), None
        if np.any(np.isnan(actual_array)) and not np.any(np.isnan(expected_array)):
            return False, "contains nan (not a number)"
        return bool(np.allclose(actual_array, expected_array, rtol=tol, atol=tol)), None
    if isinstance(expected, (bool, np.bool_)):
        if isinstance(actual, (bool, np.bool_)):
            return bool(actual) == bool(expected), None
        if isinstance(actual, np.ndarray) and actual.shape == () and actual.dtype == bool:
            return bool(actual) == bool(expected), None
        return False, "should be True or False"
    if _is_number(expected):
        if isinstance(actual, np.ndarray) and actual.size == 1:
            actual = actual.reshape(-1)[0]
        if not _is_number(actual):
            return False, None
        if isinstance(expected, (int, np.integer)) and isinstance(actual, (int, np.integer)):
            return int(actual) == int(expected), None
        actual, expected = float(actual), float(expected)
        if math.isnan(actual):
            return False, "is nan (not a number)"
        return math.isclose(actual, expected, rel_tol=tol, abs_tol=tol), None
    if isinstance(expected, str):
        return isinstance(actual, str) and actual == expected, None
    if expected is None:
        return actual is None, None
    if isinstance(expected, (list, tuple)):
        if isinstance(actual, np.ndarray):
            actual = actual.tolist()
        if not isinstance(actual, (list, tuple)):
            return False, "should be a %s" % type(expected).__name__
        if len(actual) != len(expected):
            return False, "has %d items but should have %d" % (len(actual), len(expected))
        for index, (a, e) in enumerate(zip(actual, expected)):
            ok, _ = same(a, e, tol)
            if not ok:
                return False, "item %d is %s but should be %s" % (index, show(a, 60), show(e, 60))
        return True, None
    if isinstance(expected, dict):
        if not isinstance(actual, dict):
            return False, "should be a dictionary"
        if set(actual.keys()) != set(expected.keys()):
            missing = [k for k in expected if k not in actual]
            extra = [k for k in actual if k not in expected]
            parts = []
            if missing:
                parts.append("missing keys " + show(missing, 80))
            if extra:
                parts.append("unexpected keys " + show(extra, 80))
            return False, ", ".join(parts)
        for key in expected:
            ok, _ = same(actual[key], expected[key], tol)
            if not ok:
                return False, "value for %s is %s but should be %s" % (show(key, 40), show(actual[key], 60), show(expected[key], 60))
        return True, None
    try:
        return bool(actual == expected), None
    except Exception:  # noqa: BLE001
        return False, None


# ---------------------------------------------------------------------------
# Describing errors
# ---------------------------------------------------------------------------
def learner_line(exc):
    """The line of the learner's code where an exception happened (or None)."""
    if isinstance(exc, SyntaxError) and exc.filename == LEARNER_FILE:
        return exc.lineno
    line = None
    for frame in traceback.extract_tb(exc.__traceback__):
        if frame.filename == LEARNER_FILE:
            line = frame.lineno
    return line


def describe(exc):
    name = type(exc).__name__
    message = str(exc)
    if isinstance(exc, NotImplementedError) and not message:
        message = "replace the line raise NotImplementedError with your own code"
    if isinstance(exc, KeyError):
        message = "key " + message + " isn't in the dictionary"
    text = name + (": " + message if message else "")
    line = learner_line(exc)
    if line:
        text += "  (line %d of your code)" % line
    return text


# ---------------------------------------------------------------------------
# Running code with captured output
# ---------------------------------------------------------------------------
class _Capture:
    """Captures print() output (and hides charts) while a test runs."""

    def __init__(self, stdin_text=None):
        self.buffer = io.StringIO()
        self.stdin_text = stdin_text

    def __enter__(self):
        self.old = sys.stdout, sys.stderr, sys.stdin
        sys.stdout = sys.stderr = self.buffer
        if self.stdin_text is not None:
            sys.stdin = io.StringIO(self.stdin_text)
        self.mute = _io.muted()
        self.mute.__enter__()
        return self

    def __exit__(self, *exc):
        sys.stdout, sys.stderr, sys.stdin = self.old
        self.mute.__exit__()
        return False

    @property
    def text(self):
        return self.buffer.getvalue()


def _same_text(actual, expected):
    clean = lambda s: "\n".join(line.rstrip() for line in s.replace("\r", "").rstrip().split("\n"))
    return clean(actual) == clean(expected)


def _quote(text):
    if text is None:
        return None
    text = text.replace("\r", "")
    if len(text) > 600:
        text = text[:600] + "…"
    return text


class TestKit:
    def __init__(self, visible_only=False, program=None):
        self.visible_only = visible_only
        self.results = []
        self.printed = ""
        self._program = program  # compiled learner code, for program tests

    # ----- internals -----
    def _skip(self, hidden):
        return hidden and self.visible_only

    def _record(self, label, passed, expected=None, actual=None, error=None, hidden=False, note=None):
        self.results.append({
            "label": str(label), "passed": bool(passed), "hidden": bool(hidden),
            "expected": expected, "actual": actual, "error": error, "note": note,
        })

    def _keep_printed(self, capture):
        if capture.text and len(self.printed) < MAX_PRINTED:
            self.printed += capture.text[: MAX_PRINTED - len(self.printed)]

    def _call(self, call, stdin_text=None):
        capture = _Capture(stdin_text)
        try:
            with capture:
                value = call()
        finally:
            self._keep_printed(capture)
        return value

    # ----- checks -----
    def check(self, label, call, expected, hidden=False, tol=1e-5):
        """Passes when call() returns expected. Numbers and arrays only need to be very close."""
        if self._skip(hidden):
            return
        try:
            actual = self._call(call)
        except Exception as exc:  # noqa: BLE001
            self._record(label, False, show(expected), None, describe(exc), hidden)
            return
        ok, reason = same(actual, expected, tol)
        self._record(label, ok, show(expected), show(actual), None, hidden, None if ok else reason)

    def that(self, label, test, expected_text, actual=None, hidden=False):
        """Passes when test() returns True. actual is an optional lambda used to show what went wrong."""
        if self._skip(hidden):
            return
        try:
            ok = bool(self._call(test))
        except Exception as exc:  # noqa: BLE001
            self._record(label, False, expected_text, None, describe(exc), hidden)
            return
        shown = None
        if not ok and actual is not None:
            try:
                shown = show(self._call(actual)) if callable(actual) else str(actual)
            except Exception as exc:  # noqa: BLE001
                shown = describe(exc)
        self._record(label, ok, expected_text, shown, None, hidden)

    def raises(self, label, call, exception_type, hidden=False):
        if self._skip(hidden):
            return
        expected = "raises " + exception_type.__name__
        try:
            self._call(call)
        except exception_type:
            self._record(label, True, expected, expected, None, hidden)
            return
        except Exception as exc:  # noqa: BLE001
            self._record(label, False, expected, "raised " + type(exc).__name__ + (": " + str(exc) if str(exc) else ""), None, hidden)
            return
        self._record(label, False, expected, "no exception was raised", None, hidden)

    def prints(self, label, call, expected, hidden=False):
        """Checks the text that call() prints."""
        if self._skip(hidden):
            return
        capture = _Capture()
        error = None
        try:
            with capture:
                call()
        except Exception as exc:  # noqa: BLE001
            error = describe(exc)
        ok = error is None and _same_text(capture.text, expected)
        self._record(label, ok, _quote(expected), _quote(capture.text), error, hidden)

    def program(self, label, stdin_text, expected, hidden=False):
        """Runs the learner's whole program with this keyboard input and checks everything it prints."""
        if self._skip(hidden):
            return
        text, error = self._run_program(stdin_text)
        ok = error is None and _same_text(text, expected)
        self._record(label, ok, _quote(expected), _quote(text), error, hidden)

    def program_contains(self, label, stdin_text, pieces, hidden=False):
        """Like program, but the output only has to contain each piece of text, in order."""
        if self._skip(hidden):
            return
        text, error = self._run_program(stdin_text)
        position, ok = 0, error is None
        for piece in pieces:
            found = text.find(piece, position) if ok else -1
            if found < 0:
                ok = False
                break
            position = found + len(piece)
        self._record(label, ok, "output containing " + ", ".join(repr(p) for p in pieces), _quote(text), error, hidden)

    def _run_program(self, stdin_text):
        if self._program is None:
            return "", "There's no program to run."
        namespace = {"__name__": "__main__"}
        capture = _Capture(stdin_text or "")
        error = None
        try:
            with capture:
                exec(self._program, namespace)
        except SystemExit:
            pass
        except EOFError:
            error = "EOFError: your program called input() more times than there are lines of input"
        except Exception as exc:  # noqa: BLE001
            error = describe(exc)
        return capture.text, error
