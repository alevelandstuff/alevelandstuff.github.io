"""Sends printed text, charts and images from Python to the ML Lab page.

In the browser the worker provides a JavaScript module called ``lab_js``. Anywhere
else (for example when the course content is checked on a computer) output just
goes to the normal console and charts are counted but not drawn.
"""
import json
import sys

try:
    import lab_js  # provided by python-worker.js
except ImportError:  # running outside the browser
    lab_js = None

MAX_MEDIA_PER_RUN = 40
MAX_STREAM_CHARACTERS = 40000

_state = {"muted": 0, "media": 0, "characters": 0, "warned": False}


def reset():
    """Called before each run."""
    _state.update(muted=0, media=0, characters=0, warned=False)


class muted:
    """Context manager: hides charts and images (used while tests run)."""

    def __enter__(self):
        _state["muted"] += 1

    def __exit__(self, *exc):
        _state["muted"] -= 1
        return False


def emit_media(payload):
    """Sends one chart or image to the output panel."""
    if _state["muted"]:
        return
    if _state["media"] >= MAX_MEDIA_PER_RUN:
        if not _state["warned"]:
            _state["warned"] = True
            write_text("(More charts and images were made, but only the first %d are shown.)\n" % MAX_MEDIA_PER_RUN, "warn")
        return
    _state["media"] += 1
    if lab_js is not None:
        lab_js.media(json.dumps(payload, separators=(",", ":")))


def write_text(text, kind="out"):
    """Streams printed text straight to the output panel."""
    if lab_js is None:
        sys.__stdout__.write(text)
        return
    remaining = MAX_STREAM_CHARACTERS - _state["characters"]
    if remaining <= 0:
        return
    if len(text) > remaining:
        text = text[:remaining] + "\n… (output cut short: your program printed a lot)\n"
    _state["characters"] += len(text)
    lab_js.write(text, kind)


class LiveStream:
    """A file-like object for sys.stdout / sys.stderr that streams to the page."""

    encoding = "utf-8"
    errors = "strict"

    def __init__(self, kind="out"):
        self.kind = kind
        self._buffer = ""

    def write(self, text):
        text = str(text)
        self._buffer += text
        if "\n" in self._buffer:
            cut = self._buffer.rfind("\n") + 1
            write_text(self._buffer[:cut], self.kind)
            self._buffer = self._buffer[cut:]
        elif len(self._buffer) > 2000:
            self.flush()
        return len(text)

    def flush(self):
        if self._buffer:
            write_text(self._buffer, self.kind)
            self._buffer = ""

    def isatty(self):
        return False

    def writable(self):
        return True

    def readable(self):
        return False
