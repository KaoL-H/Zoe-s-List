import re
from pathlib import Path

root = Path("G:/Vibe Coding/Zoe's List")
html = (root / "Zara's Tokyo List.html").read_text(encoding="utf-8")
m = re.search(r"<style>(.*?)</style>", html, re.DOTALL)
if not m:
    raise SystemExit("no style")
(root / "site.css").write_text(m.group(1).strip(), encoding="utf-8")
print("wrote site.css")
