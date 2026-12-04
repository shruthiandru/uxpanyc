#!/usr/bin/env python3
"""Builds the static site into _site/.

Each file in src/pages/ starts with a comment block of settings:
    <!--
    title: Mission
    path: mission/index.html
    description: One sentence for search results and link previews.
    intro: yes            (optional: play the intro animation, home page only)
    -->
The page body follows. The shared head, menu and footer come from src/partials/.
Run:  python3 build.py      then open _site/index.html (or: python3 -m http.server -d _site)
"""
import pathlib, re, shutil

ROOT = pathlib.Path(__file__).resolve().parent
SRC, OUT = ROOT / 'src', ROOT / '_site'


def partial(name):
    return (SRC / 'partials' / name).read_text(encoding='utf-8')


def build():
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()
    shutil.copytree(ROOT / 'assets', OUT / 'assets')
    (OUT / '.nojekyll').write_text('')
    head, nav, foot, scripts = partial('head.html'), partial('nav.html'), partial('footer.html'), partial('scripts.html')
    for page in sorted((SRC / 'pages').glob('*.html')):
        text = page.read_text(encoding='utf-8')
        m = re.match(r'\s*<!--(.*?)-->\s*', text, re.S)
        meta = dict(re.findall(r'^\s*(\w+):\s*(.+?)\s*$', m.group(1), re.M))
        body = text[m.end():]
        out_path = OUT / meta['path']
        depth = len(pathlib.PurePosixPath(meta['path']).parts) - 1
        root = '../' * depth
        title = meta['title'] if meta['title'] == 'UXPA NYC' else meta['title'] + ' · UXPA NYC'
        html = (head + nav + '<main id="main">\n' + body + '</main>\n' + foot + scripts)
        html = html.replace('{{intro}}', partial('intro.html') if meta.get('intro') == 'yes' else '')
        html = html.replace('{{introFlag}}', 'true' if meta.get('intro') == 'yes' else 'false')
        html = (html.replace('{{title}}', title).replace('{{description}}', meta.get('description', ''))
                    .replace('{{page}}', meta.get('page', '')).replace('{{theme}}', meta.get('theme', 'white')).replace('{{root}}', root))
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(html, encoding='utf-8')
        print('built', meta['path'])


if __name__ == '__main__':
    build()
