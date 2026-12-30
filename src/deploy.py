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
s = s[:m.start()] + '<script src="config.js"></script>' + s[m.end():]
# installable app (Android / Google Play): manifest, icons and the service worker, on the site only
T = "<title>סולמאות – לימוד קריאה וכתיבה בעברית, שלב אחר שלב</title>"
assert s.count(T) == 1, "site title not found"
PWA = ('<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#1B2A63">'
       '<link rel="alternate icon" type="image/png" sizes="192x192" href="icons/icon-192.png"><link rel="icon" type="image/svg+xml" sizes="any" href="icons/icon.svg"><link rel="apple-touch-icon" href="icons/apple-touch-icon.png">'
       '<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="סולמאות">'
       '<script>if("serviceWorker"in navigator)window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})});</script>')
s = s.replace(T, T + PWA)
open(os.path.join(here, "..", "index.html"), "w", encoding="utf8").write(s)
print("index.html written")
