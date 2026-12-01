using System.Reflection;
using System.Runtime.InteropServices.JavaScript;
using System.Text;
using System.Text.Json;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;

// The runtime needs an entry point; everything useful happens through the JSExport methods.
Console.WriteLine("C# runner loaded");

/// <summary>
/// Compiles learner code with Roslyn and runs it, entirely inside the browser.
/// Compile and Execute are separate calls so the page can start its time limit only
/// once compiling has finished (an infinite loop is stopped by terminating the worker).
/// </summary>
public static partial class Runner
{
    private static readonly List<MetadataReference> References = new();
    private static Assembly? compiledAssembly;
    private static string runMode = "program";

    private const string GlobalUsings =
        "global using System;\nglobal using System.Collections.Generic;\nglobal using System.IO;\n" +
        "global using System.Linq;\nglobal using System.Text;\nglobal using System.Threading.Tasks;\n";

    [JSExport]
    public static void AddReference(string name, byte[] image)
    {
        References.Add(MetadataReference.CreateFromImage(image, filePath: name));
    }

    /// <summary>Compiles the learner's code (plus the test code in "tests" mode). Returns JSON diagnostics.</summary>
    [JSExport]
    public static string Compile(string userCode, string testCode, string mode)
    {
        runMode = mode;
        compiledAssembly = null;
        var parseOptions = new CSharpParseOptions(LanguageVersion.CSharp12);
        var trees = new List<SyntaxTree>
        {
            CSharpSyntaxTree.ParseText(userCode, parseOptions, path: "Program.cs", encoding: Encoding.UTF8),
            CSharpSyntaxTree.ParseText(GlobalUsings, parseOptions, path: "GlobalUsings.cs", encoding: Encoding.UTF8),
        };
        if (mode == "tests")
        {
            trees.Add(CSharpSyntaxTree.ParseText(TestKitSource.Code, parseOptions, path: "TestKit.cs", encoding: Encoding.UTF8));
            trees.Add(CSharpSyntaxTree.ParseText(testCode, parseOptions, path: "Tests.cs", encoding: Encoding.UTF8));
        }

        bool userHasEntryPoint = HasTopLevelStatementsOrMain(trees[0]);
        var outputKind = mode == "program" || userHasEntryPoint ? OutputKind.ConsoleApplication : OutputKind.DynamicallyLinkedLibrary;
        var compilation = CSharpCompilation.Create(
            "LearnerCode" + Guid.NewGuid().ToString("N"),
            trees,
            References,
            new CSharpCompilationOptions(outputKind,
                optimizationLevel: OptimizationLevel.Debug,
                allowUnsafe: false,
                nullableContextOptions: NullableContextOptions.Disable,
                concurrentBuild: false));

        using var peStream = new MemoryStream();
        var result = compilation.Emit(peStream);
        var diagnostics = result.Diagnostics
            .Where(d => d.Severity == DiagnosticSeverity.Error || (d.Severity == DiagnosticSeverity.Warning && d.Location.SourceTree == trees[0]))
            .OrderBy(d => d.Severity == DiagnosticSeverity.Error ? 0 : 1)
            .Take(30)
            .Select(d =>
            {
                var span = d.Location.GetLineSpan();
                return new Dictionary<string, object>
                {
                    ["severity"] = d.Severity == DiagnosticSeverity.Error ? "error" : "warning",
                    ["code"] = d.Id,
                    ["message"] = d.GetMessage(),
                    ["file"] = span.Path ?? "",
                    ["line"] = span.StartLinePosition.Line + 1,
                    ["column"] = span.StartLinePosition.Character + 1,
                };
            }).ToList();

        if (result.Success)
        {
            compiledAssembly = Assembly.Load(peStream.ToArray());
        }
        return JsonSerializer.Serialize(new Dictionary<string, object> { ["success"] = result.Success, ["diagnostics"] = diagnostics });
    }

    private static bool HasTopLevelStatementsOrMain(SyntaxTree tree)
    {
        var root = tree.GetRoot();
        if (root.ChildNodes().OfType<Microsoft.CodeAnalysis.CSharp.Syntax.GlobalStatementSyntax>().Any()) return true;
        return root.DescendantNodes().OfType<Microsoft.CodeAnalysis.CSharp.Syntax.MethodDeclarationSyntax>()
            .Any(m => m.Identifier.Text == "Main" && m.Modifiers.Any(x => x.Text == "static"));
    }

