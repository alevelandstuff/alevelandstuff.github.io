"""ML Lab helpers.

    import lab
    lab.show_image(image)          lab.show_images(images)        lab.plot(losses)
    lab.scatter(X, y)              lab.show_boundary(predict, X, y)
    lab.bar(values, labels)        lab.heatmap(matrix)

    from lab import data           datasets: data.digits(), data.shapes(), data.blobs(), data.text("rhymes"), ...
    from lab import nn             a small deep-learning library with automatic differentiation
"""
from . import data
from .show import bar, heatmap, plot, scatter, show_boundary, show_image, show_images

__all__ = ["data", "bar", "heatmap", "plot", "scatter", "show_boundary", "show_image", "show_images"]
