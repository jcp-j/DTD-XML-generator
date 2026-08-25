#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

if (process.argv.length < 3) {
  console.log('Usage: node count-elements.js <xml-file>');
  process.exit(1);
}

const xmlFile = process.argv[2];
const xmlContent = fs.readFileSync(xmlFile, 'utf8');

// Extract all ce: elements (including self-closing tags)
const ceElementRegex = /<(ce:[a-z-]+)[\s\/>]/g;
const matches = xmlContent.matchAll(ceElementRegex);

const elementCounts = new Map();
const uniqueElements = new Set();

for (const match of matches) {
  const element = match[1];
  uniqueElements.add(element);
  elementCounts.set(element, (elementCounts.get(element) || 0) + 1);
}

console.log(`\nTotal unique ce: elements found: ${uniqueElements.size}`);
console.log(`\nElement list (${uniqueElements.size} elements):`);
const sortedElements = Array.from(uniqueElements).sort();
sortedElements.forEach(el => {
  console.log(`  ${el} (${elementCounts.get(el)} occurrences)`);
});

console.log(`\nTotal ce: element occurrences: ${Array.from(elementCounts.values()).reduce((a, b) => a + b, 0)}`);
