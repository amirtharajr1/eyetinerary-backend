const js2flowchart = require('js2flowchart');
const fs = require('fs');
const path = require('path');

// 1. Settings: Where to look and where to save
const SOURCE_DIR = path.join(__dirname, '../src/routes'); // Looks in routes folder
const OUTPUT_DIR = path.join(__dirname, '../docs/flowcharts'); // Saves images here

// Ensure output folder exists
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// 2. The Logic: Find files -> Read Code -> Draw Chart -> Save SVG
fs.readdirSync(SOURCE_DIR).forEach(file => {
  if (file.endsWith('.js')) {
    const fullPath = path.join(SOURCE_DIR, file);
    const code = fs.readFileSync(fullPath, 'utf-8');

    try {
      console.log(`🎨 Drawing flowchart for: ${file}...`);
      
      const svg = js2flowchart.convertCodeToSvg(code);
      
      const outputName = file.replace('.js', '.svg');
      fs.writeFileSync(path.join(OUTPUT_DIR, outputName), svg);
      
      console.log(`✅ Saved: docs/flowcharts/${outputName}`);
    } catch (e) {
      console.log(`❌ Could not draw ${file}:`, e.message);
    }
  }
});