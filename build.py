#!/usr/bin/env python3
"""Build the itsakhaly portfolio.

Sources live in src/. Running `python3 build.py` writes the files GitHub Pages serves:
  index.html            page markup with projects, tools and skills filled in
  assets/css/site.css   styles
  assets/js/main.js     3D scene (globe, towed n8n workflow, strength bubbles)
  assets/js/ui.js       lightbox, certificates, thesis reader, navigation
  site.webmanifest      app name and icons

CSS and JS links get a short content hash (?v=...) so browsers always load the latest version.
"""
import hashlib
import html
import json
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / 'src'


def read(path):
    return (SRC / path).read_text(encoding='utf-8')


def write(path, text):
    out = ROOT / path
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(text, encoding='utf-8')
    return hashlib.sha1(text.encode('utf-8')).hexdigest()[:8]


ESBUILD = shutil.which('esbuild', path=str(ROOT / 'node_modules' / '.bin')) or shutil.which('esbuild')


def minify(text, loader):
    """Minify with esbuild when it is installed (npm install); otherwise ship the readable source."""
    if not ESBUILD:
        return text
    out = subprocess.run([ESBUILD, '--minify', f'--loader={loader}', '--log-level=warning'],
                         input=text, capture_output=True, text=True, check=True)
    return out.stdout


def esc(text):
    return html.escape(text, quote=True)


# ---------- tools and skills ----------
data = json.loads(read('data/tools.json'))
simple_icons = json.loads(read('data/simple-icons.json'))
brand_icons = json.loads(read('data/brand-icons.json'))
colors = data['simpleIconColors']
use_brand = set(data['brandIcons'])


def tile(tool):
    tid = tool['id']
    if tid in use_brand and tid in brand_icons:
        icon = brand_icons[tid]
    elif tool.get('icon'):
        icon = f'<svg viewBox="0 0 24 24" fill="#{colors[tool["icon"]]}"><path d="{simple_icons[tool["icon"]]}"/></svg>'
    else:
        icon = f'<b class="mono">{esc(tool["mono"])}</b>'
    name, desc = esc(tool['name']), esc(tool['desc'])
    return (f'<button class="tool glass" type="button" id="t-{tid}" data-n="{name}" data-d="{desc}" '
            f'aria-label="{name}">{icon}</button>')


tools_html = '<div class="tgrid">' + ''.join(
    f'<div class="tgroup glass reveal"><h3>{esc(g["title"])}</h3><div class="tiles">'
    + ''.join(tile(t) for t in g['tools']) + '</div></div>'
    for g in data['groups']) + '</div>'


def chips(items):
    return ''.join(f'<span>{esc(x)}</span>' for x in items)


# ---------- scripts and styles ----------
globe = read('js/globe.js').replace('{{LAND}}', json.dumps(json.loads(read('data/land.json')), separators=(',', ':')))
main_js = read('js/main.js').replace('{{GLOBE_JS}}', globe).replace('{{SHADER_JS}}', read('js/bubble-shader.js'))

versions = {
    '{{V_CSS}}': write('assets/css/site.css', minify(read('css/site.css'), 'css')),
    '{{V_MAIN}}': write('assets/js/main.js', minify(main_js, 'js')),
    '{{V_UI}}': write('assets/js/ui.js', minify(read('js/ui.js'), 'js')),
}

page = read('index.html')
for key, value in {'{{PROJECTS}}': read('partials/projects.html'), '{{TOOLS}}': tools_html,
                   '{{TECH}}': chips(data['skills']['technical']), '{{SOFT}}': chips(data['skills']['professional']),
                   **versions}.items():
    page = page.replace(key, value)
assert '{{' not in page, 'unfilled placeholder in index.html'
write('index.html', page)

write('site.webmanifest', json.dumps({
    'name': 'itsakhaly portfolio', 'short_name': 'itsakhaly', 'start_url': '/', 'display': 'standalone',
    'background_color': '#071423', 'theme_color': '#071423',
    'icons': [{'src': '/assets/icons/icon-192.png', 'sizes': '192x192', 'type': 'image/png'},
              {'src': '/assets/icons/icon-512.png', 'sizes': '512x512', 'type': 'image/png'}],
}, indent=2) + '\n')

n_tools = sum(len(g['tools']) for g in data['groups'])
print(f'built index.html ({len(page):,} bytes), {n_tools} tools, '
      f'{"minified" if ESBUILD else "unminified (run npm install for esbuild)"}, versions {", ".join(versions.values())}')
