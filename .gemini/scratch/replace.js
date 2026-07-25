const fs = require('fs');
const path = require('path');

const globalsPath = path.join(__dirname, '../../src/app/globals.css');
const tpPath = path.join(__dirname, 'tp.css');

let globals = fs.readFileSync(globalsPath, 'utf8');
const tp = fs.readFileSync(tpPath, 'utf8');

const startStr = '/* ---- TechPass forge ---- */';
const endStr = '/* ---- FAQ ---- */';

const startIdx = globals.indexOf(startStr);
const endIdx = globals.indexOf(endStr);

if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
  const before = globals.slice(0, startIdx);
  const after = globals.slice(endIdx);
  
  const newGlobals = before + tp + '\n\n' + after;
  fs.writeFileSync(globalsPath, newGlobals, 'utf8');
  console.log('Replaced TechPass CSS successfully.');
} else {
  console.error('Could not find start or end index.');
}
