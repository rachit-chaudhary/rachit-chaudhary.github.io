// Private, offline review only. This file is never copied into the Pages build.
const fs = require('node:fs'),
  bundle = require('./bundle.cjs');
const types = {
  webp: 'image/webp',
  png: 'image/png',
  mp4: 'video/mp4',
  svg: 'image/svg+xml',
  pdf: 'application/pdf',
};
async function run() {
  await bundle(false, true);
  const files = {};
  function embed(name, file) {
    files[name] =
      'data:' +
      types[file.split('.').pop()] +
      ';base64,' +
      fs.readFileSync(file).toString('base64');
  }
  for (const f of fs.readdirSync('assets'))
    if (/\.(mp4|png|webp|svg)$/.test(f)) embed(f, 'assets/' + f);
  const resume = 'Rachit-Chaudhary-Resume.pdf';
  embed(resume, resume);
  const concepts = ['makear', 'stairs', 'badges', 'dawn'];
  const fileFor = (key) => '.codex/review-assets/' + key + '.webp';
  if (concepts.every((key) => fs.existsSync(fileFor(key))))
    for (const key of concepts) embed(key, fileFor(key));
  const code = fs.readFileSync('.cache/review.js', 'utf8').replaceAll('</script', '<\\/script');
  const license =
    fs.readFileSync('.cache/review.js.LICENSE.txt', 'utf8') +
    '\n/* ' +
    fs.readFileSync('node_modules/react/LICENSE', 'utf8') +
    ' */';
  const styles = fs.readFileSync('src/style.css', 'utf8');
  fs.mkdirSync('review', { recursive: true });
  fs.writeFileSync('review/.gitignore', '*\n');
  fs.writeFileSync(
    'review/Portfolio-Preview.html',
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Rachit Chaudhary</title><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${styles}</style></head><body><div id="app"></div><script>window.reviewAssets=${JSON.stringify(files)};\n${license}\n${code}</script></body></html>`,
  );
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
