"""Charts and images in the output panel.

    show_image(image)                  a 2D array (greyscale) or height x width x 3 (colour)
    show_images(images, cols=8)        a grid of images
    plot(losses)                       a line chart (pass several lists for several lines)
    scatter(X, y)                      2D points, coloured by class
    show_boundary(predict, X, y)       a classifier's decision regions with the points on top
    bar(values, labels)                a bar chart, eg probabilities of the next character
    heatmap(matrix)                    a grid of numbers as colours, eg attention weights
"""
import math

import numpy as np

from ._io import emit_media

MAX_POINTS = 600


def _round_list(values, digits=4):
    return [None if not np.isfinite(v) else round(float(v), digits) for v in np.asarray(values, dtype=float).ravel()]


def _image_payload(image, title=None, vmin=None, vmax=None):
    if type(image).__name__ == "Tensor":
        image = image.data
    a = np.array(image, dtype=float)
    if a.ndim == 1:
        side = int(round(math.sqrt(a.size)))
        if side * side != a.size:
            raise ValueError("show_image got a 1D array of %d values, which isn't a square image. Reshape it first." % a.size)
        a = a.reshape(side, side)
    if a.ndim == 3 and a.shape[0] in (1, 3) and a.shape[2] not in (1, 3):
        a = np.transpose(a, (1, 2, 0))  # channels first -> channels last
    if a.ndim == 3 and a.shape[2] == 1:
        a = a[:, :, 0]
    if a.ndim not in (2, 3) or (a.ndim == 3 and a.shape[2] != 3):
        raise ValueError("show_image needs a 2D array (greyscale) or height x width x 3 (colour), not shape %s" % (a.shape,))
    a = np.nan_to_num(a)
    if vmin is None or vmax is None:
        low, high = float(a.min()), float(a.max())
        if low >= 0 and high <= 1:
            low, high = 0.0, 1.0
        elif low >= -1 and high <= 1:
            low, high = -1.0, 1.0
        elif low >= 0 and high <= 255:
            low, high = 0.0, 255.0
        vmin = low if vmin is None else vmin
        vmax = high if vmax is None else vmax
    scaled = np.clip((a - vmin) / ((vmax - vmin) or 1.0), 0, 1)
    pixels = np.round(scaled * 255).astype(int)
    return {
        "height": int(a.shape[0]), "width": int(a.shape[1]), "channels": 1 if a.ndim == 2 else 3,
        "pixels": pixels.ravel().tolist(), "title": None if title is None else str(title),
    }


def show_image(image, title=None, vmin=None, vmax=None):
    """Draws one image. Values from 0 to 1 (or -1 to 1, or 0 to 255) are scaled automatically."""
    payload = _image_payload(image, title, vmin, vmax)
    payload["kind"] = "image"
    emit_media(payload)


def show_images(images, cols=8, titles=None, title=None, vmin=None, vmax=None):
    """Draws several images in a grid."""
    if type(images).__name__ == "Tensor":
        images = images.data
    images = list(images)[:64]
    titles = list(titles) if titles is not None else [None] * len(images)
    emit_media({
        "kind": "images", "cols": int(cols), "title": None if title is None else str(title),
        "images": [_image_payload(img, None if i >= len(titles) else titles[i], vmin, vmax) for i, img in enumerate(images)],
    })


def _series(item):
    if isinstance(item, tuple) and len(item) == 2:
        x, y = np.asarray(item[0], dtype=float).ravel(), np.asarray(item[1], dtype=float).ravel()
    else:
        y = np.asarray(item, dtype=float).ravel()
        x = np.arange(len(y), dtype=float)
    dots = bool(len(x) > 1 and np.any(np.diff(x) < 0))  # unordered x: data points, not a curve
    if len(y) > MAX_POINTS:
        step = int(math.ceil(len(y) / MAX_POINTS))
        x, y = x[::step], y[::step]
    return {"x": _round_list(x, 5), "y": _round_list(y, 5), "dots": dots}


