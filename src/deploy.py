"""Build the site from src/ and write ../index.html.

Run from src/:  python3 deploy.py
It runs supabase/build_sb.py (new.html + supabase/sb*.js -> supabase/sulamot-supabase.html),
then replaces the inline config block with <script src="config.js"></script> and writes the result
to the repository root as index.html. config.js itself is never touched.
"""
import re, subprocess, sys, os
here = os.path.dirname(os.path.abspath(__file__))
os.chdir(here)
subprocess.run([sys.executable, "supabase/build_sb.py"], check=True)
s = open("supabase/sulamot-supabase.html", encoding="utf8").read()
m = re.search(r"<script>\n/\* =====.*?</script>", s, re.S)
assert m and "SUPABASE_URL" in m.group(0), "config block not found"
open(os.path.join(here, "..", "index.html"), "w", encoding="utf8").write(s[:m.start()] + '<script src="config.js"></script>' + s[m.end():])
print("index.html written")
