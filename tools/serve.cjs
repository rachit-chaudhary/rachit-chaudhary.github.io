const { createServer } = require('node:http'),
  path = require('node:path'),
  fs = require('node:fs');
const root = path.resolve('dist');
const types = {
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.html': 'text/html; charset=utf-8',
};
function serve(port = 4173) {
  return createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    let file = path.resolve(root, '.' + url.pathname);
    if (!file.startsWith(root + path.sep) && file !== root) {
      res.writeHead(403);
      res.end();
      return;
    }
    if (fs.statSync(file, { throwIfNoEntry: false })?.isDirectory()) {
      if (!url.pathname.endsWith('/')) {
        res.writeHead(301, { Location: url.pathname + '/' + url.search });
        res.end();
        return;
      }
      file = path.join(file, 'index.html');
    }
    if (!fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
      res.writeHead(404);
      res.end('Page not found');
      return;
    }
    res.setHeader('Content-Type', types[path.extname(file)] || 'text/plain');
    fs.createReadStream(file).pipe(res);
  }).listen(port, '127.0.0.1');
}
module.exports = serve;
if (require.main === module) serve().on('listening', () => console.log('http://127.0.0.1:4173'));
