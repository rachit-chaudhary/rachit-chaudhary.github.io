const fs = require('node:fs'),
  path = require('node:path'),
  bundle = require('./bundle.cjs');
const out = 'dist';
const writePages = process.argv.includes('--pages');
async function build() {
  await Promise.all([bundle(), bundle(true)]);
  const { render, pages } = require('../.cache/render.cjs');
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out);
  fs.appendFileSync(
    '.cache/site.js.LICENSE.txt',
    '\n' + fs.readFileSync('node_modules/react/LICENSE', 'utf8'),
  );
  fs.writeFileSync(path.join(out, '.gitignore'), '*\n');
  const destinations = writePages ? ['.', out] : [out];
  for (const dir of destinations) {
    for (const file of ['site.js', 'site.js.LICENSE.txt'])
      fs.copyFileSync('.cache/' + file, path.join(dir, file));
    fs.copyFileSync('src/style.css', path.join(dir, 'style.css'));
  }
  for (const file of ['assets', '.nojekyll', 'CNAME', 'Rachit-Chaudhary-Resume.pdf'])
    fs.cpSync(file, path.join(out, file), { recursive: true });
  for (const route of Object.keys(pages)) {
    const html = render(route);
    for (const dir of destinations) {
      const file = path.join(dir, route, 'index.html');
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, html);
    }
  }
  console.log('Prerendered ' + Object.keys(pages).length + ' routes for GitHub Pages.');
}
build().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
