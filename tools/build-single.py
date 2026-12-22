# Gera minhas-horas.html: um único arquivo que abre com duplo clique (file://, dados no navegador)
# e que também é publicado como artifact no Claude (dados salvos no armazenamento do artifact).
import re, pathlib, base64
root = pathlib.Path(__file__).resolve().parent.parent
def strip(js):
    js = re.sub(r"^import[\s\S]*?from\s+'[^']+';\s*$", "", js, flags=re.M)
    return re.sub(r"^export\s+", "", js, flags=re.M)
calc = strip((root/'js/calc.js').read_text())
store = (root/'js/store.js').read_text()
store = store[:store.index('export async function createCloudStore')]
store = strip(store).replace("const SDK = 'https://www.gstatic.com/firebasejs/13.4.0';", "")
pdf = strip((root/'js/pdf.js').read_text())
pet = strip((root/'js/pet.js').read_text())
natal = strip((root/'js/natal.js').read_text())
notas = strip((root/'js/notas.js').read_text())
app = strip((root/'js/app.js').read_text())
# boot sem Firebase e sem service worker
app = re.sub(r"  \} else \{\n    let cfg = null;[\s\S]*?else store = createLocalStore\(\);\n  \}", "  } else store = createLocalStore();", app)
assert 'createCloudStore(' not in app.split('function boot')[1], 'boot ainda usa Firebase'
assert 'firebase-config' not in app
app = app.replace("  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});\n", "")
app = app.replace("'A sincronização entre aparelhos será ligada na configuração do Firebase.'", "'Faça um backup de vez em quando em Planilha → Exportar tudo.'")
css = (root/'css/styles.css').read_text()
icon = 'data:image/svg+xml;base64,' + base64.b64encode((root/'icons/icon.svg').read_bytes()).decode()
html = (root/'index.html').read_text()
html = re.sub(r'\s*<link rel="manifest"[^>]*>', '', html)
html = re.sub(r'\s*<link rel="apple-touch-icon"[^>]*>', '', html)
html = re.sub(r'\s*<link rel="modulepreload"[^>]*>', '', html)
html = html.replace('href="icons/icon.svg"', f'href="{icon}"')
html = html.replace('<link rel="stylesheet" href="css/styles.css">', f'<style>\n{css}\n</style>')
# logs técnicos só no site publicado (o arquivo único e o artifact não enviam nada)
html = html.replace('  <script src="js/logs.js"></script>\n', '')
html = html.replace('<script type="module" src="js/app.js"></script>', f'<script>\n(() => {{\n{calc}\n{pdf}\n{pet}\n{natal}\n{store}\n{notas}\n{app}\n}})();\n</script>')
out = root.parent/'minhas-horas.html'
out.write_text(html)
print(out, len(html))
