// Build: node src/build.js  → writes every scene as a standalone HTML into the project root
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const tpl = fs.readFileSync(path.join(__dirname, 'template.html'), 'utf8');
const engine = fs.readFileSync(path.join(__dirname, 'engine.js'), 'utf8');
const ui = fs.readFileSync(path.join(__dirname, 'ui.js'), 'utf8');
const dir = path.join(__dirname, 'scenes');
const only = process.argv[2];

for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort()) {
  if (only && !f.includes(only)) continue;
  const code = fs.readFileSync(path.join(dir, f), 'utf8');
  const ctx = { window: {} };
  vm.runInNewContext(code, ctx);
  const S = ctx.window.SCENE;
  const pos = S.titlePos || 'right';
  const posCss = {
    right: 'right: clamp(24px, 4.5vw, 96px); top: 50%; transform: translateY(-50%); width: min(360px, 28vw);',
    left: 'left: clamp(28px, 6vw, 120px); bottom: clamp(70px, 14vh, 160px); width: min(460px, 36vw);',
    center: 'left: 50%; bottom: clamp(70px, 11vh, 130px); transform: translateX(-50%); width: min(560px, 80vw);'
  }[pos];
  const align = pos === 'center' ? 'center' : 'left';
  const html = tpl
    .replace('{{TITLE}}', S.title)
    .replace('{{ACCENT}}', S.accent)
    .replace('{{ACCENT_SOFT}}', S.accentSoft)
    .replace('{{TITLE_POS}}', posCss)
    .replace('{{TITLE_ALIGN}}', align)
    .replace('{{RULE_MARGIN}}', align === 'center' ? 'auto' : '0')
    .replace('{{EXTRA_CSS}}', () => S.css || '')
    .replace('{{ENGINE}}', () => engine)
    .replace('{{SCENE}}', () => code)
    .replace('{{UI}}', () => ui);
  const out = path.join(root, S.out);
  fs.writeFileSync(out, html, 'utf8');
  console.log('built', S.out, (html.length / 1024).toFixed(1) + 'KB');
}
