const fs = require('fs');
const path = require('path');

function removeConsoleStatements(dir) {
  const files = fs.readdirSync(dir);

  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory() && file !== 'node_modules') {
      removeConsoleStatements(filePath);
    } else if (file.endsWith('.js') || file.endsWith('.jsx')) {
      let content = fs.readFileSync(filePath, 'utf8');
      
      // Remove console statements
      content = content.replace(/console\.(log|debug|info|warn|error|assert|dir|dirxml|trace|group|groupEnd|time|timeEnd|profile|profileEnd|count)\(.*?\);?/g, '');
      // Remove empty lines created by removal
      content = content.replace(/^\s*[\r\n]/gm, '');
      
      fs.writeFileSync(filePath, content, 'utf8');
    }
  });
}

// Only run if build directory exists
const buildDir = path.join(__dirname, 'build');
if (fs.existsSync(buildDir)) {
  console.log('Removing console statements from build...');
  removeConsoleStatements(buildDir);
  console.log('Console statements removed successfully!');
} else {
  console.log('Build directory not found. Skipping console removal.');
}