    /// <summary>Runs the last compiled code. Returns JSON with output, any exception, and test results.</summary>
    [JSExport]
    public static async Task<string> Execute(string stdin, bool visibleOnly)
    {
        if (compiledAssembly == null) return JsonSerializer.Serialize(new { error = "Nothing compiled." });
        var originalOut = Console.Out;
        var output = new LimitedWriter(20000);
        object? tests = null;
        string? exceptionText = null;
        try
        {
            Console.SetOut(output);
            Console.SetIn(new StringReader(stdin ?? ""));
            if (runMode == "tests")
            {
                var testType = compiledAssembly.GetType("LabTests") ?? throw new InvalidOperationException("Test code is missing.");
                var runMethod = testType.GetMethod("Run", BindingFlags.Public | BindingFlags.Static)!;
                var testKitType = compiledAssembly.GetType("TestKit")!;
                var instance = Activator.CreateInstance(testKitType, compiledAssembly)!;
                testKitType.GetProperty("VisibleOnly")!.SetValue(instance, visibleOnly);
                var returned = runMethod.Invoke(null, new[] { instance });
                if (returned is Task task) await task;
                tests = JsonDocument.Parse((string)testKitType.GetMethod("ResultsJson")!.Invoke(instance, null)!).RootElement;
            }
            else
            {
                await InvokeEntryPoint(compiledAssembly);
            }
        }
        catch (Exception error)
        {
            exceptionText = DescribeException(error);
        }
        finally
        {
            Console.SetOut(originalOut);
        }
        return JsonSerializer.Serialize(new Dictionary<string, object?>
        {
            ["output"] = output.ToString(),
            ["truncated"] = output.Truncated,
            ["exception"] = exceptionText,
            ["tests"] = tests,
        });
    }

    public static async Task InvokeEntryPoint(Assembly assembly)
    {
        var entry = AsyncAwareEntryPoint(assembly) ?? throw new InvalidOperationException("There's no code to run. Add some statements, or a static Main method.");
        var parameters = entry.GetParameters().Length == 0 ? null : new object[] { Array.Empty<string>() };
        var returned = entry.Invoke(null, parameters);
        if (returned is Task task) await task;
    }

    /// <summary>
    /// For async code the compiler's entry point blocks on a Task, which the single-threaded browser
    /// runtime can't do, so call the async method directly instead.
    /// </summary>
    public static MethodInfo? AsyncAwareEntryPoint(Assembly assembly)
    {
        var entry = assembly.EntryPoint;
        if (entry == null || entry.Name != "<Main>") return entry;
        var asyncMain = entry.DeclaringType!.GetMethods(BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic)
            .FirstOrDefault(m => (m.Name == "<Main>$" || m.Name == "Main") && typeof(Task).IsAssignableFrom(m.ReturnType));
        return asyncMain ?? entry;
    }

    public static string DescribeException(Exception error)
    {
        while (error is TargetInvocationException { InnerException: not null } wrapper) error = wrapper.InnerException!;
        if (error is AggregateException { InnerException: not null } aggregate) error = aggregate.InnerException!;
        if (error is OutputLimitException) return "OutputLimit: Your program printed too much output, so it was stopped. Is a loop printing forever?";
        return error.GetType().Name + ": " + error.Message;
    }
}

/// <summary>Captures console output, stopping a runaway program that prints forever.</summary>
public sealed class LimitedWriter : StringWriter
{
    private readonly int limit;
    public bool Truncated { get; private set; }
    public LimitedWriter(int limit) { this.limit = limit; }
    public override void Write(char value)
    {
        if (GetStringBuilder().Length >= limit) { Truncated = true; throw new OutputLimitException(); }
        base.Write(value);
    }
    public override void Write(string? value) { if (value != null) foreach (var c in value) Write(c); }
    public override void Write(char[] buffer, int index, int count) { for (int i = 0; i < count; i++) Write(buffer[index + i]); }
    public override void WriteLine(string? value) { Write(value); Write(CoreNewLine); }
}
public sealed class OutputLimitException : Exception { }
