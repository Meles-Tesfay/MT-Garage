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
  if (content.includes('getUserRole(')) {
    content = content.replace(/getUserRole\(user\?\.publicMetadata\s+as\s+Record<string,\s*unknown>\)/g, 'getUserRole(user?.role)');
    content = content.replace(/getUserRole\(user\?\.publicMetadata\)/g, 'getUserRole(user?.role)');
    fs.writeFileSync(file, content);
    console.log('Updated', file);
  }
});
