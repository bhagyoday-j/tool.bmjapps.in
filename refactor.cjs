const fs = require('fs');
const path = require('path');

const replacements = [
  { regex: /bg-\[\#171717\]/g, replacement: 'bg-primary' },
  { regex: /text-\[\#171717\]/g, replacement: 'text-ink' },
  { regex: /border-\[\#171717\]/g, replacement: 'border-ink' },
  { regex: /ring-\[\#171717\]/g, replacement: 'ring-primary' },
  { regex: /accent-\[\#171717\]/g, replacement: 'accent-primary' },
  { regex: /fill-\[\#171717\]/g, replacement: 'fill-ink' },
  
  { regex: /bg-white/g, replacement: 'bg-canvas' },
  { regex: /text-white/g, replacement: 'text-on-primary' },
  
  { regex: /bg-\[\#fafafa\]/g, replacement: 'bg-canvas-soft' },
  { regex: /bg-\[\#f5f5f5\]/g, replacement: 'bg-canvas-soft-2' },
  
  { regex: /border-\[\#ebebeb\]/g, replacement: 'border-hairline' },
  { regex: /bg-\[\#ebebeb\]/g, replacement: 'bg-hairline' },
  
  { regex: /border-\[\#a1a1a1\]/g, replacement: 'border-hairline-strong' },
  
  { regex: /text-\[\#4d4d4d\]/g, replacement: 'text-body' },
  
  { regex: /text-\[\#888888\]/g, replacement: 'text-mute' },
];

function processDirectory(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.astro') || fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let originalContent = content;
      
      for (const { regex, replacement } of replacements) {
        content = content.replace(regex, replacement);
      }
      
      if (content !== originalContent) {
        fs.writeFileSync(fullPath, content);
        console.log(`Updated ${fullPath}`);
      }
    }
  }
}

processDirectory(path.join(__dirname, 'src'));
console.log('Done!');