def plot(*series, labels=None, title=None, xlabel=None, ylabel=None, logy=False):
    """A line chart. plot(losses) or plot(train_losses, test_losses, labels=["train", "test"]).
    Each series is a list of y values, or a tuple (xs, ys). If the xs aren't in increasing
    order (eg a dataset), that series is drawn as dots instead of a line."""
    lines = [_series(s) for s in series]
    for i, line in enumerate(lines):
        line["label"] = str(labels[i]) if labels is not None and i < len(labels) else None
    emit_media({"kind": "plot", "series": lines, "title": title, "xlabel": xlabel, "ylabel": ylabel, "logy": bool(logy)})


def _points_payload(X, y, title):
    if type(X).__name__ == "Tensor":
        X = X.data
    X = np.asarray(X, dtype=float)
    if X.ndim != 2 or X.shape[1] != 2:
        raise ValueError("scatter needs an array of shape (n, 2), not %s" % (X.shape,))
    keep = np.arange(len(X))
    if len(X) > 1500:
        keep = np.linspace(0, len(X) - 1, 1500).astype(int)
    labels = None
    if y is not None:
        labels = [int(v) for v in np.asarray(y).ravel()[keep]]
    return {"points": [[round(float(a), 4), round(float(b), 4)] for a, b in X[keep]], "labels": labels, "title": title}


def scatter(X, y=None, title=None):
    """Plots 2D points (an array of shape (n, 2)), coloured by their class labels y."""
    payload = _points_payload(X, y, title)
    payload["kind"] = "scatter"
    emit_media(payload)


def show_boundary(predict, X, y=None, title=None, resolution=70):
    """Colours the plane by what predict(points) returns for each point, then plots X on top.
    predict gets an array of shape (m, 2) and returns class numbers (or probabilities)."""
    X = np.asarray(X, dtype=float)
    pad_x = (X[:, 0].max() - X[:, 0].min()) * 0.1 + 1e-9
    pad_y = (X[:, 1].max() - X[:, 1].min()) * 0.1 + 1e-9
    x0, x1 = X[:, 0].min() - pad_x, X[:, 0].max() + pad_x
    y0, y1 = X[:, 1].min() - pad_y, X[:, 1].max() + pad_y
    gx, gy = np.meshgrid(np.linspace(x0, x1, resolution), np.linspace(y1, y0, resolution))
    grid = np.column_stack([gx.ravel(), gy.ravel()])
    result = predict(grid)
    if type(result).__name__ == "Tensor":
        result = result.data
    result = np.asarray(result, dtype=float)
    if result.ndim == 2 and result.shape[1] > 1:
        classes = result.argmax(axis=1)
    else:
        result = result.ravel()
        classes = (result >= 0.5).astype(int) if (result.min() >= 0 and result.max() <= 1 and not np.all(result == np.round(result))) else np.round(result).astype(int)
    payload = _points_payload(X, y, title)
    payload.update({"kind": "scatter", "background": {"cells": [int(c) for c in classes], "size": resolution, "x0": x0, "x1": x1, "y0": y0, "y1": y1}})
    emit_media(payload)


def bar(values, labels=None, title=None):
    """A bar chart. Good for probabilities: bar(probs, labels=list("abc"))."""
    if type(values).__name__ == "Tensor":
        values = values.data
    values = np.asarray(values, dtype=float).ravel()[:80]
    labels = [str(l) for l in labels][: len(values)] if labels is not None else [str(i) for i in range(len(values))]
    emit_media({"kind": "bar", "values": _round_list(values, 5), "labels": labels, "title": title})


def heatmap(matrix, rows=None, cols=None, title=None):
    """Shows a 2D array as a grid of colours (with the numbers if it's small)."""
    if type(matrix).__name__ == "Tensor":
        matrix = matrix.data
    m = np.asarray(matrix, dtype=float)
    if m.ndim == 1:
        m = m[None, :]
    if m.ndim != 2:
        raise ValueError("heatmap needs a 2D array, not shape %s" % (m.shape,))
    m = m[:40, :40]
    emit_media({
        "kind": "heatmap", "values": [_round_list(row, 4) for row in m],
        "rows": None if rows is None else [str(r) for r in rows][: m.shape[0]],
        "cols": None if cols is None else [str(c) for c in cols][: m.shape[1]], "title": title,
    })
