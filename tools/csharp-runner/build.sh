#!/usr/bin/env bash
# Builds the in-browser C# compiler into ../../csharplab/runtime/.
# Needs the .NET 8 SDK (on Ubuntu: apt-get install dotnet-sdk-8.0).
# Only gzipped copies of the big files are kept; csharp-worker.js decompresses them in the browser.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
target="$here/../../csharplab/runtime"
publish="$(mktemp -d)"
dotnet publish "$here/CSharpRunner.csproj" -c Release -o "$publish" >/dev/null
rm -rf "$target" && mkdir -p "$target/_framework" "$target/refs"
framework="$publish/wwwroot/_framework"
for file in "$framework"/*; do
  name="$(basename "$file")"
  case "$name" in
    *.br|*.gz) ;;                                   # use our own gzip below
    *.js|blazor.boot.json) cp "$file" "$target/_framework/" ;;
    *.pdb) ;;                                       # not needed at run time
    *) gzip -9 -n -c "$file" > "$target/_framework/$name.gz" ;;
  esac
done
# Reference assemblies that learner code is compiled against.
refs="$(dirname "$(dirname "$(command -v dotnet)")")"
refs="$(ls -d /usr/lib/dotnet/packs/Microsoft.NETCore.App.Ref/8.0.*/ref/net8.0 2>/dev/null | sort -V | tail -1)"
for name in System.Runtime System.Console System.Collections System.Collections.Concurrent System.Linq \
            System.Text.RegularExpressions System.Runtime.Numerics System.Memory System.Threading \
            System.Threading.Tasks System.Runtime.Extensions; do
  gzip -9 -n -c "$refs/$name.dll" > "$target/refs/$name.dll.gz"
done
rm -rf "$publish"
du -sh "$target"
