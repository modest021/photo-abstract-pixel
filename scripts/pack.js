// Build a portable copy that can be opened without a server or a project folder.
const fs = require('node:fs');
const path = require('node:path');
const studio = path.resolve(__dirname, '../studio');
const read = (file, encoding = 'utf8') => fs.readFileSync(path.join(studio, file), encoding);

const html = read('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, file) => '<style>\n' + read(file) + '</style>')
  .replace(/<script src="([^"]+)"><\/script>/g, (_, file) => '<script>\n' + read(file) + '</script>')
  .replaceAll('../assets/brand/icon-small-400.png', 'data:image/png;base64,' + read('../assets/brand/icon-small-400.png', 'base64'))
  .replace('</html>', '<!--\n' + read('../LICENSE') + '-->\n</html>');

fs.writeFileSync(process.argv[2] || 'photo-abstract-pixel.html', html);
