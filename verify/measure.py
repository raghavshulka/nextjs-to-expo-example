"""Line reuse per file. Leading/trailing whitespace is stripped; blank lines and lines
with no letter or digit (lone braces, tags like '/>') are ignored. `diff` finds unchanged
lines. A removed line counts as edited if an unused added line is >=60% similar (difflib),
otherwise as rewritten or dropped."""
import difflib, os, re, subprocess, tempfile
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAIRS = [("app/dashboard/page.tsx","app/dashboard.tsx"),("app/sign-in/page.tsx","app/sign-in.tsx"),
 ("app/providers/authProvider.tsx","providers/authProvider.tsx"),("components/copy-button.tsx","components/copy-button.tsx"),
 ("components/site-header.tsx","components/site-header.tsx"),("components/auth-shell.tsx","components/auth-shell.tsx"),
 ("components/ui.tsx","components/ui.tsx"),("app/layout.tsx","app/_layout.tsx")]
def clean(t): return [l.strip() for l in t.splitlines() if re.search(r"[A-Za-z0-9]", l)]
def measure(a, b):
    with tempfile.TemporaryDirectory() as d:
        for n, x in (("a", a), ("b", b)): open(f"{d}/{n}", "w").write("\n".join(x) + "\n")
        out = subprocess.run(["diff", f"{d}/a", f"{d}/b"], capture_output=True, text=True).stdout.splitlines()
    gone = [l[2:] for l in out if l.startswith("< ")]; new = [l[2:] for l in out if l.startswith("> ")]
    added = len(new); edited = 0
    for g in gone:
        best = max(new, key=lambda n: difflib.SequenceMatcher(None, g, n).ratio(), default=None)
        if best is not None and difflib.SequenceMatcher(None, g, best).ratio() >= 0.6: edited += 1; new.remove(best)
    return len(a), len(a) - len(gone), edited, len(gone) - edited, added - edited
tot = [0]*5
def show(n, m): print(f"{n:42}" + "".join(f"{v:>7}" for v in m) + f"  {100*m[1]//m[0]}% unchanged")
print(f"{'source file':42}{'lines':>7}{'same':>7}{'edited':>7}{'gone':>7}{'new':>7}")
for s, t in PAIRS:
    m = measure(clean(open(f"{R}/before/{s}").read()), clean(open(f"{R}/after/{t}").read())); show(s, m); tot = [x+y for x, y in zip(tot, m)]
show("TOTAL", tot)
b = open(f"{R}/before/app/dashboard/page.tsx").read(); a = open(f"{R}/after/app/dashboard.tsx").read()
cb = b.index("  return (\n    <div className="); ca = a.index("  const header = (")
show("dashboard: imports, state, handlers", measure(clean(b[:cb]), clean(a[:ca])))
fb = b.index("function formatDate"); fa = a.index("function formatDate"); 
show("dashboard: JSX only", measure(clean(b[cb:fb]), clean(a[ca:fa])))
css = dict(); blocks = re.findall(r"(:root|\.dark) \{(.*?)\}", open(f"{R}/before/app/globals.css").read(), re.S)
src = [v for _, x in blocks for v in re.findall(r"--[\w-]+: ([\d.]+ [\d.]+% [\d.]+%)", x)]
ported = re.findall(r'"([\d.]+ [\d.]+% [\d.]+%)"', open(f"{R}/after/theme.ts").read())
print(f"colour tokens in globals.css: {len(src)}, carried into theme.ts: {len(ported)}, values not in source: {len(set(ported)-set(src))}")
