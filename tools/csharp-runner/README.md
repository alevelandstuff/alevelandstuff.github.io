# C# runner for C# Lab

This project compiles to WebAssembly and runs Microsoft's C# compiler (Roslyn) in the browser.
C# Lab (`/csharplab/`) uses it to compile and run learners' code entirely on the page.

- `Program.cs`: the `Compile` and `Execute` methods that JavaScript calls
- `TestKitSource.cs`: the `TestKit` checks that lesson and challenge tests use (`Check`, `Throws`, `Program`, …)
- `build.sh`: publishes the project and copies the gzipped output into `/csharplab/runtime/`

## Rebuilding

Needs the .NET 8 SDK (on Ubuntu: `sudo apt-get install dotnet-sdk-8.0`).

```bash
./tools/csharp-runner/build.sh
```

The browser side is `/csharplab/csharp-worker.js`. It loads the runtime in a Web Worker, so a
program that never ends can be stopped by terminating the worker.
