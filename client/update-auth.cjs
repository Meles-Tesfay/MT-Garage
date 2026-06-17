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
  
  if (content.includes('@clerk/clerk-react')) {
    const relativeDepth = path.relative(path.dirname(file), 'e:/Projects/Garage Project/Garage/client/src/contexts');
    let contextPath = relativeDepth.replace(/\\/g, '/');
    if (!contextPath.startsWith('.')) contextPath = './' + contextPath;
    
    content = content.replace(/import\s+{([^}]*)}\s+from\s+['"]@clerk\/clerk-react['"];?/g, `import { useAuth } from '${contextPath}/AuthContext';`);
    
    // Handle both cases
    content = content.replace(/const\s*{\s*getToken\s*}\s*=\s*useAuth\(\);/g, 'const { token, user } = useAuth();');
    content = content.replace(/const\s*{\s*user\s*}\s*=\s*useUser\(\);/g, '');
    
    // Just simple useAuth replace if token isn't used directly
    content = content.replace(/const\s*{\s*user\s*}\s*=\s*useAuth\(\);/g, 'const { token, user } = useAuth();');
    
    content = content.replace(/await\s+getToken\(\)/g, 'token');
    
    fs.writeFileSync(file, content);
    console.log('Updated', file);
  }
});
