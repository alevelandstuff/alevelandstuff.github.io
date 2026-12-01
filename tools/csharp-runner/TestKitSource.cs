/// <summary>
/// C# source compiled alongside learner code in "tests" mode. Challenge test files call
/// the methods on TestKit (passed in as <c>t</c>) to check the learner's answers.
/// </summary>
public static class TestKitSource
{
    public const string Code = """
using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Threading.Tasks;

public sealed class TestKit
{
    private readonly Assembly assembly;
    private readonly List<string> results = new List<string>();
    public TestKit(Assembly assembly) { this.assembly = assembly; }

    /// <summary>True for "Run" (example tests only); false for "Submit" (hidden tests too).</summary>
    public bool VisibleOnly { get; set; }
    private bool Skip(bool hidden) { return hidden && VisibleOnly; }

    // ---------- Checks ----------
    public void Check<T>(string label, Func<T> call, T expected, bool hidden = false)
    {
        if (Skip(hidden)) return;
        try { var actual = call(); Record(label, Same(actual, expected), Show(expected), Show(actual), null, hidden); }
        catch (Exception e) { Record(label, false, Show(expected), null, Describe(e), hidden); }
    }

    public async Task CheckAsync<T>(string label, Func<Task<T>> call, T expected, bool hidden = false)
    {
        if (Skip(hidden)) return;
        try { var actual = await call(); Record(label, Same(actual, expected), Show(expected), Show(actual), null, hidden); }
        catch (Exception e) { Record(label, false, Show(expected), null, Describe(e), hidden); }
    }

    /// <summary>Passes when <paramref name="test"/> returns true. Use for answers with several right forms.</summary>
    public void That(string label, Func<bool> test, string expectedText, Func<object> actualForDisplay = null, bool hidden = false)
    {
        if (Skip(hidden)) return;
        try
        {
            bool ok = test();
            string actual = null;
            if (!ok && actualForDisplay != null) { try { actual = Show(actualForDisplay()); } catch (Exception e) { actual = Describe(e); } }
            Record(label, ok, expectedText, actual, null, hidden);
        }
        catch (Exception e) { Record(label, false, expectedText, null, Describe(e), hidden); }
    }

    public void Throws<TException>(string label, Action call, bool hidden = false) where TException : Exception
    {
        if (Skip(hidden)) return;
        string expected = "throws " + typeof(TException).Name;
        try { call(); Record(label, false, expected, "no exception was thrown", null, hidden); }
        catch (TException) { Record(label, true, expected, expected, null, hidden); }
        catch (Exception e) { Record(label, false, expected, "threw " + e.GetType().Name, null, hidden); }
    }

    /// <summary>Checks what a piece of code prints.</summary>
    public void Prints(string label, Action call, string expected, bool hidden = false)
    {
        if (Skip(hidden)) return;
        var old = Console.Out; var writer = new CappedWriter();
        try { Console.SetOut(writer); call(); }
        catch (Exception e) { Console.SetOut(old); Record(label, false, Quote(expected), Quote(writer.ToString()), Describe(e), hidden); return; }
        finally { Console.SetOut(old); }
        Record(label, SameText(writer.ToString(), expected), Quote(expected), Quote(writer.ToString()), null, hidden);
    }

    /// <summary>Runs the learner's whole program with the given keyboard input and checks the output.</summary>
    public async Task Program(string label, string input, string expected, bool hidden = false)
    {
        if (Skip(hidden)) return;
        var oldOut = Console.Out; var writer = new CappedWriter();
        string error = null;
        try
        {
            Console.SetOut(writer); Console.SetIn(new StringReader(input ?? ""));
            var entry = EntryPoint();
            if (entry == null) throw new InvalidOperationException("There's no program to run. Write some statements (or a Main method).");
            var returned = entry.Invoke(null, entry.GetParameters().Length == 0 ? null : new object[] { new string[0] });
            if (returned is Task task) await task;
        }
        catch (Exception e) { error = Describe(e); }
        finally { Console.SetOut(oldOut); }
        string actual = writer.ToString();
        Record(label, error == null && SameText(actual, expected), Quote(expected), Quote(actual), error, hidden);
    }

    /// <summary>Like Program, but the output only has to contain each of the given lines (in order).</summary>
    public async Task ProgramContains(string label, string input, string[] mustContain, bool hidden = false)
    {
        if (Skip(hidden)) return;
        var oldOut = Console.Out; var writer = new CappedWriter();
        string error = null;
        try
        {
            Console.SetOut(writer); Console.SetIn(new StringReader(input ?? ""));
            var entry = EntryPoint() ?? throw new InvalidOperationException("There's no program to run.");
            var returned = entry.Invoke(null, entry.GetParameters().Length == 0 ? null : new object[] { new string[0] });
            if (returned is Task task) await task;
        }
        catch (Exception e) { error = Describe(e); }
        finally { Console.SetOut(oldOut); }
        string actual = writer.ToString().Replace("\r", "");
        int position = 0; bool ok = error == null;
        foreach (var piece in mustContain)
        {
            int found = ok ? actual.IndexOf(piece, position, StringComparison.Ordinal) : -1;
            if (found < 0) { ok = false; break; }
            position = found + piece.Length;
        }
        Record(label, ok, "output containing " + string.Join(", ", mustContain.Select(Quote)), Quote(actual), error, hidden);
    }

    private MethodInfo EntryPoint()
    {
        var entry = assembly.EntryPoint;
        if (entry == null || entry.Name != "<Main>") return entry;
        var asyncMain = entry.DeclaringType.GetMethods(BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic)
            .FirstOrDefault(m => (m.Name == "<Main>$" || m.Name == "Main") && typeof(Task).IsAssignableFrom(m.ReturnType));
        return asyncMain ?? entry;
    }

    // ---------- Reflection helpers for "write a class" tasks ----------
    public Type Type(string name)
    {
        var type = assembly.GetTypes().FirstOrDefault(t => t.Name == name);
        if (type == null) throw new MissingMemberException("Couldn't find a class, record or struct called " + name + ".");
        return type;
    }

    // ---------- Internals ----------
    private void Record(string label, bool passed, string expected, string actual, string error, bool hidden)
    {
        var sb = new StringBuilder("{");
        sb.Append("\"label\":").Append(Json(label)).Append(',');
        sb.Append("\"passed\":").Append(passed ? "true" : "false").Append(',');
        sb.Append("\"hidden\":").Append(hidden ? "true" : "false").Append(',');
        sb.Append("\"expected\":").Append(Json(expected)).Append(',');
        sb.Append("\"actual\":").Append(Json(actual)).Append(',');
        sb.Append("\"error\":").Append(Json(error)).Append('}');
        results.Add(sb.ToString());
    }
    public string ResultsJson() { return "[" + string.Join(",", results) + "]"; }

    private static string Json(string s)
    {
        if (s == null) return "null";
        var sb = new StringBuilder("\"");
        foreach (char c in s)
        {
            switch (c)
            {
                case '"': sb.Append("\\\""); break;
                case '\\': sb.Append("\\\\"); break;
                case '\n': sb.Append("\\n"); break;
                case '\r': break;
                case '\t': sb.Append("\\t"); break;
                default: if (c < ' ') sb.Append("\\u").Append(((int)c).ToString("x4")); else sb.Append(c); break;
            }
        }
        return sb.Append('"').ToString();
    }

    private static string Describe(Exception e)
    {
        while (e is TargetInvocationException && e.InnerException != null) e = e.InnerException;
        if (e is AggregateException && e.InnerException != null) e = e.InnerException;
        if (e is CappedWriter.TooMuchOutput) return "Too much output: is a loop printing forever?";
        return e.GetType().Name + ": " + e.Message;
    }

    private static string Quote(string s) { return s == null ? "null" : "\"" + s.Replace("\r", "").TrimEnd('\n') + "\""; }

    private static bool SameText(string actual, string expected)
    {
        Func<string, string> tidy = s => string.Join("\n", (s ?? "").Replace("\r", "").Split('\n').Select(l => l.TrimEnd())).Trim('\n');
        return tidy(actual) == tidy(expected);
    }

    public static string Show(object value)
    {
        if (value == null) return "null";
        if (value is string s) return "\"" + s + "\"";
        if (value is char c) return "'" + c + "'";
        if (value is bool b) return b ? "true" : "false";
        if (value is double d) return d.ToString("0.######", CultureInfo.InvariantCulture);
        if (value is float f) return f.ToString("0.######", CultureInfo.InvariantCulture);
        if (value is decimal m) return m.ToString(CultureInfo.InvariantCulture);
        if (value is IDictionary dictionary)
        {
            var parts = new List<string>();
            foreach (DictionaryEntry entry in dictionary) parts.Add(Show(entry.Key) + ": " + Show(entry.Value));
            return "{ " + string.Join(", ", parts) + " }";
        }
        if (value is IEnumerable sequence)
        {
            var parts = new List<string>();
            foreach (var item in sequence) { parts.Add(Show(item)); if (parts.Count > 40) { parts.Add("…"); break; } }
            return "[" + string.Join(", ", parts) + "]";
        }
        return Convert.ToString(value, CultureInfo.InvariantCulture);
    }

    public static bool Same(object a, object b)
    {
        if (a == null || b == null) return a == null && b == null;
        if (IsNumber(a) && IsNumber(b))
        {
            if (a is double || b is double || a is float || b is float)
                return Math.Abs(Convert.ToDouble(a, CultureInfo.InvariantCulture) - Convert.ToDouble(b, CultureInfo.InvariantCulture)) < 1e-6;
            return Convert.ToDecimal(a, CultureInfo.InvariantCulture) == Convert.ToDecimal(b, CultureInfo.InvariantCulture);
        }
        if (a is string || b is string) return Equals(a, b);
        if (a is IDictionary da && b is IDictionary db)
        {
            if (da.Count != db.Count) return false;
            foreach (DictionaryEntry entry in da) { if (!db.Contains(entry.Key) || !Same(entry.Value, db[entry.Key])) return false; }
            return true;
        }
        if (a is IEnumerable ea && b is IEnumerable eb)
        {
            var la = ea.Cast<object>().ToList(); var lb = eb.Cast<object>().ToList();
            if (la.Count != lb.Count) return false;
            for (int i = 0; i < la.Count; i++) if (!Same(la[i], lb[i])) return false;
            return true;
        }
        return Equals(a, b);
    }
    private static bool IsNumber(object o) { return o is int || o is long || o is short || o is byte || o is double || o is float || o is decimal || o is uint || o is ulong; }

    private sealed class CappedWriter : StringWriter
    {
        public sealed class TooMuchOutput : Exception { }
        public override void Write(char value) { if (GetStringBuilder().Length > 20000) throw new TooMuchOutput(); base.Write(value); }
        public override void Write(string value) { if (value != null) foreach (var ch in value) Write(ch); }
        public override void Write(char[] buffer, int index, int count) { for (int i = 0; i < count; i++) Write(buffer[index + i]); }
        public override void WriteLine(string value) { Write(value); Write(CoreNewLine); }
    }
}
""";
}
