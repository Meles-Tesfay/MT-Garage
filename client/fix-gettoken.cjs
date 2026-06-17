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
  if (file.includes('AuthSync.tsx')) return;
  
  let content = fs.readFileSync(file, 'utf8');
  if (content.includes('getToken')) {
    // Replace getToken with token in arrays
    content = content.replace(/\[([^\]]*)getToken([^\]]*)\]/g, '[$1token$2]');
    // Clean up any double commas or commas with space like `token, ,` just in case, but usually it's just `[getToken]` -> `[token]`
    fs.writeFileSync(file, content);
    console.log('Fixed', file);
  }
});
