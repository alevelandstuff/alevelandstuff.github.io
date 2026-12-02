# ML Lab runtime

Python for ML Lab runs in the browser with [Pyodide](https://pyodide.org) 314.0.8 (CPython 3.14 compiled to WebAssembly) and NumPy 2.4.6, served from this folder so the lab doesn't depend on a CDN.

| File | From | Licence |
| --- | --- | --- |
| `pyodide.mjs`, `pyodide.asm.mjs`, `pyodide.asm.wasm.gz` | Pyodide 314.0.8 release | MPL-2.0 |
| `python_stdlib.zip` | CPython standard library, as packaged by Pyodide | PSF License |
| `numpy-2.4.6-…-pyemscripten_2026_0_wasm32.whl` | NumPy, built by Pyodide | BSD-3-Clause |
| `pyodide-lock.json` | Pyodide's lock file, trimmed to the NumPy entry | MPL-2.0 |

`pyodide.asm.wasm` is stored gzipped (about 3.5 MB instead of 9.6 MB); `python-worker.js` unpacks it with `DecompressionStream` as it downloads.

To update: download `pyodide-<version>.tar.bz2` from the Pyodide GitHub releases, copy the files above (gzip the `.wasm` with `gzip -9`), trim `pyodide-lock.json` to the `numpy` package, and bump `VERSION` in `../python-worker.js`.
