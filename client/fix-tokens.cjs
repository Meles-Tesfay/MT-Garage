const fs = require('fs');
const path = require('path');

const walk = (dir) => {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      results.push(file);
    }
  });
  return results;
};

const files = walk('e:/Projects/Garage Project/Garage/client/src');

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  if (content.includes('const token = token;')) {
    content = content.replace(/^[ \t]*const token = token;[ \t]*\r?\n/gm, '');
    // Also replace inline ones if they aren't on their own line
    content = content.replace(/const token = token;/g, '');
    fs.writeFileSync(file, content);
    console.log('Fixed', file);
  }
});
